---
id: markov-chains
title: Markov Chains & Hitting Times
summary: Transition matrices, stationary distributions and first-step analysis — the systematic way to crack waiting-time puzzles.
minutes: 20
xp: 60
tags: markov chains, expected value, interviews
---

A **Markov chain** is a process whose future depends only on its present state, not on how it got there. That "memorylessness" makes many complicated-looking problems — credit ratings, market regimes, coin-pattern puzzles — solvable with a little linear algebra.

## States and transitions

A chain on states $\{1, \dots, k\}$ is described by a **transition matrix** $P$ with entries
$$P_{ij} = P(X_{n+1} = j \mid X_n = i),$$
each row summing to 1. The $n$-step transition probabilities are the entries of $P^n$.

:::callout example Example: a market regime model
Suppose markets are either *calm* (C) or *stressed* (S), with
$$P = \begin{pmatrix} 0.95 & 0.05 \\ 0.20 & 0.80 \end{pmatrix}.$$
From calm, there's a 5% chance per day of entering stress; stressed periods last on average $1/0.2 = 5$ days.
:::

## Stationary distribution

A distribution $\pi$ (a row vector) is **stationary** if $\pi P = \pi$: once there, the chain stays there in distribution. For a well-behaved (irreducible, aperiodic) chain, the chain converges to $\pi$ from any start, and $\pi_i$ is the long-run fraction of time spent in state $i$.

For the regime model, balance the flows: $0.05\,\pi_C = 0.20\,\pi_S$, with $\pi_C + \pi_S = 1$, giving $\pi_C = 0.8$, $\pi_S = 0.2$. Markets are stressed 20% of the time.

## First-step analysis

To find the expected time to reach a target, define $E_i$ as the expected number of steps to hit the target from state $i$, and **condition on the first step**:
$$E_i = 1 + \sum_j P_{ij}\,E_j, \qquad E_{\text{target}} = 0.$$
This gives a linear system — usually tiny.

:::callout example Worked example: waiting for HH
Flip a fair coin until you see two heads in a row. States: 0 (no progress), 1 (last flip was H), and HH (done).
$$E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0, \qquad E_1 = 1 + \tfrac12 \cdot 0 + \tfrac12 E_0.$$
Solving: $E_1 = 4$, $E_0 = 6$. Waiting for HT takes only 4 flips, because a failed attempt at HT never sends you all the way back.
:::

The same method gives absorption probabilities: let $h_i$ be the probability of hitting state A before state B from $i$, then $h_i = \sum_j P_{ij}h_j$ with $h_A = 1$ and $h_B = 0$. The gambler's ruin is exactly this.

## Markov chains in finance

- **Credit rating migration:** rating agencies publish annual transition matrices between AAA, AA, …, default. Multi-year default probabilities come from matrix powers.
- **Regime-switching models:** volatility or returns depend on a hidden Markov state (calm vs. crisis).
- **Order-book models:** the queue at the best price evolves as a chain driven by arrivals and cancellations.
- **MCMC:** Markov chain Monte Carlo samples from complicated posterior distributions in Bayesian estimation.

:::callout interview Interview insight
For "expected number of flips/rolls until pattern X" questions, immediately say: *"I'll set up states for my progress through the pattern and use first-step analysis."* It works every time, and interviewers love seeing the structure before the algebra.
:::

:::quiz
Q: In the regime model above, what is the probability of being stressed two days from now, given calm today? (decimal)
H: Two paths reach S: C→C→S and C→S→S.
= 0.95*0.05 + 0.05*0.8
E: $0.95 \times 0.05 + 0.05 \times 0.80 = 0.0475 + 0.04 = 0.0875$.

Q: A two-state chain has $P(A \to B) = 0.1$ and $P(B \to A) = 0.3$. What is the long-run fraction of time spent in A?
= 0.75
E: Balance: $0.1\,\pi_A = 0.3\,\pi_B$ and $\pi_A + \pi_B = 1$ give $\pi_A = 0.75$.

Q: What is the expected number of fair-coin flips until you see HT?
= 4 ~ 0
E: Wait for the first H (2 flips on average), then for the first T after it (2 more): 4.

Q: What is the expected number of fair-die rolls until you roll two sixes in a row?
H: States: 0 (no progress), 1 (last roll was a six). $E_0 = 1 + \frac16 E_1 + \frac56 E_0$ and $E_1 = 1 + \frac56 E_0$.
= 42 ~ 0
E: From the first equation $E_0 = 6 + E_1$; substituting, $E_1 = 1 + \frac56(6 + E_1)$ gives $E_1 = 36$ and $E_0 = 42$.

Q: What property defines a Markov chain?
+ The next state depends only on the current state
- All states are visited equally often
- The transition matrix is symmetric
- The chain eventually stops
E: The Markov property: given the present, the future is independent of the past.
:::
