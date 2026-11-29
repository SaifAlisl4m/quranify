package com.bmo.quranapp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Receives the transport-button PendingIntents from the media-style
 * notification posted by PlaybackService and forwards them to the web
 * player through MediaBridge (window.QuranifyNative). For play/pause it
 * also flips the cached state optimistically so the notification icon
 * responds instantly; MainActivity's next getState() poll (<= 1s)
 * confirms or corrects it.
 */
public class MediaActionReceiver extends BroadcastReceiver {

    public static final String ACTION_PLAY = "com.bmo.quranapp.media.PLAY";
    public static final String ACTION_PAUSE = "com.bmo.quranapp.media.PAUSE";
    public static final String ACTION_NEXT = "com.bmo.quranapp.media.NEXT";
    public static final String ACTION_PREV = "com.bmo.quranapp.media.PREV";

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent != null ? intent.getAction() : null;
        if (action == null) return;
        switch (action) {
            case ACTION_PLAY:
                MediaBridge.play();
                MediaBridge.playing = true;
                MediaBridge.notifyChanged();
                break;
            case ACTION_PAUSE:
                MediaBridge.pause();
                MediaBridge.playing = false;
                MediaBridge.notifyChanged();
                break;
            case ACTION_NEXT:
                MediaBridge.next();
                break;
            case ACTION_PREV:
                MediaBridge.prev();
                break;
            default:
                break;
        }
    }
}
