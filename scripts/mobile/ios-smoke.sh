#!/usr/bin/env bash
# Boots an iPhone and an iPad simulator, installs the simulator build, launches it and saves screenshots.
set -euo pipefail
APP="build/ios-sim/Build/Products/Debug-iphonesimulator/App.app"
mkdir -p mobile-shots
pick() {
  xcrun simctl list devices available -j | python3 -c "
import json, sys
devices = json.load(sys.stdin)['devices']
cands = [d for runtime, ds in devices.items() if 'iOS' in runtime for d in ds if d['name'].startswith('$1')]
print(cands[-1]['udid'] if cands else '')"
}
for kind in iPhone iPad; do
  UDID=$(pick "$kind")
  if [ -z "$UDID" ]; then echo "No $kind simulator available"; continue; fi
  xcrun simctl boot "$UDID" || true
  xcrun simctl bootstatus "$UDID" -b
  xcrun simctl install "$UDID" "$APP"
  name=$(echo "$kind" | tr 'A-Z' 'a-z')
  # Capacitor prints the web console to stdout in debug builds.
  xcrun simctl launch --stdout="$PWD/mobile-shots/ios-$name-console.txt" --stderr="$PWD/mobile-shots/ios-$name-stderr.txt" "$UDID" io.github.quantiverse.app
  sleep 30
  xcrun simctl io "$UDID" screenshot "mobile-shots/ios-$name.png"
  xcrun simctl shutdown "$UDID" || true
done
