---
id: lln-clt
title: Law of Large Numbers & the CLT
summary: Why averages settle down, why the bell curve is everywhere, and the square-root law that governs all of statistics.
minutes: 16
xp: 55
tags: probability, statistics, clt
---

Two theorems turn probability into something you can rely on. The **Law of Large Numbers** says averages converge to expectations. The **Central Limit Theorem** says *how* they fluctuate on the way — and the answer is always a bell curve.

## The Law of Large Numbers

Let $X_1, X_2, \dots$ be independent with the same distribution and mean $\mu$. The sample mean
$$\bar X_n = \frac{1}{n}\sum_{i=1}^n X_i$$
converges to $\mu$ as $n \to \infty$.

This is why casinos always win in the long run, why insurers can price policies, and why a small trading edge applied thousands of times becomes a reliable profit. Watch it happen:

:::widget coin-flips
{"p": 0.5, "n": 2000, "paths": 5}
:::

:::callout warning The gambler's fallacy
The LLN does **not** say that after ten heads, tails is "due". Coins have no memory. The average converges because the early streak gets *diluted* by thousands of future flips — not because the future compensates.
:::

## How fast? The square-root law

The variance of the sample mean is
$$\Var(\bar X_n) = \frac{\sigma^2}{n}, \qquad \text{so}\qquad \sigma(\bar X_n) = \frac{\sigma}{\sqrt n}.$$

This **standard error** shrinks like $1/\sqrt{n}$. To halve the error you need four times the data; to get one more decimal digit you need a hundred times more. You'll meet this law again in Monte Carlo pricing, in estimating Sharpe ratios, and in every confidence interval.

## The Central Limit Theorem

For i.i.d. variables with finite variance $\sigma^2$,
$$\frac{\bar X_n - \mu}{\sigma/\sqrt{n}} \;\xrightarrow{d}\; N(0, 1).$$

In words: **the average of many independent draws is approximately normal, whatever the original distribution looked like.** Try it with skewed and lumpy distributions:

:::widget clt
{"dist": "exponential", "n": 5}
:::

:::callout key Key idea
The CLT explains why normal distributions appear everywhere — measurement errors, polling, aggregated returns — and why statistics can say anything useful about an unknown distribution from its averages alone.
:::

## What the CLT does *not* promise

- **Finite variance is required.** Very fat-tailed distributions (like a Cauchy, or a Student-t with $\nu \le 2$) break it.
- **Independence matters.** Strongly dependent observations converge much more slowly.
- **Tails converge last.** The centre of the distribution looks normal quickly; the extreme tails can stay far from normal for a long time — exactly where risk lives.

:::callout example Worked example: a casino's edge
A roulette bet on red wins with probability $18/37$ (European wheel) and pays 1:1. The casino's profit per \$1 bet has mean $\mu = \frac{19}{37} - \frac{18}{37} = \frac{1}{37} \approx 0.027$ and standard deviation $\approx 1$. Over a million bets the casino expects \$27,000 with a standard error of $\sqrt{10^6} \times 1 = 1000$ dollars. The chance it loses money is $P(Z < -27)$ — effectively zero.
:::

:::quiz
Q: The standard error of a sample mean is 2% with 100 observations. Roughly how many observations give a standard error of 1%?
= 400 ~ 0
E: Standard error scales with $1/\sqrt{n}$, so halving it requires $4\times$ the data: 400.

Q: A fair coin has landed heads 8 times in a row. The probability the next flip is heads is…
- Less than 1/2, because tails is due
+ Exactly 1/2
- More than 1/2, because the coin is hot
E: Flips are independent. The LLN works by dilution, not compensation.

Q: Daily returns have standard deviation 1%. Assuming independence, what is the standard deviation of the average daily return over 25 days (in %)?
= 0.2 ~ 0.001
E: $1\% / \sqrt{25} = 0.2\%$.

Q: The CLT can fail for sample means when…
+ The distribution has infinite variance
- The distribution is skewed
- The distribution is discrete
- The sample size is large
E: Skewed and discrete distributions are fine; infinite variance breaks the theorem.

Q: You average 50 i.i.d. uniform$(0, 1)$ draws. What is the standard deviation of the average? (3 decimal places)
= sqrt(1/12)/sqrt(50) ~ 0.5%
E: $\sigma = \sqrt{1/12} \approx 0.2887$, divided by $\sqrt{50} \approx 7.071$ gives about $0.0408$.
:::
