---
id: probability-counting
title: Probability & Counting
summary: Sample spaces, the axioms, complements, inclusion–exclusion and the counting tools behind every puzzle.
minutes: 18
xp: 50
tags: probability, combinatorics, interviews
---

Probability is the native language of quantitative finance. Every price is an expectation, every risk number is a probability, and nearly every trading interview opens with a puzzle. Let's build the foundations properly.

## Sample spaces and events

An **experiment** has a set of possible outcomes called the **sample space**, $\Omega$. An **event** is a subset of outcomes.

- Roll a die: $\Omega = \{1, 2, 3, 4, 5, 6\}$. The event "even" is $A = \{2, 4, 6\}$.
- Flip two coins: $\Omega = \{HH, HT, TH, TT\}$. "At least one head" is $\{HH, HT, TH\}$.

When all outcomes are **equally likely**, probability is just counting:

$$P(A) = \frac{|A|}{|\Omega|}.$$

## The rules of the game

Every probability rule follows from three axioms: probabilities are non-negative, $P(\Omega) = 1$, and probabilities of disjoint events add. Useful consequences:

- **Complement:** $P(A^c) = 1 - P(A)$.
- **Union:** $P(A \cup B) = P(A) + P(B) - P(A \cap B)$ — subtract the overlap you counted twice (inclusion–exclusion).

:::callout tip The complement trick
"At least one" questions are almost always easier through the complement. The probability of **at least one six** in four rolls is
$$1 - P(\text{no sixes}) = 1 - \left(\tfrac56\right)^4 \approx 0.518.$$
This exact bet puzzled the gambler Chevalier de Méré in the 1650s and helped spark the correspondence between Pascal and Fermat that founded probability theory.
:::

## Counting tools

**Multiplication principle.** If a task has $k$ stages with $n_1, n_2, \dots, n_k$ choices, there are $n_1 n_2 \cdots n_k$ outcomes. A 4-character code of digits has $10^4$ possibilities.

**Permutations.** The number of ways to arrange $n$ distinct objects is $n!$. The number of ordered selections of $k$ from $n$ is
$$\frac{n!}{(n-k)!}.$$

**Combinations.** When order doesn't matter, divide out the $k!$ orderings:
$$\binom{n}{k} = \frac{n!}{k!\,(n-k)!}.$$

:::callout example Worked example: a full house of heads
What is the probability of exactly 3 heads in 5 fair coin flips? There are $2^5 = 32$ equally likely sequences, and $\binom{5}{3} = 10$ of them contain exactly three heads. So the probability is $10/32 = 0.3125$.
:::

## The birthday problem

How many people must be in a room for a better-than-even chance that two share a birthday? Count the complement — everyone different:

$$P(\text{all distinct}) = \frac{365}{365}\cdot\frac{364}{365}\cdots\frac{365-n+1}{365}.$$

This drops below $\tfrac12$ at $n = 23$. The intuition: with 23 people there are $\binom{23}{2} = 253$ *pairs*, each a chance for a match.

:::callout interview Interview insight
Interviewers love problems where a naive count double-counts. Before multiplying, ask: *does order matter here?* and *am I counting the same outcome twice?* Saying this out loud earns credit even before you get the number.
:::

## Symmetry: the quant's favourite shortcut

Many hard-looking problems collapse with symmetry. Shuffle a deck: what's the probability the top card is an ace? There's nothing special about the top position — every card is equally likely to be anywhere — so it's $4/52 = 1/13$. Same answer for the 37th card.

:::quiz
Q: You roll two fair dice. What is the probability their sum is 7?
- 1/12
+ 1/6
- 7/36
- 1/9
E: Six outcomes give 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). So $6/36 = 1/6$.

Q: How many different 5-card hands can be dealt from a standard 52-card deck?
= 2598960 ~ 0
E: $\binom{52}{5} = \frac{52 \cdot 51 \cdot 50 \cdot 49 \cdot 48}{5!} = 2{,}598{,}960$.

Q: What is the probability of getting at least one head in 10 fair coin flips? (Give a decimal or fraction.)
= 1023/1024
E: Complement: $1 - (1/2)^{10} = 1023/1024 \approx 0.999$.

Q: $P(A) = 0.5$, $P(B) = 0.4$ and $P(A \cap B) = 0.2$. What is $P(A \cup B)$?
= 0.7
E: Inclusion–exclusion: $0.5 + 0.4 - 0.2 = 0.7$.

Q: A committee of 3 is chosen at random from 5 men and 4 women. What is the probability it contains exactly 2 women?
H: Count committees with 2 women and 1 man, then divide by all committees of 3 from 9.
= 30/84
E: $\binom{4}{2}\binom{5}{1} = 6 \times 5 = 30$ favourable committees out of $\binom{9}{3} = 84$, so $30/84 = 5/14 \approx 0.357$.

Q: A deck is shuffled. What is the probability that the 10th card is the ace of spades?
+ 1/52
- 1/43
- 10/52
- 1/42
E: By symmetry every position is equally likely to hold the ace of spades: $1/52$.
:::
