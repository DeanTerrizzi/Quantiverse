---
id: sprint-plans
title: Interview Sprint Plans
summary: Concrete 2-, 4- and 8-week preparation plans by role, built from Quantiverse lessons, labs, drills and mock interviews, plus how to track whether it is working.
minutes: 26
xp: 60
tags: study plan, interviews, preparation, career
added: 0.2.0
requires: interview-process, study-plan
---

You have an interview date. Now what? A good plan beats a long one. A **sprint** is a short, intense block of preparation aimed at one date, and this lesson gives concrete sprint schedules for the most common situations, all built from what's in this app. Adapt the details, but keep the structure: **daily drills, focused topics, regular full rehearsals and an error log.**

## The daily core (30–45 minutes, every plan)

- **10 minutes of speed:** one [Mental Math Sprint](#/interview/mental-math) or [Sequences Sprint](#/interview/sequences).
- **10 minutes of probability:** one run of the [Probability Gauntlet](#/interview/gauntlet), rapid-fire questions with three lives. Note what knocked you out.
- **10–20 minutes of problems** in the [Practice Arena](#/practice), at a difficulty where you get roughly 60–70% right. That's hard enough to learn from and easy enough to keep you going.
- **5 minutes of flashcards:** clear your [daily review](#/flashcards/review) so key facts stay fresh.

:::callout tip Keep an error log
Every miss goes into a log: the question, your answer, the right answer and **why** you missed it (a gap in a concept, an arithmetic slip, a misread question, or panic). Try each logged question again three days later, and again a week later. Most candidates repeat the same handful of mistakes, and the log finds them.
:::

## Plan A: two weeks, trading roles

You have an interview in 14 days. Prioritise probability, mental maths and market making ([Mental Math & Market-Making Games](#/lesson/mental-math-markets)).

| Days | Focus | Use |
|---|---|---|
| 1–3 | Counting, conditional probability, expectation | Probability Foundations lessons; probability and expected-value problems |
| 4–5 | Recursions, waiting times, gambler's ruin | [Recursions & Generating Functions](#/lesson/generating-functions); Gauntlet daily |
| 6–7 | Mental maths and estimation | Mental Math Sprint twice daily; Fermi mode in the [Market-Making Game](#/interview/market-making) |
| 8–9 | Market making and betting | Market-Making Game (Dice and Cards modes); [Position Sizing & the Kelly Criterion](#/lesson/kelly) and its lab |
| 10–11 | Options intuition | [Options & Payoffs](#/lesson/options-basics), [The Black–Scholes Formula](#/lesson/black-scholes-formula), [Trading Volatility](#/lesson/volatility-trading) |
| 12–13 | Full rehearsals | One [Mock Interview](#/interview/mock) (Trading flavour) a day; review the misses |
| 14 | Rest and light review | Flashcards only, and an early night |

## Plan B: four weeks, quant researcher roles

| Week | Focus | Use |
|---|---|---|
| 1 | Probability and statistics | The Probability Foundations and Statistics for Quants modules; Gauntlet daily |
| 2 | Regression, time series, backtesting pitfalls | [Correlation & Linear Regression](#/lesson/regression), the Time Series & Econometrics module, [Event Studies & Abnormal Returns](#/lesson/event-studies), [The Statistics of Backtest Overfitting](#/lesson/backtest-overfitting) |
| 3 | Portfolio theory and machine learning | [Factor Models](#/lesson/factor-models), [Active Management & the Fundamental Law](#/lesson/fundamental-law), [ML Foundations for Quants](#/lesson/ml-foundations), [Labels, Leakage & Purged Cross-Validation](#/lesson/financial-ml-pitfalls), [Text as Data — NLP Signals](#/lesson/nlp-signals) |
| 4 | Projects and rehearsal | Explain one research project end to end; a Mock Interview (Research flavour) every other day |

Researchers are often asked to discuss a project in depth. Prepare a ten-minute walkthrough: the question, the data, the method, how you guarded against overfitting, what failed, and what you'd do next.

## Plan C: eight weeks, quant developer roles

| Weeks | Focus | Use |
|---|---|---|
| 1–2 | Data structures and algorithms | [Coding & Technical Interviews](#/lesson/coding-interviews); Algorithms & CS and Coding Challenges problems daily |
| 3 | C++ and systems | [C++ for Quants](#/lesson/cpp-for-quants); review memory, the standard library (STL) and move semantics |
| 4 | SQL and data engineering | [SQL for Quants](#/lesson/sql-for-quants); [Git, Tests & Reproducible Research](#/lesson/reproducible-research) |
| 5 | Market microstructure | [Limit Order Books & Microstructure](#/lesson/order-books), [Market Making & Avellaneda–Stoikov](#/lesson/market-making), [Optimal Execution & Market Impact](#/lesson/optimal-execution), [Crypto Market Structure & DeFi](#/lesson/crypto-markets) |
| 6 | Probability refresh | The Probability Foundations module; Gauntlet daily |
| 7 | System design | Design an order book, a market-data handler and a backtester; the developer interview in [Three Full Sample Interviews](#/lesson/sample-interviews) |
| 8 | Rehearsal | A Mock Interview (Developer flavour) every other day; timed coding problems |

## Plan D: eight weeks, the full generalist

If you don't yet know which role you want, spend weeks 1–4 on the cores of Launchpad and Orbit (probability, statistics, money, Python, derivatives, portfolios) and weeks 5–8 on the Deep Space module closest to the job you're chasing, with **Mixed** mock interviews twice a week. [Quant Roles Decoded](#/lesson/roles) helps you choose.

## Is it working?

Track three numbers every week:

- your **best streak** in the Probability Gauntlet,
- your **mock interview average**, from each Mock Interview's score out of 5,
- your **re-attempt success rate**: the share of error-log questions you get right on the second try.

If a number stalls for two weeks, change the plan. Usually that means fewer new topics and more re-attempts.

:::callout example Worked example: reading your numbers
Suppose four weeks of a researcher sprint look like this:

| Week | Gauntlet best streak | Mock average (out of 5) | Re-attempt success |
|---|---|---|---|
| 1 | 6 | 2.5 | 40% |
| 2 | 9 | 3.0 | 55% |
| 3 | 9 | 3.0 | 50% |
| 4 | ? | ? | ? |

Weeks 2 and 3 are flat on both the streak and the mock average, and re-attempts got *worse*. The error log explains why: most recent misses are arithmetic slips under time pressure, not gaps in concepts. So for week 4, cut the new topics, add a second Mental Math Sprint each day, and say every calculation out loud during mocks to catch slips. The numbers told you *what* stalled; the log told you *why*.
:::

:::callout key Key idea
Rehearse the *conditions*, not just the content. Interviews are timed, spoken aloud and slightly stressful, so practise against a timer, out loud, and sometimes with a friend playing the interviewer.
:::

:::reveal Going deeper: the last few days, and the day itself
- **Taper, like an athlete.** In the final two or three days, stop opening new topics. Do full rehearsals and error-log review, and get plenty of sleep: quick thinking and memory both suffer after short nights.
- **Make the stress familiar.** Nerves fade with exposure. Practise with a timer, with someone watching, and in the format you'll face: on camera for video interviews, with paper and pen for in-person ones.
- **Warm up on the day.** A short, easy Mental Math Sprint an hour before gets your brain into gear without tiring it.
- **When you go blank.** Say what you know, write down the setup, try a tiny case, or ask a clarifying question. Interviewers expect people to get stuck; what they score is how you get unstuck.
:::

:::callout key Key takeaways
- Every plan has the same core: 30–45 minutes of daily drills, focused topics, full rehearsals and an error log.
- Choose the plan for your role and deadline: two weeks for trading, four for research, eight for development, or eight as a generalist.
- Practise at a 60–70% success rate, and re-attempt your logged mistakes days later.
- Track your Gauntlet best streak, mock average and re-attempt rate weekly; if a number stalls for two weeks, change the plan.
- Rehearse the conditions, out loud and against the clock, and taper in the final days.
:::

:::quiz
Q: What is the most effective thing to do with a problem you got wrong?
+ Log why you missed it and re-attempt it a few days later
- Read the solution once and move on
- Avoid that topic so you don't lose confidence
- Do ten easier problems instead
H: Your mistakes show exactly where you are weak. Which option makes sure you actually fix that weakness, rather than just seeing the answer once?
E: Spaced re-attempts of your own mistakes target exactly your weak spots.

Q: At roughly what success rate should most of your practice problems sit?
+ Around 60–70%: hard enough to learn, easy enough to keep momentum
- 100%, to build confidence
- Below 20%, the harder the better
- It doesn't matter
H: If you get everything right you aren't learning much; if you get almost nothing right you can't follow the solutions or stay motivated. Look for the middle.
E: Problems slightly beyond your comfort zone give the fastest improvement.

Q: Two days before a trading interview, the best use of your time is…
+ Full timed rehearsals plus reviewing your error log
- Starting a brand-new advanced topic
- Memorising every formula in the app
- Not preparing at all
H: So close to the interview there's no time to master anything new. What makes the most of what you already know?
E: Late in a sprint, consolidate and rehearse; don't open new fronts.

Q: Why practise answers out loud?
+ Interviews score communication and structure, not just the final answer
- Speaking makes arithmetic faster
- Interviewers only listen and never read
- It replaces the need to practise problems
H: In a live interview you explain your thinking as you go. What is being graded besides the final number?
E: Explaining your setup clearly is a skill in itself and needs rehearsal.
:::
