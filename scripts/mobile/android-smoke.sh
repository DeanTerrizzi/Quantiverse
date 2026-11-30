#!/usr/bin/env bash
# Installs the freshly built APK on a running Android emulator, launches it and saves screenshots.
set -euo pipefail
APK=$(ls android/app/build/outputs/apk/*/*.apk | head -1)
mkdir -p mobile-shots
adb wait-for-device
adb install -r "$APK"
adb shell am start -W -n io.github.quantiverse.app/.MainActivity
sleep 25
adb exec-out screencap -p > mobile-shots/android-phone.png
adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1
sleep 8
adb exec-out screencap -p > mobile-shots/android-phone-landscape.png
adb logcat -d -s Capacitor Capacitor/Console chromium > mobile-shots/android-logcat.txt || true
