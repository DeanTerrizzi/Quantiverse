---
id: estimation
title: Estimation & Confidence Intervals
summary: Estimators, bias, standard errors and confidence intervals — and why expected returns are so hard to estimate.
minutes: 18
xp: 55
tags: statistics, estimation, confidence intervals
---

We never observe the true expected return, volatility or correlation of an asset — only noisy samples. **Estimation** is the art of guessing a parameter from data *and saying how wrong you might be*.

## Estimators and their quality

An **estimator** is a rule that turns data into a guess, like $\hat\mu = \bar X$. Since the data are random, so is the estimator. We judge it by:

- **Bias:** $\E[\hat\theta] - \theta$. Unbiased estimators are right on average.
- **Variance:** how much the estimate jumps around from sample to sample.
- **Mean squared error:** $\text{MSE} = \text{bias}^2 + \text{variance}$ — the total expected squared miss.
- **Consistency:** the estimate converges to the truth as $n \to \infty$.

A slightly biased estimator with much lower variance often beats an unbiased one on MSE. This **bias–variance trade-off** reappears in shrinkage estimators and machine learning.

## The standard error

The standard error (SE) is the standard deviation of an estimator. For the sample mean of $n$ i.i.d. observations with standard deviation $\sigma$:
$$\text{SE}(\bar X) = \frac{\sigma}{\sqrt n} \approx \frac{s}{\sqrt n}.$$

## Confidence intervals

By the CLT, $\bar X$ is approximately $N(\mu, \sigma^2/n)$, so a 95% confidence interval for $\mu$ is
$$\bar X \pm 1.96\,\frac{s}{\sqrt n}.$$

Interpretation: if you repeated the whole experiment many times, about 95% of the intervals built this way would contain the true $\mu$. (It is *not* "a 95% probability $\mu$ is in this particular interval" — $\mu$ is fixed; the interval is random.) For small samples, replace 1.96 with a Student-t quantile.

:::widget clt
{"dist": "uniform", "n": 10, "samples": 4000}
:::

## Why expected returns are nearly unknowable

Suppose a stock has annual volatility $\sigma = 20\%$ and you have $T$ years of data. The SE of the estimated mean annual return is $\sigma/\sqrt{T}$:

| Years of data | SE of mean return |
|---:|---:|
| 1 | 20% |
| 10 | 6.3% |
| 25 | 4.0% |
| 100 | 2.0% |

Even a century of data pins the expected return down only to about $\pm 4\%$ (two standard errors) — larger than the equity premium itself! Sampling more frequently (daily instead of yearly) does **not** help for the mean: the precision depends on the *time span*, not the number of observations.

:::callout key Key idea
Volatilities and correlations can be estimated well from high-frequency data; **expected returns cannot**. This asymmetry shapes all of portfolio construction: optimizers that trust estimated means blindly produce extreme, unstable portfolios.
:::

## The bootstrap

When formulas are messy (what's the SE of a Sharpe ratio, or of a maximum drawdown?), **resample**. Draw $n$ observations *with replacement* from your data, recompute the statistic, repeat thousands of times, and look at the spread of results. The bootstrap is simple, general and a favourite tool in quant research — though plain resampling destroys time dependence, so for time series use block bootstraps.

## Maximum likelihood

**Maximum likelihood estimation (MLE)** picks the parameters that make the observed data most probable. For i.i.d. normal data, the MLE of $\mu$ is $\bar x$ and of $\sigma^2$ is $\frac1n\sum(x_i - \bar x)^2$ (biased by the $n$ vs. $n-1$ factor, but consistent). MLE is how GARCH models, many credit models and countless others are fitted.

:::quiz
Q: A sample of 100 daily returns has mean 0.05% and standard deviation 1%. What is the standard error of the mean (in %)?
= 0.1 ~ 0.0001
E: $1\% / \sqrt{100} = 0.1\%$.

Q: Using the previous numbers, what is the upper end of an approximate 95% confidence interval for the mean daily return (in %)? (3 decimals)
= 0.05 + 1.96*0.1 ~ 0.001
E: $0.05 + 1.96 \times 0.1 = 0.246\%$. The interval $[-0.146\%, 0.246\%]$ includes zero — the data can't rule out a zero mean.

Q: An estimator has bias 0.02 and variance 0.0012. What is its MSE?
= 0.0016
E: $\text{MSE} = 0.02^2 + 0.0012 = 0.0004 + 0.0012 = 0.0016$.

Q: You switch from 10 years of monthly data to 10 years of daily data. How much more precise is your estimate of the *mean* return?
- About $\sqrt{21}$ times more precise
- About 21 times more precise
+ Essentially no more precise
E: The precision of the mean depends on the total time span: $\sigma_{\text{annual}}/\sqrt{T}$. More frequent sampling doesn't add information about drift (it does help for volatility).

Q: What does the bootstrap do?
- Fits a normal distribution to the data
+ Resamples the data with replacement to approximate the sampling distribution of a statistic
- Removes outliers before estimation
- Increases the sample size by simulation from a model
E: Resampling the observed data mimics drawing new samples from the population, giving standard errors for almost any statistic.
:::
