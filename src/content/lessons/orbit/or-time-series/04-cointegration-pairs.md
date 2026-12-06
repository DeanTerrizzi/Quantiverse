---
id: cointegration-pairs
title: Cointegration & Pairs Trading
summary: When two random walks are tied together — Engle–Granger, spreads, half-lives and the classic stat-arb trade.
minutes: 32
xp: 70
tags: cointegration, pairs trading, statistical arbitrage
requires: stationarity, arma
---

Two stocks can each wander like random walks while the gap between them stays tethered. That tether is called **cointegration**, and it's the basis of **pairs trading**: one of the oldest statistical-arbitrage strategies, pioneered by a team at Morgan Stanley in the mid-1980s.

The idea is simple. Find two prices that belong together. When the gap between them stretches unusually wide, bet that it will snap back: sell the one that's too high, buy the one that's too low. This lesson shows how to test whether two prices really belong together, how to model the gap, and how the trade goes wrong.

## Cointegration

Recall from *Stationarity & Autocorrelation* that an $I(1)$ series, like a log price, wanders with no fixed mean, while an $I(0)$ series is stationary. Two $I(1)$ series $X_t$ and $Y_t$ are **cointegrated** if some combination of them is stationary:

$$s_t = Y_t - \beta X_t \sim I(0)$$

:::symbols
**In words:** each price wanders, but a particular mix of the two, the spread, keeps returning to its average.
$X_t, Y_t$ — the two series, usually log prices
$\beta$ — the **hedge ratio**: how much of $X$ offsets one unit of $Y$
$s_t$ — the **spread**: the stationary gap between them
:::

Think of a drunk walking a dog on a leash: both paths wander unpredictably, but they can't drift far apart. Natural candidates include two share classes of the same company (such as Alphabet's Class A and Class C shares), a stock and a fund that holds it, a commodity's spot and futures prices, and competitors exposed to the same business drivers (with care).

**Correlation is not cointegration.** Correlation describes how *returns* move together day to day; cointegration describes whether *price levels* stay tied together over the long run. Two stocks whose daily returns are 0.9 correlated can still drift apart forever, if one grows slightly faster year after year. And a price and a noisy copy of it can be tightly cointegrated even though their daily returns are only moderately correlated, because the day-to-day noise dominates their returns.

## Testing: Engle–Granger

Robert Engle and Clive Granger's two-step test (1987):

1. Regress $Y_t$ on $X_t$ (in log prices) by ordinary least squares, as in *Correlation & Linear Regression*, to estimate the hedge ratio $\hat\beta$.
2. Compute the residuals, the estimated spread: $\hat s_t = Y_t - \hat\alpha - \hat\beta X_t$.
3. Run an ADF test on $\hat s_t$. Because $\hat\beta$ was estimated, use **Engle–Granger critical values**, which are more negative than plain ADF ones: about −3.34 at 5% for two variables.

Why stricter? OLS chooses the $\hat\beta$ that makes the residuals as small and tidy as possible, so the estimated spread looks more stationary than the true one. Plain ADF critical values would find cointegration too often.

For example, a regression gives $\log Y = 0.2 + 0.8 \log X$. If the ADF statistic on the residuals is −3.9, it's below −3.34: reject "no cointegration", and the pair is a candidate. If it's −2.9, it would pass a plain ADF test (−2.86) but fails the correct Engle–Granger test: no evidence of cointegration.

**Johansen's test** (1988) handles more than two series, can find several cointegrating relationships at once, and doesn't depend on which series you put on the left of the regression.

## Modelling the spread

A cointegrated spread is mean-reverting. Model it as an Ornstein–Uhlenbeck process, or in discrete time an AR(1), as in *AR, MA & ARMA Models*:

$$ds_t = \theta(\mu - s_t)\,dt + \sigma\,dW_t, \qquad \text{half-life} = \frac{\ln 2}{\theta}$$

:::symbols
**In words:** the spread is pulled towards its mean $\mu$ at speed $\theta$, while random noise pushes it around.
$\theta$ — the speed of mean reversion, per unit of time
$\mu$ — the spread's long-run mean
$\sigma\,dW_t$ — random noise, as in *Brownian Motion*
:::

The half-life tells you how long trades take to work, and how long you'll be exposed if they don't. To estimate it, regress each day's change in the spread on the previous day's level, $\Delta s_t = a + b\,s_{t-1} + e_t$: then $\theta \approx -b$ per day. For example, $b = -0.05$ gives a half-life of about $\ln 2/0.05 \approx 13.9$ days. That's the same regression as the ADF test, now used to measure speed rather than test existence.

## The trading rule

Standardise the spread into a **z-score**, using a rolling mean and standard deviation computed only from past data, say the last 60 days:

$$z_t = \frac{s_t - \bar s_t}{\hat\sigma_t}$$

:::symbols
**In words:** how many standard deviations the spread is above or below its recent average.
$\bar s_t$ — the rolling average of the spread up to day $t$
$\hat\sigma_t$ — the rolling standard deviation of the spread up to day $t$
:::

Using only past data matters. Computing the mean and standard deviation from the whole sample, future included, is **look-ahead bias**: the backtest would know where the spread was going to settle.

- **Enter short the spread** (short $Y$, long $\beta X$) when $z_t > z_{\text{entry}}$, e.g. 2.
- **Enter long the spread** when $z_t < -z_{\text{entry}}$.
- **Exit** when $z_t$ crosses back toward 0 (or a smaller threshold).
- Add a **stop-loss** or time stop in case the relationship breaks.

For example, if the spread's z-score falls to −2.4 with an entry threshold of 2, the spread is unusually low: go long the spread, buying $Y$ and shorting $\beta$ units of $X$, and wait for it to climb back. With log prices, $\beta$ is a ratio of money amounts: for each \$1 of $Y$, hold $\beta$ dollars of $X$. With prices in levels, it's a number of shares of $X$ per share of $Y$.

In the lab, $\theta$ is per year: $\theta = 8$ gives a half-life of about 22 trading days. Lower the entry threshold and watch trades become more frequent but less profitable; raise the costs; then set $\theta$ to 0 to break the cointegration and see what happens.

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

Two terms in that list: to **deleverage** is to cut positions sharply, usually to repay borrowed money, and when many funds holding the same positions do it at once, their selling pushes prices against everyone. A **recall** is when the lender of a stock you've shorted asks for it back, forcing you to close the position.

## Scaling up

Modern stat arb generalises pairs to **baskets**. Regress each stock on sector funds or on statistical factors from PCA, as in *Factor Models*, and trade the mean-reverting residuals across hundreds of names. Each residual is a tiny edge; breadth does the rest, as the fundamental law from *Active Management & the Fundamental Law* predicts.

:::reveal Going deeper: error correction, distance and drifting hedge ratios
- **Error correction.** Engle and Granger proved that cointegrated series can always be written in **error-correction** form: each period, at least one of the series moves to close part of yesterday's gap, $\Delta Y_t = -\kappa\,(s_{t-1} - \mu) + \ldots$. Testing which series does the correcting tells you which leg leads and which follows.
- **The distance method.** Gatev, Goetzmann and Rouwenhorst (2006) chose pairs simply by how closely their normalised price paths tracked each other, then traded divergences. Their pairs earned excess returns of up to about 11% a year before costs from 1962 to 2002, with profits shrinking in later years as the trade became crowded.
- **Drifting hedge ratios.** Real relationships shift. A **Kalman filter** lets $\beta$ change a little every day, updating it as new prices arrive instead of fixing it once.
:::

:::callout key Key takeaways
- Two $I(1)$ series are cointegrated when a combination $Y - \beta X$ is stationary: they wander, but together.
- Correlation of returns is not cointegration of prices; either can hold without the other.
- Engle–Granger: regress, then ADF-test the residuals with stricter critical values (about −3.34), because the regression flatters the residuals.
- Model the spread as an OU process; its half-life $\ln 2/\theta$ says how long trades take.
- Trade z-scores from rolling, past-only statistics: short the spread when it's high, long when it's low, and use stops for breakdowns.
- The big risks are broken relationships, estimation error, crowding and costs.
:::

:::quiz
Q: Two price series are each $I(1)$, and $Y - 1.5X$ is stationary. What is the hedge ratio for trading one unit of $Y$?
= 1.5
H: The stationary combination $Y - 1.5X$ is the spread you trade. How many units of $X$ go with each unit of $Y$?
E: The cointegrating vector gives the spread $Y - 1.5X$, so each unit of $Y$ is hedged with 1.5 units of $X$.

Q: A spread follows an OU process with $\theta = 0.1$ per day. What is its half-life in days? (1 decimal)
= ln(2)/0.1 ~ 0.5%
H: For an OU process with mean-reversion speed $\theta$, the half-life is $\ln 2/\theta$.
E: $\ln 2/0.1 \approx 6.9$ days.

Q: The spread's z-score is +2.3 with an entry threshold of 2. What position do you take?
+ Short the spread: short $Y$, long $\beta X$
- Long the spread: long $Y$, short $\beta X$
- No position
H: A z-score of +2.3 means the spread is unusually *high*. You expect it to fall back toward its mean. Do you want to be long or short the spread?
E: The spread is unusually high, so bet on it falling back toward its mean.

Q: Why can't you use standard ADF critical values in the Engle–Granger test?
+ The hedge ratio was estimated from the same data, biasing the residuals toward stationarity
- Because the data are not normal
- Because ADF only works for prices
H: The hedge ratio was chosen by OLS on these same data, and OLS picks the line that makes the residuals look as tidy as possible. How does that tilt the test?
E: OLS picks the $\beta$ that makes residuals look as stationary as possible, so stricter critical values are needed.

Q: Which statement is true?
- High return correlation implies cointegration
+ Cointegrated series can have only moderate return correlation
- Cointegrated series must have identical volatilities
- Cointegration means the series are stationary
H: Correlation is about how *returns* move together day to day. Cointegration is about whether the *price levels* stay tied together in the long run. Can one hold without the other?
E: Correlation describes co-movement of returns; cointegration describes a stable long-run relationship between levels.
:::
