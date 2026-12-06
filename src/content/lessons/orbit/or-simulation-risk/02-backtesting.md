---
id: backtesting
title: Backtesting Without Lying to Yourself
summary: Look-ahead bias, survivorship bias, overfitting, costs and walk-forward testing — how good researchers stay honest.
minutes: 32
xp: 65
tags: backtesting, research, bias
requires: risk-metrics, hypothesis-testing
---

A **backtest** simulates how a trading strategy would have performed in the past: apply its rules to historical data, day by day, and record the profits and losses it would have made. It's the most important tool in systematic trading, and the easiest place to fool yourself.

The trouble is that you already know how history turned out, and that knowledge leaks into backtests in sneaky ways. Most backtests that look amazing are wrong. This lesson shows how they go wrong, and how to make yours trustworthy.

## The deadly biases

**Look-ahead bias**: using information that wasn't available at the time of the decision. It's the most common bug in backtests, and it can make a useless signal look brilliant. Typical forms:

- Trading at today's closing price on a signal computed from today's closing price. You can't know the close until it has happened, and by then it's too late to trade at it.
- Using company accounts dated to the quarter end, even though they were published weeks later.
- Using revised economic data instead of the first release. Figures such as GDP are revised for months after they first come out, and only the first release was known at the time.
- Normalising a signal, for example turning it into a z-score, with statistics computed over the full sample, future included.

The cure is **point-in-time data**, which records what was known on each date, and signals that are lagged so that every decision uses only earlier information.

**Survivorship bias**: testing only on assets that exist today. Companies that went bankrupt or were taken out of the index vanish from today's lists, so a backtest on today's S&P 500 members quietly avoids every historical disaster. Studies of mutual funds have found that leaving out dead funds overstates average returns by around 1% a year (Elton, Gruber and Blake, 1996). Use point-in-time universes that include dead companies.

**Data snooping, or overfitting**: trying many ideas or settings and keeping the best. With enough tries, something always works in the past. For example, test 300 strategies that are pure noise, each on 5 years of data. The Sharpe ratio estimated from 5 years has a standard error of about $1/\sqrt 5 \approx 0.45$, and the best of 300 random draws typically lands about 2.9 standard errors above zero. So the best strategy will show a Sharpe ratio of about $2.9 \times 0.45 \approx 1.3$, entirely by luck.

The lab runs exactly this experiment. Every strategy has a true Sharpe ratio of zero. Watch the winner's in-sample backtest, then its out-of-sample performance; then raise the number of strategies tried, or shorten the backtest.

:::widget overfitting
{"trials": 300}
:::

**Selection of time period**: starting the backtest just after a crash, or ending it before a change in market conditions, flatters the results.

## Costs are not optional

Every trade pays:

- the **bid–ask spread**: buying at the ask and selling at the bid costs half the spread on each trade, compared with the mid-price;
- **commissions and fees**;
- **market impact**: your own trading pushes the price against you, roughly in proportion to the square root of your trade's size relative to the day's trading volume;
- **borrow costs** for short positions, and financing costs for leverage.

A strategy with 5 basis points of gross edge per trade and 6 basis points of costs is a losing strategy. High-turnover strategies are especially sensitive. **Turnover** is how much you trade in a year as a multiple of your portfolio's value, and

$$\text{annual cost} \approx \text{turnover} \times \text{cost per unit traded}$$

For example, a strategy that trades its whole portfolio 20 times a year, at 8 basis points per unit traded, loses $20 \times 0.08\% = 1.6\%$ a year to costs. If its gross return is 3% a year, more than half is gone.

## Honest validation

1. **Out-of-sample testing.** Hold back a final chunk of data, the **out-of-sample** period, and look at it **once**, at the end. Data you looked at while developing the strategy is **in-sample**: the strategy has been fitted to it, consciously or not.
2. **Walk-forward analysis.** Repeatedly fit on a trailing window, test on the next period, then roll forward. For example, fit on 2010–2014 and test on 2015; fit on 2011–2015 and test on 2016; and so on. This mimics live trading, where you only ever know the past.
3. **Cross-validation for time series.** Ordinary cross-validation shuffles the data, letting the future leak into training. Use **purged** and **embargoed** folds, which drop the data around each test period, so training data doesn't overlap or leak into test data (Deep Space covers this).
4. **Robustness checks.** Does the result survive small changes to its settings, different markets, sub-periods and doubled costs? Broad plateaus of good settings are reassuring; isolated spikes are red flags.
5. **Economic rationale.** Why should this work, and why hasn't it been arbitraged away? A good story isn't proof — but no story is a warning.

:::callout key Key idea
Count your trials. Every variation you test is a draw from the distribution of luck. Report how many configurations you tried, and demand more evidence (higher Sharpe, longer history) the more you searched.
:::

:::reveal Going deeper: correcting the Sharpe ratio for the search
- **The deflated Sharpe ratio** (Bailey and López de Prado, 2014). Compare the best Sharpe ratio not with zero but with the maximum you'd expect from the number of trials by luck alone, and adjust for the sample's length, skewness and fat tails. The result is a probability that the discovery is real rather than a product of the search.
- **Minimum backtest length.** Turn the same logic around: for a given number of trials, how many years of data do you need before an in-sample Sharpe ratio of 1 means anything? With hundreds of trials, the answer is often longer than the history available.
- **The probability of backtest overfitting** (Bailey, Borwein, López de Prado and Zhu, 2017). Split the history into many pieces, choose the best configuration on some pieces, and see how often it ranks below the median on the rest.
- **Haircuts.** Harvey and Liu (2015) suggest cutting reported Sharpe ratios by an amount that grows with the number of tests, often by half or more.
:::

## Red flags in a backtest

- Sharpe ratios above 3 for strategies that trade daily or less often.
- Equity curves (the account's value over time) that are too smooth, or that do best right at the start.
- Performance concentrated in a few days or one asset.
- Results that disappear when you delay the signal by one more day.
- No accounting for costs, capacity or the availability of stock to borrow for shorting.

:::callout interview Interview insight
Interviewers often show a backtest and ask what's wrong with it. Walk systematically: data (survivorship, point-in-time), signal timing (look-ahead), costs and capacity, number of trials, and out-of-sample evidence.
:::

:::callout key Key takeaways
- Look-ahead bias uses information before it was available: lag signals and use point-in-time data.
- Survivorship bias ignores dead companies: test on the universe as it was at each date.
- Testing many ideas guarantees an impressive-looking winner: the best of 300 zero-skill strategies can show a Sharpe ratio above 1.
- Costs are real: annual cost ≈ turnover × cost per unit traded, and market impact grows with trade size.
- Validate honestly: a once-only out-of-sample test, walk-forward analysis, purged cross-validation, robustness checks and an economic story.
- Count your trials, and demand more evidence the more you searched.
:::

:::quiz
Q: A backtest uses the current members of the S&P 500 over the last 20 years. What bias does this introduce?
- Look-ahead bias in the signal
+ Survivorship bias
- Transaction-cost bias
- Mean-reversion bias
H: Which companies are in today's index? Ask what happened to the firms that went bust or shrank over those 20 years.
E: Firms that failed or were removed are excluded, so the universe is biased toward winners.

Q: A strategy trades its full portfolio value 50 times per year (turnover), and each unit traded costs 5 basis points. What is the annual cost drag in %?
= 2.5
H: Annual cost = turnover × cost per unit traded. Remember that 5 basis points is 0.05%.
E: $50 \times 0.05\% = 2.5\%$ per year.

Q: Which practice best mimics live trading?
- Fitting parameters on all data, then reporting the in-sample Sharpe
+ Walk-forward analysis: fit on past data, test on the next period, roll forward
- Removing losing trades as outliers
- Using the best of 100 parameter sets
H: Live trading only ever knows the past. Which option keeps every fitting step strictly before the period it is tested on?
E: Walk-forward never uses future data for fitting.

Q: A signal uses quarterly earnings dated to the quarter-end, but earnings are published about 6 weeks later. What's the problem?
+ Look-ahead bias
- Survivorship bias
- Overfitting
- Nothing
H: On the quarter-end date, could anyone outside the company have known those earnings yet?
E: The backtest would trade on information before it was public. Use announcement dates (point-in-time data).

Q: Which is a reassuring sign in a parameter sweep?
+ A broad plateau of good performance across nearby parameter values
- A single sharp peak at one exact parameter
- Results that change sign when costs double
H: If a strategy only works at one exact setting, how likely is that setting to keep working in the future? Robust edges look the same over a range of settings.
E: Robust strategies don't depend on one magic setting.
:::
