---
id: gbm
title: Geometric Brownian Motion
summary: The standard model of stock prices — lognormal, always positive, and the source of the famous σ²/2 correction.
minutes: 20
xp: 65
tags: stochastic processes, gbm, lognormal
---

Prices can't go negative, and investors care about percentage moves rather than dollar moves. Both facts point to a multiplicative model: **geometric Brownian motion (GBM)**, the stock-price model inside Black–Scholes.

## The model

GBM is defined by the stochastic differential equation
$$dS_t = \mu S_t\,dt + \sigma S_t\,dW_t.$$

Read it as: over a short interval, the **percentage** change $dS_t/S_t$ has a deterministic part $\mu\,dt$ (drift) and a random part $\sigma\,dW_t$ (volatility times a Brownian increment).

## The solution

Using Itô's lemma (which you'll derive in Deep Space), the solution is
$$S_t = S_0 \exp\!\left(\left(\mu - \tfrac12\sigma^2\right)t + \sigma W_t\right).$$

So the log price is a Brownian motion with drift:
$$\ln S_t \sim N\!\left(\ln S_0 + \left(\mu - \tfrac12\sigma^2\right)t,\; \sigma^2 t\right),$$
and $S_t$ is **lognormal**.

:::callout key Where does the −σ²/2 come from?
The exponential is convex, so by Jensen's inequality $\E[e^X] > e^{\E[X]}$. For the *mean* price to grow at rate $\mu$, the *median* (and the typical log path) must grow more slowly, at $\mu - \sigma^2/2$. It's the same volatility drag you met with arithmetic vs. geometric returns.
:::

## Moments of GBM

$$\E[S_t] = S_0 e^{\mu t}, \qquad \text{median}(S_t) = S_0 e^{(\mu - \sigma^2/2)t},$$
$$\Var(S_t) = S_0^2 e^{2\mu t}\left(e^{\sigma^2 t} - 1\right).$$

With high volatility the median can *fall* even when the mean rises: with $\mu = 5\%$ and $\sigma = 50\%$, the median grows at $5\% - 12.5\% = -7.5\%$ per year. Most paths lose money while a few spectacular winners carry the average — a pattern you see in venture capital and in individual stock returns.

:::widget gbm
{"mu": 0.05, "sigma": 0.5, "T": 5, "paths": 40}
:::

## Simulating GBM exactly

Because the solution is explicit, you can simulate it without discretisation error:
$$S_{t + \Delta t} = S_t \exp\!\left(\left(\mu - \tfrac12\sigma^2\right)\Delta t + \sigma\sqrt{\Delta t}\,Z\right), \qquad Z \sim N(0, 1).$$

## Strengths and weaknesses

**Strengths:** positive prices, percentage returns that are independent and identically distributed, analytic tractability, and the closed-form Black–Scholes price.

**Weaknesses:** constant volatility (real volatility clusters and jumps), normal log returns (real returns have fat tails), continuous paths (real prices gap on news). The Deep Space track adds stochastic volatility and jumps to fix these — but GBM remains the baseline everyone starts from.

:::quiz
Q: Under GBM with $S_0 = 100$, $\mu = 10\%$ and $\sigma = 20\%$, what is the expected price after 1 year? (2 decimals)
= 100*e^0.1 ~ 0.01
E: $\E[S_1] = 100e^{0.1} \approx 110.52$.

Q: With the same parameters, what is the median price after 1 year? (2 decimals)
= 100*e^0.08 ~ 0.01
E: Median $= 100e^{(0.1 - 0.02)} = 100e^{0.08} \approx 108.33$.

Q: What is the standard deviation of $\ln(S_T/S_0)$ when $\sigma = 30\%$ and $T = 4$ years?
= 0.6
E: $\sigma\sqrt T = 0.3 \times 2 = 0.6$.

Q: For which volatility does a GBM with $\mu = 8\%$ have a median growth rate of exactly zero? (decimal)
= 0.4 ~ 0.001
E: Median growth is zero when $\mu = \sigma^2/2$, i.e. $\sigma = \sqrt{0.16} = 0.4$.

Q: Which real-world feature does GBM fail to capture? (Select all that apply.)
+ Fat-tailed daily returns
+ Volatility clustering
- Prices staying positive
+ Sudden jumps on news
E: GBM keeps prices positive but assumes constant volatility, normal log returns and continuous paths.
:::
