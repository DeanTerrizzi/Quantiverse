---
id: short-rate-models
title: Short-Rate Models
summary: Vasicek, CIR and Hull–White — modelling the instantaneous interest rate and pricing bonds in closed form.
minutes: 24
xp: 80
tags: interest rates, vasicek, cir, hull-white
---

Interest-rate derivatives need a model for how the whole yield curve evolves. The classical approach models a single quantity — the **short rate** $r_t$, the instantaneous rate for borrowing over the next moment — and derives everything else from it.

## Bond prices from the short rate

Under the risk-neutral measure, a zero-coupon bond is the expected discount factor:
$$P(t, T) = \E^{\Q}\left[e^{-\int_t^T r_s\,ds}\,\middle|\,\mathcal{F}_t\right].$$

## Vasicek (1977)

$$dr_t = \kappa(\theta - r_t)\,dt + \sigma\,dW_t.$$
An OU process: rates revert to $\theta$ at speed $\kappa$. Rates are Gaussian, so they can go negative — once seen as a flaw, then a feature during the era of negative rates.

Vasicek is **affine**: bond prices have the form $P(t, T) = A(\tau)e^{-B(\tau)r_t}$ with $\tau = T - t$ and
$$B(\tau) = \frac{1 - e^{-\kappa\tau}}{\kappa}, \qquad \ln A(\tau) = \left(\theta - \frac{\sigma^2}{2\kappa^2}\right)(B(\tau) - \tau) - \frac{\sigma^2B(\tau)^2}{4\kappa}.$$
$B(\tau)$ is the bond's sensitivity to the short rate — a duration-like quantity that saturates at $1/\kappa$ for long maturities.

## Cox–Ingersoll–Ross (1985)

$$dr_t = \kappa(\theta - r_t)\,dt + \sigma\sqrt{r_t}\,dW_t.$$
Volatility shrinks as rates approach zero, keeping them non-negative. If the **Feller condition** $2\kappa\theta \ge \sigma^2$ holds, zero is never reached. CIR is also affine with closed-form bond prices, and $r_t$ has a (scaled) non-central chi-squared distribution.

:::widget short-rate
{"r0": 0.02}
:::

## Hull–White (1990)

Vasicek and CIR have constant parameters, so they can't match today's yield curve exactly. Hull–White lets the mean level vary with time:
$$dr_t = \left(\vartheta(t) - a\,r_t\right)dt + \sigma\,dW_t,$$
choosing $\vartheta(t)$ to reproduce today's discount curve exactly. It's still Gaussian and affine, and it's a practical workhorse for Bermudan swaptions and callable bonds, often implemented on a trinomial tree.

## Calibration

1. Fit the time-dependent drift to the current curve (Hull–White does this analytically).
2. Fit volatility parameters to market prices of caps or swaptions.

## Limitations of one-factor models

With a single driver, all rates along the curve are **perfectly correlated** — the curve can shift but not twist independently. Pricing products that depend on the curve's shape (spread options, CMS spreads) needs two or more factors, or the market models of the next lesson.

:::callout key Key idea
Affine short-rate models trade realism for tractability: closed-form bonds, fast calibration and trees. They remain the backbone of many pricing libraries, especially for callable products.
:::

:::quiz
Q: In Vasicek with $\kappa = 0.5$, what is $B(\tau)$ for a very long maturity?
= 2 ~ 0
E: $B(\tau) \to 1/\kappa = 2$: long bonds' sensitivity to the short rate saturates because rates mean-revert.

Q: Which model guarantees non-negative short rates (given the Feller condition)?
- Vasicek
+ Cox–Ingersoll–Ross
- Hull–White
- Ho–Lee
E: CIR's volatility $\sigma\sqrt{r}$ vanishes at zero; with $2\kappa\theta \ge \sigma^2$ the rate never hits zero.

Q: CIR with $\kappa = 0.3$ and $\theta = 0.04$. What is the largest $\sigma$ satisfying the Feller condition? (3 decimals)
= sqrt(2*0.3*0.04) ~ 0.2%
E: $\sigma \le \sqrt{2\kappa\theta} = \sqrt{0.024} \approx 0.155$.

Q: What does Hull–White add to Vasicek?
+ A time-dependent drift chosen to fit today's yield curve exactly
- Stochastic volatility
- Jumps in rates
- A square-root diffusion
E: $\vartheta(t)$ is calibrated so model bond prices match market discount factors.

Q: A key limitation of one-factor short-rate models is that…
+ All yields are perfectly correlated, so the curve cannot twist independently
- Bond prices have no closed form
- Rates cannot mean-revert
- They cannot be calibrated
E: One Brownian driver means one source of curve movement.
:::
