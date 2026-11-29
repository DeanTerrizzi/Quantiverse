---
id: cointegration-pairs
title: Cointegration & Pairs Trading
summary: When two random walks are tied together — Engle–Granger, spreads, half-lives and the classic stat-arb trade.
minutes: 22
xp: 70
tags: cointegration, pairs trading, statistical arbitrage
---

Two stocks can each wander like random walks while the gap between them stays tethered. That tether — **cointegration** — is the basis of pairs trading, one of the oldest statistical-arbitrage strategies (pioneered at Morgan Stanley in the mid-1980s).

## Cointegration

Two $I(1)$ series $X_t$ and $Y_t$ are **cointegrated** if some linear combination is stationary:
$$s_t = Y_t - \beta X_t \sim I(0).$$

Think of a drunk walking a dog on a leash: both paths wander unpredictably, but they can't drift far apart. Examples: two share classes of the same company, a stock and an ETF that holds it, spot and futures, competitors exposed to the same drivers (with care).

**Correlation is not cointegration.** Two series can be highly correlated in returns yet drift apart forever in levels; others are only moderately correlated but tightly cointegrated.

## Testing: Engle–Granger

1. Regress $Y_t$ on $X_t$ (in log prices) to estimate the hedge ratio $\hat\beta$.
2. Compute residuals $\hat s_t = Y_t - \hat\alpha - \hat\beta X_t$.
3. Run an ADF test on $\hat s_t$. Because $\hat\beta$ was estimated, use Engle–Granger critical values (more negative than plain ADF, about −3.34 at 5% for two variables).

**Johansen's test** handles more than two series and tests for multiple cointegrating relationships.

## Modelling the spread

A cointegrated spread is mean-reverting. Model it as an OU process / AR(1):
$$ds_t = \theta(\mu - s_t)\,dt + \sigma\,dW_t, \qquad \text{half-life} = \frac{\ln 2}{\theta}.$$
The half-life tells you how long trades take to work — and how long you'll be exposed if they don't.

## The trading rule

Standardise the spread with a rolling mean and standard deviation (no look-ahead!):
$$z_t = \frac{s_t - \bar s_t}{\hat\sigma_t}.$$

- **Enter short the spread** (short $Y$, long $\beta X$) when $z_t > z_{\text{entry}}$, e.g. 2.
- **Enter long the spread** when $z_t < -z_{\text{entry}}$.
- **Exit** when $z_t$ crosses back toward 0 (or a smaller threshold).
- Add a **stop-loss** or time stop in case the relationship breaks.

:::widget pairs-trading
{"entry": 2, "theta": 8}
:::

## What goes wrong

:::callout warning The risks of pairs trading
- **Relationship breakdown:** mergers, regulation or a business-model change can permanently break cointegration — the spread trends instead of reverting.
- **Estimation error:** hedge ratios drift; in-sample cointegration often vanishes out of sample.
- **Crowding:** in August 2007, many quant funds running similar stat-arb books deleveraged simultaneously, causing sharp losses (the "quant quake").
- **Costs and shorting:** borrow fees, recalls and transaction costs eat thin edges.
:::

## Scaling up

Modern stat arb generalises pairs to **baskets**: regress each stock on sector ETFs or statistical factors (PCA), and trade the mean-reverting residuals across hundreds of names. Each residual is a tiny edge; breadth does the rest.

:::quiz
Q: Two price series are each $I(1)$, and $Y - 1.5X$ is stationary. What is the hedge ratio for trading one unit of $Y$?
= 1.5
E: The cointegrating vector gives the spread $Y - 1.5X$, so each unit of $Y$ is hedged with 1.5 units of $X$.

Q: A spread follows an OU process with $\theta = 0.1$ per day. What is its half-life in days? (1 decimal)
= ln(2)/0.1 ~ 0.5%
E: $\ln 2/0.1 \approx 6.9$ days.

Q: The spread's z-score is +2.3 with an entry threshold of 2. What position do you take?
+ Short the spread: short $Y$, long $\beta X$
- Long the spread: long $Y$, short $\beta X$
- No position
E: The spread is unusually high, so bet on it falling back toward its mean.

Q: Why can't you use standard ADF critical values in the Engle–Granger test?
+ The hedge ratio was estimated from the same data, biasing the residuals toward stationarity
- Because the data are not normal
- Because ADF only works for prices
E: OLS picks the $\beta$ that makes residuals look as stationary as possible, so stricter critical values are needed.

Q: Which statement is true?
- High return correlation implies cointegration
+ Cointegrated series can have only moderate return correlation
- Cointegrated series must have identical volatilities
- Cointegration means the series are stationary
E: Correlation describes co-movement of returns; cointegration describes a stable long-run relationship between levels.
:::
