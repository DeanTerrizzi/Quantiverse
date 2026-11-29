---
id: brownian-motion
title: Brownian Motion
summary: The continuous-time limit of a random walk — its defining properties, scaling and the strange fact that dW² = dt.
minutes: 22
xp: 65
tags: stochastic processes, brownian motion, quadratic variation
---

Shrink the steps of a random walk and speed it up in just the right way, and you get **Brownian motion** — the continuous-time building block of nearly every model in quantitative finance.

## From random walk to Brownian motion

Take a symmetric random walk with $n$ steps per unit time, each of size $\pm 1/\sqrt{n}$. After time $t$ there have been $nt$ steps, so the position has mean 0 and variance $nt \cdot \frac1n = t$. As $n \to \infty$ the CLT makes the position normal, and the whole path converges to a continuous random function: **standard Brownian motion** $W_t$ (Donsker's theorem).

The scaling is crucial: space must shrink like $\sqrt{\Delta t}$, not $\Delta t$. Otherwise the limit would be either frozen or explosive.

## The definition

$W_t$ is a standard Brownian motion if:

1. $W_0 = 0$;
2. **independent increments:** $W_t - W_s$ is independent of everything before time $s$;
3. **normal increments:** $W_t - W_s \sim N(0, t - s)$;
4. **continuous paths.**

Consequences: $\E[W_t] = 0$, $\Var(W_t) = t$, and $\Cov(W_s, W_t) = \min(s, t)$.

## Strange and beautiful properties

- **Nowhere differentiable.** Over a short interval $\Delta t$, the increment is of size $\sqrt{\Delta t}$, so the slope $\Delta W/\Delta t \sim 1/\sqrt{\Delta t}$ blows up. Paths are continuous but infinitely jagged.
- **Self-similar.** Zoom in on a path and it looks statistically the same: $W_{ct}$ has the same distribution as $\sqrt{c}\,W_t$.
- **Recurrent.** A one-dimensional Brownian motion returns to zero infinitely often.
- **Martingale.** $\E[W_t \mid \mathcal{F}_s] = W_s$. So are $W_t^2 - t$ and $e^{\sigma W_t - \sigma^2 t/2}$.

## Quadratic variation: why dW² = dt

Chop $[0, T]$ into $n$ pieces and sum the squared increments:
$$\sum_{i=1}^n (W_{t_i} - W_{t_{i-1}})^2 \;\longrightarrow\; T \quad \text{as } n \to \infty.$$

Each squared increment has mean $\Delta t$ and variance $2\Delta t^2$, so the sum has mean $T$ and variance $2T\Delta t \to 0$. The randomness averages away completely. For an ordinary smooth function this sum goes to 0; for Brownian motion it's exactly $T$.

In shorthand: $(dW_t)^2 = dt$. This one rule is the reason stochastic calculus differs from ordinary calculus — and the origin of every $\tfrac12\sigma^2$ term you'll see in option pricing.

:::callout key Key idea
Brownian increments are of order $\sqrt{dt}$, so their *squares* are of order $dt$ — the same order as ordinary time. In a Taylor expansion you must keep second-order terms in $dW$, which ordinary calculus would throw away.
:::

## Brownian motion with drift

Adding a deterministic trend gives $X_t = \mu t + \sigma W_t$, normally distributed with mean $\mu t$ and variance $\sigma^2 t$. In the short run the noise ($\sigma\sqrt t$) dominates; in the long run the drift ($\mu t$) wins. This is why it is so hard to tell a skilled trader from a lucky one over short horizons.

:::widget random-walk
{"steps": 1500, "p": 0.52, "paths": 25}
:::

## Useful facts for interviews

- **Reflection principle:** $P\left(\max_{s \le t} W_s \ge a\right) = 2P(W_t \ge a)$ for $a > 0$.
- **Hitting probabilities:** starting at 0, Brownian motion hits $+a$ before $-b$ with probability $\frac{b}{a + b}$.
- **Expected exit time** of $(-a, b)$ is $ab$.

:::quiz
Q: What is $\Var(W_4 - W_1)$ for a standard Brownian motion?
= 3 ~ 0
E: Increments are $N(0, t - s)$, so the variance is $4 - 1 = 3$.

Q: What is $\Cov(W_2, W_5)$?
= 2 ~ 0
E: $\Cov(W_s, W_t) = \min(s, t) = 2$.

Q: What is the quadratic variation of standard Brownian motion over $[0, 3]$?
= 3 ~ 0
E: The sum of squared increments converges to the length of the interval: 3.

Q: Using the reflection principle, what is $P(\max_{s \le 1} W_s \ge 1)$? (3 decimals)
H: It is $2P(W_1 \ge 1) = 2(1 - \Phi(1))$.
= 2*(1-0.841345) ~ 0.5%
E: $2(1 - \Phi(1)) = 2 \times 0.1587 \approx 0.317$.

Q: Starting at 0, what is the probability that Brownian motion hits $+1$ before $-3$?
= 0.75
E: $P = \frac{b}{a + b} = \frac{3}{1 + 3} = 0.75$.

Q: Why is Brownian motion nowhere differentiable?
+ Increments over $\Delta t$ are of size $\sqrt{\Delta t}$, so difference quotients blow up as $\Delta t \to 0$
- Its paths are discontinuous
- Its variance is infinite
E: $\Delta W / \Delta t$ has standard deviation $1/\sqrt{\Delta t} \to \infty$.
:::
