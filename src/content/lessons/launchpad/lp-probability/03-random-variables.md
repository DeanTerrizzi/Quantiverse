---
id: random-variables
title: Random Variables & Expectation
summary: PMFs, PDFs, expectation, variance, covariance — and the indicator trick that cracks interview puzzles.
minutes: 20
xp: 60
tags: probability, expectation, variance
---

A **random variable** is a number whose value depends on chance: tomorrow's return, the number of defaults in a loan book, the payoff of an option. Expectation and variance are the two numbers you'll compute more than any others in your career.

## Discrete and continuous

A **discrete** random variable takes countably many values with a **probability mass function** (PMF) $p(x) = P(X = x)$. A die roll has $p(x) = 1/6$ for $x = 1, \dots, 6$.

A **continuous** random variable has a **density** $f(x)$ with $P(a \le X \le b) = \int_a^b f(x)\,dx$. Any single point has probability zero; only intervals carry probability.

Both have a **cumulative distribution function** $F(x) = P(X \le x)$, which rises from 0 to 1.

## Expectation

The expectation is the probability-weighted average:

$$\E[X] = \sum_x x\,p(x) \qquad\text{or}\qquad \E[X] = \int x f(x)\,dx.$$

For a die, $\E[X] = \frac{1+2+3+4+5+6}{6} = 3.5$. More generally, for any function $g$:
$$\E[g(X)] = \sum_x g(x)\,p(x).$$

:::callout key Linearity of expectation
$$\E[aX + bY + c] = a\,\E[X] + b\,\E[Y] + c$$
This holds **whether or not $X$ and $Y$ are independent**. It is the most powerful tool in puzzle-solving.
:::

## The indicator trick

To find the expected number of things that happen, write the count as a sum of **indicators** — variables equal to 1 if an event happens and 0 otherwise. Since $\E[\mathbf{1}_A] = P(A)$:

$$\E\Big[\sum_i \mathbf{1}_{A_i}\Big] = \sum_i P(A_i).$$

:::callout example Worked example: hat check
$n$ people check their hats, which are returned at random. How many people expect to get their own hat back? Let $\mathbf{1}_i$ indicate person $i$ gets theirs; $P = 1/n$. Then
$$\E[\text{matches}] = \sum_{i=1}^n \frac1n = 1,$$
for **every** $n$ — even though the events are dependent. Computing the full distribution is hard; the expectation is one line.
:::

## Variance and standard deviation

Variance measures spread around the mean:
$$\Var(X) = \E\big[(X - \E X)^2\big] = \E[X^2] - (\E X)^2.$$

The standard deviation $\sigma = \sqrt{\Var(X)}$ has the same units as $X$ — in finance, **volatility** is the standard deviation of returns. Two scaling rules:
$$\Var(aX + b) = a^2 \Var(X), \qquad \sigma(aX + b) = |a|\,\sigma(X).$$

For a die: $\E[X^2] = \frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6}$, so $\Var(X) = \frac{91}{6} - 3.5^2 = \frac{35}{12} \approx 2.92$.

## Covariance and correlation

Covariance measures whether two variables move together:
$$\Cov(X, Y) = \E[XY] - \E[X]\,\E[Y].$$
Correlation rescales it to $[-1, 1]$:
$$\rho = \frac{\Cov(X,Y)}{\sigma_X \sigma_Y}.$$

The variance of a sum needs the covariance:
$$\Var(X + Y) = \Var(X) + \Var(Y) + 2\Cov(X, Y).$$
This single formula is the mathematical basis of diversification: assets with low or negative covariance reduce portfolio risk.

:::callout warning Independence vs. zero correlation
Independent variables have zero correlation, but **zero correlation does not imply independence**. If $X \sim N(0,1)$ and $Y = X^2$, then $\Cov(X, Y) = \E[X^3] = 0$, yet $Y$ is completely determined by $X$. Correlation only detects *linear* relationships.
:::

:::callout interview Interview insight
"What's the expected maximum of two dice?" Use $P(\max \le k) = (k/6)^2$, so $P(\max = k) = \frac{k^2 - (k-1)^2}{36} = \frac{2k-1}{36}$, giving $\E[\max] = \sum_k k\frac{2k-1}{36} = \frac{161}{36} \approx 4.47$. The CDF route is often the fastest way to handle maxima and minima.
:::

:::quiz
Q: You roll a fair die and receive the square of the number shown (in dollars). What is the expected payout?
= 91/6
E: $\E[X^2] = (1 + 4 + 9 + 16 + 25 + 36)/6 = 91/6 \approx 15.17$.

Q: 10 people each roll a fair die. What is the expected number of people who roll a six?
= 10/6
E: Sum of indicators: $10 \times \tfrac16 \approx 1.667$.

Q: $\Var(X) = 4$. What is $\Var(3X - 7)$?
= 36 ~ 0
E: $\Var(aX + b) = a^2\Var(X) = 9 \times 4 = 36$. The shift by $-7$ doesn't change the spread.

Q: $\sigma_X = 0.2$, $\sigma_Y = 0.3$ and $\rho = -0.5$. What is $\Var(X + Y)$?
= 0.07
E: $0.04 + 0.09 + 2(-0.5)(0.2)(0.3) = 0.13 - 0.06 = 0.07$.

Q: Which statements are always true? (Select all that apply.)
+ $\E[X + Y] = \E[X] + \E[Y]$
- $\E[XY] = \E[X]\,\E[Y]$
- $\Var(X + Y) = \Var(X) + \Var(Y)$
+ $\Var(X) \ge 0$
E: Linearity of expectation always holds and variance is never negative. The product rule and additive variance need independence (or zero covariance).

Q: A fair coin is flipped 3 times. What is the expected number of times the pattern HH appears (overlapping counts, e.g. HHH contains 2)?
= 0.5
E: There are 2 positions where HH can start, each with probability $1/4$. By linearity, $2 \times \tfrac14 = 0.5$.
:::
