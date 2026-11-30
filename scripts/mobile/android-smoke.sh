#!/usr/bin/env bash
# Installs the freshly built APK on a running Android emulator, launches it, checks that the app
# started (it logs "[quantiverse] ready") and saves screenshots plus the WebView console log.
set -euo pipefail
APK=android/app/build/outputs/apk/debug/app-debug.apk
mkdir -p mobile-shots
adb wait-for-device
adb install -r "$APK"
adb logcat -c
adb shell am start -W -n io.github.quantiverse.app/.MainActivity
sleep 25
adb exec-out screencap -p > mobile-shots/android-phone.png
adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1
sleep 8
adb exec-out screencap -p > mobile-shots/android-phone-landscape.png
# Wait for the in-app self-test (real Python with NumPy, and a real C++ compile).
for _ in $(seq 1 90); do
  adb logcat -d -s Capacitor Capacitor/Console chromium > mobile-shots/android-logcat.txt || true
  if grep -qE "\[quantiverse\] python (ok|failed)" mobile-shots/android-logcat.txt && grep -qE "\[quantiverse\] cpp (ok|failed)" mobile-shots/android-logcat.txt; then break; fi
  sleep 2
done
if grep -q "\\[boot-guard\\]" mobile-shots/android-logcat.txt || ! grep -q "\[quantiverse\] ready" mobile-shots/android-logcat.txt; then
  echo "::error::The Android app did not start correctly"
  grep -E "Console|boot-guard" mobile-shots/android-logcat.txt | tail -20 || true
  exit 1
fi
grep -oE "\[quantiverse\] (python|cpp) [a-z]+.*" mobile-shots/android-logcat.txt || true
if ! grep -q "\[quantiverse\] python ok" mobile-shots/android-logcat.txt || ! grep -q "\[quantiverse\] cpp ok" mobile-shots/android-logcat.txt; then
  echo "::error::Python or C++ did not work in the Android app"
  exit 1
fi
echo "Android app started; Python and C++ work."
