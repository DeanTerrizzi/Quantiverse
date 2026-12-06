---
id: fourier-heston
title: Fourier Pricing & the Heston Model
summary: Characteristic functions, the Lewis and Carr–Madan formulas, Heston in depth, calibration, and the numerical traps that catch everyone once.
minutes: 44
xp: 100
tags: heston, fourier, characteristic function, calibration, stochastic volatility
added: 0.2.0
requires: vol-surface, jumps-levy
---

For Heston, Variance Gamma and many other models, nobody can write down the probability density of $S_T$, but its **characteristic function** has an exact formula. An option price is an integral of the payoff against the density, and it can be rewritten as an integral involving the characteristic function instead. **Fourier pricing** turns that observation into the fastest vanilla pricers in industry, and it powers the Heston Smile Studio below.

## From densities to characteristic functions

The characteristic function uses complex numbers. The **imaginary unit** $i$ satisfies $i^2 = -1$, and **Euler's formula**, $e^{i\theta} = \cos\theta + i\sin\theta$, says that $e^{i\theta}$ is the point at angle $\theta$ on a circle of radius 1.

Let $X = \ln(F_T/F_0)$ be the log return of the forward price up to expiry. Its characteristic function is

$$\varphi(u) = \E\left[e^{iuX}\right] = \E[\cos uX] + i\,\E[\sin uX]$$

:::symbols
**In words:** for each frequency $u$, send every possible outcome $X$ to the point at angle $uX$ on the unit circle, and average those points.
$u$ — the frequency: a real number, though the formula often makes sense for complex $u$ too
$\varphi(u)$ — a complex number; knowing it for every $u$ is the same as knowing the whole distribution
:::

Because every point lies on the unit circle, the average always exists, and $\varphi(0) = 1$. Also, $\varphi(-i) = \E[e^{X}] = \E[F_T/F_0] = 1$, because the forward is a martingale under the pricing measure. For Black–Scholes, $X \sim N(-\tfrac12\sigma^2T, \sigma^2T)$, so $\varphi(u) = \exp\left(-\tfrac12\sigma^2T(u^2 + iu)\right)$.

Three properties make characteristic functions so useful:

- The characteristic function of a sum of independent pieces is the *product* of their characteristic functions, which is why Lévy and affine models have simple ones ([Jumps & Lévy Processes](#/lesson/jumps-levy)).
- The density can be recovered from it by **Fourier inversion**: $f(x) = \frac{1}{2\pi}\int e^{-iux}\varphi(u)\,du$.
- So anything computed from the density, such as an option price, can be computed from $\varphi$.

## The Lewis formula

Lewis (2001) writes the call price as a single integral over real numbers. With forward $F$, strike $K$ and $k = \ln(F/K)$:

$$C = e^{-rT}\left[F - \frac{\sqrt{FK}}{\pi}\int_0^\infty \text{Re}\left[e^{iuk}\,\varphi\!\left(u - \tfrac{i}{2}\right)\right]\frac{du}{u^2 + \frac14}\right]$$

:::symbols
**In words:** the call is worth the forward, minus a correction computed from the characteristic function, all discounted.
$k = \ln(F/K)$ — the log-moneyness: positive when the strike is below the forward
$\text{Re}[\,\cdot\,]$ — the real part of a complex number
$\varphi(u - \tfrac{i}{2})$ — the characteristic function evaluated half a unit below the real axis
:::

Evaluating $\varphi$ on the line $\text{Im}\,u = -\tfrac12$ makes the integrand smooth, with no blow-up at $u = 0$. The lab computes the integral with the plain **trapezoidal rule**: add up the integrand at equally spaced points $h$ apart, weighting each by $h$ (half that at the ends). The integrand is **analytic** (smooth in a strong, complex sense) in a strip around the real axis, so the error falls like $e^{-\pi/h}$: exponentially fast.

For example, a six-month call struck at 110 on a stock at 100, with $\sigma = 25\%$ and $r = 2\%$, is worth 3.7417 under Black–Scholes. Through the Lewis integral, the trapezoid's error is 0.39 with $h = 0.5$, 0.0007 with $h = 0.25$, and $5 \times 10^{-12}$ with $h = 0.1$. Simpson's rule, usually the better method, is off by 0.13 with $h = 0.25$: it's actually *worse* here.

Now write the Lewis pricer, and check it against Black–Scholes:

:::exercise
id: lewis-bs
title: Black–Scholes by Fourier inversion
--- prompt
Implement `lewis_call(F, K, T, r, phi)`, where `phi` is a vectorised characteristic function of $\ln(F_T/F)$ that accepts complex NumPy arrays. Integrate on a grid `u = np.linspace(0, 200, 40001)` with `np.trapezoid`. With the Black–Scholes characteristic function, your price must match the closed-form Black–Scholes value.
--- starter
import numpy as np

def lewis_call(F, K, T, r, phi):
    k = np.log(F / K)
    u = np.linspace(0, 200, 40001)
    # integrand: Re[exp(i u k) * phi(u - 0.5j)] / (u**2 + 0.25)
    pass

sigma, T = 0.2, 1.0
phi_bs = lambda u: np.exp(-0.5 * sigma**2 * T * (u**2 + 1j * u))
print(lewis_call(100 * np.exp(0.05), 100, T, 0.05, phi_bs))
--- solution
import numpy as np

def lewis_call(F, K, T, r, phi):
    k = np.log(F / K)
    u = np.linspace(0, 200, 40001)
    integrand = np.real(np.exp(1j * u * k) * phi(u - 0.5j)) / (u**2 + 0.25)
    integral = np.trapezoid(integrand, u)
    return np.exp(-r * T) * (F - np.sqrt(F * K) / np.pi * integral)

sigma, T = 0.2, 1.0
phi_bs = lambda u: np.exp(-0.5 * sigma**2 * T * (u**2 + 1j * u))
print(lewis_call(100 * np.exp(0.05), 100, T, 0.05, phi_bs))
--- tests
import numpy as np
from math import log, sqrt, exp, erf
def bs(S, K, T, r, s):
    N = lambda x: 0.5 * (1 + erf(x / sqrt(2)))
    d1 = (log(S / K) + (r + 0.5 * s * s) * T) / (s * sqrt(T))
    return S * N(d1) - K * exp(-r * T) * N(d1 - s * sqrt(T))
for (S, K, T, r, s) in [(100, 100, 1, 0.05, 0.2), (100, 80, 0.5, 0.02, 0.3), (100, 130, 2, 0.01, 0.25)]:
    phi = lambda u, s=s, T=T: np.exp(-0.5 * s**2 * T * (u**2 + 1j * u))
    got = lewis_call(S * exp(r * T), K, T, r, phi)
    assert got is not None, "Return the price"
    assert abs(got - bs(S, K, T, r, s)) < 1e-6, f"K={K}: Fourier price {got} vs Black-Scholes {bs(S, K, T, r, s)}"
--- hint
`integrand = np.real(np.exp(1j*u*k) * phi(u - 0.5j)) / (u**2 + 0.25)`, then `C = exp(-rT) * (F - sqrt(F K)/pi * np.trapezoid(integrand, u))`.
:::

## Carr–Madan and COS

**Carr and Madan (1999)** take the Fourier transform of the call price as a function of log-strike. That transform doesn't exist as it stands, because deep in-the-money calls don't shrink to zero, so they first **damp** the price by multiplying it by $e^{\alpha k}$. They then use the **fast Fourier transform** (FFT), an algorithm that computes $N$ Fourier sums at once in $O(N\log N)$ operations instead of $O(N^2)$, to price a whole grid of strikes in one go.

**Fang and Oosterlee's COS method (2008)** expands the density as a series of cosines on a truncated interval, with coefficients read straight from $\varphi$. It often needs only a hundred or so terms for full machine precision.

All three methods need the same single ingredient: $\varphi$.

## The Heston model

Heston's model ([The Volatility Surface & Stochastic Volatility](#/lesson/vol-surface)), with a dividend yield $q$, is

$$\begin{gathered} dS_t = (r - q)S_t\,dt + \sqrt{v_t}\,S_t\,dW^1_t, \\ dv_t = \kappa(\theta - v_t)\,dt + \xi\sqrt{v_t}\,dW^2_t, \\ dW^1dW^2 = \rho\,dt \end{gathered}$$

Heston is an **affine** model: the logarithm of its characteristic function is a constant plus a multiple of the starting variance,

$$\varphi(u) = \exp\left(C(u, T)\,\theta + D(u, T)\,v_0\right)$$

where $C$ and $D$ solve **Riccati equations**, ordinary differential equations with a squared term, which here have closed-form solutions.

Those solutions contain a complex logarithm. A complex number's logarithm is only defined up to adding multiples of $2\pi i$, so a computer has to pick one value, and its choice can jump suddenly as $u$ changes, at what's called a **branch cut**.

:::callout warning The little Heston trap
The textbook formula contains a complex logarithm. Implemented naively, it jumps across the branch cut of $\log$ for long maturities and silently produces wrong prices. Albrecher, Mayer, Schoutens and Tistaert (2007) showed that an algebraically equivalent formulation (Gatheral's form, used in this app) avoids the problem. Always test a pricer at long maturities, against Monte Carlo and against the Black–Scholes limit $\xi \to 0$.
:::

## Reading the parameters

| Parameter | What it controls | Fingerprint on the surface |
|---|---|---|
| $v_0$ | today's variance | level of short-dated vols |
| $\theta$ | long-run variance | level of long-dated vols |
| $\kappa$ | speed of mean reversion | how fast the term structure moves from $\sqrt{v_0}$ to $\sqrt{\theta}$ |
| $\xi$ | vol of vol | smile curvature (convexity) |
| $\rho$ | spot–vol correlation | skew (negative for equities) |

The model's expected average variance up to $T$, which is the fair strike of a **variance swap** ([Trading Volatility](#/lesson/volatility-trading)), is

$$\frac1T\int_0^T \E[v_t]\,dt = \theta + (v_0 - \theta)\frac{1 - e^{-\kappa T}}{\kappa T}$$

:::symbols
**In words:** the long-run variance, plus today's gap from it, times the share of that gap that survives on average over the period.
$\E[v_t]$ — the expected variance at time $t$, which decays from $v_0$ towards $\theta$
$\frac{1 - e^{-\kappa T}}{\kappa T}$ — the average surviving fraction of the gap: near 1 for short periods, near 0 for long ones
:::

For example, with $v_0 = 0.02$, $\theta = 0.05$, $\kappa = 1.5$ and $T = 2$, the fraction is $(1 - e^{-3})/3 \approx 0.317$, and the expected average variance is $0.05 - 0.03 \times 0.317 \approx 0.0405$: a volatility of about 20.1%.

At-the-money implied volatility sits *below* the square root of this. An at-the-money option's value is roughly proportional to volatility, the square root of variance, which is a concave function. By Jensen's inequality, randomness in the variance lowers its average square root.

The **Feller condition** $2\kappa\theta \ge \xi^2$ keeps the variance strictly positive. For example, $\kappa = 3$, $\theta = 0.04$ and $\xi = 0.4$ satisfy it, since $0.24 \ge 0.16$. Calibrated parameters often violate it, so Monte Carlo schemes must handle variance hitting zero. **Full truncation** uses $\max(v, 0)$ wherever the variance appears in the simulation step, and **Andersen's QE scheme** (quadratic-exponential) samples the next variance from a distribution matched to the exact one.

The lab opens in **Explore** with equity-like parameters, and a **6M skew (90% − 110%)** of about 6.8 volatility points. Drag **Correlation ρ** to 0 and the skew almost vanishes; at +0.5 it flips sign. Raise **Vol of vol ξ** to 1.2: the at-the-money vol falls while the far wings rise, so the smile curves more. Then switch the view to **ATM term structure**: the at-the-money vol runs about 2 points below the dashed √ expected average variance line, as Jensen's inequality says it should.

:::widget heston
:::

## Calibration

**Calibration** finds the parameters $\Theta$ that best reproduce market prices:

$$\min_{\Theta}\sum_i w_i\left(\sigma^{\text{model}}_i(\Theta) - \sigma^{\text{mkt}}_i\right)^2$$

:::symbols
**In words:** choose the parameters that make the model's implied volatilities as close as possible to the market's, across all quoted options.
$\Theta$ — the parameter set, here $(v_0, \theta, \kappa, \xi, \rho)$
$\sigma^{\text{model}}_i, \sigma^{\text{mkt}}_i$ — the model's and the market's implied volatility for option $i$
$w_i$ — a weight, saying how much each option's fit matters
:::

- **Weights.** Cheap out-of-the-money options have tiny price errors even when badly fitted. Fitting implied volatilities directly, or dividing price errors by **vega** (the price's sensitivity to volatility), turns price errors into volatility errors and treats every option fairly.
- **Optimisers.** **Levenberg–Marquardt**, a least-squares method that blends gradient descent with Gauss–Newton steps, is standard when analytic gradients are available. The lab uses **Nelder–Mead**, which moves a small cloud of trial points (a simplex) downhill and needs no derivatives.
- **Identifiability.** A parameter is **identifiable** if the data pin it down. $\kappa$ and $\xi$ trade off against each other, so very different parameter sets can fit equally well. Regularising towards yesterday's parameters keeps them stable from day to day.
- **Limits.** Heston usually can't produce the steep short-dated equity skew without an extreme vol of vol, which then over-curves the long end. That motivates jumps (Bates) and [Rough Volatility](#/lesson/rough-volatility).

In the lab below, press **Calibrate** with the **Equity index** smiles; the dots are the market quotes. The **Fit error (RMSE)** settles near 0.7 volatility points, with misses of about a point in the wings: one set of parameters can't match both the steep three-month skew and the flatter one-year skew. Then try the **FX pair**, whose nearly symmetric smile fits almost perfectly with **Fitted ρ** near zero, and **Commodity**, whose upward-sloping smiles give a positive fitted ρ.

:::widget heston
{"mode": "calibrate"}
:::

:::reveal Going deeper: the formula, moment explosions and better integrals
**Gatheral's form of the Heston characteristic function.** For $X = \ln(F_T/F_0)$, let $\alpha = -\tfrac12u^2 - \tfrac12iu$, $\beta = \kappa - \rho\xi iu$, $d = \sqrt{\beta^2 - 2\alpha\xi^2}$, $r_\pm = (\beta \pm d)/\xi^2$ and $g = r_-/r_+$. Then

$$D = r_-\,\frac{1 - e^{-dT}}{1 - g\,e^{-dT}}, \qquad C = \kappa\left(r_-T - \frac{2}{\xi^2}\ln\frac{1 - g\,e^{-dT}}{1 - g}\right)$$

and $\varphi(u) = \exp(C\theta + Dv_0)$. Writing it with $e^{-dT}$ rather than $e^{+dT}$ is what keeps the logarithm on one branch.

**Moment explosions.** In Heston, $\E[S_T^p]$ becomes infinite for powers $p$ beyond a critical value, which shrinks as $T$ grows (Andersen and Piterbarg, 2007). That limits the strip where $\varphi$ is analytic and, through Lee's moment formula, fixes how steeply the wings of the smile rise.

**A control variate.** Subtracting the Black–Scholes characteristic function at a nearby volatility, integrating the difference numerically and adding back the exact Black–Scholes price makes the integrand much smaller, and improves accuracy far out in the wings.

**COS truncation.** The COS method needs an interval $[a, b]$ that holds almost all of the probability. Fang and Oosterlee choose it from the cumulants of $X$: $c_1 \pm L\sqrt{c_2 + \sqrt{c_4}}$ with $L \approx 10$.

**Rough Heston.** El Euch and Rosenbaum (2019) showed that a rough version of Heston still has a semi-closed characteristic function, through a *fractional* Riccati equation, so Fourier pricing carries over to rough volatility.
:::

:::callout key Key takeaways
- A characteristic function $\varphi(u) = \E[e^{iuX}]$ encodes a whole distribution, and many models have one in closed form even when the density has none. Under the pricing measure, $\varphi(-i) = 1$.
- The Lewis formula prices a call with one real integral of $\varphi(u - i/2)$, and the trapezoidal rule converges exponentially fast on it. Carr–Madan prices a grid of strikes by FFT, and COS uses a cosine series.
- Heston is affine: $\varphi = \exp(C\theta + Dv_0)$. Use Gatheral's form to avoid the branch-cut trap.
- $v_0$ and $\theta$ set short and long vol levels, $\kappa$ the speed between them, $\xi$ the curvature and $\rho$ the skew. At-the-money vol sits below the square root of the expected average variance.
- Calibrate to implied volatilities or vega-weighted prices, and expect trade-offs between $\kappa$ and $\xi$. Heston can't fit steep short-dated equity skews, which motivates jumps and rough volatility.
:::

:::quiz
Q: Which Heston parameter mainly controls the skew?
+ $\rho$
- $\kappa$
- $\theta$
- $v_0$
H: The skew comes from volatility rising when the price falls. Which parameter is the correlation between the price and its variance?
E: Negative spot–variance correlation makes volatility rise when prices fall, fattening the left tail.

Q: Heston parameters are $\kappa = 2$, $\theta = 0.04$ and $\xi = 0.5$. Is the Feller condition satisfied?
+ No, because $2\kappa\theta = 0.16 < \xi^2 = 0.25$
- Yes, because $\kappa > \xi$
- Yes, because $\theta > 0$
- It depends on $\rho$
H: The Feller condition is $2\kappa\theta \ge \xi^2$. Compute both sides.
E: Feller requires $2\kappa\theta \ge \xi^2$; here $0.16 < 0.25$, so variance can touch zero.

Q: Why do Fourier methods use the characteristic function instead of the density?
+ For models like Heston the characteristic function has a closed form while the density does not
- Characteristic functions are always real
- Densities do not exist for stochastic volatility models
- Fourier methods are only used for Black–Scholes
H: For Heston, one of these two objects can be written down in closed form (via Riccati equations) and the other can't. Pricing needs the one you can compute.
E: Affine models give $\varphi$ explicitly through Riccati equations.

Q: For the characteristic function of $\ln(F_T/F_0)$ under the pricing measure, what is $\varphi(-i)$?
= 1
H: $\varphi(u) = E[e^{iuX}]$, so $\varphi(-i) = E[e^{X}] = E[F_T/F_0]$. Under the pricing measure, the forward is a martingale.
E: $\varphi(-i) = E[e^{X}] = E[F_T/F_0] = 1$, because the forward is a martingale.

Q: Carr and Madan's main computational trick is…
+ Using the FFT to price a whole grid of strikes at once
- Simulating paths with antithetic variates
- Solving the PDE on a finite-difference grid
- Using binomial trees with many steps
H: Carr and Madan wanted many strikes at once, not one at a time. Which fast algorithm evaluates a whole grid of Fourier sums in $O(N \log N)$?
E: After damping, the call transform is evaluated on an FFT grid in $O(N \log N)$.

Q: Heston has $v_0 = 0.09$, $\theta = 0.04$ and $\kappa = 2$. What is the 1-year expected average variance (the variance swap strike)?
= 0.04 + 0.05*(1 - exp(-2))/2 ~ 0.5%
H: In Heston, expected variance decays from $v_0$ toward $\theta$. Averaged over $[0, T]$ it is $\theta + (v_0 - \theta)\,\dfrac{1 - e^{-\kappa T}}{\kappa T}$.
E: $\theta + (v_0 - \theta)(1 - e^{-\kappa T})/(\kappa T) = 0.04 + 0.05 \times 0.4323 \approx 0.0616$, about 24.8% in vol terms.
:::
