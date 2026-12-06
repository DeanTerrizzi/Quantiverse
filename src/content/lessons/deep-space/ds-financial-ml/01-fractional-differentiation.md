---
id: fractional-differentiation
title: Fractional Differentiation
summary: The stationarity-versus-memory dilemma, differencing as a filter with fractional weights, fixed-width window fracdiff, and finding the smallest d that passes a unit-root test.
minutes: 38
xp: 100
tags: machine learning, stationarity, feature engineering, time series
added: 0.5.0
requires: stationarity, financial-ml-pitfalls
---

This module turns the ideas of [Labels, Leakage & Purged Cross-Validation](#/lesson/financial-ml-pitfalls) into working code, following the methods López de Prado laid out in *Advances in Financial Machine Learning* (2018). We start with the inputs: features.

## The dilemma

Supervised learning assumes that the relationship between features and labels is stable. That needs **stationary** features: their distribution mustn't drift over time ([Stationarity & Autocorrelation](#/lesson/stationarity)). Prices fail the test badly. They have a **unit root**: each day's price is yesterday's plus a new shock, so shocks never fade, and the price can wander anywhere.

The standard cure is to use returns, $\Delta \log p_t$, the change in the log price. Returns are stationary, but they've thrown away almost all **memory**: a return tells you nothing about the price *level*, where the market has been, or how far it has strayed from equilibrium. Memory is where much of the predictive power lives.

Ordinary differencing forces a choice between two extremes: $d = 0$ (prices: full memory, not stationary) and $d = 1$ (returns: stationary, no memory). **Fractional differentiation** turns $d$ into a dial, so you can take only as much differencing as stationarity requires.

## Differencing as a weighted sum

Write $B$ for the **backshift operator**, which shifts a series back one step: $BX_t = X_{t-1}$. First differencing is then $(1 - B)X_t = X_t - X_{t-1}$. For any real number $d$, not just whole numbers, the binomial series expands the power:

$$(1 - B)^d = \sum_{k=0}^{\infty} \omega_k B^k, \qquad \omega_0 = 1,\quad \omega_k = -\,\omega_{k-1}\,\frac{d - k + 1}{k}$$

:::symbols
**In words:** fractional differencing replaces each value by a weighted sum of it and its past, with weights set by $d$.
$B^k$ — shift back $k$ steps: $B^kX_t = X_{t-k}$
$\omega_k$ — the weight on the value $k$ steps back, each computed from the one before
$d$ — the order of differencing, any number between 0 and 1 here
:::

So a fractionally differenced series is a weighted sum of current and past values, $\tilde X_t = \sum_k \omega_k X_{t-k}$. For example:

| $d$ | weights $\omega_0, \omega_1, \omega_2, \omega_3, \dots$ |
|---|---|
| 0 | 1, 0, 0, 0, … (the original series) |
| 0.4 | 1, −0.4, −0.12, −0.064, … (decays slowly) |
| 1 | 1, −1, 0, 0, … (ordinary differences) |

To check the $d = 0.4$ row: $\omega_1 = -1 \times 0.4/1 = -0.4$, then $\omega_2 = 0.4 \times (0.4 - 1)/2 = -0.12$, then $\omega_3 = 0.12 \times (0.4 - 2)/3 = -0.064$.

For $0 < d < 1$, every weight after the first is negative, and the weights shrink towards zero slowly, like a power law. A fractionally differenced value therefore subtracts a long, fading memory of the past from the present. With just those four weights, log prices of 4.60 today and 4.58, 4.61 and 4.59 on the three days before give $4.60 - 0.4 \times 4.58 - 0.12 \times 4.61 - 0.064 \times 4.59 \approx 1.92$. The weights add up to 0.416, so part of the price level survives, unlike in a return.

## Two implementations

**Expanding window.** Use all the available history at each point. The trouble is that early points use only a few weights and late points use many, so the series isn't computed consistently over time, and it drifts. You must drop early points until the "weight loss", the share of the total weight left out, falls below a tolerance.

**Fixed-width window (FFD).** Drop the weights once $|\omega_k|$ falls below a threshold $\tau$, such as $10^{-4}$ or $10^{-5}$, and apply the *same* finite set of weights at every point:

$$\tilde X_t = \sum_{k=0}^{\ell^*} \omega_k\,X_{t-k}$$

:::symbols
**In words:** every output value is the same weighted sum over the latest $\ell^* + 1$ observations.
$\ell^*$ — the window width: the last lag whose weight is still at least $\tau$
$\tau$ — the threshold below which weights are dropped
:::

The first $\ell^*$ observations are lost, because they don't have a full window behind them, but every remaining value is computed identically, with no drift. FFD is the version to use in practice. A smaller $d$ means slower weight decay, so a longer window and more lost observations: with $\tau = 10^{-4}$, $d = 0.8$ keeps 64 weights, while $d = 0.4$ keeps 282.

Now implement it:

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

Find the **smallest** $d$ whose FFD series passes a unit-root test. The usual one is the **augmented Dickey–Fuller** (ADF) test, which assumes a unit root and looks for evidence against it: the more negative its statistic, the stronger the evidence that the series is stationary ([Stationarity & Autocorrelation](#/lesson/stationarity)).

1. For $d = 0, 0.05, 0.1, \dots, 1$, compute the FFD series of the **log price**.
2. Run the ADF test on each, and record the statistic.
3. Pick the first $d$ whose statistic is below the 5% critical value, about −2.86 for a test with a constant.
4. Report the **correlation** between the FFD series at that $d^*$ and the original series: the memory you kept.

On E-mini S&P 500 futures, López de Prado found that the ADF statistic crossed the 5% critical value near $d = 0.35$, where the differenced series still had a 0.995 correlation with the log price. Across 87 of the most liquid futures, every series became stationary with $d < 0.6$, and a few needed no differencing at all. Returns ($d = 1$) over-difference almost everything.

In the lab below, start **Differencing order d** at 0, the log price, and raise it until the **ADF statistic** reads "stationary (5% test)". **Memory kept** shows how much correlation with the price survives. Then jump to 1, ordinary returns: very stationary, with almost no memory left. Switch **Weight threshold τ** to 10⁻⁴, and the **Window** grows and more observations are lost. Press **New price path** a few times: **Smallest stationary d** varies from one series to the next.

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

:::reveal Going deeper: long memory, ARFIMA and why the weights decay as a power law
- **Power-law weights.** For large $k$, the weights behave like $\omega_k \approx -k^{-(1+d)}/\Gamma(-d)$, where $\Gamma$ is the gamma function. They decay polynomially, not exponentially, which is why FFD windows are long and why the memory they encode is called **long memory**.
- **ARFIMA models.** Granger and Joyeux (1980) and Hosking (1981) defined **fractionally integrated** processes: series that become ordinary ARMA processes after differencing $d$ times, for a fractional $d$ ([AR, MA & ARMA Models](#/lesson/arma)). For $0 < d < 0.5$ they're stationary but with autocorrelations that decay like a power law; for $0.5 \le d < 1$ they're non-stationary but still mean-reverting. $d$ relates to the **Hurst exponent** by $H = d + \tfrac12$.
- **What truncation keeps.** The infinite weights for $0 < d$ add up to exactly zero, since $(1 - 1)^d = 0$, so in theory no constant level survives. Truncated weights add up to a small positive number, so FFD keeps a trace of the level as well as the long memory. That's part of why its correlation with the price is so high.
- **Pairing tests.** ADF assumes a unit root and looks for evidence against it. The **KPSS** test does the reverse, assuming stationarity. Requiring a series to pass both is a stricter check.
:::

:::callout key Key takeaways
- Prices have memory but aren't stationary; returns are stationary but have almost no memory. Fractional differencing with $0 < d < 1$ sits in between.
- $(1 - B)^d$ expands into weights $\omega_0 = 1$, $\omega_k = -\omega_{k-1}(d - k + 1)/k$, which decay slowly for fractional $d$.
- The fixed-width window (FFD) drops weights below a threshold and applies the same weights everywhere, avoiding drift.
- Choose the smallest $d$ that passes an ADF test, and report the correlation with the original series as the memory kept.
- Choose $d$ on training data only, and difference log prices to build features, not labels.
:::

:::quiz
Q: What are the first three FFD weights for d = 0.5?
+ 1, −0.5, −0.125
- 1, −1, 0
- 1, 0.5, 0.25
- 1, −0.5, 0.25
H: FFD weights follow $\omega_0 = 1$ and $\omega_k = -\omega_{k-1}\,\dfrac{d - k + 1}{k}$. Compute $\omega_1$ and $\omega_2$ with $d = 0.5$.
E: $\omega_1 = -1 \cdot 0.5 / 1 = -0.5$ and $\omega_2 = 0.5 \cdot (0.5 - 1)/2 = -0.125$.

Q: Why does the fixed-width window (FFD) avoid the drift of the expanding-window method?
+ It applies the same finite weight vector at every point, so every value is computed the same way
- It uses more data
- It differences twice
- It normalises the output to zero mean
H: With an expanding window, later points use more weights than earlier ones. What does using the same fixed set of weights at every point guarantee?
E: The expanding window adds new negative weights as history grows, which shifts the series over time.

Q: Lowering d from 0.6 to 0.3 (with the same threshold) makes the FFD window...
+ longer: weights decay more slowly, so more lags pass the threshold
- shorter
- the same length
- zero length
H: A smaller $d$ means the weights shrink more slowly. With the same cut-off threshold, do more or fewer lags stay above it?
E: Smaller $d$ means longer memory and a wider window, so more early observations are lost.

Q: On E-mini S&P 500 futures, roughly which d first made log prices stationary in López de Prado's study?
= 0.35 ~ 0.05
H: The lesson's key finding was that a fairly small amount of differencing, well below 1 and a bit over a third, already makes the series stationary while keeping almost all of its memory.
E: The ADF statistic crossed the 5% critical value near $d = 0.35$, with 0.995 correlation to the original series.

Q: Why is choosing d* on the full dataset a problem?
+ The test data influences a preprocessing choice: a form of leakage
- ADF tests require at least 10,000 observations
- d* must always be 1
- It makes the series non-stationary
H: If you pick $d^*$ using the whole dataset, the test period has influenced how the training data were prepared. What is that called?
E: Every modelling choice must be made using training data only.
:::
