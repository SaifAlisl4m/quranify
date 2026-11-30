import {
  Fragment,
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { AZKAR_SABAH_MASAA } from "./adhkar";
/* Phase 11: reciter portraits redone from scratch in ONE unified
   style, like the user's Quranify screenshots — a big, clear,
   face-centered portrait presented on a light (white → pale sky)
   background. Every portrait was re-cropped at build time into the
   same 720×720 face-centered square (face in the upper middle,
   consistent zoom), so avatars, the reciter-page hero, the featured
   card and the player cover all share one crop and one identity.
   Sources (Wikimedia Commons, free licenses — full provenance in
   DATA-PLAN.md): عبد الباسط and المنشاوي use NEW cleaner studio
   portraits found this phase (1955 / 1954 magazine portraits, public
   domain) instead of the old grainy crowd shots; the other five keep
   their verified Phase 7/9 Commons portraits, re-cropped. عمر بن
   ضياء الدين's portrait is cropped cleanly (no UI, no text) from
   the Quranify screenshot the user himself sent. (Phase 14: his
   card was re-processed with the Phase 13 studio treatment —
   rembg cutout of that same screenshot portrait, composited
   centered on the white → pale gradient.) */
import basitPhoto from "./assets/reciter-basit-card.jpg";
import minshawiPhoto from "./assets/reciter-minshawi-card.jpg";
import maherPhoto from "./assets/reciter-maher-card.jpg";
import sudaisPhoto from "./assets/reciter-sudais-card.jpg";
import ghamdiPhoto from "./assets/reciter-ghamdi-card.jpg";
import dosariPhoto from "./assets/reciter-dosari-card.jpg";
import hussaryPhoto from "./assets/reciter-hussary-card.jpg";
import omarPhoto from "./assets/reciter-omar-card.jpg";
/* Phase 13: the eight remaining reciters get REAL verified portraits
   in the same white-studio treatment — each photo was identity-checked
   against its source page (Wikimedia Commons for العفاسي/القطامي/
   الجهني, the reciters' own profile pages on way2quran for عباد/توري/
   الدغوش, nourelquran for الواعر, quran-uni for حسن صالح), cut out
   with rembg and composited centered on the white → pale studio
   gradient (الجهني kept as a direct crop: his Commons portrait already
   sits on white). Full provenance in DATA-PLAN.md. No letter avatars
   remain for any reciter with a verifiable photo. */
import alafasyPhoto from "./assets/reciter-alafasy-card.jpg";
import abbadPhoto from "./assets/reciter-abbad-card.jpg";
import qatamiPhoto from "./assets/reciter-qatami-card.jpg";
import juhaniPhoto from "./assets/reciter-juhani-card.jpg";
import hasanPhoto from "./assets/reciter-hasan-card.jpg";
import waerPhoto from "./assets/reciter-waer-card.jpg";
import touriPhoto from "./assets/reciter-touri-card.jpg";
import daghoushPhoto from "./assets/reciter-daghoush-card.jpg";
/* Phase 38: eight more reciters, each with a REAL identity-verified
   portrait in the same white-studio treatment (rembg cutout on the
   white → pale gradient, 720×720; الشريم a direct face crop like
   الجهني before him, because his Commons portrait is a minbar
   scene). Sources: مصطفى إسماعيل + العجمي + البدير + الشريم from
   Wikimedia Commons file pages naming them; البنا + جبريل + الجليل
   + الشاطري from their own way2quran profile pages. Full provenance
   in DATA-PLAN.md. Reciters whose voice verified but no clean
   verified portrait was found (الطبلاوي، الأخضر، أيوب، الرفاعي،
   اللحيدان) were NOT added — no letter avatars, no wrong faces. */
import mustafaPhoto from "./assets/reciter-mustafa-card.jpg";
import bannaPhoto from "./assets/reciter-banna-card.jpg";
import jibreelPhoto from "./assets/reciter-jibreel-card.jpg";
import shuraimPhoto from "./assets/reciter-shuraim-card.jpg";
import shatriPhoto from "./assets/reciter-shatri-card.jpg";
import ajmiPhoto from "./assets/reciter-ajmi-card.jpg";
import budairPhoto from "./assets/reciter-budair-card.jpg";
import jalilPhoto from "./assets/reciter-jalil-card.jpg";
import jaberPhoto from "./assets/reciter-jaber-card.jpg";
import ayyubPhoto from "./assets/reciter-ayyub-card.jpg";
import akhdarPhoto from "./assets/reciter-akhdar-card.jpg";
import tablawiPhoto from "./assets/reciter-tablawi-card.jpg";
import luhaidanPhoto from "./assets/reciter-luhaidan-card.jpg";
import sobhiPhoto from "./assets/reciter-sobhi-card.jpg";
import raadPhoto from "./assets/reciter-raad-card.jpg";
import hazzaPhoto from "./assets/reciter-hazza-card.jpg";
/* Phase 8: real nature photography for the background-sounds cards,
   surah covers and playlist covers — found via image search, verified
   live (2xx + image), and copied into the app's own assets. Source
   page URLs are recorded in DATA-PLAN.md. Every <img> using these has
   a gradient/SVG fallback behind it, so a failure never breaks. */
import ambRainImg from "./assets/amb-rain.jpg";
import ambFireImg from "./assets/amb-fire.jpg";
import ambCricketsImg from "./assets/amb-crickets.jpg";
import ambOceanImg from "./assets/amb-ocean.jpg";
import ambWindImg from "./assets/amb-wind.jpg";
import ambThunderImg from "./assets/amb-thunder.jpg";
import ambRiverImg from "./assets/amb-river.jpg";
import ambOwlImg from "./assets/amb-owl.jpg";
import ambNightingaleImg from "./assets/amb-nightingale.jpg";
import ambFallsImg from "./assets/amb-falls.jpg";
/* Phase 10: REAL field recordings for the background sounds — free-
   license nature recordings from Wikimedia Commons (file pages and
   licenses in DATA-PLAN.md), trimmed at build time into seamless
   crossfaded loops and stored as owned assets. Fetched lazily by the
   ambient engine on each sound's first activation, never at startup. */
import ambRainSrc from "./assets/amb-rain.mp3";
import ambFireSrc from "./assets/amb-fire.mp3";
import ambCricketsSrc from "./assets/amb-crickets.mp3";
import ambOceanSrc from "./assets/amb-ocean.mp3";
import ambWindSrc from "./assets/amb-wind.mp3";
import ambThunderSrc from "./assets/amb-thunder.mp3";
import ambRiverSrc from "./assets/amb-river.mp3";
import ambOwlSrc from "./assets/amb-owl.mp3";
import ambNightingaleSrc from "./assets/amb-nightingale.mp3";
import ambFallsSrc from "./assets/amb-falls.mp3";
/* Phase 10: story covers — Gustave Doré's public-domain engravings
   from Wikimedia Commons, duotone-treated at build time (gold on
   deep navy for Yunus, gold on oxblood for Nuh, gold on dark stone
   for Lut). The Phase 7 SVG line art stays as the fallback. */
import storyYunusImg from "./assets/story-yunus.jpg";
import storyNuhImg from "./assets/story-nuh.jpg";
import storyLutImg from "./assets/story-lut.jpg";
/* 0.3.0 — Audio Stories Integration: the nine story episodes as REAL
   recorded narration (a calm, deep, digitally-synthesised male voice
   — produced and approved for this app; no human narrator is named
   or implied anywhere in the UI). Owned assets, bundled exactly like
   the ambient recordings; paragraph timings measured from these very
   files live in ./story-audio. Device TTS survives only as a labelled
   fallback if a file ever fails to play. */
import story1Ep1Src from "./assets/story1-ep1.mp3";
import story1Ep2Src from "./assets/story1-ep2.mp3";
import story1Ep3Src from "./assets/story1-ep3.mp3";
import story2Ep1Src from "./assets/story2-ep1.mp3";
import story2Ep2Src from "./assets/story2-ep2.mp3";
import story2Ep3Src from "./assets/story2-ep3.mp3";
import story3Ep1Src from "./assets/story3-ep1.mp3";
import story3Ep2Src from "./assets/story3-ep2.mp3";
import story3Ep3Src from "./assets/story3-ep3.mp3";
import { STORY_AUDIO_TIMINGS } from "./story-audio";
/* Phase 21: the app icon the user approved — a gold open mushaf with
   sound arcs on deep navy, Spotify-bold in silhouette, Islamic in
   identity. Generated for the user in the parent chat and adopted
   here as the in-app brand mark (home header, About) and the
   favicon; it is also the icon the future APK will carry. (The
   Mushaf card uses a real mushaf photo instead — Phase 25.) */
import appIcon from "./assets/app-icon.webp";
/* Phase 25 (user request): the Mushaf card + Mushaf screen header
   show a real photograph of an ordinary printed mushaf (open book
   on a wooden table) instead of the app icon. Source: Saudipedia
   (saudipedia.com) — see DATA-PLAN.md. */
import mushafCard from "./assets/mushaf-card.jpg";
/* Phase 20: ONE real, free-license, theme-matched photograph for
   EVERY surah (114/114) from Wikimedia Commons — no AI images, no
   duplicates, no other-religion symbols. Full per-surah theme +
   source-file provenance in DATA-PLAN.md (Phase 20). */
import surahImg001 from "./assets/surah-001.jpg";
import surahImg002 from "./assets/surah-002.jpg";
import surahImg003 from "./assets/surah-003.jpg";
import surahImg004 from "./assets/surah-004.jpg";
import surahImg005 from "./assets/surah-005.jpg";
import surahImg006 from "./assets/surah-006.jpg";
import surahImg007 from "./assets/surah-007.jpg";
import surahImg008 from "./assets/surah-008.jpg";
import surahImg009 from "./assets/surah-009.jpg";
import surahImg010 from "./assets/surah-010.jpg";
import surahImg011 from "./assets/surah-011.jpg";
import surahImg012 from "./assets/surah-012.jpg";
import surahImg013 from "./assets/surah-013.jpg";
import surahImg014 from "./assets/surah-014.jpg";
import surahImg015 from "./assets/surah-015.jpg";
import surahImg016 from "./assets/surah-016.jpg";
import surahImg017 from "./assets/surah-017.jpg";
import surahImg018 from "./assets/surah-018.jpg";
import surahImg019 from "./assets/surah-019.jpg";
import surahImg020 from "./assets/surah-020.jpg";
import surahImg021 from "./assets/surah-021.jpg";
import surahImg022 from "./assets/surah-022.jpg";
import surahImg023 from "./assets/surah-023.jpg";
import surahImg024 from "./assets/surah-024.jpg";
import surahImg025 from "./assets/surah-025.jpg";
import surahImg026 from "./assets/surah-026.jpg";
import surahImg027 from "./assets/surah-027.jpg";
import surahImg028 from "./assets/surah-028.jpg";
import surahImg029 from "./assets/surah-029.jpg";
import surahImg030 from "./assets/surah-030.jpg";
import surahImg031 from "./assets/surah-031.jpg";
import surahImg032 from "./assets/surah-032.jpg";
import surahImg033 from "./assets/surah-033.jpg";
import surahImg034 from "./assets/surah-034.jpg";
import surahImg035 from "./assets/surah-035.jpg";
import surahImg036 from "./assets/surah-036.jpg";
import surahImg037 from "./assets/surah-037.jpg";
import surahImg038 from "./assets/surah-038.jpg";
import surahImg039 from "./assets/surah-039.jpg";
import surahImg040 from "./assets/surah-040.jpg";
import surahImg041 from "./assets/surah-041.jpg";
import surahImg042 from "./assets/surah-042.jpg";
import surahImg043 from "./assets/surah-043.jpg";
import surahImg044 from "./assets/surah-044.jpg";
import surahImg045 from "./assets/surah-045.jpg";
import surahImg046 from "./assets/surah-046.jpg";
import surahImg047 from "./assets/surah-047.jpg";
import surahImg048 from "./assets/surah-048.jpg";
import surahImg049 from "./assets/surah-049.jpg";
import surahImg050 from "./assets/surah-050.jpg";
import surahImg051 from "./assets/surah-051.jpg";
import surahImg052 from "./assets/surah-052.jpg";
import surahImg053 from "./assets/surah-053.jpg";
import surahImg054 from "./assets/surah-054.jpg";
import surahImg055 from "./assets/surah-055.jpg";
import surahImg056 from "./assets/surah-056.jpg";
import surahImg057 from "./assets/surah-057.jpg";
import surahImg058 from "./assets/surah-058.jpg";
import surahImg059 from "./assets/surah-059.jpg";
import surahImg060 from "./assets/surah-060.jpg";
import surahImg061 from "./assets/surah-061.jpg";
import surahImg062 from "./assets/surah-062.jpg";
import surahImg063 from "./assets/surah-063.jpg";
import surahImg064 from "./assets/surah-064.jpg";
import surahImg065 from "./assets/surah-065.jpg";
import surahImg066 from "./assets/surah-066.jpg";
import surahImg067 from "./assets/surah-067.jpg";
import surahImg068 from "./assets/surah-068.jpg";
import surahImg069 from "./assets/surah-069.jpg";
import surahImg070 from "./assets/surah-070.jpg";
import surahImg071 from "./assets/surah-071.jpg";
import surahImg072 from "./assets/surah-072.jpg";
import surahImg073 from "./assets/surah-073.jpg";
import surahImg074 from "./assets/surah-074.jpg";
import surahImg075 from "./assets/surah-075.jpg";
import surahImg076 from "./assets/surah-076.jpg";
import surahImg077 from "./assets/surah-077.jpg";
import surahImg078 from "./assets/surah-078.jpg";
import surahImg079 from "./assets/surah-079.jpg";
import surahImg080 from "./assets/surah-080.jpg";
import surahImg081 from "./assets/surah-081.jpg";
import surahImg082 from "./assets/surah-082.jpg";
import surahImg083 from "./assets/surah-083.jpg";
import surahImg084 from "./assets/surah-084.jpg";
import surahImg085 from "./assets/surah-085.jpg";
import surahImg086 from "./assets/surah-086.jpg";
import surahImg087 from "./assets/surah-087.jpg";
import surahImg088 from "./assets/surah-088.jpg";
import surahImg089 from "./assets/surah-089.jpg";
import surahImg090 from "./assets/surah-090.jpg";
import surahImg091 from "./assets/surah-091.jpg";
import surahImg092 from "./assets/surah-092.jpg";
import surahImg093 from "./assets/surah-093.jpg";
import surahImg094 from "./assets/surah-094.jpg";
import surahImg095 from "./assets/surah-095.jpg";
import surahImg096 from "./assets/surah-096.jpg";
import surahImg097 from "./assets/surah-097.jpg";
import surahImg098 from "./assets/surah-098.jpg";
import surahImg099 from "./assets/surah-099.jpg";
import surahImg100 from "./assets/surah-100.jpg";
import surahImg101 from "./assets/surah-101.jpg";
import surahImg102 from "./assets/surah-102.jpg";
import surahImg103 from "./assets/surah-103.jpg";
import surahImg104 from "./assets/surah-104.jpg";
import surahImg105 from "./assets/surah-105.jpg";
import surahImg106 from "./assets/surah-106.jpg";
import surahImg107 from "./assets/surah-107.jpg";
import surahImg108 from "./assets/surah-108.jpg";
import surahImg109 from "./assets/surah-109.jpg";
import surahImg110 from "./assets/surah-110.jpg";
import surahImg111 from "./assets/surah-111.jpg";
import surahImg112 from "./assets/surah-112.jpg";
import surahImg113 from "./assets/surah-113.jpg";
import surahImg114 from "./assets/surah-114.jpg";

const SURAH_IMAGES: Record<number, string> = {
  1: surahImg001,
  2: surahImg002,
  3: surahImg003,
  4: surahImg004,
  5: surahImg005,
  6: surahImg006,
  7: surahImg007,
  8: surahImg008,
  9: surahImg009,
  10: surahImg010,
  11: surahImg011,
  12: surahImg012,
  13: surahImg013,
  14: surahImg014,
  15: surahImg015,
  16: surahImg016,
  17: surahImg017,
  18: surahImg018,
  19: surahImg019,
  20: surahImg020,
  21: surahImg021,
  22: surahImg022,
  23: surahImg023,
  24: surahImg024,
  25: surahImg025,
  26: surahImg026,
  27: surahImg027,
  28: surahImg028,
  29: surahImg029,
  30: surahImg030,
  31: surahImg031,
  32: surahImg032,
  33: surahImg033,
  34: surahImg034,
  35: surahImg035,
  36: surahImg036,
  37: surahImg037,
  38: surahImg038,
  39: surahImg039,
  40: surahImg040,
  41: surahImg041,
  42: surahImg042,
  43: surahImg043,
  44: surahImg044,
  45: surahImg045,
  46: surahImg046,
  47: surahImg047,
  48: surahImg048,
  49: surahImg049,
  50: surahImg050,
  51: surahImg051,
  52: surahImg052,
  53: surahImg053,
  54: surahImg054,
  55: surahImg055,
  56: surahImg056,
  57: surahImg057,
  58: surahImg058,
  59: surahImg059,
  60: surahImg060,
  61: surahImg061,
  62: surahImg062,
  63: surahImg063,
  64: surahImg064,
  65: surahImg065,
  66: surahImg066,
  67: surahImg067,
  68: surahImg068,
  69: surahImg069,
  70: surahImg070,
  71: surahImg071,
  72: surahImg072,
  73: surahImg073,
  74: surahImg074,
  75: surahImg075,
  76: surahImg076,
  77: surahImg077,
  78: surahImg078,
  79: surahImg079,
  80: surahImg080,
  81: surahImg081,
  82: surahImg082,
  83: surahImg083,
  84: surahImg084,
  85: surahImg085,
  86: surahImg086,
  87: surahImg087,
  88: surahImg088,
  89: surahImg089,
  90: surahImg090,
  91: surahImg091,
  92: surahImg092,
  93: surahImg093,
  94: surahImg094,
  95: surahImg095,
  96: surahImg096,
  97: surahImg097,
  98: surahImg098,
  99: surahImg099,
  100: surahImg100,
  101: surahImg101,
  102: surahImg102,
  103: surahImg103,
  104: surahImg104,
  105: surahImg105,
  106: surahImg106,
  107: surahImg107,
  108: surahImg108,
  109: surahImg109,
  110: surahImg110,
  111: surahImg111,
  112: surahImg112,
  113: surahImg113,
  114: surahImg114
};
/* 0.3.2 Code Review addendum: the Phase 8 photographic playlist
   covers (pl-fav/pl-focus/pl-best/pl-sleep) are retired — playlist
   covers are drawn art now (PLAYLIST_COVER_BG + PlaylistCoverArt). */
/* Phase 20: player backdrop tint per surah — the average colour of
   that surah's own cover photo, darkened toward the app's depth, so
   the backdrop, drift glow and breathing halo all derive from the
   photo itself. Computed at build time from the owned files. */
const SURAH_TINT: Record<number, string> = {
  1: "#4E0809",
  2: "#323F26",
  3: "#333E33",
  4: "#161E3C",
  5: "#3E3A37",
  6: "#544F39",
  7: "#4B4F3F",
  8: "#4D463C",
  9: "#251B1D",
  10: "#454B53",
  11: "#351602",
  12: "#463721",
  13: "#100D11",
  14: "#373D3D",
  15: "#3E474F",
  16: "#524536",
  17: "#151415",
  18: "#101010",
  19: "#3B3B34",
  20: "#505050",
  21: "#2B2626",
  22: "#4B4B4A",
  23: "#332C28",
  24: "#562E06",
  25: "#111214",
  26: "#665E4E",
  27: "#3A4F34",
  28: "#656A82",
  29: "#2C453F",
  30: "#323F45",
  31: "#4E4B3C",
  32: "#18191B",
  33: "#545A61",
  34: "#463F39",
  35: "#323C49",
  36: "#3A3430",
  37: "#202127",
  38: "#4A5158",
  39: "#3B3F42",
  40: "#3A3E3C",
  41: "#14252D",
  42: "#4B4D49",
  43: "#553819",
  44: "#332F28",
  45: "#4F403A",
  46: "#4E3F39",
  47: "#424449",
  48: "#473A3D",
  49: "#4F4A45",
  50: "#404549",
  51: "#59544B",
  52: "#424E52",
  53: "#0C111F",
  54: "#13161A",
  55: "#19281A",
  56: "#272524",
  57: "#291617",
  58: "#3D3D3E",
  59: "#454843",
  60: "#39322C",
  61: "#4A4E4B",
  62: "#284066",
  63: "#2B2822",
  64: "#51463B",
  65: "#504F4C",
  66: "#70655B",
  67: "#050403",
  68: "#4F433B",
  69: "#302F33",
  70: "#3D3C3B",
  71: "#29496A",
  72: "#0C0C0D",
  73: "#16090C",
  74: "#4D4242",
  75: "#332D28",
  76: "#3A3F30",
  77: "#3F4344",
  78: "#393334",
  79: "#3F4244",
  80: "#50433C",
  81: "#1E1D1F",
  82: "#12110C",
  83: "#34312F",
  84: "#24282D",
  85: "#211E22",
  86: "#273034",
  87: "#4D5460",
  88: "#40464B",
  89: "#502908",
  90: "#3E4546",
  91: "#374046",
  92: "#070707",
  93: "#253541",
  94: "#44423E",
  95: "#38401E",
  96: "#41413E",
  97: "#07080C",
  98: "#181F23",
  99: "#473E3E",
  100: "#535351",
  101: "#414A4E",
  102: "#1C2528",
  103: "#494B49",
  104: "#491D08",
  105: "#3F3E35",
  106: "#6B645C",
  107: "#312A20",
  108: "#454946",
  109: "#433F40",
  110: "#302C2F",
  111: "#0C4B5F",
  112: "#544F4C",
  113: "#463825",
  114: "#544D49"
};
function coverTint(surahNum: number): string {
  return SURAH_TINT[surahNum] ?? coverPalette(surahNum).from;
}

/* The unified face-centered card portrait per reciter, keyed by the
   exact Arabic name used across the app — one image for avatars, the
   reciter-page hero, the featured card and the player cover. Phase 13
   completed the set: every reciter in the app now has a REAL verified
   portrait in the white-studio treatment (see the import comment);
   the letter avatar survives only as an image-load fallback. */
const RECITER_PHOTOS: Record<string, string> = {
  "عبد الباسط عبد الصمد": basitPhoto,
  "محمد صديق المنشاوي": minshawiPhoto,
  "ماهر المعيقلي": maherPhoto,
  "عبد الرحمن السديس": sudaisPhoto,
  "سعد الغامدي": ghamdiPhoto,
  "ياسر الدوسري": dosariPhoto,
  "محمود خليل الحصري": hussaryPhoto,
  "عمر بن ضياء الدين": omarPhoto,
  "مشاري العفاسي": alafasyPhoto,
  "فارس عباد": abbadPhoto,
  "ناصر القطامي": qatamiPhoto,
  "عبد الله عوض الجهني": juhaniPhoto,
  "حسن صالح": hasanPhoto,
  "حاتم فريد الواعر": waerPhoto,
  "محمد الهادي توري": touriPhoto,
  "يوسف الدغوش": daghoushPhoto,
  "مصطفى إسماعيل": mustafaPhoto,
  "محمود علي البنا": bannaPhoto,
  "محمد جبريل": jibreelPhoto,
  "سعود الشريم": shuraimPhoto,
  "أبو بكر الشاطري": shatriPhoto,
  "أحمد العجمي": ajmiPhoto,
  "صلاح البدير": budairPhoto,
  "خالد الجليل": jalilPhoto,
  "علي جابر": jaberPhoto,
  "محمد أيوب": ayyubPhoto,
  "إبراهيم الأخضر": akhdarPhoto,
  "محمد الطبلاوي": tablawiPhoto,
  "محمد اللحيدان": luhaidanPhoto,
  "إسلام صبحي": sobhiPhoto,
  "رعد محمد الكردي": raadPhoto,
  "هزاع البلوشي": hazzaPhoto,
};

/* ---------- helpers ---------- */
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
export function toAr(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)] ?? d);
}
/* Review fix: floor inside (a float input used to print a decimal
   point into the label, e.g. «٤٥٫٦»), and render anything ≥ 1 hour
   as H:MM:SS — a two-hour surah (Omar's Al-Baqarah ≈ ٧٥٥٠s) used to
   read «١٢٥:٤٩», which looks like a broken minute count. */
function fmtTime(totalSec: number): string {
  const t = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  if (h > 0) return `${toAr(h)}:${toAr(String(m).padStart(2, "0"))}:${toAr(String(s).padStart(2, "0"))}`;
  return `${toAr(m)}:${toAr(String(s).padStart(2, "0"))}`;
}
function fmtTimePadded(totalSec: number): string {
  const t = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  if (h > 0) return `${toAr(h)}:${toAr(String(m).padStart(2, "0"))}:${toAr(String(s).padStart(2, "0"))}`;
  return `${toAr(String(m).padStart(2, "0"))}:${toAr(String(s).padStart(2, "0"))}`;
}

/* ---------- tiny icons (stroke SVG, RTL-safe) ---------- */
type IconProps = { size?: number; className?: string };
const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
function PlayIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8.3 5.7v12.6l10.8-6.3z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}
function PauseIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <rect x="6.2" y="5" width="3.9" height="14" rx="1.6" />
      <rect x="13.9" y="5" width="3.9" height="14" rx="1.6" />
    </svg>
  );
}
function ChartIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M5 20v-6M10 20V9M15 20v-9M20 20V5" />
    </svg>
  );
}
function MusicIcon({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M9 18V6l10-2v11" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="15" r="2.5" />
    </svg>
  );
}
function ChevronIcon({ size = 16 }: IconProps) {
  // In RTL, "forward / go" points left.
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M14.5 5.5 8 12l6.5 6.5" />
    </svg>
  );
}
function ChevronDownIcon({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="m5.5 9.5 6.5 6.5 6.5-6.5" />
    </svg>
  );
}
function MoreIcon({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="12" cy="5.5" r="1.7" />
      <circle cx="12" cy="12" r="1.7" />
      <circle cx="12" cy="18.5" r="1.7" />
    </svg>
  );
}
/* Phase 22: playlist editing icons */
function PlusIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function TrashIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m3 0-0.8 12.2A2 2 0 0 1 15.2 21H8.8a2 2 0 0 1-2-1.8L6 7" />
    </svg>
  );
}
function ArrowUpIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M12 19V5m0 0-6 6m6-6 6 6" />
    </svg>
  );
}
function ArrowDownIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M12 5v14m0 0 6-6m-6 6-6-6" />
    </svg>
  );
}
function ListPlusIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M8 6h13M8 12h8M8 18h8M3.5 6h.01M3.5 12h.01M19 15v6M16 18h6" />
    </svg>
  );
}
function ShuffleIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M3 7h4l10 10h4m0 0-3-3m3 3-3 3M3 17h4l2.5-2.5M13.5 9.5 17 6h4m0 0-3-3m3 3-3 3" />
    </svg>
  );
}
function RepeatIcon({ size = 19 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M17 2.5 21 6.5l-4 4" />
      <path d="M3 12.5v-1a3.5 3.5 0 0 1 3.5-3.5H21" />
      <path d="m7 21.5-4-4 4-4" />
      <path d="M21 11.5v1a3.5 3.5 0 0 1-3.5 3.5H3" />
    </svg>
  );
}
function RepeatOneIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M17 2.5 21 6.5l-4 4" />
      <path d="M3 12.5v-1a3.5 3.5 0 0 1 3.5-3.5H21" />
      <path d="m7 21.5-4-4 4-4" />
      <path d="M21 11.5v1a3.5 3.5 0 0 1-3.5 3.5H3" />
      <path d="M10.2 14.6v-4l-1.4.8" strokeWidth={1.5} />
    </svg>
  );
}
function RainIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M7 15a5 5 0 1 1 .9-9.9A5.5 5.5 0 0 1 18.5 7 4 4 0 0 1 17.5 15H7z" />
      <path d="M8.5 18l-1 2M13 18l-1 2M17.5 18l-1 2" />
    </svg>
  );
}
function BookIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5v-15z" />
      <path d="M5 19.5A1.5 1.5 0 0 1 6.5 18H19v3H6.5" />
    </svg>
  );
}
function DownloadIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M12 4v11m0 0 4-4m-4 4-4-4" />
      <path d="M4.5 19.5h15" />
    </svg>
  );
}
function CheckIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}
function HeartIcon({ size = 14, filled }: IconProps & { filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden>
      <path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.4 5 7.9 5c1.7 0 3.2.9 4.1 2.3C12.9 5.9 14.4 5 16.1 5c2.5 0 4.4 2 4.4 4.6 0 3.7-3.5 6.9-8.5 10.9z" />
    </svg>
  );
}
function StarIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="m12 3.6 2.5 5.2 5.7.7-4.2 4 1.1 5.6L12 16.4l-5.1 2.7L8 13.5l-4.2-4 5.7-.7L12 3.6z" />
    </svg>
  );
}
function MoonIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />
    </svg>
  );
}
function FocusIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
    </svg>
  );
}
function SparkleIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M12 4c.7 4.8 2 6.3 6.5 7-4.5.7-5.8 2.2-6.5 7-.7-4.8-2-6.3-6.5-7C10 10.3 11.3 8.8 12 4z" />
    </svg>
  );
}
function HomeIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="m4 11 8-7 8 7v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20v-9z" />
      <path d="M9.5 21v-6h5v6" />
    </svg>
  );
}
function UsersIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="9" cy="8.5" r="3.5" />
      <path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
      <path d="M16 5.4a3.5 3.5 0 0 1 0 6.2M18.5 15.4c1.2.8 2 2.1 2.3 4" />
    </svg>
  );
}
function ListIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4 6h.8M4 12h.8M4 18h.8" strokeWidth={2.6} />
    </svg>
  );
}
function GearIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3.5v2.4M12 18.1v2.4M3.5 12h2.4M18.1 12h2.4M6 6l1.7 1.7M16.3 16.3 18 18M18 6l-1.7 1.7M7.7 16.3 6 18" />
    </svg>
  );
}
function SearchIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}
function PrevIcon({ size = 17 }: IconProps) {
  // RTL: previous track points right.
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M14.6 5H17v14h-2.4zM5 5.8v12.4L13.5 12 5 5.8z" />
    </svg>
  );
}
function NextIcon({ size = 17 }: IconProps) {
  // RTL: next track points left.
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M7 5h2.4v14H7zM19 5.8v12.4L10.5 12 19 5.8z" />
    </svg>
  );
}
function FlameIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M12 3.5c1 3-1.8 4.6-3 6.4A5.4 5.4 0 0 0 12 20.5a5.4 5.4 0 0 0 3-10.7c-.6 1-1.4 1.7-2.4 2 .3-2.7.1-5.6-.6-8.3z" />
    </svg>
  );
}
function WavesIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M2.5 9c2.4-2.2 4.8-2.2 7.2 0s4.8 2.2 7.2 0 3.4-1.8 4.6-.6M2.5 15c2.4-2.2 4.8-2.2 7.2 0s4.8 2.2 7.2 0 3.4-1.8 4.6-.6" />
    </svg>
  );
}
function WindIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M3 8h9.5a2.8 2.8 0 1 0-2.8-2.8M2.5 12.5h13.5a2.8 2.8 0 1 1-2.8 2.8M3.5 17h6" />
    </svg>
  );
}
function CricketsIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />
      <path d="M17 4.5l.8 1.9 1.9.8-1.9.8L17 10l-.8-1.9-1.9-.8 1.9-.8L17 4.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}
function OwlIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M6.8 4.2 5.4 2.8M17.2 4.2l1.4-1.4" />
      <path d="M12 3.8c3.9 0 6.6 2.9 6.6 7 0 4.7-2.9 8.4-6.6 8.4s-6.6-3.7-6.6-8.4c0-4.1 2.7-7 6.6-7z" />
      <circle cx="9.2" cy="10.6" r="1.7" />
      <circle cx="14.8" cy="10.6" r="1.7" />
      <path d="M10.9 13.8h2.2L12 15.4z" strokeLinejoin="round" />
    </svg>
  );
}
function NightingaleIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />
      <path d="M6.2 9.2c1.6-1.5 3.6-1.6 5.2-.4.5-1.4 1.7-2.3 3.2-2.6-.4.8-.6 1.6-.5 2.5.5-.2 1-.5 1.4-.9-.3 1.4-1.1 2.4-2.3 3-.3 1.3-1.2 2.3-2.5 2.8" />
    </svg>
  );
}
function FallsIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M3.5 4.5h17" />
      <path d="M7.5 4.5v6M12 4.5v8.5M16.5 4.5v6" />
      <path d="M3.5 19.5c2.4-1.8 4.8-1.8 7.2 0s4.8 1.8 7.2 0 2-.9 2.8-.4" />
      <path d="M6 15.8h.8M17.2 15.8h.8" strokeWidth={2.4} />
    </svg>
  );
}
function ThunderIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M7 14a5 5 0 1 1 .9-9.9A5.5 5.5 0 0 1 18.5 6 4 4 0 0 1 17.5 14H7z" />
      <path d="M12.5 13.5 10 18h2.2L10.8 21.5" strokeLinejoin="round" />
    </svg>
  );
}
function RiverIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M9 3.5c-1.5 3 1.5 4.5 0 7.5S7.5 16 9 19M15.5 3.5c-1.5 3 1.5 4.5 0 7.5s-1.5 5 0 8" opacity="0.9" />
      <path d="M3 20.5c2.4-1.6 4.8-1.6 7.2 0s4.8 1.6 7.2 0 2.9-1.2 3.6-.5" />
    </svg>
  );
}
function SoundIcon({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M4 10v4h3l5 4.5v-13L7 10H4z" strokeLinejoin="round" />
      <path d="M15.5 9.5a3.8 3.8 0 0 1 0 5M18 7a7 7 0 0 1 0 10" />
    </svg>
  );
}
function TrophyIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M7 5H4.5a2.5 2.5 0 0 0 2.7 4M17 5h2.5a2.5 2.5 0 0 1-2.7 4M12 14v3M8.5 20h7M12 17v3" />
    </svg>
  );
}
function SortIcon({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2.2" />
      <circle cx="10" cy="17" r="2.2" />
    </svg>
  );
}
function BackIcon({ size = 17 }: IconProps) {
  // In RTL, "back" points right.
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M9.5 5.5 16 12l-6.5 6.5" />
    </svg>
  );
}
function ClearIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
function BookmarkIcon({ size = 16, filled }: IconProps & { filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden>
      <path d="M6.5 4h11v16l-5.5-3.8L6.5 20V4z" />
    </svg>
  );
}
function CopyIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}
function ShareIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="6" cy="12" r="2.6" />
      <circle cx="17.5" cy="5.5" r="2.6" />
      <circle cx="17.5" cy="18.5" r="2.6" />
      <path d="m8.3 10.8 6.9-4M8.3 13.2l6.9 4" />
    </svg>
  );
}

function RadioIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="12" cy="12" r="2" />
      <path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.9 4.9a10.2 10.2 0 0 0 0 14.2M19.1 4.9a10.2 10.2 0 0 1 0 14.2" />
    </svg>
  );
}
function BellIcon({ size = 17 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.2 2.6a.6.6 0 0 1-.55.9H5.35a.6.6 0 0 1-.55-.9L6 16Z" />
      <path d="M10 21a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}
function SunIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19" />
    </svg>
  );
}
function BeadsIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="12" cy="9" r="6.2" strokeDasharray="0.1 3.05" strokeWidth="2.6" />
      <path d="M12 15.2v2.1" />
      <path d="M9.8 20.4h4.4M12 17.3v3.1" />
    </svg>
  );
}
function PinIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M12 21s-6.5-5.4-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.6 12 21 12 21Z" />
      <circle cx="12" cy="10.4" r="2.3" />
    </svg>
  );
}
function ResetIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M4.5 9.5A8 8 0 1 1 4 14.5" />
      <path d="M4 4.8v4.9h4.9" />
    </svg>
  );
}

/* ---------- avatar: letter + ornament (no faces) ---------- */
const LetterAvatar = memo(function LetterAvatar({
  name,
  size = 48,
  tone = "gold",
}: {
  name: string;
  size?: number;
  tone?: "gold" | "blue" | "teal" | "rose";
}) {
  const letter = name.replace(/^(الشيخ|الحاج)\s+/, "").charAt(0) || "ق";
  /* Phase 11: letter avatars join the unified light identity — the
     same white → pale-sky gradient the photo heroes sit on, with a
     deep-navy letter and a tone-tinted ring, so reciters without a
     verified photo still match the photographed ones. */
  const tones: Record<string, string> = {
    gold: "#B08D4F",
    blue: "#3E6394",
    teal: "#2E7D74",
    rose: "#A05A6E",
  };
  const ring = tones[tone] ?? tones.gold;
  return (
    <div
      aria-hidden
      className="relative shrink-0 rounded-full flex items-center justify-center"
      style={{
        width: size,
        height: size,
        background: "linear-gradient(160deg, #FFFFFF 0%, #EAF2F8 55%, #DCE9F2 100%)",
        border: `1.5px solid ${ring}`,
      }}
    >
      <span
        className="font-quran"
        style={{ fontSize: size * 0.46, lineHeight: 1, transform: "translateY(-2px)", color: "#1D3A63" }}
      >
        {letter}
      </span>
      <span className="absolute inset-[3px] rounded-full border border-white/50" />
    </div>
  );
});

/* ---------- Phase 7: real reciter photo with letter-avatar fallback ----------
   Circular photo (object-fit cover, face-biased crop). If the image ever
   fails to load, it silently falls back to the elegant letter avatar —
   never a broken-image box. Reciters without a verified photo render the
   letter avatar directly. */
const ReciterPhoto = memo(function ReciterPhoto({
  name,
  size = 48,
  tone = "gold",
  eager = false,
}: {
  name: string;
  size?: number;
  tone?: "gold" | "blue" | "teal" | "rose";
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = RECITER_PHOTOS[name];
  if (!src || failed) return <LetterAvatar name={name} size={size} tone={tone} />;
  return (
    <span
      aria-hidden
      className="relative block shrink-0 overflow-hidden rounded-full border-2 border-[#D8B98A]/35 bg-[#07080D] p-[2px]"
      style={{ width: size, height: size }}
    >
      <img decoding="async"
        src={src}
        alt=""
        loading={eager ? "eager" : "lazy"}
        onError={() => setFailed(true)}
        className="h-full w-full rounded-full object-cover"
        style={{ objectPosition: "center" }}
      />
      <span className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" />
    </span>
  );
});

/* ---------- story cover art (Phase 7: richer engraved gold scenes) ----------
   Same spirit as the reference covers — engraved gold motif on a dark
   textured ground — drawn as clean SVG: Yunus = a large sculpted whale
   inside a laurel wreath over waves (deep navy), Nuh = the ark with doves
   over waves (dark wine-red ground), Lut = a ruined city of columns and
   arches (dark stone ground). */
const STORY_BG: Record<"whale" | "ark" | "mountains", string> = {
  whale: "radial-gradient(130% 150% at 50% 0%, #1D3A63 0%, #0D1B31 62%, #081120 100%)",
  ark: "radial-gradient(130% 150% at 50% 0%, #4A2320 0%, #2A1214 62%, #180A0C 100%)",
  mountains: "radial-gradient(130% 150% at 50% 0%, #33302A 0%, #1C1A16 62%, #100E0B 100%)",
};
function StoryArt({ kind }: { kind: "whale" | "ark" | "mountains" }) {
  const s = { fill: "none", stroke: "#D8B98A", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const thin = { ...s, strokeWidth: 1.1 };
  return (
    <svg viewBox="0 0 160 84" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {/* engraved frame */}
      <rect x="4.5" y="4.5" width="151" height="75" rx="6" fill="none" stroke="#D8B98A" strokeWidth="0.8" opacity="0.35" />
      <rect x="8" y="8" width="144" height="68" rx="4" fill="none" stroke="#D8B98A" strokeWidth="0.5" opacity="0.18" />
      {kind === "whale" && (
        <g>
          <g {...s}>
            {/* whale body, sculpted profile */}
            <path d="M22 50c10-13 27-21 45-21 15 0 29 5 39 14 6 5 10 8 15 9-5 3-12 5-20 6-24 3-55-1-79-8z" opacity="0.95" />
            <path d="M106 43c9-7 20-10 30-9-1 9-6 17-14 22" opacity="0.85" />
            <path d="M34 55c16 5 36 6 52 2" opacity="0.5" />
            <path d="M44 38c8-3 17-4 25-3M50 44c7-2 14-3 21-2" opacity="0.45" />
            <circle cx="52" cy="42" r="1.9" fill="#D8B98A" stroke="none" />
            {/* water spout */}
            <path d="M84 26c-1-5 1-9 5-12M89 26c1-5 4-8 8-10M79 27c-3-4-7-6-11-6" opacity="0.7" />
            {/* laurel wreath */}
            <path d="M30 66c14 8 32 12 50 12s36-4 50-12" opacity="0.55" />
            <path d="M38 69l-3-5M50 73l-2-6M64 75l-1-6M96 75l1-6M110 73l2-6M122 69l3-5" opacity="0.55" />
            {/* waves + bubbles */}
            <path d="M14 74c7-4 14-4 21 0s14 4 21 0 14-4 21 0 14 4 21 0 14-4 21 0 14 4 21 0" opacity="0.5" />
            <circle cx="126" cy="52" r="1.3" opacity="0.6" />
            <circle cx="132" cy="45" r="1" opacity="0.5" />
            <circle cx="28" cy="34" r="1.1" opacity="0.5" />
          </g>
        </g>
      )}
      {kind === "ark" && (
        <g {...s}>
          {/* hull */}
          <path d="M30 52h100l-12 15H44L30 52z" opacity="0.95" />
          <path d="M40 59h82" opacity="0.45" />
          {/* cabins */}
          <path d="M52 52V36h56v16M52 44h56" opacity="0.85" />
          <path d="M64 36v-7h32v7" opacity="0.75" />
          <path d="M72 44v8M80 44v8M88 44v8" opacity="0.5" />
          {/* mast + flag */}
          <path d="M118 52V22M118 22l11 4-11 4" opacity="0.8" />
          {/* doves */}
          <path d="M22 22c3-4 8-4 11 0 3-4 8-4 11 0M96 14c2.4-3.2 6.4-3.2 8.8 0 2.4-3.2 6.4-3.2 8.8 0" opacity="0.75" />
          {/* waves */}
          <path d="M12 74c8-5 16-5 24 0s16 5 24 0 16-5 24 0 16 5 24 0 16-5 24 0 8 3 14 1" opacity="0.55" />
          <path d="M30 79c8-4 16-4 24 0s16 4 24 0 16-4 24 0" opacity="0.35" />
          {/* rain strokes */}
          <g {...thin} opacity="0.4">
            <path d="M24 34l-2 5M36 30l-2 5M132 36l-2 5M142 30l-2 5" />
          </g>
        </g>
      )}
      {kind === "mountains" && (
        <g {...s}>
          {/* sun disc */}
          <circle cx="128" cy="20" r="7.5" opacity="0.85" />
          <circle cx="128" cy="20" r="11" opacity="0.3" />
          {/* ruined city: columns + arch */}
          <path d="M18 68V40M30 68V40M18 40h12M16 34h16M16 68h16" opacity="0.9" />
          <path d="M52 68V46a10 10 0 0 1 20 0v22" opacity="0.9" />
          <path d="M58 68V50a4 4 0 0 1 8 0v18" opacity="0.55" />
          <path d="M88 68V38M100 68V38M88 38h12M86 32h16M86 68h16" opacity="0.9" />
          {/* fallen column */}
          <path d="M112 66l14-6M114 60l3 6M124 56l3 6" opacity="0.7" />
          {/* ground + cracks */}
          <path d="M10 70h140" opacity="0.6" />
          <path d="M40 74l6 3M96 75l-5 3M126 73l5 3" opacity="0.45" />
          {/* mountains behind */}
          <path d="M8 40 26 24l10 9M118 44l14-12 12 10" opacity="0.4" />
        </g>
      )}
    </svg>
  );
}

/* ---------- Phase 10: story covers — Doré engravings, duotone-treated ----------
   The real Gustave Doré plates (public domain, Wikimedia Commons):
   Jonah spewed forth by the whale, the Ark with the dove sent forth,
   and Lot fleeing burning Sodom — each cropped to the cover band and
   duotone-mapped at build time onto the same grounds the SVG used
   (navy / oxblood / dark stone), so the layout and mood are unchanged
   while the art is a genuine engraved plate. The Phase 7 SVG scene
   remains as the fallback if the image ever fails to load, and a
   fine gold inner frame + soft bottom shade keep the engraved-plate
   finish at every size. */
const STORY_IMAGES: Record<"whale" | "ark" | "mountains", string> = {
  whale: storyYunusImg,
  ark: storyNuhImg,
  mountains: storyLutImg,
};
const StoryCover = memo(function StoryCover({ kind }: { kind: "whale" | "ark" | "mountains" }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative h-full w-full" style={{ background: STORY_BG[kind] }}>
      {failed ? (
        <StoryArt kind={kind} />
      ) : (
        <img decoding="async"
          src={STORY_IMAGES[kind]}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgba(216,185,138,0.38),inset_0_-20px_26px_-14px_rgba(0,0,0,0.6),inset_0_10px_18px_-12px_rgba(0,0,0,0.45)]"
      />
    </div>
  );
});

/* ---------- Phase 7: playlist cover art ----------
   One distinctive cover scene per playlist, in the spirit of the
   reference screenshots: a glowing gold star for Favorites, blue
   concentric focus rings, a magenta flower for the Most Beautiful
   Recitations, and a deep-blue moon with stars for Sleep Mode. */
/* 0.3.2 Code Review addendum (Saif): playlist covers are DRAWN
   art in the reference language — a rich gradient field plus one
   simple WHITE line motif per list — generated in-app as SVG,
   never photographs (the Phase 8 photo covers are retired from
   every playlist surface at his word: «خلي صور القوائم ذي دول
   كده وسيبك من الصور الي انت حاطتها»). */
const PLAYLIST_COVER_BG: Record<string, string> = {
  fav: "radial-gradient(120% 140% at 50% 30%, #2E2A26 0%, #17150F 60%, #0C0B09 100%)",
  downloads: "linear-gradient(150deg, #7C93B8 0%, #3E5C8A 50%, #16283F 100%)",
  focus: "linear-gradient(135deg, #22D3EE 0%, #2563EB 45%, #0B1030 100%)",
  best: "linear-gradient(150deg, #F472B6 0%, #DB2777 40%, #7E1045 78%, #2A0A1C 100%)",
  sleep: "linear-gradient(160deg, #1D4ED8 0%, #172E7A 45%, #050A24 100%)",
  ruqyah: "linear-gradient(150deg, #4ADE80 0%, #16A34A 45%, #0B3D24 82%, #062315 100%)",
  moving: "linear-gradient(150deg, #A78BFA 0%, #7C3AED 45%, #2E1065 100%)",
  custom: "radial-gradient(120% 140% at 50% 0%, #2A2F3C 0%, #171A21 60%, #0E1015 100%)",
};
const PlaylistCoverArt = memo(function PlaylistCoverArt({ id }: { id: string }) {
  /* One white line motif per list, drawn — the reference language:
     star (favorites) · concentric rings (focus) · geometric flower
     (most beautiful) · Z letters (sleep) · radiating rays (ruqyah)
     · spirograph flower (moving) · download arrow (downloads) ·
     list glyph (the user's own lists / fallback). */
  const W = { fill: "none", stroke: "#FFFFFF", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 160 96" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {id === "downloads" && (
        <g {...W}>
          <circle cx="80" cy="48" r="31" fill="#FFFFFF" opacity="0.10" stroke="none" />
          <path d="M80 27v28" strokeWidth="4.5" />
          <path d="m65 41 15 15 15-15" strokeWidth="4.5" />
          <path d="M55 66v5a5 5 0 0 0 5 5h40a5 5 0 0 0 5-5v-5" strokeWidth="4" />
        </g>
      )}
      {id === "fav" && (
        <g>
          <circle cx="80" cy="48" r="33" fill="#FFFFFF" opacity="0.07" />
          <circle cx="80" cy="48" r="24" fill="#FFFFFF" opacity="0.06" />
          <g style={{ filter: "drop-shadow(0 0 7px rgba(255,255,255,0.75))" }}>
            <path
              d="m80 22 8.4 17.8 19.6 2.5-14.3 13.5 3.6 19.3L80 65.5l-17.3 9.6 3.6-19.3L52 42.3l19.6-2.5L80 22z"
              fill="#FFFFFF"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
          <path d="M28 20l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1 1-2.6zM130 66l0.9 2.2 2.2 0.9-2.2 0.9-0.9 2.2-0.9-2.2-2.2-0.9 2.2-0.9 0.9-2.2z" fill="#FFFFFF" opacity="0.75" />
        </g>
      )}
      {id === "focus" && (
        <g {...W}>
          <circle cx="80" cy="48" r="36" opacity="0.45" strokeWidth="1.6" />
          <circle cx="80" cy="48" r="27" opacity="0.6" strokeWidth="1.6" />
          <circle cx="80" cy="48" r="18" opacity="0.8" strokeWidth="1.7" />
          <circle cx="80" cy="48" r="9" opacity="0.95" strokeWidth="1.8" />
          <circle cx="80" cy="48" r="2.4" fill="#FFFFFF" stroke="none" />
        </g>
      )}
      {id === "best" && (
        <g {...W}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse key={deg} cx="80" cy="31" rx="7.5" ry="17" transform={`rotate(${deg} 80 48)`} opacity="0.85" strokeWidth="1.5" />
          ))}
          <circle cx="80" cy="48" r="4.5" fill="#FFFFFF" stroke="none" opacity="0.95" />
        </g>
      )}
      {id === "sleep" && (
        <g {...W} strokeWidth="3" transform="translate(-10 1)">
          <path d="M116 18h13l-13 13h13" opacity="0.55" />
          <path d="M96 36h17L96 53h17" opacity="0.8" />
          <path d="M58 52h24L58 76h24" opacity="1" />
        </g>
      )}
      {id === "ruqyah" && (
        <g {...W}>
          {[
            [18, -6],
            [52, -8],
            [86, -8],
            [120, -6],
            [148, 8],
            [6, 14],
          ].map(([x2, y2], i) => (
            <line key={i} x1="34" y1="102" x2={x2} y2={y2} opacity={0.45 + (i % 3) * 0.18} strokeWidth="2" />
          ))}
          <path d="M16 102a18 18 0 0 1 36 0" strokeWidth="2.4" />
          <circle cx="34" cy="84" r="3" fill="#FFFFFF" stroke="none" opacity="0.9" />
        </g>
      )}
      {id === "moving" && (
        <g {...W}>
          {[0, 30, 60, 90, 120, 150].map((deg) => (
            <ellipse key={deg} cx="80" cy="48" rx="11" ry="27" transform={`rotate(${deg} 80 48)`} opacity="0.75" strokeWidth="1.3" />
          ))}
          <circle cx="80" cy="48" r="3.5" fill="#FFFFFF" stroke="none" opacity="0.95" />
        </g>
      )}
      {!["fav", "downloads", "focus", "best", "sleep", "ruqyah", "moving"].includes(id) && (
        <g {...W} strokeWidth="3">
          <path d="M58 34h46M58 48h46M58 62h46" opacity="0.95" />
          <circle cx="47" cy="34" r="2.2" fill="#FFFFFF" stroke="none" />
          <circle cx="47" cy="48" r="2.2" fill="#FFFFFF" stroke="none" />
          <circle cx="47" cy="62" r="2.2" fill="#FFFFFF" stroke="none" />
        </g>
      )}
    </svg>
  );
});

/* ---------- Phase 7: surah tile ornament — fine gold frame corners ---------- */
function TileOrnament() {
  return (
    <svg viewBox="0 0 100 66" className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
      <g fill="none" stroke="#D8B98A" strokeWidth="1" opacity="0.4">
        <path d="M6 14V8a2 2 0 0 1 2-2h6M86 6h6a2 2 0 0 1 2 2v6M94 52v6a2 2 0 0 1-2 2h-6M14 60H8a2 2 0 0 1-2-2v-6" />
      </g>
      <path d="M50 3l1.6 2.9L54.5 7.5 51.6 9.1 50 12l-1.6-2.9L45.5 7.5l2.9-1.6L50 3z" fill="#D8B98A" opacity="0.55" aria-hidden />
    </svg>
  );
}

/* ---------- Phase 15/20: the SURAH's cover is the player's artwork ----------
   Phase 20: EVERY surah (114/114) now has its own real, theme-matched
   photograph in SURAH_IMAGES (Wikimedia Commons, free licenses — the
   full theme/source map is in DATA-PLAN.md Phase 20). SurahCover
   fills the frame with the photo and sets the surah's name small at
   the bottom in the Mushaf typeface (.font-quran / Amiri Quran) over
   a dark bottom gradient, so recognition stays instant. The clean
   name-only cover below survives ONLY as the image-error fallback
   (and for any surah without a photo): a deep deterministic gradient
   and a thin gold frame with the name large in the same typeface.
   The reciter's photo never appears large here — it sits small and
   circular beside his name in the title block. */
const COVER_PALETTES: { from: string; mid: string; to: string }[] = [
  { from: "#1D3A63", mid: "#12233D", to: "#0A1424" },
  { from: "#0F3A36", mid: "#0C2724", to: "#071714" },
  { from: "#3E1F26", mid: "#2A141B", to: "#160A0E" },
  { from: "#1E3A24", mid: "#152A1A", to: "#0A1710" },
  { from: "#3A2C17", mid: "#2A1F10", to: "#171106" },
  { from: "#123B4F", mid: "#0E2A38", to: "#081820" },
  { from: "#33222E", mid: "#241722", to: "#150E13" },
  { from: "#274035", mid: "#1B2E26", to: "#0D1A14" },
];
function coverPalette(surahNum: number): { from: string; mid: string; to: string } {
  return (
    COVER_PALETTES[Math.abs(surahNum) % COVER_PALETTES.length] ??
    COVER_PALETTES[0] ?? { from: "#1D3A63", mid: "#12233D", to: "#0A1424" }
  );
}

/* ---------- 0.3.1: cover-extracted backdrop colours (Saif) ----------
   The Phase 41 living backdrop took its colours from the tables
   above — a hand tint per surah plus eight generic dark palettes
   cycled by number — so a vivid sunset cover (At-Tawbah) still sat
   on a near-black field. Saif asked for the fields to take their
   colours from the playing surah's cover IMAGE itself. This
   extractor does exactly that, at runtime: the bundled cover
   (same-origin, so the canvas stays clean) is drawn at 40×40,
   its pixels are bucketed with vivid colours voting far louder
   than black silhouettes or flat grays, and the three most
   mutually-distant dominant colours are tone-mapped down to
   backdrop depths (dim, capped saturation) so text and controls
   stay perfectly readable over them. Results are cached per
   surah for the session; any failure returns null and the layer
   keeps the hand tables as its fallback. */
type CoverColorSet = { a: string; b: string; c: string; deep: string };
const coverColorCache = new Map<number, CoverColorSet>();

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const mx = Math.max(rn, gn, bn);
  const mn = Math.min(rn, gn, bn);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = 0;
  if (mx === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (mx === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return [h, s, l];
}

async function extractCoverColors(surahNum: number): Promise<CoverColorSet | null> {
  const cached = coverColorCache.get(surahNum);
  if (cached) return cached;
  const src = SURAH_IMAGES[surahNum];
  if (!src) return null;
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const S = 40;
    const canvas = document.createElement("canvas");
    canvas.width = S;
    canvas.height = S;
    const cx = canvas.getContext("2d", { willReadFrequently: true });
    if (!cx) return null;
    cx.drawImage(img, 0, 0, S, S);
    const data = cx.getImageData(0, 0, S, S).data;
    type Bucket = { w: number; r: number; g: number; b: number };
    const buckets = new Map<number, Bucket>();
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] ?? 0;
      const g = data[i + 1] ?? 0;
      const b = data[i + 2] ?? 0;
      if ((data[i + 3] ?? 0) < 200) continue;
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const sat = mx === 0 ? 0 : (mx - mn) / mx;
      const w = 0.15 + sat * 1.6 + (lum > 0.06 && lum < 0.92 ? 0.35 : 0);
      const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
      const bk = buckets.get(key) ?? { w: 0, r: 0, g: 0, b: 0 };
      bk.w += w;
      bk.r += r * w;
      bk.g += g * w;
      bk.b += b * w;
      buckets.set(key, bk);
    }
    const ranked = [...buckets.values()]
      .map((bk) => ({ w: bk.w, r: bk.r / bk.w, g: bk.g / bk.w, b: bk.b / bk.w }))
      .sort((x, y) => y.w - x.w);
    const first = ranked[0];
    if (!first) return null;
    type Rgb = { r: number; g: number; b: number };
    const dist = (p: Rgb, q: Rgb) => Math.abs(p.r - q.r) + Math.abs(p.g - q.g) + Math.abs(p.b - q.b);
    const pick = (avoid: Rgb[]): Rgb | undefined => {
      let best: (typeof ranked)[number] | undefined;
      let bestScore = -1;
      for (const cand of ranked.slice(0, 14)) {
        const dMin = Math.min(...avoid.map((av) => dist(cand, av)));
        const score = cand.w * Math.min(dMin, 260);
        if (score > bestScore) {
          bestScore = score;
          best = cand;
        }
      }
      return best;
    };
    const second = pick([first]);
    const third = second ? pick([first, second]) : undefined;
    const tone = (p: Rgb, lMin: number, lMax: number, sMin: number): string => {
      const [h, s, l] = rgbToHsl(p.r, p.g, p.b);
      const ss = Math.min(0.8, Math.max(sMin, s));
      const ll = Math.min(lMax, Math.max(lMin, l));
      return `hsl(${Math.round(h)}, ${Math.round(ss * 100)}%, ${Math.round(ll * 100)}%)`;
    };
    const res: CoverColorSet = {
      /* 0.3.2 Code Review: lightness floors raised — at the old
         0.14–0.36 caps, a dark cover (الفرقان's dusk) tone-mapped
         to fields so deep that, under the readability veil, the
         backdrop read as flat black on the device. The fields now
         keep a clearly visible warm presence; the veil still
         guarantees text contrast. */
      a: tone(first, 0.26, 0.44, 0.42),
      b: tone(second ?? first, 0.21, 0.37, 0.36),
      c: tone(third ?? second ?? first, 0.18, 0.33, 0.3),
      deep: tone(first, 0.05, 0.09, 0.3),
    };
    coverColorCache.set(surahNum, res);
    return res;
  } catch {
    return null;
  }
}

const SurahCover = memo(function SurahCover({
  surahNum,
  name,
  variant = "large",
}: {
  surahNum: number;
  name: string;
  variant?: "large" | "thumb";
}) {
  const img = SURAH_IMAGES[surahNum];
  const pal = coverPalette(surahNum);
  if (img && variant === "thumb") {
    return (
      <span
        className="relative block h-full w-full overflow-hidden"
        style={{ background: `radial-gradient(130% 150% at 50% 0%, ${pal.from} 0%, ${pal.to} 80%)` }}
      >
        <img decoding="async"
          src={img}
          alt=""
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="font-quran pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden whitespace-nowrap bg-gradient-to-t from-black/80 via-black/30 to-transparent px-0.5 pb-[2.5px] pt-3 text-center text-[8px] font-bold leading-none text-[#F6E7C1] drop-shadow">
          {name}
        </span>
      </span>
    );
  }
  if (img) {
    return (
      <div
        className="relative aspect-[0.94] w-full overflow-hidden"
        style={{ background: `radial-gradient(130% 150% at 50% 0%, ${pal.from} 0%, ${pal.to} 100%)` }}
      >
        <img decoding="async"
          src={img}
          alt=""
          loading="eager"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
        {/* The name block stays anchored at the bottom of the cover
            as before; only the gap between the surah-name line and
            the meta line under it is widened (mt-3) — the two lines
            used to sit stuck together on the artwork. */}
        <span className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-[18px]">
          <span className="font-quran px-4 text-center text-[34px] font-bold leading-[1.25] text-[#FFFDF4] drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)]">
            {name}
          </span>
          <span className="mt-[9px] text-[11px] font-semibold tracking-[0.14em] text-white/85">
            السورة {toAr(surahNum)} · {toAr(SURAH_AYAH_COUNT[surahNum] ?? 0)} آية
          </span>
        </span>
      </div>
    );
  }
  if (variant === "thumb") {
    return (
      <span
        aria-hidden
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{ background: `radial-gradient(130% 150% at 50% 0%, ${pal.from} 0%, ${pal.to} 80%)` }}
      >
        <span className="pointer-events-none absolute inset-[2.5px] rounded-[7px] border border-[#D8B98A]/40" />
        <span className="font-quran text-[12px] font-bold leading-none text-[#E9CF9F]">{toAr(surahNum)}</span>
      </span>
    );
  }
  return (
    <div
      aria-hidden
      className="relative flex aspect-[0.94] w-full flex-col items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(130% 150% at 50% 0%, ${pal.from} 0%, ${pal.mid} 55%, ${pal.to} 100%)`,
      }}
    >
      {/* thin gold frame only — no artwork, no ornament (user request) */}
      <span className="pointer-events-none absolute inset-[10px] rounded-[16px] border border-[#D8B98A]/45" />
      <span className="pointer-events-none absolute inset-[14.5px] rounded-[13px] border border-[#D8B98A]/20" />
      {/* surah name in the Mushaf typeface itself — .font-quran (Amiri
          Quran), the exact font-family the reading panel's ayah text uses */}
      <span className="font-quran relative px-6 text-center text-[52px] font-bold leading-[1.3] text-[#EFD9A7]">
        {name}
      </span>
      <span className="relative mt-4 text-[10.5px] font-medium text-[#9AA2B4]">
        السورة {toAr(surahNum)} · {toAr(SURAH_AYAH_COUNT[surahNum] ?? 0)} آية
      </span>
    </div>
  );
});

/* =====================================================================
   Phase 53 (0.3.0 Phase 2 — performance): memoised list rows.

   The app is one large component, and its progress state ticks
   several times a second while anything plays (timeupdate), which
   used to re-render EVERY row of every visible list on every tick:
   all 286 verses of a long surah re-joining their words, all 114
   recorded-surah rows of a reciter page, all reciter rows. The
   three rows below are extracted verbatim from those inline maps
   and wrapped in memo(); their props are arranged so a row whose
   own data did not change receives identical prop values on every
   tick and is skipped entirely. Interactive callbacks arrive
   through the stable ref dispatchers declared in App (the handlers
   themselves are re-created per render, so they can never be props
   directly). DOM output, classes, aria labels and behaviour are
   byte-for-byte what the inline maps produced.
   ===================================================================== */

/* One verse of the player's reading panel. Non-lit rows get
   wordMode=false and activeWordIdx=-1 on every tick, so only the
   previously lit and newly lit rows ever re-render as the
   highlight moves; the data-verse-idx attribute the follow-scroll
   queries is preserved on the row root. */
const VerseRow = memo(function VerseRow({
  verse,
  index,
  isLit,
  lineLit,
  wordMode,
  activeWordIdx,
  readingFontPx,
  surahName,
  maskWord,
  blurred,
  onSeek,
}: {
  verse: SurahVerse;
  index: number;
  isLit: boolean;
  lineLit: boolean;
  wordMode: boolean;
  activeWordIdx: number;
  readingFontPx: number;
  surahName: string;
  maskWord: (text: string) => string;
  /* 0.3.1 Verse Focus: true only for non-active rows while the
     focus is on AND a verse is really active (playback started);
     the row blurs via .verse-dim and dims a step further. */
  blurred: boolean;
  onSeek: (index: number) => void;
}) {
  return (
    <div
      data-verse-idx={index}
      className={`verse-row min-w-0 max-w-full border-b border-[#1B1E27] px-1 py-2.5 last:border-0 ${
        isLit ? "" : blurred ? "verse-dim opacity-45" : "opacity-55"
      }`}
    >
      <button
        type="button"
        aria-label={`الانتقال إلى الآية ${toAr(verse.num)} من سورة ${surahName}`}
        aria-current={isLit ? "true" : undefined}
        onClick={() => onSeek(index)}
        className="block w-full text-start"
      >
        <p
          className={`w-full max-w-full font-quran text-right leading-[2.2] text-[#EEF0F6] antialiased [overflow-wrap:break-word] [text-rendering:optimizeLegibility] ${
            lineLit ? "line-glow" : ""
          }`}
          style={{
            fontSize: `${readingFontPx}px`,
          }}
        >
          {wordMode
            ? verse.words.map((w, wi) => {
                const state =
                  wi < activeWordIdx ? "done" : wi === activeWordIdx ? "on" : "pending";
                /* Each word is an inline-block span with a REAL space
                   after it (see the Phase 19 note in git history):
                   the span gives the active word a measurable rect,
                   which the follow-scroll centres on. 0.3.0 Glow
                   Highlight: the span paints NOTHING itself — the
                   active word lights up via .word-glow (bright gold
                   ink + text-shadow halo), no box/background/border. */
                return (
                  <Fragment key={wi}>
                    <span
                      data-word-state={state}
                      data-word-active={state === "on" ? "true" : undefined}
                      className={`inline-block max-w-full px-[3px] align-baseline [overflow-wrap:break-word] ${
                        state === "on" ? "word-glow" : ""
                      }`}
                      style={
                        state === "on"
                          ? undefined
                          : state === "done"
                            ? { color: "#9AA2B4" }
                            : { color: "#EEF0F6" }
                      }
                    >
                      {maskWord(w.text)}
                    </span>
                    {wi < verse.words.length - 1 ? " " : ""}
                  </Fragment>
                );
              })
            : verse.words.map((w) => maskWord(w.text)).join(" ")}
          <span className="mx-1.5 inline-flex h-[19px] w-[19px] translate-y-[4px] items-center justify-center rounded-full border border-[#D8B98A]/70 font-ui text-[9.5px] font-bold text-[#D8B98A]">
            {toAr(verse.num)}
          </span>
        </p>
      </button>
    </div>
  );
});

/* One recorded-surah row of a reciter page (up to 114 per page).
   Actions route through the stable dispatcher in App; the row
   re-renders only when its own dl/fav/menu state flips. (No
   content-visibility here: the row hosts an overflow dropdown
   menu, which paint containment would clip.) */
type SurahRowAction = "play" | "download" | "menu" | "fav" | "plpick" | "tafsir";
const ReciterSurahRow = memo(function ReciterSurahRow({
  n,
  topBorder,
  menuAbove,
  arName,
  translit,
  reciterName,
  dl,
  fav,
  menuOpen,
  onAction,
}: {
  n: number;
  topBorder: boolean;
  menuAbove: boolean;
  arName: string;
  translit: string;
  reciterName: string;
  dl: boolean;
  fav: boolean;
  menuOpen: boolean;
  onAction: (kind: SurahRowAction, n: number) => void;
}) {
  return (
    <div
      className={`relative flex items-center gap-3 px-3 py-2.5 ${
        topBorder ? "border-t border-[#1B1E27]" : ""
      }`}
    >
      <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[11px] bg-[#1E222C] text-[14px] font-bold text-[#E8EAF1]">
        {toAr(n)}
      </span>
      <button
        type="button"
        aria-label={`تشغيل سورة ${arName} بصوت ${reciterName}`}
        onClick={() => onAction("play", n)}
        className="min-w-0 flex-1 text-start"
      >
        <span dir="ltr" className="block clamp-2 text-right text-[13.5px] font-semibold leading-snug text-[#F4F5F8]">
          {translit}
        </span>
        <span className="block clamp-2 text-[11px] leading-snug text-[#8F95A6]">
          {arName}
        </span>
      </button>
      <div className="relative flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          aria-label={
            dl
              ? `سورة ${arName} في مكتبتي — إزالة`
              : `تنزيل سورة ${arName} بصوت ${reciterName}`
          }
          aria-pressed={dl}
          onClick={() => onAction("download", n)}
          className={`flex h-[32px] w-[32px] items-center justify-center rounded-full transition-transform active:scale-90 ${
            dl ? "text-[#D8B98A]" : "text-[#C9CEDC]"
          }`}
        >
          {dl ? <CheckIcon size={16} /> : <DownloadIcon size={16} />}
        </button>
        <button
          type="button"
          aria-label={`خيارات سورة ${arName}`}
          aria-expanded={menuOpen}
          onClick={() => onAction("menu", n)}
          className="flex h-[32px] w-[32px] items-center justify-center rounded-full text-[#C9CEDC] transition-transform active:scale-90"
        >
          <MoreIcon size={16} />
        </button>
        {menuOpen && (
          <div
            className={`absolute end-0 z-20 w-[176px] rounded-[12px] border border-[#2A2F3C] bg-[#1E222C] p-1 shadow-[0_16px_36px_-10px_rgba(0,0,0,0.8)] ${
              menuAbove ? "bottom-[110%]" : "top-[110%]"
            }`}
          >
            <button
              type="button"
              aria-label={`تشغيل سورة ${arName}`}
              onClick={() => onAction("play", n)}
              className="block w-full rounded-[8px] px-2.5 py-2 text-start text-[12px] font-medium hover:bg-[#262B36]"
            >
              تشغيل
            </button>
            <button
              type="button"
              aria-label={
                fav
                  ? `إزالة سورة ${arName} من المفضلة`
                  : `إضافة سورة ${arName} إلى المفضلة`
              }
              aria-pressed={fav}
              onClick={() => onAction("fav", n)}
              className="block w-full rounded-[8px] px-2.5 py-2 text-start text-[12px] font-medium hover:bg-[#262B36]"
            >
              {fav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
            </button>
            <button
              type="button"
              aria-label={`إضافة سورة ${arName} بصوت ${reciterName} إلى قائمة تشغيل`}
              onClick={() => onAction("plpick", n)}
              className="block w-full rounded-[8px] px-2.5 py-2 text-start text-[12px] font-medium hover:bg-[#262B36]"
            >
              إضافة إلى قائمة تشغيل
            </button>
            <button
              type="button"
              aria-label={`تفسير أول آية من سورة ${arName}`}
              onClick={() => onAction("tafsir", n)}
              className="block w-full rounded-[8px] px-2.5 py-2 text-start text-[12px] font-medium hover:bg-[#262B36]"
            >
              تفسير أول آية
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

/* One row of the reciters list. The .cv-auto class lets the browser
   skip rendering rows far outside the scroll viewport. */
const ReciterListRow = memo(function ReciterListRow({
  name,
  meta,
  tone,
  followKey,
  following,
  onOpen,
  onToggleFollow,
}: {
  name: string;
  meta: string;
  tone?: "gold" | "blue" | "teal" | "rose";
  followKey: string;
  following: boolean;
  onOpen: (name: string) => void;
  onToggleFollow: (key: string, current: boolean) => void;
}) {
  return (
    <div className="cv-auto flex items-center gap-3.5 px-4 py-3.5">
      <ReciterPhoto name={name} size={56} tone={tone} />
      <button
        type="button"
        aria-label={`عرض سور ${name}`}
        onClick={() => onOpen(name)}
        className="min-w-0 flex-1 text-start"
      >
        <span className="block clamp-2 text-[15px] font-bold leading-snug">{name}</span>
        <span className="mt-[3px] block clamp-2 text-[11.5px] text-[#8F95A6]">{meta}</span>
      </button>
      <button
        type="button"
        aria-label={following ? `إلغاء متابعة ${name}` : `متابعة ${name}`}
        aria-pressed={following}
        onClick={() => onToggleFollow(followKey, following)}
        className={`flex min-h-[38px] shrink-0 items-center rounded-full px-[15px] text-[12px] font-bold ${
          following
            ? "border border-[#242833] text-[#8F95A6]"
            : "border border-[#D8B98A]/50 bg-[#D8B98A]/10 text-[#D8B98A]"
        }`}
      >
        {following ? "متابع" : "متابعة"}
      </button>
    </div>
  );
});

/* ---------- data (Phase 1 static content from the handoff) ---------- */
const STORIES = [
  { id: "yunus", title: "يونس عليه السلام", art: "whale" as const, meta: "٣ حلقات · حكاية محكية", glyph: "يونس" },
  { id: "nuh", title: "نوح عليه السلام", art: "ark" as const, meta: "٣ حلقات · حكاية محكية", glyph: "نوح" },
  { id: "lut", title: "لوط عليه السلام", art: "mountains" as const, meta: "٣ حلقات · حكاية محكية", glyph: "لوط" },
];
/* ---------- Phase 12: stories are now NARRATED TALES, not Quran tracks ----------
   Each story is an original, simply-told retelling (a narrator's
   paraphrase of the well-known events, in plain Arabic for all ages)
   — NOT Quranic text, never typeset or presented as verses, and the
   story screen says so plainly. Phase 12 played episodes through the
   device's own speech synthesis, one utterance per paragraph.
   0.3.0 — Audio Stories Integration: episodes now play REAL recorded
   narration files (bundled MP3s) as the primary engine, with the
   paragraph highlight driven by timings measured from the actual
   audio (./story-audio). Device TTS remains ONLY as an explicitly
   labelled fallback when a recording fails to play. */
type StoryEpisode = { title: string; paras: string[] };
type StoryTale = { desc: string; episodes: StoryEpisode[] };
const STORY_TALES: Record<string, StoryTale> = {
  yunus: {
    desc: "حكاية النبي الذي غادر قومه غاضباً، فركب سفينةً في بحرٍ هائج، وانتهى به الأمر في بطن حوتٍ عظيم في ظلمات البحر… ثم كانت النجاة بدايةً جديدة له ولقومه.",
    episodes: [
      {
        title: "الهروب والسفينة والقرعة",
        paras: [
          "في مدينة نينوى، عاش نبيٌّ كريم اسمه يونس عليه السلام. كان يدعو قومه إلى عبادة الله وحده، ويحذّرهم من الشرك والظلم، لكنهم أعرضوا عنه وكذّبوه، وطال به البلاء وهو صابرٌ يدعوهم مرةً بعد مرة.",
          "ومرّت الأيام ويونس يدعو فلا يجد إلا الإعراض والعناد، حتى ضاق صدره بقومه، وخرج من مدينته غاضباً قبل أن يأذن الله له بالخروج، وظنّ أن الأمر قد انتهى بينه وبينهم.",
          "اتجه يونس إلى البحر، وهناك وجد سفينةً تستعد للإبحار، فركبها مع الركّاب وابتعدت به عن الشاطئ. وما إن صارت السفينة في عرض البحر حتى هبّت ريحٌ عاصفة، وتلاطمت الأمواج، وثقلت السفينة بركّابها حتى خاف الجميع أن تغرق بهم.",
          "قال ركّاب السفينة: لا بد أن نخفف الحمولة، ولا سبيل إلا أن يقترعوا بينهم ليخرج من تقع عليه القرعة. فاقترعوا، فوقعت القرعة على يونس. وأعادوها مرةً ومرة، وفي كل مرةٍ تقع عليه هو، فعلم أنها إرادة الله، وأنه هو المقصود.",
          "وقف يونس على حافة السفينة وقلبه مطمئنٌّ لقضاء الله، ثم أُلقي في البحر الهائج. ولم تكد الأمواج تبتلعه حتى جاء حوتٌ عظيم فابتلعه بأمر الله، لا ليكون طعاماً له، بل ليكون سجنه ومدرسته في ظلمات البحر.",
        ],
      },
      {
        title: "في بطن الحوت والدعاء",
        paras: [
          "وجد يونس نفسه في مكانٍ لم يخطر له على بال: في بطن الحوت، تحيط به ظلماتٌ فوق ظلمات؛ ظلمة الليل، وظلمة البحر العميق، وظلمة بطن الحوت. لا يرى شيئاً، ولا يسمع إلا أصوات البحر من بعيد.",
          "وهناك، في ذلك السكون العجيب، راجع يونس نفسه. أدرك أنه تسرّع حين ترك قومه قبل أن يأذن الله له، وأن النبي لا يختار لنفسه متى يبدأ ومتى ينتهي، بل يصبر حيث أمره الله.",
          "فانكسر قلبه بين يدي ربّه، وناداه نداء المضطرّ الصادق: أقرّ أن لا إله إلا الله وحده، ونزّهه عن كل نقص، واعترف بصدقٍ أنه ظلم نفسه بتسرّعه. كان دعاؤه مفتاحاً من نورٍ في قلب الظلمات.",
          "وسمع الله دعاء عبده الصادق، فأمر الحوت أن يتجه إلى الشاطئ وأن يلفظ يونس بلطفٍ على الرمال. فخرج يونس إلى ضوء النهار من جديد، ضعيفاً سقيماً، لكن قلبه ممتلئٌ يقيناً أن رحمة الله أوسع من كل ضيق.",
          "وأنبت الله عليه شجرةً من يقطين تظلّه بأوراقها العريضة وتقيه حرّ الشمس، حتى عادت إليه قوته وعافيته شيئاً فشيئاً، وهو يعلم أن مهمته لم تنتهِ بعد، وأن قومه في انتظاره وإن لم يشعروا.",
        ],
      },
      {
        title: "نجاة يونس وإيمان قومه",
        paras: [
          "حين استعاد يونس عافيته، عاد إلى نينوى كما أمره الله، لا غاضباً هذه المرة، بل رحيماً بقومه مشفقاً عليهم. وقف فيهم من جديد يدعوهم إلى الله، ويذكّرهم بقدرته ورحمته.",
          "وحدثت المفاجأة التي لم تحدث لقومٍ قبلهم: فقد آمن أهل نينوى كلهم، كباراً وصغاراً، وندموا على تكذيبهم، ولبسوا ثياب التوبة، وتضرّعوا إلى الله أن يغفر لهم ويكشف عنهم العذاب الذي خافوا نزوله.",
          "فقبل الله توبتهم، وكشف عنهم العذاب، ومتّعهم بحياةٍ آمنةٍ إلى حين. وهكذا صارت قصة قوم يونس مثالاً خالداً على أن باب التوبة لا يُغلق ما دامت القلوب صادقة، وأن الرجوع إلى الله يغيّر المصير كله.",
          "وتعلّم يونس، وتعلّمنا معه، أن الصبر في الدعوة أجمل من الاستعجال، وأن من ترك شيئاً قبل وقته قد يُبتلى ليعود أقوى وأصفى قلباً. فسلامٌ على يونس، صاحب الحوت، ودعاؤه نورٌ لكل من ضاقت به الدنيا في ظلماتها.",
        ],
      },
    ],
  },
  nuh: {
    desc: "حكاية أول الأنبياء الكبار صبراً: رجلٌ دعا قومه قروناً طويلة فلم يزدهم دعاؤه إلا عناداً، فبنى سفينةً في قلب الصحراء بأمر الله، ثم جاء الطوفان العظيم فكانت السفينة نجاةً للمؤمنين وبدايةً جديدةً للبشرية.",
    episodes: [
      {
        title: "دعوة قومه وبناء السفينة",
        paras: [
          "منذ زمنٍ بعيد، عاش نبيٌّ عظيم اسمه نوح عليه السلام، بعثه الله إلى قومٍ عبدوا الأصنام وتركوا عبادة خالقهم. فوقف نوح فيهم يدعوهم بالليل والنهار، سراً وجهراً، بلطفٍ وحكمة، سنين طويلة لا يملّ ولا ييأس.",
          "لكن القوم قابلوا دعوته بالسخرية والعناد؛ كانوا يجعلون أصابعهم في آذانهم كي لا يسمعوه، ويغطّون وجوههم بثيابهم، ويزدادون كبراً وإعراضاً كلما ازداد إلحاحاً ورحمةً بهم.",
          "ودعا نوح أبناءه وقومه واحداً واحداً، وذكّرهم بنعم الله: من خلقهم؟ ومن أنزل المطر وأنبت الزرع؟ فما زادهم ذلك إلا فراراً منه، وقالوا له: ما أنت إلا بشرٌ مثلنا، وما نراك إلا كاذباً.",
          "ومضت القرون ونوح صابرٌ محتسب، حتى أوحى الله إليه أن اصنع السفينة: سفينةً عظيمةً تبنيها بيديك في أرضٍ لا بحر فيها، وستكون هي النجاة لك ولمن آمن معك حين يأتي أمر الله.",
          "فبدأ نوح يجمع الأخشاب ويدقّ المسامير ويبني السفينة أمام أعين قومه، فكانوا يمرّون به ويضحكون: يا نوح، صرت نجّاراً بعد أن كنت نبياً؟ أتبني سفينةً على اليابسة؟ فكان يبتسم ويقول: إن تسخروا منا اليوم فغداً تعلمون من يأتيه العذاب.",
          "وأتمّ نوح بناء السفينة العظيمة، وأمره الله أن يحمل فيها من كل نوعٍ من الحيوانات زوجين: ذكراً وأنثى، وأن يركب معه أهله المؤمنون والقليل الذين آمنوا به بعد دعوةٍ دامت قروناً طويلة.",
        ],
      },
      {
        title: "الطوفان العظيم",
        paras: [
          "وجاء اليوم الموعود. تفجّرت عيون الأرض بالماء، وانفتحت أبواب السماء بمطرٍ لم ترَ الأرض مثله، والتقى ماء الأرض بماء السماء، وبدأت المياه ترتفع وتغطي السهول والبيوت والجبال شيئاً فشيئاً.",
          "وركب نوح ومن معه السفينة، فصارت تمخر بهم فوق أمواجٍ كالجبال، تجري بهم بأمر الله وحفظه، بينما غمر الماء الأرض كلها، ولم يبقَ على وجهها من الكافرين أحد.",
          "وفي خضمّ الأمواج، رأى نوح ابناً له لم يؤمن، واقفاً على مرتفعٍ والماء يعلو من حوله. فناداه بقلب الأب الرحيم: يا بنيّ اركب معنا ولا تكن مع الكافرين. فأجابه الابن بعناد: سأصعد إلى جبلٍ يعصمني من الماء.",
          "قال نوح: لا عاصم اليوم من أمر الله إلا من رحم. وبينما هما يتكلمان، حال بينهما موجٌ عظيم فابتلع الابن، وكان من المغرقين. فحزن نوح حزناً شديداً، وتعلّم أن رابطة الإيمان أقوى من كل رابطة، وأن النجاة في طاعة الله لا في الجبال.",
          "وظلّت السفينة تجري فوق الماء أياماً طويلة، والأرض تحتها بحرٌ لا شاطئ له، حتى شاء الله أن تنتهي المحنة وتبدأ الأرض حياةً جديدة.",
        ],
      },
      {
        title: "النجاة والأرض الجديدة",
        paras: [
          "ثم جاء أمر الله: يا أرض ابلعي ماءك، ويا سماء كفّي عن المطر. فتوقّف المطر، وغيض الماء في باطن الأرض، وبدأت اليابسة تظهر من جديد تحت أشعة الشمس.",
          "واستقرّت السفينة على جبل الجودي، ونزل نوح ومن معه إلى أرضٍ نظيفةٍ غسلها الماء من الشرك والظلم. فسجد نوح شكراً لله الذي نجّاهم، وبنى لله مذبحاً وعبده مع المؤمنين في الأرض الجديدة.",
          "وبارك الله نوحاً وبنيه، وجعل ذريته هم الباقين؛ فمن ركّاب تلك السفينة تناسلت البشرية من جديد، وانتشر الناس في الأرض يعمرونها ويعبدون الله.",
          "وصار نوح عليه السلام أباً ثانياً للبشر، ومثالاً خالداً في الصبر: دعا قومه قروناً فلم ييأس، وبنى سفينته وسط السخرية فلم يتراجع، ونجا لأنه صدّق وعد الله حين كذّب به الناس.",
          "وهكذا تنتهي حكاية الطوفان، لتذكّرنا دائماً أن سفينة النجاة تُبنى بالطاعة والصبر قبل أن تهطل أول قطرة مطر، وأن رحمة الله تسبق دائماً من لجأ إليه صادقاً.",
        ],
      },
    ],
  },
  lut: {
    desc: "حكاية نبيٍّ عاش غريباً بين قومٍ انحرفت فطرتهم وانتشر فيهم الظلم والفحشاء، فدعاهم إلى الطهر والاستقامة فلم يسمعوا، حتى جاءته الملائكة ضيوفاً في ليلةٍ غيّرت مصير المدينة إلى الأبد.",
    episodes: [
      {
        title: "قوم لوط والضيوف الكرام",
        paras: [
          "في مدينة سدوم، عاش نبيٌّ كريم اسمه لوط عليه السلام، ابن أخي إبراهيم الخليل. كان لوط غريباً بين أهل المدينة؛ فقد انتشر فيهم من الفواحش والظلم وقطع الطريق ما لم يسبقهم إليه أحدٌ من العالمين.",
          "دعاهم لوط إلى ترك ما هم فيه من المنكرات، وذكّرهم بنعم الله عليهم، وحذّرهم من عاقبة الإصرار على الفساد. لكنهم سخروا منه وهدّدوه بالطرد من المدينة، وقالوا: أخرجوا آل لوطٍ من قريتكم، إنهم أناسٌ يتطهّرون.",
          "وذات يوم، جاء إلى المدينة ضيوفٌ كرام في صورة رجالٍ حسان، وهم في الحقيقة ملائكةٌ أرسلهم الله. نزلوا أولاً على إبراهيم عليه السلام فبشّروه، ثم اتجهوا إلى سدوم ليُنفّذوا أمر الله في قومها الظالمين.",
          "استقبل لوط ضيوفه في بيته وهو لا يعلم حقيقتهم، لكن قلبه انقبض خوفاً عليهم من قومه، وقال في نفسه: هذا يومٌ عصيب. وما هي إلا ساعة حتى تسامع أهل المدينة بالضيوف، فجاءوا يهرعون إلى بابه يريدون السوء بهم.",
          "وقف لوط على باب بيته يحاجج قومه ويحاول ردّهم عن فعلتهم، يعرض عليهم طريق الطهر والزواج الحلال، ويستحيي أن يُهان ضيفٌ في بيته. لكن القوم كانوا في سكرة فسادهم لا يسمعون نصحاً ولا يعرفون حياءً.",
          "وحين ضاق الأمر بلوط واشتدّ خوفه، كشف الضيوف عن حقيقتهم وقالوا له مطمئنين: يا لوط، إنا رسل ربّك، لن يصلوا إليك أبداً. فاطمأنّ قلب النبي، وعلم أن أمر الله قد جاء، وأن النجاة قريبة.",
        ],
      },
      {
        title: "الخروج قبل الفجر",
        paras: [
          "وأخبرت الملائكة لوطاً بأمر الله: أن يخرج بأهله المؤمنين في آخر الليل، قبل أن يطلع الفجر، وأن يسير بهم بعيداً عن المدينة، وألا يلتفت منهم أحدٌ إلى الوراء مهما سمع من الأصوات.",
          "وفي سكون الليل، جمع لوط أهله وخرج بهم من المدينة الظالمة، يمشون بخطواتٍ سريعةٍ صامتة، تاركين خلفهم بيوتاً عاشوا فيها سنين، وقوماً دعاهم لوط طويلاً فأبوا إلا العناد والفساد.",
          "وكانت امرأة لوط من الذين لم يصدق قلوبهم مع دعوته؛ فقد مالت إلى قومها ورضيت بفعلهم، فلم تكن من الناجين، وبقيت مع الهالكين، لتعلّمنا أن القرب بالنسب لا ينفع إن لم يصحبه إيمانٌ صادق.",
          "وما إن ابتعد لوط وأهله عن المدينة واقترب نور الفجر، حتى جاء أمر الله الذي لا يُردّ، فكانت نهاية المدينة الظالمة عبرةً لكل من يأتي بعدها.",
        ],
      },
      {
        title: "عاقبة القوم ونجاة لوط",
        paras: [
          "عند شروق الشمس، نزل بقوم لوط العذاب الذي حذّرهم منه نبيهم سنين طويلة فلم يسمعوا: قُلبت مدينتهم عاليها سافلها، وأُمطرت عليهم حجارةٌ من طينٍ متحجّر مسوّمة، فلم يبقَ من آثارهم إلا بقايا مدينةٍ خاوية يتأملها المارّون.",
          "ونجا لوط ومن آمن معه برحمةٍ من الله، لأنه صدق وصبَر ودعا قومه إلى الطهر فأبوا، فلم يجعل الله نجاته مرتبطةً بهلاكهم، بل كتب له السلامة لأنه كان من الشاكرين الصادقين.",
          "ومضى لوط في طريقه إلى حيث أمره الله، يحمل في قلبه درساً عظيماً: أن النبي يبلّغ وينصح ويصبر، ثم يفوّض الأمر إلى الله، وأن من تمسّك بالطهر في زمن الفساد نجّاه الله ولو كان وحيداً غريباً.",
          "وبقيت آثار مدينة قوم لوط آيةً يمرّ عليها الناس صباحاً ومساءً، تذكّرهم أن للظلم والفساد نهاية، وأن رحمة الله قريبةٌ دائماً من عباده المؤمنين المتطهّرين. فسلامٌ على لوطٍ وعلى آل لوط، الناجين برحمة الله.",
        ],
      },
    ],
  },
};
/* Estimated listening minutes for a tale episode, from its text
   length at a calm Arabic narration pace (~٧٠٠ حرف في الدقيقة).
   Fallback only — episode rows prefer the recording's real duration
   from STORY_AUDIO_TIMINGS. */
function episodeMinutes(ep: StoryEpisode): number {
  const chars = ep.paras.reduce((n, p) => n + p.length, 0);
  return Math.max(1, Math.round(chars / 700));
}
/* 0.3.0: the recorded narration file per episode, keyed exactly like
   STORY_AUDIO_TIMINGS ("<storyId>:<zero-based episode index>"). */
const STORY_AUDIO_SRC: Record<string, string> = {
  "yunus:0": story1Ep1Src,
  "yunus:1": story1Ep2Src,
  "yunus:2": story1Ep3Src,
  "nuh:0": story2Ep1Src,
  "nuh:1": story2Ep2Src,
  "nuh:2": story2Ep3Src,
  "lut:0": story3Ep1Src,
  "lut:1": story3Ep2Src,
  "lut:2": story3Ep3Src,
};
const storyAudioKey = (storyId: string, ep: number): string => `${storyId}:${ep}`;
const FAV_SURAHS = [
  { id: "yusuf", surah: "يوسف", reciter: "عبد الباسط عبد الصمد" },
  { id: "kahf", surah: "الكهف", reciter: "عمر بن ضياء الدين" },
  { id: "rahman", surah: "الرحمن", reciter: "محمد صديق المنشاوي" },
];
/* The Home «قرّاء جدد» showcase row (fixed 3 across). Phase 38: it
   now shows three of THIS round's eight additions, badged جديد,
   each following through his canonical RECITERS follow key so the
   shelf, the list and his page never desync. The previous three
   (توري/حسن صالح/الدغوش) keep their full presence in the Reciters
   list and their pages. */
const NEW_RECITERS = [
  /* 0.3.0 New Reciters Round: the home showcase now carries this
     round's additions (the round added eight in total — the banner
     below names these three and points at the rest). */
  { id: "jaber", name: "علي جابر", tone: "gold" as const, isNew: true, followKey: "follow:reciter:jaber" },
  { id: "raad", name: "رعد محمد الكردي", tone: "blue" as const, isNew: true, followKey: "follow:reciter:raad" },
  { id: "hazza", name: "هزاع البلوشي", tone: "gold" as const, isNew: true, followKey: "follow:reciter:hazza" },
];
const PLAYLISTS = [
  { id: "fav", title: "المفضلة", meta: "قائمتك الخاصة", Icon: StarIcon, gold: true },
  { id: "focus", title: "التركيز والعمل", meta: "٧ سور", Icon: FocusIcon, gold: false },
  { id: "best", title: "أجمل التلاوات", meta: "٧ سور", Icon: SparkleIcon, gold: false },
  { id: "sleep", title: "وضع النوم", meta: "٧ سور", Icon: MoonIcon, gold: false },
  { id: "ruqyah", title: "الدعاء والرقية", meta: "٧ سور", Icon: SparkleIcon, gold: false },
  { id: "moving", title: "تلاوات مؤثرة", meta: "٧ سور", Icon: SparkleIcon, gold: false },
];
/* ---------- Phase 5: playlist contents (local, from the app's known surahs & reciters) ---------- */
type PlaylistTrack = { key: string; title: string; sub: string; duration: number; glyph: string; surahNum?: number };
/* ---------- Phase 22: user-editable playlists ----------
   A stored playlist item is exactly what the lists display: a surah
   (by number) in a named reciter's voice, plus the display duration
   estimate the rows already show. Custom playlists live in ONE prefs
   value (pl:custom, JSON array); user edits to the built-in lists
   live in ONE prefs value (pl:edits, JSON object id → items) and
   replace the defaults below wholesale until «استعادة الأصلية»
   removes the override. المفضلة stays dynamic from the hearts and
   is never stored or hand-edited. */
type PlItem = { s: number; r: string; d?: number };
type CustomPlaylist = { id: string; title: string; cover: number | null; items: PlItem[] };
const plItemOf = (t: PlaylistTrack): PlItem => {
  let s = t.surahNum ?? 12;
  if (t.surahNum === undefined) {
    if (t.title.includes("الكهف")) s = 18;
    else if (t.title.includes("الرحمن")) s = 55;
  }
  return { s, r: t.sub, d: t.duration };
};
const surahTrack = (surah: string, reciter: string, surahNum: number, duration = 384): PlaylistTrack => ({
  key: `${surah}-${reciter}`,
  title: `سورة ${surah}`,
  sub: reciter,
  duration,
  glyph: surah,
  surahNum,
});
/* 0.3.2: every ready-made list carries EXACTLY 7 surahs, chosen to
   fit its purpose, each in a fitting verified reciter's voice (see
   DATA-PLAN §0.3.2 for the per-list rationale). المفضلة is NOT here
   — it is the user's own list and starts empty. */
const PLAYLIST_TRACKS: Record<string, PlaylistTrack[]> = {
  focus: [
    surahTrack("يوسف", "سعد الغامدي", 12, 765),
    surahTrack("الكهف", "سعد الغامدي", 18),
    surahTrack("طه", "سعد الغامدي", 20),
    surahTrack("يس", "سعد الغامدي", 36),
    surahTrack("الرحمن", "سعد الغامدي", 55),
    surahTrack("الملك", "سعد الغامدي", 67),
    surahTrack("الشرح", "سعد الغامدي", 94),
  ],
  best: [
    surahTrack("يوسف", "محمد صديق المنشاوي", 12, 765),
    surahTrack("الرحمن", "عبد الباسط عبد الصمد", 55),
    surahTrack("الكهف", "ماهر المعيقلي", 18),
    surahTrack("مريم", "ياسر الدوسري", 19),
    surahTrack("يس", "مشاري العفاسي", 36),
    surahTrack("الواقعة", "عبد الرحمن السديس", 56),
    surahTrack("الملك", "أبو بكر الشاطري", 67),
  ],
  sleep: [
    surahTrack("الكهف", "سعد الغامدي", 18),
    surahTrack("يس", "ماهر المعيقلي", 36),
    surahTrack("السجدة", "ماهر المعيقلي", 32),
    surahTrack("الملك", "سعد الغامدي", 67),
    surahTrack("المزمل", "ماهر المعيقلي", 73),
    surahTrack("الليل", "سعد الغامدي", 92),
    surahTrack("الضحى", "ماهر المعيقلي", 93),
  ],
  ruqyah: [
    surahTrack("الفاتحة", "سعد الغامدي", 1),
    surahTrack("البقرة", "سعد الغامدي", 2),
    surahTrack("الفرقان", "سعد الغامدي", 25),
    surahTrack("غافر", "سعد الغامدي", 40),
    surahTrack("الإخلاص", "سعد الغامدي", 112),
    surahTrack("الفلق", "سعد الغامدي", 113),
    surahTrack("الناس", "سعد الغامدي", 114),
  ],
  moving: [
    surahTrack("يوسف", "حسن صالح", 12, 765),
    surahTrack("الكهف", "ناصر القطامي", 18),
    surahTrack("مريم", "إسلام صبحي", 19),
    surahTrack("الرحمن", "خالد الجليل", 55),
    surahTrack("ق", "محمد اللحيدان", 50),
    surahTrack("الواقعة", "رعد محمد الكردي", 56),
    surahTrack("الحشر", "عبد الله عوض الجهني", 59),
  ],
};
/* The built-ins' factory contents, in stored-item form — the
   restore target for «استعادة الأصلية». */
const BUILTIN_PL_ITEMS: Record<string, PlItem[]> = Object.fromEntries(
  Object.entries(PLAYLIST_TRACKS).map(([id, tracks]) => [id, tracks.map(plItemOf)]),
);
const PLAYLIST_DESCS: Record<string, string> = {
  fav: "السور التي أضفتها إلى مفضلتك من المشغّل والرئيسية — تتحدث تلقائياً مع قلوبك.",
  focus: "تلاوات هادئة بأصوات مختارة تساعدك على التركيز أثناء العمل والدراسة.",
  best: "مختارات من أجمل التلاوات وأكثرها استماعاً لدى مستخدمي التطبيق.",
  sleep: "تلاوات خاشعة وهادئة تساعدك على الاسترخاء قبل النوم.",
  ruqyah: "الرقية الشرعية والدعاء: الفاتحة والبقرة — بآية الكرسي وخواتيمها — وسور الدعاء والمعوذات، بصوت سعد الغامدي.",
  moving: "تلاوات مؤثرة بأصوات خاشعة تلمس القلب، مختارة من أشهر التلاوات المحبوبة.",
};
const EGYPT_RECITERS = [
  { id: "husary", name: "محمود خليل الحصري", meta: "المصحف المرتّل · ١١٤ سورة", tone: "blue" as const },
  { id: "basit", name: "عبد الباسط عبد الصمد", meta: "المصحف المرتّل · ١١٤ سورة", tone: "gold" as const },
  { id: "minshawi", name: "محمد صديق المنشاوي", meta: "المصحف المرتّل · ١١٤ سورة", tone: "teal" as const },
  { id: "waer", name: "حاتم فريد الواعر", meta: "المصحف المرتّل · ١١٤ سورة", tone: "rose" as const },
  /* Phase 14: عمر بن ضياء الدين joins «من مصر» as a full reciter —
     the vertical row stack takes a fifth row without breaking the
     layout (the ٣-column «قرّاء جدد» row could not). His follow key
     is follow:egypt:omar, the same key his RECITERS row and his
     reciter page use, so all three surfaces stay in sync. */
  { id: "omar", name: "عمر بن ضياء الدين", meta: "المصحف المرتّل · ٥١ سورة", tone: "gold" as const },
  { id: "tablawi", name: "محمد الطبلاوي", meta: "المصحف المرتّل · ١١٤ سورة", tone: "gold" as const },
  { id: "sobhi", name: "إسلام صبحي", meta: "المصحف المرتّل · ١٠٩ سورة", tone: "teal" as const },
];
const TABS = [
  { id: "home", label: "الرئيسية", Icon: HomeIcon },
  { id: "reciters", label: "القرّاء", Icon: UsersIcon },
  { id: "playlists", label: "قوائم التشغيل", Icon: ListIcon },
  { id: "settings", label: "الإعدادات", Icon: GearIcon },
  { id: "search", label: "بحث", Icon: SearchIcon },
];

/* ---------- 0.3.0 Customization Center ----------
   The Home screen's reorderable sections, in their CURRENT
   (approved) visual order — this list IS the default: with no
   cust:* prefs saved, Home renders exactly as it always has.
   The Customization Center in Settings lets the user hide any
   of these and move them up/down; the choice persists as
   cust:homeOrder / cust:homeHidden and Home applies it through
   flex order + display on the very same section elements. */
const HOME_SECTIONS = [
  { id: "resume", label: "متابعة الاستماع" },
  { id: "ayah", label: "آية اليوم" },
  { id: "tools", label: "الأدوات (الصلاة · الختمة · الراديو · الأذكار · السبحة)" },
  { id: "hero", label: "القارئ المفضل" },
  { id: "stories", label: "قصص الأنبياء" },
  { id: "favorites", label: "المفضلة لديك" },
  { id: "newreciters", label: "قرّاء جدد" },
  { id: "playlists", label: "قوائم التشغيل" },
  { id: "ambient", label: "الأصوات الخلفية" },
  { id: "egypt", label: "من مصر" },
  { id: "stats", label: "إحصائياتك" },
] as const;

/* The accent presets — a small CURATED warm/gold family only
   (the user's rule: no free colour picker, every shade must sit
   inside the app's gold identity). theme.css re-skins the gold
   utilities, the .play-btn gradient and the word glow per
   preset via html[data-accent=…]; "classic" is the approved
   #D8B98A and carries no overrides at all. */
const ACCENT_PRESETS = [
  { id: "classic", label: "الذهبي الكلاسيكي", swatch: "#D8B98A" },
  { id: "sand", label: "رملي دافئ", swatch: "#C6A15B" },
  { id: "amber", label: "كهرماني مشرق", swatch: "#E0A458" },
  { id: "rose", label: "ذهبي وردي", swatch: "#D9A08A" },
] as const;

/* ---------- Phase 3: reciters & search data (from the user's brief) ---------- */
type ReciterCat = "word" | "egyptian" | "gulf";
type Reciter = {
  id: string;
  name: string;
  meta: string;
  surahCount: number;
  tone: "gold" | "blue" | "teal" | "rose";
  translit: string;
  cats: ReciterCat[];
  followKey: string;
  defaultFollowed: boolean;
};
const RECITERS: Reciter[] = [
  {
    id: "basit",
    name: "عبد الباسط عبد الصمد",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "gold",
    translit: "abdul basit abd al-basit basit abdul samad",
    cats: ["egyptian"],
    followKey: "follow:egypt:basit",
    /* Clean start: NO reciter is followed by default — follows begin
       empty and only a real tap on «متابعة» follows a reciter. (Basit
       used to be seeded defaultFollowed: true, so a brand-new user
       appeared to already follow him.) */
    defaultFollowed: false,
  },
  {
    id: "minshawi",
    name: "محمد صديق المنشاوي",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "teal",
    translit: "mohamed siddiq minshawi minshawy el-menshawi manshawi",
    cats: ["egyptian"],
    followKey: "follow:egypt:minshawi",
    defaultFollowed: false,
  },
  {
    id: "maher",
    name: "ماهر المعيقلي",
    meta: "كلمة بكلمة · ١١٤ سورة",
    surahCount: 114,
    tone: "blue",
    translit: "maher al-muaiqly muaqily muaiqly almeaqli",
    cats: ["gulf", "word"],
    followKey: "follow:reciter:maher",
    defaultFollowed: false,
  },
  {
    id: "sudais",
    name: "عبد الرحمن السديس",
    meta: "تراويح الحرم · ١١٤ سورة",
    surahCount: 114,
    tone: "rose",
    translit: "abdul rahman al-sudais sudais alsudais",
    cats: ["gulf"],
    followKey: "follow:reciter:sudais",
    defaultFollowed: false,
  },
  {
    id: "ghamdi",
    name: "سعد الغامدي",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "teal",
    translit: "saad al-ghamdi ghamdi alghamdi",
    cats: ["gulf", "word"],
    followKey: "follow:reciter:ghamdi",
    defaultFollowed: false,
  },
  {
    id: "dosari",
    name: "ياسر الدوسري",
    meta: "تراويح الحرم · كلمة بكلمة",
    surahCount: 114,
    tone: "blue",
    translit: "yasser al-dosari dosari yaser aldossari",
    cats: ["gulf", "word"],
    followKey: "follow:reciter:dosari",
    defaultFollowed: false,
  },
  /* Phase 13: six more real reciters, each with a verified voice on
     mp3quran / EveryAyah / Islamic Network (see reciterAudio) and a
     verified white-studio portrait. Follow keys match the Home rows
     (follow:new:* / follow:egypt:*) so both surfaces stay in sync. */
  {
    id: "alafasy",
    name: "مشاري العفاسي",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "blue",
    translit: "mishary rashid alafasy afasy al-afasy",
    cats: ["gulf"],
    followKey: "follow:reciter:alafasy",
    defaultFollowed: false,
  },
  {
    id: "abbad",
    name: "فارس عباد",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "teal",
    translit: "fares abbad faris abad",
    cats: ["gulf"],
    followKey: "follow:reciter:abbad",
    defaultFollowed: false,
  },
  {
    id: "qatami",
    name: "ناصر القطامي",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "rose",
    translit: "nasser al-qatami qatami naser alqatami",
    cats: ["gulf"],
    followKey: "follow:reciter:qatami",
    defaultFollowed: false,
  },
  {
    id: "juhani",
    name: "عبد الله عوض الجهني",
    meta: "إمام الحرم المكي · ١١٤ سورة",
    surahCount: 114,
    tone: "gold",
    translit: "abdullah awad al-juhani juhani juhany",
    cats: ["gulf"],
    followKey: "follow:reciter:juhani",
    defaultFollowed: false,
  },
  {
    id: "hasan",
    name: "حسن صالح",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "teal",
    translit: "hassan saleh hasan saleh",
    cats: ["egyptian"],
    followKey: "follow:new:hasan",
    defaultFollowed: false,
  },
  {
    id: "waer",
    name: "حاتم فريد الواعر",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "rose",
    translit: "hatem farid al-waer waer hatim",
    cats: ["egyptian"],
    followKey: "follow:egypt:waer",
    defaultFollowed: false,
  },
  /* Phase 14: عمر بن ضياء الدين becomes a full first-class reciter.
     Phase 14 research found his OWN recorded mushaf (حفص عن عاصم) on
     way2quran — 51 surahs, verified live (see OMAR_RECORDED_SURAHS
     and reciterAudio) — so he plays in his own voice, no voiceNote.
     He is Egyptian (cats), searchable in Arabic and as omar/diaa,
     and his follow key matches his Home «من مصر» row and his page. */
  {
    id: "omar",
    name: "عمر بن ضياء الدين",
    meta: "المصحف المرتّل · ٥١ سورة",
    surahCount: 51,
    tone: "gold",
    translit: "omar diaa al-din omar bin diaa eldeen diaaeldin",
    cats: ["egyptian"],
    followKey: "follow:egypt:omar",
    defaultFollowed: false,
  },
  /* Phase 38: eight more first-class reciters — every one holds a
     COMPLETE 114-surah Hafs مرتل mushaf in his OWN voice on
     mp3quran API v3 (verified live this phase, range → 206 on
     12/18/55), and جبريل/الشريم/الشاطري also have verified
     EveryAyah per-ayah files, so they join the كلمة بكلمة filter.
     mp3quran ids: مصطفى إسماعيل 125 · البنا 121 · جبريل 111 ·
     الشريم 31 · الشاطري 4 · العجمي 5 · البدير 43 · الجليل 20. */
  {
    id: "mustafa",
    name: "مصطفى إسماعيل",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "gold",
    translit: "mustafa ismail mostafa ismael",
    cats: ["egyptian"],
    followKey: "follow:reciter:mustafa",
    defaultFollowed: false,
  },
  {
    id: "banna",
    name: "محمود علي البنا",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "teal",
    translit: "mahmoud ali al-banna banna albanna",
    cats: ["egyptian"],
    followKey: "follow:reciter:banna",
    defaultFollowed: false,
  },
  {
    id: "jibreel",
    name: "محمد جبريل",
    meta: "كلمة بكلمة · ١١٤ سورة",
    surahCount: 114,
    tone: "blue",
    translit: "mohamed jibreel jibril gebril gabriel",
    cats: ["egyptian", "word"],
    followKey: "follow:reciter:jibreel",
    defaultFollowed: false,
  },
  {
    id: "shuraim",
    name: "سعود الشريم",
    meta: "كلمة بكلمة · ١١٤ سورة",
    surahCount: 114,
    tone: "rose",
    translit: "saud al-shuraim shuraym shoraim",
    cats: ["gulf", "word"],
    followKey: "follow:reciter:shuraim",
    defaultFollowed: false,
  },
  {
    id: "shatri",
    name: "أبو بكر الشاطري",
    meta: "كلمة بكلمة · ١١٤ سورة",
    surahCount: 114,
    tone: "teal",
    translit: "abu bakr al-shatri shaatree shateri",
    cats: ["gulf", "word"],
    followKey: "follow:reciter:shatri",
    defaultFollowed: false,
  },
  {
    id: "ajmi",
    name: "أحمد العجمي",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "blue",
    translit: "ahmad al-ajmi ajmy ahmed",
    cats: ["gulf"],
    followKey: "follow:reciter:ajmi",
    defaultFollowed: false,
  },
  {
    id: "budair",
    name: "صلاح البدير",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "gold",
    translit: "salah al-budair budayr albodair",
    cats: ["gulf"],
    followKey: "follow:reciter:budair",
    defaultFollowed: false,
  },
  {
    id: "jalil",
    name: "خالد الجليل",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "rose",
    translit: "khalid al-jalil jaleel galil",
    cats: ["gulf"],
    followKey: "follow:reciter:jalil",
    defaultFollowed: false,
  },
  /* 0.3.0 New Reciters Round: eight more verified voices from the
     mp3quran API v3 catalogue (checked live at build time — ids and
     recorded lists in each page below). None of them has a QDC
     chapter-audio edition, so all eight run the full-file engine
     with weighted windows; no word-timing claim is made for them. */
  {
    id: "jaber",
    name: "علي جابر",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "gold",
    translit: "ali jaber gaber",
    cats: ["gulf"],
    followKey: "follow:reciter:jaber",
    defaultFollowed: false,
  },
  {
    id: "ayyub",
    name: "محمد أيوب",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "teal",
    translit: "muhammad ayyub ayoub",
    cats: ["gulf"],
    followKey: "follow:reciter:ayyub",
    defaultFollowed: false,
  },
  {
    id: "akhdar",
    name: "إبراهيم الأخضر",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "blue",
    translit: "ibrahim al-akhdar alakhdar",
    cats: ["gulf"],
    followKey: "follow:reciter:akhdar",
    defaultFollowed: false,
  },
  {
    id: "tablawi",
    name: "محمد الطبلاوي",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "gold",
    translit: "muhammad al-tablawi tablawy",
    cats: ["egyptian"],
    followKey: "follow:egypt:tablawi",
    defaultFollowed: false,
  },
  {
    id: "luhaidan",
    name: "محمد اللحيدان",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "rose",
    translit: "muhammad al-luhaidan lohaidan",
    cats: ["gulf"],
    followKey: "follow:reciter:luhaidan",
    defaultFollowed: false,
  },
  {
    id: "sobhi",
    name: "إسلام صبحي",
    meta: "المصحف المرتّل · ١٠٩ سورة",
    surahCount: 109,
    tone: "teal",
    translit: "islam sobhi subhi",
    cats: ["egyptian"],
    followKey: "follow:egypt:sobhi",
    defaultFollowed: false,
  },
  {
    id: "raad",
    name: "رعد محمد الكردي",
    meta: "المصحف المرتّل · ١١٤ سورة",
    surahCount: 114,
    tone: "blue",
    translit: "raad al-kurdi kurdi",
    cats: [],
    followKey: "follow:reciter:raad",
    defaultFollowed: false,
  },
  {
    id: "hazza",
    name: "هزاع البلوشي",
    meta: "المصحف المرتّل · ٩١ سورة",
    surahCount: 91,
    tone: "gold",
    translit: "hazza al-balushi baloushi",
    cats: ["gulf"],
    followKey: "follow:reciter:hazza",
    defaultFollowed: false,
  },
];
/* ---------- Phase 9: reciter pages (hero + bio + recorded surahs) ----------
   Surah lists are the reciters' real recorded catalogues, verified
   live at build time against the mp3quran API v3 reciters list: the
   مرتل (r1) moshaf of عبد الباسط (id 51), المنشاوي (112), المعيقلي
   (102), السديس (54), الغامدي (30), الدوسري (92) and الحصري (118)
   each carry surah_list = all 114 surahs. (Phase 14: عمر بن ضياء
   الدين's catalogue below is his own way2quran mushaf — see
   OMAR_RECORDED_SURAHS.) */
const ALL_SURAHS_114: number[] = Array.from({ length: 114 }, (_, i) => i + 1);
/* Phase 14: عمر بن ضياء الدين's REAL recorded catalogue — his
   حفص عن عاصم mushaf on way2quran (his reciter page there:
   way2quran.com/ar/reciters/omar-diaa-al-din), extracted from that
   page's own file list and verified live at build time: listed
   surahs return 206 audio/mpeg from media.way2quran.com, unlisted
   ones (1, 36, 114…) return 404. Exactly 51 surahs — no more are
   claimed than the source itself hosts. He is NOT on mp3quran
   (244-reciter API v3 list checked live), not an Islamic Network
   edition, and not in Quran.com's QDC reciter list. */
const OMAR_RECORDED_SURAHS: number[] = [
  2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 17, 18, 19, 20, 23, 24, 25, 29, 31,
  32, 33, 34, 35, 40, 44, 47, 49, 50, 53, 55, 56, 57, 58, 59, 60, 62,
  63, 64, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78,
];
/* 0.3.0 New Reciters Round — partial catalogues, copied exactly from
   the mp3quran API v3 surah_list of each reciter's مرتل moshaf
   (verified live at build time): إسلام صبحي (id 253) recorded 109
   surahs (all but 37, 39, 40, 45, 65); هزاع البلوشي (id 231)
   recorded the 91 below. NOTE on Hazza: his CDN folder also answers
   002.mp3 — a surah NOT in his recorded list — with a 302 redirect
   to Muhammad al-Minshawi's file (byte-identical size/duration,
   verified at build time). Surah 2 is therefore never requested
   for him: it is not in his list, and no borrowed voice ever plays
   under his name. */
const SOBHI_RECORDED_SURAHS: number[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
  20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36,
  38, 41, 42, 43, 44, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57,
  58, 59, 60, 61, 62, 63, 64, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75,
  76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92,
  93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107,
  108, 109, 110, 111, 112, 113, 114,
];
const HAZZA_RECORDED_SURAHS: number[] = [
  1, 6, 8, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 25, 29, 30, 31,
  32, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 49, 50,
  51, 52, 53, 54, 55, 56, 57, 61, 63, 67, 68, 69, 70, 71, 72, 73, 74,
  75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91,
  92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106,
  107, 108, 109, 110, 111, 112, 113, 114,
];
type ReciterPage = {
  name: string;
  country: string;
  flag: string;
  bio: string;
  bioMore: string;
  surahs: number[];
  followKey: string;
  defaultFollowed: boolean;
  tone: "gold" | "blue" | "teal" | "rose";
};
const RECITER_PAGES: Record<string, ReciterPage> = {
  "عبد الباسط عبد الصمد": {
    name: "عبد الباسط عبد الصمد",
    country: "مصر",
    flag: "🇪🇬",
    bio: "من أساطير قرّاء مصر والعالم الإسلامي؛ صوتٌ قويٌّ رخيم وتجويدٌ عميق التأثير، وصاحب المصحف المرتل الشهير الذي سجّل القرآن الكريم كاملاً بصوته.",
    bioMore:
      "تميّز بأسلوب خاشع وقدرة فريدة على تصوير معاني الآيات بصوته، وجال بصوته بلاد العالم، وما تزال تلاواته بين الأكثر استماعاً حتى اليوم.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:egypt:basit",
    /* Clean start: not followed by default (see RECITERS note). */
    defaultFollowed: false,
    tone: "gold",
  },
  "محمد صديق المنشاوي": {
    name: "محمد صديق المنشاوي",
    country: "مصر",
    flag: "🇪🇬",
    bio: "من أعلام التلاوة في مصر، لُقّب بصاحب الصوت الخاشع، وعُرف بتلاوة مؤثرة تمسّ القلوب وتدعو إلى التدبر.",
    bioMore:
      "سجّل المصحف كاملاً مرتلاً ومجوّداً، وترك إرثاً صوتياً ضخماً من التلاوات والتسجيلات الإذاعية ما زال يُسمع في كل مكان.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:egypt:minshawi",
    defaultFollowed: false,
    tone: "teal",
  },
  "محمود خليل الحصري": {
    name: "محمود خليل الحصري",
    country: "مصر",
    flag: "🇪🇬",
    bio: "من أبرز أعلام التجويد في مصر والعالم الإسلامي، عُرف بدقّته الشديدة في أحكام التلاوة وإتقانه لمخارج الحروف.",
    bioMore:
      "سجّل المصحف كاملاً بعدة روايات، وتُعدّ تسجيلاته مرجعاً لطلاب التجويد وحفظة القرآن في كل مكان.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:egypt:husary",
    defaultFollowed: false,
    tone: "blue",
  },
  "ماهر المعيقلي": {
    name: "ماهر المعيقلي",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "إمام وخطيب المسجد الحرام بمكة المكرمة، ومن أشهر قرّاء العصر الحديث بصوته الهادئ الخاشع.",
    bioMore:
      "يؤمّ المصلين في صلاتي التراويح والقيام بالحرم المكي، وله مصحف مرتل كامل وتسجيلات واسعة الانتشار من صلوات الحرم.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:maher",
    defaultFollowed: false,
    tone: "blue",
  },
  "عبد الرحمن السديس": {
    name: "عبد الرحمن السديس",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "إمام وخطيب المسجد الحرام بمكة المكرمة، ومن أشهر الأصوات القرآنية في العالم الإسلامي.",
    bioMore:
      "اشتهر بتلاواته المؤثرة في صلوات التراويح والقيام بالحرم المكي، وبصوته القوي وحضوره المميز في خطب الحرم ودروسه.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:sudais",
    defaultFollowed: false,
    tone: "rose",
  },
  "سعد الغامدي": {
    name: "سعد الغامدي",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "قارئ سعودي عُرف بصوته الهادئ العذب وتلاوته المتأنية الخاشعة التي تدعو إلى السكينة.",
    bioMore:
      "له مصحف مرتل كامل بصوته، وتُعدّ تلاواته من أكثر التلاوات استماعاً لمن يبحث عن الطمأنينة والتدبر.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:ghamdi",
    defaultFollowed: false,
    tone: "teal",
  },
  "ياسر الدوسري": {
    name: "ياسر الدوسري",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "من قرّاء السعودية البارزين، اشتهر بصوته النديّ وتلاواته الخاشعة التي يحبها الملايين.",
    bioMore:
      "يؤمّ المصلين في صلاة التراويح، وله مصحف مرتل كامل وتسجيلات واسعة الانتشار لتلاوات من الحرم والمساجد.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:dosari",
    defaultFollowed: false,
    tone: "blue",
  },
  "عمر بن ضياء الدين": {
    name: "عمر بن ضياء الدين",
    country: "مصر",
    flag: "🇪🇬",
    /* Bio facts are exactly the ones on his Quranify page in the
       user's own screenshot (born 1998 in Beheira, memorised the
       Quran at eleven) — nothing unverified is added. */
    bio: "قارئ مصري شاب، وُلد عام ١٩٩٨ في محافظة البحيرة، وأتمّ حفظ القرآن الكريم في سن الحادية عشرة.",
    bioMore: "عُرف بصوته العذب وتلاواته الخاشعة الهادئة التي انتشرت بين الشباب، وله مصحف مرتل برواية حفص عن عاصم يضمّ السور المسجلة بصوته في هذه القائمة.",
    surahs: OMAR_RECORDED_SURAHS,
    followKey: "follow:egypt:omar",
    defaultFollowed: false,
    tone: "gold",
  },
  /* Phase 13 pages — surah lists are each reciter's REAL catalogue on
     mp3quran API v3 (verified live at build time): العفاسي (id 123),
     عباد (81), القطامي (86), الجهني (62), حسن صالح (286) and الواعر
     (163) each hold a complete Hafs مرتل mushaf of 114 surahs in
     their OWN voices; الدغوش (207) holds exactly the 26 surahs
     listed. محمد الهادي توري has no verified catalogue of his own
     anywhere, so his page lists only the surahs playable for him
     in-app, in Alafasy's voice, labelled as such. (Phase 14: عمر بن
     ضياء الدين graduated to his own voice — see his page above.) */
  "مشاري العفاسي": {
    name: "مشاري العفاسي",
    country: "الكويت",
    flag: "🇰🇼",
    bio: "قارئ ومنشد كويتي، من أشهر الأصوات القرآنية في العالم الإسلامي، وإمام المسجد الكبير بالكويت.",
    bioMore:
      "له مصحف مرتل كامل بصوته، وانتشرت تلاواته وأناشيده في كل مكان، وهو من أكثر القرّاء استماعاً حول العالم.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:alafasy",
    defaultFollowed: false,
    tone: "blue",
  },
  "فارس عباد": {
    name: "فارس عباد",
    country: "اليمن",
    flag: "🇾🇪",
    bio: "قارئ يمني عُرف بصوته الخاشع المؤثر، وتلاوة هادئة عميقة لامست قلوب الملايين.",
    bioMore: "له مصحف مرتل كامل بصوته، وتُعدّ تلاواته من الأكثر بحثاً واستماعاً لمن يطلب الخشوع والتدبر.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:abbad",
    defaultFollowed: false,
    tone: "teal",
  },
  "ناصر القطامي": {
    name: "ناصر القطامي",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "قارئ سعودي عُرف بصوته المؤثر وحضوره في المحافل القرآنية، وله مؤلفات في علوم القرآن الكريم.",
    bioMore: "له مصحف مرتل كامل بصوته، ويؤمّ المصلين ويشارك في الفعاليات القرآنية داخل السعودية وخارجها.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:qatami",
    defaultFollowed: false,
    tone: "rose",
  },
  "عبد الله عوض الجهني": {
    name: "عبد الله عوض الجهني",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "إمام وخطيب المسجد الحرام بمكة المكرمة، ومن الأصوات المميزة في صلوات التراويح والقيام بالحرم.",
    bioMore: "له مصحف مرتل كامل بصوته، واشتهر بتلاواته المؤثرة من الحرم المكي التي يستمع إليها الملايين.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:juhani",
    defaultFollowed: false,
    tone: "gold",
  },
  "حسن صالح": {
    name: "حسن صالح",
    country: "مصر",
    flag: "🇪🇬",
    bio: "قارئ مصري من أعلام التلاوة، عُرف بصوته الجهوري الخاشع وأسلوبه المميز المؤثر في الأداء.",
    bioMore: "له مصحف مرتل كامل بصوته سجّله في سنواته الأخيرة، وانتشرت تلاواته واسعاً بين محبي التلاوة المصرية.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:new:hasan",
    defaultFollowed: false,
    tone: "teal",
  },
  "حاتم فريد الواعر": {
    name: "حاتم فريد الواعر",
    country: "مصر",
    flag: "🇪🇬",
    bio: "قارئ مصري عُرف بتلاواته الخاشعة وصوته المؤثر القريب من القلوب.",
    bioMore: "له مصحف مرتل كامل بصوته، وتُبثّ تلاواته في الإذاعات والقنوات القرآنية ويحبها جمهور واسع.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:egypt:waer",
    defaultFollowed: false,
    tone: "rose",
  },
  "يوسف الدغوش": {
    name: "يوسف الدغوش",
    country: "المغرب",
    flag: "🇲🇦",
    bio: "قارئ مغربي وُلد في الرباط وحفظ القرآن صغيراً، ويعمل إماماً ومعلّماً للقرآن في كاليفورنيا بأمريكا.",
    bioMore:
      "اشتهر بتراويحه المؤثرة منذ صغره وفاز بجوائز في مسابقات حفظ وتجويد القرآن، وهذه هي السور المسجلة بصوته في مصحفه المرتل.",
    surahs: [1, 3, 55, 67, 71, 73, 75, 78, 82, 85, 87, 88, 90, 91, 92, 100, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114],
    followKey: "follow:new:daghoush",
    defaultFollowed: false,
    tone: "rose",
  },
  "محمد الهادي توري": {
    name: "محمد الهادي توري",
    country: "السنغال",
    flag: "🇸🇳",
    bio: "قارئ سنغالي عُرف بصوته العذب وتلاواته المؤثرة، ومن الأصوات الصاعدة المحبوبة في غرب أفريقيا وخارجها.",
    bioMore: "انتشرت تلاواته عبر المنصات القرآنية، ويحبه المستمعون لما في صوته من صفاء وخشوع.",
    surahs: [12, 18, 55],
    followKey: "follow:new:touri",
    defaultFollowed: false,
    tone: "blue",
  },
  /* Phase 38 pages — each surah list is the reciter's REAL complete
     catalogue on mp3quran API v3 (verified live this phase):
     مصطفى إسماعيل (125), البنا (121), جبريل (111), الشريم (31),
     الشاطري (4), العجمي (5), البدير (43), الجليل (20) — each holds
     all 114 surahs in his own voice. */
  "مصطفى إسماعيل": {
    name: "مصطفى إسماعيل",
    country: "مصر",
    flag: "🇪🇬",
    bio: "من أعلام التلاوة في مصر والعالم الإسلامي، لُقّب بعبقري التلاوة، وعُرف بقدرة فريدة على التنقّل بين المقامات وتصوير معاني الآيات بصوته.",
    bioMore:
      "سجّل المصحف كاملاً مرتلاً ومجوّداً، وقرأ في كبرى المساجد والمحافل حول العالم، وما تزال تلاواته مرجعاً لعشّاق التجويد حتى اليوم.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:mustafa",
    defaultFollowed: false,
    tone: "gold",
  },
  "محمود علي البنا": {
    name: "محمود علي البنا",
    country: "مصر",
    flag: "🇪🇬",
    bio: "من أعلام قرّاء مصر، عُرف بصوته العذب وأدائه الخاشع، ومن الأصوات الخالدة في الإذاعة المصرية.",
    bioMore: "سجّل المصحف كاملاً مرتلاً ومجوّداً، وترك تلاوات خالدة ما تزال تُذاع وتُسمع حتى اليوم.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:banna",
    defaultFollowed: false,
    tone: "teal",
  },
  "محمد جبريل": {
    name: "محمد جبريل",
    country: "مصر",
    flag: "🇪🇬",
    bio: "قارئ مصري عُرف بتراويحه المؤثرة ودعائه الخاشع في ليالي رمضان، ويحبه المستمعون في مصر والعالم.",
    bioMore:
      "له مصحف مرتل كامل بصوته، واشتهر بإمامة التراويح والقيام بخشوع عميق وتفاعل كبير من المصلين.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:jibreel",
    defaultFollowed: false,
    tone: "blue",
  },
  "سعود الشريم": {
    name: "سعود الشريم",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "إمام وخطيب المسجد الحرام بمكة المكرمة، ومن أشهر أصوات صلاة التراويح في الحرم المكي.",
    bioMore: "له مصحف مرتل كامل بصوته، وتلاواته من الحرم تُسمع في بيوت المسلمين خلال رمضان وغيره.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:shuraim",
    defaultFollowed: false,
    tone: "rose",
  },
  "أبو بكر الشاطري": {
    name: "أبو بكر الشاطري",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "قارئ سعودي عُرف بصوته النديّ الخاشع وتلاوته الهادئة المؤثرة القريبة من القلوب.",
    bioMore: "له مصحف مرتل كامل بصوته، وانتشرت تلاواته واسعاً بين الشباب ومحبي الخشوع والتدبر.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:shatri",
    defaultFollowed: false,
    tone: "teal",
  },
  "أحمد العجمي": {
    name: "أحمد العجمي",
    country: "الكويت",
    flag: "🇰🇼",
    bio: "قارئ كويتي عُرف بصوته العذب وتلاوته المؤثرة، ومن الأصوات المحبوبة في الخليج والعالم الإسلامي.",
    bioMore: "له مصحف مرتل كامل بصوته، واشتهرت تلاواته بين المستمعين في كل مكان.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:ajmi",
    defaultFollowed: false,
    tone: "blue",
  },
  "صلاح البدير": {
    name: "صلاح البدير",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "إمام وخطيب المسجد النبوي بالمدينة المنورة، عُرف بصوته الخاشع وتلاواته المؤثرة في صلاة التراويح.",
    bioMore: "له مصحف مرتل كامل بصوته، ويؤمّ المصلين في الحرم النبوي منذ سنوات طويلة.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:budair",
    defaultFollowed: false,
    tone: "gold",
  },
  "خالد الجليل": {
    name: "خالد الجليل",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "قارئ سعودي عُرف بصوته المؤثر وتلاواته الخاشعة التي لامست قلوب الملايين.",
    bioMore: "له مصحف مرتل كامل بصوته، وانتشرت تلاواته عبر المنصات القرآنية انتشاراً واسعاً.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:jalil",
    defaultFollowed: false,
    tone: "rose",
  },
  /* 0.3.0 New Reciters Round pages — catalogues are each reciter's
     REAL مرتل moshaf on mp3quran API v3 (ids: علي جابر 76، محمد
     أيوب 109، إبراهيم الأخضر 1، محمد الطبلاوي 106، محمد اللحيدان
     107، إسلام صبحي 253، رعد الكردي 221، هزاع البلوشي 231), each
     verified live at build time; bios carry documented facts only. */
  "علي جابر": {
    name: "علي جابر",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "إمام المسجد الحرام بمكة المكرمة سابقاً، ومن أشهر أصوات صلاة التراويح في الحرم المكي بصوته الرخيم المؤثر.",
    bioMore: "وُلد في جدة عام ١٩٥٣ وتوفي عام ٢٠٠٥، وسجّل المصحف كاملاً مرتلاً بصوته، وما تزال تلاواته من الحرم بين الأكثر استماعاً.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:jaber",
    defaultFollowed: false,
    tone: "gold",
  },
  "محمد أيوب": {
    name: "محمد أيوب",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "إمام المسجد النبوي بالمدينة المنورة سابقاً، اشتهر بتلاوته الحجازية الخاشعة وصوته النديّ.",
    bioMore: "وُلد بمكة المكرمة عام ١٩٥٢ وتوفي عام ٢٠١٦، وسجّل المصحف كاملاً مرتلاً بصوته.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:ayyub",
    defaultFollowed: false,
    tone: "teal",
  },
  "إبراهيم الأخضر": {
    name: "إبراهيم الأخضر",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "من أعلام القرّاء في المدينة المنورة وإمام المسجد النبوي سابقاً، عُرف بإتقانه الشديد لأحكام التجويد.",
    bioMore: "وُلد بالمدينة المنورة عام ١٩٤٥، وله مصحف مرتل كامل بصوته وتسجيلات إذاعية واسعة الانتشار.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:akhdar",
    defaultFollowed: false,
    tone: "blue",
  },
  "محمد الطبلاوي": {
    name: "محمد الطبلاوي",
    country: "مصر",
    flag: "🇪🇬",
    bio: "من أعلام دولة التلاوة في مصر وقارئ الإذاعة والتلفزيون، عُرف بصوت قوي مهيب وأداء مؤثر.",
    bioMore: "وُلد بمحافظة الجيزة عام ١٩٣٤ وتوفي عام ٢٠٢٠، وسجّل المصحف كاملاً مرتلاً ومجوّداً بصوته.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:egypt:tablawi",
    defaultFollowed: false,
    tone: "gold",
  },
  "محمد اللحيدان": {
    name: "محمد اللحيدان",
    country: "السعودية",
    flag: "🇸🇦",
    bio: "قارئ سعودي من محافظة البكيرية بمنطقة القصيم، اشتهر بتلاواته الخاشعة في صلوات التراويح والقيام.",
    bioMore: "له مصحف مرتل كامل بصوته، وتُعدّ تلاواته من أكثر التلاوات تداولاً واستماعاً بين الشباب.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:luhaidan",
    defaultFollowed: false,
    tone: "rose",
  },
  "إسلام صبحي": {
    name: "إسلام صبحي",
    country: "مصر",
    flag: "🇪🇬",
    bio: "قارئ مصري شاب، اشتهر بتلاواته المؤثرة الخاشعة التي انتشرت انتشاراً واسعاً عبر المنصات.",
    bioMore: "له مصحف مرتل بصوته يضمّ السور المسجلة في هذه القائمة.",
    surahs: SOBHI_RECORDED_SURAHS,
    followKey: "follow:egypt:sobhi",
    defaultFollowed: false,
    tone: "teal",
  },
  "رعد محمد الكردي": {
    name: "رعد محمد الكردي",
    country: "العراق",
    flag: "🇮🇶",
    bio: "قارئ عراقي من مدينة كركوك، اشتهر بتلاواته الخاشعة المؤثرة التي لامست قلوب الملايين.",
    bioMore: "له مصحف مرتل كامل بصوته، وتُعدّ تلاواته من الأكثر استماعاً في العالم العربي.",
    surahs: ALL_SURAHS_114,
    followKey: "follow:reciter:raad",
    defaultFollowed: false,
    tone: "blue",
  },
  "هزاع البلوشي": {
    name: "هزاع البلوشي",
    country: "عُمان",
    flag: "🇴🇲",
    bio: "قارئ عُماني اشتهر بصوته الهادئ وتلاواته المتأنية الخاشعة عبر المنصات القرآنية.",
    bioMore: "له مصحف مرتل بصوته يضمّ السور المسجلة في هذه القائمة.",
    surahs: HAZZA_RECORDED_SURAHS,
    followKey: "follow:reciter:hazza",
    defaultFollowed: false,
    tone: "gold",
  },
};
const RECITER_SURAHS = [
  { id: "yusuf", name: "يوسف" },
  { id: "kahf", name: "الكهف" },
  { id: "rahman", name: "الرحمن" },
];
const RECITER_FILTERS = [
  { id: "all", label: "الكل" },
  { id: "word", label: "كلمة بكلمة" },
  { id: "egyptian", label: "مصري" },
  { id: "gulf", label: "خليجي" },
] as const;
type ReciterFilter = (typeof RECITER_FILTERS)[number]["id"];

/* Search normalization: strips Arabic diacritics and unifies letter forms so
   "المنشاوي", "minshawi" and surah names all match forgivingly. */
function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[ً-ٰٟ]/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي");
}

/* ---------- Phase 2 data + Phase 6: real recitation audio ----------
   Audio sources verified live at build time (range requests returned
   206 audio/mpeg for every URL pattern below, surahs 12/18/55):
   - Islamic Network CDN (audio-surah/128): ar.abdulbasitmurattal and
     ar.alafasy return real audio. The ar.minshawi / ar.mahermuaiqly /
     ar.saadalghamdi / ar.husary folders on that CDN return S3
     AccessDenied (403) — the files are not actually hosted there.
   - For those reciters we use the official mp3quran.net API v3 CDN
     (cdn.mp3quran.net/audio/<slug>/r1/<NNN>.mp3, "مرتل" mushaf), whose
     reciter identities were confirmed against the mp3quran API reciter
     list: muhammad-minshawi, maher-muaiqly, saad-ghamdi,
     yasser-dosari (ياسر الدوسري), abdulrahman-sudais (عبد الرحمن
     السديس), mahmoud-husary — all verified working, so Dosari and
     Sudais play in their own real voices, no fallback needed.
   - A reciter with no verified source anywhere (محمد الهادي توري)
     falls back to ar.alafasy, and the track carries voiceNote so the
     UI honestly labels «الصوت: مشاري العفاسي». (Phase 13 gave الواعر
     his own mp3quran mushaf; Phase 14 found عمر بن ضياء الدين's own
     recordings on way2quran — see reciterAudio.)
   (Phase 12 removed the old story tracks: قصص الأنبياء are narrated
   tales now, spoken by the speech engine — never recitation.) */
type Track = {
  title: string;
  sub: string;
  glyph: string;
  surahNum: number;
  src: string;
  voiceNote?: string;
  /* Phase 9: per-ayah file source for THIS track's actual voice, or
     null when no verified per-ayah recording exists (he stays on the
     full-surah file + QDC timings / weighted windows). */
  ayahSrc: AyahSource | null;
  /* Phase 13: verified SAME-VOICE fallback sources, tried in order by
     the engine before any error is shown — extra per-ayah sources
     first, then the full-surah file, then extra full-surah files.
     The voice never changes inside a chain; a different reciter's
     voice is only ever used via the labelled voiceNote path. */
  ayahAlts: AyahSource[];
  fullAlts: string[];
  /* Phase 31: seconds to skip at the head of the full-surah file
     before THIS surah's recitation actually begins (element-time
     offset). Set only where a build-time acoustic analysis proved
     the file opens with another surah's recitation — Omar's
     way2quran 002.mp3 begins with his complete Al-Fatiha (Basmala
     0.04–4.58s, Fatiha to 40.72s, «الم» at 41.84s; he has no
     standalone 001.mp3 at all — see the Phase 31 note at
     reciterAudio). Everywhere outside the audio element the track
     lives in EFFECTIVE time: playback starts at the offset, the
     weighted timing model and the progress/duration displays run
     over (file duration − offset). Undefined/0 = the file starts
     with the surah itself, the normal case. */
  startOffset?: number;
};
/* ---------- Phase 9: per-ayah audio (the word-sync root fix) ----------
   Phase 8 timed words from a DIFFERENT recitation's timing file than
   the MP3 actually playing, so highlights drifted ahead/behind the
   reciter. Now the engine plays one small file PER AYAH in the
   reciter's own voice: the current ayah is known from the file
   itself, and its words are spread over that file's real duration —
   sync is with this reciter by construction.
   Sources verified live at build time (range requests → 206
   audio/mpeg, several surahs/ayahs each):
   - Islamic Network per-ayah: cdn.islamic.network/quran/audio/128/
     {edition}/{globalAyah}.mp3 — ar.alafasy ✓, ar.husary ✓.
     (ar.abdulbasitmurattal per-ayah returns S3 403 — not hosted.)
   - EveryAyah: everyayah.com/data/{folder}/{surah3}{ayah3}.mp3 —
     Abdul_Basit_Murattal_192kbps ✓ · Minshawy_Murattal_128kbps ✓ ·
     MaherAlMuaiqly128kbps ✓ · Ghamadi_40kbps ✓ ·
     Yasser_Ad-Dussary_128kbps ✓ (all the same مرتل recordings as the
     full-surah files used since Phase 6).
   - Sudais: no verified per-ayah source exists (EveryAyah has no
     Sudais folder; Islamic Network hosts no Sudais edition), so his
     tracks keep the Phase 6/8 path: full mp3quran file + QDC
     timings, and QDC reciter 3 IS Sudais himself. */
type AyahSource = { kind: "islamic"; edition: string } | { kind: "everyayah"; folder: string };
const pad3 = (n: number) => String(n).padStart(3, "0");
const islamicUrl = (edition: string, surah: number) =>
  `https://cdn.islamic.network/quran/audio-surah/128/${edition}/${surah}.mp3`;
const mp3quranUrl = (slug: string, surah: number, folder = "r1") =>
  `https://cdn.mp3quran.net/audio/${slug}/${folder}/${pad3(surah)}.mp3`;
/* Phase 14: عمر بن ضياء الدين's own mushaf files on way2quran's
   media host (his حفص عن عاصم recitation), verified live at build
   time — 206 audio/mpeg with no referer requirement and CORS open.
   See OMAR_RECORDED_SURAHS for the exact catalogue. */
const way2quranOmarUrl = (surah: number) =>
  `https://media.way2quran.com/omar-diaa-al-din/hafs-an-asim/${pad3(surah)}.mp3`;
const everyAyah = (folder: string): AyahSource => ({ kind: "everyayah", folder });
/* 0.3.0 Hotfix (Ayah Refresh): the QDC chapter file itself, served
   from download.quranicaudio.com — the very recording the QDC verse
   timings describe — as a verified second full-surah source for the
   reciters the hotfix moved to the full-file engine. Each path
   template was copied from the QDC API's own audio_url field and
   verified consistent across chapters 2/12/18/55/114, then
   range-checked live (206 audio/mpeg). `pad` selects the reciters
   whose QDC files use 3-digit chapter numbers. */
const qdcFullUrl = (folder: string, surah: number, pad = false) =>
  `https://download.quranicaudio.com/${folder}/${pad ? pad3(surah) : surah}.mp3`;
function ayahFileUrl(src: AyahSource, surah: number, ayah: number): string {
  if (src.kind === "islamic") {
    return `https://cdn.islamic.network/quran/audio/128/${src.edition}/${(AYAH_OFFSET[surah] ?? 0) + ayah}.mp3`;
  }
  return `https://everyayah.com/data/${src.folder}/${pad3(surah)}${pad3(ayah)}.mp3`;
}
/* Session cache of real per-ayah durations (seconds), by file URL —
   learned from metadata as files load/play, never invented. */
const ayahDurCache = new Map<string, number>();
function probeAyahDuration(url: string): Promise<number> {
  const hit = ayahDurCache.get(url);
  if (hit) return Promise.resolve(hit);
  return new Promise((resolve) => {
    const p = new Audio();
    p.preload = "metadata";
    let done = false;
    /* Review fix: a stalled request (neither metadata nor error —
       e.g. a hung connection) used to leave this promise pending
       forever, silently freezing one duration-learning lane for the
       whole surah. A 15s ceiling resolves it as "unknown" instead;
       the ayah's real duration is still learned when it plays. */
    const timer = setTimeout(() => finish(0), 15000);
    const finish = (v: number) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try {
        p.removeAttribute("src");
        p.load();
      } catch {
        /* noop */
      }
      resolve(v);
    };
    p.addEventListener("loadedmetadata", () =>
      finish(Number.isFinite(p.duration) && p.duration > 0 ? p.duration : 0),
    );
    p.addEventListener("error", () => finish(0));
    p.src = url;
  });
}
/* Phase 13 source map — every URL pattern below was verified live
   at build time (range request → 206 audio/mpeg). Per reciter the
   engine walks ONE chain, all in the SAME voice:
   per-ayah primary → per-ayah alternates → full-surah primary →
   full-surah alternates → only then an error.
   - العفاسي is now a first-class reciter in his own name (he was
     previously only the labelled fallback voice).
   - حسن صالح and حاتم فريد الواعر turned out to hold COMPLETE
     114-surah مرتل mushafs in their own voices on mp3quran (ids 286
     and 163), and يوسف الدغوش holds 26 surahs (id 207) — so all
     three graduate from the Alafasy fallback to their real voices,
     full-file mode (no verified per-ayah source for them).
   - محمد الهادي توري has no verified recording source anywhere, so
     he stays on the Alafasy chain with the honest voiceNote.
   0.3.0 Hotfix (Ayah Refresh — the user still felt a «refresh» at
   every ayah boundary on device): the ayah chain swaps a file at
   every boundary, so wherever the Sudais model is fully available —
   a verified full-surah file in the reciter's OWN voice AND his own
   real QDC chapter timings (verse windows + per-word segments) —
   the reciter now plays the ONE full file and ayah boundaries come
   from the timings: no file swap exists, so no boundary gap can
   occur. Moved (full file + QDC id): عبد الباسط (2), المنشاوي (9),
   الدوسري (97), الحصري (6), العفاسي (7 — the Alafasy chain, so
   توري's labelled tracks and عمر's unrecorded surahs ride it too),
   الشاطري (4), الشريم (10). Evidence, re-verified live 2026-11-29:
   every primary full file range-checked 206 audio/mpeg; QDC
   verse windows complete for every verse and per-word segments
   for (nearly) every verse (spot-checked chapters 2/12/18/36/55/
   67 — the one gap found, الشريم ch.12 at 110/111 verses, falls
   back to whole-line highlight in auto mode, never a blank);
   playing-file vs QDC-file durations
   for ch.12 agree within 0.4% (the rescale in verseWindows absorbs
   the rest); each moved reciter also gained the QDC file itself as
   a second full-surah source (qdcFullUrl). STAYING on the ayah
   engine: المعيقلي, الغامدي, فارس عباد, القطامي, جبريل — the full
   QDC reciters list (14 editions, re-fetched) holds NO chapter
   audio for them, so the Sudais model cannot be formed for them
   without estimated windows, which would break their exact
   per-ayah sync and the ayah-only AI smart sync; they instead get
   the hotfix's strengthened hand-off (standby priming, deeper
   preload, boundary loading-flash suppression — see poolGetAyahEl
   / startAyah). A reciter's voice is never borrowed: every moved
   file is the reciter's own, exactly as before. */
type ReciterAudio = {
  src: string;
  voiceNote?: string;
  ayahSrc: AyahSource | null;
  ayahAlts?: AyahSource[];
  fullAlts?: string[];
  startOffset?: number;
};
const ALAFASY_CHAIN = (surahNum: number): ReciterAudio => ({
  src: islamicUrl("ar.alafasy", surahNum),
  fullAlts: [
    mp3quranUrl("mishary-alafasy", surahNum),
    qdcFullUrl("qdc/mishari_al_afasy/murattal", surahNum),
  ],
  // 0.3.0 Hotfix: full-file engine + his own QDC timings (id 7).
  ayahSrc: null,
});
function reciterAudio(reciterName: string, surahNum: number): ReciterAudio {
  switch (reciterName) {
    case "عبد الباسط عبد الصمد":
      return {
        src: islamicUrl("ar.abdulbasitmurattal", surahNum),
        fullAlts: [
          mp3quranUrl("abdulbasit-abdulsamad", surahNum, "r3"),
          qdcFullUrl("qdc/abdul_baset/murattal", surahNum),
        ],
        // 0.3.0 Hotfix: full-file engine + his own QDC timings (id 2).
        ayahSrc: null,
      };
    case "محمد صديق المنشاوي":
      return {
        src: mp3quranUrl("muhammad-minshawi", surahNum),
        fullAlts: [qdcFullUrl("qdc/siddiq_minshawi/murattal", surahNum)],
        // 0.3.0 Hotfix: full-file engine + his own QDC timings (id 9).
        ayahSrc: null,
      };
    case "ماهر المعيقلي":
      return {
        src: mp3quranUrl("maher-muaiqly", surahNum),
        ayahSrc: everyAyah("MaherAlMuaiqly128kbps"),
        ayahAlts: [everyAyah("Maher_AlMuaiqly_64kbps")],
      };
    case "عبد الرحمن السديس":
      // No verified per-ayah source — full file + his own QDC timings.
      return { src: mp3quranUrl("abdulrahman-sudais", surahNum), ayahSrc: null };
    case "سعد الغامدي":
      return {
        src: mp3quranUrl("saad-ghamdi", surahNum),
        ayahSrc: everyAyah("Ghamadi_40kbps"),
      };
    case "ياسر الدوسري":
      return {
        src: mp3quranUrl("yasser-dosari", surahNum),
        fullAlts: [qdcFullUrl("quran/yasser_ad-dussary", surahNum, true)],
        // 0.3.0 Hotfix: full-file engine + his own QDC timings (id 97).
        ayahSrc: null,
      };
    case "محمود خليل الحصري":
      return {
        src: mp3quranUrl("mahmoud-husary", surahNum),
        fullAlts: [qdcFullUrl("qdc/khalil_al_husary/murattal", surahNum)],
        // 0.3.0 Hotfix: full-file engine + his own QDC timings (id 6).
        ayahSrc: null,
      };
    case "مشاري العفاسي":
      return ALAFASY_CHAIN(surahNum);
    case "فارس عباد":
      return {
        src: mp3quranUrl("fares-abbad", surahNum),
        ayahSrc: everyAyah("Fares_Abbad_64kbps"),
      };
    case "ناصر القطامي":
      return {
        src: mp3quranUrl("nasser-qatami", surahNum),
        ayahSrc: everyAyah("Nasser_Alqatami_128kbps"),
      };
    case "عبد الله عوض الجهني":
      // Full-file only — no verified per-ayah source for him.
      return { src: mp3quranUrl("abdullah-juhani", surahNum), ayahSrc: null };
    case "حسن صالح":
      // His own complete mushaf on mp3quran (id 286), full-file mode.
      return { src: mp3quranUrl("hassan-saleh", surahNum), ayahSrc: null };
    case "حاتم فريد الواعر":
      // His own complete mushaf on mp3quran (id 163), full-file mode.
      return { src: mp3quranUrl("hatem-waer", surahNum), ayahSrc: null };
    case "يوسف الدغوش":
      // His own recordings on mp3quran (id 207) — only his 26 recorded
      // surahs are ever requested (his page lists exactly those).
      return { src: mp3quranUrl("youssef-edghouch", surahNum), ayahSrc: null };
    /* Phase 38: eight more reciters, each with his own COMPLETE
       114-surah mushaf on mp3quran (verified live, range → 206 on
       12/18/55). جبريل/الشريم/الشاطري also have verified EveryAyah
       per-ayah folders (range → 206 on several surahs/ayahs), so
       they got the ayah engine; the rest stay full-file like
       الجهني/حسن صالح/الواعر (no verified per-ayah source).
       0.3.0 Hotfix: الشريم/الشاطري moved to the full-file engine
       (their own QDC timings exist — ids 10/4); جبريل stays on the
       ayah engine (no QDC chapter audio for him). */
    case "مصطفى إسماعيل":
      return { src: mp3quranUrl("mustafa-ismail", surahNum), ayahSrc: null };
    case "محمود علي البنا":
      return { src: mp3quranUrl("mahmoud-banna", surahNum), ayahSrc: null };
    case "محمد جبريل":
      return {
        src: mp3quranUrl("muhammad-jibreel", surahNum),
        ayahSrc: everyAyah("Muhammad_Jibreel_64kbps"),
      };
    case "سعود الشريم":
      return {
        src: mp3quranUrl("saud-shuraim", surahNum),
        fullAlts: [qdcFullUrl("qdc/saud_ash-shuraym/murattal", surahNum, true)],
        // 0.3.0 Hotfix: full-file engine + his own QDC timings (id 10).
        ayahSrc: null,
      };
    case "أبو بكر الشاطري":
      return {
        src: mp3quranUrl("abubakr-shatri", surahNum),
        fullAlts: [qdcFullUrl("qdc/abu_bakr_shatri/murattal", surahNum)],
        // 0.3.0 Hotfix: full-file engine + his own QDC timings (id 4).
        ayahSrc: null,
      };
    case "أحمد العجمي":
      return { src: mp3quranUrl("ahmad-ajmi", surahNum), ayahSrc: null };
    case "صلاح البدير":
      return { src: mp3quranUrl("salah-budair", surahNum), ayahSrc: null };
    case "خالد الجليل":
      return { src: mp3quranUrl("khalid-jalil", surahNum), ayahSrc: null };
    /* 0.3.0 New Reciters Round: each man's OWN مرتل mushaf on
       mp3quran (folder = his API v3 server slug), full-file engine.
       Sample files range-verified live at build time (206
       audio/mpeg), and each folder spot-checked against the
       borrowed-voice trap (Hazza's out-of-list 002 redirect — see
       HAZZA_RECORDED_SURAHS). */
    case "علي جابر":
      return { src: mp3quranUrl("ali-jaber", surahNum), ayahSrc: null };
    case "محمد أيوب":
      return { src: mp3quranUrl("muhammad-ayyub", surahNum), ayahSrc: null };
    case "إبراهيم الأخضر":
      return { src: mp3quranUrl("ibrahim-akhdar", surahNum), ayahSrc: null };
    case "محمد الطبلاوي":
      return { src: mp3quranUrl("muhammad-tablawi", surahNum), ayahSrc: null };
    case "محمد اللحيدان":
      return { src: mp3quranUrl("muhammad-luhaidan", surahNum), ayahSrc: null };
    case "إسلام صبحي":
      return { src: mp3quranUrl("islam-sobhi", surahNum), ayahSrc: null };
    case "رعد محمد الكردي":
      return { src: mp3quranUrl("raad-kurdi", surahNum), ayahSrc: null };
    case "هزاع البلوشي":
      return { src: mp3quranUrl("hazza-balushi", surahNum), ayahSrc: null };
    case "عمر بن ضياء الدين":
      // Phase 14: his OWN voice for the 51 surahs of his verified
      // way2quran mushaf, full-file mode (no verified per-ayah
      // source for him). Any surah outside that catalogue keeps the
      // honestly labelled Alafasy chain — his name is never put on
      // another reciter's voice.
      if (OMAR_RECORDED_SURAHS.includes(surahNum)) {
        /* Phase 31: surah 2 ONLY — his 002.mp3 acoustically verified
           (phrase segmentation + mel-fingerprint correlation against
           a control file, 2026-11-29) to open with his own complete
           Al-Fatiha: Basmala 0.04–4.58s, Fatiha ayahs to 40.72s, a
           deep pause, then «الم» at 41.84s — and NO second Basmala
           (the file carries none for Al-Baqarah itself). way2quran
           has no 001.mp3 for him (404; his list starts at 2), so the
           Fatiha lives only inside this file. startOffset 41.8 makes
           the engine treat the file as beginning at «الم»: playback,
           the weighted timing model, resume and every duration the
           UI shows run over the effective (post-offset) audio. */
        return {
          src: way2quranOmarUrl(surahNum),
          ayahSrc: null,
          startOffset: surahNum === 2 ? 41.8 : undefined,
        };
      }
      return { ...ALAFASY_CHAIN(surahNum), voiceNote: "مشاري العفاسي" };
    default:
      // No verified recording of this reciter (محمد الهادي توري):
      // Alafasy's voice, honestly labelled via voiceNote.
      return { ...ALAFASY_CHAIN(surahNum), voiceNote: "مشاري العفاسي" };
  }
}
function makeTrack(title: string, sub: string, glyph: string, surahNum: number): Track {
  const a = reciterAudio(sub, surahNum);
  return {
    title,
    sub,
    glyph,
    surahNum,
    src: a.src,
    voiceNote: a.voiceNote,
    ayahSrc: a.ayahSrc,
    ayahAlts: a.ayahAlts ?? [],
    fullAlts: a.fullAlts ?? [],
    startOffset: a.startOffset,
  };
}
/* ---------- Phase 30: native shell bridge (window.QuranifyNative) ----------
   A clean, stable contract for the Android APK shell (WebView), so
   the shell can build a real media notification / lock-screen
   controls (Spotify-style) driven by THIS engine — the exact same
   control paths the browser Media Session uses (msCtlRef), never a
   parallel player. The bridge is inert in a plain browser: it is
   only a global object plus CustomEvents, with no UI and no
   behaviour change when no shell is listening.
   - Controls: play / pause / toggle / next / prev / seekTo(sec) /
     skipBy(sec) — all delegate to the Media Session control ref.
   - back(): SYNCHRONOUS in-app back step, sharing the Phase 29
     priority unwind (sheets → player → pages → tabs) with the
     popstate handler via handleBackRef. Returns "handled" when a
     step was unwound, "root" when the app sits at Home with nothing
     open — the shell exits only on "root". (The APK's WebView does
     not deliver the hardware back button as a usable popstate, so
     the shell calls this directly; popstate stays for browsers.)
   - getState(): the current snapshot (same fields as the event).
   - Events on window: "quranify:native-ready" once at install and
     "quranify:state" (detail = snapshot) on every state change —
     track, play/pause, ayah, and position (1-second granularity). */
/* Phase 32: the prayer schedule rides the same bridge so the
   Android shell (v10) can set exact alarms 5 minutes before each
   prayer — even with the app closed — from the very times the app
   itself displays. `time` is the prayer time in the device's LOCAL
   time as "HH:MM" (24h); `alert5` mirrors the user's toggle. Also
   pushed on its own whenever it changes via the
   "quranify:prayer-schedule" CustomEvent (detail = this object). */
type QuranifyPrayerSchedule = {
  date: string;
  city: string;
  alert5: boolean;
  /* 0.3.1 (Saif): the pre-prayer alert's sound — "soft" = a soft,
     gentle tone (his new default), "silent" = no sound at all
     (the pre-0.3.1 behaviour). The shell reads it on every
     (re)schedule and posts the alert on the matching Android
     notification channel; channels are immutable once created,
     so the soft-sounding channel is created fresh in the 0.3.1
     packaging — the web layer only carries the choice, on this
     same schedule object and its "quranify:prayer-schedule"
     pushes. Never an adhan sound, in either mode. */
  sound: "soft" | "silent";
  times: { key: string; name: string; time: string }[];
};
/* Phase 42: the Friday Al-Kahf reminder rides the same bridge.
   `weekday` uses the JS Date convention (0 = Sunday … 5 = Friday)
   and `hour`/`minute` are LOCAL wall-clock: the shell arms one
   exact weekly alarm — every Friday 09:00 — that posts a silent
   notification (icon: the shell's ic_stat_crescent). Tapping it
   opens the app with the Kahf flag set (window.__quranifyOpenKahf
   and/or a "quranify:open-kahf" event and/or a ?kahf deep link);
   the app answers by opening Surah 18 in the player, loaded PAUSED
   in the last-heard reciter's voice — never any autoplay. Also
   pushed on its own whenever it changes via the
   "quranify:kahf-schedule" CustomEvent (detail = this object). */
type QuranifyKahfSchedule = {
  enabled: boolean;
  weekday: 5;
  hour: 9;
  minute: 0;
};
/* Phase 43: the Salawat reminder (الصلاة على النبي ﷺ) rides the
   same bridge. The shell arms a periodic alarm every
   `intervalMinutes` and posts the reminder on its OWN
   notification channel, whose sound is a short human-voice clip
   saying «صلِّ على محمد» (the clip ships with the shell,
   never the web layer). OFF by default — the user opens it
   himself in Settings. Tapping the notification simply opens
   the app at Home; nothing plays. Also pushed on its own
   whenever it changes via the "quranify:salawat-schedule"
   CustomEvent (detail = this object). */
type QuranifySalawatSchedule = {
  enabled: boolean;
  intervalMinutes: number;
};
type QuranifyNativeState = {
  title: string;
  reciter: string;
  surahNum: number;
  artwork: string | null;
  playing: boolean;
  position: number;
  duration: number;
  ayah: number;
  ayahCount: number;
  voiceNote: string | null;
  prayer: QuranifyPrayerSchedule | null;
  kahf: QuranifyKahfSchedule;
  salawat: QuranifySalawatSchedule;
  /* Phase 46: the Android shell (0.2.8+) augments the snapshot it
     reads with the SHA-256 fingerprint of the signing certificate
     of the APK actually running — the web layer never sets this
     itself (in a plain browser it stays absent), and the About
     screen's «سلامة النسخة» section compares it against the
     official fingerprint below. */
  certSha256?: string | null;
  /* 0.3.0 Core (in-app update): the Android shell (Phase 9
     packaging) augments the snapshot the same way with the running
     APK's real versionName — the truest version on the device.
     When present it wins over the web layer's APP_VERSION constant
     (see runningAppVersion); absent in a plain browser / the
     hosted copy, where the constant is the source of truth. */
  appVersion?: string | null;
};
type QuranifyNativeBridge = {
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seekTo: (seconds: number) => void;
  skipBy: (seconds: number) => void;
  back: () => "handled" | "root";
  getState: () => QuranifyNativeState | null;
  /* 0.3.2 (Saif's explicit choice, after the Play Protect risk was
     put to him plainly): the in-app installer is RESTORED. The
     shell's bridge again exposes installUpdate(apkUrl): it
     downloads the official release APK itself and opens the
     system installer when the download completes. While it
     downloads, the shell streams progress by calling
     window.__quranifyUpdateEvent(json) with
     {"status":"downloading","received":N,"total":M,"percent":P},
     then {"status":"done"} (the system installer opens
     natively), {"status":"error"} on failure, or
     {"status":"needs-permission"} when it has opened the system
     «install unknown apps» page. The same JSON is pollable via
     window.QuranifyNativeInstaller.getState(). Absent in a plain
     browser / the hosted copy — there the sheet falls back to
     opening the release page, exactly like 0.3.1. The native side
     (bridge + REQUEST_INSTALL_PACKAGES) is restored by the 0.3.2
     packaging step — see DATA-PLAN. */
  installUpdate?: (apkUrl: string) => void;
};
declare global {
  interface Window {
    QuranifyNative?: QuranifyNativeBridge;
    /* 0.3.2: the shell's installer state probe (fallback polling
       for the progress events below) — returns the same JSON
       string the event callback receives, or null. */
    QuranifyNativeInstaller?: { getState: () => string | null };
    /* 0.3.2: the shell calls this with a JSON string to stream
       in-app update download progress into the update sheet.
       Registered early by the app; absent until it mounts. */
    __quranifyUpdateEvent?: (json: string) => void;
    /* Phase 42: set by the Android shell before/when it opens the
       app from the Friday Kahf notification tap. Consumed (and
       cleared) by the app: Surah 18 opens in the player, paused. */
    __quranifyOpenKahf?: boolean;
  }
}

const SURAH_NUM: Record<string, number> = { yusuf: 12, kahf: 18, rahman: 55 };
const YUSUF_TRACK: Track = makeTrack("سورة يوسف", "عبد الباسط عبد الصمد", "يوسف", 12);
/* Hotfix (0.3.0): the old YUSUF_RESUME = 192 constant — a fabricated
   «resume» second inside Yusuf that the hard-coded home hero's
   «تابع الاستماع» button loaded without ever reading resume:pos —
   is deleted. Resume now comes only from the real saved point. */
/* Phase 12: the default queue is recitation only — the prophet
   stories left the recitation queue entirely (they are narrated
   tales now, played by the speech engine, not by this player). */
const PLAY_QUEUE: Track[] = [
  YUSUF_TRACK,
  makeTrack("سورة الكهف", "عمر بن ضياء الدين", "الكهف", 18),
  makeTrack("سورة الرحمن", "محمد صديق المنشاوي", "الرحمن", 55),
];
/* Phase 19: the Up Next queue for any lone surah play is the playing
   reciter's OWN recorded-surah list — the exact list on his reciter
   page (same source, same ascending-by-number order, all of it) —
   never the favourites and never a cross-reciter mix. This helper is
   the single source for that queue. (SURAH_NAMES is read at call
   time; it is defined further down the module.) */
const reciterQueueFor = (reciterName: string): Track[] => {
  const page = RECITER_PAGES[reciterName];
  if (!page) return [];
  return page.surahs.map((n) =>
    makeTrack(`سورة ${SURAH_NAMES[n] ?? n}`, page.name, SURAH_NAMES[n] ?? "", n),
  );
};
// Surah Yusuf, ayah 23 — word by word (from the user's brief)
const AYAH_WORDS = [
  "وَرَاوَدَتْهُ",
  "ٱلَّتِى",
  "هُوَ",
  "فِى",
  "بَيْتِهَا",
  "عَن",
  "نَّفْسِهِ",
  "وَغَلَّقَتِ",
  "ٱلْأَبْوَٰبَ",
  "وَقَالَتْ",
  "هَيْتَ",
  "لَكَ",
];
const AYAH_TRANSLATION =
  "And she, in whose house he was, sought to seduce him, and she closed the doors and said, 'Come, you.'";

/* ---------- Phase 4: tafsir & word meanings (local content, brief §10) ---------- */
async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

/* Share via the native sheet when available; otherwise copy and let
   the caller toast the copy result (null = the sheet handled it, so
   no toast). One implementation for the tafsir view, the reciter
   page and the full player. */
async function shareOrCopy(title: string, text: string): Promise<boolean | null> {
  const nav = navigator as Navigator & {
    share?: (data: { title?: string; text?: string }) => Promise<void>;
  };
  if (typeof nav.share === "function") {
    try {
      await nav.share({ title, text });
    } catch {
      /* user dismissed the share sheet */
    }
    return null;
  }
  return copyTextToClipboard(text);
}

type TafsirSourceId = "muyassar" | "ibnkathir" | "saadi" | "tabari";
const TAFSIR_SOURCES: { id: TafsirSourceId; label: string }[] = [
  { id: "muyassar", label: "الميسّر" },
  { id: "ibnkathir", label: "ابن كثير" },
  { id: "saadi", label: "السعدي" },
  { id: "tabari", label: "الطبري" },
];
type TafsirSeg = { t: string; q?: boolean };
type TafsirAyahData = {
  num: 22 | 23 | 24;
  text: string;
  meanings: { word: string; meaning: string }[];
  tafsir: Record<TafsirSourceId, TafsirSeg[][]>;
};
const TAFSIR_AYAHS: Record<22 | 23 | 24, TafsirAyahData> = {
  22: {
    num: 22,
    text: "وَلَمَّا بَلَغَ أَشُدَّهُۥٓ ءَاتَيْنَٰهُ حُكْمًۭا وَعِلْمًۭا ۚ وَكَذَٰلِكَ نَجْزِى ٱلْمُحْسِنِينَ",
    meanings: [
      { word: "بَلَغَ أَشُدَّهُ", meaning: "بلغ كمال قوّته وتمام عقله واستحكام شبابه." },
      { word: "حُكْمًۭا وَعِلْمًۭا", meaning: "فهمًا صحيحًا للأمور وعلمًا نافعًا ينتفع به وينفع غيره." },
      { word: "ٱلْمُحْسِنِينَ", meaning: "الذين أحسنوا عبادة الله وأحسنوا في أعمالهم." },
    ],
    tafsir: {
      muyassar: [
        [
          { t: "ولما بلغ يوسف كمال قوّته وتمام عقله، آتاه الله " },
          { t: "حُكْمًۭا وَعِلْمًۭا", q: true },
          { t: " أي: فهمًا صحيحًا للأمور وعلمًا نافعًا، ومثل هذا الجزاء الكريم يجزي الله به المحسنين في طاعته وعبادته." },
        ],
      ],
      ibnkathir: [
        [
          { t: "لما بلغ يوسف أشده — أي استكمل قواه العقلية والبدنية، قيل: ثلاثًا وثلاثين سنة، وقيل غير ذلك — آتاه الله " },
          { t: "حُكْمًۭا وَعِلْمًۭا", q: true },
          { t: "، قيل: النبوة والحكمة، وقيل: الفقه والعلم بالدين قبل النبوة. قال تعالى: " },
          { t: "وَكَذَٰلِكَ نَجْزِى ٱلْمُحْسِنِينَ", q: true },
          { t: " أي: نجازيهم على إحسانهم جزاءً حسنًا." },
        ],
      ],
      saadi: [
        [
          { t: "لما بلغ يوسف أشده وهو كمال القوة والعقل، آتاه الله حكمًا يفصل به بين الأمور وعلمًا نافعًا. وهذا من جزاء المحسنين: فمن أحسن في عبادة ربه ومعاملة خلقه أحسن الله إليه وآتاه من فضله." },
        ],
      ],
      tabari: [
        [
          { t: "الأشدّ: جمع شِدّة، وهو استكمال القوة وتمام الشباب. والحكم: الفهم والعلم بالدين، وقيل: النبوة. وقوله: " },
          { t: "وَكَذَٰلِكَ نَجْزِى ٱلْمُحْسِنِينَ", q: true },
          { t: " أي: كما جزينا يوسف على إحسانه نجزي كلَّ محسن بإحسانه." },
        ],
      ],
    },
  },
  23: {
    num: 23,
    text: AYAH_WORDS.join(" "),
    meanings: [
      { word: "وَرَاوَدَتْهُ", meaning: "طلبَت منه الفاحشة برفقٍ وحيلةٍ وتلطّف." },
      { word: "وَغَلَّقَتِ ٱلْأَبْوَابَ", meaning: "أطبقتها وأقفلتها حتى لا يدخل عليه أحد." },
      { word: "هَيْتَ لَكَ", meaning: "هلمَّ وأقبِل إليّ." },
    ],
    tafsir: {
      muyassar: [
        [
          { t: "طلبت امرأة العزيز من يوسف — وهو مقيم في بيتها — أن يواقعها، وأحكمت إغلاق أبواب البيت حتى لا يدخل عليهما أحد، وقالت له: " },
          { t: "هَيْتَ لَكَ", q: true },
          { t: " أي: هلمَّ وأقبِل إليَّ." },
        ],
        [
          { t: "فامتنع يوسف أشدَّ الامتناع وقال: " },
          { t: "مَعَاذَ ٱللَّهِ", q: true },
          { t: " أعتصم بالله وألجأ إليه من هذا الفعل، إن زوجك سيّدي الذي أكرم مقامي عنده فلا أخونه في أهله، وإن الظالمين لأنفسهم بهذه المعصية لا يفلحون أبدًا." },
        ],
      ],
      ibnkathir: [
        [
          { t: "يخبر تعالى عن امرأة العزيز التي كان يوسف في بيتها، وقد أحبّته حبًّا شديدًا لجماله وحسنه، فدعته إلى نفسها و" },
          { t: "غَلَّقَتِ ٱلْأَبْوَٰبَ", q: true },
          { t: " وتزيّنت له وقالت: " },
          { t: "هَيْتَ لَكَ", q: true },
          { t: "." },
        ],
        [
          { t: "فأبى عليها أشدَّ الإباء وقال: " },
          { t: "مَعَاذَ ٱللَّهِ ۖ إِنَّهُۥ رَبِّىٓ أَحْسَنَ مَثْوَاىَ", q: true },
          { t: " أي: زوجك هو سيّدي الذي أحسن إليَّ وأكرم مقامي، فلا أقابله بالإساءة في أهله، " },
          { t: "إِنَّهُۥ لَا يُفْلِحُ ٱلظَّٰلِمُونَ", q: true },
          { t: "." },
        ],
      ],
      saadi: [
        [
          { t: "لما كانت امرأة العزيز هي التي يوسف في بيتها، وكانت المالكة لأمره المهيّأة أسباب الفتنة، راودته عن نفسه ودعته برفق وحيلة، و" },
          { t: "غَلَّقَتِ ٱلْأَبْوَٰبَ", q: true },
          { t: " لتأمن من دخول أحد عليهما، وقالت: " },
          { t: "هَيْتَ لَكَ", q: true },
          { t: "." },
        ],
        [
          { t: "فامتنع يوسف بعفافه وخوفه من الله وقال: " },
          { t: "مَعَاذَ ٱللَّهِ", q: true },
          { t: " أعيذ نفسي بالله من هذا، إن سيّدي الذي أنا في بيته أحسن مثواي فكيف أخونه؟ " },
          { t: "إِنَّهُۥ لَا يُفْلِحُ ٱلظَّٰلِمُونَ", q: true },
          { t: " فمن ظلم نفسه بالمعصية حُرم الفلاح." },
        ],
      ],
      tabari: [
        [
          { t: "المراودة: طلب الشيء برفق ولين وحيلة. وقولها: " },
          { t: "هَيْتَ لَكَ", q: true },
          { t: " كلمة دعاء معناها: هلمَّ وأقبِل إليَّ، وهي لغة لأهل حوران وقعت إلى أهل الحجاز، وفيها لغات للعرب." },
        ],
        [
          { t: "وقوله: " },
          { t: "مَعَاذَ ٱللَّهِ", q: true },
          { t: " مصدر، أي: أعوذ بالله معاذًا مما تدعينني إليه. وقوله: " },
          { t: "إِنَّهُۥ رَبِّىٓ", q: true },
          { t: " يعني العزيز زوجَها، وهو سيّده الذي " },
          { t: "أَحْسَنَ مَثْوَاىَ", q: true },
          { t: " أي أكرم مقامي عنده." },
        ],
      ],
    },
  },
  24: {
    num: 24,
    text: "وَلَقَدْ هَمَّتْ بِهِۦ ۖ وَهَمَّ بِهَآ لَوْلَآ أَن رَّءَا بُرْهَٰنَ رَبِّهِۦ ۚ كَذَٰلِكَ لِنَصْرِفَ عَنْهُ ٱلسُّوٓءَ وَٱلْفَحْشَآءَ ۚ إِنَّهُۥ مِنْ عِبَادِنَا ٱلْمُخْلَصِينَ",
    meanings: [
      { word: "هَمَّتْ بِهِۦ", meaning: "قصدت منه الفاحشة وعزمت عليها عزمًا مؤكَّدًا." },
      { word: "بُرْهَٰنَ رَبِّهِۦ", meaning: "حجّة الله وآيته التي رآها فصرفته عن المعصية." },
      { word: "ٱلْمُخْلَصِينَ", meaning: "المصطفَون الذين أخلصهم الله لطاعته واجتباهم." },
    ],
    tafsir: {
      muyassar: [
        [
          { t: "ولقد قصدت امرأة العزيز من يوسف الفاحشة وعزمت عليها، وهمَّ بها يوسف همًّا عارضًا بمقتضى الطبيعة البشرية، لولا أن رأى برهان ربه وحجته فانصرف عنها؛ صنع الله به ذلك ليصرف عنه " },
          { t: "ٱلسُّوٓءَ وَٱلْفَحْشَآءَ", q: true },
          { t: "، إنه من عباد الله المصطفَين المخلَصين." },
        ],
      ],
      ibnkathir: [
        [
          { t: "همّت به همَّ عزم وقصد، وأما همّه بها فكان همًّا لم يعزم عليه، خطرةً مرّت بنفسه " },
          { t: "لَوْلَآ أَن رَّءَا بُرْهَٰنَ رَبِّهِۦ", q: true },
          { t: " أي: ما أراه الله من آياته فامتنع وانزجر." },
        ],
        [
          { t: "قال تعالى: " },
          { t: "كَذَٰلِكَ لِنَصْرِفَ عَنْهُ ٱلسُّوٓءَ وَٱلْفَحْشَآءَ ۚ إِنَّهُۥ مِنْ عِبَادِنَآ ٱلْمُخْلَصِينَ", q: true },
          { t: " أي: المصطفَين المجتبَين لطاعته." },
        ],
      ],
      saadi: [
        [
          { t: "همّها بيوسف كان همَّ عزم وتصميم على الفاحشة، وأما همّه بها فخاطرٌ مرّ بنفسه ثم صرفه عنه برهان ربه؛ فإن الإيمان إذا خالط القلب صرف صاحبه عن السوء. ولهذا قال: " },
          { t: "إِنَّهُۥ مِنْ عِبَادِنَا ٱلْمُخْلَصِينَ", q: true },
          { t: " أي: الذين أخلصهم الله واصطفاهم، فهم مُخلِصون له العبادة، مُخلَصون من كل سوء." },
        ],
      ],
      tabari: [
        [
          { t: "اختلف أهل التأويل في همّ يوسف بها: فقال بعضهم: همَّ بالفاحشة لولا أن رأى برهان ربه فانتهى، وقال آخرون: همَّ بها همًّا حدّثته به نفسه من غير عزم ولا قصد. وبرهان ربه: ما أراه الله من آيته فزجره عن المعصية. والمخلَصين: المصطفَون الذين أخلصهم الله لطاعته." },
        ],
      ],
    },
  },
};

/* ---------- Phase 8: whole-surah text + verse timings engine ----------
   Root-cause fix for "word-by-word stuck on Yusuf 23": the reading
   panel now loads the FULL surah text word-by-word at runtime and
   follows the real audio position through every ayah.
   Text source (verified live at build time): Quran.com API v4
   verses/by_chapter/{n}?words=true&word_fields=text_uthmani,position
   — each word also carries an English gloss (used for word meanings).
   Fallback text source (also verified live): api.alquran.cloud
   /v1/surah/{n} (words = ayah text split on spaces; its ayah 1 merges
   the basmala, so the first 4 words are stripped for surahs ≠ 1, 9).
   Timings source: Quran.com QDC audio API verse_timings + per-word
   segments, rescaled by (real file duration / QDC file duration).
   Reciters with no QDC chapter audio (Maher, Ghamdi) fall back to
   word-count-weighted ayah windows computed from the real text. */
type VerseWord = { text: string; gloss?: string };
type SurahVerse = { num: number; words: VerseWord[] };
type VerseTiming = {
  verse: number;
  from: number;
  to: number;
  segs: { pos: number; from: number; to: number }[];
};
type WinSeg = { pos: number; from: number; to: number };
type VerseWin = { from: number; to: number; segs: WinSeg[] };
/* Phase 9: the full chapter table — [number, transliteration,
   Arabic name, ayah count] for all 114 surahs, from the Quran.com
   API v4 chapters list (verified live at build time). It drives the
   reciter-page surah lists, the global ayah numbering the per-ayah
   audio files need, and surah names/counts everywhere. */
const CHAPTERS: [number, string, string, number][] = [
  [1, "Al-Fatihah", "الفاتحة", 7],
  [2, "Al-Baqarah", "البقرة", 286],
  [3, "Ali 'Imran", "آل عمران", 200],
  [4, "An-Nisa", "النساء", 176],
  [5, "Al-Ma'idah", "المائدة", 120],
  [6, "Al-An'am", "الأنعام", 165],
  [7, "Al-A'raf", "الأعراف", 206],
  [8, "Al-Anfal", "الأنفال", 75],
  [9, "At-Tawbah", "التوبة", 129],
  [10, "Yunus", "يونس", 109],
  [11, "Hud", "هود", 123],
  [12, "Yusuf", "يوسف", 111],
  [13, "Ar-Ra'd", "الرعد", 43],
  [14, "Ibrahim", "ابراهيم", 52],
  [15, "Al-Hijr", "الحجر", 99],
  [16, "An-Nahl", "النحل", 128],
  [17, "Al-Isra", "الإسراء", 111],
  [18, "Al-Kahf", "الكهف", 110],
  [19, "Maryam", "مريم", 98],
  [20, "Taha", "طه", 135],
  [21, "Al-Anbya", "الأنبياء", 112],
  [22, "Al-Hajj", "الحج", 78],
  [23, "Al-Mu'minun", "المؤمنون", 118],
  [24, "An-Nur", "النور", 64],
  [25, "Al-Furqan", "الفرقان", 77],
  [26, "Ash-Shu'ara", "الشعراء", 227],
  [27, "An-Naml", "النمل", 93],
  [28, "Al-Qasas", "القصص", 88],
  [29, "Al-'Ankabut", "العنكبوت", 69],
  [30, "Ar-Rum", "الروم", 60],
  [31, "Luqman", "لقمان", 34],
  [32, "As-Sajdah", "السجدة", 30],
  [33, "Al-Ahzab", "الأحزاب", 73],
  [34, "Saba", "سبإ", 54],
  [35, "Fatir", "فاطر", 45],
  [36, "Ya-Sin", "يس", 83],
  [37, "As-Saffat", "الصافات", 182],
  [38, "Sad", "ص", 88],
  [39, "Az-Zumar", "الزمر", 75],
  [40, "Ghafir", "غافر", 85],
  [41, "Fussilat", "فصلت", 54],
  [42, "Ash-Shuraa", "الشورى", 53],
  [43, "Az-Zukhruf", "الزخرف", 89],
  [44, "Ad-Dukhan", "الدخان", 59],
  [45, "Al-Jathiyah", "الجاثية", 37],
  [46, "Al-Ahqaf", "الأحقاف", 35],
  [47, "Muhammad", "محمد", 38],
  [48, "Al-Fath", "الفتح", 29],
  [49, "Al-Hujurat", "الحجرات", 18],
  [50, "Qaf", "ق", 45],
  [51, "Adh-Dhariyat", "الذاريات", 60],
  [52, "At-Tur", "الطور", 49],
  [53, "An-Najm", "النجم", 62],
  [54, "Al-Qamar", "القمر", 55],
  [55, "Ar-Rahman", "الرحمن", 78],
  [56, "Al-Waqi'ah", "الواقعة", 96],
  [57, "Al-Hadid", "الحديد", 29],
  [58, "Al-Mujadila", "المجادلة", 22],
  [59, "Al-Hashr", "الحشر", 24],
  [60, "Al-Mumtahanah", "الممتحنة", 13],
  [61, "As-Saf", "الصف", 14],
  [62, "Al-Jumu'ah", "الجمعة", 11],
  [63, "Al-Munafiqun", "المنافقون", 11],
  [64, "At-Taghabun", "التغابن", 18],
  [65, "At-Talaq", "الطلاق", 12],
  [66, "At-Tahrim", "التحريم", 12],
  [67, "Al-Mulk", "الملك", 30],
  [68, "Al-Qalam", "القلم", 52],
  [69, "Al-Haqqah", "الحاقة", 52],
  [70, "Al-Ma'arij", "المعارج", 44],
  [71, "Nuh", "نوح", 28],
  [72, "Al-Jinn", "الجن", 28],
  [73, "Al-Muzzammil", "المزمل", 20],
  [74, "Al-Muddaththir", "المدثر", 56],
  [75, "Al-Qiyamah", "القيامة", 40],
  [76, "Al-Insan", "الانسان", 31],
  [77, "Al-Mursalat", "المرسلات", 50],
  [78, "An-Naba", "النبإ", 40],
  [79, "An-Nazi'at", "النازعات", 46],
  [80, "'Abasa", "عبس", 42],
  [81, "At-Takwir", "التكوير", 29],
  [82, "Al-Infitar", "الإنفطار", 19],
  [83, "Al-Mutaffifin", "المطففين", 36],
  [84, "Al-Inshiqaq", "الإنشقاق", 25],
  [85, "Al-Buruj", "البروج", 22],
  [86, "At-Tariq", "الطارق", 17],
  [87, "Al-A'la", "الأعلى", 19],
  [88, "Al-Ghashiyah", "الغاشية", 26],
  [89, "Al-Fajr", "الفجر", 30],
  [90, "Al-Balad", "البلد", 20],
  [91, "Ash-Shams", "الشمس", 15],
  [92, "Al-Layl", "الليل", 21],
  [93, "Ad-Duhaa", "الضحى", 11],
  [94, "Ash-Sharh", "الشرح", 8],
  [95, "At-Tin", "التين", 8],
  [96, "Al-'Alaq", "العلق", 19],
  [97, "Al-Qadr", "القدر", 5],
  [98, "Al-Bayyinah", "البينة", 8],
  [99, "Az-Zalzalah", "الزلزلة", 8],
  [100, "Al-'Adiyat", "العاديات", 11],
  [101, "Al-Qari'ah", "القارعة", 11],
  [102, "At-Takathur", "التكاثر", 8],
  [103, "Al-'Asr", "العصر", 3],
  [104, "Al-Humazah", "الهمزة", 9],
  [105, "Al-Fil", "الفيل", 5],
  [106, "Quraysh", "قريش", 4],
  [107, "Al-Ma'un", "الماعون", 7],
  [108, "Al-Kawthar", "الكوثر", 3],
  [109, "Al-Kafirun", "الكافرون", 6],
  [110, "An-Nasr", "النصر", 3],
  [111, "Al-Masad", "المسد", 5],
  [112, "Al-Ikhlas", "الإخلاص", 4],
  [113, "Al-Falaq", "الفلق", 5],
  [114, "An-Nas", "الناس", 6],
];
const CHAPTER_BY_NUM = new Map(CHAPTERS.map((c) => [c[0], c]));
const SURAH_NAMES: Record<number, string> = Object.fromEntries(CHAPTERS.map((c) => [c[0], c[2]]));
const SURAH_AYAH_COUNT: Record<number, number> = Object.fromEntries(CHAPTERS.map((c) => [c[0], c[3]]));

/* ---------- Phase 32: Khatma plan (خطة ختمة) ----------
   The plan splits the mushaf's 6236 ayat (the real per-surah counts
   in CHAPTERS above) into N equal consecutive portions — day i owns
   global ayah indices [floor(i·6236/N), floor((i+1)·6236/N)) — so a
   portion is always described honestly as «من سورة كذا الآية كذا إلى
   سورة كذا الآية كذا». The plan + finished days persist in the
   synced prefs (key khatma:plan). This is a LISTENING app: the wird
   is «استمع اليوم», and starting today's wird playback marks the
   day done (a day can also be ticked/unticked by hand). */
const KHATMA_TOTAL_AYAT = CHAPTERS.reduce((a, c) => a + c[3], 0);
const KHATMA_OFFSETS: Record<number, number> = (() => {
  const out: Record<number, number> = {};
  let acc = 0;
  for (const c of [...CHAPTERS].sort((a, b) => a[0] - b[0])) {
    out[c[0]] = acc;
    acc += c[3];
  }
  return out;
})();
function khatmaLocate(globalIdx: number): { surah: number; ayah: number } {
  const idx = Math.max(0, Math.min(KHATMA_TOTAL_AYAT - 1, globalIdx));
  for (let s = 1; s <= 114; s++) {
    const off = KHATMA_OFFSETS[s] ?? 0;
    const cnt = SURAH_AYAH_COUNT[s] ?? 0;
    if (idx < off + cnt) return { surah: s, ayah: idx - off + 1 };
  }
  return { surah: 114, ayah: SURAH_AYAH_COUNT[114] ?? 6 };
}
function khatmaPortion(days: number, dayIdx: number) {
  const from = Math.floor((dayIdx * KHATMA_TOTAL_AYAT) / days);
  const to = Math.floor(((dayIdx + 1) * KHATMA_TOTAL_AYAT) / days);
  return {
    fromIdx: from,
    toIdx: to,
    count: to - from,
    from: khatmaLocate(from),
    to: khatmaLocate(to - 1),
  };
}
function khatmaRangeLabel(p: ReturnType<typeof khatmaPortion>): string {
  const f = `سورة ${SURAH_NAMES[p.from.surah] ?? p.from.surah} · الآية ${toAr(p.from.ayah)}`;
  const t = `سورة ${SURAH_NAMES[p.to.surah] ?? p.to.surah} · الآية ${toAr(p.to.ayah)}`;
  return p.from.surah === p.to.surah ? `من ${f} إلى الآية ${toAr(p.to.ayah)}` : `من ${f} إلى ${t}`;
}

/* ---------- Phase 32: Quran Radio (راديو القرآن) ----------
   The live stream of إذاعة القرآن الكريم من القاهرة (the Egyptian
   station, on air since 1964). This radiojar mount is the stream the
   station's listener pages use; it was verified LIVE from the build
   environment (real MP3 audio, 80 kbps). Playback is a dedicated
   element, starts ONLY on an explicit tap, and pauses the recitation
   (and vice versa) — the app's no-autoplay rule holds.
   Phase 51: the mount answers with a 302 to a plain-HTTP node URL,
   which browsers/WebViews block as mixed content on the HTTPS app —
   the radio died in the browser even though the stream was live
   (curl followed the redirect happily, so build-env checks missed
   it). Playback therefore resolves the redirect through the
   getRadioStreamUrl action, which returns the same node URL over
   HTTPS (the node serves the identical stream over TLS with the
   same token); this entry point remains only as the last fallback. */
const RADIO_STREAM_URL = "https://stream.radiojar.com/8s5u5tpdtwzuv";
const RADIO_STATION = "إذاعة القرآن الكريم";
const RADIO_SUB = "بث مباشر من القاهرة";

/* ---------- Phase 32: Prayer times (مواعيد الصلاة) ----------
   Times come from the Aladhan API (api.aladhan.com) computed with
   method 5 — the Egyptian General Authority of Survey — the default
   the user asked for. Location is either one of these Egyptian
   cities (standard published coordinates) or the device's own
   position; the choice persists in prefs (prayer:loc). The alert
   toggle (prayer:alert5) schedules a lightweight notification 5
   minutes before a prayer — never an adhan sound, never any
   auto-started audio. Its sound is the user's own prayer setting
   (prayer:alertSound, 0.3.1): "soft" (a soft, gentle tone — the
   default Saif asked for) or "silent" (the old behaviour).
   Inside a browser the Notification
   API is best-effort while the app is open; the Android shell reads
   the same schedule through window.QuranifyNative (getState().prayer
   + the "quranify:prayer-schedule" event) and sets exact alarms that
   fire with the app closed. */
const PRAYER_DEFS = [
  { key: "Fajr", name: "الفجر" },
  { key: "Sunrise", name: "الشروق" },
  { key: "Dhuhr", name: "الظهر" },
  { key: "Asr", name: "العصر" },
  { key: "Maghrib", name: "المغرب" },
  { key: "Isha", name: "العشاء" },
] as const;
type PrayerTime = { key: string; name: string; time: string; ts: number };
type PrayerDay = { times: PrayerTime[]; hijri: string };
const EGYPT_CITIES: { label: string; lat: number; lng: number }[] = [
  { label: "القاهرة", lat: 30.0444, lng: 31.2357 },
  { label: "الجيزة", lat: 30.0131, lng: 31.2089 },
  { label: "الإسكندرية", lat: 31.2001, lng: 29.9187 },
  { label: "بورسعيد", lat: 31.2653, lng: 32.3019 },
  { label: "الإسماعيلية", lat: 30.5965, lng: 32.2715 },
  { label: "السويس", lat: 29.9668, lng: 32.5498 },
  { label: "المنصورة", lat: 31.0379, lng: 31.3815 },
  { label: "طنطا", lat: 30.7865, lng: 31.0004 },
  { label: "الزقازيق", lat: 30.5877, lng: 31.502 },
  { label: "بنها", lat: 30.466, lng: 31.185 },
  { label: "شبين الكوم", lat: 30.5498, lng: 31.0094 },
  { label: "دمنهور", lat: 31.034, lng: 30.4682 },
  { label: "كفر الشيخ", lat: 31.11, lng: 30.9388 },
  { label: "الفيوم", lat: 29.3084, lng: 30.8428 },
  { label: "بني سويف", lat: 29.0661, lng: 31.0994 },
  { label: "المنيا", lat: 28.1099, lng: 30.7503 },
  { label: "أسيوط", lat: 27.1809, lng: 31.1837 },
  { label: "سوهاج", lat: 26.557, lng: 31.6948 },
  { label: "قنا", lat: 26.1642, lng: 32.7267 },
  { label: "الأقصر", lat: 25.6872, lng: 32.6396 },
  { label: "أسوان", lat: 24.0889, lng: 32.8998 },
  { label: "الغردقة", lat: 27.2579, lng: 33.8116 },
  { label: "شرم الشيخ", lat: 27.9158, lng: 34.331 },
  { label: "مرسى مطروح", lat: 31.3543, lng: 27.2373 },
  { label: "العريش", lat: 31.1313, lng: 33.7984 },
];
async function fetchPrayerDay(lat: number, lng: number): Promise<PrayerDay> {
  const now = new Date();
  const p = (x: number) => String(x).padStart(2, "0");
  const dd = `${p(now.getDate())}-${p(now.getMonth() + 1)}-${now.getFullYear()}`;
  const res = await fetch(
    `https://api.aladhan.com/v1/timings/${dd}?latitude=${lat}&longitude=${lng}&method=5`,
  );
  if (!res.ok) throw new Error(`prayer http ${res.status}`);
  const j = (await res.json()) as {
    data?: {
      timings?: Record<string, string>;
      date?: { hijri?: { day?: string; month?: { ar?: string }; year?: string } };
    };
  };
  const timings = j.data?.timings;
  if (!timings) throw new Error("prayer payload");
  const times: PrayerTime[] = PRAYER_DEFS.map((def) => {
    const clean = String(timings[def.key] ?? "").replace(/[^0-9:]/g, "");
    const [h = 0, m = 0] = clean.split(":").map(Number);
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);
    return { key: def.key, name: def.name, time: clean, ts: dt.getTime() };
  });
  const hj = j.data?.date?.hijri;
  const hijri = hj ? `${hj.day ?? ""} ${hj.month?.ar ?? ""} ${hj.year ?? ""}هـ`.trim() : "";
  return { times, hijri };
}
function fmtClock(time: string): string {
  const [h = 0, m = 0] = time.split(":").map(Number);
  const suffix = h < 12 ? "ص" : "م";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${toAr(h12)}:${toAr(String(m).padStart(2, "0"))} ${suffix}`;
}
/* A small self-ticking countdown so the seconds display never forces
   the whole app tree to re-render every second. */
const CountdownTo = memo(function CountdownTo({ ts, className }: { ts: number; className?: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const left = Math.max(0, Math.floor((ts - now) / 1000));
  return (
    <span className={className} dir="ltr">
      {fmtTimePadded(left)}
    </span>
  );
});

/* ---------- Phase 32: Tasbih presets (السبحة) ---------- */
const TASBIH_PRESETS = [
  "سبحان الله",
  "الحمد لله",
  "الله أكبر",
  "لا إله إلا الله",
  "سبحان الله وبحمده",
  "أستغفر الله",
  "اللهم صل على محمد",
];

/* ---------- Phase 21: the embedded Mushaf (مصحف المدينة) ----------
   Page IMAGES are the real Madani mushaf: King Saud University's
   Quran service (quran.ksu.edu.sa) serves one PNG per page at
   /png_big/{page}.png — verified live at build time for pages 1
   (الفاتحة, the ornamented opening), 300 (الكهف, الجزء ١٥, printed
   page number ٣٠٠) and 604 (الإخلاص/الفلق/الناس, الجزء ٣٠): all
   622×917 PNGs of the genuine Madani (King Fahd Complex) mushaf.
   604 pages, standard Madani pagination. The host sends no CORS
   headers, so pages render through <img> (which needs no CORS) and
   "caching" is the browser's own HTTP cache, warmed by preloading
   the neighbouring pages — no blob copying is claimed.
   Page METADATA (which verses sit on a page, its juz) comes from
   Quran.com API v4 verses/by_page and is cached through the same
   qcache localStorage mechanism as surah texts. */
const MUSHAF_TOTAL_PAGES = 604;
const mushafPageUrl = (page: number) =>
  `https://quran.ksu.edu.sa/png_big/${Math.min(MUSHAF_TOTAL_PAGES, Math.max(1, page))}.png`;
/* First Madani page of each surah (index 0 = surah 1) — the
   `pages[0]` field of Quran.com API v4 /chapters, fetched and
   cross-checked at build time (الفاتحة 1، البقرة 2، الكهف 293،
   يس 440، الناس 604). */
const SURAH_START_PAGE: number[] = [
  1, 2, 50, 77, 106, 128, 151, 177, 187, 208, 221, 235, 249, 255, 262, 267, 282, 293, 305, 312,
  322, 332, 342, 350, 359, 367, 377, 385, 396, 404, 411, 415, 418, 428, 434, 440, 446, 453, 458,
  467, 477, 483, 489, 496, 499, 502, 507, 511, 515, 518, 520, 523, 526, 528, 531, 534, 537, 542,
  545, 549, 551, 553, 554, 556, 558, 560, 562, 564, 566, 568, 570, 572, 574, 575, 577, 578, 580,
  582, 583, 585, 586, 587, 587, 589, 590, 591, 591, 592, 593, 594, 595, 595, 596, 596, 597, 597,
  598, 598, 599, 599, 600, 600, 601, 601, 601, 602, 602, 602, 603, 603, 603, 604, 604, 604,
];
/* The surah a page belongs to = the last surah whose first page is
   not after it (a page can hold the end of one surah and the start
   of the next; the header names the one that starts the page's
   first verse when metadata is loaded, else this). */
const surahAtPage = (page: number): number => {
  let s = 1;
  for (let i = 0; i < SURAH_START_PAGE.length; i++) {
    if ((SURAH_START_PAGE[i] ?? 1) <= page) s = i + 1;
  }
  return s;
};
type MushafPageMeta = { juz: number; keys: string[] };
const mushafMetaCache = new Map<number, MushafPageMeta>();
async function fetchMushafPageMeta(page: number): Promise<MushafPageMeta | null> {
  const hit = mushafMetaCache.get(page);
  if (hit) return hit;
  const raw = lsRead(`qcache:mpage:${page}`);
  if (raw) {
    try {
      const v = JSON.parse(raw) as MushafPageMeta;
      if (typeof v.juz === "number" && Array.isArray(v.keys) && v.keys.length > 0) {
        mushafMetaCache.set(page, v);
        return v;
      }
    } catch {
      /* corrupt entry — refetch */
    }
  }
  try {
    const r = await fetch(
      `https://api.quran.com/api/v4/verses/by_page/${page}?words=false&per_page=50&fields=verse_key,juz_number`,
    );
    if (!r.ok) return null;
    const d = (await r.json()) as {
      verses?: { verse_key?: string; juz_number?: number }[];
    };
    const verses = d.verses ?? [];
    const keys = verses
      .map((v) => v.verse_key)
      .filter((k): k is string => typeof k === "string" && k.includes(":"));
    const juz = verses.find((v) => typeof v.juz_number === "number")?.juz_number ?? 0;
    if (keys.length === 0) return null;
    const meta: MushafPageMeta = { juz, keys };
    mushafMetaCache.set(page, meta);
    lsWrite(`qcache:mpage:${page}`, JSON.stringify(meta));
    return meta;
  } catch {
    return null;
  }
}
/* Phase 19: the app opens on Yusuf by Abdul Basit, so the initial
   Up Next queue is his full recorded list (all 114 surahs), with
   Yusuf sitting at its real place in the order. */
const INITIAL_QUEUE: Track[] = reciterQueueFor("عبد الباسط عبد الصمد");
const INITIAL_QUEUE_IDX = Math.max(0, INITIAL_QUEUE.findIndex((t) => t.surahNum === 12));
/* Global ayah number of a surah's first ayah minus 1 (the Islamic
   Network per-ayah files are numbered 1..6236 across the mushaf). */
const AYAH_OFFSET: Record<number, number> = (() => {
  const out: Record<number, number> = {};
  let acc = 0;
  for (const c of CHAPTERS) {
    out[c[0]] = acc;
    acc += c[3];
  }
  return out;
})();
const SURAH_KEY: Record<number, string> = { 12: "yusuf", 18: "kahf", 55: "rahman" };
const surahKeyOf = (n: number): string => SURAH_KEY[n] ?? `s${n}`;
/* QDC chapter-audio reciter ids (verified live against the QDC
   reciters list — re-fetched in the 0.3.0 Hotfix: the list holds
   only 14 editions): Dosari = 97 and Husary = 6 exist there; Maher
   al-Muaiqly, Saad al-Ghamdi, Fares Abbad, Nasser al-Qatami and
   Muhammad Jibreel have NO QDC chapter audio, so their tracks stay
   on the ayah engine (a full-file track without a QDC edition
   would fall back to the word-count-weighted windows instead). */
const QDC_RECITER_ID: Record<string, number> = {
  "عبد الباسط عبد الصمد": 2, // AbdulBaset AbdulSamad — Murattal
  "محمد صديق المنشاوي": 9, // Mohamed Siddiq al-Minshawi — Murattal
  "عبد الرحمن السديس": 3, // Abdur-Rahman as-Sudais
  "ياسر الدوسري": 97, // Yasser Ad Dussary — Murattal
  "محمود خليل الحصري": 6, // Mahmoud Khalil Al-Husary — Murattal
  "مشاري العفاسي": 7, // Mishari Rashid al-Afasy — Murattal
  "أبو بكر الشاطري": 4, // Abu Bakr al-Shatri — Murattal (0.3.0 Hotfix)
  "سعود الشريم": 10, // Sa'ud ash-Shuraim — Murattal (0.3.0 Hotfix)
};
/* ---------- 0.3.0 Hotfix — Highlight Leads Voice: MEASURED warp
   corrections for QDC timings ----------
   The verseWindows rescale (published t → t·k, k = real duration /
   QDC duration) assumes the published timings differ from the
   playing file only by one global rate. Measured against the REAL
   playing files (faster-whisper word onsets aligned onto the QDC
   segment stream, chapter 2 + chapter-18 head controls, 2026-11-29
   — full numbers in DATA-PLAN «0.3.0 Hotfix — Highlight Leads
   Voice»), that assumption fails per reciter: most editions carry
   a constant head offset (their file prepends a few seconds the
   timings' zero lacks), and a few are warped non-uniformly (the
   published timings were produced against a different pressing).
   QDC_WARP holds, per QDC reciter id, anchor curves
   [u, addSeconds] with u = published t / QDC duration; the app
   adds the piecewise-linear interpolation of the curve to every
   rescaled window/segment boundary. The table below is GENERATED
   from the full-scan measurements documented in DATA-PLAN
   («0.3.0 Hotfix — Highlight Leads Voice»): every chapter listed
   was measured on the reciter's real playing file (Whisper word
   anchors at head/mid/tail); `all` exists only where a reciter's
   measured head offsets proved tight across chapters (Shuraim
   ≈ +2.2s, Dosari ≈ −0.3s — Dosari is «سليم بالقياس», his curve
   is a measured ≈ 0). Chapters not listed for the other six
   reciters are UNVERIFIED and deliberately carry no correction.
   Corrections are calibrated on each reciter's PRIMARY playing
   source (the one reciterAudio returns first); a fallback pressing
   can keep a few seconds of residue, which the widened ±3s manual
   calibration slider exists to trim.
   0.3.1 Furqan round (2026-11-30): Abdul Basit's chapter 25
   carried only a Phase-7 constant head (+8.8s) — right at ayah 1
   (re-measured +0.16s) but the Islamic Network pressing drifts
   progressively faster than the rescaled published map, so the
   glow fell ~7-8s behind the voice by ayah 57 (user video) and
   −10.1s by ayah 77. Its curve below is GENERATED from 22
   faster-whisper anchors on the real playing file (method +
   before/after residuals in DATA-PLAN «0.3.1 — Furqan Timing
   Correction»); post-fit residuals at the video zone (57/58/59)
   are ≤ 0.26s. The two sampled head-only chapters of the same
   reciter (19, 40) showed the same measured declining pattern,
   so they carry generated curves from their own anchors too,
   and their QDC_HEAD entries are removed as superseded. */
type WarpAnchors = [number, number][];
const QDC_WARP: Record<number, { all?: WarpAnchors; chapters: Record<number, WarpAnchors> }> = {
  2: {
    chapters: {
      1: [[0, 3.9], [1, 0]],
      2: [[0, 3.9], [0.04, -35.8], [0.146, 260.8], [0.299, 168.1], [0.479, 224.9], [0.591, 423.2], [0.751, 380.5], [0.977, 22.4], [1, 0]],
      18: [[0, 4.1], [1, 0]],
      19: [[0, 7.5], [0.065, 5], [0.143, 3.5], [0.232, 4.4], [0.33, 3.4], [0.411, 2.5], [0.504, 3.2], [0.585, 1.8], [0.706, 1.5], [0.793, 0], [0.877, -0.8], [0.929, -0.2], [0.99, -0.7], [1, -0.7]],
      25: [[0, 9], [0.085, 7.3], [0.174, 6.2], [0.247, 5.9], [0.317, 5.4], [0.363, 4.8], [0.423, 3.9], [0.493, 3.7], [0.531, 2.6], [0.566, 3], [0.639, 2.2], [0.696, 1.6], [0.748, 1], [0.76, 0.4], [0.762, 1.6], [0.774, 0.9], [0.803, 0.8], [0.84, 0.5], [0.9, -0.3], [0.937, -0.5], [0.956, -0.2], [0.991, -1.3], [1, -1.3]],
      36: [[0, 3.0], [0.083, 3.0], [0.376, 2.4], [0.775, 0.2], [1, 0]],
      40: [[0, 4], [0.106, 4.3], [0.207, 3], [0.311, 2.8], [0.55, 1.9], [0.66, 0.7], [0.767, 0.3], [0.861, -1.2], [0.987, -0.3], [1, -0.3]],
      67: [[0, 5.8], [0.309, 5.8], [0.492, 4.1], [0.648, 2.3], [1, 0]],
      114: [[0, 0.3], [1, 0]],
    },
  },
  3: {
    chapters: {
      2: [[0, 1.4], [0.045, -23], [0.514, -38.4], [0.948, -15.8], [1, 0]],
      12: [[0, 18.6], [1, 0]],
      36: [[0, 4.8], [0.18, 4.8], [0.324, 3.8], [0.791, 0.4], [1, 0]],
      67: [[0, 0.2], [0.508, 0.2], [0.531, 0.1], [0.531, 0.1], [1, 0]],
    },
  },
  4: {
    chapters: {
      2: [[0, 6.7], [0.02, 6.7], [0.52, 1.8], [0.981, -2.4], [1, 0]],
      18: [[0, 6.8], [1, 0]],
      36: [[0, 1.5], [1, 0]],
      67: [[0, 6.5], [0.053, 6.5], [0.529, 2.2], [1, 0]],
    },
  },
  6: {
    chapters: {
      1: [[0, 2.9], [1, 0]],
      2: [[0, 5.5], [0.011, 5.5], [0.508, -0.3], [0.967, -1.8], [1, 0]],
      18: [[0, 13.1], [1, 0]],
      36: [[0, 5.7], [1, 0]],
      67: [[0, 5.4], [0.22, 5.4], [0.518, 1.2], [0.632, -0.6], [1, 0]],
    },
  },
  7: {
    chapters: {
      2: [[0, 5.1], [0.019, 5.1], [0.506, 8.8], [1, 8.8]],
      18: [[0, 4.0], [1, 4.0]],
      36: [[0, 5.2], [1, 5.2]],
      67: [[0, 13.0], [0.059, 13.0], [0.312, 9.3], [0.363, 8.7], [1, 8.7]],
    },
  },
  9: {
    chapters: {
      1: [[0, 5.4], [1, 0]],
      2: [[0, 5.5], [0.018, 5.5], [0.51, -1.3], [0.967, -5.9], [1, 0]],
      18: [[0, 3.9], [1, 0]],
      36: [[0, 3.6], [0.128, 3.6], [0.448, 2.1], [0.832, 0.1], [1, 0]],
      67: [[0, 1.9], [0.379, 1.9], [0.489, 1.3], [0.566, 0.8], [1, 0]],
      114: [[0, -0.5], [1, 0]],
    },
  },
  10: {
    all: [[0, 2.2], [1, 0]],
    chapters: {
      2: [[0, 2.4], [0.028, 2.4], [0.514, 1.2], [0.966, -0.1], [1, 0]],
      18: [[0, 1.9], [1, 0]],
      36: [[0, 2.9], [1, 0]],
      67: [[0, 1.8], [0.329, 1.8], [0.412, 1.4], [1, 0]],
    },
  },
  97: {
    all: [[0, -0.3], [1, -0.3]],
    chapters: {
      1: [[0, -0.3], [1, 0]],
      2: [[0, -0.1], [1, 0]],
      36: [[0, -0.3], [0.162, -0.3], [0.496, -0.6], [0.797, -0.9], [1, 0]],
      67: [[0, -0.2], [0.113, -0.2], [0.126, -0.2], [0.334, -0.4], [1, 0]],
      114: [[0, -0.6], [1, 0]],
    },
  },
};

function warpAdd(rid: number | undefined, chapter: number, u: number): number {
  if (rid === undefined) return 0;
  const entry = QDC_WARP[rid];
  if (!entry) return 0;
  const anchors = entry.chapters?.[chapter] ?? entry.all;
  if (!anchors || anchors.length === 0) return 0;
  if (u <= anchors[0]![0]) return anchors[0]![1];
  for (let i = 1; i < anchors.length; i++) {
    const [u1, a1] = anchors[i]!;
    if (u <= u1) {
      const [u0, a0] = anchors[i - 1]!;
      if (u1 === u0) return a1;
      return a0 + ((a1 - a0) * (u - u0)) / (u1 - u0);
    }
  }
  return anchors[anchors.length - 1]![1];
}

/* 0.3.0 Phase 7 (user-reported Basmala defect): the QDC_WARP curves
   cover only a handful of chapters per reciter; every OTHER chapter
   of the six curve reciters (and every chapter the curves don't
   reach) still played with the published zero — but the primary
   playing files open with a spoken Basmala (some with isti'adha)
   that the published timings never counted, so the glow ran ahead
   of the voice by the preamble's full length from second 0
   (measured on المؤمنون/Abdul Basit: ayah 1 starts at 4.64s in the
   Islamic Network primary while the published first segment starts
   at 0.0s). QDC_HEAD holds, per QDC reciter id and chapter, the
   MEASURED constant head offset in real seconds (faster-whisper
   word onset of ayah 1 on the primary playing file minus the
   published first-segment start; full method + per-reciter report
   in DATA-PLAN «0.3.0 Phase 7 — Full Test»). It applies ONLY where
   no warp chapter curve and no warp `all` exists — those already
   carry their own measured head in the curve's first anchor, and
   adding both would double-count. Chapters absent here are
   UNMEASURED and deliberately carry no offset: a guessed head
   would be worse than the documented residue. */
const QDC_HEAD: Record<number, Record<number, number>> = {
  2: { 3: 5.4, 4: 3.5, 5: 4.9, 6: 4.8, 7: 4.6, 8: 8.1, 9: 6.4, 10: 8.0, 11: 12.4, 12: 3.9, 13: 4.8, 14: 3.7, 15: 6.7, 16: 8.7, 17: 5.4, 20: 9.0, 21: 4.2, 22: 5.1, 23: 4.6, 24: 4.6, 26: 8.7, 27: 7.3, 28: 10.5, 29: 4.5, 30: 10.2, 31: 3.2, 32: 4.0, 33: 4.1, 34: 9.5, 35: 4.8, 37: 6.6, 38: 10.1, 39: 4.8, 41: 12.0, 42: 4.1, 43: 3.9, 44: 3.2, 45: 11.9, 46: 6.6, 47: 5.0, 48: 4.9, 49: 4.8, 50: 4.0, 51: 9.3, 52: 5.0, 53: 3.9, 54: 5.1, 55: 5.2, 56: 4.0, 57: 3.6, 58: 8.0, 59: 4.5, 60: 3.6, 61: 4.5, 62: 4.7, 63: 5.2, 64: 4.6, 65: 5.3, 66: 4.1, 68: 3.8, 69: 7.6, 70: 3.8, 71: 4.4, 72: 4.2, 73: 4.1, 74: 4.1, 75: 3.7, 76: 4.3, 77: 3.6, 78: 8.6, 79: 5.6, 80: 3.6, 81: 4.5, 82: 4.4, 83: 3.7, 84: 4.0, 85: 5.1, 86: 5.3, 87: 3.3, 88: 3.3, 89: 3.6, 90: 3.4, 91: 4.0, 92: 4.0, 93: 4.2, 94: 4.0, 95: 3.5, 96: 4.8, 97: 7.1, 98: 4.6, 99: 4.2, 100: 3.5, 101: 4.2, 102: 3.8, 103: 4.6, 104: 3.5, 105: 4.1, 106: 4.0, 107: 3.8, 108: 3.6, 109: 4.2, 110: 3.8, 111: 3.3, 112: 4.0, 113: 3.6 },
  3: { 1: 2.6, 3: 2.1, 4: 6.0, 5: 2.0, 6: 2.6, 7: 8.5, 8: 2.4, 9: 1.9, 10: 2.1, 11: 5.3, 13: 2.1, 14: 6.0, 15: 2.0, 16: 2.0, 17: 2.6, 18: 6.3, 19: 2.1, 20: 2.1, 21: 2.3, 22: 5.7, 23: 2.4, 24: 2.6, 25: 2.1, 26: 5.8, 27: 5.3, 28: 7.7, 29: 2.6, 30: 5.7, 31: 2.1, 32: 2.0, 33: 2.7, 34: 2.1, 35: 2.6, 37: 6.8, 38: 6.3, 39: 2.5, 40: 4.2, 41: 8.5, 42: 5.8, 43: 5.9, 44: 5.4, 45: 5.4, 46: 4.8, 47: 2.2, 49: 2.6, 50: 2.0, 51: 2.7, 52: 2.0, 53: 2.0, 54: 2.0, 55: 2.0, 56: 2.1, 57: 2.7, 58: 4.4, 59: 5.0, 60: 1.7, 61: 1.9, 62: 1.8, 63: 1.8, 64: 2.3, 65: 2.3, 66: 1.9, 68: 2.2, 69: 7.5, 70: 1.8, 71: 1.8, 72: 2.4, 73: 1.8, 74: 2.5, 75: 1.9, 76: 1.9, 77: 1.8, 78: 6.2, 80: 2.0, 81: 2.4, 82: 2.0, 83: 2.0, 84: 2.0, 85: 2.3, 86: 2.0, 88: 2.0, 89: 2.0, 91: 2.0, 92: 2.0, 93: 2.0, 94: 2.0, 95: 2.0, 96: 2.0, 97: 2.0, 98: 0.8, 99: 2.3, 100: 2.0, 101: 2.0, 102: 2.0, 103: 2.0, 104: 2.0, 105: 2.0, 107: 2.0, 108: 2.3, 109: 4.5, 110: 2.0, 111: 2.0, 112: 2.0, 113: 2.0, 114: 1.9 },
  4: { 1: 7.5, 3: 18.3, 4: 14.8, 5: 14.0, 6: 13.6, 7: 13.5, 8: 13.6, 9: 9.0, 10: 6.5, 11: 6.6, 12: 6.5, 13: 6.3, 14: 6.5, 15: 10.0, 16: 7.4, 17: 5.8, 19: 13.3, 20: 6.5, 21: 6.5, 22: 7.3, 23: 6.5, 24: 6.5, 25: 6.5, 26: 10.0, 27: 10.2, 28: 10.9, 29: 7.1, 30: 6.6, 31: 7.1, 32: 6.2, 33: 6.6, 34: 6.5, 35: 6.6, 37: 10.2, 38: 10.4, 39: 6.5, 40: 10.5, 41: 10.0, 42: 10.0, 43: 9.6, 44: 8.9, 45: 10.9, 46: 9.2, 47: 6.5, 48: 5.6, 49: 5.6, 50: 8.5, 51: 5.6, 52: 7.0, 53: 6.5, 54: 5.5, 55: 5.5, 56: 5.5, 57: 5.5, 58: 6.5, 59: 9.7, 60: 6.5, 61: 6.5, 62: 6.5, 63: 7.2, 64: 7.2, 65: 6.6, 66: 7.5, 68: 8.0, 69: 12.8, 70: 6.5, 71: 7.2, 72: 7.2, 73: 6.5, 74: 6.5, 75: 6.5, 76: 7.2, 77: 6.5, 78: 7.5, 79: 8.3, 80: 7.2, 81: 6.5, 82: 6.5, 83: 6.5, 84: 6.5, 85: 6.5, 86: 6.5, 87: 6.5, 88: 6.5, 89: 6.5, 90: 7.2, 91: 6.5, 92: 7.2, 93: 6.5, 94: 6.5, 95: 6.5, 96: 6.5, 97: 6.5, 98: 6.5, 99: 6.5, 100: 6.6, 101: 7.2, 102: 6.5, 103: 6.5, 104: 6.5, 105: 6.5, 106: 6.5, 107: 6.5, 108: 6.6, 109: 6.5, 110: 7.1, 111: 6.5, 112: 6.6, 113: 6.7, 114: 6.5 },
  6: { 3: 5.8, 4: 8.4, 5: 6.4, 6: 8.3, 7: 6.7, 8: 8.8, 9: 8.1, 10: 14.8, 11: 16.2, 12: 12.2, 13: 14.8, 14: 8.0, 15: 16.0, 16: 9.2, 17: 9.5, 19: 12.5, 20: 8.7, 21: 8.9, 22: 8.0, 23: 9.0, 24: 9.0, 25: 8.9, 26: 14.4, 27: 10.9, 28: 13.9, 29: 9.4, 30: 14.9, 31: 6.8, 32: 9.8, 33: 7.6, 34: 7.2, 35: 8.7, 37: 13.6, 38: 11.7, 39: 8.3, 40: 11.5, 41: 9.8, 42: 11.1, 43: 10.9, 44: 11.0, 45: 11.6, 46: 11.2, 47: 8.2, 48: 8.6, 49: 9.8, 50: 13.6, 51: 9.9, 52: 7.5, 53: 8.5, 54: 9.6, 55: 7.5, 56: 10.1, 57: 8.8, 58: 10.4, 59: 10.1, 60: 6.5, 61: 9.9, 62: 7.8, 63: 8.6, 64: 8.7, 65: 6.3, 66: 6.3, 68: 11.2, 69: 10.2, 70: 9.2, 71: 7.2, 72: 9.2, 73: 9.2, 74: 8.4, 75: 6.7, 76: 8.2, 77: 9.7, 78: 6.8, 79: 10.7, 80: 9.6, 81: 7.9, 82: 7.7, 83: 8.4, 84: 4.6, 85: 10.4, 86: 10.6, 87: 8.8, 88: 8.6, 89: 9.9, 90: 8.0, 91: 7.2, 92: 7.9, 93: 9.3, 94: 8.0, 95: 10.7, 96: 8.3, 97: 10.9, 98: 9.4, 99: 8.5, 100: 10.1, 101: 8.5, 102: 7.6, 103: 9.2, 104: 7.6, 105: 8.0, 106: 8.3, 107: 8.4, 108: 10.3, 109: 13.3, 110: 8.3, 111: 8.3, 112: 8.5, 113: 8.1, 114: 6.7 },
  7: { 1: 5.9, 3: 13.1, 4: 13.4, 5: 13.1, 6: 12.6, 7: 13.4, 8: 6.4, 9: 9.0, 10: 7.1, 11: 10.1, 12: 13.3, 13: 7.0, 14: 13.0, 15: 5.6, 16: 5.7, 17: 13.6, 19: 16.5, 20: 5.7, 21: 5.0, 22: 13.4, 23: 5.4, 24: 12.3, 25: 6.0, 26: 7.6, 28: 9.7, 29: 6.1, 31: 5.3, 32: 9.0, 33: 6.6, 34: 13.8, 35: 6.6, 37: 10.3, 39: 5.9, 40: 5.6, 42: 6.2, 43: 6.6, 44: 5.9, 45: 12.8, 46: 10.2, 47: 5.8, 48: 5.3, 49: 5.7, 51: 6.5, 52: 5.7, 53: 6.0, 54: 5.9, 55: 6.5, 56: 6.0, 57: 5.9, 58: 12.9, 59: 5.4, 60: 5.4, 61: 5.3, 62: 5.7, 63: 5.6, 64: 6.3, 65: 5.1, 66: 5.7, 68: 8.9, 69: 14.0, 70: 7.7, 71: 6.9, 72: 5.8, 73: 5.4, 74: 5.4, 75: 5.7, 76: 5.8, 77: 5.1, 78: 13.3, 79: 8.2, 80: 7.0, 81: 5.5, 82: 5.8, 83: 6.0, 84: 6.4, 85: 6.7, 86: 9.1, 87: 6.4, 88: 5.9, 89: 6.5, 90: 7.5, 91: 6.7, 92: 5.5, 93: 6.2, 94: 6.2, 95: 6.8, 96: 6.6, 97: 5.7, 98: 6.1, 99: 6.4, 100: 6.5, 101: 7.2, 102: 7.5, 103: 6.7, 104: 7.8, 105: 6.1, 106: 6.3, 107: 7.0, 108: 9.3, 109: 6.7, 110: 7.5, 111: 7.0, 112: 6.2, 113: 7.2, 114: 7.0 },
  9: { 3: 10.1, 4: 6.1, 5: 7.5, 6: 6.6, 7: 9.1, 8: 5.6, 9: 1.3, 10: 4.9, 11: 6.5, 12: 6.1, 13: 4.5, 14: 11.5, 15: 4.9, 16: 5.2, 17: 5.7, 19: 5.1, 20: 5.0, 21: 4.4, 22: 5.8, 23: 4.0, 24: 9.0, 25: 4.4, 26: 3.5, 27: 5.7, 28: 6.1, 29: 4.2, 30: 5.8, 31: 4.5, 32: 4.2, 33: 3.9, 34: 6.4, 35: 3.9, 37: 4.2, 38: 6.1, 39: 4.6, 40: 4.0, 41: 11.0, 42: 6.7, 43: 3.5, 44: 3.6, 45: 3.4, 46: 5.4, 47: 3.3, 48: 3.8, 49: 3.9, 50: 6.8, 51: 4.4, 52: 3.3, 53: 4.0, 54: 4.4, 55: 4.2, 56: 3.3, 57: 4.2, 58: 5.3, 59: 3.4, 60: 3.5, 61: 3.3, 62: 3.4, 63: 3.9, 64: 3.3, 65: 3.5, 66: 4.5, 68: 6.7, 69: 7.3, 70: 6.9, 71: 3.9, 72: 3.7, 73: 3.8, 74: 3.7, 75: 3.8, 76: 5.0, 77: 3.9, 78: 6.9, 79: 6.2, 80: 4.3, 81: 4.6, 82: 3.1, 83: 3.4, 84: 5.1, 85: 4.5, 86: 4.7, 87: 4.3, 88: 5.0, 89: 5.0, 90: 5.5, 91: 5.6, 92: 4.9, 93: 7.0, 94: 5.1, 95: 5.2, 96: 4.9, 97: 4.9, 98: 4.2, 99: 5.1, 100: 5.2, 101: 4.7, 102: 4.8, 103: 4.6, 104: 4.5, 105: 5.1, 106: 4.5, 107: 5.0, 108: 4.5, 109: 4.8, 110: 4.5, 111: 4.2, 112: 3.3, 113: 4.2 },
};

function qdcHeadAdd(rid: number | undefined, chapter: number): number {
  if (rid === undefined) return 0;
  const warp = QDC_WARP[rid];
  if (warp && (warp.all || warp.chapters?.[chapter])) return 0;
  return QDC_HEAD[rid]?.[chapter] ?? 0;
}
const surahTextCache = new Map<number, SurahVerse[]>();
const surahTextInflight = new Map<number, Promise<SurahVerse[] | null>>();
/* Phase 17 (١٠٠×): PERSISTENT local cache — surah texts and tafsir
   bodies survive app restarts in localStorage, so reopening a surah
   or a tafsir is instant from disk; a background revalidation then
   refreshes the stored copy silently (stale-while-revalidate).
   Nothing is ever invented locally: only real API responses are
   stored, and a corrupt/oversized entry is simply ignored. */
function lsRead(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function lsWrite(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* quota / private mode — the in-memory cache still works */
  }
}
/* ---------- Phase 44: one-time clean start per app version ----------
   The beta rule the user set («لما نخش علي اصدار جديد نخش علي
   نضافه»): every NEW app version starts on a clean slate. The
   guard key carries the current release tag — on the first boot
   whose stored guard is missing, the app wipes the saved usage
   prefs ONCE (the same clearPrefs as «مسح كل البيانات»), arms
   the guard, and never wipes again for this version: later boots
   keep everything the user accumulates (resume point, favorites,
   playlists, downloads) exactly as usual. Bump CLEAN_START_TAG
   with every release (it follows the APK versionName line).
   Storage failures fail SAFE (no wipe): a version whose guard
   cannot be read or written simply never auto-wipes. Pattern
   follows the APK's earlier quranify:v5-clean-start precedent. */
const CLEAN_START_TAG = "v0.3.2";
const CLEAN_START_GUARD_KEY = `quranify:${CLEAN_START_TAG}-clean-start`;
/* ---------- 0.3.0 Core: in-app update (optional — never forced) ----------
   The user asked to update from inside the app, strictly optional:
   the app checks the latest published GitHub release of
   seif0aa/quranify at most once every 24 hours (pref
   update:lastCheck), compares it SEMANTICALLY against the running
   version, and — only when a newer, non-ignored, non-snoozed
   release exists — shows ONE bottom sheet at the first open after
   it becomes available. No forced update, no blocking dialog, no
   nagging: after its first showing the sheet stays silent for that
   version until the 24-hour snooze ends or a newer version lands.
   Every failure (network, server, malformed response) is totally
   silent and never delays or breaks opening the app.
   APP_VERSION is the web layer's single source of truth for the
   running version and MUST be bumped together with CLEAN_START_TAG
   at every packaging (the v0.2.6/v0.2.7 lesson: the two markers
   always move together). Inside the APK, the shell's real
   versionName (bridge snapshot appVersion) wins when present.
   Prefs: update:lastCheck (ms epoch of the last attempt),
   update:latest (compact JSON of the last known release),
   update:seenVersion (version the sheet was last shown for),
   update:snoozeUntil (ms epoch; sheet silent until it passes),
   update:ignoredVersion (version ignored forever from Settings),
   update:autoCheck ("0" turns OFF the 0.3.2 foreground
   every-30-seconds check; absent/"1" = on, Saif's default).
   0.3.1 removed the in-app install path (Play Protect fix).
   0.3.2 RESTORES it at Saif's explicit request, with the risk
   stated to him first: «ثبّت من هنا» calls the shell's
   installUpdate bridge when it exists and the sheet shows the
   live download percentage streamed back over
   __quranifyUpdateEvent (with a getState() polling fallback);
   where no bridge exists (browser / hosted copy) the button
   still opens the official release asset's URL in the browser,
   and «افتح صفحة الإصدار» stays as the external alternative
   either way. */
const APP_VERSION = "0.3.2";
const UPDATE_REPO = "seif0aa/quranify";
const UPDATE_INTERVAL_MS = 24 * 60 * 60 * 1000;

type UpdateInfo = {
  /* Normalised version, no leading "v" (e.g. "0.3.0"). */
  version: string;
  /* The release tag exactly as published (e.g. "v0.3.0"). */
  tag: string;
  /* Raw release body (markdown) — cleaned at render time. */
  notes: string;
  /* The release page on GitHub. */
  pageUrl: string;
  /* The official APK asset, when the release carries one. */
  apkName: string | null;
  apkSize: number | null;
  apkUrl: string | null;
};

function normalizeVersion(raw: string): string {
  return raw.trim().replace(/^v/i, "").split(/[-+]/)[0] ?? "";
}
function versionParts(v: string): number[] {
  return normalizeVersion(v)
    .split(".")
    .map((p) => {
      const n = parseInt(p, 10);
      return Number.isFinite(n) ? n : 0;
    });
}
/* Semantic compare: > 0 when a is newer than b, < 0 when older. */
function compareVersions(a: string, b: string): number {
  const pa = versionParts(a);
  const pb = versionParts(b);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d > 0 ? 1 : -1;
  }
  return 0;
}
/* The shell's real versionName when the bridge snapshot carries
   one; null otherwise (browser / hosted copy). */
function shellAppVersion(): string | null {
  try {
    const v = window.QuranifyNative?.getState()?.appVersion;
    if (typeof v === "string" && v.trim()) {
      const n = normalizeVersion(v);
      return n ? n : null;
    }
  } catch {
    /* no shell — the constant rules */
  }
  return null;
}
function runningAppVersion(): string {
  return shellAppVersion() ?? APP_VERSION;
}
/* THE update check — one isolated seam (the test phase simulates
   the GitHub response at this boundary). A single lightweight GET
   of releases/latest with a 10s abort; ANY failure is "error" and
   silent by design.
   0.3.2: the check is CONDITIONAL — the ETag of the last 200
   response is kept in localStorage and sent back as
   If-None-Match, so an unchanged release answers a cheap 304
   (which GitHub does not count against the unauthenticated
   60/hour rate limit). That is what makes Saif's every-30-seconds
   foreground auto-check affordable: "not-modified" means the
   stored release stands and no state is touched. */
const UPDATE_ETAG_KEY = "quranify:update-etag";
type LatestReleaseResult =
  | { kind: "ok"; info: UpdateInfo }
  | { kind: "not-modified" }
  | { kind: "error" };
async function fetchLatestRelease(): Promise<LatestReleaseResult> {
  try {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 10000);
    let res: Response;
    try {
      const etag = lsRead(UPDATE_ETAG_KEY);
      res = await fetch(`https://api.github.com/repos/${UPDATE_REPO}/releases/latest`, {
        headers: {
          Accept: "application/vnd.github+json",
          ...(etag ? { "If-None-Match": etag } : {}),
        },
        signal: ctrl.signal,
      });
    } finally {
      window.clearTimeout(timer);
    }
    if (res.status === 304) return { kind: "not-modified" };
    if (!res.ok) return { kind: "error" };
    const newEtag = res.headers.get("etag");
    if (newEtag) lsWrite(UPDATE_ETAG_KEY, newEtag);
    const j: unknown = await res.json();
    if (typeof j !== "object" || j === null) return { kind: "error" };
    const o = j as Record<string, unknown>;
    const tag = typeof o.tag_name === "string" ? o.tag_name : "";
    const version = normalizeVersion(tag);
    if (!version) return { kind: "error" };
    const pageUrl =
      typeof o.html_url === "string" && o.html_url
        ? o.html_url
        : `https://github.com/${UPDATE_REPO}/releases`;
    const notes = typeof o.body === "string" ? o.body : "";
    let apkName: string | null = null;
    let apkSize: number | null = null;
    let apkUrl: string | null = null;
    if (Array.isArray(o.assets)) {
      for (const a of o.assets) {
        if (typeof a !== "object" || a === null) continue;
        const asset = a as Record<string, unknown>;
        const name = typeof asset.name === "string" ? asset.name : "";
        if (!name.toLowerCase().endsWith(".apk")) continue;
        apkName = name;
        apkSize = typeof asset.size === "number" ? asset.size : null;
        apkUrl =
          typeof asset.browser_download_url === "string" ? asset.browser_download_url : null;
        break;
      }
    }
    return {
      kind: "ok",
      info: { version, tag: tag || `v${version}`, notes, pageUrl, apkName, apkSize, apkUrl },
    };
  } catch {
    return { kind: "error" };
  }
}
/* Reads back the compact copy persisted in update:latest. */
function parseStoredUpdateInfo(raw: string | undefined): UpdateInfo | null {
  if (!raw) return null;
  try {
    const j: unknown = JSON.parse(raw);
    if (typeof j !== "object" || j === null) return null;
    const o = j as Record<string, unknown>;
    const version = typeof o.version === "string" ? normalizeVersion(o.version) : "";
    if (!version) return null;
    return {
      version,
      tag: typeof o.tag === "string" && o.tag ? o.tag : `v${version}`,
      notes: typeof o.notes === "string" ? o.notes : "",
      pageUrl: typeof o.pageUrl === "string" ? o.pageUrl : "",
      apkName: typeof o.apkName === "string" ? o.apkName : null,
      apkSize: typeof o.apkSize === "number" ? o.apkSize : null,
      apkUrl: typeof o.apkUrl === "string" ? o.apkUrl : null,
    };
  } catch {
    return null;
  }
}
/* Release notes → readable Arabic points: markdown decorations
   (heading marks, bold/italic, links, images, code ticks, raw HTML
   tags, bullet/number prefixes, separator lines) are stripped so
   the sheet shows clean lines, never raw markup. One line in, one
   clean point (or "" when the line carries no content) out — the
   single cleaner both the unified list and the 0.3.2 sectioned
   split below are built on. */
function cleanReleasePoint(rawLine: string): string {
  let line = rawLine.trim();
  if (!line || line.startsWith("<!--")) return "";
  line = line
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s*/, "")
    .replace(/^>\s*/, "")
    .replace(/^[-*+•]\s+/, "")
    .replace(/^\d+[.)]\s+/, "")
    .trim();
  if (!line || /^[-*_=~]{3,}$/.test(line)) return "";
  return line;
}
function releaseNotesToPoints(body: string): string[] {
  const points: string[] = [];
  for (const rawLine of body.split(/\r?\n/)) {
    const point = cleanReleasePoint(rawLine);
    if (!point) continue;
    points.push(point);
    if (points.length >= 60) break;
  }
  return points;
}
/* 0.3.2: when the published notes carry the «## إصلاحات» and
   «## مميزات جديدة» headings, split the points into the two
   sections Saif asked for. Returns null when NEITHER heading is
   present (e.g. the already-published 0.3.1 notes) — the sheet
   then falls back to the unified «إيه اللي اتغير» list. Points
   before the first recognised heading (an intro line) and under
   any other heading are dropped from the sections; a recognised
   heading switches the current section until the next one. */
function splitReleaseNotes(body: string): { fixes: string[]; features: string[] } | null {
  const fixes: string[] = [];
  const features: string[] = [];
  let current: string[] | null = null;
  let sawHeading = false;
  for (const rawLine of body.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (/^#{1,6}\s+/.test(trimmed)) {
      const heading = trimmed
        .replace(/^#{1,6}\s+/, "")
        .replace(/\*\*/g, "")
        .replace(/[`*_]/g, "")
        .trim();
      if (heading.includes("إصلاحات")) {
        current = fixes;
        sawHeading = true;
        continue;
      }
      if (heading.includes("مميزات")) {
        current = features;
        sawHeading = true;
        continue;
      }
      current = null;
      continue;
    }
    if (!current) continue;
    const point = cleanReleasePoint(rawLine);
    if (point && current.length < 60) current.push(point);
  }
  if (!sawHeading || (fixes.length === 0 && features.length === 0)) return null;
  return { fixes, features };
}
/* 0.3.2: one streamed installer event / polled state, parsed.
   The shell sends {"status":"downloading","received":N,
   "total":M,"percent":P} | {"status":"done"} | {"status":"error"}
   | {"status":"needs-permission"}. Anything malformed returns
   null and is ignored — the sheet simply keeps its last state. */
type UpdateDownloadState = {
  status: "idle" | "downloading" | "done" | "error" | "needs-permission";
  received: number;
  total: number;
  percent: number;
};
const UPDATE_DL_IDLE: UpdateDownloadState = {
  status: "idle",
  received: 0,
  total: 0,
  percent: 0,
};
function parseUpdateEvent(raw: string | null | undefined): UpdateDownloadState | null {
  if (!raw) return null;
  try {
    const j: unknown = JSON.parse(raw);
    if (typeof j !== "object" || j === null) return null;
    const o = j as Record<string, unknown>;
    const status = o.status;
    if (
      status !== "downloading" &&
      status !== "done" &&
      status !== "error" &&
      status !== "needs-permission"
    ) {
      return null;
    }
    const num = (v: unknown): number =>
      typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;
    const received = num(o.received);
    const total = num(o.total);
    let percent = num(o.percent);
    if (percent <= 0 && total > 0 && received > 0) {
      percent = Math.min(100, Math.round((received / total) * 100));
    }
    return { status, received, total, percent: Math.min(100, percent) };
  } catch {
    return null;
  }
}
function formatApkSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  const text = mb >= 10 ? String(Math.round(mb)) : String(Math.round(mb * 10) / 10);
  return `${toAr(text.replace(".", "٫"))} ميجابايت`;
}
function formatCheckTime(ts: number): string {
  try {
    return new Date(ts).toLocaleString("ar-EG", {
      day: "numeric",
      month: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}
function lsCachedSurah(n: number): SurahVerse[] | null {
  const raw = lsRead(`qcache:surah:${n}`);
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as SurahVerse[];
    if (Array.isArray(v) && v.length > 0 && typeof v[0]?.num === "number") return v;
  } catch {
    /* corrupt entry — refetch */
  }
  return null;
}
async function fetchSurahTextFresh(n: number): Promise<SurahVerse[] | null> {
  try {
    const verses: SurahVerse[] = [];
    let page = 1;
    let totalPages = 1;
    while (page <= totalPages && page <= 4) {
      const r = await fetch(
        `https://api.quran.com/api/v4/verses/by_chapter/${n}?words=true&word_fields=text_uthmani,position&per_page=300&page=${page}`,
      );
      if (!r.ok) throw new Error("quran.com http");
      const d = (await r.json()) as {
        pagination?: { total_pages?: number };
        verses?: {
          verse_number: number;
          words?: { char_type_name: string; text_uthmani?: string; translation?: { text?: string } }[];
        }[];
      };
      totalPages = d.pagination?.total_pages ?? 1;
      for (const v of d.verses ?? []) {
        const words = (v.words ?? [])
          .filter((w) => w.char_type_name === "word" && !!w.text_uthmani)
          .map((w) => ({ text: w.text_uthmani as string, gloss: w.translation?.text }));
        if (words.length > 0) verses.push({ num: v.verse_number, words });
      }
      page++;
    }
    if (verses.length > 0) return verses;
    throw new Error("quran.com empty");
  } catch {
    try {
      const r = await fetch(`https://api.alquran.cloud/v1/surah/${n}`);
      if (!r.ok) return null;
      const d = (await r.json()) as {
        data?: { ayahs?: { numberInSurah: number; text: string }[] };
      };
      const verses: SurahVerse[] = (d.data?.ayahs ?? [])
        .map((a, i) => {
          let words = a.text.replace(/\n/g, " ").trim().split(/\s+/).filter(Boolean);
          if (i === 0 && n !== 1 && n !== 9 && words.length > 4) words = words.slice(4);
          return { num: a.numberInSurah, words: words.map((t) => ({ text: t })) };
        })
        .filter((v) => v.words.length > 0);
      return verses.length > 0 ? verses : null;
    } catch {
      return null;
    }
  }
}
async function loadSurahText(n: number): Promise<SurahVerse[] | null> {
  const hit = surahTextCache.get(n);
  if (hit) return hit;
  const disk = lsCachedSurah(n);
  if (disk) {
    surahTextCache.set(n, disk);
    // Background revalidation: refresh the stored copy for next time
    // without ever blocking the reader on the network.
    void fetchSurahTextFresh(n).then((fresh) => {
      if (fresh && fresh.length > 0) {
        surahTextCache.set(n, fresh);
        lsWrite(`qcache:surah:${n}`, JSON.stringify(fresh));
      }
    });
    return disk;
  }
  const flying = surahTextInflight.get(n);
  if (flying) return flying;
  const job = (async (): Promise<SurahVerse[] | null> => {
    try {
      const verses = await fetchSurahTextFresh(n);
      if (verses && verses.length > 0) {
        surahTextCache.set(n, verses);
        lsWrite(`qcache:surah:${n}`, JSON.stringify(verses));
        return verses;
      }
      return null;
    } finally {
      surahTextInflight.delete(n);
    }
  })();
  surahTextInflight.set(n, job);
  return job;
}
const timingsCache = new Map<string, { list: VerseTiming[]; qdcDur: number } | null>();
async function loadVerseTimings(
  rid: number,
  chapter: number,
): Promise<{ list: VerseTiming[]; qdcDur: number } | null> {
  const key = `${rid}:${chapter}`;
  if (timingsCache.has(key)) return timingsCache.get(key) ?? null;
  try {
    const r = await fetch(
      `https://api.qurancdn.com/api/qdc/audio/reciters/${rid}/audio_files?chapter_id=${chapter}&segments=true`,
    );
    if (!r.ok) throw new Error("qdc http");
    const d = (await r.json()) as {
      audio_files?: {
        duration?: number;
        verse_timings?: {
          verse_key: string;
          timestamp_from: number;
          timestamp_to: number;
          segments?: number[][];
        }[];
      }[];
    };
    const af = d.audio_files?.[0];
    if (!af || typeof af.duration !== "number" || af.duration <= 0 || !af.verse_timings) {
      timingsCache.set(key, null);
      return null;
    }
    const list: VerseTiming[] = af.verse_timings
      .map((vt) => ({
        verse: Number(vt.verse_key.split(":")[1] ?? 0),
        from: vt.timestamp_from / 1000,
        to: vt.timestamp_to / 1000,
        segs: (vt.segments ?? [])
          .filter((s) => s.length >= 3)
          .map((s) => ({ pos: s[0] ?? 0, from: (s[1] ?? 0) / 1000, to: (s[2] ?? 0) / 1000 })),
      }))
      .filter((t) => t.verse > 0 && t.to > t.from);
    const out = { list, qdcDur: af.duration / 1000 };
    timingsCache.set(key, out);
    return out;
  } catch {
    timingsCache.set(key, null);
    return null;
  }
}
/* ---------- Phase 16: optional AI smart sync (user-supplied key) ----------
   Opt-in, off by default. When the user enables it AND supplies their
   own API key for an OpenAI-compatible speech-to-text endpoint
   (default gateway since 0.3.0 Phase 6: OmniRoute — an
   OpenAI-compatible gateway the user runs on their OWN machine,
   their computer on the same network or the phone itself — at its
   standard address http://localhost:20128/v1; the gateway must
   expose /audio/transcriptions through a speech-to-text provider
   connected behind it, and transcription quality is that provider's.
   Model whisper-large-v3, passed to the gateway as-is. The base URL
   stays editable, so any compatible gateway the user types works;
   a Groq URL saved by an older build is never rewritten silently —
   it keeps working as a manual URL, with a note in Settings), each
   played ayah's OWN
   audio file (the very file the Phase 9/15 engine is playing) is sent
   to {base}/audio/transcriptions with word timestamps. The model's
   heard words are then aligned onto the ayah's KNOWN Quran.com words
   (tolerant sequential matching after Arabic normalisation), so the
   saved timings always belong to the correct Quranic words — never to
   the model's raw transcript. Results persist in prefs as
   ai-align:{voice}:{surah}:{ayah} = CSV of word start seconds
   (relative to the ayah file) and take priority in the highlight.
   NO key is baked into the code; the user's key is stored only in
   prefs and sent only to the base URL the user entered. Any failure
   (bad key, quota, network, CORS) silently stops further attempts for
   the session and is reported only inside Settings — playback and the
   Phase 9 estimated spread are never affected. Ayah mode only:
   full-file reciters have no per-ayah file to transcribe. */
const AI_DEFAULT_BASE_URL = "http://localhost:20128/v1";
const AI_DEFAULT_MODEL = "whisper-large-v3";
/* Pre-Phase-6 default (Groq), recognised only so Settings can show
   the gentle migration note when a saved base URL is still this one.
   It is never used as a fallback any more. */
const AI_LEGACY_GROQ_URL = "https://api.groq.com/openai/v1";
const aiAlignKey = (voice: string, surah: number, ayah: number) =>
  `ai-align:${voice}:${surah}:${ayah}`;
/* Parse a saved ai-align value; valid only when it holds exactly one
   finite, non-decreasing start time per known word. */
function parseAiStarts(raw: string | undefined, count: number): number[] | null {
  if (!raw || count <= 0) return null;
  const parts = raw.split(",").map((s) => Number(s));
  if (parts.length !== count) return null;
  let prev = 0;
  for (const p of parts) {
    if (!Number.isFinite(p) || p < 0 || p < prev - 0.001) return null;
    prev = Math.max(prev, p);
  }
  return parts;
}
/* Arabic normalisation for tolerant matching: strip tashkeel and
   Quranic annotation marks, unify alef/hamza/ya/ta-marbuta forms. */
function normalizeArWord(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ـً-ٰٟۖ-ۭ]/g, "")
    .replace(/[آأإ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^ء-يa-z0-9]/g, "");
}
function levRatio(a: string, b: string): number {
  if (a === b) return 1;
  const la = a.length;
  const lb = b.length;
  if (la === 0 || lb === 0) return 0;
  let prevRow: number[] = Array.from({ length: lb + 1 }, (_, i) => i);
  for (let i = 1; i <= la; i++) {
    const row: number[] = [i];
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(
        (prevRow[j] ?? 0) + 1,
        (row[j - 1] ?? 0) + 1,
        (prevRow[j - 1] ?? 0) + cost,
      );
    }
    prevRow = row;
  }
  return 1 - (prevRow[lb] ?? Math.max(la, lb)) / Math.max(la, lb);
}
function aiWordsMatch(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a === b) return true;
  if (Math.min(a.length, b.length) >= 3 && (a.startsWith(b) || b.startsWith(a))) return true;
  return levRatio(a, b) >= (Math.max(a.length, b.length) <= 4 ? 0.75 : 0.62);
}
/* Sequential tolerant alignment of the model's heard words onto the
   ayah's known words. Heard words that match nothing (e.g. a basmala
   the reciter speaks before ayah 1, which is not part of the known
   word list) are skipped by the lookahead scan; known words with no
   heard match get interpolated starts between their matched
   neighbours. Returns null when too little matched to trust. */
function alignHeardWords(
  knownRaw: string[],
  heard: { w: string; start: number }[],
  dur: number,
): number[] | null {
  const known = knownRaw.map(normalizeArWord);
  const n = known.length;
  if (n === 0 || heard.length === 0) return null;
  const starts: (number | null)[] = new Array<number | null>(n).fill(null);
  let j = 0;
  let matched = 0;
  for (let i = 0; i < n; i++) {
    const kw = known[i] ?? "";
    if (!kw) continue;
    const limit = Math.min(heard.length, j + 8);
    let best = -1;
    let bestScore = 0;
    for (let jj = j; jj < limit; jj++) {
      const hw = heard[jj];
      if (!hw || !aiWordsMatch(kw, hw.w)) continue;
      const sc = levRatio(kw, hw.w) + (hw.w === kw ? 0.5 : 0);
      if (sc > bestScore) {
        bestScore = sc;
        best = jj;
      }
    }
    if (best >= 0) {
      starts[i] = heard[best]?.start ?? null;
      j = best + 1;
      matched++;
    }
  }
  if (matched < Math.max(2, Math.ceil(n * 0.4))) return null;
  const end = dur > 0 ? dur : (heard[heard.length - 1]?.start ?? 0) + 0.6;
  const out: number[] = new Array<number>(n).fill(0);
  let prevIdx = -1;
  let prevT = 0;
  for (let i = 0; i <= n; i++) {
    const t = i < n ? starts[i] : end;
    if (t == null && i < n) continue;
    const curT = t ?? end;
    const span = Math.max(1, i - prevIdx);
    for (let k = prevIdx + 1; k < i; k++) {
      out[k] = prevT + ((curT - prevT) * (k - prevIdx)) / span;
    }
    if (i < n) {
      out[i] = curT;
      prevIdx = i;
      prevT = curT;
    }
  }
  for (let i = 0; i < n; i++) {
    const v = Math.min(Math.max(out[i] ?? 0, 0), end);
    out[i] = i > 0 ? Math.max(v, out[i - 1] ?? 0) : v;
  }
  return out;
}
/* One transcription round-trip. Throws on transport/HTTP failure (the
   caller stops the session quietly); returns null when the service
   answered but its words could not be aligned trustworthily (only
   that ayah is skipped). Sends ONLY the ayah's audio file plus the
   standard transcription fields — nothing else leaves the device. */
async function fetchAiStarts(
  cfg: { base: string; key: string; model: string },
  audioUrl: string,
  knownWords: string[],
  dur: number,
): Promise<number[] | null> {
  const audioRes = await fetch(audioUrl);
  if (!audioRes.ok) throw new Error(`audio-http-${audioRes.status}`);
  const blob = await audioRes.blob();
  const fd = new FormData();
  fd.append("file", blob, "ayah.mp3");
  fd.append("model", cfg.model);
  fd.append("language", "ar");
  fd.append("response_format", "verbose_json");
  fd.append("timestamp_granularities[]", "word");
  const res = await fetch(`${cfg.base.replace(/\/+$/, "")}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.key}` },
    body: fd,
  });
  if (!res.ok) throw new Error(`http-${res.status}`);
  const json = (await res.json()) as { words?: { word?: string; start?: number }[] };
  const heard = (json.words ?? [])
    .filter((w) => typeof w.start === "number")
    .map((w) => ({ w: normalizeArWord(w.word ?? ""), start: w.start as number }))
    .filter((h) => h.w.length > 0);
  return alignHeardWords(knownWords, heard, dur);
}
/* A one-second silent WAV built in memory — used ONLY by the
   Settings connection test (0.3.0 Phase 6) to probe a gateway's
   transcription endpoint for real when that gateway does not
   implement /models. Carries no user data: pure silence. */
function silentWavBlob(): Blob {
  const rate = 16000;
  const n = rate; // 1 second of samples
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const wstr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i));
  };
  wstr(0, "RIFF");
  v.setUint32(4, 36 + n * 2, true);
  wstr(8, "WAVE");
  wstr(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  wstr(36, "data");
  v.setUint32(40, n * 2, true);
  /* Samples stay zero — silence. */
  return new Blob([buf], { type: "audio/wav" });
}
/* Quran.com API v4 tafsir resource ids (verified live against
   resources/tafsirs?language=ar): الميسّر 16 · ابن كثير 14 ·
   السعدي 91 · الطبري 15 — all four are the real Arabic books. */
const TAFSIR_API_ID: Record<TafsirSourceId, number> = {
  muyassar: 16,
  ibnkathir: 14,
  saadi: 91,
  tabari: 15,
};
const tafsirCache = new Map<string, string>();

/* ---------- Phase 17: REAL offline downloads (IndexedDB blobs) ----------
   Downloading a surah fetches its actual audio files (per-ayah files
   for ayah-mode voices, the full-surah file otherwise) and stores the
   BLOBS in IndexedDB. The engine prefers a stored blob (via an
   in-memory remote→blob URL map filled when a track starts) and
   falls back to the network URL transparently. The manifest lives in
   prefs as off:<voice>:<surah> = "<bytes>:<fileCount>". If IndexedDB
   is unavailable the download reports failure honestly — nothing is
   ever marked downloaded that was not actually stored. */
const OFF_DB = "quran-offline-v1";
function offDbOpen(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null);
      const req = indexedDB.open(OFF_DB, 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore("files");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}
async function offPut(url: string, blob: Blob): Promise<boolean> {
  const db = await offDbOpen();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction("files", "readwrite");
      tx.objectStore("files").put(blob, url);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}
async function offGet(url: string): Promise<Blob | null> {
  const db = await offDbOpen();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const req = db.transaction("files", "readonly").objectStore("files").get(url);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}
async function offDelete(url: string): Promise<void> {
  const db = await offDbOpen();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction("files", "readwrite");
      tx.objectStore("files").delete(url);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
/* All remote URLs that make up one track's audio, in play order. */
function trackFileUrls(t: Track): string[] {
  if (t.ayahSrc) {
    const n = SURAH_AYAH_COUNT[t.surahNum] ?? 0;
    return Array.from({ length: n }, (_, i) => ayahFileUrl(t.ayahSrc as AyahSource, t.surahNum, i + 1));
  }
  return [t.src];
}
const offKeyOf = (voice: string, surah: number) => `off:${voice}:${surah}`;
/* A manifest counts as a real download only with a positive byte
   total — deletion writes "0:0" (the prefs API has no delete-one),
   which every consumer treats as absent. */
function offManifestPresent(
  get: (k: string) => string | undefined,
  voice: string,
  surah: number,
): boolean {
  const v = get(offKeyOf(voice, surah));
  if (!v) return false;
  const b = Number(v.split(":")[0]);
  return Number.isFinite(b) && b > 0;
}

/* ---------- Phase 17: Ayah of the Day ----------
   A curated list of well-known, source-verifiable ayah references
   (surah:ayah only — the TEXT always comes live from Quran.com via
   loadSurahText, never from this file). The pick is a deterministic
   daily seed: same ayah all day, a new one tomorrow. */
const DAILY_AYAHS: [number, number][] = [
  [2, 152], [2, 255], [2, 286], [3, 139], [3, 160], [13, 28], [14, 7],
  [17, 82], [18, 10], [20, 114], [21, 87], [29, 69], [30, 21], [36, 58],
  [39, 53], [40, 60], [55, 13], [65, 3], [67, 1], [94, 5], [94, 6],
  [112, 1], [2, 185], [12, 87], [15, 99], [16, 97], [23, 118], [25, 74],
  [33, 41], [48, 4], [59, 22], [76, 25],
];
function dayKeyOf(d = new Date()): string {
  const p = (x: number) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function dailyAyahRef(): [number, number] {
  const now = new Date();
  const seed =
    now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
  return DAILY_AYAHS[seed % DAILY_AYAHS.length] ?? [13, 28];
}

/* Phase 34: MixSlider — the one slider used everywhere (ambient
   levels, master volume, player volume, sync calibration, mushaf
   pages). A drawn control, not a native range input: the native
   input's thumb rendered stranded at the top of a fat pill because
   the base layer's min-height stretched its box (the user's
   screenshot: «فيه جزء فاضي تحت ومزنوقة فوق»). Here the geometry is
   explicit — a 26px touch lane, a 6px track centred in it, a gold
   fill anchored to the `dir` start side, and a 16px thumb centred
   exactly on the fill's end — identical in every browser, with full
   keyboard support (arrows / Home / End / PageUp / PageDown). */
function MixSlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  onCommit,
  ariaLabel,
  dir = "rtl",
}: {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (v: number) => void;
  onCommit?: (v: number) => void;
  ariaLabel: string;
  dir?: "ltr" | "rtl";
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const clampStep = (raw: number) => {
    const stepped = Math.round(raw / step) * step;
    return Math.min(max, Math.max(min, Number(stepped.toFixed(4))));
  };
  const fromClientX = (clientX: number) => {
    const el = ref.current;
    if (!el) return value;
    const r = el.getBoundingClientRect();
    let ratio = r.width > 0 ? (clientX - r.left) / r.width : 0;
    if (dir === "rtl") ratio = 1 - ratio;
    return clampStep(min + Math.min(1, Math.max(0, ratio)) * (max - min));
  };
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Number(value.toFixed(4))}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        onChange(fromClientX(e.clientX));
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) onChange(fromClientX(e.clientX));
      }}
      onPointerUp={(e) => {
        if (!draggingRef.current) return;
        draggingRef.current = false;
        onCommit?.(fromClientX(e.clientX));
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      onKeyDown={(e) => {
        const inc = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
        const dec = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
        let v: number | null = null;
        if (e.key === inc || e.key === "ArrowUp") v = clampStep(value + step);
        else if (e.key === dec || e.key === "ArrowDown") v = clampStep(value - step);
        else if (e.key === "Home") v = min;
        else if (e.key === "End") v = max;
        else if (e.key === "PageUp") v = clampStep(value + step * 10);
        else if (e.key === "PageDown") v = clampStep(value - step * 10);
        if (v !== null) {
          e.preventDefault();
          onChange(v);
          onCommit?.(v);
        }
      }}
      className="hit44 relative h-[26px] w-full min-w-0 flex-1 cursor-pointer touch-none select-none rounded-full"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-[#262B36]"
      />
      <span
        aria-hidden
        className="absolute top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-[#D8B98A]"
        style={{ width: `${pct}%`, ...(dir === "rtl" ? { right: 0 } : { left: 0 }) }}
      />
      <span
        aria-hidden
        className="absolute top-1/2 h-[16px] w-[16px] -translate-y-1/2 rounded-full bg-white shadow-[0_1px_6px_rgba(0,0,0,0.6)] ring-1 ring-black/20"
        style={
          dir === "rtl"
            ? { right: `calc(${pct}% - 8px)` }
            : { left: `calc(${pct}% - 8px)` }
        }
      />
    </div>
  );
}

/* Phase 38: ToggleSwitch — the ONE switch used everywhere (player
   settings sheet, app Settings, prayer alert, ambient master). The
   old hand-rolled switches were 46×26 buttons whose knob was pinned
   at top-[3px] with logical `start` positioning; the base layer's
   min-height: 2rem stretched every one of them to 32px tall, so the
   knob rendered squeezed at the top with dead space below — the
   exact defect the user circled in «إعدادات المشغّل», the same root
   cause as the Phase 34 sliders. Here the geometry is explicit and
   identical to the Phase 34/35 master switch the user accepted: a
   50×30 track (`.ctrl-fixed` exempts it from the min-height floor),
   a 24px knob vertically centred by construction (3px inset), and
   travel as an explicit LTR transform so RTL can never mirror or
   offset it. Gold track when on, calm dark glass when off. */
function ToggleSwitch({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      dir="ltr"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`ctrl-fixed relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors duration-200 ${
        checked ? "bg-[#D8B98A]" : "bg-[#262B36]"
      }`}
    >
      <span
        aria-hidden
        className="absolute left-0 top-[3px] h-[24px] w-[24px] rounded-full bg-white shadow transition-transform duration-200"
        style={{ transform: checked ? "translateX(23px)" : "translateX(3px)" }}
      />
    </button>
  );
}

/* ---------- Phase 46: «سلامة النسخة» — signing-certificate check ----------
   The official SHA-256 fingerprint of Quranify's release signing
   certificate. This is a PUBLIC value (it identifies the official
   key; it is not the key) and is published with every release so
   anyone can verify their copy. The Android shell (0.2.8+)
   exposes the fingerprint of the copy actually running through
   the bridge snapshot (getState().certSha256); the About screen
   compares the two and warns loudly on a mismatch, because a
   re-signed copy is by definition a modified, unofficial one. In
   a plain browser / the hosted copy there is no shell value, and
   the section quietly says the fingerprint appears inside the
   Android app instead of erroring. */
const OFFICIAL_CERT_SHA256 =
  "ea0c98604883e0b14966dc2d244eb237168aff6ff7e7b994257d7b3f90e38c41";

function CertSafetySection() {
  const readCert = (): string | null => {
    try {
      const v = window.QuranifyNative?.getState()?.certSha256;
      return typeof v === "string" && v.trim() ? v.trim().toLowerCase() : null;
    } catch {
      return null;
    }
  };
  const [cert, setCert] = useState<string | null>(readCert);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    /* The shell may augment the snapshot after first paint; re-read
       whenever the bridge announces itself or the state changes. */
    const refresh = () => setCert(readCert());
    window.addEventListener("quranify:native-ready", refresh);
    window.addEventListener("quranify:state", refresh);
    refresh();
    return () => {
      window.removeEventListener("quranify:native-ready", refresh);
      window.removeEventListener("quranify:state", refresh);
    };
  }, []);
  const matches = cert !== null && cert === OFFICIAL_CERT_SHA256;
  const copyOfficial = async () => {
    const ok = await copyTextToClipboard(OFFICIAL_CERT_SHA256);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };
  return (
    <div className="mt-4 border-t border-[#242833] pt-3">
      <h3 className="text-[12.5px] font-bold">سلامة النسخة</h3>
      {cert !== null &&
        (matches ? (
          <p className="mt-2 inline-block rounded-full border border-[#3ECF7A]/50 bg-[#3ECF7A]/10 px-3 py-1 text-[11.5px] font-bold text-[#3ECF7A]">
            نسخة رسمية ✓
          </p>
        ) : (
          <p
            role="alert"
            className="mt-2 rounded-[12px] border border-[#E5534B]/60 bg-[#E5534B]/10 px-3 py-2 text-[12px] font-bold leading-relaxed text-[#FF8A80]"
          >
            هذه النسخة غير رسمية — قد تكون معدّلة وخطيرة، حمّل النسخة الرسمية
          </p>
        ))}
      <dl className="mt-2 space-y-2 text-[12px]">
        <div>
          <dt className="text-[#8F95A6]">بصمة شهادة التوقيع</dt>
          <dd className="mt-0.5">
            {cert !== null ? (
              <span dir="ltr" className="block break-all text-left font-mono text-[11.5px] leading-relaxed text-[#F4F5F8]">
                {cert}
              </span>
            ) : (
              <span className="text-[#A9B0C0]">تظهر داخل تطبيق الأندرويد</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-[#8F95A6]">البصمة الرسمية</dt>
          <dd className="mt-0.5">
            <button
              type="button"
              aria-label="نسخ البصمة الرسمية لشهادة التوقيع"
              onClick={copyOfficial}
              className="block w-full text-left"
            >
              <span dir="ltr" className="block break-all font-mono text-[11.5px] leading-relaxed text-[#D8B98A]">
                {OFFICIAL_CERT_SHA256}
              </span>
              <span className="mt-0.5 block text-[10.5px] text-[#8F95A6]">
                {copied ? "تم النسخ ✓" : "اضغط للنسخ وقارنها ببصمة نسختك"}
              </span>
            </button>
          </dd>
        </div>
      </dl>
      <p className="mt-3 rounded-[12px] border border-[#D8B98A]/40 bg-[#1B1E27] px-3 py-2 text-[11.5px] font-bold leading-relaxed">
        حمّل Quranify من صفحة الإصدارات الرسمية على GitHub فقط؛ أي نسخة من مصدر آخر قد تكون معدّلة.
      </p>
    </div>
  );
}

/* ---------- Background-sounds library (Phase 8 UI · Phase 10 audio) ----------
   Each sound is a REAL field recording from Wikimedia Commons
   (sources + licenses in DATA-PLAN.md), loudness-normalized when its
   loop was built, so `max` — the gain ceiling at slider 100 — sits in
   a narrow band; the sparser recordings (fire crackle, dawn chorus)
   get a little more headroom. `src` is the owned loop asset, fetched
   lazily on the sound's first activation.
   Phase 31: every recording was re-auditioned against fresh Commons
   candidates (channels / sample rate / loudness range / stereo width
   / spectral detail + spectrogram reads — details in DATA-PLAN.md).
   Four were REPLACED with clearly better recordings, all now true
   stereo at 160k with longer loops: rain (96kHz stereo archive rain
   on a tiled roof), ocean (real wave-by-wave surf instead of a flat
   processed bed), birds (wide stereo dawn chorus), thunder (48k
   stereo light rain with genuinely distant thunder). Four were KEPT
   after the comparison — campfire, night crickets, pine-forest wind
   and the close-up stream were still the best recordings available
   for their job — and their loops were rebuilt through the same
   pipeline (5s wrap crossfade, −20 LUFS, higher bitrate).
   Phase 34 (user: «شيل صوت العصافير وحط صوت طيور الليل»): the dawn
   chorus is REMOVED and four calm night sounds are added through the
   same audition + loop pipeline — tawny owl hoots, a nightingale
   singing at night, a night frog chorus and a forest waterfall —
   taking the library from 8 to 11 sounds. Sources in DATA-PLAN.md.
   Phase 36 (user: «شيل صوت الضفدع»): the frog chorus is REMOVED at
   the user's request — the library is back to 10 sounds. A stale
   "frogs" key inside a previously saved mix is harmless: levels
   are only ever read for ids present in AMBIENT_SOUNDS. */
type AmbDef = {
  id: string;
  label: string;
  desc: string;
  img: string;
  src: string;
  max: number;
  Icon: typeof RainIcon;
};
const AMBIENT_SOUNDS: AmbDef[] = [
  { id: "rain", label: "مطر", desc: "مطر على سطح قرميدي", img: ambRainImg, src: ambRainSrc, max: 0.8, Icon: RainIcon },
  { id: "fire", label: "نار وحطب", desc: "طقطقة حطب دافئة", img: ambFireImg, src: ambFireSrc, max: 1.0, Icon: FlameIcon },
  { id: "crickets", label: "صراصير الليل", desc: "صراصير ليل في غابة", img: ambCricketsImg, src: ambCricketsSrc, max: 0.85, Icon: CricketsIcon },
  { id: "owl", label: "بومة الليل", desc: "نعيق بومة في سكون الليل", img: ambOwlImg, src: ambOwlSrc, max: 0.9, Icon: OwlIcon },
  { id: "nightingale", label: "عندليب الليل", desc: "شدو عندليب يغرّد في الليل", img: ambNightingaleImg, src: ambNightingaleSrc, max: 0.8, Icon: NightingaleIcon },
  { id: "ocean", label: "أمواج البحر", desc: "موج يتكسّر على الشاطئ", img: ambOceanImg, src: ambOceanSrc, max: 0.85, Icon: WavesIcon },
  { id: "wind", label: "رياح", desc: "ريح في غابة صنوبر", img: ambWindImg, src: ambWindSrc, max: 0.8, Icon: WindIcon },
  { id: "thunder", label: "رعد بعيد", desc: "مطر خفيف ورعد بعيد", img: ambThunderImg, src: ambThunderSrc, max: 0.9, Icon: ThunderIcon },
  { id: "river", label: "نهر جارٍ", desc: "مياه جدول تجري بهدوء", img: ambRiverImg, src: ambRiverSrc, max: 0.8, Icon: RiverIcon },
  { id: "falls", label: "شلال هادئ", desc: "مياه شلال في غابة خضراء", img: ambFallsImg, src: ambFallsSrc, max: 0.8, Icon: FallsIcon },
];

/* Phase 31: one-tap preset mixes — pure level recipes over the same
   eight recordings (nothing new to load, no new prefs: applying one
   just sets the session's levels + active set + master, exactly
   like tapping the cards by hand; saving stays the user's own
   «حفظ المزيج» step). */
const AMBIENT_PRESETS: { id: string; label: string; desc: string; levels: Record<string, number> }[] = [
  { id: "rainy-night", label: "ليلة مطيرة", desc: "مطر ورعد بعيد وصراصير ليل", levels: { rain: 55, thunder: 30, crickets: 25 } },
  { id: "night-voices", label: "أصوات الليل", desc: "بومة وعندليب وصراصير ليل", levels: { owl: 45, nightingale: 30, crickets: 25 } },
  { id: "fireside", label: "جلسة نار", desc: "طقطقة حطب ومطر خفيف", levels: { fire: 60, rain: 20 } },
  { id: "seashore", label: "شاطئ هادئ", desc: "أمواج تتكسّر ونسيم بحر", levels: { ocean: 55, wind: 25 } },
  { id: "falls-side", label: "جانب الشلال", desc: "شلال ومياه جدول جارية", levels: { falls: 50, river: 25 } },
  { id: "deep-focus", label: "تركيز عميق", desc: "مطر ثابت ومياه جارية", levels: { rain: 45, river: 35 } },
];

/* =====================================================================
   Phase 54 (0.3.0 Phase 3 — Composition Patterns): components lifted
   OUT of the App() monolith as pure moves. Every component below
   renders byte-identical DOM to the inline JSX it replaced (same
   classes, aria labels, texts and handlers, now arriving as props);
   no hook moved, no hook order or dependency changed, and the
   Phase 53 memoised rows / stable dispatchers are untouched. App()
   keeps ALL state and logic — these are presentational compositions:
   shared primitives (BottomSheet, SectionHeader, HomeNavCard,
   HomeEntryTile) plus per-surface bars and sheets (RadioStrip,
   PlayerBackdropLayer, the two mini-player bars, BottomNav, the
   three playlist sheets, ToastNote) fed by small local prop shapes
   instead of the old thousand-line closure over App's scope.
   ===================================================================== */

type NarrationState = {
  storyId: string;
  ep: number;
  para: number;
  status: "speaking" | "paused";
  rate: number;
  /* 0.3.0: "audio" = the bundled recorded narration (primary);
     "tts" = device speech synthesis, entered ONLY as the labelled
     fallback when a recording is missing or fails to play. */
  mode: "audio" | "tts";
  /* Audio mode only: playback position / duration in seconds, driven
     by the story <audio> element's own events (real playback only). */
  pos: number;
  dur: number;
};

type RadioStatus = "idle" | "loading" | "playing" | "error";

type PlTarget = { id: string; title: string; count: number; custom: boolean };

/* Section header primitive — was the `sectionHeader` closure inside
   App(), rebuilt on every render; now one module-level component
   (Phase 52 preview .sec-head styling, unchanged). */
function SectionHeader({ title, onAll }: { title: string; onAll?: () => void }) {
  return (
    <div className="mb-3 flex items-baseline justify-between">
      <h2 className="text-[18px] font-semibold text-[#F5F0E6]">{title}</h2>
      {onAll && (
        <button
          type="button"
          aria-label={`عرض الكل — ${title}`}
          onClick={onAll}
          className="px-1 py-1 text-[12.5px] font-medium text-[#D8B98A]"
        >
          عرض الكل
        </button>
      )}
    </div>
  );
}

/* Live-radio strip — visible on every screen while the radio is on,
   so it can always be paused/stopped. Pure presentation: the radio
   engine and its state stay in App(). */
function RadioStrip({
  status,
  onToggle,
  onClose,
}: {
  status: RadioStatus;
  onToggle: () => void;
  onClose: () => void;
}) {
  return (
    <div className="relative z-30 shrink-0 px-3 pt-safe">
      <div className="glass-bar mt-2 flex items-center gap-2.5 rounded-[14px] border border-[#D8B98A]/35 bg-[#101218] px-3 py-2">
        <span className="text-[#D8B98A]">
          <RadioIcon size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-[12px] font-bold leading-tight">
            {RADIO_STATION}
            {status === "playing" && (
              <span className="amb-eq text-[#E5534B]" aria-hidden>
                <i />
                <i />
                <i />
              </span>
            )}
          </span>
          <span className="block text-[10px] leading-tight text-[#8F95A6]" role="status">
            {status === "loading"
              ? "جارٍ الاتصال بالبث…"
              : status === "error"
                ? "تعذّر الاتصال بالبث — تحقق من الإنترنت"
                : `${RADIO_SUB} · مباشر الآن`}
          </span>
        </span>
        <button
          type="button"
          aria-label={status === "error" ? "إعادة محاولة تشغيل راديو القرآن" : "إيقاف راديو القرآن مؤقتاً"}
          onClick={onToggle}
          className="play-btn flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full transition-transform active:scale-95"
        >
          {status === "loading" ? (
            <span aria-hidden className="h-[14px] w-[14px] animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : status === "error" ? (
            <ResetIcon size={15} />
          ) : (
            <PauseIcon size={14} />
          )}
        </button>
        <button
          type="button"
          aria-label="إغلاق راديو القرآن"
          onClick={onClose}
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border border-[#2A2F3C] text-[#C9CEDC] transition-transform active:scale-95"
        >
          <ClearIcon size={13} />
        </button>
      </div>
    </div>
  );
}

/* One layer of the full player's living backdrop (Phase 40 + 41):
   a surah-tinted gradient field whose three blurred colour blobs
   drift slowly (.amb-field in theme.css) under a readability veil.
   The stack itself (order, keys, cross-fade) stays in App().
   0.3.1 (Saif): when `colors` arrives — the dominant colours
   extracted from THIS surah's actual cover image — the fields
   take them (deep tone included); without it the layer falls
   back to the hand tables above. `motion` false freezes the
   drift (.amb-paused): the Center's «خلفية المشغّل المتحركة»
   switch off returns the static backdrop. The centre cover
   itself is never touched by any of this — it stays still. */
function PlayerBackdropLayer({
  surahNum,
  colors,
  motion,
}: {
  surahNum: number;
  colors?: CoverColorSet;
  motion: boolean;
}) {
  const tint = colors?.a ?? coverTint(surahNum);
  const pal = coverPalette(surahNum);
  const accent = colors?.b ?? coverPalette(surahNum + 3).from;
  return (
    <div
      aria-hidden
      className="bg-layer-in pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${colors?.deep ?? pal.to} 0%, #05060A 80%)`,
      }}
    >
      <div
        className={motion ? "amb-field" : "amb-field amb-paused"}
        style={
          {
            "--amb-a": tint,
            "--amb-b": accent,
            "--amb-c": colors?.c ?? pal.mid,
          } as CSSProperties
        }
      >
        <span className="amb-blob amb-blob-a" />
        <span className="amb-blob amb-blob-b" />
        <span className="amb-blob amb-blob-c" />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            /* 0.3.2 Code Review: veil lightened with the stronger
               fields — readability kept (darkest at the transport
               rows), the colour now genuinely shows through. */
            "linear-gradient(180deg, rgba(5,6,10,0.34) 0%, rgba(5,6,10,0.12) 34%, rgba(5,6,10,0.48) 78%, rgba(5,6,10,0.72) 100%)",
        }}
      />
    </div>
  );
}

/* Home navigation card primitive — the full-width glass row with a
   gold-tinted icon medallion and a trailing chevron (prayer-times
   and khatma cards). The middle text block arrives as children. */
function HomeNavCard({
  label,
  onClick,
  icon,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex w-full items-center gap-3 px-4 py-3.5 text-start transition-transform active:scale-[0.99] ${className ?? ""}`}
    >
      <span className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-[#D8B98A]/15 text-[#D8B98A]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
      <span className="shrink-0 text-[#8F95A6]">
        <ChevronIcon />
      </span>
    </button>
  );
}

/* Home entry tile primitive — 0.3.0 Phase 4: no longer a standalone
   card; it is a half-width ROW inside the Home utility group (azkar /
   tasbih side by side, split by a hairline), with a small gold icon
   medallion. */
function HomeEntryTile({
  label,
  onClick,
  icon,
  title,
  sub,
  className,
}: {
  label: string;
  onClick: () => void;
  icon: ReactNode;
  title: string;
  sub: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex items-center gap-2.5 px-4 py-3.5 text-start transition-transform active:scale-[0.99] ${className ?? ""}`}
    >
      <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#D8B98A]/15 text-[#D8B98A]">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[12.5px] font-bold leading-snug">{title}</span>
        <span className="block text-[9.5px] leading-snug text-[#8F95A6]">{sub}</span>
      </span>
    </button>
  );
}

/* Mini player, narration mode (Phase 12): while a tale is being
   narrated the bar drives the tale engine, not the recitation.
   0.3.0: the engine is the recorded narration (audio mode, real
   position/duration); device TTS shows only as the labelled
   fallback. Presentation only — state and engine stay in App(). */
function NarrationMiniBar({
  narration,
  story,
  ep,
  pct,
  onOpen,
  onStep,
  onTogglePause,
  onStop,
  slim,
}: {
  narration: NarrationState;
  story: (typeof STORIES)[number];
  ep: StoryEpisode;
  pct: number;
  onOpen: () => void;
  onStep: (dir: 1 | -1) => void;
  onTogglePause: () => void;
  onStop: () => void;
  /* 0.3.1 (cust:dockSize): same slim treatment as the recitation
     mini bar — 40px cover, tighter padding; play keeps 38px. */
  slim: boolean;
}) {
  return (
    <>
      <div className={`flex items-center px-3 ${slim ? "gap-2.5 py-1.5" : "gap-3 py-2.5"}`}>
        <button
          type="button"
          aria-label={`فتح قصة ${story.title} — الحلقة ${toAr(narration.ep + 1)}`}
          onClick={onOpen}
          className={`flex min-w-0 flex-1 items-center text-start ${slim ? "gap-2.5" : "gap-3"}`}
        >
          <span className={`block shrink-0 overflow-hidden border border-[#273245] ${slim ? "h-[40px] w-[40px] rounded-[8px]" : "h-[44px] w-[44px] rounded-[9px]"}`}>
            <StoryCover kind={story.art} />
          </span>
          <span className="min-w-0 flex-1">
            <span className={`block clamp-2 font-bold leading-snug ${slim ? "text-[13px]" : "text-[13.5px]"}`}>
              الحلقة {toAr(narration.ep + 1)} — {story.title}
            </span>
            <span className={`block clamp-2 leading-snug text-[#8F95A6] ${slim ? "text-[11px]" : "text-[11.5px]"}`}>
              {narration.mode === "audio" ? (
                <>
                  {ep.title} · رواية صوتية مسجّلة · {fmtTime(narration.pos)} / {fmtTime(narration.dur)}
                </>
              ) : (
                <>
                  {ep.title} · نطق الجهاز — وضع احتياطي ·{" "}
                  {narration.status === "speaking" ? "تُروى الآن" : "إيقاف مؤقت"} · فقرة{" "}
                  {toAr(narration.para + 1)} من {toAr(ep.paras.length)}
                </>
              )}
            </span>
          </span>
        </button>
        <button
          type="button"
          aria-label="الفقرة السابقة"
          onClick={() => onStep(-1)}
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[#8F95A6]"
        >
          <PrevIcon />
        </button>
        <button
          type="button"
          aria-label={narration.status === "speaking" ? "إيقاف التشغيل مؤقتاً" : "استئناف التشغيل"}
          aria-pressed={narration.status === "speaking"}
          onClick={onTogglePause}
          className={`flex shrink-0 items-center justify-center play-btn rounded-full ${slim ? "h-[38px] w-[38px]" : "h-[42px] w-[42px]"}`}
        >
          {narration.status === "speaking" ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
        </button>
        <button
          type="button"
          aria-label="الفقرة التالية"
          onClick={() => onStep(1)}
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[#8F95A6]"
        >
          <NextIcon />
        </button>
        <button
          type="button"
          aria-label="إيقاف الحكاية"
          onClick={onStop}
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[#8F95A6]"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <rect x="5" y="5" width="14" height="14" rx="2.5" />
          </svg>
        </button>
      </div>
      <div className={`${slim ? "h-[2px]" : "h-[3px]"} bg-[#262B36]`} aria-hidden>
        <div
          className="h-full bg-[linear-gradient(90deg,#B8935A,#D8B98A)] transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </>
  );
}

/* Mini player, recitation mode: cover thumb, favourite heart,
   restart / play-pause / next and the thin progress line. The audio
   engine, queue and every value stay in App(); this bar only draws
   them and forwards the taps. */
function RecitationMiniBar({
  track,
  surahName,
  sleepLeft,
  sleepEndOfSurah,
  progress,
  duration,
  ayahMode,
  verseIdx,
  ayahCount,
  isFav,
  playing,
  progressPct,
  onOpen,
  onToggleFav,
  onRestart,
  onTogglePlay,
  onNext,
  slim,
}: {
  track: Track;
  surahName: string;
  sleepLeft: number | null;
  sleepEndOfSurah: boolean;
  progress: number;
  duration: number;
  ayahMode: boolean;
  verseIdx: number;
  ayahCount: number;
  isFav: boolean;
  playing: boolean;
  progressPct: number;
  onOpen: () => void;
  onToggleFav: () => void;
  onRestart: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  /* 0.3.1 (cust:dockSize): slim = 40px cover + tighter padding
     (row ≈56px instead of ≈64px); the play/pause button keeps
     its full 38px and every side button its 34px, so touch
     comfort and the swipe-gesture row are untouched. */
  slim: boolean;
}) {
  return (
    <>
      <div className={`flex items-center px-3 ${slim ? "gap-2.5 py-1.5" : "gap-3 py-2.5"}`}>
        <button
          type="button"
          aria-label={`فتح المشغّل الكامل — ${track.title}`}
          onClick={onOpen}
          className={`flex min-w-0 flex-1 items-center text-start ${slim ? "gap-2.5" : "gap-3"}`}
        >
          {/* Phase 15: mini-player thumb = the surah's cover too */}
          <span className={`block shrink-0 overflow-hidden border border-[#273245] ${slim ? "h-[40px] w-[40px] rounded-[8px]" : "h-[44px] w-[44px] rounded-[9px]"}`}>
            <SurahCover surahNum={track.surahNum} name={surahName} variant="thumb" />
          </span>
          <span className="min-w-0 flex-1">
            <span className={`block clamp-2 font-bold leading-snug ${slim ? "text-[13px]" : "text-[13.5px]"}`}>{track.title}</span>
            {(sleepLeft !== null || sleepEndOfSurah) && (
              <span className="block clamp-2 text-[10px] font-bold leading-snug text-[#D8B98A]">
                مؤقّت النوم: {sleepLeft !== null ? `يتبقّى ${fmtTime(sleepLeft)}` : "عند نهاية السورة"}
              </span>
            )}
            <span className={`block clamp-2 leading-snug text-[#8F95A6] ${slim ? "text-[11px]" : "text-[11.5px]"}`}>
              {track.sub} · {fmtTime(Math.floor(progress))} /{" "}
              {duration > 0
                ? fmtTime(Math.floor(duration))
                : ayahMode
                  ? `آية ${toAr(verseIdx + 1)} من ${toAr(ayahCount)}`
                  : "…"}
            </span>
          </span>
        </button>
        <button
          type="button"
          aria-label={isFav ? `إزالة سورة ${surahName} من المفضلة` : `إضافة سورة ${surahName} إلى المفضلة`}
          aria-pressed={isFav}
          onClick={onToggleFav}
          className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full transition-transform active:scale-90 ${
            isFav ? "text-[#D8B98A]" : "text-[#8F95A6]"
          }`}
        >
          <HeartIcon size={16} filled={isFav} />
        </button>
        <button
          type="button"
          aria-label="إعادة من البداية"
          onClick={onRestart}
          className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-[#8F95A6]"
        >
          <PrevIcon />
        </button>
        <button
          type="button"
          aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
          aria-pressed={playing}
          onClick={onTogglePlay}
          className="flex h-[38px] w-[38px] items-center justify-center play-btn rounded-full"
        >
          {playing ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
        </button>
        <button
          type="button"
          aria-label="التلاوة التالية"
          onClick={onNext}
          className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-[#8F95A6]"
        >
          <NextIcon />
        </button>
      </div>
      <div className={`${slim ? "h-[2px]" : "h-[3px]"} bg-[#262B36]`} aria-hidden>
        <div
          className="h-full bg-[linear-gradient(90deg,#B8935A,#D8B98A)] transition-[width] duration-500"
          style={{ width: `${Math.round(progressPct)}%` }}
        />
      </div>
    </>
  );
}

/* Bottom navigation (Phase 52 preview dock styling): five entries,
   the active one marked by a small gold dot under its label. Tab
   routing itself stays in App() behind onSelect. 0.3.0 Phase 4: the
   nav no longer carries its own bar chrome — it is the lower half
   of the ONE unified glass dock (mini player + nav, a single
   .glass-dock surface split by one hairline when the mini player
   sits above it, `divided`). */
function BottomNav({
  activeTab,
  recitersEntry,
  onSelect,
  divided,
  showLabels,
  order,
  slim,
}: {
  activeTab: "home" | "reciters" | "playlists" | "settings";
  recitersEntry: "reciters" | "search";
  onSelect: (id: string) => void;
  divided: boolean;
  /* 0.3.0 Customization Center: the user may hide the tab labels
     (icons only) and reorder the tabs. Routing is by id either
     way, so both are pure presentation. */
  showLabels: boolean;
  order: string[];
  /* 0.3.1 (cust:dockSize): slim trims the bar's vertical padding
     and the tab buttons' inner spacing — content height ≈59px
     instead of ≈74px — while every tab's touch target stays
     ≥44px tall (min-h-[44px]) and icon/label/dot are unchanged
     in legibility. */
  slim: boolean;
}) {
  const activeId =
    activeTab === "home"
      ? "home"
      : activeTab === "playlists"
        ? "playlists"
        : activeTab === "settings"
          ? "settings"
          : recitersEntry === "search"
            ? "search"
            : "reciters";
  const orderedTabs = [...TABS].sort((a, b) => {
    const ia = order.indexOf(a.id);
    const ib = order.indexOf(b.id);
    return (ia === -1 ? 100 + TABS.indexOf(a) : ia) - (ib === -1 ? 100 + TABS.indexOf(b) : ib);
  });
  return (
    <nav aria-label="التنقل الرئيسي" className={`${divided ? "border-t border-white/[0.055] " : ""}px-2.5 ${slim ? "py-[5px]" : "py-[9px]"}`}>
      <ul className="flex items-stretch justify-between">
        {orderedTabs.map((t) => {
          const active = t.id === activeId;
          return (
            <li key={t.id} className="flex-1">
              <button
                type="button"
                aria-label={t.label}
                aria-current={active ? "page" : undefined}
                onClick={() => onSelect(t.id)}
                className={`flex w-full flex-col items-center justify-center rounded-[12px] px-1 ${
                  slim ? "min-h-[44px] gap-[2px] py-1" : "min-h-[48px] gap-[3px] py-1.5"
                } ${active ? "text-[#D8B98A]" : "text-[#F5F0E6]/40"}`}
              >
                <t.Icon size={slim ? 20 : 21} />
                {showLabels && (
                  <span className="whitespace-nowrap text-[10.5px] font-semibold leading-tight">{t.label}</span>
                )}
                {/* Phase 52: the preview's active mark — a
                    small gold dot under the label, no pill. */}
                <span aria-hidden className={`h-1 w-1 rounded-full ${active ? "bg-[#D8B98A]" : "bg-transparent"}`} />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ---------- 0.3.1: sheet drag-to-dismiss (Saif) ----------
   «خلي القوائم دي اقدر اسحبها لتحت ذي المشغل بتاع القرآن كده» —
   every bottom sheet in the app now pulls down to close with the
   same feel as the full player's own pull-down (Phase 20): the
   panel follows the finger, the backdrop dims progressively,
   releasing past ~100px (or with a decisive downward flick)
   slides it away and closes; anything less springs back.
   The drag starts from the sheet's handle/header zone ALWAYS,
   and from the sheet body ONLY when the body is already at its
   very top (scrollTop = 0) and the pull is decisively downward —
   so a list inside a sheet keeps its natural scrolling in both
   directions and is never intercepted mid-scroll. The × button
   and the backdrop tap keep closing exactly as before.
   One switch rules it everywhere: «سحب الأوراق لأسفل للإغلاق»
   (setting:sheetDrag, default ON — Saif's ask) in the
   Customization Center; App publishes it through this context so
   the shared BottomSheet and the player's own sheet agree. */
const SheetDragContext = createContext(true);

type SheetDragState = {
  pointerId: number;
  fromZone: boolean;
  startX: number;
  startY: number;
  dy: number;
  locked: boolean;
  dead: boolean;
  lastY: number;
  lastT: number;
  velocity: number;
};

function useSheetDragDismiss(enabled: boolean, onClose: () => void, active = true) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLButtonElement | null>(null);
  const dragRef = useRef<SheetDragState | null>(null);
  const suppressRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const applyDrag = (dy: number) => {
    const panel = panelRef.current;
    if (panel) {
      panel.style.transition = "none";
      panel.style.transform = `translateY(${dy > 0 ? dy : dy * 0.25}px)`;
    }
    const bd = backdropRef.current;
    if (bd) {
      bd.style.transition = "none";
      bd.style.opacity = String(Math.max(0.08, 1 - Math.max(0, dy) / 480));
    }
  };
  const snapBack = () => {
    const panel = panelRef.current;
    if (panel) {
      panel.style.transition = "transform 260ms cubic-bezier(0.22, 0.9, 0.3, 1)";
      panel.style.transform = "";
      window.setTimeout(() => {
        if (panel) panel.style.transition = "";
      }, 280);
    }
    const bd = backdropRef.current;
    if (bd) {
      bd.style.transition = "opacity 260ms ease";
      bd.style.opacity = "";
      window.setTimeout(() => {
        if (bd) bd.style.transition = "";
      }, 280);
    }
  };
  const dismiss = () => {
    const panel = panelRef.current;
    if (panel) {
      panel.style.transition = "transform 230ms cubic-bezier(0.32, 0.72, 0.35, 1)";
      panel.style.transform = "translateY(105%)";
    }
    const bd = backdropRef.current;
    if (bd) {
      bd.style.transition = "opacity 230ms ease";
      bd.style.opacity = "0";
    }
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => onCloseRef.current(), 225);
  };
  const settle = (dy: number, velocity: number) => {
    if (dy > 100 || (dy > 44 && velocity > 0.55)) dismiss();
    else snapBack();
  };
  const sampleVelocity = (d: SheetDragState, y: number) => {
    const now = performance.now();
    const dt = now - d.lastT;
    if (dt > 0) {
      d.velocity = 0.65 * d.velocity + 0.35 * ((y - d.lastY) / dt);
      d.lastY = y;
      d.lastT = now;
    }
  };
  const beginDrag = (pointerId: number, fromZone: boolean, x: number, y: number, dead: boolean): SheetDragState => {
    const d: SheetDragState = {
      pointerId,
      fromZone,
      startX: x,
      startY: y,
      dy: 0,
      locked: false,
      dead,
      lastY: y,
      lastT: performance.now(),
      velocity: 0,
    };
    dragRef.current = d;
    return d;
  };
  const finishDrag = (d: SheetDragState, cancelled: boolean) => {
    if (dragRef.current === d) dragRef.current = null;
    if (!d.locked) return;
    if (cancelled) {
      snapBack();
      return;
    }
    /* A completed drag must not let the trailing synthetic click
       land on whatever sits under the finger (the × in the header
       zone, a row in the list) — same rule as the player's engine. */
    suppressRef.current = true;
    window.setTimeout(() => {
      suppressRef.current = false;
    }, 400);
    settle(d.dy, d.velocity);
  };
  /* True when the gesture began inside a nested scroller that can
     still scroll up (e.g. the update sheet's notes box): the sheet
     drag then stays out of the way for the whole gesture. */
  const startedInScrolledInner = (target: EventTarget | null): boolean => {
    const panel = panelRef.current;
    let el = target as HTMLElement | null;
    while (el && panel && el !== panel) {
      if (el.scrollTop > 0) return true;
      el = el.parentElement;
    }
    return false;
  };
  const swallowClick = (e: ReactMouseEvent) => {
    if (suppressRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressRef.current = false;
    }
  };

  /* The handle/header zone: pointer events, exactly the player's
     conventions — 8px direction lock, pointer capture, upward
     pulls resisted at ¼. The zone carries touch-none styling, so
     a touch drag here never turns into panel scrolling. */
  const zoneProps = {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!enabledRef.current || dragRef.current) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      beginDrag(e.pointerId, true, e.clientX, e.clientY, false);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d || !d.fromZone || e.pointerId !== d.pointerId) return;
      const dy = e.clientY - d.startY;
      sampleVelocity(d, e.clientY);
      d.dy = dy;
      if (!d.locked) {
        if (Math.abs(dy) < 8) return;
        d.locked = true;
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          /* capture is a nicety, not a requirement */
        }
      }
      applyDrag(dy);
    },
    onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d || !d.fromZone || e.pointerId !== d.pointerId) return;
      finishDrag(d, false);
    },
    onPointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d || !d.fromZone || e.pointerId !== d.pointerId) return;
      finishDrag(d, true);
    },
    onClickCapture: swallowClick,
  };

  /* The sheet body: MOUSE drags only through pointer events (a
     mouse has no native-scroll takeover). Touch drags from the
     body go through the raw touch listeners below — with touch,
     the browser claims the gesture for scrolling and fires
     pointercancel, so pointer events can never win it back. Both
     paths share the lock rule: panel at its top + a decisive
     downward pull, anything else is scrolling and stays native. */
  const bodyProps = {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!enabledRef.current || dragRef.current) return;
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      beginDrag(e.pointerId, false, e.clientX, e.clientY, startedInScrolledInner(e.target));
    },
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d || d.fromZone || e.pointerId !== d.pointerId) return;
      const dy = e.clientY - d.startY;
      const dx = e.clientX - d.startX;
      sampleVelocity(d, e.clientY);
      d.dy = dy;
      if (!d.locked) {
        if (d.dead) return;
        const panel = panelRef.current;
        if (panel && panel.scrollTop > 0) {
          d.dead = true;
          return;
        }
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
          d.dead = true;
          return;
        }
        if (dy < 8) {
          if (dy < -8) d.dead = true;
          return;
        }
        d.locked = true;
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          /* capture is a nicety, not a requirement */
        }
      }
      applyDrag(dy);
    },
    onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d || d.fromZone || e.pointerId !== d.pointerId) return;
      finishDrag(d, false);
    },
    onPointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d || d.fromZone || e.pointerId !== d.pointerId) return;
      finishDrag(d, true);
    },
    onClickCapture: swallowClick,
  };

  /* Touch path for the body (non-passive move listener, attached
     natively): claims the gesture only at the panel's top with a
     decisive downward pull; the first claiming move preventDefaults
     so no scroll ever starts, and every other gesture is left
     completely untouched for native scrolling. */
  useEffect(() => {
    if (!active) return;
    const panel = panelRef.current;
    if (!panel) return;
    let t: {
      startX: number;
      startY: number;
      dy: number;
      locked: boolean;
      dead: boolean;
      lastY: number;
      lastT: number;
      velocity: number;
    } | null = null;
    const onStart = (e: TouchEvent) => {
      if (!enabledRef.current || dragRef.current || t) return;
      const touch = e.touches[0];
      if (!touch) return;
      t = {
        startX: touch.clientX,
        startY: touch.clientY,
        dy: 0,
        locked: false,
        dead: startedInScrolledInner(e.target),
        lastY: touch.clientY,
        lastT: performance.now(),
        velocity: 0,
      };
    };
    const onMove = (e: TouchEvent) => {
      if (!t) return;
      const touch = e.touches[0];
      if (!touch) return;
      const dy = touch.clientY - t.startY;
      const dx = touch.clientX - t.startX;
      const now = performance.now();
      const dt = now - t.lastT;
      if (dt > 0) {
        t.velocity = 0.65 * t.velocity + 0.35 * ((touch.clientY - t.lastY) / dt);
        t.lastY = touch.clientY;
        t.lastT = now;
      }
      t.dy = dy;
      if (!t.locked) {
        if (t.dead) return;
        if (panel.scrollTop > 0) {
          t.dead = true;
          return;
        }
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
          t.dead = true;
          return;
        }
        if (dy < 8) {
          if (dy < -8) t.dead = true;
          return;
        }
        t.locked = true;
      }
      e.preventDefault();
      applyDrag(dy);
    };
    const makeEnd = (cancelled: boolean) => () => {
      if (!t) return;
      const done = t;
      t = null;
      if (!done.locked) return;
      if (cancelled) {
        snapBack();
        return;
      }
      suppressRef.current = true;
      window.setTimeout(() => {
        suppressRef.current = false;
      }, 400);
      settle(done.dy, done.velocity);
    };
    const onEnd = makeEnd(false);
    const onCancel = makeEnd(true);
    panel.addEventListener("touchstart", onStart, { passive: true });
    panel.addEventListener("touchmove", onMove, { passive: false });
    panel.addEventListener("touchend", onEnd);
    panel.addEventListener("touchcancel", onCancel);
    return () => {
      panel.removeEventListener("touchstart", onStart);
      panel.removeEventListener("touchmove", onMove);
      panel.removeEventListener("touchend", onEnd);
      panel.removeEventListener("touchcancel", onCancel);
    };
    // applyDrag / snapBack / settle only touch refs and timers, so
    // the first-render closures stay correct for the panel's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(
    () => () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    },
    [],
  );

  return { panelRef, backdropRef, zoneProps, bodyProps };
}

/* Bottom-sheet shell primitive — the shared frame of every sheet in
   the app: dim backdrop (tap to close), the sheet panel with its
   drag handle. `scrollable` adds the picker's tall-list behaviour. */
function BottomSheet({
  role,
  ariaLabel,
  closeLabel,
  onClose,
  scrollable,
  children,
}: {
  role: "dialog" | "alertdialog";
  ariaLabel: string;
  closeLabel: string;
  onClose: () => void;
  scrollable?: boolean;
  children: ReactNode;
}) {
  /* 0.3.1: pull-down-to-close, ruled by the Center's
     «سحب الأوراق لأسفل للإغلاق» switch (SheetDragContext). */
  const dragEnabled = useContext(SheetDragContext);
  const drag = useSheetDragDismiss(dragEnabled, onClose);
  return (
    <div className="absolute inset-0 z-50" role={role} aria-modal="true" aria-label={ariaLabel}>
      <button
        ref={drag.backdropRef}
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/60"
      />
      <div
        ref={drag.panelRef}
        {...drag.bodyProps}
        className={
          scrollable
            ? "anim-sheet no-scrollbar absolute inset-x-0 bottom-0 max-h-[84%] overflow-y-auto rounded-t-[20px] border-t border-[#2A2F3C] bg-[#101218] px-5 pb-safe"
            : "anim-sheet absolute inset-x-0 bottom-0 rounded-t-[20px] border-t border-[#2A2F3C] bg-[#101218] px-5 pb-safe"
        }
      >
        <div {...drag.zoneProps} className={dragEnabled ? "cursor-grab touch-none active:cursor-grabbing" : undefined}>
          <div className="flex justify-center pb-1 pt-2.5">
            <span aria-hidden className="block h-[5px] w-[44px] rounded-full bg-white/20" />
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

/* Phase 22: add-to-playlist picker sheet. Which target already holds
   the surah and what a pick does stay in App() (existsIn / onPick). */
function PlPickerSheet({
  picker,
  targets,
  existsIn,
  onPick,
  onCreateNew,
  onClose,
}: {
  picker: PlItem;
  targets: PlTarget[];
  existsIn: (targetId: string) => boolean;
  onPick: (target: PlTarget) => void;
  onCreateNew: () => void;
  onClose: () => void;
}) {
  return (
    <BottomSheet
      role="dialog"
      ariaLabel={`إضافة سورة ${SURAH_NAMES[picker.s] ?? picker.s} إلى قائمة تشغيل`}
      closeLabel="إغلاق منتقي القوائم"
      onClose={onClose}
      scrollable
    >
      <div className="mb-2 mt-2.5 flex items-center justify-between">
        <h3 className="min-w-0 clamp-2 text-[14.5px] font-bold">
          إضافة «سورة {SURAH_NAMES[picker.s] ?? picker.s}» — {picker.r}
        </h3>
        <button
          type="button"
          aria-label="إغلاق منتقي القوائم"
          onClick={onClose}
          className="ctrl-fixed relative flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#1B1E27] text-[#8F95A6]"
        >
          <ClearIcon size={13} />
        </button>
      </div>
      <div className="space-y-2 pb-5">
        {targets.map((t) => {
          const exists = existsIn(t.id);
          return (
            <button
              key={t.id}
              type="button"
              aria-label={
                exists
                  ? `سورة ${SURAH_NAMES[picker.s] ?? picker.s} موجودة أصلاً في قائمة ${t.title}`
                  : `إضافة إلى قائمة ${t.title}`
              }
              onClick={() => onPick(t)}
              className="flex w-full items-center gap-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-3 text-start"
            >
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="clamp-2 text-[13px] font-bold leading-snug">{t.title}</span>
                  {t.custom && (
                    <span className="shrink-0 rounded-full border border-[#D8B98A]/50 bg-[#D8B98A]/10 px-2 py-px text-[9px] font-bold text-[#D8B98A]">
                      قائمتك
                    </span>
                  )}
                </span>
                <span className="block text-[10.5px] text-[#8F95A6]">{toAr(t.count)} {t.count === 1 ? "سورة" : "سور"}</span>
              </span>
              {exists ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#3ECF7A]">
                  <CheckIcon />
                  موجودة أصلاً
                </span>
              ) : (
                <span className="shrink-0 text-[#D8B98A]">
                  <PlusIcon />
                </span>
              )}
            </button>
          );
        })}
        <button
          type="button"
          aria-label="إنشاء قائمة جديدة وإضافة السورة لها"
          onClick={onCreateNew}
          className="flex w-full items-center gap-3 rounded-[14px] border border-dashed border-[#D8B98A]/50 bg-[#D8B98A]/5 p-3 text-start"
        >
          <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#D8B98A] text-[#221806]">
            <PlusIcon size={14} />
          </span>
          <span className="text-[13px] font-bold text-[#E9CE9C]">قائمة جديدة…</span>
        </button>
        <p className="px-1 pt-1 text-[10.5px] leading-relaxed text-[#8F95A6]">
          قائمة المفضلة لا تظهر هنا — هي تتحدث تلقائياً من القلوب.
        </p>
      </div>
    </BottomSheet>
  );
}

/* Phase 22: create / rename playlist form sheet. The draft name,
   cover choice and validation error are App() state arriving as
   props; submit/cancel semantics stay in App(). */
function PlFormSheet({
  mode,
  name,
  error,
  cover,
  onNameChange,
  onCoverChange,
  onSubmit,
  onClose,
}: {
  mode: "create" | "rename";
  name: string;
  error: string | null;
  cover: number | null;
  onNameChange: (value: string) => void;
  onCoverChange: (value: number | null) => void;
  onSubmit: () => void;
  onClose: () => void;
}) {
  return (
    <BottomSheet
      role="dialog"
      ariaLabel={mode === "create" ? "إنشاء قائمة تشغيل جديدة" : "إعادة تسمية القائمة"}
      closeLabel="إلغاء"
      onClose={onClose}
    >
      <h3 className="mb-3 mt-2.5 text-[14.5px] font-bold">
        {mode === "create" ? "قائمة تشغيل جديدة" : "إعادة تسمية القائمة"}
      </h3>
      <label className="block text-[11px] font-bold text-[#C9CEDC]" htmlFor="pl-name-input">
        اسم القائمة
      </label>
      <input
        id="pl-name-input"
        type="text"
        value={name}
        maxLength={60}
        autoFocus
        onChange={(e) => onNameChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSubmit();
        }}
        placeholder="مثال: ورد الصباح"
        aria-label="اسم القائمة"
        className="mt-1.5 w-full rounded-[12px] border border-[#2A2F3C] bg-[#14161D] px-3 py-2.5 text-[13.5px] text-[#F4F5F8] placeholder:text-[#5C6373] focus:border-[#D8B98A]/60 focus:outline-none"
      />
      {error && (
        <p role="alert" className="mt-1.5 text-[11px] font-medium text-[#F08A8A]">
          {error}
        </p>
      )}
      {mode === "create" && (
        <>
          <p className="mt-4 text-[11px] font-bold text-[#C9CEDC]">غلاف من صور السور (اختياري)</p>
          <div className="no-scrollbar -mx-1 mt-2 flex gap-2 overflow-x-auto px-1 pb-1">
            <button
              type="button"
              aria-label="بدون غلاف"
              aria-pressed={cover === null}
              onClick={() => onCoverChange(null)}
              className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[12px] border text-[10px] font-bold ${
                cover === null
                  ? "border-[#D8B98A] bg-[#D8B98A]/15 text-[#E9CE9C]"
                  : "border-[#2A2F3C] bg-[#14161D] text-[#8F95A6]"
              }`}
            >
              بدون
            </button>
            {[2, 12, 18, 36, 55, 56, 67, 97, 112].map((n) =>
              SURAH_IMAGES[n] ? (
                <button
                  key={n}
                  type="button"
                  aria-label={`غلاف سورة ${SURAH_NAMES[n] ?? n}`}
                  aria-pressed={cover === n}
                  onClick={() => onCoverChange(n)}
                  className={`h-[52px] w-[52px] shrink-0 overflow-hidden rounded-[12px] border-2 ${
                    cover === n ? "border-[#D8B98A]" : "border-transparent"
                  }`}
                >
                  <img decoding="async" src={SURAH_IMAGES[n]} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              ) : null,
            )}
          </div>
        </>
      )}
      <div className="mb-5 mt-4 flex gap-2">
        <button
          type="button"
          aria-label={mode === "create" ? "إنشاء القائمة" : "حفظ الاسم الجديد"}
          onClick={onSubmit}
          className="flex-1 rounded-full bg-[#D8B98A] px-4 py-2.5 text-[12.5px] font-bold text-[#221806]"
        >
          {mode === "create" ? "إنشاء القائمة" : "حفظ"}
        </button>
        <button
          type="button"
          aria-label="إلغاء"
          onClick={onClose}
          className="rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-5 py-2.5 text-[12.5px] font-bold"
        >
          إلغاء
        </button>
      </div>
    </BottomSheet>
  );
}

/* 0.3.2 Code Review addendum: a user playlist tile's context menu
   as a proper bottom sheet (فتح / إعادة تسمية / حذف). It replaces
   the old absolutely-positioned dropdown that floated over the
   neighbouring tiles and clipped at the screen edge (Saif's
   annotated screenshot) — a sheet can neither overlap the grid
   nor be cut off. */
function PlTileMenuSheet({
  title,
  countLabel,
  onOpen,
  onRename,
  onDelete,
  onClose,
}: {
  title: string;
  countLabel: string;
  onOpen: () => void;
  onRename: () => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  return (
    <BottomSheet
      role="dialog"
      ariaLabel={`خيارات قائمة ${title}`}
      closeLabel="إغلاق خيارات القائمة"
      onClose={onClose}
    >
      <h3 className="mt-3 text-[15px] font-bold">{title}</h3>
      <p className="mt-1 text-[12px] text-[#8F95A6]">{countLabel} · قائمتك</p>
      <div className="mb-5 mt-4 space-y-2">
        <button
          type="button"
          aria-label={`فتح قائمة ${title}`}
          onClick={onOpen}
          className="block w-full rounded-full bg-[#D8B98A] px-4 py-3 text-[13px] font-bold text-[#221806]"
        >
          فتح القائمة
        </button>
        <button
          type="button"
          aria-label={`إعادة تسمية قائمة ${title}`}
          onClick={onRename}
          className="block w-full rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-4 py-3 text-[13px] font-bold"
        >
          إعادة التسمية
        </button>
        <button
          type="button"
          aria-label={`حذف قائمة ${title}`}
          onClick={onDelete}
          className="block w-full rounded-full border border-[#5A2E35] bg-[#2A161B] px-4 py-3 text-[13px] font-bold text-[#F08A8A]"
        >
          حذف القائمة
        </button>
      </div>
    </BottomSheet>
  );
}

/* Phase 22: delete playlist confirmation sheet. The consequence
   copy differs for the user's own playlists vs built-ins; the
   delete itself stays in App() behind onConfirm. */
function PlDeleteSheet({
  title,
  isCustom,
  itemCount,
  onConfirm,
  onCancel,
}: {
  title: string;
  isCustom: boolean;
  itemCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <BottomSheet
      role="alertdialog"
      ariaLabel={`تأكيد حذف قائمة ${title}`}
      closeLabel="إلغاء الحذف"
      onClose={onCancel}
    >
      <h3 className="mt-3 text-[15px] font-bold">حذف «{title}»؟</h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-[#8F95A6]">
        {isCustom
          ? `هتتحذف القائمة بكل عناصرها (${toAr(itemCount)}) ولا يمكن التراجع — السور نفسها وتنزيلاتك مش هتتأثر.`
          : "هتختفي القائمة الجاهزة دي من القوائم، وتقدر ترجعها في أي وقت من زر «استعادة القوائم الجاهزة المحذوفة» في تبويب قوائم التشغيل — السور نفسها وتنزيلاتك مش هتتأثر."}
      </p>
      <div className="mb-5 mt-4 flex gap-2">
        <button
          type="button"
          aria-label={`تأكيد حذف قائمة ${title}`}
          onClick={onConfirm}
          className="flex-1 rounded-full bg-[#B3402F] px-4 py-2.5 text-[12.5px] font-bold text-white"
        >
          حذف القائمة
        </button>
        <button
          type="button"
          aria-label="إلغاء الحذف"
          onClick={onCancel}
          className="rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-5 py-2.5 text-[12.5px] font-bold"
        >
          إلغاء
        </button>
      </div>
    </BottomSheet>
  );
}

/* 0.3.0 Core: the update sheet — the approved shape (title +
   version, «إيه اللي اتغير» scrolling INSIDE the sheet, a
   download card, the action buttons) built on the app's own
   BottomSheet in Quranify's identity (dark + gold + glass).
   Fully optional: backdrop tap / back closes it, nothing in the
   app is ever blocked behind it.
   0.3.2: the notes area is much taller (the full changelog is
   readable inside the sheet), split into «إصلاحات» / «مميزات
   جديدة» sections when the published notes carry those
   headings; «ثبّت من هنا» installs through the shell bridge
   with a big live percentage while it downloads; and the
   snooze option is bright with a soft white glow so it reads
   clearly at the bottom of the sheet. */
function UpdateSheet({
  info,
  download,
  canInstallInApp,
  onInstall,
  onOpenPage,
  onSnooze,
  onClose,
}: {
  info: UpdateInfo;
  download: UpdateDownloadState;
  canInstallInApp: boolean;
  onInstall: () => void;
  onOpenPage: () => void;
  onSnooze: () => void;
  onClose: () => void;
}) {
  const sections = splitReleaseNotes(info.notes);
  const points = sections ? [] : releaseNotesToPoints(info.notes);
  const downloading = download.status === "downloading";
  const dlTotal = download.total > 0 ? download.total : (info.apkSize ?? 0);
  const dlPercent =
    download.percent > 0
      ? Math.round(download.percent)
      : dlTotal > 0 && download.received > 0
        ? Math.min(100, Math.round((download.received / dlTotal) * 100))
        : 0;
  const renderPoints = (list: string[]) => (
    <ul className="space-y-1.5">
      {list.map((p, i) => (
        <li key={i} className="flex gap-2 text-[12px] leading-relaxed text-[#C9CEDC]">
          <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#D8B98A]" />
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <BottomSheet
      role="dialog"
      ariaLabel="يوجد تحديث جديد"
      closeLabel="إغلاق ورقة التحديث"
      onClose={onClose}
    >
      <div className="pb-5 pt-2">
        <div className="flex items-center gap-3">
          <img
            src={appIcon}
            alt=""
            className="h-11 w-11 shrink-0 rounded-[12px] border border-[#2A2F3C]"
          />
          <div className="min-w-0">
            <h3 className="text-[16px] font-extrabold leading-snug">يوجد تحديث جديد</h3>
            <p className="mt-0.5 text-[12px] text-[#8F95A6]">
              الإصدار {toAr(info.version)} — اختياري تماماً، والتطبيق شغال زي ما هو من غيره
            </p>
          </div>
        </div>

        <h4 className="mt-4 text-[12.5px] font-bold text-[#D8B98A]">إيه اللي اتغير</h4>
        <div className="no-scrollbar mt-2 max-h-[46vh] overflow-y-auto rounded-[12px] border border-[#242833] bg-[#14161D] px-3 py-2.5">
          {sections ? (
            <div className="space-y-3.5">
              {sections.fixes.length > 0 && (
                <div>
                  <h5 className="mb-1.5 text-[12px] font-extrabold text-[#D8B98A]">إصلاحات</h5>
                  {renderPoints(sections.fixes)}
                </div>
              )}
              {sections.features.length > 0 && (
                <div>
                  <h5 className="mb-1.5 text-[12px] font-extrabold text-[#D8B98A]">مميزات جديدة</h5>
                  {renderPoints(sections.features)}
                </div>
              )}
            </div>
          ) : points.length > 0 ? (
            renderPoints(points)
          ) : (
            <p className="text-[12px] leading-relaxed text-[#8F95A6]">
              ملاحظات الإصدار بالتفصيل في صفحة الإصدار على GitHub.
            </p>
          )}
        </div>

        {downloading || download.status === "done" ? (
          <div
            role="status"
            aria-label={`جارٍ تنزيل التحديث — تم ${toAr(dlPercent)} بالمئة`}
            className="mt-3 rounded-[14px] border border-[#D8B98A]/40 bg-[#1B1E27] px-4 py-3.5"
          >
            <div className="flex items-end justify-between gap-3">
              <p className="text-[12px] font-bold text-[#C9CEDC]">
                {download.status === "done" ? "اكتمل التنزيل" : "جارٍ تنزيل التحديث…"}
              </p>
              <p
                className="text-[48px] font-extrabold leading-none text-[#F3D9A4]"
                style={{ textShadow: "0 0 18px rgba(216,185,138,0.45)" }}
              >
                {toAr(dlPercent)}٪
              </p>
            </div>
            <div
              dir="ltr"
              className="mt-3 h-2 overflow-hidden rounded-full bg-[#242833]"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={dlPercent}
            >
              <div
                className="h-full rounded-full bg-[#D8B98A] transition-[width] duration-300"
                style={{ width: `${dlPercent}%` }}
              />
            </div>
            <p className="mt-2 text-[11.5px] text-[#8F95A6]">
              {download.status === "done"
                ? "تم التنزيل — جارٍ فتح المثبّت…"
                : dlTotal > 0
                  ? `تم تنزيل ${formatApkSize(download.received)} من ${formatApkSize(dlTotal)}`
                  : "بيتنزّل دلوقتي من صفحة الإصدار الرسمية…"}
            </p>
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-3 rounded-[14px] border border-[#242833] bg-[#1B1E27] px-3 py-2.5">
            <img src={appIcon} alt="" className="h-9 w-9 shrink-0 rounded-[10px]" />
            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold text-[#8F95A6]">
                {canInstallInApp ? "هيتثبّت من هنا" : "هيتنزّل من صفحة الإصدار"}
              </p>
              <p dir="ltr" className="truncate text-end text-[12.5px] font-bold">
                {info.apkName ?? "quranify.apk"}
              </p>
              {info.apkSize !== null && (
                <p className="text-[11px] text-[#8F95A6]">الحجم {formatApkSize(info.apkSize)}</p>
              )}
            </div>
          </div>
        )}

        {download.status === "error" && (
          <p role="alert" className="mt-2.5 text-[12px] font-bold leading-relaxed text-[#E8A0A0]">
            حصلت مشكلة أثناء التنزيل — تحقق من اتصالك بالإنترنت واضغط «حاول تاني».
          </p>
        )}
        {download.status === "needs-permission" && (
          <p role="status" className="mt-2.5 text-[12px] leading-relaxed text-[#C9CEDC]">
            فعّل «تثبيت التطبيقات غير المعروفة» لـ Quranify من صفحة النظام اللي اتفتحت، وارجع اضغط
            «ثبّت من هنا» تاني.
          </p>
        )}

        <div className="mt-4 space-y-2">
          {canInstallInApp ? (
            <button
              type="button"
              aria-label={
                download.status === "error" ? "حاول تنزيل التحديث تاني" : "ثبّت التحديث من هنا"
              }
              onClick={onInstall}
              disabled={downloading || download.status === "done"}
              className="play-btn w-full rounded-full px-4 py-2.5 text-[13px] font-extrabold disabled:opacity-60"
            >
              {downloading
                ? "جارٍ التنزيل…"
                : download.status === "done"
                  ? "تم التنزيل — جارٍ فتح المثبّت…"
                  : download.status === "error"
                    ? "حاول تاني"
                    : "ثبّت من هنا"}
            </button>
          ) : (
            <>
              <button
                type="button"
                aria-label="تنزيل التحديث من صفحة الإصدار"
                onClick={onInstall}
                className="play-btn w-full rounded-full px-4 py-2.5 text-[13px] font-extrabold"
              >
                تنزيل التحديث
              </button>
              <p className="text-center text-[11px] leading-relaxed text-[#8F95A6]">
                التنزيل بيتم من صفحة الإصدار في المتصفح، والتثبيت بالطريقة العادية زي أي ملف
                بتنزّله بنفسك — التطبيق نفسه مش بيثبّت حاجة.
              </p>
            </>
          )}
          <button
            type="button"
            aria-label="افتح صفحة الإصدار على GitHub"
            onClick={onOpenPage}
            className="w-full rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-4 py-2.5 text-[12.5px] font-bold"
          >
            افتح صفحة الإصدار
          </button>
          <button
            type="button"
            aria-label="تأجيل التحديث — ذكّرني بعد ٢٤ ساعة"
            onClick={onSnooze}
            className="w-full rounded-full px-4 py-2.5 text-[13px] font-extrabold text-[#F5F7FA]"
            style={{
              textShadow:
                "0 0 14px rgba(255,255,255,0.55), 0 0 4px rgba(255,255,255,0.4)",
            }}
          >
            لا شكراً، ذكّرني بعد ٢٤ ساعة
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}

/* 0.3.0 Core: the permanent, quiet «التحديثات» home inside
   Settings → About — current version, last-check state, a manual
   «افحص الآن», and the forever-ignore for a known newer release
   (with undo). Rendered inside the About section in App(). */
function UpdateSection({
  currentVersion,
  latest,
  lastCheckAt,
  ignoredVersion,
  checking,
  checkNote,
  autoCheck,
  onToggleAutoCheck,
  onCheckNow,
  onShowSheet,
  onIgnore,
  onUnignore,
}: {
  currentVersion: string;
  latest: UpdateInfo | null;
  lastCheckAt: number;
  ignoredVersion: string;
  checking: boolean;
  checkNote: string | null;
  autoCheck: boolean;
  onToggleAutoCheck: () => void;
  onCheckNow: () => void;
  onShowSheet: () => void;
  onIgnore: () => void;
  onUnignore: () => void;
}) {
  const newerLatest =
    latest !== null && compareVersions(latest.version, currentVersion) > 0 ? latest : null;
  const newer = newerLatest !== null;
  const ignored = newerLatest !== null && ignoredVersion === newerLatest.version;
  return (
    <div className="mt-4 border-t border-[#242833] pt-3">
      <h3 className="text-[12.5px] font-bold">التحديثات</h3>
      <dl className="mt-2 space-y-2 text-[12px]">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="shrink-0 text-[#8F95A6]">النسخة الحالية</dt>
          <dd className="font-bold">{toAr(currentVersion)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="shrink-0 text-[#8F95A6]">آخر فحص</dt>
          <dd>{lastCheckAt > 0 ? formatCheckTime(lastCheckAt) : "لسه مفيش فحص اتعمل"}</dd>
        </div>
      </dl>
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-bold">فحص تلقائي عن التحديثات كل ٣٠ ثانية</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#8F95A6]">
            طول ما التطبيق مفتوح وفيه اتصال بالإنترنت — ولو مفيش نت بيعدّي بصمت ويحاول بعدها.
          </p>
        </div>
        <ToggleSwitch
          checked={autoCheck}
          onToggle={onToggleAutoCheck}
          label="فحص تلقائي عن التحديثات كل ٣٠ ثانية"
        />
      </div>
      {newer && !ignored && (
        <p className="mt-2.5 rounded-[12px] border border-[#D8B98A]/40 bg-[#D8B98A]/10 px-3 py-2 text-[12px] font-bold leading-relaxed text-[#D8B98A]">
          يوجد إصدار أحدث: {toAr(newerLatest.version)} — التحديث اختياري، والتطبيق شغال طبيعي من غيره.
        </p>
      )}
      {ignored && (
        <p className="mt-2.5 text-[12px] leading-relaxed text-[#8F95A6]">
          الإصدار {toAr(newerLatest.version)} متاح، وانت اخترت تجاهله — ورقته مش هتظهر تاني لنفس
          الإصدار.
        </p>
      )}
      {!newer && latest !== null && lastCheckAt > 0 && (
        <p className="mt-2.5 text-[12px] text-[#8F95A6]">أنت على أحدث نسخة ✓</p>
      )}
      {checkNote && (
        <p role="status" className="mt-2.5 text-[12px] leading-relaxed text-[#C9CEDC]">
          {checkNote}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          aria-label="افحص التحديثات الآن"
          disabled={checking}
          onClick={onCheckNow}
          className="play-btn-idle rounded-full px-4 py-1.5 text-[12px] font-bold disabled:opacity-50"
        >
          {checking ? "جارٍ الفحص…" : "افحص الآن"}
        </button>
        {newer && !ignored && (
          <>
            <button
              type="button"
              aria-label="عرض ورقة التحديث"
              onClick={onShowSheet}
              className="rounded-full bg-[#D8B98A] px-4 py-1.5 text-[12px] font-bold text-[#221806]"
            >
              عرض التحديث
            </button>
            <button
              type="button"
              aria-label="تجاهل هذا الإصدار نهائياً"
              onClick={onIgnore}
              className="rounded-full border border-[#242833] px-4 py-1.5 text-[12px] font-bold text-[#8F95A6]"
            >
              تجاهل هذا الإصدار
            </button>
          </>
        )}
        {ignored && (
          <button
            type="button"
            aria-label="إلغاء تجاهل هذا الإصدار"
            onClick={onUnignore}
            className="rounded-full border border-[#242833] px-4 py-1.5 text-[12px] font-bold"
          >
            إلغاء التجاهل
          </button>
        )}
      </div>
    </div>
  );
}

/* Toast — one centred pill; it rises above the mini player / nav
   stack unless a full-screen layer (player, tafsir) is open. */
function ToastNote({ text, raised }: { text: string; raised: boolean }) {
  return (
    <div
      role="status"
      className={`absolute inset-x-0 z-30 flex justify-center px-6 ${raised ? "bottom-6" : "bottom-[168px]"}`}
    >
      <p className="rounded-full border border-[#D8B98A]/40 bg-[#1B1E27]/95 px-4 py-2 text-center text-[12px] font-medium shadow-lg">
        {text}
      </p>
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const [toast, setToast] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  /* Phase 9 engine: `rawPos`/`fileDur` describe the CURRENT file in
     the element (one ayah file in ayah mode, the full surah file
     otherwise); the surah-wide `progress`/`duration` shown in the UI
     are derived from them further below. */
  const [rawPos, setRawPos] = useState(0);
  const [fileDur, setFileDur] = useState(0);
  const [track, setTrack] = useState<Track>(() => PLAY_QUEUE[0] ?? YUSUF_TRACK);
  /* Phase 44 clean start: `track` still HOLDS the default Yusuf
     object internally (the engine needs a value), but nothing is
     considered LOADED until the user actually starts a surah
     (startTrack) or a real saved resume point is restored
     (restoreLastSession). Until then there is no mini player, no
     full player, and the native bridge reports an empty player —
     a fresh open looks exactly like a first-ever open, and the
     user picks the first surah himself. */
  const [hasTrack, setHasTrack] = useState(false);
  const [verseIdx, setVerseIdx] = useState(0); // ayah-mode: index of the ayah file now loaded
  const [, setDurTick] = useState(0); // bumps as real ayah durations are learned
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [listenedExtra, setListenedExtra] = useState(0); // real seconds listened this session
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string>("");
  const pendingSeekRef = useRef(0);
  /* 0.3.2 Code Review fix (Saif, from his device): an ayah-targeted
     «استمع» (Ayah of the Day, a bookmark, a search result, a Mushaf
     page) must TAKE the user to that ayah — full player open, the
     reading panel centred on it, playback starting there. The old
     path raced a 60ms setTimeout against startTrack's own first-ayah
     start (and lost outright on the offline-prime path, which starts
     ayah 1 AFTER the timeout fired), so the sound started at ayah 1
     and the user stayed where he was. The target now travels as
     data: set before startTrack, consumed by startTrack's ayah
     branch (first-ayah start) or, for full-file tracks, by the
     verseWindows effect below (seek to the ayah's window). */
  const pendingAyahRef = useRef<{ surah: number; ayah: number } | null>(null);
  const queueRef = useRef<Track[]>(INITIAL_QUEUE);
  const queueIdxRef = useRef(INITIAL_QUEUE_IDX); // initial track is Yusuf, inside Abdul Basit's list
  const lastPlayPosRef = useRef<number | null>(null);
  const listenedRef = useRef(0);
  const handleEndedRef = useRef<() => void>(() => {});
  const trackRef = useRef<Track>(PLAY_QUEUE[0] ?? YUSUF_TRACK);
  const verseIdxRef = useRef(0);
  const verseDursRef = useRef<(number | null)[]>([]); // per-ayah real durations, current track
  const durKeyRef = useRef(""); // which track verseDursRef belongs to
  const metaTokenRef = useRef(0); // invalidates stale background duration loaders
  const failCountRef = useRef(0); // consecutive ayah-file failures (skip, don't kill)
  /* Phase 15: A/B pool of ayah elements — the next TWO ayah files
     preload as real elements (not just HTTP-cache warming), so an
     ayah boundary is an instant hand-off to an element that can
     already play: no src swap on the playing element, no gap, no
     loading flash. Keyed by file URL; capped in poolGetAyahEl. */
  const ayahPoolRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  /* While a seamless ayah hand-off is settling, `waiting` events must
     not surface the loading UI — it may only appear for a new surah,
     a far seek, or a real failure. */
  const suppressLoadUntilRef = useRef(0);
  /* 0.3.1 Gapless Fix: when each pooled standby was last primed
     (muted play→pause→reset-to-0). The boundary watcher re-primes
     the next ayah's element ~1.5s before the current ayah ends
     when its last prime is stale, so the promoted element's
     decoder pipeline is hot at the boundary and promotion is a
     pure resume — no seek, no cold start, no dead air. */
  const primeStampRef = useRef(new WeakMap<HTMLAudioElement, number>());
  const reprimeNextRef = useRef<(a: HTMLAudioElement) => void>(() => {});
  const startAyahRef = useRef<(i: number, autoplay: boolean) => void>(() => {});
  /* Phase 12: the narration engine registers its stop function here
     so the recitation engine can silence a tale the moment a surah
     starts (the two never play together). */
  const narrStopRef = useRef<() => void>(() => {});
  /* Phase 32: the live radio is a second sound source; startTrack /
     togglePlay silence it through this ref (same pattern as the
     narration stop ref) so radio and recitation never overlap. */
  const radioStopRef = useRef<() => void>(() => {});
  const offsetsRef = useRef<{ offsets: number[]; total: number; exact: boolean }>({
    offsets: [],
    total: 0,
    exact: false,
  });
  /* Phase 8: whole-surah tracking state */
  const [surahVerses, setSurahVerses] = useState<SurahVerse[] | null>(null);
  const [textState, setTextState] = useState<"loading" | "ready" | "error">("loading");
  const [textRetry, setTextRetry] = useState(0);
  const [timingsRaw, setTimingsRaw] = useState<{ list: VerseTiming[]; qdcDur: number } | null>(null);
  /* Phase 8: queue mirrored into React state for the Up Next list */
  const [queueState, setQueueState] = useState<Track[]>(INITIAL_QUEUE);
  const [queueIdxState, setQueueIdxState] = useState(INITIAL_QUEUE_IDX);
  /* Phase 19: non-null ONLY while the queue came from the one allowed
     exception — an explicit «تشغيل الكل» on a named playlist page (or
     the all-reciters shuffle). Null = the queue is the current
     reciter's own recorded list, which is the default everywhere. */
  const [queueLabel, setQueueLabel] = useState<string | null>(null);
  const upNextListRef = useRef<HTMLDivElement>(null);
  /* Phase 8: standalone background-sounds screen */
  const [ambientOpen, setAmbientOpen] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  /* Phase 12: narrated-tales screen + speech engine state. The tale
     screen is an overlay like the player/tafsir; `narration` is the
     live speech session (story + episode + paragraph), driven by
     chained per-paragraph utterances. */
  const [storyPageId, setStoryPageId] = useState<string | null>(null);
  const [storyEpView, setStoryEpView] = useState<number | null>(null);
  const [narration, setNarration] = useState<NarrationState | null>(null);
  const narrTokenRef = useRef(0);
  const paraRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  /* 0.3.0: the story-narration <audio> element (separate from the
     recitation and radio elements), a mirror of the narration state
     for its event handlers, and the key of the episode file currently
     loaded into it. */
  const storyAudioRef = useRef<HTMLAudioElement | null>(null);
  const storyAudioKeyRef = useRef<string>("");
  const narrationRef = useRef<NarrationState | null>(null);
  /* The story <audio> element is created once, so its event handlers
     reach the current engine functions through these refs (the same
     pattern as narrStopRef / startAyahRef). */
  const playStoryAudioRef = useRef<(storyId: string, ep: number, para: number) => void>(() => {});
  const speakParaRef = useRef<(storyId: string, ep: number, para: number, rate: number) => void>(() => {});
  useEffect(() => {
    narrationRef.current = narration;
  }, [narration]);
  const synthSupported = typeof window !== "undefined" && "speechSynthesis" in window;
  /* Phase 4 + 8: tafsir screen — now any surah, any ayah */
  const [tafsirOpen, setTafsirOpen] = useState(false);
  const [tafsirSurah, setTafsirSurah] = useState(12);
  const [tafsirAyah, setTafsirAyah] = useState(23);
  const [tafsirText, setTafsirText] = useState<string | null>(null);
  const [tafsirFetchState, setTafsirFetchState] = useState<"loading" | "ready" | "error">("loading");
  const [tafsirRetry, setTafsirRetry] = useState(0);
  const [tafsirVerses, setTafsirVerses] = useState<SurahVerse[] | null>(null);
  const [sourceLocal, setSourceLocal] = useState<TafsirSourceId | null>(null);
  const [sourceFading, setSourceFading] = useState(false);
  const tafsirScrollRef = useRef<HTMLElement>(null);
  /* Phase 3: reciters screen + search */
  const [activeTab, setActiveTab] = useState<"home" | "reciters" | "playlists" | "settings">("home");
  /* Phase 5: playlists + settings */
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  /* Phase 22: playlist editing UI state — content edit mode on the
     detail page, the detail/list option menus, the add-to-playlist
     picker (carries the item to add), the create/rename form, and
     the delete confirmation. All content itself lives in prefs. */
  const [plEditMode, setPlEditMode] = useState(false);
  const [plDetailMenu, setPlDetailMenu] = useState(false);
  const [plMenuId, setPlMenuId] = useState<string | null>(null);
  const [plPicker, setPlPicker] = useState<PlItem | null>(null);
  const [plForm, setPlForm] = useState<
    | { mode: "create"; afterItem?: PlItem }
    | { mode: "rename"; id: string }
    | null
  >(null);
  const [plFormName, setPlFormName] = useState("");
  const [plFormCover, setPlFormCover] = useState<number | null>(null);
  const [plFormError, setPlFormError] = useState<string | null>(null);
  const [plConfirmDelete, setPlConfirmDelete] = useState<string | null>(null);
  const [recitersEntry, setRecitersEntry] = useState<"reciters" | "search">("reciters");
  const [searchFocusNonce, setSearchFocusNonce] = useState(0);
  const [pageName, setPageName] = useState<string | null>(null); // Phase 9: open reciter page (by name)
  const [bioOpen, setBioOpen] = useState(false);
  const [rowMenuSurah, setRowMenuSurah] = useState<number | null>(null);
  const [reciterQuery, setReciterQuery] = useState("");
  const [reciterFilter, setReciterFilter] = useState<ReciterFilter>("all");
  const [sortMode, setSortMode] = useState<"default" | "suras" | "name" | "mine">("default");
  const searchInputRef = useRef<HTMLInputElement>(null);
  /* ---------- Phase 17 (١٠٠×) state ----------
     Professional player: advanced repeat (ayah / range / surah with
     a visible remaining counter), playback speed, sleep timer with
     fade-out, continuous resume position, ayah bookmarks, hifz
     (memorisation) masking. Discovery: Quran text search overlay,
     ayah of the day, listening history. Downloads: real offline
     progress. AI: whole-surah bulk sync progress. */
  const [repAyahLeft, setRepAyahLeft] = useState<number | null>(null); // null = off; Infinity = ∞
  const repAyahLeftRef = useRef<number | null>(null);
  const [repRange, setRepRange] = useState<{ from: number; to: number; left: number } | null>(null);
  const repRangeRef = useRef<{ from: number; to: number; left: number } | null>(null);
  const [repSurahOn, setRepSurahOn] = useState(false);
  const repSurahRef = useRef(false);
  const [repFromIn, setRepFromIn] = useState("1");
  const [repToIn, setRepToIn] = useState("1");
  const [sleepLeft, setSleepLeft] = useState<number | null>(null); // seconds left; null = off
  const [sleepEndOfSurah, setSleepEndOfSurah] = useState(false);
  const sleepEndOfSurahRef = useRef(false);
  const sleepRef = useRef<{ deadline: number; total: number } | null>(null);
  const [hifzMode, setHifzMode] = useState<"off" | "first" | "hidden">("off");
  const [qsearchOpen, setQsearchOpen] = useState(false);
  const [qsearchQuery, setQsearchQuery] = useState("");
  const [qsearchState, setQsearchState] = useState<"idle" | "busy" | "ready" | "empty" | "error">("idle");
  /* Phase 29: WHY a search failed (never shown for a merely
     matchless search — that is the separate honest "empty" state). */
  const [qsearchError, setQsearchError] = useState<string | null>(null);
  const [qsearchResults, setQsearchResults] = useState<
    { surah: number; ayah: number; snippet: string }[]
  >([]);
  const [dailyVerses, setDailyVerses] = useState<SurahVerse[] | null>(null);
  const [offProgress, setOffProgress] = useState<{ label: string; done: number; total: number } | null>(null);
  const [aiBulk, setAiBulk] = useState<{ surah: number; total: number; done: number } | null>(null);
  const aiBulkStopRef = useRef(false);
  /* remote URL → local blob URL for offline-stored files of the
     current track; filled asynchronously when a track starts. */
  const offlineMapRef = useRef<Map<string, string>>(new Map());
  const resumeSaveRef = useRef(0);
  /* Phase 39: the resume-point saver lives behind a ref so the audio
     element's own listeners (created once in makeAudioEl) can call
     the current implementation — assigned next to aiSaveRef below. */
  const persistResumeRef = useRef<() => void>(() => {});
  /* Phase 53 (0.3.0 Phase 2): stable action dispatchers for the
     memoised list rows (VerseRow / ReciterSurahRow / ReciterListRow).
     The real handlers are re-created on every App render, so the
     rows can never take them as props directly; instead each ref is
     re-pointed at the current implementation during render (the
     same pattern as persistResumeRef above) and the rows receive
     these useCallback-stable wrappers, whose identity never changes.
     Behaviour is identical — a row action always lands on the
     latest handler with the latest state. */
  const seekToVerseRef = useRef<(i: number) => void>(() => {});
  const seekVerseStable = useCallback((i: number) => {
    seekToVerseRef.current(i);
  }, []);
  const surahRowActionRef = useRef<(kind: SurahRowAction, n: number) => void>(() => {});
  const surahRowAction = useCallback((kind: SurahRowAction, n: number) => {
    surahRowActionRef.current(kind, n);
  }, []);
  const reciterListActionRef = useRef<{
    open: (name: string) => void;
    toggle: (key: string, current: boolean) => void;
  }>({ open: () => {}, toggle: () => {} });
  const reciterListOpen = useCallback((name: string) => {
    reciterListActionRef.current.open(name);
  }, []);
  const reciterListToggle = useCallback((key: string, current: boolean) => {
    reciterListActionRef.current.toggle(key, current);
  }, []);
  /* Phase 39: cold-start restore guards. restorePaused suppresses
     the error handler's autoplay fallbacks while a restored track
     sits paused (nothing may ever sound on app open); sessionStarted
     means the user began something this session, so a late prefs
     load must never yank the player away from them; coldRestoreDone
     makes the restore run exactly once per cold open. */
  const restorePausedRef = useRef(false);
  const sessionStartedRef = useRef(false);
  const coldRestoreDoneRef = useRef(false);
  const histFlushRef = useRef(0);
  /* Phase 7 test fix (user-reported stats defect, 2026-11-29):
     listening history used to be written the moment a track LOADED
     (startTrack), so surahs the user merely opened — or that failed
     to play — appeared in «آخر ما استمعت إليه» and bumped reciter
     play counts. History is now written only from REAL playback:
     trackPlaySecRef accrues the same running-clock seconds the
     listening timer counts, and recordHistoryRef fires once per
     track at >= 4 real seconds (or at 'ended' with >= 1s). */
  const trackPlaySecRef = useRef(0);
  const histRecordedRef = useRef(false);
  const flushHistRef = useRef<() => void>(() => {});
  const recordHistoryRef = useRef<(t: Track) => void>(() => {});
  const [shuffle, setShuffle] = useState(false);
  /* Phase 18: calm Quranify-style player chrome — the verses panel is
     hidden until «ق» is tapped, player extras live in bottom sheets,
     and the recitation has a session volume (default full) that the
     bottom-row speaker icon reveals as a slider. */
  const [versesOpen, setVersesOpen] = useState(false);
  /* 0.3.2 Code Review: bumped by every ayah-targeted «استمع» so the
     pending-ayah seek effect re-runs even when the target surah is
     already loaded and its verseWindows identity never changes. */
  const [pendingAyahTick, setPendingAyahTick] = useState(0);
  const [playerSheet, setPlayerSheet] = useState<"options" | "settings" | "upnext" | null>(null);
  /* Phase 20: Spotify-style touch gestures on the full player.
     Swipe DOWN on the stage / cover / title row (or the drag handle)
     slides the whole player down into the mini player; swipe LEFT /
     RIGHT on the cover switches surah in the current queue (left =
     next, right = previous — the Spotify mapping). Drag transforms
     are applied imperatively to the refs below so pointermove never
     re-renders the app; direction locks on the first decisive move
     (horizontal XOR vertical) for the whole drag. */
  const playerMainRef = useRef<HTMLElement | null>(null);
  const coverSwipeRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    startT: number;
    lock: "h" | "v" | null;
    dx: number;
    dy: number;
    verticalOnly: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const dismissTimerRef = useRef<number | null>(null);
  const swipeTimerRef = useRef<number | null>(null);
  /* 0.3.1: the mini player's own gesture state (separate from the
     full player's engine — the two surfaces never take a drag at
     the same time, but each keeps its own bookkeeping). */
  /* 0.3.1: the floating glass dock's measured height, mirrored to
     the --dock-h CSS variable on the app column so the tab
     screens reserve exactly its height (see theme.css). */
  const dockRef = useRef<HTMLDivElement | null>(null);
  const dockObsRef = useRef<{ el: HTMLElement; ro: ResizeObserver } | null>(null);
  const miniBarRef = useRef<HTMLDivElement | null>(null);
  const miniGestureRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    lock: "h" | "v" | null;
    dx: number;
    dy: number;
  } | null>(null);
  const miniTimerRef = useRef<number | null>(null);
  const [coverAnim, setCoverAnim] = useState<"in-right" | "in-left" | null>(null);
  /* Phase 40: backdrop cross-fade stack (oldest → newest). When the
     surah changes, a new tinted layer is pushed on top and fades in
     over the previous one (bg-layer-in in theme.css); a timer then
     drops every layer but the newest. The stack is kept in sync even
     while the player is closed, so opening it never flashes a stale
     tint. */
  const [bgStack, setBgStack] = useState<{ surah: number; id: number }[]>(() => [
    { surah: track.surahNum, id: 0 },
  ]);
  const bgSurahRef = useRef(track.surahNum);
  const bgIdRef = useRef(0);
  useEffect(() => {
    if (bgSurahRef.current === track.surahNum) return;
    bgSurahRef.current = track.surahNum;
    const id = ++bgIdRef.current;
    const surah = track.surahNum;
    setBgStack((prev) => [...prev.slice(-1), { surah, id }]);
    const t = window.setTimeout(() => setBgStack((prev) => prev.slice(-1)), 1700);
    return () => window.clearTimeout(t);
  }, [track.surahNum]);

  /* Phase 19: when Up Next opens, centre the currently playing row
     (in a 114-surah list it can sit far down). Runs on open only. */
  useEffect(() => {
    if (playerSheet !== "upnext") return;
    const id = window.setTimeout(() => {
      const cur = upNextListRef.current?.querySelector('[aria-current="true"]');
      if (cur instanceof HTMLElement) cur.scrollIntoView({ block: "center" });
    }, 60);
    return () => window.clearTimeout(id);
  }, [playerSheet]);
  const [volOpen, setVolOpen] = useState(false);
  const [volPct, setVolPct] = useState(100);
  const volRef = useRef(1);
  const [ambLocal, setAmbLocal] = useState<Record<string, number> | null>(null);
  /* Phase 31: in-flight master-volume for the ambient mix (same
     local-override pattern as ambLocal; persisted as a LEVEL pref
     amb:mastervol by «حفظ المزيج», never as activation). */
  const [ambMasterVolLocal, setAmbMasterVolLocal] = useState<number | null>(null);
  /* Phase 19: in-flight value of the sync-calibration slider — the
     saved pref applies on release so dragging stays smooth. */
  const [syncOffsetDraft, setSyncOffsetDraft] = useState<number | null>(null);
  const syncOffsetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /* Liquid Glass transparency: in-flight slider value (percent) —
     same draft pattern as the sync calibration: the CSS variable
     follows the drag instantly, the pref saves once it settles. */
  const [glassOpacityDraft, setGlassOpacityDraft] = useState<number | null>(null);
  const glassOpacityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [seeking, setSeeking] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);
  const newRecitersRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seekBarRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  };

  /* persisted toggles */
  const prefsQuery = useQuery({ queryKey: ["prefs"], queryFn: () => api.getPrefs({}) });
  const prefMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of prefsQuery.data?.prefs ?? []) m.set(p.key, p.value);
    return m;
  }, [prefsQuery.data]);
  const getPref = (key: string, def: boolean) => {
    const v = prefMap.get(key);
    return v === undefined ? def : v === "1";
  };
  const setPrefMut = useMutation({
    mutationFn: async (args: { key: string; value: string }) => await api.setPref(args),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["prefs"] }),
    onError: () => showToast("تعذّر الحفظ، حاول مجدداً"),
  });
  const togglePref = (key: string, current: boolean) =>
    setPrefMut.mutate({ key, value: current ? "0" : "1" });
  /* 0.3.1 (Saif): bottom sheets pull down to close, like the full
     player's own drag — one switch (setting:sheetDrag, default ON,
     his current ask) in the Customization Center, published to the
     shared BottomSheet through SheetDragContext and applied here
     to the player's own sheets (options / settings / Up Next). */
  const sheetDrag = getPref("setting:sheetDrag", true);
  const playerSheetDrag = useSheetDragDismiss(
    sheetDrag,
    () => setPlayerSheet(null),
    playerSheet !== null,
  );
  /* 0.3.1 (Saif): «خلفية المشغّل المتحركة» — the full player's
     ambient colour fields take their colours from the playing
     surah's actual cover image and drift slowly behind the cover
     and controls. Default ON (his ask); OFF returns the static
     backdrop (hand-palette colours, drift frozen). The cover
     itself never moves, in either state. The backdrop's colours
     are extracted from the playing surah's cover image itself
     (extractCoverColors, cached per surah); until a surah's set
     lands — or if extraction fails — its layer simply keeps the
     hand-palette fallback. */
  const playerBgMotion = getPref("setting:playerBgMotion", true);
  const [coverColors, setCoverColors] = useState<Record<number, CoverColorSet>>({});
  useEffect(() => {
    if (!playerBgMotion) return;
    const n = track.surahNum;
    if (coverColors[n]) return;
    let alive = true;
    void extractCoverColors(n).then((res) => {
      if (alive && res) {
        setCoverColors((cur) => (cur[n] ? cur : { ...cur, [n]: res }));
      }
    });
    return () => {
      alive = false;
    };
  }, [track.surahNum, playerBgMotion, coverColors]);

  /* Phase 29: hearting a surah also remembers WHOSE voice it was
     hearted in (companion pref favrec:surah:<key>), so the surah can
     later appear in المفضلة with that reciter — the heart surfaces
     (player, mini player, reciter-page rows) all know the voice in
     context, while the fav: key itself stays reciter-agnostic for
     backward compatibility with every existing save. */
  const toggleSurahFav = (surahNum: number, reciterName: string, current: boolean) => {
    const key = `fav:surah:${surahKeyOf(surahNum)}`;
    togglePref(key, current);
    if (!current && reciterName) {
      setPrefMut.mutate({ key: `favrec:surah:${surahKeyOf(surahNum)}`, value: reciterName });
    }
  };

  /* ---------- Phase 16: AI smart sync wiring ----------
     Config lives in prefs (ai:enabled / ai:base / ai:model) — EXCEPT
     the API key: since Phase 20's security fix the key lives ONLY in
     device-local storage (localStorage "ai:key:local"), never in the
     server prefs table, and is sent only to the base URL the user
     entered. (The server also refuses/filters the "ai:key" pref, so
     a key saved by an older build is never broadcast back.) The background
     processor aligns ONE ayah at a time from a small queue (current
     ayah + next two, enqueued by an effect near the highlight logic);
     saves go through a SILENT mutation (no toast, ever) and any
     transport/HTTP failure kills the session quietly — the only
     surface that ever reports it is the Settings section (aiNote). */
  const aiEnabled = getPref("ai:enabled", false);
  const aiBaseUrl = (prefMap.get("ai:base") ?? "").trim() || AI_DEFAULT_BASE_URL;
  /* 0.3.0 Phase 6 gentle migration: true when the base URL saved by
     an older build is still the old Groq default. The saved value is
     NEVER rewritten silently — it keeps working as a manual URL and
     Settings shows a note next to the field saying exactly that. */
  const aiSavedIsLegacyGroq = (prefMap.get("ai:base") ?? "").trim() === AI_LEGACY_GROQ_URL;
  /* The key NEVER comes from server prefs — device-local only. */
  const [aiApiKey, setAiApiKey] = useState<string>(() => lsRead("ai:key:local") ?? "");
  const aiModel = (prefMap.get("ai:model") ?? "").trim() || AI_DEFAULT_MODEL;
  /* ---------- Phase 44: one-time clean start per version ----------
     Settled = this version's first-boot wipe has either run or
     was already armed on a previous boot. The state initialises
     straight from the guard, so same-version boots are settled
     from the first frame; a new version's first boot runs the
     wipe below exactly once. The cold-start restore waits for
     this (see its effect), so a wiped resume point can never
     resurrect a track on the version's first open. */
  const [cleanStartSettled, setCleanStartSettled] = useState<boolean>(
    () => lsRead(CLEAN_START_GUARD_KEY) === "1",
  );
  const cleanStartRanRef = useRef(false);
  useEffect(() => {
    if (cleanStartRanRef.current) return;
    cleanStartRanRef.current = true;
    if (cleanStartSettled) return;
    let stored: string | null = null;
    let storageOk = true;
    try {
      stored = window.localStorage.getItem(CLEAN_START_GUARD_KEY);
    } catch {
      storageOk = false;
    }
    /* Storage unreadable → fail safe: settle WITHOUT wiping. */
    if (!storageOk || stored === "1") {
      setCleanStartSettled(true);
      return;
    }
    /* Arm the guard FIRST, then wipe once — a crash in between
       can never turn this into a wipe-on-every-boot loop. */
    lsWrite(CLEAN_START_GUARD_KEY, "1");
    void (async () => {
      try {
        await api.clearPrefs({});
      } catch {
        /* offline — the guard is already armed; «مسح كل البيانات»
           in Settings remains the manual route. */
      }
      try {
        window.localStorage.removeItem("ai:key:local");
      } catch {
        /* noop */
      }
      setAiApiKey("");
      queryClient.invalidateQueries({ queryKey: ["prefs"] });
      setCleanStartSettled(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* ---------- Phase 19: highlight sync mode + manual calibration ----
     `setting:syncMode` = "auto" (default) | "line" | "word";
     `setting:syncOffset` = calibration shift in seconds, -3..+3 in
     0.1 steps (widened from ±1 in the 0.3.0 Highlight-Leads-Voice
     hotfix, so any residue a measured built-in correction leaves
     can still be trimmed by hand) — added to the highlight clock
     in BOTH modes so a constant felt lag/lead for one reciter can
     be corrected once and kept. Positive = the highlight runs
     earlier (تقديم), negative = later (تأخير). Both persist
     through the prefs actions. */
  const syncModeRaw = prefMap.get("setting:syncMode") ?? "auto";
  const syncMode: "auto" | "line" | "word" =
    syncModeRaw === "line" || syncModeRaw === "word" ? syncModeRaw : "auto";
  /* ---------- 0.3.1: the patch's new behaviours are ALL user
     customizations (Saif's standing rule for this patch) — saved
     prefs, ON by default (the state he asked for), all three in
     the Customization Center's player group, the two reading ones
     mirrored in the player's own settings sheet on the SAME keys,
     and all three restored by «إعادة كل التخصيص للافتراضي»:
       setting:miniGestures — mini-player swipe gestures
       setting:centerFollow — centre the lit ayah while following
       setting:verseFocus   — blur non-active verses in the panel */
  const miniGestures = getPref("setting:miniGestures", true);
  const centerFollow = getPref("setting:centerFollow", true);
  const verseFocus = getPref("setting:verseFocus", true);
  const syncOffsetRaw = Number(prefMap.get("setting:syncOffset") ?? "0");
  const syncOffset = Number.isFinite(syncOffsetRaw)
    ? Math.min(3, Math.max(-3, Math.round(syncOffsetRaw * 10) / 10))
    : 0;
  const commitSyncOffset = () => {
    if (syncOffsetTimer.current) {
      clearTimeout(syncOffsetTimer.current);
      syncOffsetTimer.current = null;
    }
    if (syncOffsetDraft === null || syncOffsetDraft === syncOffset) return;
    setPrefMut.mutate({ key: "setting:syncOffset", value: String(syncOffsetDraft) });
  };
  /* Dragging updates the draft at once and schedules a save 450ms
     after the last move — so the value persists even if the sheet
     closes mid-drag without a clean release/blur, while a drag still
     costs one save, not one per tick. */
  const draftSyncOffset = (v: number) => {
    setSyncOffsetDraft(v);
    if (syncOffsetTimer.current) clearTimeout(syncOffsetTimer.current);
    syncOffsetTimer.current = setTimeout(() => {
      syncOffsetTimer.current = null;
      if (v !== syncOffset) {
        setPrefMut.mutate({ key: "setting:syncOffset", value: String(v) });
      }
    }, 450);
  };
  /* Once the saved value lands, the draft has done its job. */
  useEffect(() => {
    if (syncOffsetDraft !== null && syncOffset === syncOffsetDraft) setSyncOffsetDraft(null);
  }, [syncOffset, syncOffsetDraft]);
  /* ---------- Liquid Glass transparency (user setting) ----------
     `setting:glassTransparency` = the transparency percent itself,
     0–100, default 0 (the design's full-strength glass) — the number
     the user asked to control («نسبة الشفافية»): higher = clearer
     glass. theme.css scales every glass surface's fill, sheen and
     backdrop blur by var(--glass-opacity); this block owns the
     variable as (1 − transparency)². Phase 45: the old linear
     1 − t mapping (capped at 85) only ever re-tinted the glass —
     the fills were already translucent, so the slider read as a
     colour change, never as real transparency («الألوان بس اللي
     بتتغير، مش بتبقى شفافة»). Squaring makes the top of the range
     genuinely clear: 50٪ leaves a quarter of the glass strength,
     100٪ none at all. The in-flight draft drives the variable
     during a drag so the whole app clears live under the user's
     finger, and the settled value persists through the prefs
     actions like every other setting. */
  const glassRaw = Number(prefMap.get("setting:glassTransparency") ?? "0");
  const glassTransparency = Number.isFinite(glassRaw)
    ? Math.min(100, Math.max(0, Math.round(glassRaw / 5) * 5))
    : 0;
  const glassTransparencyShown = glassOpacityDraft ?? glassTransparency;
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--glass-opacity",
      String((1 - glassTransparencyShown / 100) ** 2),
    );
  }, [glassTransparencyShown]);
  const draftGlassTransparency = (v: number) => {
    setGlassOpacityDraft(v);
    if (glassOpacityTimer.current) clearTimeout(glassOpacityTimer.current);
    glassOpacityTimer.current = setTimeout(() => {
      glassOpacityTimer.current = null;
      if (v !== glassTransparency) {
        setPrefMut.mutate({ key: "setting:glassTransparency", value: String(v) });
      }
    }, 450);
  };
  /* Once the saved value lands, the draft has done its job. */
  useEffect(() => {
    if (glassOpacityDraft !== null && glassTransparency === glassOpacityDraft) {
      setGlassOpacityDraft(null);
    }
  }, [glassTransparency, glassOpacityDraft]);
  /* ---------- 0.3.0 Customization Center state ----------
     Every choice persists through the same prefs actions under
     cust:* keys; NOTHING here renames or migrates an existing
     key — the appearance settings that already existed (glass
     transparency, reading font size, sync mode, calibration,
     translation / word-by-word, repeat) keep their original
     keys and are simply ALSO surfaced inside the Center.
     Defaults reproduce the approved current look exactly:
     classic gold, comfortable density, standard cards/radius,
     full motion, labelled tabs in their current order, every
     Home section visible in its current order. */
  const parseCustList = (raw: string | undefined, valid: readonly string[]) => {
    const saved = (raw ?? "").split(",").map((s) => s.trim()).filter((s) => valid.includes(s));
    return [...saved, ...valid.filter((id) => !saved.includes(id))];
  };
  const homeOrderIds = parseCustList(prefMap.get("cust:homeOrder"), HOME_SECTIONS.map((s) => s.id));
  const homeHidden = new Set(
    (prefMap.get("cust:homeHidden") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  );
  const homeShow = (id: string) => !homeHidden.has(id);
  /* Home's content column is a flex column; each section keeps
     its own element and simply takes its place (or hides) via
     this style — no section markup moves, so nothing inside a
     section can break. */
  const homeSectionStyle = (id: string): CSSProperties => ({
    order: 10 + homeOrderIds.indexOf(id) * 10,
    ...(homeHidden.has(id) ? { display: "none" } : {}),
  });
  const moveInList = (key: string, ids: string[], id: string, dir: -1 | 1) => {
    const next = [...ids];
    const i = next.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j] as string, next[i] as string];
    setPrefMut.mutate({ key, value: next.join(",") });
  };
  const toggleHomeSection = (id: string) => {
    const next = new Set(homeHidden);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setPrefMut.mutate({ key: "cust:homeHidden", value: next.size > 0 ? [...next].join(",") : "none" });
  };
  const accentRaw = prefMap.get("cust:accent") ?? "classic";
  const accent = (ACCENT_PRESETS.some((p) => p.id === accentRaw) ? accentRaw : "classic") as
    (typeof ACCENT_PRESETS)[number]["id"];
  const densityRaw = prefMap.get("cust:density") ?? "comfortable";
  const density = densityRaw === "compact" ? "compact" : "comfortable";
  const cardSizeRaw = prefMap.get("cust:cards") ?? "standard";
  const cardSize = cardSizeRaw === "small" || cardSizeRaw === "large" ? cardSizeRaw : "standard";
  const radiusRaw = prefMap.get("cust:radius") ?? "standard";
  const radiusMode = radiusRaw === "soft" || radiusRaw === "round" ? radiusRaw : "standard";
  const motionRaw = prefMap.get("cust:motion") ?? "full";
  const motionMode = motionRaw === "reduced" || motionRaw === "off" ? motionRaw : "full";
  /* The presentation variables live on <html> as data attributes;
     theme.css owns every rule they drive (accent re-skin, compact
     spacing, card sizes, corner radii, motion levels). "full"
     motion never force-enables anything: the stylesheet's own
     prefers-reduced-motion rules keep winning, so the system
     setting is respected at every level. */
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.accent = accent;
    el.dataset.density = density;
    el.dataset.cards = cardSize;
    el.dataset.radius = radiusMode;
    el.dataset.motion = motionMode;
  }, [accent, density, cardSize, radiusMode, motionMode]);
  /* 0.3.1: keep --dock-h on the app column equal to the floating
     dock's real height (it changes when the mini player appears
     or hides). Runs after every render because the dock unmounts
     while the full player is open; the guard makes it a no-op
     unless the dock element actually changed. */
  useEffect(() => {
    const el = dockRef.current;
    if (dockObsRef.current?.el === el) return;
    dockObsRef.current?.ro.disconnect();
    dockObsRef.current = null;
    if (!el) return;
    const apply = () => {
      el.parentElement?.style.setProperty("--dock-h", `${el.offsetHeight}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    dockObsRef.current = { el, ro };
  });
  const navOrderIds = parseCustList(prefMap.get("cust:navOrder"), TABS.map((t) => t.id));
  const navLabels = getPref("cust:navLabels", true);
  /* 0.3.1 (Saif, from his Home screenshot): the unified dock
     (tab bar + mini player) felt thick next to every other bar.
     `cust:dockSize` = "slim" (the default — his current ask)
     trims both halves; "normal" restores the pre-patch sizes
     exactly. One key drives the whole dock so the two halves
     always match as a single glass piece. */
  const dockSizeRaw = prefMap.get("cust:dockSize") ?? "slim";
  const dockSlim = dockSizeRaw !== "normal";
  /* 0.3.2: «شكل عرض القوائم الجاهزة» — "grid" (square tiles, the
     default, like Saif's reference photo) or "rows" (full-width
     rows). Saved as cust:plView; reset by «إعادة كل التخصيص». */
  const plViewRaw = prefMap.get("cust:plView") ?? "grid";
  const plView = plViewRaw === "rows" ? "rows" : "grid";
  const showStreak = getPref("cust:showStreak", true);
  const [confirmCustReset, setConfirmCustReset] = useState(false);
  /* «إعادة كل التخصيص للافتراضي» — writes the approved current
     look back over EVERY customization + appearance key (the
     cust:* set plus the grouped pre-existing ones). Nothing else
     is touched: favorites, follows, downloads, playlists, goals
     and the AI config all stay exactly as they are. */
  const resetCustomization = () => {
    const entries: [string, string][] = [
      ["cust:homeOrder", HOME_SECTIONS.map((s) => s.id).join(",")],
      ["cust:homeHidden", "none"],
      ["cust:accent", "classic"],
      ["cust:density", "comfortable"],
      ["cust:cards", "standard"],
      ["cust:radius", "standard"],
      ["cust:motion", "full"],
      ["cust:navOrder", TABS.map((t) => t.id).join(",")],
      ["cust:navLabels", "1"],
      ["cust:dockSize", "slim"],
      ["cust:plView", "grid"],
      ["cust:showStreak", "1"],
      ["setting:glassTransparency", "0"],
      ["setting:fontSize", "1"],
      ["setting:syncMode", "auto"],
      ["setting:syncOffset", "0"],
      ["setting:translation", "1"],
      ["setting:wordbyword", "1"],
      ["setting:miniGestures", "1"],
      ["setting:sheetDrag", "1"],
      ["setting:playerBgMotion", "1"],
      ["setting:centerFollow", "1"],
      ["setting:verseFocus", "1"],
      ["player:repeat1", "0"],
      ["player:loop", "0"],
    ];
    for (const [key, value] of entries) setPrefMut.mutate({ key, value });
    setSyncOffsetDraft(null);
    setGlassOpacityDraft(null);
    setConfirmCustReset(false);
    showToast("رجع التخصيص كله للشكل الافتراضي المعتمد");
  };
  const aiCfgRef = useRef({ enabled: false, base: AI_DEFAULT_BASE_URL, key: "", model: AI_DEFAULT_MODEL });
  aiCfgRef.current = { enabled: aiEnabled, base: aiBaseUrl, key: aiApiKey, model: aiModel };
  const prefMapRef = useRef(prefMap);
  prefMapRef.current = prefMap;
  const [aiNote, setAiNote] = useState<string | null>(null);
  const aiQueueRef = useRef<{ key: string; url: string; words: string[]; dur: number }[]>([]);
  const aiBusyRef = useRef(false);
  const aiDeadRef = useRef(false);
  const aiTriedRef = useRef<Set<string>>(new Set());
  const aiSaveMut = useMutation({
    mutationFn: async (args: { key: string; value: string }) => await api.setPref(args),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["prefs"] }),
  });
  const aiSaveRef = useRef(aiSaveMut.mutate);
  aiSaveRef.current = aiSaveMut.mutate;
  /* ---------- 0.3.0 Core: in-app update state ----------
     Silent saves only (the aiSaveMut pattern): a failed pref write
     must never toast or disturb anything — the update flow is
     best-effort by design. `knownLatest` prefers the freshest
     in-memory result and falls back to the copy persisted in
     update:latest, so Settings and the sheet stay honest across
     opens without a network round-trip. */
  const updateSaveRef = aiSaveRef;
  const [shellVersion, setShellVersion] = useState<string | null>(() => shellAppVersion());
  useEffect(() => {
    /* The shell may augment the bridge snapshot after first paint;
       re-read the real versionName whenever it announces itself. */
    const refresh = () => setShellVersion(shellAppVersion());
    window.addEventListener("quranify:native-ready", refresh);
    window.addEventListener("quranify:state", refresh);
    refresh();
    return () => {
      window.removeEventListener("quranify:native-ready", refresh);
      window.removeEventListener("quranify:state", refresh);
    };
  }, []);
  const currentVersion = shellVersion ?? APP_VERSION;
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const persistedLatest = useMemo(
    () => parseStoredUpdateInfo(prefMap.get("update:latest")),
    [prefMap],
  );
  const knownLatest = updateInfo ?? persistedLatest;
  const updateAvailable =
    knownLatest && compareVersions(knownLatest.version, currentVersion) > 0
      ? knownLatest
      : null;
  const [updateSheetOpen, setUpdateSheetOpen] = useState(false);
  const [updateChecking, setUpdateChecking] = useState(false);
  const [updateCheckNote, setUpdateCheckNote] = useState<string | null>(null);
  const updateBootRef = useRef(false);
  /* ---------- 0.3.2: in-app install progress ----------
     The shell streams download progress by calling
     window.__quranifyUpdateEvent(json) — registered here, once,
     as early as this state block runs — and the same JSON is
     pollable via QuranifyNativeInstaller.getState(). While the
     sheet is open and a download is running, a 500ms poll backs
     the event stream up (a missed event can never freeze the
     percentage). Malformed payloads are ignored silently. */
  const [updateDl, setUpdateDl] = useState<UpdateDownloadState>(UPDATE_DL_IDLE);
  const updateDlStatusRef = useRef<UpdateDownloadState["status"]>("idle");
  const setUpdateDlTracked = (next: UpdateDownloadState) => {
    updateDlStatusRef.current = next.status;
    setUpdateDl(next);
  };
  const applyUpdateEvent = (raw: string | null | undefined) => {
    const st = parseUpdateEvent(raw);
    if (st) setUpdateDlTracked(st);
  };
  useEffect(() => {
    window.__quranifyUpdateEvent = (json: string) => applyUpdateEvent(json);
    return () => {
      if (window.__quranifyUpdateEvent) delete window.__quranifyUpdateEvent;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!updateSheetOpen || updateDl.status !== "downloading") return;
    const id = window.setInterval(() => {
      try {
        const raw = window.QuranifyNativeInstaller?.getState();
        if (raw) applyUpdateEvent(raw);
      } catch {
        /* no shell — events only */
      }
    }, 500);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateSheetOpen, updateDl.status]);
  /* The in-app path exists only where the shell restored the
     installer bridge (0.3.2 packaging); everywhere else the sheet
     keeps the 0.3.1 browser-download behaviour. Read at render:
     the sheet only ever opens after user/boot interaction, by
     which time the shell has long announced itself. */
  const canInstallInApp = (() => {
    try {
      return typeof window.QuranifyNative?.installUpdate === "function";
    } catch {
      return false;
    }
  })();
  /* One check attempt: stamps update:lastCheck either way, stores
     the release on a fresh 200. A 304 ("not-modified") leaves ALL
     state untouched and hands back the stored release; a failure
     hands back null. Never throws, never reports — callers decide
     what silence means. The in-flight ref keeps the 30s
     auto-check, the boot check and «افحص الآن» from ever stacking
     two requests on top of each other. */
  const updateCheckInFlightRef = useRef(false);
  const doUpdateCheck = async (): Promise<{ info: UpdateInfo | null; notModified: boolean }> => {
    if (updateCheckInFlightRef.current) {
      return {
        info: parseStoredUpdateInfo(prefMapRef.current.get("update:latest")),
        notModified: true,
      };
    }
    updateCheckInFlightRef.current = true;
    try {
      const result = await fetchLatestRelease();
      updateSaveRef.current({ key: "update:lastCheck", value: String(Date.now()) });
      if (result.kind === "ok") {
        setUpdateInfo(result.info);
        updateSaveRef.current({
          key: "update:latest",
          value: JSON.stringify({ ...result.info, notes: result.info.notes.slice(0, 2500) }),
        });
        return { info: result.info, notModified: false };
      }
      if (result.kind === "not-modified") {
        const stored = parseStoredUpdateInfo(prefMapRef.current.get("update:latest"));
        /* Self-heal: a 304 with no stored copy (the prefs were
           wiped but the ETag survived) would hide the release
           forever — drop the ETag so the next check refetches. */
        if (!stored) lsWrite(UPDATE_ETAG_KEY, "");
        return { info: stored, notModified: true };
      }
      return { info: null, notModified: false };
    } finally {
      updateCheckInFlightRef.current = false;
    }
  };
  /* The sheet's gate, exactly the approved silence rules: newer
     than running, not ignored, snooze over, and not already shown
     for this version — unless a snooze for it has just expired
     (a positive snoozeUntil in the past is the one re-show pass;
     showing consumes it). */
  const maybeShowUpdateSheet = (info: UpdateInfo | null) => {
    if (!info) return;
    if (compareVersions(info.version, runningAppVersion()) <= 0) return;
    const pm = prefMapRef.current;
    if ((pm.get("update:ignoredVersion") ?? "").trim() === info.version) return;
    const snoozeUntil = Number(pm.get("update:snoozeUntil") ?? "") || 0;
    if (Date.now() < snoozeUntil) return;
    const seen = (pm.get("update:seenVersion") ?? "").trim() === info.version;
    if (seen && snoozeUntil <= 0) return;
    updateSaveRef.current({ key: "update:seenVersion", value: info.version });
    if (snoozeUntil > 0) {
      updateSaveRef.current({ key: "update:snoozeUntil", value: "0" });
    }
    window.setTimeout(() => setUpdateSheetOpen(true), 900);
  };
  /* Boot check: once per session, after prefs load and the
     clean-start settles (so a new version's wipe can never race
     it), and only when the last attempt is 24h+ old — the stored
     release still drives the sheet when the network is skipped.
     Failure is silent and changes nothing about opening. */
  useEffect(() => {
    if (updateBootRef.current || !cleanStartSettled || !prefsQuery.data) return;
    updateBootRef.current = true;
    void (async () => {
      const lastCheck = Number(prefMapRef.current.get("update:lastCheck") ?? "") || 0;
      let info = parseStoredUpdateInfo(prefMapRef.current.get("update:latest"));
      if (Date.now() - lastCheck >= UPDATE_INTERVAL_MS) {
        info = (await doUpdateCheck()).info ?? info;
      }
      maybeShowUpdateSheet(info);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleanStartSettled, prefsQuery.data]);
  /* ---------- 0.3.2: foreground auto-check every 30 seconds ----------
     Saif: «البرنامج كل نص دقيقه يعمل ريفريش عشان يشوف لو فيه
     تحديث ولا لاء في حالة وجود انترنت لو مش موجود ميعملش».
     While the app is open in the foreground, a check runs every
     30s — but ONLY with a real connection (navigator.onLine gate
     plus the request's own success), only while the tab is
     visible, never while another check is in flight, and never
     while an update download is running. Offline or hidden ticks
     are skipped in total silence and simply retried on the next
     tick. The conditional ETag request keeps "no change" ticks
     at a 304 that costs no GitHub rate-limit quota, and a 304
     never touches the sheet state. All the standing silence
     rules still rule the outcome: snooze («ذكّرني بعد ٢٤ ساعة»),
     forever-ignore, and seen-once per version all gate the sheet
     through maybeShowUpdateSheet exactly as before. The switch
     lives in Settings → التحديثات (pref update:autoCheck,
     default ON — absent means on). */
  const autoCheckUpdates = prefMap.get("update:autoCheck") !== "0";
  useEffect(() => {
    if (!cleanStartSettled || !prefsQuery.data || !autoCheckUpdates) return;
    const id = window.setInterval(() => {
      if (prefMapRef.current.get("update:autoCheck") === "0") return;
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (updateCheckInFlightRef.current) return;
      if (updateDlStatusRef.current === "downloading") return;
      void (async () => {
        const { info } = await doUpdateCheck();
        if (info) maybeShowUpdateSheet(info);
      })();
    }, 30000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleanStartSettled, prefsQuery.data, autoCheckUpdates]);
  const toggleAutoCheckUpdates = () => {
    updateSaveRef.current({
      key: "update:autoCheck",
      value: autoCheckUpdates ? "0" : "1",
    });
  };
  /* Manual «افحص الآن» — user-initiated, so it may speak: honest
     failure note, up-to-date note, or the sheet itself when a
     newer non-ignored release exists. */
  const checkForUpdatesNow = async () => {
    if (updateChecking) return;
    setUpdateChecking(true);
    setUpdateCheckNote(null);
    const { info, notModified } = await doUpdateCheck();
    setUpdateChecking(false);
    if (!info) {
      /* A 304 with no stored copy is still a successful check —
         never report it as a failure. */
      setUpdateCheckNote(
        notModified
          ? "تم الفحص — أنت على أحدث نسخة ✓"
          : "تعذّر الفحص دلوقتي — تحقق من اتصالك بالإنترنت وحاول مجدداً.",
      );
      return;
    }
    if (compareVersions(info.version, runningAppVersion()) > 0) {
      if ((prefMapRef.current.get("update:ignoredVersion") ?? "").trim() === info.version) {
        setUpdateCheckNote(
          `الإصدار ${toAr(info.version)} متاح، لكنك اخترت تجاهله — تقدر تلغي التجاهل من هنا.`,
        );
        return;
      }
      updateSaveRef.current({ key: "update:seenVersion", value: info.version });
      setUpdateSheetOpen(true);
      return;
    }
    setUpdateCheckNote("تم الفحص — أنت على أحدث نسخة ✓");
  };
  const snoozeUpdate = () => {
    updateSaveRef.current({
      key: "update:snoozeUntil",
      value: String(Date.now() + UPDATE_INTERVAL_MS),
    });
    setUpdateSheetOpen(false);
  };
  const ignoreUpdate = () => {
    if (knownLatest) {
      updateSaveRef.current({ key: "update:ignoredVersion", value: knownLatest.version });
    }
    setUpdateSheetOpen(false);
  };
  const unignoreUpdate = () => {
    updateSaveRef.current({ key: "update:ignoredVersion", value: "-" });
  };
  /* «ثبّت من هنا» (0.3.2, Saif's explicit choice after the Play
     Protect trade-off was put to him): where the shell exposes
     the restored installer bridge, hand it the official asset
     URL — it downloads the APK and opens the system installer,
     streaming the percentage back into the sheet (see the
     progress block above). The state flips to «downloading» at
     ٠٪ immediately so the press is visibly answered even before
     the first event lands; a bridge that throws lands on the
     honest error state with its «حاول تاني» retry. Where no
     bridge exists (browser / hosted copy), the button keeps the
     0.3.1 behaviour: open the official release asset in the
     browser for an ordinary manual download. */
  const installUpdate = () => {
    const info = updateAvailable ?? knownLatest;
    if (!info) return;
    const bridge = window.QuranifyNative;
    if (info.apkUrl && typeof bridge?.installUpdate === "function") {
      setUpdateDlTracked({
        status: "downloading",
        received: 0,
        total: info.apkSize ?? 0,
        percent: 0,
      });
      try {
        bridge.installUpdate(info.apkUrl);
      } catch {
        setUpdateDlTracked({ status: "error", received: 0, total: 0, percent: 0 });
      }
      return;
    }
    const target = info.apkUrl ?? (info.pageUrl || null);
    if (target) window.open(target, "_blank", "noopener,noreferrer");
  };
  /* Closing the sheet clears a finished-with failure so the next
     open starts clean; a live download state is left untouched
     (the native download continues regardless). */
  const closeUpdateSheet = () => {
    setUpdateSheetOpen(false);
    if (updateDlStatusRef.current === "error") setUpdateDlTracked(UPDATE_DL_IDLE);
  };
  const openReleasePage = () => {
    const info = updateAvailable ?? knownLatest;
    if (info?.pageUrl) window.open(info.pageUrl, "_blank", "noopener,noreferrer");
  };
  /* Phase 39: ONE resume-point saver for every trigger — the
     timeupdate throttle, the pause listener, and the page-hide
     effect below. It computes the exact global second exactly the
     way the Phase 17 saver always did (ayah mode: accumulated ayah
     offsets + element time; full-file: EFFECTIVE seconds, i.e.
     element time minus the track's startOffset) and refuses to
     overwrite a real point with the start of a track (sec <= 3). */
  persistResumeRef.current = () => {
    const a = audioRef.current;
    if (!a) return;
    const t = trackRef.current;
    const sec = t.ayahSrc
      ? (offsetsRef.current.offsets[verseIdxRef.current] ?? 0) + a.currentTime
      : Math.max(0, a.currentTime - (t.startOffset ?? 0));
    if (!Number.isFinite(sec) || sec <= 3) return;
    aiSaveRef.current({
      key: "resume:pos",
      value: JSON.stringify({
        sub: t.sub,
        surah: t.surahNum,
        ayah: verseIdxRef.current + 1,
        sec: Math.floor(sec),
        title: t.title,
      }).slice(0, 500),
    });
  };
  /* Phase 7 test fix: the ONE writer of hist:days — flushes the
     session's not-yet-flushed real seconds into today's total.
     Every flush goes through histFlushRef, so a second flush (the
     ~20s timeupdate one, pause, page-hide) can never double-count.
     The stats displays add back exactly the unflushed remainder. */
  flushHistRef.current = () => {
    const unflushed = Math.floor(listenedRef.current) - histFlushRef.current;
    if (unflushed <= 0) return;
    histFlushRef.current += unflushed;
    const raw = prefMapRef.current.get("hist:days") ?? "";
    const m = new Map<string, number>();
    for (const part of raw.split(",")) {
      const [d, s] = part.split(":");
      if (d && s && Number.isFinite(Number(s))) m.set(d, Number(s));
    }
    const today = dayKeyOf();
    m.set(today, (m.get(today) ?? 0) + unflushed);
    const csv = [...m.entries()]
      .sort((x, y) => (x[0] < y[0] ? -1 : 1))
      .slice(-90)
      .map(([d, s]) => `${d}:${Math.floor(s)}`)
      .join(",");
    aiSaveRef.current({ key: "hist:days", value: csv.slice(0, 2000) });
  };
  /* Phase 7 test fix: the ONE writer of hist:recent/hist:reciters —
     called only after a track has REALLY played (see the timeupdate
     accrual and the 'ended' path). Values are parsed fresh from the
     prefs mirror so back-to-back recordings never lose an entry. */
  recordHistoryRef.current = (t: Track) => {
    let recent: { surah: number; sub: string }[] = [];
    try {
      const j = JSON.parse(prefMapRef.current.get("hist:recent") ?? "[]") as unknown;
      if (Array.isArray(j)) {
        recent = j.filter(
          (x): x is { surah: number; sub: string } =>
            !!x && typeof (x as { surah?: unknown }).surah === "number",
        );
      }
    } catch { /* keep empty */ }
    aiSaveRef.current({
      key: "hist:recent",
      value: JSON.stringify(
        [
          { surah: t.surahNum, sub: t.sub },
          ...recent.filter((x) => !(x.surah === t.surahNum && x.sub === t.sub)),
        ].slice(0, 8),
      ).slice(0, 1000),
    });
    let counts: Record<string, number> = {};
    try {
      const j = JSON.parse(prefMapRef.current.get("hist:reciters") ?? "{}") as unknown;
      if (j && typeof j === "object" && !Array.isArray(j)) counts = j as Record<string, number>;
    } catch { /* keep empty */ }
    counts[t.sub] = (counts[t.sub] ?? 0) + 1;
    aiSaveRef.current({
      key: "hist:reciters",
      value: JSON.stringify(counts).slice(0, 1000),
    });
  };
  /* Phase 39: leaving the app saves the exact point too — the
     pause-save covers «pause then exit», this covers «swipe the app
     away while it was playing» and «background it while paused». */
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "hidden") {
        persistResumeRef.current();
        flushHistRef.current();
      }
    };
    const onHide = () => {
      persistResumeRef.current();
      flushHistRef.current();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);
  /* Changing the config (new key / endpoint / model, or re-enabling)
     revives a session that had stopped after an error. */
  useEffect(() => {
    aiDeadRef.current = false;
    aiTriedRef.current = new Set();
    setAiNote(null);
  }, [aiEnabled, aiBaseUrl, aiApiKey, aiModel]);
  const aiProcessRef = useRef<() => Promise<void>>(async () => {});
  aiProcessRef.current = async () => {
    if (aiBusyRef.current) return;
    aiBusyRef.current = true;
    try {
      for (;;) {
        if (aiDeadRef.current) {
          aiQueueRef.current = [];
          break;
        }
        const item = aiQueueRef.current.shift();
        if (!item) break;
        if (prefMapRef.current.has(item.key)) continue;
        const cfg = aiCfgRef.current;
        if (!cfg.enabled || !cfg.key) break;
        try {
          const starts = await fetchAiStarts(cfg, item.url, item.words, item.dur);
          if (starts) {
            aiSaveRef.current({
              key: item.key,
              value: starts.map((s) => Math.round(s * 100) / 100).join(","),
            });
          }
        } catch (e) {
          // Quiet stop for the rest of the session; Settings shows why.
          aiDeadRef.current = true;
          aiQueueRef.current = [];
          const msg = e instanceof Error ? e.message : "";
          setAiNote(
            msg.startsWith("http-401") || msg.startsWith("http-403")
              ? "توقفت المزامنة الذكية: رفضت البوابة المفتاح. تحقق من مفتاح API ثم أعد التفعيل."
              : msg.startsWith("http-429")
                ? "توقفت المزامنة الذكية: تم بلوغ حد استخدام البوابة. ستعمل لاحقاً عند تجدد الحد."
                : msg.startsWith("http-")
                  ? `توقفت المزامنة الذكية: ردّت البوابة بخطأ (${msg.slice(5)}). تحقق من الرابط واسم النموذج.`
                  : "توقفت المزامنة الذكية: تعذّر الاتصال بالبوابة أو جلب ملف الآية. تحقق من الاتصال.",
          );
          break;
        }
      }
    } finally {
      aiBusyRef.current = false;
    }
  };
  const enqueueAiAlign = (item: { key: string; url: string; words: string[]; dur: number }) => {
    if (aiDeadRef.current || aiTriedRef.current.has(item.key)) return;
    aiTriedRef.current.add(item.key);
    aiQueueRef.current.push(item);
    void aiProcessRef.current();
  };
  /* Phase 16 settings form: null = untouched (the field then shows
     the saved value). Saving writes through the normal pref mutation;
     an emptied base/model falls back to its default, and the key is
     only overwritten when a new non-empty one is typed. */
  const [aiBaseIn, setAiBaseIn] = useState<string | null>(null);
  const [aiKeyIn, setAiKeyIn] = useState<string | null>(null);
  const [aiModelIn, setAiModelIn] = useState<string | null>(null);
  const [aiTest, setAiTest] = useState<{ state: "idle" | "busy" | "ok" | "fail"; msg: string }>({
    state: "idle",
    msg: "",
  });
  const aiSyncedCount = useMemo(
    () => [...prefMap.keys()].filter((k) => k.startsWith("ai-align:")).length,
    [prefMap],
  );
  const saveAiSettings = () => {
    const base = (aiBaseIn ?? aiBaseUrl).trim() || AI_DEFAULT_BASE_URL;
    const model = (aiModelIn ?? aiModel).trim() || AI_DEFAULT_MODEL;
    if (base !== aiBaseUrl) setPrefMut.mutate({ key: "ai:base", value: base.slice(0, 200) });
    if (model !== aiModel) setPrefMut.mutate({ key: "ai:model", value: model.slice(0, 200) });
    const newKey = (aiKeyIn ?? "").trim();
    if (aiKeyIn !== null && newKey && newKey !== aiApiKey) {
      /* Device-local storage only — the key is never sent to the
         artifact's server or stored in its shared prefs table. */
      lsWrite("ai:key:local", newKey.slice(0, 200));
      setAiApiKey(newKey.slice(0, 200));
    }
    showToast("تم حفظ إعدادات المزامنة الذكية");
  };
  /* Honest connection test (0.3.0 Phase 6): actually reaches the
     gateway the user typed — first GET {base}/models with the key;
     when the gateway returns a readable model list, the configured
     transcription model is checked against it for real. A gateway
     that doesn't implement /models (404/405) is instead probed with
     a genuine one-second silent-WAV POST to /audio/transcriptions.
     Every outcome is reported exactly as it came back — success,
     refusal with its code, or unreachable — never a fake pass. */
  const runAiTest = async () => {
    const base = ((aiBaseIn ?? aiBaseUrl).trim() || AI_DEFAULT_BASE_URL).replace(/\/+$/, "");
    const key = (aiKeyIn ?? aiApiKey).trim();
    const model = (aiModelIn ?? aiModel).trim() || AI_DEFAULT_MODEL;
    if (!key) {
      setAiTest({ state: "fail", msg: "أدخل مفتاح API أولاً ثم جرّب الاتصال." });
      return;
    }
    setAiTest({ state: "busy", msg: "جارٍ الاتصال بالبوابة…" });
    const auth = { Authorization: `Bearer ${key}` };
    try {
      const r = await fetch(`${base}/models`, { headers: auth });
      if (r.ok) {
        let extra = "";
        try {
          const j = (await r.json()) as { data?: { id?: string }[] };
          const ids = (j.data ?? []).map((d) => d.id).filter((x): x is string => !!x);
          if (ids.length > 0 && !ids.includes(model)) {
            extra = ` لكن اسم النموذج «${model}» مش ظاهر في قائمة نماذج البوابة (${toAr(ids.length)} نموذج) — تأكد من الاسم قبل الاعتماد على المزامنة.`;
          }
        } catch {
          /* ردّ بلا قائمة قابلة للقراءة — ثبوت الوصول وقبول المفتاح يكفي هنا. */
        }
        setAiTest({ state: "ok", msg: `تم الاتصال بنجاح — البوابة ردّت والمفتاح مقبول.${extra}` });
        return;
      }
      if (r.status === 401 || r.status === 403) {
        setAiTest({
          state: "fail",
          msg: `رفضت البوابة المفتاح (رمز ${toAr(r.status)}) — تحقق من مفتاح API.`,
        });
        return;
      }
      if (r.status !== 404 && r.status !== 405) {
        setAiTest({
          state: "fail",
          msg: `ردّت البوابة برمز ${toAr(r.status)} — تحقق من الرابط والمفتاح.`,
        });
        return;
      }
      /* This gateway doesn't serve /models — probe the transcription
         endpoint itself with a real (silent) one-second WAV. */
      setAiTest({ state: "busy", msg: "البوابة لا تعرض قائمة نماذج — جارٍ تجربة نقطة النسخ نفسها…" });
      const fd = new FormData();
      fd.append("file", silentWavBlob(), "test.wav");
      fd.append("model", model);
      fd.append("response_format", "json");
      const pr = await fetch(`${base}/audio/transcriptions`, { method: "POST", headers: auth, body: fd });
      if (pr.ok) {
        setAiTest({
          state: "ok",
          msg: "تم الاتصال بنجاح — نقطة النسخ /audio/transcriptions في البوابة تستجيب فعلياً.",
        });
      } else {
        setAiTest({
          state: "fail",
          msg: `نقطة النسخ في البوابة ردّت برمز ${toAr(pr.status)} — تحقق إن البوابة موصّلة بمزوّد تحويل صوت لنص وإن اسم النموذج صح.`,
        });
      }
    } catch {
      setAiTest({
        state: "fail",
        msg: "تعذّر الوصول إلى البوابة — تأكد إنها شغالة فعلاً وإن العنوان اللي كتبته هو عنوانها الفعلي على جهازك أو شبكتك.",
      });
    }
  };

  const repeatOne = getPref("player:repeat1", false);
  const loopAll = getPref("player:loop", false);

  /* Phase 6: refs mirroring prefs/state for the audio 'ended' handler */
  const repeatRef = useRef(false);
  const loopRef = useRef(false);
  const shuffleRef = useRef(false);
  useEffect(() => { repeatRef.current = repeatOne; }, [repeatOne]);
  useEffect(() => { loopRef.current = loopAll; }, [loopAll]);
  useEffect(() => { shuffleRef.current = shuffle; }, [shuffle]);
  /* Phase 17: mirror the advanced-repeat state into refs for the
     ended handler, and clear a finished ayah-repeat when the user
     jumps to a different ayah manually (verseIdx change not caused
     by the repeat itself is handled by the counter reaching 0). */
  useEffect(() => { repAyahLeftRef.current = repAyahLeft; }, [repAyahLeft]);
  useEffect(() => { repRangeRef.current = repRange; }, [repRange]);
  useEffect(() => { repSurahRef.current = repSurahOn; }, [repSurahOn]);
  /* Phase 17: playback speed (persisted) — applied to the active
     element, every pooled standby, and every element built later. */
  const rateRaw = Number(prefMap.get("player:rate") ?? "1");
  const playbackRate = [0.5, 0.75, 1, 1.25, 1.5, 2].includes(rateRaw) ? rateRaw : 1;
  const playbackRateRef = useRef(1);
  playbackRateRef.current = playbackRate;
  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
    for (const el of ayahPoolRef.current.values()) el.playbackRate = playbackRate;
  }, [playbackRate, track, verseIdx]);
  /* Phase 18: session volume — same application pattern as the rate:
     the active element and every pooled standby follow volPct, and
     elements built later inherit it in makeAudioEl. The sleep-timer
     fade multiplies against volRef instead of assuming full volume. */
  useEffect(() => {
    volRef.current = volPct / 100;
    if (audioRef.current) audioRef.current.volume = volRef.current;
    for (const el of ayahPoolRef.current.values()) el.volume = volRef.current;
  }, [volPct]);
  /* Phase 17: reading-panel font size (persisted, ٣ أحجام). */
  const fontSizeRaw = Number(prefMap.get("setting:fontSize") ?? "1");
  const fontSizeIdx = [0, 1, 2].includes(fontSizeRaw) ? fontSizeRaw : 1;
  const readingFontPx = [17, 19.5, 22.5][fontSizeIdx] ?? 19.5;
  /* Phase 17: continuous resume position (persisted JSON). */
  const resumeSaved = useMemo(() => {
    const raw = prefMap.get("resume:pos");
    if (!raw) return null;
    try {
      const j = JSON.parse(raw) as {
        sub?: string; surah?: number; ayah?: number; sec?: number; title?: string;
      };
      if (typeof j.surah === "number" && typeof j.sub === "string" && j.sub) {
        return {
          sub: j.sub,
          surah: j.surah,
          ayah: typeof j.ayah === "number" ? j.ayah : 1,
          sec: typeof j.sec === "number" ? j.sec : 0,
          title: typeof j.title === "string" ? j.title : `سورة ${SURAH_NAMES[j.surah] ?? j.surah}`,
        };
      }
    } catch {
      /* corrupt — treated as no resume point */
    }
    return null;
  }, [prefMap]);
  /* Phase 17: listening history — per-day seconds as compact CSV
     ("YYYY-MM-DD:secs,…", last ~90 days) + per-reciter play counts +
     recent surahs, all real accumulated playback, all in prefs. */
  const histDays = useMemo(() => {
    const m = new Map<string, number>();
    const raw = prefMap.get("hist:days") ?? "";
    for (const part of raw.split(",")) {
      const [d, s] = part.split(":");
      if (d && s && Number.isFinite(Number(s))) m.set(d, Number(s));
    }
    return m;
  }, [prefMap]);
  const histReciterCounts = useMemo(() => {
    const m = new Map<string, number>();
    try {
      const j = JSON.parse(prefMap.get("hist:reciters") ?? "{}") as Record<string, number>;
      for (const [k, v] of Object.entries(j)) if (typeof v === "number") m.set(k, v);
    } catch {
      /* empty history */
    }
    return m;
  }, [prefMap]);
  const histRecent = useMemo(() => {
    try {
      const j = JSON.parse(prefMap.get("hist:recent") ?? "[]") as {
        surah: number; sub: string;
      }[];
      return Array.isArray(j) ? j.filter((x) => typeof x?.surah === "number").slice(0, 8) : [];
    } catch {
      return [] as { surah: number; sub: string }[];
    }
  }, [prefMap]);
  const weekSeconds = useMemo(() => {
    let sum = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      sum += histDays.get(dayKeyOf(d)) ?? 0;
    }
    /* Review fix: today's saved total ALREADY includes this
       session's flushed seconds (the engine flushes into hist:days
       every ~20s of playback), so adding all of listenedExtra
       counted the flushed part twice and inflated the week total.
       Only the not-yet-flushed remainder of the session is added. */
    return sum + Math.max(0, listenedExtra - histFlushRef.current);
  }, [histDays, listenedExtra]);
  const streakDays = useMemo(() => {
    let streak = 0;
    const startOffset = (histDays.get(dayKeyOf()) ?? 0) + listenedExtra > 0 ? 0 : 1;
    for (let i = startOffset; i < 366; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const secs = (histDays.get(dayKeyOf(d)) ?? 0) + (i === 0 ? Math.max(0, listenedExtra - histFlushRef.current) : 0);
      if (secs > 0) streak++;
      else break;
    }
    return streak;
  }, [histDays, listenedExtra]);
  const weeklyGoalRaw = Number(prefMap.get("goal:weeklyMinutes") ?? "105");
  const weeklyGoalMinutes =
    Number.isFinite(weeklyGoalRaw) && weeklyGoalRaw >= 15 ? weeklyGoalRaw : 105;
  /* Phase 17: ayah bookmarks list (bm:ayah:<key>:<n> prefs, shared
     with the tafsir screen's bookmark button). */
  const bookmarkList = useMemo(() => {
    const out: { surah: number; ayah: number }[] = [];
    for (const [k, v] of prefMap) {
      if (v !== "1" || !k.startsWith("bm:ayah:")) continue;
      const parts = k.split(":");
      const ayah = Number(parts[parts.length - 1]);
      const sKey = parts[2] ?? "";
      const surah =
        sKey === "yusuf" ? 12 : sKey === "kahf" ? 18 : sKey === "rahman" ? 55
        : Number(sKey.replace(/^s/, ""));
      if (Number.isFinite(surah) && surah >= 1 && surah <= 114 && Number.isFinite(ayah)) {
        out.push({ surah, ayah });
      }
    }
    return out.sort((a, b) => a.surah - b.surah || a.ayah - b.ayah);
  }, [prefMap]);
  /* Phase 17: offline downloads manifest from prefs. */
  const offlineList = useMemo(() => {
    const out: { voice: string; surah: number; bytes: number; files: number }[] = [];
    for (const [k, v] of prefMap) {
      if (!k.startsWith("off:")) continue;
      const rest = k.slice(4);
      const idx = rest.lastIndexOf(":");
      if (idx < 0) continue;
      const surah = Number(rest.slice(idx + 1));
      const [b, f] = v.split(":").map(Number);
      if (Number.isFinite(surah) && (b ?? 0) > 0) {
        out.push({ voice: rest.slice(0, idx), surah, bytes: b ?? 0, files: f ?? 0 });
      }
    }
    return out;
  }, [prefMap]);

  /* ---------- Background sounds — fully independent engine ----------
     Root-cause fix for "the sounds are tied to the recitation": the
     ambient engine has its OWN master switch and per-sound toggles.
     It runs with no recitation at all, keeps playing when the
     recitation is paused, and is mirrored identically in the player
     mixer and the standalone sounds screen. Phase 13: ACTIVATION is
     session-only and always starts off (see below); only LEVELS
     persist (amb:<id>, falling back to the Phase 6 mix:rain /
     mix:fire prefs so old saves survive). */
  const ambLevels: Record<string, number> = (() => {
    const out: Record<string, number> = {};
    for (const s of AMBIENT_SOUNDS) {
      const local = ambLocal?.[s.id];
      if (local !== undefined) {
        out[s.id] = local;
        continue;
      }
      const legacy = s.id === "rain" ? prefMap.get("mix:rain") : s.id === "fire" ? prefMap.get("mix:fire") : undefined;
      const raw = prefMap.get(`amb:${s.id}`) ?? legacy;
      const n = raw !== undefined ? Number(raw) : s.id === "rain" ? 30 : s.id === "fire" ? 20 : 0;
      out[s.id] = Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
    }
    return out;
  })();
  /* Phase 13 — NOTHING plays by itself, ever. Root cause of the
     complaint: activation used to live in prefs (amb:active defaulted
     to "rain,fire" and amb:master defaulted to ON), so the sounds
     started on their own when the app/player opened. Activation is
     now SESSION state that always starts OFF on every app open, no
     matter what any previous session did; the saved mix persists
     LEVELS ONLY (amb:<id>) and never means "play". Only an explicit
     tap on a sound's own toggle or the master switch in THIS session
     can start a sound, and starting a recitation or a tale never
     starts one. The legacy amb:active / amb:master prefs are simply
     no longer read. */
  const [ambMaster, setAmbMaster] = useState(false);
  const [ambActiveList, setAmbActiveList] = useState<string[]>([]);
  /* Phase 31: master volume for the whole mix (a LEVEL — persisted
     by «حفظ المزيج» as amb:mastervol; defaults to 100). */
  const ambMasterVol = (() => {
    if (ambMasterVolLocal !== null) return ambMasterVolLocal;
    const raw = prefMap.get("amb:mastervol");
    const n = raw !== undefined ? Number(raw) : 100;
    return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 100;
  })();
  /* Phase 31: ambient sleep timer — session-only, chosen from the
     sounds screen; at zero it stops the mix (master off, active set
     cleared) with a toast. Never armed by default. */
  const [ambSleepMin, setAmbSleepMin] = useState(0);
  const [ambSleepLeft, setAmbSleepLeft] = useState(0);
  const ambSleepDeadlineRef = useRef(0);
  useEffect(() => {
    if (ambSleepMin <= 0) {
      setAmbSleepLeft(0);
      return;
    }
    ambSleepDeadlineRef.current = Date.now() + ambSleepMin * 60000;
    setAmbSleepLeft(ambSleepMin * 60);
    const iv = setInterval(() => {
      const left = Math.max(
        0,
        Math.round((ambSleepDeadlineRef.current - Date.now()) / 1000),
      );
      setAmbSleepLeft(left);
      if (left <= 0) {
        clearInterval(iv);
        setAmbSleepMin(0);
        setAmbActiveList([]);
        setAmbMaster(false);
        showToast("توقّفت الأصوات الخلفية — انتهى مؤقّت الإيقاف");
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [ambSleepMin]);
  const ambActiveSet = new Set(ambActiveList);
  const ambAnyAudible =
    ambMaster && AMBIENT_SOUNDS.some((s) => ambActiveSet.has(s.id) && (ambLevels[s.id] ?? 0) > 0);
  const ambSaved = AMBIENT_SOUNDS.some((s) => prefMap.has(`amb:${s.id}`)) || prefMap.has("mix:rain");
  const toggleAmbSound = (id: string) => {
    const turningOn = !ambActiveSet.has(id);
    setAmbActiveList((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    if (turningOn && !ambMaster) setAmbMaster(true);
  };
  /* Phase 31: preset apply / stop-all — same session-only activation
     rules as the toggles: they run ONLY from an explicit tap here,
     never at startup. */
  const applyAmbPreset = (p: (typeof AMBIENT_PRESETS)[number]) => {
    const levels: Record<string, number> = {};
    for (const s of AMBIENT_SOUNDS) levels[s.id] = p.levels[s.id] ?? 0;
    setAmbLocal(levels);
    setAmbActiveList(
      AMBIENT_SOUNDS.filter((s) => (levels[s.id] ?? 0) > 0).map((s) => s.id),
    );
    setAmbMaster(true);
  };
  const stopAllAmb = () => {
    setAmbActiveList([]);
    setAmbMaster(false);
    setAmbSleepMin(0);
  };
  const ambPresetActive = (p: (typeof AMBIENT_PRESETS)[number]) =>
    ambMaster &&
    AMBIENT_SOUNDS.every((s) => (ambLevels[s.id] ?? 0) === (p.levels[s.id] ?? 0)) &&
    AMBIENT_SOUNDS.every(
      (s) => ambActiveSet.has(s.id) === ((p.levels[s.id] ?? 0) > 0),
    );
  /* Phase 31: unsaved-changes detection for the save button — the
     current session levels/master volume vs the persisted ones
     (with the same legacy/default fallbacks ambLevels itself uses). */
  const ambSavedLevel = (id: string): number => {
    const legacy =
      id === "rain" ? prefMap.get("mix:rain") : id === "fire" ? prefMap.get("mix:fire") : undefined;
    const raw = prefMap.get(`amb:${id}`) ?? legacy;
    const n = raw !== undefined ? Number(raw) : id === "rain" ? 30 : id === "fire" ? 20 : 0;
    return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
  };
  const ambSavedMasterVol = (() => {
    const raw = prefMap.get("amb:mastervol");
    const n = raw !== undefined ? Number(raw) : 100;
    return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 100;
  })();
  const ambDirty =
    AMBIENT_SOUNDS.some((s) => (ambLevels[s.id] ?? 0) !== ambSavedLevel(s.id)) ||
    ambMasterVol !== ambSavedMasterVol;
  const saveAmbMut = useMutation({
    mutationFn: async (args: { levels: Record<string, number>; masterVol: number }) => {
      let last: { ok: true } | undefined;
      for (const s of AMBIENT_SOUNDS) {
        last = await api.setPref({ key: `amb:${s.id}`, value: String(args.levels[s.id] ?? 0) });
      }
      /* Phase 31: the master volume is a level too — saved with the
         mix, restored as a level only (never as activation). */
      last = await api.setPref({ key: "amb:mastervol", value: String(args.masterVol) });
      return last ?? { ok: true as const };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prefs"] });
      setAmbLocal(null);
      setAmbMasterVolLocal(null);
      showToast("تم حفظ المزيج");
    },
    onError: () => showToast("تعذّر الحفظ، حاول مجدداً"),
  });

  /* ---------- Phase 10: real field recordings, not synthesis ----------
     Root-cause fix for "fire and ocean sound the same": the Phase 8
     engine synthesized every sound from filtered noise, so several
     sounds shared one texture. Each sound is now a REAL field
     recording (Wikimedia Commons, free licenses — file pages and
     licenses are recorded in DATA-PLAN.md), trimmed at build time
     into a seamless crossfaded loop and stored as an owned asset.
     Playback: the recording is fetched lazily on the sound's FIRST
     activation only, decoded once into an AudioBuffer, and looped
     through the sound's own gain node — the same mixer shape, level
     prefs (amb:<id>), session-only activation (Phase 13) and
     independence from the recitation as before. A failed fetch shows an error + retry on
     the sound's controls; nothing is loaded at app start. */
  type AmbEngine = {
    ctx: AudioContext;
    master: GainNode;
    gains: Map<string, GainNode>;
    buffers: Map<string, AudioBuffer>;
    sources: Map<string, AudioBufferSourceNode>;
    loading: Set<string>;
  };
  const ambRef = useRef<AmbEngine | null>(null);
  const [ambLoad, setAmbLoad] = useState<Record<string, "loading" | "error">>({});
  /* Mirrors of the ambient prefs for the async loader / gain applier,
     which can run outside the render that changed them. */
  const ambMasterRef = useRef(false);
  const ambActiveRef = useRef<ReadonlySet<string>>(new Set());
  const ambLevelsRef = useRef<Record<string, number>>({});
  const ambMasterVolRef = useRef(100);
  useEffect(() => {
    ambMasterRef.current = ambMaster;
  }, [ambMaster]);
  useEffect(() => {
    ambMasterVolRef.current = ambMasterVol;
  }, [ambMasterVol]);
  useEffect(() => {
    ambActiveRef.current = ambActiveSet;
  }, [ambActiveList]);
  useEffect(() => {
    ambLevelsRef.current = ambLevels;
  }, [ambLevels]);

  const ensureAmbCtx = (): AmbEngine | null => {
    if (ambRef.current) return ambRef.current;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
    ambRef.current = {
      ctx,
      master,
      gains: new Map(),
      buffers: new Map(),
      sources: new Map(),
      loading: new Set(),
    };
    return ambRef.current;
  };
  const applyAmbGains = () => {
    const amb = ambRef.current;
    if (!amb) return;
    const t = amb.ctx.currentTime;
    /* Phase 31: the engine's master gain follows the mix's master
       volume slider (per-sound gains stay relative beneath it). */
    amb.master.gain.setTargetAtTime(ambMasterVolRef.current / 100, t, 0.1);
    for (const s of AMBIENT_SOUNDS) {
      const g = amb.gains.get(s.id);
      if (!g) continue;
      const on = ambMasterRef.current && ambActiveRef.current.has(s.id);
      const target = on ? ((ambLevelsRef.current[s.id] ?? 0) / 100) * s.max : 0;
      g.gain.setTargetAtTime(target, t, 0.3);
    }
  };
  const startAmbSource = (def: AmbDef) => {
    const amb = ambRef.current;
    if (!amb) return;
    const buf = amb.buffers.get(def.id);
    if (!buf || amb.sources.has(def.id)) return;
    let g = amb.gains.get(def.id);
    if (!g) {
      g = amb.ctx.createGain();
      g.gain.value = 0;
      g.connect(amb.master);
      amb.gains.set(def.id, g);
    }
    const node = amb.ctx.createBufferSource();
    node.buffer = buf;
    node.loop = true; // the loop file itself was crossfaded at build time
    node.connect(g);
    node.start();
    amb.sources.set(def.id, node);
    applyAmbGains();
  };
  const loadAmbSound = async (def: AmbDef) => {
    const amb = ensureAmbCtx();
    if (!amb || amb.buffers.has(def.id) || amb.loading.has(def.id)) return;
    amb.loading.add(def.id);
    setAmbLoad((m) => ({ ...m, [def.id]: "loading" }));
    try {
      const res = await fetch(def.src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await amb.ctx.decodeAudioData(await res.arrayBuffer());
      amb.buffers.set(def.id, buf);
      amb.loading.delete(def.id);
      setAmbLoad((m) => {
        const n = { ...m };
        delete n[def.id];
        return n;
      });
      startAmbSource(def);
    } catch {
      amb.loading.delete(def.id);
      setAmbLoad((m) => ({ ...m, [def.id]: "error" }));
    }
  };
  /* Drive the recording engine from state — independent of the
     recitation: lazily load + start whatever should be audible,
     suspend the context when nothing is wanted. */
  const ambActiveKey = ambActiveList.join(",");
  useEffect(() => {
    const want = AMBIENT_SOUNDS.filter(
      (s) => ambMaster && ambActiveSet.has(s.id) && (ambLevels[s.id] ?? 0) > 0,
    );
    if (want.length > 0) {
      const amb = ensureAmbCtx();
      if (amb) void amb.ctx.resume().catch(() => {});
      for (const s of want) {
        if (ambRef.current?.buffers.has(s.id)) startAmbSource(s);
        else void loadAmbSound(s);
      }
    } else {
      const amb = ambRef.current;
      if (amb && amb.ctx.state === "running") {
        // let the 0.3s fade-out land before freezing the clock, and
        // only suspend if nothing became wanted again in the meantime
        setTimeout(() => {
          const stillWanted = AMBIENT_SOUNDS.some(
            (s) =>
              ambMasterRef.current &&
              ambActiveRef.current.has(s.id) &&
              (ambLevelsRef.current[s.id] ?? 0) > 0,
          );
          if (!stillWanted && ambRef.current && ambRef.current.ctx.state === "running") {
            void ambRef.current.ctx.suspend().catch(() => {});
          }
        }, 450);
      }
    }
    applyAmbGains();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ambLevels, ambActiveKey, ambMaster, ambMasterVol]);

  /* ---------- Phase 6 + 9 + 15: real audio engine ----------
     Ayah mode (track.ayahSrc): one ayah file per element, chained on
     `ended`. Phase 15 made the chain seamless: the next two ayah
     files preload as pooled elements and the ready element is
     PROMOTED to active at the boundary (A/B hand-off) — the playing
     element is never re-src'd, no loading UI shows on a natural
     transition, and progress runs continuously across the boundary.
     Full-file mode (Sudais): the element holds the whole surah,
     Phase 6 behaviour. */
  /* Phase 15: element factory — the active element AND every pooled
     standby share these listeners; state-driving handlers act only
     for the element that is currently active (audioRef.current), so
     a preloading standby can never disturb the UI. */
  const makeAudioEl = (): HTMLAudioElement => {
    const a = new Audio();
    a.preload = "auto";
    a.playbackRate = playbackRateRef.current;
    a.volume = volRef.current;
    a.addEventListener("timeupdate", () => {
      if (audioRef.current !== a) return;
      setRawPos(a.currentTime);
      // Accumulate today's listening stat from real playback time only:
      // the running audio clock while actually playing — never while
      // paused, seeking or stalled (a frozen clock yields d ≈ 0), and
      // never across a seek jump (d >= 3 is a jump, not listening).
      const last = lastPlayPosRef.current;
      if (!a.paused && !a.seeking && last !== null) {
        const d = a.currentTime - last;
        if (d > 0 && d < 3) {
          listenedRef.current += d;
          /* Phase 7 test fix: the same real seconds accrue to the
             current track; at >= 4s the play is REAL and history is
             recorded — once per track load. */
          trackPlaySecRef.current += d;
          if (!histRecordedRef.current && trackPlaySecRef.current >= 4) {
            histRecordedRef.current = true;
            recordHistoryRef.current(trackRef.current);
          }
          const fl = Math.floor(listenedRef.current);
          setListenedExtra((prev) => (prev === fl ? prev : fl));
        }
      }
      lastPlayPosRef.current = a.currentTime;
      /* Phase 17: continuous resume + history persistence, throttled
         and silent. Resume: the exact point (reciter + surah + ayah +
         global second) so Home's «متابعة الاستماع» card can return
         here with one explicit tap — and, since Phase 39, so the
         player itself re-opens on this point after a cold start.
         The save itself is persistResumeRef (shared with the pause
         listener and the page-hide effect, which keep the point
         exact at the moment the user actually leaves). History:
         real played seconds are flushed into today's hist:days
         total every ~20s. */
      if (!a.paused && a.currentTime > 3) {
        const nowMs = Date.now();
        if (nowMs - resumeSaveRef.current > 8000) {
          resumeSaveRef.current = nowMs;
          persistResumeRef.current();
        }
        if (Math.floor(listenedRef.current) - histFlushRef.current >= 20) {
          flushHistRef.current();
        }
      }
      /* 0.3.1 Gapless Fix: keep the next ayah's element hot as
         this one nears its end (see reprimeNextRef). */
      reprimeNextRef.current(a);
    });
    a.addEventListener("loadedmetadata", () => {
      const d = Number.isFinite(a.duration) ? a.duration : 0;
      // Any element (standby included) teaches the session cache its
      // file's real duration; only the ACTIVE element drives UI state.
      if (d > 0 && a.src) ayahDurCache.set(a.src, d);
      if (audioRef.current !== a) return;
      setFileDur(d);
      // In ayah mode this file's real duration is now known — record
      // it against the current ayah so progress/word timing use it.
      const t = trackRef.current;
      if (t.ayahSrc && d > 0 && a.src) {
        ayahDurCache.set(a.src, d);
        const arr = verseDursRef.current;
        const vi = verseIdxRef.current;
        if (arr.length === (SURAH_AYAH_COUNT[t.surahNum] ?? 0) && arr[vi] == null) {
          arr[vi] = d;
          setDurTick((x) => x + 1);
        }
      }
      if (pendingSeekRef.current > 0) {
        try { a.currentTime = pendingSeekRef.current; } catch { /* not seekable yet */ }
        pendingSeekRef.current = 0;
      }
    });
    a.addEventListener("durationchange", () => {
      if (audioRef.current !== a) return;
      if (Number.isFinite(a.duration) && a.duration > 0) setFileDur(a.duration);
    });
    a.addEventListener("play", () => {
      if (audioRef.current === a) setPlaying(true);
    });
    a.addEventListener("seeking", () => {
      if (audioRef.current !== a) return;
      /* Phase 7 test fix: a seek must never leak into the listening
         stats — the next timeupdate delta starts from the landing
         point, not from wherever the playhead was grabbed. */
      lastPlayPosRef.current = null;
    });
    a.addEventListener("pause", () => {
      if (audioRef.current !== a) return;
      setPlaying(false);
      /* Phase 39: pausing is the moment the user «leaves» a point —
         save it exactly here, not up to 8s stale from the timeupdate
         throttle. (startAyah pauses the PREVIOUS element only after
         audioRef already points at the new one, so a track switch
         never lands here with a stale position.) */
      persistResumeRef.current();
      /* Phase 7 test fix: bank the session's real seconds now, so
         leaving after a pause loses nothing (the flush accounting
         makes this a no-op when everything is already banked). */
      flushHistRef.current();
    });
    a.addEventListener("waiting", () => {
      if (audioRef.current !== a) return;
      // Seamless ayah hand-off in progress: a momentary stall while
      // the promoted element settles is NOT a loading state.
      if (Date.now() < suppressLoadUntilRef.current) return;
      setAudioLoading(true);
    });
    a.addEventListener("playing", () => {
      if (audioRef.current !== a) return;
      setAudioLoading(false);
      setAudioError(false);
      failCountRef.current = 0;
    });
    a.addEventListener("canplay", () => {
      if (audioRef.current === a) setAudioLoading(false);
    });
    a.addEventListener("error", () => {
      if (audioRef.current !== a) {
        // A pooled standby failed to preload: evict it so promotion
        // builds a fresh element instead of trusting a broken one.
        for (const [k, v] of ayahPoolRef.current) if (v === a) ayahPoolRef.current.delete(k);
        return;
      }
      if (!a.src) return;
      const t = trackRef.current;
      /* Phase 39: while a cold-start-restored track sits paused, a
         load failure must never turn a fallback into sound — the
         chain still loads the alternate source at the same point,
         just paused. Any explicit play/track start clears the flag. */
      const ap = !restorePausedRef.current;
      /* Phase 13: SAME-VOICE source fallback chain — before the user
         ever sees an error, walk the track's verified alternates:
         (1) next per-ayah source, (2) the full-surah file at the
         current ayah's position, (3) next full-surah source. */
      if (t.ayahSrc && t.ayahAlts.length > 0) {
        const [nextSrc, ...rest] = t.ayahAlts;
        if (nextSrc) {
          const nt: Track = { ...t, ayahSrc: nextSrc, ayahAlts: rest };
          trackRef.current = nt;
          setTrack(nt);
          verseDursRef.current = [];
          durKeyRef.current = "";
          failCountRef.current = 0;
          showToast("تم التبديل إلى مصدر صوت بديل لنفس القارئ");
          loadAllVerseDurations(nt);
          startAyahRef.current(verseIdxRef.current, ap);
          return;
        }
      }
      if (t.ayahSrc) {
        // Every per-ayah source failed: continue in the full-surah
        // file from the current ayah's accumulated real position.
        const durs = verseDursRef.current;
        const known = durs.filter((d): d is number => d != null && d > 0);
        const avg = known.length > 0 ? known.reduce((s, d) => s + d, 0) / known.length : 8;
        let off = 0;
        for (let i = 0; i < verseIdxRef.current; i++) off += durs[i] ?? avg;
        const nt: Track = { ...t, ayahSrc: null, ayahAlts: [] };
        trackRef.current = nt;
        setTrack(nt);
        verseDursRef.current = [];
        failCountRef.current = 0;
        pendingSeekRef.current = off;
        lastPlayPosRef.current = null;
        showToast("تم التبديل إلى مصدر صوت بديل لنفس القارئ");
        loadedSrcRef.current = nt.src;
        for (const [k, v] of ayahPoolRef.current) if (v === a) ayahPoolRef.current.delete(k);
        a.src = nt.src;
        a.load();
        if (ap) void a.play().catch(() => setPlaying(false));
        return;
      }
      if (t.fullAlts.length > 0) {
        const [nextFull, ...rest] = t.fullAlts;
        if (nextFull) {
          const pos = a.currentTime;
          const nt: Track = { ...t, src: nextFull, fullAlts: rest };
          trackRef.current = nt;
          setTrack(nt);
          failCountRef.current = 0;
          pendingSeekRef.current = pos;
          lastPlayPosRef.current = null;
          showToast("تم التبديل إلى مصدر صوت بديل لنفس القارئ");
          loadedSrcRef.current = nextFull;
          for (const [k, v] of ayahPoolRef.current) if (v === a) ayahPoolRef.current.delete(k);
          a.src = nextFull;
          a.load();
          if (ap) void a.play().catch(() => setPlaying(false));
          return;
        }
      }
      // One broken ayah file must not kill the player: skip to the
      // next ayah (a few times), only then surface the error state.
      if (t.ayahSrc && failCountRef.current < 3) {
        failCountRef.current += 1;
        const next = verseIdxRef.current + 1;
        if (next < (SURAH_AYAH_COUNT[t.surahNum] ?? 0)) {
          showToast("تعذّر تحميل آية، تم التخطي إلى الآية التالية");
          startAyahRef.current(next, ap);
          return;
        }
      }
      setAudioError(true);
      setAudioLoading(false);
      setPlaying(false);
    });
    a.addEventListener("ended", () => {
      if (audioRef.current === a) handleEndedRef.current();
    });
    return a;
  };

  const getAudio = (): HTMLAudioElement => {
    if (audioRef.current) return audioRef.current;
    const a = makeAudioEl();
    audioRef.current = a;
    return a;
  };

  /* 0.3.0 Hotfix: prime a pooled standby's playback pipeline — a
     muted play→pause round-trip as soon as the element can play,
     so at the ayah boundary the promoted element starts instantly
     instead of paying the decoder's cold-start latency (on Android
     WebViews a never-played element can take hundreds of ms to
     emit its first frame — a real part of the «refresh» the user
     hears between ayahs). The volume is zeroed for the round-trip,
     so even a late pause stays silent; every state-driving
     listener already ignores non-active elements; and the pause /
     volume restore happen only while the element is STILL a
     standby — a promotion in between always wins. A rejected
     play() (autoplay policy before any user gesture) simply skips
     the prime: promotion then behaves exactly as it did before. */
  const primeStandbyEl = (el: HTMLAudioElement) => {
    if (el === audioRef.current) return;
    primeStampRef.current.set(el, Date.now());
    const restoreVol = el.volume;
    try { el.volume = 0; } catch { /* noop */ }
    /* 0.3.1 Gapless Fix: once the muted round-trip pauses, rewind
       the standby to EXACTLY 0 while it is still a standby. The
       prime's play() leaves the playhead a few hundred ms into
       the file on slow devices, and startAyah then had to SEEK
       back to 0 at the boundary — a seek on a just-promoted
       element re-prerolls the pipeline and was a real part of
       the remaining «fraction of a second» of dead air between
       ayahs. Rewinding here, long before the boundary, makes
       promotion a pure play() resume with no seek at all. */
    const settle = () => {
      if (audioRef.current !== el) {
        try { el.pause(); } catch { /* noop */ }
        try { el.volume = volRef.current; } catch { /* noop */ }
        if (el.currentTime > 0) {
          try { el.currentTime = 0; } catch { /* noop */ }
        }
      }
    };
    let p: Promise<void> | undefined;
    try {
      p = el.play();
    } catch {
      try { el.volume = restoreVol; } catch { /* noop */ }
      return;
    }
    if (!p) {
      settle();
      return;
    }
    p.then(settle).catch(() => {
      if (audioRef.current !== el) {
        try { el.volume = restoreVol; } catch { /* noop */ }
      }
    });
  };

  /* 0.3.1 Gapless Fix: the boundary watcher. Runs on the ACTIVE
     element's timeupdate; when the current ayah has ~1.5s left,
     the NEXT ayah's pooled element is re-primed if its last prime
     is stale (> 4s old — a pipeline primed at preload time can
     cool down again over a long ayah on Android WebViews, and a
     cold decoder at the boundary is the other half of the gap).
     For short ayahs the preload prime is still fresh, so nothing
     extra happens. Repeat modes keep the ended-handler path —
     their target is the playing element itself or an element
     pooled at range start, and this watcher never interferes. */
  reprimeNextRef.current = (a: HTMLAudioElement) => {
    if (a.paused) return;
    const t = trackRef.current;
    if (!t.ayahSrc) return;
    const dur =
      Number.isFinite(a.duration) && a.duration > 0
        ? a.duration
        : (verseDursRef.current[verseIdxRef.current] ?? 0);
    if (!dur) return;
    const remaining = dur - a.currentTime;
    if (remaining > 1.5 || remaining <= 0) return;
    const n = SURAH_AYAH_COUNT[t.surahNum] ?? 0;
    const nextIdx = verseIdxRef.current + 1;
    if (nextIdx >= n) return;
    const remote = ayahFileUrl(t.ayahSrc, t.surahNum, nextIdx + 1);
    const el =
      ayahPoolRef.current.get(offlineMapRef.current.get(remote) ?? remote) ??
      ayahPoolRef.current.get(remote);
    if (!el || el === a || !el.paused || el.readyState < 2) return;
    const last = primeStampRef.current.get(el) ?? 0;
    if (Date.now() - last <= 4000) return;
    primeStandbyEl(el);
  };

  /* Phase 15: get (or build) the pooled element for one ayah file.
     Building starts a REAL preload (preload="auto" + load()), so by
     the time the previous ayah ends this element can play instantly.
     0.3.0 Hotfix: each fresh standby is also PRIMED on canplay
     (primeStandbyEl), and the pool cap rises 6 → 8 for the deeper
     preload in preloadUpcoming. */
  const poolGetAyahEl = (url: string): HTMLAudioElement => {
    const pool = ayahPoolRef.current;
    let el = pool.get(url);
    if (el && el.error) {
      pool.delete(url);
      el = undefined;
    }
    if (!el) {
      el = makeAudioEl();
      el.src = url;
      el.load();
      pool.set(url, el);
      const standby = el;
      standby.addEventListener("canplay", () => primeStandbyEl(standby), { once: true });
      if (pool.size > 8) {
        for (const [k, v] of pool) {
          if (pool.size <= 8) break;
          if (v !== audioRef.current) {
            try { v.pause(); } catch { /* noop */ }
            pool.delete(k);
          }
        }
      }
    }
    return el;
  };

  /* Ensure verseDursRef is sized for this track, seeded from the
     session cache; returns the ayah count. */
  const ensureDurArray = (t: Track): number => {
    const n = SURAH_AYAH_COUNT[t.surahNum] ?? 0;
    if (!t.ayahSrc) {
      verseDursRef.current = [];
      durKeyRef.current = "";
      return n;
    }
    /* Phase 13: the key includes the ACTIVE per-ayah source, so a
       fallback switch rebuilds the duration array from the new
       source's files instead of mixing two sources' timings. */
    const srcKey = t.ayahSrc
      ? t.ayahSrc.kind === "islamic"
        ? t.ayahSrc.edition
        : t.ayahSrc.folder
      : "full";
    const key = `${t.src}|${srcKey}|${t.surahNum}`;
    if (durKeyRef.current !== key || verseDursRef.current.length !== n) {
      durKeyRef.current = key;
      verseDursRef.current = Array.from({ length: n }, (_, i) =>
        ayahDurCache.get(ayahFileUrl(t.ayahSrc as AyahSource, t.surahNum, i + 1)) ?? null,
      );
    }
    return n;
  };

  /* Background: learn every ayah duration of the current surah from
     file metadata (2 lanes), so the total duration becomes exact and
     seeks across ayahs land precisely. Cached for the session. */
  const loadAllVerseDurations = (t: Track) => {
    if (!t.ayahSrc) return;
    const token = ++metaTokenRef.current;
    const n = ensureDurArray(t);
    let i = 0;
    const lane = async () => {
      while (i < n && metaTokenRef.current === token && trackRef.current === t) {
        const idx = i++;
        if (verseDursRef.current[idx] != null) continue;
        const d = await probeAyahDuration(
          ayahFileUrl(t.ayahSrc as AyahSource, t.surahNum, idx + 1),
        );
        if (d > 0 && trackRef.current === t && verseDursRef.current.length === n) {
          verseDursRef.current[idx] = d;
          setDurTick((x) => x + 1);
        }
      }
    };
    void lane();
    void lane();
  };

  /* Phase 15: fully preload the next TWO ayah files as pooled
     elements, so at any boundary the following ayah is already
     playable and the one after it is close behind.
     0.3.0 Hotfix: THREE ahead — on a slow connection the +2 file
     could still be mid-flight when its own boundary arrived two
     ayahs later; one more element of head-room (pool cap 8) keeps
     every natural boundary covered. */
  const preloadUpcoming = (idx: number) => {
    const t = trackRef.current;
    if (!t.ayahSrc) return;
    const n = SURAH_AYAH_COUNT[t.surahNum] ?? 0;
    for (const j of [idx + 1, idx + 2, idx + 3]) {
      if (j < n) {
        const remote = ayahFileUrl(t.ayahSrc, t.surahNum, j + 1);
        poolGetAyahEl(offlineMapRef.current.get(remote) ?? remote);
      }
    }
    /* Phase 30: warm the FIRST ayah of the neighbouring surahs in
       the queue as well. A swipe/next into a brand-new surah used to
       sit on «جارٍ تحميل التلاوة» for a whole cold fetch of its
       first ayah (reported live: swiping to Ar-Ra'd); with the head
       file already pooled (and its bytes in the HTTP cache) the new
       surah starts near-instantly. Idempotent — a pooled URL is
       returned as-is — and bounded by the pool's own cap. */
    const q = queueRef.current;
    const qi = queueIdxRef.current;
    for (const j of [qi + 1, qi - 1]) {
      const nt = q[j];
      if (nt?.ayahSrc) {
        poolGetAyahEl(ayahFileUrl(nt.ayahSrc, nt.surahNum, 1));
      }
    }
  };

  /* Phase 15: seamless ayah start. The ayah's pooled element (usually
     already preloaded by preloadUpcoming) is PROMOTED to active —
     the playing element is never re-src'd, so there is no teardown
     gap. Loading UI appears only when the element genuinely cannot
     play yet (new surah, far seek, cold cache); a natural boundary
     hand-off shows nothing and suppresses the waiting-spinner while
     it settles. Player chrome (cover, title, panel) is untouched —
     only verseIdx changes, and the progress position stays
     continuous because offsets accumulate real learned durations. */
  const startAyah = (i: number, autoplay: boolean) => {
    const t = trackRef.current;
    if (!t.ayahSrc) return;
    const n = ensureDurArray(t);
    if (n === 0) return;
    const idx = Math.min(Math.max(0, i), n - 1);
    const url = ayahFileUrl(t.ayahSrc, t.surahNum, idx + 1);
    /* Phase 17: prefer the locally stored blob when this ayah was
       really downloaded; the remote URL remains the fallback. */
    const playUrl = offlineMapRef.current.get(url) ?? url;
    const el = poolGetAyahEl(playUrl);
    const prev = audioRef.current;
    const sameEl = prev === el;
    verseIdxRef.current = idx;
    setVerseIdx(idx);
    audioRef.current = el;
    loadedSrcRef.current = playUrl;
    /* 0.3.0 Hotfix: a pooled element carries the rate/volume of its
       creation moment — re-apply the CURRENT ones at promotion, so
       a speed or volume change made mid-surah survives the
       hand-off instead of silently reverting for one ayah. */
    try {
      el.playbackRate = playbackRateRef.current;
      el.volume = volRef.current;
    } catch { /* noop */ }
    if (prev && !sameEl) {
      try { prev.pause(); } catch { /* noop */ }
    }
    // Position: a pending seek (cross-ayah seek / resume) wins; any
    // other start begins the ayah from 0 — including replaying the
    // element that just ended (repeat-one / tapping the current row).
    if (pendingSeekRef.current > 0) {
      if (el.readyState >= 1) {
        try { el.currentTime = pendingSeekRef.current; } catch { /* not seekable yet */ }
        pendingSeekRef.current = 0;
      }
      // else the active element's loadedmetadata handler applies it
    } else if (el.currentTime > 0) {
      try { el.currentTime = 0; } catch { /* noop */ }
    }
    setRawPos(el.currentTime || 0);
    const knownDur =
      (Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0) ||
      ayahDurCache.get(url) ||
      ayahDurCache.get(playUrl) ||
      0;
    if (knownDur > 0) {
      // Never zero fileDur at a boundary (that flipped the time label
      // and the word-timing base); only replace it with a real value.
      setFileDur(knownDur);
      const arr = verseDursRef.current;
      if (arr.length === n && arr[idx] == null) {
        arr[idx] = knownDur;
        setDurTick((x) => x + 1);
      }
    }
    if (el.readyState >= 2) {
      setAudioLoading(false);
      suppressLoadUntilRef.current = Date.now() + 2500;
    } else if (Date.now() >= suppressLoadUntilRef.current) {
      setAudioLoading(true);
    }
    /* 0.3.0 Hotfix: inside a natural boundary's suppression window
       (armed by the ended handler) a still-settling promoted
       element must NOT raise the loading UI — that flash at every
       ayah is the visible half of the «refresh» the user reported.
       A genuine stall still surfaces: the waiting handler raises
       the loading state once the window lapses. */
    lastPlayPosRef.current = null;
    if (autoplay) void el.play().catch(() => setPlaying(false));
    else setPlaying(false);
    preloadUpcoming(idx);
  };
  startAyahRef.current = startAyah;

  /* Resume inside an ayah-mode track: walk real durations (cache /
     metadata probes) until the target second is located, then start
     that ayah at the right offset. Phase 39: `autoplay` is false
     only for the cold-start restore, which must land on the exact
     second PAUSED — startAyah already honours a pending seek in
     both modes, so the landing point is identical. */
  const locateAndStart = async (t: Track, startAt: number, autoplay = true) => {
    const token = metaTokenRef.current;
    const n = ensureDurArray(t);
    let acc = 0;
    for (let i = 0; i < n; i++) {
      if (trackRef.current !== t || metaTokenRef.current !== token) return;
      let d = verseDursRef.current[i] ?? 0;
      if (!d) {
        d = await probeAyahDuration(ayahFileUrl(t.ayahSrc as AyahSource, t.surahNum, i + 1));
        if (d > 0) verseDursRef.current[i] = d;
      }
      if (acc + d > startAt || i === n - 1) {
        pendingSeekRef.current = Math.max(0, startAt - acc);
        startAyah(i, autoplay);
        return;
      }
      acc += d;
    }
    startAyah(0, autoplay);
  };

  /* Phase 17: fill the remote→blob URL map from IndexedDB for a
     track that has a real offline download, so the engine plays the
     stored files and only falls back to the network for anything
     missing. Old blob URLs are revoked first. */
  const primeOffline = async (t: Track): Promise<boolean> => {
    for (const u of offlineMapRef.current.values()) {
      try { URL.revokeObjectURL(u); } catch { /* noop */ }
    }
    offlineMapRef.current = new Map();
    if (!offManifestPresent((k) => prefMapRef.current.get(k), t.voiceNote ?? t.sub, t.surahNum)) return false;
    let any = false;
    for (const url of trackFileUrls(t)) {
      const blob = await offGet(url);
      if (blob) {
        offlineMapRef.current.set(url, URL.createObjectURL(blob));
        any = true;
      }
    }
    return any;
  };
  const resolvePlayUrl = (remote: string): string =>
    offlineMapRef.current.get(remote) ?? remote;

  const startTrack = (t: Track, startAt: number, q?: Track[], idx?: number) => {
    /* Phase 39: an explicit track start is the user taking over —
       the cold-start restore must never override it, and the error
       handler's fallbacks may autoplay again from here on. */
    sessionStartedRef.current = true;
    setHasTrack(true); // Phase 44: a real load — the player surfaces now exist
    restorePausedRef.current = false;
    narrStopRef.current(); // a tale never plays over a recitation
    radioStopRef.current(); // …and neither does the live radio
    /* Phase 15: a new track starts with a clean ayah pool — pooled
       elements belong to the previous surah/source and are dropped
       (the active element itself survives via audioRef if reused).
       Phase 30: one exception — a pooled element for the INCOMING
       track's first ayah (a neighbouring surah warmed while the
       player was open, see preloadUpcoming) is kept, so the new
       surah starts from the warm element instead of a cold fetch. */
    const keepKey = t.ayahSrc ? ayahFileUrl(t.ayahSrc, t.surahNum, 1) : null;
    for (const [k, el] of ayahPoolRef.current) {
      if (k === keepKey) continue;
      try { el.pause(); } catch { /* noop */ }
      ayahPoolRef.current.delete(k);
    }
    suppressLoadUntilRef.current = 0;
    if (q) {
      queueRef.current = q;
    } else {
      /* Phase 19: a lone surah play (home, favourites, search, resume,
         reciter cards…) always re-anchors Up Next to THIS reciter's
         recorded list — the favourites never feed the queue, from any
         entry point. Callers that pass an explicit queue (next/prev,
         the Up Next sheet itself, a reciter page, the one playlist
         play-all exception) keep it untouched. */
      const rq = reciterQueueFor(t.sub);
      if (rq.length > 0) queueRef.current = rq;
      setQueueLabel(null);
    }
    const found = queueRef.current.findIndex((x) => x.src === t.src && x.title === t.title && x.sub === t.sub);
    queueIdxRef.current = idx ?? (found >= 0 ? found : 0);
    setQueueState([...queueRef.current]);
    setQueueIdxState(queueIdxRef.current);
    trackRef.current = t;
    setTrack(t);
    setRawPos(0);
    setFileDur(0);
    setAudioError(false);
    setAudioLoading(true);
    failCountRef.current = 0;
    metaTokenRef.current++;
    verseIdxRef.current = 0;
    setVerseIdx(0);
    /* Phase 17: a new surah clears the advanced-repeat state (it was
       set for the previous surah's ayahs). Phase 7 test fix: history
       is NO LONGER recorded here — a load is not a listen (the track
       may fail, be a fallback probe, or be closed within a second).
       The accrual refs reset instead; recordHistoryRef fires from
       the timeupdate accrual once >= 4 REAL seconds have played
       (and from 'ended' for a short surah played to completion). */
    setRepAyahLeft(null);
    setRepRange(null);
    trackPlaySecRef.current = 0;
    histRecordedRef.current = false;
    if (t.ayahSrc) {
      verseDursRef.current = [];
      ensureDurArray(t);
      loadAllVerseDurations(t);
      /* 0.3.2 Code Review: an ayah-targeted start (see
         pendingAyahRef) begins at THAT ayah on every path below —
         including the offline-prime path, whose deferred start used
         to land on ayah 1 after the caller's jump had already
         fired. Consumed here, exactly once. */
      const pendA = pendingAyahRef.current;
      const firstAyah =
        startAt === 0 && pendA && pendA.surah === t.surahNum
          ? Math.min(Math.max(0, pendA.ayah - 1), Math.max(0, (SURAH_AYAH_COUNT[t.surahNum] ?? 1) - 1))
          : 0;
      if (pendA && pendA.surah === t.surahNum) pendingAyahRef.current = null;
      /* Phase 17: if this surah was really downloaded, prime the
         local blobs first (fast — IndexedDB reads) so even the first
         ayah plays from the device, not the network. */
      if (offManifestPresent((k) => prefMapRef.current.get(k), t.voiceNote ?? t.sub, t.surahNum)) {
        const tok = metaTokenRef.current;
        void primeOffline(t).then(() => {
          if (trackRef.current !== t || metaTokenRef.current !== tok) return;
          if (startAt > 0) void locateAndStart(t, startAt);
          else startAyah(firstAyah, true);
        });
      } else if (startAt > 0) {
        void locateAndStart(t, startAt);
      } else {
        startAyah(firstAyah, true);
      }
      return;
    }
    /* Full-file track: a pending ayah target for THIS surah stays
       armed — the verseWindows effect seeks the moment the ayah
       timings land. A pending target for a DIFFERENT surah is
       stale (a newer explicit start superseded it): drop it. */
    if (pendingAyahRef.current && pendingAyahRef.current.surah !== t.surahNum) {
      pendingAyahRef.current = null;
    }
    verseDursRef.current = [];
    /* Phase 31: startAt is an EFFECTIVE (post-offset) second; the
       element must land at startAt + startOffset — for Omar's
       Al-Baqarah a plain start (startAt 0) therefore begins at
       41.8s, the first second of «الم», never in the Fatiha
       preamble his file opens with. */
    pendingSeekRef.current = Math.max(0, startAt) + (t.startOffset ?? 0);
    lastPlayPosRef.current = null;
    const a = getAudio();
    const beginFull = () => {
      if (trackRef.current !== t) return;
      const src = resolvePlayUrl(t.src);
      loadedSrcRef.current = src;
      a.src = src;
      a.load();
      void a.play().catch(() => setPlaying(false));
    };
    if (offManifestPresent((k) => prefMapRef.current.get(k), t.voiceNote ?? t.sub, t.surahNum)) {
      void primeOffline(t).then(beginFull);
    } else {
      beginFull();
    }
  };

  handleEndedRef.current = () => {
    const a = audioRef.current;
    if (!a) return;
    const t = trackRef.current;
    /* Phase 7 test fix: a track that played to its natural end has
       REALLY been listened to, even if it is shorter than the 4s
       accrual threshold — record it, and bank the session seconds. */
    if (!histRecordedRef.current && trackPlaySecRef.current >= 1) {
      histRecordedRef.current = true;
      recordHistoryRef.current(t);
    }
    /* A finished full-surah file banks everything now; in ayah mode
       this handler runs at every ayah boundary, so it keeps the
       usual >= 20s cadence (pause/page-hide bank the remainder). */
    if (!t.ayahSrc || Math.floor(listenedRef.current) - histFlushRef.current >= 20) {
      flushHistRef.current();
    }
    if (t.ayahSrc) {
      /* 0.3.0 Hotfix: every ayah-mode branch below is a NATURAL
         boundary (advance / ayah repeat / range loop) — arm the
         loading-flash suppression BEFORE startAyah runs, so the
         promoted element can settle without the loading UI ever
         painting mid-surah (the visible «refresh» between ayahs). */
      suppressLoadUntilRef.current = Date.now() + 4000;
      /* Phase 17 advanced repeat — checked BEFORE everything else:
         (١) ayah repeat with a remaining counter (or ∞), (٢) a range
         repeat that loops back at the range's last ayah, (٣) the
         classic repeat-one pref. The counter lives in state so the
         player shows it counting down; stopping is one tap. */
      const left = repAyahLeftRef.current;
      if (left !== null && left > 1) {
        setRepAyahLeft(left === Infinity ? Infinity : left - 1);
        startAyah(verseIdxRef.current, true);
        return;
      }
      if (left !== null && left === 1) {
        setRepAyahLeft(null);
        // fall through: this play-through was the last repeat
      }
      if (left === Infinity) {
        startAyah(verseIdxRef.current, true);
        return;
      }
      const range = repRangeRef.current;
      if (range && verseIdxRef.current >= range.to - 1) {
        if (range.left === Infinity || range.left > 1) {
          const nl = range.left === Infinity ? Infinity : range.left - 1;
          const nr = { ...range, left: nl };
          repRangeRef.current = nr;
          setRepRange(nr);
          startAyah(range.from - 1, true);
          return;
        }
        setRepRange(null);
        repRangeRef.current = null;
      }
      // Repeat-one replays the current ayah in ayah mode.
      if (repeatRef.current) {
        startAyah(verseIdxRef.current, true);
        return;
      }
      const n = SURAH_AYAH_COUNT[t.surahNum] ?? 0;
      if (verseIdxRef.current < n - 1) {
        startAyah(verseIdxRef.current + 1, true);
        return;
      }
      // Last ayah finished.
      if (sleepEndOfSurahRef.current) {
        sleepEndOfSurahRef.current = false;
        setSleepEndOfSurah(false);
        setPlaying(false);
        showToast("انتهت السورة — توقّف مؤقّت النوم كما اخترت");
        return;
      }
      if (repSurahRef.current) {
        startAyah(0, true);
        return;
      }
      // — fall through to the queue logic below.
    } else if (repeatRef.current) {
      // Repeat-one: actually replay the same file (from its
      // startOffset — a skipped preamble never replays either).
      try { a.currentTime = t.startOffset ?? 0; } catch { /* noop */ }
      void a.play().catch(() => setPlaying(false));
      return;
    }
    /* Phase 17: full-file mode — sleep-at-surah-end and surah repeat
       are honoured here too (ayah mode handled them above). */
    if (!t.ayahSrc) {
      if (sleepEndOfSurahRef.current) {
        sleepEndOfSurahRef.current = false;
        setSleepEndOfSurah(false);
        setPlaying(false);
        showToast("انتهت السورة — توقّف مؤقّت النوم كما اخترت");
        return;
      }
      if (repSurahRef.current) {
        try { a.currentTime = t.startOffset ?? 0; } catch { /* noop */ }
        void a.play().catch(() => setPlaying(false));
        return;
      }
    }
    const q = queueRef.current;
    const idx = queueIdxRef.current;
    let next = idx + 1;
    if (shuffleRef.current && q.length > 1) {
      do { next = Math.floor(Math.random() * q.length); } while (next === idx);
    }
    if (next >= q.length) {
      if (loopRef.current) next = 0;
      else { setPlaying(false); return; }
    }
    const nt = q[next];
    if (nt) startTrack(nt, 0, q, next);
  };

  const loadTrack = (t: Track, startAt: number, open: boolean, q?: Track[], idx?: number) => {
    startTrack(t, startAt, q, idx);
    if (open) setPlayerOpen(true);
  };
  /* ---------- Phase 39: cold-start session restore ----------
     The saved resume point used to reach the player ONLY through
     the Home «متابعة الاستماع» card's explicit tap, so every cold
     open showed the default Yusuf track at ٠:٠٠ no matter where the
     user had stopped — the user's complaint («بيبدا عند سورة يوسف»).
     Now the player itself re-opens on the last surah + reciter at
     the exact saved second, PAUSED: the standing rule is that
     nothing ever sounds on open, so this mirrors startTrack's state
     and queue setup minus the history writes (a restore is not a
     new play) and minus every play() call. The file/ayah is really
     loaded (paused), so the duration is real and one tap on play
     continues from the exact second. */
  const restoreLastSession = (t: Track, sec: number) => {
    restorePausedRef.current = true;
    setHasTrack(true); // Phase 44: a restored real resume point IS a loaded track
    const rq = reciterQueueFor(t.sub);
    if (rq.length > 0) queueRef.current = rq;
    setQueueLabel(null);
    const found = queueRef.current.findIndex(
      (x) => x.src === t.src && x.title === t.title && x.sub === t.sub,
    );
    queueIdxRef.current = found >= 0 ? found : 0;
    setQueueState([...queueRef.current]);
    setQueueIdxState(queueIdxRef.current);
    trackRef.current = t;
    setTrack(t);
    setRawPos(0);
    setFileDur(0);
    setAudioError(false);
    setAudioLoading(false);
    failCountRef.current = 0;
    metaTokenRef.current++;
    verseIdxRef.current = 0;
    setVerseIdx(0);
    setPlaying(false);
    if (t.ayahSrc) {
      verseDursRef.current = [];
      ensureDurArray(t);
      loadAllVerseDurations(t);
      /* Same offline priming as startTrack: a downloaded surah
         restores from the device, not the network. */
      if (offManifestPresent((k) => prefMapRef.current.get(k), t.voiceNote ?? t.sub, t.surahNum)) {
        const tok = metaTokenRef.current;
        void primeOffline(t).then(() => {
          if (trackRef.current !== t || metaTokenRef.current !== tok) return;
          void locateAndStart(t, Math.max(0, sec), false);
        });
      } else {
        void locateAndStart(t, Math.max(0, sec), false);
      }
      return;
    }
    verseDursRef.current = [];
    /* Full-file: sec is EFFECTIVE time; the element lands at
       sec + startOffset via the pending seek on loadedmetadata, and
       rawPos is pre-set to the same element time so the UI shows
       the saved second from the first frame. */
    pendingSeekRef.current = Math.max(0, sec) + (t.startOffset ?? 0);
    setRawPos(Math.max(0, sec) + (t.startOffset ?? 0));
    lastPlayPosRef.current = null;
    const a = getAudio();
    const beginPaused = () => {
      if (trackRef.current !== t) return;
      const src = resolvePlayUrl(t.src);
      loadedSrcRef.current = src;
      setAudioLoading(true);
      a.src = src;
      a.load();
    };
    if (offManifestPresent((k) => prefMapRef.current.get(k), t.voiceNote ?? t.sub, t.surahNum)) {
      const tok = metaTokenRef.current;
      void primeOffline(t).then(() => {
        if (trackRef.current !== t || metaTokenRef.current !== tok) return;
        beginPaused();
      });
    } else {
      beginPaused();
    }
  };
  /* Runs exactly once, as soon as the saved prefs land: if a resume
     point exists and the user has not already started something in
     the first moments, the player re-opens on it. A point at second
     ٠ on the very track the app would have shown anyway is skipped
     (nothing to restore — and no pointless file load). */
  useEffect(() => {
    if (coldRestoreDoneRef.current) return;
    if (!prefsQuery.data) return;
    /* Phase 44: never restore from prefs that a new version's
       first-boot wipe is about to erase — wait until the clean
       start has settled, then read the (possibly wiped) prefs. */
    if (!cleanStartSettled) return;
    coldRestoreDoneRef.current = true;
    if (sessionStartedRef.current) return;
    const rs = resumeSaved;
    if (!rs) return;
    const t = makeTrack(rs.title, rs.sub, SURAH_NAMES[rs.surah] ?? "", rs.surah);
    const cur = trackRef.current;
    if (rs.sec <= 0 && t.src === cur.src && t.sub === cur.sub && t.surahNum === cur.surahNum) return;
    restoreLastSession(t, Math.max(0, rs.sec));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefsQuery.data, resumeSaved, cleanStartSettled]);
  /* ---------- Tale narration engine ----------
     Phase 12 (Web Speech API): one utterance per paragraph, chained
     by onend. 0.3.0 — Audio Stories Integration: the PRIMARY engine
     is now the bundled recorded narration (its own <audio> element);
     the highlighted paragraph is derived from the element's real
     playback position against timings measured from the actual
     recordings (STORY_AUDIO_TIMINGS), so sync cannot drift. Device
     TTS (speakPara) survives ONLY as the fallback when a recording
     is missing or fails to play, and the UI labels it as such.
     Starting a tale pauses the recitation and the radio, and
     startTrack/togglePlay stop a tale — sources never overlap.
     NOTHING here ever starts on its own: every entry point is an
     explicit play press by the user. */
  const pickArabicVoice = (): SpeechSynthesisVoice | null => {
    try {
      const vs = window.speechSynthesis.getVoices();
      return vs.find((v) => v.lang && v.lang.toLowerCase().startsWith("ar")) ?? null;
    } catch {
      return null;
    }
  };
  const stopNarration = () => {
    narrTokenRef.current += 1;
    /* Clear the loaded-episode key FIRST, so an error event raised
       by unloading the element below can never be mistaken for a
       playback failure and resurrect the tale as TTS. */
    storyAudioKeyRef.current = "";
    const sa = storyAudioRef.current;
    if (sa) {
      try {
        sa.pause();
        sa.removeAttribute("src");
        sa.load();
      } catch {
        /* noop */
      }
    }
    if (synthSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* noop */
      }
    }
    setNarration(null);
  };
  narrStopRef.current = stopNarration;
  /* The story narration element, created lazily on first use. Its
     handlers read narrationRef (never stale state) and reach the
     engine through refs, because the element outlives renders. */
  const getStoryAudio = (): HTMLAudioElement => {
    if (storyAudioRef.current) return storyAudioRef.current;
    const a = new Audio();
    a.preload = "auto";
    a.addEventListener("timeupdate", () => {
      const n = narrationRef.current;
      if (!n || n.mode !== "audio") return;
      const t = STORY_AUDIO_TIMINGS[storyAudioKey(n.storyId, n.ep)];
      const pos = a.currentTime;
      let para = n.para;
      if (t) {
        const idx = t.paras.findIndex((p) => pos >= p.start && pos < p.end);
        if (idx >= 0) para = idx;
        /* In the short silence between paragraphs the highlight
           simply stays on the paragraph just heard. */
      }
      setNarration((cur) => (cur && cur.mode === "audio" ? { ...cur, pos, para } : cur));
    });
    a.addEventListener("loadedmetadata", () => {
      const d = Number.isFinite(a.duration) ? a.duration : 0;
      if (d > 0) {
        setNarration((cur) => (cur && cur.mode === "audio" ? { ...cur, dur: d } : cur));
      }
    });
    a.addEventListener("ended", () => {
      const n = narrationRef.current;
      if (!n || n.mode !== "audio") return;
      const tale = STORY_TALES[n.storyId];
      if (tale && n.ep + 1 < tale.episodes.length) {
        playStoryAudioRef.current(n.storyId, n.ep + 1, 0);
      } else {
        narrStopRef.current();
      }
    });
    a.addEventListener("error", () => {
      const n = narrationRef.current;
      if (!n || n.mode !== "audio") return;
      if (storyAudioKeyRef.current !== storyAudioKey(n.storyId, n.ep)) return;
      /* The recording itself failed — device TTS takes over from the
         current paragraph, labelled in the UI as the fallback. */
      speakParaRef.current(n.storyId, n.ep, n.para, n.rate);
    });
    storyAudioRef.current = a;
    return a;
  };
  const speakPara = (storyId: string, ep: number, para: number, rate: number) => {
    if (!synthSupported) return;
    const tale = STORY_TALES[storyId];
    const episode = tale?.episodes[ep];
    if (!tale || !episode) return;
    /* Same view-follow as the recorded engine: when the TTS chain
       flows into the next episode, an open episode screen follows. */
    if (storyPageId === storyId && storyEpView !== null && storyEpView !== ep) {
      setStoryEpView(ep);
    }
    try {
      getAudio().pause();
    } catch {
      /* noop */
    }
    setPlaying(false);
    radioStopRef.current();
    /* TTS is taking over (fallback): silence the recorded-narration
       element and forget its loaded episode. */
    storyAudioKeyRef.current = "";
    const sa = storyAudioRef.current;
    if (sa) {
      try {
        sa.pause();
      } catch {
        /* noop */
      }
    }
    const text = episode.paras[para];
    if (text === undefined) {
      // Episode finished — flow into the next one, or end the tale.
      if (ep + 1 < tale.episodes.length) speakPara(storyId, ep + 1, 0, rate);
      else stopNarration();
      return;
    }
    const token = narrTokenRef.current + 1;
    narrTokenRef.current = token;
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* noop */
    }
    setNarration({ storyId, ep, para, status: "speaking", rate, mode: "tts", pos: 0, dur: 0 });
    // A short beat after cancel(): some browsers drop an utterance
    // spoken in the same tick as a cancel.
    window.setTimeout(() => {
      if (narrTokenRef.current !== token) return;
      const u = new SpeechSynthesisUtterance(text);
      const voice = pickArabicVoice();
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang;
      } else {
        u.lang = "ar-SA";
      }
      u.rate = rate;
      u.onend = () => {
        if (narrTokenRef.current === token) speakPara(storyId, ep, para + 1, rate);
      };
      u.onerror = () => {
        if (narrTokenRef.current === token) speakPara(storyId, ep, para + 1, rate);
      };
      try {
        window.speechSynthesis.speak(u);
      } catch {
        setNarration(null);
      }
    }, 60);
  };
  speakParaRef.current = speakPara;
  /* 0.3.0: play an episode's RECORDED narration from a paragraph.
     Only ever called from an explicit user press (episode play
     button, «استمع للحكاية», mini-bar/episode stepping, or the
     ended-chain of an episode the user started) — never on open. */
  const playStoryAudio = (storyId: string, ep: number, para: number) => {
    const tale = STORY_TALES[storyId];
    const episode = tale?.episodes[ep];
    if (!tale || !episode) return;
    /* If the listener is watching this story's episode screen, the
       view follows the playing episode (player episode-stepping and
       the ended-chain both land here). */
    if (storyPageId === storyId && storyEpView !== null && storyEpView !== ep) {
      setStoryEpView(ep);
    }
    const key = storyAudioKey(storyId, ep);
    const src = STORY_AUDIO_SRC[key];
    const timing = STORY_AUDIO_TIMINGS[key];
    const rate = narrationRef.current?.rate ?? 1;
    if (!src || !timing) {
      /* No recording for this episode — device TTS fallback. */
      speakPara(storyId, ep, para, rate);
      return;
    }
    /* A tale never overlaps the recitation or the radio. */
    try {
      getAudio().pause();
    } catch {
      /* noop */
    }
    setPlaying(false);
    radioStopRef.current();
    if (synthSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* noop */
      }
    }
    narrTokenRef.current += 1;
    const a = getStoryAudio();
    const startAt = timing.paras[para]?.start ?? 0;
    if (storyAudioKeyRef.current !== key) {
      storyAudioKeyRef.current = key;
      a.src = src;
      a.load();
      if (startAt > 0) {
        /* Apply the seek once the metadata lands — a currentTime set
           before it can be dropped by some WebViews. */
        const onMeta = () => {
          try {
            a.currentTime = startAt;
          } catch {
            /* noop */
          }
          a.removeEventListener("loadedmetadata", onMeta);
        };
        a.addEventListener("loadedmetadata", onMeta);
      }
    } else {
      try {
        a.currentTime = startAt;
      } catch {
        /* noop */
      }
    }
    a.playbackRate = rate;
    setNarration({
      storyId,
      ep,
      para,
      status: "speaking",
      rate,
      mode: "audio",
      pos: startAt,
      dur: timing.duration,
    });
    void a.play().catch(() => {
      /* A rejected play() also fires when the user paused/stopped in
         the same instant — only a still-live audio session for this
         very episode counts as a real failure and falls back. */
      const cur = narrationRef.current;
      if (cur && cur.mode === "audio" && cur.status === "speaking" && cur.storyId === storyId && cur.ep === ep) {
        speakPara(storyId, ep, para, rate);
      }
    });
  };
  playStoryAudioRef.current = playStoryAudio;
  /* Seek within the playing episode (audio mode). The paragraph
     highlight follows the new position immediately; timeupdate
     keeps it exact from there. */
  const seekStoryAudio = (sec: number) => {
    const n = narrationRef.current;
    if (!n || n.mode !== "audio") return;
    const a = storyAudioRef.current;
    const timing = STORY_AUDIO_TIMINGS[storyAudioKey(n.storyId, n.ep)];
    if (!a || !timing) return;
    const clamped = Math.min(Math.max(0, sec), timing.duration);
    try {
      a.currentTime = clamped;
    } catch {
      /* noop */
    }
    const idx = timing.paras.findIndex((p) => clamped >= p.start && clamped < p.end);
    setNarration((cur) =>
      cur && cur.mode === "audio" ? { ...cur, pos: clamped, para: idx >= 0 ? idx : cur.para } : cur,
    );
  };
  const skipStoryAudio = (delta: number) => {
    const n = narrationRef.current;
    if (n?.mode === "audio") seekStoryAudio(n.pos + delta);
  };
  /* 0.3.1 (Saif): the story player's seek lane is a custom pointer
     lane cloned from the main Quran player's — the native
     <input type="range"> rendered in the WebView as a fat empty
     capsule with a tiny white dot moving inside it, nothing like
     the rest of the app. Same RTL math as seekFromClientX:
     progress grows from the right edge. */
  const storySeekBarRef = useRef<HTMLDivElement | null>(null);
  const storySeekingRef = useRef(false);
  const storySeekFromClientX = (clientX: number) => {
    const el = storySeekBarRef.current;
    const n = narrationRef.current;
    if (!el || !n || n.mode !== "audio" || n.dur <= 0) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0) return;
    const ratio = Math.min(1, Math.max(0, (r.right - clientX) / r.width));
    seekStoryAudio(ratio * n.dur);
  };
  const pauseNarration = () => {
    if (narrationRef.current?.mode === "audio") {
      try {
        storyAudioRef.current?.pause();
      } catch {
        /* noop */
      }
      setNarration((n) => (n ? { ...n, status: "paused" } : n));
      return;
    }
    if (!synthSupported) return;
    try {
      window.speechSynthesis.pause();
    } catch {
      /* noop */
    }
    setNarration((n) => (n ? { ...n, status: "paused" } : n));
  };
  const resumeNarration = () => {
    const n = narrationRef.current;
    if (n?.mode === "audio") {
      const a = storyAudioRef.current;
      setNarration((cur) => (cur ? { ...cur, status: "speaking" } : cur));
      if (a) {
        void a.play().catch(() => {
          const cur = narrationRef.current;
          if (cur && cur.mode === "audio" && cur.storyId === n.storyId && cur.ep === n.ep) {
            speakPara(cur.storyId, cur.ep, cur.para, cur.rate);
          }
        });
      }
      return;
    }
    if (!synthSupported) return;
    try {
      window.speechSynthesis.resume();
    } catch {
      /* noop */
    }
    setNarration((n2) => (n2 ? { ...n2, status: "speaking" } : n2));
  };
  const toggleNarrationPause = () => {
    if (!narration) return;
    if (narration.status === "speaking") pauseNarration();
    else resumeNarration();
  };
  const stepPara = (dir: 1 | -1) => {
    if (!narration) return;
    if (narration.mode === "audio") {
      const timing = STORY_AUDIO_TIMINGS[storyAudioKey(narration.storyId, narration.ep)];
      const tale = STORY_TALES[narration.storyId];
      if (!timing || !tale) return;
      const target = narration.para + dir;
      if (target < 0) {
        if (narration.ep > 0) {
          const prevParas = tale.episodes[narration.ep - 1]?.paras.length ?? 1;
          playStoryAudio(narration.storyId, narration.ep - 1, prevParas - 1);
        } else {
          seekStoryAudio(0);
        }
        return;
      }
      if (target >= timing.paras.length) {
        if (narration.ep + 1 < tale.episodes.length) {
          playStoryAudio(narration.storyId, narration.ep + 1, 0);
        }
        return;
      }
      seekStoryAudio(timing.paras[target]?.start ?? 0);
      return;
    }
    speakPara(narration.storyId, narration.ep, Math.max(0, narration.para + dir), narration.rate);
  };
  /* Player-level episode stepping: starts the adjacent episode in
     whichever engine is live (recorded audio normally). */
  const stepEpisode = (dir: 1 | -1) => {
    if (!narration) return;
    const tale = STORY_TALES[narration.storyId];
    if (!tale) return;
    const target = narration.ep + dir;
    if (target < 0 || target >= tale.episodes.length) return;
    if (narration.mode === "audio") playStoryAudio(narration.storyId, target, 0);
    else speakPara(narration.storyId, target, 0, narration.rate);
  };
  const setNarrationRate = (rate: number) => {
    if (!narration) return;
    if (narration.mode === "audio") {
      const a = storyAudioRef.current;
      if (a) a.playbackRate = rate;
      setNarration((cur) => (cur ? { ...cur, rate } : cur));
      return;
    }
    speakPara(narration.storyId, narration.ep, narration.para, rate);
  };
  const openStory = (id: string) => {
    setStoryPageId(id);
    setStoryEpView(null);
  };
  const openStoryEpisode = (id: string, ep: number) => {
    setStoryPageId(id);
    setStoryEpView(ep);
  };
  const listenToEpisode = (id: string, ep: number) => {
    openStoryEpisode(id, ep);
    playStoryAudio(id, ep, 0);
  };
  /* Warm the voice list (it loads async in most browsers) and make
     sure no tale keeps speaking after the app unmounts. */
  useEffect(() => {
    if (!synthSupported) return;
    const warm = () => pickArabicVoice();
    warm();
    window.speechSynthesis.addEventListener?.("voiceschanged", warm);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", warm);
      narrTokenRef.current += 1;
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* noop */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* No tale sound survives the app unmounting (recorded audio). */
  useEffect(() => {
    return () => {
      try {
        storyAudioRef.current?.pause();
      } catch {
        /* noop */
      }
    };
  }, []);
  /* Keep the spoken paragraph in view on the tale screen. Audio mode
     updates the narration state several times a second (position),
     so the scroll fires only when the PARAGRAPH actually changes. */
  const narrScrollKeyRef = useRef<string>("");
  useEffect(() => {
    if (
      storyPageId &&
      storyEpView !== null &&
      narration &&
      narration.storyId === storyPageId &&
      narration.ep === storyEpView
    ) {
      const key = `${narration.storyId}:${narration.ep}:${narration.para}`;
      if (narrScrollKeyRef.current === key) return;
      narrScrollKeyRef.current = key;
      paraRefs.current[narration.para]?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [narration, storyPageId, storyEpView]);
  const stepTrack = (dir: 1 | -1) => {
    const a = getAudio();
    const t = trackRef.current;
    if (dir === -1) {
      // Spotify-style: prev first restarts the current track.
      const globalPos = t.ayahSrc
        ? (offsetsRef.current.offsets[verseIdxRef.current] ?? 0) + a.currentTime
        : a.currentTime - (t.startOffset ?? 0);
      if (globalPos > 3) {
        if (t.ayahSrc) startAyah(0, !a.paused);
        else {
          a.currentTime = t.startOffset ?? 0;
          setRawPos(t.startOffset ?? 0);
        }
        return;
      }
    }
    const q = queueRef.current;
    if (q.length === 0) return;
    let next: number;
    if (dir === 1 && shuffleRef.current && q.length > 1) {
      do { next = Math.floor(Math.random() * q.length); } while (next === queueIdxRef.current);
    } else {
      next = (queueIdxRef.current + dir + q.length) % q.length;
    }
    const nt = q[next];
    if (nt) loadTrack(nt, 0, playerOpen, q, next);
  };
  /* Phase 20: swipe track change — same queue walk as stepTrack but
     WITHOUT the «prev restarts the current track» rule: a horizontal
     swipe always switches surah, in both directions. The queue wraps
     (first ↔ last), so a swipe at either end never breaks. */
  const stepTrackSwipe = (dir: 1 | -1) => {
    const q = queueRef.current;
    if (q.length === 0) return;
    let next: number;
    if (dir === 1 && shuffleRef.current && q.length > 1) {
      do { next = Math.floor(Math.random() * q.length); } while (next === queueIdxRef.current);
    } else {
      next = (queueIdxRef.current + dir + q.length) % q.length;
    }
    const nt = q[next];
    if (nt) loadTrack(nt, 0, true, q, next);
  };
  /* Phase 20: gesture engine — attached ONLY to the cover stage, the
     title row and the drag handle. The verses panel, the seek bar,
     the bottom sheets and every list live outside those nodes, so
     their scrolling / seeking is never intercepted. A plain tap
     (no direction lock) changes nothing, so buttons inside the
     title row keep working with no delay; a completed drag sets
     suppressClickRef so the click that follows the pointerup is
     swallowed instead of toggling a button by accident. */
  const gestureStart = (e: ReactPointerEvent, verticalOnly: boolean) => {
    if (gestureRef.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    gestureRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startT: performance.now(),
      lock: null,
      dx: 0,
      dy: 0,
      verticalOnly,
    };
  };
  const gestureMove = (e: ReactPointerEvent) => {
    const g = gestureRef.current;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    g.dx = dx;
    g.dy = dy;
    if (!g.lock) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      g.lock = !g.verticalOnly && Math.abs(dx) > Math.abs(dy) ? "h" : "v";
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        /* capture is a nicety, not a requirement */
      }
    }
    if (g.lock === "v") {
      const main = playerMainRef.current;
      if (main) {
        main.style.transition = "none";
        main.style.transform = `translateY(${dy > 0 ? dy : dy * 0.25}px)`;
      }
    } else {
      const cover = coverSwipeRef.current;
      if (cover) {
        cover.style.transition = "none";
        cover.style.transform = `translateX(${dx}px)`;
        cover.style.opacity = String(Math.max(0.5, 1 - Math.abs(dx) / 520));
      }
    }
  };
  const gestureSnapBack = () => {
    const main = playerMainRef.current;
    if (main) {
      main.style.transition = "transform 260ms cubic-bezier(0.22, 0.9, 0.3, 1)";
      main.style.transform = "";
      window.setTimeout(() => {
        if (main) main.style.transition = "";
      }, 280);
    }
    const cover = coverSwipeRef.current;
    if (cover) {
      cover.style.transition =
        "transform 260ms cubic-bezier(0.22, 0.9, 0.3, 1), opacity 260ms ease";
      cover.style.transform = "";
      cover.style.opacity = "";
      window.setTimeout(() => {
        if (cover) cover.style.transition = "";
      }, 280);
    }
  };
  const gestureEnd = (e: ReactPointerEvent) => {
    const g = gestureRef.current;
    if (!g || e.pointerId !== g.id) return;
    gestureRef.current = null;
    if (!g.lock) return; // plain tap — buttons keep their click
    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 400);
    if (g.lock === "v") {
      const dt = Math.max(1, performance.now() - g.startT);
      const velocity = g.dy / dt; // px per ms, downward positive
      if (g.dy > 120 || (g.dy > 48 && velocity > 0.55)) {
        const main = playerMainRef.current;
        if (main) {
          main.style.transition = "transform 240ms cubic-bezier(0.32, 0.72, 0.35, 1)";
          main.style.transform = "translateY(103%)";
        }
        if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = window.setTimeout(() => {
          setPlayerOpen(false);
          setPlayerSheet(null);
          const m = playerMainRef.current;
          if (m) {
            m.style.transition = "none";
            m.style.transform = "";
          }
        }, 235);
      } else {
        gestureSnapBack();
      }
      return;
    }
    // Horizontal: swipe LEFT (dx < 0) = next surah, swipe RIGHT = previous.
    const dx = g.dx;
    if (Math.abs(dx) > 80) {
      const dir: 1 | -1 = dx < 0 ? 1 : -1;
      const cover = coverSwipeRef.current;
      if (cover) {
        cover.style.transition = "transform 180ms ease-in, opacity 180ms ease-in";
        cover.style.transform = `translateX(${dx < 0 ? -340 : 340}px)`;
        cover.style.opacity = "0";
      }
      if (swipeTimerRef.current) window.clearTimeout(swipeTimerRef.current);
      swipeTimerRef.current = window.setTimeout(() => {
        stepTrackSwipe(dir);
        // The new cover slides in from the side opposite the swipe.
        setCoverAnim(dir === 1 ? "in-right" : "in-left");
        const c = coverSwipeRef.current;
        if (c) {
          c.style.transition = "none";
          c.style.transform = "";
          c.style.opacity = "";
        }
        window.setTimeout(() => setCoverAnim(null), 420);
      }, 185);
    } else {
      gestureSnapBack();
    }
  };
  const gestureCancel = (e: ReactPointerEvent) => {
    const g = gestureRef.current;
    if (!g || e.pointerId !== g.id) return;
    gestureRef.current = null;
    if (g.lock) gestureSnapBack();
  };
  const gestureClickCapture = (e: ReactMouseEvent) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };
  /* ---------- 0.3.1: mini-player swipe gestures (user request) ----------
     Attached ONLY to the recitation mini bar's own row — never to
     the tab bar beneath it. Same conventions as the Phase 20
     engine: direction lock after 10px of decisive movement,
     pointer capture, the bar follows the finger with a fade, a
     drag under the 72px threshold snaps back untouched, and the
     trailing synthetic click is swallowed so no button fires by
     accident. Swipe LEFT = next surah, swipe RIGHT = previous —
     the player's own button directions — through the same queue
     walk as a cover swipe (always switches, wraps at both ends),
     except the full player does NOT open. Swipe DOWN closes the
     mini player: playback stops completely and the bar hides,
     while the saved resume point and history stay exactly as
     they were (closing is not deleting). Plain taps never lock,
     so open / favourite / restart / play / next keep their
     clicks, and the bar lives in the fixed dock, outside every
     scrolling surface, so page scroll is never intercepted. */
  const stepTrackSwipeMini = (dir: 1 | -1) => {
    const q = queueRef.current;
    if (q.length === 0) return;
    let next: number;
    if (dir === 1 && shuffleRef.current && q.length > 1) {
      do { next = Math.floor(Math.random() * q.length); } while (next === queueIdxRef.current);
    } else {
      next = (queueIdxRef.current + dir + q.length) % q.length;
    }
    const nt = q[next];
    if (nt) loadTrack(nt, 0, playerOpen, q, next);
  };
  const closeMiniPlayer = () => {
    const a = audioRef.current;
    if (a) {
      try { a.pause(); } catch { /* noop */ }
    }
    /* The pause listener banks the session's real seconds and
       persists the exact resume point, so a swipe-close loses
       nothing: Home's «متابعة الاستماع» still returns here. */
    setHasTrack(false);
  };
  const miniBarReset = () => {
    const bar = miniBarRef.current;
    if (!bar) return;
    bar.style.transition = "none";
    bar.style.transform = "";
    bar.style.opacity = "";
  };
  const miniSnapBack = () => {
    const bar = miniBarRef.current;
    if (!bar) return;
    bar.style.transition = "transform 260ms cubic-bezier(0.22, 0.9, 0.3, 1), opacity 260ms ease";
    bar.style.transform = "";
    bar.style.opacity = "";
    window.setTimeout(() => {
      if (bar) bar.style.transition = "";
    }, 280);
  };
  const miniGestureStart = (e: ReactPointerEvent) => {
    if (!miniGestures) return; // «إيماءات المشغّل المصغّر» customization is off
    if (miniGestureRef.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    miniGestureRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lock: null,
      dx: 0,
      dy: 0,
    };
  };
  const miniGestureMove = (e: ReactPointerEvent) => {
    const g = miniGestureRef.current;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    g.dx = dx;
    g.dy = dy;
    if (!g.lock) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      g.lock = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        /* capture is a nicety, not a requirement */
      }
    }
    const bar = miniBarRef.current;
    if (!bar) return;
    bar.style.transition = "none";
    if (g.lock === "v") {
      bar.style.transform = `translateY(${dy > 0 ? dy : dy * 0.25}px)`;
      bar.style.opacity = String(Math.max(0.45, 1 - Math.max(0, dy) / 300));
    } else {
      bar.style.transform = `translateX(${dx}px)`;
      bar.style.opacity = String(Math.max(0.5, 1 - Math.abs(dx) / 520));
    }
  };
  const miniGestureEnd = (e: ReactPointerEvent) => {
    const g = miniGestureRef.current;
    if (!g || e.pointerId !== g.id) return;
    miniGestureRef.current = null;
    if (!g.lock) return; // plain tap — buttons keep their click
    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 400);
    const bar = miniBarRef.current;
    if (miniTimerRef.current) window.clearTimeout(miniTimerRef.current);
    if (g.lock === "v") {
      if (g.dy > 72) {
        if (bar) {
          bar.style.transition = "transform 200ms ease-in, opacity 200ms ease-in";
          bar.style.transform = "translateY(110%)";
          bar.style.opacity = "0";
        }
        miniTimerRef.current = window.setTimeout(() => {
          closeMiniPlayer();
          miniBarReset();
        }, 195);
      } else {
        miniSnapBack();
      }
      return;
    }
    if (Math.abs(g.dx) > 72) {
      const dir: 1 | -1 = g.dx < 0 ? 1 : -1;
      if (bar) {
        bar.style.transition = "transform 180ms ease-in, opacity 180ms ease-in";
        bar.style.transform = `translateX(${g.dx < 0 ? -340 : 340}px)`;
        bar.style.opacity = "0";
      }
      miniTimerRef.current = window.setTimeout(() => {
        stepTrackSwipeMini(dir);
        miniBarReset();
      }, 185);
    } else {
      miniSnapBack();
    }
  };
  const miniGestureCancel = (e: ReactPointerEvent) => {
    const g = miniGestureRef.current;
    if (!g || e.pointerId !== g.id) return;
    miniGestureRef.current = null;
    if (g.lock) miniSnapBack();
  };
  /* ---------- Phase 17: sleep timer engine ----------
     A 500ms ticker drives the visible countdown; during the final
     10 seconds the active element's volume ramps down linearly, and
     at zero playback pauses and full volume is restored for the next
     explicit play. «نهاية السورة» mode is handled in the ended
     handler via sleepEndOfSurahRef. */
  const setSleepMinutes = (mins: number | null) => {
    if (mins === null) {
      sleepRef.current = null;
      setSleepLeft(null);
      setSleepEndOfSurah(false);
      sleepEndOfSurahRef.current = false;
      const a = audioRef.current;
      if (a) a.volume = volRef.current;
      return;
    }
    sleepRef.current = { deadline: Date.now() + mins * 60_000, total: mins * 60 };
    setSleepLeft(mins * 60);
    setSleepEndOfSurah(false);
    sleepEndOfSurahRef.current = false;
    showToast(`مؤقّت النوم: إيقاف بعد ${toAr(mins)} دقيقة`);
  };
  const setSleepToSurahEnd = () => {
    sleepRef.current = null;
    setSleepLeft(null);
    setSleepEndOfSurah(true);
    sleepEndOfSurahRef.current = true;
    showToast("مؤقّت النوم: إيقاف عند نهاية السورة");
  };
  useEffect(() => {
    if (!sleepRef.current && sleepLeft === null) return;
    const iv = setInterval(() => {
      const s = sleepRef.current;
      if (!s) return;
      const left = Math.max(0, Math.round((s.deadline - Date.now()) / 1000));
      setSleepLeft(left);
      const a = audioRef.current;
      if (a && left <= 10 && left > 0) a.volume = volRef.current * Math.max(0.05, left / 10);
      if (left <= 0) {
        sleepRef.current = null;
        setSleepLeft(null);
        if (a) {
          a.pause();
          a.volume = volRef.current;
        }
        setPlaying(false);
        showToast("توقّفت التلاوة — مؤقّت النوم");
      }
    }, 500);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sleepLeft !== null]);
  /* ---------- Phase 17: REAL offline download / delete ----------
     Fetches every file of the track and stores the blobs; progress
     is shown honestly, and the prefs manifest is written ONLY after
     every file is stored. Any failure removes the partial manifest
     claim and says so. */
  const downloadTrackOffline = async (t: Track) => {
    if (offProgress) return;
    const urls = trackFileUrls(t);
    const key = offKeyOf(t.voiceNote ?? t.sub, t.surahNum);
    if (offManifestPresent((k) => prefMapRef.current.get(k), t.voiceNote ?? t.sub, t.surahNum)) {
      showToast("السورة محمّلة على الجهاز بالفعل");
      return;
    }
    setOffProgress({ label: `${t.title} — ${t.sub}`, done: 0, total: urls.length });
    let bytes = 0;
    try {
      for (let i = 0; i < urls.length; i++) {
        const url = urls[i] as string;
        const existing = await offGet(url);
        if (!existing) {
          const r = await fetch(url);
          if (!r.ok) throw new Error(`http ${r.status}`);
          const blob = await r.blob();
          if (!(await offPut(url, blob))) throw new Error("storage unavailable");
          bytes += blob.size;
        } else {
          bytes += existing.size;
        }
        setOffProgress({ label: `${t.title} — ${t.sub}`, done: i + 1, total: urls.length });
      }
      aiSaveRef.current({ key, value: `${bytes}:${urls.length}` });
      // If this is the playing track, prime the local copies now.
      if (trackRef.current.src === t.src && trackRef.current.sub === t.sub) {
        void primeOffline(t);
      }
      showToast("تم تنزيل السورة على الجهاز — تعمل بدون إنترنت");
    } catch {
      showToast("تعذّر إتمام التنزيل على هذا الجهاز — لم يُحفظ تنزيل مكتمل");
    } finally {
      setOffProgress(null);
    }
  };
  const deleteOffline = async (voice: string, surah: number) => {
    const t = makeTrack(`سورة ${SURAH_NAMES[surah] ?? surah}`, voice, "", surah);
    for (const url of trackFileUrls(t)) await offDelete(url);
    setPrefMut.mutate({ key: offKeyOf(voice, surah), value: "0:0" });
    // prefs have no delete-one API; an empty value reads as absent in
    // every consumer (they check key presence via value truthiness
    // below) — so also drop it from the manifest list by value check.
    showToast("حُذف التنزيل من الجهاز");
  };
  /* ---------- Phase 17: Quran text search ----------
     Primary: Quran.com API v4 search (real verse text). Fallback:
     the locally cached surahs already on this device. A result tap
     plays that ayah in the favourite reciter's voice or opens its
     tafsir — the text shown is always the API's own. */
  /* Phase 29 root-cause fix — «بحثت عن الفاتحه فطلع لا نتائج»:
     (١) the request carried language=ar, and with that parameter
     the Quran.com search endpoint answers 204 No Content (empty
     body) even for queries with thousands of hits — verified live:
     q=الله&language=ar → 204, the same query without it → 200 with
     results, q=الرحمن → 45 نتيجة. r.ok is TRUE for 204, so
     r.json() threw on the empty body and every Arabic search fell
     into the cache-only fallback, which almost always found
     nothing and showed the misleading «لا نتائج» card.
     (٢) A surah NAME («الفاتحه») is not a verse word, so verse
     search legitimately returns 0 for it — nothing matched the
     query against surah names.
     The search now: matches surah names first (normalized, so
     الفاتحه = الفاتحة), calls the API WITHOUT the language param,
     and when the API yields nothing — or fails — sweeps the texts
     of ALL 114 surahs (device cache first, the app's own text
     loader/API for the rest), matching on normalized text. A
     completed search with no matches shows an honest «لا توجد
     نتائج مطابقة» (state "empty"); only a search that could not
     complete shows the error card, with the reason and a retry. */
  const runQuranSearch = async () => {
    const q = qsearchQuery.trim();
    if (q.length < 2) {
      showToast("اكتب كلمتين على الأقل للبحث في نص القرآن");
      return;
    }
    setQsearchState("busy");
    setQsearchError(null);
    type QRow = { surah: number; ayah: number; snippet: string };
    const needle = normalizeSearch(q);
    const seen = new Set<string>();
    const merged: QRow[] = [];
    const pushRow = (row: QRow) => {
      const k = `${row.surah}:${row.ayah}`;
      if (seen.has(k) || !row.snippet) return;
      seen.add(k);
      merged.push(row);
    };
    /* (١) Surah-name matches: the query IS a surah name (or part of
       one, or «سورة …» around one). The result is the surah's first
       ayah, loaded through the app's normal text path. */
    const nameHits: number[] = [];
    for (let n = 1; n <= 114; n++) {
      const nm = normalizeSearch(SURAH_NAMES[n] ?? "");
      if (!nm) continue;
      /* The contains-directions need a ≥2-letter name so a one-letter
         surah (ق) never hijacks an unrelated query containing ق. */
      if (nm === needle || nm.includes(needle) || (nm.length >= 2 && needle.includes(nm))) {
        nameHits.push(n);
      }
    }
    for (const n of nameHits.slice(0, 3)) {
      const verses = await loadSurahText(n);
      const first = verses?.[0];
      if (first) {
        pushRow({ surah: n, ayah: first.num, snippet: first.words.map((w) => w.text).join(" ") });
      }
    }
    /* (٢) Quran.com verse search — no language parameter (see the
       root-cause note above). */
    let apiFailed = false;
    try {
      const r = await fetch(
        `https://api.quran.com/api/v4/search?q=${encodeURIComponent(q)}&size=20&page=1`,
      );
      if (!r.ok) throw new Error(`http ${r.status}`);
      const d = (await r.json()) as {
        search?: {
          results?: { verse_key?: string; text?: string; highlighted?: string }[];
        };
      };
      for (const x of d.search?.results ?? []) {
        const [s, a] = (x.verse_key ?? "").split(":").map(Number);
        const snippet = (x.text ?? x.highlighted ?? "")
          .replace(/<[^>]+>/g, "")
          .trim();
        if ((s ?? 0) >= 1 && (s ?? 0) <= 114 && (a ?? 0) >= 1) {
          pushRow({ surah: s ?? 0, ayah: a ?? 0, snippet });
        }
      }
    } catch {
      apiFailed = true;
    }
    if (merged.length > 0 && !apiFailed) {
      setQsearchResults(merged.slice(0, 20));
      setQsearchState("ready");
      return;
    }
    /* (٣) Full local sweep: every surah's text, from the device
       cache or fetched through the same loader the player uses —
       never just the handful already cached. Runs when the API
       found nothing or could not be reached. */
    let sweepComplete = true;
    for (let base = 1; base <= 114 && merged.length < 20; base += 8) {
      const batch: { n: number; verses: SurahVerse[] | null }[] = await Promise.all(
        Array.from({ length: Math.min(8, 115 - base) }, async (_, i) => {
          const n = base + i;
          const verses = surahTextCache.get(n) ?? lsCachedSurah(n) ?? (await loadSurahText(n));
          return { n, verses };
        }),
      );
      for (const { n, verses } of batch) {
        if (!verses) {
          sweepComplete = false;
          continue;
        }
        for (const v of verses) {
          const text = v.words.map((w) => w.text).join(" ");
          if (normalizeSearch(text).includes(needle)) {
            pushRow({ surah: n, ayah: v.num, snippet: text });
            if (merged.length >= 20) break;
          }
        }
      }
    }
    if (merged.length > 0) {
      setQsearchResults(merged.slice(0, 20));
      setQsearchState("ready");
      if (apiFailed) showToast("خدمة البحث المباشر غير متاحة — النتائج من نصوص السور");
      return;
    }
    setQsearchResults([]);
    if (!apiFailed && sweepComplete) {
      /* The search genuinely ran everywhere: no matches is the
         honest answer, not a failure. */
      setQsearchState("empty");
    } else {
      setQsearchError(
        apiFailed && !sweepComplete
          ? "تعذّر الوصول إلى خدمة البحث، ولم تكتمل نصوص السور على جهازك لإكمال البحث محلياً. تحقق من الاتصال وحاول مجدداً."
          : apiFailed
            ? "تعذّر الوصول إلى خدمة البحث، والبحث المحلي لم يجد مطابقة. تحقق من الاتصال وحاول مجدداً."
            : "تعذّر تحميل بعض نصوص السور لإكمال البحث. تحقق من الاتصال وحاول مجدداً.",
      );
      setQsearchState("error");
    }
  };
  const favReciterName = useMemo(() => {
    const followed = RECITERS.find((r) => getPref(r.followKey, r.defaultFollowed));
    return followed?.name ?? "عبد الباسط عبد الصمد";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefMap]);
  /* Hotfix (0.3.0): the reciter the user has ACTUALLY followed — an
     explicit stored follow pref, never a default (every reciter's
     defaultFollowed is false, so this is null on a clean start).
     Drives the home «من مفضلتك» hero, which must not attribute a
     favourite to a user who never chose one. */
  const followedReciter = useMemo(
    () => RECITERS.find((r) => getPref(r.followKey, false)) ?? null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [prefMap],
  );
  /* 0.3.2 Code Review (Saif, device recording): THE ayah-targeted
     listen path — Ayah of the Day, bookmarks, Quran-search results,
     the Mushaf page button and the Khatma wird all land here. One
     press takes the user TO the ayah: the full player opens with
     the reading panel up (centred on the ayah by the follow
     effect, lit by the playing position), and playback starts at
     the ayah itself — ayah-mode tracks start on that ayah's file
     (pendingAyahRef, consumed inside startTrack), full-file tracks
     seek to the ayah's timed window the moment it exists (the
     verseWindows effect). The old behaviour — play from ayah 1
     behind a toast telling the user to go find the ayah himself —
     is gone entirely. */
  const playAyahAndShow = (surah: number, ayah: number) => {
    const t = makeTrack(`سورة ${SURAH_NAMES[surah] ?? surah}`, favReciterName, "", surah);
    setQsearchOpen(false);
    setMushafOpen(false);
    const target = Math.min(
      Math.max(0, ayah - 1),
      Math.max(0, (SURAH_AYAH_COUNT[surah] ?? 1) - 1),
    );
    const cur = trackRef.current;
    const sameTrack =
      sessionStartedRef.current && cur.surahNum === surah && cur.src === t.src && cur.sub === t.sub;
    if (sameTrack && t.ayahSrc) {
      /* Already on this surah in this voice: jump in place. */
      pendingAyahRef.current = null;
      startAyah(target, true);
    } else {
      pendingAyahRef.current = { surah, ayah: target + 1 };
      setPendingAyahTick((x) => x + 1);
      startTrack(t, 0);
    }
    setPlayerOpen(true);
    setVersesOpen(true);
  };
  const playSearchResult = (surah: number, ayah: number) => playAyahAndShow(surah, ayah);
  /* ---------- Phase 21: Mushaf screen ----------
     Page state restores the last-read page from device storage the
     moment the screen opens; the bookmark lives in the synced prefs
     (key mushaf:bookmark, "0" = none) like the ayah bookmarks.
     Opening the Mushaf NEVER starts any sound — «استمع لهذه
     الصفحة» is an explicit tap that reuses the search-result play
     path (favourite reciter, jump straight to the page's first
     ayah once the track is live). */
  const [mushafOpen, setMushafOpen] = useState(false);
  const [mushafPage, setMushafPage] = useState<number>(() => {
    const v = Number(lsRead("mushaf:lastPage"));
    return Number.isFinite(v) && v >= 1 && v <= MUSHAF_TOTAL_PAGES ? Math.round(v) : 1;
  });
  const [mushafMeta, setMushafMeta] = useState<MushafPageMeta | null>(null);
  const [mushafMetaState, setMushafMetaState] = useState<"loading" | "ready" | "error">("loading");
  const [mushafGoTo, setMushafGoTo] = useState("");
  const [mushafImgState, setMushafImgState] = useState<"loading" | "ready" | "error">("loading");
  const [mushafImgRetry, setMushafImgRetry] = useState(0);
  const mushafSwipeRef = useRef<{ id: number; startX: number; startT: number; dx: number } | null>(null);

  /* ================= Phase 32: Khatma · Radio · Prayer · Azkar · Tasbih =====
     One overlay slot (`utility`) hosts the four new screens, wired
     into the same back-unwind chain as the Mushaf. Sound discipline
     is unchanged: the radio starts only on an explicit tap and
     silences / is silenced by the recitation; prayer alerts are
     silent notifications, never audio. */
  const [utility, setUtility] = useState<null | "khatma" | "prayer" | "azkar" | "tasbih">(null);

  /* ---------- Radio ---------- */
  const [radioStatus, setRadioStatus] = useState<RadioStatus>("idle");
  const radioElRef = useRef<HTMLAudioElement | null>(null);
  /* Phase 51: how many silent re-resolve retries the current start
     gets before the error state is shown (node tokens are
     short-lived, so a fresh resolve is the right first recovery). */
  const radioAttemptRef = useRef(0);
  /* Bumped on every start/pause/stop so a resolve that lands after
     the user already paused or closed the radio cannot restart it. */
  const radioSessionRef = useRef(0);
  const resolveRadioUrl = async (): Promise<string> => {
    try {
      const r = await api.getRadioStreamUrl({});
      if (r && typeof r.url === "string" && r.url.startsWith("https://")) {
        return r.url;
      }
    } catch {
      /* fall through to the plain entry point */
    }
    return RADIO_STREAM_URL;
  };
  const startRadioWithUrl = (el: HTMLAudioElement, url: string) => {
    try {
      el.src = url;
      el.load();
      /* A failed load surfaces through the element's error event,
         which drives the re-resolve recovery below. */
      void el.play().catch(() => {});
    } catch {
      setRadioStatus("error");
    }
  };
  const stopRadio = () => {
    radioSessionRef.current += 1;
    const el = radioElRef.current;
    if (el) {
      try {
        el.pause();
        el.removeAttribute("src");
        el.load();
      } catch {
        /* noop */
      }
    }
    setRadioStatus("idle");
  };
  radioStopRef.current = stopRadio;
  const toggleRadio = () => {
    if (radioStatus === "playing" || radioStatus === "loading") {
      radioSessionRef.current += 1;
      const el = radioElRef.current;
      if (el) {
        try {
          el.pause();
        } catch {
          /* noop */
        }
      }
      setRadioStatus("idle");
      return;
    }
    /* Starting the radio silences the recitation and any tale. */
    narrStopRef.current();
    try {
      getAudio().pause();
    } catch {
      /* noop */
    }
    setPlaying(false);
    let el = radioElRef.current;
    if (!el) {
      el = new Audio();
      el.preload = "none";
      el.addEventListener("playing", () => setRadioStatus("playing"));
      el.addEventListener("waiting", () =>
        setRadioStatus((s) => (s === "idle" ? s : "loading")),
      );
      el.addEventListener("error", () => {
        /* Phase 51: one silent recovery — re-resolve a fresh node
           URL (the previous token may have expired) and try once
           more before telling the user the stream failed. */
        if (radioAttemptRef.current < 1) {
          radioAttemptRef.current += 1;
          setRadioStatus("loading");
          const session = radioSessionRef.current;
          void resolveRadioUrl().then((url) => {
            const cur = radioElRef.current;
            if (cur && radioSessionRef.current === session) {
              startRadioWithUrl(cur, url);
            }
          });
          return;
        }
        setRadioStatus("error");
      });
      radioElRef.current = el;
    }
    radioAttemptRef.current = 0;
    radioSessionRef.current += 1;
    const session = radioSessionRef.current;
    setRadioStatus("loading");
    void resolveRadioUrl().then((url) => {
      const cur = radioElRef.current;
      if (cur && radioSessionRef.current === session) {
        startRadioWithUrl(cur, url);
      }
    });
  };

  /* ---------- Khatma plan ---------- */
  type KhatmaPlan = { d: number; s: string; done: number[] };
  const khatmaPlan: KhatmaPlan | null = useMemo(() => {
    const raw = prefMap.get("khatma:plan");
    if (!raw) return null;
    try {
      const j = JSON.parse(raw) as KhatmaPlan;
      if (
        (j.d === 30 || j.d === 60 || j.d === 90) &&
        typeof j.s === "string" &&
        Array.isArray(j.done)
      ) {
        return { d: j.d, s: j.s, done: j.done.filter((x) => Number.isFinite(x)) };
      }
    } catch {
      /* corrupt — treated as no plan */
    }
    return null;
  }, [prefMap]);
  const saveKhatma = (p: KhatmaPlan | null) =>
    setPrefMut.mutate({ key: "khatma:plan", value: p ? JSON.stringify(p) : "off" });
  const khatmaTodayIdx = khatmaPlan
    ? Math.floor(
        (new Date(dayKeyOf()).getTime() - new Date(khatmaPlan.s).getTime()) / 86400000,
      )
    : -1;
  const khatmaDoneSet = new Set(khatmaPlan?.done ?? []);
  const toggleKhatmaDay = (idx: number, mark: boolean) => {
    if (!khatmaPlan) return;
    const done = mark
      ? [...new Set([...khatmaPlan.done, idx])].sort((a, b) => a - b)
      : khatmaPlan.done.filter((x) => x !== idx);
    saveKhatma({ ...khatmaPlan, done });
  };
  const playKhatmaWird = () => {
    if (!khatmaPlan || khatmaTodayIdx < 0 || khatmaTodayIdx >= khatmaPlan.d) return;
    const p = khatmaPortion(khatmaPlan.d, khatmaTodayIdx);
    /* Listening IS the wird: starting today's portion marks the day
       done (it can be unticked by hand in the day list). */
    toggleKhatmaDay(khatmaTodayIdx, true);
    setUtility(null);
    playSearchResult(p.from.surah, p.from.ayah);
  };
  const [khatmaConfirmCancel, setKhatmaConfirmCancel] = useState(false);

  /* ---------- Prayer times ---------- */
  type PrayerLoc = { label: string; lat: number; lng: number };
  const prayerLoc: PrayerLoc = useMemo(() => {
    try {
      const j = JSON.parse(prefMap.get("prayer:loc") ?? "") as PrayerLoc;
      if (typeof j.lat === "number" && typeof j.lng === "number" && j.label) return j;
    } catch {
      /* fall through to the default */
    }
    return { label: "القاهرة", lat: 30.0444, lng: 31.2357 };
  }, [prefMap]);
  const prayerAlert5 = getPref("prayer:alert5", false);
  /* 0.3.1 (Saif): «صوت التنبيه قبل الصلاة» — a normal prayer
     setting (prayer:alertSound), NOT a customization: "soft" is
     the new default he asked for (a soft, gentle tone instead of
     the old total silence), "silent" restores no-sound. It rides
     the bridge schedule below to the Android shell, which posts
     the alert on the matching notification channel. */
  const prayerAlertSound: "soft" | "silent" =
    prefMap.get("prayer:alertSound") === "silent" ? "silent" : "soft";
  const prayerQuery = useQuery({
    queryKey: ["prayer-times", prayerLoc.lat, prayerLoc.lng, dayKeyOf()],
    queryFn: () => fetchPrayerDay(prayerLoc.lat, prayerLoc.lng),
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
  const prayerDay = prayerQuery.data ?? null;
  const [nowMin, setNowMin] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMin(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);
  const nextPrayer: (PrayerTime & { tomorrow?: boolean }) | null = prayerDay
    ? (prayerDay.times.find((t) => t.ts > nowMin) ??
      (prayerDay.times[0]
        ? { ...prayerDay.times[0], ts: prayerDay.times[0].ts + 86400000, tomorrow: true }
        : null))
    : null;
  const [prayerCityQ, setPrayerCityQ] = useState("");
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof Notification !== "undefined" ? Notification.permission : "unsupported",
  );
  const useDeviceLocation = () => {
    if (!("geolocation" in navigator)) {
      showToast("تحديد الموقع غير متاح على هذا الجهاز");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPrefMut.mutate({
          key: "prayer:loc",
          value: JSON.stringify({
            label: "موقعي الحالي",
            lat: Math.round(pos.coords.latitude * 10000) / 10000,
            lng: Math.round(pos.coords.longitude * 10000) / 10000,
          }),
        });
        showToast("تم ضبط المواعيد على موقعك الحالي");
      },
      () => showToast("تعذّر تحديد موقعك — اختر مدينة من القائمة"),
      { timeout: 10000 },
    );
  };
  const togglePrayerAlert = () => {
    if (!prayerAlert5 && typeof Notification !== "undefined" && Notification.permission === "default") {
      void Notification.requestPermission()
        .then((p) => setNotifPerm(p))
        .catch(() => {});
    }
    togglePref("prayer:alert5", prayerAlert5);
  };
  /* The schedule the Android shell consumes (getState().prayer +
     "quranify:prayer-schedule" events) — the exact times on screen. */
  const prayerBridgeSnap: QuranifyPrayerSchedule | null = prayerDay
    ? {
        date: dayKeyOf(),
        city: prayerLoc.label,
        alert5: prayerAlert5,
        sound: prayerAlertSound,
        times: prayerDay.times.map((t) => ({ key: t.key, name: t.name, time: t.time })),
      }
    : null;
  const prayerSnapJson = prayerBridgeSnap ? JSON.stringify(prayerBridgeSnap) : "";
  useEffect(() => {
    if (!prayerSnapJson) return;
    window.dispatchEvent(
      new CustomEvent("quranify:prayer-schedule", {
        detail: JSON.parse(prayerSnapJson) as QuranifyPrayerSchedule,
      }),
    );
  }, [prayerSnapJson]);
  /* Best-effort in-browser alerts: Notifications 5 minutes before
     each remaining prayer, only while the app is open. The reliable
     closed-app alerts are the Android shell's job (v10), driven by
     the bridge schedule above — and the shell is where the chosen
     soft tone itself lives (its notification channel). The browser
     twin honours the same choice as far as the web platform can:
     "silent" posts with silent:true; "soft" leaves silent off so
     the system plays its own default notification sound. */
  const notifTimersRef = useRef<number[]>([]);
  useEffect(() => {
    for (const id of notifTimersRef.current) window.clearTimeout(id);
    notifTimersRef.current = [];
    if (!prayerAlert5 || !prayerDay) return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const now = Date.now();
    for (const t of prayerDay.times) {
      const fireAt = t.ts - 5 * 60 * 1000;
      if (fireAt > now + 1000) {
        const id = window.setTimeout(() => {
          try {
            new Notification("اقتربت الصلاة", {
              body: `صلاة ${t.name} بعد ٥ دقائق — ${fmtClock(t.time)}`,
              silent: prayerAlertSound === "silent",
              tag: `quranify-prayer-${t.key}`,
            });
          } catch {
            /* best effort only */
          }
        }, fireAt - now);
        notifTimersRef.current.push(id);
      }
    }
    return () => {
      for (const id of notifTimersRef.current) window.clearTimeout(id);
      notifTimersRef.current = [];
    };
  }, [prayerAlert5, prayerDay, prayerAlertSound]);

  /* ---------- Phase 42: Friday Al-Kahf reminder ----------
     One saved toggle (kahf:reminder, ON by default) drives three
     things, all mirroring the prayer alerts above:
     (١) the bridge schedule the Android shell consumes
     (getState().kahf + "quranify:kahf-schedule" events) — the shell
     arms an exact weekly alarm, Friday 09:00 local, and posts a
     SILENT notification with the crescent icon;
     (٢) a best-effort in-browser twin: while the app is open, one
     silent Notification at the next Friday 09:00, whose tap opens
     the surah the same way;
     (٣) the open handler: the shell's tap sets
     window.__quranifyOpenKahf (before boot or mid-session) and/or
     dispatches "quranify:open-kahf" and/or deep-links ?kahf — any
     of them opens Surah 18 in the full player, loaded PAUSED via
     the Phase 39 restore path (restorePausedRef keeps even the
     source-fallback chain silent) in the voice of the last reciter
     the user actually heard — the resume point's reciter, else the
     current track's, else the favourite reciter. NO sound ever
     starts from this path; one explicit tap on play is the start. */
  const kahfReminder = getPref("kahf:reminder", true);
  const toggleKahfReminder = () => {
    if (!kahfReminder && typeof Notification !== "undefined" && Notification.permission === "default") {
      void Notification.requestPermission()
        .then((p) => setNotifPerm(p))
        .catch(() => {});
    }
    togglePref("kahf:reminder", kahfReminder);
  };
  const kahfBridgeSnap: QuranifyKahfSchedule = {
    enabled: kahfReminder,
    weekday: 5,
    hour: 9,
    minute: 0,
  };
  const kahfSnapJson = JSON.stringify(kahfBridgeSnap);
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("quranify:kahf-schedule", {
        detail: JSON.parse(kahfSnapJson) as QuranifyKahfSchedule,
      }),
    );
  }, [kahfSnapJson]);
  const openKahfPaused = () => {
    narrStopRef.current(); // a tale never overlaps the player opening
    radioStopRef.current(); // …and neither does the live radio
    const reciter =
      (sessionStartedRef.current ? trackRef.current?.sub : undefined) ??
      resumeSaved?.sub ??
      trackRef.current?.sub ??
      favReciterName;
    const cur = trackRef.current;
    if (cur && cur.surahNum === 18 && cur.sub === reciter) {
      /* Already the loaded track: just surface the player, leaving
         its play state exactly as the user left it. */
      setPlayerOpen(true);
      return;
    }
    /* The user (via the notification) is taking over the player:
       the cold-start restore must never override this afterwards. */
    sessionStartedRef.current = true;
    const t = makeTrack("سورة الكهف", reciter, SURAH_NAMES[18] ?? "الكهف", 18);
    restoreLastSession(t, 0);
    setPlayerOpen(true);
  };
  const openKahfRef = useRef(openKahfPaused);
  openKahfRef.current = openKahfPaused;
  const kahfUrlCheckedRef = useRef(false);
  const kahfConsumeRef = useRef<() => void>(() => {});
  kahfConsumeRef.current = () => {
    let fire = false;
    if (window.__quranifyOpenKahf) {
      window.__quranifyOpenKahf = false;
      fire = true;
    }
    if (!kahfUrlCheckedRef.current) {
      kahfUrlCheckedRef.current = true;
      try {
        if (new URLSearchParams(window.location.search).has("kahf")) fire = true;
      } catch {
        /* noop */
      }
    }
    if (fire) openKahfRef.current();
  };
  /* ---------- Phase 43: Salawat reminder (الصلاة على النبي ﷺ) ----------
     One saved JSON pref (salawat:reminder = {enabled,
     intervalMinutes}) drives the bridge schedule the Android
     shell consumes (getState().salawat + "quranify:salawat-
     schedule" events) — the shell arms a periodic alarm and
     posts the reminder on its own notification channel, whose
     sound is a short human-voice clip saying «صلِّ على محمد»
     (the clip ships with the shell; the web layer never
     plays anything). OFF by default: the user opens it himself
     from Settings and picks the interval (٥ دقائق / ربع ساعة /
     نصف ساعة / ساعة, default ساعة). Tapping the notification simply
     opens the app at Home — no audio or recitation ever starts
     from it. */
  const SALAWAT_INTERVALS = [
    { minutes: 5, label: "٥ دقائق" },
    { minutes: 15, label: "ربع ساعة" },
    { minutes: 30, label: "نصف ساعة" },
    { minutes: 60, label: "ساعة" },
  ];
  const salawatSaved = useMemo(() => {
    try {
      const j = JSON.parse(prefMap.get("salawat:reminder") ?? "") as {
        enabled?: unknown;
        intervalMinutes?: unknown;
      };
      const iv = Number(j.intervalMinutes);
      /* Accepted intervals are exactly SALAWAT_INTERVALS
         ({5,15,30,60}); a value saved by an older build outside
         the set (e.g. 120, when ساعتين was offered) snaps to the
         NEAREST valid one (120 → 60); garbage/NaN falls back to
         the default 60. The snapped value flows into the bridge
         snapshot as-is, so the shell re-arms on the new interval. */
      const validMinutes = SALAWAT_INTERVALS.map((i) => i.minutes);
      const intervalMinutes = validMinutes.includes(iv)
        ? iv
        : validMinutes.reduce(
            (best, m) => (Math.abs(m - iv) < Math.abs(best - iv) ? m : best),
            60,
          );
      return {
        enabled: j.enabled === true,
        intervalMinutes,
      };
    } catch {
      return { enabled: false, intervalMinutes: 60 };
    }
  }, [prefMap]);
  const saveSalawat = (next: { enabled: boolean; intervalMinutes: number }) =>
    setPrefMut.mutate({ key: "salawat:reminder", value: JSON.stringify(next) });
  const toggleSalawatReminder = () => {
    if (!salawatSaved.enabled && typeof Notification !== "undefined" && Notification.permission === "default") {
      void Notification.requestPermission()
        .then((p) => setNotifPerm(p))
        .catch(() => {});
    }
    saveSalawat({ ...salawatSaved, enabled: !salawatSaved.enabled });
  };
  const salawatBridgeSnap: QuranifySalawatSchedule = {
    enabled: salawatSaved.enabled,
    intervalMinutes: salawatSaved.intervalMinutes,
  };
  const salawatSnapJson = JSON.stringify(salawatBridgeSnap);
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("quranify:salawat-schedule", {
        detail: JSON.parse(salawatSnapJson) as QuranifySalawatSchedule,
      }),
    );
  }, [salawatSnapJson]);
  /* Runtime arrivals: the event, a refocus, or the tab becoming
     visible again (a notification tap backgrounds/foregrounds the
     WebView) all re-check the flag. */
  useEffect(() => {
    const consume = () => kahfConsumeRef.current();
    window.addEventListener("quranify:open-kahf", consume);
    window.addEventListener("focus", consume);
    const onVis = () => {
      if (document.visibilityState === "visible") consume();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("quranify:open-kahf", consume);
      window.removeEventListener("focus", consume);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  /* Boot arrival waits for the saved prefs to land: the voice must
     be the last reciter the user actually heard (the resume
     point), which only exists once prefs arrive. The cold-start
     restore effect is declared earlier, so it settles first and
     this simply re-anchors the player onto Al-Kahf. */
  useEffect(() => {
    if (prefsQuery.data) kahfConsumeRef.current();
  }, [prefsQuery.data]);
  /* In-browser twin of the shell alarm: one silent Notification at
     the next Friday 09:00 local while the app is open. */
  useEffect(() => {
    if (!kahfReminder) return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const now = new Date();
    const fire = new Date(now);
    fire.setHours(9, 0, 0, 0);
    let add = (5 - now.getDay() + 7) % 7;
    if (add === 0 && fire.getTime() <= now.getTime()) add = 7;
    fire.setDate(fire.getDate() + add);
    const id = window.setTimeout(() => {
      try {
        const n = new Notification("سورة الكهف", {
          body: "يوم الجمعة — اضغط لفتح السورة جاهزة للتشغيل",
          silent: true,
          tag: "quranify-kahf-friday",
        });
        n.onclick = () => {
          try {
            window.focus();
          } catch {
            /* noop */
          }
          openKahfRef.current();
        };
      } catch {
        /* best effort only */
      }
    }, fire.getTime() - now.getTime());
    return () => window.clearTimeout(id);
  }, [kahfReminder, notifPerm]);

  /* ---------- Azkar (الصباح والمساء) ---------- */
  const azkarAutoTab = (): "sabah" | "masaa" => {
    const h = new Date().getHours();
    return h >= 3 && h < 15 ? "sabah" : "masaa";
  };
  const [azkarTab, setAzkarTab] = useState<"sabah" | "masaa">("sabah");
  const azkarSaved = useMemo(() => {
    const zeros = () => AZKAR_SABAH_MASAA.map(() => 0);
    try {
      const j = JSON.parse(prefMap.get("azkar:day") ?? "") as {
        date: string;
        s: number[];
        m: number[];
      };
      if (j.date === dayKeyOf() && Array.isArray(j.s) && Array.isArray(j.m)) {
        const clampArr = (arr: number[]) =>
          AZKAR_SABAH_MASAA.map((z, i) =>
            Math.max(0, Math.min(z.count, Number(arr[i]) || 0)),
          );
        return { s: clampArr(j.s), m: clampArr(j.m) };
      }
    } catch {
      /* fresh day */
    }
    return { s: zeros(), m: zeros() };
  }, [prefMap]);
  const [azkarLocal, setAzkarLocal] = useState<{ s: number[]; m: number[] } | null>(null);
  const azkarCounts = azkarLocal ?? azkarSaved;
  const azkarTabKey: "s" | "m" = azkarTab === "sabah" ? "s" : "m";
  const azkarDirtyRef = useRef(false);
  const azkarCountsRef = useRef(azkarCounts);
  azkarCountsRef.current = azkarCounts;
  const persistAzkar = (c: { s: number[]; m: number[] }) =>
    setPrefMut.mutate({
      key: "azkar:day",
      value: JSON.stringify({ date: dayKeyOf(), s: c.s, m: c.m }),
    });
  const azkarTap = (idx: number) => {
    const target = AZKAR_SABAH_MASAA[idx]?.count ?? 0;
    const cur = azkarCounts[azkarTabKey][idx] ?? 0;
    if (cur >= target) return;
    const arr = [...azkarCounts[azkarTabKey]];
    arr[idx] = cur + 1;
    const next = { ...azkarCounts, [azkarTabKey]: arr };
    azkarDirtyRef.current = true;
    setAzkarLocal(next);
    if (cur + 1 >= target || (cur + 1) % 10 === 0) persistAzkar(next);
    if (cur + 1 >= target) {
      try {
        navigator.vibrate?.(25);
      } catch {
        /* noop */
      }
    }
  };
  const azkarResetOne = (idx: number) => {
    const arr = [...azkarCounts[azkarTabKey]];
    arr[idx] = 0;
    const next = { ...azkarCounts, [azkarTabKey]: arr };
    azkarDirtyRef.current = true;
    setAzkarLocal(next);
    persistAzkar(next);
  };
  const azkarResetAll = () => {
    const next = { ...azkarCounts, [azkarTabKey]: AZKAR_SABAH_MASAA.map(() => 0) };
    azkarDirtyRef.current = true;
    setAzkarLocal(next);
    persistAzkar(next);
  };

  /* ---------- Tasbih (السبحة) ---------- */
  const [tasbihDhikr, setTasbihDhikr] = useState<string>(TASBIH_PRESETS[0] ?? "سبحان الله");
  const [tasbihCustom, setTasbihCustom] = useState("");
  const [tasbihTarget, setTasbihTarget] = useState<33 | 100>(33);
  const [tasbihCount, setTasbihCount] = useState(0);
  const [tasbihCycles, setTasbihCycles] = useState(0);
  const [tasbihConfirmReset, setTasbihConfirmReset] = useState(false);
  const tasbihTotalSaved = Number(prefMap.get("tasbih:total") ?? "0") || 0;
  const tasbihDaySaved = useMemo(() => {
    try {
      const j = JSON.parse(prefMap.get("tasbih:day") ?? "") as { date: string; n: number };
      if (j.date === dayKeyOf()) return Math.max(0, Number(j.n) || 0);
    } catch {
      /* fresh day */
    }
    return 0;
  }, [prefMap]);
  const [tasbihTotalLocal, setTasbihTotalLocal] = useState<number | null>(null);
  const [tasbihDayLocal, setTasbihDayLocal] = useState<number | null>(null);
  const tasbihTotal = tasbihTotalLocal ?? tasbihTotalSaved;
  const tasbihDayCount = tasbihDayLocal ?? tasbihDaySaved;
  const tasbihDirtyRef = useRef(false);
  const tasbihTotalsRef = useRef({ total: tasbihTotal, day: tasbihDayCount });
  tasbihTotalsRef.current = { total: tasbihTotal, day: tasbihDayCount };
  const persistTasbih = (total: number, day: number) => {
    setPrefMut.mutate({ key: "tasbih:total", value: String(total) });
    setPrefMut.mutate({
      key: "tasbih:day",
      value: JSON.stringify({ date: dayKeyOf(), n: day }),
    });
  };
  const tasbihTap = () => {
    const total = tasbihTotal + 1;
    const day = tasbihDayCount + 1;
    tasbihDirtyRef.current = true;
    setTasbihTotalLocal(total);
    setTasbihDayLocal(day);
    const c = tasbihCount + 1;
    if (c >= tasbihTarget) {
      setTasbihCount(0);
      setTasbihCycles((x) => x + 1);
      try {
        navigator.vibrate?.(45);
      } catch {
        /* noop */
      }
      persistTasbih(total, day);
      showToast(`أتممت دورة ${toAr(tasbihTarget)} — تقبّل الله`);
    } else {
      setTasbihCount(c);
      if (total % 25 === 0) persistTasbih(total, day);
    }
  };
  /* Leaving a utility screen flushes any unsaved azkar/tasbih
     progress (saves are otherwise batched every 10/25 taps). */
  useEffect(() => {
    if (utility !== null) return;
    if (azkarDirtyRef.current) {
      azkarDirtyRef.current = false;
      persistAzkar(azkarCountsRef.current);
    }
    if (tasbihDirtyRef.current) {
      tasbihDirtyRef.current = false;
      persistTasbih(tasbihTotalsRef.current.total, tasbihTotalsRef.current.day);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [utility]);
  const mushafStageRef = useRef<HTMLDivElement | null>(null);
  const mushafBookmarkRaw = Number(prefMap.get("mushaf:bookmark") ?? "");
  const mushafBookmark =
    Number.isFinite(mushafBookmarkRaw) && mushafBookmarkRaw >= 1 && mushafBookmarkRaw <= MUSHAF_TOTAL_PAGES
      ? Math.round(mushafBookmarkRaw)
      : null;
  const mushafGo = (page: number) =>
    setMushafPage(Math.min(MUSHAF_TOTAL_PAGES, Math.max(1, Math.round(page))));
  const openMushaf = (page?: number) => {
    if (page !== undefined) mushafGo(page);
    setMushafOpen(true);
  };
  useEffect(() => {
    // Phase 21: adopt the approved app icon as the favicon too.
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (link) link.href = appIcon;
  }, []);
  useEffect(() => {
    if (!mushafOpen) return;
    lsWrite("mushaf:lastPage", String(mushafPage));
    setMushafImgState("loading");
    setMushafMetaState("loading");
    let alive = true;
    void fetchMushafPageMeta(mushafPage).then((m) => {
      if (!alive) return;
      if (m) {
        setMushafMeta(m);
        setMushafMetaState("ready");
      } else {
        setMushafMeta(null);
        setMushafMetaState("error");
      }
    });
    // Preload the neighbouring pages into the browser cache so
    // turning feels instant (the KSU host sends no CORS headers, so
    // <img> preloading is the honest cache mechanism here).
    for (const p of [mushafPage - 2, mushafPage - 1, mushafPage + 1, mushafPage + 2]) {
      if (p >= 1 && p <= MUSHAF_TOTAL_PAGES) {
        const im = new Image();
        im.src = mushafPageUrl(p);
      }
    }
    return () => {
      alive = false;
    };
  }, [mushafOpen, mushafPage]);
  const playMushafPage = () => {
    const first = mushafMeta?.keys[0];
    /* Review fix: the button renders even while the page's verse
       metadata is loading or failed (offline) — the tap used to
       return silently and feel broken. Say so honestly instead. */
    if (!first) {
      showToast("تعذّرت معرفة أول آية في هذه الصفحة — تحقق من الاتصال وحاول مجدداً");
      return;
    }
    const [sStr, aStr] = first.split(":");
    const surah = Number(sStr);
    const ayah = Number(aStr);
    if (!surah) return;
    /* 0.3.2 Code Review: the shared ayah-targeted path — the player
       opens on the page's first ayah, playing from it, with the
       reading panel centred on it (was: the same racy 60ms jump /
       «افتح الآية من لوحة القراءة» toast as search results). */
    playAyahAndShow(surah, Math.max(1, ayah));
  };
  /* Mushaf page turning, RTL mushaf convention (per the user's
     brief): a RIGHTWARD swipe turns to the NEXT page, a leftward
     swipe goes back. The page follows the finger; a plain tap on
     the right third also advances, on the left third goes back —
     the middle stays inert so a tap never surprises. */
  const mushafSwipeStart = (e: ReactPointerEvent) => {
    if (mushafSwipeRef.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    mushafSwipeRef.current = { id: e.pointerId, startX: e.clientX, startT: performance.now(), dx: 0 };
  };
  const mushafSwipeMove = (e: ReactPointerEvent) => {
    const g = mushafSwipeRef.current;
    if (!g || e.pointerId !== g.id) return;
    g.dx = e.clientX - g.startX;
    const stage = mushafStageRef.current;
    if (stage && Math.abs(g.dx) > 6) {
      stage.style.transition = "none";
      stage.style.transform = `translateX(${g.dx * 0.55}px)`;
    }
  };
  const mushafSwipeEnd = (e: ReactPointerEvent) => {
    const g = mushafSwipeRef.current;
    if (!g || e.pointerId !== g.id) return;
    mushafSwipeRef.current = null;
    const stage = mushafStageRef.current;
    if (stage) {
      stage.style.transition = "transform 240ms cubic-bezier(0.22, 0.9, 0.3, 1)";
      stage.style.transform = "";
      window.setTimeout(() => {
        if (stage) stage.style.transition = "";
      }, 260);
    }
    if (g.dx > 60) {
      mushafGo(mushafPage + 1);
      return;
    }
    if (g.dx < -60) {
      mushafGo(mushafPage - 1);
      return;
    }
    // Plain tap: right third = next page, left third = previous.
    if (Math.abs(g.dx) <= 8 && performance.now() - g.startT < 350 && stage) {
      const rect = stage.getBoundingClientRect();
      const rel = (g.startX - rect.left) / Math.max(1, rect.width);
      if (rel > 0.66) mushafGo(mushafPage + 1);
      else if (rel < 0.34) mushafGo(mushafPage - 1);
    }
  };
  const mushafSwipeCancel = (e: ReactPointerEvent) => {
    const g = mushafSwipeRef.current;
    if (!g || e.pointerId !== g.id) return;
    mushafSwipeRef.current = null;
    const stage = mushafStageRef.current;
    if (stage) {
      stage.style.transition = "transform 240ms cubic-bezier(0.22, 0.9, 0.3, 1)";
      stage.style.transform = "";
    }
  };

  /* ---------- Phase 17: AI whole-surah bulk sync ----------
     Enqueues EVERY ayah of the currently playing surah that has no
     saved smart timings yet, then watches the saved count climb.
     Same honesty rules as Phase 16: quiet stop on any error, and
     the progress bar only ever reflects timings actually saved. */
  const startAiBulkSync = async () => {
    const t = trackRef.current;
    if (!t.ayahSrc) {
      showToast("مزامنة السورة كاملة متاحة للقرّاء بملفات آية بآية");
      return;
    }
    const verses = surahVerses ?? (await loadSurahText(t.surahNum));
    if (!verses || verses.length === 0) {
      showToast("تعذّر تحميل نص السورة للمزامنة");
      return;
    }
    const voice = t.voiceNote ?? t.sub;
    aiDeadRef.current = false;
    aiBulkStopRef.current = false;
    let queued = 0;
    verses.forEach((v, j) => {
      const key = aiAlignKey(voice, t.surahNum, v.num);
      if (prefMapRef.current.has(key)) return;
      aiTriedRef.current.delete(key);
      const url = ayahFileUrl(t.ayahSrc as AyahSource, t.surahNum, v.num);
      const dur = verseDursRef.current[j] ?? ayahDurCache.get(url) ?? 0;
      enqueueAiAlign({ key, url, words: v.words.map((w) => w.text), dur });
      queued++;
    });
    const already = verses.length - queued;
    setAiBulk({ surah: t.surahNum, total: verses.length, done: already });
    if (queued === 0) showToast("السورة مُزامنة ذكياً بالكامل بالفعل");
  };
  const stopAiBulkSync = () => {
    aiBulkStopRef.current = true;
    aiQueueRef.current = [];
    setAiBulk(null);
    showToast("توقّفت مزامنة السورة — ما اكتمل محفوظ ويعمل");
  };
  useEffect(() => {
    if (!aiBulk) return;
    const voice = track.voiceNote ?? track.sub;
    const iv = setInterval(() => {
      const done = [...prefMapRef.current.keys()].filter((k) =>
        k.startsWith(`ai-align:${voice}:${aiBulk.surah}:`),
      ).length;
      if (aiBulkStopRef.current) return;
      if (aiDeadRef.current) {
        setAiBulk(null);
        return;
      }
      setAiBulk((b) => (b ? { ...b, done } : b));
      if (done >= aiBulk.total) {
        setAiBulk(null);
        showToast("اكتملت المزامنة الذكية للسورة كاملة");
      }
    }, 1500);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiBulk?.surah, aiBulk?.total]);
  /* Phase 17: Ayah of the Day text (real Quran.com words). */
  useEffect(() => {
    let cancelled = false;
    const [s] = dailyAyahRef();
    loadSurahText(s).then((v) => {
      if (!cancelled) setDailyVerses(v);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /* Seek to an absolute second across the whole surah. In ayah mode
     the target ayah is located from the learned durations (estimates
     only where a duration is not learned yet) and its file is loaded
     at the right offset — so ±15 and bar drags cross ayah borders. */
  const seekToGlobal = (target: number) => {
    const a = getAudio();
    const t = trackRef.current;
    if (!t.ayahSrc) {
      if (!Number.isFinite(a.duration) || a.duration <= 0) return;
      /* Phase 31: target is effective time; the element seeks to
         target + startOffset and can never land inside a skipped
         preamble. */
      const off = t.startOffset ?? 0;
      a.currentTime = Math.min(a.duration, Math.max(off, target + off));
      setRawPos(a.currentTime);
      return;
    }
    const { offsets, total } = offsetsRef.current;
    if (offsets.length === 0 || total <= 0) return;
    const clamped = Math.min(Math.max(0, target), Math.max(0, total - 0.15));
    let idx = offsets.length - 1;
    for (let i = 0; i < offsets.length; i++) {
      const from = offsets[i] ?? 0;
      const to = i + 1 < offsets.length ? (offsets[i + 1] ?? total) : total;
      if (clamped >= from && clamped < to) {
        idx = i;
        break;
      }
    }
    const into = Math.max(0, clamped - (offsets[idx] ?? 0));
    if (idx === verseIdxRef.current) {
      try {
        a.currentTime = into;
      } catch {
        /* metadata not ready */
      }
      setRawPos(into);
    } else {
      pendingSeekRef.current = into;
      startAyah(idx, !a.paused);
    }
  };
  const skipBy = (delta: number) => {
    const a = getAudio();
    const t = trackRef.current;
    const cur = t.ayahSrc
      ? (offsetsRef.current.offsets[verseIdxRef.current] ?? 0) + a.currentTime
      : a.currentTime - (t.startOffset ?? 0);
    seekToGlobal(cur + delta);
  };
  const retryAudio = () => {
    setAudioError(false);
    setAudioLoading(true);
    failCountRef.current = 0;
    const t = trackRef.current;
    if (t.ayahSrc) {
      startAyah(verseIdxRef.current, true);
      return;
    }
    const a = getAudio();
    /* Phase 30 review fix: retry through the SAME resolved URL the
       rest of the engine uses, so a downloaded surah retries from
       its local blob instead of silently going back to the network
       (togglePlay already resolved it; retryAudio did not). */
    const src = resolvePlayUrl(t.src);
    loadedSrcRef.current = src;
    /* Phase 31: a retry reloads the element (position resets), so
       re-apply the last element position — and never less than the
       track's startOffset, or a failed first load would retry into
       a skipped preamble. */
    pendingSeekRef.current = Math.max(rawPos, t.startOffset ?? 0);
    a.src = src;
    a.load();
    void a.play().catch(() => setPlaying(false));
  };
  const togglePlay = () => {
    /* Phase 39: pressing play/pause is the user taking over (see
       startTrack) — including the first press on a restored track,
       which simply plays the already-loaded element from the exact
       restored second. */
    sessionStartedRef.current = true;
    setHasTrack(true); // Phase 44: playing the current track means it is loaded
    restorePausedRef.current = false;
    const a = getAudio();
    if (audioError) { retryAudio(); return; }
    if (playing) { a.pause(); return; }
    narrStopRef.current(); // resuming a recitation silences any tale
    radioStopRef.current(); // …and stops the live radio
    const t = trackRef.current;
    if (t.ayahSrc) {
      const remote = ayahFileUrl(t.ayahSrc, t.surahNum, verseIdxRef.current + 1);
      const want = offlineMapRef.current.get(remote) ?? remote;
      if (loadedSrcRef.current !== want) {
        loadAllVerseDurations(t);
        startAyah(verseIdxRef.current, true);
      } else if (a.ended) {
        startAyah(0, true);
      } else {
        void a.play().catch(() => setPlaying(false));
      }
      return;
    }
    if (loadedSrcRef.current !== t.src && loadedSrcRef.current !== resolvePlayUrl(t.src)) {
      const src = resolvePlayUrl(t.src);
      loadedSrcRef.current = src;
      setAudioLoading(true);
      a.src = src;
      a.load();
    } else if (a.ended || (a.duration > 0 && a.currentTime >= a.duration)) {
      a.currentTime = t.startOffset ?? 0;
    }
    void a.play().catch(() => setPlaying(false));
  };
  const restartTrack = () => {
    const t = trackRef.current;
    const a = audioRef.current;
    if (t.ayahSrc) {
      startAyah(0, a ? !a.paused : false);
      return;
    }
    if (a && (loadedSrcRef.current === t.src || loadedSrcRef.current === resolvePlayUrl(t.src))) {
      a.currentTime = t.startOffset ?? 0;
    }
    setRawPos(t.startOffset ?? 0);
  };

  /* ---------- Phase 8 + 9: whole-surah word-by-word tracking ----------
     Ayah mode: the current ayah IS the file playing (verseIdx), and
     its words are spread over that ayah file's own real duration —
     synchronised with this reciter by construction. Full-file mode
     (Sudais): the Phase 8 derivation from the audio position, with
     his own QDC timings, stays. */
  useEffect(() => {
    let cancelled = false;
    setSurahVerses(null);
    setTextState("loading");
    loadSurahText(track.surahNum).then((v) => {
      if (cancelled) return;
      if (v && v.length > 0) {
        setSurahVerses(v);
        setTextState("ready");
      } else {
        setTextState("error");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [track.surahNum, textRetry]);

  /* Derived surah-wide position for ayah mode: offsets accumulate the
     REAL learned durations; ayahs not learned yet are estimated from
     word counts at the learned seconds-per-word rate (display/seek
     estimate only — the total is shown as exact only when every
     duration is real). `duration` stays 0 until the total is exact,
     so the UI honestly falls back to "ayah X of Y" as the indicator. */
  const ayahMode = !!track.ayahSrc;
  const ayahCount = SURAH_AYAH_COUNT[track.surahNum] ?? 0;
  const offs = (() => {
    if (!ayahMode || ayahCount === 0) return { offsets: [] as number[], total: 0, exact: false };
    const durs = verseDursRef.current;
    let knownDur = 0;
    let knownWords = 0;
    let exact = true;
    for (let i = 0; i < ayahCount; i++) {
      const d = durs[i];
      if (d && d > 0) {
        knownDur += d;
        knownWords += surahVerses?.[i]?.words.length ?? 0;
      } else {
        exact = false;
      }
    }
    let rate = knownWords > 0 ? knownDur / knownWords : 0;
    if (rate <= 0) {
      const cd = durs[verseIdx];
      const cw = surahVerses?.[verseIdx]?.words.length ?? 0;
      rate = cd && cd > 0 && cw > 0 ? cd / cw : 2;
    }
    const offsets: number[] = [];
    let acc = 0;
    for (let i = 0; i < ayahCount; i++) {
      offsets.push(acc);
      const d = durs[i];
      acc += d && d > 0 ? d : Math.max(1, (surahVerses?.[i]?.words.length ?? 5) * rate);
    }
    return { offsets, total: acc, exact };
  })();
  offsetsRef.current = offs;
  /* Phase 31: full-file tracks live in EFFECTIVE time outside the
     element — rawPos stays element time, everything the UI, the
     timing model, resume and the native bridge consume is shifted
     by the track's startOffset (0 for every track but Omar's
     Al-Baqarah, whose file opens with a full Al-Fatiha). */
  const startOffset = ayahMode ? 0 : (track.startOffset ?? 0);
  const progress = ayahMode
    ? (offs.offsets[verseIdx] ?? 0) + rawPos
    : Math.max(0, rawPos - startOffset);
  const duration = ayahMode
    ? offs.exact
      ? offs.total
      : 0
    : Math.max(0, fileDur - startOffset);
  const seekTotal = ayahMode ? offs.total : Math.max(0, fileDur - startOffset);

  /* ---------- Background playback — like a music app ----------
     The recitation registers with the OS media session (Media
     Session API): while a surah plays, the system treats the app as
     the active media player — the surah's real cover, its name and
     the reciter show on the lock screen / media notification, and
     the system controls (lock screen, notification, headset) drive
     THIS engine: play, pause, next / previous surah, seek and ±15 —
     so the recitation keeps playing and stays controllable after
     leaving the app or locking the phone, exactly like a music
     app. Everything is guarded: a browser without the API simply
     skips it and playback is unaffected. The handlers delegate to a
     ref refreshed every render, so they always call the engine's
     current functions, never a stale closure. */
  const msCtlRef = useRef<{
    play: () => void;
    pause: () => void;
    step: (d: 1 | -1) => void;
    seek: (t: number) => void;
    skip: (d: number) => void;
  } | null>(null);
  msCtlRef.current = {
    play: () => {
      const a = audioRef.current;
      if (a && !a.paused) return;
      togglePlay();
    },
    pause: () => {
      const a = audioRef.current;
      if (a && a.paused) return;
      togglePlay();
    },
    step: stepTrack,
    seek: seekToGlobal,
    skip: skipBy,
  };
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    const set = (action: MediaSessionAction, fn: MediaSessionActionHandler | null) => {
      try {
        ms.setActionHandler(action, fn);
      } catch {
        /* this browser doesn't support that action — skip it */
      }
    };
    set("play", () => msCtlRef.current?.play());
    set("pause", () => msCtlRef.current?.pause());
    set("previoustrack", () => msCtlRef.current?.step(-1));
    set("nexttrack", () => msCtlRef.current?.step(1));
    set("seekto", (d) => {
      if (typeof d.seekTime === "number") msCtlRef.current?.seek(d.seekTime);
    });
    set("seekbackward", (d) => msCtlRef.current?.skip(-(d.seekOffset ?? 15)));
    set("seekforward", (d) => msCtlRef.current?.skip(d.seekOffset ?? 15));
    set("stop", () => {
      audioRef.current?.pause();
    });
    return () => {
      set("play", null);
      set("pause", null);
      set("previoustrack", null);
      set("nexttrack", null);
      set("seekto", null);
      set("seekbackward", null);
      set("seekforward", null);
      set("stop", null);
    };
  }, []);
  /* Now-playing metadata: surah name + reciter, with the surah's
     real cover as the artwork the OS shows. The bundled asset path
     is resolved against the document so the OS gets a full URL. */
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const img = SURAH_IMAGES[track.surahNum];
    let art: string | undefined;
    if (img) {
      try {
        art = new URL(img, document.baseURI).href;
      } catch {
        art = undefined;
      }
    }
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.sub,
        album: "Quranify",
        artwork: art ? [{ src: art, type: "image/jpeg" }] : [],
      });
    } catch {
      /* metadata unsupported — playback itself is unaffected */
    }
  }, [track]);
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.playbackState = playing ? "playing" : "paused";
    } catch {
      /* noop */
    }
  }, [playing]);
  /* Lock-screen progress: the OS seek bar follows the same global
     position the in-app bar shows (ayah offsets + current file). */
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const d = duration > 0 ? duration : seekTotal;
    if (!Number.isFinite(d) || d <= 0) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: d,
        position: Math.min(Math.max(0, progress), d),
        playbackRate,
      });
    } catch {
      /* position state unsupported — skip */
    }
  }, [progress, duration, seekTotal, playbackRate]);

  useEffect(() => {
    let cancelled = false;
    setTimingsRaw(null);
    if (track.ayahSrc) return; // ayah mode needs no timing file at all
    const rid = QDC_RECITER_ID[track.voiceNote ?? track.sub];
    if (!rid) return;
    loadVerseTimings(rid, track.surahNum).then((t) => {
      if (!cancelled) setTimingsRaw(t);
    });
    return () => {
      cancelled = true;
    };
  }, [track]);

  /* Full-file mode only — per-ayah windows in REAL file seconds: QDC
     verse timings rescaled by (real duration / QDC duration) when
     available — ayahs missing from the timings are interpolated
     between their neighbours — else a word-count-weighted
     distribution of the real duration over the real ayah texts. */
  const verseWindows = useMemo<(VerseWin | null)[] | null>(() => {
    if (track.ayahSrc || !surahVerses || fileDur <= 0) return null;
    /* Phase 31: windows are computed over the EFFECTIVE duration —
       the audio after the track's startOffset — and compared
       against the effective progress, so a skipped preamble (Omar's
       Fatiha inside 002.mp3) shifts neither. */
    const duration = Math.max(0, fileDur - (track.startOffset ?? 0));
    const n = surahVerses.length;
    if (timingsRaw && timingsRaw.qdcDur > 0 && timingsRaw.list.length > 0) {
      const k = duration / timingsRaw.qdcDur;
      /* 0.3.0 Hotfix: measured warp correction on top of the
         rescale (see QDC_WARP above). u is read on the PUBLISHED
         scale; the addends were measured against this same k (the
         QDC reciters carry no startOffset, so effective duration =
         file duration here). */
      const warpRid = QDC_RECITER_ID[track.voiceNote ?? track.sub];
      const wAdd = (published: number) => warpAdd(warpRid, track.surahNum, published / timingsRaw.qdcDur);
      /* Phase 7: measured constant head offset (spoken Basmala the
         published timings never counted) for chapters with no warp
         curve — see QDC_HEAD above. Real seconds, added after the
         rescale like the warp addends. */
      const headAdd = qdcHeadAdd(warpRid, track.surahNum);
      const byVerse = new Map(timingsRaw.list.map((t) => [t.verse, t]));
      const wins: (VerseWin | null)[] = surahVerses.map((v) => {
        const t = byVerse.get(v.num);
        if (!t) return null;
        return {
          from: t.from * k + wAdd(t.from) + headAdd,
          to: t.to * k + wAdd(t.to) + headAdd,
          segs: t.segs.map((s) => ({ pos: s.pos, from: s.from * k + wAdd(s.from) + headAdd, to: s.to * k + wAdd(s.to) + headAdd })),
        };
      });
      for (let i = 0; i < n; i++) {
        if (wins[i]) continue;
        let prevTo = 0;
        for (let j = i - 1; j >= 0; j--) {
          const w = wins[j];
          if (w) {
            prevTo = w.to;
            break;
          }
        }
        let nextFrom = duration;
        for (let j = i + 1; j < n; j++) {
          const w = wins[j];
          if (w) {
            nextFrom = w.from;
            break;
          }
        }
        wins[i] = { from: prevTo, to: Math.max(prevTo + 0.05, nextFrom), segs: [] };
      }
      return wins;
    }
    /* Phase 23: two structural corrections to the estimated
       distribution, both at the HEAD of the file — where the naive
       word share is most wrong (reported live on Omar's Al-Baqarah:
       the highlight already sat on ayah 2 while he was still saying
       the Basmalah):
       (1) BASMALA PREAMBLE — every full-surah murattal file opens
       with «بسم الله الرحمن الرحيم», which belongs to NO ayah's
       word count, so the old model handed its seconds to ayah 1
       and the highlight started a full ayah ahead. The Basmalah
       now takes its own 4-word share at the head of the
       distribution (Al-Fatiha excepted — there it IS ayah 1 — and
       At-Tawba, which opens with no Basmalah), ayah 1's window
       starts when the reciter actually reaches it, and
       dispVerseIdx below lights nothing until that moment.
       (2) MUQATTA'AT WEIGHT — an ayah consisting only of the
       disconnected letters (الم، المص، كهيعص، حم، يس…) is ONE word
       in the text but is recited letter-name by letter-name with
       madd — several seconds, not the ~1s its single-word share
       gave it. Such an ayah weighs 1.5 word-equivalents per
       letter instead of 1 per word. */
    const MUQ_LETTERS = new Set([..."المصركهيعطسحقن"]);
    const weightOf = (v: SurahVerse): number => {
      if (v.num <= 2 && v.words.length <= 2) {
        const letters = v.words
          .map((w) => normalizeArWord(w.text.replace(/ٱ/g, "ا")))
          .join("");
        if (
          letters.length >= 1 &&
          letters.length <= 6 &&
          [...letters].every((c) => MUQ_LETTERS.has(c))
        ) {
          return letters.length * 1.5;
        }
      }
      return v.words.length;
    };
    const BASMALA_WORDS = 4;
    /* Phase 31: a track whose startOffset already skipped the
       file's head (Omar's Al-Baqarah) has NO Basmala left in the
       effective audio — the findings verified none exists before
       «الم» in that file — so it must not be handed a Basmala share
       of the effective duration either. */
    const hasBasmala =
      !track.startOffset && track.surahNum !== 1 && track.surahNum !== 9;
    const weights = surahVerses.map(weightOf);
    const totalWeight =
      weights.reduce((s, w) => s + w, 0) + (hasBasmala ? BASMALA_WORDS : 0);
    if (totalWeight === 0) return null;
    let acc = hasBasmala ? BASMALA_WORDS : 0;
    return surahVerses.map((v, i) => {
      const from = (acc / totalWeight) * duration;
      acc += weights[i] ?? v.words.length;
      return { from, to: (acc / totalWeight) * duration, segs: [] as WinSeg[] };
    });
  }, [surahVerses, fileDur, timingsRaw, track.ayahSrc, track.surahNum, track.startOffset, track.sub, track.voiceNote]);

  /* 0.3.2 Code Review: the full-file half of the ayah-targeted
     «استمع» — once this surah's ayah windows exist (QDC timings
     rescaled, or the weighted model), a pending target seeks the
     element straight to the ayah's first second and plays. This
     replaces the old «افتح الآية من لوحة القراءة» toast: the app
     takes the user to the ayah, never the other way round. */
  useEffect(() => {
    const p = pendingAyahRef.current;
    if (!p || track.ayahSrc || track.surahNum !== p.surah) return;
    if (!verseWindows || verseWindows.length === 0) return;
    const w = verseWindows[p.ayah - 1];
    if (!w) return;
    pendingAyahRef.current = null;
    const a = audioRef.current;
    if (!a) return;
    try {
      a.currentTime = (track.startOffset ?? 0) + Math.max(0, w.from) + 0.01;
    } catch {
      /* not seekable yet — the metadata handler keeps the point */
    }
    void a.play().catch(() => setPlaying(false));
  }, [verseWindows, track, pendingAyahTick]);

  const winVerseIdx = useMemo(() => {
    if (!verseWindows || verseWindows.length === 0) return 0;
    for (let i = 0; i < verseWindows.length; i++) {
      const w = verseWindows[i];
      if (w && progress < w.to) return i;
    }
    return verseWindows.length - 1;
  }, [verseWindows, progress]);
  /* Ayah mode: the playing file IS the ayah — no derivation needed. */
  const currentVerseIdx = ayahMode
    ? Math.min(verseIdx, Math.max(0, (surahVerses?.length ?? ayahCount) - 1))
    : winVerseIdx;

  const curVerse = surahVerses?.[currentVerseIdx] ?? null;
  /* Phase 19: the HIGHLIGHT runs on a calibrated clock — the real
     position plus the user's saved sync offset — while transport,
     repeat and resume keep the unshifted position. In ayah mode the
     lit verse is the playing file itself (the offset can only move
     the word inside it); in full-file mode the lit verse is the one
     whose window contains the calibrated position, so a constant
     shift also moves the line-mode boundary crossing. */
  const hlPos = progress + syncOffset;
  const hlRaw = rawPos + syncOffset;
  const dispVerseIdx = (() => {
    if (ayahMode || !verseWindows || verseWindows.length === 0) return currentVerseIdx;
    /* Phase 23: before the first window opens — the Basmalah
       preamble of a full-file recording — NO ayah is lit yet: the
       reciter has not reached ayah 1. (-1 is safe downstream:
       dispVerse/dispWin resolve to null and no panel row matches
       the index.) */
    if (hlPos < (verseWindows[0]?.from ?? 0)) return -1;
    for (let i = 0; i < verseWindows.length; i++) {
      const w = verseWindows[i];
      if (w && hlPos < w.to) return i;
    }
    return verseWindows.length - 1;
  })();
  const dispVerse = surahVerses?.[dispVerseIdx] ?? null;
  const dispWin = verseWindows?.[dispVerseIdx] ?? null;
  /* Phase 16: saved AI word starts for the CURRENT verse (the voice
     actually heard — voiceNote when the track rides a labelled
     fallback), parsed from prefs. When present they outrank every
     other timing source in the highlight. */
  const curAiStarts = useMemo(() => {
    if (!ayahMode || !curVerse) return null;
    const voice = track.voiceNote ?? track.sub;
    return parseAiStarts(
      prefMap.get(aiAlignKey(voice, track.surahNum, curVerse.num)),
      curVerse.words.length,
    );
  }, [ayahMode, curVerse, prefMap, track]);
  /* Phase 16: while smart sync is on and a key exists, keep a small
     background queue — the playing ayah plus the next two — for any
     ayah that has no saved smart timings yet. Playback never waits
     for it; failures stop the session quietly inside the processor. */
  useEffect(() => {
    if (!aiEnabled || !aiApiKey || !track.ayahSrc || !surahVerses) return;
    const voice = track.voiceNote ?? track.sub;
    for (const j of [verseIdx, verseIdx + 1, verseIdx + 2]) {
      const v = surahVerses[j];
      if (!v) continue;
      const key = aiAlignKey(voice, track.surahNum, v.num);
      if (prefMap.has(key) || aiTriedRef.current.has(key)) continue;
      const url = ayahFileUrl(track.ayahSrc, track.surahNum, v.num);
      const dur = verseDursRef.current[j] ?? ayahDurCache.get(url) ?? 0;
      enqueueAiAlign({ key, url, words: v.words.map((w) => w.text), dur });
    }
    // enqueueAiAlign is a stable closure over refs; the listed deps
    // are the real triggers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiEnabled, aiApiKey, track, verseIdx, surahVerses, prefMap]);
  /* Phase 19: the word index is derived on the CALIBRATED clock
     (hlRaw inside the ayah file / hlPos in the full file) against the
     DISPLAYED verse, so the calibration slider shifts the highlight
     by exactly its value in both modes. */
  const wordIdxInVerse = (() => {
    if (!dispVerse) return 0;
    if (ayahMode) {
      /* Phase 16 priority: real word starts extracted from THIS
         reciter's own voice by the AI alignment, when saved. */
      if (curAiStarts) {
        if (hlRaw <= 0) return 0;
        let idx = 0;
        for (let i = 0; i < curAiStarts.length; i++) {
          if (hlRaw >= (curAiStarts[i] ?? 0)) idx = i;
        }
        return idx;
      }
      // Words spread over THIS ayah file's real duration.
      const d = verseDursRef.current[verseIdx] ?? fileDur;
      if (!d || d <= 0 || hlRaw <= 0) return 0;
      if (hlRaw >= d) return dispVerse.words.length;
      return Math.min(
        dispVerse.words.length - 1,
        Math.floor((hlRaw / d) * dispVerse.words.length),
      );
    }
    if (!dispWin) return 0;
    if (hlPos <= dispWin.from) return 0;
    if (hlPos >= dispWin.to) return dispVerse.words.length;
    if (dispWin.segs.length > 0) {
      let idx = 0;
      for (const s of dispWin.segs) if (hlPos >= s.from) idx = Math.max(idx, s.pos - 1);
      return Math.min(dispVerse.words.length - 1, Math.max(0, idx));
    }
    return Math.min(
      dispVerse.words.length - 1,
      Math.floor(((hlPos - dispWin.from) / (dispWin.to - dispWin.from)) * dispVerse.words.length),
    );
  })();
  /* Phase 19: does THIS verse have REAL, verified word timings?
     (a) saved AI smart-sync starts for this reciter + ayah, or
     (b) QDC per-word segments for the full-file reciter whose QDC
     edition IS the playing file's recitation (Sudais). Anything else
     — per-ayah files with words spread by estimate — is NOT real
     word timing and must not be presented as synchronised. */
  const realWordSource: "ai" | "qdc" | null = curAiStarts
    ? "ai"
    : !ayahMode && dispWin && dispWin.segs.length > 0
      ? "qdc"
      : null;
  /* Effective highlight mode: the master switch off → no highlight;
     forced line/word win outright; auto → word-by-word ONLY on real
     timings, otherwise the whole-ayah line (exact by construction,
     because ayah boundaries come from the files themselves). */
  const effSync: "off" | "line" | "word" = !getPref("setting:wordbyword", true)
    ? "off"
    : syncMode === "line"
      ? "line"
      : syncMode === "word"
        ? "word"
        : realWordSource
          ? "word"
          : "line";
  /* Forced word-by-word without real timings runs on the estimated
     spread — the UI must say so («توقيتات تقديرية»). */
  const syncEstimated = effSync === "word" && !realWordSource;
  /* Phase 23: full-file windows with no QDC timings behind them are
     the word-share ESTIMATE — line mode running on them is labelled
     «توقيتات تقديرية» too, never presented as exact. (For Sudais
     the label shows only until his real timings land — and stays,
     truthfully, when the fetch failed and the estimate really is
     what is on screen.) */
  const windowsEstimated = !ayahMode && !timingsRaw;

  /* ---------- Phase 17: full-file advanced repeat ----------
     Ayah mode loops inside the ended handler (file boundaries are
     ayah boundaries there). Full-file mode has no boundaries, so a
     watcher on the position loops the current ayah window / range
     using the Phase 8 verse windows. */
  const repJumpRef = useRef(0);
  useEffect(() => {
    if (ayahMode || !verseWindows || !playing) return;
    const now = Date.now();
    if (now - repJumpRef.current < 1200) return;
    /* Phase 31: windows live in effective time — comparisons run
       on `progress`, and jumps land at window + startOffset in
       element time. */
    const range = repRangeRef.current;
    if (range) {
      const toWin = verseWindows[range.to - 1];
      const fromWin = verseWindows[range.from - 1];
      if (toWin && fromWin && progress >= toWin.to - 0.05) {
        if (range.left === Infinity || range.left > 1) {
          const nr = { ...range, left: range.left === Infinity ? Infinity : range.left - 1 };
          repRangeRef.current = nr;
          setRepRange(nr);
        } else {
          repRangeRef.current = null;
          setRepRange(null);
          return;
        }
        repJumpRef.current = now;
        const a = getAudio();
        try { a.currentTime = fromWin.from + startOffset + 0.02; } catch { /* noop */ }
        setRawPos(fromWin.from + startOffset);
      }
      return;
    }
    const left = repAyahLeftRef.current;
    if (left !== null) {
      const w = verseWindows[currentVerseIdx];
      if (w && progress >= w.to - 0.05) {
        if (left === Infinity || left > 1) {
          setRepAyahLeft(left === Infinity ? Infinity : left - 1);
        } else {
          setRepAyahLeft(null);
          return;
        }
        repJumpRef.current = now;
        const a = getAudio();
        try { a.currentTime = w.from + startOffset + 0.02; } catch { /* noop */ }
        setRawPos(w.from + startOffset);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, ayahMode, verseWindows, playing, currentVerseIdx]);
  const seekToVerse = (i: number) => {
    if (track.ayahSrc) {
      // Load that ayah's own file and play it.
      startAyah(i, true);
      return;
    }
    const w = verseWindows?.[i];
    if (!w) return;
    const a = getAudio();
    try {
      /* Phase 31: window times are effective — shift into element
         time before seeking. */
      a.currentTime = Math.min(
        Math.max(0, w.from + startOffset + 0.02),
        Math.max(0, (a.duration || w.to + startOffset) - 0.05),
      );
    } catch {
      /* metadata not ready yet */
    }
    setRawPos(a.currentTime);
    if (a.paused && !audioError) void a.play().catch(() => setPlaying(false));
  };
  /* Phase 53: keep the memoised VerseRow's stable seek pointed at
     this render's implementation (see seekVerseStable above). */
  seekToVerseRef.current = seekToVerse;

  /* Lyrics-style auto-scroll: keep the playing ayah — and, in
     word-by-word mode, the ACTIVE WORD itself — inside the reading
     list's visible frame. Root-cause fix for "long lines leave the
     frame": a long ayah is taller than the panel, so scrolling the
     AYAH into view once was never enough — as the recitation moved
     through the ayah, the lit word sank below the panel's bottom
     edge and the user lost it. Now the follow runs on the word:
     whenever the active word drifts out of the list's comfortable
     middle band, the LIST (never the page — no scrollIntoView, which
     also dragged ancestors) glides so the word sits mid-frame.
     A manual touch/wheel on the list pauses the follow for a few
     seconds so the app never fights the reader's own scrolling.
     0.3.1 fix (user screenshot: the lit ayah sat on the panel's
     very bottom edge): the old verse follow used the non-centering
     mode — it scrolled only when the ayah left the frame and then
     aligned the ayah's BOTTOM with the panel's bottom edge, so the
     recitation permanently hugged the last line. Both modes now
     CENTRE their target at ~45% of the panel height: the verse
     effect centres the active ayah whenever it changes (and skips
     the glide when that ayah already sits inside the middle band,
     so consecutive short ayahs never jitter), and the word effect
     centres the active word's line once it leaves a 30–70% band.
     The glide is smooth, and instant under reduced motion (the
     system setting or the Center's own motion levels). */
  const readingListRef = useRef<HTMLDivElement>(null);
  const followPauseUntilRef = useRef(0);
  /* 0.3.1 Verse Focus gate: the blur exists only while a verse is
     really active — playback running, or a started track paused
     mid-way (progress > 0). Before anything has played (a fresh
     player at ٠:٠٠) NO row blurs, per the user's condition. */
  const verseFocusActive = verseFocus && (playing || progress > 0);
  const followBehavior = (): ScrollBehavior =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motion === "reduced" ||
    document.documentElement.dataset.motion === "off"
      ? "auto"
      : "smooth";
  const scrollListToEl = (target: HTMLElement) => {
    const list = readingListRef.current;
    if (!list) return;
    const lr = list.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    if (lr.height === 0 || tr.height === 0) return;
    const relTop = tr.top - lr.top + list.scrollTop;
    const next = relTop - list.clientHeight * 0.45 + tr.height / 2;
    list.scrollTo({ top: Math.max(0, next), behavior: followBehavior() });
  };
  /* The pre-0.3.1 minimal follow, kept as the OFF behaviour of
     «توسيط الآية الجارية أثناء المتابعة»: scroll only when the
     ayah is outside the frame, aligning its nearest edge. */
  const scrollListIntoView = (target: HTMLElement) => {
    const list = readingListRef.current;
    if (!list) return;
    const lr = list.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    if (lr.height === 0 || tr.height === 0) return;
    const relTop = tr.top - lr.top + list.scrollTop;
    const relBottom = relTop + tr.height;
    if (relTop >= list.scrollTop + 6 && relBottom <= list.scrollTop + list.clientHeight - 6) return;
    const next = relTop < list.scrollTop ? relTop - 6 : relBottom - list.clientHeight + 6;
    list.scrollTo({ top: Math.max(0, next), behavior: followBehavior() });
  };
  useEffect(() => {
    if (!playerOpen || !versesOpen) return;
    if (Date.now() < followPauseUntilRef.current) return;
    const list = readingListRef.current;
    if (!list) return;
    const el = list.querySelector(`[data-verse-idx="${dispVerseIdx}"]`);
    if (!(el instanceof HTMLElement)) return;
    if (!centerFollow) {
      scrollListIntoView(el);
      return;
    }
    /* No-jitter guard: if the newly active ayah already sits
       inside the middle band (30–70% of the panel), leave the
       scroll exactly where it is — the glide runs on ayah change
       or band exit, never on a clock tick. A tall ayah (taller
       than the band) always recentres on change. */
    const lr = list.getBoundingClientRect();
    const tr = el.getBoundingClientRect();
    if (lr.height > 0 && tr.height > 0 && tr.height <= lr.height * 0.4) {
      const bandTop = lr.top + lr.height * 0.3;
      const bandBottom = lr.top + lr.height * 0.7;
      if (tr.top >= bandTop && tr.bottom <= bandBottom) return;
    }
    scrollListToEl(el);
  }, [dispVerseIdx, playerOpen, textState, versesOpen, centerFollow]);
  useEffect(() => {
    if (!playerOpen || !versesOpen || effSync !== "word") return;
    if (Date.now() < followPauseUntilRef.current) return;
    const list = readingListRef.current;
    if (!list) return;
    const el = list.querySelector('[data-word-active="true"]');
    if (!(el instanceof HTMLElement)) return;
    const lr = list.getBoundingClientRect();
    const wr = el.getBoundingClientRect();
    if (lr.height === 0 || wr.height === 0) return;
    /* Only glide when the word leaves the middle band — recentring
       on every single word would make the text swim constantly.
       The band is 30–70% with centering on; the older, looser
       20–80% band applies when centering is off. */
    const bandTop = lr.top + lr.height * (centerFollow ? 0.3 : 0.2);
    const bandBottom = lr.top + lr.height * (centerFollow ? 0.7 : 0.8);
    if (wr.top >= bandTop && wr.bottom <= bandBottom) return;
    scrollListToEl(el);
  }, [wordIdxInVerse, dispVerseIdx, effSync, versesOpen, playerOpen, textState, centerFollow]);

  /* seek bar (RTL: progress grows from the right edge) — real seek,
     crossing ayah borders in ayah mode via seekToGlobal */
  const seekFromClientX = (clientX: number) => {
    const el = seekBarRef.current;
    if (!el || seekTotal <= 0) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0) return;
    const ratio = Math.min(1, Math.max(0, (r.right - clientX) / r.width));
    seekToGlobal(ratio * seekTotal);
  };
  const progressPct = seekTotal > 0 ? Math.min(100, (progress / seekTotal) * 100) : 0;

  /* Phase 8: the player's heart/download follow the CURRENT surah
     (they used to be hard-wired to Yusuf). Keys match the Home tiles
     and the dynamic favorites playlist: fav:surah:yusuf|kahf|rahman. */
  const curSurahKey = surahKeyOf(track.surahNum);
  /* Phase 44 clean start: NO default favorites — a surah is a
     favorite only when the user really hearted it (saved pref). */
  const curFav = getPref(`fav:surah:${curSurahKey}`, false);
  const curDownloaded = getPref(`dl:surah:${curSurahKey}`, false);
  const curSurahName = SURAH_NAMES[track.surahNum] ?? track.title.replace(/^سورة\s+/, "");
  /* Phase 15: the player's large cover is the SURAH's cover
     (SurahCover — photo for 12/18/55, generated gold identity for
     every other surah), keyed by surah only. The reciter's photo
     appears solely as the small circular avatar beside his name in
     the title block (ReciterPhoto below). */
  const isYusuf23Now = track.surahNum === 12 && curVerse?.num === 23;

  /* ---------- Phase 4 + 8: tafsir logic — any surah, any ayah ----------
     Root-cause fix for "tafsir stuck on Yusuf": the screen opens on
     the surah + ayah actually playing, and the body is fetched per
     (source, surah, ayah) from Quran.com API v4 with a session cache.
     The verified local Yusuf 22–24 content survives ONLY as an
     offline fallback for those three ayahs. Bookmark/download keys
     keep the Phase 4 shape for Yusuf (bm:ayah:yusuf:23 …). */
  const savedSourceRaw = prefMap.get("tafsir:source");
  const savedSource: TafsirSourceId = TAFSIR_SOURCES.some((s) => s.id === savedSourceRaw)
    ? (savedSourceRaw as TafsirSourceId)
    : "muyassar";
  const displayedSource = sourceLocal ?? savedSource;
  const displayedSourceLabel =
    TAFSIR_SOURCES.find((s) => s.id === displayedSource)?.label ?? "الميسّر";
  const tafsirSurahName = SURAH_NAMES[tafsirSurah] ?? `${tafsirSurah}`;
  const tafsirLocal =
    tafsirSurah === 12 ? TAFSIR_AYAHS[tafsirAyah as 22 | 23 | 24] : undefined;
  const tafsirVerse = tafsirVerses?.find((v) => v.num === tafsirAyah) ?? null;
  const tafsirAyahText = tafsirVerse
    ? tafsirVerse.words.map((w) => w.text).join(" ")
    : (tafsirLocal?.text ?? "");
  const tafsirAyahCount = tafsirVerses?.length ?? SURAH_AYAH_COUNT[tafsirSurah] ?? 1;
  /* Word meanings: verified local ones for Yusuf 22–24; otherwise the
     per-word glosses Quran.com ships with the verse words; otherwise
     the section is hidden entirely — never invented meanings. */
  const tafsirMeanings: { word: string; meaning: string }[] = tafsirLocal
    ? tafsirLocal.meanings
    : (tafsirVerse?.words ?? [])
        .filter((w) => !!w.gloss)
        .slice(0, 10)
        .map((w) => ({ word: w.text, meaning: w.gloss as string }));
  const tafsirPlain = tafsirText ?? "";
  const tafsirCopyText = `سورة ${tafsirSurahName} · الآية ${toAr(tafsirAyah)}\n${tafsirAyahText}\n\nالتفسير — ${displayedSourceLabel}:\n${tafsirPlain}`;
  const tafsirBookmarked = getPref(`bm:ayah:${surahKeyOf(tafsirSurah)}:${tafsirAyah}`, false);
  const tafsirDownloaded = getPref(`dl:tafsir:${surahKeyOf(tafsirSurah)}:${tafsirAyah}`, false);

  useEffect(() => {
    if (tafsirOpen) tafsirScrollRef.current?.scrollTo({ top: 0 });
  }, [tafsirOpen, tafsirAyah, tafsirSurah]);

  /* The tafsir surah's own text (ayah panel + word meanings) */
  useEffect(() => {
    if (!tafsirOpen) return;
    let cancelled = false;
    setTafsirVerses(null);
    loadSurahText(tafsirSurah).then((v) => {
      if (!cancelled) setTafsirVerses(v);
    });
    return () => {
      cancelled = true;
    };
  }, [tafsirOpen, tafsirSurah]);

  /* Fetch the tafsir body for the current source / surah / ayah */
  useEffect(() => {
    if (!tafsirOpen) return;
    const cacheKey = `${displayedSource}:${tafsirSurah}:${tafsirAyah}`;
    /* Phase 17: session cache first, then the PERSISTENT local cache
       (instant reopen), with a silent background refresh of the
       stored copy — the network is only awaited on a true miss. */
    const cached = tafsirCache.get(cacheKey) ?? lsRead(`qcache:tafsir:${cacheKey}`);
    if (cached) {
      tafsirCache.set(cacheKey, cached);
      setTafsirText(cached);
      setTafsirFetchState("ready");
      fetch(
        `https://api.quran.com/api/v4/tafsirs/${TAFSIR_API_ID[displayedSource]}/by_ayah/${tafsirSurah}:${tafsirAyah}`,
      )
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("http"))))
        .then((d: unknown) => {
          const raw = (d as { tafsir?: { text?: string } }).tafsir?.text ?? "";
          const clean = raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
          if (clean) {
            tafsirCache.set(cacheKey, clean);
            lsWrite(`qcache:tafsir:${cacheKey}`, clean);
          }
        })
        .catch(() => {
          /* the cached copy already serves the reader */
        });
      return;
    }
    let cancelled = false;
    setTafsirFetchState("loading");
    setTafsirText(null);
    const localText = tafsirLocal
      ? tafsirLocal.tafsir[displayedSource].map((p) => p.map((s) => s.t).join("")).join("\n\n")
      : null;
    fetch(
      `https://api.quran.com/api/v4/tafsirs/${TAFSIR_API_ID[displayedSource]}/by_ayah/${tafsirSurah}:${tafsirAyah}`,
    )
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("http"))))
      .then((d: unknown) => {
        if (cancelled) return;
        const raw = (d as { tafsir?: { text?: string } }).tafsir?.text ?? "";
        const clean = raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        if (clean) {
          tafsirCache.set(cacheKey, clean);
          lsWrite(`qcache:tafsir:${cacheKey}`, clean);
          setTafsirText(clean);
          setTafsirFetchState("ready");
        } else if (localText) {
          setTafsirText(localText);
          setTafsirFetchState("ready");
        } else {
          setTafsirFetchState("error");
        }
      })
      .catch(() => {
        if (cancelled) return;
        if (localText) {
          setTafsirText(localText);
          setTafsirFetchState("ready");
        } else {
          setTafsirFetchState("error");
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tafsirOpen, tafsirSurah, tafsirAyah, displayedSource, tafsirRetry]);

  const switchSource = (id: TafsirSourceId) => {
    if (id === displayedSource || sourceFading) return;
    setSourceFading(true);
    setTimeout(() => {
      setSourceLocal(id);
      setPrefMut.mutate({ key: "tafsir:source", value: id });
      setSourceFading(false);
    }, 160);
  };
  const goPrevAyah = () => {
    if (tafsirAyah > 1) setTafsirAyah(tafsirAyah - 1);
  };
  const goNextAyah = () => {
    if (tafsirAyah < tafsirAyahCount) setTafsirAyah(tafsirAyah + 1);
  };
  const openTafsir = (surah: number, ayah: number) => {
    setTafsirSurah(surah);
    setTafsirAyah(Math.max(1, ayah));
    setTafsirOpen(true);
  };
  const copyTafsir = async () => {
    const ok = await copyTextToClipboard(tafsirCopyText);
    showToast(ok ? "تم النسخ" : "تعذّر النسخ");
  };
  const shareTafsir = async () => {
    const ok = await shareOrCopy(`تفسير سورة يوسف — الآية ${toAr(tafsirAyah)}`, tafsirCopyText);
    if (ok !== null) showToast(ok ? "تم النسخ للمشاركة" : "تعذّرت المشاركة");
  };

  /* ---------- Phase 3: reciters screen logic ---------- */
  useEffect(() => {
    if (activeTab === "reciters" && recitersEntry === "search" && !pageName) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [activeTab, recitersEntry, searchFocusNonce, pageName]);

  const openReciters = (entry: "reciters" | "search") => {
    setActiveTab("reciters");
    setRecitersEntry(entry);
    setPageName(null);
    if (entry === "search") setSearchFocusNonce((n) => n + 1);
  };

  const matchesReciter = (r: Reciter): boolean => {
    if (reciterFilter === "word" && !r.cats.includes("word")) return false;
    if (reciterFilter === "egyptian" && !r.cats.includes("egyptian")) return false;
    if (reciterFilter === "gulf" && !r.cats.includes("gulf")) return false;
    const q = normalizeSearch(reciterQuery);
    if (!q) return true;
    if (normalizeSearch(r.name).includes(q)) return true;
    if (r.translit.includes(reciterQuery.trim().toLowerCase())) return true;
    return RECITER_SURAHS.some(
      (s) => normalizeSearch(s.name).includes(q) || normalizeSearch(`سورة ${s.name}`).includes(q),
    );
  };
  const filteredReciters = useMemo(() => {
    const list = RECITERS.filter(matchesReciter);
    if (sortMode === "suras") return [...list].sort((a, b) => b.surahCount - a.surahCount);
    if (sortMode === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name, "ar"));
    if (sortMode === "mine") {
      /* Phase 17: by YOUR real listening history (play counts). */
      return [...list].sort(
        (a, b) => (histReciterCounts.get(b.name) ?? 0) - (histReciterCounts.get(a.name) ?? 0),
      );
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reciterQuery, reciterFilter, sortMode, histReciterCounts]);
  /* 0.3.0 — Reciters Grouped by Country: the reciters browse is
     organised into country sections. The country comes ONLY from
     each reciter's documented page data (RECITER_PAGES.country —
     every attribution there is sourced; see DATA-PLAN); a reciter
     with no documented country lands in «قرّاء آخرون», never a
     guessed one. Grouping wraps the SAME filtered/sorted list, so
     search (empty sections vanish), the filter chips, every sort
     mode, follows and shuffle-all behave exactly as before.
     Section order is stable: by the country's full-catalogue size
     (largest first), ties by COUNTRY_ORDER, «أخرى» always last —
     sections never reshuffle while typing. */
  const reciterGroups = useMemo(() => {
    const COUNTRY_ORDER = ["مصر", "السعودية", "الكويت", "العراق", "عُمان", "اليمن", "المغرب", "السنغال"];
    const countryOf = (name: string) => RECITER_PAGES[name]?.country ?? "أخرى";
    const fullCounts = new Map<string, number>();
    for (const r of RECITERS) {
      const c = countryOf(r.name);
      fullCounts.set(c, (fullCounts.get(c) ?? 0) + 1);
    }
    const byCountry = new Map<string, typeof filteredReciters>();
    for (const r of filteredReciters) {
      const c = countryOf(r.name);
      const arr = byCountry.get(c);
      if (arr) arr.push(r);
      else byCountry.set(c, [r]);
    }
    return [...byCountry.entries()].sort((a, b) => {
      if (a[0] === "أخرى") return 1;
      if (b[0] === "أخرى") return -1;
      const byCount = (fullCounts.get(b[0]) ?? 0) - (fullCounts.get(a[0]) ?? 0);
      if (byCount !== 0) return byCount;
      return COUNTRY_ORDER.indexOf(a[0]) - COUNTRY_ORDER.indexOf(b[0]);
    });
  }, [filteredReciters]);
  const dosariReciter = RECITERS.find((r) => r.id === "dosari");
  const featuredVisible = !!dosariReciter && !pageName && matchesReciter(dosariReciter);
  const pageReciter = pageName ? RECITER_PAGES[pageName] : undefined;

  const cycleSort = () => {
    const next =
      sortMode === "default" ? "suras" : sortMode === "suras" ? "name" : sortMode === "name" ? "mine" : "default";
    setSortMode(next);
    showToast(
      next === "suras"
        ? "الترتيب: الأكثر سوراً أولاً"
        : next === "name"
          ? "الترتيب: أبجدي"
          : next === "mine"
            ? "الترتيب: الأكثر استماعاً عندك"
            : "الترتيب: الافتراضي",
    );
  };
  /* Phase 17: «تشغيل الكل عشوائي» — one random recorded surah per
     reciter, shuffled into one queue, played from the top. */
  const playAllRecitersShuffle = () => {
    const tracks: Track[] = [];
    for (const r of RECITERS) {
      const page = RECITER_PAGES[r.name];
      const pool = page?.surahs ?? [12, 18, 55];
      const n = pool[Math.floor(Math.random() * pool.length)] ?? 12;
      tracks.push(makeTrack(`سورة ${SURAH_NAMES[n] ?? n}`, r.name, "", n));
    }
    for (let i = tracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = tracks[i];
      tracks[i] = tracks[j] as Track;
      tracks[j] = tmp as Track;
    }
    const first = tracks[0];
    if (first) {
      setShuffle(true);
      setQueueLabel("تشغيل الكل عشوائي");
      loadTrack(first, 0, true, tracks, 0);
      showToast("قائمة عشوائية: سورة من كل قارئ");
    }
  };
  /* ---------- Phase 9: reciter page helpers ---------- */
  const openReciterPage = (name: string) => {
    if (!RECITER_PAGES[name]) return;
    setActiveTab("reciters");
    setRecitersEntry("reciters");
    setPageName(name);
    setBioOpen(false);
    setRowMenuSurah(null);
  };
  const pageQueueTracks = (page: ReciterPage): Track[] =>
    page.surahs.map((n) =>
      makeTrack(`سورة ${SURAH_NAMES[n] ?? n}`, page.name, SURAH_NAMES[n] ?? "", n),
    );
  const playPageSurah = (page: ReciterPage, surahNum: number) => {
    const tracks = pageQueueTracks(page);
    const idx = Math.max(0, page.surahs.indexOf(surahNum));
    const t = tracks[idx];
    setQueueLabel(null); // the queue IS this reciter's own list
    if (t) loadTrack(t, 0, true, tracks, idx);
    setRowMenuSurah(null);
  };
  const playPageRandom = (page: ReciterPage) => {
    const idx = Math.floor(Math.random() * page.surahs.length);
    const n = page.surahs[idx];
    if (n !== undefined) playPageSurah(page, n);
  };
  const shareReciterPage = async (page: ReciterPage) => {
    const text = `استمع إلى تلاوات ${page.name} — ${toAr(page.surahs.length)} سورة مسجلة بصوته`;
    const ok = await shareOrCopy(page.name, text);
    if (ok !== null) showToast(ok ? "تم النسخ للمشاركة" : "تعذّرت المشاركة");
  };
  const bulkPrefMut = useMutation({
    mutationFn: async (entries: { key: string; value: string }[]) => {
      let last: { ok: true } | undefined;
      for (const e of entries) last = await api.setPref(e);
      return last ?? { ok: true as const };
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["prefs"] }),
    onError: () => showToast("تعذّر الحفظ، حاول مجدداً"),
  });
  const toggleSurahDownload = (page: ReciterPage, surahNum: number) => {
    const key = `dl:surah:${surahKeyOf(surahNum)}`;
    const cur = getPref(key, false);
    togglePref(key, cur);
    const t = makeTrack(`سورة ${SURAH_NAMES[surahNum] ?? surahNum}`, page.name, "", surahNum);
    const voice = t.voiceNote ?? t.sub;
    if (!cur) {
      /* Phase 17: a REAL offline download of the actual audio files
         (the old anchor-download of one file is gone). The library
         state above stays in sync with the manifest. */
      if (offManifestPresent((k) => prefMap.get(k), voice, surahNum)) {
        showToast("السورة محمّلة على الجهاز بالفعل");
      } else {
        void downloadTrackOffline(t);
      }
    } else {
      if (offManifestPresent((k) => prefMap.get(k), voice, surahNum)) {
        void deleteOffline(voice, surahNum);
      }
      showToast("أُزيلت السورة من مكتبتك ومن تنزيلات الجهاز");
    }
  };
  const downloadAllPage = (page: ReciterPage) => {
    const entries = page.surahs
      .map((n) => `dl:surah:${surahKeyOf(n)}`)
      .filter((key) => !getPref(key, false))
      .map((key) => ({ key, value: "1" }));
    if (entries.length === 0) {
      showToast("كل السور في مكتبتك بالفعل");
      return;
    }
    bulkPrefMut.mutate(entries);
    showToast(
      `أُضيفت ${toAr(entries.length)} سورة إلى مكتبتك — للتنزيل الفعلي على الجهاز استخدم زر التنزيل بجانب كل سورة`,
    );
  };

  /* ---------- Phase 5: playlists & settings logic ---------- */
  /* Phase 29 root-cause fix — «القلب مش بيضيف للمفضلة»: every heart
     surface always SAVED fav:surah:<key> correctly, but this list
     (and the Home row) only ever enumerated the three Phase-1
     FAV_SURAHS, so a heart on any other surah — from a reciter page
     or the player — was written to prefs and read back by NO
     surface: it simply never appeared in المفضلة. The favorites set
     is now derived from the prefs themselves: the big three keep
     their fixed voices (Phase 44: their Phase-1 default-favorited
     behaviour is REMOVED — favorites are only what the user really
     hearted and saved, so a clean start has an empty المفضلة),
     and every other hearted surah joins the list in surah order,
     in the voice it was hearted in (favrec: companion pref) or
     Abdul Basit's when no voice was recorded (older saves). */
  const favSurahNums: number[] = [];
  for (let n = 1; n <= 114; n++) {
    if (getPref(`fav:surah:${surahKeyOf(n)}`, false)) favSurahNums.push(n);
  }
  const favReciterOf = (n: number): string =>
    prefMap.get(`favrec:surah:${surahKeyOf(n)}`)?.trim() || "عبد الباسط عبد الصمد";
  const favTracks: PlaylistTrack[] = [
    ...FAV_SURAHS.filter((f) => favSurahNums.includes(SURAH_NUM[f.id] ?? 0)).map((f) =>
      f.id === "yusuf"
        ? { key: "fav-yusuf", title: "سورة يوسف", sub: f.reciter, duration: 765, glyph: "يوسف" }
        : surahTrack(f.surah, f.reciter, SURAH_NUM[f.id] ?? 12),
    ),
    ...favSurahNums
      .filter((n) => ![12, 18, 55].includes(n))
      .map((n) => {
        const name = SURAH_NAMES[n] ?? `${n}`;
        return {
          key: `fav-s${n}`,
          title: `سورة ${name}`,
          sub: favReciterOf(n),
          duration: 384,
          glyph: name,
          surahNum: n,
        } as PlaylistTrack;
      }),
  ];
  /* ---------- Phase 22: editable playlist data layer ----------
     Parsed fresh from prefMap on every render, so every surface
     (list, detail, home, picker) always shows the saved state. */
  const parsePlItems = (raw: unknown): PlItem[] => {
    if (!Array.isArray(raw)) return [];
    const out: PlItem[] = [];
    for (const it of raw) {
      if (it && typeof it === "object") {
        const o = it as { s?: unknown; r?: unknown; d?: unknown };
        if (typeof o.s === "number" && o.s >= 1 && o.s <= 114 && typeof o.r === "string" && o.r) {
          out.push({ s: o.s, r: o.r, d: typeof o.d === "number" && o.d > 0 ? o.d : undefined });
        }
      }
    }
    return out;
  };
  /* Review fix (user report: «البلايلست لسه مش شغالة كويس» on a
     real device): every playlist edit used to be computed from the
     prefMap of the CURRENT render and saved fire-and-forget, so two
     quick edits in a row (remove two rows, move then remove, add
     right after creating) raced — the second save was computed from
     pre-first-save data and silently overwrote the first edit, so
     a removed item "came back" or an added one vanished. Slow audit
     clicking never hit the window; real-device tapping does.
     Fix, same shape as the ambLocal pattern elsewhere in this file:
     (١) an immediate local mirror is the effective data the moment
     an edit happens, (٢) saves are CHAINED through one promise so
     the server receives them in issue order, (٣) the mirror is
     dropped only when the stored pref provably matches it, so no
     surface ever flickers back to stale data mid-flight. */
  const [plCustomLocal, setPlCustomLocal] = useState<CustomPlaylist[] | null>(null);
  const [plEditsLocal, setPlEditsLocal] = useState<Record<string, PlItem[]> | null>(null);
  /* Built-in playlists the user deleted (hidden, restorable) — same
     mirror pattern, stored as one prefs value (pl:hidden). */
  const [plHiddenLocal, setPlHiddenLocal] = useState<string[] | null>(null);
  const plSaveChainRef = useRef<Promise<unknown>>(Promise.resolve());
  /* Generation guard for the same chain: «مسح كل البيانات» bumps
     this, and a chained save that was queued BEFORE the wipe then
     refuses to write — otherwise it would resurrect a just-wiped
     playlist on the server a moment after the wipe completed. */
  const plSaveGenRef = useRef(0);
  useEffect(() => {
    if (plCustomLocal && prefMap.get("pl:custom") === JSON.stringify(plCustomLocal)) {
      setPlCustomLocal(null);
    }
  }, [prefMap, plCustomLocal]);
  useEffect(() => {
    if (plEditsLocal && prefMap.get("pl:edits") === JSON.stringify(plEditsLocal)) {
      setPlEditsLocal(null);
    }
  }, [prefMap, plEditsLocal]);
  useEffect(() => {
    if (plHiddenLocal && prefMap.get("pl:hidden") === JSON.stringify(plHiddenLocal)) {
      setPlHiddenLocal(null);
    }
  }, [prefMap, plHiddenLocal]);
  const customPlaylistsSaved: CustomPlaylist[] = (() => {
    try {
      const raw = JSON.parse(prefMap.get("pl:custom") ?? "[]") as unknown;
      if (!Array.isArray(raw)) return [];
      const out: CustomPlaylist[] = [];
      for (const p of raw) {
        if (p && typeof p === "object") {
          const o = p as { id?: unknown; title?: unknown; cover?: unknown; items?: unknown };
          if (typeof o.id === "string" && o.id && typeof o.title === "string" && o.title.trim()) {
            out.push({
              id: o.id,
              title: o.title,
              cover: typeof o.cover === "number" && o.cover >= 1 && o.cover <= 114 ? o.cover : null,
              items: parsePlItems(o.items),
            });
          }
        }
      }
      return out;
    } catch {
      return [];
    }
  })();
  const plEditsSaved: Record<string, PlItem[]> = (() => {
    try {
      const raw = JSON.parse(prefMap.get("pl:edits") ?? "{}") as unknown;
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
      const out: Record<string, PlItem[]> = {};
      for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
        /* 0.3.2 Code Review fix: the whitelist must cover EVERY
           editable built-in — it still named only the original
           three, so saved edits to «الدعاء والرقية» and «تلاوات
           مؤثرة» were silently dropped on every reload. */
        if (k === "focus" || k === "best" || k === "sleep" || k === "ruqyah" || k === "moving") out[k] = parsePlItems(v);
      }
      return out;
    } catch {
      return {};
    }
  })();
  /* Effective playlist data: the local mirror while a save is in
     flight, the stored prefs once they have caught up with it. */
  const customPlaylists: CustomPlaylist[] = plCustomLocal ?? customPlaylistsSaved;
  const plEdits: Record<string, PlItem[]> = plEditsLocal ?? plEditsSaved;
  const plHiddenSaved: string[] = (() => {
    try {
      const raw = JSON.parse(prefMap.get("pl:hidden") ?? "[]") as unknown;
      if (!Array.isArray(raw)) return [];
      return raw.filter(
        /* 0.3.2 Code Review fix: same stale whitelist as pl:edits —
           hiding «الدعاء والرقية» / «تلاوات مؤثرة» never survived a
           reload. All five editable built-ins belong here. */
        (x): x is string =>
          x === "focus" || x === "best" || x === "sleep" || x === "ruqyah" || x === "moving",
      );
    } catch {
      return [];
    }
  })();
  const hiddenPlaylists: string[] = plHiddenLocal ?? plHiddenSaved;
  /* The built-ins still shown everywhere (Home row, Playlists tab,
     add-to-playlist picker): everything except the deleted ones. */
  const visiblePlaylists = PLAYLISTS.filter((p) => !hiddenPlaylists.includes(p.id));
  /* 0.3.2 Code Review addendum (Saif, annotated screenshot): the
     Playlists tab is ONE unified list — no «قوائمك» / «قوائم
     جاهزة» split. Order: المفضلة, the user's own lists (same
     tiles, with their context menu), the visible ready-made five,
     then التنزيلات. */
  const unifiedPlTiles: { id: string; title: string; custom: CustomPlaylist | null }[] = [
    { id: "fav", title: "المفضلة", custom: null },
    ...customPlaylists.map((p) => ({ id: p.id, title: p.title, custom: p })),
    ...visiblePlaylists
      .filter((p) => p.id !== "fav")
      .map((p) => ({ id: p.id, title: p.title, custom: null })),
    { id: "downloads", title: "التنزيلات", custom: null },
  ];
  /* 0.3.2: the ready-made lists are ALWAYS visible in their own
     «قوائم جاهزة» section — nothing gates their visibility on the
     user's own data (the Phase-44 gate was the reported bug: the
     built-ins stayed hidden until the first custom list existed). */
  const savePlKey = (key: "pl:custom" | "pl:edits" | "pl:hidden", value: string) => {
    const gen = plSaveGenRef.current;
    plSaveChainRef.current = plSaveChainRef.current
      .catch(() => {})
      .then(async () => {
        if (gen !== plSaveGenRef.current) return; // wiped since queueing — never write
        await api.setPref({ key, value });
      })
      .then(() => queryClient.invalidateQueries({ queryKey: ["prefs"] }))
      .catch(() => showToast("تعذّر الحفظ، حاول مجدداً"));
  };
  const saveCustomPlaylists = (list: CustomPlaylist[]) => {
    setPlCustomLocal(list);
    savePlKey("pl:custom", JSON.stringify(list));
  };
  const savePlEdits = (edits: Record<string, PlItem[]>) => {
    setPlEditsLocal(edits);
    savePlKey("pl:edits", JSON.stringify(edits));
  };
  const savePlHidden = (ids: string[]) => {
    setPlHiddenLocal(ids);
    savePlKey("pl:hidden", JSON.stringify(ids));
  };
  const customById = (id: string) => customPlaylists.find((p) => p.id === id);
  /* The CURRENT items of any editable list: the user's saved edit
     when one exists, else the factory contents. */
  const editableItems = (id: string): PlItem[] => {
    const c = customById(id);
    if (c) return c.items;
    return plEdits[id] ?? BUILTIN_PL_ITEMS[id] ?? [];
  };
  const setEditableItems = (id: string, items: PlItem[]) => {
    if (customById(id)) {
      saveCustomPlaylists(customPlaylists.map((p) => (p.id === id ? { ...p, items } : p)));
    } else {
      savePlEdits({ ...plEdits, [id]: items });
    }
  };
  const plItemToTrack = (id: string, it: PlItem, i: number): PlaylistTrack => {
    const name = SURAH_NAMES[it.s] ?? `${it.s}`;
    return {
      key: `${id}:${i}:${it.s}:${it.r}`,
      title: `سورة ${name}`,
      sub: it.r,
      duration: it.d ?? 384,
      glyph: name,
      surahNum: it.s,
    };
  };
  /* Phase 29: «التنزيلات» — a FIXED playlist (like المفضلة, not
     user-editable) whose contents are exactly the surahs really
     downloaded onto the device: the offline manifest (off: prefs)
     written by downloadTrackOffline, one row per (voice, surah).
     It updates itself as downloads come and go, and its rows play
     through the normal engine, which already prefers the local
     files for downloaded surahs. */
  const dlTracks: PlaylistTrack[] = [...offlineList]
    .sort((a, b) => a.surah - b.surah || a.voice.localeCompare(b.voice, "ar"))
    .map((o) => {
      const name = SURAH_NAMES[o.surah] ?? `${o.surah}`;
      return {
        key: `dl:${o.surah}:${o.voice}`,
        title: `سورة ${name}`,
        sub: o.voice,
        duration: 384,
        glyph: name,
        surahNum: o.surah,
      } as PlaylistTrack;
    });
  const getPlaylistTracks = (id: string): PlaylistTrack[] => {
    if (id === "fav") return favTracks;
    if (id === "downloads") return dlTracks;
    return editableItems(id).map((it, i) => plItemToTrack(id, it, i));
  };
  /* 0.3.2 Code Review: playlist surfaces show NO durations. The
     per-track `duration` values were display estimates (a flat 384s
     default), so totals came out identical for different lists —
     fabricated numbers. A surah's real duration is only known from
     its audio file at playback; until a list is playing, the count
     is the only honest figure. The stored `d` field stays parsed
     for backward compatibility but is never displayed. */
  const playlistCountLabel = (id: string) => {
    const n = getPlaylistTracks(id).length;
    return `${toAr(n)} ${n === 1 ? "سورة" : "سور"}`;
  };
  const openPlaylists = () => {
    setActiveTab("playlists");
    setSelectedPlaylistId(null);
    setPlEditMode(false);
    setPlDetailMenu(false);
  };
  const openPlaylist = (id: string) => {
    setActiveTab("playlists");
    setSelectedPlaylistId(id);
    setPlEditMode(false);
    setPlDetailMenu(false);
  };
  /* Playlist rows carry display metadata only; the playable track is
     resolved here to the real surah file (by surah number — stored
     items carry it directly; legacy rows fall back to the title) in
     the named reciter's verified voice. */
  const playlistTrackToTrack = (t: PlaylistTrack): Track => {
    let surahNum = t.surahNum ?? 12;
    if (t.surahNum === undefined) {
      if (t.title.includes("الكهف")) surahNum = 18;
      else if (t.title.includes("الرحمن")) surahNum = 55;
    }
    return makeTrack(t.title, t.sub, t.glyph, surahNum);
  };
  const playPlaylistTrack = (t: PlaylistTrack, opts?: { list?: PlaylistTrack[]; label?: string }) => {
    const track = playlistTrackToTrack(t);
    /* Phase 19: the ONLY playlist-sourced queue is an explicit
       «تشغيل الكل» on a named playlist page, whose name then heads
       the Up Next sheet. The favourites playlist never qualifies —
       its play-all arrives here without opts and falls through to a
       lone play. A single row tap is a lone surah play too: startTrack
       anchors the queue to that reciter's recorded list. */
    if (opts?.list && opts.list.length > 0 && opts.label) {
      const tracks = opts.list.map(playlistTrackToTrack);
      const idx = Math.max(0, opts.list.indexOf(t));
      setQueueLabel(opts.label);
      loadTrack(tracks[idx] ?? track, 0, true, tracks, idx);
      return;
    }
    loadTrack(track, 0, true);
  };

  /* ---------- Phase 22: playlist CRUD (every change saves at once
     through the prefs actions and survives a reopen) ---------- */
  const plTitleOf = (id: string): string =>
    customById(id)?.title ?? PLAYLISTS.find((p) => p.id === id)?.title ?? "القائمة";
  const createPlaylist = (title: string, cover: number | null, firstItem?: PlItem): string => {
    const id = `c${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
    saveCustomPlaylists([
      ...customPlaylists,
      { id, title, cover, items: firstItem ? [firstItem] : [] },
    ]);
    return id;
  };
  const renamePlaylist = (id: string, title: string) =>
    saveCustomPlaylists(customPlaylists.map((p) => (p.id === id ? { ...p, title } : p)));
  const deletePlaylist = (id: string) => {
    /* المفضلة is never deletable — it follows the hearts only. The
       detail menu is already gated on id !== "fav"; this guard makes
       the exclusion hold for every possible caller. */
    if (id === "fav") return;
    if (customById(id)) {
      saveCustomPlaylists(customPlaylists.filter((p) => p.id !== id));
    } else if (!hiddenPlaylists.includes(id)) {
      /* A built-in list is hidden, not destroyed: it leaves every
         surface at once and can be restored from the Playlists tab. */
      savePlHidden([...hiddenPlaylists, id]);
    }
    if (selectedPlaylistId === id) {
      setSelectedPlaylistId(null);
      setPlEditMode(false);
    }
    showToast("حُذفت القائمة");
  };
  const restoreHiddenPlaylists = () => {
    savePlHidden([]);
    showToast("رجعت القوائم الجاهزة المحذوفة");
  };
  const restoreBuiltin = (id: string) => {
    const next = { ...plEdits };
    delete next[id];
    savePlEdits(next);
    setPlEditMode(false);
    showToast("استُعيدت القائمة الأصلية");
  };
  const addItemToPlaylist = (id: string, item: PlItem) => {
    const items = editableItems(id);
    if (items.some((x) => x.s === item.s && x.r === item.r)) {
      showToast(`سورة ${SURAH_NAMES[item.s] ?? item.s} بصوت ${item.r} موجودة أصلاً في «${plTitleOf(id)}»`);
      return;
    }
    setEditableItems(id, [...items, item]);
    showToast(`أُضيفت سورة ${SURAH_NAMES[item.s] ?? item.s} إلى «${plTitleOf(id)}»`);
  };
  const removeItemAt = (id: string, idx: number) =>
    setEditableItems(
      id,
      editableItems(id).filter((_, i) => i !== idx),
    );
  const moveItem = (id: string, idx: number, dir: -1 | 1) => {
    const items = [...editableItems(id)];
    const j = idx + dir;
    if (j < 0 || j >= items.length) return;
    const [it] = items.splice(idx, 1);
    if (it) items.splice(j, 0, it);
    setEditableItems(id, items);
  };
  const openPlCreate = (afterItem?: PlItem) => {
    setPlFormName("");
    setPlFormCover(null);
    setPlFormError(null);
    setPlForm({ mode: "create", afterItem });
  };
  const openPlRename = (id: string) => {
    setPlFormName(plTitleOf(id));
    setPlFormCover(null);
    setPlFormError(null);
    setPlForm({ mode: "rename", id });
  };
  const submitPlForm = () => {
    if (!plForm) return;
    const title = plFormName.trim();
    if (!title) {
      setPlFormError("اكتب اسماً للقائمة أولاً");
      return;
    }
    if (plForm.mode === "create") {
      const id = createPlaylist(title, plFormCover, plForm.afterItem);
      setPlForm(null);
      setPlPicker(null);
      if (plForm.afterItem) {
        showToast(`أُنشئت «${title}» وأُضيفت لها السورة`);
      } else {
        showToast(`أُنشئت قائمة «${title}»`);
        openPlaylist(id);
      }
    } else {
      renamePlaylist(plForm.id, title);
      setPlForm(null);
      showToast("حُفظ الاسم الجديد");
    }
  };
  /* Every list the picker offers: the user's own + the editable
     built-ins. المفضلة is excluded — it follows the hearts only. */
  const plPickerTargets: PlTarget[] = [
    ...customPlaylists.map((p) => ({ id: p.id, title: p.title, count: p.items.length, custom: true })),
    ...visiblePlaylists.filter((p) => p.id !== "fav").map((p) => ({
      id: p.id,
      title: p.title,
      count: editableItems(p.id).length,
      custom: false,
    })),
  ];

  /* settings values */
  const goalRaw = Number(prefMap.get("goal:dailyMinutes") ?? "15");
  const goalMinutes = Number.isFinite(goalRaw) && goalRaw >= 5 ? goalRaw : 15;
  const showTranslation = getPref("setting:translation", true);
  const wordByWord = getPref("setting:wordbyword", true);
  /* Today's listening: real seconds only — today's saved total from
     the listening history plus this session's not-yet-flushed
     remainder (the same accounting weekSeconds uses). A fresh user
     who has not listened yet honestly sees ٠:٠٠; there is no seeded
     baseline. (Was: a hard-coded 53-second "٠:٥٣ baseline".) */
  const totalListened =
    (histDays.get(dayKeyOf()) ?? 0) + Math.max(0, listenedExtra - histFlushRef.current);
  const statsPct = Math.min(100, Math.round((totalListened / (goalMinutes * 60)) * 100));

  /* "my data" live summary */
  const followEntries: { key: string; def: boolean }[] = [
    ...RECITERS.map((r) => ({ key: r.followKey, def: r.defaultFollowed })),
    ...EGYPT_RECITERS.map((r) => ({ key: `follow:egypt:${r.id}`, def: false })),
    ...NEW_RECITERS.map((r) => ({ key: r.followKey, def: false })),
  ];
  const followedCount = [...new Map(followEntries.map((e) => [e.key, e])).values()].filter((e) =>
    getPref(e.key, e.def),
  ).length;
  const mixSaved = ambSaved;
  const savedSourceLabel = TAFSIR_SOURCES.find((s) => s.id === savedSource)?.label ?? "الميسّر";

  const clearMut = useMutation({
    mutationFn: async () => await api.clearPrefs({}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prefs"] });
      setAmbLocal(null);
      setSourceLocal(null);
      /* The playlist mirrors must go too — otherwise a mirror left
         over from an in-flight edit would resurrect wiped lists.
         The generation bump also cancels any playlist save still
         queued in the chain (see plSaveGenRef). */
      plSaveGenRef.current += 1;
      setPlCustomLocal(null);
      setPlEditsLocal(null);
      setPlHiddenLocal(null);
      setConfirmClear(false);
      // Phase 16: the wipe also removes the AI key + saved timings.
      // The key lives in device-local storage, so remove it there too.
      try {
        window.localStorage.removeItem("ai:key:local");
      } catch {
        /* private mode — nothing stored anyway */
      }
      setAiApiKey("");
      setAiBaseIn(null);
      setAiKeyIn(null);
      setAiModelIn(null);
      setAiNote(null);
      aiTriedRef.current = new Set();
      showToast("تم مسح كل البيانات المحفوظة");
    },
    onError: () => showToast("تعذّر المسح، حاول مجدداً"),
  });

  const selectedPlaylistInfo = (() => {
    if (!selectedPlaylistId) return null;
    const c = customById(selectedPlaylistId);
    if (c)
      return {
        id: c.id,
        title: c.title,
        desc: "قائمة أنشأتها بنفسك — أضف لها من المشغّل أو صفحة قارئ أو البحث، وعدّل محتواها وترتيبها من زر الخيارات.",
        Icon: null as typeof StarIcon | null,
        gold: false,
        isCustom: true,
        edited: false,
        cover: c.cover,
      };
    /* Phase 29: the fixed «التنزيلات» list — not a PLAYLISTS entry
       and never a custom list; like المفضلة it follows its own
       data source (the on-device downloads) automatically. */
    if (selectedPlaylistId === "downloads")
      return {
        id: "downloads",
        title: "التنزيلات",
        desc: "السور المحمّلة على جهازك فعلاً — تشتغل بدون إنترنت، وتتحدث القائمة تلقائياً مع كل تنزيل أو حذف.",
        Icon: DownloadIcon as typeof StarIcon | null,
        gold: false,
        isCustom: false,
        edited: false,
        cover: null as number | null,
      };
    const p = PLAYLISTS.find((x) => x.id === selectedPlaylistId);
    if (p)
      return {
        id: p.id,
        title: p.title,
        desc: PLAYLIST_DESCS[p.id] ?? "",
        Icon: p.Icon as typeof StarIcon | null,
        gold: p.gold,
        isCustom: false,
        edited: p.id !== "fav" && plEdits[p.id] !== undefined,
        cover: null as number | null,
      };
    return null;
  })();
  /* Phase 12: the tale on screen + the tale in the mini player. */
  const storyPage = storyPageId ? STORIES.find((s) => s.id === storyPageId) : undefined;
  const storyTale = storyPageId ? STORY_TALES[storyPageId] : undefined;
  const narrStory = narration ? STORIES.find((s) => s.id === narration.storyId) : undefined;
  const narrEp = narration ? STORY_TALES[narration.storyId]?.episodes[narration.ep] : undefined;
  const narrPct =
    narration && narrEp
      ? narration.mode === "audio"
        ? Math.min(100, Math.round((narration.pos / Math.max(1, narration.dur)) * 100))
        : Math.round(((narration.para + 1) / narrEp.paras.length) * 100)
      : 0;
  const selectedTracks = selectedPlaylistInfo ? getPlaylistTracks(selectedPlaylistInfo.id) : [];

  /* ---------- Phase 29: in-app back navigation ----------
     The app is a state-driven SPA with no router, so the Android
     hardware back button (which the APK's WebView delivers as a
     browser back / popstate) used to leave the app from ANY screen.
     Now every layer of the UI is one back step, unwound in the
     exact order the brief specifies: open sheets/panels/modals
     first, then full-screen overlays (tafsir, sounds, mushaf,
     player → mini player, search, story), then the inner pages
     (reciter page, playlist detail), then the previous tab, and
     only at the root (Home, nothing open) is the press allowed to
     exit. Mechanics: while any back step exists, exactly ONE
     sentinel entry is kept pushed on the browser history; a
     popstate consumes one in-app step and the sentinel re-arms if
     steps remain. When the last layer is closed from the UI
     instead, the sentinel is consumed silently so the next press
     exits immediately. Tab switches are recorded in a small stack
     (however they were triggered) so tab-level back returns to the
     tab the user actually came from. */
  type TabId = "home" | "reciters" | "playlists" | "settings";
  const [tabStack, setTabStack] = useState<TabId[]>([]);
  const lastTabRef = useRef<TabId>(activeTab);
  const tabBackRef = useRef(false);
  useEffect(() => {
    const prev = lastTabRef.current;
    lastTabRef.current = activeTab;
    if (prev === activeTab) return;
    if (tabBackRef.current) {
      tabBackRef.current = false;
      return;
    }
    setTabStack((s) => (s[s.length - 1] === prev ? s : [...s.slice(-29), prev]));
  }, [activeTab]);
  const navCanBack =
    updateSheetOpen ||
    !!plForm ||
    !!plConfirmDelete ||
    confirmClear ||
    !!plPicker ||
    !!plMenuId ||
    plDetailMenu ||
    rowMenuSurah !== null ||
    tafsirOpen ||
    ambientOpen ||
    mushafOpen ||
    utility !== null ||
    playerSheet !== null ||
    volOpen ||
    versesOpen ||
    playerOpen ||
    qsearchOpen ||
    storyPageId !== null ||
    pageName !== null ||
    selectedPlaylistId !== null ||
    activeTab !== "home" ||
    tabStack.length > 0;
  const handleBack = (): boolean => {
    /* Sheets, dialogs and popover menus first — they float above
       everything else. */
    if (updateSheetOpen) { setUpdateSheetOpen(false); return true; }
    if (plForm) { setPlForm(null); return true; }
    if (plConfirmDelete) { setPlConfirmDelete(null); return true; }
    if (confirmClear) { setConfirmClear(false); return true; }
    if (plPicker) { setPlPicker(null); return true; }
    if (plMenuId) { setPlMenuId(null); return true; }
    if (plDetailMenu) { setPlDetailMenu(false); return true; }
    if (rowMenuSurah !== null) { setRowMenuSurah(null); return true; }
    /* Full-screen overlays, in the render chain's own order. */
    if (tafsirOpen) { setTafsirOpen(false); return true; }
    if (ambientOpen) { setAmbientOpen(false); return true; }
    if (mushafOpen) { setMushafOpen(false); return true; }
    if (utility) { setUtility(null); return true; }
    /* Inside the player: its sheets, then the volume popover, then
       the verses panel, then the player itself → mini player. */
    if (playerSheet) { setPlayerSheet(null); return true; }
    if (volOpen) { setVolOpen(false); return true; }
    if (versesOpen) { setVersesOpen(false); return true; }
    if (playerOpen) { setPlayerOpen(false); return true; }
    if (qsearchOpen) { setQsearchOpen(false); return true; }
    /* Story: episode view → episode list → closed. */
    if (storyPageId) {
      if (storyEpView !== null) { setStoryEpView(null); return true; }
      setStoryPageId(null);
      return true;
    }
    /* Inner pages inside their tabs. */
    if (pageName) { setPageName(null); setRowMenuSurah(null); return true; }
    if (selectedPlaylistId) {
      setSelectedPlaylistId(null);
      setPlEditMode(false);
      setPlDetailMenu(false);
      return true;
    }
    /* Tabs: walk back through the tabs the user came from, then
       Home; at Home with an empty stack this press is the exit. */
    if (tabStack.length > 0) {
      const prev = tabStack[tabStack.length - 1];
      setTabStack(tabStack.slice(0, -1));
      if (prev && prev !== activeTab) {
        tabBackRef.current = true;
        setActiveTab(prev);
      }
      return true;
    }
    if (activeTab !== "home") {
      tabBackRef.current = true;
      setActiveTab("home");
      return true;
    }
    return false;
  };
  const handleBackRef = useRef(handleBack);
  handleBackRef.current = handleBack;
  const navArmedRef = useRef(false);
  const navSelfRef = useRef(false);
  useEffect(() => {
    const onPopState = () => {
      navArmedRef.current = false;
      if (navSelfRef.current) {
        navSelfRef.current = false;
        return;
      }
      handleBackRef.current();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  useEffect(() => {
    if (navCanBack) {
      if (!navArmedRef.current) {
        navArmedRef.current = true;
        try {
          window.history.pushState({ quranifyNav: 1 }, "");
        } catch {
          navArmedRef.current = false;
        }
      }
    } else if (navArmedRef.current) {
      /* The last layer was closed from the UI, not by a back press:
         consume the sentinel ourselves so the next hardware back
         leaves the app instead of landing on a dead entry. */
      navArmedRef.current = false;
      navSelfRef.current = true;
      window.history.back();
    }
  }, [navCanBack]);

  /* ---------- Phase 30: native shell bridge (window.QuranifyNative) ----------
     The contract lives at the type definition (module level). The
     snapshot is refreshed every render (the same pattern as
     msCtlRef); the bridge object is installed once and only ever
     calls the SAME refs the Media Session handlers and the popstate
     handler use — msCtlRef for transport, handleBackRef for back —
     so the Android shell's notification/lock-screen buttons and its
     hardware-back routing drive this exact engine and queue. A
     "quranify:state" CustomEvent mirrors every snapshot change for
     the shell's media notification. In a plain browser nothing
     consumes any of this: no UI, no behaviour change. */
  const nativeSnapshot: QuranifyNativeState = (() => {
    const img = SURAH_IMAGES[track.surahNum];
    let art: string | null = null;
    if (img) {
      try {
        art = new URL(img, document.baseURI).href;
      } catch {
        art = null;
      }
    }
    /* Phase 44 clean start: until a track is really loaded
       (hasTrack), the snapshot honestly reports an EMPTY player —
       no default surah title for the shell to surface. */
    return {
      title: hasTrack ? track.title : "",
      reciter: hasTrack ? track.sub : "",
      surahNum: hasTrack ? track.surahNum : 0,
      artwork: hasTrack ? art : null,
      playing: hasTrack ? playing : false,
      position: hasTrack ? Math.max(0, Math.floor(progress)) : 0,
      duration: hasTrack ? Math.floor(duration > 0 ? duration : seekTotal) : 0,
      ayah: hasTrack ? (curVerse?.num ?? verseIdx + 1) : 0,
      ayahCount: hasTrack ? (surahVerses?.length ?? ayahCount) : 0,
      voiceNote: hasTrack ? (track.voiceNote ?? null) : null,
      prayer: prayerBridgeSnap,
      kahf: kahfBridgeSnap,
      salawat: salawatBridgeSnap,
    };
  })();
  const nativeStateRef = useRef<QuranifyNativeState | null>(null);
  nativeStateRef.current = nativeSnapshot;
  useEffect(() => {
    const bridge: QuranifyNativeBridge = {
      play: () => msCtlRef.current?.play(),
      pause: () => msCtlRef.current?.pause(),
      toggle: () => {
        if (nativeStateRef.current?.playing) msCtlRef.current?.pause();
        else msCtlRef.current?.play();
      },
      next: () => msCtlRef.current?.step(1),
      prev: () => msCtlRef.current?.step(-1),
      seekTo: (sec) => {
        if (Number.isFinite(sec)) msCtlRef.current?.seek(sec);
      },
      skipBy: (sec) => {
        if (Number.isFinite(sec)) msCtlRef.current?.skip(sec);
      },
      /* Synchronous: the shell calls this for the hardware back
         button and exits only on "root". Shares handleBack with the
         browser popstate path — one unwind logic, two callers. */
      back: () => (handleBackRef.current() ? "handled" : "root"),
      getState: () => (nativeStateRef.current ? { ...nativeStateRef.current } : null),
    };
    window.QuranifyNative = bridge;
    window.dispatchEvent(
      new CustomEvent("quranify:native-ready", { detail: bridge.getState() }),
    );
    return () => {
      if (window.QuranifyNative === bridge) delete window.QuranifyNative;
    };
  }, []);
  const nativePos = nativeSnapshot.position;
  const nativeDur = nativeSnapshot.duration;
  const nativeAyah = nativeSnapshot.ayah;
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("quranify:state", { detail: nativeSnapshot }),
    );
    // The listed deps are the snapshot fields whose change is worth
    // a notification refresh; nativeSnapshot is this render's object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track, playing, nativePos, nativeDur, nativeAyah]);

  /* Phase 30: opening the full player warms the first ayah of the
     neighbouring queue surahs (preloadUpcoming does the same during
     playback), so a swipe into the next/previous surah does not
     open on a long «جارٍ تحميل التلاوة». */
  useEffect(() => {
    if (!playerOpen) return;
    const q = queueRef.current;
    const i = queueIdxRef.current;
    for (const j of [i + 1, i - 1]) {
      const nt = q[j];
      if (nt?.ayahSrc) {
        poolGetAyahEl(ayahFileUrl(nt.ayahSrc, nt.surahNum, 1));
      }
    }
  }, [playerOpen, track]);

  /* Phase 8: shared ambient controls (player mixer + sounds screen) —
     one state, both surfaces always in sync. */
  const ambToggleUi = (s: AmbDef) => {
    if (!ambActiveSet.has(s.id) && (ambLevels[s.id] ?? 0) === 0) {
      setAmbLocal({ ...ambLevels, [s.id]: 50 });
    }
    toggleAmbSound(s.id);
  };
  const ambControls = (s: AmbDef) => {
    const active = ambActiveSet.has(s.id);
    const value = ambLevels[s.id] ?? 0;
    const loadState = ambLoad[s.id];
    return (
      <div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label={active ? `إيقاف صوت ${s.label}` : `تشغيل صوت ${s.label}`}
            aria-pressed={active}
            onClick={() => ambToggleUi(s)}
            className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full transition-transform active:scale-95 ${
              active ? "play-btn" : "play-btn-idle"
            }`}
          >
            {loadState === "loading" ? (
              <span
                aria-hidden
                className="h-[14px] w-[14px] animate-spin rounded-full border-2 border-current border-t-transparent opacity-80"
              />
            ) : active && ambMaster ? (
              <PauseIcon size={12} />
            ) : (
              <PlayIcon size={12} />
            )}
          </button>
          <MixSlider
            min={0}
            max={100}
            step={1}
            value={value}
            ariaLabel={`مستوى صوت ${s.label}`}
            onChange={(v) => setAmbLocal({ ...ambLevels, [s.id]: v })}
          />
          <span className="w-[36px] shrink-0 text-center text-[11px] font-semibold text-[#C9CEDC]">
            {toAr(value)}٪
          </span>
        </div>
        {loadState === "loading" && (
          <p className="mt-1.5 text-[10px] text-[#8F95A6]" role="status">
            جارٍ تحميل التسجيل…
          </p>
        )}
        {loadState === "error" && (
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-[10px] text-[#E79A9A]">تعذّر تحميل التسجيل</span>
            <button
              type="button"
              aria-label={`إعادة محاولة تحميل صوت ${s.label}`}
              onClick={() => void loadAmbSound(s)}
              className="rounded-full border border-[#D8B98A]/50 px-2 py-0.5 text-[10px] font-bold text-[#D8B98A]"
            >
              إعادة المحاولة
            </button>
          </div>
        )}
      </div>
    );
  };

  /* Phase 17 hifz masking: the audio highlight keeps running on the
     real words; only their DISPLAY is masked (first letter kept, or
     fully hidden) so the reader tests their memorisation. */
  /* Phase 53 (0.3.0 Phase 2): stable across renders unless the hifz
     mode itself changes, so the memoised VerseRow below can take it
     as a prop without re-rendering every verse on every tick. */
  const maskWord = useCallback(
    (text: string): string => {
      if (hifzMode === "off") return text;
      if (hifzMode === "first") return `${text.slice(0, 1)} •••`;
      return "•••••";
    },
    [hifzMode],
  );

  /* Phase 53: point the memoised rows' stable dispatchers at this
     render's handlers (see the ref declarations near
     persistResumeRef). The reciter-surah dispatcher mirrors the old
     inline row handlers exactly, including reading the favourite
     state fresh from prefs for the toggle. */
  surahRowActionRef.current = (kind, n) => {
    const page = pageReciter;
    if (!page) return;
    if (kind === "play") playPageSurah(page, n);
    else if (kind === "download") toggleSurahDownload(page, n);
    else if (kind === "menu") setRowMenuSurah((prev) => (prev === n ? null : n));
    else if (kind === "fav") {
      toggleSurahFav(n, page.name, getPref(`fav:surah:${surahKeyOf(n)}`, false));
      setRowMenuSurah(null);
    } else if (kind === "plpick") {
      setRowMenuSurah(null);
      setPlPicker({ s: n, r: page.name });
    } else if (kind === "tafsir") {
      setRowMenuSurah(null);
      openTafsir(n, 1);
    }
  };
  reciterListActionRef.current = { open: openReciterPage, toggle: togglePref };

  /* Phase 54 (0.3.0 Phase 3): the sectionHeader closure that lived
     here is now the module-level <SectionHeader> component, and the
     bottom nav's per-tab routing lives in this one handler, passed
     to <BottomNav> as onSelect — the routing itself is unchanged. */
  const handleTabSelect = (id: string) => {
    if (id === "home") {
      setActiveTab("home");
      setPageName(null);
    } else if (id === "reciters") {
      openReciters("reciters");
    } else if (id === "search") {
      /* Phase 17: the بحث tab is the Quran text search; reciter
         search still lives inside the Reciters screen itself. */
      setQsearchOpen(true);
    } else if (id === "playlists") {
      openPlaylists();
    } else if (id === "settings") {
      setActiveTab("settings");
    }
  };

  return (
    <SheetDragContext.Provider value={sheetDrag}>
    <div dir="rtl" className="min-h-dvh bg-[#05060A] font-ui text-[#F5F0E6] flex justify-center">
      {/* App column — full screen width on every phone; only very wide
          (desktop-class) viewports cap it to a centered column */}
      <div className="app-ambient relative flex h-dvh w-full flex-col overflow-x-clip lg:max-w-[430px] lg:border-x lg:border-[#242833]">
        {/* Phase 32: live-radio strip — visible on every screen while
            the radio is on, so it can always be paused/stopped. */}
        {radioStatus !== "idle" && (
          <RadioStrip status={radioStatus} onToggle={toggleRadio} onClose={stopRadio} />
        )}
        {tafsirOpen ? (
          /* ================= TAFSIR (Phase 4) ================= */
          <>
            <main
              ref={tafsirScrollRef}
              className="no-scrollbar flex-1 overflow-y-auto px-5 pt-safe"
              aria-label="التفسير"
            >
              <div className="pb-6 pt-3">
                {/* Top bar */}
                <div className="relative flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="رجوع إلى المشغّل الكامل"
                    onClick={() => setTafsirOpen(false)}
                    className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                  >
                    <BackIcon />
                  </button>
                  <h1 className="min-w-0 flex-1 text-[17px] font-bold leading-snug">التفسير</h1>
                  <button
                    type="button"
                    aria-label={
                      tafsirBookmarked
                        ? `إلغاء حفظ الآية ${toAr(tafsirAyah)} من سورة ${tafsirSurahName}`
                        : `حفظ الآية ${toAr(tafsirAyah)} من سورة ${tafsirSurahName}`
                    }
                    aria-pressed={tafsirBookmarked}
                    onClick={() => togglePref(`bm:ayah:${surahKeyOf(tafsirSurah)}:${tafsirAyah}`, tafsirBookmarked)}
                    className={`flex h-[34px] w-[34px] items-center justify-center rounded-full border ${
                      tafsirBookmarked
                        ? "border-[#D8B98A]/60 text-[#D8B98A]"
                        : "border-[#242833] text-[#8F95A6]"
                    }`}
                  >
                    <BookmarkIcon filled={tafsirBookmarked} />
                  </button>
                </div>

                <p className="mt-3 text-center text-[11.5px] text-[#8F95A6]">
                  سورة {tafsirSurahName} · الآية {toAr(tafsirAyah)} من {toAr(tafsirAyahCount)}
                </p>

                {/* Ayah panel */}
                <section aria-label="نص الآية" className="mt-3 rounded-[14px] border border-[#242833] bg-[#14161D] px-4 py-5">
                  <p className="font-quran text-center text-[19px] leading-[2.1] text-[#F6F2E8]">
                    {tafsirAyahText || "…"}
                    <span className="mx-1.5 inline-flex h-[20px] w-[20px] translate-y-[5px] items-center justify-center rounded-full border border-[#D8B98A] font-ui text-[10px] font-bold text-[#D8B98A]">
                      {toAr(tafsirAyah)}
                    </span>
                  </p>
                </section>

                {/* Source selector */}
                <div
                  className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1"
                  role="group"
                  aria-label="مصدر التفسير"
                >
                  {TAFSIR_SOURCES.map((s) => {
                    const active = s.id === displayedSource;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`تفسير ${s.label}`}
                        aria-pressed={active}
                        onClick={() => switchSource(s.id)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-bold ${
                          active
                            ? "bg-[#D8B98A] text-[#221806]"
                            : "border border-[#242833] bg-[#1B1E27] text-[#C9CEDC]"
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tafsir body */}
                <section
                  aria-label={`نص التفسير — ${displayedSourceLabel}`}
                  className="mt-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-4"
                >
                  <div
                    key={`${tafsirSurah}-${tafsirAyah}-${displayedSource}`}
                    className="tafsir-fade transition-opacity duration-150"
                    style={{ opacity: sourceFading ? 0 : 1 }}
                  >
                    {tafsirFetchState === "loading" ? (
                      <div aria-label="جارٍ تحميل التفسير" className="space-y-2.5 py-1">
                        <div className="h-[11px] w-full animate-pulse rounded bg-[#232833]" />
                        <div className="h-[11px] w-[92%] animate-pulse rounded bg-[#232833]" />
                        <div className="h-[11px] w-[96%] animate-pulse rounded bg-[#232833]" />
                        <div className="h-[11px] w-[70%] animate-pulse rounded bg-[#232833]" />
                      </div>
                    ) : tafsirFetchState === "error" ? (
                      <div className="py-2 text-center">
                        <p className="text-[12px] leading-relaxed text-[#F0B4B4]">
                          تعذّر تحميل التفسير — تحقق من الاتصال وحاول مجدداً
                        </p>
                        <button
                          type="button"
                          aria-label="إعادة محاولة تحميل التفسير"
                          onClick={() => setTafsirRetry((n) => n + 1)}
                          className="mt-3 rounded-full play-btn px-4 py-1.5 text-[11.5px] font-bold text-[#221806]"
                        >
                          إعادة المحاولة
                        </button>
                      </div>
                    ) : (
                      tafsirPlain
                        .split(/\n{2,}/)
                        .filter((p) => p.trim().length > 0)
                        .map((para, i) => (
                          <p
                            key={i}
                            className={`text-justify text-[12px] leading-[2.05] text-[#DFE3EC] ${i > 0 ? "mt-3" : ""}`}
                          >
                            {para}
                          </p>
                        ))
                    )}
                  </div>
                </section>

                {/* Actions */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-label={
                      tafsirDownloaded
                        ? `تم تنزيل تفسير الآية ${toAr(tafsirAyah)} — إزالة التنزيل`
                        : `تنزيل تفسير الآية ${toAr(tafsirAyah)}`
                    }
                    aria-pressed={tafsirDownloaded}
                    onClick={() => {
                      togglePref(`dl:tafsir:${surahKeyOf(tafsirSurah)}:${tafsirAyah}`, tafsirDownloaded);
                      showToast(tafsirDownloaded ? "أُزيل التفسير من التنزيلات" : "تم تنزيل التفسير");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium ${
                      tafsirDownloaded
                        ? "border-[#D8B98A]/60 text-[#D8B98A]"
                        : "border-[#242833] bg-[#1B1E27]"
                    }`}
                  >
                    {tafsirDownloaded ? <CheckIcon /> : <DownloadIcon />}
                    {tafsirDownloaded ? "تم تنزيل التفسير" : "تنزيل التفسير"}
                  </button>
                  <button
                    type="button"
                    aria-label="نسخ الآية والتفسير"
                    onClick={copyTafsir}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#242833] bg-[#1B1E27] px-3 py-1.5 text-[11.5px] font-medium"
                  >
                    <CopyIcon />
                    نسخ
                  </button>
                  <button
                    type="button"
                    aria-label="مشاركة الآية والتفسير"
                    onClick={shareTafsir}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#242833] bg-[#1B1E27] px-3 py-1.5 text-[11.5px] font-medium"
                  >
                    <ShareIcon />
                    مشاركة
                  </button>
                </div>

                {/* Word meanings — only when a verified source exists
                    (local Yusuf 22–24, or Quran.com per-word glosses);
                    hidden entirely otherwise. */}
                {tafsirMeanings.length > 0 && (
                  <section aria-label="معاني الكلمات" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[13.5px] font-bold">معاني الكلمات</h2>
                      <span className="rounded-full border border-[#242833] px-2.5 py-0.5 text-[10.5px] font-medium text-[#8F95A6]">
                        {toAr(tafsirMeanings.length)} كلمات
                      </span>
                    </div>
                    <div className="mt-1 divide-y divide-[#1E222C]">
                      {tafsirMeanings.map((m, i) => (
                        <div key={`${m.word}-${i}`} className="flex items-baseline gap-3 py-2.5">
                          <span className="font-quran shrink-0 text-[17px] leading-relaxed text-[#D8B98A]">
                            {m.word}
                          </span>
                          <span className="min-w-0 flex-1 text-[10.5px] leading-[1.85] text-[#A9B0C0]">
                            {m.meaning}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Prev / next ayah — across the whole surah */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    aria-label={
                      tafsirAyah <= 1
                        ? "الآية السابقة — أنت عند أول آية في السورة"
                        : `الآية السابقة — ${tafsirSurahName} ${toAr(tafsirAyah - 1)}`
                    }
                    disabled={tafsirAyah <= 1}
                    onClick={goPrevAyah}
                    className="rounded-[14px] border border-[#242833] bg-[#14161D] p-3 text-start disabled:opacity-40"
                  >
                    <span className="block text-[10.5px] text-[#8F95A6]">الآية السابقة</span>
                    <span className="mt-0.5 block text-[13px] font-bold">
                      {tafsirAyah <= 1 ? "أول آية في السورة" : `${tafsirSurahName} ${toAr(tafsirAyah - 1)}`}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={
                      tafsirAyah >= tafsirAyahCount
                        ? "الآية التالية — أنت عند آخر آية في السورة"
                        : `الآية التالية — ${tafsirSurahName} ${toAr(tafsirAyah + 1)}`
                    }
                    disabled={tafsirAyah >= tafsirAyahCount}
                    onClick={goNextAyah}
                    className="rounded-[14px] border border-[#242833] bg-[#14161D] p-3 text-start disabled:opacity-40"
                  >
                    <span className="block text-[10.5px] text-[#8F95A6]">الآية التالية</span>
                    <span className="mt-0.5 block text-[13px] font-bold">
                      {tafsirAyah >= tafsirAyahCount ? "آخر آية في السورة" : `${tafsirSurahName} ${toAr(tafsirAyah + 1)}`}
                    </span>
                  </button>
                </div>
              </div>
            </main>
            {/* Bottom fade */}
            <div
              aria-hidden
              className="pointer-events-none relative z-10 -mt-[26px] h-[26px] shrink-0 bg-gradient-to-b from-transparent to-[#05060A]"
            />
          </>
        ) : ambientOpen ? (
          /* ================= BACKGROUND SOUNDS (Phase 8) ================= */
          <>
            <main className="anim-rise no-scrollbar flex-1 overflow-y-auto px-5 pt-safe" aria-label="الأصوات الخلفية">
              <div className="pb-6 pt-3">
                {/* Top bar */}
                <div className="relative flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="رجوع"
                    onClick={() => setAmbientOpen(false)}
                    className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                  >
                    <BackIcon />
                  </button>
                  <h1 className="min-w-0 flex-1 text-[17px] font-bold leading-snug">الأصوات الخلفية</h1>
                  <span className="flex h-[34px] w-[34px] items-center justify-center text-[#D8B98A]">
                    <SoundIcon size={19} />
                  </span>
                </div>

                <p className="mt-3 text-center text-[11px] leading-relaxed text-[#8F95A6]">
                  تسجيلات طبيعية حقيقية تعمل لوحدها تماماً، من غير ما تشغّل أي تلاوة. ولا يبدأ أي صوت إلا بضغطة منك؛ عند فتح التطبيق تكون كلها مطفأة دائماً.
                </p>

                {/* Master switch + now-playing + master volume (Phase 31 ·
                    Phase 34: larger switch with a deterministic knob —
                    its travel is an explicit LTR transform, so it can
                    never render squeezed or offset again) */}
                <div className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold">تشغيل الأصوات الخلفية</p>
                      <p className="mt-0.5 text-[10.5px] text-[#8F95A6]" role="status">
                        {ambAnyAudible
                          ? `تعمل الآن: ${toAr(ambActiveList.filter((id) => (ambLevels[id] ?? 0) > 0).length)} أصوات`
                          : ambMaster
                            ? "مفعّلة — شغّل أي صوت من الكروت تحت"
                            : "متوقفة من الزر العام"}
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={ambMaster}
                      onToggle={() => setAmbMaster((m) => !m)}
                      label="التشغيل العام للأصوات الخلفية"
                    />
                  </div>
                  {ambAnyAudible && (
                    <p className="mt-2.5 flex items-center gap-2 text-[11px] font-semibold text-[#D8B98A]">
                      <span className="amb-eq" aria-hidden>
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="min-w-0">
                        {AMBIENT_SOUNDS.filter(
                          (s) => ambActiveSet.has(s.id) && (ambLevels[s.id] ?? 0) > 0,
                        )
                          .map((s) => s.label)
                          .join(" · ")}
                      </span>
                    </p>
                  )}
                  <div
                    className={`mt-3 border-t border-[#242833] pt-3 transition-opacity ${
                      ambMaster ? "" : "opacity-45"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="shrink-0 text-[11px] font-medium text-[#C9CEDC]">
                        مستوى الصوت العام
                      </span>
                      <MixSlider
                        min={0}
                        max={100}
                        step={1}
                        value={ambMasterVol}
                        ariaLabel="مستوى الصوت العام للأصوات الخلفية"
                        onChange={(v) => setAmbMasterVolLocal(v)}
                      />
                      <span className="w-[36px] shrink-0 text-center text-[11px] font-semibold text-[#C9CEDC]">
                        {toAr(ambMasterVol)}٪
                      </span>
                    </div>
                  </div>
                </div>

                {/* Preset mixes (Phase 31) */}
                <div className="mt-5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h2 className="text-[13.5px] font-bold">مزيجات جاهزة</h2>
                    {ambAnyAudible && (
                      <button
                        type="button"
                        aria-label="إيقاف كل الأصوات الخلفية"
                        onClick={stopAllAmb}
                        className="rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3 py-1 text-[11px] font-bold text-[#F4F5F8] transition-transform active:scale-95"
                      >
                        إيقاف الكل
                      </button>
                    )}
                  </div>
                  <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
                    {AMBIENT_PRESETS.map((p) => {
                      const on = ambPresetActive(p);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          aria-label={`تطبيق مزيج ${p.label}`}
                          aria-pressed={on}
                          onClick={() => applyAmbPreset(p)}
                          className={`flex min-w-[138px] max-w-[138px] flex-col rounded-[14px] border px-3 py-3 text-start transition-all active:scale-[0.97] ${
                            on
                              ? "border-[#D8B98A]/70 bg-[#1B1E27] shadow-[0_10px_26px_-12px_rgba(216,185,138,0.45)]"
                              : "border-[#242833] bg-[#14161D]"
                          }`}
                        >
                          <span className={`text-[12.5px] font-bold ${on ? "text-[#D8B98A]" : ""}`}>
                            {p.label}
                          </span>
                          <span className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-[#8F95A6]">
                            {p.desc}
                          </span>
                          <span className="mt-2 text-[9.5px] font-medium text-[#5C6274]">
                            {toAr(Object.keys(p.levels).length)} أصوات · بضغطة واحدة
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Ambient sleep timer (Phase 31) */}
                <div className="mt-5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h2 className="text-[13.5px] font-bold">مؤقّت الإيقاف</h2>
                    {ambSleepMin > 0 && (
                      <span role="status" className="text-[11px] font-semibold text-[#D8B98A]">
                        يتبقّى {toAr(Math.floor(ambSleepLeft / 60))}:
                        {toAr(String(ambSleepLeft % 60).padStart(2, "0"))}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2" role="group" aria-label="مؤقّت إيقاف الأصوات الخلفية">
                    {[
                      { m: 0, label: "بدون" },
                      { m: 15, label: "١٥ دقيقة" },
                      { m: 30, label: "٣٠ دقيقة" },
                      { m: 45, label: "٤٥ دقيقة" },
                      { m: 60, label: "٦٠ دقيقة" },
                    ].map((o) => {
                      const on = ambSleepMin === o.m;
                      return (
                        <button
                          key={o.m}
                          type="button"
                          aria-label={
                            o.m === 0 ? "بدون مؤقّت إيقاف" : `إيقاف الأصوات بعد ${o.label}`
                          }
                          aria-pressed={on}
                          onClick={() => setAmbSleepMin(o.m)}
                          className={`flex-1 rounded-full border py-2 text-[11.5px] font-bold transition-all active:scale-95 ${
                            on
                              ? "border-[#D8B98A] bg-[#D8B98A] text-[#221806]"
                              : "border-[#2A2F3C] bg-[#1B1E27] text-[#C9CEDC]"
                          }`}
                        >
                          {o.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sound cards (Phase 31: taller art, the art itself
                    is the toggle, animated eq chip while playing ·
                    Phase 34: balanced card body — description under
                    the art, controls pinned to the card's bottom edge
                    so no card is left with dead space under them) */}
                <div className="mt-6 mb-2.5 flex items-center justify-between">
                  <h2 className="text-[13.5px] font-bold">كل الأصوات</h2>
                  <span className="text-[10.5px] font-medium text-[#5C6274]">
                    {toAr(AMBIENT_SOUNDS.length)} أصوات · اضغط الصورة للتشغيل
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {AMBIENT_SOUNDS.map((s) => {
                    const active = ambActiveSet.has(s.id) && ambMaster;
                    const audible = active && (ambLevels[s.id] ?? 0) > 0;
                    return (
                      <article
                        key={s.id}
                        className={`flex flex-col overflow-hidden rounded-[14px] border bg-[#14161D] transition-all ${
                          active
                            ? "border-[#D8B98A]/55 shadow-[0_14px_30px_-14px_rgba(216,185,138,0.4)]"
                            : "border-[#242833]"
                        }`}
                      >
                        <button
                          type="button"
                          aria-label={active ? `إيقاف صوت ${s.label}` : `تشغيل صوت ${s.label}`}
                          aria-pressed={ambActiveSet.has(s.id)}
                          onClick={() => ambToggleUi(s)}
                          className="relative block h-[104px] w-full shrink-0 overflow-hidden bg-[#1B1E27] text-start"
                        >
                          <img decoding="async"
                            src={s.img}
                            alt=""
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                            }}
                            className={`h-full w-full object-cover transition-transform duration-500 ${
                              active ? "scale-[1.06]" : ""
                            }`}
                          />
                          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                          <span className="absolute bottom-2 start-2.5 text-[12.5px] font-bold drop-shadow">
                            {s.label}
                          </span>
                          {active && (
                            <span className="absolute end-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-[#D8B98A] px-2 py-[3px] text-[9px] font-bold text-[#221806]">
                              {audible && (
                                <span className="amb-eq" aria-hidden>
                                  <i />
                                  <i />
                                  <i />
                                </span>
                              )}
                              يعمل الآن
                            </span>
                          )}
                        </button>
                        <div className="flex flex-1 flex-col p-3">
                          <p className="clamp-2 text-[10.5px] leading-relaxed text-[#8F95A6]">{s.desc}</p>
                          <div className="mt-auto pt-2.5">{ambControls(s)}</div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <p role="status" className="mt-5 text-center text-[10.5px] font-medium text-[#8F95A6]">
                  {ambDirty
                    ? "لديك تغييرات غير محفوظة في المزيج"
                    : "المزيج محفوظ — مستوياته تُستعاد عند الفتح، والتشغيل يبدأ دائماً بضغطة منك"}
                </p>
                <button
                  type="button"
                  aria-label="حفظ مزيج الأصوات الخلفية"
                  disabled={saveAmbMut.isPending}
                  onClick={() =>
                    saveAmbMut.mutate({ levels: ambLevels, masterVol: ambMasterVol })
                  }
                  className={`mt-2.5 w-full rounded-full py-3 text-[13px] font-bold transition-transform active:scale-[0.98] disabled:opacity-50 ${
                    ambDirty
                      ? "play-btn"
                      : "border border-[#2A2F3C] bg-[#1B1E27] text-[#F4F5F8]"
                  }`}
                >
                  حفظ المزيج
                </button>
                <p className="mt-3 text-center text-[10px] leading-relaxed text-[#5C6274]">
                  الأصوات تسجيلات ميدانية طبيعية بتراخيص حرّة من Wikimedia Commons، تُحمَّل عند أول تشغيل لكل صوت ثم تعمل من جهازك.
                </p>
              </div>
            </main>
          </>
        ) : mushafOpen ? (
          /* ================= MUSHAF (Phase 21) =================
             The real Madani mushaf as page images (King Saud
             University CDN, verified — see the data layer note).
             Turning follows the RTL mushaf convention: rightward
             swipe / right-edge tap = next page. «استمع لهذه
             الصفحة» plays the page's first ayah with the favourite
             reciter on an explicit tap only; every ayah on the page
             is a chip that opens its tafsir. */
          <>
            <main
              className="anim-rise relative flex flex-1 flex-col overflow-hidden px-5 pt-safe"
              aria-label="المصحف — مصحف المدينة المنورة"
            >
              <div className="flex h-full flex-col pb-4 pt-3">
                {/* Header: close · icon + title · bookmark */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label="إغلاق المصحف"
                    onClick={() => setMushafOpen(false)}
                    className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] transition-transform active:scale-95"
                  >
                    <BackIcon size={16} />
                  </button>
                  <div className="flex min-w-0 items-center gap-2.5">
                    <img decoding="async"
                      src={mushafCard}
                      alt=""
                      className="h-[34px] w-[34px] shrink-0 rounded-[10px] border border-[#D8B98A]/30 object-cover"
                    />
                    <div className="min-w-0">
                      <h1 className="clamp-2 text-[16px] font-bold leading-tight">المصحف</h1>
                      <p className="clamp-2 text-[10.5px] leading-tight text-[#8F95A6]">
                        مصحف المدينة المنورة · {toAr(MUSHAF_TOTAL_PAGES)} صفحة
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={
                      mushafBookmark === mushafPage
                        ? `إزالة الإشارة المرجعية من الصفحة ${toAr(mushafPage)}`
                        : `حفظ إشارة مرجعية عند الصفحة ${toAr(mushafPage)}`
                    }
                    aria-pressed={mushafBookmark === mushafPage}
                    onClick={() => {
                      setPrefMut.mutate({
                        key: "mushaf:bookmark",
                        value: mushafBookmark === mushafPage ? "0" : String(mushafPage),
                      });
                      showToast(
                        mushafBookmark === mushafPage
                          ? "أُزيلت الإشارة المرجعية"
                          : `حُفظت إشارة عند الصفحة ${toAr(mushafPage)}`,
                      );
                    }}
                    className={`flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border transition-transform active:scale-95 ${
                      mushafBookmark === mushafPage
                        ? "border-[#D8B98A]/60 bg-[#D8B98A]/15 text-[#D8B98A]"
                        : "border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                    }`}
                  >
                    <BookmarkIcon size={16} filled={mushafBookmark === mushafPage} />
                  </button>
                </div>

                {/* Page info line */}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[11.5px] text-[#A9B0C0]">
                  <span className="font-bold text-[#F4F5F8]">
                    صفحة {toAr(mushafPage)} من {toAr(MUSHAF_TOTAL_PAGES)}
                  </span>
                  {mushafMetaState === "ready" && mushafMeta && mushafMeta.juz > 0 && (
                    <span>· الجزء {toAr(mushafMeta.juz)}</span>
                  )}
                  <span>
                    · سورة{" "}
                    {SURAH_NAMES[
                      mushafMeta?.keys[0]
                        ? Number(mushafMeta.keys[0].split(":")[0]) || surahAtPage(mushafPage)
                        : surahAtPage(mushafPage)
                    ] ?? ""}
                  </span>
                  {mushafBookmark !== null && mushafBookmark !== mushafPage && (
                    <button
                      type="button"
                      aria-label={`الذهاب إلى الإشارة المرجعية — الصفحة ${toAr(mushafBookmark)}`}
                      onClick={() => mushafGo(mushafBookmark)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D8B98A]/40 bg-[#D8B98A]/10 px-2.5 py-0.5 text-[10.5px] font-bold text-[#D8B98A]"
                    >
                      <BookmarkIcon size={11} filled />
                      الإشارة: صفحة {toAr(mushafBookmark)}
                    </button>
                  )}
                </div>

                {/* Page image stage — swipe / edge taps turn pages */}
                <div className="relative mt-3 min-h-0 flex-1">
                  <div
                    ref={mushafStageRef}
                    role="img"
                    aria-label={`صفحة ${toAr(mushafPage)} من مصحف المدينة المنورة`}
                    onPointerDown={mushafSwipeStart}
                    onPointerMove={mushafSwipeMove}
                    onPointerUp={mushafSwipeEnd}
                    onPointerCancel={mushafSwipeCancel}
                    style={{ touchAction: "pan-y" }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    {mushafImgState === "error" ? (
                      <div className="mx-4 rounded-[14px] border border-[#7A3B3B] bg-[#2A1416] px-4 py-4 text-center">
                        <p className="text-[12px] leading-relaxed text-[#F0B4B4]">
                          تعذّر تحميل صورة الصفحة — تحقق من الاتصال وحاول مجدداً.
                        </p>
                        <button
                          type="button"
                          aria-label="إعادة محاولة تحميل صورة الصفحة"
                          onClick={() => {
                            setMushafImgState("loading");
                            setMushafImgRetry((n) => n + 1);
                          }}
                          className="mt-2.5 rounded-full play-btn px-4 py-1.5 text-[11px] font-bold text-[#221806]"
                        >
                          إعادة المحاولة
                        </button>
                      </div>
                    ) : (
                      <img decoding="async"
                        key={`${mushafPage}:${mushafImgRetry}`}
                        src={mushafPageUrl(mushafPage)}
                        alt={`صفحة ${toAr(mushafPage)} من مصحف المدينة المنورة`}
                        draggable={false}
                        onLoad={() => setMushafImgState("ready")}
                        onError={() => setMushafImgState("error")}
                        className="mushaf-page-in max-h-full max-w-full select-none rounded-[6px] border border-[#D8B98A]/25 bg-white object-contain shadow-[0_18px_44px_-16px_rgba(0,0,0,0.85)]"
                      />
                    )}
                    {mushafImgState === "loading" && (
                      <span className="pointer-events-none absolute bottom-3 rounded-full bg-black/60 px-3 py-1 text-[10.5px] font-medium text-white backdrop-blur-sm">
                        جارٍ تحميل الصفحة…
                      </span>
                    )}
                  </div>
                </div>

                {/* Turning row: next · slider · previous */}
                <div className="mt-3 flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="الصفحة التالية"
                    disabled={mushafPage >= MUSHAF_TOTAL_PAGES}
                    onClick={() => mushafGo(mushafPage + 1)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full play-btn px-3.5 py-2 text-[12px] font-bold text-[#221806] transition-transform active:scale-95 disabled:opacity-35"
                  >
                    التالية
                    <NextIcon size={13} />
                  </button>
                  <MixSlider
                    min={1}
                    max={MUSHAF_TOTAL_PAGES}
                    step={1}
                    value={mushafPage}
                    ariaLabel="منزلق التنقل بين صفحات المصحف"
                    onChange={(v) => mushafGo(v)}
                  />
                  <button
                    type="button"
                    aria-label="الصفحة السابقة"
                    disabled={mushafPage <= 1}
                    onClick={() => mushafGo(mushafPage - 1)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3.5 py-2 text-[12px] font-bold transition-transform active:scale-95 disabled:opacity-35"
                  >
                    <PrevIcon size={13} />
                    السابقة
                  </button>
                </div>

                {/* Jump row: surah select + go-to-page */}
                <div className="mt-2.5 flex items-center gap-2">
                  <label className="sr-only" htmlFor="mushaf-surah-select">
                    اختر سورة للقفز إلى أول صفحاتها
                  </label>
                  <select
                    id="mushaf-surah-select"
                    aria-label="اختر سورة للقفز إلى أول صفحاتها في المصحف"
                    value={surahAtPage(mushafPage)}
                    onChange={(e) => {
                      const s = Number(e.target.value);
                      const p = SURAH_START_PAGE[s - 1];
                      if (p) mushafGo(p);
                    }}
                    className="min-w-0 flex-1 rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3 py-2 text-[12px] font-bold text-[#F4F5F8]"
                  >
                    {CHAPTERS.map((c) => (
                      <option key={c[0]} value={c[0]}>
                        سورة {c[2]} — صفحة {toAr(SURAH_START_PAGE[c[0] - 1] ?? 1)}
                      </option>
                    ))}
                  </select>
                  <form
                    className="flex shrink-0 items-center gap-1.5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const v = Number(mushafGoTo.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))));
                      if (Number.isFinite(v) && v >= 1 && v <= MUSHAF_TOTAL_PAGES) {
                        mushafGo(v);
                        setMushafGoTo("");
                      } else {
                        showToast(`اكتب رقم صفحة بين ${toAr(1)} و${toAr(MUSHAF_TOTAL_PAGES)}`);
                      }
                    }}
                  >
                    <label className="sr-only" htmlFor="mushaf-goto-input">
                      اذهب إلى صفحة برقمها
                    </label>
                    <input
                      id="mushaf-goto-input"
                      inputMode="numeric"
                      placeholder="رقم الصفحة"
                      value={mushafGoTo}
                      onChange={(e) => setMushafGoTo(e.target.value)}
                      className="w-[86px] rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3 py-2 text-center text-[12px] font-bold text-[#F4F5F8] placeholder:text-[#5C6274]"
                    />
                    <button
                      type="submit"
                      aria-label="اذهب إلى الصفحة المكتوبة"
                      className="rounded-full border border-[#D8B98A]/50 px-3.5 py-2 text-[12px] font-bold text-[#D8B98A] transition-transform active:scale-95"
                    >
                      اذهب
                    </button>
                  </form>
                </div>

                {/* Listen to this page */}
                <button
                  type="button"
                  aria-label={`استمع لهذه الصفحة — تبدأ من أول آية فيها بصوت ${favReciterName}`}
                  disabled={mushafMetaState !== "ready"}
                  onClick={playMushafPage}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 play-btn rounded-full px-4 py-2.5 text-[13px] font-bold transition-transform active:scale-[0.99] disabled:opacity-40"
                >
                  <PlayIcon size={13} />
                  استمع لهذه الصفحة — بصوت {favReciterName}
                </button>

                {/* The page's ayahs — each opens its tafsir */}
                <div className="mt-3 min-h-0">
                  <p className="text-[11px] font-bold text-[#C9CEDC]">
                    آيات هذه الصفحة — اضغط أي آية لفتح تفسيرها
                  </p>
                  {mushafMetaState === "loading" ? (
                    <p className="mt-2 text-[11px] text-[#8F95A6]">جارٍ تحميل آيات الصفحة…</p>
                  ) : mushafMetaState === "error" || !mushafMeta ? (
                    <p className="mt-2 text-[11px] leading-relaxed text-[#8F95A6]">
                      تعذّر تحميل قائمة آيات الصفحة (صورة الصفحة نفسها تعمل) — أعد فتح المصحف للمحاولة مجدداً.
                    </p>
                  ) : (
                    <div className="no-scrollbar mt-2 flex max-h-[86px] flex-wrap items-center gap-1.5 overflow-y-auto pb-1">
                      {mushafMeta.keys.map((k, i) => {
                        const [sStr, aStr] = k.split(":");
                        const s = Number(sStr);
                        const a = Number(aStr);
                        const prevS = i > 0 ? Number((mushafMeta.keys[i - 1] ?? "").split(":")[0]) : 0;
                        return (
                          <span key={k} className="inline-flex items-center gap-1.5">
                            {s !== prevS && (
                              <span className="rounded-full bg-[#D8B98A]/15 px-2 py-1 text-[10px] font-bold text-[#D8B98A]">
                                سورة {SURAH_NAMES[s] ?? s}
                              </span>
                            )}
                            <button
                              type="button"
                              aria-label={`تفسير سورة ${SURAH_NAMES[s] ?? s} — الآية ${toAr(a)}`}
                              onClick={() => openTafsir(s, a)}
                              className="rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-2.5 py-1 text-[11px] font-bold text-[#F4F5F8] transition-transform active:scale-95"
                            >
                              {toAr(a)}
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <p className="mt-2 text-center text-[10px] leading-relaxed text-[#5C6274]">
                  صور الصفحات: مصحف المدينة المنورة — جامعة الملك سعود (quran.ksu.edu.sa) · بيانات الآيات: Quran.com
                </p>
              </div>
            </main>
          </>
        ) : playerOpen && hasTrack ? (
          /* ================= FULL PLAYER (Phase 18: calm Quranify-style layout) =================
             One quiet stage: drag handle + «الصوت الخلفي» pill + gear on
             top, the surah cover alone in the middle (breathing halo;
             Phase 41: the cover itself no longer floats — the living
             motion is the drifting colour field in the backdrop),
             title row, ONE transport row
             («...» options · prev/play/next · ×١ speed), a thin progress
             line, and a bottom row of four: volume · ق · tafsir · queue.
             The verses/words panel is hidden until «ق» is tapped, then
             it slides over the stage; every Phase 17 tool lives in the
             «...» bottom sheet; player display settings in the gear
             sheet; Up Next in the queue sheet. */
          <>
            <main
              ref={playerMainRef}
              className="anim-rise relative flex flex-1 flex-col overflow-hidden px-5 pt-safe"
              aria-label="المشغّل الكامل"
              style={{ background: "#05060A" }}
            >
              {/* Phase 40 + 41: cross-fading LIVING backdrop — one
                  layer per surah (oldest below, newest on top); the
                  newest layer fades in over the previous one
                  (bg-layer-in), and inside it three blurred colour
                  fields from the surah's own cover palette drift
                  slowly against each other (.amb-field in theme.css)
                  — Apple Music-style moving colour behind the player,
                  like a slow video, while the centre cover itself
                  stays still. A bottom veil keeps the title and
                  transport rows readable over the moving colour. */}
              {bgStack.map((layer) => (
                <PlayerBackdropLayer
                  key={layer.id}
                  surahNum={layer.surah}
                  colors={playerBgMotion ? coverColors[layer.surah] : undefined}
                  motion={playerBgMotion}
                />
              ))}
              <div className="relative flex h-full flex-col pb-5 pt-2">
                {/* Top bar: ambient pill · drag handle (minimizes) · gear */}
                <div className="relative flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="فتح شاشة الأصوات الخلفية"
                    onClick={() => setAmbientOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] py-2 pe-3.5 ps-3 text-[12px] font-semibold backdrop-blur-sm transition-transform active:scale-95"
                  >
                    <SoundIcon size={13} />
                    الصوت الخلفي
                    <ChevronDownIcon size={13} />
                    {ambAnyAudible && <span aria-hidden className="h-[6px] w-[6px] rounded-full bg-[#3ECF7A]" />}
                  </button>
                  <button
                    type="button"
                    aria-label="تصغير المشغّل"
                    onClick={() => {
                      // A finished downward drag already minimized the
                      // player — swallow the click that trails it.
                      if (suppressClickRef.current) {
                        suppressClickRef.current = false;
                        return;
                      }
                      setPlayerOpen(false);
                      setPlayerSheet(null);
                    }}
                    onPointerDown={(e) => gestureStart(e, true)}
                    onPointerMove={gestureMove}
                    onPointerUp={gestureEnd}
                    onPointerCancel={gestureCancel}
                    style={{ touchAction: "none" }}
                    className="ctrl-fixed absolute left-1/2 flex h-[26px] w-[64px] -translate-x-1/2 items-center justify-center"
                  >
                    <span aria-hidden className="block h-[5px] w-[44px] rounded-full bg-white/25" />
                  </button>
                  <button
                    type="button"
                    aria-label="إعدادات المشغّل"
                    onClick={() => setPlayerSheet("settings")}
                    className="flex h-[42px] w-[42px] items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-[#F5F0E6] backdrop-blur-sm transition-transform active:scale-95"
                  >
                    <GearIcon size={18} />
                  </button>
                </div>

                {/* Middle stage: the surah cover alone — or, after «ق»,
                    the verses panel sliding over the same space. The
                    cover node stays keyed by surah only (Phase 15 rule):
                    it never remounts at an ayah boundary. */}
                <div className="relative mt-1 min-h-0 flex-1">
                  <div
                    aria-hidden={versesOpen}
                    onPointerDown={(e) => gestureStart(e, false)}
                    onPointerMove={gestureMove}
                    onPointerUp={gestureEnd}
                    onPointerCancel={gestureCancel}
                    style={{ touchAction: "none" }}
                    className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ease-out ${
                      versesOpen ? "pointer-events-none scale-[0.97] opacity-0" : "opacity-100"
                    }`}
                  >
                    <div ref={coverSwipeRef} className="relative">
                      {/* Phase 41b (quality correction): the cover
                          is COMPLETELY still — no play/pause scaling
                          (the old .cover-scale breathing wrapper is
                          gone) and no pulsing halo glued to it. The
                          static soft glow below is a fixed tint at a
                          fixed opacity; ALL motion in the player
                          lives in the .amb-field backdrop layers
                          behind the stage. The gesture engine writes
                          transforms on coverSwipeRef outside this
                          wrapper, and the keyed cover only slides in
                          once on a swipe-triggered surah change.
                          Phase 52 (preview alignment): min(302px, 78vw) at the
                          preview cover aspect (0.94), radius 30px. */}
                      <div className="relative">
                        <div
                          aria-hidden
                          className="absolute -inset-9 rounded-full opacity-30 blur-3xl"
                          style={{
                            background: `radial-gradient(circle, ${coverTint(track.surahNum)} 0%, transparent 70%)`,
                          }}
                        />
                        <div className="relative">
                          <div
                            key={track.surahNum}
                            className={`relative overflow-hidden rounded-[30px] border border-white/10 shadow-[0_34px_70px_rgba(0,0,0,0.55)] ${
                              coverAnim === "in-right"
                                ? "cover-in-from-right"
                                : coverAnim === "in-left"
                                  ? "cover-in-from-left"
                                  : ""
                            }`}
                            style={{ width: "min(302px, 78vw)" }}
                          >
                            <SurahCover surahNum={track.surahNum} name={curSurahName} variant="large" />
                            {audioLoading && !audioError && (
                              <span className="absolute bottom-3 start-3 rounded-full bg-black/55 px-3 py-1 text-[10.5px] font-medium text-white backdrop-blur-sm">
                                جارٍ تحميل التلاوة…
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Verses panel — word-by-word tracking lives here now,
                      revealed only by «ق» and dismissed by the same
                      button (lit gold while open). */}
                  <div
                    aria-hidden={!versesOpen}
                    className={`absolute inset-0 overflow-hidden rounded-[14px] border border-[#242833] bg-[#101218]/95 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.8)] backdrop-blur-sm transition-all duration-500 ease-out ${
                      versesOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
                    }`}
                  >
                    <div className="h-full px-4 py-3.5">
              <section aria-label="القراءة والترجمة" className="flex h-full flex-col">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="shrink-0 text-[13.5px] font-bold">القراءة والترجمة</h3>
                  <div className="flex min-w-0 flex-wrap items-center justify-end gap-1.5">
                    {/* Phase 19: honest badge naming the ACTUAL mode
                        this verse is lit in right now — line mode is
                        the default wherever no real word timings
                        exist; «مزامنة ذكية» only when the word timing
                        really comes from saved AI alignment; forced
                        word mode on estimated timings is labelled
                        «توقيتات تقديرية». */}
                    {textState === "ready" && effSync !== "off" && (
                      <span className="rounded-full bg-[#3ECF7A]/15 px-2 py-0.5 text-[10px] font-bold text-[#3ECF7A]">
                        {syncMode === "auto" ? "تزامن تلقائي: " : "تزامن: "}
                        {effSync === "word" ? "كلمة بكلمة" : "سطر كامل"}
                      </span>
                    )}
                    {/* Smart-auto reason badges: «تلقائي» decides PER
                        RECITER + recitation — word-by-word only when
                        this voice has REAL word timings (QDC segments
                        shipped for this reciter's own file, or smart
                        sync saved for this exact voice); otherwise the
                        whole-ayah line, and the badge says why. A manual
                        line/word choice never shows these — it is
                        honoured as-is above the auto logic. */}
                    {textState === "ready" && effSync === "word" && realWordSource === "ai" && (
                      <span className="rounded-full bg-[#D8B98A]/15 px-2 py-0.5 text-[10px] font-bold text-[#D8B98A]">
                        مزامنة ذكية محفوظة لهذا الصوت
                      </span>
                    )}
                    {textState === "ready" && effSync === "word" && realWordSource === "qdc" && (
                      <span className="rounded-full bg-[#D8B98A]/15 px-2 py-0.5 text-[10px] font-bold text-[#D8B98A]">
                        توقيتات QDC موثّقة لهذا القارئ
                      </span>
                    )}
                    {textState === "ready" && syncMode === "auto" && effSync === "line" && (
                      <span className="rounded-full border border-[#242833] px-2 py-0.5 text-[10px] font-medium text-[#8F95A6]">
                        تلقائياً: لا توقيتات كلمات حقيقية لهذا الصوت
                      </span>
                    )}
                    {textState === "ready" &&
                      (syncEstimated || (effSync === "line" && windowsEstimated)) && (
                        <span className="rounded-full border border-[#242833] px-2 py-0.5 text-[10px] font-medium text-[#8F95A6]">
                          توقيتات تقديرية
                        </span>
                      )}
                    {curVerse && (
                      <span className="rounded-full border border-[#242833] px-2 py-0.5 text-[10px] font-medium text-[#8F95A6]">
                        آية {toAr(curVerse.num)} من {toAr(surahVerses?.length ?? SURAH_AYAH_COUNT[track.surahNum] ?? 0)}
                      </span>
                    )}
                  </div>
                </div>

                {textState === "loading" ? (
                  <div aria-label="جارٍ تحميل نص السورة" className="mt-4 space-y-3">
                    <div className="h-[15px] w-full animate-pulse rounded bg-[#232833]" />
                    <div className="h-[15px] w-[88%] animate-pulse rounded bg-[#232833]" />
                    <div className="h-[15px] w-[94%] animate-pulse rounded bg-[#232833]" />
                    <div className="h-[15px] w-[64%] animate-pulse rounded bg-[#232833]" />
                  </div>
                ) : textState === "error" || !surahVerses ? (
                  <div className="mt-4 rounded-[12px] border border-[#7A3B3B] bg-[#2A1416] px-3 py-3 text-center">
                    <p className="text-[11.5px] leading-relaxed text-[#F0B4B4]">
                      تعذّر تحميل نص السورة — تحقق من الاتصال وحاول مجدداً. التلاوة نفسها تكمل عادي.
                    </p>
                    <button
                      type="button"
                      aria-label="إعادة محاولة تحميل نص السورة"
                      onClick={() => setTextRetry((n) => n + 1)}
                      className="mt-2.5 rounded-full play-btn px-4 py-1.5 text-[11px] font-bold text-[#221806]"
                    >
                      إعادة المحاولة
                    </button>
                  </div>
                ) : (
                  <>
                    <div
                      ref={readingListRef}
                      onPointerDown={() => {
                        followPauseUntilRef.current = Date.now() + 5000;
                      }}
                      onWheel={() => {
                        followPauseUntilRef.current = Date.now() + 5000;
                      }}
                      className="no-scrollbar mt-2 min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto scroll-smooth"
                      aria-label={`آيات سورة ${curSurahName}`}
                    >
                      {surahVerses.map((v, i) => {
                        /* Phase 19: the LIT verse is dispVerseIdx (the
                           calibrated highlight clock's verse). Word
                           spans render only in word mode; in line mode
                           the whole ayah lights as one gold unit.
                           Phase 53: the row is the memoised VerseRow —
                           non-lit rows receive identical props on
                           every progress tick and are skipped. */
                        const isLit = i === dispVerseIdx;
                        const wordMode = isLit && effSync === "word";
                        return (
                          <VerseRow
                            key={v.num}
                            verse={v}
                            index={i}
                            isLit={isLit}
                            lineLit={isLit && effSync === "line"}
                            wordMode={wordMode}
                            activeWordIdx={wordMode ? wordIdxInVerse : -1}
                            readingFontPx={readingFontPx}
                            surahName={curSurahName}
                            maskWord={maskWord}
                            blurred={verseFocusActive && !isLit}
                            onSeek={seekVerseStable}
                          />
                        );
                      })}
                    </div>

                    {showTranslation && isYusuf23Now && (
                      <p dir="ltr" className="mt-2 text-left text-[11.5px] leading-[1.9] text-[#8F95A6]">
                        {AYAH_TRANSLATION}
                      </p>
                    )}

                    {/* Ayah navigation — seeks the audio to the ayah start */}
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="الآية السابقة — انتقال الصوت لبدايتها"
                        disabled={currentVerseIdx <= 0}
                        onClick={() => seekToVerse(currentVerseIdx - 1)}
                        className="flex-1 rounded-full border border-[#242833] bg-[#1B1E27] py-1.5 text-[11.5px] font-medium disabled:opacity-40"
                      >
                        الآية السابقة
                      </button>
                      <button
                        type="button"
                        aria-label={`فتح تفسير الآية ${toAr(curVerse?.num ?? 1)}`}
                        onClick={() => openTafsir(track.surahNum, curVerse?.num ?? 1)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#242833] bg-[#1B1E27] py-1.5 text-[11.5px] font-medium"
                      >
                        <BookIcon />
                        تفسير الآية
                      </button>
                      <button
                        type="button"
                        aria-label="الآية التالية — انتقال الصوت لبدايتها"
                        disabled={currentVerseIdx >= surahVerses.length - 1}
                        onClick={() => seekToVerse(currentVerseIdx + 1)}
                        className="flex-1 rounded-full border border-[#242833] bg-[#1B1E27] py-1.5 text-[11.5px] font-medium disabled:opacity-40"
                      >
                        الآية التالية
                      </button>
                    </div>
                  </>
                )}
              </section>
                    </div>
                  </div>
                </div>

                {/* Title row — surah + reciter (small circular photo
                    beside his name, Phase 15 rule); favourite star and
                    share on the other side, nothing else. */}
                <div
                  onPointerDown={(e) => gestureStart(e, false)}
                  onPointerMove={gestureMove}
                  onPointerUp={gestureEnd}
                  onPointerCancel={gestureCancel}
                  onClickCapture={gestureClickCapture}
                  style={{ touchAction: "none" }}
                  className="mt-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h2 className="clamp-2 text-[21px] font-extrabold leading-snug">{track.title}</h2>
                    <div className="mt-1.5 flex items-center gap-2.5">
                      <ReciterPhoto name={track.sub} size={34} eager />
                      <div className="min-w-0">
                        <p className="clamp-2 text-[13px] font-semibold leading-snug text-[#E7EAF1]">{track.sub}</p>
                        {textState === "ready" && effSync !== "off" && (
                          <p className="clamp-2 text-[11px] leading-snug text-[#8F95A6]">
                            {effSync === "word" ? "كلمة بكلمة" : "سطر كامل"}
                          </p>
                        )}
                      </div>
                    </div>
                    {track.voiceNote && (
                      <p className="mt-1.5 text-[11px] font-medium text-[#C9B795]">الصوت: {track.voiceNote}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1 pt-1">
                    <button
                      type="button"
                      aria-label={curFav ? `إزالة سورة ${curSurahName} من المفضلة` : `إضافة سورة ${curSurahName} إلى المفضلة`}
                      aria-pressed={curFav}
                      onClick={() => toggleSurahFav(track.surahNum, track.sub, curFav)}
                      className={`flex h-[42px] w-[42px] items-center justify-center rounded-full border backdrop-blur-sm transition-transform active:scale-90 ${
                        curFav
                          ? "border-[#D8B98A]/35 bg-[#D8B98A]/10 text-[#D8B98A]"
                          : "border-white/10 bg-white/[0.05] text-[#8F95A6]"
                      }`}
                    >
                      <StarIcon size={21} />
                    </button>
                    <button
                      type="button"
                      aria-label={`مشاركة ${track.title} بصوت ${track.sub}`}
                      onClick={async () => {
                        const ok = await shareOrCopy(track.title, `${track.title} — بصوت ${track.sub}`);
                        if (ok !== null) showToast(ok ? "تم النسخ للمشاركة" : "تعذّرت المشاركة");
                      }}
                      className="flex h-[42px] w-[42px] items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[#8F95A6] backdrop-blur-sm transition-transform active:scale-90"
                    >
                      <ShareIcon size={18} />
                    </button>
                  </div>
                </div>

                {/* Quiet status badges — only while a repeat or the
                    sleep timer is actually active. */}
                {(repAyahLeft !== null || repRange || repSurahOn || sleepLeft !== null || sleepEndOfSurah) && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {(repAyahLeft !== null || repRange || repSurahOn) && (
                      <button
                        type="button"
                        aria-label="إيقاف كل أنواع التكرار"
                        onClick={() => {
                          setRepAyahLeft(null);
                          setRepRange(null);
                          repRangeRef.current = null;
                          setRepSurahOn(false);
                          showToast("توقّف التكرار");
                        }}
                        className="rounded-full border border-[#D8B98A]/50 px-2.5 py-1 text-[10.5px] font-bold text-[#D8B98A]"
                      >
                        التكرار:{" "}
                        {repAyahLeft !== null
                          ? `الآية ×${repAyahLeft === Infinity ? "∞" : toAr(repAyahLeft)}`
                          : repRange
                            ? `مقطع ×${repRange.left === Infinity ? "∞" : toAr(repRange.left)}`
                            : "السورة"}{" "}
                        — إيقاف
                      </button>
                    )}
                    {(sleepLeft !== null || sleepEndOfSurah) && (
                      <button
                        type="button"
                        aria-label="مؤقّت النوم نشط — فتح خيارات المشغّل"
                        onClick={() => setPlayerSheet("options")}
                        className="rounded-full border border-[#2A2F3C] bg-[#1B1E27]/80 px-2.5 py-1 text-[10.5px] font-bold text-[#C9CEDC]"
                      >
                        مؤقّت النوم: {sleepLeft !== null ? `يتبقّى ${fmtTime(sleepLeft)}` : "عند نهاية السورة"}
                      </button>
                    )}
                  </div>
                )}

                {/* Transport row: «...» options · prev / play / next · speed */}
                <div className="mt-2.5 flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="خيارات المشغّل — التكرار ومؤقّت النوم والحفظ والتنزيل"
                    onClick={() => setPlayerSheet("options")}
                    className="flex h-[40px] w-[40px] items-center justify-center rounded-full text-[#C9CEDC] transition-transform active:scale-90"
                  >
                    <MoreIcon size={22} />
                  </button>
                  <div className="flex items-center gap-6">
                    <button
                      type="button"
                      aria-label="السابق"
                      onClick={() => stepTrack(-1)}
                      className="flex h-[42px] w-[42px] items-center justify-center rounded-full text-[#F4F5F8] transition-transform active:scale-90"
                    >
                      <PrevIcon size={22} />
                    </button>
                    <button
                      type="button"
                      aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
                      aria-pressed={playing}
                      onClick={togglePlay}
                      className="flex h-[72px] w-[72px] items-center justify-center play-btn rounded-full transition-transform active:scale-95"
                    >
                      {playing ? <PauseIcon size={28} /> : <PlayIcon size={28} />}
                    </button>
                    <button
                      type="button"
                      aria-label="التالي"
                      onClick={() => stepTrack(1)}
                      className="flex h-[42px] w-[42px] items-center justify-center rounded-full text-[#F4F5F8] transition-transform active:scale-90"
                    >
                      <NextIcon size={22} />
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label={`سرعة التشغيل الحالية ×${toAr(String(playbackRate))} — اضغط لتبديل السرعة`}
                    onClick={() => {
                      const rates = [0.5, 0.75, 1, 1.25, 1.5, 2];
                      const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length] ?? 1;
                      setPrefMut.mutate({ key: "player:rate", value: String(next) });
                      showToast(`سرعة التشغيل ×${toAr(String(next))}`);
                    }}
                    className="flex h-[40px] min-w-[46px] items-center justify-center rounded-full text-[15px] font-bold text-[#F4F5F8] transition-transform active:scale-90"
                  >
                    <span dir="ltr">×{toAr(String(playbackRate))}</span>
                  </button>
                </div>

                {/* Progress — one thin line, elapsed and remaining at
                    the two ends (Arabic-Indic numerals). */}
                <div className="mt-1">
                  <div
                    ref={seekBarRef}
                    role="slider"
                    tabIndex={0}
                    aria-label="شريط التقدم — اسحب أو اضغط للتنقل"
                    aria-valuemin={0}
                    aria-valuemax={Math.max(1, Math.round(seekTotal))}
                    aria-valuenow={Math.floor(progress)}
                    aria-valuetext={`${fmtTimePadded(Math.floor(progress))} من ${duration > 0 ? fmtTimePadded(Math.floor(duration)) : "…"}`}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowLeft") { e.preventDefault(); skipBy(5); }
                      if (e.key === "ArrowRight") { e.preventDefault(); skipBy(-5); }
                    }}
                    onPointerDown={(e) => {
                      setSeeking(true);
                      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                      seekFromClientX(e.clientX);
                    }}
                    onPointerMove={(e) => { if (seeking) seekFromClientX(e.clientX); }}
                    onPointerUp={() => setSeeking(false)}
                    onPointerCancel={() => setSeeking(false)}
                    className="hit44 relative flex h-[20px] cursor-pointer touch-none items-center"
                  >
                    <div className="relative h-[5px] w-full rounded-full bg-[#262B36]">
                      <div
                        className="absolute inset-y-0 right-0 rounded-full bg-[linear-gradient(90deg,#B8935A,#D8B98A)]"
                        style={{ width: `${progressPct}%` }}
                      />
                      <span
                        aria-hidden
                        className="absolute top-1/2 h-[13px] w-[13px] -translate-y-1/2 translate-x-1/2 rounded-full bg-[#F3DFAE] shadow-[0_0_0_4px_rgba(216,185,138,0.25)]"
                        style={{ right: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11.5px] text-[#8F95A6]">
                    <span>{fmtTimePadded(Math.floor(progress))}</span>
                    <span>
                      {duration > 0 ? (
                        <span dir="ltr">-{fmtTimePadded(Math.max(0, Math.floor(duration - progress)))}</span>
                      ) : ayahMode ? (
                        `آية ${toAr(verseIdx + 1)} من ${toAr(ayahCount)}`
                      ) : (
                        "…"
                      )}
                    </span>
                  </div>
                </div>

                {/* Audio loading / error state */}
                {audioError ? (
                  <div
                    role="alert"
                    className="mt-2 flex items-center justify-between gap-3 rounded-[12px] border border-[#7A3B3B] bg-[#2A1416] px-3 py-2.5"
                  >
                    <p className="text-[11.5px] leading-relaxed text-[#F0B4B4]">
                      تعذّر تحميل الصوت، تحقق من الاتصال وحاول مجدداً
                    </p>
                    <button
                      type="button"
                      aria-label="إعادة محاولة تحميل الصوت"
                      onClick={retryAudio}
                      className="shrink-0 rounded-full play-btn px-3 py-1.5 text-[11px] font-bold text-[#221806]"
                    >
                      إعادة المحاولة
                    </button>
                  </div>
                ) : audioLoading ? (
                  <p role="status" className="mt-2 text-center text-[11.5px] text-[#8F95A6]">
                    جارٍ تحميل التلاوة…
                  </p>
                ) : null}

                {/* Volume slider — revealed by the speaker icon below */}
                {volOpen && (
                  <div className="anim-sheet mt-2 flex items-center gap-3 rounded-[14px] border border-[#242833] bg-[#14161D]/90 px-3.5 py-2">
                    <span className="shrink-0 text-[#8F95A6]">
                      <SoundIcon size={16} />
                    </span>
                    <MixSlider
                      min={0}
                      max={100}
                      step={1}
                      value={volPct}
                      dir="ltr"
                      ariaLabel="مستوى صوت التلاوة"
                      onChange={(v) => setVolPct(v)}
                    />
                    <span className="w-[36px] shrink-0 text-center text-[11px] font-bold text-[#C9CEDC]">
                      {toAr(volPct)}٪
                    </span>
                  </div>
                )}

                {/* Bottom tools — 0.3.0 Phase 4 (preview .p-tools):
                    ONE segmented glass bar instead of four scattered
                    boxes — a single .glass-dock surface, four equal
                    segments split by hairlines, gold-lit while their
                    panel is open. Same four actions as before:
                    volume · ق (verses) · tafsir · queue. The centre
                    cover above stays completely still; only the
                    backdrop colour fields move. */}
                <div className="glass-dock mt-3 flex items-stretch overflow-hidden rounded-[18px] border border-white/10">
                  <button
                    type="button"
                    aria-label="مستوى الصوت"
                    aria-expanded={volOpen}
                    aria-pressed={volOpen}
                    onClick={() => setVolOpen((v) => !v)}
                    className={`flex min-h-[62px] flex-1 flex-col items-center justify-center gap-[5px] text-[11px] font-medium transition-all active:scale-95 ${
                      volOpen ? "bg-[#D8B98A]/10 text-[#D8B98A]" : "text-[#C9CEDC]"
                    }`}
                  >
                    <SoundIcon size={20} />
                    <span aria-hidden>الصوت</span>
                  </button>
                  <button
                    type="button"
                    aria-label={versesOpen ? "إخفاء الآيات والكلمات" : "إظهار الآيات والكلمات"}
                    aria-pressed={versesOpen}
                    onClick={() => setVersesOpen((v) => !v)}
                    className={`flex min-h-[62px] flex-1 flex-col items-center justify-center gap-[5px] border-s border-white/[0.055] text-[11px] font-medium transition-all active:scale-95 ${
                      versesOpen ? "bg-[#D8B98A]/10 text-[#D8B98A]" : "text-[#C9CEDC]"
                    }`}
                  >
                    <span aria-hidden className="font-quran text-[20px] font-bold leading-none">
                      ق
                    </span>
                    <span aria-hidden>الآيات</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`فتح تفسير الآية الحالية — سورة ${curSurahName}، الآية ${toAr(curVerse?.num ?? 1)}`}
                    onClick={() => openTafsir(track.surahNum, curVerse?.num ?? 1)}
                    className="flex min-h-[62px] flex-1 flex-col items-center justify-center gap-[5px] border-s border-white/[0.055] text-[11px] font-medium text-[#C9CEDC] transition-all active:scale-95"
                  >
                    <BookIcon size={20} />
                    <span aria-hidden>التفسير</span>
                  </button>
                  <button
                    type="button"
                    aria-label="التالي في القائمة"
                    onClick={() => setPlayerSheet("upnext")}
                    className="flex min-h-[62px] flex-1 flex-col items-center justify-center gap-[5px] border-s border-white/[0.055] text-[11px] font-medium text-[#C9CEDC] transition-all active:scale-95"
                  >
                    <ListIcon size={20} />
                    <span aria-hidden>التالي</span>
                  </button>
                </div>
              </div>
            </main>

            {/* Bottom sheets — one organised home for everything else */}
            {playerSheet && (
              <div className="absolute inset-0 z-40" role="dialog" aria-modal="true" aria-label={playerSheet === "options" ? "خيارات المشغّل" : playerSheet === "settings" ? "إعدادات المشغّل" : queueLabel ? `التالي في القائمة — ${queueLabel}` : `التالي في القائمة — ${track.sub}، ${toAr(queueState.length)} ${queueState.length === 1 ? "سورة" : "سور"}`}>
                <button
                  ref={playerSheetDrag.backdropRef}
                  type="button"
                  aria-label="إغلاق القائمة"
                  onClick={() => setPlayerSheet(null)}
                  className="absolute inset-0 h-full w-full cursor-default bg-black/60"
                />
                <div
                  ref={playerSheetDrag.panelRef}
                  {...playerSheetDrag.bodyProps}
                  className="anim-sheet no-scrollbar absolute inset-x-0 bottom-0 max-h-[84%] overflow-y-auto rounded-t-[20px] border-t border-[#2A2F3C] bg-[#101218] px-5 pb-safe"
                >
                  {/* 0.3.1: the handle + title row are the sheet's
                      drag zone — pull down to close, like the
                      player's own pull-down (setting:sheetDrag). */}
                  <div {...playerSheetDrag.zoneProps} className={sheetDrag ? "cursor-grab touch-none active:cursor-grabbing" : undefined}>
                  <div className="flex justify-center pt-2.5">
                    <span aria-hidden className="block h-[5px] w-[44px] rounded-full bg-white/20" />
                  </div>
                  <div className="mb-2 mt-2.5 flex items-center justify-between">
                    <h3 className="min-w-0 clamp-2 text-[14.5px] font-bold">
                      {playerSheet === "options"
                        ? "خيارات المشغّل"
                        : playerSheet === "settings"
                          ? "إعدادات المشغّل"
                          : queueLabel
                            ? `التالي في القائمة — ${queueLabel}`
                            : `التالي في القائمة — ${track.sub} · ${toAr(queueState.length)} ${queueState.length === 1 ? "سورة" : "سور"}`}
                    </h3>
                    <button
                      type="button"
                      aria-label="إغلاق القائمة"
                      onClick={() => setPlayerSheet(null)}
                      className="ctrl-fixed relative flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#1B1E27] text-[#8F95A6]"
                    >
                      <ClearIcon size={13} />
                    </button>
                  </div>
                  </div>
                  <div className="pb-5">
                    {playerSheet === "upnext" ? (
              <section aria-label="التالي في القائمة" className="rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                <div className="mt-2.5 space-y-1" ref={upNextListRef}>
                  {queueState.map((t, i) => {
                    const isCur = i === queueIdxState;
                    return (
                      <button
                        key={`${t.src}-${i}`}
                        type="button"
                        aria-label={isCur ? `يُشغَّل الآن — ${t.title} بصوت ${t.sub}` : `تشغيل ${t.title} بصوت ${t.sub}`}
                        aria-current={isCur ? "true" : undefined}
                        onClick={() => {
                          if (!isCur) startTrack(t, 0, queueState, i);
                        }}
                        className={`flex w-full items-center gap-3 rounded-[13px] px-2 py-2 text-start transition-colors ${
                          isCur ? "bg-[#1E222C]" : ""
                        }`}
                      >
                        {/* Phase 15: Up Next rows carry the surah's cover, not the reciter's face */}
                        <span className="block h-[38px] w-[38px] shrink-0 overflow-hidden rounded-[10px] border border-[#273245]">
                          <SurahCover
                            surahNum={t.surahNum}
                            name={SURAH_NAMES[t.surahNum] ?? t.title.replace(/^سورة\s+/, "")}
                            variant="thumb"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block clamp-2 text-[12.5px] font-medium leading-snug ${
                              isCur ? "text-[#D8B98A]" : ""
                            }`}
                          >
                            {t.title}
                          </span>
                          <span className="block clamp-2 text-[11.5px] leading-snug text-[#8F95A6]">{t.sub}</span>
                        </span>
                        {isCur ? (
                          <span className="shrink-0 text-[10px] font-bold text-[#D8B98A]">يُشغَّل الآن</span>
                        ) : (
                          <span className="shrink-0 text-[#D8B98A]">
                            <PlayIcon size={11} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
                    ) : playerSheet === "settings" ? (
                      <section aria-label="إعدادات عرض المشغّل" className="rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                        <div className="divide-y divide-[#1E222C]">
                          <div className="flex items-center justify-between gap-3 pb-3">
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-medium">إظهار الترجمة الإنجليزية</p>
                              <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                                سطر الترجمة أسفل الآية في لوحة القراءة.
                              </p>
                            </div>
                            <ToggleSwitch
                              checked={showTranslation}
                              onToggle={() => togglePref("setting:translation", showTranslation)}
                              label="إظهار الترجمة الإنجليزية في المشغّل"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-3 py-3">
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-medium">تظليل الآيات مع التلاوة</p>
                              <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                                إيقافه يعرض الآية في لوحة القراءة كنص عادي موحّد بدون تظليل متحرك. نمط التظليل نفسه من الإعداد التالي.
                              </p>
                            </div>
                            <ToggleSwitch
                              checked={wordByWord}
                              onToggle={() => togglePref("setting:wordbyword", wordByWord)}
                              label="تظليل الآيات مع التلاوة في المشغّل"
                            />
                          </div>
                          {/* 0.3.1: reading-focus behaviours — the SAME
                              saved keys as the Customization Center's
                              player group (no second set of values). */}
                          <div className="flex items-center justify-between gap-3 py-3">
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-medium">التركيز على الآية الجارية</p>
                              <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                                الآيات اللي مش شغالة تبقى ضبابية ومخفتة شوية، والجارية بس هي الحادة والمنوّرة بالكامل.
                              </p>
                            </div>
                            <ToggleSwitch
                              checked={verseFocus}
                              onToggle={() => togglePref("setting:verseFocus", verseFocus)}
                              label="التركيز على الآية الجارية في المشغّل"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-3 py-3">
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-medium">توسيط الآية الجارية أثناء المتابعة</p>
                              <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                                المتابعة بتخلي الآية المنوّرة حوالين نص اللوحة؛ إيقافه يرجع المتابعة الأدنى السابقة (تظهر الآية بس لما تخرج من الإطار).
                              </p>
                            </div>
                            <ToggleSwitch
                              checked={centerFollow}
                              onToggle={() => togglePref("setting:centerFollow", centerFollow)}
                              label="توسيط الآية الجارية أثناء المتابعة في المشغّل"
                            />
                          </div>
                          {/* Phase 19: sync mode — auto lights the whole
                              ayah as one line unless THIS ayah has real
                              verified word timings (saved AI alignment,
                              or the full-file reciter's own QDC word
                              segments); forcing word mode is allowed
                              but runs on estimated timings, said so. */}
                          <div className="py-3">
                            <p className="text-[12.5px] font-medium">نمط التزامن</p>
                            <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                              «تلقائي» ذكي حسب القارئ والتلاوة الشغالة: لو الصوت له توقيتات كلمات حقيقية (توقيتات QDC الموثقة لقارئه زي السديس، أو مزامنة ذكية محفوظة لنفس الصوت) يشتغل كلمة بكلمة، ولو مفيش دعم حقيقي تُضاء الآية كسطر كامل مع حدود ملف الآية نفسه — ولوحة القراءة بتوضح الوضع الحالي وسببه بشارة فوق الآيات. اختيارك اليدوي «سطر كامل» أو «كلمة بكلمة» يفضل محترماً دائماً فوق التلقائي.
                            </p>
                            <div className="mt-2.5 flex gap-2" role="group" aria-label="نمط تزامن التظليل">
                              {(
                                [
                                  { id: "auto", label: "تلقائي" },
                                  { id: "line", label: "سطر كامل" },
                                  { id: "word", label: "كلمة بكلمة" },
                                ] as const
                              ).map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  aria-label={`نمط التزامن — ${m.label}`}
                                  aria-pressed={syncMode === m.id}
                                  onClick={() => setPrefMut.mutate({ key: "setting:syncMode", value: m.id })}
                                  className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                                    syncMode === m.id
                                      ? "bg-[#D8B98A] text-[#221806]"
                                      : "border border-[#242833] bg-[#1B1E27]"
                                  }`}
                                >
                                  {m.label}
                                </button>
                              ))}
                            </div>
                            {syncMode === "word" && (
                              <p className="mt-2 text-[10.5px] leading-relaxed text-[#C9B795]">
                                تنبيه: الآيات التي لا توقيتات موثقة لها ستُعرض بتوقيتات تقديرية (توزيع الكلمات على زمن الآية) — قد لا تطابق صوت القارئ تماماً.
                              </p>
                            )}
                          </div>
                          {/* Phase 19: manual calibration — shifts the
                              highlight clock by exactly the chosen
                              value in both modes, saved. */}
                          <div className="py-3">
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-[12.5px] font-medium">معايرة التظليل</p>
                              <span className="shrink-0 text-[11px] font-bold text-[#D8B98A]">
                                {(() => {
                                  const v = syncOffsetDraft ?? syncOffset;
                                  if (v === 0) return "بدون إزاحة";
                                  const mag = toAr(Math.abs(v).toFixed(1)).replace(".", "٫");
                                  return v > 0 ? `تقديم ${mag} ث` : `تأخير ${mag} ث`;
                                })()}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                              لو حاسس إن التظليل متأخر أو سابق الصوت بشكل ثابت عند قارئ معين، حرّك المنزلق مرة واحدة وهيتحفظ.
                            </p>
                            <div className="mt-3">
                              <MixSlider
                                min={-3}
                                max={3}
                                step={0.1}
                                value={syncOffsetDraft ?? syncOffset}
                                dir="ltr"
                                ariaLabel="معايرة التظليل بالثواني — موجب للتقديم وسالب للتأخير"
                                onChange={(v) => draftSyncOffset(v)}
                                onCommit={() => commitSyncOffset()}
                              />
                            </div>
                            <div className="mt-1.5 flex items-center justify-between text-[10px] font-medium text-[#8F95A6]">
                              <span>تأخير −٣ ث</span>
                              <span>تقديم +٣ ث</span>
                            </div>
                          </div>
                          <div className="pt-3">
                            <p className="text-[12.5px] font-medium">حجم خط لوحة القراءة</p>
                            <div className="mt-2.5 flex gap-2" role="group" aria-label="حجم خط لوحة القراءة">
                              {["صغير", "متوسط", "كبير"].map((label, i) => (
                                <button
                                  key={label}
                                  type="button"
                                  aria-label={`حجم خط القراءة — ${label}`}
                                  aria-pressed={fontSizeIdx === i}
                                  onClick={() => setPrefMut.mutate({ key: "setting:fontSize", value: String(i) })}
                                  className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                                    fontSizeIdx === i
                                      ? "bg-[#D8B98A] text-[#221806]"
                                      : "border border-[#242833] bg-[#1B1E27]"
                                  }`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </section>
                    ) : (
                      <>
                        {/* Quick toggles + skips + download/tafsir, then
                            the full Phase 17 tools section below. */}
                        <div className="mb-3 grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            aria-label={shuffle ? "إيقاف الخلط" : "تشغيل الخلط"}
                            aria-pressed={shuffle}
                            onClick={() => setShuffle(!shuffle)}
                            className={`flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11.5px] font-bold ${
                              shuffle ? "bg-[#D8B98A] text-[#221806]" : "border border-[#2A2F3C] bg-[#1B1E27]"
                            }`}
                          >
                            <ShuffleIcon size={14} />
                            الخلط
                          </button>
                          <button
                            type="button"
                            aria-label={repeatOne ? "إيقاف تكرار واحد" : "تكرار واحد"}
                            aria-pressed={repeatOne}
                            onClick={() => togglePref("player:repeat1", repeatOne)}
                            className={`flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11.5px] font-bold ${
                              repeatOne ? "bg-[#D8B98A] text-[#221806]" : "border border-[#2A2F3C] bg-[#1B1E27]"
                            }`}
                          >
                            <RepeatOneIcon size={14} />
                            تكرار واحد
                          </button>
                          <button
                            type="button"
                            aria-label={loopAll ? "إيقاف تكرار الكل" : "تكرار الكل"}
                            aria-pressed={loopAll}
                            onClick={() => togglePref("player:loop", loopAll)}
                            className={`flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11.5px] font-bold ${
                              loopAll ? "bg-[#D8B98A] text-[#221806]" : "border border-[#2A2F3C] bg-[#1B1E27]"
                            }`}
                          >
                            <RepeatIcon size={14} />
                            تكرار الكل
                          </button>
                        </div>
                        <div className="mb-3 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            aria-label="تأخير ١٥ ثانية"
                            onClick={() => skipBy(-15)}
                            className="rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-2 py-2 text-[11.5px] font-bold"
                          >
                            تأخير <span dir="ltr">-15</span> ثانية
                          </button>
                          <button
                            type="button"
                            aria-label="تقديم ١٥ ثانية"
                            onClick={() => skipBy(15)}
                            className="rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-2 py-2 text-[11.5px] font-bold"
                          >
                            تقديم <span dir="ltr">+15</span> ثانية
                          </button>
                          <button
                            type="button"
                            aria-label={
                              offManifestPresent((k) => prefMap.get(k), track.voiceNote ?? track.sub, track.surahNum)
                                ? `سورة ${curSurahName} محمّلة على الجهاز — حذف التنزيل`
                                : `تنزيل سورة ${curSurahName} على الجهاز للاستماع بدون إنترنت`
                            }
                            aria-pressed={offManifestPresent(
                              (k) => prefMap.get(k),
                              track.voiceNote ?? track.sub,
                              track.surahNum,
                            )}
                            onClick={() => {
                              const voice = track.voiceNote ?? track.sub;
                              if (offManifestPresent((k) => prefMap.get(k), voice, track.surahNum)) {
                                void deleteOffline(voice, track.surahNum);
                                if (curDownloaded) togglePref(`dl:surah:${curSurahKey}`, true);
                              } else {
                                void downloadTrackOffline(track);
                                if (!curDownloaded) togglePref(`dl:surah:${curSurahKey}`, false);
                              }
                            }}
                            className={`flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11.5px] font-bold ${
                              offManifestPresent((k) => prefMap.get(k), track.voiceNote ?? track.sub, track.surahNum)
                                ? "border border-[#D8B98A]/60 text-[#D8B98A]"
                                : "border border-[#2A2F3C] bg-[#1B1E27]"
                            }`}
                          >
                            {offManifestPresent((k) => prefMap.get(k), track.voiceNote ?? track.sub, track.surahNum) ? (
                              <CheckIcon />
                            ) : (
                              <DownloadIcon />
                            )}
                            {offProgress && offProgress.label.startsWith(track.title)
                              ? `جارٍ التنزيل ${toAr(offProgress.done)}/${toAr(offProgress.total)}`
                              : "تنزيل السورة"}
                          </button>
                          <button
                            type="button"
                            aria-label={`الذهاب إلى تفسير الآية الحالية — سورة ${curSurahName}، الآية ${toAr(curVerse?.num ?? 1)}`}
                            onClick={() => {
                              setPlayerSheet(null);
                              openTafsir(track.surahNum, curVerse?.num ?? 1);
                            }}
                            className="flex items-center justify-center gap-1.5 rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-2 py-2 text-[11.5px] font-bold"
                          >
                            <BookIcon />
                            تفسير الآية الحالية
                          </button>
                        </div>
                        {/* Phase 21: jump from listening into the
                            printed mushaf at this surah's first page. */}
                        <button
                          type="button"
                          aria-label={`فتح المصحف عند سورة ${curSurahName} — الصفحة ${toAr(SURAH_START_PAGE[track.surahNum - 1] ?? 1)}`}
                          onClick={() => {
                            setPlayerSheet(null);
                            openMushaf(SURAH_START_PAGE[track.surahNum - 1] ?? 1);
                          }}
                          className="mb-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#D8B98A]/50 bg-[#D8B98A]/10 px-3 py-2.5 text-[12px] font-bold text-[#D8B98A] transition-transform active:scale-[0.99]"
                        >
                          قراءة سورة {curSurahName} في المصحف — صفحة {toAr(SURAH_START_PAGE[track.surahNum - 1] ?? 1)}
                        </button>
                        {/* Phase 22: add the playing surah, in its
                            current reciter's voice, to any playlist. */}
                        <button
                          type="button"
                          aria-label={`إضافة سورة ${curSurahName} بصوت ${track.sub} إلى قائمة تشغيل`}
                          onClick={() => {
                            setPlayerSheet(null);
                            setPlPicker({ s: track.surahNum, r: track.sub });
                          }}
                          className="mb-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3 py-2.5 text-[12px] font-bold transition-transform active:scale-[0.99]"
                        >
                          <ListPlusIcon />
                          إضافة إلى قائمة تشغيل
                        </button>
              <section aria-label="أدوات المشغّل" className="rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[13.5px] font-bold">أدوات المشغّل</h3>
                  {(repAyahLeft !== null || repRange || repSurahOn) && (
                    <button
                      type="button"
                      aria-label="إيقاف كل أنواع التكرار"
                      onClick={() => {
                        setRepAyahLeft(null);
                        setRepRange(null);
                        repRangeRef.current = null;
                        setRepSurahOn(false);
                        showToast("توقّف التكرار");
                      }}
                      className="rounded-full bg-[#D8B98A] px-3 py-1 text-[11px] font-bold text-[#221806]"
                    >
                      إيقاف التكرار
                      {repAyahLeft !== null
                        ? ` · الآية ×${repAyahLeft === Infinity ? "∞" : toAr(repAyahLeft)}`
                        : repRange
                          ? ` · مقطع ×${repRange.left === Infinity ? "∞" : toAr(repRange.left)}`
                          : " · السورة"}
                    </button>
                  )}
                </div>

                {/* Repeat controls */}
                <p className="mt-3 text-[11px] font-bold text-[#C9CEDC]">تكرار الآية الحالية ({toAr(curVerse?.num ?? verseIdx + 1)})</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="عدد مرات تكرار الآية الحالية">
                  {[1, 3, 5, 10].map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`تكرار الآية الحالية ${toAr(c)} مرات`}
                      aria-pressed={repAyahLeft !== null && repAyahLeft !== Infinity && repRange === null}
                      onClick={() => {
                        setRepRange(null);
                        repRangeRef.current = null;
                        setRepAyahLeft(c);
                        showToast(`تكرار الآية ${toAr(curVerse?.num ?? verseIdx + 1)} — ${toAr(c)} مرات`);
                      }}
                      className="rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3 py-1 text-[11.5px] font-bold"
                    >
                      ×{toAr(c)}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label="تكرار الآية الحالية بلا نهاية"
                    aria-pressed={repAyahLeft === Infinity}
                    onClick={() => {
                      setRepRange(null);
                      repRangeRef.current = null;
                      setRepAyahLeft(Infinity);
                      showToast("تكرار الآية الحالية بلا نهاية — الإيقاف من زر إيقاف التكرار");
                    }}
                    className={`rounded-full border px-3 py-1 text-[11.5px] font-bold ${
                      repAyahLeft === Infinity ? "border-[#D8B98A]/60 text-[#D8B98A]" : "border-[#2A2F3C] bg-[#1B1E27]"
                    }`}
                  >
                    ×∞
                  </button>
                  <button
                    type="button"
                    aria-label={repSurahOn ? "إيقاف تكرار السورة كاملة" : "تكرار السورة كاملة"}
                    aria-pressed={repSurahOn}
                    onClick={() => {
                      setRepSurahOn(!repSurahOn);
                      if (!repSurahOn) showToast("تكرار السورة كاملة مفعّل");
                    }}
                    className={`rounded-full border px-3 py-1 text-[11.5px] font-bold ${
                      repSurahOn ? "border-[#D8B98A]/60 text-[#D8B98A]" : "border-[#2A2F3C] bg-[#1B1E27]"
                    }`}
                  >
                    تكرار السورة
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#8F95A6]">تكرار مقطع من آية</span>
                  <input
                    type="number"
                    min={1}
                    max={ayahCount || 1}
                    value={repFromIn}
                    onChange={(e) => setRepFromIn(e.target.value)}
                    aria-label="تكرار المقطع — من آية رقم"
                    className="w-[52px] rounded-[9px] border border-[#2A2F3C] bg-[#1B1E27] px-2 py-1 text-center text-[11.5px]"
                  />
                  <span className="text-[11px] text-[#8F95A6]">إلى</span>
                  <input
                    type="number"
                    min={1}
                    max={ayahCount || 1}
                    value={repToIn}
                    onChange={(e) => setRepToIn(e.target.value)}
                    aria-label="تكرار المقطع — إلى آية رقم"
                    className="w-[52px] rounded-[9px] border border-[#2A2F3C] bg-[#1B1E27] px-2 py-1 text-center text-[11.5px]"
                  />
                  {[3, 5].map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`تكرار المقطع المحدد ${toAr(c)} مرات`}
                      onClick={() => {
                        const from = Math.max(1, Math.min(ayahCount || 1, Number(repFromIn) || 1));
                        const to = Math.max(from, Math.min(ayahCount || 1, Number(repToIn) || from));
                        setRepAyahLeft(null);
                        const nr = { from, to, left: c };
                        repRangeRef.current = nr;
                        setRepRange(nr);
                        if (ayahMode) startAyah(from - 1, true);
                        showToast(`تكرار الآيات ${toAr(from)} – ${toAr(to)} — ${toAr(c)} مرات`);
                      }}
                      className="rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3 py-1 text-[11.5px] font-bold"
                    >
                      ×{toAr(c)}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label="تكرار المقطع المحدد بلا نهاية"
                    onClick={() => {
                      const from = Math.max(1, Math.min(ayahCount || 1, Number(repFromIn) || 1));
                      const to = Math.max(from, Math.min(ayahCount || 1, Number(repToIn) || from));
                      setRepAyahLeft(null);
                      const nr = { from, to, left: Infinity };
                      repRangeRef.current = nr;
                      setRepRange(nr);
                      if (ayahMode) startAyah(from - 1, true);
                      showToast(`تكرار الآيات ${toAr(from)} – ${toAr(to)} بلا نهاية`);
                    }}
                    className="rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3 py-1 text-[11.5px] font-bold"
                  >
                    ×∞
                  </button>
                </div>

                {/* Speed + sleep */}
                <div className="grid grid-cols-2">
                  <div>
                    <p className="text-[11px] font-bold text-[#C9CEDC]">سرعة التشغيل</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="سرعة التشغيل">
                      {[0.5, 0.75, 1, 1.25, 1.5, 2].map((r) => (
                        <button
                          key={r}
                          type="button"
                          aria-label={`سرعة التشغيل ${toAr(String(r))}`}
                          aria-pressed={playbackRate === r}
                          onClick={() => setPrefMut.mutate({ key: "player:rate", value: String(r) })}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            playbackRate === r
                              ? "bg-[#D8B98A] text-[#221806]"
                              : "border border-[#2A2F3C] bg-[#1B1E27]"
                          }`}
                        >
                          <span dir="ltr">{toAr(String(r))}×</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-[#C9CEDC]">
                      مؤقّت النوم
                      {sleepLeft !== null
                        ? ` · يتبقّى ${fmtTime(sleepLeft)}`
                        : sleepEndOfSurah
                          ? " · عند نهاية السورة"
                          : ""}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="مؤقّت النوم">
                      {[5, 10, 15, 30, 45, 60].map((m) => (
                        <button
                          key={m}
                          type="button"
                          aria-label={`إيقاف التشغيل بعد ${toAr(m)} دقيقة`}
                          onClick={() => setSleepMinutes(m)}
                          className="rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-2.5 py-1 text-[11px] font-bold"
                        >
                          {toAr(m)}د
                        </button>
                      ))}
                      <button
                        type="button"
                        aria-label="إيقاف التشغيل عند نهاية السورة"
                        aria-pressed={sleepEndOfSurah}
                        onClick={setSleepToSurahEnd}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          sleepEndOfSurah ? "bg-[#D8B98A] text-[#221806]" : "border border-[#2A2F3C] bg-[#1B1E27]"
                        }`}
                      >
                        نهاية السورة
                      </button>
                      {(sleepLeft !== null || sleepEndOfSurah) && (
                        <button
                          type="button"
                          aria-label="إلغاء مؤقّت النوم"
                          onClick={() => setSleepMinutes(null)}
                          className="rounded-full border border-[#7A3B3B] px-2.5 py-1 text-[11px] font-bold text-[#F0B4B4]"
                        >
                          إلغاء
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Hifz + bookmark + font size */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#C9CEDC]">وضع الحفظ:</span>
                  {(
                    [
                      ["off", "إظهار الكل"],
                      ["first", "أول حرف فقط"],
                      ["hidden", "إخفاء الكل"],
                    ] as const
                  ).map(([m, label]) => (
                    <button
                      key={m}
                      type="button"
                      aria-label={`وضع الحفظ — ${label}`}
                      aria-pressed={hifzMode === m}
                      onClick={() => setHifzMode(m)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        hifzMode === m ? "bg-[#D8B98A] text-[#221806]" : "border border-[#2A2F3C] bg-[#1B1E27]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label={
                      curVerse && getPref(`bm:ayah:${curSurahKey}:${curVerse.num}`, false)
                        ? `إزالة الإشارة المرجعية عن الآية ${toAr(curVerse.num)}`
                        : `وضع إشارة مرجعية على الآية ${toAr(curVerse?.num ?? 1)}`
                    }
                    aria-pressed={curVerse ? getPref(`bm:ayah:${curSurahKey}:${curVerse.num}`, false) : false}
                    onClick={() => {
                      if (!curVerse) return;
                      const k = `bm:ayah:${curSurahKey}:${curVerse.num}`;
                      const cur = getPref(k, false);
                      togglePref(k, cur);
                      showToast(cur ? "أُزيلت الإشارة المرجعية" : "حُفظت إشارة مرجعية — تجدها في قوائم التشغيل");
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-2.5 py-1 text-[11px] font-bold"
                  >
                    <BookmarkIcon
                      filled={curVerse ? getPref(`bm:ayah:${curSurahKey}:${curVerse.num}`, false) : false}
                    />
                    إشارة للآية
                  </button>
                  <span className="text-[11px] font-bold text-[#C9CEDC]">حجم الخط:</span>
                  {["صغير", "متوسط", "كبير"].map((label, i) => (
                    <button
                      key={label}
                      type="button"
                      aria-label={`حجم خط القراءة — ${label}`}
                      aria-pressed={fontSizeIdx === i}
                      onClick={() => setPrefMut.mutate({ key: "setting:fontSize", value: String(i) })}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        fontSizeIdx === i ? "bg-[#D8B98A] text-[#221806]" : "border border-[#2A2F3C] bg-[#1B1E27]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </section>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>

        ) : qsearchOpen ? (
          /* ================= QURAN TEXT SEARCH (Phase 17) =================
             Searches surah names and the verses' own text (Quran.com
             search API; on any gap, a sweep over all 114 surah texts
             via the app's loader) and opens the player or the tafsir
             at the found ayah. Phase 29: honest empty vs error
             states — see runQuranSearch's root-cause note. */
          <main className="anim-screen no-scrollbar flex-1 overflow-y-auto px-5 pt-safe" aria-label="البحث في القرآن">
            <div className="pb-6 pt-3">
              <div className="relative flex items-center justify-between">
                <button
                  type="button"
                  aria-label="إغلاق البحث في القرآن"
                  onClick={() => setQsearchOpen(false)}
                  className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                >
                  <BackIcon />
                </button>
                <h1 className="min-w-0 flex-1 text-[17px] font-bold leading-snug">البحث في القرآن</h1>
                <span className="h-[34px] w-[34px]" aria-hidden />
              </div>
              <div className="mt-4 flex items-center gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[14px] border border-[#242833] bg-[#14161D] px-3 py-[11px]">
                  <span className="shrink-0 text-[#8F95A6]">
                    <SearchIcon size={18} />
                  </span>
                  <input
                    type="search"
                    value={qsearchQuery}
                    onChange={(e) => setQsearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void runQuranSearch();
                    }}
                    placeholder="ابحث بكلمات من الآية…"
                    aria-label="نص البحث في آيات القرآن"
                    className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[#F5F0E6] placeholder:text-[#8F95A6] focus:outline-none"
                  />
                  {qsearchQuery && (
                    <button
                      type="button"
                      aria-label="مسح نص البحث"
                      onClick={() => setQsearchQuery("")}
                      className="ctrl-fixed relative flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full bg-[#1B1E27] text-[#8F95A6]"
                    >
                      <ClearIcon />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="تنفيذ البحث في القرآن"
                  disabled={qsearchState === "busy"}
                  onClick={() => void runQuranSearch()}
                  className="shrink-0 rounded-full bg-[#D8B98A] px-4 py-2.5 text-[12.5px] font-bold text-[#221806] disabled:opacity-50"
                >
                  بحث
                </button>
              </div>
              {qsearchState === "busy" ? (
                <div aria-label="جارٍ البحث" className="mt-5 space-y-2.5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="rounded-[14px] border border-[#242833] bg-[#14161D] p-3.5">
                      <div className="h-[11px] w-2/5 animate-pulse rounded bg-[#232833]" />
                      <div className="mt-2 h-[11px] w-full animate-pulse rounded bg-[#232833]" />
                      <div className="mt-2 h-[11px] w-3/4 animate-pulse rounded bg-[#232833]" />
                    </div>
                  ))}
                </div>
              ) : qsearchState === "error" ? (
                <div className="mt-6 rounded-[14px] border border-[#242833] bg-[#14161D] px-4 py-8 text-center">
                  <p className="text-[14px] font-bold">تعذّر إكمال البحث</p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#8F95A6]">
                    {qsearchError ?? "حدث خطأ غير متوقع أثناء البحث. حاول مجدداً."}
                  </p>
                  <button
                    type="button"
                    aria-label="إعادة محاولة البحث في القرآن"
                    onClick={() => void runQuranSearch()}
                    className="mt-4 rounded-full bg-[#D8B98A] px-5 py-2 text-[12.5px] font-bold text-[#221806]"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : qsearchState === "empty" ? (
                <div className="mt-6 rounded-[14px] border border-[#242833] bg-[#14161D] px-4 py-8 text-center">
                  <p className="text-[14px] font-bold">لا توجد نتائج مطابقة</p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#8F95A6]">
                    بحثنا في أسماء السور وفي نصوص الآيات كلها ولم نجد «{qsearchQuery.trim()}» — جرّب كلمات من نص الآية نفسها، أو اسم السورة كما هو مكتوب في المصحف.
                  </p>
                </div>
              ) : qsearchState === "ready" ? (
                <div className="mt-4 space-y-2.5">
                  <p className="text-[11px] text-[#8F95A6]">{toAr(qsearchResults.length)} نتيجة</p>
                  {qsearchResults.map((r, i) => (
                    <article
                      key={`${r.surah}:${r.ayah}:${i}`}
                      className="cv-auto rounded-[14px] border border-[#242833] bg-[#14161D] p-3.5"
                    >
                      <p className="text-[11px] font-bold text-[#D8B98A]">
                        سورة {SURAH_NAMES[r.surah] ?? r.surah} · الآية {toAr(r.ayah)}
                      </p>
                      <p className="font-quran mt-1.5 line-clamp-3 text-[15px] leading-[1.95] text-[#E9ECF3]">
                        {r.snippet}
                      </p>
                      <div className="mt-2.5 flex gap-2">
                        <button
                          type="button"
                          aria-label={`تشغيل سورة ${SURAH_NAMES[r.surah] ?? r.surah} من الآية ${toAr(r.ayah)}`}
                          onClick={() => playSearchResult(r.surah, r.ayah)}
                          className="inline-flex items-center gap-1.5 play-btn rounded-full px-3.5 py-1.5 text-[11.5px] font-bold"
                        >
                          <PlayIcon size={10} />
                          تشغيل من هنا
                        </button>
                        <button
                          type="button"
                          aria-label={`تفسير سورة ${SURAH_NAMES[r.surah] ?? r.surah} الآية ${toAr(r.ayah)}`}
                          onClick={() => {
                            setQsearchOpen(false);
                            openTafsir(r.surah, r.ayah);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3.5 py-1.5 text-[11.5px] font-bold"
                        >
                          <BookIcon />
                          التفسير
                        </button>
                        <button
                          type="button"
                          aria-label={`إضافة سورة ${SURAH_NAMES[r.surah] ?? r.surah} بصوت ${favReciterName} إلى قائمة تشغيل`}
                          onClick={() => setPlPicker({ s: r.surah, r: favReciterName })}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3.5 py-1.5 text-[11.5px] font-bold"
                        >
                          <ListPlusIcon />
                          إضافة لقائمة
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-center text-[11.5px] leading-relaxed text-[#8F95A6]">
                  ابحث في نص آيات القرآن كله — النتائج من Quran.com، والضغط على نتيجة يفتح المشغّل أو التفسير عند تلك الآية.
                </p>
              )}
            </div>
          </main>
        ) : storyPage && storyTale ? (
          /* ================= STORY TALE (Phase 12) =================
             A narrated tale, not a recitation: Doré cover, a storyteller
             description, episode list, and a reading view whose spoken
             paragraph is highlighted gold by the speech engine. */
          <main className="anim-rise no-scrollbar flex-1 overflow-y-auto px-5 pt-safe" aria-label={`قصة ${storyPage.title}`}>
            <div className="pb-6 pt-3">
              {/* Top bar */}
              <div className="relative flex items-center justify-between">
                <button
                  type="button"
                  aria-label={storyEpView !== null ? "رجوع إلى حلقات القصة" : "إغلاق صفحة القصة"}
                  onClick={() => {
                    if (storyEpView !== null) setStoryEpView(null);
                    else setStoryPageId(null);
                  }}
                  className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                >
                  <BackIcon />
                </button>
                <h1 className="min-w-0 flex-1 clamp-2 text-[17px] font-bold leading-snug">
                  {storyPage.title}
                </h1>
                <span className="h-[34px] w-[34px]" aria-hidden />
              </div>

              {storyEpView === null ? (
                /* ----- Story overview: cover + tale + episodes ----- */
                <>
                  <div className="mt-4 h-[168px] overflow-hidden rounded-[14px] border border-[#273245]">
                    <StoryCover kind={storyPage.art} />
                  </div>
                  <p className="mt-4 text-[13px] leading-[2] text-[#D5D9E4]">{storyTale.desc}</p>
                  <p className="mt-2 rounded-[12px] border border-[#D8B98A]/25 bg-[#D8B98A]/[0.06] px-3 py-2 text-[11px] leading-relaxed text-[#C9B795]">
                    حكاية محكية مبسّطة بأسلوب الراوي، تُسمَع برواية صوتية مسجّلة بصوت رجلٍ هادئ عميق (صوت
                    مولّف رقمياً) — ليست نصاً قرآنياً ولا تلاوة.
                  </p>

                  <h2 className="mt-5 text-[15.5px] font-bold">
                    الحلقات · {toAr(storyTale.episodes.length)}
                  </h2>
                  <div className="mt-3 space-y-2.5">
                    {storyTale.episodes.map((ep, i) => {
                      const isNarrating =
                        narration?.storyId === storyPage.id && narration.ep === i;
                      const timing = STORY_AUDIO_TIMINGS[storyAudioKey(storyPage.id, i)];
                      return (
                        <div
                          key={i}
                          className="flex items-center gap-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-2.5"
                        >
                          <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[11px] bg-[#1E222C] text-[14px] font-bold text-[#E8EAF1]">
                            {toAr(i + 1)}
                          </span>
                          <button
                            type="button"
                            aria-label={`قراءة الحلقة ${toAr(i + 1)} من قصة ${storyPage.title} — ${ep.title}`}
                            onClick={() => openStoryEpisode(storyPage.id, i)}
                            className="min-w-0 flex-1 text-start"
                          >
                            <span className="block text-[13px] font-bold leading-snug">
                              الحلقة {toAr(i + 1)} — {ep.title}
                            </span>
                            <span className="block clamp-2 text-[10.5px] leading-snug text-[#8F95A6]">
                              {toAr(ep.paras.length)} فقرات ·{" "}
                              {timing
                                ? `مدة الرواية ${fmtTime(timing.duration)}`
                                : `نحو ${toAr(episodeMinutes(ep))} دقائق استماع`}
                              {isNarrating ? " · تُسمَع الآن" : ""}
                            </span>
                          </button>
                          <button
                            type="button"
                            aria-label={`استمع إلى الحلقة ${toAr(i + 1)} — ${ep.title}`}
                            onClick={() => listenToEpisode(storyPage.id, i)}
                            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center play-btn rounded-full transition-transform active:scale-95"
                          >
                            <PlayIcon size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                /* ----- Episode reading / listening view ----- */
                (() => {
                  const ep = storyTale.episodes[storyEpView];
                  if (!ep) return null;
                  const activeHere =
                    narration?.storyId === storyPage.id && narration.ep === storyEpView
                      ? narration
                      : null;
                  const storyPct =
                    activeHere && activeHere.dur > 0
                      ? Math.min(100, (activeHere.pos / activeHere.dur) * 100)
                      : 0;
                  return (
                    <>
                      <p className="mt-4 text-center text-[11.5px] text-[#8F95A6]">
                        الحلقة {toAr(storyEpView + 1)} من {toAr(storyTale.episodes.length)}
                      </p>
                      <h2 className="mt-1 text-center text-[19px] font-bold leading-snug">{ep.title}</h2>

                      {activeHere?.mode === "tts" && (
                        <p className="mt-3 rounded-[12px] border border-[#D8B98A]/25 bg-[#D8B98A]/[0.06] px-3 py-2.5 text-center text-[12px] leading-relaxed text-[#C9B795]">
                          تعذّر تشغيل الرواية الصوتية المسجّلة لهذه الحلقة، فتُروى الآن بنطق الجهاز — هذا
                          وضع احتياطي فقط.
                        </p>
                      )}

                      <div className="mt-4 space-y-2">
                        {ep.paras.map((p, i) => {
                          const isCurrent = activeHere?.para === i;
                          const seekable = activeHere?.mode === "audio";
                          return (
                            <p
                              key={i}
                              ref={(el) => {
                                paraRefs.current[i] = el;
                              }}
                              onClick={
                                seekable
                                  ? () => {
                                      const t =
                                        STORY_AUDIO_TIMINGS[storyAudioKey(storyPage.id, storyEpView)];
                                      if (t) seekStoryAudio(t.paras[i]?.start ?? 0);
                                    }
                                  : undefined
                              }
                              className={`rounded-[12px] border px-3.5 py-2.5 text-[14px] leading-[2.05] transition-colors duration-300 ${
                                seekable ? "cursor-pointer" : ""
                              } ${
                                isCurrent
                                  ? "border-[#D8B98A]/50 bg-[#D8B98A]/[0.12] text-[#F6F2E8]"
                                  : "border-transparent text-[#C9CEDC]"
                              }`}
                            >
                              {p}
                            </p>
                          );
                        })}
                      </div>

                      {activeHere ? (
                        <div className="mt-5 rounded-[14px] border border-[#242833] bg-[#14161D] p-3.5">
                          {activeHere.mode === "audio" && (
                            <>
                              {/* Progress — 0.3.1 (Saif): the main
                                  Quran player's own seek language,
                                  cloned exactly. The native range
                                  input is gone: the WebView drew it
                                  as a fat empty capsule with a tiny
                                  white dot wandering inside — «مجرد
                                  نقطه بيضه بتتحرك وسط بتاعه كبيره
                                  اوي», unlike every other player in
                                  the app. Now: one thin 5px lane
                                  (the .hit44 lane keeps a ≥44px
                                  touch target, same as the main
                                  player's), the heard part filled
                                  with the gold gradient growing from
                                  the right, a clear pale-gold knob
                                  with its gold halo, and the
                                  elapsed / total times on a row
                                  under the lane at its two ends —
                                  the main player's places — in
                                  bright Arabic-Indic numerals.
                                  Dragging seeks through the same
                                  seekStoryAudio as before. */}
                              <div>
                                <div
                                  ref={storySeekBarRef}
                                  role="slider"
                                  tabIndex={0}
                                  aria-label="شريط تقدّم الحلقة — اسحب أو اضغط للتنقل"
                                  aria-valuemin={0}
                                  aria-valuemax={Math.max(1, Math.round(activeHere.dur))}
                                  aria-valuenow={Math.floor(activeHere.pos)}
                                  aria-valuetext={`${fmtTimePadded(Math.floor(activeHere.pos))} من ${fmtTimePadded(Math.floor(activeHere.dur))}`}
                                  onKeyDown={(e) => {
                                    if (e.key === "ArrowLeft") {
                                      e.preventDefault();
                                      skipStoryAudio(5);
                                    }
                                    if (e.key === "ArrowRight") {
                                      e.preventDefault();
                                      skipStoryAudio(-5);
                                    }
                                  }}
                                  onPointerDown={(e) => {
                                    storySeekingRef.current = true;
                                    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                                    storySeekFromClientX(e.clientX);
                                  }}
                                  onPointerMove={(e) => {
                                    if (storySeekingRef.current) storySeekFromClientX(e.clientX);
                                  }}
                                  onPointerUp={() => {
                                    storySeekingRef.current = false;
                                  }}
                                  onPointerCancel={() => {
                                    storySeekingRef.current = false;
                                  }}
                                  className="hit44 relative flex h-[20px] cursor-pointer touch-none items-center"
                                >
                                  <div className="relative h-[5px] w-full rounded-full bg-[#262B36]">
                                    <div
                                      className="absolute inset-y-0 right-0 rounded-full bg-[linear-gradient(90deg,#B8935A,#D8B98A)]"
                                      style={{ width: `${storyPct}%` }}
                                    />
                                    <span
                                      aria-hidden
                                      className="absolute top-1/2 h-[13px] w-[13px] -translate-y-1/2 translate-x-1/2 rounded-full bg-[#F3DFAE] shadow-[0_0_0_4px_rgba(216,185,138,0.25)]"
                                      style={{ right: `${storyPct}%` }}
                                    />
                                  </div>
                                </div>
                                <div className="mt-1 flex items-center justify-between text-[11.5px]">
                                  <span className="font-bold text-[#EDE7D7]">
                                    {fmtTimePadded(Math.floor(activeHere.pos))}
                                  </span>
                                  <span className="text-[#C9CEDC]">
                                    {fmtTimePadded(Math.floor(activeHere.dur))}
                                  </span>
                                </div>
                              </div>
                              {/* ±10s — 0.3.1: no longer two
                                  full-width capsules dwarfing the
                                  transport row; compact centred
                                  pills in the transport family's
                                  own weight, same actions. */}
                              <div className="mt-2.5 flex items-center justify-center gap-2">
                                <button
                                  type="button"
                                  aria-label="ترجيع ١٠ ثوانٍ"
                                  onClick={() => skipStoryAudio(-10)}
                                  className="rounded-full border border-[#242833] bg-[#1B1E27]/60 px-4 py-1.5 text-[11.5px] font-bold text-[#C9CEDC] transition-transform active:scale-95"
                                >
                                  ترجيع <span dir="ltr">-10</span> ثوانٍ
                                </button>
                                <button
                                  type="button"
                                  aria-label="تقديم ١٠ ثوانٍ"
                                  onClick={() => skipStoryAudio(10)}
                                  className="rounded-full border border-[#242833] bg-[#1B1E27]/60 px-4 py-1.5 text-[11.5px] font-bold text-[#C9CEDC] transition-transform active:scale-95"
                                >
                                  تقديم <span dir="ltr">+10</span> ثوانٍ
                                </button>
                              </div>
                            </>
                          )}
                          <div className="mt-3 flex items-center justify-center gap-2.5">
                            <button
                              type="button"
                              aria-label="الحلقة السابقة"
                              disabled={activeHere.ep === 0}
                              onClick={() => stepEpisode(-1)}
                              className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8] transition-transform active:scale-95 disabled:opacity-40"
                            >
                              <PrevIcon />
                            </button>
                            <button
                              type="button"
                              aria-label="الفقرة السابقة"
                              onClick={() => stepPara(-1)}
                              className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8] transition-transform active:scale-95"
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                                <path d="M4.5 6v12l8-6zM12.5 6v12l8-6z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              aria-label={activeHere.status === "speaking" ? "إيقاف التشغيل مؤقتاً" : "استئناف التشغيل"}
                              aria-pressed={activeHere.status === "speaking"}
                              onClick={toggleNarrationPause}
                              className="flex h-[48px] w-[48px] items-center justify-center play-btn rounded-full transition-transform active:scale-95"
                            >
                              {activeHere.status === "speaking" ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
                            </button>
                            <button
                              type="button"
                              aria-label="الفقرة التالية"
                              onClick={() => stepPara(1)}
                              className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8] transition-transform active:scale-95"
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                                <path d="M19.5 6v12L11.5 12zM11.5 6v12L3.5 12z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              aria-label="الحلقة التالية"
                              disabled={activeHere.ep >= storyTale.episodes.length - 1}
                              onClick={() => stepEpisode(1)}
                              className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8] transition-transform active:scale-95 disabled:opacity-40"
                            >
                              <NextIcon />
                            </button>
                            <button
                              type="button"
                              aria-label="إيقاف الحكاية بالكامل"
                              onClick={stopNarration}
                              className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8] transition-transform active:scale-95"
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                                <rect x="5" y="5" width="14" height="14" rx="2.5" />
                              </svg>
                            </button>
                          </div>
                          <div className="mt-3 flex items-center justify-center gap-2" role="group" aria-label="سرعة التشغيل">
                            <span className="text-[11px] text-[#8F95A6]">السرعة</span>
                            {[0.9, 1, 1.1].map((r) => (
                              <button
                                key={r}
                                type="button"
                                aria-label={`سرعة التشغيل ${toAr(String(r))}`}
                                aria-pressed={activeHere.rate === r}
                                onClick={() => setNarrationRate(r)}
                                className={`rounded-full px-3 py-1 text-[11.5px] font-bold ${
                                  activeHere.rate === r
                                    ? "bg-[#D8B98A] text-[#221806]"
                                    : "border border-[#242833] bg-[#1B1E27] text-[#C9CEDC]"
                                }`}
                              >
                                {toAr(String(r))}
                              </button>
                            ))}
                          </div>
                          <p className="mt-2.5 text-center text-[10.5px] text-[#8F95A6]">
                            فقرة {toAr(activeHere.para + 1)} من {toAr(ep.paras.length)} ·{" "}
                            {activeHere.status === "speaking" ? "تُسمَع الآن" : "إيقاف مؤقت"} ·{" "}
                            {activeHere.mode === "audio" ? "رواية صوتية مسجّلة" : "نطق الجهاز — وضع احتياطي"}
                          </p>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`استمع إلى الحكاية — الحلقة ${toAr(storyEpView + 1)} من قصة ${storyPage.title}`}
                          onClick={() => listenToEpisode(storyPage.id, storyEpView)}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full play-btn px-6 py-3 text-[14px] font-bold transition-transform active:scale-[0.98]"
                        >
                          <PlayIcon size={13} />
                          استمع للحكاية
                        </button>
                      )}

                      {/* Episode prev / next */}
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          aria-label="الحلقة السابقة"
                          disabled={storyEpView === 0}
                          onClick={() => setStoryEpView(storyEpView - 1)}
                          className="rounded-full border border-[#242833] bg-[#1B1E27] px-4 py-2 text-[12px] font-bold text-[#F4F5F8] disabled:opacity-40"
                        >
                          الحلقة السابقة
                        </button>
                        <button
                          type="button"
                          aria-label="الحلقة التالية"
                          disabled={storyEpView >= storyTale.episodes.length - 1}
                          onClick={() => setStoryEpView(storyEpView + 1)}
                          className="rounded-full border border-[#242833] bg-[#1B1E27] px-4 py-2 text-[12px] font-bold text-[#F4F5F8] disabled:opacity-40"
                        >
                          الحلقة التالية
                        </button>
                      </div>
                    </>
                  );
                })()
              )}
            </div>
          </main>
        ) : utility ? (
          /* ================= Phase 32: KHATMA · PRAYER · AZKAR · TASBIH ================= */
          utility === "khatma" ? (
            <main className="anim-screen no-scrollbar flex-1 overflow-y-auto px-5 pt-safe" aria-label="خطة الختمة">
              <div className="pb-6 pt-3">
                <div className="relative flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="رجوع"
                    onClick={() => setUtility(null)}
                    className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                  >
                    <BackIcon />
                  </button>
                  <h1 className="min-w-0 flex-1 text-[17px] font-bold leading-snug">خطة الختمة</h1>
                  <span className="w-[34px]" aria-hidden />
                </div>

                {!khatmaPlan ? (
                  <>
                    <p className="mt-4 text-center text-[12.5px] leading-relaxed text-[#A9B0C0]">
                      اختر مدة الختمة، ويُقسَّم المصحف كاملاً ({toAr(KHATMA_TOTAL_AYAT)} آية) على أيام
                      خطتك بالتساوي — وردك كل يوم جزء متصل من المصحف تستمع إليه بصوت قارئك المفضل،
                      ويُحتسب يومك بمجرد بدء الاستماع.
                    </p>
                    <div className="mt-4 space-y-2.5">
                      {[30, 60, 90].map((d) => {
                        const per = Math.round(KHATMA_TOTAL_AYAT / d);
                        return (
                          <button
                            key={d}
                            type="button"
                            aria-label={`بدء خطة ختمة في ${toAr(d)} يوم — نحو ${toAr(per)} آية يومياً`}
                            onClick={() => saveKhatma({ d, s: dayKeyOf(), done: [] })}
                            className="flex w-full items-center gap-3 rounded-[14px] border border-[#242833] bg-[#14161D] px-4 py-3.5 text-start transition-transform active:scale-[0.99]"
                          >
                            <span className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-[#D8B98A]/15 text-[#D8B98A]">
                              <BookIcon size={18} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[14.5px] font-bold">ختمة في {toAr(d)} يوم</span>
                              <span className="block text-[11px] text-[#8F95A6]">
                                نحو {toAr(per)} آية استماعاً كل يوم
                              </span>
                            </span>
                            <span className="shrink-0 text-[#8F95A6]">
                              <ChevronIcon />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-4 text-center text-[10.5px] leading-relaxed text-[#5C6274]">
                      تبدأ الخطة من اليوم، وتقدّمك محفوظ ويظهر هنا يوماً بيوم.
                    </p>
                  </>
                ) : (
                  <>
                    {/* Progress summary */}
                    <section aria-label="تقدم الختمة" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                      <div className="flex items-end justify-between">
                        <div>
                          <p className="text-[11px] text-[#8F95A6]">ختمة {toAr(khatmaPlan.d)} يوم</p>
                          <p className="mt-0.5 text-[19px] font-bold leading-tight">
                            أتممت {toAr(khatmaPlan.done.length)} من {toAr(khatmaPlan.d)} يوم
                          </p>
                        </div>
                        <span className="text-[12px] font-bold text-[#D8B98A]">
                          {toAr(Math.round((khatmaPlan.done.length / khatmaPlan.d) * 100))}٪
                        </span>
                      </div>
                      <div
                        className="mt-3 h-[5px] overflow-hidden rounded-full bg-[#262B36]"
                        role="progressbar"
                        aria-label="تقدم خطة الختمة"
                        aria-valuenow={Math.round((khatmaPlan.done.length / khatmaPlan.d) * 100)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="h-full rounded-full bg-[#D8B98A] transition-[width] duration-500"
                          style={{ width: `${(khatmaPlan.done.length / khatmaPlan.d) * 100}%` }}
                        />
                      </div>
                      <p className="mt-2 text-[11px] text-[#8F95A6]">
                        {khatmaPlan.done.length >= khatmaPlan.d
                          ? "تقبّل الله — أتممت الختمة كاملة"
                          : khatmaTodayIdx >= 0 && khatmaTodayIdx < khatmaPlan.d
                            ? `أنت في اليوم ${toAr(khatmaTodayIdx + 1)} من الخطة`
                            : "انتهت مدة الخطة — أكمل ما فاتك من القائمة بالأسفل"}
                      </p>
                    </section>

                    {/* Today's wird */}
                    {khatmaTodayIdx >= 0 && khatmaTodayIdx < khatmaPlan.d && (
                      <section aria-label="ورد اليوم" className="mt-3 rounded-[14px] border border-[#D8B98A]/40 bg-[#14161D] p-4">
                        <div className="flex items-center justify-between">
                          <h2 className="text-[13px] font-bold text-[#D8B98A]">
                            ورد اليوم — اليوم {toAr(khatmaTodayIdx + 1)}
                          </h2>
                          {khatmaDoneSet.has(khatmaTodayIdx) && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#D8B98A] px-2 py-[3px] text-[9.5px] font-bold text-[#221806]">
                              <CheckIcon size={10} /> تم بحمد الله
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-[14.5px] font-bold leading-relaxed">
                          {khatmaRangeLabel(khatmaPortion(khatmaPlan.d, khatmaTodayIdx))}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8F95A6]">
                          {toAr(khatmaPortion(khatmaPlan.d, khatmaTodayIdx).count)} آية · بصوت {favReciterName}
                        </p>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            aria-label={`استمع لورد اليوم — ${khatmaRangeLabel(khatmaPortion(khatmaPlan.d, khatmaTodayIdx))} بصوت ${favReciterName}`}
                            onClick={playKhatmaWird}
                            className="play-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-[12.5px] font-bold transition-transform active:scale-[0.98]"
                          >
                            <PlayIcon size={12} />
                            استمع لورد اليوم
                          </button>
                          <button
                            type="button"
                            aria-label={
                              khatmaDoneSet.has(khatmaTodayIdx)
                                ? "إلغاء إتمام ورد اليوم"
                                : "وضع علامة إتمام على ورد اليوم دون استماع"
                            }
                            aria-pressed={khatmaDoneSet.has(khatmaTodayIdx)}
                            onClick={() => toggleKhatmaDay(khatmaTodayIdx, !khatmaDoneSet.has(khatmaTodayIdx))}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2.5 text-[12.5px] font-bold transition-transform active:scale-[0.98] ${
                              khatmaDoneSet.has(khatmaTodayIdx)
                                ? "border-[#D8B98A]/60 bg-[#D8B98A]/15 text-[#D8B98A]"
                                : "border-[#2A2F3C] bg-[#1B1E27] text-[#F4F5F8]"
                            }`}
                          >
                            <CheckIcon size={13} />
                            أتممته
                          </button>
                        </div>
                      </section>
                    )}

                    {/* Day by day */}
                    <section aria-label="أيام الخطة يوماً بيوم" className="mt-4">
                      <h2 className="mb-2 text-[13.5px] font-bold">يوم بيوم</h2>
                      <div className="space-y-1.5">
                        {Array.from({ length: khatmaPlan.d }, (_, i) => {
                          const p = khatmaPortion(khatmaPlan.d, i);
                          const done = khatmaDoneSet.has(i);
                          const isToday = i === khatmaTodayIdx;
                          return (
                            <div
                              key={i}
                              className={`flex items-center gap-2.5 rounded-[14px] border px-3 py-2 ${
                                isToday
                                  ? "border-[#D8B98A]/50 bg-[#14161D]"
                                  : "border-[#242833] bg-[#14161D]/60"
                              }`}
                            >
                              <span
                                className={`flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                                  done
                                    ? "bg-[#D8B98A] text-[#221806]"
                                    : isToday
                                      ? "play-btn"
                                      : "bg-[#1B1E27] text-[#8F95A6]"
                                }`}
                              >
                                {done ? <CheckIcon size={13} /> : toAr(i + 1)}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block clamp-2 text-[11.5px] font-medium leading-snug">
                                  {khatmaRangeLabel(p)}
                                </span>
                                <span className="block text-[9.5px] text-[#8F95A6]">
                                  {toAr(p.count)} آية{isToday ? " · ورد اليوم" : ""}
                                </span>
                              </span>
                              <button
                                type="button"
                                aria-label={
                                  done
                                    ? `إلغاء إتمام اليوم ${toAr(i + 1)}`
                                    : `وضع علامة إتمام على اليوم ${toAr(i + 1)}`
                                }
                                aria-pressed={done}
                                onClick={() => toggleKhatmaDay(i, !done)}
                                className={`shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-bold ${
                                  done
                                    ? "border-[#D8B98A]/50 text-[#D8B98A]"
                                    : "border-[#2A2F3C] text-[#C9CEDC]"
                                }`}
                              >
                                {done ? "تم" : "إتمام"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* Cancel plan */}
                    <div className="mt-5">
                      {khatmaConfirmCancel ? (
                        <div className="flex items-center gap-2 rounded-[14px] border border-[#E5534B]/40 bg-[#14161D] px-3 py-2.5">
                          <p className="min-w-0 flex-1 text-[11.5px] font-medium">إلغاء الخطة وحذف تقدّمها؟</p>
                          <button
                            type="button"
                            aria-label="تأكيد إلغاء خطة الختمة"
                            onClick={() => {
                              saveKhatma(null);
                              setKhatmaConfirmCancel(false);
                            }}
                            className="shrink-0 rounded-full bg-[#E5534B] px-3 py-1.5 text-[11px] font-bold text-white"
                          >
                            إلغاء الخطة
                          </button>
                          <button
                            type="button"
                            aria-label="تراجع عن إلغاء الخطة"
                            onClick={() => setKhatmaConfirmCancel(false)}
                            className="shrink-0 rounded-full border border-[#2A2F3C] px-3 py-1.5 text-[11px] font-bold"
                          >
                            تراجع
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label="إلغاء خطة الختمة"
                          onClick={() => setKhatmaConfirmCancel(true)}
                          className="w-full rounded-full border border-[#242833] py-2.5 text-[12px] font-bold text-[#8F95A6]"
                        >
                          إلغاء الخطة
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </main>
          ) : utility === "prayer" ? (
            <main className="anim-screen no-scrollbar flex-1 overflow-y-auto px-5 pt-safe" aria-label="مواعيد الصلاة">
              <div className="pb-6 pt-3">
                <div className="relative flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="رجوع"
                    onClick={() => setUtility(null)}
                    className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                  >
                    <BackIcon />
                  </button>
                  <h1 className="min-w-0 flex-1 text-[17px] font-bold leading-snug">مواعيد الصلاة</h1>
                  <span className="w-[34px]" aria-hidden />
                </div>
                <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-[#8F95A6]">
                  <span className="text-[#D8B98A]">
                    <PinIcon size={13} />
                  </span>
                  {prayerLoc.label}
                  {prayerDay?.hijri ? ` · ${prayerDay.hijri}` : ""}
                </p>

                {prayerQuery.isLoading ? (
                  <p role="status" className="mt-8 text-center text-[12.5px] text-[#8F95A6]">
                    جارٍ تحميل مواعيد اليوم…
                  </p>
                ) : prayerQuery.isError || !prayerDay ? (
                  <div className="mt-8 text-center">
                    <p role="alert" className="text-[12.5px] text-[#E79A9A]">
                      تعذّر تحميل المواعيد — تحقق من الاتصال
                    </p>
                    <button
                      type="button"
                      aria-label="إعادة محاولة تحميل مواعيد الصلاة"
                      onClick={() => void prayerQuery.refetch()}
                      className="mt-3 rounded-full border border-[#D8B98A]/50 px-4 py-2 text-[12px] font-bold text-[#D8B98A]"
                    >
                      إعادة المحاولة
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Next prayer hero */}
                    {nextPrayer && (
                      <section aria-label="الصلاة التالية" className="mt-4 rounded-[14px] border border-[#D8B98A]/40 bg-[#14161D] p-4 text-center">
                        <p className="text-[11px] font-medium text-[#8F95A6]">
                          الصلاة التالية{nextPrayer.tomorrow ? " — غداً" : ""}
                        </p>
                        <p className="mt-1 text-[26px] font-bold leading-tight">
                          {nextPrayer.name}{" "}
                          <span className="text-[#D8B98A]">{fmtClock(nextPrayer.time)}</span>
                        </p>
                        <p className="mt-1 text-[12px] text-[#A9B0C0]">
                          يتبقّى{" "}
                          <CountdownTo ts={nextPrayer.ts} className="font-bold text-[#F4F5F8]" />
                        </p>
                      </section>
                    )}

                    {/* All times */}
                    <section aria-label="مواعيد اليوم" className="mt-3 overflow-hidden rounded-[14px] border border-[#242833] bg-[#14161D]">
                      {prayerDay.times.map((t) => {
                        const isNext = nextPrayer && !nextPrayer.tomorrow && t.key === nextPrayer.key;
                        const passed = !isNext && t.ts <= nowMin;
                        return (
                          <div
                            key={t.key}
                            className={`flex items-center justify-between px-4 py-3 ${
                              isNext ? "bg-[#D8B98A]/10" : ""
                            } ${passed ? "opacity-45" : ""}`}
                          >
                            <span className="flex items-center gap-2 text-[13.5px] font-bold">
                              {t.name}
                              {isNext && (
                                <span className="rounded-full bg-[#D8B98A] px-2 py-[2px] text-[9px] font-bold text-[#221806]">
                                  التالية
                                </span>
                              )}
                            </span>
                            <span className={`text-[13.5px] font-bold ${isNext ? "text-[#D8B98A]" : ""}`}>
                              {fmtClock(t.time)}
                            </span>
                          </div>
                        );
                      })}
                    </section>

                  </>
                )}

                {/* Alert toggle + location — always available: they
                    are saved preferences, independent of today's
                    fetch succeeding. */}
                    <section aria-label="تنبيه قبل الصلاة" className="mt-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#D8B98A]/15 text-[#D8B98A]">
                          <BellIcon size={17} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-bold">نبّهني قبل كل صلاة بـ٥ دقائق</p>
                          <p className="text-[10.5px] leading-relaxed text-[#8F95A6]">
                            إشعار خفيف يوصلك قبل الصلاة — عمره ما بيكون صوت أذان.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={prayerAlert5}
                          onToggle={togglePrayerAlert}
                          label="تنبيه قبل كل صلاة بخمس دقائق"
                        />
                      </div>
                      {prayerAlert5 && (
                        <>
                          <p role="status" className="mt-2.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            {notifPerm === "denied"
                              ? "إشعارات المتصفح محظورة حالياً من إعدادات المتصفح — في نسخة التطبيق على الهاتف سيصلك التنبيه حتى والتطبيق مغلق."
                              : "في المتصفح يصلك التنبيه والتطبيق مفتوح؛ وفي نسخة التطبيق على الهاتف يصلك حتى والتطبيق مغلق تماماً."}
                          </p>
                          {/* 0.3.1 (Saif): the alert's sound — a soft,
                              gentle tone by default (his ask), or
                              fully silent. Saved as prayer:alertSound
                              and carried to the shell on the bridge
                              prayer schedule (sound field). */}
                          <div className="mt-3.5 border-t border-[#242833] pt-3.5">
                            <p className="text-[12.5px] font-medium">صوت التنبيه قبل الصلاة</p>
                            <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                              «ناعم وهادئ» نغمة خفيفة قصيرة بترن مع الإشعار في نسخة الهاتف، و«بدون صوت» بيرجع الإشعار الصامت زي ما كان.
                            </p>
                            <div className="mt-2.5 flex gap-2" role="group" aria-label="صوت التنبيه قبل الصلاة">
                              {(
                                [
                                  { id: "soft", label: "ناعم وهادئ" },
                                  { id: "silent", label: "بدون صوت" },
                                ] as const
                              ).map((o) => (
                                <button
                                  key={o.id}
                                  type="button"
                                  aria-label={`صوت التنبيه قبل الصلاة — ${o.label}`}
                                  aria-pressed={prayerAlertSound === o.id}
                                  onClick={() => setPrefMut.mutate({ key: "prayer:alertSound", value: o.id })}
                                  className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                                    prayerAlertSound === o.id
                                      ? "bg-[#D8B98A] text-[#221806]"
                                      : "border border-[#242833] bg-[#1B1E27]"
                                  }`}
                                >
                                  {o.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                      {/* Phase 42: Friday Al-Kahf reminder — same
                          card, same unified switch. On by default;
                          the tap opens the surah paused, ready. */}
                      <div className="mt-3.5 flex items-center gap-3 border-t border-[#242833] pt-3.5">
                        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#D8B98A]/15 text-[#D8B98A]">
                          <BookIcon size={17} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-bold">تذكير سورة الكهف يوم الجمعة</p>
                          <p className="text-[10.5px] leading-relaxed text-[#8F95A6]">
                            إشعار صباح الجمعة — اضغطه يفتح السورة جاهزة للتشغيل
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={kahfReminder}
                          onToggle={toggleKahfReminder}
                          label="تذكير سورة الكهف يوم الجمعة"
                        />
                      </div>
                      {kahfReminder && (
                        <p role="status" className="mt-2.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                          يوصلك الإشعار صباح كل جمعة ٩:٠٠، والضغط عليه يفتح سورة الكهف في المشغّل بصوت آخر قارئ سمعته — واقفة وجاهزة، من غير أي تشغيل تلقائي.
                        </p>
                      )}
                    </section>

                    {/* Location */}
                    <section aria-label="تغيير الموقع" className="mt-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                      <h2 className="text-[13px] font-bold">الموقع</h2>
                      <button
                        type="button"
                        aria-label="استخدام موقعي الحالي لمواعيد الصلاة"
                        onClick={useDeviceLocation}
                        className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full play-btn px-3 py-2.5 text-[12.5px] font-bold text-[#221806] transition-transform active:scale-[0.98]"
                      >
                        <PinIcon size={14} />
                        استخدام موقعي الحالي
                      </button>
                      <input
                        type="search"
                        value={prayerCityQ}
                        onChange={(e) => setPrayerCityQ(e.target.value)}
                        placeholder="ابحث عن مدينة…"
                        aria-label="ابحث عن مدينة لمواعيد الصلاة"
                        className="mt-3 w-full rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-4 py-2.5 text-[12.5px] text-[#F4F5F8] placeholder:text-[#5C6274] focus:outline-none"
                      />
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {EGYPT_CITIES.filter(
                          (c) => !prayerCityQ.trim() || c.label.includes(prayerCityQ.trim()),
                        )
                          .slice(0, 30)
                          .map((c) => {
                            const active = prayerLoc.label === c.label;
                            return (
                              <button
                                key={c.label}
                                type="button"
                                aria-label={`ضبط مواعيد الصلاة على مدينة ${c.label}`}
                                aria-pressed={active}
                                onClick={() => {
                                  setPrefMut.mutate({
                                    key: "prayer:loc",
                                    value: JSON.stringify(c),
                                  });
                                  setPrayerCityQ("");
                                }}
                                className={`rounded-full border px-3 py-1.5 text-[11.5px] font-bold ${
                                  active
                                    ? "border-[#D8B98A]/60 bg-[#D8B98A]/15 text-[#D8B98A]"
                                    : "border-[#2A2F3C] bg-[#1B1E27] text-[#C9CEDC]"
                                }`}
                              >
                                {c.label}
                              </button>
                            );
                          })}
                      </div>
                      <p className="mt-3 text-[10px] leading-relaxed text-[#5C6274]">
                        طريقة الحساب: الهيئة المصرية العامة للمساحة — المواعيد من خدمة Aladhan.
                      </p>
                    </section>
              </div>
            </main>
          ) : utility === "azkar" ? (
            <main className="anim-screen no-scrollbar flex-1 overflow-y-auto px-5 pt-safe" aria-label="أذكار الصباح والمساء">
              <div className="pb-6 pt-3">
                <div className="relative flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="رجوع"
                    onClick={() => setUtility(null)}
                    className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                  >
                    <BackIcon />
                  </button>
                  <h1 className="min-w-0 flex-1 text-[17px] font-bold leading-snug">الأذكار</h1>
                  <span className="w-[34px]" aria-hidden />
                </div>

                {/* Morning / evening switch — auto by time of day,
                    manually switchable any time. */}
                <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="اختيار أذكار الصباح أو المساء">
                  {(
                    [
                      { id: "sabah" as const, label: "أذكار الصباح", Icon: SunIcon },
                      { id: "masaa" as const, label: "أذكار المساء", Icon: MoonIcon },
                    ]
                  ).map((t) => {
                    const active = azkarTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        aria-label={t.label}
                        aria-pressed={active}
                        onClick={() => setAzkarTab(t.id)}
                        className={`flex items-center justify-center gap-2 rounded-full border py-2.5 text-[13px] font-bold transition-transform active:scale-[0.98] ${
                          active
                            ? "border-[#D8B98A]/60 bg-[#D8B98A]/15 text-[#D8B98A]"
                            : "border-[#2A2F3C] bg-[#1B1E27] text-[#C9CEDC]"
                        }`}
                      >
                        <t.Icon size={16} />
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const counts = azkarCounts[azkarTabKey];
                  const totalTarget = AZKAR_SABAH_MASAA.reduce((a, z) => a + z.count, 0);
                  const totalDone = counts.reduce((a, c) => a + c, 0);
                  const pct = totalTarget > 0 ? Math.round((totalDone / totalTarget) * 100) : 0;
                  const allDone = totalDone >= totalTarget;
                  return (
                    <>
                      <section aria-label="تقدم الحصة" className="mt-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                        <div className="flex items-end justify-between">
                          <p className="text-[12px] text-[#8F95A6]">
                            أتممت {toAr(totalDone)} من {toAr(totalTarget)} تسبيحة وذكر
                          </p>
                          <span className="text-[12px] font-bold text-[#D8B98A]">{toAr(pct)}٪</span>
                        </div>
                        <div
                          className="mt-2.5 h-[6px] overflow-hidden rounded-full bg-[#262B36]"
                          role="progressbar"
                          aria-label={`تقدم أذكار ${azkarTab === "sabah" ? "الصباح" : "المساء"}`}
                          aria-valuenow={pct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className="h-full rounded-full bg-[#D8B98A] transition-[width] duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {allDone ? (
                          <p role="status" className="mt-2.5 text-center text-[12.5px] font-bold text-[#D8B98A]">
                            تقبّل الله — أتممت أذكار {azkarTab === "sabah" ? "الصباح" : "المساء"} كاملة
                          </p>
                        ) : (
                          <div className="mt-2.5 text-left">
                            <button
                              type="button"
                              aria-label={`تصفير تقدم أذكار ${azkarTab === "sabah" ? "الصباح" : "المساء"}`}
                              onClick={azkarResetAll}
                              className="inline-flex items-center gap-1 rounded-full border border-[#2A2F3C] px-2.5 py-1 text-[10.5px] font-bold text-[#8F95A6]"
                            >
                              <ResetIcon size={12} />
                              تصفير الحصة
                            </button>
                          </div>
                        )}
                      </section>

                      <div className="mt-3 space-y-2.5">
                        {AZKAR_SABAH_MASAA.map((z, i) => {
                          const c = counts[i] ?? 0;
                          const done = c >= z.count;
                          return (
                            <article
                              key={i}
                              className={`cv-auto rounded-[14px] border p-4 ${
                                done
                                  ? "border-[#D8B98A]/50 bg-[#D8B98A]/[.06]"
                                  : "border-[#242833] bg-[#14161D]"
                              }`}
                            >
                              <p className="font-quran text-[16.5px] leading-[2.05] text-[#F6F2E8]">
                                {z.text}
                              </p>
                              <div className="mt-3 flex items-center gap-2">
                                <button
                                  type="button"
                                  aria-label={
                                    done
                                      ? `أتممت هذا الذكر — ${toAr(z.count)} من ${toAr(z.count)}`
                                      : `عدّ هذا الذكر — أتممت ${toAr(c)} من ${toAr(z.count)}`
                                  }
                                  aria-pressed={done}
                                  disabled={done}
                                  onClick={() => azkarTap(i)}
                                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-[12.5px] font-bold transition-transform active:scale-[0.98] disabled:opacity-100 ${
                                    done
                                      ? "bg-[#D8B98A] text-[#221806]"
                                      : "play-btn"
                                  }`}
                                >
                                  {done ? (
                                    <>
                                      <CheckIcon size={13} /> تم بحمد الله
                                    </>
                                  ) : (
                                    <>
                                      اضغط للعدّ · متبقٍّ {toAr(z.count - c)} من {toAr(z.count)}
                                    </>
                                  )}
                                </button>
                                {c > 0 && (
                                  <button
                                    type="button"
                                    aria-label="تصفير عدّاد هذا الذكر"
                                    onClick={() => azkarResetOne(i)}
                                    className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-[#2A2F3C] bg-[#1B1E27] text-[#8F95A6] transition-transform active:scale-95"
                                  >
                                    <ResetIcon size={14} />
                                  </button>
                                )}
                              </div>
                              <div className="mt-2.5 h-[4px] overflow-hidden rounded-full bg-[#262B36]" aria-hidden>
                                <div
                                  className="h-full rounded-full bg-[#D8B98A] transition-[width] duration-200"
                                  style={{ width: `${z.count > 0 ? (c / z.count) * 100 : 0}%` }}
                                />
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}

                <p className="mt-4 text-center text-[10px] leading-relaxed text-[#5C6274]">
                  النصوص وأعداد المرات من «حصن المسلم» — باب أذكار الصباح والمساء، وصيغ المساء
                  مذكورة داخل متن كل ذكر كما في الكتاب.{" "}
                  <a
                    href="https://www.hisnmuslim.com/api/ar/27.json"
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-[#8F95A6] underline"
                  >
                    المصدر
                  </a>
                </p>
              </div>
            </main>
          ) : (
            /* ================= TASBIH ================= */
            <main className="anim-screen no-scrollbar flex-1 overflow-y-auto px-5 pt-safe" aria-label="السبحة">
              <div className="pb-6 pt-3">
                <div className="relative flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="رجوع"
                    onClick={() => setUtility(null)}
                    className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                  >
                    <BackIcon />
                  </button>
                  <h1 className="min-w-0 flex-1 text-[17px] font-bold leading-snug">السبحة</h1>
                  <span className="w-[34px]" aria-hidden />
                </div>

                {/* Dhikr picker */}
                <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="اختيار الذكر">
                  {TASBIH_PRESETS.map((p) => {
                    const active = tasbihDhikr === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        aria-label={`اختيار ذكر: ${p}`}
                        aria-pressed={active}
                        onClick={() => setTasbihDhikr(p)}
                        className={`rounded-full border px-3 py-1.5 text-[12px] font-bold ${
                          active
                            ? "border-[#D8B98A]/60 bg-[#D8B98A]/15 text-[#D8B98A]"
                            : "border-[#2A2F3C] bg-[#1B1E27] text-[#C9CEDC]"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={tasbihCustom}
                    onChange={(e) => setTasbihCustom(e.target.value)}
                    placeholder="أو اكتب ذكراً من عندك…"
                    aria-label="كتابة ذكر مخصص للسبحة"
                    maxLength={60}
                    className="min-w-0 flex-1 rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-4 py-2.5 text-[12.5px] text-[#F4F5F8] placeholder:text-[#5C6274] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="استخدام الذكر المكتوب في السبحة"
                    disabled={!tasbihCustom.trim()}
                    onClick={() => {
                      setTasbihDhikr(tasbihCustom.trim());
                      setTasbihCustom("");
                      setTasbihCount(0);
                    }}
                    className="shrink-0 rounded-full play-btn px-4 py-2.5 text-[12.5px] font-bold text-[#221806] disabled:opacity-40"
                  >
                    استخدام
                  </button>
                </div>

                {/* Cycle target */}
                <div className="mt-4 flex items-center justify-center gap-2" role="group" aria-label="عدد مرات الدورة">
                  <span className="text-[11.5px] text-[#8F95A6]">الدورة:</span>
                  {([33, 100] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-label={`جعل الدورة ${toAr(n)} مرة`}
                      aria-pressed={tasbihTarget === n}
                      onClick={() => {
                        setTasbihTarget(n);
                        setTasbihCount(0);
                      }}
                      className={`rounded-full border px-3.5 py-1.5 text-[12px] font-bold ${
                        tasbihTarget === n
                          ? "border-[#D8B98A]/60 bg-[#D8B98A]/15 text-[#D8B98A]"
                          : "border-[#2A2F3C] bg-[#1B1E27] text-[#C9CEDC]"
                      }`}
                    >
                      {toAr(n)}
                    </button>
                  ))}
                </div>

                {/* The big tap circle */}
                <div className="mt-5 flex justify-center">
                  <div
                    className="rounded-full p-[5px]"
                    style={{
                      background: `conic-gradient(rgba(216,185,138,0.85) ${(tasbihCount / tasbihTarget) * 360}deg, rgba(255,255,255,0.08) 0deg)`,
                    }}
                  >
                    <button
                      type="button"
                      aria-label={`عدّ — الذكر: ${tasbihDhikr}، العدد ${toAr(tasbihCount)} من ${toAr(tasbihTarget)}`}
                      onClick={tasbihTap}
                      className="flex h-[228px] w-[228px] flex-col items-center justify-center gap-1 rounded-full border border-[#D8B98A]/30 bg-[#101218] px-6 text-center shadow-[0_24px_50px_-20px_rgba(0,0,0,0.85)] transition-transform active:scale-[0.985]"
                    >
                      <span className="flex items-center gap-1.5 text-[#D8B98A]">
                        <BeadsIcon size={17} />
                      </span>
                      <span className="clamp-2 text-[19px] font-bold leading-snug">{tasbihDhikr}</span>
                      <span className="text-[54px] font-bold leading-none text-[#F4F5F8]">
                        {toAr(tasbihCount)}
                      </span>
                      <span className="text-[11px] text-[#8F95A6]">من {toAr(tasbihTarget)} · اضغط للعدّ</span>
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {[
                    { label: "دورات مكتملة", value: tasbihCycles },
                    { label: "مجموع اليوم", value: tasbihDayCount },
                    { label: "الإجمالي", value: tasbihTotal },
                  ].map((s) => (
                    <div key={s.label} className="rounded-[14px] border border-[#242833] bg-[#14161D] px-2 py-2.5 text-center">
                      <p className="text-[16px] font-bold leading-none">{toAr(s.value)}</p>
                      <p className="mt-1 text-[9.5px] text-[#8F95A6]">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Resets */}
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    aria-label="تصفير عدّاد الدورة الحالية وعدد الدورات"
                    onClick={() => {
                      setTasbihCount(0);
                      setTasbihCycles(0);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#2A2F3C] bg-[#1B1E27] py-2.5 text-[12px] font-bold"
                  >
                    <ResetIcon size={13} />
                    تصفير العدّاد
                  </button>
                  {tasbihConfirmReset ? (
                    <button
                      type="button"
                      aria-label="تأكيد تصفير مجموع اليوم والإجمالي"
                      onClick={() => {
                        tasbihDirtyRef.current = true;
                        setTasbihTotalLocal(0);
                        setTasbihDayLocal(0);
                        persistTasbih(0, 0);
                        setTasbihConfirmReset(false);
                      }}
                      className="flex-1 rounded-full bg-[#E5534B] py-2.5 text-[12px] font-bold text-white"
                    >
                      تأكيد تصفير المجموع
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label="تصفير مجموع اليوم والإجمالي"
                      onClick={() => setTasbihConfirmReset(true)}
                      className="flex-1 rounded-full border border-[#242833] py-2.5 text-[12px] font-bold text-[#8F95A6]"
                    >
                      تصفير المجموع
                    </button>
                  )}
                </div>
                <p className="mt-3 text-center text-[10px] leading-relaxed text-[#5C6274]">
                  مجموعك محفوظ على حسابك في التطبيق — اليوم والإجمالي.
                </p>
              </div>
            </main>
          )
        ) : (
          /* ================= HOME (Phase 1, unchanged layout) ================= */
          <>
            {activeTab === "reciters" ? (
              /* ================= RECITERS + SEARCH (Phase 3) ================= */
              <main className="anim-screen no-scrollbar flex-1 overflow-y-auto px-5 pt-safe" aria-label="القرّاء">
                <div className="pb-5 pt-4">
                  {pageReciter ? (
                    /* ----- Phase 9: full reciter page (Quranify-style) ----- */
                    <>
                      {(() => {
                        const page = pageReciter;
                        const heroSrc = RECITER_PHOTOS[page.name];
                        const following = getPref(page.followKey, page.defaultFollowed);
                        const voiceIsFallback = !!reciterAudio(page.name, 12).voiceNote;
                        return (
                          <>
                            {/* Phase 11 hero — the unified light style from
                                the user's screenshots: a pale white→sky stage
                                with the reciter's big centered circular
                                portrait, fading at its base into the app's
                                black, where the name and buttons live. */}
                            <div
                              className="relative -mx-5 -mt-4 overflow-hidden"
                              style={{
                                background:
                                  "linear-gradient(180deg, #FFFFFF 0%, #EDF4FA 46%, #DCE9F2 76%, #0A0B0F 100%)",
                              }}
                            >
                              <div className="flex items-center justify-between px-4 pt-3">
                                <button
                                  type="button"
                                  aria-label="رجوع إلى قائمة القرّاء"
                                  onClick={() => setPageName(null)}
                                  className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[#0A0B0F]/30 text-white backdrop-blur-sm transition-transform active:scale-95"
                                >
                                  <BackIcon />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`مشاركة صفحة ${page.name}`}
                                  onClick={() => void shareReciterPage(page)}
                                  className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[#0A0B0F]/30 text-white backdrop-blur-sm transition-transform active:scale-95"
                                >
                                  <ShareIcon size={16} />
                                </button>
                              </div>
                              <div className="flex justify-center pb-12 pt-2">
                                <span className="relative block h-[228px] w-[228px]">
                                  <span className="absolute inset-0 flex items-center justify-center">
                                    <LetterAvatar name={page.name} size={228} tone={page.tone} />
                                  </span>
                                  {heroSrc && (
                                    <img decoding="async"
                                      src={heroSrc}
                                      alt={page.name}
                                      className="absolute inset-0 h-full w-full rounded-full object-cover shadow-[0_24px_48px_-16px_rgba(20,40,70,0.45)] ring-2 ring-[#D8B98A]/70"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).style.display = "none";
                                      }}
                                    />
                                  )}
                                </span>
                              </div>
                            </div>

                            {/* Name + country on the black, as in the screenshots */}
                            <div className="mt-1 px-4 text-center">
                              <h1 className="text-[27px] font-bold leading-tight">{page.name}</h1>
                              <p className="mt-1 text-[13px] font-medium text-[#D5D9E4]">
                                {page.country} <span aria-hidden>{page.flag}</span>
                              </p>
                            </div>

                            {/* Action row: follow star · play · shuffle */}
                            <div className="mt-4 flex items-center justify-center gap-4">
                              <button
                                type="button"
                                aria-label={following ? `إلغاء متابعة ${page.name}` : `متابعة ${page.name}`}
                                aria-pressed={following}
                                onClick={() => togglePref(page.followKey, following)}
                                className={`flex h-[46px] w-[46px] items-center justify-center rounded-full transition-transform active:scale-95 ${
                                  following
                                    ? "bg-[#D8B98A] text-[#221806]"
                                    : "border border-[#2A2F3C] bg-[#1B1E27] text-[#C9CEDC]"
                                }`}
                              >
                                <StarIcon size={20} />
                              </button>
                              <button
                                type="button"
                                aria-label={`تشغيل أول سورة مسجلة بصوت ${page.name}`}
                                onClick={() => {
                                  const first = page.surahs[0];
                                  if (first !== undefined) playPageSurah(page, first);
                                }}
                                className="inline-flex items-center gap-2 rounded-full play-btn px-7 py-3 text-[14px] font-bold transition-transform active:scale-95"
                              >
                                <PlayIcon size={13} />
                                تشغيل
                              </button>
                              <button
                                type="button"
                                aria-label={`تشغيل سورة عشوائية بصوت ${page.name}`}
                                onClick={() => playPageRandom(page)}
                                className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[#2A2F3C] bg-[#1B1E27] text-[#C9CEDC] transition-transform active:scale-95"
                              >
                                <ShuffleIcon size={19} />
                              </button>
                            </div>

                            {/* Phase 21: read along in the printed
                                mushaf — opens at the first page of
                                this reciter's first recorded surah. */}
                            <div className="mt-4 flex justify-center px-1">
                              <button
                                type="button"
                                aria-label={`قراءة في المصحف — فتح مصحف المدينة عند سورة ${SURAH_NAMES[page.surahs[0] ?? 1] ?? ""}`}
                                onClick={() => openMushaf(SURAH_START_PAGE[(page.surahs[0] ?? 1) - 1] ?? 1)}
                                className="inline-flex items-center gap-2 rounded-full border border-[#D8B98A]/50 bg-[#D8B98A]/10 px-4 py-2 text-[12px] font-bold text-[#D8B98A] transition-transform active:scale-95"
                              >
                                قراءة في المصحف — من سورة {SURAH_NAMES[page.surahs[0] ?? 1] ?? ""}
                              </button>
                            </div>

                            {/* Bio with المزيد expand */}
                            <div className="mt-4 px-1">
                              <p
                                className={`text-[12.5px] leading-[1.95] text-[#A9B0C0] ${
                                  bioOpen ? "" : "line-clamp-3"
                                }`}
                              >
                                {page.bio}
                                {bioOpen ? ` ${page.bioMore}` : ""}
                              </p>
                              <button
                                type="button"
                                aria-label={bioOpen ? "عرض أقل من السيرة" : "عرض المزيد من السيرة"}
                                aria-expanded={bioOpen}
                                onClick={() => setBioOpen(!bioOpen)}
                                className="mt-0.5 text-[12px] font-bold text-[#D8B98A]"
                              >
                                {bioOpen ? "أقل" : "المزيد"}
                              </button>
                              {voiceIsFallback && (
                                <p className="mt-2 text-[11px] leading-relaxed text-[#C9B795]">
                                  تنبيه: التلاوات المتاحة لهذا القارئ في التطبيق حالياً بصوت مشاري
                                  العفاسي، إلى أن تتوفر تسجيلات موثّقة بصوته.
                                </p>
                              )}
                            </div>

                            {/* Recorded surahs header */}
                            <div className="mt-5 flex items-center justify-between">
                              <h2 className="text-[16px] font-bold">
                                {toAr(page.surahs.length)} سورة مسجلة
                              </h2>
                              <button
                                type="button"
                                aria-label={`تنزيل كل سور ${page.name} — إضافة الكل إلى مكتبتي`}
                                disabled={bulkPrefMut.isPending}
                                onClick={() => downloadAllPage(page)}
                                className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-[#D8B98A] transition-transform active:scale-95 disabled:opacity-50"
                              >
                                <DownloadIcon size={18} />
                              </button>
                            </div>

                            {/* Recorded surahs list */}
                            <div className="mt-3 overflow-hidden rounded-[14px] border border-[#242833] bg-[#14161D]">
                              {page.surahs.map((n, i) => {
                                const ch = CHAPTER_BY_NUM.get(n);
                                const arName = ch?.[2] ?? SURAH_NAMES[n] ?? `${n}`;
                                const translit = ch?.[1] ?? "";
                                const dl = getPref(`dl:surah:${surahKeyOf(n)}`, false);
                                const fav = getPref(`fav:surah:${surahKeyOf(n)}`, false);
                                const menuOpen = rowMenuSurah === n;
                                return (
                                  <ReciterSurahRow
                                    key={n}
                                    n={n}
                                    topBorder={i > 0}
                                    menuAbove={i >= page.surahs.length - 3}
                                    arName={arName}
                                    translit={translit}
                                    reciterName={page.name}
                                    dl={dl}
                                    fav={fav}
                                    menuOpen={menuOpen}
                                    onAction={surahRowAction}
                                  />
                                );
                              })}
                            </div>
                          </>
                        );
                      })()}
                    </>
                  ) : (
                    /* ----- Reciters list + search + filters ----- */
                    <>
                      {/* 0.3.0 Phase 4 — the mandatory header fix in
                          the preview's own shape (.readers-head +
                          .readers-toolbar): the title and subtitle
                          own the full width in natural flow, and the
                          actions live in their OWN toolbar row below
                          them. The old row squeezed the gold shuffle
                          pill and the sort circle beside the title —
                          on a friend's narrower phone the pill rode
                          OVER «القرّاء» and the circle stuck to the
                          status bar. That layout is gone for good. */}
                      <div>
                        <h1 className="text-[27px] font-semibold leading-tight">القرّاء</h1>
                        <p className="mt-[6px] text-[14px] font-light leading-relaxed text-[#A9B0C0]">كل قارئ بصوته الحقيقي الموثّق</p>
                      </div>
                      <div className="mt-5 flex gap-2.5">
                        <button
                          type="button"
                          aria-label="تشغيل الكل عشوائي — سورة عشوائية من كل قارئ"
                          onClick={playAllRecitersShuffle}
                          className="play-btn flex h-[48px] flex-1 items-center justify-center gap-2 rounded-full text-[14.5px] font-semibold transition-transform active:scale-[0.99]"
                        >
                          <ShuffleIcon size={16} />
                          تشغيل الكل عشوائي
                        </button>
                        <button
                          type="button"
                          aria-label="ترتيب وفلترة القرّاء"
                          onClick={cycleSort}
                          className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#D8B98A]"
                        >
                          <SortIcon />
                        </button>
                      </div>

                      {/* Search field */}
                      <div className="mt-4 flex h-[52px] items-center gap-2.5 rounded-full border border-[#242833] bg-[#14161D] px-4">
                        <span className="shrink-0 text-[#8F95A6]">
                          <SearchIcon size={18} />
                        </span>
                        <input
                          ref={searchInputRef}
                          type="search"
                          value={reciterQuery}
                          onChange={(e) => setReciterQuery(e.target.value)}
                          placeholder="ابحث عن قارئ أو سورة"
                          aria-label="ابحث عن قارئ أو سورة"
                          className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[#F5F0E6] placeholder:text-[#8F95A6] focus:outline-none"
                        />
                        {reciterQuery && (
                          <button
                            type="button"
                            aria-label="مسح البحث"
                            onClick={() => setReciterQuery("")}
                            className="ctrl-fixed relative flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full bg-[#1B1E27] text-[#8F95A6]"
                          >
                            <ClearIcon />
                          </button>
                        )}
                      </div>

                      {/* Filter chips */}
                      <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1" role="group" aria-label="فلترة القرّاء">
                        {RECITER_FILTERS.map((f) => {
                          const active = reciterFilter === f.id;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              aria-label={`فلتر: ${f.label}`}
                              aria-pressed={active}
                              onClick={() => setReciterFilter(f.id)}
                              className={`flex min-h-[38px] shrink-0 items-center rounded-full px-4 text-[12.5px] font-semibold ${
                                active
                                  ? "border border-[#D8B98A]/45 bg-[#D8B98A]/[0.13] text-[#D8B98A]"
                                  : "border border-[#242833] bg-[#14161D] text-[#8F95A6]"
                              }`}
                            >
                              {f.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Featured reciter (editorial pick — NOT a
                           "most listened" claim: no listening data,
                           the user's or anyone's, backs such a label,
                           so the badge must not pretend otherwise) */}
                      {featuredVisible && dosariReciter && (
                        /* Phase 11: the featured card joins the unified light
                           identity — pale gradient, Dosari's centered circular
                           portrait, dark text, gold trophy badge. */
                        <section
                          aria-label="قارئ مميّز"
                          className="relative mt-4 flex h-[168px] items-center gap-4 overflow-hidden rounded-[14px] border border-[#C9DCEC] px-4"
                          style={{ background: "linear-gradient(150deg, #FFFFFF 0%, #EAF2F8 55%, #DCE9F2 100%)" }}
                        >
                          <span className="relative block h-[118px] w-[118px] shrink-0">
                            <span className="absolute inset-0 flex items-center justify-center">
                              <LetterAvatar name={dosariReciter.name} size={118} tone={dosariReciter.tone} />
                            </span>
                            <img decoding="async"
                              src={dosariPhoto}
                              alt="ياسر الدوسري"
                              loading="lazy"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = "none";
                              }}
                              className="absolute inset-0 h-full w-full rounded-full object-cover shadow-[0_16px_32px_-12px_rgba(20,40,70,0.45)] ring-2 ring-[#D8B98A]/70"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-b from-[#E8CD9E] to-[#C9A86F] px-2.5 py-1 text-[10px] font-bold text-[#231806]">
                              <TrophyIcon size={11} />
                              قارئ مميّز
                            </span>
                            <p className="mt-2 clamp-2 text-[17px] font-bold leading-snug text-[#12202E]">{dosariReciter.name}</p>
                            <p className="mt-0.5 clamp-2 text-[11.5px] text-[#5A6B7E]">تراويح الحرم · كلمة بكلمة</p>
                          </div>
                          <button
                            type="button"
                            aria-label="تشغيل ياسر الدوسري في المشغّل الكامل"
                            onClick={() => loadTrack(makeTrack("سورة يوسف", "ياسر الدوسري", "يوسف", 12), 0, true)}
                            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center play-btn rounded-full transition-transform active:scale-95"
                          >
                            <PlayIcon size={16} />
                          </button>
                        </section>
                      )}

                      {/* Selected voices */}
                      <section aria-label="أصوات مختارة" className="mt-6">
                        <div className="mb-3 flex items-baseline justify-between">
                          <h2 className="text-[17px] font-bold text-[#F5F0E6]">أصوات مختارة</h2>
                          <button
                            type="button"
                            aria-label="ترتيب أصوات مختارة"
                            onClick={cycleSort}
                            className="px-1 py-1 text-[12.5px] font-medium text-[#D8B98A]"
                          >
                            ترتيب
                          </button>
                        </div>
                        {/* 0.3.0 Phase 4: with results, the list is
                            the preview's .rlist — ONE grouped glass
                            container with hairline dividers instead of
                            a stack of identical separate cards (the
                            glass and its single backdrop filter live
                            on the container; rows are transparent). */}
                        {filteredReciters.length === 0 ? (
                          <div className="rounded-[14px] border border-[#242833] bg-[#14161D] px-4 py-8 text-center">
                            <p className="text-[14px] font-bold">لا توجد نتائج مطابقة</p>
                            <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#8F95A6]">
                              جرّب كلمة أخرى، أو امسح البحث وغيّر الفلتر.
                            </p>
                            <button
                              type="button"
                              aria-label="مسح البحث والفلتر"
                              onClick={() => {
                                setReciterQuery("");
                                setReciterFilter("all");
                              }}
                              className="mt-3 rounded-full play-btn px-4 py-1.5 text-[12px] font-bold text-[#221806]"
                            >
                              مسح البحث
                            </button>
                          </div>
                        ) : (
                          /* 0.3.0 — Grouped by Country: one section
                             per documented country — a header (name
                             + visible count) over the same grouped
                             glass .rlist container Phase 4 built.
                             Sections with no visible reciters (e.g.
                             while searching) simply don't render. */
                          <div className="flex flex-col gap-5">
                            {reciterGroups.map(([country, rows]) => (
                              <div key={country}>
                                <div className="mb-2 flex items-baseline gap-2 px-1">
                                  <h3 className="text-[14px] font-bold text-[#F5F0E6]">
                                    {country === "أخرى" ? "قرّاء آخرون" : country}
                                  </h3>
                                  <span className="text-[11px] text-[#8F95A6]">
                                    {rows.length === 1
                                      ? "قارئ واحد"
                                      : rows.length === 2
                                        ? "قارئان"
                                        : rows.length <= 10
                                          ? `${toAr(rows.length)} قرّاء`
                                          : `${toAr(rows.length)} قارئاً`}
                                  </span>
                                </div>
                                <div className="divide-y divide-white/[0.055] overflow-hidden rounded-[20px] border border-[#242833] bg-[#14161D]">
                                  {rows.map((r) => {
                                    const following = getPref(r.followKey, r.defaultFollowed);
                                    return (
                                      <ReciterListRow
                                        key={r.id}
                                        name={r.name}
                                        meta={r.meta}
                                        tone={r.tone}
                                        followKey={r.followKey}
                                        following={following}
                                        onOpen={reciterListOpen}
                                        onToggleFollow={reciterListToggle}
                                      />
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>
                    </>
                  )}
                </div>
              </main>
            ) : activeTab === "playlists" ? (
              /* ================= PLAYLISTS (Phase 5) ================= */
              <main className="anim-screen no-scrollbar flex-1 overflow-y-auto px-5 pt-safe" aria-label="قوائم التشغيل">
                <div className="pb-5 pt-4">
                  {selectedPlaylistInfo ? (
                    /* ----- Playlist detail ----- */
                    <>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-label="رجوع إلى قوائم التشغيل"
                          onClick={() => setSelectedPlaylistId(null)}
                          className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                        >
                          <BackIcon />
                        </button>
                        <h1 className="min-w-0 flex-1 clamp-2 text-[20px] font-bold leading-tight">تفاصيل القائمة</h1>
                        {selectedPlaylistInfo.id !== "fav" && selectedPlaylistInfo.id !== "downloads" && (
                          <div className="relative shrink-0">
                            <button
                              type="button"
                              aria-label={`خيارات قائمة ${selectedPlaylistInfo.title}`}
                              aria-expanded={plDetailMenu}
                              onClick={() => setPlDetailMenu(!plDetailMenu)}
                              className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[#F4F5F8]"
                            >
                              <MoreIcon />
                            </button>
                            {plDetailMenu && (
                              <div className="absolute end-0 top-[110%] z-20 w-[196px] rounded-[12px] border border-[#2A2F3C] bg-[#1E222C] p-1 shadow-[0_16px_36px_-10px_rgba(0,0,0,0.8)]">
                                <button
                                  type="button"
                                  aria-label={plEditMode ? "إنهاء تعديل المحتوى" : "تعديل المحتوى — إزالة وإعادة ترتيب"}
                                  onClick={() => {
                                    setPlEditMode(!plEditMode);
                                    setPlDetailMenu(false);
                                  }}
                                  className="block w-full rounded-[8px] px-2.5 py-2 text-start text-[12px] font-medium hover:bg-[#262B36]"
                                >
                                  {plEditMode ? "إنهاء التعديل" : "تعديل المحتوى"}
                                </button>
                                {selectedPlaylistInfo.isCustom && (
                                  <button
                                    type="button"
                                    aria-label={`إعادة تسمية قائمة ${selectedPlaylistInfo.title}`}
                                    onClick={() => {
                                      setPlDetailMenu(false);
                                      openPlRename(selectedPlaylistInfo.id);
                                    }}
                                    className="block w-full rounded-[8px] px-2.5 py-2 text-start text-[12px] font-medium hover:bg-[#262B36]"
                                  >
                                    إعادة التسمية
                                  </button>
                                )}
                                {selectedPlaylistInfo.edited && (
                                  <button
                                    type="button"
                                    aria-label={`استعادة قائمة ${selectedPlaylistInfo.title} الأصلية`}
                                    onClick={() => {
                                      setPlDetailMenu(false);
                                      restoreBuiltin(selectedPlaylistInfo.id);
                                    }}
                                    className="block w-full rounded-[8px] px-2.5 py-2 text-start text-[12px] font-medium hover:bg-[#262B36]"
                                  >
                                    استعادة الأصلية
                                  </button>
                                )}
                                {/* Every list except المفضلة (which
                                    follows the hearts) can be deleted:
                                    customs are removed for good, the
                                    built-ins are hidden + restorable. */}
                                <button
                                  type="button"
                                  aria-label={`حذف قائمة ${selectedPlaylistInfo.title}`}
                                  onClick={() => {
                                    setPlDetailMenu(false);
                                    setPlConfirmDelete(selectedPlaylistInfo.id);
                                  }}
                                  className="block w-full rounded-[8px] px-2.5 py-2 text-start text-[12px] font-medium text-[#F08A8A] hover:bg-[#262B36]"
                                >
                                  حذف القائمة
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div
                        className="relative mt-5 h-[132px] overflow-hidden rounded-[14px] border border-[#273245]"
                        style={{ background: PLAYLIST_COVER_BG[selectedPlaylistInfo.id] ?? "#14161D" }}
                      >
                        <PlaylistCoverArt id={selectedPlaylistInfo.id} />
                        {(selectedPlaylistInfo.cover ? SURAH_IMAGES[selectedPlaylistInfo.cover] : undefined) && (
                          <img decoding="async"
                            src={selectedPlaylistInfo.cover ? SURAH_IMAGES[selectedPlaylistInfo.cover] : undefined}
                            alt=""
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                            }}
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        )}
                      </div>

                      <h2 className="mt-4 text-[20px] font-bold leading-snug">{selectedPlaylistInfo.title}</h2>
                      {(selectedPlaylistInfo.isCustom || selectedPlaylistInfo.edited) && (
                        <p className="mt-1.5">
                          <span className="inline-block rounded-full border border-[#D8B98A]/50 bg-[#D8B98A]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#D8B98A]">
                            {selectedPlaylistInfo.isCustom ? "قائمتك" : "نسختك المعدّلة"}
                          </span>
                        </p>
                      )}
                      <p className="mt-1 text-[11.5px] leading-relaxed text-[#8F95A6]">{selectedPlaylistInfo.desc}</p>
                      {selectedPlaylistInfo.id === "fav" && (
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#C9B795]">
                          قائمة المفضلة تتحدث تلقائياً من القلوب في المشغّل والرئيسية، ولا تُحرَّر يدوياً.
                        </p>
                      )}
                      {selectedPlaylistInfo.id === "downloads" && (
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#C9B795]">
                          قائمة التنزيلات تتحدث تلقائياً من السور المحمّلة على جهازك، وحذف أي تنزيل يتم من قسم «تنزيلاتي على الجهاز» أسفل تبويب القوائم أو من المشغّل.
                        </p>
                      )}
                      {selectedPlaylistInfo.id === "downloads" ? (
                        <p className="mt-2 text-[11.5px] font-medium text-[#C9CEDC]">
                          {playlistCountLabel(selectedPlaylistInfo.id)} ·{" "}
                          {(offlineList.reduce((s, o) => s + o.bytes, 0) / (1024 * 1024))
                            .toFixed(1)
                            .replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)] ?? d)}{" "}
                          ميجا على الجهاز
                        </p>
                      ) : (
                        <p className="mt-2 text-[11.5px] font-medium text-[#C9CEDC]">
                          {playlistCountLabel(selectedPlaylistInfo.id)}
                        </p>
                      )}
                      {plEditMode && selectedPlaylistInfo.id !== "fav" && (
                        <p className="mt-2 rounded-[10px] border border-[#D8B98A]/40 bg-[#D8B98A]/10 px-3 py-2 text-[11px] font-medium leading-relaxed text-[#E9CE9C]">
                          وضع التعديل: انقل كل عنصر بالأسهم أو أزله بالسلة — كل تغيير يتحفظ فوراً.
                        </p>
                      )}

                      {selectedTracks.length > 0 ? (
                        <>
                          <button
                            type="button"
                            aria-label={`تشغيل الكل — قائمة ${selectedPlaylistInfo.title}`}
                            onClick={() =>
                              selectedTracks[0] &&
                              playPlaylistTrack(
                                selectedTracks[0],
                                /* The favourites list is never a queue
                                   source — not even via its play-all. */
                                selectedPlaylistInfo.id === "fav"
                                  ? undefined
                                  : { list: selectedTracks, label: selectedPlaylistInfo.title },
                              )
                            }
                            className="mt-4 inline-flex items-center gap-1.5 play-btn rounded-full px-4 py-2 text-[12.5px] font-bold"
                          >
                            <PlayIcon size={11} />
                            تشغيل الكل
                          </button>
                          <div className="mt-4 space-y-2">
                            {selectedTracks.map((t, i) =>
                              plEditMode && selectedPlaylistInfo.id !== "fav" ? (
                                <div
                                  key={t.key}
                                  className="flex w-full items-center gap-2 rounded-[14px] border border-[#D8B98A]/30 bg-[#14161D] p-2.5"
                                >
                                  <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border border-[#273245] bg-[radial-gradient(120%_140%_at_50%_0%,#1B3355_0%,#0C1522_75%)]">
                                    <span className="font-quran text-[12px] text-[#C9B795]">{t.glyph}</span>
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="block clamp-2 text-[12.5px] font-medium leading-snug">{t.title}</span>
                                    <span className="block clamp-2 text-[11.5px] leading-snug text-[#8F95A6]">{t.sub}</span>
                                  </span>
                                  <span className="shrink-0 text-[10.5px] text-[#8F95A6]">{toAr(i + 1)}</span>
                                  <button
                                    type="button"
                                    aria-label={`نقل ${t.title} لأعلى`}
                                    disabled={i === 0}
                                    onClick={() => moveItem(selectedPlaylistInfo.id, i, -1)}
                                    className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full border border-[#2A2F3C] bg-[#1B1E27] text-[#C9CEDC] disabled:opacity-35"
                                  >
                                    <ArrowUpIcon />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`نقل ${t.title} لأسفل`}
                                    disabled={i === selectedTracks.length - 1}
                                    onClick={() => moveItem(selectedPlaylistInfo.id, i, 1)}
                                    className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full border border-[#2A2F3C] bg-[#1B1E27] text-[#C9CEDC] disabled:opacity-35"
                                  >
                                    <ArrowDownIcon />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`إزالة ${t.title} بصوت ${t.sub} من القائمة`}
                                    onClick={() => {
                                      removeItemAt(selectedPlaylistInfo.id, i);
                                      showToast(`أُزيلت ${t.title} من «${selectedPlaylistInfo.title}»`);
                                    }}
                                    className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full border border-[#5A2E35] bg-[#2A161B] text-[#F08A8A]"
                                  >
                                    <TrashIcon />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  key={t.key}
                                  type="button"
                                  aria-label={`تشغيل ${t.title} بصوت ${t.sub}`}
                                  onClick={() => playPlaylistTrack(t)}
                                  className="flex w-full items-center gap-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-2.5 text-start"
                                >
                                  <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border border-[#273245] bg-[radial-gradient(120%_140%_at_50%_0%,#1B3355_0%,#0C1522_75%)]">
                                    <span className="font-quran text-[12px] text-[#C9B795]">{t.glyph}</span>
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="block clamp-2 text-[12.5px] font-medium leading-snug">{t.title}</span>
                                    <span className="block clamp-2 text-[11.5px] leading-snug text-[#8F95A6]">{t.sub}</span>
                                  </span>
                                  <span className="shrink-0 text-[10.5px] text-[#8F95A6]">
                                    {toAr(i + 1)}
                                  </span>
                                </button>
                              ),
                            )}
                          </div>
                          {plEditMode && selectedPlaylistInfo.id !== "fav" && (
                            <button
                              type="button"
                              aria-label="إنهاء تعديل المحتوى"
                              onClick={() => setPlEditMode(false)}
                              className="mt-3 w-full rounded-full bg-[#D8B98A] px-4 py-2.5 text-[12.5px] font-bold text-[#221806]"
                            >
                              تم — إنهاء التعديل
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="mt-5 rounded-[14px] border border-[#242833] bg-[#14161D] px-4 py-8 text-center">
                          {selectedPlaylistInfo.id === "fav" ? (
                            <>
                              <p className="text-[14px] font-bold">لسه مفيش مفضلة</p>
                              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#8F95A6]">
                                دوس على القلب في المشغّل أو في الرئيسية عشان تضيف سورة هنا.
                              </p>
                            </>
                          ) : selectedPlaylistInfo.id === "downloads" ? (
                            <>
                              <p className="text-[14px] font-bold">لسه مفيش تنزيلات</p>
                              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#8F95A6]">
                                زر «تنزيل السورة» في المشغّل أو أيقونة التنزيل في صفحة أي قارئ بينزّل السورة على جهازك، وهتظهر هنا على طول.
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="text-[14px] font-bold">القائمة فاضية</p>
                              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#8F95A6]">
                                أضف سوراً من خيار «إضافة إلى قائمة تشغيل» في المشغّل أو صفحة أي قارئ أو نتائج البحث.
                              </p>
                            </>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    /* ----- Playlists list ----- */
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <h1 className="text-[27px] font-semibold leading-tight">قوائم التشغيل</h1>
                        <button
                          type="button"
                          aria-label="إنشاء قائمة تشغيل جديدة"
                          onClick={() => openPlCreate()}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#D8B98A] px-3.5 py-2 text-[12px] font-bold text-[#221806]"
                        >
                          <PlusIcon size={13} />
                          قائمة جديدة
                        </button>
                      </div>

                      {/* 0.3.2 Code Review addendum (Saif, annotated
                          screenshot): ONE unified list — the «قوائمك» /
                          «قوائم جاهزة» split is gone entirely, headings
                          and all. A single grid (or rows, per
                          cust:plView) holds, in order: المفضلة, the
                          user's own lists as tiles of the same shape
                          (their menu opens as a bottom sheet — the old
                          absolute dropdown floated over the tiles and
                          clipped at the screen edge), the ready-made
                          five, and التنزيلات. The view toggle is a
                          plain in-flow row above the list; nothing
                          floats over the tiles. The ready-made lists
                          stay always visible from the first open —
                          that rule is untouched. */}
                      <section aria-label="كل القوائم" className="mt-5">
                        <div className="mb-2.5 flex items-center justify-end gap-3">
                          <div className="flex shrink-0 overflow-hidden rounded-full border border-[#2A2F3C]" role="group" aria-label="شكل عرض القوائم">
                            <button
                              type="button"
                              aria-label="عرض القوائم كمربعات"
                              aria-pressed={plView === "grid"}
                              onClick={() => setPrefMut.mutate({ key: "cust:plView", value: "grid" })}
                              className={`flex min-h-[44px] items-center px-3 py-1.5 text-[11px] font-bold ${plView === "grid" ? "bg-[#D8B98A] text-[#221806]" : "bg-[#1B1E27] text-[#C9CEDC]"}`}
                            >
                              مربعات
                            </button>
                            <button
                              type="button"
                              aria-label="عرض القوائم كصفوف بالعرض"
                              aria-pressed={plView === "rows"}
                              onClick={() => setPrefMut.mutate({ key: "cust:plView", value: "rows" })}
                              className={`flex min-h-[44px] items-center px-3 py-1.5 text-[11px] font-bold ${plView === "rows" ? "bg-[#D8B98A] text-[#221806]" : "bg-[#1B1E27] text-[#C9CEDC]"}`}
                            >
                              صفوف بالعرض
                            </button>
                          </div>
                        </div>
                        {plView === "grid" ? (
                          <div className="grid grid-cols-2 gap-2.5">
                            {unifiedPlTiles.map((p) =>
                              p.custom ? (
                                <div
                                  key={p.id}
                                  className="relative aspect-square w-full overflow-hidden rounded-[14px] border border-[#D8B98A]/35 bg-[radial-gradient(120%_140%_at_50%_0%,#2A2F3C_0%,#101216_75%)]"
                                >
                                  <button
                                    type="button"
                                    aria-label={`فتح قائمة ${p.title} — ${playlistCountLabel(p.id)}`}
                                    onClick={() => openPlaylist(p.id)}
                                    className="absolute inset-0 block h-full w-full text-start"
                                  >
                                    {p.custom.cover && SURAH_IMAGES[p.custom.cover] ? (
                                      <img decoding="async"
                                        src={SURAH_IMAGES[p.custom.cover]}
                                        alt=""
                                        loading="lazy"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).style.display = "none";
                                        }}
                                        className="absolute inset-0 h-full w-full object-cover"
                                      />
                                    ) : (
                                      <span className="absolute inset-0 flex items-center justify-center text-white">
                                        <ListIcon size={34} />
                                      </span>
                                    )}
                                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-2.5 pt-8">
                                      <span className="block clamp-2 text-[13.5px] font-bold leading-snug text-white">{p.title}</span>
                                      <span className="block text-[10px] text-white/75">{playlistCountLabel(p.id)}</span>
                                    </span>
                                  </button>
                                  <span className="absolute start-2.5 top-2.5 rounded-full border border-[#D8B98A]/50 bg-black/55 px-2 py-px text-[9px] font-bold text-[#D8B98A]">
                                    قائمتك
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`خيارات قائمة ${p.title}`}
                                    aria-expanded={plMenuId === p.id}
                                    onClick={() => setPlMenuId(p.id)}
                                    className="absolute end-1.5 top-1.5 flex h-[44px] w-[44px] items-center justify-center rounded-full bg-black/45 text-white"
                                  >
                                    <MoreIcon size={16} />
                                  </button>
                                </div>
                              ) : (
                              <button
                                key={p.id}
                                type="button"
                                aria-label={`فتح قائمة ${p.title} — ${playlistCountLabel(p.id)}`}
                                onClick={() => openPlaylist(p.id)}
                                className="relative block aspect-square w-full overflow-hidden rounded-[14px] border border-[#242833] text-start"
                                style={{ background: PLAYLIST_COVER_BG[p.id] ?? "#14161D" }}
                              >
                                <span className="absolute inset-0">
                                  <PlaylistCoverArt id={p.id} />
                                </span>
                                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-2.5 pt-8">
                                  <span className="block clamp-2 text-[13.5px] font-bold leading-snug text-white">{p.title}</span>
                                  <span className="block text-[10px] text-white/75">
                                    {p.id === "downloads" ? `${playlistCountLabel(p.id)} · على الجهاز` : playlistCountLabel(p.id)}
                                  </span>
                                </span>
                              </button>
                              ),
                            )}
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {unifiedPlTiles.map((p) =>
                              p.custom ? (
                                <div
                                  key={p.id}
                                  className="flex w-full items-center gap-3 rounded-[14px] border border-[#D8B98A]/35 bg-[#14161D] p-3"
                                >
                                  <button
                                    type="button"
                                    aria-label={`فتح قائمة ${p.title} — ${playlistCountLabel(p.id)}`}
                                    onClick={() => openPlaylist(p.id)}
                                    className="flex min-w-0 flex-1 items-center gap-3 text-start"
                                  >
                                    <span className="relative block h-[52px] w-[64px] shrink-0 overflow-hidden rounded-[12px] border border-[#242833] bg-[radial-gradient(120%_140%_at_50%_0%,#2A2F3C_0%,#101216_75%)]">
                                      {p.custom.cover && SURAH_IMAGES[p.custom.cover] ? (
                                        <img decoding="async"
                                          src={SURAH_IMAGES[p.custom.cover]}
                                          alt=""
                                          loading="lazy"
                                          onError={(e) => {
                                            (e.target as HTMLImageElement).style.display = "none";
                                          }}
                                          className="absolute inset-0 h-full w-full object-cover"
                                        />
                                      ) : (
                                        <span className="flex h-full w-full items-center justify-center text-white">
                                          <ListIcon size={22} />
                                        </span>
                                      )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="flex items-center gap-2">
                                        <span className="clamp-2 text-[13.5px] font-bold leading-snug">{p.title}</span>
                                        <span className="shrink-0 rounded-full border border-[#D8B98A]/50 bg-[#D8B98A]/10 px-2 py-px text-[9px] font-bold text-[#D8B98A]">
                                          قائمتك
                                        </span>
                                      </span>
                                      <span className="block text-[10.5px] text-[#8F95A6]">
                                        {playlistCountLabel(p.id)}
                                      </span>
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`خيارات قائمة ${p.title}`}
                                    aria-expanded={plMenuId === p.id}
                                    onClick={() => setPlMenuId(p.id)}
                                    className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-[#C9CEDC]"
                                  >
                                    <MoreIcon size={16} />
                                  </button>
                                </div>
                              ) : (
                              <button
                                key={p.id}
                                type="button"
                                aria-label={`فتح قائمة ${p.title} — ${playlistCountLabel(p.id)}`}
                                onClick={() => openPlaylist(p.id)}
                                className="flex w-full items-center gap-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-3 text-start"
                              >
                                <span
                                  className="relative block h-[52px] w-[64px] shrink-0 overflow-hidden rounded-[12px] border border-[#242833]"
                                  style={{ background: PLAYLIST_COVER_BG[p.id] ?? "#14161D" }}
                                >
                                  <PlaylistCoverArt id={p.id} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block clamp-2 text-[13.5px] font-bold leading-snug">{p.title}</span>
                                  <span className="block text-[10.5px] text-[#8F95A6]">
                                    {p.id === "downloads" ? `${playlistCountLabel(p.id)} · على الجهاز` : playlistCountLabel(p.id)}
                                  </span>
                                </span>
                                <span className="shrink-0 text-[#8F95A6]">
                                  <ChevronIcon />
                                </span>
                              </button>
                              ),
                            )}
                          </div>
                        )}
                      </section>

                      {/* Deleted built-ins are restorable from here —
                          deleting one is never a dead end. */}
                      {hiddenPlaylists.length > 0 && (
                        <button
                          type="button"
                          aria-label={`استعادة القوائم الجاهزة المحذوفة — ${toAr(hiddenPlaylists.length)}`}
                          onClick={restoreHiddenPlaylists}
                          className="mt-3 w-full rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-4 py-2.5 text-[12px] font-bold text-[#C9CEDC]"
                        >
                          استعادة القوائم الجاهزة المحذوفة ({toAr(hiddenPlaylists.length)})
                        </button>
                      )}

                      {/* Phase 17: ayah bookmarks — independent of favorites */}
                      <section aria-label="إشاراتي المرجعية" className="mt-6">
                        <h2 className="mb-2.5 text-[15.5px] font-bold text-[#F4F5F8]">إشاراتي المرجعية</h2>
                        {bookmarkList.length === 0 ? (
                          <p className="rounded-[14px] border border-[#242833] bg-[#14161D] px-4 py-5 text-center text-[11.5px] leading-relaxed text-[#8F95A6]">
                            لسه مفيش إشارات — من المشغّل دوس «إشارة للآية» على أي آية عشان ترجعلها من هنا.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {bookmarkList.map((b) => (
                              <div
                                key={`${b.surah}:${b.ayah}`}
                                className="flex items-center gap-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-2.5"
                              >
                                <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-[#1E222C] text-[#D8B98A]">
                                  <BookmarkIcon filled />
                                </span>
                                <button
                                  type="button"
                                  aria-label={`فتح تفسير سورة ${SURAH_NAMES[b.surah] ?? b.surah} الآية ${toAr(b.ayah)}`}
                                  onClick={() => openTafsir(b.surah, b.ayah)}
                                  className="min-w-0 flex-1 text-start"
                                >
                                  <span className="block clamp-2 text-[12.5px] font-bold leading-snug">
                                    سورة {SURAH_NAMES[b.surah] ?? b.surah} · الآية {toAr(b.ayah)}
                                  </span>
                                  <span className="block text-[10px] text-[#8F95A6]">اضغط لفتح التفسير عندها</span>
                                </button>
                                <button
                                  type="button"
                                  aria-label={`تشغيل سورة ${SURAH_NAMES[b.surah] ?? b.surah} من الآية ${toAr(b.ayah)}`}
                                  onClick={() => playSearchResult(b.surah, b.ayah)}
                                  className="play-btn flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full"
                                >
                                  <PlayIcon size={12} />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`حذف إشارة سورة ${SURAH_NAMES[b.surah] ?? b.surah} الآية ${toAr(b.ayah)}`}
                                  onClick={() =>
                                    togglePref(`bm:ayah:${surahKeyOf(b.surah)}:${b.ayah}`, true)
                                  }
                                  className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[#8F95A6]"
                                >
                                  <ClearIcon />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>

                      {/* Phase 17: REAL offline downloads manager */}
                      <section aria-label="تنزيلاتي" className="mt-6">
                        <h2 className="mb-2.5 text-[15.5px] font-bold text-[#F4F5F8]">تنزيلاتي على الجهاز</h2>
                        {offProgress && (
                          <div className="mb-2.5 rounded-[14px] border border-[#D8B98A]/35 bg-[#14161D] px-4 py-3" role="status">
                            <p className="text-[12px] font-bold">جارٍ تنزيل {offProgress.label}</p>
                            <div className="mt-2 h-[6px] overflow-hidden rounded-full bg-[#262B36]">
                              <div
                                className="h-full rounded-full bg-[#D8B98A] transition-[width] duration-300"
                                style={{
                                  width: `${offProgress.total > 0 ? Math.round((offProgress.done / offProgress.total) * 100) : 0}%`,
                                }}
                              />
                            </div>
                            <p className="mt-1.5 text-[10.5px] text-[#8F95A6]">
                              {toAr(offProgress.done)} من {toAr(offProgress.total)} ملف
                            </p>
                          </div>
                        )}
                        {offlineList.length === 0 ? (
                          <p className="rounded-[14px] border border-[#242833] bg-[#14161D] px-4 py-5 text-center text-[11.5px] leading-relaxed text-[#8F95A6]">
                            لا تنزيلات بعد — زر «تنزيل السورة» في المشغّل أو في صفحة القارئ بينزّل ملفات الآيات فعلياً على جهازك وتشتغل بدون إنترنت.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {offlineList.map((o) => (
                              <div
                                key={`${o.voice}:${o.surah}`}
                                className="flex items-center gap-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-2.5"
                              >
                                <span className="block h-[38px] w-[38px] shrink-0 overflow-hidden rounded-[10px] border border-[#273245]">
                                  <SurahCover
                                    surahNum={o.surah}
                                    name={SURAH_NAMES[o.surah] ?? ""}
                                    variant="thumb"
                                  />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block clamp-2 text-[12.5px] font-bold leading-snug">
                                    سورة {SURAH_NAMES[o.surah] ?? o.surah} — {o.voice}
                                  </span>
                                  <span className="block text-[10px] text-[#8F95A6]">
                                    {toAr(o.files)} ملف · {(o.bytes / (1024 * 1024)).toFixed(1).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)] ?? d)} ميجا على الجهاز
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  aria-label={`حذف تنزيل سورة ${SURAH_NAMES[o.surah] ?? o.surah} بصوت ${o.voice} من الجهاز`}
                                  onClick={() => void deleteOffline(o.voice, o.surah)}
                                  className="shrink-0 rounded-full border border-[#7A3B3B] px-3 py-1.5 text-[11px] font-bold text-[#F0B4B4]"
                                >
                                  حذف
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>

                    </>
                  )}
                </div>
              </main>
            ) : activeTab === "settings" ? (
              /* ================= SETTINGS (Phase 5) ================= */
              <main className="anim-screen no-scrollbar flex-1 overflow-y-auto px-5 pt-safe" aria-label="الإعدادات">
                <div className="pb-5 pt-4">
                  <h1 className="text-[27px] font-semibold leading-tight">الإعدادات</h1>

                  {/* ================= 0.3.0 Customization Center =================
                      One home for every look & control choice: Home
                      sections (show/hide + reorder), the curated
                      gold accent family, density / card size /
                      corner radius, motion levels, the bottom bar,
                      quick toggles, and the player's own settings
                      (sync mode, calibration, default repeat) —
                      plus the pre-existing appearance settings
                      (glass transparency, reading font size) on
                      their ORIGINAL pref keys, so no saved value is
                      ever lost. Defaults = the approved look. */}
                  <div className="mt-5 flex items-baseline justify-between gap-3">
                    <h2 className="text-[17px] font-bold">مركز التخصيص</h2>
                    <span className="text-[10.5px] text-[#8F95A6]">كل اختيارات الشكل والتحكم في مكان واحد — وبتتحفظ فوراً</span>
                  </div>

                  {/* Center 1: Home sections — visibility + order */}
                  <section aria-label="أقسام الرئيسية" className="mt-3 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h3 className="text-[13.5px] font-bold">أقسام الرئيسية</h3>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#8F95A6]">
                      أظهر أو اخفِ أي قسم، ورتّبهم بالأسهم — النتيجة بتظهر على الرئيسية فوراً. (متابعة الاستماع والقارئ المفضل بيظهروا أصلاً بس لما يكون عندك نقطة استئناف أو قارئ متابَعه.)
                    </p>
                    <div className="mt-1 divide-y divide-[#1E222C]">
                      {homeOrderIds.map((id, idx) => {
                        const sec = HOME_SECTIONS.find((s) => s.id === id);
                        if (!sec) return null;
                        return (
                          <div key={id} className="flex items-center justify-between gap-2 py-2.5">
                            <p className="min-w-0 flex-1 text-[12.5px] font-medium">{sec.label}</p>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                aria-label={`نقل قسم ${sec.label} لأعلى`}
                                disabled={idx === 0 || setPrefMut.isPending}
                                onClick={() => moveInList("cust:homeOrder", homeOrderIds, id, -1)}
                                className="ctrl-fixed relative flex h-[28px] w-[28px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[13px] font-bold disabled:opacity-35"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                aria-label={`نقل قسم ${sec.label} لأسفل`}
                                disabled={idx === homeOrderIds.length - 1 || setPrefMut.isPending}
                                onClick={() => moveInList("cust:homeOrder", homeOrderIds, id, 1)}
                                className="ctrl-fixed relative flex h-[28px] w-[28px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[13px] font-bold disabled:opacity-35"
                              >
                                ↓
                              </button>
                            </div>
                            <ToggleSwitch
                              checked={homeShow(id)}
                              onToggle={() => toggleHomeSection(id)}
                              label={`إظهار قسم ${sec.label} في الرئيسية`}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Center 2: the curated gold accent family */}
                  <section aria-label="الدرجة اللونية" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h3 className="text-[13.5px] font-bold">الدرجة اللونية</h3>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#8F95A6]">
                      درجات ذهبية ودافئة منتقاة بعناية عشان تفضل الهوية واحدة — بتتلون بيها الأزرار والتظليل واللمسات الذهبية في التطبيق كله.
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="الدرجة اللونية">
                      {ACCENT_PRESETS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          aria-label={`الدرجة اللونية — ${p.label}`}
                          aria-pressed={accent === p.id}
                          onClick={() => setPrefMut.mutate({ key: "cust:accent", value: p.id })}
                          className={`flex items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-start text-[12px] font-bold ${
                            accent === p.id
                              ? "border border-[#D8B98A] bg-[#1B1E27] text-[#D8B98A]"
                              : "border border-[#242833] bg-[#1B1E27]"
                          }`}
                        >
                          <span
                            aria-hidden
                            className="h-[22px] w-[22px] shrink-0 rounded-full border border-white/20"
                            style={{ background: `linear-gradient(150deg, ${p.swatch} 0%, ${p.swatch} 60%, rgba(0,0,0,0.25) 130%)` }}
                          />
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Center 2b: the pre-existing appearance settings,
                      re-grouped here on their ORIGINAL keys
                      (setting:glassTransparency / setting:fontSize)
                      — the same controls also remain in their
                      sections below; both write the same prefs, so
                      no saved value can ever diverge or be lost. */}
                  <section aria-label="شفافية الزجاج وحجم خط القراءة" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h3 className="text-[13.5px] font-bold">الزجاج وخط القراءة</h3>
                    <div className="mt-1 divide-y divide-[#1E222C]">
                      <div className="py-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-medium">شفافية الزجاج (Liquid Glass)</p>
                            <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                              اسحب وشوف النتيجة فوراً على كل الكروت والأشرطة — كل ما النسبة تعلى، الزجاج يبقى أشفّ.
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full border border-[#242833] bg-[#1B1E27] px-2.5 py-1 text-[12px] font-bold text-[#D8B98A]">
                            {toAr(glassTransparencyShown)}٪
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-3">
                          <MixSlider
                            min={0}
                            max={100}
                            step={5}
                            value={glassTransparencyShown}
                            onChange={draftGlassTransparency}
                            onCommit={draftGlassTransparency}
                            ariaLabel="نسبة شفافية الزجاج"
                          />
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[10.5px] text-[#8F95A6]">
                          <span>أغمق</span>
                          <span>أشفّ</span>
                        </div>
                      </div>
                      <div className="py-3">
                        <p className="text-[12.5px] font-medium">حجم خط لوحة القراءة</p>
                        <div className="mt-2.5 flex gap-2" role="group" aria-label="حجم خط لوحة القراءة">
                          {["صغير", "متوسط", "كبير"].map((label, i) => (
                            <button
                              key={label}
                              type="button"
                              aria-label={`حجم خط القراءة — ${label}`}
                              aria-pressed={fontSizeIdx === i}
                              onClick={() => setPrefMut.mutate({ key: "setting:fontSize", value: String(i) })}
                              className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                                fontSizeIdx === i
                                  ? "bg-[#D8B98A] text-[#221806]"
                                  : "border border-[#242833] bg-[#1B1E27]"
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Center 2c (0.3.1): the patch's player behaviours —
                      saved toggles, ON by default, same keys as the
                      mirrors in the player's settings sheet. */}
                  <section aria-label="المشغّل والمتابعة" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h3 className="text-[13.5px] font-bold">المشغّل والمتابعة</h3>
                    <div className="mt-1 divide-y divide-[#1E222C]">
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">إيماءات المشغّل المصغّر</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            سحب المشغّل المصغّر لتحت بيقفله ويوقف الصوت، وسحبه يمين أو شمال بيبدّل السورة.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={miniGestures}
                          onToggle={() => togglePref("setting:miniGestures", miniGestures)}
                          label="إيماءات المشغّل المصغّر"
                        />
                      </div>
                      {/* 0.3.1 (Saif): sheet pull-down-to-close —
                          same gesture family as the mini player's,
                          ruled by setting:sheetDrag (default ON). */}
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">سحب الأوراق لأسفل للإغلاق</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            أوراق التطبيق السفلية (إعدادات المشغّل، التالي في القائمة، منتقي القوائم وغيرها) تتسحب لتحت بإصبعك من مقبضها أو من أولها وتتقفل، زي سحب المشغّل الكامل بالظبط.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={sheetDrag}
                          onToggle={() => togglePref("setting:sheetDrag", sheetDrag)}
                          label="سحب الأوراق لأسفل للإغلاق"
                        />
                      </div>
                      {/* 0.3.1 (Saif): the player's animated
                          ambient backdrop — colours from the
                          playing surah's own cover, drifting
                          slowly behind the still cover. */}
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">خلفية المشغّل المتحركة</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            حقول لون ناعمة وضبابية ورا الغلاف وعناصر المشغّل الكامل، بتتحرك بهدوء شديد وألوانها واخدة من صورة غلاف السورة اللي شغالة نفسها. الغلاف نفسه ثابت تماماً، وإيقافها بيرجع الخلفية الثابتة.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={playerBgMotion}
                          onToggle={() => togglePref("setting:playerBgMotion", playerBgMotion)}
                          label="خلفية المشغّل المتحركة"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">توسيط الآية الجارية أثناء المتابعة</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            متابعة التظليل بتخلي الآية المنوّرة حوالين نص لوحة القراءة بدل ما تنزل لآخرها.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={centerFollow}
                          onToggle={() => togglePref("setting:centerFollow", centerFollow)}
                          label="توسيط الآية الجارية أثناء المتابعة"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">التركيز على الآية الجارية</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            الآيات اللي مش شغالة تبقى ضبابية ومخفتة شوية في لوحة القراءة، والجارية بس هي الحادة والمنوّرة.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={verseFocus}
                          onToggle={() => togglePref("setting:verseFocus", verseFocus)}
                          label="التركيز على الآية الجارية"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Center 3: density · card size · corner radius */}
                  <section aria-label="كثافة الواجهة والكروت" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h3 className="text-[13.5px] font-bold">الكثافة والكروت</h3>
                    <div className="mt-1 divide-y divide-[#1E222C]">
                      <div className="py-3">
                        <p className="text-[12.5px] font-medium">كثافة الواجهة</p>
                        <div className="mt-2.5 flex gap-2" role="group" aria-label="كثافة الواجهة">
                          {(
                            [
                              { id: "comfortable", label: "مريحة" },
                              { id: "compact", label: "مدمجة" },
                            ] as const
                          ).map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              aria-label={`كثافة الواجهة — ${o.label}`}
                              aria-pressed={density === o.id}
                              onClick={() => setPrefMut.mutate({ key: "cust:density", value: o.id })}
                              className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                                density === o.id ? "bg-[#D8B98A] text-[#221806]" : "border border-[#242833] bg-[#1B1E27]"
                              }`}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="py-3">
                        <p className="text-[12.5px] font-medium">حجم الكروت والأغلفة</p>
                        <div className="mt-2.5 flex gap-2" role="group" aria-label="حجم الكروت والأغلفة">
                          {(
                            [
                              { id: "small", label: "صغير" },
                              { id: "standard", label: "قياسي" },
                              { id: "large", label: "كبير" },
                            ] as const
                          ).map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              aria-label={`حجم الكروت — ${o.label}`}
                              aria-pressed={cardSize === o.id}
                              onClick={() => setPrefMut.mutate({ key: "cust:cards", value: o.id })}
                              className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                                cardSize === o.id ? "bg-[#D8B98A] text-[#221806]" : "border border-[#242833] bg-[#1B1E27]"
                              }`}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="py-3">
                        <p className="text-[12.5px] font-medium">انحناءات الكروت</p>
                        <div className="mt-2.5 flex gap-2" role="group" aria-label="انحناءات الكروت">
                          {(
                            [
                              { id: "soft", label: "ناعمة" },
                              { id: "standard", label: "قياسية" },
                              { id: "round", label: "دائرية أكتر" },
                            ] as const
                          ).map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              aria-label={`انحناءات الكروت — ${o.label}`}
                              aria-pressed={radiusMode === o.id}
                              onClick={() => setPrefMut.mutate({ key: "cust:radius", value: o.id })}
                              className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                                radiusMode === o.id ? "bg-[#D8B98A] text-[#221806]" : "border border-[#242833] bg-[#1B1E27]"
                              }`}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Center 4: motion levels */}
                  <section aria-label="مستوى الحركة" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h3 className="text-[13.5px] font-bold">الحركة والمؤثرات</h3>
                    <div className="mt-2.5 flex gap-2" role="group" aria-label="مستوى الحركة">
                      {(
                        [
                          { id: "full", label: "كاملة" },
                          { id: "reduced", label: "مخفّضة" },
                          { id: "off", label: "مطفأة" },
                        ] as const
                      ).map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          aria-label={`مستوى الحركة — ${o.label}`}
                          aria-pressed={motionMode === o.id}
                          onClick={() => setPrefMut.mutate({ key: "cust:motion", value: o.id })}
                          className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                            motionMode === o.id ? "bg-[#D8B98A] text-[#221806]" : "border border-[#242833] bg-[#1B1E27]"
                          }`}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-[10.5px] leading-relaxed text-[#8F95A6]">
                      «مخفّضة» بتوقف الخلفيات المتحركة وحركات الشاشات وتبقي الانتقالات البسيطة، و«مطفأة» بتوقف كل حركة. ولو نظام جهازك نفسه مضبوط على تقليل الحركة، ده بيتحترم دايماً فوق أي اختيار هنا.
                    </p>
                  </section>

                  {/* Center 5: the bottom bar */}
                  <section aria-label="الشريط السفلي" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h3 className="text-[13.5px] font-bold">الشريط السفلي</h3>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-medium">إظهار أسماء التبويبات</p>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                          إيقافها يخلي الشريط أيقونات بس — والأسماء بتفضل مقروءة لقارئات الشاشة.
                        </p>
                      </div>
                      <ToggleSwitch
                        checked={navLabels}
                        onToggle={() => togglePref("cust:navLabels", navLabels)}
                        label="إظهار أسماء التبويبات في الشريط السفلي"
                      />
                    </div>
                    {/* 0.3.1: dock size — slim (default) trims the
                        unified dock's both halves; normal restores
                        the pre-patch sizes. One key (cust:dockSize)
                        so the tab bar and the mini player always
                        match as a single glass piece. */}
                    <div className="border-t border-[#1E222C] py-3">
                      <p className="text-[12.5px] font-medium">حجم الشريط السفلي والمشغّل المصغّر</p>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                        «رفيع» بيخلي الشريط والمشغّل المصغّر اللي فوقه أنحف وأخف، ومساحات اللمس بتفضل مريحة زي ما هي. و«عادي» بيرجّع المقاسات الأكبر.
                      </p>
                      <div className="mt-2.5 flex gap-2" role="group" aria-label="حجم الشريط السفلي والمشغّل المصغّر">
                        {(
                          [
                            { id: "slim", label: "رفيع" },
                            { id: "normal", label: "عادي" },
                          ] as const
                        ).map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            aria-label={`حجم الشريط السفلي والمشغّل المصغّر — ${o.label}`}
                            aria-pressed={dockSlim === (o.id === "slim")}
                            onClick={() => setPrefMut.mutate({ key: "cust:dockSize", value: o.id })}
                            className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                              dockSlim === (o.id === "slim") ? "bg-[#D8B98A] text-[#221806]" : "border border-[#242833] bg-[#1B1E27]"
                            }`}
                          >
                            {o.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {/* 0.3.2: ready-made playlists view — square tiles
                        (default) or full-width rows (cust:plView). */}
                    <div className="border-t border-[#1E222C] py-3">
                      <p className="text-[12.5px] font-medium">شكل عرض القوائم</p>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                        «مربعات» بيعرض كل القوائم في شبكة مربعات بصور أغلفة كبيرة، و«صفوف بالعرض» بيعرض كل قائمة في صف بعرض الشاشة — نفس المفتاح الموجود في تبويب قوائم التشغيل نفسه.
                      </p>
                      <div className="mt-2.5 flex gap-2" role="group" aria-label="شكل عرض القوائم">
                        {(
                          [
                            { id: "grid", label: "مربعات" },
                            { id: "rows", label: "صفوف بالعرض" },
                          ] as const
                        ).map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            aria-label={`شكل عرض القوائم — ${o.label}`}
                            aria-pressed={plView === o.id}
                            onClick={() => setPrefMut.mutate({ key: "cust:plView", value: o.id })}
                            className={`min-h-[44px] flex-1 rounded-full py-2 text-[12px] font-bold ${
                              plView === o.id ? "bg-[#D8B98A] text-[#221806]" : "border border-[#242833] bg-[#1B1E27]"
                            }`}
                          >
                            {o.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="divide-y divide-[#1E222C] border-t border-[#1E222C]">
                      {navOrderIds.map((id, idx) => {
                        const tab = TABS.find((t) => t.id === id);
                        if (!tab) return null;
                        return (
                          <div key={id} className="flex items-center justify-between gap-2 py-2.5">
                            <p className="min-w-0 flex-1 text-[12.5px] font-medium">{tab.label}</p>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                aria-label={`نقل تبويب ${tab.label} لليمين`}
                                disabled={idx === 0 || setPrefMut.isPending}
                                onClick={() => moveInList("cust:navOrder", navOrderIds, id, -1)}
                                className="ctrl-fixed relative flex h-[28px] w-[28px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[13px] font-bold disabled:opacity-35"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                aria-label={`نقل تبويب ${tab.label} لليسار`}
                                disabled={idx === navOrderIds.length - 1 || setPrefMut.isPending}
                                onClick={() => moveInList("cust:navOrder", navOrderIds, id, 1)}
                                className="ctrl-fixed relative flex h-[28px] w-[28px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[13px] font-bold disabled:opacity-35"
                              >
                                ↓
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Center 6: quick toggles */}
                  <section aria-label="مفاتيح سريعة" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h3 className="text-[13.5px] font-bold">مفاتيح سريعة</h3>
                    <div className="mt-1 divide-y divide-[#1E222C]">
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">سلسلة الأيام</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            عدّاد أيام الاستماع المتتالية في إحصائيات الرئيسية.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={showStreak}
                          onToggle={() => togglePref("cust:showStreak", showStreak)}
                          label="إظهار سلسلة الأيام في إحصائيات الرئيسية"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">آية اليوم</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            نفس مفتاح قسم آية اليوم في «أقسام الرئيسية» فوق — بيتحكموا في بعض.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={homeShow("ayah")}
                          onToggle={() => toggleHomeSection("ayah")}
                          label="إظهار آية اليوم في الرئيسية"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Center 7: the player, in its natural home — the
                      SAME pref keys the player's own sheet writes
                      (setting:syncMode / setting:syncOffset /
                      player:repeat1 / player:loop /
                      setting:translation / setting:wordbyword), so
                      the two surfaces can never disagree. */}
                  <section aria-label="المشغّل والتظليل" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h3 className="text-[13.5px] font-bold">المشغّل والتظليل</h3>
                    <div className="mt-1 divide-y divide-[#1E222C]">
                      <div className="py-3">
                        <p className="text-[12.5px] font-medium">وضع التظليل</p>
                        <div className="mt-2.5 flex gap-2" role="group" aria-label="وضع تظليل الكلمات">
                          {(
                            [
                              { id: "auto", label: "تلقائي" },
                              { id: "line", label: "سطر كامل" },
                              { id: "word", label: "كلمة بكلمة" },
                            ] as const
                          ).map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              aria-label={`وضع التظليل — ${m.label}`}
                              aria-pressed={syncMode === m.id}
                              onClick={() => setPrefMut.mutate({ key: "setting:syncMode", value: m.id })}
                              className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                                syncMode === m.id ? "bg-[#D8B98A] text-[#221806]" : "border border-[#242833] bg-[#1B1E27]"
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="py-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-[12.5px] font-medium">معايرة التظليل</p>
                          <span className="shrink-0 text-[11px] font-bold text-[#D8B98A]">
                            {(() => {
                              const v = syncOffsetDraft ?? syncOffset;
                              if (v === 0) return "بدون إزاحة";
                              const mag = toAr(Math.abs(v).toFixed(1)).replace(".", "٫");
                              return v > 0 ? `تقديم ${mag} ث` : `تأخير ${mag} ث`;
                            })()}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                          نفس معايرة ورقة المشغّل — إزاحة ثابتة بالثواني تتصلح بيها أي سابقة أو تأخير ثابت في التظليل، وبتتحفظ.
                        </p>
                        <div className="mt-3">
                          <MixSlider
                            min={-3}
                            max={3}
                            step={0.1}
                            value={syncOffsetDraft ?? syncOffset}
                            dir="ltr"
                            ariaLabel="معايرة التظليل بالثواني — موجب للتقديم وسالب للتأخير"
                            onChange={(v) => draftSyncOffset(v)}
                            onCommit={() => commitSyncOffset()}
                          />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[10px] font-medium text-[#8F95A6]">
                          <span>تأخير −٣ ث</span>
                          <span>تقديم +٣ ث</span>
                        </div>
                      </div>
                      <div className="py-3">
                        <p className="text-[12.5px] font-medium">التكرار الافتراضي</p>
                        <div className="mt-2.5 flex gap-2" role="group" aria-label="التكرار الافتراضي للمشغّل">
                          {(
                            [
                              { id: "off", label: "بدون تكرار" },
                              { id: "one", label: "تكرار واحد" },
                              { id: "all", label: "تكرار الكل" },
                            ] as const
                          ).map((o) => {
                            const active = o.id === "one" ? repeatOne : o.id === "all" ? loopAll : !repeatOne && !loopAll;
                            return (
                              <button
                                key={o.id}
                                type="button"
                                aria-label={`التكرار الافتراضي — ${o.label}`}
                                aria-pressed={active}
                                onClick={() => {
                                  setPrefMut.mutate({ key: "player:repeat1", value: o.id === "one" ? "1" : "0" });
                                  setPrefMut.mutate({ key: "player:loop", value: o.id === "all" ? "1" : "0" });
                                }}
                                className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                                  active ? "bg-[#D8B98A] text-[#221806]" : "border border-[#242833] bg-[#1B1E27]"
                                }`}
                              >
                                {o.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">إظهار الترجمة الإنجليزية</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            سطر الترجمة أسفل الآية في لوحة القراءة بالمشغّل الكامل.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={showTranslation}
                          onToggle={() => togglePref("setting:translation", showTranslation)}
                          label="إظهار الترجمة الإنجليزية في المشغّل"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">التظليل كلمة بكلمة</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            إيقافه يعرض الآية في المشغّل كنص عادي موحّد بدون تظليل متحرك.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={wordByWord}
                          onToggle={() => togglePref("setting:wordbyword", wordByWord)}
                          label="التظليل كلمة بكلمة في المشغّل"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Center 8: reset everything to the approved look */}
                  <section aria-label="إعادة التخصيص للافتراضي" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h3 className="text-[13.5px] font-bold">إعادة التخصيص للافتراضي</h3>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#8F95A6]">
                      بترجع كل اختيارات الشكل والتحكم هنا للشكل المعتمد الحالي: كل الأقسام ظاهرة بترتيبها، الذهبي الكلاسيكي، كثافة مريحة، حركة كاملة، وتسميات الشريط ظاهرة. مفضلتك ومتابعاتك وتنزيلاتك وقوائمك مش هتتأثر.
                    </p>
                    {confirmCustReset ? (
                      <div className="mt-3 rounded-[14px] border border-[#D8B98A]/40 bg-[#1B1E27] p-3">
                        <p className="text-[12px] font-bold leading-relaxed">متأكد؟ هترجع كل اختيارات التخصيص للافتراضي.</p>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            aria-label="تأكيد إعادة كل التخصيص للافتراضي"
                            disabled={setPrefMut.isPending}
                            onClick={resetCustomization}
                            className="rounded-full bg-[#D8B98A] px-4 py-1.5 text-[12px] font-bold text-[#221806] disabled:opacity-50"
                          >
                            أيوه، رجّع الافتراضي
                          </button>
                          <button
                            type="button"
                            aria-label="إلغاء إعادة التخصيص"
                            onClick={() => setConfirmCustReset(false)}
                            className="rounded-full border border-[#242833] px-4 py-1.5 text-[12px] font-bold"
                          >
                            إلغاء
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label="إعادة كل التخصيص للافتراضي"
                        onClick={() => setConfirmCustReset(true)}
                        className="mt-3 rounded-full border border-[#242833] bg-[#1B1E27] px-4 py-1.5 text-[12px] font-bold text-[#F4F5F8]"
                      >
                        إعادة كل التخصيص للافتراضي
                      </button>
                    )}
                  </section>

                  {/* Listening goal */}
                  <section aria-label="هدف الاستماع اليومي" className="mt-5 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-[13.5px] font-bold">هدف الاستماع اليومي</h2>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#8F95A6]">
                          ينعكس في إحصائيات الرئيسية — بخطوات {toAr(5)} دقائق.
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          aria-label="إنقاص هدف الاستماع اليومي ٥ دقائق"
                          disabled={goalMinutes <= 5 || setPrefMut.isPending}
                          onClick={() =>
                            setPrefMut.mutate({ key: "goal:dailyMinutes", value: String(Math.max(5, goalMinutes - 5)) })
                          }
                          className="flex h-[32px] w-[32px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[16px] font-bold disabled:opacity-40"
                        >
                          −
                        </button>
                        <span className="min-w-[64px] text-center text-[14px] font-bold">{toAr(goalMinutes)} دقيقة</span>
                        <button
                          type="button"
                          aria-label="زيادة هدف الاستماع اليومي ٥ دقائق"
                          disabled={goalMinutes >= 120 || setPrefMut.isPending}
                          onClick={() =>
                            setPrefMut.mutate({ key: "goal:dailyMinutes", value: String(Math.min(120, goalMinutes + 5)) })
                          }
                          className="flex h-[32px] w-[32px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[16px] font-bold disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Phase 17: weekly goal */}
                  <section aria-label="هدف الاستماع الأسبوعي" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-[13.5px] font-bold">هدف الاستماع الأسبوعي</h2>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#8F95A6]">
                          يظهر في إحصائيات الرئيسية جنب استماع الأسبوع وسلسلة أيامك الحقيقية — بخطوات {toAr(15)} دقيقة.
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          aria-label="إنقاص هدف الاستماع الأسبوعي ١٥ دقيقة"
                          disabled={weeklyGoalMinutes <= 15 || setPrefMut.isPending}
                          onClick={() =>
                            setPrefMut.mutate({
                              key: "goal:weeklyMinutes",
                              value: String(Math.max(15, weeklyGoalMinutes - 15)),
                            })
                          }
                          className="flex h-[32px] w-[32px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[16px] font-bold disabled:opacity-40"
                        >
                          −
                        </button>
                        <span className="min-w-[64px] text-center text-[14px] font-bold">
                          {toAr(weeklyGoalMinutes)} دقيقة
                        </span>
                        <button
                          type="button"
                          aria-label="زيادة هدف الاستماع الأسبوعي ١٥ دقيقة"
                          disabled={weeklyGoalMinutes >= 600 || setPrefMut.isPending}
                          onClick={() =>
                            setPrefMut.mutate({
                              key: "goal:weeklyMinutes",
                              value: String(Math.min(600, weeklyGoalMinutes + 15)),
                            })
                          }
                          className="flex h-[32px] w-[32px] items-center justify-center rounded-full border border-[#242833] bg-[#1B1E27] text-[16px] font-bold disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[11.5px] text-[#8F95A6]">
                      <span>سلسلة الأيام الحالية</span>
                      <span className="font-bold text-[#F4F5F8]">
                        {streakDays > 0 ? `${toAr(streakDays)} ${streakDays === 1 ? "يوم" : "أيام"}` : "لسه مبدأتش"}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#8F95A6]">
                      <span>استماع هذا الأسبوع</span>
                      <span className="font-bold text-[#F4F5F8]">{fmtTime(Math.floor(weekSeconds))}</span>
                    </div>
                  </section>

                  {/* Liquid Glass transparency — the design is live:
                      this very card is glass, so dragging the slider
                      re-tints the whole app under the user's finger
                      before the choice is even saved. The number IS
                      the transparency percent: higher = clearer. */}
                  <section aria-label="شفافية الزجاج" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-[13.5px] font-bold">شفافية الزجاج (Liquid Glass)</h2>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#8F95A6]">
                          اسحب وشوف النتيجة فوراً على كل الكروت والأشرطة في التطبيق — كل ما النسبة تعلى، الزجاج يبقى أشفّ واللي وراه يبان أكتر.
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-[#242833] bg-[#1B1E27] px-2.5 py-1 text-[12px] font-bold text-[#D8B98A]">
                        {toAr(glassTransparencyShown)}٪
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <MixSlider
                        min={0}
                        max={100}
                        step={5}
                        value={glassTransparencyShown}
                        onChange={draftGlassTransparency}
                        onCommit={draftGlassTransparency}
                        ariaLabel="نسبة شفافية الزجاج"
                      />
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[10.5px] text-[#8F95A6]">
                      <span>أغمق</span>
                      <span>أشفّ</span>
                    </div>
                    {glassTransparencyShown !== 0 && (
                      <button
                        type="button"
                        aria-label="إعادة شفافية الزجاج للوضع الافتراضي"
                        onClick={() => draftGlassTransparency(0)}
                        className="mt-3 rounded-full border border-[#242833] bg-[#1B1E27] px-3 py-1.5 text-[11.5px] font-bold text-[#D8B98A]"
                      >
                        إعادة للافتراضي ({toAr(0)}٪)
                      </button>
                    )}
                  </section>

                  {/* Player display toggles */}
                  <section aria-label="إعدادات المشغّل" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h2 className="text-[13.5px] font-bold">المشغّل والقراءة</h2>
                    <div className="mt-1 divide-y divide-[#1E222C]">
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">إظهار الترجمة الإنجليزية</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            سطر الترجمة أسفل الآية في لوحة القراءة بالمشغّل الكامل.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={showTranslation}
                          onToggle={() => togglePref("setting:translation", showTranslation)}
                          label="إظهار الترجمة الإنجليزية في المشغّل"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium">التظليل كلمة بكلمة</p>
                          <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                            إيقافه يعرض الآية في المشغّل كنص عادي موحّد بدون تظليل متحرك.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={wordByWord}
                          onToggle={() => togglePref("setting:wordbyword", wordByWord)}
                          label="التظليل كلمة بكلمة في المشغّل"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Phase 17: reading font size lives in Settings too
                      (same pref as the player's quick chips) */}
                  <section aria-label="حجم خط القراءة" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h2 className="text-[13.5px] font-bold">حجم خط لوحة القراءة</h2>
                    <div className="mt-2.5 flex gap-2" role="group" aria-label="حجم خط لوحة القراءة">
                      {["صغير", "متوسط", "كبير"].map((label, i) => (
                        <button
                          key={label}
                          type="button"
                          aria-label={`حجم خط القراءة — ${label}`}
                          aria-pressed={fontSizeIdx === i}
                          onClick={() => setPrefMut.mutate({ key: "setting:fontSize", value: String(i) })}
                          className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                            fontSizeIdx === i
                              ? "bg-[#D8B98A] text-[#221806]"
                              : "border border-[#242833] bg-[#1B1E27]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Phase 43: Salawat reminder — off by default,
                      the user opens it himself; the voiced
                      notification itself is the shell's job, this
                      card only saves the choice + the interval. */}
                  <section aria-label="تذكير الصلاة على النبي" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-[13.5px] font-bold">تذكير الصلاة على النبي ﷺ</h2>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#8F95A6]">
                          إشعار بصوت يقول: صلِّ على محمد — كل فترة تختارها
                        </p>
                      </div>
                      <ToggleSwitch
                        checked={salawatSaved.enabled}
                        onToggle={toggleSalawatReminder}
                        label="تذكير الصلاة على النبي ﷺ"
                      />
                    </div>
                    <div className="mt-3 flex gap-2" role="group" aria-label="فترة تذكير الصلاة على النبي">
                      {SALAWAT_INTERVALS.map((iv) => (
                        <button
                          key={iv.minutes}
                          type="button"
                          aria-label={`فترة تذكير الصلاة على النبي — ${iv.label}`}
                          aria-pressed={salawatSaved.intervalMinutes === iv.minutes}
                          onClick={() => saveSalawat({ ...salawatSaved, intervalMinutes: iv.minutes })}
                          className={`flex-1 rounded-full py-2 text-[12px] font-bold ${
                            salawatSaved.intervalMinutes === iv.minutes
                              ? "bg-[#D8B98A] text-[#221806]"
                              : "border border-[#242833] bg-[#1B1E27]"
                          }`}
                        >
                          {iv.label}
                        </button>
                      ))}
                    </div>
                    {salawatSaved.enabled && (
                      <p role="status" className="mt-2.5 text-[10.5px] leading-relaxed text-[#8F95A6]">
                        هيوصلك إشعار بصوت يقول «صلِّ على محمد» كل{" "}
                        {SALAWAT_INTERVALS.find((i) => i.minutes === salawatSaved.intervalMinutes)?.label ?? "ساعة"}{" "}
                        — والضغط عليه يفتح التطبيق على الرئيسية، من غير أي تشغيل تلقائي.
                      </p>
                    )}
                  </section>

                  {/* Phase 16: AI smart sync (optional, off by default) */}
                  <section aria-label="المزامنة الذكية" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-[13.5px] font-bold">المزامنة الذكية (اختياري)</h2>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#8F95A6]">
                          توقيتات كلمات حقيقية تُستخرج من صوت القارئ نفسه بنموذج تحويل كلام لنص، بدل
                          توزيع الكلمات على مدة الآية.
                        </p>
                      </div>
                      <ToggleSwitch
                        checked={aiEnabled}
                        onToggle={() => togglePref("ai:enabled", aiEnabled)}
                        label="تفعيل المزامنة الذكية"
                      />
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-[#8F95A6]">
                      الميزة اختيارية وتعمل افتراضياً عبر بوابة OmniRoute — بوابة متوافقة مع واجهة
                      OpenAI بتشتغل على جهازك انت: كمبيوترك على نفس الشبكة أو هاتفك نفسه، فاكتب في
                      «رابط البوابة» عنوانها الفعلي عندك (عنوانها القياسي على نفس الجهاز هو
                      http://localhost:20128/v1). لازم البوابة تقدّم تحويل الصوت لنص
                      (/audio/transcriptions) عبر مزوّد موصّل وراها، وجودة النسخ على قدّ المزوّد ده.
                      والرابط قابل للتعديل يدوياً لأي بوابة متوافقة مع OpenAI تدعم تحويل الصوت لنص.
                      بدون بوابة شغالة ومفتاح يعمل التطبيق بالتزامن الحالي عادي.
                      مفتاحك يتحفظ على هذا الجهاز فقط (لا يُخزَّن في خادم التطبيق أبداً) ولا يُرسل إلا إلى رابط البوابة الذي تدخله هنا،
                      ولا يُرسل للبوابة إلا ملف الآية الصوتي أثناء مزامنتها لأول مرة — وبعدها تعمل
                      التوقيتات من المحفوظ. لو كان عندك مفتاح محفوظ من إصدار أقدم، أعد لصقه هنا مرة
                      واحدة. ولحذف المفتاح نهائياً استخدم «مسح كل البيانات المحفوظة»
                      بالأسفل.
                    </p>
                    <div className="mt-3 space-y-3">
                      <div>
                        <label htmlFor="ai-base-url" className="mb-1 block text-[11.5px] font-medium text-[#C9CEDC]">
                          رابط البوابة (Base URL)
                        </label>
                        <input
                          id="ai-base-url"
                          type="url"
                          dir="ltr"
                          value={aiBaseIn ?? aiBaseUrl}
                          onChange={(e) => setAiBaseIn(e.target.value)}
                          placeholder={AI_DEFAULT_BASE_URL}
                          className="w-full rounded-[12px] border border-[#242833] bg-[#1B1E27] px-3 py-2 text-left text-[12.5px] text-[#F4F5F8] placeholder:text-[#5B6274]"
                        />
                        {aiSavedIsLegacyGroq && (aiBaseIn ?? aiBaseUrl).trim() === AI_LEGACY_GROQ_URL && (
                          <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#C9B795]">
                            ملحوظة: هذا الرابط محفوظ من إصدار أقدم (Groq) وسيظل يعمل كما هو كرابط
                            يدوي لو تركته. الافتراضي الجديد هو OmniRoute — امسح الرابط ثم احفظ
                            الإعدادات لتفعيل الافتراضي، أو اتركه كما هو.
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="ai-api-key" className="mb-1 block text-[11.5px] font-medium text-[#C9CEDC]">
                          مفتاح API
                        </label>
                        <input
                          id="ai-api-key"
                          type="password"
                          dir="ltr"
                          autoComplete="off"
                          value={aiKeyIn ?? aiApiKey}
                          onChange={(e) => setAiKeyIn(e.target.value)}
                          placeholder="sk-…"
                          className="w-full rounded-[12px] border border-[#242833] bg-[#1B1E27] px-3 py-2 text-left text-[12.5px] text-[#F4F5F8] placeholder:text-[#5B6274]"
                        />
                      </div>
                      <div>
                        <label htmlFor="ai-model" className="mb-1 block text-[11.5px] font-medium text-[#C9CEDC]">
                          اسم النموذج
                        </label>
                        <input
                          id="ai-model"
                          type="text"
                          dir="ltr"
                          value={aiModelIn ?? aiModel}
                          onChange={(e) => setAiModelIn(e.target.value)}
                          placeholder={AI_DEFAULT_MODEL}
                          className="w-full rounded-[12px] border border-[#242833] bg-[#1B1E27] px-3 py-2 text-left text-[12.5px] text-[#F4F5F8] placeholder:text-[#5B6274]"
                        />
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-label="حفظ إعدادات المزامنة الذكية"
                        disabled={setPrefMut.isPending}
                        onClick={saveAiSettings}
                        className="rounded-full bg-[#D8B98A] px-4 py-1.5 text-[12px] font-bold text-[#221806] disabled:opacity-50"
                      >
                        حفظ الإعدادات
                      </button>
                      <button
                        type="button"
                        aria-label="اختبار الاتصال بخدمة المزامنة الذكية"
                        disabled={aiTest.state === "busy"}
                        onClick={() => void runAiTest()}
                        className="rounded-full border border-[#242833] bg-[#1B1E27] px-4 py-1.5 text-[12px] font-bold disabled:opacity-50"
                      >
                        اختبار الاتصال
                      </button>
                      <span className="text-[11px] text-[#8F95A6]">
                        آيات مُزامنة ذكياً حتى الآن: {toAr(aiSyncedCount)}
                      </span>
                    </div>
                    {aiTest.state !== "idle" && (
                      <p
                        role="status"
                        className={`mt-2 text-[11.5px] leading-relaxed ${
                          aiTest.state === "ok"
                            ? "text-[#3ECF7A]"
                            : aiTest.state === "fail"
                              ? "text-[#F0B4B4]"
                              : "text-[#8F95A6]"
                        }`}
                      >
                        {aiTest.msg}
                      </p>
                    )}
                    {aiNote && (
                      <p role="status" className="mt-2 text-[11.5px] leading-relaxed text-[#F0B4B4]">
                        {aiNote}
                      </p>
                    )}
                    {/* Phase 17: whole-surah bulk sync */}
                    <div className="mt-3 border-t border-[#1E222C] pt-3">
                      <p className="text-[12px] font-bold">مزامنة السورة كاملة</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#8F95A6]">
                        بتعالج آيات سورة {curSurahName} (اللي في المشغّل دلوقتي) واحدة ورا التانية في
                        الخلفية، وكل آية بتتزامن بتتحفظ فوراً. محتاجة التفعيل ومفتاح صالح فوق.
                      </p>
                      {aiBulk ? (
                        <div className="mt-2.5">
                          <div
                            className="h-[6px] overflow-hidden rounded-full bg-[#262B36]"
                            role="progressbar"
                            aria-label="تقدم مزامنة السورة كاملة"
                            aria-valuenow={aiBulk.total > 0 ? Math.round((aiBulk.done / aiBulk.total) * 100) : 0}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          >
                            <div
                              className="h-full rounded-full bg-[#D8B98A] transition-[width] duration-500"
                              style={{
                                width: `${aiBulk.total > 0 ? Math.round((aiBulk.done / aiBulk.total) * 100) : 0}%`,
                              }}
                            />
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-[11px] text-[#8F95A6]" role="status">
                              اتزامن {toAr(aiBulk.done)} من {toAr(aiBulk.total)} آية
                            </span>
                            <button
                              type="button"
                              aria-label="إيقاف مزامنة السورة كاملة"
                              onClick={stopAiBulkSync}
                              className="rounded-full border border-[#7A3B3B] px-3 py-1 text-[11px] font-bold text-[#F0B4B4]"
                            >
                              إيقاف
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`مزامنة سورة ${curSurahName} كاملة بالذكاء الاصطناعي`}
                          disabled={!aiEnabled || !aiApiKey || !track.ayahSrc}
                          onClick={() => void startAiBulkSync()}
                          className="mt-2.5 rounded-full bg-[#D8B98A] px-4 py-1.5 text-[12px] font-bold text-[#221806] disabled:opacity-40"
                        >
                          مزامنة السورة كاملة ({curSurahName})
                        </button>
                      )}
                      {!track.ayahSrc && (
                        <p className="mt-1.5 text-[10.5px] text-[#8F95A6]">
                          القارئ الحالي بصوت ملف كامل — بدّل لقارئ بملفات آية بآية عشان المزامنة الشاملة.
                        </p>
                      )}
                    </div>
                  </section>

                  {/* My data */}
                  <section aria-label="بياناتي" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <h2 className="text-[13.5px] font-bold">بياناتي</h2>
                    <dl className="mt-2 space-y-2 text-[12px]">
                      <div className="flex items-center justify-between">
                        <dt className="text-[#8F95A6]">السور المفضلة</dt>
                        <dd className="font-bold">{toAr(favTracks.length)}</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[#8F95A6]">القرّاء المتابَعون</dt>
                        <dd className="font-bold">{toAr(followedCount)}</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[#8F95A6]">مزيج الأصوات المحيطة</dt>
                        <dd className="font-bold">
                          {mixSaved ? "محفوظ — النسب فقط، والتشغيل يدوي دائماً" : "غير محفوظ"}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[#8F95A6]">آخر مصدر تفسير</dt>
                        <dd className="font-bold">{savedSourceLabel}</dd>
                      </div>
                    </dl>
                    {confirmClear ? (
                      <div className="mt-4 rounded-[14px] border border-[#D8B98A]/40 bg-[#1B1E27] p-3">
                        <p className="text-[12px] font-bold leading-relaxed">
                          متأكد؟ هيتمسح كل المحفوظ: المفضلة والمتابعة والتنزيلات والمزيج والإعدادات، وترجع كل حاجة للافتراضي.
                        </p>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            aria-label="تأكيد مسح كل البيانات المحفوظة"
                            disabled={clearMut.isPending}
                            onClick={() => clearMut.mutate()}
                            className="rounded-full bg-[#D8B98A] px-4 py-1.5 text-[12px] font-bold text-[#221806] disabled:opacity-50"
                          >
                            أيوه، امسح الكل
                          </button>
                          <button
                            type="button"
                            aria-label="إلغاء مسح البيانات"
                            onClick={() => setConfirmClear(false)}
                            className="rounded-full border border-[#242833] px-4 py-1.5 text-[12px] font-bold"
                          >
                            إلغاء
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label="مسح كل البيانات المحفوظة"
                        onClick={() => setConfirmClear(true)}
                        className="mt-4 rounded-full border border-[#242833] bg-[#1B1E27] px-4 py-1.5 text-[12px] font-bold text-[#F4F5F8]"
                      >
                        مسح كل البيانات المحفوظة
                      </button>
                    )}
                  </section>

                  {/* About */}
                  <section aria-label="حول التطبيق" className="mt-4 rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <div>
                      <h2 className="text-[13.5px] font-bold">حول</h2>
                      <p className="text-[11px] text-[#8F95A6]">Quranify — استماع وقراءة وتفسير في مكان واحد</p>
                    </div>
                    <ul className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-[#A9B0C0]">
                      <li>بيانات القرآن والتفسير من Quran.com</li>
                      <li>صور صفحات المصحف: مصحف المدينة المنورة الحقيقي، صفحة صفحة — من خدمة القرآن بجامعة الملك سعود (quran.ksu.edu.sa)</li>
                      <li>صوت التلاوة: mp3quran وEveryAyah وIslamic Network — بمصادر بديلة لنفس القارئ عند تعذّر مصدر</li>
                      <li>صور القرّاء: Wikimedia Commons وصفحات القرّاء في way2quran وnourelquran وquran-uni</li>
                      <li>أغلفة السور: صورة فوتوغرافية حقيقية لكل سورة تعبّر عن موضوعها — من Wikimedia Commons (تراخيص حرة)</li>
                      <li>الأصوات الخلفية: تسجيلات طبيعية من Wikimedia Commons</li>
                      <li>التشغيل في الخلفية: التلاوة تكمّل وانت بره التطبيق أو الشاشة مقفولة، مع تحكّم كامل من شاشة القفل والإشعارات (تشغيل/إيقاف، السورة التالية/السابقة، تقديم وترجيع) — زي تطبيقات الموسيقى</li>
                      <li>المزامنة الذكية (اختيارية ومطفأة افتراضياً): خدمة تحويل كلام لنص يختارها المستخدم ويدخل مفتاحه بنفسه</li>
                      <li>أغلفة القصص: نقوش غوستاف دوريه (ملكية عامة) من Wikimedia Commons</li>
                      <li>مواعيد الصلاة: خدمة Aladhan بطريقة حساب الهيئة المصرية العامة للمساحة، لمدينتك أو موقع جهازك</li>
                      <li>أذكار الصباح والمساء: نصوص «حصن المسلم» حرفياً من hisnmuslim.com</li>
                      <li>راديو القرآن: البث المباشر لإذاعة القرآن الكريم من القاهرة</li>
                      <li>تنبيه الصلاة: إشعار قبل الصلاة بخمس دقائق — بصوت ناعم وهادئ أو صامت حسب اختيارك في إعدادات الصلاة، وعمره ما بيكون صوت أذان</li>
                      <li>المظهر: داكن فقط</li>
                      <li>الإصدار {toAr(currentVersion)}</li>
                    </ul>
                    <UpdateSection
                      currentVersion={currentVersion}
                      latest={knownLatest}
                      lastCheckAt={Number(prefMap.get("update:lastCheck") ?? "") || 0}
                      ignoredVersion={(prefMap.get("update:ignoredVersion") ?? "").trim()}
                      checking={updateChecking}
                      checkNote={updateCheckNote}
                      autoCheck={autoCheckUpdates}
                      onToggleAutoCheck={toggleAutoCheckUpdates}
                      onCheckNow={() => void checkForUpdatesNow()}
                      onShowSheet={() => setUpdateSheetOpen(true)}
                      onIgnore={ignoreUpdate}
                      onUnignore={unignoreUpdate}
                    />
                    <CertSafetySection />
                  </section>
                </div>
              </main>
            ) : (
            <main className="anim-screen no-scrollbar flex-1 overflow-y-auto px-5 pt-safe">
              {/* 0.3.0 Customization Center: the content column is
                  a flex column so each section below can take its
                  user-chosen place via homeSectionStyle (flex
                  order + display) without moving any markup. The
                  header, search, banner and Mushaf card keep order
                  0 — they always stay on top, in this order. */}
              <div className="flex flex-col pb-5 pt-4">
                {/* Header — Phase 52 (preview alignment): the
                    preview's home-top, verbatim in shape: a gold
                    salam line, a 23px/800 time-of-day greeting, a
                    soft one-line question, and a 42px circular glass
                    icon button on the other side (it still opens the
                    listening stats, as before). Phase 54 correction
                    (user order): the greeting carries NO user name —
                    the app is for everyone, so it stays time-only
                    («صباح الخير» / «مساء الخير»); a full sweep found
                    this was the only name-personalised string in the
                    whole UI. */}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[13.5px] font-medium text-[#D8B98A]">السلام عليكم ورحمة الله</p>
                    <h1 className="mt-[6px] text-[27px] font-semibold leading-tight">
                      {new Date().getHours() < 12 ? "صباح الخير" : "مساء الخير"}
                    </h1>
                    <p className="mt-[6px] text-[14px] font-light text-[#A9B0C0]">إيه اللي هتسمعه النهاردة؟</p>
                  </div>
                  <button
                    type="button"
                    aria-label="إحصائيات الاستماع"
                    onClick={() => statsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
                    className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-[#242833] bg-[#14161D] text-[#D8B98A]"
                  >
                    <ChartIcon />
                  </button>
                </div>

                {/* Phase 52: the preview's search bar under the
                    greeting — a 50px glass pill that opens the same
                    Quran text search the بحث tab opens. */}
                <button
                  type="button"
                  aria-label="ابحث عن سورة أو قارئ"
                  onClick={() => setQsearchOpen(true)}
                  className="mt-[18px] flex h-[52px] w-full items-center gap-2.5 rounded-full border border-[#242833] bg-[#14161D] px-4 text-start text-[13.5px] text-[#8F95A6]"
                >
                  <SearchIcon size={18} />
                  <span>ابحث عن سورة أو قارئ…</span>
                </button>

                {/* Info banner */}
                <button
                  type="button"
                  aria-label="تمت إضافة ٨ قرّاء جدد — اضغط للاستكشاف"
                  onClick={() => openReciters("reciters")}
                  className="mt-4 flex w-full items-center gap-3 rounded-[14px] border border-[#242833] bg-[#14161D] px-3 py-[10px] text-start"
                >
                  <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border border-[#D8B98A]/35 bg-[#D8B98A]/12 text-[#D8B98A]">
                    <MusicIcon />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium leading-snug">تمت إضافة ٨ قرّاء جدد</span>
                    <span className="block text-[11.5px] leading-snug text-[#8F95A6]">علي جابر · الطبلاوي · رعد الكردي وغيرهم — اضغط للاستكشاف</span>
                  </span>
                  <span className="shrink-0 text-[#8F95A6]">
                    <ChevronIcon />
                  </span>
                </button>

                {/* Phase 21: the Mushaf card — the full Madani
                    mushaf inside the app. Opens at the last-read
                    page; the subtitle says so honestly. */}
                <button
                  type="button"
                  aria-label={`فتح المصحف — مصحف المدينة المنورة كاملاً، آخر صفحة مقروءة ${toAr(mushafPage)}`}
                  onClick={() => openMushaf()}
                  className="mt-4 flex w-full items-center gap-3 rounded-[14px] border border-[#D8B98A]/40 bg-[#14161D] px-3.5 py-3.5 text-start transition-transform active:scale-[0.99]"
                >
                  <img decoding="async"
                    src={mushafCard}
                    alt=""
                    loading="lazy"
                    className="h-[52px] w-[52px] shrink-0 rounded-[9px] border border-[#D8B98A]/35 object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold leading-snug">المصحف</span>
                    <span className="mt-0.5 block text-[11.5px] leading-snug text-[#8F95A6]">
                      مصحف المدينة المنورة كاملاً — {toAr(MUSHAF_TOTAL_PAGES)} صفحة بصور الصفحات الحقيقية
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium leading-snug text-[#D8B98A]">
                      {mushafPage > 1
                        ? `آخر صفحة مقروءة: ${toAr(mushafPage)} — اضغط للمتابعة من حيث وقفت`
                        : "اضغط للبدء من الفاتحة"}
                      {mushafBookmark !== null ? ` · إشارتك عند صفحة ${toAr(mushafBookmark)}` : ""}
                    </span>
                  </span>
                  <span className="shrink-0 text-[#8F95A6]">
                    <ChevronIcon />
                  </span>
                </button>

                {/* Phase 17: REAL continue-listening card — the exact
                    saved point (reciter + surah + ayah + second). It
                    only ever PLAYS on this explicit tap; opening the
                    app never starts any sound. */}
                {resumeSaved && (
                  <button
                    type="button"
                    aria-label={`متابعة الاستماع — ${resumeSaved.title} بصوت ${resumeSaved.sub}، من الآية ${toAr(resumeSaved.ayah)}`}
                    onClick={() => {
                      const t = makeTrack(
                        resumeSaved.title,
                        resumeSaved.sub,
                        SURAH_NAMES[resumeSaved.surah] ?? "",
                        resumeSaved.surah,
                      );
                      loadTrack(t, Math.max(0, resumeSaved.sec - 1), true);
                    }}
                    style={homeSectionStyle("resume")}
                    className="mt-4 flex w-full items-center gap-3 rounded-[14px] border border-[#D8B98A]/35 bg-[#14161D] px-3 py-3 text-start transition-transform active:scale-[0.99]"
                  >
                    <span className="block h-[46px] w-[46px] shrink-0 overflow-hidden rounded-[9px] border border-[#273245]">
                      <SurahCover
                        surahNum={resumeSaved.surah}
                        name={SURAH_NAMES[resumeSaved.surah] ?? ""}
                        variant="thumb"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10.5px] font-bold text-[#D8B98A]">متابعة الاستماع</span>
                      <span className="block clamp-2 text-[13.5px] font-bold leading-snug">
                        {resumeSaved.title} — {resumeSaved.sub}
                      </span>
                      <span className="block text-[10.5px] text-[#8F95A6]">
                        من الآية {toAr(resumeSaved.ayah)} · {fmtTime(resumeSaved.sec)}
                      </span>
                    </span>
                    <span className="play-btn flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full">
                      <PlayIcon size={14} />
                    </span>
                  </button>
                )}

                {/* Phase 17: Ayah of the Day — a real ayah whose text
                    comes from Quran.com (daily deterministic pick from
                    verified references), with tafsir + play actions. */}
                {(() => {
                  const [ds, da] = dailyAyahRef();
                  const dv = dailyVerses?.find((v) => v.num === da);
                  return (
                    <section
                      aria-label="آية اليوم"
                      style={homeSectionStyle("ayah")}
                      className="relative mt-8 border-b border-white/[0.055] border-t border-[#D8B98A]/30 px-1.5 pb-7 pt-8 text-center"
                    >
                      {/* 0.3.0 Phase 4 (preview .ayah): آية اليوم is
                          an OPEN manuscript moment, not a card — the
                          Phase 52 box, its corner glow and its pill
                          tag are gone. A gold hairline runs above
                          with a small gold diamond at its centre, a
                          faint hairline below; the ayah stands large
                          in Amiri Quran (the mushaf face, untouched)
                          with its reference and the two pill actions
                          centred under it. */}
                      <span
                        aria-hidden
                        className="absolute -top-[5px] left-1/2 h-[9px] w-[9px] -translate-x-1/2 rotate-45 bg-[#D8B98A]"
                      />
                      <h2 className="text-[12.5px] font-medium text-[#D8B98A]">آية اليوم</h2>
                      <p className="font-quran mt-[18px] text-[29px] leading-[2.1] text-[#FCF8EE]">
                        {dv ? dv.words.map((w) => w.text).join(" ") : "…"}
                      </p>
                      <p className="mt-1 text-[13px] font-light text-[#A9B0C0]">
                        سورة {SURAH_NAMES[ds]} · الآية {toAr(da)}
                      </p>
                      <div className="mt-[22px] flex justify-center gap-2.5">
                        <button
                          type="button"
                          aria-label={`تشغيل آية اليوم — سورة ${SURAH_NAMES[ds]} الآية ${toAr(da)} بصوت ${favReciterName}`}
                          onClick={() => playSearchResult(ds, da)}
                          className="inline-flex h-[46px] items-center justify-center gap-2 play-btn rounded-full px-6 text-[14px] font-semibold"
                        >
                          <PlayIcon size={12} />
                          استمع للآية
                        </button>
                        <button
                          type="button"
                          aria-label={`تفسير آية اليوم — سورة ${SURAH_NAMES[ds]} الآية ${toAr(da)}`}
                          onClick={() => openTafsir(ds, da)}
                          className="inline-flex h-[46px] items-center justify-center rounded-full border border-[#2A2F3C] px-[22px] text-[14px] font-medium text-[#F5F0E6]"
                        >
                          التفسير
                        </button>
                      </div>
                      {/* Phase 32: the home-screen-widget equivalent —
                          آية اليوم and one-tap resume of the last
                          surah live on the same card. */}
                      {resumeSaved && (
                        <button
                          type="button"
                          aria-label={`استئناف آخر سورة — ${resumeSaved.title} بصوت ${resumeSaved.sub}، من الآية ${toAr(resumeSaved.ayah)}`}
                          onClick={() => {
                            const t = makeTrack(
                              resumeSaved.title,
                              resumeSaved.sub,
                              SURAH_NAMES[resumeSaved.surah] ?? "",
                              resumeSaved.surah,
                            );
                            loadTrack(t, Math.max(0, resumeSaved.sec - 1), true);
                          }}
                          className="relative mt-3 flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D8B98A]/45 bg-[#D8B98A]/10 px-3 py-2 text-[12px] font-bold text-[#D8B98A] transition-transform active:scale-[0.99]"
                        >
                          <PlayIcon size={11} />
                          استئناف آخر سورة — {resumeSaved.title}
                        </button>
                      )}
                    </section>
                  );
                })()}

                {/* 0.3.0 Phase 4: prayer · khatma · radio · azkar ·
                    tasbih form ONE grouped glass list (the approved
                    preview's language — a single container, hairline
                    dividers, image/icon rows) instead of five separate
                    look-alike cards. The glass lives on this one
                    container; the rows inside are transparent. */}
                <div style={homeSectionStyle("tools")} className="mt-4 divide-y divide-white/[0.055] overflow-hidden rounded-[20px] border border-[#242833] bg-[#14161D]">
                {/* Phase 32: next-prayer card */}
                <HomeNavCard
                  label={
                    nextPrayer
                      ? `مواعيد الصلاة — التالية ${nextPrayer.name} ${fmtClock(nextPrayer.time)} في ${prayerLoc.label}، اضغط لكل المواعيد`
                      : "مواعيد الصلاة — اضغط لعرض مواعيد اليوم"
                  }
                  onClick={() => setUtility("prayer")}
                  icon={<MoonIcon size={20} />}
                >
                    <span className="block text-[10.5px] font-bold text-[#D8B98A]">مواعيد الصلاة · {prayerLoc.label}</span>
                    {nextPrayer ? (
                      <span className="block clamp-2 text-[13.5px] font-bold leading-snug">
                        {nextPrayer.name} {fmtClock(nextPrayer.time)}
                        {nextPrayer.tomorrow ? " غداً" : ""} — يتبقّى{" "}
                        <CountdownTo ts={nextPrayer.ts} />
                      </span>
                    ) : (
                      <span className="block text-[13px] font-bold leading-snug">
                        {prayerQuery.isError ? "تعذّر التحميل — اضغط للمحاولة" : "جارٍ تحميل مواعيد اليوم…"}
                      </span>
                    )}
                    {prayerAlert5 && (
                      <span className="block text-[10px] text-[#8F95A6]">التنبيه قبل الصلاة بـ٥ دقائق مفعّل</span>
                    )}
                </HomeNavCard>

                {/* Phase 32: khatma card */}
                <HomeNavCard
                  label={
                    khatmaPlan
                      ? `خطة الختمة — أتممت ${toAr(khatmaPlan.done.length)} من ${toAr(khatmaPlan.d)} يوم، اضغط للتفاصيل`
                      : "خطة الختمة — اختر ختمة في ٣٠ أو ٦٠ أو ٩٠ يوم"
                  }
                  onClick={() => setUtility("khatma")}
                  icon={<BookIcon size={18} />}
                >
                    <span className="block text-[10.5px] font-bold text-[#D8B98A]">خطة الختمة</span>
                    {khatmaPlan ? (
                      <>
                        <span className="block clamp-2 text-[13.5px] font-bold leading-snug">
                          {khatmaPlan.done.length >= khatmaPlan.d
                            ? "أتممت الختمة — تقبّل الله"
                            : khatmaTodayIdx >= 0 && khatmaTodayIdx < khatmaPlan.d
                              ? `اليوم ${toAr(khatmaTodayIdx + 1)} من ${toAr(khatmaPlan.d)} — ورد اليوم: ${khatmaRangeLabel(khatmaPortion(khatmaPlan.d, khatmaTodayIdx))}`
                              : `أتممت ${toAr(khatmaPlan.done.length)} من ${toAr(khatmaPlan.d)} يوم`}
                        </span>
                        <span className="mt-1.5 block h-[5px] overflow-hidden rounded-full bg-[#262B36]" aria-hidden>
                          <span
                            className="block h-full rounded-full bg-[linear-gradient(90deg,#B8935A,#D8B98A)]"
                            style={{ width: `${(khatmaPlan.done.length / khatmaPlan.d) * 100}%` }}
                          />
                        </span>
                      </>
                    ) : (
                      <span className="block clamp-2 text-[13px] font-bold leading-snug">
                        اختم القرآن استماعاً في ٣٠ أو ٦٠ أو ٩٠ يوم — ورد يومي محسوب ومتابَع
                      </span>
                    )}
                </HomeNavCard>

                {/* Phase 32: live radio card */}
                <section
                  aria-label="راديو القرآن — بث مباشر"
                  className="flex items-center gap-3 px-4 py-3.5"
                >
                  <button
                    type="button"
                    aria-label={
                      radioStatus === "playing" || radioStatus === "loading"
                        ? "إيقاف راديو القرآن مؤقتاً"
                        : "تشغيل راديو القرآن — بث مباشر من القاهرة"
                    }
                    aria-pressed={radioStatus === "playing" || radioStatus === "loading"}
                    onClick={toggleRadio}
                    className="play-btn flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full transition-transform active:scale-95"
                  >
                    {radioStatus === "loading" ? (
                      <span aria-hidden className="h-[16px] w-[16px] animate-spin rounded-full border-2 border-current border-t-transparent" />
                    ) : radioStatus === "playing" ? (
                      <PauseIcon size={16} />
                    ) : (
                      <PlayIcon size={16} />
                    )}
                  </button>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[13.5px] font-bold leading-snug">
                      {RADIO_STATION}
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E5534B]/15 px-2 py-[2px] text-[9px] font-bold text-[#E5534B]">
                        <span aria-hidden className="h-[5px] w-[5px] rounded-full bg-[#E5534B]" />
                        مباشر
                      </span>
                    </span>
                    <span className="block text-[11px] leading-snug text-[#8F95A6]" role="status">
                      {radioStatus === "error"
                        ? "تعذّر الاتصال بالبث — اضغط التشغيل للمحاولة من جديد"
                        : radioStatus === "playing"
                          ? "يُبث الآن من القاهرة — تلاوات وبرامج على مدار الساعة"
                          : radioStatus === "loading"
                            ? "جارٍ الاتصال بالبث…"
                            : `${RADIO_SUB} — تلاوات وبرامج على مدار الساعة`}
                    </span>
                  </span>
                  <span className="shrink-0 text-[#D8B98A]">
                    <RadioIcon size={19} />
                  </span>
                </section>

                {/* Phase 32: azkar + tasbih entry row */}
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <HomeEntryTile
                    label="فتح أذكار الصباح والمساء من حصن المسلم"
                    onClick={() => {
                      setAzkarTab(azkarAutoTab());
                      setUtility("azkar");
                    }}
                    icon={<SunIcon size={17} />}
                    title="الأذكار"
                    sub="الصباح والمساء · حصن المسلم"
                  />
                  <HomeEntryTile
                    label="فتح السبحة — عدّاد تسبيح"
                    onClick={() => setUtility("tasbih")}
                    icon={<BeadsIcon size={17} />}
                    title="السبحة"
                    className="border-s border-white/[0.055]"
                    sub={
                      <>
                        مجموع اليوم {toAr(tasbihDayCount)} · الإجمالي {toAr(tasbihTotal)}
                      </>
                    }
                  />
                </div>

                </div>

                {/* Hotfix (0.3.0): favourite-reciter hero — REAL state
                    only. The old hero was hard-coded (عبد الباسط +
                    «من مفضلتك» + a fixed Yusuf resume point) and showed
                    on a clean first run to a user who had followed and
                    heard nothing. Now the section renders ONLY when the
                    user has actually followed a reciter (an explicit
                    follow:… pref — every defaultFollowed is false), and
                    its «تابع الاستماع» button appears ONLY alongside a
                    real saved resume point FOR THAT reciter, resuming
                    the exact saved surah/second. The general resume
                    card (Phase 17, above) covers any other reciter. */}
                {followedReciter && (
                  <section aria-label="القارئ المفضل" style={homeSectionStyle("hero")} className="mt-5 flex items-center gap-4">
                    <button
                      type="button"
                      aria-label={`فتح صفحة القارئ ${followedReciter.name}`}
                      onClick={() => openReciterPage(followedReciter.name)}
                      className="flex min-w-0 flex-1 items-center gap-4 text-start"
                    >
                      <ReciterPhoto name={followedReciter.name} size={62} tone={followedReciter.tone} eager />
                      <span className="min-w-0">
                        <span className="block text-[12px] text-[#8F95A6]">من مفضلتك</span>
                        <span className="mt-0.5 block clamp-2 text-[17px] font-bold leading-snug">
                          {followedReciter.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-medium text-[#D8B98A]">عرض صفحته وسوره المسجلة</span>
                      </span>
                    </button>
                    {resumeSaved && resumeSaved.sub === followedReciter.name && (
                      <button
                        type="button"
                        aria-label={`تابع الاستماع — ${resumeSaved.title} بصوت ${resumeSaved.sub}، من الآية ${toAr(resumeSaved.ayah)}`}
                        onClick={() => {
                          const t = makeTrack(
                            resumeSaved.title,
                            resumeSaved.sub,
                            SURAH_NAMES[resumeSaved.surah] ?? "",
                            resumeSaved.surah,
                          );
                          /* The exact saved second — no back-off:
                             this button promises the real point. */
                          loadTrack(t, resumeSaved.sec, true);
                        }}
                        className="inline-flex shrink-0 items-center gap-1.5 play-btn rounded-full px-3.5 py-1.5 text-[12px] font-bold"
                      >
                        <PlayIcon size={11} />
                        تابع الاستماع
                      </button>
                    )}
                  </section>
                )}

                {/* Prophet stories */}
                <section aria-label="قصص الأنبياء" style={homeSectionStyle("stories")} className="mt-6">
                  <SectionHeader title="جرّب قصص الأنبياء" onAll={openPlaylists} />
                  <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
                    {STORIES.map((s) => (
                      <article
                        key={s.id}
                        className="w-[160px] shrink-0 rounded-[14px] border border-[#242833] bg-[#14161D] p-2"
                      >
                        <div className="h-[88px] overflow-hidden rounded-[9px] border border-[#273245]">
                          <StoryCover kind={s.art} />
                        </div>
                        <h3 className="mt-2 text-[12.5px] font-bold leading-snug">{s.title}</h3>
                        <p className="mt-0.5 text-[9.5px] leading-relaxed text-[#8F95A6]">{s.meta}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <button
                            type="button"
                            aria-label={`استمع إلى حكاية ${s.title} من الحلقة ١`}
                            onClick={() => listenToEpisode(s.id, 0)}
                            className="inline-flex items-center gap-1 play-btn rounded-full px-3 py-1 text-[11px] font-bold"
                          >
                            <PlayIcon size={9} />
                            استمع
                          </button>
                          <button
                            type="button"
                            aria-label={`فتح قصة ${s.title} وحلقاتها`}
                            onClick={() => openStory(s.id)}
                            className="rounded-full border border-[#242833] px-3 py-1 text-[11px] font-bold text-[#F4F5F8]"
                          >
                            الحلقات
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Favorites */}
                <section aria-label="المفضلة لديك" style={homeSectionStyle("favorites")} className="mt-5">
                  <SectionHeader title="المفضلة لديك" onAll={() => openPlaylist("fav")} />
                  <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-2">
                    {favSurahNums.length === 0 && (
                      <p className="px-1 py-1.5 text-[11.5px] leading-relaxed text-[#8F95A6]">
                        لسه مفيش مفضلة — دوس على القلب في المشغّل أو صفحة أي قارئ وهتظهر السورة هنا.
                      </p>
                    )}
                    {FAV_SURAHS.map((f) => {
                      const fav = getPref(`fav:surah:${f.id}`, false);
                      /* Phase 37 fix: this row used to render the
                         three tiles UNCONDITIONALLY — `fav` only
                         styled the heart, so un-hearting يوسف/الكهف/
                         الرحمن emptied the heart but the tile stayed
                         in «المفضلة لديك» (the المفضلة playlist list
                         filtered by the same prefs correctly). The
                         shelf now follows the prefs like every other
                         surface: a removed surah leaves the row. */
                      if (!fav) return null;
                      return (
                        <article key={f.id} className="w-[105px] shrink-0">
                          <div className="relative flex h-[72px] items-end overflow-hidden rounded-[12px] border border-[#273245] bg-[radial-gradient(120%_140%_at_50%_0%,#22406B_0%,#0C1522_78%)]">
                            {SURAH_IMAGES[SURAH_NUM[f.id] ?? 0] && (
                              <img decoding="async"
                                src={SURAH_IMAGES[SURAH_NUM[f.id] ?? 0]}
                                alt=""
                                loading="lazy"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = "none";
                                }}
                                className="absolute inset-0 h-full w-full object-cover"
                              />
                            )}
                            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                            <TileOrnament />
                            <span className="font-quran relative z-10 p-2 text-[19px] text-[#F3E3BC] drop-shadow">{f.surah}</span>
                            <button
                              type="button"
                              aria-label={fav ? `إزالة سورة ${f.surah} من المفضلة` : `إضافة سورة ${f.surah} إلى المفضلة`}
                              aria-pressed={fav}
                              onClick={() => toggleSurahFav(SURAH_NUM[f.id] ?? 12, f.reciter, fav)}
                              className={`ctrl-fixed absolute end-1.5 top-1.5 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-black/35 ${
                                fav ? "text-[#D8B98A]" : "text-[#8F95A6]"
                              }`}
                            >
                              <HeartIcon filled={fav} />
                            </button>
                          </div>
                          <button
                            type="button"
                            aria-label={`تشغيل سورة ${f.surah} بصوت ${f.reciter}`}
                            onClick={() => {
                              if (f.id === "yusuf") {
                                loadTrack(YUSUF_TRACK, 0, true);
                              } else {
                                loadTrack(
                                  makeTrack(`سورة ${f.surah}`, f.reciter, f.surah, SURAH_NUM[f.id] ?? 12),
                                  0,
                                  true,
                                );
                              }
                            }}
                            className="mt-1.5 block w-full text-start"
                          >
                            {/* Phase 37: looser leading + a 2px bottom
                                pad inside the clamp box — with
                                leading-snug the -webkit-line-clamp
                                overflow clipped the Arabic descenders
                                of the second (reciter) line at the
                                shelf's bottom edge. */}
                            <span className="block clamp-2 pb-[2px] text-[12px] font-medium leading-[1.6]">{f.surah}</span>
                            <span className="block clamp-2 pb-[2px] text-[10px] leading-[1.6] text-[#8F95A6]">{f.reciter}</span>
                          </button>
                        </article>
                      );
                    })}
                    {/* Phase 29: every OTHER hearted surah gets its
                        tile here too — before this fix the row only
                        ever showed the three Phase-1 tiles, so a
                        heart anywhere else looked lost. */}
                    {favSurahNums
                      .filter((n) => ![12, 18, 55].includes(n))
                      .map((n) => {
                        const name = SURAH_NAMES[n] ?? `${n}`;
                        const reciter = favReciterOf(n);
                        return (
                          <article key={`favx-${n}`} className="w-[105px] shrink-0">
                            <div className="relative flex h-[72px] items-end overflow-hidden rounded-[12px] border border-[#273245] bg-[radial-gradient(120%_140%_at_50%_0%,#22406B_0%,#0C1522_78%)]">
                              {SURAH_IMAGES[n] && (
                                <img decoding="async"
                                  src={SURAH_IMAGES[n]}
                                  alt=""
                                  loading="lazy"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = "none";
                                  }}
                                  className="absolute inset-0 h-full w-full object-cover"
                                />
                              )}
                              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                              <TileOrnament />
                              <span className="font-quran relative z-10 p-2 text-[19px] text-[#F3E3BC] drop-shadow">{name}</span>
                              <button
                                type="button"
                                aria-label={`إزالة سورة ${name} من المفضلة`}
                                aria-pressed={true}
                                onClick={() => toggleSurahFav(n, reciter, true)}
                                className="ctrl-fixed absolute end-1.5 top-1.5 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-black/35 text-[#D8B98A]"
                              >
                                <HeartIcon filled />
                              </button>
                            </div>
                            <button
                              type="button"
                              aria-label={`تشغيل سورة ${name} بصوت ${reciter}`}
                              onClick={() => loadTrack(makeTrack(`سورة ${name}`, reciter, name, n), 0, true)}
                              className="mt-1.5 block w-full text-start"
                            >
                              <span className="block clamp-2 pb-[2px] text-[12px] font-medium leading-[1.6]">{name}</span>
                              <span className="block clamp-2 pb-[2px] text-[10px] leading-[1.6] text-[#8F95A6]">{reciter}</span>
                            </button>
                          </article>
                        );
                      })}
                  </div>
                </section>

                {/* New reciters */}
                <section aria-label="قرّاء جدد" style={homeSectionStyle("newreciters")} className="mt-5" ref={newRecitersRef}>
                  <SectionHeader title="قرّاء جدد" onAll={() => openReciters("reciters")} />
                  {/* 0.3.0 Phase 4 (preview .reciters-tiles): the
                      new reciters are PHOTO TILES now — the real
                      portrait is the hero of each tile, name and
                      meta in a caption over the bottom shade, the
                      follow pill riding the caption row.
                      0.3.1 fix (user screenshot): the odd last tile
                      no longer spans both columns — at full width
                      the square portrait's object-cover/object-top
                      crop showed only the top of Hazza Al-Balushi's
                      cap, his face cropped out entirely, and the
                      tile dwarfed the two above it. Every tile now
                      takes the SAME grid cell and the same crop, so
                      each face stays framed like the others. */}
                  <div className="grid grid-cols-2 gap-3">
                    {NEW_RECITERS.map((r) => {
                      const following = getPref(r.followKey, false);
                      const photo = RECITER_PHOTOS[r.name];
                      return (
                        <article
                          key={r.id}
                          className="relative h-[158px] overflow-hidden rounded-[18px] border border-[#242833] bg-[#14161D]"
                        >
                          <button
                            type="button"
                            aria-label={`فتح صفحة القارئ ${r.name}`}
                            onClick={() => openReciterPage(r.name)}
                            className="absolute inset-0 h-full w-full text-start transition-transform active:scale-[0.99]"
                          >
                            {photo ? (
                              <img decoding="async"
                                src={photo}
                                alt=""
                                loading="lazy"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = "none";
                                }}
                                className="absolute inset-0 h-full w-full object-cover object-top"
                              />
                            ) : (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <LetterAvatar name={r.name} size={84} tone={r.tone} />
                              </span>
                            )}
                            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#05060A]/85 via-[#05060A]/10 to-transparent" />
                          </button>
                          {r.isNew && (
                            <span className="absolute start-3 top-3 rounded-full bg-[#D8B98A] px-2 py-[2px] text-[9.5px] font-bold text-[#221806]">
                              جديد
                            </span>
                          )}
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
                            <span className="min-w-0">
                              <span className="block clamp-2 text-[14.5px] font-semibold leading-snug">{r.name}</span>
                              <span className="mt-[1px] block text-[11px] font-light text-[#F5F0E6]/75">{RECITERS.find((x) => x.id === r.id)?.meta ?? "مصحف مرتّل كامل"}</span>
                            </span>
                            <button
                              type="button"
                              aria-label={following ? `إلغاء متابعة ${r.name}` : `متابعة ${r.name}`}
                              aria-pressed={following}
                              onClick={() => togglePref(r.followKey, following)}
                              className={`pointer-events-auto flex min-h-[34px] shrink-0 items-center rounded-full px-3 text-[11.5px] font-bold backdrop-blur-sm transition-transform active:scale-95 ${
                                following
                                  ? "bg-[#D8B98A] text-[#221806]"
                                  : "border border-[#D8B98A]/50 bg-black/30 text-[#D8B98A]"
                              }`}
                            >
                              {following ? "متابع" : "متابعة"}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>

                {/* Playlists — a horizontal shelf of big cards
                    (library-style): the visible built-ins first,
                    then the user's own lists badged as theirs.
                    Deleted built-ins disappear from here too. */}
                <section aria-label="قوائم التشغيل" style={homeSectionStyle("playlists")} className="mt-6">
                  <SectionHeader title="قوائم التشغيل" onAll={openPlaylists} />
                  <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
                    {visiblePlaylists.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        aria-label={`فتح قائمة ${p.title} — ${playlistCountLabel(p.id)}`}
                        onClick={() => openPlaylist(p.id)}
                        className="w-[168px] shrink-0 overflow-hidden rounded-[14px] border border-[#242833] bg-[#14161D] text-start"
                      >
                        <span
                          className="relative block h-[96px] overflow-hidden"
                          style={{ background: PLAYLIST_COVER_BG[p.id] ?? "#14161D" }}
                        >
                          <PlaylistCoverArt id={p.id} />
                        </span>
                        <span className="block px-3 py-2.5">
                          <span className="block clamp-2 text-[13px] font-bold leading-snug">{p.title}</span>
                          <span className="block text-[10px] text-[#8F95A6]">
                            {playlistCountLabel(p.id)}
                          </span>
                        </span>
                      </button>
                    ))}
                    {/* Phase 29: the fixed «التنزيلات» card sits in
                        the Home playlists row too, beside المفضلة. */}
                    <button
                      type="button"
                      aria-label={`فتح قائمة التنزيلات — ${playlistCountLabel("downloads")} محمّلة على الجهاز`}
                      onClick={() => openPlaylist("downloads")}
                      className="w-[168px] shrink-0 overflow-hidden rounded-[14px] border border-[#242833] bg-[#14161D] text-start"
                    >
                      <span
                        className="relative block h-[96px] overflow-hidden"
                        style={{ background: PLAYLIST_COVER_BG.downloads ?? "#14161D" }}
                      >
                        <PlaylistCoverArt id="downloads" />
                      </span>
                      <span className="block px-3 py-2.5">
                        <span className="block clamp-2 text-[13px] font-bold leading-snug">التنزيلات</span>
                        <span className="block text-[10px] text-[#8F95A6]">
                          {playlistCountLabel("downloads")} · على الجهاز
                        </span>
                      </span>
                    </button>
                    {customPlaylists.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        aria-label={`فتح قائمة ${p.title} — ${playlistCountLabel(p.id)}`}
                        onClick={() => openPlaylist(p.id)}
                        className="w-[168px] shrink-0 overflow-hidden rounded-[14px] border border-[#D8B98A]/35 bg-[#14161D] text-start"
                      >
                        <span className="relative block h-[96px] overflow-hidden bg-[radial-gradient(120%_140%_at_50%_0%,#2A2F3C_0%,#101216_75%)]">
                          {p.cover && SURAH_IMAGES[p.cover] ? (
                            <img decoding="async"
                              src={SURAH_IMAGES[p.cover]}
                              alt=""
                              loading="lazy"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = "none";
                              }}
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center text-[#D8B98A]">
                              <ListIcon size={26} />
                            </span>
                          )}
                        </span>
                        <span className="block px-3 py-2.5">
                          <span className="flex items-center gap-2">
                            <span className="clamp-2 text-[13px] font-bold leading-snug">{p.title}</span>
                            <span className="shrink-0 rounded-full border border-[#D8B98A]/50 bg-[#D8B98A]/10 px-2 py-px text-[9px] font-bold text-[#D8B98A]">
                              قائمتك
                            </span>
                          </span>
                          <span className="block text-[10px] text-[#8F95A6]">
                            {playlistCountLabel(p.id)}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Background sounds (Phase 8) */}
                <section aria-label="الأصوات الخلفية" style={homeSectionStyle("ambient")} className="mt-6">
                  <SectionHeader title="الأصوات الخلفية" onAll={() => setAmbientOpen(true)} />
                  <button
                    type="button"
                    aria-label={`فتح مكتبة الأصوات الخلفية — ${toAr(AMBIENT_SOUNDS.length)} أصوات تعمل مستقلة عن التلاوة`}
                    onClick={() => setAmbientOpen(true)}
                    className="relative block w-full overflow-hidden rounded-[14px] border border-[#242833] text-start transition-transform active:scale-[0.99]"
                  >
                    <span className="grid h-[96px] grid-cols-4" aria-hidden>
                      {[ambRainImg, ambCricketsImg, ambOceanImg, ambFireImg].map((src, i) => (
                        <img decoding="async"
                          key={i}
                          src={src}
                          alt=""
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                          }}
                          className="h-full w-full object-cover"
                        />
                      ))}
                    </span>
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <span className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-bold leading-snug drop-shadow">
                          مكتبة الأصوات الخلفية
                        </span>
                        <span className="block clamp-2 text-[10.5px] text-[#C9CEDC]">
                          {ambAnyAudible
                            ? `تعمل الآن: ${toAr(ambActiveList.filter((id) => (ambLevels[id] ?? 0) > 0).length)} أصوات — اضغط للإدارة`
                            : "مطر · نار · صراصير ليل · بومة · عندليب · أمواج · رياح · رعد · نهر · شلال — تعمل لوحدها"}
                        </span>
                      </span>
                      <span className="play-btn flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full">
                        <SoundIcon size={16} />
                      </span>
                    </span>
                  </button>
                </section>

                {/* From Egypt */}
                <section aria-label="من مصر" style={homeSectionStyle("egypt")} className="mt-6">
                  <SectionHeader title="من مصر" onAll={() => openReciters("reciters")} />
                  {/* 0.3.0 Phase 4: one grouped glass list with
                      hairline dividers (the preview's .rlist
                      language), not a stack of separate cards. */}
                  <div className="divide-y divide-white/[0.055] overflow-hidden rounded-[20px] border border-[#242833] bg-[#14161D]">
                    {EGYPT_RECITERS.map((r) => {
                      const following = getPref(`follow:egypt:${r.id}`, false);
                      return (
                        <div
                          key={r.id}
                          className="flex items-center gap-3.5 px-4 py-3.5"
                        >
                          <ReciterPhoto name={r.name} size={56} tone={r.tone} />
                          <button
                            type="button"
                            aria-label={
                              RECITER_PAGES[r.name]
                                ? `فتح صفحة القارئ ${r.name}`
                                : `تشغيل تلاوة بصوت ${r.name}`
                            }
                            onClick={() =>
                              RECITER_PAGES[r.name]
                                ? openReciterPage(r.name)
                                : loadTrack(makeTrack("المصحف المرتّل", r.name, "قرآن", 12), 0, true)
                            }
                            className="min-w-0 flex-1 text-start"
                          >
                            <span className="block clamp-2 text-[15px] font-bold leading-snug">{r.name}</span>
                            <span className="mt-[3px] block clamp-2 text-[11.5px] text-[#8F95A6]">{r.meta}</span>
                          </button>
                          <button
                            type="button"
                            aria-label={following ? `إلغاء متابعة ${r.name}` : `متابعة ${r.name}`}
                            aria-pressed={following}
                            onClick={() => togglePref(`follow:egypt:${r.id}`, following)}
                            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                              following
                                ? "bg-[#D8B98A] text-[#221806]"
                                : "border border-[#242833] text-[#F4F5F8]"
                            }`}
                          >
                            {following ? "متابع" : "متابعة"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Stats */}
                <section aria-label="إحصائيات الاستماع" style={homeSectionStyle("stats")} className="mt-6" ref={statsRef}>
                  <SectionHeader title="إحصائياتك" />
                  <div className="rounded-[14px] border border-[#242833] bg-[#14161D] p-4">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-[11.5px] text-[#8F95A6]">استماع اليوم</p>
                        <p className="mt-1 text-[22px] font-bold leading-none">
                          {fmtTime(totalListened)} <span className="text-[12px] font-medium text-[#8F95A6]">من هدف {toAr(goalMinutes)} دقيقة</span>
                        </p>
                      </div>
                      <span className="font-quran text-[26px] text-[#D8B98A]/70" aria-hidden>۞</span>
                    </div>
                    <div
                      className="mt-3 h-[5px] overflow-hidden rounded-full bg-[#262B36]"
                      role="progressbar"
                      aria-label="تقدم هدف اليوم"
                      aria-valuenow={statsPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,#B8935A,#D8B98A)]" style={{ width: `${statsPct}%` }} />
                    </div>
                    <div className={`mt-4 grid ${showStreak ? "grid-cols-2" : "grid-cols-1"} gap-3`}>
                      <div style={{ display: showStreak ? undefined : "none" }} className="rounded-[14px] bg-[#1B1E27] px-3 py-2.5">
                        <p className="flex items-center gap-1.5 text-[10.5px] text-[#8F95A6]">
                          <span className="text-[#D8B98A]"><FlameIcon /></span> سلسلة الأيام
                        </p>
                        <p className="mt-1 text-[16px] font-bold leading-none">
                          {streakDays > 0 ? `${toAr(streakDays)} ${streakDays === 1 ? "يوم" : "أيام"}` : "ابدأ اليوم"}
                        </p>
                      </div>
                      <div className="rounded-[14px] bg-[#1B1E27] px-3 py-2.5">
                        <p className="flex items-center gap-1.5 text-[10.5px] text-[#8F95A6]">
                          <span className="text-[#D8B98A]"><TrophyIcon /></span> استماع الأسبوع
                        </p>
                        <p className="mt-1 text-[16px] font-bold leading-none">
                          {fmtTime(Math.floor(weekSeconds))}{" "}
                          <span className="text-[11px] font-medium text-[#8F95A6]">
                            من هدف {toAr(weeklyGoalMinutes)} دقيقة
                          </span>
                        </p>
                      </div>
                    </div>
                    {histRecent.length > 0 && (
                      <div className="mt-3">
                        <p className="text-[10.5px] text-[#8F95A6]">آخر ما استمعت إليه</p>
                        <div className="no-scrollbar -mx-1 mt-1.5 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
                          {histRecent.map((h, i) => (
                            <button
                              key={`${h.surah}-${h.sub}-${i}`}
                              type="button"
                              aria-label={`تشغيل سورة ${SURAH_NAMES[h.surah] ?? h.surah} بصوت ${h.sub}`}
                              onClick={() =>
                                loadTrack(
                                  makeTrack(`سورة ${SURAH_NAMES[h.surah] ?? h.surah}`, h.sub, "", h.surah),
                                  0,
                                  true,
                                )
                              }
                              className="shrink-0 rounded-full border border-[#2A2F3C] bg-[#1B1E27] px-3 py-1.5 text-[11px] font-bold"
                            >
                              {SURAH_NAMES[h.surah] ?? h.surah} · {h.sub.split(" ").slice(0, 2).join(" ")}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                <p style={{ order: 999 }} className="mt-5 text-center text-[10px] text-[#5C6274]">بيانات القرآن والتفسير من Quran.com</p>
              </div>
            </main>
            )}

            {/* The unified dock — 0.3.0 Phase 4 (preview .dock):
                the mini player and the tab bar are ONE glass piece:
                a single .glass-dock surface (radius 24px, one
                border, one shadow), 14px in from both edges and 14px
                off the bottom (or the safe area when taller), the
                two halves split by a single hairline. Phase 52 had
                them as two stacked bars with a 10px gap — the
                approved preview joins them, so they are joined.
                0.3.1: the dock now FLOATS over the tab screens
                (absolute, bottom of the app column) with the
                full-strength Liquid Glass recipe (.glass-dock in
                theme.css), so screen content scrolls BEHIND it and
                refracts through the glass; the screens reserve its
                measured height via --dock-h so nothing ends hidden
                underneath. The old in-flow bottom fade went with
                the flow layout — the glass itself is the fade now. */}
            <div ref={dockRef} className="absolute inset-x-0 bottom-0 z-20 px-3.5 pb-[max(14px,env(safe-area-inset-bottom))]">
              <div className="glass-bar glass-dock overflow-hidden rounded-[24px] border border-[#2A2F3C]">
              {/* Mini player — Phase 12: while a tale is being narrated it
                  switches to tale mode («الحلقة {ن} — {القصة}») and its
                  buttons drive the speech engine, not the recitation.
                  Phase 44 clean start: the recitation mini player
                  exists only once a track is really loaded
                  (hasTrack) — a fresh open shows no player bar at
                  all, just the tabs, like a first-ever open. */}
              {(Boolean(narration && narrStory && narrEp) || hasTrack) && (
              <div>
                {narration && narrStory && narrEp ? (
                  <NarrationMiniBar
                    slim={dockSlim}
                    narration={narration}
                    story={narrStory}
                    ep={narrEp}
                    pct={narrPct}
                    onOpen={() => openStoryEpisode(narration.storyId, narration.ep)}
                    onStep={stepPara}
                    onTogglePause={toggleNarrationPause}
                    onStop={stopNarration}
                  />
                ) : (
                  /* 0.3.1: swipe gestures live on THIS row only —
                     swipe down closes the player, swipe sideways
                     switches surah (see the mini gesture engine). */
                  <div
                    ref={miniBarRef}
                    style={miniGestures ? { touchAction: "none" } : undefined}
                    onPointerDown={miniGestureStart}
                    onPointerMove={miniGestureMove}
                    onPointerUp={miniGestureEnd}
                    onPointerCancel={miniGestureCancel}
                    onClickCapture={gestureClickCapture}
                  >
                  <RecitationMiniBar
                    slim={dockSlim}
                    track={track}
                    surahName={curSurahName}
                    sleepLeft={sleepLeft}
                    sleepEndOfSurah={sleepEndOfSurah}
                    progress={progress}
                    duration={duration}
                    ayahMode={ayahMode}
                    verseIdx={verseIdx}
                    ayahCount={ayahCount}
                    isFav={curFav}
                    playing={playing}
                    progressPct={progressPct}
                    onOpen={() => setPlayerOpen(true)}
                    onToggleFav={() => toggleSurahFav(track.surahNum, track.sub, curFav)}
                    onRestart={restartTrack}
                    onTogglePlay={togglePlay}
                    onNext={() => stepTrack(1)}
                  />
                  </div>
                )}
              </div>
              )}

              {/* Bottom nav — the dock's lower half */}
              <BottomNav activeTab={activeTab} recitersEntry={recitersEntry} onSelect={handleTabSelect} divided={Boolean(narration && narrStory && narrEp) || hasTrack} showLabels={navLabels} order={navOrderIds} slim={dockSlim} />
              </div>
            </div>
          </>
        )}

        {/* Phase 22: add-to-playlist picker */}
        {plPicker && (
          <PlPickerSheet
            picker={plPicker}
            targets={plPickerTargets}
            existsIn={(targetId) =>
              editableItems(targetId).some((x) => x.s === plPicker.s && x.r === plPicker.r)
            }
            onPick={(t) => {
              const exists = editableItems(t.id).some((x) => x.s === plPicker.s && x.r === plPicker.r);
              addItemToPlaylist(t.id, plPicker);
              if (!exists) setPlPicker(null);
            }}
            onCreateNew={() => openPlCreate(plPicker)}
            onClose={() => setPlPicker(null)}
          />
        )}

        {/* Phase 22: create / rename playlist form */}
        {plForm && (
          <PlFormSheet
            mode={plForm.mode}
            name={plFormName}
            error={plFormError}
            cover={plFormCover}
            onNameChange={(value) => {
              setPlFormName(value);
              setPlFormError(null);
            }}
            onCoverChange={setPlFormCover}
            onSubmit={submitPlForm}
            onClose={() => setPlForm(null)}
          />
        )}

        {/* 0.3.2 Code Review addendum: a user tile's context menu —
            a bottom sheet, never a floating dropdown. */}
        {plMenuId && customById(plMenuId) && (
          <PlTileMenuSheet
            title={plTitleOf(plMenuId)}
            countLabel={playlistCountLabel(plMenuId)}
            onOpen={() => {
              const id = plMenuId;
              setPlMenuId(null);
              openPlaylist(id);
            }}
            onRename={() => {
              const id = plMenuId;
              setPlMenuId(null);
              openPlRename(id);
            }}
            onDelete={() => {
              const id = plMenuId;
              setPlMenuId(null);
              setPlConfirmDelete(id);
            }}
            onClose={() => setPlMenuId(null)}
          />
        )}

        {/* Phase 22: delete playlist confirmation */}
        {plConfirmDelete && (
          <PlDeleteSheet
            title={plTitleOf(plConfirmDelete)}
            isCustom={Boolean(customById(plConfirmDelete))}
            itemCount={editableItems(plConfirmDelete).length}
            onConfirm={() => {
              const id = plConfirmDelete;
              setPlConfirmDelete(null);
              deletePlaylist(id);
            }}
            onCancel={() => setPlConfirmDelete(null)}
          />
        )}

        {/* 0.3.0 Core: the optional update sheet — shows at most
            once per version under the silence rules, never blocks
            anything, and closes by backdrop / back like any sheet. */}
        {updateSheetOpen && updateAvailable && (
          <UpdateSheet
            info={updateAvailable}
            download={updateDl}
            canInstallInApp={canInstallInApp}
            onInstall={installUpdate}
            onOpenPage={openReleasePage}
            onSnooze={snoozeUpdate}
            onClose={closeUpdateSheet}
          />
        )}

        {/* Toast */}
        {toast && <ToastNote text={toast} raised={playerOpen || tafsirOpen} />}
      </div>
    </div>
    </SheetDragContext.Provider>
  );
}
