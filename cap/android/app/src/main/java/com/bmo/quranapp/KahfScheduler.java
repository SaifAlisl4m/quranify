package com.bmo.quranapp;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.util.Calendar;
import org.json.JSONObject;

/**
 * Native Friday Al-Kahf reminder (v16): one exact alarm every Friday at
 * 09:00 local, posting the birdsong-sound notification built by
 * KahfAlarmReceiver.
 *
 * Source of truth: the web layer. Its Settings toggle publishes the
 * schedule inside QuranifyNative.getState() as
 *   kahf: {enabled, weekday:5, hour:9, minute:0}
 * (weekday uses the JS Date.getDay() convention: 5 = Friday) — the same
 * payload it broadcasts as the quranify:kahf-schedule event.
 * MainActivity copies that JSON into NativeStore whenever it changes
 * and calls reschedule(); the receiver re-arms for the following Friday
 * after each fire, and QuranifyBootReceiver re-arms after reboot / app
 * update. The schedule values are read from the JSON with the spec
 * values (Friday 09:00) as fallback, so the shell follows the web layer
 * if it ever changes them.
 *
 * Exact alarms follow the same grant rules as PrayerScheduler: without
 * an exact-alarm grant the alarm degrades to setAndAllowWhileIdle.
 */
public final class KahfScheduler {

    static final int REQ_KAHF = 9301;
    private static final int DEFAULT_HOUR = 9;
    private static final int DEFAULT_MINUTE = 0;

    private KahfScheduler() {}

    public static void reschedule(Context context) {
        AlarmManager alarms =
                (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        cancel(context, alarms);

        String json = NativeStore.loadKahfJson(context);
        if (json == null) return;
        int hour = DEFAULT_HOUR;
        int minute = DEFAULT_MINUTE;
        try {
            JSONObject schedule = new JSONObject(json);
            if (!schedule.optBoolean("enabled", false)) return;
            hour = schedule.optInt("hour", DEFAULT_HOUR);
            minute = schedule.optInt("minute", DEFAULT_MINUTE);
        } catch (Exception e) {
            return;
        }

        long triggerAt = nextFridayAt(hour, minute);
        Intent intent = new Intent(context, KahfAlarmReceiver.class);
        intent.setAction(KahfAlarmReceiver.ACTION_KAHF);
        setExactOrFallback(alarms, triggerAt, pendingBroadcast(context, intent));
    }

    private static void cancel(Context context, AlarmManager alarms) {
        Intent intent = new Intent(context, KahfAlarmReceiver.class);
        intent.setAction(KahfAlarmReceiver.ACTION_KAHF);
        alarms.cancel(pendingBroadcast(context, intent));
    }

    /** Epoch millis of the next Friday at hour:minute local (today if still ahead). */
    static long nextFridayAt(int hour, int minute) {
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, hour);
        cal.set(Calendar.MINUTE, minute);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        int add = (Calendar.FRIDAY - cal.get(Calendar.DAY_OF_WEEK) + 7) % 7;
        if (add == 0 && cal.getTimeInMillis() <= System.currentTimeMillis()) {
            add = 7;
        }
        cal.add(Calendar.DAY_OF_YEAR, add);
        return cal.getTimeInMillis();
    }

    private static PendingIntent pendingBroadcast(Context context, Intent intent) {
        return PendingIntent.getBroadcast(context, REQ_KAHF, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void setExactOrFallback(AlarmManager alarms,
                                           long triggerAt, PendingIntent operation) {
        boolean exactAllowed = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            try {
                exactAllowed = alarms.canScheduleExactAlarms();
            } catch (Exception e) {
                exactAllowed = false;
            }
        }
        try {
            if (exactAllowed) {
                alarms.setExactAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP, triggerAt, operation);
            } else {
                alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, operation);
            }
        } catch (SecurityException e) {
            try {
                alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, operation);
            } catch (Exception ignored) {
            }
        }
    }
}
