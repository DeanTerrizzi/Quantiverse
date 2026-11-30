---
id: fractional-differentiation
title: Fractional Differentiation
summary: The stationarity-versus-memory dilemma, differencing as a filter with fractional weights, fixed-width window fracdiff, and finding the smallest d that passes a unit-root test.
minutes: 26
xp: 100
tags: machine learning, stationarity, feature engineering, time series
added: 0.5.0
---

This module turns the ideas of [Labels, Leakage & Purged Cross-Validation](#/lesson/financial-ml-pitfalls) into working code, following the methods López de Prado laid out in *Advances in Financial Machine Learning* (2018). We start with the inputs: features.

## The dilemma

Supervised learning assumes the relationship between features and labels is stable, which needs **stationary** features: their distribution must not drift over time. Prices fail that test badly; they have a unit root ([Stationarity](#/lesson/stationarity)). The standard cure is to take returns, $\Delta \log p_t$. Returns are stationary, but they have thrown away almost all **memory**: a return tells you nothing about the price *level*, where the market has been, or how far it has strayed from equilibrium. Memory is where predictive power lives.

Integer differencing forces a choice between two extremes: $d = 0$ (prices, full memory, non-stationary) and $d = 1$ (returns, stationary, no memory). **Fractional differentiation** makes $d$ a dial.

## Differencing as a weighted sum

Write the backshift operator $B$, with $BX_t = X_{t-1}$. First differencing is $(1 - B)X_t = X_t - X_{t-1}$. For any real $d$, the binomial series gives
$$(1 - B)^d = \sum_{k=0}^{\infty} \omega_k B^k, \qquad \omega_0 = 1,\quad \omega_k = -\,\omega_{k-1}\,\frac{d - k + 1}{k}.$$
So a fractionally differenced series is a weighted sum of current and past values, $\tilde X_t = \sum_k \omega_k X_{t-k}$:

| $d$ | weights $\omega_0, \omega_1, \omega_2, \omega_3, \dots$ |
|---|---|
| 0 | 1, 0, 0, 0, … (the original series) |
| 0.5 | 1, −0.5, −0.125, −0.0625, … (decays slowly) |
| 1 | 1, −1, 0, 0, … (ordinary returns) |

For $0 < d < 1$ every weight after the first is negative, and the weights shrink toward zero slowly, like a power law. A fractionally differenced value therefore subtracts a long, fading memory of the past from the present.

## Two implementations

**Expanding window.** Use all available history at each point. The trouble: early points use only a few weights, late points use many, so the series is not computed consistently over time and drifts. You must drop early points until the "weight loss" falls below a tolerance.

**Fixed-width window (FFD).** Drop the weights once $|\omega_k|$ falls below a threshold $\tau$ (for example $10^{-4}$ or $10^{-5}$), and apply the *same* finite weight vector at every point:
$$\tilde X_t = \sum_{k=0}^{\ell^*} \omega_k\,X_{t-k}.$$
The first $\ell^*$ observations are lost, but every remaining value is computed identically, with no drift. FFD is the version to use in practice. Smaller $d$ means slower weight decay, so a longer window and more lost observations.

:::exercise
id: ffd
title: Fixed-width window fractional differencing
--- prompt
Write two functions.

- `ffd_weights(d, tau)` returns the list $[\omega_0, \omega_1, \dots]$ built with the recursion $\omega_k = -\omega_{k-1}(d - k + 1)/k$, stopping **before** the first weight with $|\omega_k| < \tau$.
- `frac_diff(series, d, tau)` applies those weights to a list of numbers: for each $t \ge \ell$ (where $\ell + 1$ is the number of weights), output $\sum_k \omega_k\, x_{t-k}$. The result has `len(series) - ℓ` values (empty if the window is longer than the series).
--- starter
def ffd_weights(d, tau=1e-4):
    return [1.0]

def frac_diff(series, d, tau=1e-4):
    return list(series)
--- solution
def ffd_weights(d, tau=1e-4):
    w = [1.0]
    k = 1
    while True:
        nxt = -w[-1] * (d - k + 1) / k
        if abs(nxt) < tau:
            break
        w.append(nxt)
        k += 1
    return w

def frac_diff(series, d, tau=1e-4):
    w = ffd_weights(d, tau)
    width = len(w) - 1
    out = []
    for t in range(width, len(series)):
        out.append(sum(w[k] * series[t - k] for k in range(len(w))))
    return out
--- tests
assert ffd_weights(1.0, 1e-4) == [1.0, -1.0], "d = 1 gives ordinary differencing"
assert ffd_weights(0.0, 1e-4) == [1.0], "d = 0 leaves the series unchanged"
w = ffd_weights(0.5, 0.01)
assert all(abs(a - b) < 1e-12 for a, b in zip(w[:4], [1.0, -0.5, -0.125, -0.0625])), f"first weights for d = 0.5, got {w[:4]}"
assert abs(w[-1]) >= 0.01 and len(w) == 10, f"stop before the first weight below tau: expected 10 weights, got {len(w)}"
xs = [1.0, 3.0, 6.0, 10.0, 15.0]
assert frac_diff(xs, 1.0) == [2.0, 3.0, 4.0, 5.0], "d = 1 gives first differences"
assert frac_diff(xs, 0.0) == xs, "d = 0 returns the series"
long_w = ffd_weights(0.3, 1e-4)
y = frac_diff([float(i % 7) for i in range(400)], 0.3, 1e-4)
assert len(y) == 400 - (len(long_w) - 1), "output length = n minus the window width"
assert frac_diff([1.0, 2.0], 0.3, 1e-4) == [], "a window longer than the series gives no output"
ramp = frac_diff([0.5 * i for i in range(60)], 1.0)
assert all(abs(v - 0.5) < 1e-12 for v in ramp), "differencing a straight line gives a constant"
--- hint
Generate weights in a `while True` loop, computing the next one from the last and breaking when it is below `tau`. For the series, loop `t` from the window width to the end and take the dot product of the weights with `series[t], series[t-1], …`.
:::

## How much differencing is enough?

Find the **smallest** $d$ whose FFD series passes a unit-root test, such as the augmented Dickey–Fuller (ADF) test from the [Stationarity](#/lesson/stationarity) lesson:

1. For $d = 0, 0.05, 0.1, \dots, 1$, compute FFD($d$) of the **log price**.
2. Run ADF on each and record the statistic.
3. Pick the first $d$ whose statistic is below the 5% critical value (about −2.86 with a constant).
4. Report the **correlation** between FFD($d^*$) and the original series: the memory you kept.

On E-mini S&P 500 futures, López de Prado found the ADF statistic crossing the 5% critical value near $d = 0.35$, where the differenced series still had a 0.995 correlation with the log price. Across 87 of the most liquid futures, every series became stationary with $d < 0.6$, and a few needed no differencing at all. Returns ($d = 1$) over-difference almost everything.

:::widget fracdiff
:::

:::callout warning Fit d on training data only
Choosing $d^*$ with the full sample uses the future, a mild form of leakage. Choose it inside each training fold (or on an initial period) and keep it fixed when testing. The same goes for $\tau$, any scaling, and every other preprocessing choice.
:::

## Practical recipe

- Fractionally difference **log prices** (or cumulative sums of other features), not returns.
- Use FFD with $\tau$ between $10^{-4}$ and $10^{-5}$, and make sure the window fits comfortably inside the training history.
- Expect the result to be stationary but **not Gaussian**: memory brings skewness and fat tails.
- Use FFD series as **features**. Labels and P&L are still computed from actual returns.
- Recheck $d^*$ periodically. A structural change in the market can change how much memory the series carries.

:::quiz
Q: What are the first three FFD weights for d = 0.5?
+ 1, −0.5, −0.125
- 1, −1, 0
- 1, 0.5, 0.25
- 1, −0.5, 0.25
E: $\omega_1 = -1 \cdot 0.5 / 1 = -0.5$ and $\omega_2 = 0.5 \cdot (0.5 - 1)/2 = -0.125$.

Q: Why does the fixed-width window (FFD) avoid the drift of the expanding-window method?
+ It applies the same finite weight vector at every point, so every value is computed the same way
- It uses more data
- It differences twice
- It normalises the output to zero mean
E: The expanding window adds new negative weights as history grows, which shifts the series over time.

Q: Lowering d from 0.6 to 0.3 (with the same threshold) makes the FFD window...
+ longer: weights decay more slowly, so more lags pass the threshold
- shorter
- the same length
- zero length
E: Smaller $d$ means longer memory and a wider window, so more early observations are lost.

Q: On E-mini S&P 500 futures, roughly which d first made log prices stationary in López de Prado's study?
= 0.35 ~ 0.05
E: The ADF statistic crossed the 5% critical value near $d = 0.35$, with 0.995 correlation to the original series.

Q: Why is choosing d* on the full dataset a problem?
+ The test data influences a preprocessing choice: a form of leakage
- ADF tests require at least 10,000 observations
- d* must always be 1
- It makes the series non-stationary
E: Every modelling choice must be made using training data only.
:::
