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
 * Fires one Salawat reminder (v16) and hands the chain back to
 * SalawatScheduler for the next interval.
 *
 * The notification lives on its own channel (salawat_reminder_v3)
 * whose sound is a short spoken clip shipped in res/raw
 * (salawat_voice.ogg, ~2.4 s): a real human voice saying
 * «صلِّ على محمد» — ZEDGE notification sound "Sall alamohamed" by
 * HIMAAMIH, personally picked by the user on 2026-12-01 from three
 * Whisper-verified samples (he chose the short, direct one). It
 * replaces the v0.3.3 clip («اللهم صلِّ وسلِّم على نبينا محمد»,
 * ZEDGE "Sali Alla Muhammad" by Umz1ace), which itself replaced a
 * synthesized clip at the user's 2026-11-30 request. Wording of
 * every clip was verified by automated transcription (Whisper)
 * before shipping; full provenance in
 * ~/workspace/quran-apk/salawat-clip/SOURCE.md and
 * ~/workspace/salawat-samples/SOURCES.md. The channel id moved
 * v1 → v2 with the first clip swap because Android freezes a
 * channel's sound at creation — existing installs would otherwise
 * keep playing the old voice forever.
 *
 * v0.3.10: the channel moves v2 -> v3 at IMPORTANCE_HIGH, for the
 * same reason as the other reminder channels: a fresh id guarantees
 * the voice clip binds exactly as created here on every install
 * (frozen channel state from earlier builds, plus HyperOS's own
 * per-app gating, made the old channel unreliable), and HIGH gives
 * the ordinary WhatsApp-style presentation (icon + banner + sound)
 * the user asked for. The stale v2/v1 channels are deleted on first
 * use. A plain notification — never an alarm.
 *
 * Tapping the notification simply opens the app at Home — no audio or
 * recitation ever starts from it; the only sound is the notification's
 * own spoken clip.
 */
public class SalawatAlarmReceiver extends BroadcastReceiver {

    public static final String ACTION_SALAWAT = "com.bmo.quranapp.salawat.REMIND";

    private static final String CHANNEL_ID = "salawat_reminder_v3";
    private static final String OLD_CHANNEL_ID = "salawat_reminder_v2";
    private static final String OLDEST_CHANNEL_ID = "salawat_reminder";
    private static final int NOTIFICATION_ID = 3200;

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !ACTION_SALAWAT.equals(intent.getAction())) return;
        postNotification(context);
        // Chain: advance the anchor and arm the next interval.
        SalawatScheduler.advanceAndRearm(context);
    }

    private void postNotification(Context context) {
        NotificationManager nm =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Uri sound = Uri.parse("android.resource://" + context.getPackageName()
                + "/" + R.raw.salawat_voice);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            // 0.3.10: remove the frozen earlier channels (see class
            // docs) so they cannot shadow the sounded v3 channel.
            if (nm.getNotificationChannel(OLD_CHANNEL_ID) != null) {
                nm.deleteNotificationChannel(OLD_CHANNEL_ID);
            }
            if (nm.getNotificationChannel(OLDEST_CHANNEL_ID) != null) {
                nm.deleteNotificationChannel(OLDEST_CHANNEL_ID);
            }
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && nm.getNotificationChannel(CHANNEL_ID) == null) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID, "تذكير الصلاة على النبي ﷺ",
                    NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("تذكير صوتي دوري بالصلاة على النبي ﷺ");
            AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            channel.setSound(sound, attrs);
            nm.createNotificationChannel(channel);
        }

        Intent openApp = new Intent(context, MainActivity.class);
        openApp.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(context, 45, openApp,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder builder = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context);
        builder.setContentTitle("الصلاة على النبي ﷺ")
                .setContentText("صلِّ على محمد")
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
