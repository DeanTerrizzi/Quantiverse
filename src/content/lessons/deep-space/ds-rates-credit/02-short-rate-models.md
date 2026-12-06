---
id: short-rate-models
title: Short-Rate Models
summary: Vasicek, CIR and Hull–White — modelling the instantaneous interest rate and pricing bonds in closed form.
minutes: 38
xp: 80
tags: interest rates, vasicek, cir, hull-white
requires: yield-curves, sdes
---

Interest-rate derivatives need a model for how the whole yield curve moves over time. The classical approach models a single quantity, the **short rate** $r_t$: the interest rate for borrowing over the next instant. Everything else, from bond prices to the shape of the curve, is derived from it.

This lesson covers the three classic short-rate models, Vasicek, Cox–Ingersoll–Ross and Hull–White, and what they can and can't do.

## Bond prices from the short rate

Money in a bank account grows at the short rate, so \$1 invested today is worth $e^{\int_t^T r_s\,ds}$ at time $T$. Under the risk-neutral measure, a zero-coupon bond is the expected discount factor:

$$P(t, T) = \E^{\Q}\left[e^{-\int_t^T r_s\,ds}\,\middle|\,\mathcal{F}_t\right]$$

:::symbols
**In words:** a bond paying \$1 at $T$ is worth the average, over all possible rate paths, of discounting along each path.
$\int_t^T r_s\,ds$ — the total interest accumulated along one path of the short rate
$\mathcal{F}_t$ — everything known at time $t$, including today's short rate
:::

If the short rate stayed at 4% for sure, a five-year bond would be worth $e^{-0.2} \approx 0.8187$. When rates are random, the average of $e^{-\int r}$ is *higher* than $e^{-\text{average}}$, because the exponential curves upwards (Jensen's inequality). Randomness in rates raises bond prices and lowers yields, more so for long bonds: the **convexity** effect from [Yield Curves, Duration & Convexity](#/lesson/yield-curves). By [Feynman–Kac & the Black–Scholes PDE](#/lesson/feynman-kac), the same price also solves a PDE in $r$ and $t$, with $r$ as the discount rate.

## Vasicek (1977)

$$dr_t = \kappa(\theta - r_t)\,dt + \sigma\,dW_t$$

:::symbols
**In words:** the short rate is pulled towards a long-run level and shaken by random shocks of constant size.
$\theta$ — the long-run level that rates revert to
$\kappa$ — the speed of reversion; a gap from $\theta$ halves in $\ln 2/\kappa$ years
$\sigma$ — the volatility of the rate, in rate units (0.01 means one percentage point a year)
:::

This is an **Ornstein–Uhlenbeck** process ([Stochastic Differential Equations](#/lesson/sdes)). Rates are normally distributed, so they can go negative: once seen as a flaw, then a feature during the years of negative rates in Europe and Japan. In the long run, $r$ is normal with mean $\theta$ and standard deviation $\sigma/\sqrt{2\kappa}$. For example, with $\theta = 3\%$, $\sigma = 1\%$ and $\kappa = 0.25$ (a half-life of about 2.8 years), the standard deviation is 1.41%, and the chance of a negative rate at a date far in the future is about 1.7%.

Vasicek is an **affine** model: the log of the bond price is linear in the short rate. Bond prices have the form $P(t, T) = A(\tau)e^{-B(\tau)r_t}$, with $\tau = T - t$ and

$$\begin{aligned} B(\tau) &= \frac{1 - e^{-\kappa\tau}}{\kappa}, \\[4pt] \ln A(\tau) &= \left(\theta - \frac{\sigma^2}{2\kappa^2}\right)(B(\tau) - \tau) \\[4pt] &\quad - \frac{\sigma^2B(\tau)^2}{4\kappa} \end{aligned}$$

:::symbols
**In words:** a bond's log-price falls by $B(\tau)$ for each unit rise in today's short rate, and $A(\tau)$ collects everything else: the pull towards $\theta$ and the convexity from $\sigma$.
$B(\tau)$ — the bond's sensitivity to the short rate, a duration-like quantity
$A(\tau)$ — the part of the price that doesn't depend on today's rate
$-\dfrac{\sigma^2}{2\kappa^2}$ and $-\dfrac{\sigma^2B^2}{4\kappa}$ — the convexity terms, which raise long bond prices
:::

For example, with $r_0 = 2\%$, $\kappa = 0.25$, $\theta = 3\%$ and $\sigma = 1\%$, a five-year bond has $B = 2.854$ and is worth 0.8864: a five-year yield of 2.41%, between today's 2% and the long-run 3%.

$B(\tau)$ grows with maturity but levels off at $1/\kappa$, because shocks to the short rate are expected to fade. A $\tau$-year yield moves by $B(\tau)/\tau$ times any change in the short rate. With $\kappa = 0.25$, a 10bp rise in the short rate lifts the one-year yield by about 8.9bp, the ten-year by 3.7bp and the thirty-year by only 1.3bp.

## Cox–Ingersoll–Ross (1985)

$$dr_t = \kappa(\theta - r_t)\,dt + \sigma\sqrt{r_t}\,dW_t$$

The shocks are now scaled by $\sqrt{r_t}$, so volatility shrinks as rates approach zero, which keeps them non-negative. If the **Feller condition** $2\kappa\theta \ge \sigma^2$ holds, zero is never reached. For example, $\kappa = 0.5$, $\theta = 4.5\%$ and $\sigma = 0.08$ satisfy it comfortably: $0.045 \ge 0.0064$. Note that CIR's $\sigma$ is on a different scale from Vasicek's, because it multiplies $\sqrt{r}$. CIR is also affine with closed-form bond prices, and $r_t$ has a scaled **non-central chi-squared** distribution.

The lab opens on Vasicek, with the short rate at 2% pulled towards 4.5%, and a **Half-life of shocks** of 1.4 years. Its **30-year yield** is 4.29%, below $\theta$. Raise **Volatility σ** to 0.030 and the 30-year yield falls to about 4.17%: more randomness means more convexity, which pulls long yields down. Keep an eye on **Paths that go negative**. Then switch to **CIR**, and the paths stay at or above zero.

:::widget short-rate
{"r0": 0.02}
:::

## Hull–White (1990)

Vasicek and CIR have constant parameters, so they can't match today's yield curve exactly, and a model that misprices plain bonds can't be trusted on options. Hull and White let the mean level vary with time:

$$dr_t = \left(\vartheta(t) - a\,r_t\right)dt + \sigma\,dW_t$$

The function $\vartheta(t)$ is chosen to reproduce today's discount curve exactly, and it has a closed form in terms of today's forward curve. The model is still Gaussian and affine, and it's a practical workhorse for **Bermudan swaptions** (options to enter a swap on any of several dates) and **callable bonds** (bonds the issuer can repay early). It's often implemented on a **trinomial tree**, where at each step the rate can move up, stay level or move down.

## Calibration

1. Fit the time-dependent drift to today's curve. Hull–White does this analytically.
2. Fit the volatility parameters, $a$ and $\sigma$, to market prices of caps or swaptions ([Caps, Floors & Swaptions with Normal Vols](#/lesson/normal-vol-options)).

## Limitations of one-factor models

With a single random driver, every yield along the curve moves in the same direction as the short rate, in fixed proportions: all rates are **perfectly correlated**. The curve can shift, but it can't twist, with short rates rising while long rates fall. Pricing products that depend on the curve's shape, such as spread options or CMS spreads, needs two or more factors, or the market models of [HJM & Market Models](#/lesson/hjm-market-models).

:::callout key Key idea
Affine short-rate models trade realism for tractability: closed-form bonds, fast calibration and trees. They remain the backbone of many pricing libraries, especially for callable products.
:::

:::reveal Going deeper: the Hull–White drift, other models and Jamshidian's trick
- **The fitted drift.** Hull–White matches today's curve when $\vartheta(t) = \partial_t f(0, t) + a\,f(0, t) + \dfrac{\sigma^2}{2a}\left(1 - e^{-2at}\right)$, where $f(0, t)$ is today's instantaneous forward curve.
- **The bond-price PDE.** In any one-factor model $dr = \mu(r, t)\,dt + s(r, t)\,dW$, the bond price solves $P_t + \mu P_r + \tfrac12 s^2 P_{rr} - rP = 0$ with $P(T, T) = 1$: Feynman–Kac with the short rate as the discount rate.
- **Other one-factor models.** **Ho–Lee** (1986) is Hull–White without mean reversion. **Black–Karasinski** makes $\ln r$ mean-revert, keeping rates positive, but loses closed-form bond prices, so it's priced on trees.
- **Two factors.** The **G2++** model adds two correlated Gaussian factors, so short and long rates can move partly independently, while keeping closed-form bond prices.
- **Jamshidian's trick.** In a one-factor model, every bond price falls as $r$ rises, so an option on a coupon bond can be split into a portfolio of options on its individual zero-coupon bonds, each priced in closed form. This is how European swaptions are priced in Hull–White.
- **Real-world versus risk-neutral.** The $\theta$ fitted to prices is a risk-neutral level. The gap between it and forecasts of future rates reflects the term premium.
:::

:::callout key Key takeaways
- A zero-coupon bond is the risk-neutral expectation of $e^{-\int r\,ds}$. Random rates raise bond prices through convexity, especially at long maturities.
- Vasicek is a mean-reverting Gaussian model with closed-form bond prices $A(\tau)e^{-B(\tau)r}$; its rates can go negative.
- $B(\tau) = (1 - e^{-\kappa\tau})/\kappa$ levels off at $1/\kappa$, so long yields react much less to the short rate than short yields do.
- CIR scales volatility by $\sqrt r$, keeping rates non-negative, and never reaching zero when $2\kappa\theta \ge \sigma^2$.
- Hull–White adds a time-dependent drift that fits today's curve exactly. One-factor models make all yields perfectly correlated, so twists need more factors.
:::

:::quiz
Q: In Vasicek with $\kappa = 0.5$, what is $B(\tau)$ for a very long maturity?
= 2 ~ 0
H: In Vasicek, $B(\tau) = (1 - e^{-\kappa\tau})/\kappa$. What happens to $e^{-\kappa\tau}$ as $\tau$ becomes very large?
E: $B(\tau) \to 1/\kappa = 2$: long bonds' sensitivity to the short rate saturates because rates mean-revert.

Q: Which model guarantees non-negative short rates (given the Feller condition)?
- Vasicek
+ Cox–Ingersoll–Ross
- Hull–White
- Ho–Lee
H: Look at each model's volatility term. In which model does the volatility shrink to zero as the rate approaches zero?
E: CIR's volatility $\sigma\sqrt{r}$ vanishes at zero; with $2\kappa\theta \ge \sigma^2$ the rate never hits zero.

Q: CIR with $\kappa = 0.3$ and $\theta = 0.04$. What is the largest $\sigma$ satisfying the Feller condition? (3 decimals)
= sqrt(2*0.3*0.04) ~ 0.2%
H: The Feller condition is $2\kappa\theta \ge \sigma^2$, so $\sigma \le \sqrt{2\kappa\theta}$.
E: $\sigma \le \sqrt{2\kappa\theta} = \sqrt{0.024} \approx 0.155$.

Q: What does Hull–White add to Vasicek?
+ A time-dependent drift chosen to fit today's yield curve exactly
- Stochastic volatility
- Jumps in rates
- A square-root diffusion
H: Vasicek can't match today's yield curve with its few constant parameters. What does Hull–White let vary with time to fix that?
E: $\vartheta(t)$ is calibrated so model bond prices match market discount factors.

Q: A key limitation of one-factor short-rate models is that…
+ All yields are perfectly correlated, so the curve cannot twist independently
- Bond prices have no closed form
- Rates cannot mean-revert
- They cannot be calibrated
H: With one random driver, every yield moves when the short rate moves. Can short and long rates then move in opposite directions?
E: One Brownian driver means one source of curve movement.
:::
