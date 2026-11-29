---
id: hypothesis-testing
title: Hypothesis Testing & p-Values
summary: Is that strategy really profitable, or just lucky? Tests, p-values, errors, power and the multiple-testing trap.
minutes: 18
xp: 55
tags: statistics, hypothesis testing, multiple testing
---

Every quant researcher faces the same question daily: **is this pattern real, or noise?** Hypothesis testing gives a disciplined — if imperfect — answer.

## The setup

1. State a **null hypothesis** $H_0$ — the boring explanation ("the strategy's true mean return is zero").
2. State an **alternative** $H_1$ ("the mean is positive").
3. Compute a **test statistic** whose distribution under $H_0$ you know.
4. Compute the **p-value**: the probability, *if $H_0$ were true*, of a statistic at least as extreme as the one observed.
5. Reject $H_0$ if the p-value is below a pre-chosen **significance level** $\alpha$ (often 5%).

## The t-test for a mean return

With $n$ returns, sample mean $\bar r$ and standard deviation $s$:
$$t = \frac{\bar r - 0}{s/\sqrt n}.$$
Under $H_0$ (and approximate normality), $t$ follows a Student-t distribution, close to $N(0,1)$ for large $n$. A $t$ above about 1.96 is "significant at 5%" (two-sided).

:::callout key The t-stat is the Sharpe ratio in disguise
With $T$ years of data and annualised Sharpe ratio $SR$, the t-statistic of the mean return is approximately
$$t \approx SR \times \sqrt{T}.$$
A strategy with Sharpe 0.5 needs about 16 years of data to reach $t = 2$. A Sharpe of 2 gets there in one year. Low-Sharpe strategies are genuinely hard to validate.
:::

## Two kinds of error

| | $H_0$ true (no edge) | $H_0$ false (real edge) |
|---|---|---|
| Reject $H_0$ | **Type I error** (false positive), probability $\alpha$ | Correct: power $1 - \beta$ |
| Don't reject | Correct | **Type II error** (false negative), probability $\beta$ |

**Power** is the probability of detecting an effect that really exists. It rises with the effect size, the sample size, and lower noise.

## What a p-value is not

- It is **not** the probability that $H_0$ is true.
- It is **not** the probability your strategy will work out of sample.
- A tiny p-value with a tiny effect may be statistically significant but economically useless after costs.

Remember Bayes: if most ideas you test are false, a "significant" result is still likely to be a false positive.

## The multiple-testing trap

Test 100 useless strategies at the 5% level and you expect about **5 false discoveries** — each with a convincing backtest. Researchers rarely test just one idea; they try variations of parameters, universes and time periods.

Corrections:

- **Bonferroni:** to keep the overall false-positive chance at $\alpha$ across $m$ tests, require $p < \alpha/m$ for each.
- **Higher hurdles:** Harvey, Liu & Zhu (2016) argued that new factors in finance should clear $t > 3$ rather than $t > 2$, given how many have been tried.
- **Out-of-sample validation:** hold data back and touch it once.

:::widget overfitting
{"trials": 100}
:::

:::callout interview Interview insight
"You found a strategy with a t-stat of 2.5. Would you trade it?" A strong answer asks: how many variations were tried? Is there an economic rationale? Does it survive costs and out-of-sample data? Is the effect stable across time periods?
:::

:::quiz
Q: A strategy has 250 daily returns with mean 0.08% and standard deviation 1%. What is the t-statistic of the mean? (2 decimals)
= 0.08/(1/sqrt(250)) ~ 0.5%
E: $t = 0.08 / (1/\sqrt{250}) = 0.08 \times 15.81 \approx 1.26$ — not significant.

Q: A strategy has an annualised Sharpe ratio of 1.0 and 4 years of history. Approximately what is the t-stat of its mean return?
= 2
E: $t \approx SR\sqrt{T} = 1 \times \sqrt4 = 2$.

Q: A p-value of 0.03 means…
- There is a 3% chance the null hypothesis is true
+ If the null were true, a result at least this extreme would occur about 3% of the time
- There is a 97% chance the strategy is profitable
- The effect size is 3%
E: A p-value is computed assuming $H_0$ — it says how surprising the data are under the null, not how likely the null is.

Q: You test 40 independent useless signals at the 5% level. What is the expected number of false positives?
= 2 ~ 0
E: $40 \times 0.05 = 2$.

Q: With the Bonferroni correction for 40 tests and an overall $\alpha$ of 5%, what per-test p-value threshold should you use?
= 0.05/40
E: $0.05/40 = 0.00125$.

Q: Which change increases the power of a test for a positive mean return? (Select all that apply.)
+ A longer sample period
+ A larger true effect
- A smaller significance level $\alpha$
+ Lower return volatility
E: Power rises with more data, bigger effects and less noise. Lowering $\alpha$ makes rejection harder, which *reduces* power.
:::
