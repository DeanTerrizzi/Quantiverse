---
id: itos-lemma
title: Itô's Lemma
summary: The chain rule of stochastic calculus — derivation, the dW² = dt multiplication table, and its most important applications.
minutes: 26
xp: 85
tags: stochastic calculus, ito's lemma, gbm
---

If you learn one formula from stochastic calculus, make it **Itô's lemma**. It tells you how a function of a random process evolves, and it is the engine behind the Black–Scholes PDE, the solution of GBM and nearly every derivation in continuous-time finance.

## The multiplication table

For an Itô process $dX_t = \mu_t\,dt + \sigma_t\,dW_t$, products of differentials follow these rules:

| $\times$ | $dt$ | $dW_t$ |
|---|---|---|
| $dt$ | 0 | 0 |
| $dW_t$ | 0 | $dt$ |

Hence $(dX_t)^2 = \sigma_t^2\,dt$. Terms of order $dt^{3/2}$ or $dt^2$ vanish; $(dW)^2 = dt$ survives because of quadratic variation.

## The lemma

Let $f(t, x)$ be once differentiable in $t$ and twice in $x$. Then $Y_t = f(t, X_t)$ satisfies
$$dY_t = \frac{\partial f}{\partial t}\,dt + \frac{\partial f}{\partial x}\,dX_t + \frac12\frac{\partial^2 f}{\partial x^2}\,(dX_t)^2,$$
or, substituting,
$$dY_t = \left(f_t + \mu_t f_x + \tfrac12\sigma_t^2 f_{xx}\right)dt + \sigma_t f_x\,dW_t.$$

**Derivation sketch:** Taylor-expand $f$ to second order, then apply the multiplication table. In ordinary calculus the $\frac12 f_{xx}(dX)^2$ term is negligible; here it contributes a $dt$ term. That extra term is the whole story.

## Application 1: solving GBM

$dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$. Take $f(S) = \ln S$, so $f_S = 1/S$ and $f_{SS} = -1/S^2$:
$$d\ln S_t = \frac{1}{S_t}dS_t - \frac{1}{2S_t^2}\sigma^2S_t^2\,dt = \left(\mu - \tfrac12\sigma^2\right)dt + \sigma\,dW_t.$$
Integrating:
$$S_t = S_0\exp\!\left(\left(\mu - \tfrac12\sigma^2\right)t + \sigma W_t\right).$$
The $-\frac12\sigma^2$ that keeps appearing — volatility drag, the median of the lognormal, the $d_2$ in Black–Scholes — comes from exactly this second-order term.

:::widget gbm
{"mu": 0.08, "sigma": 0.35, "T": 3}
:::

## Application 2: d(W²)

With $f(x) = x^2$ and $X = W$: $d(W_t^2) = 2W_t\,dW_t + dt$. Integrating gives $W_T^2 = 2\int_0^T W\,dW + T$ — the same result as the previous lesson, in one line.

## Application 3: the exponential martingale

For $Z_t = \exp\!\left(\theta W_t - \frac12\theta^2 t\right)$:
$$dZ_t = Z_t\left(-\tfrac12\theta^2 + \tfrac12\theta^2\right)dt + \theta Z_t\,dW_t = \theta Z_t\,dW_t.$$
No drift — $Z$ is a martingale. This is the density process in Girsanov's theorem.

## Multi-dimensional Itô

For processes driven by correlated Brownian motions with $dW^1 dW^2 = \rho\,dt$, the lemma adds cross terms:
$$df(X, Y) = f_x\,dX + f_y\,dY + \tfrac12 f_{xx}(dX)^2 + \tfrac12 f_{yy}(dY)^2 + f_{xy}\,dX\,dY.$$

**Itô product rule:** $d(X_tY_t) = X_t\,dY_t + Y_t\,dX_t + dX_t\,dY_t$. The extra $dX\,dY$ term matters whenever both processes are random — for example in quanto adjustments and in the discounted price $e^{-rt}S_t$ (where it vanishes because $e^{-rt}$ has no $dW$ term).

:::callout example Worked example: is the discounted stock a martingale?
$d(e^{-rt}S_t) = -re^{-rt}S_t\,dt + e^{-rt}dS_t = e^{-rt}S_t\left[(\mu - r)\,dt + \sigma\,dW_t\right]$. It is a martingale exactly when the drift vanishes, i.e. $\mu = r$ — which is what the risk-neutral measure arranges.
:::

:::callout interview Interview insight
"Apply Itô to $f(W_t) = W_t^3$" or "what is $d(S_t^2)$ for GBM?" are standard. Write the general formula first, compute the partial derivatives, then substitute $(dW)^2 = dt$ carefully.
:::

:::quiz
Q: Using Itô's lemma, $d(W_t^3) = 3W_t^2\,dW_t + c\,W_t\,dt$. What is $c$?
= 3 ~ 0
E: $f'' = 6x$, so the drift is $\frac12 \cdot 6W_t\,dt = 3W_t\,dt$.

Q: For GBM, $d(S_t^2) = S_t^2\left(a\,dt + 2\sigma\,dW_t\right)$. Which expression is $a$?
+ $2\mu + \sigma^2$
- $2\mu$
- $2\mu - \sigma^2$
- $\mu + \sigma^2$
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
E: $f = e^x$, so $dX = X\,dW + \tfrac12 X\,dt$: drift $\tfrac12 X_t$.

Q: Which product is NOT zero in the Itô multiplication table?
- $dt \cdot dt$
- $dt \cdot dW_t$
+ $dW_t \cdot dW_t$
E: $(dW_t)^2 = dt$ because Brownian motion has quadratic variation $t$.
:::
