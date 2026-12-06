package com.bmo.quranapp;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import org.json.JSONObject;

/**
 * Reminder-delivery settings bridge (v0.3.10), exposed to the page as
 * window.QuranifyReminderSettings.
 *
 * Why this exists: the reminder alarms themselves are native and
 * correct (AlarmManager exact alarms + manifest receivers + boot
 * re-arm), but on HyperOS/MIUI a swiped-away app is frozen and its
 * background starts — alarm delivery and BOOT_COMPLETED included —
 * are blocked unless the user grants the app Autostart and leaves
 * its battery unrestricted; on Android 14 the exact-alarm grant can
 * also be missing. Those grants live ONLY in system screens the
 * WebView cannot open by itself, so this bridge gives the Settings
 * screen (a) a truthful status snapshot and (b) one-tap deep links
 * to the exact screens: app notification settings, the exact-alarm
 * grant, MIUI Autostart, and the battery-optimisation list.
 *
 * Presentation contract (the user's explicit 2026-12-01 ruling):
 * reminders are ORDINARY notifications, exactly like WhatsApp —
 * this bridge opens settings screens only; nothing here schedules
 * an alarm-clock-style intent or a full-screen anything.
 *
 * R8: the class is kept by name in proguard-rules.pro — the WebView
 * dispatches JS calls to @JavascriptInterface methods reflectively.
 */
public class ReminderSettingsBridge {

    private final Activity activity;

    ReminderSettingsBridge(Activity activity) {
        this.activity = activity;
    }

    /**
     * JSON snapshot for the Settings card:
     * {notificationsEnabled, canExactAlarm, ignoringBattery, isMiui}.
     * Any failure yields "{}" and the card simply hides its status
     * line — the deep-link buttons keep working regardless.
     */
    @JavascriptInterface
    public String status() {
        try {
            JSONObject out = new JSONObject();
            NotificationManager nm = (NotificationManager)
                    activity.getSystemService(Context.NOTIFICATION_SERVICE);
            out.put("notificationsEnabled",
                    nm != null && nm.areNotificationsEnabled());
            boolean canExact = true;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                AlarmManager alarms = (AlarmManager)
                        activity.getSystemService(Context.ALARM_SERVICE);
                try {
                    canExact = alarms != null && alarms.canScheduleExactAlarms();
                } catch (Exception e) {
                    canExact = false;
                }
            }
            out.put("canExactAlarm", canExact);
            boolean ignoringBattery = true;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PowerManager pm = (PowerManager)
                        activity.getSystemService(Context.POWER_SERVICE);
                ignoringBattery = pm != null && pm.isIgnoringBatteryOptimizations(
                        activity.getPackageName());
            }
            out.put("ignoringBattery", ignoringBattery);
            out.put("isMiui", isMiui());
            return out.toString();
        } catch (Exception e) {
            return "{}";
        }
    }

    /** App notification settings (channels, sound, banner toggles). */
    @JavascriptInterface
    public void openNotificationSettings() {
        activity.runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                    intent.putExtra(Settings.EXTRA_APP_PACKAGE, activity.getPackageName());
                    activity.startActivity(intent);
                    return;
                }
            } catch (Exception ignored) {
                // Fall through to app details.
            }
            openAppDetails();
        });
    }

    /** The system's "alarms & reminders" grant screen for this app. */
    @JavascriptInterface
    public void openExactAlarmSettings() {
        activity.runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    Intent intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                            Uri.parse("package:" + activity.getPackageName()));
                    activity.startActivity(intent);
                    return;
                }
            } catch (Exception ignored) {
                // Fall through to app details.
            }
            openAppDetails();
        });
    }

    /**
     * MIUI/HyperOS Autostart manager — the grant that lets the app be
     * started in the background (alarm delivery, boot re-arm) after
     * the user swipes it away. Falls back to app details elsewhere.
     */
    @JavascriptInterface
    public void openAutostartSettings() {
        activity.runOnUiThread(() -> {
            try {
                Intent intent = new Intent();
                intent.setComponent(new ComponentName("com.miui.securitycenter",
                        "com.miui.permcenter.autostart.AutoStartManagementActivity"));
                activity.startActivity(intent);
                return;
            } catch (Exception ignored) {
                // Not a MIUI device (or the screen moved): app details.
            }
            openAppDetails();
        });
    }

    /** Battery-optimisation list, where the app can be set to unrestricted. */
    @JavascriptInterface
    public void openBatterySettings() {
        activity.runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    activity.startActivity(
                            new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
                    return;
                }
            } catch (Exception ignored) {
                // Fall through to app details.
            }
            openAppDetails();
        });
    }

    private void openAppDetails() {
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:" + activity.getPackageName()));
            activity.startActivity(intent);
        } catch (Exception ignored) {
            // Nowhere left to go; the card's text still explains the path.
        }
    }

    private static boolean isMiui() {
        String maker = ((Build.MANUFACTURER != null ? Build.MANUFACTURER : "")
                + " " + (Build.BRAND != null ? Build.BRAND : "")).toLowerCase();
        return maker.contains("xiaomi") || maker.contains("redmi")
                || maker.contains("poco");
    }
}
