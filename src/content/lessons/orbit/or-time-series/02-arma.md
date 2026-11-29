---
id: arma
title: AR, MA & ARMA Models
summary: Modelling memory in time series — autoregressions, moving averages, mean reversion and forecasting.
minutes: 20
xp: 60
tags: time series, arma, forecasting
---

When a stationary series has memory, ARMA models describe it with a handful of parameters. They're the linear workhorses of time-series forecasting — for spreads, volatilities, macro data and order flow.

## The AR(1) model

$$X_t = c + \phi X_{t-1} + \varepsilon_t, \qquad \varepsilon_t \sim \text{i.i.d.}(0, \sigma^2).$$

- Stationary when $|\phi| < 1$, with mean $\mu = \frac{c}{1 - \phi}$ and variance $\frac{\sigma^2}{1 - \phi^2}$.
- Autocorrelations decay geometrically: $\rho_k = \phi^k$.
- $\phi$ close to 1 means slow **mean reversion**; $\phi = 1$ is a random walk.

The **half-life** of a shock — the time for a deviation from the mean to halve — is
$$h = \frac{\ln 0.5}{\ln \phi}.$$
With $\phi = 0.9$ per day, $h \approx 6.6$ days. Pairs traders and stat-arb desks estimate exactly this.

:::callout key AR(1) is a discretised OU process
The continuous-time Ornstein–Uhlenbeck process $dX = \theta(\mu - X)dt + \sigma dW$ sampled every $\Delta t$ is an AR(1) with $\phi = e^{-\theta\Delta t}$. Mean reversion in continuous and discrete time are the same idea.
:::

:::widget ou-process
{"theta": 3, "x0": 2.5}
:::

## AR(p)

$$X_t = c + \phi_1 X_{t-1} + \dots + \phi_p X_{t-p} + \varepsilon_t.$$
The PACF of an AR($p$) cuts off after lag $p$; the ACF decays gradually.

## MA(q)

A moving-average model expresses $X_t$ through recent shocks:
$$X_t = \mu + \varepsilon_t + \theta_1\varepsilon_{t-1} + \dots + \theta_q\varepsilon_{t-q}.$$
MA models are always stationary, and their ACF **cuts off** after lag $q$. Bid–ask bounce in transaction prices produces an MA(1)-like negative autocorrelation in returns.

## ARMA(p, q)

Combining both gives a parsimonious description of rich dynamics:
$$X_t = c + \sum_{i=1}^p \phi_i X_{t-i} + \varepsilon_t + \sum_{j=1}^q \theta_j\varepsilon_{t-j}.$$

Model building (Box–Jenkins):

1. Make the series stationary (difference if needed — that's the "I" in ARIMA).
2. Inspect the ACF/PACF to propose orders.
3. Fit by maximum likelihood.
4. Check residuals are white noise (Ljung–Box).
5. Choose among candidates with **AIC** or **BIC**, which penalise extra parameters.

## Forecasting

For AR(1), the $h$-step forecast reverts geometrically to the mean:
$$\E[X_{t+h} \mid X_t] = \mu + \phi^h(X_t - \mu).$$
Forecast uncertainty grows with horizon toward the unconditional variance.

:::callout warning ARMA on returns
Fitting ARMA to raw daily stock returns usually finds tiny coefficients — markets are close to unpredictable in a linear sense. Where ARMA shines is on series with genuine persistence: spreads, volatility proxies, interest rates, inflation, volumes.
:::

:::quiz
Q: An AR(1) has $c = 2$ and $\phi = 0.6$. What is its long-run mean?
= 5 ~ 0
E: $\mu = c/(1 - \phi) = 2/0.4 = 5$.

Q: An AR(1) spread has $\phi = 0.8$ per day. What is the half-life of a shock in days? (2 decimals)
= ln(0.5)/ln(0.8) ~ 0.5%
E: $h = \ln 0.5/\ln 0.8 \approx 3.11$ days.

Q: For an AR(1) with $\phi = 0.5$, what is the lag-3 autocorrelation?
= 0.125
E: $\rho_k = \phi^k = 0.5^3 = 0.125$.

Q: Which model's ACF cuts off sharply after lag $q$?
- AR($q$)
+ MA($q$)
- Random walk
- GARCH
E: An MA($q$) depends only on the last $q$ shocks, so correlations beyond lag $q$ are zero.

Q: $X_t = 8$, $\mu = 5$, $\phi = 0.9$. What is the 2-step-ahead forecast?
= 5 + 0.81*3
E: $\E[X_{t+2}] = \mu + \phi^2(X_t - \mu) = 5 + 0.81 \times 3 = 7.43$.
:::
