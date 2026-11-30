---
id: fourier-heston
title: Fourier Pricing & the Heston Model
summary: Characteristic functions, the Lewis and Carr–Madan formulas, Heston in depth, calibration, and the numerical traps that catch everyone once.
minutes: 32
xp: 100
tags: heston, fourier, characteristic function, calibration, stochastic volatility
added: 0.2.0
---

For Heston, Variance Gamma and many other models, nobody can write the density of $S_T$ in closed form, but its **characteristic function** has a formula. Since an option price is an integral against the density, it can also be written as an integral of the characteristic function. **Fourier pricing** turns that observation into the fastest vanilla pricers in industry, and it powers the Heston Smile Studio below.

## From densities to characteristic functions

Let $X = \ln(F_T/F_0)$ be the log return of the forward to maturity. Its characteristic function is
$$\varphi(u) = E\left[e^{iuX}\right].$$
It always exists, and $\varphi(-i) = E[F_T/F_0] = 1$ because the forward is a martingale under the pricing measure. For Black–Scholes, $X \sim N(-\tfrac12\sigma^2T, \sigma^2T)$, so $\varphi(u) = \exp\left(-\tfrac12\sigma^2T(u^2 + iu)\right)$.

## The Lewis formula

Lewis (2001) gives call prices as a single real integral. With forward $F$, strike $K$ and $k = \ln(F/K)$:
$$C = e^{-rT}\left[F - \frac{\sqrt{FK}}{\pi}\int_0^\infty \text{Re}\left[e^{iuk}\,\varphi\!\left(u - \tfrac{i}{2}\right)\right]\frac{du}{u^2 + \frac14}\right].$$
Evaluating $\varphi$ on the line $\text{Im}\,u = -\tfrac12$ makes the integrand decay smoothly, so there is no singularity at $u = 0$. In the lab, the integral is computed with the plain **trapezoidal rule**. The integrand is analytic in a strip around the real axis, so the trapezoid error falls like $e^{-\pi/h}$ in the step size $h$. Simpson's rule is actually *worse* here.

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

**Carr & Madan (1999)** damp the call price by $e^{\alpha k}$ so that it becomes integrable, then use the **FFT** to price a whole grid of strikes in $O(N\log N)$. **Fang & Oosterlee's COS method (2008)** expands the density in a cosine series on a truncated interval. It often needs only a hundred or so terms for machine precision. All three methods need the same single ingredient: $\varphi$.

## The Heston model

$$dS_t = (r - q)S_t\,dt + \sqrt{v_t}\,S_t\,dW^1_t, \qquad dv_t = \kappa(\theta - v_t)\,dt + \xi\sqrt{v_t}\,dW^2_t, \qquad dW^1dW^2 = \rho\,dt.$$
Heston is **affine**: its characteristic function is exponential-affine in the current variance,
$$\varphi(u) = \exp\left(C(u, T)\,\theta + D(u, T)\,v_0\right),$$
where $C$ and $D$ solve Riccati ODEs with closed-form solutions.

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

The model's expected average variance up to $T$, which is the variance swap strike, is
$$\frac1T\int_0^T E[v_t]\,dt = \theta + (v_0 - \theta)\frac{1 - e^{-\kappa T}}{\kappa T}.$$
ATM implied vol sits slightly *below* its square root. Vol of vol makes the ATM option's value concave in variance.

The **Feller condition** $2\kappa\theta \ge \xi^2$ keeps variance strictly positive. Calibrated parameters often violate it, so Monte Carlo schemes must handle variance hitting zero, for example with full truncation or Andersen's QE scheme.

:::widget heston
:::

## Calibration

Calibration finds the parameters that best reproduce market prices:
$$\min_{\Theta}\sum_i w_i\left(\sigma^{\text{model}}_i(\Theta) - \sigma^{\text{mkt}}_i\right)^2.$$

- **Weights.** Fitting implied vols directly, or prices divided by vega, treats cheap OTM options fairly.
- **Optimisers.** Levenberg–Marquardt with analytic gradients is standard. The lab uses Nelder–Mead, which needs no derivatives.
- **Identifiability.** $\kappa$ and $\xi$ trade off against each other, so very different parameter sets can fit equally well. Regularise towards yesterday's parameters to keep them stable from day to day.
- **Limits.** Heston usually cannot produce the steep short-dated equity skew without an extreme vol of vol, which then over-curves the long end. You will see this in the calibrate view, and it motivates jumps (Bates) and rough volatility.

:::widget heston
{"mode": "calibrate"}
:::

:::quiz
Q: Which Heston parameter mainly controls the skew?
+ $\rho$
- $\kappa$
- $\theta$
- $v_0$
E: Negative spot–variance correlation makes volatility rise when prices fall, fattening the left tail.

Q: Heston parameters are $\kappa = 2$, $\theta = 0.04$ and $\xi = 0.5$. Is the Feller condition satisfied?
+ No, because $2\kappa\theta = 0.16 < \xi^2 = 0.25$
- Yes, because $\kappa > \xi$
- Yes, because $\theta > 0$
- It depends on $\rho$
E: Feller requires $2\kappa\theta \ge \xi^2$; here $0.16 < 0.25$, so variance can touch zero.

Q: Why do Fourier methods use the characteristic function instead of the density?
+ For models like Heston the characteristic function has a closed form while the density does not
- Characteristic functions are always real
- Densities do not exist for stochastic volatility models
- Fourier methods are only used for Black–Scholes
E: Affine models give $\varphi$ explicitly through Riccati equations.

Q: For the characteristic function of $\ln(F_T/F_0)$ under the pricing measure, what is $\varphi(-i)$?
= 1
E: $\varphi(-i) = E[e^{X}] = E[F_T/F_0] = 1$, because the forward is a martingale.

Q: Carr and Madan's main computational trick is…
+ Using the FFT to price a whole grid of strikes at once
- Simulating paths with antithetic variates
- Solving the PDE on a finite-difference grid
- Using binomial trees with many steps
E: After damping, the call transform is evaluated on an FFT grid in $O(N \log N)$.

Q: Heston has $v_0 = 0.09$, $\theta = 0.04$ and $\kappa = 2$. What is the 1-year expected average variance (the variance swap strike)?
= 0.04 + 0.05*(1 - exp(-2))/2 ~ 0.5%
E: $\theta + (v_0 - \theta)(1 - e^{-\kappa T})/(\kappa T) = 0.04 + 0.05 \times 0.4323 \approx 0.0616$, about 24.8% in vol terms.
:::
