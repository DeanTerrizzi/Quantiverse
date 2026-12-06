---
id: backtest-overfitting
title: The Statistics of Backtest Overfitting
summary: Multiple testing, the expected maximum Sharpe ratio, the probabilistic and deflated Sharpe ratios, false discovery control and the probability of backtest overfitting.
minutes: 40
xp: 85
tags: research, overfitting, sharpe ratio, multiple testing
requires: backtesting, hypothesis-testing, purged-cv
---

**Backtest overfitting** is the most common way quant research fails. It isn't a bug you can find in the code. It's a statistical consequence of searching: try enough strategies on the same history and some will look brilliant by luck alone. [Backtesting Without Lying to Yourself](#/lesson/backtesting) introduced the problem; this lesson gives you the tools to measure it.

## Selection bias under multiple testing

Test $N$ strategies with **zero** true skill. A Sharpe ratio estimated from $T$ years of data has a standard error of about $1/\sqrt T$, so each strategy's estimated annual Sharpe ratio is roughly normal with mean 0 and variance $1/T$. The best of them isn't zero. Its expected value is approximately

$$\begin{aligned} \E[\max \widehat{SR}] \approx \frac{1}{\sqrt T}\Big[ & (1 - \gamma)\Phi^{-1}\!\left(1 - \frac1N\right) \\ & + \gamma\,\Phi^{-1}\!\left(1 - \frac{1}{Ne}\right)\Big] \end{aligned}$$

:::symbols
**In words:** the best of $N$ lucky draws sits a predictable number of standard errors above zero, and that number grows slowly with $N$.
$\Phi^{-1}$ — the inverse of the standard normal distribution function: $\Phi^{-1}(0.99) \approx 2.33$
$\gamma \approx 0.5772$ — the Euler–Mascheroni constant
$\E[\max Z_N]$ — the bracket: the expected largest of $N$ standard normal draws
:::

With $N = 100$ trials, the bracket is about 2.53, so with 5 years of data the best useless strategy has an expected Sharpe ratio of $2.53/\sqrt5 \approx 1.1$. With 1,000 trials, the bracket is about 3.26 and the expected best Sharpe about 1.5. The bracket grows only like $\sqrt{2\ln N}$, but that's enough: a researcher who quietly tries a few hundred variations will almost always find a Sharpe ratio above 1.

In the lab below, 500 strategies with no skill at all are backtested over 3 years. The **Best in-sample Sharpe** comes out far above zero, close to the **Expected max Sharpe (theory)**, and then **Its out-of-sample Sharpe** collapses back towards zero. Set **Strategies tried** to 1, and the illusion disappears. Then shorten **In-sample years**: with less data, luck produces even bigger Sharpe ratios.

:::widget overfitting
{"trials": 500}
:::

## The probabilistic Sharpe ratio

Sharpe ratio estimates are noisy, and noisier still when returns are skewed or fat-tailed. Bailey and López de Prado's **probabilistic Sharpe ratio** (PSR) estimates the probability that the true Sharpe ratio exceeds a benchmark $SR^*$:

$$PSR(SR^*) = \Phi\!\left(\frac{(\widehat{SR} - SR^*)\sqrt{n - 1}}{\sqrt{1 - \hat\gamma_3\widehat{SR} + \frac{\hat\gamma_4 - 1}{4}\widehat{SR}^2}}\right)$$

:::symbols
**In words:** how many standard errors the measured Sharpe ratio sits above the benchmark, with a standard error that grows with negative skewness and fat tails, turned into a probability.
$\widehat{SR}$ — the measured Sharpe ratio, per period (not annualised)
$n$ — the number of return observations
$\hat\gamma_3, \hat\gamma_4$ — the skewness and kurtosis of the returns; a normal distribution has 0 and 3 ([Describing Data: Moments & Fat Tails](#/lesson/descriptive-stats))
:::

For example, a strategy with a monthly Sharpe ratio of 0.3 (about 1.04 a year) over 60 months, with skewness −1 and kurtosis 6, has a denominator of $\sqrt{1 + 0.3 + 1.25 \times 0.09} \approx 1.19$, so $PSR(0) = \Phi(0.3 \times \sqrt{59}/1.19) \approx \Phi(1.94) \approx 97.4\%$. With normal returns, the same Sharpe ratio would give 98.8%. Negative skewness and fat tails reduce confidence.

## The deflated Sharpe ratio

The **deflated Sharpe ratio** (DSR, 2014) is the PSR with the benchmark $SR^*$ set to the Sharpe ratio expected from luck: the expected maximum, given how many trials were run and how much their Sharpe ratios varied. It asks: *is this result better than the best I'd expect from luck, given how many things I tried?*

Continuing the example: if the strategy was the best of 50 trials whose monthly Sharpe ratios had a standard deviation of 0.1, the luck benchmark is about $0.1 \times 2.28 \approx 0.23$, and the deflated Sharpe ratio is only about 68%: far from convincing. Reporting the DSR requires honestly tracking the number of trials and the spread of their results.

## Family-wise error versus false discovery rate

When you run many hypothesis tests ([Hypothesis Testing & p-Values](#/lesson/hypothesis-testing)), you can control errors in two ways:

- **Bonferroni** controls the **family-wise error rate** (FWER), the probability of *any* false discovery: reject a hypothesis only if $p < \alpha/N$. It's very conservative.
- **Benjamini–Hochberg** controls the **false discovery rate** (FDR), the expected *fraction* of discoveries that are false. Sort the p-values, $p_{(1)} \le \dots \le p_{(N)}$, find the largest $k$ with $p_{(k)} \le \frac{k}{N}\alpha$, and reject the hypotheses with the $k$ smallest p-values. It's more powerful when many hypotheses are tested.

For example, five tests with p-values 0.001, 0.008, 0.012, 0.041 and 0.20, at $\alpha = 0.05$. Bonferroni's threshold is $0.05/5 = 0.01$, so it rejects two. Benjamini–Hochberg compares the sorted p-values with 0.01, 0.02, 0.03, 0.04 and 0.05: the third, 0.012, is below 0.03, but the fourth, 0.041, is just above 0.04, so it rejects three.

Harvey, Liu and Zhu (2016) applied such methods to hundreds of published factors, and argued that new factors should clear a $t$-statistic of 3, not the usual 2.

## The probability of backtest overfitting (PBO)

**Combinatorially symmetric cross-validation** (CSCV, Bailey and co-authors) measures overfitting in your selection process directly:

1. Split the backtest into $S$ blocks of time, such as 16.
2. Form every way of choosing half the blocks as "in-sample" and the other half as "out-of-sample": with 16 blocks, there are $\binom{16}{8} = 12{,}870$ combinations.
3. In each combination, pick the configuration with the best in-sample Sharpe ratio, and find its rank among all configurations out of sample.

The PBO is the fraction of combinations in which the in-sample winner ranks **below the median** out of sample. Pure luck gives about 50%. A high PBO means your selection process mostly picks noise.

## Minimum backtest length

For a given number of trials, there's a minimum track record before a Sharpe ratio means anything. Roughly, with $N$ independent trials and target Sharpe ratio $SR$, you need

$$T \gtrsim \frac{\left(\E[\max Z_N]\right)^2}{SR^2} \text{ years}$$

Fifty trials and an in-sample Sharpe ratio of 1 already require about 5 years, $2.28^2 \approx 5.2$, just to beat the luck benchmark.

:::callout key Key idea
**The number of trials is part of the result.** A Sharpe of 2 found on the first try and a Sharpe of 2 found after 1,000 variations are completely different pieces of evidence. Log every experiment.
:::

:::reveal Going deeper: counting effective trials, the false strategy theorem and replication
- **Effective number of trials.** Trials are rarely independent: variations of one idea are highly correlated. Clustering the trials' return series and counting clusters gives an **effective** $N$, which is what the deflated Sharpe ratio should use. Too small an $N$ flatters the result; too large an $N$ punishes honest research.
- **The false strategy theorem.** Bailey and López de Prado showed that the expected maximum Sharpe ratio rises with the *variance* of the trials' Sharpe ratios as well as their number: searching across wildly different strategies produces bigger lucky winners than tweaking one.
- **Replication.** Hou, Xue and Zhang (2020) re-tested hundreds of published anomalies with consistent methods and found most failed to replicate at conventional significance, especially those driven by small stocks. Others argue that a Bayesian reading of the evidence is more forgiving. Either way, publication itself is a selection process.
- **Holdouts decay.** Every time you look at a holdout set and then change something, it stops being a holdout. Genuinely untouched data, or new data that arrives after the research is frozen, is the only clean test.
:::

:::callout key Key takeaways
- The best of $N$ zero-skill backtests has an expected Sharpe ratio of about $\E[\max Z_N]/\sqrt T$: over 1 with a hundred trials and five years of data.
- The probabilistic Sharpe ratio turns a Sharpe ratio into a probability of beating a benchmark, penalising short samples, negative skewness and fat tails.
- The deflated Sharpe ratio sets that benchmark to the luck expected from the number and spread of trials.
- Bonferroni controls the chance of any false discovery; Benjamini–Hochberg controls the fraction of false discoveries and is more powerful.
- CSCV estimates the probability that your selection process overfits, and the minimum backtest length grows with the number of trials. Log every experiment.
:::

:::quiz
Q: For 100 independent zero-skill trials, $\E[\max Z] \approx 2.5$. With 4 years of data, what is the expected best annual Sharpe ratio?
= 2.5/2
H: A Sharpe ratio estimated from $T$ years of data has a standard error of about $1/\sqrt{T}$. Multiply the expected best z-score by that standard error.
E: $\E[\max \widehat{SR}] \approx 2.5/\sqrt4 = 1.25$.

Q: What does the deflated Sharpe ratio adjust for?
+ The number of trials (selection bias), plus non-normality and sample length
- Transaction costs
- The risk-free rate
- Leverage
H: If you try 1,000 strategies and report the best one, part of its Sharpe ratio is pure luck. What about the way you searched does the deflated Sharpe ratio take into account?
E: It benchmarks the observed Sharpe against the maximum expected from luck given the trials run.

Q: Benjamini–Hochberg controls…
- The probability of at least one false discovery
+ The expected fraction of discoveries that are false
- The power of each test
- The variance of p-values
H: When you run many tests there are two possible goals: avoid even *one* false positive, or keep false positives to a small *share* of what you report. Benjamini–Hochberg is the more lenient of the two.
E: It controls the false discovery rate (FDR), which is less conservative than family-wise error control.

Q: In CSCV, PBO is the probability that…
+ The in-sample best configuration ranks below the median out of sample
- The strategy loses money in every period
- The backtest contains a bug
H: PBO checks whether the configuration that looked best in-sample still beats the typical configuration out of sample. If the choice were pure luck, how often would it land in the bottom half?
E: A high PBO means selection is mostly fitting noise.

Q: All else equal, which strategy return profile lowers the probabilistic Sharpe ratio?
+ Strong negative skewness and fat tails
- Positive skewness
- Normal returns
H: The probabilistic Sharpe ratio asks how sure we can be that the true Sharpe beats a benchmark. Which kind of returns makes the Sharpe estimate noisier: rare large losses, or a symmetric bell curve?
E: Negative skew and excess kurtosis increase the uncertainty of the Sharpe estimate.
:::
