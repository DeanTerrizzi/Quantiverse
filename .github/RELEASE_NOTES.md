## What's new in 0.4.2

- **Fixed:** answer boxes no longer cut off their tips. What you can type is now explained under the box, and the box fills the width of your phone.
- **Fixed:** formulas show superscripts, subscripts and fractions at the right size. They were drawn full-size, so fractions ran into their dividing line.
- **Fixed on iPhone:** Mental Math and the Sequences Sprint have a **Submit** button (the number keypad has no Enter key), and Sequences has a **±** key for negative answers.
- **Fixed on phones:** answer boxes, lesson buttons and lab tables stay on screen, and long titles, lab results and achievement descriptions wrap instead of being cut short.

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
