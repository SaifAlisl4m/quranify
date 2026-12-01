package com.bmo.quranapp;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/**
 * Home-screen widget (v10): Ayah of the Day + last played surah with a
 * play/pause button, in the app's dark glass style (deep navy, gold
 * accents). A standard RemoteViews widget — no custom views, nothing
 * exotic for OEM launchers (MIUI included) to choke on.
 *
 * Data flow: the widget renders exclusively from SharedPreferences
 * (NativeStore widget prefs), which MainActivity keeps fresh from the
 * web layer while it is alive (player state from
 * QuranifyNative.getState(), the ayah from the Home screen's
 * Ayah-of-the-Day card). Before the app has ever run, the widget shows
 * a built-in fallback ayah (Ar-Ra'd 28) and tapping it opens the app.
 *
 * The play/pause button broadcasts to WidgetActionReceiver: if the app
 * is alive it toggles the web player through MediaBridge; if the app is
 * fully closed it launches MainActivity with a resume request — an
 * explicit user tap, so starting playback then is correct.
 */
public class QuranifyWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int id : appWidgetIds) {
            manager.updateAppWidget(id, buildViews(context));
        }
    }

    /** Re-renders every placed widget instance from the latest prefs. */
    public static void updateAll(Context context) {
        try {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            ComponentName name = new ComponentName(context, QuranifyWidgetProvider.class);
            int[] ids = manager.getAppWidgetIds(name);
            if (ids == null || ids.length == 0) return;
            RemoteViews views = buildViews(context);
            for (int id : ids) {
                manager.updateAppWidget(id, views);
            }
        } catch (Exception ignored) {
            // Widget refresh is best-effort; never crash the caller.
        }
    }

    static RemoteViews buildViews(Context context) {
        SharedPreferences prefs = NativeStore.widgetPrefs(context);
        String ayahText = prefs.getString(NativeStore.KEY_AYAH_TEXT, NativeStore.DEFAULT_AYAH_TEXT);
        String ayahSource = prefs.getString(NativeStore.KEY_AYAH_SOURCE, NativeStore.DEFAULT_AYAH_SOURCE);
        boolean hasLast = prefs.getBoolean(NativeStore.KEY_HAS_LAST, false);
        String lastTitle = prefs.getString(NativeStore.KEY_LAST_TITLE, "");
        String lastSub = prefs.getString(NativeStore.KEY_LAST_SUB, "");
        boolean playing = prefs.getBoolean(NativeStore.KEY_LAST_PLAYING, false);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_quranify);
        views.setTextViewText(R.id.widget_ayah_text, ayahText);
        views.setTextViewText(R.id.widget_ayah_source, ayahSource);
        views.setTextViewText(R.id.widget_last_title, hasLast ? lastTitle : "Quranify");
        views.setTextViewText(R.id.widget_last_sub,
                hasLast ? lastSub : "اضغط لفتح التطبيق والاستماع");
        views.setImageViewResource(R.id.widget_btn_toggle,
                playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play);
        views.setContentDescription(R.id.widget_btn_toggle,
                playing ? "إيقاف مؤقت" : "تشغيل آخر سورة");

        // Whole body opens the app.
        Intent openApp = new Intent(context, MainActivity.class);
        openApp.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openIntent = PendingIntent.getActivity(context, 41, openApp,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_root, openIntent);

        // Play/pause goes to the dedicated receiver.
        Intent toggle = new Intent(context, WidgetActionReceiver.class);
        toggle.setAction(WidgetActionReceiver.ACTION_TOGGLE);
        PendingIntent toggleIntent = PendingIntent.getBroadcast(context, 42, toggle,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_btn_toggle, toggleIntent);
        return views;
    }
}
