---
id: probability-counting
title: Probability & Counting
summary: Sample spaces, the axioms, complements, inclusion–exclusion and the counting tools behind every puzzle.
minutes: 22
xp: 50
tags: probability, combinatorics, interviews
requires: numbers-and-percentages, reading-math
---

A **probability** is a number between 0 and 1 that measures how likely something is. 0 means it can't happen, 1 means it certainly will, and $\tfrac12$ means it's as likely as not. You can think of it as a long-run frequency (a fair coin lands heads about half the time if you toss it thousands of times) or as a degree of belief (a forecaster's "70% chance of rain").

Probability is the native language of quantitative finance. Every price is an average over possible futures, every risk number is a probability, and nearly every trading interview opens with a probability puzzle. This lesson builds the foundations, starting from scratch.

## Outcomes, sample spaces and events

Three words do most of the work:

- An **experiment** is anything with an uncertain result: rolling a die, flipping a coin, tomorrow's stock price.
- The **sample space** is the list of every result that could happen. It's written $\Omega$ (capital omega).
- An **event** is a group of results you care about, such as "the die shows an even number".

Some examples, written as sets (lists inside curly brackets):

- Roll a die: $\Omega = \{1, 2, 3, 4, 5, 6\}$. The event "even" is $A = \{2, 4, 6\}$.
- Flip two coins: $\Omega = \{HH, HT, TH, TT\}$, where $HT$ means "heads, then tails". The event "at least one head" is $\{HH, HT, TH\}$.

When every result is **equally likely**, a probability is just counting:

$$P(A) = \frac{|A|}{|\Omega|}$$

:::symbols
**In words:** the chance of $A$ is the number of results in $A$ divided by the number of possible results.
$P(A)$ — the probability of the event $A$
$|A|$ — the number of results in $A$ (the vertical bars mean "how many")
$|\Omega|$ — the number of results in the whole sample space
:::

For a die, $P(\text{even}) = 3/6 = \tfrac12$. For two coins, $P(\text{at least one head}) = 3/4$.

Be careful with "equally likely". The sum of two dice can be anything from 2 to 12, but those 11 sums are *not* equally likely: there's one way to roll a 2 and six ways to roll a 7. Count the 36 equally likely pairs of faces instead.

## The rules of the game

All of probability rests on three simple rules, called **axioms**:

1. Probabilities are never negative.
2. Something in the sample space certainly happens: $P(\Omega) = 1$.
3. If two events can't both happen (they're **disjoint**), the chance of one or the other is the sum of their chances.

Two useful results follow straight away.

**Complement.** The event "not $A$" is called the **complement** of $A$, written $A^c$. Since either $A$ happens or it doesn't,
$$P(A^c) = 1 - P(A).$$

**Union.** "$A$ or $B$" (at least one of them) is the **union** $A \cup B$; "$A$ and $B$" (both) is the **intersection** $A \cap B$. Picture two overlapping circles: adding the two circles counts the overlap twice, so take it off once:

$$P(A \cup B) = P(A) + P(B) - P(A \cap B)$$

:::symbols
**In words:** the chance of $A$ or $B$ is the chance of $A$, plus the chance of $B$, minus the chance of both (which you counted twice).
$A \cup B$ — "$A$ or $B$ or both"
$A \cap B$ — "$A$ and $B$ together"
:::

:::callout example Worked example: a heart or a king
Draw one card from a standard 52-card deck. What is the chance it's a heart or a king?
1. Hearts: 13 cards, so $P(\text{heart}) = 13/52$.
2. Kings: 4 cards, so $P(\text{king}) = 4/52$.
3. One card is both, the king of hearts, so $P(\text{heart and king}) = 1/52$.
4. $P(\text{heart or king}) = 13/52 + 4/52 - 1/52 = 16/52 \approx 0.31$.
:::

Subtracting the overlap like this is called **inclusion–exclusion**.

:::callout tip The complement trick
"At least one" questions are almost always easier through the complement. What's the chance of **at least one six** in four rolls of a die?
1. The opposite of "at least one six" is "no sixes at all".
2. Each roll misses six with probability $\tfrac56$. The rolls don't affect each other, so the chances multiply: $P(\text{no sixes}) = \left(\tfrac56\right)^4 \approx 0.482$.
3. So $P(\text{at least one six}) = 1 - 0.482 \approx 0.518$.

This exact bet puzzled the gambler Chevalier de Méré in the 1650s, and helped spark the letters between Pascal and Fermat that founded probability theory.
:::

## Counting tools

When outcomes are equally likely, probability comes down to counting, and counting big sets needs a few tools.

**The multiplication principle.** If a choice happens in stages, multiply the number of options at each stage. With 3 shirts and 2 pairs of trousers you can make $3 \times 2 = 6$ outfits. A 4-digit code has $10 \times 10 \times 10 \times 10 = 10^4 = 10{,}000$ possibilities.

**Arrangements.** In how many orders can you line up $n$ different things? There are $n$ choices for the first place, $n - 1$ for the second, and so on down to 1. That product is called **$n$ factorial**, written $n!$:
$$n! = n \times (n-1) \times \cdots \times 2 \times 1.$$
Three letters A, B, C can be arranged in $3! = 6$ ways: ABC, ACB, BAC, BCA, CAB, CBA.

**Ordered selections.** To pick $k$ things out of $n$ *in order* (gold, silver and bronze medals from 8 runners, say), stop multiplying after $k$ places: $8 \times 7 \times 6 = 336$. In general that's
$$\frac{n!}{(n-k)!}.$$

**Combinations.** Often order doesn't matter: a poker hand is the same hand however the cards arrived. Every group of $k$ things can be ordered in $k!$ ways, so divide the ordered count by $k!$:

$$\binom{n}{k} = \frac{n!}{k!\,(n-k)!}$$

:::symbols
**In words:** "$n$ choose $k$" is the number of ways to choose $k$ things from $n$ when order doesn't matter.
$\binom{n}{k}$ — said "$n$ choose $k$"; also called a **combination** or a **binomial coefficient**
$n!$ — $n$ factorial: $n \times (n-1) \times \cdots \times 1$
$k!$ — the number of orders each chosen group could come in, which we divide out
:::

Check it on something small enough to list. Choosing 2 letters from A, B, C, D: $\binom42 = \frac{4!}{2!\,2!} = \frac{24}{4} = 6$, and indeed the pairs are AB, AC, AD, BC, BD, CD.

:::callout example Worked example: exactly 3 heads in 5 flips
1. Each flip is H or T, so there are $2^5 = 32$ equally likely sequences.
2. A sequence with exactly 3 heads is fixed by *which* 3 of the 5 flips are heads, and order doesn't matter: $\binom{5}{3} = 10$ sequences.
3. The probability is $10/32 = 0.3125$.
:::

## The birthday problem

How many people must be in a room for a better-than-even chance that two of them share a birthday? Most people guess around 180. The answer is 23.

Count the complement: everyone's birthday is different. (Ignore leap years and assume all 365 days are equally likely.)

- The first person can have any birthday: probability $\tfrac{365}{365}$.
- The second must avoid that day: $\tfrac{364}{365}$.
- The third must avoid two days: $\tfrac{363}{365}$, and so on.

Multiplying these for $n$ people:
$$P(\text{all different}) = \frac{365}{365}\cdot\frac{364}{365}\cdots\frac{365-n+1}{365}.$$

This drops below $\tfrac12$ at $n = 23$. The reason it's so small: a match can happen between *any pair* of people, and 23 people make $\binom{23}{2} = 253$ pairs.

:::callout interview Interview insight
Interviewers love problems where a quick count double-counts. Before you multiply, ask out loud: *does order matter here?* and *am I counting the same outcome twice?* Saying this earns credit even before you get the number.
:::

## Symmetry: the quant's favourite shortcut

Many hard-looking problems collapse once you notice a symmetry. Shuffle a deck well: what's the chance the top card is an ace? There's nothing special about the top position. Every card is equally likely to be anywhere, so the answer is the same as for any single card: $4/52 = 1/13$. The same goes for the 37th card.

When a problem looks messy, ask: *is there a reason any one of these outcomes should be more likely than another?* If not, they're equally likely, and you can often skip the calculation entirely.

:::callout key Key takeaways
- The sample space lists every possible result; an event is a group of results. With equally likely results, $P(A) = |A| / |\Omega|$.
- $P(\text{not } A) = 1 - P(A)$. Use it for "at least one" questions.
- $P(A \cup B) = P(A) + P(B) - P(A \cap B)$: don't count the overlap twice.
- Multiply the choices at each stage; use $n!$ for arrangements and $\binom{n}{k}$ when order doesn't matter.
- Look for symmetry before you start counting.
:::

:::quiz
Q: You roll two fair dice. What is the probability their sum is 7?
- 1/12
+ 1/6
- 7/36
- 1/9
H: There are $6 \times 6 = 36$ equally likely outcomes. List the pairs that add up to 7, starting with (1, 6) and (2, 5).
E: Six outcomes give 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). So $6/36 = 1/6$.

Q: How many different 5-card hands can be dealt from a standard 52-card deck?
= 2598960 ~ 0
H: The order of the cards in a hand doesn't matter, so count combinations: \"52 choose 5\", written $\binom{52}{5}$.
E: $\binom{52}{5} = \frac{52 \cdot 51 \cdot 50 \cdot 49 \cdot 48}{5!} = 2{,}598{,}960$.

Q: What is the probability of getting at least one head in 10 fair coin flips? (Give a decimal or fraction.)
= 1023/1024
H: \"At least one\" is easiest through the opposite event. Find the probability of no heads at all, then subtract it from 1.
E: Complement: $1 - (1/2)^{10} = 1023/1024 \approx 0.999$.

Q: $P(A) = 0.5$, $P(B) = 0.4$ and $P(A \cap B) = 0.2$. What is $P(A \cup B)$?
= 0.7
H: Adding $P(A)$ and $P(B)$ counts the overlap $A \cap B$ twice, so subtract it once.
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
H: Before you look at any cards, is there any reason the ace of spades would prefer one position in the deck to another?
E: By symmetry every position is equally likely to hold the ace of spades: $1/52$.
:::
