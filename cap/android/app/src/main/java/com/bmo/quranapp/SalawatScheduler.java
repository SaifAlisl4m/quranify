package com.bmo.quranapp;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONObject;

/**
 * Native Salawat reminder chain (v16): while the user keeps the
 * Settings toggle on, an alarm fires every intervalMinutes and
 * SalawatAlarmReceiver posts the voiced reminder, then re-arms.
 *
 * Source of truth: the web layer. It publishes the setting inside
 * QuranifyNative.getState() as
 *   salawat: {enabled, intervalMinutes: 30|60|120}
 * (the same payload it broadcasts as quranify:salawat-schedule).
 * MainActivity copies that JSON into NativeStore whenever it changes
 * and calls reschedule().
 *
 * The next fire time is anchored in NativeStore: reschedule() (called
 * on app open and on boot, when no alarm survives) keeps an existing
 * future anchor instead of pushing the reminder a full interval later
 * every time the app opens. The receiver advances the anchor by one
 * interval per fire (skipping intervals already past, e.g. after the
 * device was off), so the cadence stays steady. Turning the toggle off
 * — or changing the interval — cancels the chain and clears/re-seeds
 * the anchor.
 */
public final class SalawatScheduler {

    static final int REQ_SALAWAT = 9302;
    private static final int DEFAULT_INTERVAL_MINUTES = 60;

    private SalawatScheduler() {}

    public static void reschedule(Context context) {
        AlarmManager alarms =
                (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        cancel(context, alarms);

        int interval = enabledIntervalMinutes(context);
        SharedPreferences prefs = NativeStore.reminderPrefs(context);
        if (interval <= 0) {
            prefs.edit().remove(NativeStore.KEY_SALAWAT_NEXT).apply();
            return;
        }
        long intervalMs = interval * 60_000L;
        long now = System.currentTimeMillis();
        long next = prefs.getLong(NativeStore.KEY_SALAWAT_NEXT, 0L);
        if (next <= now) {
            next = now + intervalMs;
            prefs.edit().putLong(NativeStore.KEY_SALAWAT_NEXT, next).apply();
        }
        arm(context, alarms, next);
    }

    /**
     * Called by the receiver right after a fire: advance the anchor by
     * whole intervals until it is in the future, then arm it. Returns
     * silently when the toggle was turned off in the meantime.
     */
    static void advanceAndRearm(Context context) {
        int interval = enabledIntervalMinutes(context);
        SharedPreferences prefs = NativeStore.reminderPrefs(context);
        if (interval <= 0) {
            prefs.edit().remove(NativeStore.KEY_SALAWAT_NEXT).apply();
            return;
        }
        long intervalMs = interval * 60_000L;
        long now = System.currentTimeMillis();
        long next = prefs.getLong(NativeStore.KEY_SALAWAT_NEXT, 0L);
        if (next <= 0L) next = now;
        while (next <= now) {
            next += intervalMs;
        }
        prefs.edit().putLong(NativeStore.KEY_SALAWAT_NEXT, next).apply();
        AlarmManager alarms =
                (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        arm(context, alarms, next);
    }

    /** Interval in minutes when enabled, or -1 when disabled/absent. */
    private static int enabledIntervalMinutes(Context context) {
        String json = NativeStore.loadSalawatJson(context);
        if (json == null) return -1;
        try {
            JSONObject schedule = new JSONObject(json);
            if (!schedule.optBoolean("enabled", false)) return -1;
            int iv = schedule.optInt("intervalMinutes", DEFAULT_INTERVAL_MINUTES);
            // 0.3.5: the user may pick ANY interval (presets 30/60/120 or a
            // custom value) — accept the sane range, never force a preset.
            return (iv >= 5 && iv <= 720) ? iv : DEFAULT_INTERVAL_MINUTES;
        } catch (Exception e) {
            return -1;
        }
    }

    private static void arm(Context context, AlarmManager alarms, long triggerAt) {
        Intent intent = new Intent(context, SalawatAlarmReceiver.class);
        intent.setAction(SalawatAlarmReceiver.ACTION_SALAWAT);
        setExactOrFallback(alarms, triggerAt, pendingBroadcast(context, intent));
    }

    private static void cancel(Context context, AlarmManager alarms) {
        Intent intent = new Intent(context, SalawatAlarmReceiver.class);
        intent.setAction(SalawatAlarmReceiver.ACTION_SALAWAT);
        alarms.cancel(pendingBroadcast(context, intent));
    }

    private static PendingIntent pendingBroadcast(Context context, Intent intent) {
        return PendingIntent.getBroadcast(context, REQ_SALAWAT, intent,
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
