---
id: random-walks-martingales
title: Random Walks & Martingales
summary: The simplest model of a price, the gambler's ruin, and the mathematics of a fair game.
minutes: 20
xp: 60
tags: stochastic processes, martingales, gambler's ruin
---

A **stochastic process** is a random quantity evolving over time: a price, an interest rate, your bankroll at a casino. The simplest — and still one of the most useful — is the random walk.

## The simple random walk

Start at $S_0 = 0$. Each step, move $+1$ with probability $p$ or $-1$ with probability $q = 1 - p$:
$$S_n = X_1 + X_2 + \dots + X_n, \qquad X_i = \pm 1.$$

Each step has mean $p - q$ and variance $1 - (p-q)^2 = 4pq$, so
$$\E[S_n] = n(p - q), \qquad \Var(S_n) = 4npq.$$

For the symmetric walk ($p = \tfrac12$), the mean stays at 0 but the typical distance from the origin grows like $\sqrt{n}$. This is **diffusion**: uncertainty grows with the square root of time.

:::widget random-walk
{"steps": 400, "p": 0.5, "paths": 15}
:::

## Martingales: fair games

A process $M_n$ is a **martingale** if, given everything known up to time $n$ (the history $\mathcal{F}_n$), its expected next value equals its current value:
$$\E[M_{n+1} \mid \mathcal{F}_n] = M_n.$$

A gambler's wealth in a fair game is a martingale: on average you expect to stay where you are. The symmetric random walk is a martingale. With $p > \tfrac12$ the walk drifts upward — a **submartingale**.

Why quants care: **in an efficient, risk-neutral world, discounted prices are martingales.** This is the foundation of derivatives pricing — prices are expectations, and expectations of martingales are easy.

:::callout key Key idea
Martingales formalise "no predictable profit". If discounted prices are martingales, no trading strategy can produce a positive expected profit without risk — the mathematical content of "no free lunch".
:::

## Optional stopping

If you stop a martingale at a (well-behaved) stopping time $\tau$ — a rule that decides when to stop using only past information — then
$$\E[M_\tau] = M_0.$$
No clever stopping rule beats a fair game. (The fine print: $\tau$ must be bounded or satisfy integrability conditions. The "double your bet after every loss" strategy *seems* to beat this, but requires unbounded wealth and unbounded time.)

## The gambler's ruin

You start with $k$ dollars and bet \$1 per round until you reach $N$ or go broke. With a fair game, optional stopping gives
$$\E[S_\tau] = k \quad\Rightarrow\quad N\cdot P(\text{reach } N) + 0 \cdot P(\text{ruin}) = k \quad\Rightarrow\quad P(\text{reach } N) = \frac{k}{N}.$$

With a biased game ($p \ne q$), the answer is
$$P(\text{reach } N) = \frac{1 - (q/p)^k}{1 - (q/p)^N}.$$

Even a small house edge is devastating over long play: at $p = 0.49$, starting with \$50 and aiming for \$100, your chance of success is only about 12%.

:::callout example Worked example: expected duration
For a fair walk starting at $k$ with absorbing barriers 0 and $N$, the process $S_n^2 - n$ is also a martingale. Optional stopping gives $\E[\tau] = k(N - k)$. Starting at \$50 with target \$100, the game lasts 2,500 rounds on average.
:::

:::callout interview Interview insight
Martingale arguments solve many interview problems instantly. Whenever a game is "fair", ask: *what is a martingale here, and what does optional stopping tell me?*
:::

:::quiz
Q: A symmetric random walk takes 100 steps. What is the standard deviation of its final position?
= 10 ~ 0
E: $\Var(S_n) = 4npq = 100$ for $p = q = \tfrac12$, so the standard deviation is 10.

Q: In a fair game you start with \$30 and stop when you reach \$100 or go broke. What is the probability of reaching \$100?
= 0.3
E: For a fair game $P = k/N = 30/100 = 0.3$.

Q: Which of these is a martingale? (Select all that apply.)
+ A symmetric simple random walk
- A random walk with $p = 0.6$
+ Your wealth when repeatedly betting on fair coin flips
- The running maximum of a random walk
E: Fair games are martingales. A biased walk drifts, and a running maximum can only increase (submartingale).

Q: For the fair game starting at \$30 with barriers 0 and 100, what is the expected number of rounds until it ends?
= 2100 ~ 0
E: $\E[\tau] = k(N - k) = 30 \times 70 = 2100$.

Q: A biased walk has $p = 0.6$. What is $\E[S_{50}]$?
= 10 ~ 0
E: $\E[S_n] = n(p - q) = 50 \times 0.2 = 10$.
:::
