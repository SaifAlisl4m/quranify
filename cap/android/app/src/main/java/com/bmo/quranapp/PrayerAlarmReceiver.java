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
 * The notification is deliberately simple and silent, exactly as the
 * user asked ("إشعار بسيط قبل ميعاد كل صلاة بخمس دقائق"): a
 * low-importance channel with no sound and no vibration, text like
 * «صلاة الظهر بعد ٥ دقائق». No adhan, no sound ever starts from it —
 * consistent with the app's standing no-autoplay rule. Tapping it just
 * opens the app (the prayer screen lives in the web layer; there is no
 * bridge navigation contract for it, so we simply open the app).
 */
public class PrayerAlarmReceiver extends BroadcastReceiver {

    public static final String ACTION_PRAYER = "com.bmo.quranapp.prayer.ALERT";
    public static final String ACTION_ROLLOVER = "com.bmo.quranapp.prayer.ROLLOVER";
    public static final String EXTRA_NAME = "prayer_name";
    public static final String EXTRA_TIME = "prayer_time";
    public static final String EXTRA_KEY = "prayer_key";

    private static final String CHANNEL_ID = "quranify_prayer_alerts";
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
                        intent.getStringExtra(EXTRA_KEY));
                break;
            default:
                break;
        }
    }

    private void postNotification(Context context, String prayerName, String prayerKey) {
        NotificationManager nm =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && nm.getNotificationChannel(CHANNEL_ID) == null) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID, "تنبيهات الصلاة", NotificationManager.IMPORTANCE_LOW);
            channel.setDescription("تنبيه بسيط قبل كل صلاة بخمس دقائق");
            channel.setSound(null, null);
            channel.enableVibration(false);
            channel.setShowBadge(false);
            nm.createNotificationChannel(channel);
        }

        Intent openApp = new Intent(context, MainActivity.class);
        openApp.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(context, 43, openApp,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        String name = prayerName != null ? prayerName : "";
        Notification.Builder builder = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context);
        builder.setContentTitle("اقتربت الصلاة")
                .setContentText("صلاة " + name + " بعد ٥ دقائق")
                .setSmallIcon(R.drawable.ic_stat_crescent)
                .setContentIntent(contentIntent)
                .setAutoCancel(true);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            // Pre-O there are no channels: silence the notification itself.
            builder.setSound(null);
            builder.setVibrate(null);
            builder.setPriority(Notification.PRIORITY_LOW);
        }
        int id = NOTIFICATION_ID_BASE + (prayerKey != null ? (prayerKey.hashCode() & 0x3FF) : 0);
        nm.notify(id, builder.build());
    }
}
