package com.bmo.quranapp;

import android.content.Context;
import android.content.SharedPreferences;

/**
 * SharedPreferences backing store for the two native features that need
 * data the web layer owns (v10):
 *
 *   - the home-screen widget (Ayah of the Day + last played surah), and
 *   - the native prayer-time reminder alarms (today's schedule + the
 *     "alert 5 minutes before" toggle).
 *
 * MainActivity's existing 1s QuranifyNative.getState() poll is the only
 * writer: it pushes the widget fields whenever they change, and the
 * prayer schedule JSON (already embedded in getState() as "prayer", and
 * also broadcast by the page as a quranify:prayer-schedule event with the
 * same payload) whenever its serialised form changes. Everything else
 * (widget provider, alarm scheduler, boot receiver) only reads.
 */
public final class NativeStore {

    private static final String WIDGET_PREFS = "quranify_widget";
    private static final String PRAYER_PREFS = "quranify_prayer";
    private static final String REMINDER_PREFS = "quranify_reminders";

    // Widget keys
    public static final String KEY_AYAH_TEXT = "ayah_text";
    public static final String KEY_AYAH_SOURCE = "ayah_source";
    public static final String KEY_LAST_TITLE = "last_title";
    public static final String KEY_LAST_SUB = "last_sub";
    public static final String KEY_LAST_PLAYING = "last_playing";
    public static final String KEY_HAS_LAST = "has_last";

    // Fallback ayah shown before the app has ever rendered its Home
    // screen (where the Ayah of the Day card lives): the closing words
    // of Ar-Ra'd 13:28, verbatim.
    public static final String DEFAULT_AYAH_TEXT =
            "أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ";
    public static final String DEFAULT_AYAH_SOURCE = "سورة الرعد · الآية ٢٨";

    // Prayer key: the raw schedule JSON exactly as the web layer emits it
    // ({date, city, alert5, times:[{key,name,time:"HH:MM"}]}).
    public static final String KEY_SCHEDULE_JSON = "schedule_json";

    private NativeStore() {}

    public static SharedPreferences widgetPrefs(Context ctx) {
        return ctx.getSharedPreferences(WIDGET_PREFS, Context.MODE_PRIVATE);
    }

    public static SharedPreferences prayerPrefs(Context ctx) {
        return ctx.getSharedPreferences(PRAYER_PREFS, Context.MODE_PRIVATE);
    }

    /**
     * Stores the latest prayer schedule JSON. Returns true when it
     * actually changed (so the caller re-arms the alarms only then).
     */
    public static boolean savePrayerJson(Context ctx, String json) {
        SharedPreferences prefs = prayerPrefs(ctx);
        String previous = prefs.getString(KEY_SCHEDULE_JSON, null);
        if (json == null ? previous == null : json.equals(previous)) {
            return false;
        }
        prefs.edit().putString(KEY_SCHEDULE_JSON, json).apply();
        return true;
    }

    public static String loadPrayerJson(Context ctx) {
        return prayerPrefs(ctx).getString(KEY_SCHEDULE_JSON, null);
    }

    // ---- Reminder schedules (v16): Friday Al-Kahf + Salawat ----

    // Kahf key: the raw schedule JSON exactly as the web layer emits it
    // in getState().kahf ({enabled, weekday:5, hour:9, minute:0}).
    public static final String KEY_KAHF_JSON = "kahf_json";
    // Salawat key: raw JSON from getState().salawat
    // ({enabled, intervalMinutes: 30|60|120}).
    public static final String KEY_SALAWAT_JSON = "salawat_json";
    // Salawat chain anchor: epoch millis of the next armed fire, kept so
    // re-scheduling (app open, boot) does not keep pushing the next
    // reminder a full interval into the future.
    public static final String KEY_SALAWAT_NEXT = "salawat_next_fire";

    public static SharedPreferences reminderPrefs(Context ctx) {
        return ctx.getSharedPreferences(REMINDER_PREFS, Context.MODE_PRIVATE);
    }

    /** Stores the latest Kahf schedule JSON; true when it changed. */
    public static boolean saveKahfJson(Context ctx, String json) {
        return saveJson(reminderPrefs(ctx), KEY_KAHF_JSON, json);
    }

    public static String loadKahfJson(Context ctx) {
        return reminderPrefs(ctx).getString(KEY_KAHF_JSON, null);
    }

    /** Stores the latest Salawat schedule JSON; true when it changed. */
    public static boolean saveSalawatJson(Context ctx, String json) {
        return saveJson(reminderPrefs(ctx), KEY_SALAWAT_JSON, json);
    }

    public static String loadSalawatJson(Context ctx) {
        return reminderPrefs(ctx).getString(KEY_SALAWAT_JSON, null);
    }

    private static boolean saveJson(SharedPreferences prefs, String key, String json) {
        String previous = prefs.getString(key, null);
        if (json == null ? previous == null : json.equals(previous)) {
            return false;
        }
        prefs.edit().putString(key, json).apply();
        return true;
    }
}
