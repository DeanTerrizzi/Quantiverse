---
id: brownian-motion
title: Brownian Motion
summary: The continuous-time limit of a random walk — its defining properties, scaling and the strange fact that dW² = dt.
minutes: 30
xp: 65
tags: stochastic processes, brownian motion, quadratic variation
requires: random-walks-martingales, lln-clt
---

In 1827 the botanist Robert Brown looked through a microscope at tiny particles from pollen grains floating in water and saw them jiggling about at random. In 1905 Einstein explained why: they're being knocked about by countless invisible water molecules. Five years *before* Einstein, Louis Bachelier had used the same mathematics to describe stock prices.

**Brownian motion** is what you get when you take a random walk to the limit: infinitely many, infinitely small steps. It's the continuous-time building block of nearly every model in quant finance, from Black–Scholes onwards. This lesson builds it, lists its strange properties, and arrives at the single rule that makes stochastic calculus different from ordinary calculus.

## From random walk to Brownian motion

Take the fair random walk from the last lesson, and speed it up: $n$ steps per unit of time, each of size $\pm 1/\sqrt{n}$. After time $t$ there have been $nt$ steps, each with variance $(1/\sqrt{n})^2 = 1/n$, so the position has

$$\text{mean } 0, \qquad \text{variance } nt \times \frac1n = t.$$

| Steps per unit time | Step size | Variance at $t = 1$ |
|---|---|---|
| 4 | ±0.5 | 1 |
| 100 | ±0.1 | 1 |
| 10,000 | ±0.01 | 1 |

As $n$ grows, the Central Limit Theorem makes the position normal, and the whole path settles down into a continuous random curve: **standard Brownian motion**, written $W_t$. (The $W$ honours Norbert Wiener, who put it on a rigorous footing; it's also called a **Wiener process**. The convergence of the whole path is **Donsker's theorem**.)

The step size is crucial: it must shrink like $\sqrt{\Delta t}$, the square root of the time step, not like $\Delta t$ itself.
- With steps of size $\pm 1/n$, the variance at time $t$ would be $nt/n^2 = t/n$, which shrinks to 0: the walk freezes.
- With steps of size $\pm 1$, the variance would be $nt$, which blows up: the walk explodes.

Only the square-root scaling gives a sensible limit.

## The definition

$W_t$ is a standard Brownian motion if:

1. it starts at zero: $W_0 = 0$;
2. **independent increments:** the change $W_t - W_s$ over any later period is independent of everything before time $s$;
3. **normal increments:** $W_t - W_s \sim N(0, t - s)$;
4. **continuous paths:** no jumps.

:::symbols
**In words:** the change over any period is a fresh normal draw, whose variance equals the length of the period.
$W_t - W_s$ — the **increment**: how far the path moves between times $s$ and $t$ (with $s < t$)
$\sim N(0, t - s)$ — "is normally distributed with mean 0 and variance $t - s$"
:::

So $W_{2.5} - W_{0.5}$ is normal with mean 0 and variance 2, and it's independent of anything that happened before time 0.5.

Three consequences follow straight away: $\E[W_t] = 0$, $\Var(W_t) = t$, and $\Cov(W_s, W_t) = \min(s, t)$. For the last one, take $s < t$ and split the later value into the earlier value plus a fresh increment: $W_t = W_s + (W_t - W_s)$. The increment is independent of $W_s$, so it adds nothing to the covariance, leaving $\Cov(W_s, W_s) = \Var(W_s) = s$.

## Strange and beautiful properties

- **Nowhere differentiable.** A derivative is a slope over a tiny interval. Over a time $\Delta t$, Brownian motion moves about $\sqrt{\Delta t}$, so its slope is about $\sqrt{\Delta t}/\Delta t = 1/\sqrt{\Delta t}$, which blows up as $\Delta t$ shrinks. Over $\Delta t = 0.01$ the typical slope is 10; over $\Delta t = 0.0001$ it's 100. The path is continuous, with no jumps, yet infinitely jagged: there's nowhere you could draw a tangent line.
- **Self-similar.** Zoom in on a path and it looks statistically the same: $W_{ct}$ has the same distribution as $\sqrt{c}\,W_t$. Four days of Brownian motion look like one day stretched to twice the height.
- **Recurrent.** In one dimension, Brownian motion returns to zero infinitely often.
- **A martingale.** $\E[W_t \mid \mathcal{F}_s] = W_s$: a fair game. So are $W_t^2 - t$ and $e^{\sigma W_t - \sigma^2 t/2}$. (That last one is the heart of the stock-price model in the next lesson, complete with the $-\sigma^2/2$ volatility drag.)

## Quadratic variation: why dW² = dt

Here's the property that changes everything. Chop the time from 0 to $T$ into $n$ small pieces of length $\Delta t = T/n$, and add up the *squares* of the changes over each piece.

For a smooth curve, each change is about (slope × $\Delta t$), so its square is about $\Delta t^2$. Adding up $n = T/\Delta t$ of them gives about $T\,\Delta t$, which vanishes as the pieces shrink.

For Brownian motion, each change is about $\sqrt{\Delta t}$, so its square is about $\Delta t$, and the $n$ squares add up to about $T$. Not zero!

$$\sum_{i=1}^n \left(W_{t_i} - W_{t_{i-1}}\right)^2 \;\longrightarrow\; T \quad \text{as } n \to \infty$$

:::symbols
**In words:** the sum of squared Brownian moves over $[0, T]$ settles on exactly $T$, the length of time, no matter how finely you chop.
$t_0 = 0, t_1, \dots, t_n = T$ — the chopping points, $\Delta t$ apart
$W_{t_i} - W_{t_{i-1}}$ — the move over piece $i$
$\longrightarrow$ — "gets closer and closer to"
:::

Better still, the sum stops being random. Each squared move has mean $\Delta t$ and variance $2\Delta t^2$ (a squared standard normal has variance 2). So the sum has mean $n\Delta t = T$ and variance $n \times 2\Delta t^2 = 2T\Delta t$, which shrinks to zero. The randomness averages away completely, leaving exactly $T$. This sum is called the **quadratic variation**.

In the shorthand of calculus, where $dW_t$ means "a tiny change in $W$" and $dt$ "a tiny step of time":

$$(dW_t)^2 = dt$$

This one rule is why stochastic calculus differs from ordinary calculus, and it's the origin of every $\tfrac12\sigma^2$ term you'll see in option pricing.

:::callout key Key idea
Brownian moves over a time $dt$ are about $\sqrt{dt}$ in size, so their *squares* are about $dt$: the same size as ordinary time steps. When you expand a function of Brownian motion in a Taylor series, the second-order term in $dW$ survives, where ordinary calculus would throw it away.
:::

## Brownian motion with drift

Add a steady trend, and you get **Brownian motion with drift**:

$$X_t = \mu t + \sigma W_t$$

:::symbols
**In words:** a straight-line trend plus scaled random noise.
$\mu$ — the **drift**: the average change per unit of time
$\sigma$ — the volatility: how strongly the noise is scaled
$X_t$ — normally distributed with mean $\mu t$ and variance $\sigma^2 t$
:::

The drift grows in proportion to time, the noise only with its square root. So in the short run the noise ($\sigma\sqrt{t}$) dominates, and in the long run the drift ($\mu t$) wins.

:::callout example Worked example: skill or luck?
A trader has a genuine edge of $\mu = 10\%$ a year, with volatility $\sigma = 20\%$.
1. After 1 year, the drift is 10% but the noise is 20%: luck dominates.
2. The drift equals one standard deviation of noise when $\mu t = \sigma\sqrt{t}$, so $\sqrt{t} = \sigma/\mu = 2$: after **4 years**.
3. To make the drift two standard deviations, roughly 98% confidence that the result is positive, you need $\sqrt{t} = 4$: **16 years**.

This is why it's so hard to tell a skilled trader from a lucky one.
:::

The widget below uses 1,500 steps with a small edge ($p = 0.52$). Early on, the paths look like pure noise; by the end, most have drifted upwards.

:::widget random-walk
{"steps": 1500, "p": 0.52, "paths": 25}
:::

## Useful facts for interviews

- **The reflection principle.** For $a > 0$:

  $$P\left(\max_{s \le t} W_s \ge a\right) = 2P(W_t \ge a).$$

  Why? Take any path that touches the level $a$. Reflecting the rest of the path in the line at height $a$, from the first touch onwards, gives an equally likely path. So among paths that touch $a$, half end above it and half below. Every path that ends above $a$ must have touched it, so the chance of touching is twice the chance of ending above. For example, the chance that Brownian motion reaches 2 at some point before time 1 is $2(1 - \Phi(2)) \approx 4.6\%$.
- **Hitting probabilities.** Starting at 0, Brownian motion hits $+a$ before $-b$ with probability $\frac{b}{a + b}$: the gambler's ruin again, by optional stopping. It hits $+2$ before $-3$ with probability $3/5$.
- **Expected exit time.** The expected time to leave the interval $(-a, b)$ is $ab$, from the martingale $W_t^2 - t$, just like the duration of a fair game.

:::callout key Key takeaways
- Brownian motion is the limit of a random walk with steps of size $\sqrt{\Delta t}$.
- Its increments are independent and normal: $W_t - W_s \sim N(0, t - s)$. $\Var(W_t) = t$ and $\Cov(W_s, W_t) = \min(s, t)$.
- Its paths are continuous but nowhere differentiable, and self-similar.
- Quadratic variation: the sum of squared moves over $[0, T]$ is exactly $T$, so $(dW_t)^2 = dt$. This is where stochastic calculus departs from ordinary calculus.
- With drift, noise dominates the short run and drift the long run.
:::

:::quiz
Q: What is $\Var(W_4 - W_1)$ for a standard Brownian motion?
= 3 ~ 0
H: A Brownian increment $W_t - W_s$ is normal with mean 0 and variance $t - s$.
E: Increments are $N(0, t - s)$, so the variance is $4 - 1 = 3$.

Q: What is $\Cov(W_2, W_5)$?
= 2 ~ 0
H: Write $W_5 = W_2 + (W_5 - W_2)$. The bracket is independent of $W_2$, so the covariance is just $\Var(W_2)$.
E: $\Cov(W_s, W_t) = \min(s, t) = 2$.

Q: What is the quadratic variation of standard Brownian motion over $[0, 3]$?
= 3 ~ 0
H: Add up the squared increments over finer and finer grids. For Brownian motion, each squared increment is about the length of its time step.
E: The sum of squared increments converges to the length of the interval: 3.

Q: Using the reflection principle, what is $P(\max_{s \le 1} W_s \ge 1)$? (3 decimals)
H: It is $2P(W_1 \ge 1) = 2(1 - \Phi(1))$.
= 2*(1-0.841345) ~ 0.5%
E: $2(1 - \Phi(1)) = 2 \times 0.1587 \approx 0.317$.

Q: Starting at 0, what is the probability that Brownian motion hits $+1$ before $-3$?
= 0.75
H: Brownian motion is a martingale, so its expected value at the stopping time is still 0: $p \times 1 + (1 - p) \times (-3) = 0$.
E: $P = \frac{b}{a + b} = \frac{3}{1 + 3} = 0.75$.

Q: Why is Brownian motion nowhere differentiable?
+ Increments over $\Delta t$ are of size $\sqrt{\Delta t}$, so difference quotients blow up as $\Delta t \to 0$
- Its paths are discontinuous
- Its variance is infinite
H: Over a short time $\Delta t$, a Brownian path moves about $\sqrt{\Delta t}$. What happens to the slope $\Delta W/\Delta t$ as $\Delta t$ shrinks?
E: $\Delta W / \Delta t$ has standard deviation $1/\sqrt{\Delta t} \to \infty$.
:::
