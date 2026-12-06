---
id: rough-volatility
title: Rough Volatility
summary: Fractional Brownian motion, the "volatility is rough" discovery, rough Bergomi, and the power-law skew that classical models miss.
minutes: 40
xp: 95
tags: rough volatility, fractional brownian motion, hurst exponent, rough bergomi
added: 0.2.0
requires: fourier-heston, brownian-motion
---

In 2014, Jim Gatheral, Thibault Jaisson and Mathieu Rosenbaum circulated a paper with a provocative title: **"Volatility is rough"**. They studied **realised volatility**, the volatility actually measured from a day's price moves (for example, from five-minute returns). Measured carefully, its logarithm behaves like a **fractional Brownian motion** with Hurst exponent $H \approx 0.1$, far rougher than the $H = \tfrac12$ built into classical stochastic volatility models.

Rough models went on to explain one of the most stubborn facts about option markets: the shape of the short-dated skew. This lesson explains what roughness means, how it's measured, how rough models are built, and what they cost.

## Fractional Brownian motion

The **Hurst exponent** $H$ says how fast a process's typical move grows with the time horizon: like $\Delta^H$ over a time $\Delta$. For ordinary Brownian motion, $H = \tfrac12$, so doubling the horizon multiplies the typical move by $\sqrt 2 \approx 1.41$. With $H = 0.1$ it multiplies it by only $2^{0.1} \approx 1.07$: almost all the movement happens at the shortest time scales, so paths look jagged at every zoom level.

A **fractional Brownian motion** (fBM) $W^H_t$ with Hurst exponent $H \in (0, 1)$ is a process with normally distributed values, $W^H_0 = 0$, and covariance

$$\E\left[W^H_t W^H_s\right] = \tfrac12\left(t^{2H} + s^{2H} - |t - s|^{2H}\right)$$

:::symbols
**In words:** this formula fixes how the values at any two times move together, and with it the whole process.
$W^H_t, W^H_s$ — the process's values at times $t$ and $s$
$H$ — the Hurst exponent: $\tfrac12$ for ordinary Brownian motion, smaller for rougher paths
:::

- $H = \tfrac12$: ordinary Brownian motion, with independent increments.
- $H < \tfrac12$: **rough**. Consecutive increments are *negatively* correlated, so paths zigzag violently.
- $H > \tfrac12$: **persistent**. Increments are positively correlated, so paths trend smoothly.

Increments scale like $\E\left[(W^H_{t+\Delta} - W^H_t)^2\right] = \Delta^{2H}$, and the correlation between consecutive unit increments is $2^{2H-1} - 1$. For example, with $H = 0.3$ it's $2^{-0.4} - 1 \approx -0.24$: a rise tends to be followed by a fall. With $H = 0.7$ it's about $+0.32$: rises tend to follow rises.

For $H \ne \tfrac12$, fBM is not **Markov** (its future depends on its whole past, not just its present value), and not a **semimartingale**, the class of processes that ordinary Itô calculus handles. That dependence on the whole past is the root of both its realism and its computational cost.

The lab opens at $H = 0.1$, drawing fBM next to ordinary Brownian motion with the same random numbers. Drag **Hurst exponent H** up past 0.5 and watch the paths smooth out and trend; the **Increment correlation** changes sign as you cross 0.5. Back at 0.1, press **New simulation** a few times to see how noisy the **Estimated H** from a single path is. The **Skew** view previews the second half of this lesson.

:::widget rough-vol
:::

## Measuring roughness

The **variogram** method needs only a scatter plot. For a time series $X$, here log realised volatility,

$$m(q, \Delta) = \E\left[|X_{t+\Delta} - X_t|^q\right] \propto \Delta^{qH}$$

:::symbols
**In words:** the average size of changes over a gap $\Delta$, raised to the power $q$, grows like a power of the gap, and the power reveals $H$.
$\Delta$ — the lag: the gap between the two observations
$q$ — the power applied to the size of each change; $q = 2$ gives mean squared changes
$\propto$ — "is proportional to"
:::

Plot $\log m$ against $\log\Delta$. The points fall on a line with slope $qH$. For example, if the mean squared changes ($q = 2$) of log-volatility at lags of 1, 4 and 16 days are 0.040, 0.059 and 0.087, each quadrupling of the lag multiplies $m$ by about $1.47 = 4^{0.28}$. The slope is 0.28, so $H = 0.14$.

Gatheral, Jaisson and Rosenbaum found straight lines with $H$ between about 0.05 and 0.2 across equity indices, at every horizon they tested, over many years of data.

:::callout note A live debate
Realised volatility is *estimated* from noisy high-frequency data, and estimation error by itself can make a series look rougher than it is. Papers such as Cont and Das, "Rough volatility: fact or artefact?", argue that part of the measured roughness is artefact. The pricing evidence below is independent of that debate, which is one reason rough models remain popular.
:::

Now build the estimator yourself, and test it on paths whose $H$ is known:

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

The **Rough Fractional Stochastic Volatility** model (RFSV) of Gatheral, Jaisson and Rosenbaum makes log-volatility a mean-reverting fBM with small $H$. For pricing, the **rough Bergomi** model (Bayer, Friz and Gatheral, 2016) writes the instantaneous variance as

$$v_t = \xi_0(t)\exp\left(\eta\sqrt{2H}\int_0^t (t - s)^{H - \frac12}\,dW_s - \tfrac12\eta^2 t^{2H}\right)$$

:::symbols
**In words:** variance is today's market forecast for time $t$, scaled up or down by a rough random factor that averages 1.
$\xi_0(t)$ — today's **forward variance curve**: the market's expected variance at each future time $t$, read from variance swaps or the volatility surface
$\eta$ — the volatility of log-variance
$(t - s)^{H - \frac12}$ — the **kernel**: how much a shock at an earlier time $s$ still matters at time $t$. With $H < \tfrac12$, recent shocks count far more than older ones
$\sqrt{2H}\int_0^t (t - s)^{H - \frac12}\,dW_s$ — a rough process with variance $t^{2H}$
$-\tfrac12\eta^2 t^{2H}$ — a correction that makes the exponential average 1, so that $\E[v_t] = \xi_0(t)$
:::

Because $\E[v_t] = \xi_0(t)$, the term structure of volatility is fitted by construction. Only three parameters, $H$, $\eta$ and the spot–vol correlation $\rho$, shape the smile.

## The skew puzzle, solved

The **at-the-money skew** $\psi(\tau) = \left|\partial\sigma_{\text{BS}}/\partial k\right|_{k = 0}$ is the slope of the smile at the money, where $k$ is log-moneyness and $\tau$ the time to expiry. For equity indices it grows as expiry shrinks, roughly like a power law $\psi(\tau) \propto \tau^{-0.4}$, from about a week to a few years. Classical models fail this test:

- **Heston**, and every Markovian diffusion, gives a skew that flattens to a *constant* at short expiries ([Fourier Pricing & the Heston Model](#/lesson/fourier-heston)).
- **Jumps** give a skew that blows up like $1/\tau$, which is too fast, and fades too quickly at long expiries ([Jumps & Lévy Processes](#/lesson/jumps-levy)).
- **Rough volatility** gives $\psi(\tau) \propto \tau^{H - \frac12}$. With $H \approx 0.1$ that's $\tau^{-0.4}$, with **one** parameter.

To feel the difference, go from one-year options to one-week options. A rough model with $H = 0.1$ makes the skew $52^{0.4} \approx 4.9$ times steeper. Heston's short-end skew barely changes, while a $1/\tau$ law would make it 52 times steeper.

The same $H$ that describes the roughness of *historical* volatility also explains the *pricing* skew. Two independent kinds of evidence point to the same number, which is what made the field take rough volatility seriously.

## The price of realism

- **No Markov property:** there is no low-dimensional PDE, and the whole path history matters.
- **Simulation** needs special schemes. A **Cholesky factorisation** of the covariance matrix is exact, but costs $O(n^3)$ operations for $n$ time steps, and every path then costs $O(n^2)$. The **hybrid scheme** of Bennedsen, Lunde and Pakkanen (2017), which treats the kernel exactly near $s = t$ and approximately further back, is fast and accurate.
- **Rough Heston** (El Euch and Rosenbaum, 2019) keeps a semi-closed-form characteristic function, through a *fractional* Riccati equation solved numerically.
- **Deep learning calibration:** neural networks trained offline to map parameters to implied volatility surfaces make calibration fast (Horvath, Muguruza and Tomas, 2021).

:::reveal Going deeper: where roughness comes from, and how to tame it
- **Why the skew follows $\tau^{H - \frac12}$.** Using Malliavin calculus, Alòs, León and Vives (2007) showed that the short-expiry at-the-money skew is driven by how strongly today's shocks affect future volatility. A kernel $(t - s)^{H - \frac12}$ makes that effect explode for short horizons, at exactly the rate $\tau^{H - \frac12}$.
- **The Mandelbrot–Van Ness representation.** fBM can be written as an integral of ordinary Brownian increments against a power-law kernel, over the whole past. The rough Bergomi kernel keeps only the part since time 0 (a **Riemann–Liouville** fBM), which is simpler and has the same roughness.
- **Markovian approximations.** A power-law kernel is close to a weighted sum of exponentials, so a rough process can be approximated by a handful of ordinary mean-reverting processes with different speeds (Abi Jaber and El Euch, 2019). That brings back Markov methods, at the cost of more state variables.
- **A microstructure explanation.** El Euch, Fukasawa and Rosenbaum (2018) showed that rough volatility emerges as the large-scale limit of order flow modelled by nearly unstable **Hawkes processes**, in which each trade makes more trades likely. Roughness may come from how markets trade, not from how volatility "wants" to behave.
- **Calculus without semimartingales.** Lyons's **rough path theory** extends stochastic integration to processes like fBM with small $H$, and underpins much of the rigorous work on rough models.
:::

:::callout key Key takeaways
- The Hurst exponent says how a process's typical move grows with the horizon, like $\Delta^H$. Realised log-volatility looks like fBM with $H \approx 0.1$: much rougher than Brownian motion.
- Consecutive fBM increments have correlation $2^{2H-1} - 1$: negative for rough paths, positive for persistent ones. fBM isn't Markov or a semimartingale when $H \ne \tfrac12$.
- A variogram's log-log slope is $qH$, which is how $H$ is estimated from data.
- Rough Bergomi takes the forward variance curve as input and shapes the smile with $H$, $\eta$ and $\rho$. Its at-the-money skew scales like $\tau^{H - \frac12}$, matching the market's power law, which Heston and jump models miss.
- The price of realism is computational: no low-dimensional PDE, special simulation schemes, and fractional Riccati equations or neural networks for fast calibration.
:::

:::quiz
Q: For fractional Brownian motion with Hurst exponent $H$, what is $\text{Var}(W^H_t)$?
+ $t^{2H}$
- $t$
- $t^H$
- $2Ht$
H: The covariance of fractional Brownian motion is $\tfrac12\left(t^{2H} + s^{2H} - |t - s|^{2H}\right)$. Set $s = t$.
E: Set $s = t$ in the covariance: $\tfrac12(t^{2H} + t^{2H} - 0) = t^{2H}$.

Q: What is the correlation between consecutive unit increments of fBM with $H = 0.1$?
= 2^(-0.8) - 1 ~ 1%
H: For fractional Brownian motion, consecutive unit increments have correlation $2^{2H-1} - 1$. Put in $H = 0.1$.
E: $2^{2H - 1} - 1 = 2^{-0.8} - 1 \approx -0.43$. Strongly negative: rough paths reverse constantly.

Q: If the ATM skew scales like $\tau^{H - 1/2}$ with $H = 0.1$, by what factor does it grow when maturity shrinks from 1 year to 1 month?
= 12^0.4 ~ 1%
H: Compare $\tau^{H - 1/2}$ at $\tau = 1/12$ and at $\tau = 1$: the ratio is $(1/12)^{H - 1/2}$, with $H - \tfrac12 = -0.4$.
E: $(1/12)^{-0.4} = 12^{0.4} \approx 2.70$.

Q: A variogram of log-volatility has slope 0.2 for squared increments ($q = 2$). What is the estimated $H$?
= 0.1
H: For fractional processes, the log-log variogram of $q$-th power increments has slope $qH$.
E: The slope is $qH = 2H$, so $H = 0.1$.

Q: Why is rough volatility harder to simulate than Heston?
+ The variance process is not Markov: its future depends on its whole history
- It has more parameters
- Its variance can be negative
- It requires jumps
H: In Heston, today's variance is all you need to simulate the next step. In a rough model, what does the next step depend on?
E: Each step needs a convolution over the past (or a large Cholesky factor), not just today's state.

Q: What does the rough Bergomi model take as a direct input from the market?
+ The forward variance curve $\xi_0(t)$
- The full implied volatility surface for each strike
- The historical drift of the stock
- The dividend schedule only
H: Rough Bergomi is built so that it fits the term structure of expected variance automatically. Which market curve does it take as an input?
E: Feeding in $\xi_0(t)$ fits the variance term structure by construction; $H$, $\eta$ and $\rho$ shape the smile.
:::
