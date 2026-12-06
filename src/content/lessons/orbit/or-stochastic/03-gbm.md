---
id: gbm
title: Geometric Brownian Motion
summary: The standard model of stock prices — lognormal, always positive, and the source of the famous σ²/2 correction.
minutes: 28
xp: 65
tags: stochastic processes, gbm, lognormal
requires: brownian-motion, returns
---

Two facts about real stock prices:
1. **They can't go negative.** At worst, a share becomes worthless.
2. **Investors think in percentages.** A \$1 move is huge for a \$10 stock and barely noticeable for a \$1,000 one.

Brownian motion with drift gets both wrong: it can wander below zero, and its moves are the same size in dollars whatever the price. The fix is to make the randomness *multiplicative*, so each move is a percentage of the current price. That's **geometric Brownian motion** (GBM), the stock-price model inside Black–Scholes. You've already met it in the Returns widget and in *Your First Simulations*; this lesson shows where it comes from.

## The model

GBM is defined by a **stochastic differential equation** (SDE): a rule for how a random quantity changes over each tiny step of time.

$$dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$$

:::symbols
**In words:** over each tiny step, the price changes by a steady percentage plus a random percentage.
$S_t$ — the price at time $t$
$dS_t$ — the tiny change in the price over the next instant
$\mu$ — the **drift**: the expected return per year
$dt$ — a tiny step of time, in years
$\sigma$ — the volatility per year
$dW_t$ — a tiny Brownian move: normal, with mean 0 and variance $dt$
:::

Divide both sides by $S_t$ to see the percentage change: $dS_t/S_t = \mu\,dt + \sigma\,dW_t$.

For example, take a \$100 stock with $\mu = 10\%$ and $\sigma = 20\%$, over one trading day ($dt = 1/252$):
- the steady part is $100 \times 0.10/252 \approx$ 4 cents;
- the random part has a standard deviation of $100 \times 0.20 \times \sqrt{1/252} \approx$ \$1.26.

So a typical day is +4 cents on average, give or take \$1.26. A \$1,000 stock with the same $\mu$ and $\sigma$ moves ten times as much in dollars, but exactly the same in percent. That's what "geometric" means.

## The solution

The SDE has an exact solution:

$$S_t = S_0 \exp\!\left(\left(\mu - \tfrac12\sigma^2\right)t + \sigma W_t\right)$$

:::symbols
**In words:** today's price, grown by a normal log return whose typical part is $\mu - \sigma^2/2$ per year.
$S_0$ — today's price
$\exp(x)$ — $e^x$
$\left(\mu - \tfrac12\sigma^2\right)t$ — the typical growth: the drift minus the volatility drag
$\sigma W_t$ — the random part: normal, with mean 0 and variance $\sigma^2 t$
:::

Take logs of both sides: the log price is a Brownian motion with drift,

$$\ln S_t \sim N\!\left(\ln S_0 + \left(\mu - \tfrac12\sigma^2\right)t,\; \sigma^2 t\right)$$

A quantity whose log is normal is called **lognormal**. Lognormal prices are always positive, since $e^{\text{anything}} > 0$, and they're skewed to the right: losses are capped at −100%, but gains are unlimited, so there's a long tail of big winners.

:::callout key Where does the −σ²/2 come from?
The exponential curve bends upwards (it's **convex**), so the average of $e^X$ is bigger than $e$ raised to the average of $X$: $\E[e^X] > e^{\E[X]}$. That's **Jensen's inequality**. For the *average* price to grow at the rate $\mu$, the *typical* path, the median, must grow more slowly: at $\mu - \sigma^2/2$. It's the volatility drag from *Returns: Simple, Log & Compounded*.
:::

:::reveal Going deeper: deriving the solution with dW² = dt
Apply a Taylor expansion to $\ln S$, keeping second-order terms, as the Brownian motion lesson warned you must:
$$d(\ln S) = \frac{dS}{S} - \frac{1}{2}\left(\frac{dS}{S}\right)^2.$$
The first term is $\mu\,dt + \sigma\,dW$. For the second, $(dS/S)^2 = (\mu\,dt + \sigma\,dW)^2$. The terms with $dt^2$ and $dt\,dW$ are vanishingly small, but $\sigma^2 (dW)^2 = \sigma^2\,dt$ survives. So
$$d(\ln S) = \left(\mu - \tfrac12\sigma^2\right)dt + \sigma\,dW.$$
Add this up from 0 to $t$: $\ln S_t = \ln S_0 + (\mu - \tfrac12\sigma^2)t + \sigma W_t$, and taking exponentials gives the solution. This calculation is a special case of **Itô's lemma**, the chain rule of stochastic calculus, which you'll derive properly in Deep Space.
:::

## Mean, median and variance

$$\E[S_t] = S_0 e^{\mu t}, \qquad \text{median}(S_t) = S_0 e^{(\mu - \sigma^2/2)t},$$
$$\Var(S_t) = S_0^2 e^{2\mu t}\left(e^{\sigma^2 t} - 1\right)$$

The **median** is the middle outcome: half the paths end above it and half below. The average grows at $\mu$; the median, at $\mu - \sigma^2/2$.

With high volatility, the median can *fall* even while the average rises.

:::callout example Worked example: most paths lose, the average wins
A stock starts at \$100, with $\mu = 5\%$ and $\sigma = 50\%$.
1. Volatility drag: $\sigma^2/2 = 0.25/2 = 12.5\%$. Median growth: $5\% - 12.5\% = -7.5\%$ a year.
2. After 1 year, the average price is $100e^{0.05} \approx 105.13$ but the median is $100e^{-0.075} \approx 92.77$.
3. After 5 years, the log return is normal with mean $-0.075 \times 5 = -0.375$ and standard deviation $0.5\sqrt5 \approx 1.12$. The chance it's below zero, meaning a loss, is $\Phi(0.375/1.12) \approx 63\%$.

Most paths lose money, while a few spectacular winners carry the average. You see this pattern in venture capital and in the returns of individual stocks.
:::

Check it below: compare the mean and median final prices, and the chance of losing money. Then lower the volatility and watch the gap close.

:::widget gbm
{"mu": 0.05, "sigma": 0.5, "T": 5, "paths": 40}
:::

## Simulating GBM exactly

Most random processes can only be simulated approximately, by taking small steps. The simplest method, the **Euler scheme**, just applies the SDE over a short step $\Delta t$:
$$S_{t+\Delta t} \approx S_t\left(1 + \mu\,\Delta t + \sigma\sqrt{\Delta t}\,Z\right).$$
That introduces **discretisation error**, which only shrinks as the steps get smaller. With big steps and high volatility, Euler can even produce negative prices.

GBM's exact solution avoids all that: you can jump forward by any step size with no error at all.

$$S_{t + \Delta t} = S_t \exp\!\left(\left(\mu - \tfrac12\sigma^2\right)\Delta t + \sigma\sqrt{\Delta t}\,Z\right), \qquad Z \sim N(0, 1)$$

Each step uses a fresh standard normal draw $Z$. This is exactly what the GBM widgets in this app do.

## Strengths and weaknesses

**Strengths:**
- prices stay positive;
- percentage returns over separate periods are independent and identically distributed;
- it's **analytically tractable**: its formulas can be solved exactly with pen and paper, which is what makes the closed-form Black–Scholes price possible.

**Weaknesses:**
- **constant volatility**, where real volatility clusters into calm and stormy spells, and jumps;
- **normal log returns**, where real returns have fat tails, with extreme days far more common than the normal distribution predicts;
- **continuous paths**, where real prices gap on news, such as a surprise earnings announcement.

The Deep Space track adds stochastic volatility and jumps to fix these, but GBM remains the baseline everyone starts from.

:::callout key Key takeaways
- GBM: $dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$. Moves are percentages of the price, so prices stay positive.
- Solution: $S_t = S_0\exp((\mu - \sigma^2/2)t + \sigma W_t)$. Log prices are normal, so prices are lognormal.
- The average grows at $\mu$, the median at $\mu - \sigma^2/2$. With high volatility, most paths can lose money while the average rises.
- GBM can be simulated exactly in steps of any size.
- It misses fat tails, volatility clustering and jumps.
:::

:::quiz
Q: Under GBM with $S_0 = 100$, $\mu = 10\%$ and $\sigma = 20\%$, what is the expected price after 1 year? (2 decimals)
= 100*e^0.1 ~ 0.01
H: Under GBM, the expected price grows at the drift: $\E[S_T] = S_0\,e^{\mu T}$.
E: $\E[S_1] = 100e^{0.1} \approx 110.52$.

Q: With the same parameters, what is the median price after 1 year? (2 decimals)
= 100*e^0.08 ~ 0.01
H: The median of a GBM price is $S_0\,e^{(\mu - \sigma^2/2)T}$. Here $\sigma^2/2 = 0.02$.
E: Median $= 100e^{(0.1 - 0.02)} = 100e^{0.08} \approx 108.33$.

Q: What is the standard deviation of $\ln(S_T/S_0)$ when $\sigma = 30\%$ and $T = 4$ years?
= 0.6
H: Under GBM, $\ln(S_T/S_0)$ is normal with standard deviation $\sigma\sqrt{T}$.
E: $\sigma\sqrt T = 0.3 \times 2 = 0.6$.

Q: For which volatility does a GBM with $\mu = 8\%$ have a median growth rate of exactly zero? (decimal)
= 0.4 ~ 0.001
H: The median grows at $\mu - \sigma^2/2$. Set that to zero and solve for $\sigma$.
E: Median growth is zero when $\mu = \sigma^2/2$, i.e. $\sigma = \sqrt{0.16} = 0.4$.

Q: Which real-world feature does GBM fail to capture? (Select all that apply.)
+ Fat-tailed daily returns
+ Volatility clustering
- Prices staying positive
+ Sudden jumps on news
H: GBM assumes a constant volatility, normal log returns and smooth, continuous paths. Which real-world features break those assumptions?
E: GBM keeps prices positive but assumes constant volatility, normal log returns and continuous paths.
:::
