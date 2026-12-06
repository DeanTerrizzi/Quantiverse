---
id: descriptive-stats
title: "Describing Data: Moments & Fat Tails"
summary: Means, medians, volatility, skewness and kurtosis — and the stylized facts of real return data.
minutes: 21
xp: 50
tags: statistics, returns, fat tails
requires: random-variables, distributions
---

Probability starts from a model and asks what data it will produce. **Statistics** runs the other way: it starts from data and asks what's behind it. The first step is always to *describe* the data. A **statistic** is any number calculated from data, and a handful of them can summarise thousands of daily returns.

The most important ones are called **moments**: the mean (the centre), the variance (the spread), the skewness (the lopsidedness) and the kurtosis (how heavy the tails are). Together they reveal how real markets differ from the neat assumptions of textbooks.

## Location: mean and median

The **sample mean** $\bar x = \frac{1}{n}\sum x_i$ is the ordinary average: add up the values and divide by how many there are. The **median** is the middle value once the data are sorted.

For symmetric data the two agree. For lopsided (**skewed**) data they don't.

:::callout example Worked example: one billionaire walks into a room
Five people earn \$30k, \$35k, \$40k, \$45k and \$50k. The mean and median are both \$40k. Now the fifth person is replaced by someone earning \$10 million.
1. The median is still the middle value: **\$40k**.
2. The mean jumps to $(30 + 35 + 40 + 45 + 10{,}000)/5 \approx$ **\$2,030k**.
:::

The median is **robust**: one wild value barely moves it. The mean can be dragged anywhere by a single extreme value (an **outlier**). Fund returns, incomes and option payoffs are **right-skewed**: a few huge values pull the mean above the median.

## Spread: variance and standard deviation

The **sample variance** measures how far the data typically sit from their own mean. It's almost the average squared distance from the mean, but it divides by $n - 1$ instead of $n$:

$$s^2 = \frac{1}{n-1}\sum_{i=1}^n (x_i - \bar x)^2$$

:::symbols
**In words:** for each data point, take its distance from the average and square it; add those up and divide by one less than the number of points.
$s^2$ — the sample variance; $s$, its square root, is the sample standard deviation
$x_i - \bar x$ — how far data point $i$ is from the sample mean
$n - 1$ — the number of data points minus one (Bessel's correction, below)
:::

:::callout example Worked example: four daily returns
Returns of 1%, −1%, 2% and 0%:
1. Mean: $(1 - 1 + 2 + 0)/4 = 0.5\%$.
2. Distances from the mean: $0.5, -1.5, 1.5, -0.5$.
3. Squares: $0.25, 2.25, 2.25, 0.25$, which add up to 5.
4. Divide by $n - 1 = 3$: $s^2 = 5/3 \approx 1.67$, so $s = \sqrt{1.67} \approx 1.29\%$.
:::

Why $n - 1$? The distances are measured from $\bar x$, which was calculated from these same data points, so it sits a little closer to them than the true mean $\mu$ does. That makes the squared distances slightly too small on average. Dividing by $n - 1$ instead of $n$ (**Bessel's correction**) exactly makes up for it, so that $s^2$ is right on average: an **unbiased** estimate of the true variance $\sigma^2$. With thousands of daily returns the difference is negligible; with 10 data points it matters.

The standard deviation of returns is **volatility**. Daily volatility of a broad stock index is typically around 1%. To turn it into a yearly figure, multiply by $\sqrt{252}$ (about 252 trading days a year): roughly 16%. It's a square root because, as you saw in the LLN lesson, the *variances* of independent days add up, so the standard deviation grows with the square root of the number of days.

## Shape: skewness and kurtosis

**Skewness** measures lopsidedness:

$$\text{skew} = \frac{\E[(X-\mu)^3]}{\sigma^3}$$

:::symbols
**In words:** the average cubed distance from the mean, measured in standard deviations. Cubing keeps the sign, so big misses on one side outweigh the other.
$(X - \mu)^3$ — distances from the mean, cubed: large on the side with the longer tail
$\sigma^3$ — divides out the scale, so skewness has no units
:::

Zero skew means symmetric. **Negative skew** means a longer left tail: many small gains and occasional large losses. Stock indices and option-selling strategies tend to be negatively skewed. Traders call it "picking up pennies in front of a steamroller": a steady trickle of small profits, then one day a huge loss.

**Kurtosis** measures how heavy the tails are, using the fourth power. Quants usually quote **excess kurtosis**, which subtracts 3, the normal distribution's value:

$$\text{kurt} = \frac{\E[(X-\mu)^4]}{\sigma^4} - 3$$

The fourth power makes extreme values count enormously, so the tails dominate this number. Positive excess kurtosis (called **leptokurtic**) means more of the probability sits both in the centre *and* in the tails than for a normal distribution with the same variance: many quiet days, and more extreme days than the bell curve predicts.

## The stylised facts of returns

Across assets, markets and decades, return data share a few properties so reliably that they're called the **stylised facts**:

1. **Fat tails.** Extreme moves happen far more often than a normal distribution predicts.
2. **Volatility clustering.** Big moves follow big moves, and calm follows calm. Markets have stormy spells and quiet spells.
3. **Returns barely predict themselves, but their sizes do.** **Autocorrelation** measures how much today's value predicts tomorrow's. For returns it's close to zero, but for *squared* or absolute returns (the size of the move, ignoring direction) it's strongly positive.
4. **Negative skew in stock indices.** Markets "take the stairs up and the elevator down".
5. **The leverage effect.** Volatility tends to rise when prices fall.

The simulation below uses a GARCH model (you'll build one in Orbit) to produce volatility clustering. Look for the stormy stretches of big moves, separated by calm ones.

:::widget garch
{"alpha": 0.09, "beta": 0.9}
:::

:::callout key Key idea
Summary statistics are where model assumptions meet reality. Always check skewness and kurtosis before assuming data are normal, and remember that a volatility measured over a calm period can badly understate the risk of a storm.
:::

## Quantiles and robust statistics

A **quantile** answers "what value is a given fraction of the data below?". The 5% quantile $q_{0.05}$ is the value below which 5% of the data fall. Sort 100 daily returns from worst to best and it's roughly the 5th worst. The 5% quantile of daily returns is the basis of a key risk measure, **Value-at-Risk**.

Like the median, quantiles are robust. Two robust measures of spread are useful for spotting outliers and bad data:

- the **interquartile range** (IQR): the 75% quantile minus the 25% quantile, the width of the middle half of the data;
- the **median absolute deviation** (MAD): the median of the distances from the median.

A data point many MADs from the median is a strong candidate for a data error, such as a mistyped price.

:::callout key Key takeaways
- The mean is the average; the median is the middle value and resists outliers.
- The sample variance divides by $n - 1$; its square root is the standard deviation. Volatility is the standard deviation of returns, annualised with $\sqrt{252}$.
- Skewness measures lopsidedness; excess kurtosis measures tail weight. Real returns have fat tails and negative skew.
- Volatility clusters: today's storm predicts tomorrow's.
- Quantiles, the IQR and the MAD are robust tools for risk and for catching bad data.
:::

:::quiz
Q: Five daily returns (in %) are 1, −2, 0.5, 3, −1. What is their sample mean (in %)?
= 0.3
H: Add the five returns, keeping their signs, then divide by 5.
E: $(1 - 2 + 0.5 + 3 - 1)/5 = 1.5/5 = 0.3$.

Q: Why does the sample variance divide by $n - 1$?
- To make the variance larger, as a safety margin
+ Because deviations are measured from the sample mean, which makes the $n$ version biased low
- Because one observation is always an outlier
- It is just a convention with no effect
H: The deviations are measured from the sample mean, which is fitted to these same data points. Are squared distances to the data's own centre usually smaller or larger than distances to the true mean?
E: The sample mean is fitted to the data, so squared deviations around it are systematically smaller than around the true mean. Dividing by $n-1$ corrects this.

Q: A strategy earns small gains most days but occasionally suffers a very large loss. Its return distribution most likely has…
+ Negative skewness and positive excess kurtosis
- Positive skewness and negative kurtosis
- Zero skewness and zero kurtosis
- Positive skewness and positive kurtosis
H: A long tail of rare, large losses on the left means negative skew. Rare extreme outcomes in general mean fat tails. Which sign of excess kurtosis means fat tails?
E: Long left tail = negative skew; rare extreme outcomes = fat tails, i.e. positive excess kurtosis.

Q: Daily volatility is 1.2%. Assuming 252 trading days and independent returns, what is annualised volatility (in %, 1 decimal)?
= 1.2*sqrt(252) ~ 0.5%
H: Volatility scales with the square root of time: multiply the daily figure by $\sqrt{252} \approx 15.87$.
E: $1.2\% \times \sqrt{252} \approx 1.2 \times 15.87 \approx 19.0\%$.

Q: Which statistic is most robust to a single huge outlier?
- Mean
- Standard deviation
+ Median
- Kurtosis
H: Imagine replacing one value with something enormous. Which statistic only looks at the middle of the sorted data?
E: The median depends only on the middle observation(s), so one extreme value barely moves it. Kurtosis is the *most* sensitive.
:::
