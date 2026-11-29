---
id: descriptive-stats
title: "Describing Data: Moments & Fat Tails"
summary: Means, medians, volatility, skewness and kurtosis — and the stylized facts of real return data.
minutes: 16
xp: 50
tags: statistics, returns, fat tails
---

Before you model data, describe it. A handful of summary statistics — the **moments** — tell you most of what matters about a return series, and they reveal how real markets differ from textbook assumptions.

## Location: mean and median

The **sample mean** $\bar x = \frac{1}{n}\sum x_i$ is the centre of mass. The **median** is the middle value. For symmetric data they agree; for skewed data they don't. Fund returns, incomes and option payoffs are right-skewed: a few huge values pull the mean above the median.

The median is **robust** — one wild data point barely moves it — while the mean can be dragged anywhere by a single outlier.

## Spread: variance and standard deviation

The **sample variance** uses $n - 1$ in the denominator:
$$s^2 = \frac{1}{n-1}\sum_{i=1}^n (x_i - \bar x)^2.$$

Why $n - 1$? Because deviations are measured from $\bar x$, which was itself fitted to the data and sits closer to the points than the true mean $\mu$ does. Dividing by $n-1$ (**Bessel's correction**) makes $s^2$ an unbiased estimate of $\sigma^2$. With thousands of daily returns the difference is negligible; with 10 observations it matters.

The standard deviation of returns is **volatility**. Daily volatility of a broad equity index is typically around 1%; annualised (multiply by $\sqrt{252}$) that's roughly 16%.

## Shape: skewness and kurtosis

**Skewness** measures asymmetry:
$$\text{skew} = \frac{\E[(X-\mu)^3]}{\sigma^3}.$$
Negative skew means a longer left tail: many small gains, occasional large losses. Equity indices and option-selling strategies tend to be negatively skewed — "picking up pennies in front of a steamroller".

**Excess kurtosis** measures tail weight relative to a normal:
$$\text{kurt} = \frac{\E[(X-\mu)^4]}{\sigma^4} - 3.$$
Positive excess kurtosis (**leptokurtic**) means more mass in the centre *and* in the tails than a normal with the same variance.

## The stylized facts of returns

Across assets, markets and decades, return data share some robust properties:

1. **Fat tails** — extreme moves are far more frequent than a normal predicts.
2. **Volatility clustering** — big moves follow big moves; calm follows calm.
3. **Little autocorrelation in returns** — but strong autocorrelation in *squared* or absolute returns.
4. **Negative skew in equity indices** — markets "take the stairs up and the elevator down".
5. **Leverage effect** — volatility tends to rise when prices fall.

:::widget garch
{"alpha": 0.09, "beta": 0.9}
:::

:::callout key Key idea
Summary statistics are where model assumptions meet reality. Always check kurtosis and skew before assuming normality — and remember that a volatility computed over a calm period can badly understate the risk of a storm.
:::

## Quantiles and robust statistics

A **quantile** $q_\alpha$ is the value below which a fraction $\alpha$ of the data falls. The 5% quantile of daily returns is the basis of Value-at-Risk. Robust alternatives to the standard deviation include the **interquartile range** and the **median absolute deviation** (MAD), useful for spotting outliers and bad data ticks.

:::quiz
Q: Five daily returns (in %) are 1, −2, 0.5, 3, −1. What is their sample mean (in %)?
= 0.3
E: $(1 - 2 + 0.5 + 3 - 1)/5 = 1.5/5 = 0.3$.

Q: Why does the sample variance divide by $n - 1$?
- To make the variance larger, as a safety margin
+ Because deviations are measured from the sample mean, which makes the $n$ version biased low
- Because one observation is always an outlier
- It is just a convention with no effect
E: The sample mean is fitted to the data, so squared deviations around it are systematically smaller than around the true mean. Dividing by $n-1$ corrects this.

Q: A strategy earns small gains most days but occasionally suffers a very large loss. Its return distribution most likely has…
+ Negative skewness and positive excess kurtosis
- Positive skewness and negative kurtosis
- Zero skewness and zero kurtosis
- Positive skewness and positive kurtosis
E: Long left tail = negative skew; rare extreme outcomes = fat tails, i.e. positive excess kurtosis.

Q: Daily volatility is 1.2%. Assuming 252 trading days and independent returns, what is annualised volatility (in %, 1 decimal)?
= 1.2*sqrt(252) ~ 0.5%
E: $1.2\% \times \sqrt{252} \approx 1.2 \times 15.87 \approx 19.0\%$.

Q: Which statistic is most robust to a single huge outlier?
- Mean
- Standard deviation
+ Median
- Kurtosis
E: The median depends only on the middle observation(s), so one extreme value barely moves it. Kurtosis is the *most* sensitive.
:::
