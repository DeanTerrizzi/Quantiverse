---
id: probability
title: Probability Essentials
description: Rules, distributions and the tricks behind interview puzzles.
icon: Dices
---

Q: State Bayes' theorem.
A: $$P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}$$ The posterior is the likelihood times the prior, normalised by the evidence.

Q: Law of total probability
A: If $B_1, \dots, B_n$ partition the sample space, $P(A) = \sum_i P(A \mid B_i)\,P(B_i)$.

Q: Linearity of expectation
A: $\E[X + Y] = \E[X] + \E[Y]$ — always, **even if $X$ and $Y$ are dependent**.

Q: Variance of a sum
A: $\Var(X + Y) = \Var(X) + \Var(Y) + 2\Cov(X, Y)$.

Q: Mean and variance of a Binomial$(n, p)$
A: Mean $np$, variance $np(1-p)$.

Q: Mean of a Geometric$(p)$ (number of trials until the first success)
A: $1/p$. Expected rolls of a die until a six: 6.

Q: Poisson$(\lambda)$ mean and variance
A: Both equal $\lambda$. PMF: $P(K = k) = e^{-\lambda}\lambda^k / k!$.

Q: Exponential$(\lambda)$ key property
A: Memorylessness: $P(T > s + t \mid T > s) = P(T > t)$. Mean $1/\lambda$.

Q: Standard normal: $P(|Z| < 1.96)$
A: About 95%. Also: $P(|Z|<1) \approx 68\%$, $P(|Z|<2) \approx 95.4\%$, $P(|Z|<3) \approx 99.7\%$.

Q: Central Limit Theorem
A: For i.i.d. $X_i$ with mean $\mu$ and variance $\sigma^2$: $\sqrt{n}(\bar X_n - \mu) / \sigma \to N(0,1)$. The standard error of the mean is $\sigma/\sqrt n$.

Q: Expected number of fair-coin flips until two heads in a row (HH)
A: 6. (For HT it is only 4 — patterns that overlap themselves take longer.)

Q: Birthday problem: how many people for a >50% chance of a shared birthday?
A: 23.

Q: Coupon collector: expected draws to collect all $n$ coupons
A: $n H_n = n\left(1 + \tfrac12 + \dots + \tfrac1n\right) \approx n \ln n + 0.577n$.

Q: Indicator-variable trick
A: Write a count as $N = \sum_i \mathbf{1}_{A_i}$, then $\E[N] = \sum_i P(A_i)$. Cracks “expected number of …” puzzles.

Q: Variance of a uniform on $[a, b]$
A: $(b - a)^2 / 12$.
