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
 * The notification lives on its own channel (salawat_reminder) whose
 * sound is a short spoken clip shipped in res/raw (salawat_voice.ogg,
 * ~1.7 s): a calm, clear Arabic voice saying exactly «صلِّ على محمد» —
 * nothing before it, nothing after it (the user's final wording). The
 * clip is synthesized with Google Translate's Arabic TTS (gTTS) and
 * was verified by automated transcription (Whisper) before shipping;
 * see CREDITS.md for the provenance. A dedicated channel id matters:
 * Android freezes a channel's sound at creation. Importance is
 * DEFAULT so the voice plays without a heads-up intrusion.
 *
 * Tapping the notification simply opens the app at Home — no audio or
 * recitation ever starts from it; the only sound is the notification's
 * own spoken clip.
 */
public class SalawatAlarmReceiver extends BroadcastReceiver {

    public static final String ACTION_SALAWAT = "com.bmo.quranapp.salawat.REMIND";

    private static final String CHANNEL_ID = "salawat_reminder";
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
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && nm.getNotificationChannel(CHANNEL_ID) == null) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID, "تذكير الصلاة على النبي ﷺ",
                    NotificationManager.IMPORTANCE_DEFAULT);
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
