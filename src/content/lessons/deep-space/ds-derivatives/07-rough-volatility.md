---
id: rough-volatility
title: Rough Volatility
summary: Fractional Brownian motion, the "volatility is rough" discovery, rough Bergomi, and the power-law skew that classical models miss.
minutes: 28
xp: 95
tags: rough volatility, fractional brownian motion, hurst exponent, rough bergomi
added: 0.2.0
---

In 2014 Jim Gatheral, Thibault Jaisson and Mathieu Rosenbaum circulated a paper with a provocative title: **"Volatility is rough"**. Measured carefully, the log of realised volatility behaves like a **fractional Brownian motion** with Hurst exponent $H \approx 0.1$, far rougher than the $H = \tfrac12$ built into classical stochastic volatility models. Rough models went on to explain one of the most stubborn facts about option markets: the shape of the short-dated skew.

## Fractional Brownian motion

A fractional Brownian motion (fBM) $W^H_t$ with **Hurst exponent** $H \in (0, 1)$ is a Gaussian process with $W^H_0 = 0$ and
$$E\left[W^H_t W^H_s\right] = \tfrac12\left(t^{2H} + s^{2H} - |t - s|^{2H}\right).$$

- $H = \tfrac12$: ordinary Brownian motion, with independent increments.
- $H < \tfrac12$: **rough**. Consecutive increments are *negatively* correlated, so paths zig-zag violently.
- $H > \tfrac12$: **persistent**. Increments are positively correlated, so paths trend smoothly.

Increments scale like $E\left[(W^H_{t+\Delta} - W^H_t)^2\right] = \Delta^{2H}$, and the correlation between consecutive unit increments is $2^{2H-1} - 1$. For $H \ne \tfrac12$, fBM is neither Markov nor a semimartingale. The future depends on the whole past, which is the root of both its realism and its computational cost.

:::widget rough-vol
:::

## Measuring roughness

The **variogram** method needs only a scatter plot. For a time series $X$ (here, log realised volatility),
$$m(q, \Delta) = E\left[|X_{t+\Delta} - X_t|^q\right] \propto \Delta^{qH}.$$
Plot $\log m$ against $\log\Delta$. The points fall on a line with slope $qH$. Gatheral, Jaisson and Rosenbaum found straight lines with $H$ between about 0.05 and 0.2 across equity indices, at every horizon they tested, for many years of data.

:::callout note A live debate
Realised volatility is *estimated* from noisy high-frequency data, and estimation error by itself can make a series look rougher than it is. Papers such as Cont and Das, "Rough volatility: fact or artefact?", argue that part of the measured roughness is artefact. The pricing evidence below is independent of that debate, which is one reason rough models remain popular.
:::

:::exercise
id: hurst-variogram
title: Estimate the Hurst exponent
--- prompt
Write `hurst_variogram(x, lags=(1, 2, 4, 8, 16, 32))`. For each lag $L$, compute the mean squared increment $\text{mean}((x_{t+L} - x_t)^2)$. Regress its logarithm on $\log L$ with `np.polyfit`, and return half the slope. The tests check it on Brownian motion ($H = 0.5$) and on an exactly simulated rough fBM.
--- starter
import numpy as np

def hurst_variogram(x, lags=(1, 2, 4, 8, 16, 32)):
    x = np.asarray(x, dtype=float)
    # mean squared increment at each lag, then a log-log regression
    pass
--- solution
import numpy as np

def hurst_variogram(x, lags=(1, 2, 4, 8, 16, 32)):
    x = np.asarray(x, dtype=float)
    m = [np.mean((x[L:] - x[:-L]) ** 2) for L in lags]
    slope = np.polyfit(np.log(lags), np.log(m), 1)[0]
    return slope / 2
--- tests
import numpy as np
rng = np.random.default_rng(1)
bm = np.cumsum(rng.normal(size=20000))
h = hurst_variogram(bm)
assert h is not None, "Return the estimated H"
assert abs(h - 0.5) < 0.05, f"Brownian motion should give H near 0.5, got {h:.3f}"
n, H = 800, 0.15
t = np.arange(1, n + 1)
cov = 0.5 * (t[:, None] ** (2 * H) + t[None, :] ** (2 * H) - np.abs(t[:, None] - t[None, :]) ** (2 * H))
L = np.linalg.cholesky(cov + 1e-12 * np.eye(n))
path = L @ rng.normal(size=n)
assert abs(hurst_variogram(path) - H) < 0.06, f"Rough fBM with H = 0.15 should be recovered, got {hurst_variogram(path):.3f}"
--- hint
`m = [np.mean((x[L:] - x[:-L])**2) for L in lags]`, then `np.polyfit(np.log(lags), np.log(m), 1)[0] / 2`.
:::

## Rough volatility models

The **Rough Fractional Stochastic Volatility** model (RFSV) of Gatheral, Jaisson and Rosenbaum makes log-volatility a (mean-reverting) fBM with small $H$. For pricing, the **rough Bergomi** model (Bayer, Friz and Gatheral, 2016) writes the instantaneous variance as
$$v_t = \xi_0(t)\exp\left(\eta\sqrt{2H}\int_0^t (t - s)^{H - \frac12}\,dW_s - \tfrac12\eta^2 t^{2H}\right),$$
where $\xi_0(t)$ is today's **forward variance curve**, read directly from variance swaps or the volatility surface. The term structure of volatility is fitted by construction. Only three parameters ($H$, $\eta$ and the spot–vol correlation $\rho$) shape the smile.

## The skew puzzle, solved

The at-the-money skew $\psi(\tau) = \left|\partial\sigma_{\text{BS}}/\partial k\right|_{k = 0}$ of equity indices grows as maturity shrinks, roughly like a power law $\psi(\tau) \propto \tau^{-0.4}$ from a week to a few years. Classical models fail this test:

- **Heston** (and every Markovian diffusion) gives a skew that flattens to a *constant* at short maturities.
- **Jumps** give a skew that blows up like $1/\tau$, which is too fast, and fade too quickly at long maturities.
- **Rough volatility** gives $\psi(\tau) \propto \tau^{H - \frac12}$. With $H \approx 0.1$ that is $\tau^{-0.4}$, with **one** parameter.

The same $H$ that describes the roughness of *historical* volatility time series also explains the *pricing* skew. Two independent kinds of evidence point to the same number, which is what made the field take rough volatility seriously.

## The price of realism

- **No Markov property:** there is no low-dimensional PDE, and the full path history matters.
- **Simulation** needs special schemes. Cholesky factorisation is exact but $O(n^3)$; the **hybrid scheme** of Bennedsen, Lunde and Pakkanen (2017) is fast and accurate.
- **Rough Heston** (El Euch and Rosenbaum, 2019) keeps a semi-closed-form characteristic function, through a *fractional* Riccati equation solved numerically.
- **Deep learning calibration:** neural networks trained offline to map parameters to implied vol surfaces make calibration fast (Horvath, Muguruza and Tomas, 2021).

:::quiz
Q: For fractional Brownian motion with Hurst exponent $H$, what is $\text{Var}(W^H_t)$?
+ $t^{2H}$
- $t$
- $t^H$
- $2Ht$
E: Set $s = t$ in the covariance: $\tfrac12(t^{2H} + t^{2H} - 0) = t^{2H}$.

Q: What is the correlation between consecutive unit increments of fBM with $H = 0.1$?
= 2^(-0.8) - 1 ~ 1%
E: $2^{2H - 1} - 1 = 2^{-0.8} - 1 \approx -0.43$. Strongly negative: rough paths reverse constantly.

Q: If the ATM skew scales like $\tau^{H - 1/2}$ with $H = 0.1$, by what factor does it grow when maturity shrinks from 1 year to 1 month?
= 12^0.4 ~ 1%
E: $(1/12)^{-0.4} = 12^{0.4} \approx 2.70$.

Q: A variogram of log-volatility has slope 0.2 for squared increments ($q = 2$). What is the estimated $H$?
= 0.1
E: The slope is $qH = 2H$, so $H = 0.1$.

Q: Why is rough volatility harder to simulate than Heston?
+ The variance process is not Markov: its future depends on its whole history
- It has more parameters
- Its variance can be negative
- It requires jumps
E: Each step needs a convolution over the past (or a large Cholesky factor), not just today's state.

Q: What does the rough Bergomi model take as a direct input from the market?
+ The forward variance curve $\xi_0(t)$
- The full implied volatility surface for each strike
- The historical drift of the stock
- The dividend schedule only
E: Feeding in $\xi_0(t)$ fits the variance term structure by construction; $H$, $\eta$ and $\rho$ shape the smile.
:::
