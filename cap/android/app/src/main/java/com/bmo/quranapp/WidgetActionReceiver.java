package com.bmo.quranapp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

/**
 * Handles the home-screen widget's play/pause button (v10).
 *
 * Two cases:
 *   - App alive (a WebView is registered in MediaBridge): toggle the
 *     web player in place via QuranifyNative.toggle(), flip the cached
 *     playing flag optimistically so the widget icon responds instantly,
 *     and let MainActivity's next poll (<= 1s) confirm the true state.
 *   - App fully closed: launch MainActivity with
 *     MainActivity.EXTRA_RESUME_LAST; the activity asks the web layer
 *     to resume the last track once the player state is available. The
 *     widget tap is an explicit user action, so starting playback from
 *     it is intended (the app's no-autoplay rule covers app/screen
 *     opens, not a deliberate play button press).
 */
public class WidgetActionReceiver extends BroadcastReceiver {

    public static final String ACTION_TOGGLE = "com.bmo.quranapp.widget.TOGGLE";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !ACTION_TOGGLE.equals(intent.getAction())) return;
        if (MediaBridge.getWebView() != null) {
            MediaBridge.toggle();
            SharedPreferences prefs = NativeStore.widgetPrefs(context);
            boolean nowPlaying = !prefs.getBoolean(NativeStore.KEY_LAST_PLAYING, false);
            prefs.edit().putBoolean(NativeStore.KEY_LAST_PLAYING, nowPlaying).apply();
            QuranifyWidgetProvider.updateAll(context);
        } else {
            Intent launch = new Intent(context, MainActivity.class);
            launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            launch.putExtra(MainActivity.EXTRA_RESUME_LAST, true);
            context.startActivity(launch);
        }
    }
}
