#!/usr/bin/env bash
# Installs the freshly built APK on a running Android emulator, launches it and checks that the app
# started (it logs "[quantiverse] ready"), that the in-app self-test ran real Python and C++, that
# answer boxes keep their text inside them, that the row of code keys appears above the on-screen
# keyboard, and that the app comes back when Android recreates it (a system font-size change, after
# which the answer boxes are checked again with large text). Saves screenshots plus the WebView console log.
set -euo pipefail
APK=android/app/build/outputs/apk/debug/app-debug.apk
LOG=mobile-shots/android-logcat.txt
mkdir -p mobile-shots
capture() { adb logcat -d -s Capacitor Capacitor/Console chromium > "$LOG" || true; }
count() { grep -c "$1" "$LOG" || true; }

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
adb shell settings put system user_rotation 0

# Wait for the in-app self-test (real Python with NumPy, and a real C++ compile).
for _ in $(seq 1 90); do
  capture
  if grep -qE "\[quantiverse\] python (ok|failed)" "$LOG" && grep -qE "\[quantiverse\] cpp (ok|failed)" "$LOG"; then break; fi
  sleep 2
done

# The self-test then checks onboarding choices, lab XP and the answer boxes, ending on a lesson quiz.
for _ in $(seq 1 30); do
  capture
  if grep -qE "\[quantiverse\] answer boxes (ok|cut off)" "$LOG"; then break; fi
  sleep 2
done
sleep 2
adb exec-out screencap -p > mobile-shots/android-phone-quiz.png

# The self-test then opens the Python sandbox with its editor centred. Tap the middle of the screen to
# bring up the on-screen keyboard: the row of code keys must appear above it.
for _ in $(seq 1 30); do
  capture
  if grep -qE "\[quantiverse\] editor (ready|not found)" "$LOG"; then break; fi
  sleep 2
done
SIZE=$(adb shell wm size | grep -oE "[0-9]+x[0-9]+" | tail -1)
adb shell input tap $(( ${SIZE%x*} / 2 )) $(( ${SIZE#*x} / 2 ))
sleep 4
adb exec-out screencap -p > mobile-shots/android-phone-keyboard.png
capture
if ! grep -q "\[quantiverse\] code keys shown" "$LOG"; then
  echo "::error::The row of code keys did not appear when the code editor was tapped"
  grep -E "editor|code keys" "$LOG" | tail -5 || true
  exit 1
fi
adb shell input keyevent 4
sleep 1

# Android recreates the activity when the font size changes: the app must start again.
READY=$(count "\[quantiverse\] ready")
adb shell settings put system font_scale 1.3
for _ in $(seq 1 45); do
  capture
  if [ "$(count "\[quantiverse\] ready")" -gt "$READY" ]; then break; fi
  sleep 2
done
# After the relaunch the self-test checks the answer boxes again, now with 130% text.
for _ in $(seq 1 40); do
  capture
  if [ "$(count "\[quantiverse\] answer boxes")" -ge 2 ]; then break; fi
  sleep 2
done
sleep 2
adb exec-out screencap -p > mobile-shots/android-phone-large-text.png
capture

if ! grep -q "\[quantiverse\] onboarding selection visible" "$LOG" || ! grep -q "\[quantiverse\] lab xp ok" "$LOG"; then
  echo "::error::Onboarding choices were not visibly selected, or a lab gave XP without being used"
  grep -E "onboarding selection|lab xp" "$LOG" || true
  exit 1
fi
grep -oE "\[quantiverse\] answer boxes.*" "$LOG" || true
if [ "$(count "\[quantiverse\] answer boxes ok")" -lt 2 ] || grep -q "\[quantiverse\] answer boxes cut off" "$LOG"; then
  echo "::error::An answer box cut off its text or ran off the screen (checked at normal and 130% text size)"
  exit 1
fi
if grep -q "\[boot-guard\]" "$LOG" || [ "$READY" -eq 0 ] || [ "$(count "\[quantiverse\] ready")" -le "$READY" ]; then
  echo "::error::The Android app did not start correctly, or did not come back after being recreated"
  grep -E "Console|boot-guard|BridgeActivity|App destroyed" "$LOG" | tail -30 || true
  exit 1
fi
grep -oE "\[quantiverse\] (python|cpp) [a-z]+.*" "$LOG" || true
if ! grep -q "\[quantiverse\] python ok" "$LOG" || ! grep -q "\[quantiverse\] cpp ok" "$LOG"; then
  echo "::error::Python or C++ did not work in the Android app"
  exit 1
fi
echo "Android app started, onboarding choices show, labs need a tap before giving XP, answer boxes fit at normal and large text, the code keys appear above the keyboard, the app came back after being recreated, and Python and C++ work."
