package com.bmo.quranapp;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/**
 * Foreground service (mediaPlayback type) that keeps the app process at
 * foreground-service importance while Quranify is open, so Android/MIUI
 * does not kill the process (and with it the WebView that actually plays
 * the recitation audio) when the user switches apps or turns the screen
 * off.
 *
 * Since v8 it also owns the Spotify-style media controls:
 *   - a framework MediaSession whose transport callbacks forward to the
 *     web player through MediaBridge (window.QuranifyNative) — this is
 *     also what makes headset / Bluetooth media buttons work;
 *   - a media-style notification showing the current surah name, reciter
 *     name and artwork, with previous / play-pause / next actions wired
 *     to the same bridge via MediaActionReceiver.
 *
 * State flows in from MainActivity, which polls
 * QuranifyNative.getState() while the activity is alive and writes into
 * MediaBridge; this service's Listener republishes that state to the
 * session + notification. Honest scope: if the activity (and thus the
 * WebView) is destroyed, no fresh state can arrive — and per the app's
 * long-standing design MainActivity.onDestroy stops this service anyway,
 * so the controls live exactly as long as the app does.
 */
public class PlaybackService extends Service implements MediaBridge.Listener {

    private static final String CHANNEL_ID = "quranify_playback";
    private static final int NOTIFICATION_ID = 1001;
    // Safety cap so a leaked wake lock can never drain the battery forever.
    private static final long WAKELOCK_TIMEOUT_MS = 4L * 60L * 60L * 1000L;

    private PowerManager.WakeLock wakeLock;
    private MediaSession mediaSession;
    private Bitmap appIconBitmap;

    // Last values actually published, to avoid re-posting the notification
    // on every 1s position tick (session PlaybackState still updates).
    private String shownTitle = null;
    private String shownReciter = null;
    private boolean shownPlaying = false;
    private Bitmap shownArtwork = null;
    private long shownDurationMs = -1L;

    @Override
    public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null && nm.getNotificationChannel(CHANNEL_ID) == null) {
                NotificationChannel channel = new NotificationChannel(
                        CHANNEL_ID, "التشغيل في الخلفية", NotificationManager.IMPORTANCE_LOW);
                channel.setDescription("يبقي التلاوة تعمل أثناء استخدام تطبيقات أخرى");
                channel.setShowBadge(false);
                nm.createNotificationChannel(channel);
            }
        }
        createMediaSession();
        MediaBridge.setListener(this);
    }

    private void createMediaSession() {
        mediaSession = new MediaSession(this, "QuranifyMediaSession");
        mediaSession.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS
                | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
        mediaSession.setCallback(new MediaSession.Callback() {
            @Override
            public void onPlay() {
                MediaBridge.play();
            }

            @Override
            public void onPause() {
                MediaBridge.pause();
            }

            @Override
            public void onSkipToNext() {
                MediaBridge.next();
            }

            @Override
            public void onSkipToPrevious() {
                MediaBridge.prev();
            }

            @Override
            public void onSeekTo(long pos) {
                MediaBridge.seekTo(pos);
            }
        });
        publishPlaybackState();
        mediaSession.setActive(true);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Notification notification = buildNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIFICATION_ID, notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
        acquireWakeLock();
        return START_STICKY;
    }

    // ---- MediaBridge.Listener ----

    @Override
    public void onMediaStateChanged() {
        // Called from the main thread (poll loop / broadcast receiver).
        publishSessionMetadataIfChanged();
        publishPlaybackState();
        boolean displayChanged = shownTitle == null
                ? MediaBridge.hasTrack
                : (MediaBridge.hasTrack != (shownTitle != null)
                        || !safeEquals(MediaBridge.title, shownTitle)
                        || !safeEquals(MediaBridge.reciter, shownReciter)
                        || MediaBridge.playing != shownPlaying
                        || MediaBridge.artwork != shownArtwork);
        if (displayChanged) {
            shownTitle = MediaBridge.hasTrack ? MediaBridge.title : null;
            shownReciter = MediaBridge.reciter;
            shownPlaying = MediaBridge.playing;
            shownArtwork = MediaBridge.artwork;
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) {
                nm.notify(NOTIFICATION_ID, buildNotification());
            }
        }
    }

    private void publishSessionMetadataIfChanged() {
        if (mediaSession == null) return;
        if (!MediaBridge.hasTrack) return;
        if (safeEquals(MediaBridge.title, shownTitle)
                && safeEquals(MediaBridge.reciter, shownReciter)
                && MediaBridge.durationMs == shownDurationMs
                && MediaBridge.artwork == shownArtwork) {
            return;
        }
        shownDurationMs = MediaBridge.durationMs;
        MediaMetadata.Builder mb = new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, MediaBridge.title)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, MediaBridge.reciter)
                .putString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE, MediaBridge.title)
                .putString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE, MediaBridge.reciter)
                .putLong(MediaMetadata.METADATA_KEY_DURATION, MediaBridge.durationMs);
        Bitmap art = MediaBridge.artwork != null ? MediaBridge.artwork : appIconBitmap();
        if (art != null) {
            mb.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, art);
            mb.putBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON, art);
        }
        mediaSession.setMetadata(mb.build());
    }

    private void publishPlaybackState() {
        if (mediaSession == null) return;
        int state;
        if (!MediaBridge.hasTrack) {
            state = PlaybackState.STATE_NONE;
        } else {
            state = MediaBridge.playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED;
        }
        PlaybackState ps = new PlaybackState.Builder()
                .setActions(PlaybackState.ACTION_PLAY
                        | PlaybackState.ACTION_PAUSE
                        | PlaybackState.ACTION_PLAY_PAUSE
                        | PlaybackState.ACTION_SKIP_TO_NEXT
                        | PlaybackState.ACTION_SKIP_TO_PREVIOUS
                        | PlaybackState.ACTION_SEEK_TO)
                .setState(state, MediaBridge.hasTrack ? MediaBridge.positionMs : 0L,
                        MediaBridge.playing ? 1.0f : 0.0f)
                .build();
        mediaSession.setPlaybackState(ps);
    }

    // ---- Notification ----

    private Notification buildNotification() {
        Intent openApp = new Intent(this, MainActivity.class);
        openApp.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(
                this, 0, openApp,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder builder = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                ? new Notification.Builder(this, CHANNEL_ID)
                : new Notification.Builder(this);

        if (!MediaBridge.hasTrack || mediaSession == null) {
            // No track yet: the original v6 keep-alive presence notification.
            builder
                    .setContentTitle("Quranify")
                    .setContentText("التطبيق يعمل في الخلفية — التلاوة تستمر أثناء استخدام تطبيقات أخرى")
                    .setSmallIcon(R.drawable.ic_stat_crescent)
                    .setContentIntent(contentIntent)
                    .setOngoing(true);
            Bitmap icon = appIconBitmap();
            if (icon != null) {
                builder.setLargeIcon(icon);
            }
            return builder.build();
        }

        Bitmap art = MediaBridge.artwork != null ? MediaBridge.artwork : appIconBitmap();
        builder
                .setContentTitle(MediaBridge.title)
                .setContentText(MediaBridge.reciter)
                .setSmallIcon(R.drawable.ic_stat_crescent)
                .setContentIntent(contentIntent)
                .setOngoing(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .addAction(android.R.drawable.ic_media_previous, "السابق",
                        actionIntent(MediaActionReceiver.ACTION_PREV, 1))
                .addAction(MediaBridge.playing
                                ? android.R.drawable.ic_media_pause
                                : android.R.drawable.ic_media_play,
                        MediaBridge.playing ? "إيقاف" : "تشغيل",
                        actionIntent(MediaBridge.playing
                                ? MediaActionReceiver.ACTION_PAUSE
                                : MediaActionReceiver.ACTION_PLAY, 2))
                .addAction(android.R.drawable.ic_media_next, "التالي",
                        actionIntent(MediaActionReceiver.ACTION_NEXT, 3))
                .setStyle(new Notification.MediaStyle()
                        .setMediaSession(mediaSession.getSessionToken())
                        .setShowActionsInCompactView(0, 1, 2));
        if (art != null) {
            builder.setLargeIcon(art);
        }
        return builder.build();
    }

    private PendingIntent actionIntent(String action, int requestCode) {
        Intent intent = new Intent(this, MediaActionReceiver.class);
        intent.setAction(action);
        return PendingIntent.getBroadcast(this, requestCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private Bitmap appIconBitmap() {
        if (appIconBitmap != null) return appIconBitmap;
        try {
            Drawable d = getPackageManager().getApplicationIcon(getPackageName());
            Bitmap bmp = Bitmap.createBitmap(
                    Math.max(1, d.getIntrinsicWidth()), Math.max(1, d.getIntrinsicHeight()),
                    Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(bmp);
            d.setBounds(0, 0, canvas.getWidth(), canvas.getHeight());
            d.draw(canvas);
            appIconBitmap = bmp;
        } catch (PackageManager.NameNotFoundException | RuntimeException ignored) {
            // Fall through with null; notification simply shows no large icon.
        }
        return appIconBitmap;
    }

    private static boolean safeEquals(String a, String b) {
        return a == null ? b == null : a.equals(b);
    }

    // ---- Keep-alive (unchanged from v6) ----

    private void acquireWakeLock() {
        try {
            if (wakeLock == null) {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                if (pm == null) return;
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Quranify:Playback");
                wakeLock.setReferenceCounted(false);
            }
            if (!wakeLock.isHeld()) {
                wakeLock.acquire(WAKELOCK_TIMEOUT_MS);
            }
        } catch (Exception ignored) {
            // Wake lock is a best-effort aid; never crash the service over it.
        }
    }

    private void releaseWakeLock() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
            }
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        // User swiped the app away: stop keeping the process alive.
        releaseWakeLock();
        stopSelf();
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        MediaBridge.setListener(null);
        if (mediaSession != null) {
            mediaSession.setActive(false);
            mediaSession.release();
            mediaSession = null;
        }
        releaseWakeLock();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
