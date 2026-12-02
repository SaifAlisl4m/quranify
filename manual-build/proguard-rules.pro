# Quranify shell obfuscation rules (v19 / 0.2.8).
#
# Goal: rename ONLY our own helper classes (the protection logic in
# AppIntegrity, the bridge/store/scheduler helpers) so the shipped dex
# does not hand a tamperer a readable map. Everything else is either
# framework-instantiated by name or open-source library code where
# renaming buys nothing and risks plenty.
#
# Pure renaming pass: no shrinking, no optimization — the class set
# stays exactly what d8 used to emit, so behaviour cannot drift.

-dontshrink
-dontoptimize
-ignorewarnings
-dontwarn **

# --- App components the Android framework instantiates BY NAME from
# --- the manifest (activities, service, receivers, widget provider).
-keep class com.bmo.quranapp.MainActivity { *; }
-keep class com.bmo.quranapp.PlaybackService { *; }
-keep class com.bmo.quranapp.MediaActionReceiver { *; }
-keep class com.bmo.quranapp.QuranifyWidgetProvider { *; }
-keep class com.bmo.quranapp.WidgetActionReceiver { *; }
-keep class com.bmo.quranapp.PrayerAlarmReceiver { *; }
-keep class com.bmo.quranapp.KahfAlarmReceiver { *; }
-keep class com.bmo.quranapp.SalawatAlarmReceiver { *; }
-keep class com.bmo.quranapp.QuranifyBootReceiver { *; }
# Update installer (v23): exposed to the page BY NAME through
# addJavascriptInterface ("QuranifyNativeInstaller.install") — the
# WebView dispatches JS calls to it reflectively, so neither the
# class nor its @JavascriptInterface method may be renamed.
-keep class com.bmo.quranapp.UpdateInstaller { *; }
# Reminder settings bridge (v0.3.10): same reflective dispatch —
# exposed as "QuranifyReminderSettings"; class and methods kept.
-keep class com.bmo.quranapp.ReminderSettingsBridge { *; }

# --- Libraries: kept wholesale (open source; framework/reflection
# --- entry points throughout AndroidX and Capacitor/Cordova).
-keep class androidx.** { *; }
-keep class android.support.** { *; }
-keep class com.getcapacitor.** { *; }
-keep class org.apache.cordova.** { *; }
-keep class org.apache.** { *; }
-keep class org.chromium.** { *; }
-keep class com.google.** { *; }
-keep class kotlin.** { *; }
-keep class kotlinx.** { *; }
-keep class org.intellij.** { *; }
-keep class org.jetbrains.** { *; }
-keep class org.jspecify.** { *; }

# Everything else in com.bmo.quranapp (AppIntegrity, MediaBridge,
# NativeStore, PrayerScheduler, KahfScheduler, SalawatScheduler and
# their inner classes) is intentionally NOT kept: R8 renames it.
