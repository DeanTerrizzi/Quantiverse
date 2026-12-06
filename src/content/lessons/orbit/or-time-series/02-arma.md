---
id: arma
title: AR, MA & ARMA Models
summary: Modelling memory in time series — autoregressions, moving averages, mean reversion and forecasting.
minutes: 30
xp: 60
tags: time series, arma, forecasting
requires: stationarity, estimation
---

When a stationary series has memory, **ARMA models** (autoregressive moving-average models) describe that memory with just a handful of numbers. They're the linear workhorses of time-series forecasting, used for spreads between related prices, volatilities, economic data and order flow.

This lesson builds them up piece by piece: first a series that remembers its own past values (AR), then one that remembers past shocks (MA), then both together, and finally how to forecast with them.

## The AR(1) model

An **autoregression** is a regression of a series on its own past. The simplest, AR(1), uses one step of the past:

$$X_t = c + \phi X_{t-1} + \varepsilon_t, \qquad \varepsilon_t \sim \text{i.i.d.}(0, \sigma^2)$$

:::symbols
**In words:** today's value is a constant, plus a fraction of yesterday's value, plus a fresh random shock.
$c$ — a constant
$\phi$ — "phi": how much of yesterday's value carries over to today
$\varepsilon_t$ — today's shock: independent from day to day, with mean 0 and variance $\sigma^2$
:::

Its key properties, when $|\phi| < 1$ so that it's stationary:

- **Mean.** In the long run the series averages the same every day, so $\mu = c + \phi\mu$, which gives $\mu = \frac{c}{1 - \phi}$. For example, with $c = 3$ and $\phi = 0.7$, the series averages $3/0.3 = 10$.
- **Variance.** Similarly, $\Var(X_t) = \phi^2\Var(X_{t-1}) + \sigma^2$ gives a variance of $\frac{\sigma^2}{1 - \phi^2}$. With $\sigma = 1$ and $\phi = 0.7$, that's $1/0.51 \approx 1.96$, a standard deviation of 1.4.
- **Memory.** The autocorrelations decay geometrically: $\rho_k = \phi^k$. With $\phi = 0.7$, they're 0.7, 0.49, 0.343, …
- **Behaviour.** $\phi$ close to 1 means slow **mean reversion**: the series wanders off and drifts back slowly. $\phi = 1$ is a random walk, which never comes back. A negative $\phi$ makes the series zigzag: a high value tends to be followed by a low one.

The **half-life** of a shock is the time for a deviation from the mean to halve. Each step the deviation shrinks by a factor $\phi$, so after $h$ steps it's $\phi^h$ times its original size. Setting $\phi^h = 0.5$ gives

$$h = \frac{\ln 0.5}{\ln \phi}$$

:::symbols
**In words:** the number of steps it takes for half of any gap from the mean to close.
$h$ — the half-life, in the same time steps as the data
$\ln$ — the natural logarithm, from *Powers, Roots & Logarithms*
:::

With $\phi = 0.9$ per day, $h \approx 6.6$ days. Pairs traders and stat-arb desks estimate exactly this: it tells them how long a trade will typically take to pay off.

:::callout key AR(1) is a discretised OU process
The continuous-time **Ornstein–Uhlenbeck** (OU) process $dX = \theta(\mu - X)dt + \sigma dW$ sampled every $\Delta t$ is an AR(1) with $\phi = e^{-\theta\Delta t}$. Mean reversion in continuous and discrete time are the same idea.
:::

In the OU process, $\theta$ ("theta") is the speed of mean reversion: the further $X$ is from $\mu$, the harder it's pulled back, like a weight on a spring, while $\sigma\,dW$ adds Brownian noise as in *Brownian Motion*. Its half-life is $\ln 2/\theta$. For example, with $\theta = 3$ per year and daily data ($\Delta t = 1/252$), $\phi = e^{-3/252} \approx 0.988$ and the half-life is about 0.23 years, or 58 trading days.

The widget starts an OU process at 2.5, well away from its long-run mean, with $\theta = 3$. Raise $\theta$ and the paths snap back faster; set it to 0 and the spring disappears, leaving a random walk.

:::widget ou-process
{"theta": 3, "x0": 2.5}
:::

## AR(p)

An AR($p$) uses the last $p$ values:

$$X_t = c + \phi_1 X_{t-1} + \dots + \phi_p X_{t-p} + \varepsilon_t$$

With two or more lags, the series can show richer patterns, such as cycles that rise and fall like a business cycle. To spot an AR($p$) in data, look at the autocorrelations from *Stationarity & Autocorrelation*: its PACF **cuts off** after lag $p$, because only the last $p$ values matter directly, while its ACF decays gradually.

## MA(q)

A **moving-average** model builds $X_t$ from recent *shocks* rather than recent values. (This is not the moving average of prices you see on charts: here it means a weighted sum of the last few random shocks.)

$$X_t = \mu + \varepsilon_t + \theta_1\varepsilon_{t-1} + \dots + \theta_q\varepsilon_{t-q}$$

:::symbols
**In words:** today's value is the mean, plus today's shock, plus echoes of the last $q$ shocks.
$\mu$ — the mean of the series
$\varepsilon_t, \varepsilon_{t-1}, \ldots$ — today's shock and the previous ones
$\theta_1, \ldots, \theta_q$ — how strongly each past shock echoes today (unrelated to the OU process's $\theta$)
:::

MA models are always stationary, and their ACF **cuts off** after lag $q$: two values more than $q$ steps apart are built from completely different shocks. For example, in an MA(1), $X_t = \varepsilon_t + \theta\varepsilon_{t-1}$, neighbours share one shock, and the lag-1 autocorrelation is $\theta/(1 + \theta^2)$; with $\theta = -0.5$ it's $-0.5/1.25 = -0.4$. All the others are zero.

Bid–ask bounce in transaction prices produces an MA(1)-like negative autocorrelation in returns: a trade at the ask tends to be followed by one at the bid, so the measured price jumps up and then back down.

## ARMA(p, q)

Combining both gives a compact description of rich dynamics:

$$X_t = c + \sum_{i=1}^p \phi_i X_{t-i} + \varepsilon_t + \sum_{j=1}^q \theta_j\varepsilon_{t-j}$$

A low-order ARMA, such as ARMA(1, 1), can mimic patterns that would take a pure AR model many lags to capture. Fewer parameters means less noise in the estimates: statisticians call such a model **parsimonious**.

The standard model-building recipe is called **Box–Jenkins**, after the statisticians who popularised it in 1970:

1. Make the series stationary: take differences if needed. (That's the "I", for integrated, in **ARIMA**.)
2. Inspect the ACF and PACF to propose orders $p$ and $q$.
3. Fit the parameters by **maximum likelihood**, from *Estimation & Confidence Intervals*.
4. Check that the leftover shocks, the residuals, look like white noise, using the Ljung–Box test.
5. Choose among candidate models with **AIC** or **BIC**, which reward a good fit but penalise extra parameters.

AIC is $2k - 2\ln L$ and BIC is $k\ln n - 2\ln L$, where $k$ is the number of parameters, $L$ the maximised likelihood and $n$ the number of observations; lower is better. BIC's penalty grows with the sample size, so it prefers smaller models.

## Forecasting

For an AR(1), the forecast $h$ steps ahead closes the gap to the mean by a factor $\phi$ each step:

$$\E[X_{t+h} \mid X_t] = \mu + \phi^h(X_t - \mu)$$

:::symbols
**In words:** start from today's gap from the mean, shrink it by $\phi$ for every step ahead, and add it back to the mean.
$\E[X_{t+h} \mid X_t]$ — the expected value $h$ steps ahead, given today's value
$X_t - \mu$ — today's gap from the mean
:::

For example, with $\mu = 10$, $\phi = 0.7$ and today's value 14, the gap is 4. The forecast is $10 + 0.7 \times 4 = 12.8$ for tomorrow and $10 + 0.343 \times 4 \approx 11.37$ three steps ahead.

The further ahead you forecast, the less today's value matters and the more uncertain the forecast. With $\sigma = 1$, the forecast error has a standard deviation of 1 one step ahead, about 1.32 three steps ahead, and it approaches the series' full standard deviation, 1.4, far ahead. Eventually the best forecast is just the mean.

:::callout warning ARMA on returns
Fitting ARMA to raw daily stock returns usually finds tiny coefficients — markets are close to unpredictable in a linear sense. Where ARMA shines is on series with genuine persistence: spreads, volatility proxies, interest rates, inflation, volumes.
:::

:::reveal Going deeper: unit roots, invertibility and Wold
- **Where "unit root" comes from.** Write an AR($p$) with the **lag operator** $L$, which shifts a series back one step ($LX_t = X_{t-1}$): $(1 - \phi_1 L - \cdots - \phi_p L^p)X_t = c + \varepsilon_t$. The model is stationary when every root $z$ of $1 - \phi_1 z - \cdots - \phi_p z^p = 0$ lies outside the unit circle, $|z| > 1$. A root exactly at $z = 1$ is a unit root.
- **Recovering the shocks.** When the roots of $1 + \theta_1 z + \cdots + \theta_q z^q$ lie outside the unit circle, an MA model can be turned around into an AR model of infinite order, so each shock can be recovered from past values. This property is called **invertibility**. Several MA models can share the same autocorrelations, but only one of them has this property, and it's the one software reports.
- **Wold's theorem** (1938). Every stationary series, after removing anything perfectly predictable, can be written as an MA($\infty$): an infinite weighted sum of past shocks. ARMA models are compact approximations of that sum.
- **Roll's spread estimator** (1984). If bid–ask bounce is the only source of autocorrelation, the bid–ask spread is $2\sqrt{-\Cov(\Delta P_t, \Delta P_{t-1})}$, estimated from trade prices alone.
:::

:::callout key Key takeaways
- AR(1): $X_t = c + \phi X_{t-1} + \varepsilon_t$, with mean $c/(1-\phi)$, variance $\sigma^2/(1-\phi^2)$ and autocorrelations $\phi^k$.
- The half-life of a shock is $\ln 0.5/\ln\phi$. AR(1) is the discrete-time version of the OU process, with $\phi = e^{-\theta\Delta t}$.
- An AR($p$)'s PACF cuts off after lag $p$; an MA($q$)'s ACF cuts off after lag $q$.
- Box–Jenkins: make the series stationary, read the ACF and PACF, fit by maximum likelihood, check the residuals, compare models with AIC or BIC.
- Forecasts revert to the mean: $\mu + \phi^h(X_t - \mu)$, with uncertainty growing towards the series' full variance.
- Raw returns show almost no linear memory; ARMA works best on persistent series such as spreads, rates and volatility.
:::

:::quiz
Q: An AR(1) has $c = 2$ and $\phi = 0.6$. What is its long-run mean?
= 5 ~ 0
H: In the long run, $\E[X_t] = \E[X_{t-1}] = \mu$, so $\mu = c + \phi\,\mu$. Solve for $\mu$.
E: $\mu = c/(1 - \phi) = 2/0.4 = 5$.

Q: An AR(1) spread has $\phi = 0.8$ per day. What is the half-life of a shock in days? (2 decimals)
= ln(0.5)/ln(0.8) ~ 0.5%
H: A shock shrinks by a factor $\phi$ each day. The half-life $h$ solves $\phi^h = 0.5$, so $h = \ln 0.5/\ln\phi$.
E: $h = \ln 0.5/\ln 0.8 \approx 3.11$ days.

Q: For an AR(1) with $\phi = 0.5$, what is the lag-3 autocorrelation?
= 0.125
H: For an AR(1), the lag-$k$ autocorrelation is $\phi^k$.
E: $\rho_k = \phi^k = 0.5^3 = 0.125$.

Q: Which model's ACF cuts off sharply after lag $q$?
- AR($q$)
+ MA($q$)
- Random walk
- GARCH
H: An MA($q$) is built from only the last $q$ shocks. Two values more than $q$ steps apart share no shocks. What is their correlation?
E: An MA($q$) depends only on the last $q$ shocks, so correlations beyond lag $q$ are zero.

Q: $X_t = 8$, $\mu = 5$, $\phi = 0.9$. What is the 2-step-ahead forecast?
= 5 + 0.81*3
H: Each step, the gap from the mean shrinks by $\phi$: the forecast is $\mu + \phi^h\,(X_t - \mu)$ for $h$ steps ahead.
E: $\E[X_{t+2}] = \mu + \phi^2(X_t - \mu) = 5 + 0.81 \times 3 = 7.43$.
:::
