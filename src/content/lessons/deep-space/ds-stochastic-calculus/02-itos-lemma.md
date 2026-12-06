---
id: itos-lemma
title: Itô's Lemma
summary: The chain rule of stochastic calculus — derivation, the dW² = dt multiplication table, and its most important applications.
minutes: 38
xp: 85
tags: stochastic calculus, ito's lemma, gbm
requires: ito-integral, gbm
---

If you learn one formula from stochastic calculus, make it **Itô's lemma**. It tells you how a function of a random process changes over time, and it's the engine behind the Black–Scholes PDE, the solution of geometric Brownian motion, and nearly every derivation in continuous-time finance.

It's the chain rule of ordinary calculus with one extra term. This lesson shows where that term comes from, then puts the lemma to work.

## From the chain rule to Itô

In ordinary calculus, if $x$ changes by a small amount $dx$, a smooth function $f(x)$ changes by about

$$df \approx f'(x)\,dx + \tfrac12 f''(x)\,(dx)^2 + \ldots$$

This is a **Taylor expansion**. When $dx$ is tiny, $(dx)^2$ is far tinier, so it's dropped, and the chain rule is just $df = f'(x)\,dx$.

For Brownian motion, that reasoning fails. A Brownian move over a time $dt$ has a typical size of $\sqrt{dt}$, so its square is about $dt$: the same size as the time step itself, and too big to drop. That's the quadratic variation from [Brownian Motion](#/lesson/brownian-motion), and it's the whole story of this lesson.

## The multiplication table

For an Itô process $dX_t = \mu_t\,dt + \sigma_t\,dW_t$ ([The Itô Integral](#/lesson/ito-integral)), products of these small changes follow simple rules:

| $\times$ | $dt$ | $dW_t$ |
|---|---|---|
| $dt$ | 0 | 0 |
| $dW_t$ | 0 | $dt$ |

The sizes explain the table. Take $dt = 0.0001$. Then $dW$ is about $0.01$, so $(dW)^2$ is about $0.0001$, the same size as $dt$, while $dt \cdot dW$ is about $0.000001$ and $(dt)^2$ is $0.00000001$. Anything smaller than $dt$ adds up to nothing over a fixed time, and only terms of size $dt$ survive.

Multiplying out, $(dX_t)^2 = \mu_t^2\,(dt)^2 + 2\mu_t\sigma_t\,dt\,dW_t + \sigma_t^2\,(dW_t)^2 = \sigma_t^2\,dt$.

## The lemma

Let $f(t, x)$ be once differentiable in $t$ and twice in $x$. Then $Y_t = f(t, X_t)$ satisfies

$$dY_t = \frac{\partial f}{\partial t}\,dt + \frac{\partial f}{\partial x}\,dX_t + \frac12\frac{\partial^2 f}{\partial x^2}\,(dX_t)^2$$

or, substituting $dX_t$ and $(dX_t)^2 = \sigma_t^2\,dt$,

$$dY_t = \left(f_t + \mu_t f_x + \tfrac12\sigma_t^2 f_{xx}\right)dt + \sigma_t f_x\,dW_t$$

:::symbols
**In words:** the change in $f$ is the ordinary chain rule plus half the second derivative times the variance rate, which adds to the drift.
$f_t$ — the partial derivative of $f$ with respect to time
$f_x, f_{xx}$ — the first and second partial derivatives with respect to $x$
$\tfrac12\sigma_t^2 f_{xx}$ — the **Itô correction**: the extra drift that ordinary calculus misses
$\sigma_t f_x$ — the volatility of $Y$: the sensitivity $f_x$ times the volatility of $X$
:::

**Derivation sketch.** Taylor-expand $f$ in both variables to second order:

$$df = f_t\,dt + f_x\,dX + \tfrac12 f_{xx}\,(dX)^2 + f_{tx}\,dt\,dX + \tfrac12 f_{tt}\,(dt)^2$$

The multiplication table kills the last two terms, and turns $(dX)^2$ into $\sigma^2\,dt$. In ordinary calculus the $\frac12 f_{xx}(dX)^2$ term would vanish too; here it contributes a $dt$ term. That extra term is the whole story.

A first example: $f(t, x) = t\,x$ applied to $W$. Here $f_t = x$, $f_x = t$ and $f_{xx} = 0$, so there's no correction: $d(tW_t) = W_t\,dt + t\,dW_t$. Integrating from 0 to $T$ gives $\int_0^T t\,dW_t = TW_T - \int_0^T W_t\,dt$, an integration-by-parts rule for stochastic integrals.

## Application 1: solving GBM

Geometric Brownian motion is $dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$ ([Geometric Brownian Motion](#/lesson/gbm)). Take $f(S) = \ln S$, so $f_S = 1/S$ and $f_{SS} = -1/S^2$:

$$d\ln S_t = \frac{1}{S_t}dS_t - \frac{1}{2S_t^2}\sigma^2S_t^2\,dt = \left(\mu - \tfrac12\sigma^2\right)dt + \sigma\,dW_t$$

The right-hand side has constant coefficients, so it integrates directly:

$$S_t = S_0\exp\!\left(\left(\mu - \tfrac12\sigma^2\right)t + \sigma W_t\right)$$

The $-\frac12\sigma^2$ that keeps appearing, as volatility drag, as the median of the lognormal, and in the $d_2$ of Black–Scholes, comes from exactly this second-order term.

In the simulation below, the drift is 8% a year and the volatility 35%. The *mean* price grows at 8% a year, but the *median* grows at only $0.08 - \tfrac12 \times 0.35^2 \approx 1.9\%$: after 3 years, the mean is about 27% above the start and the median only about 6%. Compare the **Mean final price** and **Median final price** tiles with their theory values, then raise **Volatility σ** and watch the median fall.

:::widget gbm
{"mu": 0.08, "sigma": 0.35, "T": 3}
:::

## Application 2: the square of Brownian motion

With $f(x) = x^2$ and $X = W$: $f' = 2x$ and $f'' = 2$, so

$$d(W_t^2) = 2W_t\,dW_t + dt$$

Integrating gives $W_T^2 = 2\int_0^T W_t\,dW_t + T$: the result that took a page in the previous lesson, in one line.

It also gives moments cheaply. Take expectations: the $dW$ integral has mean zero, so $\E[W_T^2] = T$. In general, **the drift of $f(W_t)$, integrated over time, gives the expected change in $f$**.

## Application 3: the exponential martingale

For $Z_t = \exp\!\left(\theta W_t - \frac12\theta^2 t\right)$, write $Z = f(t, W)$ with $f_t = -\tfrac12\theta^2 Z$, $f_x = \theta Z$ and $f_{xx} = \theta^2 Z$:

$$\begin{aligned} dZ_t &= Z_t\left(-\tfrac12\theta^2 + \tfrac12\theta^2\right)dt + \theta Z_t\,dW_t \\ &= \theta Z_t\,dW_t \end{aligned}$$

There's no drift, so $Z$ is a martingale: the $-\tfrac12\theta^2 t$ in the exponent exactly cancels the Itô correction. This is the density process in Girsanov's theorem ([Girsanov & Martingale Pricing](#/lesson/girsanov)).

## Application 4: Siegel's paradox

Let $S$ be an exchange rate, dollars per euro, following GBM with drift $\mu$ and volatility $\sigma$. What does the rate the other way round, $Y = 1/S$ euros per dollar, do? With $f(S) = 1/S$, $f_S = -1/S^2$ and $f_{SS} = 2/S^3$:

$$dY_t = Y_t\left[\left(-\mu + \sigma^2\right)dt - \sigma\,dW_t\right]$$

The drift isn't $-\mu$. For example, if the euro is expected to stay flat in dollars ($\mu = 0$) with 10% volatility, the dollar is expected to *rise* by about $0.1^2 = 1\%$ a year in euros. Both currencies are expected to appreciate against each other at once. This is **Siegel's paradox** (1972), and it's pure Jensen's inequality: $1/S$ is a convex function of $S$.

## Multi-dimensional Itô

For two processes driven by correlated Brownian motions, with $dW^1\,dW^2 = \rho\,dt$, the lemma adds cross terms:

$$\begin{aligned} df(X, Y) = {} & f_x\,dX + f_y\,dY + \tfrac12 f_{xx}(dX)^2 \\ & + \tfrac12 f_{yy}(dY)^2 + f_{xy}\,dX\,dY \end{aligned}$$

:::symbols
**In words:** each variable gets its own chain-rule and Itô-correction terms, plus a term for how the two move together.
$\rho$ — the correlation between the two Brownian motions
$dX\,dY$ — the cross term: if $dX = \ldots + b\,dW^1$ and $dY = \ldots + c\,dW^2$, then $dX\,dY = bc\rho\,dt$
$f_{xy}$ — the mixed second partial derivative
:::

A special case is the **Itô product rule**: $d(X_tY_t) = X_t\,dY_t + Y_t\,dX_t + dX_t\,dY_t$. The extra $dX\,dY$ term matters whenever both processes are random. For example, for two GBMs with volatilities 20% and 10% and correlation −0.5, the product $XY$ has an extra drift of $\rho\sigma_X\sigma_Y = -0.5 \times 0.2 \times 0.1 = -1\%$ a year. Terms like this are behind **quanto** adjustments, for options paying a foreign asset's return in your own currency. For the discounted price $e^{-rt}S_t$ the cross term vanishes, because $e^{-rt}$ has no $dW$ part.

:::callout example Worked example: is the discounted stock a martingale?
$d(e^{-rt}S_t) = -re^{-rt}S_t\,dt + e^{-rt}dS_t = e^{-rt}S_t\left[(\mu - r)\,dt + \sigma\,dW_t\right]$. It is a martingale exactly when the drift vanishes, i.e. $\mu = r$ — which is what the risk-neutral measure arranges.
:::

:::callout interview Interview insight
"Apply Itô to $f(W_t) = W_t^3$" or "what is $d(S_t^2)$ for GBM?" are standard. Write the general formula first, compute the partial derivatives, then substitute $(dW)^2 = dt$ carefully.
:::

:::reveal Going deeper: kinks, jumps and the stop-loss paradox
- **Functions with kinks.** Itô's lemma needs two derivatives, but $|x|$ has a kink at 0. **Tanaka's formula** extends it: $|W_t| = \int_0^t \operatorname{sign}(W_s)\,dW_s + L_t$, where $L_t$, the **local time** at zero, measures how much time the path spends near zero.
- **The stop-loss start-gain paradox.** Hold one share whenever the price is above the strike and none when it's below. This seems to replicate a call option for free, with no hedging cost. Tanaka's formula shows the hidden cost: the local time at the strike, the losses from buying slightly above it and selling slightly below, which never shrinks to zero (Carr and Jarrow, 1990).
- **Jumps.** For processes with jumps, Itô's formula adds a sum over the jumps of $f(X_{s}) - f(X_{s-}) - f'(X_{s-})\,\Delta X_s$: the exact change at each jump, minus the part already counted by the first-order term ([Jumps & Lévy Processes](#/lesson/jumps-levy)).
- **Stratonovich form.** With Stratonovich integrals, the ordinary chain rule holds with no correction term, which is one reason physicists like them.
:::

:::callout key Key takeaways
- Brownian moves over $dt$ are about $\sqrt{dt}$ in size, so $(dW)^2 = dt$ survives, while $dt\,dW$ and $(dt)^2$ vanish.
- Itô's lemma: $df = \left(f_t + \mu f_x + \tfrac12\sigma^2 f_{xx}\right)dt + \sigma f_x\,dW$. The $\tfrac12\sigma^2 f_{xx}$ term is the Itô correction.
- Applied to $\ln S$, it solves GBM and produces the $-\tfrac12\sigma^2$ volatility drag.
- Taking expectations removes the $dW$ term, so integrated drifts give moments.
- $\exp(\theta W_t - \tfrac12\theta^2 t)$ has no drift: it's a martingale, the building block of Girsanov's theorem.
- With several processes, add cross terms $f_{xy}\,dX\,dY$, where $dW^1\,dW^2 = \rho\,dt$.
:::

:::quiz
Q: Using Itô's lemma, $d(W_t^3) = 3W_t^2\,dW_t + c\,W_t\,dt$. What is $c$?
= 3 ~ 0
H: Itô's lemma for $f(W_t)$: $df = f'(W_t)\,dW_t + \tfrac12 f''(W_t)\,dt$. Work out $f''$ for $f(x) = x^3$.
E: $f'' = 6x$, so the drift is $\frac12 \cdot 6W_t\,dt = 3W_t\,dt$.

Q: For GBM, $d(S_t^2) = S_t^2\left(a\,dt + 2\sigma\,dW_t\right)$. Which expression is $a$?
+ $2\mu + \sigma^2$
- $2\mu$
- $2\mu - \sigma^2$
- $\mu + \sigma^2$
H: Use Itô's lemma with $f = S^2$, so $f_S = 2S$ and $f_{SS} = 2$, and $dS = \mu S\,dt + \sigma S\,dW$. Don't forget the $\tfrac12 f_{SS}(dS)^2$ term, where $(dS)^2 = \sigma^2S^2\,dt$.
E: $f = S^2$: $f_S = 2S$, $f_{SS} = 2$. Drift $= 2S\mu S + \frac12 \cdot 2\sigma^2S^2 = (2\mu + \sigma^2)S^2$.

Q: What is $\E[W_t^4]$? (Hint: integrate the drift of $d(W_t^4)$.)
H: $d(W^4) = 4W^3dW + 6W^2dt$, so $\E[W_t^4] = \int_0^t 6\E[W_s^2]\,ds$.
+ $3t^2$
- $t^2$
- $6t^2$
- $3t$
E: $\int_0^t 6s\,ds = 3t^2$ — the fourth moment of $N(0, t)$.

Q: $X_t = e^{W_t}$. What is the drift coefficient of $dX_t$ (as a multiple of $X_t$)?
= 0.5
H: For $f(x) = e^x$, both $f'$ and $f''$ equal $e^x$. The drift comes only from the $\tfrac12 f''\,dt$ term.
E: $f = e^x$, so $dX = X\,dW + \tfrac12 X\,dt$: drift $\tfrac12 X_t$.

Q: Which product is NOT zero in the Itô multiplication table?
- $dt \cdot dt$
- $dt \cdot dW_t$
+ $dW_t \cdot dW_t$
H: Products of tiny terms vanish when they are much smaller than $dt$. Since $dW_t$ is about $\sqrt{dt}$ in size, which product is exactly of size $dt$?
E: $(dW_t)^2 = dt$ because Brownian motion has quadratic variation $t$.
:::
