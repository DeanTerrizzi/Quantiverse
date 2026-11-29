---
topic: statistics
---

:::problem
id: se-of-mean
title: Standard Error of a Mean
difficulty: 1
tags: estimation, standard error
answer: 0.1
source: Interview
--- prompt
You have 400 daily returns with a sample standard deviation of 2%. What is the standard error of the sample mean (in %)?
--- solution
$$\text{SE} = \frac{s}{\sqrt{n}} = \frac{2\%}{\sqrt{400}} = 0.1\%.$$
:::

:::problem
id: is-coin-biased
title: Is the Coin Biased?
difficulty: 2
tags: hypothesis testing, z-test
source: Interview
--- prompt
A coin lands heads 520 times in 1,000 flips. At the 5% significance level (two-sided), can you reject the hypothesis that it's fair?
--- choices
- Yes, the z-statistic is about 2.6
+ No, the z-statistic is about 1.26
- Yes, any deviation from 500 is significant
- No, you need at least 10,000 flips to test anything
--- solution
Under $H_0$, the proportion has standard error $\sqrt{0.25/1000} \approx 0.0158$. So
$$z = \frac{0.52 - 0.50}{0.0158} \approx 1.26 < 1.96.$$
Not significant. You'd need about 531 heads (z ≈ 1.96) to reject at 5%.
:::

:::problem
id: sharpe-t-stat
title: Is the Sharpe Ratio Significant?
difficulty: 2
tags: sharpe ratio, t-statistic
answer: 0.8*3
tolerance: 0.001
source: Research interview
--- prompt
A strategy has an annualised Sharpe ratio of 0.8 over **9 years** of (independent) data. Approximately what is the t-statistic of its mean return?
--- solution
$t \approx SR\sqrt{T} = 0.8 \times \sqrt9 = 2.4$ — significant at 5% for a single test, but not if many strategies were tried.
:::

:::problem
id: r2-to-correlation
title: From R² to Correlation
difficulty: 1
tags: regression, correlation
answer: 0.7
source: Interview
--- prompt
A simple linear regression of $y$ on $x$ has $R^2 = 0.49$ and a **positive** slope. What is the correlation between $x$ and $y$?
--- solution
In simple regression $R^2 = r^2$, so $r = +\sqrt{0.49} = 0.7$ (positive because the slope is positive).
:::

:::problem
id: bonferroni-20
title: Testing Twenty Signals
difficulty: 1
tags: multiple testing
answer: 0.05/20
source: Research interview
--- prompt
You test 20 candidate signals and want the probability of **any** false positive to stay at 5%. Using the Bonferroni correction, what per-test p-value threshold should you use?
--- solution
$\alpha/m = 0.05/20 = 0.0025$.
:::

:::problem
id: sample-variance
title: Sample Variance by Hand
difficulty: 1
tags: descriptive statistics
answer: 32/7
tolerance: 0.001
source: Interview
--- prompt
Compute the **sample** variance (dividing by $n-1$) of the data 2, 4, 4, 4, 5, 5, 7, 9.
--- solution
The mean is $40/8 = 5$. Squared deviations: 9, 1, 1, 1, 0, 0, 4, 16, summing to 32. Sample variance $= 32/7 \approx 4.571$. (The population variance, dividing by 8, is 4.)
:::

:::problem
id: mle-exponential
title: MLE of an Exponential Rate
difficulty: 2
tags: maximum likelihood
answer: 0.4
source: Interview
--- prompt
Waiting times $x_1, \dots, x_n$ are i.i.d. exponential with rate $\lambda$. The sample mean is 2.5. What is the maximum-likelihood estimate of $\lambda$?
--- solution
The log-likelihood is $n\ln\lambda - \lambda\sum x_i$. Setting the derivative to zero: $\frac{n}{\lambda} = \sum x_i$, so $\hat\lambda = 1/\bar x = 1/2.5 = 0.4$.
:::

:::problem
id: false-discovery-share
title: How Many Discoveries Are False?
difficulty: 3
tags: multiple testing, bayes
answer: 45/125
tolerance: 0.001
source: Research interview
--- prompt
A team tests 1,000 strategy ideas. 10% have a real edge; tests detect real edges with probability 80% (power) and flag useless ones with probability 5% (false positives). What **fraction** of flagged strategies are actually useless?
--- solution
Real edges: 100, of which 80 are flagged. Useless ideas: 900, of which 45 are flagged. False-discovery share:
$$\frac{45}{80 + 45} = 0.36.$$
More than a third of "discoveries" are false — even with decent power and a 5% test.
:::

:::problem
id: sample-size-mean
title: How Much Data?
difficulty: 1
tags: estimation, sample size
answer: 400
tolerance: 0
source: Interview
--- prompt
A quantity has standard deviation 10. How many i.i.d. observations do you need for the standard error of the sample mean to be 0.5?
--- solution
$\sigma/\sqrt{n} = 0.5 \Rightarrow \sqrt n = 20 \Rightarrow n = 400$.
:::

:::problem
id: acf-threshold
title: A Significant Autocorrelation?
difficulty: 1
tags: time series, autocorrelation
answer: 1.96/50
tolerance: 0.0005
source: Interview
--- prompt
With 2,500 observations of white noise, approximately what absolute sample autocorrelation would be significant at the 5% level?
--- solution
Sample autocorrelations of white noise are approximately $N(0, 1/n)$, so the threshold is $1.96/\sqrt{2500} = 1.96/50 \approx 0.039$.
:::

:::problem
id: beta-from-moments
title: Beta from Moments
difficulty: 1
tags: regression, beta
answer: 1.25
source: Interview
--- prompt
A stock's daily returns have volatility 2.5%, the market's have volatility 1.6%, and their correlation is 0.8. What is the stock's beta?
--- solution
$\beta = \rho\,\frac{\sigma_s}{\sigma_m} = 0.8 \times \frac{2.5}{1.6} = 1.25$.
:::

:::problem
id: regression-to-mean
title: Regression to the Mean
difficulty: 2
tags: regression, intuition
source: Interview
--- prompt
Fund managers' returns are ranked each year. The top-decile managers from year 1, on average, rank lower in year 2. What is the most likely explanation if skill is persistent but returns are noisy?
--- choices
+ Regression to the mean: year-1 winners were partly lucky, and luck doesn't persist
- The managers became complacent
- Markets punish successful managers
- Ranking methods change every year
--- solution
Observed performance = skill + luck. Selecting on extreme outcomes selects for good luck as well as skill. In the next period luck averages out, so performance regresses toward the mean, even if skill is persistent. The more noise relative to skill, the stronger the regression — and in fund returns, noise dominates.
:::
