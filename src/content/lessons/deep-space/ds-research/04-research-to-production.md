---
id: research-to-production
title: From Research to Production
summary: The full alpha lifecycle — data, signals, portfolio construction with costs, execution, monitoring and model risk.
minutes: 22
xp: 75
tags: research process, production, portfolio construction
---

A great backtest is the beginning, not the end. Turning research into a strategy that makes money live requires engineering, discipline and constant monitoring. This lesson walks through the lifecycle as it works at systematic funds.

## The alpha pipeline

1. **Hypothesis** — an economic or behavioural reason something should be predictable.
2. **Data** — sourcing, cleaning and storing it point-in-time.
3. **Signal** — transforming data into a forecast (scores, z-scores, ranks).
4. **Validation** — honest out-of-sample evidence, trials counted.
5. **Portfolio construction** — combining signals and controlling risk and costs.
6. **Execution** — trading the portfolio with minimal impact.
7. **Monitoring** — checking that live behaviour matches research, and knowing when to stop.

## Data engineering

Data problems cause more real-world failures than model problems:

- **Point-in-time** databases recording *when* each value was known (restatements, revisions, delayed releases).
- **Corporate actions** — splits, dividends, mergers, ticker changes — handled consistently.
- **Survivorship-free universes** including delisted securities.
- **Timestamps and time zones** aligned across sources; know exactly when each feature becomes available.

## Signal characteristics

- **Decay:** how quickly predictive power fades with horizon. The **alpha half-life** tells you how often to rebalance.
- **Turnover:** how much the signal changes each day. High turnover means high costs.
- **Capacity:** how much capital the signal can support before impact consumes the edge.
- **Correlation** with existing signals and known factors: new alpha that's mostly momentum in disguise adds little.

## Portfolio construction with costs

Combine forecasts $\alpha$, risk model $\Sigma$ and costs into one optimisation:
$$\max_w\; \alpha^\top w - \frac{\lambda}{2}w^\top\Sigma w - \text{TC}(w - w_{\text{prev}}),$$
subject to constraints (neutrality to market and sectors, position and liquidity limits, gross/net exposure). Transaction costs — a linear part for spread and fees, a concave or quadratic part for impact — make it optimal to trade **partially** toward the target each day. Ignoring costs in construction and adding them only in evaluation systematically overtrades.

## Simulation vs. live

Expect live performance to fall short of the backtest. Common causes: optimistic cost assumptions, unmodelled latency and fills, crowding (others trading the same signal), regime change and residual overfitting. Measure **implementation shortfall** between simulated and actual portfolios every day so you know which.

## Monitoring and risk control

- Real-time P&L, exposures and risk versus limits.
- **Drift detection:** feature distributions, signal ICs and turnover versus research expectations.
- **Drawdown rules** and kill switches decided *in advance*, not in the heat of the moment.
- Post-mortems on every incident.

## Model risk and reproducibility

Version your code, data snapshots and parameters; fix random seeds; make every backtest reproducible from a single command. Independent model validation — someone else trying to break your model — is standard at banks (SR 11-7 guidance in the US) and best practice everywhere.

:::callout key Key idea
Production quant work is a system, not a model. Data quality, costs, risk control and monitoring decide whether research becomes P&L.
:::

:::callout interview Interview insight
"Walk me through how you'd take a signal from idea to production" is a common senior question. Cover data timing, validation with trial counting, cost-aware construction, execution, and monitoring with predefined stop rules.
:::

:::quiz
Q: A signal's predictive power halves every 3 days. What does this mainly inform?
+ How frequently to rebalance and the turnover the strategy will incur
- The signal's sign
- The risk-free rate to use
E: The alpha half-life sets the useful trading horizon and therefore turnover and costs.

Q: Why should transaction costs be included inside the portfolio optimisation rather than only in evaluation?
+ Otherwise the optimizer overtrades, chasing small alpha changes that costs wipe out
- Costs are always zero in optimisation
- Regulators require it
E: Cost-aware optimisation trades partially toward targets and avoids churning.

Q: Which is a point-in-time data issue?
+ Using restated earnings figures instead of those originally reported
- Using log returns instead of simple returns
- Using daily rather than weekly data
E: Restated values were not known at the original date; using them introduces look-ahead.

Q: When should drawdown limits and kill-switch rules be decided?
+ In advance, before the strategy goes live
- After a large loss, based on how the trader feels
- Never — strategies should run regardless
E: Pre-commitment avoids emotional decisions under stress.

Q: A new signal has 0.8 correlation with the existing momentum factor. What is the main concern?
+ It adds little new information beyond momentum
- It cannot be traded
- It must be inverted
E: Highly correlated signals add little diversification or independent alpha.
:::
