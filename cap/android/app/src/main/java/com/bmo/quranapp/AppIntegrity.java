package com.bmo.quranapp;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.content.pm.SigningInfo;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Build;
import android.util.TypedValue;
import android.view.Gravity;
import android.widget.TextView;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.security.MessageDigest;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import org.json.JSONObject;

/**
 * Anti-tamper protection (v19 / 0.2.8).
 *
 * Two independent checks run once at startup, before the web app is
 * allowed to load:
 *
 * 1) Signature self-verification — the app reads its OWN signing
 *    certificate through PackageManager, hashes it (SHA-256) and
 *    compares it to the official Quranify release certificate. Any
 *    re-signed copy (which is what every modified clone must be,
 *    because the release keystore is private) fails here.
 *
 * 2) Bundled-asset integrity — the build embeds a signed manifest
 *    (assets/integrity.json) with the SHA-256 of every file under
 *    assets/public/. At first launch each file is re-hashed and
 *    compared, so a tampered web bundle (injected ads/code) is caught
 *    even before the signature layer is considered.
 *
 * On any mismatch the activity replaces its content with a plain
 * native Arabic notice and the web app never loads.
 */
public final class AppIntegrity {

    /** SHA-256 of the official Quranify release signing certificate. */
    private static final String OFFICIAL_CERT_SHA256 =
            "ea0c98604883e0b14966dc2d244eb237168aff6ff7e7b994257d7b3f90e38c41";

    private static final String MANIFEST_ASSET = "integrity.json";
    private static final String PUBLIC_PREFIX = "public/";

    private AppIntegrity() {}

    /** True only when BOTH checks pass. Any doubt fails closed. */
    public static boolean verify(Context context) {
        try {
            return verifySignature(context) && verifyAssets(context);
        } catch (Exception e) {
            return false;
        }
    }

    // ---- Check 1: own signing certificate ----

    private static boolean verifySignature(Context context) throws Exception {
        return signingCertDigests(context).contains(OFFICIAL_CERT_SHA256);
    }

    /**
     * SHA-256 fingerprint (lowercase hex, no separators) of THIS
     * running copy's signing certificate — the same computation
     * verifySignature() checks against the official value, computed
     * once and cached. Exposed to the web layer (v20 / 0.2.9) so the
     * About screen's «سلامة النسخة» section can show the fingerprint
     * of the copy actually running and compare it with the official
     * one. Returns null when the certificate cannot be read.
     */
    private static String cachedCertSha256;

    public static synchronized String signingCertSha256(Context context) {
        if (cachedCertSha256 != null) return cachedCertSha256;
        try {
            List<String> digests = signingCertDigests(context);
            if (!digests.isEmpty()) {
                cachedCertSha256 = digests.get(0);
            }
        } catch (Exception ignored) {
            // Leave null: the web layer then shows its browser text.
        }
        return cachedCertSha256;
    }

    /** SHA-256 digests of every signing certificate of this APK. */
    private static List<String> signingCertDigests(Context context) throws Exception {
        PackageManager pm = context.getPackageManager();
        String pkg = context.getPackageName();
        Signature[] signatures;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            PackageInfo info = pm.getPackageInfo(pkg, PackageManager.GET_SIGNING_CERTIFICATES);
            SigningInfo signingInfo = info.signingInfo;
            if (signingInfo == null) return new ArrayList<>();
            signatures = signingInfo.hasMultipleSigners()
                    ? signingInfo.getApkContentsSigners()
                    : signingInfo.getSigningCertificateHistory();
        } else {
            @SuppressWarnings("deprecation")
            PackageInfo info = pm.getPackageInfo(pkg, PackageManager.GET_SIGNATURES);
            signatures = info.signatures;
        }
        List<String> digests = new ArrayList<>();
        if (signatures == null) return digests;
        CertificateFactory factory = CertificateFactory.getInstance("X.509");
        for (Signature signature : signatures) {
            X509Certificate cert = (X509Certificate) factory.generateCertificate(
                    new ByteArrayInputStream(signature.toByteArray()));
            digests.add(sha256Hex(cert.getEncoded()));
        }
        return digests;
    }

    // ---- Check 2: bundled web assets vs the signed manifest ----

    private static boolean verifyAssets(Context context) throws Exception {
        String manifestText;
        try (InputStream in = context.getAssets().open(MANIFEST_ASSET)) {
            manifestText = readAll(in);
        }
        JSONObject manifest = new JSONObject(manifestText);
        JSONObject files = manifest.getJSONObject("files");
        Iterator<String> keys = files.keys();
        while (keys.hasNext()) {
            String path = keys.next();
            String expected = files.getString(path);
            String actual;
            try (InputStream in = context.getAssets().open(PUBLIC_PREFIX + path)) {
                actual = sha256Hex(in);
            }
            if (!expected.equals(actual)) {
                return false;
            }
        }
        return true;
    }

    // ---- Failure UI ----

    /** Plain native notice shown instead of the app when a check fails. */
    public static TextView blockedView(Context context) {
        TextView view = new TextView(context);
        view.setText("هذه النسخة غير رسمية — حمّل Quranify من مصدره الرسمي");
        view.setTextColor(Color.rgb(244, 245, 248));
        view.setBackgroundColor(Color.rgb(7, 8, 11));
        view.setGravity(Gravity.CENTER);
        view.setTypeface(Typeface.DEFAULT_BOLD);
        view.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18);
        int pad = (int) (32 * context.getResources().getDisplayMetrics().density);
        view.setPadding(pad, pad, pad, pad);
        return view;
    }

    // ---- Helpers ----

    private static String readAll(InputStream in) throws Exception {
        byte[] buffer = new byte[8192];
        StringBuilder out = new StringBuilder();
        int read;
        while ((read = in.read(buffer)) != -1) {
            out.append(new String(buffer, 0, read, "UTF-8"));
        }
        return out.toString();
    }

    private static String sha256Hex(byte[] data) throws Exception {
        return toHex(MessageDigest.getInstance("SHA-256").digest(data));
    }

    private static String sha256Hex(InputStream in) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        byte[] buffer = new byte[16384];
        int read;
        while ((read = in.read(buffer)) != -1) {
            digest.update(buffer, 0, read);
        }
        return toHex(digest.digest());
    }

    private static String toHex(byte[] bytes) {
        StringBuilder out = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) {
            out.append(Character.forDigit((b >> 4) & 0xF, 16));
            out.append(Character.forDigit(b & 0xF, 16));
        }
        return out.toString();
    }
}
