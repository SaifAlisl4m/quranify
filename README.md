# Quranify — تطبيق قرآن

تطبيق استماع وقراءة وتفسير للقرآن الكريم: عربي بالكامل (RTL)، ثيم داكن فقط
بلون ذهبي `#D8B98A`، بدون حسابات وبدون إعلانات وبدون أي محتوى مدفوع.
الكود متاح للاطّلاع والدراسة فقط وكل الحقوق محفوظة (انظر `LICENSE`)، ونسب الأصول والمصادر في `CREDITS.md`.

## المزايا

- **مشغّل تلاوة كامل**: تشغيل آيةً آيةً بصوت القارئ نفسه، تظليل كلمة بكلمة
  حيث توجد توقيتات حقيقية (ووضع «سطر كامل» الصادق حيث لا توجد)، معايرة
  تظليل لكل قارئ، تكرار آية/مقطع/سورة، سرعات ٠.٥–٢، مؤقّت نوم، إشارات
  مرجعية ووضع حفظ.
- **قرّاء حقيقيون بصور وأصوات موثّقة**: عبد الباسط عبد الصمد، المنشاوي،
  المعيقلي، السديس، الغامدي، الدوسري، الحصري، العفاسي، فارس عباد،
  ناصر القطامي، الجهني، حسن صالح، حاتم فريد الواعر، يوسف الدغوش،
  محمد الهادي توري، وعمر بن ضياء الدين بمصحفه الخاص من way2quran.
  لا تُنسب تلاوة أبداً لغير صاحبها؛ أي صوت بديل يظهر معه تنبيه صريح.
- **المصحف كاملاً داخل التطبيق**: ٦٠٤ صفحات من مصحف المدينة (خدمة جامعة
  الملك سعود) مع «استمع لهذه الصفحة» وتفسير آيات الصفحة.
- **تفسير لأي سورة وآية**: الميسّر، ابن كثير، السعدي، الطبري (Quran.com).
- **أصوات خلفية طبيعية حقيقية** (مطر، نار، بحر، ليل…) بمزيجات جاهزة
  ومؤقّت إيقاف — ولا يبدأ أي صوت تلقائياً أبداً؛ كل شيء مطفأ عند الفتح.
- **قوائم تشغيل قابلة للتعديل بالكامل** + مفضلة من القلوب + قسم ثابت
  للتنزيلات، وتنزيلات أوفلاين حقيقية، وبحث نصي في الآيات، وآية اليوم،
  وإحصائيات استماع حقيقية من سجلّك.
- **تشغيل في الخلفية** مع تحكم من الإشعارات وشاشة القفل (تشغيل/إيقاف،
  السابق/التالي) زي تطبيقات الموسيقى، وزرار رجوع الهاتف يتنقل خطوةً
  خطوة داخل التطبيق.
- **مزامنة ذكية اختيارية** (مطفأة افتراضياً): مفتاح API خاص بك أنت
  (Whisper عبر أي بوابة متوافقة مع OpenAI، مثل Groq) يُحفظ على جهازك فقط.

النصوص والتفاسير والتلاوات وصفحات المصحف تُجلب وقت التشغيل من مصادرها
العامة (Quran.com وmp3quran وway2quran وIslamic Network وجامعة الملك
سعود) — التطبيق يحتاج اتصال إنترنت لها، بينما تعمل الواجهة والصور
والأصوات الخلفية المدمجة من داخل الحزمة.

## بنية المشروع

| المسار | المحتوى |
|---|---|
| `cap/` | مشروع Capacitor 8 القياسي (أندرويد) — هو مشروع التطبيق. حزمة الويب المبنية محفوظة داخل `cap/web/` ومتزامنة في `cap/android/app/src/main/assets/public/` |
| `web/` | مصدر واجهة الويب (React + TypeScript) الذي تُبنى منه الحزمة |
| `manual-build/` | أدوات بناء APK يدوياً بأدوات أندرويد الرسمية دون Gradle (للبيئات التي يتعذّر فيها Gradle) |

الغلاف الأصلي الخاص بالتطبيق (خدمة تشغيل في الخلفية `PlaybackService`
بـ MediaSession، وجسر التحكم `MediaBridge`، وربط زرار الرجوع) في
`cap/android/app/src/main/java/com/bmo/quranapp/`.

بيانات نسخة الـ APK (مفضلة، قوائم، إعدادات) محلية تماماً على الجهاز عبر
`prefs-local.js` المحقون قبل الحزمة — لا خادم ولا مزامنة.

## البناء

### المسار القياسي (Capacitor / Gradle) — موصى به

يتطلب JDK 17+ وAndroid SDK على جهاز عادي:

```bash
cd cap
npm install
npx cap sync android
cd android
./gradlew assembleDebug     # أو assembleRelease مع توقيعك الخاص
```

- اسم الحزمة: `com.bmo.quranapp` — أدنى نظام: Android 7.0 (API 24) —
  الهدف: API 36.

### المسار اليدوي (دون Gradle)

لبيئات تمنع اتصالات TCP المحلية التي يحتاجها Gradle daemon. السكربت يعيد
الخطوات الرسمية نفسها: حلّ التبعيات من Google Maven/Maven Central
(`resolve_deps.py`) ← `aapt2` ← توليد R.java ← `javac` ← `d8` ←
`zipalign` ← `apksigner`:

```bash
bash manual-build/build.sh
```

يتوقع JDK 21 وAndroid SDK (build-tools 36) تحت `tools/` في جذر المشروع
(مستبعدة من Git — حمّلها بنفسك)، ويبني بتوقيع Debug يولّده تلقائياً عند
الحاجة ما لم تمرّر توقيعاً آخر (انظر الأسفل).

## التوقيع — Signing

> ⚠️ **مفتاح توقيع الإصدار غير موجود في هذا المستودع ولن يكون.**
> إصدارات Quranify الرسمية (من v7) موقّعة بمفتاح إصدار خاص يحتفظ به
> صاحب المشروع وحده خارج Git (بصمة الشهادة SHA-256:
> `ea0c98604883e0b14966dc2d244eb237168aff6ff7e7b994257d7b3f90e38c41`).
> أي بناء من هذا الكود سيحمل توقيعك أنت (Debug افتراضياً) ويعمل
> كتطبيق مستقل — لا يتثبّت كتحديث فوق الإصدارات الرسمية ولا العكس.
> للتوقيع بمفتاحك في البناء اليدوي:
> `SIGN_KS=/path/to/your.keystore SIGN_KS_PASS=… SIGN_KEY_ALIAS=… bash manual-build/build.sh`

## تحقق من نسختك الرسمية

> ⚠️ **المصدر الرسمي الوحيد لتنزيل Quranify هو صفحة الإصدارات (Releases)
> في هذا المستودع.** أي نسخة من أي مكان آخر قد تكون معدّلة وخطيرة،
> ولا يمكن أن تتثبّت كتحديث فوق النسخة الرسمية أصلاً (اختلاف التوقيع).

- **بصمة شهادة التوقيع الرسمية (SHA-256):**
  `ea0c98604883e0b14966dc2d244eb237168aff6ff7e7b994257d7b3f90e38c41`
- **التحقق من داخل التطبيق:** افتح «الإعدادات > حول التطبيق > سلامة
  النسخة» — النسخة الرسمية تعرض شارة «نسخة رسمية ✓» وبصمة نسختك
  الجارية للمقارنة بالبصمة الرسمية بالأعلى.
- **التحقق من الملف:** قارن بصمة SHA-256 لملف الـ APK الذي نزّلته
  بالبصمة المنشورة في ملاحظات إصداره هنا؛ أي اختلاف يعني أن الملف
  ليس الأصلي.

---

## English (short)

**Quranify** is a free, source-available (All Rights Reserved) Arabic Quran listening, reading
and tafsir app for Android — dark-only gold-on-dark UI, no accounts, no ads,
no premium tier. Features: per-ayah recitation playback in each reciter's
own verified voice with honest word-by-word highlighting where real timings
exist, the complete 604-page Madani mushaf, tafsir from four sources,
natural ambient soundscapes (never autoplaying), fully editable playlists,
real offline downloads, background playback with lock-screen/notification
media controls, and an optional bring-your-own-key AI alignment feature.

Quran text, tafsir, audio and mushaf pages are fetched at runtime from
public sources (Quran.com, mp3quran, way2quran, Islamic Network, King Saud
University) — see `CREDITS.md`. Build with the standard Capacitor/Gradle
path in `cap/`, or with the Gradle-free manual pipeline in `manual-build/`.
The official release signing key is **not** in this repository; builds you
make are signed with your own key. **Verify your copy:** the only official
download source is this repo's Releases page. The official signing-cert
SHA-256 is `ea0c98604883e0b14966dc2d244eb237168aff6ff7e7b994257d7b3f90e38c41`;
inside the app, Settings > About > «سلامة النسخة» shows «نسخة رسمية ✓» on
genuine copies, and each release's notes publish the APK file's SHA-256 for
comparison. Copies from any other source may be tampered and dangerous,
and cannot install as an update over the official app.
