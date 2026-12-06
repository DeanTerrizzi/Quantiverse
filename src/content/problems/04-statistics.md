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
--- hint
The standard error of a sample mean is $s/\sqrt{n}$: the standard deviation divided by the square root of the number of observations.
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
--- hint
If the coin is fair, the share of heads in 1,000 flips has standard error $\sqrt{0.5 \times 0.5/1000} \approx 0.0158$.
--- hint
Compute $z = (0.52 - 0.50)/0.0158$ and compare it with 1.96, the two-sided 5% cut-off.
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
--- hint
The t-statistic of the mean return is roughly the annual Sharpe ratio times the square root of the number of years: $t \approx SR\sqrt{T}$.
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
--- hint
In a regression with one explanatory variable, $R^2$ is the square of the correlation. Take the square root, and use the slope to choose the sign.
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
--- hint
Bonferroni splits the overall 5% error budget evenly across the tests: divide $\alpha$ by the number of tests.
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
--- hint
First find the mean (add up and divide by 8). Then add up the squared distances from the mean and divide by $n - 1 = 7$.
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
--- hint
The likelihood of the data is $\prod \lambda e^{-\lambda x_i}$, so the log-likelihood is $n\ln\lambda - \lambda\sum x_i$.
--- hint
Set the derivative with respect to $\lambda$ to zero and solve. The answer depends only on the sample mean.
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
--- hint
Turn the percentages into counts: 100 ideas have a real edge and 900 don't. How many from each group get flagged?
--- hint
The false-discovery share is the number of flagged useless ideas divided by the total number flagged.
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
--- hint
Solve $\sigma/\sqrt{n} = 0.5$ with $\sigma = 10$: find $\sqrt{n}$ first, then square it.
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
--- hint
For white noise, each sample autocorrelation is roughly normal with mean 0 and standard deviation $1/\sqrt{n}$. Significant at 5% means more than about 1.96 standard deviations from 0.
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
--- hint
Beta is the correlation times the ratio of the volatilities: $\beta = \rho\,\sigma_{\text{stock}}/\sigma_{\text{market}}$.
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
--- hint
Think of each year's return as skill plus luck. When you pick the top 10% in year 1, are you selecting for skill alone?
--- hint
Next year the skill is still there, but the luck is drawn afresh. What happens, on average, to the lucky part?
--- solution
Observed performance = skill + luck. Selecting on extreme outcomes selects for good luck as well as skill. In the next period luck averages out, so performance regresses toward the mean, even if skill is persistent. The more noise relative to skill, the stronger the regression — and in fund returns, noise dominates.
:::

:::problem
id: stat-uniqueness
title: Uniqueness of Overlapping Labels
difficulty: 1
tags: machine learning, overlapping labels
answer: 0.2
tolerance: 0.001
added: 0.5.0
--- prompt
A new label starts at every bar and each label spans the next 5 bars. Far from the start and end of the sample, what is a label's average uniqueness?
--- hint
Each bar is covered by 5 overlapping labels, so a label can only claim a share of each bar it spans. What share?
--- solution
Every bar is covered by 5 labels, so each label owns $1/5$ of each of its bars: average uniqueness **0.2**. Ten thousand such rows hold roughly the information of two thousand independent ones.
:::

:::problem
id: stat-cpcv-paths
title: Counting CPCV Paths
difficulty: 2
tags: cross-validation, backtesting
answer: 21
tolerance: 0
added: 0.5.0
--- prompt
Combinatorial purged cross-validation splits the data into $N = 8$ groups and uses $k = 3$ groups for testing in each split. How many complete backtest paths does it produce?
--- hint
$\varphi[N, k] = \frac{k}{N}\binom{N}{k}$.
--- solution
There are $\binom{8}{3} = 56$ splits, each testing 3 groups: 168 group-tests spread evenly over 8 groups, so each group is tested 21 times. That gives $\varphi = \binom{7}{2} = $ **21** paths.
:::

:::problem
id: stat-bet-size
title: Bet Size from a Probability
difficulty: 2
tags: bet sizing, meta-labeling
answer: 0.5467
tolerance: 0.001
added: 0.5.0
--- prompt
A meta-labeling model says the primary signal is right with probability $p = 0.8$. Using $z = (p - 0.5)/\sqrt{p(1-p)}$ and $m = 2\Phi(z) - 1$, what fraction of the maximum position should you take? (4 decimals)
--- hint
Start with $z = (0.8 - 0.5)/\sqrt{0.8 \times 0.2}$, and note that $\sqrt{0.16} = 0.4$.
--- hint
$\Phi(z)$ is the chance a standard normal falls below $z$; here $\Phi(0.75) \approx 0.7734$. Then compute $m = 2\Phi(z) - 1$.
--- solution
$z = 0.3/0.4 = 0.75$, $\Phi(0.75) \approx 0.7734$, so $m \approx$ **0.5467**: just over half the maximum size.
:::

:::problem
id: stat-ffd-weight
title: A Fractional Differencing Weight
difficulty: 2
tags: fractional differentiation, time series
answer: -0.064
tolerance: 0.0005
added: 0.5.0
--- prompt
With $\omega_0 = 1$ and $\omega_k = -\omega_{k-1}(d - k + 1)/k$, what is $\omega_3$ for $d = 0.4$?
--- hint
Apply the recursion one step at a time from $\omega_0 = 1$: first $\omega_1$, then $\omega_2$, then $\omega_3$.
--- hint
Watch the signs: with $d = 0.4$, the factors $d - k + 1$ are $0.4$, $-0.6$ and $-1.6$ for $k = 1, 2, 3$.
--- solution
$\omega_1 = -0.4$, $\omega_2 = 0.4 \cdot (-0.6)/2 = -0.12$, $\omega_3 = 0.12 \cdot (-1.6)/3 = $ **−0.064**. For $0 < d < 1$ every weight after the first is negative and shrinks slowly.
:::

:::problem
id: stat-shuffled-cv
title: Too Good to Be True
difficulty: 2
tags: cross-validation, leakage
added: 0.5.0
--- prompt
Features are 100-day moving averages, labels are the sign of the next 20 days' return, and a new sample starts every day. Shuffled 5-fold cross-validation reports 74% accuracy. What is the most likely explanation?
--- choices
+ Leakage: shuffled folds put near-identical neighbours (similar features, overlapping labels) of each test row into training
- The model has found a strong signal
- Five folds are too few
- The moving averages are not stationary
--- hint
Neighbouring days have almost the same 100-day moving average, and their 20-day labels overlap. What happens when shuffling puts a test day's neighbours into the training set?
--- solution
Test rows have neighbours in time in the training set with almost the same features and labels sharing most of the same returns, so the model looks the answer up. Use purged, embargoed folds without shuffling; the accuracy usually collapses toward 50%.
:::
