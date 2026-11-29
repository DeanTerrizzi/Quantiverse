---
id: ito-integral
title: The Itô Integral
summary: Integrating against Brownian motion — why ordinary calculus fails, how Itô fixed it, and why it models trading gains.
minutes: 24
xp: 80
tags: stochastic calculus, ito integral, martingales
---

To model trading gains in continuous time we need integrals like $\int_0^T \Delta_t\,dS_t$: position times price change, summed over time. When $S$ is driven by Brownian motion, ordinary (Riemann–Stieltjes) integration breaks down. Kiyoshi Itô's construction in the 1940s fixed it, and it remains the foundation of continuous-time finance.

## Why ordinary integration fails

Riemann–Stieltjes integrals $\int f\,dg$ need $g$ to have **finite variation** — bounded total up-and-down movement. Brownian paths have infinite variation on every interval (they're too jagged), but finite **quadratic** variation. So we must be careful *where* in each small interval we evaluate the integrand, because the answer depends on it.

## The construction

For an **adapted** process $H_t$ (its value at $t$ depends only on information up to $t$), define
$$\int_0^T H_t\,dW_t = \lim_{n\to\infty}\sum_{i=0}^{n-1} H_{t_i}\left(W_{t_{i+1}} - W_{t_i}\right),$$
always evaluating $H$ at the **left endpoint** $t_i$ (the limit is in mean square).

The left endpoint is not arbitrary: it means you choose your position **before** the price moves — no peeking into the future. This is exactly the trading interpretation.

:::callout key Key idea
$\int_0^T \Delta_t\,dS_t$ is the cumulative P&L of holding $\Delta_t$ shares, chosen using only past information. Itô's left-endpoint rule is the mathematical encoding of "no clairvoyance".
:::

## Two fundamental properties

**1. Martingale property (zero mean).**
$$\E\left[\int_0^T H_t\,dW_t\right] = 0,$$
and more strongly, $M_t = \int_0^t H_s\,dW_s$ is a martingale (for square-integrable $H$). Each increment $H_{t_i}\Delta W_i$ has mean zero because $H_{t_i}$ is independent of the future increment $\Delta W_i$.

**2. Itô isometry.**
$$\E\left[\left(\int_0^T H_t\,dW_t\right)^2\right] = \E\left[\int_0^T H_t^2\,dt\right].$$
This converts the variance of a stochastic integral into an ordinary integral. Example: $\Var\left(\int_0^T t\,dW_t\right) = \int_0^T t^2\,dt = T^3/3$.

## A surprising example

Compute $\int_0^T W_t\,dW_t$. In ordinary calculus $\int_0^T x\,dx = T^2/2$, so you'd guess $\frac12 W_T^2$. Use the identity $a(b - a) = \frac12(b^2 - a^2) - \frac12(b - a)^2$:
$$\sum_i W_{t_i}(W_{t_{i+1}} - W_{t_i}) = \tfrac12 W_T^2 - \tfrac12\sum_i (W_{t_{i+1}} - W_{t_i})^2 \;\to\; \tfrac12 W_T^2 - \tfrac12 T.$$

$$\int_0^T W_t\,dW_t = \tfrac12 W_T^2 - \tfrac12 T.$$

The extra $-\frac12 T$ comes from quadratic variation. Sanity check: the left side has mean zero (martingale property), and indeed $\E[\frac12 W_T^2 - \frac12 T] = \frac12 T - \frac12 T = 0$.

## Itô vs. Stratonovich

Evaluating at the **midpoint** of each interval gives the Stratonovich integral, which obeys ordinary calculus rules ($\int W \circ dW = \frac12 W_T^2$). Physicists sometimes prefer it, but it "peeks" half a step into the future and its integrals aren't martingales. Finance uses Itô.

## Stochastic integrals as processes

The general Itô process combines both kinds of integral:
$$X_t = X_0 + \int_0^t \mu_s\,ds + \int_0^t \sigma_s\,dW_s, \qquad\text{written}\qquad dX_t = \mu_t\,dt + \sigma_t\,dW_t.$$
The $dt$ part is the drift (finite variation); the $dW$ part is a martingale. Its quadratic variation is $\int_0^t \sigma_s^2\,ds$ — only the $dW$ part contributes.

:::quiz
Q: What is $\E\left[\int_0^5 W_t^3\,dW_t\right]$?
= 0 ~ 0
E: Itô integrals of adapted, square-integrable integrands are martingales starting at 0, so the expectation is 0.

Q: Using the Itô isometry, what is $\Var\left(\int_0^2 3\,dW_t\right)$?
= 18 ~ 0
E: $\int_0^2 3^2\,dt = 18$. (Indeed $\int_0^2 3\,dW_t = 3W_2$, with variance $9 \times 2 = 18$.)

Q: What is $\int_0^T W_t\,dW_t$?
- $\frac12 W_T^2$
+ $\frac12 W_T^2 - \frac12 T$
- $W_T^2 - T$
- $\frac12 T$
E: The quadratic variation of $W$ adds the correction $-\frac12 T$.

Q: Why does the Itô integral use the left endpoint of each interval?
+ So the integrand only uses information available before the increment — like choosing a position before the price moves
- Because it gives the same result as any other choice
- To make the integral non-random
E: Left-endpoint evaluation keeps the integrand adapted, which gives the martingale property and the trading interpretation.

Q: Using the Itô isometry, what is $\Var\left(\int_0^1 W_t\,dW_t\right)$?
H: $\E\left[\int_0^1 W_t^2\,dt\right] = \int_0^1 t\,dt$.
= 0.5
E: $\int_0^1 \E[W_t^2]\,dt = \int_0^1 t\,dt = \tfrac12$.
:::
