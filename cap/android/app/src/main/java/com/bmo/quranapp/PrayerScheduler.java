package com.bmo.quranapp;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Native prayer reminders (v10): one exact alarm 5 minutes before each
 * prayer, posting the simple silent notification built by
 * PrayerAlarmReceiver.
 *
 * Source of truth: the web layer. It fetches today's times from the
 * Aladhan API (method 5, Egyptian General Authority of Survey) for the
 * user's chosen city/GPS fix, and publishes the schedule inside
 * QuranifyNative.getState() as
 *   {date, city, alert5, times:[{key, name, time:"HH:MM"}]}
 * MainActivity copies that JSON into NativeStore whenever it changes
 * and calls reschedule(); this class also re-arms on boot / app update
 * (QuranifyBootReceiver) and at each day rollover.
 *
 * Honest limits, by design:
 *   - Only the day the web layer last fetched is known exactly. For a
 *     fully closed app, tomorrow's alarms are armed from the same
 *     cached "HH:MM" times (prayer times drift ~1 minute per day), and
 *     a 00:10 rollover alarm re-arms each new day from the cache. The
 *     moment the user opens the app, the web layer pushes the exact
 *     fresh schedule and everything is re-armed precisely.
 *   - Exact alarms need a grant: USE_EXACT_ALARM (declared, granted at
 *     install on API 33+) or the user's SCHEDULE_EXACT_ALARM grant.
 *     Without either, alarms degrade to setAndAllowWhileIdle, which
 *     Android may delay by a few minutes under Doze.
 */
public final class PrayerScheduler {

    static final int REQ_BASE = 9200;       // + dayOffset*16 + prayer index
    static final int REQ_ROLLOVER = 9299;
    private static final int LEAD_MINUTES = 5;
    private static final int MAX_PRAYERS = 8;

    private PrayerScheduler() {}

    public static void reschedule(Context context) {
        AlarmManager alarms =
                (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        cancelAll(context, alarms);

        String json = NativeStore.loadPrayerJson(context);
        if (json == null) return;
        JSONArray times;
        String soundMode = "soft";
        int leadMinutes = LEAD_MINUTES;
        try {
            JSONObject schedule = new JSONObject(json);
            if (!schedule.optBoolean("alert5", false)) return;
            // "sound": "soft" | "silent" — published by the web layer
            // with every schedule (0.3.1); absent on older caches, and
            // the default matches the web layer's own default: soft.
            soundMode = schedule.optString("sound", "soft");
            // "beforeMinutes": the user's own lead time (0.3.5) — presets
            // or any custom value; absent on older caches, default 5.
            int before = schedule.optInt("beforeMinutes", LEAD_MINUTES);
            if (before >= 1 && before <= 180) leadMinutes = before;
            times = schedule.optJSONArray("times");
        } catch (Exception e) {
            return;
        }
        if (times == null || times.length() == 0) return;

        long now = System.currentTimeMillis();
        // Arm today (offset 0) and tomorrow (offset 1) from the cached
        // times; past instants are skipped, so effectively only the
        // remaining prayers of today plus all of tomorrow get alarms.
        for (int dayOffset = 0; dayOffset <= 1; dayOffset++) {
            for (int i = 0; i < times.length() && i < MAX_PRAYERS; i++) {
                JSONObject entry = times.optJSONObject(i);
                if (entry == null) continue;
                long prayerAt = instantFor(entry.optString("time", ""), dayOffset);
                if (prayerAt < 0) continue;
                long triggerAt = prayerAt - leadMinutes * 60_000L;
                if (triggerAt <= now) continue;
                Intent intent = new Intent(context, PrayerAlarmReceiver.class);
                intent.setAction(PrayerAlarmReceiver.ACTION_PRAYER);
                intent.putExtra(PrayerAlarmReceiver.EXTRA_NAME, entry.optString("name", ""));
                intent.putExtra(PrayerAlarmReceiver.EXTRA_TIME, entry.optString("time", ""));
                intent.putExtra(PrayerAlarmReceiver.EXTRA_KEY, entry.optString("key", "p" + i));
                intent.putExtra(PrayerAlarmReceiver.EXTRA_SOUND, soundMode);
                intent.putExtra(PrayerAlarmReceiver.EXTRA_LEAD, leadMinutes);
                setExactOrFallback(context, alarms, triggerAt,
                        pendingBroadcast(context, REQ_BASE + dayOffset * 16 + i, intent));
            }
        }

        // Day rollover: re-arm from the cache shortly after midnight so
        // a never-opened app keeps reminding (see class docs for the
        // accuracy caveat).
        Calendar rollover = Calendar.getInstance();
        rollover.set(Calendar.HOUR_OF_DAY, 0);
        rollover.set(Calendar.MINUTE, 10);
        rollover.set(Calendar.SECOND, 0);
        rollover.set(Calendar.MILLISECOND, 0);
        if (rollover.getTimeInMillis() <= now) {
            rollover.add(Calendar.DAY_OF_YEAR, 1);
        }
        Intent rolloverIntent = new Intent(context, PrayerAlarmReceiver.class);
        rolloverIntent.setAction(PrayerAlarmReceiver.ACTION_ROLLOVER);
        setExactOrFallback(context, alarms, rollover.getTimeInMillis(),
                pendingBroadcast(context, REQ_ROLLOVER, rolloverIntent));
    }

    private static void cancelAll(Context context, AlarmManager alarms) {
        for (int dayOffset = 0; dayOffset <= 1; dayOffset++) {
            for (int i = 0; i < MAX_PRAYERS; i++) {
                Intent intent = new Intent(context, PrayerAlarmReceiver.class);
                alarms.cancel(pendingBroadcast(context, REQ_BASE + dayOffset * 16 + i, intent));
            }
        }
        Intent rolloverIntent = new Intent(context, PrayerAlarmReceiver.class);
        alarms.cancel(pendingBroadcast(context, REQ_ROLLOVER, rolloverIntent));
    }

    private static PendingIntent pendingBroadcast(Context context, int requestCode, Intent intent) {
        return PendingIntent.getBroadcast(context, requestCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void setExactOrFallback(Context context, AlarmManager alarms,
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
            // Exact-alarm grant revoked between check and set: degrade.
            try {
                alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, operation);
            } catch (Exception ignored) {
            }
        }
    }

    /** Epoch millis for an "HH:MM" local time on today + dayOffset, or -1. */
    private static long instantFor(String hhmm, int dayOffset) {
        try {
            String[] parts = hhmm.split(":");
            int hour = Integer.parseInt(parts[0].trim());
            int minute = Integer.parseInt(parts[1].trim());
            Calendar cal = Calendar.getInstance();
            cal.set(Calendar.HOUR_OF_DAY, hour);
            cal.set(Calendar.MINUTE, minute);
            cal.set(Calendar.SECOND, 0);
            cal.set(Calendar.MILLISECOND, 0);
            if (dayOffset != 0) {
                cal.add(Calendar.DAY_OF_YEAR, dayOffset);
            }
            return cal.getTimeInMillis();
        } catch (Exception e) {
            return -1L;
        }
    }
}
