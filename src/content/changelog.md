## Version 0.5.0 — Signal & Noise 📡

Every lesson rewritten so that a complete beginner can follow it, all the way to research level. Plus a Math Warm-Up, a glossary you can tap, a hint on every question, buttons that show your press, and twelve hands-on lessons on research data, financial machine learning, and rates and credit in code.

**Every lesson, rewritten for beginners**

- Every lesson was rewritten from top to bottom, so you can start with no background and still finish at research level:
  - Every new word is explained in plain English the first time it appears.
  - A **Before you start** box at the top links to the lessons this one builds on, and ticks off the ones you've done.
  - Every formula has a key underneath: what it says in words, and what each symbol means.
  - Worked examples use real numbers, step by step, and never give away the quiz answers.
  - **Going deeper** sections open up the research-level details when you want them, and every lesson ends with its **Key takeaways**.
  - Lab instructions name the exact sliders and buttons to use, and say what to look for.
- The career lessons were brought up to date too, including a 16-week study plan that follows today's tracks, and worked examples on reading placement reports, planning applications and telling interview stories.
- Lesson times now match the longer lessons.

**New: Math Warm-Up**

- Three lessons at the start of Launchpad for anyone whose maths is rusty: **Fractions, Percentages & Basis Points**, **Powers, Roots & Logarithms** and **How to Read Math Notation**.

**A glossary you can tap**

- 402 key terms, explained in plain English. Terms in lessons, quizzes, hints, problems and lab descriptions have a dotted underline: tap one for a short definition and a link to the lesson that teaches it.
- A new **Glossary** page, in the sidebar on desktop and under More on phones, with search and A–Z jumps. Terms also show up in the main search.
- Prefer a clean page? Turn off **Underline key terms** in Settings.

**A hint for every question**

- Every quiz question, coding exercise, practice problem, Mock Interview problem and drill now has an optional **Hint** button.
- Hints cost a little, so scores stay honest. In Mental Math and the Sequences Sprint, a right answer after a hint doesn't score. In the Probability Gauntlet it scores 1 point and doesn't add to your streak. A Mock Interview problem solved after a hint gets half marks, and practice problems give 30% less XP, as before.

**Buttons that show your press**

- Every button and link now darkens (or lightens, in dark mode) and sinks slightly the moment you press it, so you can see your tap landed. The order book and reinforcement-learning labs also tell you what your tap did.

**Engine Room: Research Data Engineering**

- **Cleaning Market Data:** corporate-action adjustment factors, survivorship and the security master, robust bad-tick filters, arbitrage checks for options data, missing data and trading calendars.
- **Sampling Bars from Ticks:** why time bars mislead, tick, volume and dollar bars, imbalance bars, the CUSUM event filter, and a streaming dollar-bar builder in C++.
- **Storing and Querying Ticks:** Parquet from the inside, delta, zigzag and varint encoding, partitioning, as-of joins and point-in-time (bitemporal) data.

**Deep Space: Financial ML, Hands-On**

- **Fractional Differentiation:** keep memory while making prices stationary, and find the smallest *d* that passes a unit-root test.
- **Sample Weights & the Sequential Bootstrap:** concurrency, uniqueness, return attribution and time decay for overlapping labels.
- **Purged & Combinatorial Cross-Validation in Code:** purged k-fold with an embargo, and CPCV's distribution of backtest paths.
- **Feature Importance & Bet Sizing:** permutation importance, substitution effects and clustered importance, then position sizes from probabilities.

**Deep Space: Rates & Credit in Code**

- **Building a SOFR Curve:** instruments and conventions, bootstrapping with a root finder, interpolation and forwards, meeting dates, turns and futures convexity.
- **Caps, Floors & Swaptions with Normal Vols:** Bachelier pricing, caplets on compounded SOFR, parity, Greeks and implied normal volatility.
- **Bermudan Swaptions by Least-Squares Monte Carlo:** Hull–White with closed-form bond prices, Longstaff–Schwartz in code, calibration and bias.
- **CDS Pricing & Survival Curves** and **Cross-Currency Swaps & the Basis:** the standard CDS contract, hazard-rate bootstrapping and upfronts; constant and resettable notionals, collateral-consistent discounting and the basis curve.

**New labs**

- **Bars from Ticks:** cut one trade stream into time, tick, volume and dollar bars and compare their returns.
- **Fractional Differentiation:** dial *d* and watch stationarity and memory trade off.
- **Cross-Validation Leakage:** shuffled k-fold "finds" skill in pure noise; purging brings it back to 50%.
- **SOFR Curve Builder:** compare interpolation methods by their forward rates, and see how far a one-quote bump spreads.

**Practice**

- 27 new problems on data engineering, financial ML, rates, credit and FX, including 3 coding challenges, and 18 new coding exercises inside the lessons.
- Two new flashcard decks: Research Data & Financial ML, and Rates & Credit in Code.

**Everywhere**

- After an update, a short card shows what's new, with a button that takes you straight to the new lessons. Small bug-fix updates just get a quiet note.
- New labs and practice problems now carry a **NEW** badge, like new lessons.

**Phones and tablets**

- A row of code keys (Tab, brackets, operators, cursor keys and undo) appears above the on-screen keyboard while you write code, and the tab bar steps aside while you type.
- Fixed a rare case on Android where the app kept a hidden copy of itself running after the system restarted its screen.
- On some Android phones, the app could come back from the background as a blank screen until you touched it. It now redraws itself as soon as you return.
- Tables in lessons fit on a phone screen, and formulas get a little more room. A formula or table that's still too wide fades out at the edge, so you can tell there's more to swipe to.

**Fixes**

- The implied-volatility lab now starts on the option type its lesson asks for.

---

## Version 0.4.2 — Room to answer ✍️

**Fixes**

- Answer boxes no longer cut off their tips. What you can type (decimals, fractions and expressions such as 1/4, 2^10 or e^-1) is now explained under the box, where it stays visible while you type. The box fills the width of your phone, and phone keyboards no longer capitalise or auto-correct your answer.
- Formulas now show superscripts, subscripts and fractions at their proper, smaller size. They were drawn full-size, so P₀ looked like P0 and fractions ran into their dividing line.
- On iPhone, Mental Math and the Sequences Sprint now have a **Submit** button: the iPhone's number keypad has no Enter key, so answers couldn't be sent. Sequences also gets a **±** key on phones and tablets for negative answers.
- On phones, these no longer run off the edge of the screen: the Mental Math and Sequences answer rows, the Mock Interview answer box, the buttons at the end of each lesson, the option legs in the payoff builder and long code names in lessons. Lab tables now fit phone screens, scrolling sideways inside their box if they still need to, instead of being cut off.
- Text that used to be cut short now wraps onto another line: titles on the home screen and in search, lesson titles and summaries on each module's page, the numbers in lab results, achievement descriptions and the career guide's links. Chart labels near the edge of a chart move inside it, the weekly XP chart fits narrow desktop windows, and the games and drills use slimmer margins on small screens.
- Mental Math accepts a decimal comma (7,5) on phones set to a language that writes decimals that way.

---

## Version 0.4.1 — Fixes & avatars 🧑‍🚀

**Make it yours**

- About 60 avatars to choose from, in four groups (space, people, animals and fun), with skin tones for people. Change yours any time in Settings, where you can now also update your experience level.

**Fixes**

- Your choices during setup (experience, dream role and daily goal) now show which one is selected. They were being saved, but a styling bug hid the highlight on every platform. The same bug hid a few other highlights, such as the green border on solved problems.
- Labs now count as explored, and give their XP, only once you actually use them, not as soon as a lesson containing one opens.

---

## Version 0.4.0 — Pocket Universe 📱

Quantiverse now runs on phones and tablets.

**iOS and Android apps**

- Native apps for **Android phones and tablets** (Android 7+) and **iPhone and iPad** (iOS 15+), built from the same lessons, labs, games and practice problems as the desktop app.
- A layout designed for touch: a bottom tab bar on phones, a "More" menu, labs that put the chart first, and charts you can scrub with a finger.
- Python runs on your phone too, and C++ exercises compile on Compiler Explorer just like on the desktop.
- Your progress is saved on the device, protected against the system clearing web storage. Back it up or move it between devices with the share sheet in Settings.
- The apps tell you when a new version is out, and have their own icons and launch screens.

**Everywhere**

- If the app ever fails to start, it now shows the error instead of a blank screen.

---

## Version 0.3.0 — Engine Room ⚙️

A new track for programmers who want to become quant developers, and real C++ in the app.

**The Engine Room: a new developer track**

- **Modern C++ for Quant Libraries:** Modern C++ Essentials, Designing a Pricing Library, Generic Programming & Automatic Differentiation, and Linear Algebra in Code.
- **Numerical Engines:** Building a Monte Carlo Engine, Tree Engines in Practice, Root Finding & Calibration Engines, and Verifying Numerical Code.
- **Performance Engineering:** The Memory Hierarchy, Inside the CPU (pipelines, branches and ILP), Parallelism (SIMD, multicore and GPUs), and Concurrency for Low-Latency Systems.
- **Trading Systems Engineering:** Anatomy of a Trading System, Market Data Engineering, Designing a Backtesting Engine, and Production Engineering.

**Real C++, built in**

- C++ exercises are compiled and run on **Compiler Explorer** (godbolt.org) with GCC 15 and C++23, with an assembly view to see what the compiler generates. The app asks once before any code is sent, and the setting lives in Settings.
- A new **C++ Playground** lab with examples covering C++23 basics, Black–Scholes, Monte Carlo, cache effects, branch prediction and automatic Greeks.
- 12 C++ exercises with hidden tests, from parsing trades with `std::expected` to a lock-free queue tested with real threads.

**New labs**

- **Cache Simulator:** strides, working sets, matrix walks and data layouts on a simulated CPU cache.
- **Branch Predictor:** classic predictors against real data patterns, and when branchless code wins.
- **Parallel Speedup & False Sharing:** Amdahl, Gustafson, coordination costs, and padding counters apart.

**Practice**

- 42 new problems, including two new topics, **Calculus & Linear Algebra** and **C++ & Systems**, plus algorithm puzzles and five new coding challenges (one in C++).
- A new flashcard deck: Systems & C++ for Quant Devs.
- The Developer mock interview now draws on systems and maths questions.

**Fixes and polish**

- A new achievement for completing the Engine Room.
- The reading list credits the new reference books behind this release.

---

## Version 0.2.0 — Escape Velocity 🌠

The first big content drop: 17 new lessons, 5 new labs, 2 new games and 37 new problems.

**New lessons**

- **Launchpad:** Recursions & Generating Functions, plus a new module, **The Engineer’s Toolkit**: SQL for Quants (with a real SQLite database), C++ for Quants, and Git, Tests & Reproducible Research.
- **Orbit:** Futures Curves, Carry & Roll Yield · FX Markets · Trading Volatility (straddles, variance swaps, the VIX, dispersion) · Event Studies & Abnormal Returns.
- **Deep Space:** Jumps & Lévy Processes · Fourier Pricing & the Heston Model · Rough Volatility · Counterparty Risk & XVA · Crypto Market Structure & DeFi · Reinforcement Learning for Trading · Text as Data: NLP Signals.
- **Mission Control:** Three Full Sample Interviews (trader, researcher, developer) and Interview Sprint Plans.

**New labs**

- **Heston Smile Studio:** Fourier pricing, smiles, term structures and risk-neutral densities, with animated calibration to market skews.
- **Rough Volatility Explorer:** fractional Brownian motion, Hurst estimation and the power-law skew.
- **Q-Learning Execution Agent:** train an RL agent and check it against the exact dynamic-programming optimum.
- **Futures Curve & Roll Yield:** cost of carry, contango, backwardation and seasonality.
- **AMM & Impermanent Loss:** constant-product swaps, price impact and LP economics.

**Interview prep**

- **Probability Gauntlet:** rapid-fire probability with lives, a timer and streak multipliers.
- **Sequences Sprint:** online-assessment-style number pattern drills.
- The **Market-Making Game** now has dice, cards and Fermi-estimate modes.
- **Mock Interviews** come in Developer, Risk and Sell-side flavours too.

**Practice**

- 37 new problems, including two new topics, **Algorithms & CS** and **Markets & Products**, plus seven new coding challenges (sliding-window max, running median, LRU cache and more).
- Two new flashcard decks: Markets & Volatility Trading, and Advanced Models & Frontiers.

**Python**

- **matplotlib plotting** in exercises and the sandbox: call `plt.show()` and your figures appear under the output.
- 27 new coding exercises and challenges, all with hidden tests.

**Motivation**

- Two new achievements for the new drills.

---

## Version 0.1.0 — Liftoff 🚀

The first public release of Quantiverse.

**Curriculum**

- Four tracks: **Launchpad** (beginner), **Orbit** (intermediate), **Deep Space** (advanced) and **Mission Control** (career).
- Interactive lessons with math, worked examples, callouts, embedded labs, quizzes and Python coding exercises.

**Practice**

- The **Practice Arena**: interview-grade problems across probability, expected value, brainteasers, statistics, derivatives, stochastic calculus, portfolio & risk, Fermi estimation and coding.
- A new **daily challenge** every day.

**Labs**

- Interactive simulations from the law of large numbers to Avellaneda–Stoikov market making, Almgren–Chriss execution and backtest overfitting.
- A built-in **Python sandbox** with NumPy and pandas.

**Interview prep**

- **Mental Math Sprint** (80-in-8, blitz and zen modes), a **Market-Making Game** with informed traders, and timed **Mock Interviews**.

**Motivation**

- XP, levels and ranks, daily goals, streaks, 30 achievements, spaced-repetition flashcards, light and dark themes.

---

Have an idea for a lesson, lab or problem? Open an issue on GitHub — Quantiverse grows with every release.
