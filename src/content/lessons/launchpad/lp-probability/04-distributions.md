---
id: distributions
title: The Distribution Zoo
summary: Bernoulli to Student-t — the distributions quants use daily and where each one shows up in markets.
minutes: 18
xp: 55
tags: probability, distributions, fat tails
---

Most modelling starts by choosing a distribution. Learn the shapes, the means and variances, and the stories behind them — then you can pick the right tool instantly.

## Discrete distributions

| Distribution | Story | Mean | Variance |
|---|---|---|---|
| Bernoulli$(p)$ | One trial: success with probability $p$ | $p$ | $p(1-p)$ |
| Binomial$(n, p)$ | Number of successes in $n$ independent trials | $np$ | $np(1-p)$ |
| Geometric$(p)$ | Number of trials until the first success | $1/p$ | $(1-p)/p^2$ |
| Poisson$(\lambda)$ | Count of rare events in a fixed window | $\lambda$ | $\lambda$ |

The **Poisson** distribution, $P(K = k) = e^{-\lambda}\lambda^k/k!$, models counts of rare, independent events: defaults in a large loan portfolio, trades arriving in a second, jumps in a price. It is the limit of a Binomial with large $n$, small $p$ and $np = \lambda$.

## Continuous distributions

**Uniform** on $[a, b]$: density $1/(b-a)$, mean $\frac{a+b}{2}$, variance $\frac{(b-a)^2}{12}$. It's the raw material of simulation — every random number generator starts here.

**Exponential**$(\lambda)$: density $\lambda e^{-\lambda x}$ for $x \ge 0$, mean $1/\lambda$. Waiting times between Poisson events are exponential, and it is **memoryless**: having waited 5 minutes doesn't change the distribution of the remaining wait.

**Normal** $N(\mu, \sigma^2)$: the bell curve,
$$f(x) = \frac{1}{\sigma\sqrt{2\pi}}\exp\!\left(-\frac{(x-\mu)^2}{2\sigma^2}\right).$$
Sums of many small independent effects are approximately normal (the Central Limit Theorem). Remember: about 68% of mass lies within $1\sigma$, 95% within $1.96\sigma$, and 99.7% within $3\sigma$.

**Lognormal**: if $\ln X \sim N(\mu, \sigma^2)$ then $X$ is lognormal, with
$$\E[X] = e^{\mu + \sigma^2/2}, \qquad \text{median}(X) = e^{\mu}.$$
Stock prices in the Black–Scholes world are lognormal: they can't go negative, and the mean exceeds the median because of the long right tail.

**Student-t** with $\nu$ degrees of freedom: bell-shaped but with **fat tails**. For small $\nu$ (3–5) it fits daily stock returns much better than the normal. As $\nu \to \infty$ it becomes normal.

:::widget distributions
{"dist": "student"}
:::

## Fat tails: why the normal lies

Under a normal model, a daily move of 5 standard deviations should happen about once every 7,000 years. In real markets such moves happen every few years. On 19 October 1987 the US stock market fell about 20% in a single day — more than 20 standard deviations by normal-model standards.

:::callout warning Model risk
Using a normal distribution for returns makes extreme losses look nearly impossible. Risk models built on that assumption fail precisely when they matter. Fat-tailed distributions, stress tests and expected shortfall exist because of this.
:::

**Excess kurtosis** measures tail heaviness: zero for the normal, $6/(\nu - 4)$ for a Student-t with $\nu > 4$. Daily equity index returns typically show excess kurtosis well above zero.

## Choosing a distribution

- Counting successes in fixed trials → **Binomial**.
- Counting rare events in time → **Poisson**; time between them → **Exponential**.
- Sums/averages of many independent pieces → **Normal**.
- Positive quantities that grow multiplicatively (prices) → **Lognormal**.
- Returns with occasional extreme moves → **Student-t** (or mixtures, jumps, GARCH).

:::quiz
Q: A desk sees on average 3 large trades per hour, arriving independently. Under a Poisson model, what is the probability of exactly zero large trades in the next hour?
= e^-3
E: $P(K = 0) = e^{-\lambda} = e^{-3} \approx 0.0498$.

Q: You roll a die until you get a six. What is the expected number of rolls?
= 6 ~ 0
E: Geometric with $p = 1/6$: mean $1/p = 6$.

Q: $X$ is lognormal with $\ln X \sim N(0, 0.25)$, so $\sigma = 0.5$. Which is larger?
+ The mean of $X$
- The median of $X$
- They are equal
E: Mean $= e^{0 + 0.25/2} = e^{0.125} \approx 1.133$ while the median is $e^0 = 1$. Right skew pulls the mean above the median.

Q: Approximately what fraction of a normal distribution lies more than $1.96$ standard deviations from the mean?
= 0.05 ~ 0.002
E: About 95% lies within $\pm 1.96\sigma$, so about 5% lies outside.

Q: Which distribution is memoryless?
- Normal
+ Exponential
- Lognormal
- Uniform
E: For the exponential, $P(T > s + t \mid T > s) = P(T > t)$: the past wait tells you nothing about the remaining wait.

Q: Why is the Student-t often preferred to the normal for daily returns?
- It is easier to simulate
+ It has fatter tails, matching the frequency of extreme moves
- It is always skewed
- It has no variance
E: Real returns have far more extreme days than a normal predicts; a t-distribution with few degrees of freedom captures this.
:::
