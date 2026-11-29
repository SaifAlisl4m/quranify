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

    private final Handler stateHandler = new Handler(Looper.getMainLooper());
    private boolean statePolling = false;
    private final Runnable statePollTask = new Runnable() {
        @Override
        public void run() {
            pollPlayerState();
            if (statePolling) {
                stateHandler.postDelayed(this, STATE_POLL_MS);
            }
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        startPlaybackService();
        requestNotificationPermissionIfNeeded();
        registerMediaBridge();
        registerBackCallback();
        startStatePolling();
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
        try {
            webView.evaluateJavascript(
                    "(function(){try{var q=window.QuranifyNative;"
                            + "if(!q||typeof q.getState!=='function')return null;"
                            + "var s=q.getState();return s?JSON.stringify(s):null;"
                            + "}catch(e){return null}})()",
                    value -> applyPolledState(value));
        } catch (Exception ignored) {
            // WebView mid-teardown; polling stops with the activity anyway.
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
            long positionMs = Math.max(0L, s.optLong("position", 0L)) * 1000L;
            long durationMs = Math.max(0L, s.optLong("duration", 0L)) * 1000L;
            boolean has = title.length() > 0;
            MediaBridge.updateState(has, title, reciter, artwork, playing, positionMs, durationMs);
            maybeLoadArtwork(artwork);
        } catch (Exception ignored) {
            // Malformed state: keep the last good state rather than
            // flickering the notification off.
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

            @Override
            public void handleOnBackPressed() {
                WebView webView = (bridge != null) ? bridge.getWebView() : null;
                if (webView == null || evaluating) {
                    performDefaultBack();
                    return;
                }
                evaluating = true;
                try {
                    webView.evaluateJavascript(
                            "(window.QuranifyNative&&typeof window.QuranifyNative.back==='function')"
                                    + "?window.QuranifyNative.back():'root'",
                            value -> {
                                evaluating = false;
                                if (value != null && value.contains("handled")) {
                                    // The web layer unwound one step; consume.
                                } else {
                                    performDefaultBack();
                                }
                            });
                } catch (Exception e) {
                    evaluating = false;
                    performDefaultBack();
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
