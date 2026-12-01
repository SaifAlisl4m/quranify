package com.bmo.quranapp;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/**
 * Fires the prayer reminders armed by PrayerScheduler (v10) and the
 * daily rollover re-arm.
 *
 * The notification is deliberately simple, exactly as the user asked
 * ("إشعار بسيط قبل ميعاد كل صلاة بخمس دقائق"): text like
 * «صلاة الظهر بعد ٥ دقائق», no vibration. Tapping it just opens the
 * app (the prayer screen lives in the web layer; there is no bridge
 * navigation contract for it, so we simply open the app).
 *
 * v22: the channel moved from IMPORTANCE_LOW ("quranify_prayer_alerts")
 * to IMPORTANCE_DEFAULT under a new id ("quranify_prayer_alerts_v2") —
 * MIUI folds low-importance notifications away so users never saw the
 * warning. Channel importance is immutable once created, hence the new
 * id; the stale low channel is deleted on first use.
 *
 * v24 (0.3.1): at the user's request the alert can carry a soft, calm
 * chime instead of being silent. The web layer publishes its choice in
 * the schedule JSON ("sound": "soft" | "silent", default "soft") and
 * PrayerScheduler forwards it as EXTRA_SOUND on every alarm intent.
 * Channel sound is immutable too, so the soft variant lives on its own
 * channel (sound = the bundled gentle chime R.raw.prayer_chime — THE
 * soft tone chosen in 0.3.1, never substituted) while "silent" keeps
 * posting on the v2 silent channel. No adhan, no vibration either way.
 *
 * v0.3.10: the soft channel moves v3 -> v4 ("quranify_prayer_alerts_v4")
 * at IMPORTANCE_HIGH. Two device findings drove this: (1) on long-
 * upgraded installs the v3 channel could already exist in a state the
 * user never hears (channels are frozen at creation, and HyperOS adds
 * its own per-app gating on top), so a fresh id is the only way to
 * guarantee the chime binds exactly as created here — the stale v3
 * channel is deleted on first use; (2) HIGH gives the ordinary
 * WhatsApp-style presentation the user asked for: icon + heads-up
 * banner + sound. This stays a plain notification — no alarm-clock
 * API, no full-screen intent, nothing that rings like a منبّه.
 */
public class PrayerAlarmReceiver extends BroadcastReceiver {

    public static final String ACTION_PRAYER = "com.bmo.quranapp.prayer.ALERT";
    public static final String ACTION_ROLLOVER = "com.bmo.quranapp.prayer.ROLLOVER";
    public static final String EXTRA_NAME = "prayer_name";
    public static final String EXTRA_TIME = "prayer_time";
    public static final String EXTRA_KEY = "prayer_key";
    public static final String EXTRA_SOUND = "prayer_sound";
    public static final String EXTRA_LEAD = "prayer_lead_minutes";

    private static final String CHANNEL_ID = "quranify_prayer_alerts_v2";
    private static final String CHANNEL_ID_SOUND = "quranify_prayer_alerts_v4";
    private static final String STALE_SOUND_CHANNEL_ID = "quranify_prayer_alerts_v3";
    private static final String OLD_CHANNEL_ID = "quranify_prayer_alerts";
    private static final int NOTIFICATION_ID_BASE = 3000;

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        switch (intent.getAction()) {
            case ACTION_ROLLOVER:
                PrayerScheduler.reschedule(context);
                break;
            case ACTION_PRAYER:
                postNotification(context,
                        intent.getStringExtra(EXTRA_NAME),
                        intent.getStringExtra(EXTRA_KEY),
                        intent.getStringExtra(EXTRA_SOUND),
                        intent.getIntExtra(EXTRA_LEAD, 5));
                break;
            default:
                break;
        }
    }

    private void postNotification(Context context, String prayerName, String prayerKey,
                                  String soundMode, int leadMinutes) {
        // Anything that is not explicitly "silent" means the soft chime
        // (the web layer's default, and the user's 0.3.1 request).
        boolean soft = !"silent".equals(soundMode);
        String channelId = soft ? CHANNEL_ID_SOUND : CHANNEL_ID;
        NotificationManager nm =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            // Drop the stale IMPORTANCE_LOW channel from <= v21 so
            // upgraded installs don't keep the folded-away channel.
            if (nm.getNotificationChannel(OLD_CHANNEL_ID) != null) {
                nm.deleteNotificationChannel(OLD_CHANNEL_ID);
            }
            // 0.3.10: drop the frozen v3 soft channel as well — the
            // alert now posts on v4, created below with the chime.
            if (soft && nm.getNotificationChannel(STALE_SOUND_CHANNEL_ID) != null) {
                nm.deleteNotificationChannel(STALE_SOUND_CHANNEL_ID);
            }
            if (nm.getNotificationChannel(channelId) == null) {
                NotificationChannel channel = new NotificationChannel(
                        channelId, "تنبيهات الصلاة",
                        soft ? NotificationManager.IMPORTANCE_HIGH
                                : NotificationManager.IMPORTANCE_DEFAULT);
                channel.setDescription("تنبيه بسيط قبل كل صلاة بالمدة التي تختارها");
                if (soft) {
                    android.net.Uri soundUri = android.net.Uri.parse(
                            "android.resource://" + context.getPackageName()
                                    + "/" + R.raw.prayer_chime);
                    android.media.AudioAttributes attrs =
                            new android.media.AudioAttributes.Builder()
                                    .setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION)
                                    .setContentType(
                                            android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION)
                                    .build();
                    channel.setSound(soundUri, attrs);
                } else {
                    channel.setSound(null, null);
                }
                channel.enableVibration(false);
                channel.setShowBadge(false);
                nm.createNotificationChannel(channel);
            }
        }

        Intent openApp = new Intent(context, MainActivity.class);
        openApp.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(context, 43, openApp,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        String name = prayerName != null ? prayerName : "";
        Notification.Builder builder = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                ? new Notification.Builder(context, channelId)
                : new Notification.Builder(context);
        builder.setContentTitle("اقتربت الصلاة")
                .setContentText("صلاة " + name + " بعد " + minutesPhrase(leadMinutes))
                .setSmallIcon(R.drawable.ic_stat_crescent)
                .setContentIntent(contentIntent)
                .setAutoCancel(true);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            // Pre-O there are no channels: set the sound on the
            // notification itself (soft chime or silence, per choice).
            if (soft) {
                builder.setSound(android.net.Uri.parse(
                        "android.resource://" + context.getPackageName()
                                + "/" + R.raw.prayer_chime));
            } else {
                builder.setSound(null);
            }
            builder.setVibrate(null);
            builder.setPriority(Notification.PRIORITY_DEFAULT);
        }
        int id = NOTIFICATION_ID_BASE + (prayerKey != null ? (prayerKey.hashCode() & 0x3FF) : 0);
        nm.notify(id, builder.build());
    }

    /**
     * The lead time in words, with the ACTUAL configured minutes (0.3.5 —
     * the user's explicit demand: set 10 and the notification says 10,
     * never a hardcoded five) and sound Arabic plural forms, rendered
     * with Arabic-Indic numerals like the rest of the app.
     */
    private static String minutesPhrase(int minutes) {
        if (minutes <= 1) return "دقيقة واحدة";
        if (minutes == 2) return "دقيقتين";
        if (minutes <= 10) return toArabicIndic(minutes) + " دقائق";
        return toArabicIndic(minutes) + " دقيقةً";
    }

    private static String toArabicIndic(int value) {
        String latin = String.valueOf(value);
        StringBuilder out = new StringBuilder(latin.length());
        for (int i = 0; i < latin.length(); i++) {
            char c = latin.charAt(i);
            out.append(c >= '0' && c <= '9' ? (char) ('٠' + (c - '0')) : c);
        }
        return out.toString();
    }
}
