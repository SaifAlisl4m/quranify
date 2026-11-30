#!/bin/bash
# Manual APK build for تطبيق قرآن (ttbyq-qran) without Gradle:
# aapt2 (res) + javac (code) + d8 (dex) + zipalign + apksigner.
set -euo pipefail

MB="$HOME/workspace/quran-apk/manual-build"
CAP="$HOME/workspace/quran-apk/cap"
SDK="$HOME/workspace/quran-apk/tools/android-sdk"
BT="$SDK/build-tools/36.0.0"
AJAR="$SDK/platforms/android-36/android.jar"
JDK="$HOME/workspace/quran-apk/tools/jdk21"
export PATH="$JDK/bin:$PATH"
DEPS="$MB/deps"
EXTRACT="$MB/aars"
COMPILED="$MB/compiled"
GEN="$MB/gen"
CLASSES="$MB/classes"
DEXOUT="$MB/dex"
OUT="$MB/out"
ASSETS="$MB/assets-merged"

rm -rf "$EXTRACT" "$COMPILED" "$GEN" "$CLASSES" "$DEXOUT" "$OUT" "$ASSETS"
mkdir -p "$EXTRACT" "$COMPILED" "$GEN" "$CLASSES" "$DEXOUT" "$OUT" "$ASSETS"

echo "== 0. integrity manifest over the bundled web assets (v19) =="
# Regenerated every build from the CURRENT assets/public; the manifest
# ships as assets/integrity.json (covered by the APK signature) and
# AppIntegrity verifies every listed file at first launch.
python3 "$MB/gen_integrity.py" "$CAP/android/app/src/main/assets"

echo "== 1. extract AARs =="
JARS=()
while IFS=: read -r g a v pkg; do
  f="$DEPS/${g}_${a}_${v}.$([ "$pkg" = aar ] && echo aar || echo jar)"
  if [ "$pkg" = aar ]; then
    d="$EXTRACT/${g}_${a}"
    mkdir -p "$d"
    unzip -qo "$f" -d "$d"
    [ -f "$d/classes.jar" ] && JARS+=("$d/classes.jar")
    # AAR-bundled jars under libs/ are part of the library's runtime code
    # (AGP includes them; e.g. emoji2's libs/repackaged.jar holds the whole
    # androidx.emoji2.text.flatbuffer package). Missing them caused a
    # NoClassDefFoundError launch crash in v1. lint.jar is not runtime code.
    for lj in "$d"/libs/*.jar; do
      [ -f "$lj" ] || continue
      case "$(basename "$lj")" in lint.jar) continue ;; esac
      JARS+=("$lj")
      echo "aar libs jar: $lj"
    done
  else
    # skip known duplicate/multiplatform-shadow jars at dex time (handled below)
    JARS+=("$f")
  fi
done < "$DEPS/chosen.txt"
echo "classpath jars: ${#JARS[@]}"

echo "== 2. aapt2 compile library + app resources =="
compile_res() { # name, resdir
  if [ -d "$2" ] && [ -n "$(ls -A "$2" 2>/dev/null)" ]; then
    "$BT/aapt2" compile --dir "$2" -o "$COMPILED/$1.zip"
    echo "compiled: $1"
  fi
}
for d in "$EXTRACT"/*/; do
  compile_res "aar_$(basename "$d")" "$d/res"
done
# Capacitor lib res, minus its duplicate AppTheme.NoActionBar (the app defines
# its own; AGP would let the app's win, aapt2 link errors on the duplicate).
rm -rf "$MB/cap-res" && cp -r "$CAP/node_modules/@capacitor/android/capacitor/src/main/res" "$MB/cap-res"
printf '<resources>\n</resources>\n' > "$MB/cap-res/values/styles.xml"
compile_res "capacitor" "$MB/cap-res"
compile_res "app" "$CAP/android/app/src/main/res"

echo "== 3. merge manifests (app + library <application> children + permissions) =="
python3 "$MB/merge_manifest.py"

echo "== 4. aapt2 link =="
# merged assets: app public web dir + capacitor config + native bridge
cp -r "$CAP/android/app/src/main/assets/." "$ASSETS/"
cp "$CAP/node_modules/@capacitor/android/capacitor/src/main/assets/native-bridge.js" "$ASSETS/"
"$BT/aapt2" link \
  -I "$AJAR" \
  --manifest "$MB/AndroidManifest.merged.xml" \
  --rename-manifest-package com.bmo.quranapp \
  -A "$ASSETS" \
  --java "$GEN" \
  --output-text-symbols "$MB/symbols.txt" \
  --min-sdk-version 24 --target-sdk-version 36 \
  --version-code "${VERSION_CODE:-1}" --version-name "${VERSION_NAME:-1.0}" \
  --auto-add-overlay \
  -o "$OUT/base.apk" \
  "$COMPILED"/*.zip
echo "base.apk: $(du -h "$OUT/base.apk" | cut -f1)"

echo "== 5. generate R.java for library packages =="
while IFS=: read -r g a v pkg; do
  if [ "$pkg" = aar ]; then
    d="$EXTRACT/${g}_${a}"
    pkgname=$(python3 -c "
import xml.etree.ElementTree as ET,sys
t=ET.parse('$d/AndroidManifest.xml')
print(t.getroot().get('package',''))")
    if [ -n "$pkgname" ] && [ -f "$d/R.txt" ]; then
      python3 "$MB/gen_r.py" "$MB/symbols.txt" "$GEN" "$pkgname" "$d/R.txt"
    fi
  fi
done < "$DEPS/chosen.txt"
# Capacitor library (source, no R.txt): superset R
python3 "$MB/gen_r.py" "$MB/symbols.txt" "$GEN" "com.getcapacitor.android" "ALL"
# Cordova framework R (package org.apache.cordova) comes from its AAR R.txt above.

echo "== 6. javac app + capacitor sources + R classes =="
CP="$AJAR:$(IFS=:; echo "${JARS[*]}")"
find "$CAP/android/app/src/main/java" -name "*.java" > "$MB/sources.txt"
find "$CAP/node_modules/@capacitor/android/capacitor/src/main/java" -name "*.java" >> "$MB/sources.txt"
find "$GEN" -name "R.java" >> "$MB/sources.txt"
echo "sources: $(wc -l < "$MB/sources.txt")"
"$JDK/bin/javac" -encoding UTF-8 -cp "$CP" -d "$CLASSES" @"$MB/sources.txt" 2>&1 | grep -v "deprecat\|warning\|Note:" | head -30 || true
echo "classes: $(find "$CLASSES" -name '*.class' | wc -l)"

echo "== 7. dex (R8 obfuscation, d8 fallback) =="
(cd "$CLASSES" && "$JDK/bin/jar" cf "$MB/app-classes.jar" .)
DEX_INPUTS=("$MB/app-classes.jar")
for j in "${JARS[@]}"; do
  case "$j" in
    # Kotlin cleanup (v3): the dex ships ONE stdlib — kotlin-stdlib
    # 2.0.21, which already contains every jdk7/jdk8 class. The 1.8.x
    # stdlib-jdk7/jdk8 jars are empty shells (module-info only) and
    # stdlib-common holds the multiplatform variants; dexing them only
    # mixed three stdlib generations. They stay on the javac classpath.
    *kotlinx-coroutines-core-1*|*kotlin-stdlib-common*|*kotlin-stdlib-jdk7*|*kotlin-stdlib-jdk8*) echo "skip dup jar: $j" ;;
    *) DEX_INPUTS+=("$j") ;;
  esac
done
# v19: R8 in pure-renaming mode (see proguard-rules.pro: -dontshrink,
# -dontoptimize; libraries + manifest components kept by name, only
# our helper classes are renamed). The mapping file stays LOCAL —
# it must never be committed (it would un-obfuscate the release).
# Any R8 failure falls back to plain d8: a working unobfuscated build
# beats a broken obfuscated one.
rm -f "$MB/mapping.txt"
if "$JDK/bin/java" -cp "$BT/lib/d8.jar" com.android.tools.r8.R8 \
      --release --lib "$AJAR" --min-api 24 \
      --pg-conf "$MB/proguard-rules.pro" \
      --pg-map-output "$MB/mapping.txt" \
      --output "$DEXOUT" "${DEX_INPUTS[@]}" > "$MB/r8.log" 2>&1; then
  echo "R8: OK (mapping: $MB/mapping.txt)"
else
  echo "R8: FAILED — falling back to d8 (see $MB/r8.log)"
  tail -20 "$MB/r8.log" || true
  rm -rf "$DEXOUT" && mkdir -p "$DEXOUT"
  "$BT/d8" --lib "$AJAR" --min-api 24 --output "$DEXOUT" "${DEX_INPUTS[@]}" 2>&1 | grep -v "^Warning" | head -20 || true
fi
ls -la "$DEXOUT"

echo "== 8. package, align, sign =="
cp "$OUT/base.apk" "$OUT/app-unsigned.apk"
cd "$DEXOUT"
zip -q "$OUT/app-unsigned.apk" classes*.dex
cd "$MB"
"$BT/zipalign" -f -p 4 "$OUT/app-unsigned.apk" "$OUT/app-aligned.apk"
# Signing identity: the Android debug keystore by default. Release builds
# (v7+) override via env: SIGN_KS / SIGN_KS_PASS / SIGN_KEY_ALIAS /
# SIGN_KEY_PASS / SIGN_OUT (see ../release/KEYSTORE-INFO.txt).
SIGN_KS="${SIGN_KS:-$MB/debug.keystore}"
SIGN_KS_PASS="${SIGN_KS_PASS:-android}"
SIGN_KEY_PASS="${SIGN_KEY_PASS:-$SIGN_KS_PASS}"
SIGN_KEY_ALIAS="${SIGN_KEY_ALIAS:-androiddebugkey}"
SIGN_OUT="${SIGN_OUT:-$OUT/quran-app-debug.apk}"
if [ ! -f "$SIGN_KS" ] && [ "$SIGN_KS" = "$MB/debug.keystore" ]; then
  "$JDK/bin/keytool" -genkeypair -keystore "$MB/debug.keystore" -storepass android -keypass android \
    -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=US" 2>/dev/null
fi
"$BT/apksigner" sign --ks "$SIGN_KS" --ks-pass "pass:$SIGN_KS_PASS" --key-pass "pass:$SIGN_KEY_PASS" \
  --ks-key-alias "$SIGN_KEY_ALIAS" \
  --out "$SIGN_OUT" "$OUT/app-aligned.apk"
echo "== done =="
ls -la "$SIGN_OUT"
