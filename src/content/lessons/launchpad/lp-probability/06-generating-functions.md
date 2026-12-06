---
id: generating-functions
title: Recursions & Generating Functions
summary: Turn probability puzzles into algebra with first-step analysis, waiting times for patterns, gambler's ruin and generating functions.
minutes: 32
xp: 80
tags: probability, recursion, generating functions, markov chains, interviews
added: 0.2.0
requires: random-variables, conditional-probability
---

"How many coin flips, on average, until you see two heads in a row?" Questions like this come up in almost every trading interview. They look like they need a clever trick, but nearly all of them give way to one method, **first-step analysis**:

1. describe where you are in the process (your **state**);
2. ask what happens after just one more step;
3. turn that into equations, and solve them.

This lesson teaches the method, uses it on several famous problems, and then introduces **generating functions**, a tool that turns whole probability distributions into ordinary algebra.

## First-step analysis

Start with the simplest question: how many flips of a fair coin, on average, until the first head? Call the answer $E$.

Look at just the first flip:

- With probability $\tfrac12$ it's a head. You're done, having used 1 flip.
- With probability $\tfrac12$ it's a tail. You've used 1 flip and you're exactly back where you started, so you expect $E$ *more* flips.

Putting that into one equation:

$$E = 1 + \tfrac12 \cdot 0 + \tfrac12 E$$

:::symbols
**In words:** the expected wait is the flip you just made, plus nothing more if it was a head, plus a fresh start if it was a tail.
$1$ — the first flip, which you always use
$\tfrac12 \cdot 0$ — heads: no more flips needed
$\tfrac12 E$ — tails: back to the start, still expecting $E$ more flips
:::

Solve it like any equation: subtract $\tfrac12 E$ from both sides to get $\tfrac12 E = 1$, so $E = 2$. For a coin that lands heads with probability $p$, the same argument gives $E = 1/p$, the mean of the geometric distribution.

:::callout tip The recipe
1. Define states by how much progress you've made.
2. For each state, write: expected remaining time = 1 + the average of the expected remaining times of wherever you go next.
3. Solve the equations. The finish line (an **absorbing state**, one you never leave) has 0 remaining time.
:::

## Waiting for patterns

**Two heads in a row (HH).** You need two states:

- $E_0$: the expected number of flips still needed when you have no progress (at the start, or just after a tail);
- $E_1$: the expected number still needed when your last flip was a head.

From each state, flip once more and see where you land:

- From no progress: a head moves you to state 1, a tail leaves you at state 0. So $E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0$.
- From state 1: a head finishes the pattern; a tail wipes out your progress. So $E_1 = 1 + \tfrac12 \cdot 0 + \tfrac12 E_0$.

Solving: the first equation simplifies to $E_0 = 2 + E_1$. Put that into the second: $E_1 = 1 + \tfrac12(2 + E_1) = 2 + \tfrac12 E_1$, so $E_1 = 4$ and $E_0 = 6$. On average you wait **6 flips** for HH.

**Head then tail (HT).** The states are the same, but the moves differ. After a head, a "wrong" flip is another head, and that *keeps* your progress: you still have a head to build on.

$$E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0, \qquad E_1 = 1 + \tfrac12 \cdot 0 + \tfrac12 E_1.$$

The second equation gives $E_1 = 2$, then the first gives $E_0 = 4$.

So HH takes 6 flips on average but HT only 4, even though both patterns have the same $\tfrac14$ chance of appearing at any given spot. The difference is **overlap**. HH can overlap with itself (HHH contains it twice), so its appearances tend to come in clumps, with longer gaps between clumps. HT can't overlap with itself, so its appearances are spread out more evenly.

:::reveal Going deeper: the overlap shortcut (a martingale argument)
A **martingale** is a fair game: your expected wealth after the next bet equals your wealth now.

Imagine a casino where, before each flip, a new gambler arrives and bets \$1 on the pattern, doubling up on each correct flip and losing everything on a wrong one. The game is fair, so when the pattern first appears, the total the casino has paid out equals, on average, the total it took in: one dollar per flip. The gamblers still holding winnings at that moment are exactly those whose starting point lines up with an **overlap**: a beginning of the pattern that is also an ending of it. For a fair coin this gives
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

You start with $k$ dollars and bet \$1 at a time on fair coin flips, until you either reach a target of $N$ dollars or go broke. What's the chance you reach $N$? Call it $P_k$.

First-step analysis again: after one bet you have either $k + 1$ or $k - 1$ dollars, each with probability $\tfrac12$. So
$$P_k = \tfrac12 P_{k+1} + \tfrac12 P_{k-1}, \qquad P_0 = 0, \quad P_N = 1.$$
(Going broke means you can never reach $N$; reaching $N$ means you've done it.) The solution is a straight line:

$$P_k = \frac{k}{N}$$

There's a neat reason. In a fair game your *expected* wealth never changes, so it's still $k$ at the end. At the end you have either $N$ (with probability $P_k$) or 0, so $N \times P_k = k$. A game where expected future wealth always equals current wealth is called a **martingale**, and that one-line argument is the kind interviewers love.

If each bet instead wins with probability $p \ne \tfrac12$ (and loses with $q = 1 - p$):

$$P_k = \frac{1 - (q/p)^k}{1 - (q/p)^N}$$

:::symbols
**In words:** the chance of reaching your target when each bet is slightly unfair; $q/p$ measures how badly the odds are against you.
$p$, $q$ — the chances of winning and losing each \$1 bet
$k$ — the money you start with
$N$ — the target you stop at
:::

:::callout example Worked example: a tiny edge, decisive
Start with \$10, aim for \$20, and win each bet with probability 0.49 instead of 0.50.
1. $q/p = 0.51/0.49 \approx 1.0408$.
2. $(q/p)^{10} \approx 1.492$ and $(q/p)^{20} \approx 2.226$.
3. $P_{10} = (1 - 1.492)/(1 - 2.226) \approx 0.40$.

A one-percentage-point disadvantage per bet cut your chance from 50% to about 40%. Over long games, a small edge decides everything. That's how casinos stay in business.
:::

The **expected length** of the fair game, $D_k$, satisfies $D_k = 1 + \tfrac12 D_{k+1} + \tfrac12 D_{k-1}$ with $D_0 = D_N = 0$, which gives $D_k = k(N - k)$. Starting with \$10 and aiming for \$20 takes $10 \times 10 = 100$ bets on average.

## Probability generating functions

Here's a different trick: store a whole distribution as a single function. For a random variable that takes the values $0, 1, 2, \dots$, the **probability generating function** (PGF) is

$$G_X(s) = E[s^X] = \sum_{k \ge 0} P(X = k)\, s^k$$

:::symbols
**In words:** a polynomial whose coefficients are the probabilities; the power of $s$ next to each probability records which value it belongs to.
$s$ — a placeholder variable; it has no meaning of its own, it just keeps the values apart
$P(X = k)\, s^k$ — the chance of the value $k$, tagged with $s^k$
:::

For one fair coin counting heads, $G(s) = \tfrac12 + \tfrac12 s$: probability $\tfrac12$ of 0 heads, $\tfrac12$ of 1. For a die, $G(s) = \tfrac16(s + s^2 + \cdots + s^6)$.

The PGF's superpower: **the PGF of a sum of independent random variables is the product of their PGFs.** When you multiply polynomials, the exponents add, and adding exponents is exactly adding the values. Two coins: $(\tfrac12 + \tfrac12 s)^2 = \tfrac14 + \tfrac12 s + \tfrac14 s^2$: probabilities $\tfrac14$, $\tfrac12$, $\tfrac14$ of 0, 1 and 2 heads, just as you counted in *Random Variables & Expectation*. The sum of $n$ dice has PGF $\left(\tfrac{s + s^2 + \dots + s^6}{6}\right)^n$.

PGFs also hand you the mean and variance through derivatives (each derivative brings the exponent $k$ down in front):

- $G_X(1) = 1$, because the probabilities add up to 1;
- $G_X'(1) = E[X]$;
- $G_X''(1) = E[X(X - 1)]$, so $\Var(X) = G''(1) + G'(1) - G'(1)^2$.

On a computer, multiplying polynomials is the same as **convolving** their lists of coefficients, which NumPy does in one call.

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

Other useful PGFs: Bernoulli $1 - p + ps$; binomial $(1 - p + ps)^n$; Poisson $e^{\lambda(s - 1)}$. Multiply two Poisson PGFs and you get $e^{(\lambda_1 + \lambda_2)(s - 1)}$, which is again a Poisson PGF: the sum of independent Poisson counts is Poisson.

## Branching processes and extinction

Each cell in a colony independently either dies (probability $\tfrac14$) or splits in two (probability $\tfrac34$). Starting from one cell, what's the chance the colony eventually dies out completely? Call it $\pi$.

First-step analysis on the first cell:
- it dies straight away, with probability $\tfrac14$; or
- it splits, with probability $\tfrac34$, and then the colony dies out only if *both* new cells' families die out. Each does so with probability $\pi$, independently, so both do with probability $\pi^2$.

$$\begin{gathered} \pi = \tfrac14 + \tfrac34 \pi^2 \\ \Rightarrow\quad 3\pi^2 - 4\pi + 1 = 0 \\ \Rightarrow\quad (3\pi - 1)(\pi - 1) = 0. \end{gathered}$$

So $\pi$ is $\tfrac13$ or 1. The right-hand side of the first equation is just the offspring PGF evaluated at $\pi$, and a standard result says the answer is always the **smallest** non-negative solution of $\pi = G(\pi)$: here $\tfrac13$. In general, when each cell has more than one offspring on average, the colony has a real chance of surviving forever.

## Moment generating and characteristic functions

This section is optional on a first read; you'll need it in the advanced tracks.

The **moment generating function** $M_X(t) = E[e^{tX}]$ does the PGF's job for any random variable, continuous ones included. For a normal $X \sim N(\mu, \sigma^2)$,
$$M_X(t) = e^{\mu t + \frac12 \sigma^2 t^2}.$$
Set $t = 1$ and you get $E[e^X] = e^{\mu + \sigma^2/2}$: the lognormal mean from *The Distribution Zoo*, which sits behind every stock-price calculation in the Black–Scholes world.

The **characteristic function** $\varphi_X(u) = E[e^{iuX}]$ uses the imaginary number $i = \sqrt{-1}$, and unlike the MGF it always exists. It's the foundation of Fourier option pricing, which you'll meet in the Heston lesson.

:::callout interview Interview habit
Say your states out loud before writing equations: "let $E_1$ be the expected flips remaining given the last flip was H." Interviewers care more about a clean setup than fast algebra, and a clean setup usually makes the algebra fast anyway.
:::

:::callout key Key takeaways
- First-step analysis: define states, condition on the next step, solve the equations.
- Patterns that overlap with themselves (HH) take longer to appear than ones that don't (HT).
- Fair-game (martingale) arguments give gambler's ruin in one line: $P_k = k/N$. A small edge changes everything over long games.
- A PGF stores a distribution as a polynomial; sums of independent variables multiply PGFs.
- Extinction probability is the smallest solution of $\pi = G(\pi)$.
:::

:::quiz
Q: What is the expected number of fair-coin flips until two heads in a row?
= 6
H: Let $E_0$ be the expected number of flips from scratch and $E_1$ the expected number when the last flip was H. Write one equation for each by asking what the next flip does, then solve them together.
E: $E_0 = 1 + \tfrac12E_1 + \tfrac12E_0$ and $E_1 = 1 + \tfrac12E_0$ give $E_0 = 6$.

Q: What is the expected number of fair-coin flips until the pattern HT appears?
= 4
H: First you wait for an H, which takes 2 flips on average. After that, extra H's don't undo your progress: you only need a T. How long is that wait on average?
E: After the first H, any further H keeps your progress, so you just wait for a T: $2 + 2 = 4$.

Q: A gambler with \$3 bets \$1 on fair flips until reaching \$10 or going broke. What is the probability of reaching \$10?
= 3/10
H: In a fair game your expected wealth never changes. If you finish at \$10 with probability $p$ and at \$0 otherwise, your expected final wealth is $10p$, and it must equal the \$3 you started with.
E: For a fair game $P_k = k/N = 3/10$.

Q: In that same game, what is the expected number of bets until it ends?
= 21
H: For a fair game that starts with $k$ dollars and ends at 0 or $N$ dollars, the expected number of bets is $k(N - k)$.
E: $D_k = k(N - k) = 3 \times 7 = 21$.

Q: A random variable has PGF $G(s) = e^{2(s - 1)}$. What is its variance?
= 2
H: Compare it with the Poisson PGF, $G(s) = e^{\lambda(s-1)}$. How is a Poisson distribution's variance related to $\lambda$?
E: This is the Poisson PGF with $\lambda = 2$; Poisson variance equals its mean.

Q: Each cell dies with probability 1/4 or splits in two with probability 3/4. Starting from one cell, what is the probability the population eventually dies out?
= 1/3
H: Let $\pi$ be the chance the family dies out. Condition on the first cell: it either dies at once, or splits into two families that must *both* die out. Write the equation for $\pi$, solve the quadratic, and take the smaller root.
E: Solve $\pi = \tfrac14 + \tfrac34\pi^2$; the roots are $\tfrac13$ and $1$; take the smallest.

Q: Why do HH and HT have different expected waiting times even though each has probability 1/4 at any position?
+ HH overlaps with itself, so its occurrences clump together and the gaps between clumps are longer
- HH is less likely than HT
- The coin has memory
- HT can only start on an odd flip
H: Both patterns turn up equally often in a long run of flips. But right after an HH, one more H makes another HH straight away. Do HH's arrive evenly spread, or in clumps?
E: Both patterns occur at the same average *rate*, but HH comes in clusters, which pushes the *first* occurrence later.
:::
