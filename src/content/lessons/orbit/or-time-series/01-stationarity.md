---
id: stationarity
title: Stationarity & Autocorrelation
summary: Why we model returns instead of prices, how to measure memory in a series, and how to test for unit roots.
minutes: 18
xp: 55
tags: time series, stationarity, autocorrelation
---

Time-series econometrics starts with one question: **does the statistical behaviour of this series stay the same over time?** If it does, the past can teach us about the future. If it doesn't, naive statistics can be badly misleading.

## Stationarity

A series is **(weakly) stationary** if its mean, variance and autocovariances don't depend on time:
$$\E[X_t] = \mu, \qquad \Var(X_t) = \sigma^2, \qquad \Cov(X_t, X_{t-k}) = \gamma_k \text{ for all } t.$$

- **Prices are not stationary.** They wander without a fixed mean, and their variance grows with time (a random walk has $\Var(S_t) \propto t$).
- **Returns are approximately stationary** (at least in mean), which is why we model returns, not price levels.

## Unit roots

A random walk $P_t = P_{t-1} + \varepsilon_t$ is said to have a **unit root**. Its shocks are permanent — they never decay. Differencing removes the unit root: $\Delta P_t = \varepsilon_t$ is stationary. A series that becomes stationary after one difference is **integrated of order 1**, written $I(1)$.

The **augmented Dickey–Fuller (ADF)** test regresses
$$\Delta X_t = \alpha + \gamma X_{t-1} + \sum_{j} \phi_j \Delta X_{t-j} + \varepsilon_t$$
and tests $H_0: \gamma = 0$ (unit root) against $\gamma < 0$ (stationary). Its test statistic has a non-standard distribution, so it uses special critical values (around $-2.86$ at 5% with a constant).

## Autocorrelation

The **autocorrelation function** (ACF) measures linear memory:
$$\rho_k = \Corr(X_t, X_{t-k}).$$

For i.i.d. noise, sample autocorrelations are approximately $N(0, 1/n)$, so values outside $\pm 1.96/\sqrt n$ are significant at 5%. The **Ljung–Box test** checks many lags at once.

The **partial autocorrelation** (PACF) at lag $k$ measures the correlation with $X_{t-k}$ after removing the effect of lags 1 to $k-1$. ACF and PACF patterns help identify ARMA models.

## Stylized facts in the ACF

- **Returns:** autocorrelations near zero at most lags — markets are hard to predict linearly. (Short-horizon effects exist: bid–ask bounce creates slightly negative lag-1 autocorrelation in tick data.)
- **Squared or absolute returns:** strongly positive and slowly decaying autocorrelations — **volatility clustering**. Volatility is predictable even when direction isn't.

:::widget garch
{"alpha": 0.1, "beta": 0.88}
:::

:::callout warning Spurious regression
Regress one $I(1)$ series on another and you'll often find a "significant" relationship that's pure illusion — Granger and Newbold showed this in 1974. Unless the series are **cointegrated**, work with differences (returns).
:::

## Structural breaks and regimes

Stationarity is an approximation. Markets change: regulation, technology and crises shift volatility, correlations and the very existence of anomalies. Rolling-window estimates, regime-switching models and constant vigilance are the practical responses.

:::quiz
Q: Which series is most likely stationary?
- The S&P 500 index level
+ Daily log returns of the S&P 500
- A company's cumulative revenue
- The price of gold
E: Price levels wander (unit roots); returns are approximately stationary.

Q: With 400 observations, approximately what threshold makes a sample autocorrelation significant at the 5% level?
= 1.96/sqrt(400) ~ 1%
E: $1.96/\sqrt{400} = 0.098$.

Q: An ADF test on a price series gives a statistic of −1.2 (5% critical value −2.86). What do you conclude?
+ You cannot reject the unit root
- The series is stationary
- The series is mean-reverting
E: −1.2 is not more negative than −2.86, so the unit-root null stands.

Q: Daily returns show near-zero autocorrelation, but squared returns show strong positive autocorrelation. This indicates…
+ Volatility clustering
- Momentum in returns
- A structural break
- A unit root in returns
E: Direction is unpredictable but the size of moves persists.

Q: What does differencing an $I(1)$ series produce?
+ A stationary series
- Another $I(1)$ series
- An $I(2)$ series
- White noise only
E: By definition, one difference makes an $I(1)$ series stationary (not necessarily white noise).
:::
