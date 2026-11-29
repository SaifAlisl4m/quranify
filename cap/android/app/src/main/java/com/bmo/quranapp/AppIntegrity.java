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
import java.util.Iterator;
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
        PackageManager pm = context.getPackageManager();
        String pkg = context.getPackageName();
        Signature[] signatures;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            PackageInfo info = pm.getPackageInfo(pkg, PackageManager.GET_SIGNING_CERTIFICATES);
            SigningInfo signingInfo = info.signingInfo;
            if (signingInfo == null) return false;
            signatures = signingInfo.hasMultipleSigners()
                    ? signingInfo.getApkContentsSigners()
                    : signingInfo.getSigningCertificateHistory();
        } else {
            @SuppressWarnings("deprecation")
            PackageInfo info = pm.getPackageInfo(pkg, PackageManager.GET_SIGNATURES);
            signatures = info.signatures;
        }
        if (signatures == null || signatures.length == 0) return false;
        CertificateFactory factory = CertificateFactory.getInstance("X.509");
        for (Signature signature : signatures) {
            X509Certificate cert = (X509Certificate) factory.generateCertificate(
                    new ByteArrayInputStream(signature.toByteArray()));
            String digest = sha256Hex(cert.getEncoded());
            if (OFFICIAL_CERT_SHA256.equals(digest)) {
                return true;
            }
        }
        return false;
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
