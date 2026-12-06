---
id: conditional-probability
title: Conditional Probability & Bayes
summary: Updating beliefs with evidence — the single most important idea in quant interviews and research.
minutes: 25
xp: 60
tags: probability, bayes, interviews
requires: probability-counting
---

If you see dark clouds in the morning, your estimate of the chance of rain goes up. Nothing about the weather has changed; you've just learned something. Probabilities depend on what you know, and they should change when you learn more.

Markets are a constant stream of new information: earnings reports, price moves, news. A quant's job is to **update beliefs correctly** as it arrives. The maths of updating is called **conditional probability**, and its most famous result is **Bayes' theorem**. Both are much simpler than they sound.

## Conditioning shrinks the world

"The probability of $A$ **given** $B$" means: suppose $B$ has happened. Throw away every outcome where it didn't, and ask how often $A$ happens among the outcomes that are left.

Roll a die, and someone tells you the result is even. Only $\{2, 4, 6\}$ are still possible, and they're equally likely, so the chance it's a 6 rises from $\tfrac16$ to $\tfrac13$.

In symbols:

$$P(A \mid B) = \frac{P(A \cap B)}{P(B)}$$

:::symbols
**In words:** the chance of $A$ given $B$ is the chance of both, as a share of the chance of $B$.
$P(A \mid B)$ — "the probability of $A$ given $B$"; the bar is read "given"
$P(A \cap B)$ — the probability that $A$ and $B$ both happen
$P(B)$ — the probability of $B$, the new "whole world"; it must be more than 0
:::

For the die: $P(6 \mid \text{even}) = P(6 \text{ and even}) / P(\text{even}) = \tfrac16 / \tfrac12 = \tfrac13$. Same answer.

Multiplying both sides by $P(B)$ gives the **multiplication rule**, the way to find the chance of two things both happening:
$$P(A \cap B) = P(A \mid B)\,P(B).$$

:::callout example Worked example: two aces in a row
Draw two cards from a deck without putting the first one back. What's the chance both are aces?
1. First card an ace: $\tfrac{4}{52}$.
2. *Given* the first was an ace, 3 aces remain among 51 cards: $\tfrac{3}{51}$.
3. Multiply: $\tfrac{4}{52} \times \tfrac{3}{51} = \tfrac{12}{2652} \approx 0.0045$, about 1 in 221.
:::

## Independence

Two events are **independent** if knowing one tells you nothing about the other. Two separate coin flips are independent: the first landing heads doesn't change the chance the second does. For independent events, the chances simply multiply:
$$\begin{gathered} P(A \mid B) = P(A), \\ \text{which is the same as} \\ P(A \cap B) = P(A)\,P(B). \end{gathered}$$

Independence is something you *assume* when you build a model, and it's a dangerous assumption in finance. Returns on different investments that look unrelated in calm times often start falling together in a crisis, exactly when it matters most.

## Breaking a problem into cases

Often a probability is easiest to find by splitting the world into separate cases, working out the chance in each case, and combining them. If $B_1, \dots, B_n$ are cases that can't overlap and together cover everything, then:

$$P(A) = \sum_{i} P(A \mid B_i)\, P(B_i)$$

:::symbols
**In words:** the overall chance of $A$ is the chance of $A$ in each case, weighted by how likely that case is, added up.
$B_i$ — case number $i$; exactly one of the cases happens
$P(A \mid B_i)$ — the chance of $A$ in that case
$P(B_i)$ — how likely the case is
:::

This is called the **law of total probability**.

:::callout example Worked example: calm days and wild days
A strategy wins on 60% of calm days and 40% of wild days. Days are calm 70% of the time. What fraction of all days does it win?
1. Calm days: $0.60 \times 0.70 = 0.42$.
2. Wild days: $0.40 \times 0.30 = 0.12$.
3. Total: $0.42 + 0.12 = 0.54$, so it wins on 54% of days.
:::

A motto worth remembering: **condition on what you wish you knew.** If a puzzle would be easy once you knew some fact, split into cases on that fact. This one idea solves a huge share of interview problems.

## Bayes' theorem: flipping a conditional around

Often you know $P(\text{evidence} \mid \text{hypothesis})$ but want the reverse, $P(\text{hypothesis} \mid \text{evidence})$. A medical test's accuracy tells you how likely a positive result is *if you're sick*; what you want to know is how likely you are to be sick *given a positive result*. These are different numbers, and mixing them up is one of the most common mistakes in reasoning.

The clearest way in is to count people.

:::callout example Worked example: the disease test
A disease affects 1% of people. A test spots it in 95% of sick people, and wrongly flags 5% of healthy people. You test positive. How likely is it that you're sick?

Imagine testing 10,000 people:
1. 1% are sick: 100 people. The test flags 95% of them: **95 true positives**.
2. 9,900 are healthy. The test wrongly flags 5% of them: **495 false positives**.
3. Altogether $95 + 495 = 590$ people test positive, and only 95 of them are sick.
4. So the chance you're sick is $95 / 590 \approx$ **16%**.

Most people guess 95%. The disease is so rare that the false alarms from the huge healthy group outnumber the real cases.
:::

Bayes' theorem is the same calculation written as a formula. Call the hypothesis $H$ (you're sick) and the evidence $E$ (you tested positive):

$$P(H \mid E) = \frac{P(E \mid H)\, P(H)}{P(E)}$$

:::symbols
**In words:** your updated belief equals how well the hypothesis explains the evidence, times how believable it was to begin with, divided by how likely the evidence was overall.
$P(H)$ — the **prior**: your belief in $H$ before seeing the evidence (1% sick)
$P(E \mid H)$ — the **likelihood**: how probable the evidence is if $H$ is true (95%)
$P(E)$ — how probable the evidence is overall, from the law of total probability ($0.95 \times 0.01 + 0.05 \times 0.99 = 0.059$)
$P(H \mid E)$ — the **posterior**: your updated belief ($0.0095 / 0.059 \approx 16\%$)
:::

Where does it come from? The chance of "sick and positive" can be written two ways with the multiplication rule: $P(E \mid H)P(H)$ or $P(H \mid E)P(E)$. Set them equal and divide by $P(E)$. That's the whole proof.

Play with the numbers yourself. Try making the disease more common, or the test more accurate, and watch the answer change.

:::widget bayes
{"prevalence": 0.01, "sensitivity": 0.95, "specificity": 0.95}
:::

:::callout key Key idea: base rates
The prior is often called the **base rate**, and ignoring it is the **base-rate fallacy**. It shows up constantly in trading research: if only 1 in 100 strategy ideas is genuinely good, then even a strategy that passes a statistical test is more likely to be a lucky fluke than a real discovery.
:::

## Classic puzzles

**Two children.** A family has two children, and at least one is a boy. What's the chance both are boys? The equally likely families are BB, BG, GB and GG. Knowing there's at least one boy rules out only GG, leaving three equally likely cases, one of which is BB: the answer is $\tfrac13$, not $\tfrac12$.

**Monty Hall.** On a game show, a car is behind one of three doors and goats are behind the other two. You pick a door. The host, who knows where the car is, opens a different door to show a goat, and offers to let you switch. Should you?

Yes: switching wins $\tfrac23$ of the time. Your first pick is wrong $\tfrac23$ of the time, and whenever it's wrong, the host has to leave the car behind the one remaining door, so switching wins. The host's choice carries information because he's not allowed to reveal the car.

**The biased coin.** A jar holds 9 fair coins and 1 coin with heads on both sides. You draw one at random and flip it 5 times: heads every time. How likely is it that you have the two-headed coin?
1. Prior: $P(\text{two-headed}) = \tfrac{1}{10}$.
2. Likelihood of 5 heads: 1 for the two-headed coin, $\left(\tfrac12\right)^5 = \tfrac{1}{32}$ for a fair one.
3. Bayes:
   $$\begin{aligned} &P(\text{two-headed} \mid 5H) = \frac{1 \cdot \tfrac{1}{10}}{1 \cdot \tfrac{1}{10} + \tfrac{1}{32} \cdot \tfrac{9}{10}} \\[4pt] &= \frac{0.1}{0.1 + 0.028125} \approx 0.78. \end{aligned}$$

Five heads in a row moved you from a 10% belief to 78%.

:::callout interview Interview insight
When a puzzle says "given that…", write the conditional probability down explicitly and list the equally likely cases. Interviewers watch whether you set up the sample space carefully before calculating.
:::

:::callout key Key takeaways
- $P(A \mid B)$ is the chance of $A$ once you know $B$ happened: $P(A \cap B)/P(B)$.
- Independent events multiply: $P(A \cap B) = P(A)P(B)$. Don't assume independence lightly.
- Split into cases: $P(A) = \sum_i P(A \mid B_i)P(B_i)$.
- Bayes: posterior $\propto$ likelihood $\times$ prior. Count imaginary people when in doubt.
- Rare things stay fairly unlikely even after a positive signal: respect the base rate.
:::

:::quiz
Q: $P(A \cap B) = 0.12$ and $P(B) = 0.3$. What is $P(A \mid B)$?
= 0.4
H: By definition, $P(A \mid B) = P(A \cap B) / P(B)$.
E: $P(A \mid B) = 0.12 / 0.3 = 0.4$.

Q: A test for a rare event (prevalence 2%) has sensitivity 90% and a false-positive rate of 10%. Given a positive result, what is the probability the event is real? (Decimal, 3 places is fine.)
H: Compute $0.9 \times 0.02$ and $0.1 \times 0.98$, then take the share of positives that are real.
= 0.018/0.116 ~ 1%
E: True positives: $0.9 \times 0.02 = 0.018$. False positives: $0.1 \times 0.98 = 0.098$. Posterior $= 0.018/0.116 \approx 0.155$.

Q: Two events with positive probability are mutually exclusive (disjoint). Can they be independent?
- Yes, always
+ No — if one happens the other can't, so knowing one changes the probability of the other
- Only if both have probability 1/2
H: Independent means $P(A \cap B) = P(A)\,P(B)$. If the events can never happen together, what is $P(A \cap B)$, and can it equal $P(A)P(B)$?
E: Disjoint means $P(A \cap B) = 0$, but independence needs $P(A)P(B) > 0$. So disjoint events with positive probability are strongly *dependent*.

Q: A family has two children; you meet one of them at random and it's a girl. What is the probability the other is a girl?
- 1/3
+ 1/2
- 2/3
- 1/4
H: List the families BB, BG, GB and GG, and ask how likely you are to meet a girl in each. A GG family always gives you a girl; a mixed family only half the time.
E: Meeting a random child is different from being told "at least one is a girl". Seeing a specific girl is twice as likely in GG families, which restores the posterior to $1/2$.

Q: In the jar example (9 fair coins, 1 two-headed), you draw a coin and flip it once: heads. What is the probability it's the two-headed coin?
= 2/11
H: Use Bayes' rule: P(two-headed | heads) = P(heads | two-headed) × P(two-headed) ÷ P(heads). One coin in ten is two-headed.
E: $\frac{1 \times 0.1}{1 \times 0.1 + 0.5 \times 0.9} = \frac{0.1}{0.55} = \frac{2}{11} \approx 0.18$.
:::
