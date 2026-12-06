---
id: lln-clt
title: Law of Large Numbers & the CLT
summary: Why averages settle down, why the bell curve is everywhere, and the square-root law that governs all of statistics.
minutes: 21
xp: 55
tags: probability, statistics, clt
requires: random-variables, distributions
---

Flip a coin 10 times and you might easily get 7 heads: 70%. Flip it 10,000 times and you'll almost certainly get very close to 50%. Averages settle down as you collect more data, and they do so in a remarkably predictable way.

Two theorems make this precise, and together they turn probability into something you can rely on:

- The **Law of Large Numbers** (LLN) says the average of many independent tries gets closer and closer to the true expected value.
- The **Central Limit Theorem** (CLT) says *how* the average wobbles on its way there: the wobble follows a bell curve, and it shrinks in a precise way as you add data.

## The Law of Large Numbers

Suppose you repeat the same random experiment again and again, independently: $X_1$ is the first result, $X_2$ the second, and so on. Statisticians call this **i.i.d.**: *independent and identically distributed*, meaning each try follows the same distribution and none affects the others. Call the true mean $\mu$.

The average of the first $n$ results is the **sample mean**:

$$\bar X_n = \frac{1}{n}\sum_{i=1}^n X_i$$

:::symbols
**In words:** add up the first $n$ results and divide by $n$.
$\bar X_n$ — "X bar n": the average of the first $n$ results; it's random, because the results are
$X_i$ — the result of try number $i$
$\mu$ — the true expected value of each try, which the average closes in on
:::

The Law of Large Numbers says that $\bar X_n$ gets closer and closer to $\mu$ as $n$ grows.

This is why casinos always win in the long run, why insurers can set prices for policies, and why a small trading edge applied thousands of times turns into a reliable profit. Watch it happen: each line below is one run of coin flips, tracking the running share of heads. Early on the lines swing wildly; later they all hug 0.5.

:::widget coin-flips
{"p": 0.5, "n": 2000, "paths": 5}
:::

:::callout warning The gambler's fallacy
The LLN does **not** say that after ten heads in a row, tails is "due". Coins have no memory: the next flip is still 50/50. The average settles down because the early streak gets *diluted*, not because the future makes up for it.

Suppose the first 10 flips are all heads. The next 990 flips will give about 495 heads, so after 1,000 flips the share is about $(10 + 495)/1000 = 50.5\%$. The streak is still there; it just matters less and less.
:::

## How fast? The square-root law

How close to $\mu$ is the average after $n$ tries? Use the variance rules from *Random Variables & Expectation*:

1. The tries are independent, so the variance of their sum is the sum of their variances: $n\sigma^2$, where $\sigma^2$ is the variance of one try.
2. The average is the sum multiplied by $\tfrac1n$, and multiplying by a number multiplies the variance by its square: $\tfrac{1}{n^2} \times n\sigma^2 = \tfrac{\sigma^2}{n}$.

$$\Var(\bar X_n) = \frac{\sigma^2}{n}, \qquad \text{so}\qquad \sigma(\bar X_n) = \frac{\sigma}{\sqrt n}$$

:::symbols
**In words:** the typical error of an average is the spread of one try divided by the square root of the number of tries.
$\sigma$ — the standard deviation of a single try
$n$ — the number of tries
$\sigma / \sqrt{n}$ — the **standard error**: the typical distance between the average and the truth
:::

The standard error shrinks like $1/\sqrt{n}$, which is slow. To halve the error you need four times as much data. To gain one more decimal place of accuracy you need a hundred times as much. You'll meet this law again in Monte Carlo pricing, in estimating Sharpe ratios, and in every confidence interval.

:::callout example Worked example: is this stock's average return even positive?
A stock's daily returns have a standard deviation of about 1%, and you have one year of data: 252 trading days.
1. Standard error of the average daily return: $1\% / \sqrt{252} \approx 1\% / 15.9 \approx 0.063\%$.
2. A typical true average daily return for a stock is around 0.04%.
3. The error (0.063%) is bigger than the thing you're measuring (0.04%). A year of data can't even tell you reliably whether the average is positive.

That's why quants are deeply suspicious of anyone claiming to know a stock's expected return from a few years of prices.
:::

## The Central Limit Theorem

The square-root law tells you how *big* the wobble of an average is. The CLT tells you its *shape*: whatever the distribution of a single try (lopsided, lumpy, anything with a finite variance), the average of many tries is approximately normal.

$$\frac{\bar X_n - \mu}{\sigma/\sqrt{n}} \;\xrightarrow{d}\; N(0, 1)$$

:::symbols
**In words:** measure the average's miss in units of standard error; as $n$ grows, that number behaves more and more like a standard normal bell curve.
$\bar X_n - \mu$ — how far the average misses the truth
$\sigma / \sqrt n$ — the standard error, used as the unit of measurement
$\xrightarrow{d}$ — "its distribution gets closer and closer to"
$N(0, 1)$ — the standard normal distribution: the bell curve with mean 0 and standard deviation 1
:::

In words: **the average of many independent draws is approximately normal, whatever the original distribution looked like.** Try it below with a very lopsided distribution. One draw is nothing like a bell curve; average a handful and the bell already appears.

:::widget clt
{"dist": "exponential", "n": 5}
:::

:::callout key Key idea
The CLT explains why normal distributions appear everywhere (measurement errors, opinion polls, returns added up over many days) and why statistics can say useful things about an unknown distribution from its averages alone.
:::

## What the CLT does *not* promise

- **The variance must be finite.** Some extremely fat-tailed distributions, like a Student-t with $\nu \le 2$, have no finite variance, and their averages never settle into a bell curve.
- **Independence matters.** When each observation depends on the last (as returns can during a crisis), averages converge much more slowly.
- **The tails converge last.** The middle of the distribution looks normal quickly; the extreme tails can stay far from normal for a long time. Unfortunately, the tails are exactly where risk lives.

:::callout example Worked example: a casino's edge
A roulette bet on red wins with probability $18/37$ on a European wheel and pays even money: win \$1 or lose \$1.
1. The casino wins your dollar with probability $19/37$ and pays out with probability $18/37$, so its average profit per \$1 bet is $\mu = \frac{19}{37} - \frac{18}{37} = \frac{1}{37} \approx 0.027$ dollars.
2. Each bet's result is +1 or −1, so its standard deviation is about 1.
3. Over a million bets, the expected profit is about $10^6 \times 0.027 = 27{,}000$ dollars, and the standard deviation of the total is $\sqrt{10^6} \times 1 = 1{,}000$ dollars.
4. Losing money would mean landing 27 standard deviations below the mean. By the CLT, the chance is effectively zero.
:::

:::callout key Key takeaways
- The Law of Large Numbers: the average of many i.i.d. tries settles on the true mean. Early streaks are diluted, never "corrected".
- The standard error of an average is $\sigma/\sqrt{n}$: four times the data halves the error.
- The Central Limit Theorem: averages are approximately normal, whatever the original distribution, as long as the variance is finite.
- Watch the fine print: fat tails, dependence and extreme events all slow the convergence.
:::

:::quiz
Q: The standard error of a sample mean is 2% with 100 observations. Roughly how many observations give a standard error of 1%?
= 400 ~ 0
H: The standard error of a mean shrinks like $1/\sqrt{n}$. To halve it, $\sqrt{n}$ must double. What happens to $n$?
E: Standard error scales with $1/\sqrt{n}$, so halving it requires $4\times$ the data: 400.

Q: A fair coin has landed heads 8 times in a row. The probability the next flip is heads is…
- Less than 1/2, because tails is due
+ Exactly 1/2
- More than 1/2, because the coin is hot
H: Does a coin remember what it did before? Each flip is independent of all the earlier ones.
E: Flips are independent. The LLN works by dilution, not compensation.

Q: Daily returns have standard deviation 1%. Assuming independence, what is the standard deviation of the average daily return over 25 days (in %)?
= 0.2 ~ 0.001
H: The standard deviation of an average of $n$ independent values is $\sigma/\sqrt{n}$.
E: $1\% / \sqrt{25} = 0.2\%$.

Q: The CLT can fail for sample means when…
+ The distribution has infinite variance
- The distribution is skewed
- The distribution is discrete
- The sample size is large
H: The CLT needs one key ingredient: each value must have a finite variance. Which option takes that away?
E: Skewed and discrete distributions are fine; infinite variance breaks the theorem.

Q: You average 50 i.i.d. uniform$(0, 1)$ draws. What is the standard deviation of the average? (3 decimal places)
= sqrt(1/12)/sqrt(50) ~ 0.5%
H: A uniform$(0, 1)$ draw has variance $\tfrac{1}{12}$. The standard deviation of an average of $n$ independent draws is $\sigma/\sqrt{n}$.
E: $\sigma = \sqrt{1/12} \approx 0.2887$, divided by $\sqrt{50} \approx 7.071$ gives about $0.0408$.
:::
