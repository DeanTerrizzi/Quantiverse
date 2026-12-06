---
id: research-to-production
title: From Research to Production
summary: The full alpha lifecycle — data, signals, portfolio construction with costs, execution, monitoring and model risk.
minutes: 36
xp: 75
tags: research process, production, portfolio construction
requires: backtest-overfitting, black-litterman-risk-parity, optimal-execution
---

A great backtest is the beginning, not the end. Turning research into a strategy that makes money live takes engineering, discipline and constant monitoring. This lesson walks through the lifecycle as it works at systematic funds, where an **alpha** is a source of returns beyond what the market pays everyone.

## The alpha pipeline

1. **Hypothesis:** an economic or behavioural reason why something should be predictable.
2. **Data:** sourcing it, cleaning it, and storing it point-in-time.
3. **Signal:** turning data into a forecast, such as a score, z-score or rank.
4. **Validation:** honest out-of-sample evidence, with every trial counted ([The Statistics of Backtest Overfitting](#/lesson/backtest-overfitting)).
5. **Portfolio construction:** combining signals, and controlling risk and costs ([Black–Litterman & Risk Parity](#/lesson/black-litterman-risk-parity)).
6. **Execution:** trading the portfolio with as little market impact as possible ([Optimal Execution & Market Impact](#/lesson/optimal-execution)).
7. **Monitoring:** checking that live behaviour matches research, and knowing when to stop.

## Data engineering

Data problems cause more real-world failures than model problems:

- **Point-in-time** databases record *when* each value was known, including restatements, revisions and delayed releases.
- **Corporate actions**, such as splits, dividends, mergers and ticker changes, must be handled consistently. In unadjusted data, a 2-for-1 split looks like a 50% crash.
- **Survivorship-free universes** include securities that were later delisted. Leave out the companies that went bust, and every backtest looks better than reality.
- **Timestamps and time zones** must line up across sources. Know exactly when each feature becomes available: earnings released at 4:05 pm New York time can't be traded at that day's close.

## Signal characteristics

- **Decay:** how quickly predictive power fades with the horizon. The **alpha half-life**, the time it takes for a signal's information coefficient to halve, tells you how often to rebalance. A signal with an IC of 0.04 and a half-life of 5 days has an IC of only $0.04 \times 2^{-10/5} = 0.01$ at 10 days.
- **Turnover:** how much of the portfolio is traded each day. High turnover means high costs. For example, trading 20% of the portfolio each day at a cost of 10 basis points per unit traded costs $0.20 \times 0.001 \times 252 \approx 5\%$ a year.
- **Capacity:** how much capital the signal can support before market impact consumes the edge. Impact grows with trade size, so returns per dollar fall as assets grow.
- **Correlation** with existing signals and known factors. New alpha that's mostly momentum in disguise adds little. Regress the new signal on the existing ones and keep the residual: a signal with correlation 0.6 to momentum retains only $\sqrt{1 - 0.36} = 0.8$ of its standard deviation as genuinely new information.

## Portfolio construction with costs

Combine the forecasts $\alpha$, the risk model $\Sigma$ and trading costs in one optimisation:

$$\max_w\; \alpha^\top w - \frac{\lambda}{2}w^\top\Sigma w - \text{TC}(w - w_{\text{prev}})$$

:::symbols
**In words:** choose the portfolio with the best trade-off between expected return, risk and the cost of getting there from where you are now.
$w, w_{\text{prev}}$ — the new and current portfolio weights
$\alpha^\top w$ — the expected return from the forecasts
$\frac{\lambda}{2}w^\top\Sigma w$ — the risk penalty, with risk aversion $\lambda$
$\text{TC}$ — the cost of the trades needed, $w - w_{\text{prev}}$
:::

This is solved subject to **constraints**: neutrality to the market and sectors, limits on positions and liquidity, and limits on **gross** exposure (longs plus shorts) and **net** exposure (longs minus shorts).

Transaction costs have a linear part, for the spread and fees, and a part that grows faster than linearly, for impact. Together they make it optimal to trade only **partially** towards the target each day. For example, if the cost-free target is 1,000 shares, you hold 400, and the optimal trading rate is 30% a day, you buy 180 today and hold 580. Ignoring costs in construction and adding them only in evaluation systematically overtrades.

## Simulation versus live

Expect live performance to fall short of the backtest. The common causes are optimistic cost assumptions, unmodelled latency and fills, **crowding** (others trading the same signal), regime change and residual overfitting. Measure the **implementation shortfall** between the simulated and actual portfolios every day, so you know which.

## Monitoring and risk control

- Real-time P&L, exposures and risk, checked against limits.
- **Drift detection:** compare feature distributions, signal ICs and turnover with what research expected. A feature whose live distribution has shifted away from its training distribution is a warning sign before any loss shows up.
- **Drawdown rules** and **kill switches** decided *in advance*, not in the heat of the moment.
- **Post-mortems** on every incident.

## Model risk and reproducibility

Version your code, data snapshots and parameters; fix random seeds; and make every backtest reproducible from a single command. **Independent model validation**, someone else trying to break your model, is standard at banks (the US regulators' SR 11-7 guidance on model risk) and best practice everywhere.

:::callout key Key idea
Production quant work is a system, not a model. Data quality, costs, risk control and monitoring decide whether research becomes P&L.
:::

:::callout interview Interview insight
"Walk me through how you'd take a signal from idea to production" is a common senior question. Cover data timing, validation with trial counting, cost-aware construction, execution, and monitoring with predefined stop rules.
:::

:::reveal Going deeper: aiming in front of the target, combining signals and alpha decay after publication
- **Aim in front of the target.** Gârleanu and Pedersen (2013) solved portfolio choice with quadratic trading costs and signals that decay at different speeds. The optimal policy trades partway towards an **aim portfolio**, a weighted average of the current target and expected future targets, giving more weight to slowly decaying signals, which will still be useful by the time the trades are done.
- **Combining signals.** Weighting signals by their ICs ignores how they overlap. Treating signals like assets, with weights proportional to the inverse of their correlation matrix times their ICs, accounts for redundancy; shrinking those weights towards equal weights guards against estimation error, just as with covariance matrices.
- **Alpha decay after publication.** McLean and Pontiff (2016) studied 97 published return predictors. Returns were about 26% lower out of sample but before publication, consistent with some overfitting, and about 58% lower after publication, consistent with investors trading on the findings.
- **Detecting a broken strategy.** A strategy with a true Sharpe ratio of 1 can easily lose money for a year by bad luck, so drawdowns alone are weak evidence. Sequential tests such as **CUSUM** accumulate evidence of a change in mean return over time, and set the stop rule on the strength of that evidence rather than on the size of one loss.
:::

:::callout key Key takeaways
- The alpha pipeline runs from hypothesis, data and signal through validation, construction and execution to monitoring.
- Point-in-time data, corporate actions, survivorship and timestamps cause more failures than models do.
- Know each signal's decay, turnover, capacity and correlation with what you already trade.
- Put costs inside the optimisation, so the portfolio trades partially towards its target instead of churning.
- Expect live results to trail the backtest: measure the shortfall, monitor drift, pre-commit to stop rules, and keep everything reproducible.
:::

:::quiz
Q: A signal's predictive power halves every 3 days. What does this mainly inform?
+ How frequently to rebalance and the turnover the strategy will incur
- The signal's sign
- The risk-free rate to use
H: If a signal's power fades within days, you have to act on it within days. What does that say about how often you trade, and what that trading costs?
E: The alpha half-life sets the useful trading horizon and therefore turnover and costs.

Q: Why should transaction costs be included inside the portfolio optimisation rather than only in evaluation?
+ Otherwise the optimizer overtrades, chasing small alpha changes that costs wipe out
- Costs are always zero in optimisation
- Regulators require it
H: An optimiser that ignores costs treats every tiny change in a forecast as a reason to trade. What happens to turnover, and what do costs then do to the profit?
E: Cost-aware optimisation trades partially toward targets and avoids churning.

Q: Which is a point-in-time data issue?
+ Using restated earnings figures instead of those originally reported
- Using log returns instead of simple returns
- Using daily rather than weekly data
H: Point-in-time means the backtest uses only what was actually known on each date. Which option feeds it information that only became available later?
E: Restated values were not known at the original date; using them introduces look-ahead.

Q: When should drawdown limits and kill-switch rules be decided?
+ In advance, before the strategy goes live
- After a large loss, based on how the trader feels
- Never — strategies should run regardless
H: In the middle of a big loss, people tend to make poor, emotional decisions. When is the calmest time to agree on the rules for stopping?
E: Pre-commitment avoids emotional decisions under stress.

Q: A new signal has 0.8 correlation with the existing momentum factor. What is the main concern?
+ It adds little new information beyond momentum
- It cannot be traded
- It must be inverted
H: A correlation of 0.8 means the new signal mostly moves together with momentum. If you already trade momentum, how much genuinely new information does it bring?
E: Highly correlated signals add little diversification or independent alpha.
:::
