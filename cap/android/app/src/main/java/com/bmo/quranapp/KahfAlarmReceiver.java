package com.bmo.quranapp;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;

/**
 * Fires the Friday Al-Kahf reminder armed by KahfScheduler (v16).
 *
 * The notification lives on its own channel (kahf_reminder_v2) whose
 * sound is a short, soft birdsong clip shipped in res/raw
 * (kahf_birds.ogg — a Common Blackbird song excerpt, CC BY 4.0; see
 * CREDITS.md). A fresh channel id matters: Android freezes a channel's
 * sound at creation, so the sound can only ever take effect on a
 * channel that was created with it.
 *
 * v0.3.10: the channel moves kahf_reminder -> kahf_reminder_v2 at
 * IMPORTANCE_HIGH. Root cause of the silent Kahf reminder on upgraded
 * installs: the ORIGINAL Phase 42 contract specified a SILENT
 * notification, so the first shipped channel under the old id was
 * created silent; the birdsong was added to the creation code later
 * but the id never changed, and the create-only-if-missing logic kept
 * the frozen silent channel forever. The stale channel is deleted on
 * first use. HIGH gives the ordinary WhatsApp-style presentation
 * (icon + banner + sound) — a plain notification, never an alarm.
 *
 * v0.3.13: the channel moves again, kahf_reminder_v2 ->
 * kahf_reminder_v3, same birdsong, same HIGH importance, and BOTH
 * stale ids are deleted on first use. Saif's device still got no
 * audible Kahf sound on v0.3.12 (2026-12-05 report), and Android
 * freezes a channel's sound at creation — a channel the system (or a
 * MIUI default applied at creation time) froze without sound can
 * never be repaired in place, only replaced. A fresh id is the only
 * guaranteed way to make the ordered notification sound take effect.
 * The Friday 09:00 arming itself was re-verified end to end for this
 * patch (web payload hour:9 -> KahfScheduler HOUR_OF_DAY) and needed
 * no change.
 *
 * Tapping the notification opens MainActivity with EXTRA_OPEN_KAHF;
 * MainActivity forwards the flag to the web layer
 * (window.__quranifyOpenKahf + a quranify:open-kahf event), which loads
 * Surah 18 PAUSED in the last-used reciter's voice. No audio or
 * recitation ever starts from the notification itself — the only sound
 * is the notification's own birdsong clip.
 */
public class KahfAlarmReceiver extends BroadcastReceiver {

    public static final String ACTION_KAHF = "com.bmo.quranapp.kahf.REMIND";

    private static final String CHANNEL_ID = "kahf_reminder_v3";
    private static final String OLD_CHANNEL_ID = "kahf_reminder";
    private static final String PREV_CHANNEL_ID = "kahf_reminder_v2";
    private static final int NOTIFICATION_ID = 3100;

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !ACTION_KAHF.equals(intent.getAction())) return;
        postNotification(context);
        // Chain: arm next Friday's alarm right away.
        KahfScheduler.reschedule(context);
    }

    private void postNotification(Context context) {
        NotificationManager nm =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Uri sound = Uri.parse("android.resource://" + context.getPackageName()
                + "/" + R.raw.kahf_birds);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            // 0.3.10: remove the frozen silent-era channel (see class
            // docs) so it cannot shadow the sounded channel.
            // 0.3.13: the v2 channel goes too — v3 replaces it.
            if (nm.getNotificationChannel(OLD_CHANNEL_ID) != null) {
                nm.deleteNotificationChannel(OLD_CHANNEL_ID);
            }
            if (nm.getNotificationChannel(PREV_CHANNEL_ID) != null) {
                nm.deleteNotificationChannel(PREV_CHANNEL_ID);
            }
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && nm.getNotificationChannel(CHANNEL_ID) == null) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID, "تذكير سورة الكهف", NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("تذكير صباح الجمعة بسورة الكهف، بصوت عصافير هادئ");
            AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            channel.setSound(sound, attrs);
            nm.createNotificationChannel(channel);
        }

        Intent openApp = new Intent(context, MainActivity.class);
        openApp.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        openApp.putExtra(MainActivity.EXTRA_OPEN_KAHF, true);
        PendingIntent contentIntent = PendingIntent.getActivity(context, 44, openApp,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder builder = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context);
        builder.setContentTitle("سورة الكهف")
                .setContentText("يوم الجمعة — اضغط لفتح السورة جاهزة للتشغيل")
                .setSmallIcon(R.drawable.ic_stat_crescent)
                .setContentIntent(contentIntent)
                .setAutoCancel(true);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            // Pre-O there are no channels: set the sound on the notification.
            builder.setSound(sound);
            builder.setPriority(Notification.PRIORITY_DEFAULT);
        }
        nm.notify(NOTIFICATION_ID, builder.build());
    }
}
