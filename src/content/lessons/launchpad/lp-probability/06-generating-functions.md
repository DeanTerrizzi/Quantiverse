---
id: generating-functions
title: Recursions & Generating Functions
summary: Turn probability puzzles into algebra with first-step analysis, waiting times for patterns, gambler's ruin and generating functions.
minutes: 26
xp: 80
tags: probability, recursion, generating functions, markov chains, interviews
added: 0.2.0
---

"How many coin flips, on average, until you see two heads in a row?" Questions like this come up in almost every trading interview. Few of them need clever tricks. They yield to one method, **first-step analysis**: name the states, condition on what happens next, and solve the equations.

## First-step analysis

Let $E$ be the expected number of flips until the first head. Condition on the first flip. With probability $\tfrac12$ it is a head and we are done after 1 flip. Otherwise we have used 1 flip and are back where we started:
$$E = 1 + \tfrac12 \cdot 0 + \tfrac12 E \quad\Rightarrow\quad E = 2.$$
For a coin with heads probability $p$ the same argument gives $E = 1/p$, the mean of a geometric distribution.

:::callout tip The recipe
1. Define states by how much progress you have made.
2. For each state, write "expected remaining time = 1 + average over the next states".
3. Solve the linear equations. Absorbing states have value 0.
:::

## Waiting for patterns

**Two heads in a row (HH).** Let $E_0$ be the expected remaining flips with no progress, and $E_1$ the expected remaining flips when the last flip was a head:
$$E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0, \qquad E_1 = 1 + \tfrac12 \cdot 0 + \tfrac12 E_0.$$
The first equation gives $E_0 = 2 + E_1$. Substituting into the second gives $E_1 = 1 + 1 + E_1/2$, so $E_1 = 4$ and $E_0 = 6$.

**Head then tail (HT).** Now a "wrong" flip after a head is another head, which *keeps* your progress:
$$E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0, \qquad E_1 = 1 + \tfrac12 \cdot 0 + \tfrac12 E_1.$$
So $E_1 = 2$ and $E_0 = 4$. Both patterns have probability $\tfrac14$ at any given position, yet HH takes 50% longer on average. HH can overlap with itself, so its occurrences clump together, leaving longer gaps between clumps.

:::reveal The overlap shortcut (a martingale argument)
Imagine a casino where, before each flip, a new gambler arrives and bets \$1 on the pattern, doubling up on each correct flip. The game is fair, so when the pattern first appears the total paid out equals the expected number of flips. The gamblers still holding winnings are exactly those whose starting point lines up with an **overlap**: a prefix of the pattern that is also a suffix. A fair coin gives
$$E[\text{wait}] = \sum_{k \,:\, \text{prefix}_k = \text{suffix}_k} 2^k.$$
HH: $2^2 + 2^1 = 6$. HT: $2^2 = 4$. HHH: $8 + 4 + 2 = 14$. HTH: $8 + 2 = 10$.
:::

:::exercise
id: pattern-wait
title: Expected wait for a coin pattern
--- prompt
Write `expected_flips(pattern)` returning the expected number of fair-coin flips until `pattern` (a string of `H` and `T`) first appears. Use the overlap formula: add $2^k$ for every $k$ from 1 to the pattern's length for which the length-$k$ prefix equals the length-$k$ suffix.
--- starter
def expected_flips(pattern):
    # add 2**k for every k where pattern[:k] == pattern[-k:]
    pass

print(expected_flips("HH"), expected_flips("HT"))
--- solution
def expected_flips(pattern):
    n = len(pattern)
    return sum(2**k for k in range(1, n + 1) if pattern[:k] == pattern[-k:])

print(expected_flips("HH"), expected_flips("HT"))
--- tests
assert expected_flips("H") == 2, "A single head takes 2 flips on average"
assert expected_flips("HH") == 6, "HH should take 6 flips"
assert expected_flips("HT") == 4, "HT should take 4 flips"
assert expected_flips("HHH") == 14, "HHH should take 14 flips"
assert expected_flips("HTH") == 10, "HTH should take 10 flips"
assert expected_flips("THTH") == 20, "THTH overlaps with itself at length 2"
--- hint
`pattern[:k] == pattern[-k:]` checks whether the first k characters equal the last k. The full pattern (k = n) always counts.
:::

## Gambler's ruin

You start with $k$ dollars and bet \$1 on fair coin flips until you reach $N$ or go broke. Let $P_k$ be the probability of reaching $N$. First-step analysis gives $P_k = \tfrac12 P_{k+1} + \tfrac12 P_{k-1}$, with $P_0 = 0$ and $P_N = 1$. The solution is linear:
$$P_k = \frac{k}{N}.$$
Your wealth is a martingale, so its expected final value equals your starting value: $N P_k = k$. If each bet wins with probability $p \ne \tfrac12$ and $q = 1 - p$,
$$P_k = \frac{1 - (q/p)^k}{1 - (q/p)^N}.$$
A small edge is decisive over long games. That is how casinos stay in business.

The **expected duration** of the fair game satisfies $D_k = 1 + \tfrac12 D_{k+1} + \tfrac12 D_{k-1}$ with $D_0 = D_N = 0$, which gives $D_k = k(N - k)$.

## Probability generating functions

For a random variable taking values $0, 1, 2, \dots$, the **probability generating function** (PGF) is
$$G_X(s) = E[s^X] = \sum_{k \ge 0} P(X = k)\, s^k.$$
It packs the whole distribution into one function, and differentiating it gives the moments:

- $G_X(1) = 1$,
- $G_X'(1) = E[X]$,
- $G_X''(1) = E[X(X - 1)]$, so $\text{Var}(X) = G''(1) + G'(1) - G'(1)^2$.

Its main use: **the PGF of a sum of independent variables is the product of their PGFs.** The sum of $n$ dice has PGF $\left(\tfrac{s + s^2 + \dots + s^6}{6}\right)^n$. Multiplying polynomials is the same operation as convolving their coefficient lists, and NumPy does that in one call.

:::exercise
id: dice-pgf
title: Dice sums by polynomial multiplication
--- prompt
Write `dice_sum_pmf(n)` returning a NumPy array `p` where `p[i]` is the probability that $n$ fair dice sum to $i$, for $i = 0, \dots, 6n$. Build it by raising the single-die PGF to the $n$-th power with `np.convolve`.
--- starter
import numpy as np

def dice_sum_pmf(n):
    die = np.array([0] + [1/6] * 6)   # coefficients of s^0 ... s^6
    # multiply the polynomial by itself n times
    pass

print(dice_sum_pmf(2)[7])
--- solution
import numpy as np

def dice_sum_pmf(n):
    die = np.array([0] + [1/6] * 6)
    p = np.array([1.0])
    for _ in range(n):
        p = np.convolve(p, die)
    return p

print(dice_sum_pmf(2)[7])
--- tests
import numpy as np
p2 = dice_sum_pmf(2)
assert p2 is not None, "Return the array of probabilities"
assert len(p2) == 13, "Two dice: sums 0..12 means 13 entries"
assert abs(p2[7] - 6/36) < 1e-12, "P(sum = 7) with two dice is 6/36"
p3 = dice_sum_pmf(3)
assert abs(p3[10] - 27/216) < 1e-12, "P(sum = 10) with three dice is 27/216"
assert abs(p3.sum() - 1) < 1e-12, "Probabilities must sum to 1"
assert abs(np.dot(np.arange(len(p3)), p3) - 10.5) < 1e-9, "The mean of three dice is 10.5"
--- hint
Start from `p = np.array([1.0])` (the PGF of the constant 0) and repeat `p = np.convolve(p, die)` n times.
:::

Other useful PGFs: Bernoulli $1 - p + ps$; binomial $(1 - p + ps)^n$; Poisson $e^{\lambda(s - 1)}$. Multiply two Poisson PGFs and you get $e^{(\lambda_1 + \lambda_2)(s - 1)}$: a sum of independent Poissons is Poisson.

## Branching processes and extinction

Each cell independently dies (probability $\tfrac14$) or splits in two (probability $\tfrac34$). Starting from one cell, what is the probability the colony eventually dies out? Condition on the first generation. Extinction happens if every child's line dies out, so the extinction probability $\pi$ solves $\pi = G(\pi)$, where $G$ is the offspring PGF:
$$\pi = \tfrac14 + \tfrac34 \pi^2 \quad\Rightarrow\quad 3\pi^2 - 4\pi + 1 = 0 \quad\Rightarrow\quad \pi \in \left\{\tfrac13, 1\right\}.$$
The answer is the **smallest** non-negative root, $\tfrac13$. When the mean number of offspring is above 1, survival forever has positive probability.

## Moment generating and characteristic functions

The **moment generating function** $M_X(t) = E[e^{tX}]$ plays the same role for continuous variables. For $X \sim N(\mu, \sigma^2)$,
$$M_X(t) = e^{\mu t + \frac12 \sigma^2 t^2}.$$
Set $t = 1$ and you get $E[e^X] = e^{\mu + \sigma^2/2}$, the lognormal mean behind every GBM calculation. The **characteristic function** $\varphi_X(u) = E[e^{iuX}]$ always exists. It is the foundation of Fourier option pricing, which you will meet in the Heston lesson.

:::callout interview Interview habit
Say your states out loud before writing equations ("let $E_1$ be the expected flips remaining given the last flip was H"). Interviewers care more about a clean setup than fast algebra, and a clean setup usually makes the algebra fast anyway.
:::

:::quiz
Q: What is the expected number of fair-coin flips until two heads in a row?
= 6
E: $E_0 = 1 + \tfrac12E_1 + \tfrac12E_0$ and $E_1 = 1 + \tfrac12E_0$ give $E_0 = 6$.

Q: What is the expected number of fair-coin flips until the pattern HT appears?
= 4
E: After the first H, any further H keeps your progress, so you just wait for a T: $2 + 2 = 4$.

Q: A gambler with \$3 bets \$1 on fair flips until reaching \$10 or going broke. What is the probability of reaching \$10?
= 3/10
E: For a fair game $P_k = k/N = 3/10$.

Q: In that same game, what is the expected number of bets until it ends?
= 21
E: $D_k = k(N - k) = 3 \times 7 = 21$.

Q: A random variable has PGF $G(s) = e^{2(s - 1)}$. What is its variance?
= 2
E: This is the Poisson PGF with $\lambda = 2$; Poisson variance equals its mean.

Q: Each cell dies with probability 1/4 or splits in two with probability 3/4. Starting from one cell, what is the probability the population eventually dies out?
= 1/3
E: Solve $\pi = \tfrac14 + \tfrac34\pi^2$; the roots are $\tfrac13$ and $1$; take the smallest.

Q: Why do HH and HT have different expected waiting times even though each has probability 1/4 at any position?
+ HH overlaps with itself, so its occurrences clump together and the gaps between clumps are longer
- HH is less likely than HT
- The coin has memory
- HT can only start on an odd flip
E: Both patterns occur at the same average *rate*, but HH comes in clusters, which pushes the *first* occurrence later.
:::
