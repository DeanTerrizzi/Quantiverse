---
id: random-walks-martingales
title: Random Walks & Martingales
summary: The simplest model of a price, the gambler's ruin, and the mathematics of a fair game.
minutes: 28
xp: 60
tags: stochastic processes, martingales, gambler's ruin
requires: random-variables, conditional-probability
---

Nobody can say exactly where a stock price will be tomorrow. But you *can* describe the possibilities and how likely each one is. A **stochastic process** ("stochastic" means random) is a random quantity that changes over time: a stock price, an interest rate, your money at a casino table. Stochastic processes are the language of the whole Orbit track.

This lesson starts with the simplest one, the random walk, and then meets the most important idea in pricing: the **martingale**, the mathematics of a fair game.

## The simple random walk

Start at 0. Toss a coin: heads, step up 1; tails, step down 1. Keep going. Your position after $n$ tosses is a **random walk**. More generally, let each step go up with probability $p$ and down with probability $q = 1 - p$:

$$S_n = X_1 + X_2 + \dots + X_n, \qquad X_i = \pm 1$$

:::symbols
**In words:** your position after $n$ steps is the sum of all the steps so far.
$S_n$ — the position after $n$ steps, starting from $S_0 = 0$
$X_i$ — step number $i$: $+1$ with probability $p$, $-1$ with probability $q$
:::

Work out one step first, using the rules from *Random Variables & Expectation*:
1. Its mean is $p \times (+1) + q \times (-1) = p - q$.
2. Its square is always 1, since $(\pm 1)^2 = 1$. So its variance is $1 - (p - q)^2$, which simplifies to $4pq$. (Use $1 = (p + q)^2$, so $(p+q)^2 - (p-q)^2 = 4pq$.)

The steps are independent, so means add and variances add:

$$\E[S_n] = n(p - q), \qquad \Var(S_n) = 4npq$$

For example, with $p = 0.55$ and $n = 200$ steps, you expect to be $200 \times 0.1 = 20$ steps up, with variance $4 \times 200 \times 0.55 \times 0.45 = 198$: a standard deviation of about 14.

For the fair, **symmetric** walk ($p = q = \tfrac12$), the mean stays at 0, but the variance is $n$, so the typical distance from the start grows like $\sqrt{n}$. That's **diffusion**: uncertainty grows with the square root of time. It's the same square-root law behind the standard error and the square-root-of-time rule for volatility.

Each line below is one random walk. The dashed orange lines mark two standard deviations either side of the expected position: after 400 fair steps that's $\pm 2\sqrt{400} = \pm 40$. Then give the coin a small edge, say $p = 0.52$, and add steps: the drift grows like $n$ and the noise only like $\sqrt{n}$, so drift eventually wins.

:::widget random-walk
{"steps": 400, "p": 0.5, "paths": 15}
:::

## Martingales: fair games

A **martingale** is the mathematical version of a fair game. Whatever has happened so far, your best forecast of the next value is simply the current value: no drift up or down, on average.

$$\E[M_{n+1} \mid \mathcal{F}_n] = M_n$$

:::symbols
**In words:** given everything you know today, you expect tomorrow's value to equal today's.
$M_n$ — the value of the process at step $n$: your wealth, say, or a price
$\mathcal{F}_n$ — everything known up to step $n$: the whole history so far (a "script F"; mathematicians call it a **filtration**)
$\mid$ — "given": the expectation is worked out knowing the history, as in *Conditional Probability & Bayes*
$\E[M_{n+1} \mid \mathcal{F}_n]$ — your best forecast of the next value
:::

Some examples:
- Your wealth when betting on fair coin tosses is a martingale. So is the symmetric random walk.
- A walk with $p > \tfrac12$ drifts upwards: its expected next value is *at least* its current value. That's a **submartingale**.
- A gambler's wealth in a casino drifts downwards: a **supermartingale**. (The names feel backwards. One way to remember it: a supermartingale is super for the casino.)

Why quants care: **in the "risk-neutral" world used to price derivatives, discounted prices are martingales.** (*Discounted* means converted to today's money, as in *The Time Value of Money*; the risk-neutral world arrives in the Black–Scholes module.) That's the foundation of derivatives pricing: a price is an expected value, and expected values of martingales are easy to work out.

:::callout key Key idea
Martingales make "no predictable profit" precise. If discounted prices are martingales, no trading strategy can produce a positive expected profit without risk: the mathematical content of "there's no free lunch".
:::

## Optional stopping

Suppose you play a fair game and get to choose *when to stop*. Can a clever rule for stopping turn a fair game into a winning one?

A **stopping time** $\tau$ (the Greek letter tau) is a rule for when to stop that uses only what you've seen so far. "Stop as soon as I'm \$10 up" is a stopping time. "Stop just before my next loss" isn't, because it needs to see the future. The **optional stopping theorem** says that for well-behaved stopping times:

$$\E[M_\tau] = M_0$$

:::symbols
**In words:** on average, you stop with exactly what you started with.
$\tau$ — the random moment you stop
$M_\tau$ — the value at that moment
$M_0$ — the starting value
:::

No stopping rule beats a fair game.

The fine print: $\tau$ has to be well behaved, for example guaranteed to happen before some fixed time. The famous "double your bet after every loss" system seems to break the theorem: bet \$1, double after every loss, and when you finally win you're \$1 up. But it needs unlimited money and time. With \$1,023 you can survive at most 10 losses in a row ($1 + 2 + 4 + \dots + 512 = 1{,}023$). At fair odds, 10 losses in a row happen with probability $1/1{,}024$. So you win \$1 with probability $1{,}023/1{,}024$ and lose \$1,023 with probability $1/1{,}024$: an expected profit of exactly zero. Many small wins, one rare catastrophe.

## The gambler's ruin

You start with $k$ dollars and bet \$1 on fair coin tosses until you either reach a target of $N$ dollars or go broke. What's the chance you reach the target?

Optional stopping answers it in three lines:
1. Your wealth is a martingale, so on average you stop with what you started with: $\E[S_\tau] = k$.
2. You stop at either $N$ (with probability $P$, say) or 0 (with probability $1 - P$), so $\E[S_\tau] = N \times P + 0 \times (1 - P)$.
3. Setting these equal: $N \times P = k$, so

$$P(\text{reach } N) = \frac{k}{N}$$

Start with \$20 and aim for \$80, and you succeed 25% of the time.

With a biased game ($p \ne q$), the answer is

$$P(\text{reach } N) = \frac{1 - (q/p)^k}{1 - (q/p)^N}$$

:::symbols
**In words:** the same question for an unfair coin.
$q/p$ — the ratio of your chance of losing a round to your chance of winning it
$k$, $N$ — your starting money and your target, in units of the bet
:::

Even a small house edge is devastating over long play. At $p = 0.49$, a coin that feels almost fair, starting with \$50 and aiming for \$100, your chance of success is only about 12%. Reaching the target takes thousands of bets, and the 1% edge against you on each one adds up.

:::callout example Worked example: how long does a fair game last?
For a fair game starting at $k$ that stops at 0 or $N$, the expected number of rounds is $k(N - k)$.
1. A second martingale does the work: $S_n^2 - n$. (Each round, $\E[(S_n + X)^2 \mid \mathcal{F}_n] = S_n^2 + 2S_n\,\E[X] + \E[X^2] = S_n^2 + 1$, and subtracting the round counter cancels the $+1$.)
2. Optional stopping: $\E[S_\tau^2] - \E[\tau] = k^2$.
3. You end at $N$ with probability $k/N$, or at 0, so $\E[S_\tau^2] = N^2 \times k/N = kN$.
4. So $\E[\tau] = kN - k^2 = k(N - k)$.

Starting with \$50 and aiming for \$100, the game lasts $50 \times 50 = 2{,}500$ rounds on average.
:::

:::callout interview Interview insight
Martingale arguments solve many interview problems instantly. Whenever a game is "fair", ask: *what is a martingale here, and what does optional stopping tell me?*
:::

:::callout key Key takeaways
- A random walk adds up independent ±1 steps: $\E[S_n] = n(p - q)$ and $\Var(S_n) = 4npq$. A fair walk wanders about $\sqrt{n}$ from the start.
- A martingale is a fair game: $\E[M_{n+1} \mid \mathcal{F}_n] = M_n$. Sub- and supermartingales drift up and down.
- Optional stopping: no well-behaved stopping rule beats a fair game. The doubling system needs unlimited money.
- Gambler's ruin: in a fair game, $P(\text{reach } N) = k/N$, and the game lasts $k(N-k)$ rounds on average. A small edge against you is devastating.
- In pricing, discounted prices are martingales under the risk-neutral measure.
:::

:::quiz
Q: A symmetric random walk takes 100 steps. What is the standard deviation of its final position?
= 10 ~ 0
H: Each ±1 step has variance 1, and independent variances add. Find the variance after 100 steps, then take the square root.
E: $\Var(S_n) = 4npq = 100$ for $p = q = \tfrac12$, so the standard deviation is 10.

Q: In a fair game you start with \$30 and stop when you reach \$100 or go broke. What is the probability of reaching \$100?
= 0.3
H: In a fair game your expected wealth stays at \$30. If you end at \$100 with probability $p$ and at \$0 otherwise, then $100p = 30$.
E: For a fair game $P = k/N = 30/100 = 0.3$.

Q: Which of these is a martingale? (Select all that apply.)
+ A symmetric simple random walk
- A random walk with $p = 0.6$
+ Your wealth when repeatedly betting on fair coin flips
- The running maximum of a random walk
H: A martingale is a fair game: your best guess of tomorrow's value is today's value. Which options have no drift up or down?
E: Fair games are martingales. A biased walk drifts, and a running maximum can only increase (submartingale).

Q: For the fair game starting at \$30 with barriers 0 and 100, what is the expected number of rounds until it ends?
= 2100 ~ 0
H: For a fair ±1 game that starts at $k$ and stops at 0 or $N$, the expected number of rounds is $k(N - k)$.
E: $\E[\tau] = k(N - k) = 30 \times 70 = 2100$.

Q: A biased walk has $p = 0.6$. What is $\E[S_{50}]$?
= 10 ~ 0
H: Each step has expectation $p \times (+1) + q \times (-1) = p - q$. Add that up over 50 steps.
E: $\E[S_n] = n(p - q) = 50 \times 0.2 = 10$.
:::
