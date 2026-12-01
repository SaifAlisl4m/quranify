# Credits & Attribution — نسب المصادر

Quranify's own code is MIT-licensed (see `LICENSE`). The app also bundles
third-party assets under their own free licenses, and fetches Quranic content
at runtime from public services. Both are credited here.

كود Quranify نفسه برخصة MIT (انظر `LICENSE`). التطبيق يضمّ أيضاً أصولاً من
أطراف أخرى برخص حرة خاصة بها، ويجلب المحتوى القرآني وقت التشغيل من خدمات
عامة — وكلها منسوبة هنا.

---

## 1. Bundled assets — الأصول المضمّنة داخل التطبيق

### Reciter photographs — صور القرّاء
Real photographs only (no generated faces), from **Wikimedia Commons** under
free licenses (Public Domain / CC BY / CC BY-SA / copyrighted-free-use as
listed on each file page), plus profile photos served by **way2quran.com**
for reciters documented there:

- Wikimedia Commons portraits: Abdul Basit Abdul Samad (1955 Egyptian Radio
  Magazine portrait, PD-Egypt), Muhammad Siddiq Al-Minshawi (1954, Public
  Domain), Maher Al-Muaiqly, Abdul Rahman Al-Sudais, Saad Al-Ghamdi,
  Yasser Al-Dosari, Mahmoud Khalil Al-Hussary, Mishary Alafasy
  (copyrighted free use), Nasser Al-Qatami (CC BY-SA 4.0),
  Abdullah Awad Al-Juhani (CC BY-SA 4.0), Mustafa Ismail
  (youthful studio portrait), Saud Al-Shuraim, Ahmad bin Ali Al-Ajmi,
  Salah Al-Budair.
- way2quran.com profile photos: Fares Abbad, Muhammad Al-Hadi Toure,
  Youssef Al-Daghouch, Mahmoud Ali Al-Banna, Muhammad Jibreel,
  Abu Bakr Al-Shatri, Khalid Al-Jalil.
- The eight reciters added in v0.2.2 (Mustafa Ismail, Mahmoud Ali
  Al-Banna, Muhammad Jibreel, Saud Al-Shuraim, Abu Bakr Al-Shatri,
  Ahmad Al-Ajmi, Salah Al-Budair, Khalid Al-Jalil) each hold a complete
  114-surah Hafs mushaf in his own voice on mp3quran (API v3); per-ayah
  audio for Jibreel, Al-Shuraim and Al-Shatri streams from EveryAyah.
- Omar bin Diaa al-Din's photo was cropped from a screenshot provided by the
  app's owner.

### Surah cover photographs — صور أغلفة السور
All 114 surah covers are real photographs from **Wikimedia Commons** (free
licenses), one thematic image per surah, downloaded, centre-cropped and
stored locally. The home-screen Mushaf card likewise uses a real photograph
of an open printed mushaf from Wikimedia Commons.

### Ambient nature recordings — الأصوات الخلفية الطبيعية
Real field recordings from **Wikimedia Commons** (and one via Freesound),
looped locally; no synthesized sounds:

| Sound | Source | Author | License |
|---|---|---|---|
| Rain — مطر | "Regen op een pannendak" (rain on a tiled roof) | Beeld en Geluid (Netherlands Institute for Sound and Vision) | CC BY-SA 3.0 |
| Ocean waves — أمواج البحر | "Ocean waves crushing" | Luftrum | CC BY 3.0 |
| Tawny owl — بومة الليل | "Strix aluco — Tawny Owl" (Xeno-canto XC497317) | Alvaro Ortiz Troncoso | CC BY-SA 4.0 |
| Common nightingale — عندليب الليل | "Luscinia megarhynchos — Common Nightingale" (Xeno-canto XC546171) | Benoît Van Hecke | CC BY-SA 4.0 |
| Waterfall — شلال هادئ | "Water fall" | Benzband | CC BY-SA 3.0 |
| Distant thunder — رعد بعيد | "Light Rain Distant Thunder July 5th 2016" (via Freesound) | kvgarlic | CC0 |
| Campfire — نار وحطب | "Campfire sound ambience" | Glaneur de sons | CC BY 3.0 |
| Night crickets — صراصير الليل | "Grillenzirpen" (pine forest, Mödling) | DrTrumpet | CC BY-SA 4.0 |
| Wind — رياح | "Wind in Swedish pine forest at 25 mps" | W.carter | CC BY-SA 4.0 |
| Stream — نهر جارٍ | "Soft stream flowing water" | jackthemurray | CC0 |

### Notification sounds — أصوات الإشعارات (v0.2.5)

| Sound | Source | Author / Method | License |
|---|---|---|---|
| Friday Al-Kahf reminder birdsong — عصافير تذكير الكهف (`res/raw/kahf_birds.ogg`, 2.5 s excerpt, faded & softened) | "Common Blackbird song (Turdus merula).ogg", Wikimedia Commons — https://commons.wikimedia.org/wiki/File:Common_Blackbird_song_(Turdus_merula).ogg | Diana Tudor (field recording) | CC BY 4.0 |
| Salawat reminder voice — صوت تذكير الصلاة على النبي ﷺ (`res/raw/salawat_voice.ogg`, ~2.4 s) | Real human voice from the online reminder clip "Sall alamohamed" (ZEDGE notification sound by HIMAAMIH), saying «صلِّ على محمد» — wording verified by automated transcription (Whisper) before shipping; loudness-normalized. Personally picked by the user on 2026-12-01 from three verified samples; replaces the v0.3.3 clip ("Sali Alla Muhammad" by Umz1ace, «اللهم صلِّ وسلِّم على نبينا محمد»), which had replaced a synthesized clip at the user's request (2026-11-30); notification channel bumped to `salawat_reminder_v3` in v0.3.10 so the new voice takes effect on upgrades | ZEDGE (uploader HIMAAMIH) | — |

### Story covers — أغلفة قصص الأنبياء
Engravings by **Gustave Doré** (1832–1883), Public Domain, via Wikimedia
Commons: Jonah spewed forth by the whale (plate 137), the dove sent forth
from the Ark, and Lot fleeing Sodom and Gomorrah (plate 13) — duotone-mapped
at build time.

---

## 2. Runtime sources — مصادر تُجلب وقت التشغيل (غير مضمّنة)

Nothing in this section is bundled in the app or this repository; the app
streams/fetches it live and it remains under its providers' terms:

- **Quran text, word timings and tafsir** (Al-Muyassar, Ibn Kathir, Al-Saadi,
  Al-Tabari): [Quran.com](https://quran.com) public API (api.quran.com / QDC).
- **Recitation audio**: [mp3quran.net](https://www.mp3quran.net) (API v3 CDN),
  [way2quran.com](https://way2quran.com) (incl. Omar bin Diaa al-Din's own
  Hafs mushaf), [Islamic Network CDN](https://islamic.network) and
  [EveryAyah](https://everyayah.com) for per-ayah audio.
- **Mushaf page images** (604 pages, Madani mushaf): the Quran service of
  **King Saud University** — https://quran.ksu.edu.sa — displayed live via
  `<img>`; not copied or redistributed by this project.
- **Optional AI smart-sync** uses a Whisper-compatible endpoint of the
  **user's own choice and API key** (e.g. Groq); no key is bundled.

---

## 3. Not in this repository — غير موجود في هذا المستودع

The release signing keystore is **private** and is deliberately excluded
(see `.gitignore`). Release builds are signed with a key held only by the
project owner; see the "Signing" section of `README.md`.
