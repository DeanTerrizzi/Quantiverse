---
id: hypothesis-testing
title: Hypothesis Testing & p-Values
summary: Is that strategy really profitable, or just lucky? Tests, p-values, errors, power and the multiple-testing trap.
minutes: 23
xp: 55
tags: statistics, hypothesis testing, multiple testing
requires: estimation, conditional-probability
---

Every quant researcher faces the same question every day: **is this pattern real, or just noise?** A strategy made money last year. Was that skill, or luck?

**Hypothesis testing** is a disciplined, if imperfect, way to answer. It works like a courtroom. The accused (your strategy) is presumed innocent, meaning it has no real edge, until the evidence is strong enough to rule out "it was just luck" beyond reasonable doubt.

## The setup

1. State a **null hypothesis**, $H_0$: the boring explanation. "The strategy's true average return is zero."
2. State an **alternative hypothesis**, $H_1$: what you suspect instead. "The average is positive."
3. Calculate a **test statistic**: a number that measures how far the data are from what $H_0$ predicts, and whose distribution you know if $H_0$ is true.
4. Calculate the **p-value**: the probability, *if $H_0$ were true*, of seeing a test statistic at least as extreme as the one you got.
5. Reject $H_0$ if the p-value is below a cut-off you chose in advance, the **significance level** $\alpha$ (alpha), often 5%.

:::callout example Worked example: a suspicious coin
A coin lands heads 60 times in 100 flips. Is it biased?
1. $H_0$: the coin is fair. $H_1$: it favours heads.
2. If the coin were fair, the number of heads would have mean 50 and standard deviation $\sqrt{100 \times 0.5 \times 0.5} = 5$.
3. 60 heads is $(60 - 50)/5 = 2$ standard deviations above the mean.
4. The chance of 60 or more heads from a fair coin is about 3%: that's the p-value.
5. 3% is below 5%, so at the 5% level you'd reject "fair". But notice: fair coins *do* produce this result about 3 times in 100.
:::

## The t-test for an average return

To test whether a strategy's true average return is zero, measure how many standard errors its sample average is from zero. With $n$ returns, sample mean $\bar r$ and sample standard deviation $s$:

$$t = \frac{\bar r - 0}{s/\sqrt n}$$

:::symbols
**In words:** the **t-statistic** is the average return divided by its standard error: how many standard errors it sits away from zero.
$\bar r$ — the average return in your sample
$0$ — what the null hypothesis says the true average is
$s / \sqrt n$ — the standard error of the average
:::

If $H_0$ is true (and returns are roughly normal), $t$ follows a Student-t distribution, which is very close to the standard normal for large $n$. So a $t$ beyond about 1.96, in either direction, is "significant at the 5% level". In practice, people round this to "a t-stat above 2".

For example, the strategy in the last lesson averaged 0.1% a day over 100 days with $s = 1\%$. Its t-statistic is $0.1 / (1/\sqrt{100}) = 1$: not significant. With the same average and spread over 400 days, it would be $0.1 / (1/20) = 2$.

:::callout key The t-stat is the Sharpe ratio in disguise
With $T$ years of data and a yearly Sharpe ratio $SR$, the t-statistic of the average return is approximately
$$t \approx SR \times \sqrt{T}.$$
Why: $t = (\bar r / s)\sqrt{n}$, and $\bar r / s$ is a Sharpe ratio. Converting the daily Sharpe ratio to a yearly one, and $n$ days to $T$ years, leaves exactly $SR \times \sqrt{T}$.

So a strategy with a Sharpe ratio of 0.5 needs $(2 / 0.5)^2 = 16$ years of data to reach $t = 2$. A Sharpe ratio of 2 gets there in one year. Low-Sharpe strategies are genuinely hard to tell apart from luck.
:::

## Two kinds of mistake

Think of a smoke alarm. It can go off when there's no fire (a false alarm), or stay silent when there is one (a missed fire). Tests make the same two mistakes:

| | $H_0$ true (no edge) | $H_0$ false (real edge) |
|---|---|---|
| Reject $H_0$ | **Type I error** (false positive), probability $\alpha$ | Correct: power $1 - \beta$ |
| Don't reject | Correct | **Type II error** (false negative), probability $\beta$ |

- A **Type I error** is the false alarm: you conclude there's an edge when there isn't. Its probability is the significance level $\alpha$ you chose.
- A **Type II error** is the missed fire: a real edge exists but your test doesn't detect it. Its probability is called $\beta$ (beta).

**Power**, $1 - \beta$, is the chance of detecting an edge that really exists. It rises with the size of the edge, with more data, and with less noise. Making the alarm less sensitive (a smaller $\alpha$) means fewer false alarms but more missed fires: you can't shrink both mistakes at once without more data.

## What a p-value is not

- It is **not** the probability that $H_0$ is true.
- It is **not** the probability that your strategy will work in future.
- A tiny p-value for a tiny effect may be statistically significant but worthless once trading costs are paid.

Remember Bayes. If only 1 in 100 ideas you test is real, then most "significant" results are still false positives, exactly like the positive medical tests for a rare disease.

## The multiple-testing trap

Test 100 useless strategies at the 5% level, and about **5** will look significant purely by chance, each with a convincing backtest. The chance that *at least one* of the 100 looks significant is $1 - 0.95^{100} \approx 99.4\%$. And researchers rarely test just one idea: they try variations of parameters, of which stocks to trade, and of time periods. Every variation is another test.

Ways to protect yourself:

- **Bonferroni correction:** with $m$ tests, demand $p < \alpha / m$ from each one, which keeps the chance of *any* false positive at $\alpha$ or less. With 100 tests at 5%, each needs $p < 0.0005$.
- **Higher hurdles:** Harvey, Liu and Zhu (2016) argued that new "factors" in finance should clear $t > 3$ rather than $t > 2$, given how many have been tried.
- **Out-of-sample validation:** set some data aside before you start, and test on it only once, at the very end.

The lab below backtests many strategies that are pure noise and shows you the best-looking one. Notice how good it looks, and how it falls apart on fresh data.

:::widget overfitting
{"trials": 100}
:::

:::callout interview Interview insight
"You found a strategy with a t-stat of 2.5. Would you trade it?" A strong answer asks: how many variations were tried? Is there an economic reason it should work? Does it survive trading costs and data it wasn't developed on? Is the effect stable across different time periods?
:::

:::callout key Key takeaways
- Hypothesis testing presumes "no effect" ($H_0$) until the data make luck an unlikely explanation.
- The p-value is the chance of results at least this extreme *if there's no effect*. It's not the chance the effect is real.
- $t = \bar r / (s/\sqrt n)$, and over $T$ years, $t \approx SR\sqrt{T}$.
- Type I: false alarm (probability $\alpha$). Type II: missed effect ($\beta$). Power is $1 - \beta$.
- Many tests mean many false discoveries: correct for it, raise the bar, and keep data aside.
:::

:::quiz
Q: A strategy has 250 daily returns with mean 0.08% and standard deviation 1%. What is the t-statistic of the mean? (2 decimals)
= 0.08/(1/sqrt(250)) ~ 0.5%
H: The t-statistic is the mean divided by its standard error, and the standard error is $\sigma/\sqrt{n}$.
E: $t = 0.08 / (1/\sqrt{250}) = 0.08 \times 15.81 \approx 1.26$ — not significant.

Q: A strategy has an annualised Sharpe ratio of 1.0 and 4 years of history. Approximately what is the t-stat of its mean return?
= 2
H: For a mean return, $t \approx \text{(annual Sharpe ratio)} \times \sqrt{\text{number of years}}$.
E: $t \approx SR\sqrt{T} = 1 \times \sqrt4 = 2$.

Q: A p-value of 0.03 means…
- There is a 3% chance the null hypothesis is true
+ If the null were true, a result at least this extreme would occur about 3% of the time
- There is a 97% chance the strategy is profitable
- The effect size is 3%
H: A p-value is calculated *assuming the null hypothesis is true*. It measures how surprising the data are, not how likely the hypothesis is.
E: A p-value is computed assuming $H_0$ — it says how surprising the data are under the null, not how likely the null is.

Q: You test 40 independent useless signals at the 5% level. What is the expected number of false positives?
= 2 ~ 0
H: Each useless signal has a 5% chance of passing by pure luck. Expected number of false positives = number of tests × that chance.
E: $40 \times 0.05 = 2$.

Q: With the Bonferroni correction for 40 tests and an overall $\alpha$ of 5%, what per-test p-value threshold should you use?
= 0.05/40
H: Bonferroni shares the overall 5% equally among all the tests: divide $\alpha$ by the number of tests.
E: $0.05/40 = 0.00125$.

Q: Which change increases the power of a test for a positive mean return? (Select all that apply.)
+ A longer sample period
+ A larger true effect
- A smaller significance level $\alpha$
+ Lower return volatility
H: Power is the chance of detecting an effect that is really there. Which changes make the signal stand out more from the noise, and which make the test harder to pass?
E: Power rises with more data, bigger effects and less noise. Lowering $\alpha$ makes rejection harder, which *reduces* power.
:::
