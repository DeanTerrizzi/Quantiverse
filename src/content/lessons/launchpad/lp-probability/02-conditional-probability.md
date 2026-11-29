---
id: conditional-probability
title: Conditional Probability & Bayes
summary: Updating beliefs with evidence — the single most important idea in quant interviews and research.
minutes: 20
xp: 60
tags: probability, bayes, interviews
---

Markets are a constant stream of new information. A quant's job is to **update beliefs correctly** as it arrives. The mathematics of updating is conditional probability, and its crown jewel is Bayes' theorem.

## Conditioning shrinks the world

The probability of $A$ **given** $B$ means: restrict attention to outcomes where $B$ happened, and ask how often $A$ also happens.

$$P(A \mid B) = \frac{P(A \cap B)}{P(B)}, \qquad P(B) > 0.$$

Roll a die and learn the result is even. The chance it's a 6 rises from $1/6$ to $P(\{6\})/P(\{2,4,6\}) = (1/6)/(1/2) = 1/3$.

Rearranging gives the **multiplication rule**: $P(A \cap B) = P(A \mid B)\,P(B)$.

## Independence

$A$ and $B$ are **independent** if knowing one tells you nothing about the other:
$$P(A \mid B) = P(A) \quad\Longleftrightarrow\quad P(A \cap B) = P(A)\,P(B).$$

Independence is a modelling assumption, and a dangerous one in finance: asset returns that look independent in calm times often become highly correlated in a crisis.

## The law of total probability

If $B_1, \dots, B_n$ split the world into disjoint cases,
$$P(A) = \sum_{i} P(A \mid B_i)\, P(B_i).$$
**Condition on what you wish you knew.** This idea — break a problem into cases — solves a huge fraction of interview puzzles.

## Bayes' theorem

Combining the two gives the rule for flipping a conditional around:

$$P(H \mid E) = \frac{P(E \mid H)\, P(H)}{P(E)} = \frac{P(E \mid H)\,P(H)}{P(E \mid H)P(H) + P(E \mid H^c)P(H^c)}.$$

- $P(H)$ — the **prior**: belief in hypothesis $H$ before the evidence.
- $P(E \mid H)$ — the **likelihood**: how probable the evidence is if $H$ is true.
- $P(H \mid E)$ — the **posterior**: the updated belief.

:::callout example Worked example: the disease test
A disease affects 1% of people. A test is 95% sensitive ($P(+ \mid \text{sick}) = 0.95$) and 95% specific ($P(- \mid \text{healthy}) = 0.95$). You test positive. What's the probability you're sick?

$$P(\text{sick} \mid +) = \frac{0.95 \times 0.01}{0.95 \times 0.01 + 0.05 \times 0.99} = \frac{0.0095}{0.059} \approx 16\%.$$

Most people guess 95%. The **base rate** is so low that false positives from the huge healthy population swamp the true positives.
:::

Play with the numbers yourself:

:::widget bayes
{"prevalence": 0.01, "sensitivity": 0.95, "specificity": 0.95}
:::

:::callout key Key idea: base rates
Ignoring the prior is called the **base-rate fallacy**. In trading research it shows up constantly: if only 1 in 100 strategy ideas is genuinely good, then even a "statistically significant" backtest is more likely to be a false positive than a real discovery.
:::

## Classic puzzles

**Two children.** A family has two children and at least one is a boy. What's the probability both are boys? The equally likely cases are BB, BG, GB, GG; conditioning on "at least one boy" removes GG, leaving $1/3$.

**Monty Hall.** You pick one of three doors; the host, who knows where the car is, opens a different door showing a goat and offers a switch. Switching wins with probability $2/3$ — the host's choice is constrained, so it carries information.

**The biased coin.** A jar holds 9 fair coins and 1 two-headed coin. You draw one at random and flip heads 5 times. By Bayes,
$$P(\text{two-headed} \mid 5H) = \frac{1 \cdot \tfrac{1}{10}}{1 \cdot \tfrac{1}{10} + \left(\tfrac12\right)^5 \tfrac{9}{10}} = \frac{0.1}{0.1 + 0.028125} \approx 0.78.$$

:::callout interview Interview insight
When a puzzle says "given that…", write the conditional probability explicitly and list the equally likely cases. Interviewers watch whether you set up the sample space carefully before calculating.
:::

:::quiz
Q: $P(A \cap B) = 0.12$ and $P(B) = 0.3$. What is $P(A \mid B)$?
= 0.4
E: $P(A \mid B) = 0.12 / 0.3 = 0.4$.

Q: A test for a rare event (prevalence 2%) has sensitivity 90% and a false-positive rate of 10%. Given a positive result, what is the probability the event is real? (Decimal, 3 places is fine.)
H: Compute $0.9 \times 0.02$ and $0.1 \times 0.98$, then take the share of positives that are real.
= 0.018/0.116 ~ 1%
E: True positives: $0.9 \times 0.02 = 0.018$. False positives: $0.1 \times 0.98 = 0.098$. Posterior $= 0.018/0.116 \approx 0.155$.

Q: Two events with positive probability are mutually exclusive (disjoint). Can they be independent?
- Yes, always
+ No — if one happens the other can't, so knowing one changes the probability of the other
- Only if both have probability 1/2
E: Disjoint means $P(A \cap B) = 0$, but independence needs $P(A)P(B) > 0$. So disjoint events with positive probability are strongly *dependent*.

Q: A family has two children; you meet one of them at random and it's a girl. What is the probability the other is a girl?
- 1/3
+ 1/2
- 2/3
- 1/4
E: Meeting a random child is different from being told "at least one is a girl". Seeing a specific girl is twice as likely in GG families, which restores the posterior to $1/2$.

Q: In the jar example (9 fair coins, 1 two-headed), you draw a coin and flip it once: heads. What is the probability it's the two-headed coin?
= 2/11
E: $\frac{1 \times 0.1}{1 \times 0.1 + 0.5 \times 0.9} = \frac{0.1}{0.55} = \frac{2}{11} \approx 0.18$.
:::
