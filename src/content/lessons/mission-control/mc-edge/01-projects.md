---
id: projects
title: Projects That Get You Hired
summary: Portfolio projects for each quant role, how to scope them, and how to present them so interviewers are impressed.
minutes: 24
xp: 45
tags: careers, projects, portfolio
requires: roles, backtesting, reproducible-research
---

A strong project does three things: it proves you can do real quant work, it gives you a deep story for interviews, and it teaches you more than any course. One excellent, well-documented project beats five half-finished ones. This lesson covers what makes a project impressive, ideas for each role at three levels, how to scope one, and how to present it.

## What makes a project impressive

- **Rigour:** data used only from when it was really available, realistic trading costs, honest testing on data the model never saw, and a frank account of the limitations.
- **Depth:** you can answer "why?" five levels down, about every choice you made.
- **Clean engineering:** readable code, tests, and results anyone can reproduce with one command ([Git, Tests & Reproducible Research](#/lesson/reproducible-research)).
- **A clear write-up:** a **README**, the front page of a code repository, that explains the question, the method, the results with charts, and what you learned.

## Start where you are

You don't need to begin with a research-grade project. Each of these is a real project at its own level, and each one builds the skills for the next.

| Level | Project | Builds on |
|---|---|---|
| Beginner | A Monte Carlo option pricer whose answers match the Black–Scholes formula, with a chart of the error shrinking as you add paths | [Monte Carlo Methods](#/lesson/monte-carlo) |
| Beginner | A performance report for any strategy: returns, volatility, Sharpe ratio and drawdowns, tested on made-up data where you know the right answers | [Volatility, Sharpe & Drawdowns](#/lesson/risk-metrics) |
| Intermediate | A pairs-trading backtest with honest costs and a held-out test period | [Cointegration & Pairs Trading](#/lesson/cointegration-pairs) |
| Advanced | One of the role-specific projects below | Deep Space and Engine Room |

## Project ideas by role

**Quant Researcher**

1. **Factor research with honest validation.** Build a few equity signals, such as **momentum** (recent winners keep winning), **value** (cheap stocks beat expensive ones) and **low volatility**. Use **point-in-time** data (values as they were known at the time) and a **survivorship-free** universe (including companies that later went bust or were delisted) if you can get them. Run cross-sectional regressions and **long–short portfolios** (buying the top-ranked stocks and selling the bottom-ranked), include costs, and judge the results with the **deflated Sharpe ratio**, which adjusts for how many variants you tried ([Factor Models](#/lesson/factor-models), [The Statistics of Backtest Overfitting](#/lesson/backtest-overfitting)).
2. **Machine learning for return prediction with purged cross-validation.** Label trades with the **triple-barrier method**, add **meta-labelling** (a second model that decides whether to act on the first one's signals), measure feature importance by permutation, and compare honestly against a simple linear model ([Labels, Leakage & Purged Cross-Validation](#/lesson/financial-ml-pitfalls), [Feature Importance & Bet Sizing](#/lesson/importance-bet-sizing)).
3. **NLP on company filings or news.** Extract sentiment or event features with a language model and test whether they predict returns. Watch for look-ahead: a model trained on text from after your test period may already "know" what happened ([Text as Data — NLP Signals](#/lesson/nlp-signals)).

**Quant Trader**

1. **An options pricing and volatility toolkit.** Black–Scholes, the Greeks, an implied-volatility solver, a fitted **volatility smile** (for example with the SVI formula) on real **option chains** (the list of all options on one stock), and a delta-hedging simulator that shows how P&L depends on realised versus implied volatility ([Delta Hedging & Implied Volatility](#/lesson/hedging-implied-vol), [The Volatility Surface & Stochastic Volatility](#/lesson/vol-surface)).
2. **A market-making simulator.** Implement the Avellaneda–Stoikov strategy against simulated order flow that includes **adverse selection** (traders who know more than you), and compare strategies by the spread of their P&L and their inventory ([Market Making & Avellaneda–Stoikov](#/lesson/market-making)).
3. **A trading-competition write-up.** Many firms run public trading challenges; document your strategy, your results and what you'd change.

**Quant Developer**

1. **A limit order book and matching engine** in C++, with price–time priority, benchmarks and tests ([Limit Order Books & Microstructure](#/lesson/order-books)).
2. **An event-driven backtesting engine**, one that processes market events in time order exactly as a live system would, with realistic fills, costs and protection against look-ahead ([Designing a Backtesting Engine](#/lesson/backtest-engine-design)).
3. **A market-data pipeline:** read a real exchange's data format, rebuild the order book message by message, and measure the latency of each step ([Market Data Engineering](#/lesson/market-data-engineering)).

## Finding data

Good free sources include the **Kenneth French Data Library** for factor returns, **FRED** for economic data and **SEC EDGAR** for US company filings. Through a university, **WRDS** often gives access to high-quality point-in-time stock data. Check the licence before you publish anything: many datasets may be used but not redistributed, so share your code and instructions for getting the data instead.

## Scoping

Aim for something you can finish to a high standard in 4–8 weeks of part-time work. Build a minimal version that runs from start to finish first, then deepen it. Write the README as you go, not at the end.

:::callout example Worked example: a six-week plan for a momentum study
At about 8 hours a week, six weeks gives $6 \times 8 = 48$ hours. One way to spend them:

1. **Week 1:** get the data, define the universe of stocks, and write tests that check the data (no missing dates, prices adjusted for splits).
2. **Week 2:** compute the 12-month momentum signal, skipping the most recent month, and run a simple monthly long–short backtest. This is your minimal end-to-end version.
3. **Week 3:** add trading costs and measure **turnover** (how much of the portfolio trades each month). A signal that looks good before costs often looks ordinary after them.
4. **Week 4:** validation. Keep the last few years back as a test period, count every variant you try, and compute the deflated Sharpe ratio.
5. **Week 5:** robustness. Does it work in different sectors, in different decades, and with slightly different settings?
6. **Week 6:** the write-up: the question, method, results with charts, limitations and what you'd do next.

If week 2 takes three weeks, cut week 5 short, not week 6. A finished project with a clear write-up beats a deeper one nobody can follow.
:::

## Presenting it

- Put it on GitHub with a clean README, charts of the results and setup instructions.
- Give it one line on your CV with a concrete outcome, such as: "Built an Avellaneda–Stoikov market-making simulator in Python; inventory-aware quoting cut P&L volatility by about 50% versus symmetric quoting in simulation."
- Prepare a 2-minute summary and a 10-minute deep dive, and expect questions about every design choice.

:::callout warning Avoid these
"I trained an LSTM on stock prices and got 70% accuracy." Without costs, proper validation or a simple baseline to beat, this signals inexperience, and interviewers have seen it many times. (An **LSTM** is a type of neural network for sequences.) Rigour beats buzzwords.
:::

:::reveal Going deeper: making a project research-grade
- **Write the plan down first.** Before you look at results, write the hypothesis, the test and what would count as success. This **pre-registration** stops you from quietly moving the goalposts, and it makes a striking interview story.
- **Beat a baseline.** Always compare with something simple: buy-and-hold, a linear model, or the same signal with random noise in place of the feature. If you can't beat it, that's the result, and saying so honestly is impressive.
- **Ablations and sensitivity.** Remove one component at a time to see which parts matter (an **ablation**), and vary each setting a little to check the result doesn't depend on one lucky choice.
- **Reproducibility.** Fix random seeds, record package versions, save a fingerprint (a hash) of the data you used, and make the whole pipeline run with one command. Someone else should get your numbers exactly.
:::

:::callout key Key takeaways
- One finished, rigorous, well-documented project beats several half-finished ones.
- Impressive means rigour (data timing, costs, honest validation), depth, clean engineering and a clear write-up.
- Start at your level, then pick a role-specific project: factor or ML research, an options or market-making toolkit, or an order book and backtesting engine.
- Scope for 4–8 weeks, build a minimal end-to-end version first, and write the README as you go.
- Present it with a clean README, one concrete line on your CV, and both a 2-minute and a 10-minute explanation.
:::

:::quiz
Q: Which project write-up is most convincing to a quant researcher interviewer?
+ A simple signal tested with point-in-time data, costs and honest out-of-sample validation
- A deep neural network with 99% in-sample accuracy
- A list of ten unfinished notebooks
H: Interviewers are suspicious of results that look too good to be true. Which project shows careful testing that would hold up in real trading?
E: Rigor and honesty about limitations matter more than model complexity.

Q: What should a good project README include? (Select all that apply.)
+ The question and motivation
+ Method and results with figures
+ Limitations and lessons learned
- Only the code, with no explanation
H: A reader should understand why you did the project, what you did and found, and where it falls short, without running any code. Pick every option that helps.
E: The write-up turns code into evidence of thinking.

Q: For a quant developer role, which project best shows relevant skill?
+ A tested, benchmarked C++ matching engine with price-time priority
- A spreadsheet of stock prices
- An essay on market history
H: Quant developers build fast, reliable trading systems. Which project shows engineering skill under real performance demands?
E: Performance-conscious systems code is the core of the role.
:::
