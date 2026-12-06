package com.bmo.quranapp;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.content.SharedPreferences;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import java.io.InputStream;
import org.json.JSONObject;
import org.json.JSONTokener;

public class MainActivity extends BridgeActivity {

    private static final int REQUEST_POST_NOTIFICATIONS = 7001;
    private static final long STATE_POLL_MS = 1000L;

    /**
     * Intent extra set by the home-screen widget's play button when the
     * app was fully closed (v10): once the web player reports a loaded
     * track, resume it. Set only from an explicit widget tap.
     */
    public static final String EXTRA_RESUME_LAST = "com.bmo.quranapp.extra.RESUME_LAST";
    private static final long RESUME_GIVE_UP_MS = 20_000L;
    private boolean pendingResume = false;
    private long resumeRequestedAt = 0L;

    /**
     * Intent extra set by the Friday Al-Kahf reminder notification
     * (v16): once the web layer is alive, forward the open request
     * (window.__quranifyOpenKahf = true + a "quranify:open-kahf"
     * event) so it loads Surah 18 paused in the last-used reciter's
     * voice. Set only from an explicit notification tap.
     */
    public static final String EXTRA_OPEN_KAHF = "com.bmo.quranapp.extra.OPEN_KAHF";
    private boolean pendingKahf = false;
    private long kahfRequestedAt = 0L;

    /**
     * SHA-256 fingerprint of this copy's signing certificate (v20),
     * computed once after the integrity gate passes and injected
     * into the web layer's bridge snapshot as getState().certSha256
     * so Settings > About > «سلامة النسخة» can verify the running
     * copy against the official fingerprint.
     */
    private String certSha256;

    private final Handler stateHandler = new Handler(Looper.getMainLooper());
    private boolean statePolling = false;
    // 0.3.5 perf: the state poll backs off while nothing is playing —
    // a permanent 1s JS-eval cadence is a needless CPU tax on weak
    // devices; playback keeps the responsive 1s cadence.
    private static final long STATE_POLL_IDLE_MS = 4000L;
    private boolean lastKnownPlaying = false;
    private final Runnable statePollTask = new Runnable() {
        @Override
        public void run() {
            pollPlayerState();
            if (statePolling) {
                stateHandler.postDelayed(this,
                        lastKnownPlaying ? STATE_POLL_MS : STATE_POLL_IDLE_MS);
            }
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Anti-tamper gate (v19): verify our own signing certificate and
        // the bundled web assets BEFORE the Capacitor bridge/WebView is
        // created. A re-signed or tampered copy gets a plain native
        // notice and the app never loads.
        if (!AppIntegrity.verify(this)) {
            super.onCreate(savedInstanceState);
            setContentView(AppIntegrity.blockedView(this));
            return;
        }
        super.onCreate(savedInstanceState);
        certSha256 = AppIntegrity.signingCertSha256(this);
        startPlaybackService();
        requestNotificationPermissionIfNeeded();
        registerMediaBridge();
        registerUpdateInstaller();
        registerReminderSettings();
        tuneWebViewChrome();
        registerBackCallback();
        startStatePolling();
        handleResumeIntent(getIntent());
        handleKahfIntent(getIntent());
        // Re-arm prayer alarms from the cached schedule (covers the
        // app having been updated / alarms lost for any reason).
        PrayerScheduler.reschedule(this);
        // Same for the Friday Al-Kahf and Salawat reminder chains (v16).
        KahfScheduler.reschedule(this);
        SalawatScheduler.reschedule(this);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleResumeIntent(intent);
        handleKahfIntent(intent);
    }

    private void handleResumeIntent(Intent intent) {
        if (intent != null && intent.getBooleanExtra(EXTRA_RESUME_LAST, false)) {
            pendingResume = true;
            resumeRequestedAt = System.currentTimeMillis();
        }
    }

    private void handleKahfIntent(Intent intent) {
        if (intent != null && intent.getBooleanExtra(EXTRA_OPEN_KAHF, false)) {
            pendingKahf = true;
            kahfRequestedAt = System.currentTimeMillis();
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        // Re-assert the keep-alive service in case the system stopped it.
        startPlaybackService();
    }

    @Override
    public void onPause() {
        super.onPause();
        // Capacitor's Bridge does NOT pause the WebView here
        // (shouldKeepRunning() defaults to true, so handlePause skips
        // webView.onPause()/pauseTimers()). This is a defensive re-resume
        // in case an OEM WebView build paused itself when the activity
        // lost visibility, so JS timers (ayah preloading, sleep timer)
        // and media playback keep running in the background.
        if (bridge != null) {
            WebView webView = bridge.getWebView();
            if (webView != null) {
                webView.onResume();
                webView.resumeTimers();
            }
        }
    }

    @Override
    public void onDestroy() {
        statePolling = false;
        stateHandler.removeCallbacks(statePollTask);
        MediaBridge.setWebView(null);
        // The player is gone: don't leave the widget showing a stale
        // "playing" state.
        try {
            SharedPreferences prefs = NativeStore.widgetPrefs(this);
            if (prefs.getBoolean(NativeStore.KEY_LAST_PLAYING, false)) {
                prefs.edit().putBoolean(NativeStore.KEY_LAST_PLAYING, false).apply();
                QuranifyWidgetProvider.updateAll(this);
            }
        } catch (Exception ignored) {
        }
        stopService(new Intent(this, PlaybackService.class));
        super.onDestroy();
    }

    // ---- Media controls bridge (v8) ----

    private void registerMediaBridge() {
        if (bridge != null && bridge.getWebView() != null) {
            MediaBridge.setWebView(bridge.getWebView());
        }
    }

    private void startStatePolling() {
        if (statePolling) return;
        statePolling = true;
        stateHandler.post(statePollTask);
    }

    /**
     * Polls window.QuranifyNative.getState() — the web player's published
     * state contract — and writes it into MediaBridge, where
     * PlaybackService republishes it to the MediaSession and the
     * media-style notification. Runs while the activity is alive
     * (foreground or backgrounded); stops when it is destroyed.
     */
    private void pollPlayerState() {
        final WebView webView = (bridge != null) ? bridge.getWebView() : null;
        if (webView == null) return;
        if (MediaBridge.getWebView() == null) {
            MediaBridge.setWebView(webView);
        }
        augmentCertSha256(webView);
        augmentInstallUpdate(webView);
        try {
            webView.evaluateJavascript(
                    "(function(){try{var q=window.QuranifyNative;"
                            + "if(!q||typeof q.getState!=='function')return null;"
                            + "var s=q.getState();return s?JSON.stringify(s):null;"
                            + "}catch(e){return null}})()",
                    value -> applyPolledState(value));
            // The Ayah of the Day lives only in the Home screen's DOM
            // (the web layer does not put it in getState()); read it
            // from its card when present and cache it for the widget.
            webView.evaluateJavascript(
                    "(function(){try{"
                            + "var sec=document.querySelector('section[aria-label=\"آية اليوم\"]');"
                            + "if(!sec)return null;"
                            + "var p=sec.querySelector('p');"
                            + "var src='';var head=sec.querySelector('div');"
                            + "if(head){var sp=head.querySelector('span');if(sp)src=sp.textContent||'';}"
                            + "return JSON.stringify({text:p?(p.textContent||'').trim():'',source:src.trim()});"
                            + "}catch(e){return null}})()",
                    value -> applyScrapedAyah(value));
        } catch (Exception ignored) {
            // WebView mid-teardown; polling stops with the activity anyway.
        }
    }

    /**
     * Augments the web layer's QuranifyNative.getState() so the
     * snapshot it returns also carries this copy's signing-cert
     * fingerprint under the literal key "certSha256" (the web layer
     * never sets that field itself; in a plain browser it stays
     * absent). The web bridge is a plain JS object installed by the
     * page, so the shell wraps its getState once per page load: the
     * wrap is idempotent, re-applies automatically after a page
     * reload (the marker lives on the page-side object), and the
     * fingerprint hex is a plain literal in the injected script —
     * code renaming cannot affect the JSON key. Right after a fresh
     * wrap, one quranify:state event is dispatched so listeners
     * (the About «سلامة النسخة» section) re-read the snapshot.
     */
    // ---- Full-screen WebView chrome (v26 / 0.3.3) ----

    /**
     * The user reported the app does not feel full-screen native: a
     * white browser scrollbar line appears at the edge while
     * scrolling, and small black bands show above and below when the
     * page is pulled from the bottom-dock area (WebView overscroll
     * revealing its default background). Kill both at the source:
     * no scrollbars, no overscroll, and the WebView's own background
     * painted in the app's near-black theme tone so any exposed edge
     * is the app's colour, never black or white.
     */
    private void tuneWebViewChrome() {
        try {
            WebView wv = (bridge != null) ? bridge.getWebView() : null;
            if (wv != null) {
                wv.setVerticalScrollBarEnabled(false);
                wv.setHorizontalScrollBarEnabled(false);
                wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
                wv.setBackgroundColor(0xFF0A0A0C);
            }
        } catch (Exception ignored) {
            // Cosmetic only; the web layer also hides scrollbars and
            // sets overscroll-behavior:none as a second line of defence.
        }
    }

    // ---- Reminder-delivery settings bridge (v0.3.10) ----

    private ReminderSettingsBridge reminderSettingsBridge;

    /**
     * Exposes ReminderSettingsBridge to the page as
     * window.QuranifyReminderSettings: a status snapshot plus deep
     * links to the system screens that gate closed-app reminder
     * delivery (notification settings, the exact-alarm grant, MIUI
     * Autostart, battery optimisation). Registered once, like the
     * installer bridge — the WebView lives as long as the activity.
     */
    private void registerReminderSettings() {
        if (bridge != null && bridge.getWebView() != null) {
            reminderSettingsBridge = new ReminderSettingsBridge(this);
            bridge.getWebView().addJavascriptInterface(
                    reminderSettingsBridge, "QuranifyReminderSettings");
        }
    }

    // ---- In-app update installer bridge (v23 / 0.3.0, restored v25 / 0.3.2) ----

    private UpdateInstaller updateInstaller;

    /**
     * Exposes UpdateInstaller to the page as
     * window.QuranifyNativeInstaller. The object must be registered
     * before the page can call it; registration happens once here
     * (the WebView instance lives as long as the activity). The
     * progress sink pushes update-state JSON into the page as
     * window.__quranifyUpdateEvent(json) calls (0.3.2); the JSON is
     * built only from fixed status strings and numbers, so wrapping
     * it in single quotes for the JS call is safe.
     */
    private void registerUpdateInstaller() {
        if (bridge != null && bridge.getWebView() != null) {
            updateInstaller = new UpdateInstaller(this, json -> {
                try {
                    WebView wv = (bridge != null) ? bridge.getWebView() : null;
                    if (wv != null) {
                        wv.post(() -> {
                            try {
                                wv.evaluateJavascript(
                                        "window.__quranifyUpdateEvent&&window.__quranifyUpdateEvent('"
                                                + json + "')", null);
                            } catch (Exception ignored) {
                                // Page mid-navigation; the sheet's
                                // getState() poll covers the gap.
                            }
                        });
                    }
                } catch (Exception ignored) {
                    // WebView mid-teardown; polling covers delivery.
                }
            });
            bridge.getWebView().addJavascriptInterface(
                    updateInstaller, "QuranifyNativeInstaller");
        }
    }

    /**
     * Points the web layer's QuranifyNative.installUpdate at the
     * native installer. Same wrap pattern as augmentCertSha256: the
     * web bridge is a plain JS object installed by the page, so the
     * shell assigns the one method once per page load (idempotent
     * marker on the page-side object, re-applied after reloads by
     * the 1s poll). Until the wrap lands — or if the native object
     * is missing — the web layer keeps its designed fallback of
     * opening the asset URL in the browser.
     */
    private void augmentInstallUpdate(final WebView webView) {
        try {
            String js = "(function(){try{var q=window.QuranifyNative;"
                    + "if(!q)return 'no';"
                    + "if(q.__installUpdateAug==='native')return 'already';"
                    + "var n=window.QuranifyNativeInstaller;"
                    + "if(!n||typeof n.install!=='function')return 'nobridge';"
                    + "q.installUpdate=function(u,s){try{if(typeof n.installV2==='function'){n.installV2(String(u),s?String(s):'');}else{n.install(String(u));}}catch(e){}};"
                    + "q.__installUpdateAug='native';return 'wrapped';"
                    + "}catch(e){return 'err'}})()";
            webView.evaluateJavascript(js, null);
        } catch (Exception ignored) {
            // WebView mid-teardown; polling retries while the activity lives.
        }
    }

    private void augmentCertSha256(final WebView webView) {
        if (certSha256 == null) return;
        try {
            String js = "(function(){try{var q=window.QuranifyNative;"
                    + "if(!q||typeof q.getState!=='function')return 'no';"
                    + "if(q.__certSha256Aug==='" + certSha256 + "')return 'already';"
                    + "var orig=q.getState;"
                    + "q.getState=function(){var s=orig.apply(q,arguments);"
                    + "if(s&&typeof s==='object'){s.certSha256='" + certSha256 + "';}"
                    + "return s;};"
                    + "q.__certSha256Aug='" + certSha256 + "';return 'wrapped';"
                    + "}catch(e){return 'err'}})()";
            webView.evaluateJavascript(js, value -> {
                if (value != null && value.contains("wrapped")) {
                    try {
                        webView.evaluateJavascript(
                                "(function(){try{window.dispatchEvent(new CustomEvent("
                                        + "'quranify:state',{detail:window.QuranifyNative.getState()}));"
                                        + "}catch(e){}})()",
                                null);
                    } catch (Exception ignored) {
                        // WebView mid-teardown; the next state event refreshes anyway.
                    }
                }
            });
        } catch (Exception ignored) {
            // WebView mid-teardown; polling retries while the activity lives.
        }
    }

    private void applyScrapedAyah(String rawValue) {
        try {
            if (rawValue == null || "null".equals(rawValue)) return;
            Object unwrapped = new JSONTokener(rawValue).nextValue();
            if (!(unwrapped instanceof String)) return;
            JSONObject a = new JSONObject((String) unwrapped);
            String text = a.optString("text", "").trim();
            String source = a.optString("source", "").trim();
            if (text.length() == 0) return;
            SharedPreferences prefs = NativeStore.widgetPrefs(this);
            if (!text.equals(prefs.getString(NativeStore.KEY_AYAH_TEXT, null))
                    || !source.equals(prefs.getString(NativeStore.KEY_AYAH_SOURCE, null))) {
                prefs.edit()
                        .putString(NativeStore.KEY_AYAH_TEXT, text)
                        .putString(NativeStore.KEY_AYAH_SOURCE, source)
                        .apply();
                QuranifyWidgetProvider.updateAll(this);
            }
        } catch (Exception ignored) {
            // Card absent or mid-render; the next poll retries.
        }
    }

    private void applyPolledState(String rawValue) {
        try {
            if (rawValue == null || "null".equals(rawValue)) {
                MediaBridge.updateState(false, "", "", null, false, 0L, 0L);
                return;
            }
            // evaluateJavascript returns the JS string JSON-encoded; unwrap it.
            Object unwrapped = new JSONTokener(rawValue).nextValue();
            if (!(unwrapped instanceof String)) {
                MediaBridge.updateState(false, "", "", null, false, 0L, 0L);
                return;
            }
            JSONObject s = new JSONObject((String) unwrapped);
            String title = s.optString("title", "");
            String reciter = s.optString("reciter", "");
            String artwork = s.isNull("artwork") ? null : s.optString("artwork", null);
            boolean playing = s.optBoolean("playing", false);
            lastKnownPlaying = playing;
            long positionMs = Math.max(0L, s.optLong("position", 0L)) * 1000L;
            long durationMs = Math.max(0L, s.optLong("duration", 0L)) * 1000L;
            boolean has = title.length() > 0;
            MediaBridge.updateState(has, title, reciter, artwork, playing, positionMs, durationMs);
            maybeLoadArtwork(artwork);
            syncPrayerSchedule(s);
            syncReminderSchedules(s);
            syncWidgetState(has, title, reciter, playing);
            maybeFulfilResume(has);
            maybeFulfilKahf();
        } catch (Exception ignored) {
            // Malformed state: keep the last good state rather than
            // flickering the notification off.
        }
    }

    // ---- Prayer schedule + widget sync (v10) ----

    /**
     * The web layer embeds today's prayer schedule in getState() as
     * "prayer" ({date, city, alert5, times:[{key,name,time}]} — the same
     * payload it broadcasts as the quranify:prayer-schedule event).
     * Cache it and re-arm the native 5-minutes-before alarms whenever
     * it changes (new day, new city, toggle flipped).
     */
    private void syncPrayerSchedule(JSONObject state) {
        try {
            JSONObject prayer = state.optJSONObject("prayer");
            if (prayer == null) return;
            if (NativeStore.savePrayerJson(this, prayer.toString())) {
                PrayerScheduler.reschedule(this);
            }
        } catch (Exception ignored) {
            // Schedule sync is best-effort; alarms keep their last arms.
        }
    }

    /**
     * The web layer also embeds the two v16 reminder schedules in
     * getState(): "kahf" ({enabled, weekday:5, hour:9, minute:0}) and
     * "salawat" ({enabled, intervalMinutes}) — the same payloads it
     * broadcasts as quranify:kahf-schedule / quranify:salawat-schedule
     * events. Cache each and re-arm its native chain whenever it
     * changes (toggle flipped, interval changed).
     */
    private void syncReminderSchedules(JSONObject state) {
        try {
            JSONObject kahf = state.optJSONObject("kahf");
            if (kahf != null && NativeStore.saveKahfJson(this, kahf.toString())) {
                KahfScheduler.reschedule(this);
            }
        } catch (Exception ignored) {
            // Best-effort, like the prayer sync.
        }
        try {
            JSONObject salawat = state.optJSONObject("salawat");
            if (salawat != null && NativeStore.saveSalawatJson(this, salawat.toString())) {
                SalawatScheduler.reschedule(this);
            }
        } catch (Exception ignored) {
            // Best-effort, like the prayer sync.
        }
    }

    /**
     * Kahf notification tap: forward the open request into the page.
     * The web layer's consumer checks window.__quranifyOpenKahf (and
     * also re-checks on focus/visibility), then loads Surah 18 paused.
     * Retried by the 1s poll until the page is alive; gives up after
     * the same window as the widget resume request.
     */
    private void maybeFulfilKahf() {
        if (!pendingKahf) return;
        if (System.currentTimeMillis() - kahfRequestedAt > RESUME_GIVE_UP_MS) {
            pendingKahf = false;
            return;
        }
        final WebView webView = (bridge != null) ? bridge.getWebView() : null;
        if (webView == null) return;
        pendingKahf = false;
        try {
            webView.evaluateJavascript(
                    "(function(){try{window.__quranifyOpenKahf=true;"
                            + "window.dispatchEvent(new Event('quranify:open-kahf'));"
                            + "}catch(e){}})()",
                    null);
        } catch (Exception ignored) {
            // WebView mid-teardown; the flag is a one-shot nicety.
        }
    }

    /** Mirrors the loaded track into the widget's cached fields. */
    private void syncWidgetState(boolean has, String title, String reciter, boolean playing) {
        try {
            SharedPreferences prefs = NativeStore.widgetPrefs(this);
            boolean changed = prefs.getBoolean(NativeStore.KEY_HAS_LAST, false) != has
                    || !title.equals(prefs.getString(NativeStore.KEY_LAST_TITLE, ""))
                    || !reciter.equals(prefs.getString(NativeStore.KEY_LAST_SUB, ""))
                    || prefs.getBoolean(NativeStore.KEY_LAST_PLAYING, false) != playing;
            if (!changed) return;
            prefs.edit()
                    .putBoolean(NativeStore.KEY_HAS_LAST, has)
                    .putString(NativeStore.KEY_LAST_TITLE, title)
                    .putString(NativeStore.KEY_LAST_SUB, reciter)
                    .putBoolean(NativeStore.KEY_LAST_PLAYING, playing)
                    .apply();
            QuranifyWidgetProvider.updateAll(this);
        } catch (Exception ignored) {
        }
    }

    /**
     * Widget cold-start play request: as soon as the web player reports
     * a loaded track, resume it. Gives up after a while (the user then
     * lands in the app, where the resume card is one tap away).
     */
    private void maybeFulfilResume(boolean hasTrack) {
        if (!pendingResume) return;
        if (hasTrack) {
            pendingResume = false;
            MediaBridge.play();
        } else if (System.currentTimeMillis() - resumeRequestedAt > RESUME_GIVE_UP_MS) {
            pendingResume = false;
        }
    }

    /**
     * The web layer reports artwork as an absolute URL resolved against
     * the page base (in the APK that is the Capacitor local server,
     * https://localhost/...). The same bytes ship inside the APK under
     * assets/public/..., so map the URL path back to the bundled asset
     * and decode it natively. Any failure leaves the previous artwork in
     * place and PlaybackService falls back to the app icon.
     */
    private void maybeLoadArtwork(final String artworkUrl) {
        if (artworkUrl == null || artworkUrl.equals(MediaBridge.artworkLoadedFor)) {
            return;
        }
        MediaBridge.artworkLoadedFor = artworkUrl;
        new Thread(() -> {
            Bitmap bmp = null;
            try {
                String path = Uri.parse(artworkUrl).getPath();
                if (path != null) {
                    if (path.startsWith("/")) path = path.substring(1);
                    InputStream in = getAssets().open("public/" + path);
                    bmp = BitmapFactory.decodeStream(in);
                    in.close();
                }
            } catch (Exception ignored) {
                bmp = null;
            }
            if (bmp != null && artworkUrl.equals(MediaBridge.artworkLoadedFor)) {
                MediaBridge.artwork = bmp;
                final Bitmap loaded = bmp;
                stateHandler.post(() -> {
                    if (loaded == MediaBridge.artwork) {
                        MediaBridge.notifyChanged();
                    }
                });
            }
        }, "quranify-artwork").start();
    }

    // ---- Hardware back button (v8) ----

    /**
     * Asks the web layer first: QuranifyNative.back() synchronously
     * returns "handled" when it unwound one in-app step (sheet, player,
     * page, tab) and "root" when the app is already at its root. Only on
     * "root" (or if the bridge is missing) do we perform the platform
     * default back, which finishes the activity. The callback disables
     * itself before re-dispatching, and an in-flight flag prevents
     * double-dispatch while the JS answer is outstanding.
     */
    private void registerBackCallback() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            private boolean evaluating = false;
            // 0.3.14 back fix: if the JS answer never arrives (WebView
            // busy, page mid-navigation, JS threw), the old code left
            // `evaluating` stuck true — and EVERY later back press
            // fell straight through to performDefaultBack(), i.e.
            // the app exited from deep inside (Saif's 2026-12-06
            // screen recording). A watchdog now clears the flag after
            // 700ms and CONSUMES that press: an unanswered press is
            // never treated as "exit". Only an explicit 'root' (web
            // layer at Home with nothing open) or 'nobridge' (page
            // not loaded at all) performs the platform default back.
            private final Runnable answerWatchdog = new Runnable() {
                @Override
                public void run() {
                    // No answer within the window: consume the press
                    // (do nothing) and re-arm for the next one.
                    evaluating = false;
                }
            };

            @Override
            public void handleOnBackPressed() {
                WebView webView = (bridge != null) ? bridge.getWebView() : null;
                if (webView == null) {
                    performDefaultBack();
                    return;
                }
                if (evaluating) {
                    // A previous press is still awaiting its JS
                    // answer (watchdog will clear it): swallow this
                    // press instead of exiting the app.
                    return;
                }
                evaluating = true;
                stateHandler.postDelayed(answerWatchdog, 700L);
                try {
                    webView.evaluateJavascript(
                            "(function(){try{"
                                    + "var q=window.QuranifyNative;"
                                    + "if(!q||typeof q.back!=='function')return 'nobridge';"
                                    + "return q.back();"
                                    + "}catch(e){return 'err'}})()",
                            value -> {
                                stateHandler.removeCallbacks(answerWatchdog);
                                evaluating = false;
                                if (value != null
                                        && (value.contains("root") || value.contains("nobridge"))) {
                                    performDefaultBack();
                                }
                                // 'handled', 'err', null or anything
                                // else: the press is consumed — the
                                // web layer unwound one step, or its
                                // answer was unusable; exiting the app
                                // on an unusable answer is exactly the
                                // bug being fixed.
                            });
                } catch (Exception e) {
                    stateHandler.removeCallbacks(answerWatchdog);
                    evaluating = false;
                    // Evaluation itself failed: consume, never exit.
                }
            }

            private void performDefaultBack() {
                setEnabled(false);
                getOnBackPressedDispatcher().onBackPressed();
            }
        });
    }

    // ---- Unchanged from v6 ----

    private void startPlaybackService() {
        // Called only while the activity is being created/resumed, i.e.
        // while the app is in the foreground — which is exactly when
        // Android 12+ allows starting a foreground service.
        Intent intent = new Intent(this, PlaybackService.class);
        ContextCompat.startForegroundService(this, intent);
    }

    private void requestNotificationPermissionIfNeeded() {
        // Android 13+: without POST_NOTIFICATIONS the foreground
        // service's notification is hidden from the drawer (the service
        // itself still runs). Ask once, like music apps do.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                    this, new String[]{Manifest.permission.POST_NOTIFICATIONS},
                    REQUEST_POST_NOTIFICATIONS);
        }
    }
}
