package com.bmo.quranapp;

import android.graphics.Bitmap;
import android.webkit.WebView;

/**
 * Same-process bridge between the three native pieces that implement
 * Spotify-style media controls for the WebView player:
 *
 *   - MainActivity owns the WebView. It polls
 *     window.QuranifyNative.getState() (the web app's published native
 *     contract) and writes the result here, and registers the WebView
 *     itself here so actions can be dispatched back into the page.
 *   - PlaybackService owns the MediaSession + media-style notification.
 *     It reads the latest state from here and registers a Listener to be
 *     told when the state changed.
 *   - MediaActionReceiver (notification buttons) and the MediaSession
 *     callback dispatch transport actions through here, which simply
 *     evaluate the matching QuranifyNative call in the WebView. The web
 *     player stays the single source of truth for playback.
 *
 * If the WebView is gone (activity destroyed), dispatches are dropped —
 * there is no player left to control.
 */
public final class MediaBridge {

    public interface Listener {
        void onMediaStateChanged();
    }

    private static volatile WebView webView;
    private static volatile Listener listener;

    // Latest player state, written by MainActivity's poll loop.
    public static volatile boolean hasTrack = false;
    public static volatile String title = "";
    public static volatile String reciter = "";
    public static volatile String artworkUrl = null;
    public static volatile boolean playing = false;
    public static volatile long positionMs = 0L;
    public static volatile long durationMs = 0L;
    /** Decoded artwork for artworkUrl (loaded by MainActivity); may be null. */
    public static volatile Bitmap artwork = null;
    public static volatile String artworkLoadedFor = null;

    private MediaBridge() {}

    public static void setWebView(WebView wv) {
        webView = wv;
    }

    public static WebView getWebView() {
        return webView;
    }

    public static void setListener(Listener l) {
        listener = l;
    }

    public static void notifyChanged() {
        Listener l = listener;
        if (l != null) {
            l.onMediaStateChanged();
        }
    }

    /** Called by MainActivity after every getState() poll. */
    public static void updateState(boolean has, String t, String r, String artUrl,
                                   boolean isPlaying, long posMs, long durMs) {
        hasTrack = has;
        title = t != null ? t : "";
        reciter = r != null ? r : "";
        artworkUrl = artUrl;
        playing = isPlaying;
        positionMs = posMs;
        durationMs = durMs;
        notifyChanged();
    }

    private static void dispatch(final String js) {
        final WebView wv = webView;
        if (wv == null) return;
        wv.post(new Runnable() {
            @Override
            public void run() {
                try {
                    wv.evaluateJavascript(js, null);
                } catch (Exception ignored) {
                    // Page may be mid-navigation; the next poll resyncs state.
                }
            }
        });
    }

    public static void play() {
        dispatch("window.QuranifyNative&&window.QuranifyNative.play()");
    }

    public static void pause() {
        dispatch("window.QuranifyNative&&window.QuranifyNative.pause()");
    }

    /** Used by the home-screen widget's play/pause button (v10). */
    public static void toggle() {
        dispatch("window.QuranifyNative&&window.QuranifyNative.toggle()");
    }

    public static void next() {
        dispatch("window.QuranifyNative&&window.QuranifyNative.next()");
    }

    public static void prev() {
        dispatch("window.QuranifyNative&&window.QuranifyNative.prev()");
    }

    public static void seekTo(long posMs) {
        dispatch("window.QuranifyNative&&window.QuranifyNative.seekTo(" + (posMs / 1000L) + ")");
    }
}
