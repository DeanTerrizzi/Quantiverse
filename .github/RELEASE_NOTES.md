## What's new in 0.3.0: Engine Room ⚙️

- **A new developer track, the Engine Room:** 16 lessons on modern C++ for quant libraries, numerical engines (Monte Carlo, trees, calibration, verification), performance engineering (caches, branch prediction, parallelism, lock-free concurrency) and trading-systems engineering (architecture, market data, backtest engines, production safety).
- **Real C++ in the app:** C++23 exercises compiled with GCC 15 on Compiler Explorer, with an assembly view, and a C++ Playground. The app asks before sending any code, and you can switch it off in Settings.
- **New labs:** a CPU cache simulator, a branch predictor, and parallel speedup with false sharing.
- **42 new practice problems** (new topics: Calculus & Linear Algebra, C++ & Systems), five new coding challenges and a Systems & C++ flashcard deck.

## Download

| Platform | File |
|---|---|
| **macOS (Apple Silicon — M1/M2/M3/M4)** | `Quantiverse-<version>-mac-arm64.dmg` |
| **macOS (Intel)** | `Quantiverse-<version>-mac-x64.dmg` |
| **Windows 10/11 (64-bit)** | `Quantiverse-Setup-<version>.exe` |

### First launch

The builds are not yet signed with paid Apple/Microsoft certificates, so your OS will ask you to confirm:

- **macOS:** open the `.dmg`, drag Quantiverse to Applications, then **right-click → Open** the first time (on macOS 15+, use *System Settings → Privacy & Security → Open Anyway*). If macOS says the app is "damaged", run `xattr -cr /Applications/Quantiverse.app` in Terminal.
- **Windows:** if SmartScreen appears, click **More info → Run anyway**.

Windows installs update themselves automatically; on macOS the app shows a banner with a download link when a new version is out.

See the [changelog](https://github.com/DeanTerrizzi/Quantiverse/blob/main/src/content/changelog.md) for what's new.
