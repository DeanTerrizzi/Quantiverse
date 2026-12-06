# Roadmap

Quantiverse grows with every release. This is the current plan — suggestions and contributions are welcome via GitHub issues.

## The goal

Someone who works through everything in Quantiverse should be ready to be hired into a quant role, whether in research, trading, development, or risk and model validation. They should have the depth of a Masters or PhD, projects that prove it, and practice under real interview conditions.

No course or degree can promise a job. A degree gives you three things: knowledge, proof that you have it, and a way in to recruiters. Quantiverse aims to beat a degree on knowledge, to help you build proof that employers can see, and to show you how to earn a way in. Every major release is planned around five pillars:

| Pillar | What it means | Arrives in |
|---|---|---|
| **Proof** | Portfolio projects a hiring manager can open, run and ask you about | 0.6.0 |
| **Measured readiness** | Track exams and a readiness score for each role | 0.6.0 |
| **Interview conditions** | Timed assessments, a coding judge and full interview loops | 0.7.0 |
| **Research skill** | Reproducing papers, testing ideas honestly and writing them up | 0.8.0 |
| **Graduate depth** | Course-length modules and the graduate topics still missing | 0.9.0, and a little in every release |

**1.0** is the release where all five are in place for every role.

## Next: 0.6.0 — Proof of skill

Hiring managers trust what they can see. This release gives you things to show them.

- **Portfolio projects.** Larger builds broken into milestones, each with a spec, automated tests and a review checklist. A finished project exports as a ready-to-publish GitHub repository, with a README, results and notes on how to talk about it in interviews. The first set:
  - a limit order book and matching engine in C++
  - a backtester that doesn't flatter its results, with transaction costs, purged cross-validation and deflated Sharpe ratios
  - an options pricing library calibrated to a volatility surface
  - a signal research report, from first idea to an honest written result
- **A professional coding workspace.** The projects need more than a single code box, so the editor grows into a small IDE (an integrated development environment, like VS Code):
  - projects with several files, a file tree, tabs and an output panel;
  - a test runner that shows which tests pass and fail;
  - autocomplete, errors underlined as you type, find and replace, and VS Code or Vim keyboard shortcuts;
  - saved versions you can compare and go back to.
- **More of the languages quants use:** SQL on a real analytics database (DuckDB) and R, both running offline inside the app next to Python and C++.
- **Readiness score.** A skills map for each role, filled in by the lessons, problems, exams and projects you complete. It shows what you've covered and what's still missing before you apply.
- **Track exams.** Timed, mixed exams at the end of each track, with a pass mark and a review of every miss.
- **Optional accounts.** Sign in with GitHub, Google or an email code to back up your progress and sync it between your phone and computer. Signing in with GitHub also lets you publish finished projects straight to your GitHub. Quantiverse keeps working fully without an account, there's still no tracking, and you can delete your account and its data from Settings at any time. Sign in with Apple arrives with the App Store version.
- **Supporting lessons:** strategy parameter optimisation with overfitting guardrails (grid search and Bayesian optimisation, with a lab), and performance attribution.

## 0.7.0 — Interview conditions

Knowing the material and performing against the clock are different skills. This release trains the second. It also teaches software architecture, which developer interviews test in system-design rounds.

- **Timed online assessments** like the first-round tests trading firms use: speed arithmetic, number sequences and quick-fire probability. A score history lets you watch yourself improve.
- **Coding-interview track** with an in-app judge and a clock, covering data structures and algorithms alongside quant-specific problems.
- **More languages for developers:** Rust, Java, C# and OCaml, run through Compiler Explorer like C++. There will also be an introduction to q and kdb+, the time-series database that many trading firms use. kdb+ itself can't be included in the app for licensing reasons, so this is taught through explanations and worked examples.
- **Software architecture for quant systems.** A new Engine Room module on how a trading firm's or bank's systems fit together, and why they're built the way they are. For developers this is the core of the job and of system-design interviews; for researchers and risk quants, it shows where their models end up running. It covers:
  - the big picture: research platforms, trading systems, pricing and risk engines, and the path a trade takes from execution to settlement;
  - architecture styles and their trade-offs: event-driven pipelines, messaging, sequencers and deterministic replay (rebuilding exactly what happened from a log), and the latency-critical hot path versus everything else;
  - the design principles that keep a quant library or trading system easy to change, and how to write a design document.
- **Full interview loops** for each role, from first screen to final round, scored with feedback:
  - developers get C++ and system design;
  - traders get probability, mental arithmetic and market making;
  - researchers get statistics and a live research case;
  - risk candidates get a model-validation case.
- **Market-making bots** with different strategies to trade against.
- **Estimation duel:** rapid Fermi questions against the clock.

## 0.8.0 — Research training

The heart of a PhD isn't the reading list. It's learning to do research, and this release teaches the method.

- **Paper replications.** Reproduce the key results of well-known papers step by step, with checkpoints that tell you whether you're on track.
- **Research methods.** Turning an idea into a testable hypothesis, designing the test, keeping a research log, correcting for multiple testing and writing a research note.
- **Market case studies:** the 2015 CHF de-pegging, negative rates, the 2021 meme-stock squeeze and the 2022 inflation shock, worked as research exercises.
- **An open-ended research project** that ends in a written report. It's checked against the classic mistakes: look-ahead bias, survivorship bias, overfitting and ignored costs.

## 0.9.0 — Graduate depth

A graduate course spends a semester on a topic that a Quantiverse module covers in a few lessons. This release grows the core modules into full courses, with longer lesson sequences, a problem set for every lesson and worked derivations. It also adds the graduate topics still missing:

- Measure-theoretic probability: σ-algebras, conditional expectation and martingale theory
- Stochastic control: dynamic programming, the HJB equation, Merton's portfolio problem and optimal stopping
- State-space models and Kalman filters; regime-switching models
- Bayesian methods: priors, MCMC and Bayesian portfolio choice
- Empirical asset pricing: portfolio sorts, Fama–MacBeth regressions and the factor zoo
- Smile dynamics and smile-adjusted Greeks
- Impact-aware portfolio construction

New lessons keep arriving in every release along the way, but this release adds most of the depth.

## 1.0 — Job-ready

All five pillars are in place for every role. That means a complete path from first principles to interview-ready, with projects to show, exams passed and research done.

## App & platform

These arrive alongside the releases above as they're ready.

- **Polish and feel.** Animations and touches that make learning more fun, starting with a 0.5.x update and improving with every release:
  - celebrations for finishing lessons, levelling up and keeping a streak;
  - smooth page transitions, and a mascot that reacts to right and wrong answers;
  - charts and labs that animate as values change;
  - progress that fills up as you watch;
  - gentle haptics on phones, and optional sound effects.

  Animations are drawn in code rather than shipped as video, so the app stays small. They follow the system's reduce-motion setting and can be turned off in Settings.
- Downloadable content packs so new lessons can arrive without reinstalling
- App Store / TestFlight and Google Play listings
- Notes and highlights inside lessons
- Offline bundle of the Python runtime
- Signed and notarized builds for macOS; signed Windows installer
- Linux builds (AppImage)
- Localisation

## Shipped

### 0.5.0

Every lesson rewritten so a complete beginner can follow it to research level: plain-English explanations of every new word, a key under every formula, step-by-step worked examples, "Before you start" links, "Going deeper" sections and key takeaways. A new **Math Warm-Up** module, a 402-term **glossary** you can tap from any lesson, an optional hint on every question, exercise, problem and drill, and buttons that visibly react to every press.

Hands-on research and rates engineering: a **Research Data Engineering** module in the Engine Room (cleaning market data, bars from ticks, tick storage), **Financial ML, Hands-On** in Deep Space (fractional differentiation, sample weights and the sequential bootstrap, purged and combinatorial cross-validation, feature importance and bet sizing), and **Rates & Credit in Code** (SOFR curve building, normal-vol caps, floors and swaptions, Bermudans by least-squares Monte Carlo, CDS survival curves, cross-currency swaps). Four new labs (bars from ticks, fractional differentiation, cross-validation leakage, a SOFR curve builder), 27 problems, two flashcard decks, a row of code keys above the phone keyboard, and a fix for a blank screen on some Android phones after returning to the app.

### 0.4.2

Fixes for answer boxes that cut off their tips, formulas that drew superscripts, subscripts and fractions full-size, and phone layouts that cut text short or ran off the screen, plus a Submit button and a ± key for the drills on iPhone.

### 0.4.1

Fixes for setup choices that didn't show as selected and for labs that gave XP before being used, plus about 60 avatars with skin tones.

### 0.4.0

Quantiverse on phones and tablets: native **Android** and **iPhone/iPad** apps built from the same code as the desktop app, with a touch-first layout (bottom tabs, finger-scrubbed charts), on-device progress storage, share-sheet backups and in-app update notices. Every release now ships a signed Android APK and an iOS build alongside the desktop installers.

### 0.3.0

The **Engine Room** developer track (modern C++, numerical engines, performance engineering, trading-systems engineering), real C++ execution through Compiler Explorer with an assembly view, a C++ playground, cache, branch-prediction and parallel-speedup labs, Calculus & Linear Algebra and C++ & Systems problem sets, and a Systems & C++ flashcard deck.

### 0.2.0

Generating functions and recursions; SQL, C++ and reproducible research; futures curves and roll yield; FX markets; volatility trading; event studies; jumps and Lévy processes; Fourier pricing and the Heston calibration lab; rough volatility; XVA; crypto market structure and AMMs; reinforcement learning for execution; NLP signals; sample interview transcripts and sprint plans; the Probability Gauntlet and Sequences Sprint; card and Fermi market-making modes; Developer, Risk and Sell-side mock interviews; algorithms and markets problem sets; and matplotlib plotting in Python.

## How releases work

Each release bumps the version, adds a "What's new" entry (shown in-app) and publishes the desktop installers and phone apps through GitHub Actions. New lessons are tagged with the version they were `added` in and get a **NEW** badge. Before a major release ships, it's checked against the goal above: what does it add in proof, readiness, interview practice, research skill or depth?
