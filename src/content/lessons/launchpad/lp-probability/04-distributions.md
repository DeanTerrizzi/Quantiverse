---
id: distributions
title: The Distribution Zoo
summary: Bernoulli to Student-t — the distributions quants use daily and where each one shows up in markets.
minutes: 24
xp: 55
tags: probability, distributions, fat tails
requires: random-variables
---

A **probability distribution** is the full description of a random variable: every value it can take, and how likely each one is. Different situations produce distributions with recognisable shapes. Counting heads in coin flips always gives one shape; waiting for the next trade to arrive gives another.

Most modelling starts by choosing a distribution, so it pays to know the common ones: their shape, their mean and variance, and the kind of situation each one describes. Then you can pick the right tool almost instantly.

## Discrete distributions: counting things

Each of these is named after the situation it describes. The letters in brackets are its **parameters**: the settings that pin down one particular member of the family.

**Bernoulli$(p)$.** A single yes/no trial that succeeds with probability $p$: one coin flip, one trade that wins or loses. It equals 1 with probability $p$ and 0 otherwise.

**Binomial$(n, p)$.** The number of successes in $n$ independent Bernoulli trials, each with the same chance $p$: heads in 10 flips, winning trades out of 100. The chance of exactly $k$ successes is

$$P(K = k) = \binom{n}{k} p^k (1-p)^{n-k}$$

:::symbols
**In words:** pick which $k$ of the $n$ trials succeed, times the chance those $k$ succeed, times the chance the other $n - k$ fail.
$\binom{n}{k}$ — the number of ways to choose which $k$ trials are the successes
$p^k$ — the chance that those $k$ trials all succeed
$(1-p)^{n-k}$ — the chance that the remaining $n - k$ trials all fail
:::

With $n = 5$ fair coin flips and $k = 3$: $\binom53 \times 0.5^3 \times 0.5^2 = 10/32 = 0.3125$, the same answer you counted in *Probability & Counting*.

**Geometric$(p)$.** The number of trials up to and including the first success. If each trade has a 20% chance of hitting its target, you wait $1/0.2 = 5$ trades on average.

**Poisson$(\lambda)$.** The number of rare, independent events in a fixed window of time: defaults in a large loan book this year, trades arriving in the next second, sudden price jumps. Its single parameter $\lambda$ (lambda) is the average count. The chance of exactly $k$ events is

$$P(K = k) = \frac{e^{-\lambda}\lambda^k}{k!}$$

:::symbols
**In words:** the chance of seeing exactly $k$ events when you expect $\lambda$ of them on average.
$\lambda$ — the average number of events in the window
$k$ — the number of events you're asking about: 0, 1, 2, …
$k!$ — $k$ factorial
:::

If a loan book averages 2 defaults a year, the chance of a year with none is $e^{-2} \approx 0.135$. The Poisson is what a Binomial becomes when $n$ is huge, $p$ is tiny and the average $np = \lambda$ stays fixed: many loans, each very unlikely to default.

Here's a summary to come back to:

| Distribution | Story | Mean | Variance |
|---|---|---|---|
| Bernoulli$(p)$ | One trial: success with probability $p$ | $p$ | $p(1-p)$ |
| Binomial$(n, p)$ | Number of successes in $n$ independent trials | $np$ | $np(1-p)$ |
| Geometric$(p)$ | Number of trials until the first success | $1/p$ | $(1-p)/p^2$ |
| Poisson$(\lambda)$ | Count of rare events in a fixed window | $\lambda$ | $\lambda$ |

## Continuous distributions: measuring things

A continuous random variable can take any value in a range, so the chance of hitting one exact value is zero. Instead it has a **probability density function** (PDF): the chance of landing in a range is the area under the density curve over that range.

**Uniform distribution** on $[a, b]$: every value in the range is equally likely, so the density is flat at height $1/(b-a)$. Its mean is the midpoint $\frac{a+b}{2}$, and its variance is $\frac{(b-a)^2}{12}$. It's the raw material of simulation: every random number generator starts by producing uniform numbers between 0 and 1.

**Exponential distribution** with rate $\lambda$: the waiting time until the next event, when events arrive at an average rate of $\lambda$ per unit of time. Its density is $\lambda e^{-\lambda x}$ for $x \ge 0$, and its mean is $1/\lambda$. If trades arrive at 3 per second on average, the average wait for the next one is $\tfrac13$ of a second. It's **memoryless**: having already waited 5 minutes for a bus that arrives this way doesn't change how much longer you'll probably wait.

**Normal distribution** $N(\mu, \sigma^2)$: the famous bell curve, centred on its mean $\mu$, with standard deviation $\sigma$ setting its width.

$$f(x) = \frac{1}{\sigma\sqrt{2\pi}}\exp\!\left(-\frac{(x-\mu)^2}{2\sigma^2}\right)$$

:::symbols
**In words:** the bell curve is highest at the mean $\mu$ and falls away quickly the further $x$ is from it, measured in standard deviations.
$\mu$ — the mean: the centre of the bell
$\sigma$ — the standard deviation: how wide the bell is
$\frac{(x-\mu)^2}{2\sigma^2}$ — how far $x$ is from the centre, in squared standard deviations; the bigger it is, the lower the curve
$\frac{1}{\sigma\sqrt{2\pi}}$ — a scaling number that makes the total area exactly 1
:::

Sums and averages of many small, independent effects come out approximately normal; that's the **Central Limit Theorem**, two lessons from now. You don't need to memorise the formula, but do remember the **68–95–99.7 rule**: about 68% of outcomes land within one standard deviation of the mean, 95% within 1.96 (roughly two), and 99.7% within three.

:::callout example Worked example: a typical day
Suppose daily returns are normal with mean 0 and standard deviation 1%.
1. About 68% of days, the return is between −1% and +1%.
2. About 95% of days, it's between −1.96% and +1.96%.
3. A day beyond ±3% should happen only about 3 times in 1,000 days, roughly once a year.
:::

To compare values from different normal distributions, convert them to **z-scores**: how many standard deviations a value lies from its mean, $z = (x - \mu)/\sigma$. A return of −3% when $\mu = 0$ and $\sigma = 1\%$ has $z = -3$: a "three-sigma" day. After this conversion every normal becomes the **standard normal** $N(0, 1)$.

**Lognormal distribution.** A quantity is lognormal if its *logarithm* is normal: if $\ln X \sim N(\mu, \sigma^2)$. Recall that growth multiplies and logs turn multiplying into adding. A price is the product of many small daily growth factors, so its log is a sum of many small pieces, which (by the Central Limit Theorem) is roughly normal. That makes the price itself roughly lognormal. A lognormal number can never be negative, and it has a long right tail: occasional very large values.

$$\E[X] = e^{\mu + \sigma^2/2}, \qquad \text{median}(X) = e^{\mu}$$

:::symbols
**In words:** the middle value is $e^\mu$, but the average is higher, pulled up by the long right tail.
$\mu$, $\sigma$ — the mean and standard deviation of $\ln X$, not of $X$ itself
$\text{median}$ — the middle value: half of outcomes are below it, half above
:::

With $\mu = 0$ and $\sigma = 1$, the median is $e^0 = 1$ but the mean is $e^{0.5} \approx 1.65$. Stock prices in the Black–Scholes model are lognormal.

**Student-t distribution** with $\nu$ (nu) **degrees of freedom**: bell-shaped like the normal, but with **fat tails**, which means extreme values are much more likely. Think of $\nu$ as a dial for how fat the tails are: small values such as 3 to 5 give very fat tails, which fit daily stock returns far better than the normal does. As $\nu$ grows towards infinity, it turns into the normal.

Compare the shapes yourself. Switch between the normal and the Student-t, and watch the tails.

:::widget distributions
{"dist": "student"}
:::

## Fat tails: why the normal lies

Under a normal model with realistic volatility, a daily stock-market move of 5 standard deviations should happen about once every 7,000 years. In real markets such moves happen every few years. On 19 October 1987 the US stock market fell about 20% in a single day: more than 20 standard deviations by normal-model standards, something that should essentially never happen in the life of the universe.

:::callout warning Model risk
A normal distribution for returns makes extreme losses look nearly impossible. Risk models built on that assumption fail precisely when they matter. Fat-tailed distributions, stress tests and expected shortfall all exist because of this.
:::

Tail heaviness is measured by **kurtosis**, and quants usually quote **excess kurtosis**: kurtosis minus 3, the normal distribution's value, so the normal scores zero. A Student-t with $\nu > 4$ has excess kurtosis $6/(\nu - 4)$, so $\nu = 5$ gives 6. Daily stock index returns typically show excess kurtosis well above zero.

## Choosing a distribution

- Counting successes in a fixed number of trials → **Binomial**.
- Counting rare events over time → **Poisson**. The time between them → **Exponential**.
- Sums or averages of many independent pieces → **Normal**.
- Positive quantities that grow by multiplying, like prices → **Lognormal**.
- Returns with occasional extreme moves → **Student-t** (or mixtures, jump models and GARCH, later in the course).

:::callout key Key takeaways
- A distribution lists every possible value and its likelihood; parameters pick one member of a family.
- Binomial counts successes, Poisson counts rare events, the exponential measures the wait between them.
- The normal is the bell curve: 68% within $1\sigma$, 95% within about $2\sigma$, 99.7% within $3\sigma$. A z-score counts standard deviations from the mean.
- Prices are roughly lognormal: never negative, mean above median.
- Real returns have fat tails. Trusting the normal for extreme losses is a classic, expensive mistake.
:::

:::quiz
Q: A desk sees on average 3 large trades per hour, arriving independently. Under a Poisson model, what is the probability of exactly zero large trades in the next hour?
= e^-3
H: For a Poisson count with average $\lambda$, $P(K = k) = e^{-\lambda}\lambda^k/k!$. With $k = 0$, most of that formula becomes 1.
E: $P(K = 0) = e^{-\lambda} = e^{-3} \approx 0.0498$.

Q: You roll a die until you get a six. What is the expected number of rolls?
= 6 ~ 0
H: The number of tries until the first success is geometric. If each try succeeds with probability $p$, you expect $1/p$ tries.
E: Geometric with $p = 1/6$: mean $1/p = 6$.

Q: $X$ is lognormal with $\ln X \sim N(0, 0.25)$, so $\sigma = 0.5$. Which is larger?
+ The mean of $X$
- The median of $X$
- They are equal
H: For a lognormal, the median is $e^{\mu}$ and the mean is $e^{\mu + \sigma^2/2}$. Compare them with $\mu = 0$ and $\sigma^2 = 0.25$.
E: Mean $= e^{0 + 0.25/2} = e^{0.125} \approx 1.133$ while the median is $e^0 = 1$. Right skew pulls the mean above the median.

Q: Approximately what fraction of a normal distribution lies more than $1.96$ standard deviations from the mean?
= 0.05 ~ 0.002
H: $\pm 1.96$ standard deviations is the classic 95% range of a normal distribution. What fraction is left outside it?
E: About 95% lies within $\pm 1.96\sigma$, so about 5% lies outside.

Q: Which distribution is memoryless?
- Normal
+ Exponential
- Lognormal
- Uniform
H: Memoryless means that however long you have already waited, the remaining wait looks like a fresh one. Which distribution models waiting times between random events?
E: For the exponential, $P(T > s + t \mid T > s) = P(T > t)$: the past wait tells you nothing about the remaining wait.

Q: Why is the Student-t often preferred to the normal for daily returns?
- It is easier to simulate
+ It has fatter tails, matching the frequency of extreme moves
- It is always skewed
- It has no variance
H: Compare how often real markets have huge moves (crashes and spikes) with how often a normal distribution says they should happen.
E: Real returns have far more extreme days than a normal predicts; a t-distribution with few degrees of freedom captures this.
:::
