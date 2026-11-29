---
id: backtest-overfitting
title: The Statistics of Backtest Overfitting
summary: Multiple testing, the expected maximum Sharpe ratio, the deflated Sharpe ratio and the probability of backtest overfitting.
minutes: 26
xp: 85
tags: research, overfitting, sharpe ratio, multiple testing
---

Backtest overfitting is the most common way quant research fails. It isn't a bug you can find in code — it's a statistical consequence of searching. This lesson gives you the tools to quantify it.

## Selection bias under multiple testing

Test $N$ strategies with **zero** true skill. Each estimated annual Sharpe ratio over $T$ years is roughly $N(0, 1/T)$. The best of them is not zero — its expected value is approximately
$$\E[\max \widehat{SR}] \approx \frac{1}{\sqrt T}\left[(1 - \gamma)\Phi^{-1}\!\left(1 - \frac1N\right) + \gamma\,\Phi^{-1}\!\left(1 - \frac{1}{Ne}\right)\right],$$
with $\gamma \approx 0.5772$ (Euler–Mascheroni). With $N = 100$ trials and 5 years of data, the best useless strategy has an expected Sharpe around 1.1. With 1,000 trials, around 1.5.

:::widget overfitting
{"trials": 500}
:::

## The probabilistic Sharpe ratio

Sharpe estimates are noisy — and noisier with skewness and fat tails. Bailey and López de Prado's **probabilistic Sharpe ratio** estimates the probability that the true Sharpe exceeds a benchmark $SR^*$:
$$PSR(SR^*) = \Phi\!\left(\frac{(\widehat{SR} - SR^*)\sqrt{n - 1}}{\sqrt{1 - \hat\gamma_3\widehat{SR} + \frac{\hat\gamma_4 - 1}{4}\widehat{SR}^2}}\right),$$
with $n$ observations, skewness $\hat\gamma_3$ and kurtosis $\hat\gamma_4$ (all in per-period units). Negative skew and fat tails reduce confidence.

## The deflated Sharpe ratio

The **deflated Sharpe ratio** (DSR, 2014) sets the benchmark $SR^*$ to the expected maximum Sharpe from the number of trials — i.e., it asks: *is this result better than the best I'd expect from luck, given how many things I tried?* Reporting DSR requires honestly tracking the number (and variance) of trials.

## Family-wise error vs. false discovery rate

- **Bonferroni** controls the probability of *any* false discovery (FWER): reject only if $p < \alpha/N$. Very conservative.
- **Benjamini–Hochberg** controls the expected *fraction* of false discoveries (FDR): sort p-values $p_{(1)} \le \dots \le p_{(N)}$ and reject the largest $k$ with $p_{(k)} \le \frac{k}{N}\alpha$. More powerful when many hypotheses are tested.

Harvey, Liu and Zhu (2016) applied such methods to hundreds of published factors and argued new factors should clear $t > 3$.

## Probability of backtest overfitting (PBO)

**Combinatorially symmetric cross-validation** (CSCV, Bailey et al.) splits the backtest into many blocks, forms all half-and-half combinations, selects the best configuration in-sample on each, and checks its out-of-sample rank. PBO is the fraction of combinations where the in-sample winner ranks **below the median** out of sample. High PBO means your selection process mostly picks noise.

## Minimum backtest length

For a given number of trials, there's a minimum track record before a Sharpe ratio means anything. Roughly, with $N$ independent trials and target Sharpe $SR$, you need
$$T \gtrsim \frac{\left(\E[\max Z_N]\right)^2}{SR^2} \text{ years}.$$
Fifty trials and an in-sample Sharpe of 1 already require about 5 years just to beat the luck benchmark.

:::callout key Key idea
**The number of trials is part of the result.** A Sharpe of 2 found on the first try and a Sharpe of 2 found after 1,000 variations are completely different pieces of evidence. Log every experiment.
:::

:::quiz
Q: For 100 independent zero-skill trials, $\E[\max Z] \approx 2.5$. With 4 years of data, what is the expected best annual Sharpe ratio?
= 2.5/2
E: $\E[\max \widehat{SR}] \approx 2.5/\sqrt4 = 1.25$.

Q: What does the deflated Sharpe ratio adjust for?
+ The number of trials (selection bias), plus non-normality and sample length
- Transaction costs
- The risk-free rate
- Leverage
E: It benchmarks the observed Sharpe against the maximum expected from luck given the trials run.

Q: Benjamini–Hochberg controls…
- The probability of at least one false discovery
+ The expected fraction of discoveries that are false
- The power of each test
- The variance of p-values
E: It controls the false discovery rate (FDR), which is less conservative than family-wise error control.

Q: In CSCV, PBO is the probability that…
+ The in-sample best configuration ranks below the median out of sample
- The strategy loses money in every period
- The backtest contains a bug
E: A high PBO means selection is mostly fitting noise.

Q: All else equal, which strategy return profile lowers the probabilistic Sharpe ratio?
+ Strong negative skewness and fat tails
- Positive skewness
- Normal returns
E: Negative skew and excess kurtosis increase the uncertainty of the Sharpe estimate.
:::
