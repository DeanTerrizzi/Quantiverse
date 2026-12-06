---
id: stationarity
title: Stationarity & Autocorrelation
summary: Why we model returns instead of prices, how to measure memory in a series, and how to test for unit roots.
minutes: 28
xp: 55
tags: time series, stationarity, autocorrelation
requires: random-walks-martingales, hypothesis-testing, regression
---

A **time series** is data recorded in time order: daily prices, monthly inflation, the number of trades each minute. Analysing time series, a field called time-series econometrics, starts with one question: **does the series behave the same way over time?** If it does, the past can teach us about the future. If it doesn't, ordinary statistics can be badly misleading.

Think of estimating a city's average temperature. If the climate is stable, more years of data give a better answer. If the city is steadily warming, averaging fifty years of data gives a number that was never true. This lesson gives that idea a name, stationarity, then shows how to measure a series' memory and how to test for the most common way of breaking the rules.

## Stationarity

A series is **(weakly) stationary** if its average, its spread and the way it relates to its own past never change over time:

$$\begin{gathered} \E[X_t] = \mu, \qquad \Var(X_t) = \sigma^2, \\ \Cov(X_t, X_{t-k}) = \gamma_k \text{ for all } t \end{gathered}$$

:::symbols
**In words:** the mean and variance are the same at every date, and the covariance between two values depends only on how far apart they are, not on when.
$X_t$ — the value of the series at time $t$
$k$ — the **lag**: the gap in time between two observations
$\gamma_k$ — "gamma k": the **autocovariance** at lag $k$, the covariance of the series with itself $k$ steps earlier
:::

- **Prices are not stationary.** They wander without a fixed mean, and their variance grows with time: as in *Random Walks & Martingales*, a random walk has $\Var(S_t) \propto t$.
- **Returns are approximately stationary**, at least in their mean, which is why we model returns, not price levels. (Their volatility does change over time, as you'll see below.)

## Unit roots

Here's the simplest model of a series with memory. Each value is a fraction $\phi$ ("phi") of the previous one, plus a fresh random shock $\varepsilon_t$:

$$X_t = \phi X_{t-1} + \varepsilon_t$$

If $\phi$ is between −1 and 1, shocks fade away. With $\phi = 0.9$, a shock of 1 has shrunk to $0.9^{10} \approx 0.35$ after 10 steps, and it halves in about 6.6 steps. The series keeps being pulled back towards its mean: it's **mean-reverting**, and stationary.

If $\phi = 1$, the model becomes a random walk, $P_t = P_{t-1} + \varepsilon_t$, and nothing fades: every shock is **permanent**. A random walk is said to have a **unit root** (the name comes from the algebra of these models, where $\phi = 1$ makes a key equation's root equal to one).

**Differencing**, taking the change from one step to the next, removes the unit root: $\Delta P_t = P_t - P_{t-1} = \varepsilon_t$ is stationary. A series that becomes stationary after one difference is **integrated of order 1**, written $I(1)$; a stationary series is $I(0)$. Log prices are typically $I(1)$, and their differences, log returns, are $I(0)$.

### Testing for a unit root

Subtract $X_{t-1}$ from both sides of the model, and it becomes $\Delta X_t = (\phi - 1)X_{t-1} + \varepsilon_t$. Call $\gamma = \phi - 1$: a unit root means $\gamma = 0$. The **augmented Dickey–Fuller (ADF)** test fits

$$\Delta X_t = \alpha + \gamma X_{t-1} + \sum_{j} \phi_j \Delta X_{t-j} + \varepsilon_t$$

:::symbols
**In words:** does today's change depend on yesterday's level? If high levels are followed by falls, the series is pulled back to a mean.
$\Delta X_t$ — the change in the series at time $t$
$\alpha$ — a constant
$\gamma$ — the coefficient on yesterday's level: 0 for a unit root, negative for a stationary series
$\sum_j \phi_j \Delta X_{t-j}$ — past changes, included to soak up short-term patterns: the "augmented" part
:::

It tests the null hypothesis $H_0: \gamma = 0$ (a unit root) against $\gamma < 0$ (stationary), using the t-statistic of $\gamma$ as in *Hypothesis Testing & p-Values*. But under the null the statistic doesn't follow the usual t distribution, so it uses special critical values: around $-2.86$ at 5% with a constant, rather than the usual $-1.645$. You reject the unit root only if the statistic is *more negative* than the critical value.

For example, an ADF test on ten years of a stock's log prices gives $-0.9$: no evidence against a unit root, as you'd expect. The same test on its daily returns gives something like $-50$: overwhelming evidence that returns are stationary.

:::reveal Going deeper: the limits of unit-root tests
- **Low power.** A series with $\phi = 0.98$ is stationary, but it reverts so slowly that in a few years of data it looks just like a random walk, and the ADF test usually fails to reject. "Can't reject a unit root" is not the same as "has a unit root".
- **Flip the null.** The KPSS test (Kwiatkowski, Phillips, Schmidt and Shin, 1992) takes stationarity as its null hypothesis. Running both tests and seeing whether they agree is common practice.
- **Weak vs strict.** Weak stationarity only fixes means, variances and covariances. **Strict** stationarity requires the entire distribution to be unchanged by shifting time. Estimation from one long history also needs **ergodicity**: averages over time must converge to the true expected values.
:::

## Autocorrelation

How much memory does a series have? The **autocorrelation function** (ACF) is the correlation between the series and itself $k$ steps earlier, for each lag $k$:

$$\rho_k = \Corr(X_t, X_{t-k})$$

:::symbols
**In words:** how strongly today's value is related to the value $k$ periods ago, on the usual correlation scale from −1 to 1.
$\rho_k$ — "rho k": the autocorrelation at lag $k$; always $\rho_0 = 1$
$\Corr$ — the correlation, as in *Correlation & Linear Regression*
:::

For a series with no memory at all, called **white noise**, sample autocorrelations from $n$ observations are approximately normal with mean 0 and variance $1/n$. So values outside $\pm 1.96/\sqrt n$ are significant at the 5% level. For example, with ten years of daily data, $n \approx 2{,}500$, the band is $\pm 1.96/50 \approx \pm 0.039$.

Checking lags one at a time invites false alarms: test 20 lags and one will probably fall outside the band by luck. The **Ljung–Box test** checks many lags at once:

$$Q = n(n+2)\sum_{k=1}^{m}\frac{\hat\rho_k^2}{n-k}$$

:::symbols
**In words:** add up the squared sample autocorrelations over the first $m$ lags, with a small correction for each lag.
$\hat\rho_k$ — the sample autocorrelation at lag $k$
$m$ — the number of lags tested
$Q$ — the test statistic. For white noise it follows a **chi-squared** distribution with $m$ degrees of freedom (the distribution of a sum of $m$ squared standard normal numbers), so large values reject "no memory"
:::

The **partial autocorrelation** (PACF) at lag $k$ is the direct link between $X_t$ and $X_{t-k}$, after removing whatever the lags in between already explain. For example, in the model $X_t = 0.6X_{t-1} + \varepsilon_t$, the ACF decays steadily, 0.6, 0.36, 0.216, …, because each value is linked to older ones *through* the values in between. The PACF is 0.6 at lag 1 and zero after that, because only yesterday matters directly. Patterns like these identify ARMA models, in the next lesson.

## Stylised facts in the ACF

Real financial returns show the same patterns again and again, called **stylised facts**:

- **Returns:** autocorrelations near zero at most lags. Markets are hard to predict linearly. (Short-horizon effects exist: in tick-by-tick data, trades alternate between the bid and the ask price, and this **bid–ask bounce** creates a slightly negative lag-1 autocorrelation.)
- **Squared or absolute returns:** strongly positive autocorrelations that decay slowly. Big moves follow big moves and calm follows calm: **volatility clustering**. The *direction* of tomorrow's move is unpredictable, but its *size* is not.

The widget simulates returns with volatility clustering (the model behind it, GARCH, is two lessons ahead). Look for the calm and stormy stretches; then compare with independent normal returns of the same overall volatility, and the clustering vanishes.

:::widget garch
{"alpha": 0.1, "beta": 0.88}
:::

:::callout warning Spurious regression
Regress one $I(1)$ series on another and you'll often find a "significant" relationship that's pure illusion — Granger and Newbold showed this in 1974. Unless the series are **cointegrated**, work with differences (returns).
:::

Why does this happen? Two independent random walks each drift far from where they started, so over any sample they'll usually both trend, and trends line up by chance. The standard error formulas assume stationary noise, so they wildly overstate the evidence. **Cointegration**, a genuine long-run link between non-stationary series, is the subject of *Cointegration & Pairs Trading*.

## Structural breaks and regimes

Stationarity is an approximation. Markets change: new regulation, new technology and crises shift volatility, correlations, and even whether a profitable pattern exists at all. A sudden permanent change is called a **structural break**.

The practical responses:
- **Rolling windows:** estimate using only recent data, such as the last 250 days, so old data drops out.
- **Regime-switching models:** let the series switch between a few states, such as calm and turbulent, with a hidden Markov chain choosing the state, as in *Markov Chains & Hitting Times*.
- Constant vigilance: keep checking that what you estimated still holds.

:::callout key Key takeaways
- A stationary series has a constant mean, a constant variance and autocovariances that depend only on the lag.
- Prices have unit roots: shocks are permanent and variance grows with time. Returns, their differences, are approximately stationary, so model returns.
- The ADF test's null is a unit root; reject it only when the statistic is more negative than about $-2.86$. Failing to reject is weak evidence.
- Autocorrelations of white noise lie within $\pm 1.96/\sqrt n$ about 95% of the time; Ljung–Box tests many lags at once; the PACF isolates direct links.
- Returns show little autocorrelation, but squared returns show a lot: volatility clustering.
- Regressing one non-stationary series on another produces spurious "relationships" unless they're cointegrated.
:::

:::quiz
Q: Which series is most likely stationary?
- The S&P 500 index level
+ Daily log returns of the S&P 500
- A company's cumulative revenue
- The price of gold
H: A stationary series keeps the same average and spread over time instead of wandering off. Which of these bounces around a stable level rather than trending?
E: Price levels wander (unit roots); returns are approximately stationary.

Q: With 400 observations, approximately what threshold makes a sample autocorrelation significant at the 5% level?
= 1.96/sqrt(400) ~ 1%
H: For white noise, sample autocorrelations have a standard error of about $1/\sqrt{n}$. The 5% threshold is 1.96 standard errors.
E: $1.96/\sqrt{400} = 0.098$.

Q: An ADF test on a price series gives a statistic of −1.2 (5% critical value −2.86). What do you conclude?
+ You cannot reject the unit root
- The series is stationary
- The series is mean-reverting
H: The ADF test's null hypothesis is a unit root. You reject it only if the statistic is *more negative* than the critical value. Is $-1.2$ more negative than $-2.86$?
E: −1.2 is not more negative than −2.86, so the unit-root null stands.

Q: Daily returns show near-zero autocorrelation, but squared returns show strong positive autocorrelation. This indicates…
+ Volatility clustering
- Momentum in returns
- A structural break
- A unit root in returns
H: Returns themselves are unpredictable, but squared returns measure the *size* of moves. What does it mean if big moves tend to follow big moves?
E: Direction is unpredictable but the size of moves persists.

Q: What does differencing an $I(1)$ series produce?
+ A stationary series
- Another $I(1)$ series
- An $I(2)$ series
- White noise only
H: $I(1)$ means \"integrated of order 1\": it needs one round of differencing to become…?
E: By definition, one difference makes an $I(1)$ series stationary (not necessarily white noise).
:::
