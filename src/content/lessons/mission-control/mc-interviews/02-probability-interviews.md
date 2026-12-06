---
id: probability-interviews
title: Probability & Brainteaser Strategy
summary: The ten techniques that solve most interview puzzles, with a classic example of each.
minutes: 32
xp: 60
tags: interviews, probability, brainteasers
requires: conditional-probability, random-variables, markov-chains, random-walks-martingales
---

Interview puzzles look endlessly varied, but a small toolkit cracks most of them. The skill interviewers are testing is recognising which tool a problem wants, then using it cleanly and out loud. This lesson gives you ten tools, each with the words that signal it, the idea in plain language and a worked example.

## Which tool? A quick guide

| If the question says… | Try first |
|---|---|
| "Given that…", or it sounds like a paradox | 1. Write out the sample space |
| Two people, cards or orders that look interchangeable | 2. Symmetry |
| "Expected number of…" | 3. Linearity with indicators |
| "How long until…" | 4. Condition on the first step |
| "At least one…" | 5. The complement |
| Patterns, positions, a game with stages | 6. States and Markov chains |
| A fair game that stops at a boundary | 7. Martingales |
| "The largest", "the smallest", "the k-th" of random numbers | 8. Order statistics |
| Random points, times or lengths | 9. Geometric probability |
| Any answer at all | 10. A sanity check |

## 1. Write out the sample space

The **sample space** is the list of everything that could happen. Many famous "paradoxes" disappear once you list the equally likely outcomes and then cross out the ones the question rules out ([Conditional Probability & Bayes](#/lesson/conditional-probability)).

*Example:* a family has two children, and at least one is a boy. What's the probability both are boys? The equally likely outcomes, eldest first, are BB, BG, GB and GG. "At least one boy" crosses out GG, leaving three, and only one of those is BB. So the answer is $\tfrac13$, not the $\tfrac12$ most people guess.

## 2. Use symmetry

If two outcomes play interchangeable roles, they must be equally likely, and you can often skip the calculation entirely.

*Example:* you and a friend each roll a die. What's the probability yours is higher? You tie with probability $\tfrac16$. Otherwise one of you is higher, and nothing favours you over your friend, so the remaining $\tfrac56$ splits equally: $\tfrac{5}{12}$.

## 3. Linearity of expectation with indicators

The expected value of a sum is the sum of the expected values, **always**, even when the pieces depend on each other.

$$\E[X_1 + X_2 + \dots + X_n] = \E[X_1] + \E[X_2] + \dots + \E[X_n]$$

:::symbols
**In words:** to find the average total, add up the averages of the parts.
$X_1, \dots, X_n$ — any random quantities, independent or not
$\E[\cdot]$ — expected value, the probability-weighted average
:::

The trick is to write a count as a sum of **indicators**: variables that equal 1 if something happens and 0 if not. An indicator's expected value is just the probability of its event ([Random Variables & Expectation](#/lesson/random-variables)).

*Example:* in 10 coin flips, what's the expected number of places where two heads appear in a row (so HHH counts as two)? There are 9 neighbouring pairs, flips 1–2, 2–3, up to 9–10. Each pair is HH with probability $\tfrac14$, so the expected count is $9 \times \tfrac14 = 2.25$. The pairs overlap and depend on each other, and it doesn't matter.

**Waiting for every outcome.** The same idea handles "how long until I've seen everything", the **coupon collector** problem. When you've already seen $k$ of $n$ equally likely outcomes, each new try shows something new with probability $\frac{n-k}{n}$, so you wait $\frac{n}{n-k}$ tries on average (a chance-$p$ event takes $1/p$ tries on average). Adding up the waits:

$$\E[T] = \frac{n}{n} + \frac{n}{n-1} + \dots + \frac{n}{1} = n\left(1 + \tfrac12 + \tfrac13 + \dots + \tfrac1n\right)$$

:::symbols
**In words:** the total wait is the sum of the waits for each new outcome, and the last few are the slowest.
$T$ — the number of tries until every outcome has appeared
$n$ — the number of equally likely outcomes
:::

*Example:* with a four-sided die, $\E[T] = 4\left(1 + \tfrac12 + \tfrac13 + \tfrac14\right) = 4 \times \tfrac{25}{12} = \tfrac{25}{3} \approx 8.33$ rolls.

## 4. Condition on the first step

For "how long until…" questions, ask what happens after one step, and write an equation that refers back to itself. This is called **first-step analysis**.

*Example:* how many flips, on average, until you see two heads in a row? Let $E_0$ be the expected number from scratch and $E_1$ the expected number when your last flip was a head.

$$E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0, \qquad E_1 = 1 + \tfrac12 \cdot 0 + \tfrac12 E_0$$

:::symbols
**In words:** spend one flip, then you're in a new position, each with probability one half.
$E_0$ — expected flips still needed when you have no head to build on
$E_1$ — expected flips still needed when the last flip was a head
$1$ — the flip you've just spent
:::

From the first equation, $E_0 = 2 + E_1$. Substituting into the second gives $E_1 = 1 + \tfrac12(2 + E_1)$, so $E_1 = 4$ and $E_0 = 6$. The same method gives the expected number of die rolls to see a six: $E = 1 + \tfrac56 E$, so $E = 6$.

## 5. Count the complement

"At least one" questions are almost always easier backwards: $P(\text{at least one}) = 1 - P(\text{none})$.

*Example:* the chance of at least one six in four rolls of a die is $1 - (5/6)^4 = 1 - \tfrac{625}{1296} \approx 0.518$, a little better than even.

## 6. States and Markov chains

When a problem has positions, progress or stages, define **states** that record everything that matters for the future, and solve a small set of equations like the ones in technique 4. A process whose future depends only on its current state is a **Markov chain** ([Markov Chains & Hitting Times](#/lesson/markov-chains)).

*Example:* how long, on average, until you see heads followed by tails (HT)? Once you've flipped a head, you only need a tail, and a further head keeps you in the same state, so from there it takes 2 flips on average. Getting the first head also takes 2 on average, so HT takes 4, while HH took 6. The difference is that a failed attempt at HH (HT) throws away all your progress, but a failed attempt at HT (HH) keeps it, because the last flip is still a head.

## 7. Martingales and optional stopping

A **martingale** is a fair game: your expected wealth after the next step equals your wealth now. **Optional stopping** says that if you stop at a sensible time, one that doesn't peek into the future and comes soon enough, a fair game is still fair when you stop, so your expected final wealth equals your starting wealth ([Random Walks & Martingales](#/lesson/random-walks-martingales)).

That gives a famous result in one line. Start at 0, step up or down by 1 with equal chance, and stop when you first reach $+a$ or $-b$:

$$P(\text{hit } {+a} \text{ before } {-b}) = \frac{b}{a+b}$$

:::symbols
**In words:** the further away the bad boundary is, the more likely you are to reach the good one first.
$a$ — the distance up to the upper boundary
$b$ — the distance down to the lower boundary
:::

*Example:* with $a = 3$ and $b = 7$, call the answer $p$. The expected final position must equal the start, 0, so $3p - 7(1 - p) = 0$, giving $10p = 7$ and $p = 0.7$. The **gambler's ruin** is the same result in money: start with $k$ dollars, bet 1 dollar on fair coin flips, and you reach $N$ dollars before going broke with probability $k/N$.

## 8. Order statistics

Questions about the smallest, largest or $k$-th smallest of several random numbers are about **order statistics**. The standard case uses **i.i.d.** draws (independent and identically distributed: separate draws from the same distribution that don't affect each other) from the **uniform distribution on 0 to 1**, where every value between 0 and 1 is equally likely ([The Distribution Zoo](#/lesson/distributions)).

$$\E[U_{(k)}] = \frac{k}{n+1}$$

:::symbols
**In words:** $n$ random points cut the interval from 0 to 1 into $n + 1$ gaps that are equally long on average, so the $k$-th point sits $k$ gaps along.
$n$ — how many uniform numbers are drawn
$U_{(k)}$ — the $k$-th smallest of them, so $U_{(1)}$ is the minimum and $U_{(n)}$ the maximum
:::

*Example:* with three draws, the smallest averages $\tfrac14$, the middle one $\tfrac12$ and the largest $\tfrac34$.

## 9. Geometric probability

When random numbers are spread evenly over an interval, probabilities become areas: draw the possibilities as a square and measure the share where the event happens.

*Example:* two friends each arrive at a random time between 12:00 and 13:00, and each waits 15 minutes for the other. What's the chance they meet? Plot one arrival time (in minutes after 12:00) on each axis of a 60-by-60 square, area 3,600. They miss each other when their times differ by more than 15 minutes: two corner triangles, each with sides of 45, so the area is $2 \times \tfrac12 \times 45^2 = 2{,}025$. They meet with probability $1 - \tfrac{2025}{3600} = 1 - \tfrac{9}{16} = \tfrac{7}{16} \approx 0.44$.

## 10. Estimate, then sanity-check

Before you announce an answer, test it. Try extreme values ($p = 0$ or $p = 1$), tiny cases ($n = 1$ or $n = 2$), and a rough guess of what's reasonable. Interviewers reward candidates who catch their own mistakes.

*Example:* check the coupon collector formula on tiny cases. With $n = 1$ it gives 1 roll, which is right. With $n = 2$ it gives $2 \times 1.5 = 3$: the first roll is always new, then you wait for the other side, with chance $\tfrac12$ per roll, which takes 2 rolls on average. $1 + 2 = 3$, so it checks out.

:::callout example Worked example: the dice game
*"Roll a die. You can take its value in dollars, or re-roll once and take the second value. What's the game worth?"*

Work backwards from the end. If you re-roll, you get whatever comes up, worth 3.5 on average. So keep the first roll only if it beats 3.5: keep 4, 5 or 6, and re-roll 1, 2 or 3. The value is

$$\tfrac36 \times 3.5 + \tfrac16(4 + 5 + 6) = 1.75 + 2.5 = 4.25 \text{ dollars}$$

The key move, deciding by comparing what you have with what continuing is worth, is called **backward induction**, and it solves every game of this shape.
:::

:::callout interview Interview insight
After you solve a puzzle, interviewers often extend it: "What if you could re-roll twice?" or "What would you pay to play?" Treat the extension as the real question: it tests whether you understood the structure, rather than memorising an answer.
:::

Practise these in the Practice Arena's **Probability**, **Expected Value & Games** and **Brainteasers & Logic** topics, and against the clock in the [Probability Gauntlet](#/interview/gauntlet).

:::reveal Going deeper: three more tools for harder rounds
- **A second martingale for durations.** For the up-or-down walk in technique 7, $S_n^2 - n$ is also a martingale, where $S_n$ is the position after $n$ steps. Optional stopping then gives the expected time to hit either boundary: $\E[T] = ab$. With $a = 3$ and $b = 7$, that's 21 steps on average.
- **The reflection principle.** To count paths of a random walk that touch a level, reflect the part of each path after it first touches the level. For Brownian motion ([Brownian Motion](#/lesson/brownian-motion)) this gives a clean result: the chance that the maximum up to time $T$ is at least $a$ equals twice the chance of ending above $a$, $P(\max_{t \le T} W_t \ge a) = 2\,P(W_T \ge a)$.
- **Generating functions.** When a problem builds a sum step by step, such as the total of many dice or the number of ways to make change, a **generating function** packs all the probabilities into one polynomial, so adding independent pieces becomes multiplying polynomials ([Recursions & Generating Functions](#/lesson/generating-functions)).
:::

:::callout key Key takeaways
- Most puzzles yield to ten tools: the sample space, symmetry, linearity with indicators, first-step analysis, complements, Markov states, martingales, order statistics, geometric probability and sanity checks.
- Recognise the tool from the wording: "expected number" suggests indicators, "how long until" suggests first-step analysis, "at least one" suggests the complement.
- Linearity of expectation works even when the pieces depend on each other.
- Work backwards in games: compare what you have with what continuing is worth.
- Check every answer with extremes and tiny cases, and treat follow-up questions as the real test.
:::

:::quiz
Q: What is the probability that a random permutation of 1–5 has 1 appearing before 2?
= 0.5
H: Ignore the other numbers and look only at the order of 1 and 2. Is there any reason one of them should be more likely to come first?
E: By symmetry, 1 and 2 are equally likely to come first.

Q: Expected number of rolls of a fair die until every face has appeared at least once? (2 decimals)
H: Coupon collector: $6(1 + \tfrac12 + \dots + \tfrac16)$.
= 6*(1 + 1/2 + 1/3 + 1/4 + 1/5 + 1/6) ~ 0.01
E: $6 H_6 = 6 \times 2.45 = 14.7$.

Q: In the dice game, you may re-roll up to **two** times, taking the last roll. What is the game worth? (decimal)
H: With one re-roll left the game is worth 4.25, so on the first roll keep only values above 4.25.
= 14/3 ~ 0.001
E: Keep 5 or 6 on the first roll: $\frac26 \times 5.5 + \frac46 \times 4.25 = \frac{11}{6} + \frac{17}{6} = \frac{28}{6} = 4.67$.

Q: Four i.i.d. uniform$(0,1)$ numbers are drawn. What is the expected value of the largest?
= 0.8
H: $n$ random points split $[0, 1]$ into $n + 1$ gaps that are equal on average. Where does the largest point sit, on average?
E: $\E[\max] = \frac{n}{n+1} = \frac45$.

Q: A stick is broken at two uniformly random points. What is the probability the pieces form a triangle?
= 0.25
H: Three pieces form a triangle only when every piece is shorter than half the stick. Plot the two break points as a point in the unit square and find the share of the square where that holds.
E: Each piece must be shorter than half the stick; the feasible region is $\tfrac14$ of the square of break points.
:::
