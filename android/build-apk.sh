#!/usr/bin/env bash
# Builds android/build/runway-cash.apk - the Runway Cash Android app.
#
# The APK is a thin native shell around the built web app: `bun run build` is
# copied into assets/www and served from https://appassets.androidplatform.net,
# so localStorage, ES modules and offline caching behave like the real site.
#
# Needs a JDK 17+ and an Android SDK with platforms;android-34 and
# build-tools;34.0.0:
#   JAVA_HOME=/path/to/jdk ANDROID_SDK_ROOT=/path/to/sdk ./android/build-apk.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

APP=android/app
OUT=android/build
ASSETS="$APP/src/main/assets"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/Android/Sdk}}"
JAVA_HOME="${JAVA_HOME:?set JAVA_HOME to a JDK 17+ folder}"

# Windows SDK tools only understand native paths.
to_win() { if command -v cygpath >/dev/null 2>&1; then cygpath -w "$1"; else printf '%s' "$1"; fi; }

BUILD_TOOLS="$(ls -d "$SDK"/build-tools/* 2>/dev/null | sort -V | tail -1)"
PLATFORM="$(ls -d "$SDK"/platforms/android-* 2>/dev/null | sort -V | tail -1)"
[ -n "$BUILD_TOOLS" ] || { echo "no build-tools in $SDK" >&2; exit 1; }
[ -n "$PLATFORM" ] || { echo "no platforms in $SDK" >&2; exit 1; }

AAPT2="$BUILD_TOOLS/aapt2"
D8="$BUILD_TOOLS/d8"
ZIPALIGN="$BUILD_TOOLS/zipalign"
APKSIGNER="$BUILD_TOOLS/apksigner"
# on Windows these three ship as .bat wrappers around the jar
[ -f "$BUILD_TOOLS/d8.bat" ] && D8="$BUILD_TOOLS/d8.bat"
[ -f "$BUILD_TOOLS/apksigner.bat" ] && APKSIGNER="$BUILD_TOOLS/apksigner.bat"
[ -f "$BUILD_TOOLS/zipalign.exe" ] && ZIPALIGN="$BUILD_TOOLS/zipalign.exe"
JAVA="$JAVA_HOME/bin/java"
JAVAC="$JAVA_HOME/bin/javac"
JAR="$JAVA_HOME/bin/jar"
KEYTOOL="$JAVA_HOME/bin/keytool"

rm -rf "$OUT"
rm -rf "$ASSETS/www"
mkdir -p "$OUT/res" "$OUT/gen" "$OUT/classes" "$OUT/dex" "$ASSETS/www"
APK_OUT="$(to_win "$ROOT/$OUT/app-unsigned.apk")"

echo "== web build"
"${BUN:-bun}" run build >/dev/null
cp -r dist/. "$ASSETS/www/"

echo "== resources"
"$AAPT2" compile --dir "$APP/res" -o "$OUT/res/compiled.zip"
"$AAPT2" link \
  -o "$OUT/app-unsigned.apk" \
  -I "$(to_win "$PLATFORM/android.jar")" \
  --manifest "$APP/AndroidManifest.xml" \
  -R "$OUT/res/compiled.zip" \
  --auto-add-overlay \
  --java "$OUT/gen"
# aapt2 on Windows writes asset names with backslashes, which the phone cannot
# find; jar adds them with forward slashes instead.
(cd "$ASSETS" && "$JAR" -uf "$APK_OUT" www)

echo "== java -> dex"
find "$APP/java" "$OUT/gen" -name '*.java' > "$OUT/sources.txt"
"$JAVAC" -source 8 -target 8 -nowarn \
  -bootclasspath "$(to_win "$PLATFORM/android.jar")" \
  -classpath "$(to_win "$PLATFORM/android.jar")" \
  -d "$OUT/classes" @"$OUT/sources.txt"
"$D8" --min-api 24 --lib "$(to_win "$PLATFORM/android.jar")" \
  --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
(cd "$OUT/dex" && "$JAR" -uf "$APK_OUT" classes.dex)

echo "== align + sign"
"$ZIPALIGN" -f -p 4 "$OUT/app-unsigned.apk" "$OUT/app-aligned.apk"
if [ ! -f "android/runway.keystore" ]; then
  "$KEYTOOL" -genkeypair -keystore "android/runway.keystore" -alias runway \
    -storepass runwaycash -keypass runwaycash -keyalg RSA -keysize 2048 \
    -validity 10000 -dname "CN=Runway Cash, O=Runway Cash, C=IN"
fi
"$APKSIGNER" sign --ks "android/runway.keystore" \
  --ks-pass pass:runwaycash --key-pass pass:runwaycash \
  --out "$ROOT/$OUT/runway-cash.apk" "$OUT/app-aligned.apk"
"$APKSIGNER" verify --print-certs "$ROOT/$OUT/runway-cash.apk" | head -3

echo "== done: $OUT/runway-cash.apk ($(du -h "$OUT/runway-cash.apk" | cut -f1))"
