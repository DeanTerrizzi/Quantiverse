## What's new in 0.4.0: Pocket Universe 📱

- **Quantiverse is now on phones and tablets.** Native apps for **Android** (7 and later) and **iPhone and iPad** (iOS 15 and later), with every lesson, lab, game and practice problem from the desktop app.
- **Built for touch:** bottom tabs on phones, a "More" menu, labs that put the chart first, and charts you can scrub with a finger. Tablets get the full sidebar in landscape.
- **Python and C++ run on your phone**, and your progress is saved on the device. Back it up or move it between devices with the share sheet in Settings.
- The apps tell you when a new version is out.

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
