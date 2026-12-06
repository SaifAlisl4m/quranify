package com.bmo.quranapp;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.lang.ref.WeakReference;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLongArray;

/**
 * Native installer bridge for the in-app update sheet (v23 / 0.3.0;
 * restored in v25 / 0.3.2 at the user's explicit request, with live
 * download progress added).
 *
 * The web layer's update sheet calls
 * window.QuranifyNative.installUpdate(apkUrl, apkSha256) when present
 * and falls back to opening the URL in a browser when it is not.
 * MainActivity wraps that call so it lands here, exposed to the page
 * as window.QuranifyNativeInstaller.installV2(url, sha256) (the
 * one-arg install(url) remains for older pages).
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
 * 0.3.11 — faster, resumable, verified downloads (Saif's device
 * report: the full-file download over one connection was slow and
 * any interruption restarted it from zero):
 *   - SEGMENTED: the asset is probed with a 1-byte Range request;
 *     when the server honours ranges, the file is split into up to
 *     4 segments fetched in PARALLEL, each into its own part file,
 *     then assembled in order. This is the SAME full file, only
 *     fetched faster — never a delta/patch (Saif rejected those
 *     explicitly).
 *   - RESUME: part files and a small meta file (url + total size)
 *     persist in cacheDir/updates/segments/. A failed or interrupted
 *     attempt keeps its completed segments; the next attempt for
 *     the same release resumes each partial segment from its exact
 *     byte offset (Range) instead of starting over. Within an
 *     attempt, each segment retries transient drops with backoff,
 *     resuming from its current length.
 *   - INTEGRITY: the SHA-256 of the assembled/downloaded file is
 *     verified before the installer intent is ever fired — against
 *     the release's published digest when the web layer supplies
 *     one (GitHub API asset digest), otherwise against the running
 *     app's own signing certificate (an update must carry the same
 *     signer). A file that fails verification is deleted and the
 *     sheet shows the error state; an unverified file is NEVER
 *     offered for install.
 *   - FALLBACK: if the server ignores Range (answers 200 to a
 *     ranged request, at probe time or mid-download), the download
 *     silently falls back to the original single-stream path.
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

    private static final int SEGMENT_COUNT = 4;
    private static final long SEGMENT_MIN_TOTAL = 4L * 1024 * 1024;
    private static final int PART_MAX_ATTEMPTS = 6;

    private final WeakReference<Activity> activityRef;
    private final ProgressSink sink;
    private volatile boolean busy = false;
    private volatile String stateJson = "{\"status\":\"idle\"}";

    // Segmented-download progress accounting (0.3.11).
    private final Object progressLock = new Object();
    private int lastEmittedPercent = -2;
    private AtomicLongArray partHave = new AtomicLongArray(0);
    private long[] partLen = new long[0];
    private long segTotal = -1;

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

    /** Segmented progress: sum the per-part byte counts, emit on change. */
    private void emitSegmentProgress() {
        long received = 0;
        for (int i = 0; i < partLen.length; i++) {
            received += Math.min(partHave.get(i), partLen[i]);
        }
        int percent = (segTotal > 0)
                ? (int) Math.min(100, (received * 100L) / segTotal)
                : -1;
        synchronized (progressLock) {
            if (percent == lastEmittedPercent) return;
            lastEmittedPercent = percent;
        }
        emitProgress(received, segTotal);
    }

    @JavascriptInterface
    public void install(final String url) {
        installV2(url, "");
    }

    @JavascriptInterface
    public void installV2(final String url, final String sha256) {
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
        final String expectedSha = normalizeSha256(sha256);
        busy = true;
        synchronized (progressLock) {
            lastEmittedPercent = -2;
        }
        emitProgress(0, -1);
        new Thread(() -> {
            File apk = null;
            try {
                apk = download(activity, url.trim(), expectedSha);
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

    /** Accepts "sha256:AB12…", "AB12…", any case; returns "" when unusable. */
    private static String normalizeSha256(String raw) {
        if (raw == null) return "";
        String s = raw.trim().toLowerCase();
        if (s.startsWith("sha256:")) s = s.substring("sha256:".length());
        if (s.length() != 64) return "";
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (!((c >= '0' && c <= '9') || (c >= 'a' && c <= 'f'))) return "";
        }
        return s;
    }

    private static String hexOf(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) {
            sb.append(Character.forDigit((b >> 4) & 0xF, 16));
            sb.append(Character.forDigit(b & 0xF, 16));
        }
        return sb.toString();
    }

    /**
     * Opens a connection, following redirects MANUALLY so the Range
     * header (when start >= 0) is re-applied on every hop — the
     * platform's automatic redirect handling does not guarantee it,
     * and GitHub asset URLs always redirect to the file host.
     */
    private HttpURLConnection openFollowingRedirects(String url, long start, long end)
            throws Exception {
        String current = url;
        for (int hop = 0; hop < 6; hop++) {
            HttpURLConnection conn = (HttpURLConnection) new URL(current).openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(30_000);
            conn.setReadTimeout(60_000);
            conn.setRequestProperty("User-Agent", "Quranify-Android");
            if (start >= 0) {
                conn.setRequestProperty("Range",
                        "bytes=" + start + "-" + (end >= 0 ? String.valueOf(end) : ""));
            }
            int code = conn.getResponseCode();
            if (code == 301 || code == 302 || code == 303
                    || code == 307 || code == 308) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null) throw new java.io.IOException("redirect without Location");
                current = new URL(new URL(current), loc).toString();
                continue;
            }
            return conn;
        }
        throw new java.io.IOException("too many redirects");
    }

    /** Parses "bytes a-b/total" — returns total, or -1 when unknown. */
    private static long contentRangeTotal(String contentRange) {
        if (contentRange == null) return -1;
        int slash = contentRange.lastIndexOf('/');
        if (slash < 0) return -1;
        try {
            return Long.parseLong(contentRange.substring(slash + 1).trim());
        } catch (Exception e) {
            return -1;
        }
    }

    private File download(Activity activity, String url, String expectedSha)
            throws Exception {
        File dir = new File(activity.getCacheDir(), "updates");
        if (!dir.exists() && !dir.mkdirs()) return null;

        // Probe: a 1-byte ranged request tells us the total size and
        // whether this server honours Range at all.
        HttpURLConnection probe = null;
        long total = -1;
        boolean ranges = false;
        try {
            probe = openFollowingRedirects(url, 0, 0);
            int code = probe.getResponseCode();
            if (code == 206) {
                total = contentRangeTotal(probe.getHeaderField("Content-Range"));
                ranges = total > 0;
                probe.disconnect();
                probe = null;
            } else if (code != 200) {
                // An error response is not a stream to reuse; the
                // single-stream path opens its own connection.
                probe.disconnect();
                probe = null;
            }
            // code == 200: the server ignored Range and is already
            // streaming the whole file — the single-stream path
            // below reuses this very connection.
        } catch (Exception ignored) {
            // Probe failed (offline blip, odd server): the plain
            // single-stream path below is the answer either way.
            if (probe != null) {
                probe.disconnect();
                probe = null;
            }
        }

        if (ranges && total >= SEGMENT_MIN_TOTAL) {
            File assembled = downloadSegmented(activity, dir, url, total, expectedSha);
            if (assembled != null) return assembled;
            // Segmented failed. If the server stopped honouring
            // ranges mid-flight, fall back to single-stream; if it
            // was pure network loss, the parts stay on disk and the
            // NEXT tap resumes them — report the error honestly now
            // instead of silently re-downloading everything.
            if (!segmentRangeRefused) return null;
        }
        return downloadSingleStream(activity, dir, url, expectedSha, probe);
    }

    /** Set when a ranged request is answered 200 mid-segmented-run. */
    private volatile boolean segmentRangeRefused = false;

    /**
     * The original single-stream download (pre-0.3.11 behaviour),
     * now also computing the SHA-256 as it streams and passing the
     * same integrity gate before the file is offered for install.
     * May reuse the probe's already-open 200 connection.
     */
    private File downloadSingleStream(Activity activity, File dir, String url,
            String expectedSha, HttpURLConnection reuse) throws Exception {
        File tmp = new File(dir, "quranify-update.apk.tmp");
        File dest = new File(dir, "quranify-update.apk");
        HttpURLConnection conn = reuse;
        if (conn == null) {
            conn = (HttpURLConnection) new URL(url).openConnection();
            conn.setInstanceFollowRedirects(true);
            conn.setConnectTimeout(30_000);
            conn.setReadTimeout(60_000);
            conn.setRequestProperty("User-Agent", "Quranify-Android");
        }
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream in = conn.getInputStream();
             FileOutputStream out = new FileOutputStream(tmp)) {
            long total = conn.getContentLengthLong();
            long received = 0L;
            int lastPercent = -2;
            byte[] buf = new byte[64 * 1024];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
                digest.update(buf, 0, n);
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
        if (!passesIntegrity(activity, tmp, expectedSha, hexOf(digest.digest()))) {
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

    /**
     * Segmented parallel download with per-part resume. Returns the
     * ready dest file, or null on failure (parts are kept for resume
     * unless the assembled bytes failed integrity, which poisons
     * them — those are deleted).
     */
    private File downloadSegmented(Activity activity, File dir, String url,
            long total, String expectedSha) {
        segmentRangeRefused = false;
        File segDir = new File(dir, "segments");
        if (!segDir.exists() && !segDir.mkdirs()) return null;
        File meta = new File(segDir, "meta.txt");
        boolean fresh = true;
        try {
            if (meta.exists()) {
                StringBuilder sb = new StringBuilder();
                try (FileInputStream in = new FileInputStream(meta)) {
                    byte[] buf = new byte[512];
                    int n;
                    while ((n = in.read(buf)) != -1) {
                        sb.append(new String(buf, 0, n, "UTF-8"));
                    }
                }
                fresh = !sb.toString().equals(url + "\n" + total + "\n");
            }
        } catch (Exception ignored) {
            fresh = true;
        }
        if (fresh) {
            deleteParts(segDir);
            try (FileOutputStream m = new FileOutputStream(meta)) {
                m.write((url + "\n" + total + "\n").getBytes("UTF-8"));
            } catch (Exception ignored) {
                // Meta unwritable: parts still work for THIS attempt;
                // a later attempt simply starts the parts over.
            }
        }

        long segSize = (total + SEGMENT_COUNT - 1) / SEGMENT_COUNT;
        List<long[]> spans = new ArrayList<>();
        for (long s = 0; s < total; s += segSize) {
            spans.add(new long[]{s, Math.min(total - 1, s + segSize - 1)});
        }
        int count = spans.size();
        partLen = new long[count];
        partHave = new AtomicLongArray(count);
        segTotal = total;
        final File[] partFiles = new File[count];
        for (int i = 0; i < count; i++) {
            partLen[i] = spans.get(i)[1] - spans.get(i)[0] + 1;
            partFiles[i] = new File(segDir, "part" + i + ".bin");
            long have = partFiles[i].exists() ? partFiles[i].length() : 0;
            if (have > partLen[i]) {
                // Corrupt/oversized remnant — never trust it.
                //noinspection ResultOfMethodCallIgnored
                partFiles[i].delete();
                have = 0;
            }
            partHave.set(i, have);
        }
        emitSegmentProgress();

        ExecutorService pool = Executors.newFixedThreadPool(count);
        try {
            List<Future<Boolean>> futures = new ArrayList<>();
            for (int i = 0; i < count; i++) {
                final int idx = i;
                final long start = spans.get(i)[0];
                final long end = spans.get(i)[1];
                futures.add(pool.submit((Callable<Boolean>) () ->
                        downloadPart(partFiles[idx], url, start, end, idx)));
            }
            boolean allDone = true;
            for (Future<Boolean> f : futures) {
                try {
                    if (!f.get()) allDone = false;
                } catch (Exception e) {
                    allDone = false;
                }
            }
            if (!allDone) return null;
        } finally {
            pool.shutdownNow();
        }

        // Assemble in order, hashing as we go.
        File tmp = new File(dir, "quranify-update.apk.tmp");
        File dest = new File(dir, "quranify-update.apk");
        MessageDigest digest;
        try {
            digest = MessageDigest.getInstance("SHA-256");
            try (FileOutputStream out = new FileOutputStream(tmp)) {
                byte[] buf = new byte[128 * 1024];
                for (int i = 0; i < count; i++) {
                    try (FileInputStream in = new FileInputStream(partFiles[i])) {
                        int n;
                        while ((n = in.read(buf)) != -1) {
                            out.write(buf, 0, n);
                            digest.update(buf, 0, n);
                        }
                    }
                }
            }
        } catch (Exception e) {
            //noinspection ResultOfMethodCallIgnored
            tmp.delete();
            return null;
        }
        emitProgress(total, total);
        if (tmp.length() != total || tmp.length() < 1_000_000L) {
            //noinspection ResultOfMethodCallIgnored
            tmp.delete();
            deleteParts(segDir);
            //noinspection ResultOfMethodCallIgnored
            meta.delete();
            return null;
        }
        if (!passesIntegrity(activity, tmp, expectedSha, hexOf(digest.digest()))) {
            // Poisoned bytes: never keep them for a "resume".
            //noinspection ResultOfMethodCallIgnored
            tmp.delete();
            deleteParts(segDir);
            //noinspection ResultOfMethodCallIgnored
            meta.delete();
            return null;
        }
        deleteParts(segDir);
        //noinspection ResultOfMethodCallIgnored
        meta.delete();
        if (dest.exists()) {
            //noinspection ResultOfMethodCallIgnored
            dest.delete();
        }
        if (!tmp.renameTo(dest)) return null;
        return dest;
    }

    private void deleteParts(File segDir) {
        File[] files = segDir.listFiles();
        if (files == null) return;
        for (File f : files) {
            if (f.getName().startsWith("part")) {
                //noinspection ResultOfMethodCallIgnored
                f.delete();
            }
        }
    }

    /**
     * One segment, with retry + resume: every attempt re-opens a
     * ranged request starting at the part file's CURRENT length, so
     * a transient drop costs only the in-flight buffer, never the
     * bytes already on disk.
     */
    private boolean downloadPart(File partFile, String url, long start, long end,
            int idx) {
        long expected = end - start + 1;
        for (int attempt = 0; attempt < PART_MAX_ATTEMPTS; attempt++) {
            if (segmentRangeRefused) return false;
            long have = partFile.exists() ? partFile.length() : 0;
            if (have == expected) {
                partHave.set(idx, expected);
                emitSegmentProgress();
                return true;
            }
            if (have > expected) {
                //noinspection ResultOfMethodCallIgnored
                partFile.delete();
                have = 0;
            }
            HttpURLConnection conn = null;
            try {
                conn = openFollowingRedirects(url, start + have, end);
                int code = conn.getResponseCode();
                if (code == 200) {
                    // Server stopped honouring ranges: the caller
                    // falls back to the single-stream path.
                    segmentRangeRefused = true;
                    return false;
                }
                if (code != 206) {
                    throw new java.io.IOException("HTTP " + code);
                }
                String cr = conn.getHeaderField("Content-Range");
                if (cr != null && !cr.startsWith("bytes " + (start + have) + "-")) {
                    throw new java.io.IOException("Content-Range mismatch: " + cr);
                }
                try (InputStream in = conn.getInputStream();
                     FileOutputStream out = new FileOutputStream(partFile, true)) {
                    byte[] buf = new byte[64 * 1024];
                    int n;
                    while ((n = in.read(buf)) != -1) {
                        out.write(buf, 0, n);
                        have += n;
                        partHave.set(idx, Math.min(have, expected));
                        emitSegmentProgress();
                        if (segmentRangeRefused) return false;
                    }
                }
                if (have == expected) {
                    partHave.set(idx, expected);
                    emitSegmentProgress();
                    return true;
                }
                // Short read (clean EOF early): loop resumes.
            } catch (Exception ignored) {
                // Transient failure: back off, then resume from the
                // bytes already on disk.
            } finally {
                if (conn != null) conn.disconnect();
            }
            try {
                Thread.sleep(Math.min(1000L << attempt, 16_000L));
            } catch (InterruptedException ie) {
                Thread.currentThread().interrupt();
                return partFile.exists() && partFile.length() == expected;
            }
        }
        return partFile.exists() && partFile.length() == expected;
    }

    /**
     * The integrity gate every downloaded file must pass before it
     * may be offered to the system installer: the published SHA-256
     * when the web layer supplied one; otherwise proof that the
     * archive carries the SAME signing certificate as the running
     * app (Android would refuse the update otherwise — we refuse
     * earlier and quieter).
     */
    private boolean passesIntegrity(Activity activity, File apkFile,
            String expectedSha, String actualShaHex) {
        if (expectedSha != null && expectedSha.length() == 64) {
            return expectedSha.equalsIgnoreCase(actualShaHex);
        }
        try {
            PackageManager pm = activity.getPackageManager();
            PackageInfo archive;
            PackageInfo own;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                archive = pm.getPackageArchiveInfo(apkFile.getAbsolutePath(),
                        PackageManager.GET_SIGNING_CERTIFICATES);
                own = pm.getPackageInfo(activity.getPackageName(),
                        PackageManager.GET_SIGNING_CERTIFICATES);
                if (archive == null || own == null
                        || archive.signingInfo == null || own.signingInfo == null) {
                    return false;
                }
                Signature[] a = archive.signingInfo.getApkContentsSigners();
                Signature[] o = own.signingInfo.getApkContentsSigners();
                if (a == null || o == null || a.length == 0 || o.length == 0) return false;
                return MessageDigest.isEqual(a[0].toByteArray(), o[0].toByteArray());
            }
            archive = pm.getPackageArchiveInfo(apkFile.getAbsolutePath(),
                    PackageManager.GET_SIGNATURES);
            own = pm.getPackageInfo(activity.getPackageName(),
                    PackageManager.GET_SIGNATURES);
            if (archive == null || own == null
                    || archive.signatures == null || own.signatures == null
                    || archive.signatures.length == 0 || own.signatures.length == 0) {
                return false;
            }
            return MessageDigest.isEqual(
                    archive.signatures[0].toByteArray(),
                    own.signatures[0].toByteArray());
        } catch (Exception e) {
            return false;
        }
    }
}
