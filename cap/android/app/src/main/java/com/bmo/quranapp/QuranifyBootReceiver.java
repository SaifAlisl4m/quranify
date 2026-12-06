package com.bmo.quranapp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Re-arms the native prayer reminders after a device reboot or after
 * the app itself is updated (v10): AlarmManager alarms do not survive
 * either event, while the cached schedule in NativeStore does.
 * BOOT_COMPLETED is a protected broadcast (system-only), so this
 * receiver being exported is safe. Also refreshes the widget.
 */
public class QuranifyBootReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        switch (intent.getAction()) {
            case Intent.ACTION_BOOT_COMPLETED:
            case Intent.ACTION_MY_PACKAGE_REPLACED:
                PrayerScheduler.reschedule(context);
                // Friday Al-Kahf + Salawat reminder chains (v16).
                KahfScheduler.reschedule(context);
                SalawatScheduler.reschedule(context);
                QuranifyWidgetProvider.updateAll(context);
                break;
            default:
                break;
        }
    }
}
