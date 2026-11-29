---
id: backtesting
title: Backtesting Without Lying to Yourself
summary: Look-ahead bias, survivorship bias, overfitting, costs and walk-forward testing — how good researchers stay honest.
minutes: 22
xp: 65
tags: backtesting, research, bias
---

A **backtest** simulates how a strategy would have performed historically. It's the most important tool in systematic trading — and the easiest place to fool yourself. Most backtests that look amazing are wrong. Here's how they go wrong, and how to make yours trustworthy.

## The deadly biases

**Look-ahead bias** — using information that wasn't available at the time of the decision.

- Trading at today's close on a signal computed from today's close.
- Using financial statements dated to the quarter end even though they were published weeks later.
- Using revised macro data instead of the first release.
- Normalising a signal with statistics computed over the full sample.

**Survivorship bias** — testing only on assets that exist today. Companies that went bankrupt or were delisted vanish from current index lists, so a backtest on today's S&P 500 constituents quietly avoids every historical disaster. Use point-in-time universes that include dead companies.

**Data-snooping / overfitting** — trying many ideas or parameters and keeping the best. With enough tries, something always works in sample.

:::widget overfitting
{"trials": 300}
:::

**Selection of time period** — starting the backtest just after a crash, or ending before a regime change, flatters results.

## Costs are not optional

Every trade pays:

- the **bid–ask spread** (half-spread per trade if you cross),
- **commissions and fees**,
- **market impact** — growing roughly with the square root of trade size relative to daily volume,
- **borrow costs** for shorts, and financing for leverage.

A strategy with 5 basis points of gross edge per trade and 6 basis points of costs is a losing strategy. High-turnover strategies are especially sensitive: annual cost ≈ turnover × cost per unit traded.

## Honest validation

1. **Out-of-sample testing.** Hold back a final chunk of data and look at it **once**, at the end.
2. **Walk-forward analysis.** Repeatedly fit on a trailing window, test on the next period, roll forward. This mimics live trading.
3. **Cross-validation for time series.** Use purged and embargoed folds so training data doesn't overlap or leak into test data (Deep Space covers this).
4. **Robustness checks.** Does the result survive small parameter changes, different markets, sub-periods, and doubled costs? Smooth plateaus of good parameters are reassuring; isolated spikes are red flags.
5. **Economic rationale.** Why should this work, and why hasn't it been arbitraged away? A good story isn't proof — but no story is a warning.

:::callout key Key idea
Count your trials. Every variation you test is a draw from the distribution of luck. Report how many configurations you tried, and demand more evidence (higher Sharpe, longer history) the more you searched.
:::

## Red flags in a backtest

- Sharpe ratios above 3 for low-frequency strategies.
- Equity curves that are too smooth, or that do best right at the start.
- Performance concentrated in a few days or one asset.
- Results that disappear when you lag the signal by one more day.
- No accounting for costs, capacity or borrow availability.

:::callout interview Interview insight
Interviewers often show a backtest and ask what's wrong with it. Walk systematically: data (survivorship, point-in-time), signal timing (look-ahead), costs and capacity, number of trials, and out-of-sample evidence.
:::

:::quiz
Q: A backtest uses the current members of the S&P 500 over the last 20 years. What bias does this introduce?
- Look-ahead bias in the signal
+ Survivorship bias
- Transaction-cost bias
- Mean-reversion bias
E: Firms that failed or were removed are excluded, so the universe is biased toward winners.

Q: A strategy trades its full portfolio value 50 times per year (turnover), and each unit traded costs 5 basis points. What is the annual cost drag in %?
= 2.5
E: $50 \times 0.05\% = 2.5\%$ per year.

Q: Which practice best mimics live trading?
- Fitting parameters on all data, then reporting the in-sample Sharpe
+ Walk-forward analysis: fit on past data, test on the next period, roll forward
- Removing losing trades as outliers
- Using the best of 100 parameter sets
E: Walk-forward never uses future data for fitting.

Q: A signal uses quarterly earnings dated to the quarter-end, but earnings are published about 6 weeks later. What's the problem?
+ Look-ahead bias
- Survivorship bias
- Overfitting
- Nothing
E: The backtest would trade on information before it was public. Use announcement dates (point-in-time data).

Q: Which is a reassuring sign in a parameter sweep?
+ A broad plateau of good performance across nearby parameter values
- A single sharp peak at one exact parameter
- Results that change sign when costs double
E: Robust strategies don't depend on one magic setting.
:::
