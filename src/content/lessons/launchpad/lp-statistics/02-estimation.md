---
id: estimation
title: Estimation & Confidence Intervals
summary: Estimators, bias, standard errors and confidence intervals — and why expected returns are so hard to estimate.
minutes: 23
xp: 55
tags: statistics, estimation, confidence intervals
requires: descriptive-stats, lln-clt
---

We never get to see the true expected return, volatility or correlation of an investment. We only see a limited, noisy sample of past data. An opinion poll has the same problem: it asks 1,000 people and tries to say something about millions.

**Estimation** is the craft of turning a sample into a best guess about the true value, *and saying how wrong that guess might be*. The second half is what separates a quant from someone with a spreadsheet.

## Estimators and how to judge them

The true, unknown number you're after is called a **parameter**, often written $\theta$ (theta). An **estimator** is a recipe that turns data into a guess at it, written with a hat: $\hat\theta$. For example, the sample mean $\bar X$ is an estimator of the true mean $\mu$, so $\hat\mu = \bar X$.

Because the data are random, the estimate is random too: a different sample would give a different guess. Picture throwing darts at a bullseye, where the bullseye is the true value and each dart is the estimate from one possible sample. We judge an estimator by:

- **Bias**, $\E[\hat\theta] - \theta$: do the darts centre on the bullseye, or are they systematically off to one side? An **unbiased** estimator is right on average.
- **Variance**: how widely the darts scatter from sample to sample.
- **Mean squared error**, the total expected squared miss, which combines the two:

$$\text{MSE} = \text{bias}^2 + \text{variance}$$

- **Consistency**: with more and more data, do the darts close in on the bullseye?

A slightly biased estimator with much less scatter often has a lower MSE than an unbiased one: tightly grouped darts just off-centre can beat widely scattered ones centred on the bullseye. This **bias–variance trade-off** comes back again and again, in shrinkage estimators and throughout machine learning.

## The standard error

The **standard error** (SE) of an estimator is its standard deviation: the typical size of its miss. You met the most important one in the LLN lesson. For the mean of $n$ independent observations with standard deviation $\sigma$:

$$\text{SE}(\bar X) = \frac{\sigma}{\sqrt n} \approx \frac{s}{\sqrt n}$$

:::symbols
**In words:** the typical error of an average is the spread of the data divided by the square root of the sample size.
$\sigma$ — the true standard deviation of one observation, usually unknown
$s$ — the sample standard deviation, used in its place
$n$ — the number of observations
:::

## Confidence intervals

A single number hides its uncertainty, so quants usually report a range. By the Central Limit Theorem, $\bar X$ is approximately normal, centred on the true $\mu$, with standard deviation equal to the SE. A normal value lands within 1.96 standard deviations of its centre 95% of the time, which gives the **95% confidence interval** for $\mu$:

$$\bar X \pm 1.96\,\frac{s}{\sqrt n}$$

:::symbols
**In words:** start at the sample average and go 1.96 standard errors either way.
$\bar X$ — the sample mean, the centre of the interval
$1.96$ — the number of standard deviations that captures 95% of a normal distribution
$s/\sqrt n$ — the standard error
:::

:::callout example Worked example: is the strategy making money?
A strategy's last 100 daily returns average 0.1%, with a sample standard deviation of 1%.
1. Standard error: $1\% / \sqrt{100} = 0.1\%$.
2. 95% interval: $0.1\% \pm 1.96 \times 0.1\% = 0.1\% \pm 0.196\%$, which is from −0.096% to 0.296% a day.
3. Zero is inside the interval, so 100 days of data can't rule out that the true average is zero, or even negative.
:::

What does "95%" mean here? If you repeated the whole experiment many times, each time collecting new data and building a new interval, about 95% of those intervals would contain the true $\mu$. It's *not* "a 95% chance that $\mu$ is in this particular interval": $\mu$ is a fixed number; it's the interval that changes from sample to sample. For small samples (under about 30 data points), use a slightly wider multiplier from the Student-t distribution instead of 1.96.

Below, the lab draws thousands of samples and shows how their averages scatter around the truth: that scatter is exactly what the interval measures.

:::widget clt
{"dist": "uniform", "n": 10, "samples": 4000}
:::

## Why expected returns are nearly unknowable

Suppose a stock has a yearly volatility of $\sigma = 20\%$ and you have $T$ years of data. The standard error of its estimated average yearly return is $\sigma / \sqrt{T}$:

| Years of data | SE of mean return |
|---:|---:|
| 1 | 20% |
| 10 | 6.3% |
| 25 | 4.0% |
| 100 | 2.0% |

Even a century of data pins the expected return down only to about ±4% (two standard errors either way). That's bigger than the extra return stocks are thought to earn over cash in the first place!

Surely daily data would help? Not for the mean. The average log return over a period is the total log return divided by the length of the period, and the total depends only on the first and last prices. Slicing the same ten years into more and more pieces adds no information about the trend. What matters is the **time span**, not the number of observations.

:::callout key Key idea
Volatilities and correlations can be estimated well from frequent data; **expected returns can't**. This difference shapes all of portfolio construction: optimisers that blindly trust estimated means produce extreme, unstable portfolios.
:::

## The bootstrap

For many statistics there's no neat formula for the standard error. What's the SE of a Sharpe ratio, or of the worst loss in a backtest? The **bootstrap** answers by simulation, using only your data:

1. Draw $n$ observations from your data at random, *with replacement* (the same observation can be picked more than once).
2. Calculate the statistic on this resampled data set.
3. Repeat thousands of times.
4. The spread of the results estimates the statistic's standard error.

The bootstrap is simple, general and a favourite tool in quant research. One caution: plain resampling shuffles the order of the data, destroying any time patterns such as volatility clustering. For time series, resample whole blocks of consecutive days instead (a **block bootstrap**).

## Maximum likelihood

**Maximum likelihood estimation** (MLE) picks the parameter values that make the data you actually saw as probable as possible.

:::callout example Worked example: a coin that might be biased
You flip a coin 10 times and get 7 heads. Which heads probability $p$ makes that most likely?
1. The probability of this exact sequence is $p^7 (1-p)^3$. Viewed as a function of $p$, it's called the **likelihood**.
2. Try some values: $p = 0.5$ gives $0.00098$; $p = 0.7$ gives $0.00222$; $p = 0.9$ gives $0.00048$.
3. The maximum is at $p = 0.7$, the observed share of heads. (Calculus confirms it exactly.)
:::

In practice we maximise the logarithm of the likelihood. The likelihood of independent data is a product of many probabilities, and the log turns that product into a sum, which is far easier to work with.

For normal data, the MLE of the mean is the sample mean $\bar x$, and the MLE of the variance is $\frac1n\sum(x_i - \bar x)^2$: slightly biased, because it divides by $n$ rather than $n - 1$, but consistent. MLE is how GARCH models, many credit models and countless others are fitted to data.

:::callout key Key takeaways
- An estimator turns data into a guess at an unknown parameter. Judge it by bias, variance and their sum, the MSE.
- The standard error of a mean is $s / \sqrt{n}$; a 95% confidence interval is about two standard errors either side.
- Expected returns are almost impossible to estimate precisely; only a longer time span helps.
- The bootstrap estimates uncertainty by resampling your own data (in blocks, for time series).
- Maximum likelihood picks the parameters that make the observed data most probable.
:::

:::quiz
Q: A sample of 100 daily returns has mean 0.05% and standard deviation 1%. What is the standard error of the mean (in %)?
= 0.1 ~ 0.0001
H: The standard error of a mean is $\sigma/\sqrt{n}$.
E: $1\% / \sqrt{100} = 0.1\%$.

Q: Using the previous numbers, what is the upper end of an approximate 95% confidence interval for the mean daily return (in %)? (3 decimals)
= 0.05 + 1.96*0.1 ~ 0.001
H: An approximate 95% confidence interval is the mean ± 1.96 standard errors. You want the upper end.
E: $0.05 + 1.96 \times 0.1 = 0.246\%$. The interval $[-0.146\%, 0.246\%]$ includes zero — the data can't rule out a zero mean.

Q: An estimator has bias 0.02 and variance 0.0012. What is its MSE?
= 0.0016
H: Mean squared error = bias² + variance.
E: $\text{MSE} = 0.02^2 + 0.0012 = 0.0004 + 0.0012 = 0.0016$.

Q: You switch from 10 years of monthly data to 10 years of daily data. How much more precise is your estimate of the *mean* return?
- About $\sqrt{21}$ times more precise
- About 21 times more precise
+ Essentially no more precise
H: The uncertainty in an average return depends on how many *years* of data you have, not on how finely you slice them. Does daily sampling add more years?
E: The precision of the mean depends on the total time span: $\sigma_{\text{annual}}/\sqrt{T}$. More frequent sampling doesn't add information about drift (it does help for volatility).

Q: What does the bootstrap do?
- Fits a normal distribution to the data
+ Resamples the data with replacement to approximate the sampling distribution of a statistic
- Removes outliers before estimation
- Increases the sample size by simulation from a model
H: The bootstrap builds many new samples out of the single sample you have. Think about how it can do that without any new data.
E: Resampling the observed data mimics drawing new samples from the population, giving standard errors for almost any statistic.
:::
