---
id: random-variables
title: Random Variables & Expectation
summary: PMFs, PDFs, expectation, variance, covariance — and the indicator trick that cracks interview puzzles.
minutes: 26
xp: 60
tags: probability, expectation, variance
requires: probability-counting, reading-math
---

A **random variable** is a number whose value is decided by chance. Before you roll a die you don't know what it will show, but you do know the possible values (1 to 6) and how likely each one is. Tomorrow's return on a stock, the number of loans in a bank's book that go unpaid this year, and the amount an option pays at expiry are all random variables.

Random variables are usually written as capital letters such as $X$ and $Y$. Two numbers summarise them better than any others: the **expected value** (where it lands on average) and the **variance** (how widely it spreads around that average). You'll compute these two more than anything else in your career.

## Discrete random variables

A **discrete** random variable has a list of separate possible values, like the faces of a die or a count of defaults. To describe it, list each value with its probability. That list is called the **probability mass function** (PMF):

$$p(x) = P(X = x)$$

:::symbols
**In words:** $p(x)$ is the chance that $X$ comes out equal to the value $x$.
$X$ — the random variable (capital letter): the number we don't know yet
$x$ — one particular value it might take (small letter)
:::

For a fair die, $p(x) = \tfrac16$ for each of $x = 1, \dots, 6$. For the number of heads in two coin flips:

| Heads, $x$ | 0 | 1 | 2 |
|---|---|---|---|
| Probability, $p(x)$ | $\tfrac14$ | $\tfrac12$ | $\tfrac14$ |

(One head can happen two ways, HT or TH, so it's twice as likely as 0 or 2.) The probabilities in a PMF always add up to 1, because something has to happen.

## Continuous random variables

A **continuous** random variable can take any value in a range, such as a return of $0.0123\ldots$ or a waiting time of 4.71 seconds. There are infinitely many possible values, so any one *exact* value has probability zero. Instead, we ask about ranges: what's the chance the return lands between 0% and 1%?

The tool for this is a **probability density function** (PDF), $f(x)$: a curve where the **area under the curve** between two points is the probability of landing between them. Think of a histogram of thousands of returns, with thinner and thinner bars until it becomes a smooth curve.

$$P(a \le X \le b) = \int_a^b f(x)\,dx$$

:::symbols
**In words:** the chance $X$ lands between $a$ and $b$ is the area under the density curve between $a$ and $b$.
$f(x)$ — the density: how tall the curve is at $x$. Taller means values near $x$ are more likely
$\int_a^b \dots\,dx$ — the area under the curve from $a$ to $b$ (an integral; see *How to Read Math Notation*)
:::

The total area under a density is 1, just as a PMF's probabilities add to 1.

Both kinds of random variable have a **cumulative distribution function** (CDF), the chance of getting $x$ or less:
$$F(x) = P(X \le x).$$
It climbs from 0 to 1 as $x$ increases. For a die, $F(2) = P(X \le 2) = \tfrac26$.

## Expectation: the long-run average

Imagine playing a game thousands of times and averaging what you win. That long-run average is the **expected value** (or **expectation**, or **mean**) of the winnings, written $\E[X]$. Each possible value counts in proportion to how likely it is:

$$\E[X] = \sum_x x\,p(x)$$

:::symbols
**In words:** multiply each possible value by its probability, then add everything up.
$\E[X]$ — the expected value of $X$; the $\E$ stands for "expectation"
$\sum_x$ — add up over every possible value $x$
$x\,p(x)$ — a value times its probability
:::

:::callout example Worked example: the average die roll
1. Each face has probability $\tfrac16$.
2. $\E[X] = 1 \cdot \tfrac16 + 2 \cdot \tfrac16 + \cdots + 6 \cdot \tfrac16 = \frac{1+2+3+4+5+6}{6} = \frac{21}{6} = 3.5$.

You can never actually roll a 3.5. The expected value is an average over many rolls, not a value you expect to see on any one roll.
:::

For a continuous random variable, the sum becomes an integral, with the density in place of the probabilities: $\E[X] = \int x f(x)\,dx$. Same idea: each value weighted by how likely it is.

You can take the expected value of anything calculated from $X$, too. If a game pays $g(X)$ when $X$ comes up, the average payout is
$$\E[g(X)] = \sum_x g(x)\,p(x).$$
For example, if a die pays the square of its face in dollars, the expected payout is $\frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6} \approx 15.17$ dollars. Note that this is *not* $3.5^2 = 12.25$: in general, $\E[g(X)] \ne g(\E[X])$.

:::callout key Linearity of expectation
$$\E[aX + bY + c] = a\,\E[X] + b\,\E[Y] + c$$
In words: the average of a sum is the sum of the averages, and constants pass straight through. This holds **whether or not $X$ and $Y$ are independent**, which makes it the most powerful tool in puzzle-solving.

Example: the expected total of two dice is $3.5 + 3.5 = 7$. No need to list all 36 outcomes.
:::

## The indicator trick

An **indicator** is a random variable that works like a switch: it equals 1 if some event $A$ happens and 0 if it doesn't. It's written $\1_A$. Its average is just how often it's switched on:
$$\E[\1_A] = 1 \cdot P(A) + 0 \cdot (1 - P(A)) = P(A).$$

Here's why that's useful. To find the expected *number* of things that happen, write the count as a sum of indicators, one per thing, and add their probabilities. By linearity:

$$\E\Big[\sum_i \1_{A_i}\Big] = \sum_i P(A_i)$$

:::callout example Worked example: hat check
$n$ people leave their hats at a cloakroom, and the hats are handed back completely at random. On average, how many people get their own hat back?
1. Let $\1_i$ be 1 if person $i$ gets their own hat. Each person has a $\tfrac1n$ chance, so $\E[\1_i] = \tfrac1n$.
2. The number of matches is $\1_1 + \1_2 + \cdots + \1_n$.
3. By linearity, $\E[\text{matches}] = n \times \tfrac1n = 1$.

The answer is 1 for **every** $n$, whether 3 people or 3 million, even though the events depend on each other (if I get your hat, you can't get yours). Working out the full distribution of matches is hard; the expectation takes one line.
:::

## Variance and standard deviation

Two investments can have the same average return but very different risks. Variance measures **spread**: how far $X$ typically lands from its own average. It's the average *squared* distance from the mean:

$$\Var(X) = \E\big[(X - \E X)^2\big] = \E[X^2] - (\E X)^2$$

:::symbols
**In words:** variance is the average squared distance from the mean. The second form says: the average of the squares, minus the square of the average.
$X - \E X$ — how far one outcome is from the mean (positive or negative)
$(\ldots)^2$ — squaring makes every distance positive, so misses above and below don't cancel, and it makes big misses count extra
$\Var(X)$ — the variance of $X$
:::

Because of the squaring, variance is in squared units (dollars squared, say), which is hard to picture. So we usually take its square root, the **standard deviation**:
$$\sigma = \sqrt{\Var(X)}.$$
It's in the same units as $X$, and you can read it as the typical size of a miss from the average. In finance, the standard deviation of returns is called **volatility**.

:::callout example Worked example: the spread of a die
1. The mean is $\E[X] = 3.5$, so $(\E X)^2 = 12.25$.
2. The average of the squares is $\E[X^2] = \frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6} \approx 15.17$.
3. $\Var(X) = 15.17 - 12.25 = \frac{35}{12} \approx 2.92$.
4. $\sigma = \sqrt{2.92} \approx 1.71$: a typical roll lands about 1.7 away from 3.5.
:::

Two scaling rules come up all the time:
$$\Var(aX + b) = a^2 \Var(X), \qquad \sigma(aX + b) = |a|\,\sigma(X).$$
Adding a constant $b$ shifts every outcome by the same amount, so the spread doesn't change. Multiplying by $a$ stretches every distance by $a$, so the standard deviation is multiplied by $|a|$ and the variance by $a^2$. Doubling a position doubles its volatility.

## Covariance and correlation

Do two random variables tend to move together? **Covariance** measures that:
$$\Cov(X, Y) = \E[XY] - \E[X]\,\E[Y].$$
It's positive if $X$ tends to be above its average when $Y$ is above its own, negative if they tend to move in opposite directions, and zero if there's no straight-line relationship.

Covariance is hard to read on its own, because its size depends on the units. **Correlation** rescales it to always lie between −1 and +1:

$$\rho = \frac{\Cov(X,Y)}{\sigma_X\, \sigma_Y}$$

:::symbols
**In words:** correlation is covariance divided by both standard deviations, so it measures how closely two things move together, on a fixed scale.
$\rho$ — "rho", the correlation: +1 means they move in perfect lockstep, −1 perfectly opposite, 0 no straight-line link
$\sigma_X$, $\sigma_Y$ — the standard deviations of $X$ and of $Y$
:::

Here's why covariance matters so much. The variance of a sum needs it:
$$\Var(X + Y) = \Var(X) + \Var(Y) + 2\Cov(X, Y).$$
If $X$ and $Y$ tend to move in opposite directions, the covariance is negative and the sum is *less* risky than its parts. That single formula is the mathematical basis of **diversification**.

:::callout example Worked example: splitting your money in two
Two stocks each have volatility 20% and correlation 0. You put half your money in each, so your return is $\tfrac12 X + \tfrac12 Y$.
1. Each half contributes $\left(\tfrac12\right)^2 \times 0.2^2 = 0.01$ to the variance (scaling rule).
2. The covariance term is zero, because the correlation is zero.
3. Total variance $= 0.01 + 0.01 = 0.02$, so volatility $= \sqrt{0.02} \approx 14.1\%$.

Same average return, but your risk fell from 20% to about 14%, just by spreading the money out.
:::

:::callout warning Independence vs. zero correlation
Independent variables have zero correlation, but **zero correlation doesn't mean independence**. Let $X$ be a standard normal number (centred on 0, symmetric) and $Y = X^2$. Then $\Cov(X, Y) = \E[X^3] = 0$, yet $Y$ is completely determined by $X$. Correlation only detects *straight-line* relationships; $Y = X^2$ is a curve.
:::

:::callout interview Interview insight
"What's the expected maximum of two dice?" Work through the CDF:
1. The maximum is at most $k$ only if *both* dice are at most $k$: $P(\max \le k) = (k/6)^2$.
2. So $P(\max = k) = P(\max \le k) - P(\max \le k - 1) = \frac{k^2 - (k-1)^2}{36} = \frac{2k-1}{36}$.
3. Then $\E[\max] = \sum_{k=1}^{6} k \cdot \frac{2k-1}{36} = \frac{161}{36} \approx 4.47$.

The CDF route is often the fastest way to handle maxima and minima.
:::

:::callout key Key takeaways
- A random variable is a number decided by chance. Discrete ones have a PMF; continuous ones have a density, where area is probability.
- $\E[X]$ is the long-run average: values weighted by their probabilities. It's linear, always.
- Indicators turn "expected number of things" into "sum of probabilities".
- Variance is the average squared distance from the mean; its square root, the standard deviation, is the typical miss. Volatility is the standard deviation of returns.
- $\Var(X + Y) = \Var X + \Var Y + 2\Cov(X,Y)$: low or negative correlation reduces risk.
:::

:::quiz
Q: You roll a fair die and receive the square of the number shown (in dollars). What is the expected payout?
= 91/6
H: Expected value = the sum of (payout × probability). The payouts are $1^2, 2^2, \dots, 6^2$, each with probability $\tfrac16$.
E: $\E[X^2] = (1 + 4 + 9 + 16 + 25 + 36)/6 = 91/6 \approx 15.17$.

Q: 10 people each roll a fair die. What is the expected number of people who roll a six?
= 10/6
H: Give each person an indicator that is 1 if they roll a six and 0 if not. Each indicator has expectation $\tfrac16$, and expectations add up.
E: Sum of indicators: $10 \times \tfrac16 \approx 1.667$.

Q: $\Var(X) = 4$. What is $\Var(3X - 7)$?
= 36 ~ 0
H: Adding a constant doesn't change the spread, and multiplying by $a$ scales the variance by $a^2$.
E: $\Var(aX + b) = a^2\Var(X) = 9 \times 4 = 36$. The shift by $-7$ doesn't change the spread.

Q: $\sigma_X = 0.2$, $\sigma_Y = 0.3$ and $\rho = -0.5$. What is $\Var(X + Y)$?
= 0.07
H: Use $\Var(X+Y) = \sigma_X^2 + \sigma_Y^2 + 2\rho\,\sigma_X\sigma_Y$.
E: $0.04 + 0.09 + 2(-0.5)(0.2)(0.3) = 0.13 - 0.06 = 0.07$.

Q: Which statements are always true? (Select all that apply.)
+ $\E[X + Y] = \E[X] + \E[Y]$
- $\E[XY] = \E[X]\,\E[Y]$
- $\Var(X + Y) = \Var(X) + \Var(Y)$
+ $\Var(X) \ge 0$
H: Expectation is always linear, whatever the dependence. Products and the variance of a sum only split apart when the variables are independent (or at least uncorrelated).
E: Linearity of expectation always holds and variance is never negative. The product rule and additive variance need independence (or zero covariance).

Q: A fair coin is flipped 3 times. What is the expected number of times the pattern HH appears (overlapping counts, e.g. HHH contains 2)?
= 0.5
H: HH can start at flip 1 or at flip 2. Each starting position shows HH with probability $\tfrac14$, and linearity of expectation lets you add these even though they overlap.
E: There are 2 positions where HH can start, each with probability $1/4$. By linearity, $2 \times \tfrac14 = 0.5$.
:::
