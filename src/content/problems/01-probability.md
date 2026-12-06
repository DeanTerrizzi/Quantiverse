---
topic: probability
---

:::problem
id: two-heads-in-a-row
title: Waiting for Two Heads
difficulty: 2
tags: markov chains, expected value, coins
answer: 6
tolerance: 0
source: Classic
--- prompt
You flip a fair coin repeatedly. What is the expected number of flips until you see **two heads in a row** for the first time?
--- hint
Define states by your progress: $E_0$ = expected flips remaining with no progress, $E_1$ = expected flips remaining when the last flip was heads.
--- hint
From $E_0$: one flip, then either you're in state 1 (heads) or back to 0 (tails). Write $E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0$.
--- solution
Let $E_0$ be the expected number of additional flips starting fresh and $E_1$ the expected number when the previous flip was heads.

$$E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0, \qquad E_1 = 1 + \tfrac12 \cdot 0 + \tfrac12 E_0.$$

From the first equation $E_0 = 2 + E_1$. Substituting into the second: $E_1 = 1 + \tfrac12(2 + E_1)$, so $E_1 = 4$ and $E_0 = 6$.

**Answer: 6 flips.** Compare with "HT", which takes only 4 on average — because a failed attempt at HH (an H followed by T) throws all progress away, while for HT an extra H keeps you halfway there.
:::

:::problem
id: monty-hall
title: The Monty Hall Problem
difficulty: 1
tags: conditional probability, bayes
source: Classic
--- prompt
On a game show there are three doors: a car is behind one, goats behind the other two. You pick door 1. The host — who knows where the car is and always opens a door with a goat — opens door 3, revealing a goat. He offers you the chance to switch to door 2.

What is the probability of winning the car if you **switch**?
--- choices
- 1/3
- 1/2
+ 2/3
- 3/4
--- hint
Your first pick is right 1/3 of the time. What happens in the other 2/3 of cases when you switch?
--- solution
Your initial pick is correct with probability $1/3$; in that case switching loses. With probability $2/3$ your initial pick was wrong — and then the host is *forced* to reveal the only other goat, so switching wins.

$$P(\text{win by switching}) = \tfrac23.$$

The host's action carries information because it is constrained by where the car is. Bayes' theorem gives the same answer: $P(\text{car behind 2} \mid \text{host opens 3}) = \frac{1 \cdot \frac13}{\frac12} = \frac23$.
:::

:::problem
id: at-least-one-six
title: De Méré's Bet
difficulty: 1
tags: complement, dice
answer: 1 - (5/6)^4
tolerance: 0.5%
source: Classic (1654)
--- prompt
What is the probability of rolling **at least one six** in four rolls of a fair die?
--- hint
Compute the probability of rolling no sixes at all.
--- solution
$$P(\text{at least one six}) = 1 - P(\text{no sixes}) = 1 - \left(\tfrac56\right)^4 = 1 - \tfrac{625}{1296} = \tfrac{671}{1296} \approx 0.518.$$
Slightly better than even — which is why the Chevalier de Méré profited from betting on it. (His related bet on at least one double-six in 24 rolls of two dice has probability $1 - (35/36)^{24} \approx 0.491$, slightly *worse* than even.)
:::

:::problem
id: prime-dice-sum
title: A Prime Total
difficulty: 1
tags: dice, counting
answer: 5/12
source: Interview
--- prompt
Two fair dice are rolled. What is the probability that their sum is a **prime number**?
--- hint
The possible prime sums are 2, 3, 5, 7 and 11. Count the ways to make each.
--- solution
Ways to roll each prime sum: 2 → 1, 3 → 2, 5 → 4, 7 → 6, 11 → 2. Total $= 15$ of 36 outcomes:
$$P = \frac{15}{36} = \frac{5}{12} \approx 0.417.$$
:::

:::problem
id: birthday-23
title: The Birthday Problem
difficulty: 2
tags: complement, counting
answer: 0.5073
tolerance: 0.003
source: Classic
--- prompt
In a room of **23** people (birthdays uniform over 365 days, ignore leap years), what is the probability that at least two share a birthday? Give a decimal to 3 places.
--- hint
Compute the probability that all 23 birthdays are different, as a product of 23 fractions.
--- solution
$$P(\text{all distinct}) = \prod_{k=0}^{22}\frac{365 - k}{365} \approx 0.4927,$$
so $P(\text{shared}) \approx 0.507$.

Quick approximation: $P(\text{all distinct}) \approx \exp\!\left(-\frac{n(n-1)}{2 \cdot 365}\right) = \exp(-253/365) \approx 0.500$. There are 253 pairs, each with a $1/365$ chance of matching.
:::

:::problem
id: rare-disease-test
title: Positive Test, Rare Disease
difficulty: 2
tags: bayes, base rates
answer: 0.00495/0.02485
tolerance: 1%
source: Classic
--- prompt
A disease affects **0.5%** of the population. A test detects it 99% of the time when present, and gives a false positive 2% of the time when absent. You test positive. What is the probability you have the disease? (3 decimal places)
--- hint
Compare true positives ($0.99 \times 0.005$) with false positives ($0.02 \times 0.995$).
--- solution
$$P(D \mid +) = \frac{0.99 \times 0.005}{0.99 \times 0.005 + 0.02 \times 0.995} = \frac{0.00495}{0.00495 + 0.0199} \approx 0.199.$$
Only about 20%, because false positives from the 99.5% healthy majority outnumber true positives four to one.
:::

:::problem
id: two-children-one-boy
title: At Least One Boy
difficulty: 1
tags: conditional probability
source: Classic
--- prompt
A family has two children. You learn that **at least one is a boy**. Assuming boys and girls are equally likely and independent, what is the probability that both are boys?
--- choices
+ 1/3
- 1/2
- 1/4
- 2/3
--- hint
List the four equally likely families: BB, BG, GB and GG. Which of them does “at least one is a boy” rule out?
--- solution
The equally likely families are BB, BG, GB, GG. Learning "at least one boy" removes GG, leaving three equally likely cases, of which one is BB:
$$P(BB \mid \geq 1 \text{ boy}) = \tfrac13.$$
:::

:::problem
id: tuesday-boy
title: The Tuesday Boy
difficulty: 3
tags: conditional probability, counting
answer: 13/27
tolerance: 0.001
source: Classic (Gary Foshee)
--- prompt
A family has two children. You learn that **at least one is a boy born on a Tuesday**. Assuming sexes and weekdays are uniform and independent, what is the probability that both children are boys?
--- hint
Each child is one of 14 equally likely (sex, weekday) types. Count the pairs containing at least one "Tuesday boy".
--- hint
Pairs with at least one Tuesday boy: $14^2 - 13^2 = 27$. How many of those are two boys?
--- solution
There are $14 \times 14 = 196$ equally likely ordered pairs. Pairs with **no** Tuesday boy: $13^2 = 169$, so $27$ pairs contain at least one.

Among two-boy pairs ($7 \times 7 = 49$), those with no Tuesday boy number $6 \times 6 = 36$, so $13$ contain one.

$$P = \frac{13}{27} \approx 0.481.$$

The extra detail makes the "at least one" condition closer to identifying a specific child, pushing the answer from $\tfrac13$ toward $\tfrac12$.
:::

:::problem
id: three-cards
title: The Three Cards
difficulty: 1
tags: conditional probability, bayes
answer: 2/3
source: Classic (Bertrand's box)
--- prompt
A hat holds three cards: one red on both sides, one white on both sides, and one red on one side and white on the other. You draw a card at random and look at one random side: it's **red**. What is the probability the other side is also red?
--- hint
Count red *faces*, not cards.
--- solution
There are three red faces, equally likely to be the one you see. Two of them belong to the red/red card, whose other side is red. So
$$P = \tfrac23.$$
The intuitive answer of $\tfrac12$ treats the two candidate cards as equally likely, but the red/red card is twice as likely to show red.
:::

:::problem
id: first-ace
title: Waiting for the First Ace
difficulty: 3
tags: symmetry, expected value, cards
answer: 53/5
tolerance: 0.001
source: Interview
--- prompt
Cards are turned over one at a time from a well-shuffled 52-card deck. What is the expected number of cards turned over up to **and including** the first ace?
--- hint
The 4 aces split the 48 other cards into 5 gaps. By symmetry, how many non-aces are expected in each gap?
--- solution
The 48 non-aces are spread over 5 gaps (before the first ace, between aces, after the last ace), and by symmetry each gap holds $48/5 = 9.6$ non-aces on average. So the first ace is preceded by 9.6 non-aces on average, and it is card number
$$9.6 + 1 = 10.6 = \frac{53}{5}.$$
General formula: with $n$ cards and $k$ special cards, the first special card is expected at position $\frac{n+1}{k+1}$.
:::

:::problem
id: coupon-collector-die
title: Rolling Every Face
difficulty: 2
tags: coupon collector, geometric
answer: 6*(1 + 1/2 + 1/3 + 1/4 + 1/5 + 1/6)
tolerance: 0.01
source: Classic
--- prompt
What is the expected number of rolls of a fair die needed to see **all six faces** at least once?
--- hint
After seeing $k$ distinct faces, the wait for a new one is geometric with success probability $(6-k)/6$.
--- solution
Sum the expected waits for each new face:
$$\frac66 + \frac65 + \frac64 + \frac63 + \frac62 + \frac61 = 6\left(1 + \tfrac12 + \tfrac13 + \tfrac14 + \tfrac15 + \tfrac16\right) = 14.7.$$
:::

:::problem
id: first-die-higher
title: Who Rolls Higher?
difficulty: 1
tags: symmetry, dice
answer: 5/12
source: Interview
--- prompt
You and a friend each roll a fair die. What is the probability that **your** roll is strictly higher?
--- hint
Ties happen with probability 1/6. The remaining probability is split by symmetry.
--- solution
$P(\text{tie}) = 6/36 = 1/6$. By symmetry the rest splits evenly:
$$P(\text{yours higher}) = \frac{1 - 1/6}{2} = \frac{5}{12}.$$
:::

:::problem
id: three-dice-ten
title: Three Dice Summing to Ten
difficulty: 2
tags: dice, counting
answer: 27/216
source: Classic
--- prompt
Three fair dice are rolled. What is the probability that their sum is exactly **10**?
--- hint
Count ordered triples $(a, b, c)$ with each between 1 and 6 summing to 10. Stars and bars gives $\binom{9}{2}$ before removing cases where a die exceeds 6.
--- solution
Ordered solutions of $a + b + c = 10$ with $a, b, c \ge 1$: $\binom{9}{2} = 36$. Remove those with a die $\ge 7$: setting $a' = a - 6 \geq 1$ gives $a' + b + c = 4$, with $\binom{3}{2} = 3$ solutions, times 3 dice $= 9$. So $36 - 9 = 27$ outcomes:
$$P = \frac{27}{216} = \frac18.$$
(10 and 11 are the most likely totals of three dice.)
:::

:::problem
id: stick-triangle
title: Breaking a Stick
difficulty: 3
tags: geometric probability
answer: 1/4
source: Classic
--- prompt
A stick of length 1 is broken at two points chosen independently and uniformly at random. What is the probability that the three pieces can form a triangle?
--- hint
Three lengths form a triangle exactly when each is less than 1/2.
--- hint
Draw the unit square of the two break points and shade the region where all three pieces are shorter than 1/2.
--- solution
With break points $x < y$, the pieces are $x$, $y - x$ and $1 - y$. All must be below $\tfrac12$: $x < \tfrac12$, $y > \tfrac12$, $y - x < \tfrac12$. In the triangle $\{x < y\}$ (area $\tfrac12$), this region is a triangle of area $\tfrac18$. Doubling for the symmetric case $y < x$:
$$P = \frac{2 \times \tfrac18}{1} = \frac14.$$
:::

:::problem
id: gamblers-ruin-fair
title: Fair Gambler's Ruin
difficulty: 1
tags: martingales, random walk
answer: 0.3
source: Classic
--- prompt
You have \$3 and bet \$1 at a time on fair coin flips. You stop when you reach \$10 or go broke. What is the probability you reach \$10?
--- hint
Your wealth is a martingale; apply optional stopping.
--- solution
Wealth in a fair game is a martingale, so its expected value at stopping equals \$3:
$$10\,p + 0\,(1 - p) = 3 \quad\Rightarrow\quad p = 0.3.$$
:::

:::problem
id: hh-or-th
title: HH or TH First?
difficulty: 3
tags: patterns, coins
answer: 1/4
source: Penney's game
--- prompt
A fair coin is flipped until either **HH** or **TH** appears (as consecutive flips). What is the probability that **HH** appears first?
--- hint
Think about what happens as soon as a single T has appeared.
--- solution
If the first two flips are HH (probability $\tfrac14$), HH wins immediately. Otherwise a T appears before any HH. From that moment, the next H completes TH before HH can possibly occur (HH would need two H's in a row, but the first H after a T completes TH). So
$$P(\text{HH first}) = \tfrac14.$$
Patterns with equal individual waiting times can have very unequal chances in a race.
:::

:::problem
id: ants-triangle
title: Ants on a Triangle
difficulty: 1
tags: counting, symmetry
answer: 1/4
source: Classic
--- prompt
Three ants sit at the corners of a triangle. Each picks a direction (clockwise or counter-clockwise) at random and walks along the edge. What is the probability that **no two ants collide**?
--- hint
Each ant has 2 choices, so there are $2^3 = 8$ equally likely outcomes. In which of them does no ant walk into another?
--- solution
There are $2^3 = 8$ equally likely direction choices. Ants avoid collisions only if all walk the same way: all clockwise or all counter-clockwise. So $P = 2/8 = \tfrac14$.
:::

:::problem
id: max-two-dice
title: Maximum of Two Dice
difficulty: 2
tags: expected value, order statistics
answer: 161/36
tolerance: 0.001
source: Interview
--- prompt
Two fair dice are rolled. What is the expected value of the **larger** of the two? (decimal is fine)
--- hint
$P(\max \le k) = (k/6)^2$.
--- solution
$P(\max = k) = \frac{k^2 - (k-1)^2}{36} = \frac{2k - 1}{36}$. Then
$$\E[\max] = \sum_{k=1}^{6} k\,\frac{2k-1}{36} = \frac{1 + 6 + 15 + 28 + 45 + 66}{36} = \frac{161}{36} \approx 4.47.$$
:::

:::problem
id: matching-socks
title: A Matching Pair
difficulty: 1
tags: counting
answer: 3/7
source: Interview
--- prompt
A drawer contains 4 red socks and 4 blue socks. You draw 2 at random. What is the probability they match?
--- hint
Whatever colour the first sock is, how many of the remaining 7 socks match it?
--- solution
Matching pairs: $\binom42 + \binom42 = 12$ out of $\binom82 = 28$, so $P = \frac{12}{28} = \frac37$.

Alternatively: whatever the first sock, 3 of the remaining 7 match it.
:::

:::problem
id: semicircle-points
title: Three Points on a Semicircle
difficulty: 3
tags: geometric probability, symmetry
answer: 3/4
source: Classic
--- prompt
Three points are chosen independently and uniformly on a circle. What is the probability that all three lie on some **semicircle**?
--- hint
For each point, consider the event that the other two lie within the semicircle starting at it and going clockwise.
--- solution
For point $i$, let $A_i$ be the event that the other two points lie in the clockwise semicircle starting at point $i$: $P(A_i) = \left(\tfrac12\right)^2 = \tfrac14$. These events are disjoint (at most one point can be the "first" point of such a semicircle), and all three points lie on a semicircle exactly when one of them occurs:
$$P = 3 \times \tfrac14 = \tfrac34.$$
For $n$ points the answer is $n/2^{n-1}$.
:::

:::problem
id: bayesian-coin
title: Fair or Two-Headed?
difficulty: 3
tags: bayes, prediction
answer: 17/18
tolerance: 0.001
source: Interview
--- prompt
A coin is equally likely to be fair or two-headed. You flip it three times and get **three heads**. What is the probability the next flip is heads?
--- hint
First update the probability that the coin is two-headed.
--- solution
Posterior: $P(\text{two-headed} \mid HHH) = \frac{1 \cdot \tfrac12}{1 \cdot \tfrac12 + \tfrac18 \cdot \tfrac12} = \frac{8}{9}$.

Predictive probability:
$$P(H) = \tfrac89 \times 1 + \tfrac19 \times \tfrac12 = \tfrac{17}{18} \approx 0.944.$$
:::

:::problem
id: pattern-hth
title: Waiting for HTH
difficulty: 2
tags: waiting times, patterns, first-step analysis
answer: 10
tolerance: 0
source: Trading interview
added: 0.2.0
--- prompt
How many flips of a fair coin do you need, on average, until the pattern HTH first appears?
--- hint
Track progress through the states "nothing", "H", "HT". After HT, a T sends you back to the start, but an H completes the pattern.
--- solution
Let $E_0, E_1, E_2$ be the expected remaining flips with progress nothing, H and HT. Then $E_0 = 1 + \tfrac12E_1 + \tfrac12E_0$, $E_1 = 1 + \tfrac12E_1 + \tfrac12E_2$ (an H keeps you at "H"), and $E_2 = 1 + \tfrac12\cdot 0 + \tfrac12E_0$. Solving gives $E_0 = 10$. Shortcut: HTH overlaps itself at length 1 and 3, so the wait is $2^3 + 2^1 = 10$.
:::

:::problem
id: double-six-wait
title: Two Sixes in a Row
difficulty: 2
tags: waiting times, dice, first-step analysis
answer: 42
tolerance: 0
source: Trading interview
added: 0.2.0
--- prompt
You roll a fair die repeatedly. What is the expected number of rolls until you see two sixes in a row?
--- hint
Track your progress with two states: $E_0$ = expected rolls still needed with no progress, and $E_1$ = expected rolls still needed when the last roll was a six.
--- hint
Write $E_0 = 1 + \tfrac16 E_1 + \tfrac56 E_0$ and $E_1 = 1 + \tfrac56 E_0$ (a second six ends the game), then solve the two equations.
--- solution
With $E_0$ (no progress) and $E_1$ (last roll was a six): $E_0 = 1 + \tfrac16E_1 + \tfrac56E_0$ and $E_1 = 1 + \tfrac56E_0$. Substituting gives $E_0 = 42$. The overlap shortcut agrees: $6^2 + 6^1 = 42$.
:::

:::problem
id: gamblers-ruin-biased
title: Gambler's Ruin With an Edge
difficulty: 3
tags: gamblers ruin, random walk, recursion
answer: (1-(2/3)^2)/(1-(2/3)^5)
tolerance: 0.5%
source: Classic
added: 0.2.0
--- prompt
You start with \$2 and bet \$1 at a time, winning each bet with probability 0.6. You stop at \$5 or when you go broke. What is the probability you reach \$5?
--- hint
With $q/p = 2/3$, $P_k = \dfrac{1 - (q/p)^k}{1 - (q/p)^N}$.
--- solution
$P_2 = \dfrac{1 - (2/3)^2}{1 - (2/3)^5} = \dfrac{0.5556}{0.8683} \approx 0.640$. Compare with $2/5 = 0.4$ in a fair game: a 60/40 edge changes everything.
:::

:::problem
id: ruin-duration
title: How Long Does Ruin Take?
difficulty: 2
tags: gamblers ruin, expected duration
answer: 75
tolerance: 0
source: Classic
added: 0.2.0
--- prompt
In a fair \$1-per-flip game, you start with \$5 and stop at \$20 or \$0. What is the expected number of flips until the game ends?
--- hint
Let $D_k$ be the expected number of flips left when you hold $k$ dollars. One flip moves you up or down a dollar, so $D_k = 1 + \tfrac12 D_{k+1} + \tfrac12 D_{k-1}$, with $D_0 = D_{20} = 0$.
--- hint
For a fair game the solution is $D_k = k(N - k)$, where $N$ is the target. Put in $k = 5$ and $N = 20$.
--- solution
For a fair game, $D_k = k(N - k)$ solves $D_k = 1 + \tfrac12D_{k+1} + \tfrac12D_{k-1}$ with $D_0 = D_N = 0$. So $D_5 = 5 \times 15 = 75$.
:::

:::problem
id: branching-extinction
title: Will the Colony Survive?
difficulty: 3
tags: branching processes, generating functions
answer: 1/2
tolerance: 0.001
source: Classic
added: 0.2.0
--- prompt
Each cell independently leaves 0, 1 or 2 offspring with probabilities $\tfrac14$, $\tfrac14$ and $\tfrac12$. Starting from one cell, what is the probability that the population eventually dies out?
--- hint
The extinction probability is the smallest non-negative root of $s = G(s)$, where $G$ is the offspring PGF.
--- solution
$G(s) = \tfrac14 + \tfrac14s + \tfrac12s^2$. Setting $s = G(s)$ gives $2s^2 - 3s + 1 = 0$, so $s \in \{\tfrac12, 1\}$. The mean offspring is $1.25 > 1$, so the extinction probability is the smaller root, $\tfrac12$.
:::
