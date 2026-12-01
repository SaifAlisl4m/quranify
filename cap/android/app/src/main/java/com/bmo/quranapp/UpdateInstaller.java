package com.bmo.quranapp;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.lang.ref.WeakReference;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Native installer bridge for the in-app update sheet (v23 / 0.3.0;
 * restored in v25 / 0.3.2 at the user's explicit request, with live
 * download progress added).
 *
 * The web layer's update sheet calls
 * window.QuranifyNative.installUpdate(apkUrl) when present and falls
 * back to opening the URL in a browser when it is not. MainActivity
 * wraps that one method so it lands here, exposed to the page as
 * window.QuranifyNativeInstaller.install(url).
 *
 * Flow — every step needs the user, nothing is ever silent:
 *   1. If the OS has not granted this app "install unknown apps"
 *      (Android 8+), open that system settings page for our package
 *      and stop; the user grants it (or not) and taps install again.
 *   2. Download the release asset to cacheDir/updates/ on a
 *      background thread (GitHub release hosts only, HTTPS only).
 *   3. Fire the platform package-installer intent via FileProvider;
 *      the system installer shows its own confirmation UI and the
 *      user makes the final call there.
 *
 * Progress contract (0.3.2): the sheet wants a big live percentage,
 * so every state change is (a) kept in volatile fields readable via
 * the @JavascriptInterface getState() poll, and (b) pushed through
 * the ProgressSink (MainActivity) which calls
 * window.__quranifyUpdateEvent(json) in the page. JSON shape:
 *   {"status":"downloading","received":N,"total":M,"percent":P}
 *   {"status":"done"} / {"status":"error"} /
 *   {"status":"needs-permission"} / {"status":"idle"}
 * percent is -1 when the server gives no Content-Length.
 *
 * History: this bridge and REQUEST_INSTALL_PACKAGES were removed in
 * 0.3.1 because Play Protect flagged the 0.3.0 build for the
 * download-and-install pattern. The user was told plainly, weighed
 * it, and explicitly asked for the in-app install back with a
 * percentage (2026-11-30) — so 0.3.2 restores it knowingly.
 */
public final class UpdateInstaller {

    /** Receives update-state JSON strings for delivery into the page. */
    public interface ProgressSink {
        void onUpdateEvent(String json);
    }

    private final WeakReference<Activity> activityRef;
    private final ProgressSink sink;
    private volatile boolean busy = false;
    private volatile String stateJson = "{\"status\":\"idle\"}";

    public UpdateInstaller(Activity activity, ProgressSink sink) {
        this.activityRef = new WeakReference<>(activity);
        this.sink = sink;
    }

    /** Current update state as JSON; the sheet polls this as a fallback. */
    @JavascriptInterface
    public String getState() {
        return stateJson;
    }

    private void emit(String json) {
        stateJson = json;
        if (sink != null) {
            sink.onUpdateEvent(json);
        }
    }

    private void emitProgress(long received, long total) {
        int percent = (total > 0)
                ? (int) Math.min(100, (received * 100L) / total)
                : -1;
        emit("{\"status\":\"downloading\",\"received\":" + received
                + ",\"total\":" + total + ",\"percent\":" + percent + "}");
    }

    @JavascriptInterface
    public void install(final String url) {
        if (busy || url == null) return;
        final Activity activity = activityRef.get();
        if (activity == null) return;
        final Uri uri;
        try {
            uri = Uri.parse(url.trim());
        } catch (Exception e) {
            return;
        }
        // Only the project's own release hosts, only over HTTPS: the
        // asset URL comes from the GitHub releases API (github.com
        // download link, redirecting to *.githubusercontent.com).
        String host = uri.getHost();
        if (!"https".equalsIgnoreCase(uri.getScheme()) || host == null
                || !(host.equals("github.com")
                        || host.endsWith(".githubusercontent.com"))) {
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !activity.getPackageManager().canRequestPackageInstalls()) {
            emit("{\"status\":\"needs-permission\"}");
            activity.runOnUiThread(() -> {
                Toast.makeText(activity,
                        "فعّل «تثبيت التطبيقات غير المعروفة» لـ Quranify ثم اضغط التثبيت مرة أخرى",
                        Toast.LENGTH_LONG).show();
                try {
                    Intent settings = new Intent(
                            Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            Uri.parse("package:" + activity.getPackageName()));
                    settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(settings);
                } catch (Exception ignored) {
                    // Settings page unavailable on this OEM build; the
                    // web layer's browser fallback remains one tap away
                    // on the release page button.
                }
            });
            return;
        }
        busy = true;
        emitProgress(0, -1);
        new Thread(() -> {
            File apk = null;
            try {
                apk = download(activity, url.trim());
            } catch (Exception ignored) {
                apk = null;
            }
            final File ready = apk;
            activity.runOnUiThread(() -> {
                busy = false;
                if (ready == null) {
                    emit("{\"status\":\"error\"}");
                    Toast.makeText(activity, "تعذّر تنزيل التحديث — حاول مرة أخرى",
                            Toast.LENGTH_LONG).show();
                    return;
                }
                emit("{\"status\":\"done\"}");
                try {
                    Uri content = FileProvider.getUriForFile(activity,
                            activity.getPackageName() + ".fileprovider", ready);
                    Intent install = new Intent(Intent.ACTION_VIEW);
                    install.setDataAndType(content,
                            "application/vnd.android.package-archive");
                    install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION
                            | Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(install);
                } catch (Exception e) {
                    emit("{\"status\":\"error\"}");
                    Toast.makeText(activity, "تعذّر فتح مثبّت النظام",
                            Toast.LENGTH_LONG).show();
                }
            });
        }, "quranify-update-download").start();
    }

    private File download(Activity activity, String url) throws Exception {
        File dir = new File(activity.getCacheDir(), "updates");
        if (!dir.exists() && !dir.mkdirs()) return null;
        File tmp = new File(dir, "quranify-update.apk.tmp");
        File dest = new File(dir, "quranify-update.apk");
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setInstanceFollowRedirects(true);
        conn.setConnectTimeout(30_000);
        conn.setReadTimeout(60_000);
        conn.setRequestProperty("User-Agent", "Quranify-Android");
        try (InputStream in = conn.getInputStream();
             FileOutputStream out = new FileOutputStream(tmp)) {
            long total = conn.getContentLengthLong();
            long received = 0L;
            int lastPercent = -2;
            byte[] buf = new byte[64 * 1024];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
                received += n;
                int percent = (total > 0)
                        ? (int) Math.min(100, (received * 100L) / total)
                        : -1;
                if (percent != lastPercent) {
                    lastPercent = percent;
                    emitProgress(received, total);
                }
            }
            emitProgress(received, total > 0 ? total : received);
        } finally {
            conn.disconnect();
        }
        // Sanity: a real Quranify APK is tens of MB; anything tiny is
        // an error page that slipped through, not an update.
        if (tmp.length() < 1_000_000L) {
            //noinspection ResultOfMethodCallIgnored
            tmp.delete();
            return null;
        }
        if (dest.exists()) {
            //noinspection ResultOfMethodCallIgnored
            dest.delete();
        }
        if (!tmp.renameTo(dest)) return null;
        return dest;
    }
}
