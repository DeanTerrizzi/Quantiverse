---
id: markov-chains
title: Markov Chains & Hitting Times
summary: Transition matrices, stationary distributions and first-step analysis — the systematic way to crack waiting-time puzzles.
minutes: 28
xp: 60
tags: markov chains, expected value, interviews
requires: random-walks-martingales, linear-algebra
---

In a board game like Snakes and Ladders, where you go next depends only on the square you're on and the roll of the dice. How you got to that square makes no difference. A random process with this kind of "no memory" property is called a **Markov chain**, after the Russian mathematician Andrey Markov.

That memorylessness makes many complicated-looking problems solvable with a little linear algebra: credit ratings, calm and stormy market regimes, and the "how long until…" puzzles that interviewers love.

## States and transitions

A Markov chain moves between a set of **states**: the possible situations it can be in, such as "calm market" and "stressed market", or a bond's credit rating. At each step, it jumps from its current state to a next state with fixed probabilities:

$$P_{ij} = P(X_{n+1} = j \mid X_n = i)$$

:::symbols
**In words:** the chance of moving to state $j$ next, given that you're in state $i$ now.
$X_n$ — the state at step $n$
$P_{ij}$ — the **transition probability** from state $i$ to state $j$
:::

Arranged in a grid, these form the **transition matrix** $P$: row $i$ lists where you might go from state $i$. Each row adds up to 1, because the chain has to go somewhere, even if that's staying put.

:::callout example Example: a market regime model
Suppose markets are either *calm* (C) or *stressed* (S), with
$$P = \begin{pmatrix} 0.95 & 0.05 \\ 0.20 & 0.80 \end{pmatrix}.$$
- Row 1, from calm: stay calm with probability 0.95, become stressed with probability 0.05.
- Row 2, from stressed: return to calm with probability 0.20, stay stressed with probability 0.80.

Each stressed day has a 20% chance of being the last, so stressed periods last $1/0.2 = 5$ days on average (the geometric distribution from *The Distribution Zoo*). Calm periods last $1/0.05 = 20$ days on average.
:::

What about two steps ahead? Add up the routes through every possible middle state. Starting stressed, the chance of being stressed two days later is
$$\underbrace{0.80 \times 0.80}_{S \to S \to S} + \underbrace{0.20 \times 0.05}_{S \to C \to S} = 0.64 + 0.01 = 0.65.$$
"Multiply along each route and add over the middle states" is exactly matrix multiplication, from *Linear Algebra Essentials*. So the $n$-step transition probabilities are the entries of the matrix power $P^n$.

## The stationary distribution

Run a chain for a long time, and the fraction of time it spends in each state settles down to fixed numbers. These form the **stationary distribution** $\pi$ (the Greek letter pi; here it has nothing to do with 3.14). If the chain is spread across the states according to $\pi$, one more step leaves it spread exactly the same way:

$$\pi P = \pi$$

:::symbols
**In words:** the long-run mix of states is unchanged by one more step of the chain.
$\pi$ — a row of numbers, one per state, adding up to 1
$\pi_i$ — the long-run fraction of time spent in state $i$
:::

For a well-behaved chain, the chain settles into $\pi$ whatever state it starts in. "Well-behaved" means two things: every state can eventually be reached from every other (the chain is **irreducible**), and the chain doesn't cycle in a fixed rhythm, like A, B, A, B, … (it's **aperiodic**).

For a two-state chain, the easiest way to find $\pi$ is to **balance the flows**: in the long run, the chain must move from calm to stressed as often as it moves back. For the regime model:
1. Flow from calm to stressed: $0.05\,\pi_C$. Flow back: $0.20\,\pi_S$. Set them equal: $0.05\,\pi_C = 0.20\,\pi_S$, so $\pi_C = 4\pi_S$.
2. The fractions add up to 1: $4\pi_S + \pi_S = 1$, so $\pi_S = 0.2$ and $\pi_C = 0.8$.

Markets in this model are stressed 20% of the time.

:::reveal Going deeper: how fast does the chain settle?
The stationary distribution is a **left eigenvector** of $P$ with eigenvalue 1 (that's what $\pi P = \pi$ says). The speed at which the chain forgets its starting state is set by the *second*-largest eigenvalue $\lambda_2$, in absolute value: the gap between the chain's distribution and $\pi$ shrinks roughly like $|\lambda_2|^n$.

For a two-state chain, $\lambda_2 = 1 - P_{12} - P_{21}$. In the regime model that's $1 - 0.05 - 0.20 = 0.75$, so the gap shrinks by a quarter each day: after 10 days, only $0.75^{10} \approx 6\%$ of it remains. The same idea measures how quickly MCMC samplers (below) converge.
:::

## First-step analysis

How many steps, on average, until the chain first reaches some target state? The trick is to **condition on the first step**. From state $i$, you use up one step and land in some state $j$, from which the expected remaining time is $E_j$. Average over where you land:

$$E_i = 1 + \sum_j P_{ij}\,E_j, \qquad E_{\text{target}} = 0$$

:::symbols
**In words:** the expected time from here is one step, plus the expected time from wherever that step takes you.
$E_i$ — the expected number of steps to reach the target, starting from state $i$
$P_{ij}\,E_j$ — the chance of landing in $j$, times the expected time remaining from there
:::

Writing this down for every state gives a set of simple equations, usually just two or three.

:::callout example Worked example: waiting for HH
Toss a fair coin until you see two heads in a row. What's the expected number of tosses?
1. **States** track your progress: 0 (no progress yet), 1 (the last toss was H), and HH (done).
2. **Equations.** From state 0: one toss, then heads takes you to state 1 and tails leaves you in 0. From state 1: one toss, then heads finishes, and tails sends you back to 0.
   $$E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0, \qquad E_1 = 1 + \tfrac12 \cdot 0 + \tfrac12 E_0.$$
3. **Solve.** The first equation simplifies to $E_0 = 2 + E_1$. Substitute into the second: $E_1 = 1 + \tfrac12(2 + E_1) = 2 + \tfrac12 E_1$, so $E_1 = 4$ and $E_0 = 6$.

On average, it takes 6 tosses to see HH.
:::

Surprisingly, waiting for HT is quicker, even though HH and HT are equally likely on any given pair of tosses. Once you have an H, a failed attempt at HT (another H) leaves you exactly where you were, one H in, instead of sending you back to the start. You'll work out how much quicker in the quiz.

The same method gives the probability of reaching one state before another. Let $h_i$ be the chance of hitting state A before state B, starting from $i$. Then $h_i = \sum_j P_{ij}h_j$, with $h_A = 1$ and $h_B = 0$. The gambler's ruin is exactly this: with \$1, a fair coin and a target of \$3, the equations $h_1 = \tfrac12 h_0 + \tfrac12 h_2$ and $h_2 = \tfrac12 h_1 + \tfrac12 h_3$ give $h_1 = 1/3$, matching $k/N$ from the martingale argument.

## Markov chains in finance

- **Credit rating migration.** Rating agencies such as S&P and Moody's grade borrowers from AAA (the safest) down to D (in default), and publish yearly transition matrices between the grades. Multi-year default probabilities come from matrix powers. Default is an **absorbing** state: once in, the chain never leaves.
- **Regime-switching models.** Volatility or returns depend on a hidden Markov state, such as calm vs. crisis. You can't see the regime directly, only the returns, so you have to infer it: a **hidden Markov model**.
- **Order-book models.** The queue of orders at the best price evolves as a chain, driven by new orders arriving and old ones being cancelled.
- **MCMC.** *Markov chain Monte Carlo* builds a chain whose stationary distribution is a complicated distribution you want to sample from, such as a Bayesian posterior. Run the chain long enough and its states become samples from that distribution.

:::callout interview Interview insight
For "expected number of flips/rolls until pattern X" questions, immediately say: *"I'll set up states for my progress through the pattern and use first-step analysis."* It works every time, and interviewers love seeing the structure before the algebra.
:::

:::callout key Key takeaways
- A Markov chain's next state depends only on its current state. The transition matrix $P$ holds the probabilities $P_{ij}$; each row adds up to 1.
- $n$-step probabilities are the entries of $P^n$: multiply along routes, add over middle states.
- The stationary distribution satisfies $\pi P = \pi$ and gives the long-run fraction of time in each state. For two states, balance the flows.
- First-step analysis: $E_i = 1 + \sum_j P_{ij}E_j$ solves waiting-time and hitting-probability puzzles.
:::

:::quiz
Q: In the regime model above, what is the probability of being stressed two days from now, given calm today? (decimal)
H: Two paths reach S: C→C→S and C→S→S.
= 0.95*0.05 + 0.05*0.8
E: $0.95 \times 0.05 + 0.05 \times 0.80 = 0.0475 + 0.04 = 0.0875$.

Q: A two-state chain has $P(A \to B) = 0.1$ and $P(B \to A) = 0.3$. What is the long-run fraction of time spent in A?
= 0.75
H: In the long run, the flow from A to B must balance the flow back: $\pi_A \times 0.1 = \pi_B \times 0.3$, and $\pi_A + \pi_B = 1$.
E: Balance: $0.1\,\pi_A = 0.3\,\pi_B$ and $\pi_A + \pi_B = 1$ give $\pi_A = 0.75$.

Q: What is the expected number of fair-coin flips until you see HT?
= 4 ~ 0
H: First wait for an H (2 flips on average). After that, extra H's don't hurt: you just wait for a T.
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
H: The defining Markov property is about memory: what does the next step depend on?
E: The Markov property: given the present, the future is independent of the past.
:::
