## What's new in 0.4.1

- **Fixed:** your choices during setup (experience, dream role and daily goal) now show as selected. They were saved, but a styling bug hid the highlight on every platform, along with a few other highlights such as the green border on solved problems.
- **Fixed:** labs give their XP only once you actually use them, not as soon as a lesson containing one opens.
- **About 60 avatars** in four groups, with skin tones for people. Change yours, and your experience level, any time in Settings.

Quantiverse 0.4 runs on Android phones and tablets and on iPhone and iPad, as well as macOS and Windows.

## Download

| Platform | File |
|---|---|
| **macOS (Apple Silicon — M1/M2/M3/M4)** | `Quantiverse-<version>-mac-arm64.dmg` |
| **macOS (Intel)** | `Quantiverse-<version>-mac-x64.dmg` |
| **Windows 10/11 (64-bit)** | `Quantiverse-Setup-<version>.exe` |
| **Android phones and tablets** | `Quantiverse-<version>-android.apk` |
| **iPhone and iPad** | `Quantiverse-<version>-ios-unsigned.ipa` (sideload, see below) |

### First launch

The builds are not yet signed with paid Apple/Microsoft certificates, so your OS will ask you to confirm:

- **macOS:** open the `.dmg`, drag Quantiverse to Applications, then **right-click → Open** the first time (on macOS 15+, use *System Settings → Privacy & Security → Open Anyway*). If macOS says the app is "damaged", run `xattr -cr /Applications/Quantiverse.app` in Terminal.
- **Windows:** if SmartScreen appears, click **More info → Run anyway**.
- **Android:** open this page on your phone and tap the `.apk`. The first time, Android asks you to allow installs from your browser; allow it, then tap **Install**. If Google Play Protect says it doesn't recognise the developer, tap **More details → Install anyway**. Future updates install straight over it and keep your progress.
- **iPhone and iPad:** Apple only installs App Store and TestFlight apps directly, so this build is unsigned. Install it with a sideloading tool such as [AltStore](https://altstore.io) or [Sideloadly](https://sideloadly.io) using your Apple ID (re-sign it every 7 days).

Windows installs update themselves automatically; on macOS, Android, iPhone and iPad the app shows a banner with a download link when a new version is out.

See the [changelog](https://github.com/DeanTerrizzi/Quantiverse/blob/main/src/content/changelog.md) for what's new.
