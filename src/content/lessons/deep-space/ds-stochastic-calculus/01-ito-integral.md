---
id: ito-integral
title: The Itô Integral
summary: Integrating against Brownian motion — why ordinary calculus fails, how Itô fixed it, and why it models trading gains.
minutes: 36
xp: 80
tags: stochastic calculus, ito integral, martingales
requires: brownian-motion, random-walks-martingales
---

Every hedging argument in finance adds up trading gains: the position you hold, times the change in price, over and over. When prices move continuously and randomly, that sum becomes an integral against a random process, and ordinary calculus can't handle it.

Kiyoshi Itô's construction of this integral in the 1940s fixed the problem, and it remains the foundation of continuous-time finance. This lesson builds the Itô integral from trading gains, shows why it behaves differently from ordinary integrals, and derives its two key properties.

## From trading gains to an integral

Suppose you rebalance at times $t_0 < t_1 < \dots < t_n$, holding $\Delta_{t_i}$ shares from $t_i$ until $t_{i+1}$. Your total gain is

$$\text{gain} = \sum_{i=0}^{n-1} \Delta_{t_i}\left(S_{t_{i+1}} - S_{t_i}\right)$$

:::symbols
**In words:** for each period, the shares you held times the price change, added up.
$\Delta_{t_i}$ — the number of shares held from $t_i$ to $t_{i+1}$, chosen at time $t_i$
$S_{t_{i+1}} - S_{t_i}$ — the price change over that period
:::

For example, hold 2 shares while the price goes from 100 to 101, then 3 shares while it falls to 99.5, then 1 share while it rises to 100.5. The gain is $2 \times 1 + 3 \times (-1.5) + 1 \times 1 = -1.5$.

Now let the rebalancing get more and more frequent. The sum becomes an integral, written $\int_0^T \Delta_t\,dS_t$: a **stochastic integral**, because the thing being integrated against is random. To make sense of it, start with the simplest case, integrating against a standard Brownian motion $W$ ([Brownian Motion](#/lesson/brownian-motion)).

## Why ordinary integration fails

Ordinary (Riemann–Stieltjes) integrals $\int f\,dg$ are limits of sums $\sum f(s_i)\big(g(t_{i+1}) - g(t_i)\big)$, where $s_i$ can be any point in the interval $[t_i, t_{i+1}]$. When $g$ is well behaved, the choice of $s_i$ doesn't matter in the limit. "Well behaved" here means **finite variation**: the total up-and-down distance travelled, $\sum |g(t_{i+1}) - g(t_i)|$, stays bounded however finely you chop.

Brownian motion fails this badly. Chop $[0, 1]$ into $n$ steps: each move has a typical size of about $\sqrt{1/n}$, so the total distance travelled is about $\sqrt{2n/\pi}$. That's about 80 with 10,000 steps, and about 800 with a million: it grows without limit. Brownian paths have **infinite variation**. What they do have is finite **quadratic variation**: the sum of *squared* moves settles on exactly $T$.

That's what breaks the choice of evaluation point. Compare two sums for $\int_0^T W_t\,dW_t$, one using the left end of each interval and one using the right end. Their difference is

$$\begin{aligned} &\sum_i W_{t_{i+1}}\big(W_{t_{i+1}} - W_{t_i}\big) \\ &\quad - \sum_i W_{t_i}\big(W_{t_{i+1}} - W_{t_i}\big) \\ &= \sum_i \big(W_{t_{i+1}} - W_{t_i}\big)^2 \;\to\; T \end{aligned}$$

which isn't zero. The two choices give answers that differ by $T$, however finely you chop. So a rule is needed for where to evaluate the integrand, and that rule changes the answer.

## The construction

A process $H_t$ is **adapted** if its value at time $t$ depends only on what has happened up to time $t$: it can't see the future. (Formally, "what has happened up to $t$" is the **filtration** $\mathcal{F}_t$.) For an adapted $H$, Itô defined

$$\int_0^T H_t\,dW_t = \lim_{n\to\infty}\sum_{i=0}^{n-1} H_{t_i}\left(W_{t_{i+1}} - W_{t_i}\right)$$

:::symbols
**In words:** the limit of "position at the start of each step times the Brownian move over the step", as the steps shrink.
$H_{t_i}$ — the integrand, always evaluated at the **left endpoint** $t_i$ of each step
$W_{t_{i+1}} - W_{t_i}$ — the Brownian move over the step
$\lim$ — a limit in **mean square**: the expected squared gap between the sums and the integral shrinks to zero
:::

The left endpoint isn't arbitrary. It means you choose your position **before** the price moves, with no peeking into the future. That's exactly the trading interpretation.

:::callout key Key idea
$\int_0^T \Delta_t\,dS_t$ is the cumulative P&L of holding $\Delta_t$ shares, chosen using only past information. Itô's left-endpoint rule is the mathematical encoding of "no clairvoyance".
:::

## Two fundamental properties

**1. The martingale property (zero mean).**

$$\E\left[\int_0^T H_t\,dW_t\right] = 0$$

More strongly, the running integral $M_t = \int_0^t H_s\,dW_s$ is a **martingale**, a fair game, as long as $H$ is **square-integrable** ($\E\big[\int_0^T H_t^2\,dt\big] < \infty$). The reason is visible in the sums: each term $H_{t_i}\,\Delta W_i$ has mean zero, because $H_{t_i}$ is fixed before the move $\Delta W_i = W_{t_{i+1}} - W_{t_i}$, which is independent of it and has mean zero. In trading terms: no strategy that can't see the future makes money on average from a fair game.

**2. The Itô isometry.**

$$\E\left[\left(\int_0^T H_t\,dW_t\right)^2\right] = \E\left[\int_0^T H_t^2\,dt\right]$$

:::symbols
**In words:** the variance of a stochastic integral equals the expected ordinary integral of the integrand squared.
$\left(\int_0^T H_t\,dW_t\right)^2$ — the squared integral; since its mean is zero, the expectation of this is its variance
$\int_0^T H_t^2\,dt$ — an ordinary time integral, with no $dW$ in it
:::

Why it works: square the sum. Each cross term $H_{t_i}\Delta W_i \, H_{t_j}\Delta W_j$ with $i < j$ has mean zero, because the later move $\Delta W_j$ is independent of everything else in it. Each squared term has mean $\E[H_{t_i}^2]\,\Delta t$, because $(\Delta W_i)^2$ averages $\Delta t$. Adding up gives $\E\big[\int H_t^2\,dt\big]$.

For example, with $H_t = t$: $\Var\left(\int_0^T t\,dW_t\right) = \int_0^T t^2\,dt = T^3/3$, which is 9 for $T = 3$. The integrand can be random too. With $H_t = e^{W_t}$, since $\E[e^{2W_t}] = e^{2t}$ (the mean of a lognormal, from [Geometric Brownian Motion](#/lesson/gbm)), $\Var\left(\int_0^T e^{W_t}\,dW_t\right) = \int_0^T e^{2t}\,dt = \tfrac12\left(e^{2T} - 1\right)$.

## A surprising example

Compute $\int_0^T W_t\,dW_t$. In ordinary calculus $\int_0^T x\,dx = T^2/2$, so you'd guess $\frac12 W_T^2$. Instead, use the identity $a(b - a) = \frac12(b^2 - a^2) - \frac12(b - a)^2$ on each term:

$$\begin{aligned} &\sum_i W_{t_i}(W_{t_{i+1}} - W_{t_i}) \\ &\quad = \tfrac12 W_T^2 - \tfrac12\sum_i (W_{t_{i+1}} - W_{t_i})^2 \\ &\quad \to \tfrac12 W_T^2 - \tfrac12 T \end{aligned}$$

The first part adds up neatly ("telescopes") to $\frac12 W_T^2$, and the second is half the quadratic variation. So

$$\int_0^T W_t\,dW_t = \tfrac12 W_T^2 - \tfrac12 T$$

The extra $-\frac12 T$ comes from quadratic variation. Sanity check: the left side has mean zero (the martingale property), and indeed $\E[\frac12 W_T^2 - \frac12 T] = \frac12 T - \frac12 T = 0$. The right-endpoint sum, by the difference computed earlier, would give $\frac12 W_T^2 + \frac12 T$ instead.

## Itô versus Stratonovich

Averaging the left and right endpoints of each interval (or using the midpoint) gives the **Stratonovich integral**, written $\int H \circ dW$. It obeys the ordinary rules of calculus: the average of the two sums above telescopes to exactly $\int W \circ dW = \frac12 W_T^2$.

Physicists and engineers sometimes prefer it, because ordinary calculus rules are convenient when modelling physical systems. But it "peeks" half a step into the future, and its integrals aren't martingales. Finance uses Itô.

## Itô processes

The general **Itô process** combines an ordinary time integral and a stochastic integral:

$$\begin{gathered} X_t = X_0 + \int_0^t \mu_s\,ds + \int_0^t \sigma_s\,dW_s, \\ \text{written}\quad dX_t = \mu_t\,dt + \sigma_t\,dW_t \end{gathered}$$

:::symbols
**In words:** a process that drifts at rate $\mu$ and wiggles with intensity $\sigma$, both of which may change over time.
$\mu_t$ — the **drift**: the predictable part of the change per unit of time
$\sigma_t$ — the volatility: how strongly the Brownian noise is scaled
$dX_t = \ldots$ — shorthand for the integral equation on the left; it isn't a derivative, since Brownian paths have none
:::

The $dt$ part has finite variation, and the $dW$ part is a martingale. The quadratic variation of $X$ over $[0, t]$ is $\int_0^t \sigma_s^2\,ds$: only the $dW$ part contributes. For example, $X_t = 0.05t + 0.2W_t$ has quadratic variation $0.2^2 \times 1 = 0.04$ over one year, whatever its drift. That's why realised variance measures volatility and says nothing about the drift ([Trading Volatility](#/lesson/volatility-trading)).

:::reveal Going deeper: representation, local martingales and doubling strategies
- **Martingale representation.** When all randomness comes from one Brownian motion, every square-integrable martingale can be written as $M_0 + \int_0^t H_s\,dW_s$ for some adapted $H$. In finance, apply this to the discounted price of any payoff: $H$ is the hedge, which is why the Black–Scholes market is **complete**.
- **Local martingales.** Without square-integrability, $\int H\,dW$ is only a **local martingale**: a martingale up to a sequence of stopping times. Local martingales can fail to be true martingales; in pricing models, such "strict" local martingales are linked to asset-price bubbles.
- **Doubling strategies.** With unrestricted integrands, you can build a strategy $\int H\,dW$ that is certain to be worth 1 by time $T$, starting from 0, by betting more and more aggressively after losses. That's an arbitrage. It's ruled out by requiring **admissible** strategies, whose wealth is bounded below.
- **Beyond Brownian motion.** Stochastic integrals can be defined against any **semimartingale**, a class that includes jump processes, and the Bichteler–Dellacherie theorem shows semimartingales are exactly the "good integrators" ([Jumps & Lévy Processes](#/lesson/jumps-levy)).
:::

:::callout key Key takeaways
- Trading gains are sums of position × price change; in continuous time they become the stochastic integral $\int \Delta_t\,dS_t$.
- Brownian paths have infinite variation but quadratic variation $T$, so where you evaluate the integrand changes the answer.
- Itô evaluates at the left endpoint: positions are chosen before the move, with no look-ahead.
- Itô integrals of square-integrable adapted integrands are martingales with mean zero, and the Itô isometry turns their variance into an ordinary integral.
- $\int_0^T W_t\,dW_t = \frac12 W_T^2 - \frac12 T$: the extra term comes from quadratic variation.
- An Itô process $dX = \mu\,dt + \sigma\,dW$ has quadratic variation $\int \sigma^2\,dt$, which ignores the drift.
:::

:::quiz
Q: What is $\E\left[\int_0^5 W_t^3\,dW_t\right]$?
= 0 ~ 0
H: A key property: the Itô integral of a well-behaved adapted integrand is a martingale that starts at 0. What is the expected value of such a martingale at any later time?
E: Itô integrals of adapted, square-integrable integrands are martingales starting at 0, so the expectation is 0.

Q: Using the Itô isometry, what is $\Var\left(\int_0^2 3\,dW_t\right)$?
= 18 ~ 0
H: The Itô isometry says $\Var\left(\int_0^T f\,dW_t\right) = \int_0^T f^2\,dt$ when $f$ is a fixed function of time. Here $f = 3$ and $T = 2$.
E: $\int_0^2 3^2\,dt = 18$. (Indeed $\int_0^2 3\,dW_t = 3W_2$, with variance $9 \times 2 = 18$.)

Q: What is $\int_0^T W_t\,dW_t$?
- $\frac12 W_T^2$
+ $\frac12 W_T^2 - \frac12 T$
- $W_T^2 - T$
- $\frac12 T$
H: Ordinary calculus would give $\tfrac12 W_T^2$, but Brownian motion has $(dW_t)^2 = dt$. Expand $d(W_t^2)$ with Itô's lemma, integrate from 0 to $T$, and see which extra term appears.
E: The quadratic variation of $W$ adds the correction $-\frac12 T$.

Q: Why does the Itô integral use the left endpoint of each interval?
+ So the integrand only uses information available before the increment — like choosing a position before the price moves
- Because it gives the same result as any other choice
- To make the integral non-random
H: Think of the integrand as the position you hold and $dW$ as the next price move. Do you choose your position before or after you see the move?
E: Left-endpoint evaluation keeps the integrand adapted, which gives the martingale property and the trading interpretation.

Q: Using the Itô isometry, what is $\Var\left(\int_0^1 W_t\,dW_t\right)$?
H: $\E\left[\int_0^1 W_t^2\,dt\right] = \int_0^1 t\,dt$.
= 0.5
E: $\int_0^1 \E[W_t^2]\,dt = \int_0^1 t\,dt = \tfrac12$.
:::
