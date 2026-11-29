---
id: probability-interviews
title: Probability & Brainteaser Strategy
summary: The ten techniques that solve most interview puzzles, with a classic example of each.
minutes: 20
xp: 60
tags: interviews, probability, brainteasers
---

Interview puzzles look endlessly varied, but a small toolkit cracks most of them. Learn to recognise which tool a problem wants.

## 1. Define the sample space carefully

Many "paradoxes" (two-children problems, Monty Hall) dissolve once you list equally likely outcomes and condition correctly. Write the sample space down.

## 2. Use symmetry

A random card's position, the first ace in a deck, which of two people wins a symmetric game — look for interchangeable roles. *Example:* probability the first ace in a shuffled deck is before the first king? By symmetry, $\tfrac12$.

## 3. Linearity of expectation with indicators

"Expected number of…" → write it as a sum of indicators. *Example:* expected number of pairs of consecutive heads in 10 flips (overlapping allowed) is $9 \times \tfrac14 = 2.25$.

## 4. Condition on the first step

Recursion via first-step analysis. *Example:* expected flips for HH is 6; expected die rolls to see a 6 is 6.

## 5. Complementary counting

"At least one" → $1 - P(\text{none})$. *Example:* at least one six in four rolls: $1 - (5/6)^4 \approx 0.518$.

## 6. Markov chains / states

Patterns, random walks, games with positions. Define states by progress and solve a small linear system.

## 7. Martingales and optional stopping

Fair games → expected value is conserved. *Example:* gambler's ruin probability $k/N$; for a symmetric walk starting at 0, $P(\text{hit } +a \text{ before } -b) = \frac{b}{a+b}$.

## 8. Order statistics

For $n$ i.i.d. uniform$(0,1)$ draws, the expected minimum is $\frac{1}{n+1}$ and the expected maximum is $\frac{n}{n+1}$; the $k$-th smallest has mean $\frac{k}{n+1}$.

## 9. Geometric probability

Turn continuous problems into areas. *Example:* break a stick at two uniform points; probability the three pieces form a triangle is $\tfrac14$.

## 10. Estimate, then sanity-check

Check extremes ($p = 0, 1$), small cases ($n = 1, 2$), and quick simulations in your head. Interviewers reward candidates who catch their own mistakes.

:::callout example Worked example: the dice game
*"Roll a die; you may take its value in dollars or re-roll once and take the second value. What's the game worth?"* Re-roll if the first roll is below the second roll's expectation, 3.5: re-roll on 1, 2, 3. Value $= \frac36 \times 3.5 + \frac16(4 + 5 + 6) = 1.75 + 2.5 = 4.25$.
:::

:::callout interview Interview insight
After solving, interviewers often extend: "What if you could re-roll twice?" (value 14/3 ≈ 4.67) or "What would you pay to play?" Treat extensions as the real question — they test whether you understood the structure.
:::

Practise in the Practice Arena, especially the Probability, Expected Value and Brainteasers topics.

:::quiz
Q: What is the probability that a random permutation of 1–5 has 1 appearing before 2?
= 0.5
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
E: $\E[\max] = \frac{n}{n+1} = \frac45$.

Q: A stick is broken at two uniformly random points. What is the probability the pieces form a triangle?
= 0.25
E: Each piece must be shorter than half the stick; the feasible region is $\tfrac14$ of the square of break points.
:::
