---
id: projects
title: Projects That Get You Hired
summary: Portfolio projects for each quant role, how to scope them, and how to present them so interviewers are impressed.
minutes: 15
xp: 45
tags: careers, projects, portfolio
---

A strong project does three things: proves you can do real quant work, gives you a deep story for interviews, and teaches you more than any course. One excellent, well-documented project beats five half-finished ones.

## What makes a project impressive

- **Rigor:** correct handling of data timing, costs and validation; honest about limitations.
- **Depth:** you can answer "why?" five levels down.
- **Clean engineering:** readable code, tests, reproducible results from one command.
- **Clear write-up:** a README with the question, method, results (with plots) and what you learned.

## Project ideas by role

**Quant Researcher**
1. **Factor research with honest validation.** Build a few equity signals (momentum, value, low volatility) on a point-in-time, survivorship-free dataset if you can access one; run cross-sectional regressions, long–short portfolios, costs and a trial-count-adjusted assessment (deflated Sharpe).
2. **ML for return prediction with purged CV.** Triple-barrier labels, meta-labeling, permutation importance — and a clear comparison against a simple linear baseline.
3. **NLP on filings or news.** Extract sentiment or event features with a language model (mind look-ahead from pretraining!) and test predictive power.

**Quant Trader**
1. **Options pricing and volatility toolkit.** Black–Scholes, Greeks, implied-vol solver, a fitted smile (e.g. SVI) on real option chains, and a delta-hedging P&L simulator showing realized vs. implied effects.
2. **Market-making simulator.** Implement Avellaneda–Stoikov against simulated order flow with adverse selection; compare strategies on P&L distribution and inventory.
3. **Trading competition write-up.** Many firms run public trading challenges; document your strategy and results.

**Quant Developer**
1. **Limit order book and matching engine** in C++ with price-time priority, benchmarks and tests.
2. **Event-driven backtesting engine** with realistic fills, costs and look-ahead protection.
3. **Market-data pipeline:** parse a real exchange data format, reconstruct the book, and measure latency.

## Scoping

Aim for something you can finish to a high standard in 4–8 weeks of part-time work. Build an end-to-end minimum version first, then deepen. Write the README as you go.

## Presenting it

- Put it on GitHub with a clean README, results figures and setup instructions.
- One line on your CV with a concrete outcome ("Built an Avellaneda–Stoikov market-making simulator in Python; inventory-aware quoting cut P&L volatility by about 50% versus symmetric quoting in simulation").
- Prepare a 2-minute summary and a 10-minute deep-dive. Expect questions about every design choice.

:::callout warning Avoid these
"I trained an LSTM on stock prices and got 70% accuracy" — without costs, proper validation or a baseline, this signals inexperience. Interviewers have seen it many times. Rigor beats buzzwords.
:::

:::quiz
Q: Which project write-up is most convincing to a quant researcher interviewer?
+ A simple signal tested with point-in-time data, costs and honest out-of-sample validation
- A deep neural network with 99% in-sample accuracy
- A list of ten unfinished notebooks
E: Rigor and honesty about limitations matter more than model complexity.

Q: What should a good project README include? (Select all that apply.)
+ The question and motivation
+ Method and results with figures
+ Limitations and lessons learned
- Only the code, with no explanation
E: The write-up turns code into evidence of thinking.

Q: For a quant developer role, which project best shows relevant skill?
+ A tested, benchmarked C++ matching engine with price-time priority
- A spreadsheet of stock prices
- An essay on market history
E: Performance-conscious systems code is the core of the role.
:::
