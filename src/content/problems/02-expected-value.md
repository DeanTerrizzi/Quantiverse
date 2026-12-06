---
topic: expected-value
---

:::problem
id: dice-reroll-game
title: Roll, or Roll Again?
difficulty: 2
tags: optimal stopping, dice
answer: 4.25
tolerance: 0.001
source: Trading interview
--- prompt
You roll a fair die and may either take its value in dollars or re-roll **once** and take the second value. Playing optimally, what is the game worth?
--- hint
Keep the first roll only if it beats the expected value of a fresh roll.
--- solution
A re-roll is worth 3.5, so keep 4, 5 or 6 and re-roll 1, 2 or 3:
$$V = \tfrac36 \times 3.5 + \tfrac16(4 + 5 + 6) = 1.75 + 2.5 = 4.25.$$
With two re-rolls allowed the value rises to $\tfrac{14}{3} \approx 4.67$ (keep only 5 or 6 first).
:::

:::problem
id: heads-before-tails
title: A Dollar per Head
difficulty: 1
tags: geometric, fair price
answer: 1
tolerance: 0
source: Interview
--- prompt
You flip a fair coin until the first tails appears and receive \$1 for each head flipped before it. What is the fair price to play?
--- hint
Let $E$ be the expected winnings. The first flip is either tails (game over, nothing won) or heads (you earn a dollar and the game starts afresh), so $E = \tfrac12 \cdot 0 + \tfrac12(1 + E)$.
--- solution
The number of heads before the first tail is geometric on $\{0, 1, 2, \dots\}$ with $P(k) = (1/2)^{k+1}$, whose mean is $\frac{1-p}{p} = 1$ with $p = \tfrac12$. Fair price: **\$1**.
:::

:::problem
id: squared-die
title: Paid the Square
difficulty: 1
tags: expected value, dice
answer: 91/6
tolerance: 0.01
source: Interview
--- prompt
You roll a fair die and receive the **square** of the number shown, in dollars. What is the fair price?
--- hint
The fair price is the expected payout: add the six squares $1^2, 2^2, \dots, 6^2$ and divide by 6.
--- solution
$$\E[X^2] = \frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6} \approx 15.17.$$
Note $\E[X^2] > (\E X)^2 = 12.25$: the difference, $35/12$, is the variance.
:::

:::problem
id: roulette-red
title: Betting on Red
difficulty: 1
tags: expected value, house edge
answer: -1/37
tolerance: 0.001
source: Classic
--- prompt
On a European roulette wheel (18 red, 18 black, 1 green zero), you bet \$1 on red at even money. What is your expected profit per bet? (negative if a loss)
--- hint
Red wins on 18 of the 37 pockets and loses on the other 19 (black or the green zero). Expected profit $= P(\text{win}) \times 1 + P(\text{lose}) \times (-1)$.
--- solution
$$\E[\text{profit}] = \tfrac{18}{37}(+1) + \tfrac{19}{37}(-1) = -\tfrac{1}{37} \approx -0.027.$$
A 2.7% house edge per bet — and by the law of large numbers, the casino's profit is all but guaranteed.
:::

:::problem
id: abs-difference-dice
title: The Gap Between Two Dice
difficulty: 2
tags: expected value, dice
answer: 35/18
tolerance: 0.001
source: Interview
--- prompt
Two fair dice are rolled and you receive the **absolute difference** of the two values in dollars. What is the expected payout? (decimal is fine)
--- hint
Count how many of the 36 outcomes give each difference $d = 0, 1, \dots, 5$.
--- solution
Difference $d > 0$ occurs in $2(6 - d)$ of 36 outcomes. So
$$\E|X - Y| = \frac{1}{36}\sum_{d=1}^{5} d \cdot 2(6 - d) = \frac{2(5 + 8 + 9 + 8 + 5)}{36} = \frac{70}{36} = \frac{35}{18} \approx 1.94.$$
:::

:::problem
id: three-heads-row
title: Three Heads in a Row
difficulty: 2
tags: markov chains, patterns
answer: 14
tolerance: 0
source: Classic
--- prompt
What is the expected number of fair-coin flips needed to see **three heads in a row**?
--- hint
Use states 0, 1, 2 for the current run of heads, or the general formula for $n$ heads in a row.
--- solution
For $n$ heads in a row, $E_n = 2^{n+1} - 2$. With states:
$E_2 = 1 + \tfrac12 E_0$, $E_1 = 1 + \tfrac12 E_2 + \tfrac12 E_0$, $E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0$. Solving gives $E_0 = 14$.
:::

:::problem
id: uniform-sum-exceeds-one
title: Summing Uniforms Past One
difficulty: 3
tags: expected value, uniform
answer: e
tolerance: 0.001
source: Classic
--- prompt
You draw independent uniform$(0, 1)$ numbers until their sum exceeds 1. What is the expected number of draws?
--- hint
$P(N > n) = P(U_1 + \dots + U_n \le 1) = 1/n!$.
--- solution
The volume of $\{u_i \ge 0, \sum_{i=1}^n u_i \le 1\}$ is $1/n!$, so $P(N > n) = 1/n!$. Then
$$\E[N] = \sum_{n \ge 0} P(N > n) = \sum_{n \ge 0}\frac{1}{n!} = e \approx 2.718.$$
:::

:::problem
id: expected-max-uniforms
title: Best of Three Uniforms
difficulty: 2
tags: order statistics, uniform
answer: 0.75
source: Interview
--- prompt
Three independent uniform$(0,1)$ random numbers are drawn. What is the expected value of the **largest**?
--- hint
The largest of the three numbers is below $x$ only if all three are, so $P(\max \le x) = x^3$.
--- hint
Differentiate to get the density $3x^2$, then compute $\int_0^1 x \cdot 3x^2\,dx$.
--- solution
$P(\max \le x) = x^3$, so the density is $3x^2$ and
$$\E[\max] = \int_0^1 x \cdot 3x^2\,dx = \frac34.$$
In general $\E[\max] = \frac{n}{n+1}$.
:::

:::problem
id: kelly-60-40
title: How Much to Bet?
difficulty: 2
tags: kelly criterion, position sizing
answer: 0.2
source: Trading interview
--- prompt
You can repeatedly bet on a coin that lands heads 60% of the time, at even money. To maximise the long-run growth rate of your bankroll, what **fraction** of your current bankroll should you bet each time?
--- hint
The Kelly criterion chooses the fraction that maximises the expected *logarithm* of your bankroll, which is its long-run growth rate.
--- hint
For an even-money bet the Kelly fraction is $f^* = p - q$: the chance of winning minus the chance of losing.
--- solution
The Kelly fraction for an even-money bet is $f^* = p - q = 0.6 - 0.4 = 0.2$. Betting more raises risk and eventually lowers growth; at $f = 0.4$ the growth rate is roughly zero.
:::

:::problem
id: st-petersburg
title: The St. Petersburg Paradox
difficulty: 2
tags: expected value, utility
source: Classic (Bernoulli, 1738)
--- prompt
A fair coin is flipped until the first tails. If the first tails comes on flip $k$, you win $2^k$ dollars. What is the expected payout of this game?
--- choices
- \$2
- \$4
- \$100
+ Infinite
--- hint
The first tails comes on flip $k$ with probability $1/2^k$, and then you win $2^k$ dollars. How much does each term $\tfrac{1}{2^k} \times 2^k$ add to the expected value, and how many terms are there?
--- solution
$$\E = \sum_{k=1}^\infty \frac{1}{2^k}\cdot 2^k = \sum_{k=1}^\infty 1 = \infty.$$
Yet nobody would pay more than a modest sum. The resolution involves diminishing marginal utility (log utility values it at about \$4), finite bankrolls of the house, and the fact that the expected value is driven by astronomically unlikely outcomes — the same logic that makes Kelly betting maximise *expected log wealth*.
:::

:::problem
id: two-envelopes
title: The Two Envelopes
difficulty: 2
tags: paradox, conditional expectation
source: Classic
--- prompt
Two envelopes contain money; one has twice as much as the other. You pick one at random and see \$100. Naively: the other has \$50 or \$200 with equal chance, so its expected value is \$125, and you should switch. What's wrong with this argument?
--- choices
+ It assumes "\$50 or \$200 equally likely" for every observed amount, which no proper prior can satisfy
- Nothing — you should always switch
- The other envelope always has less
- Expected values cannot be used with money
--- hint
The argument assumes the other envelope is equally likely to hold half or double *whatever amount you see*. Is there any way of filling the envelopes that makes that true for every possible amount?
--- hint
Before you look, the two envelopes are perfectly symmetric. So what should switching gain you on average?
--- solution
The flaw is treating $P(\text{other} = 2x \mid \text{see } x) = \tfrac12$ for **every** $x$. That would require a uniform prior over all amounts (on a log scale), which doesn't exist. With any proper prior, the posterior depends on $x$: large observed amounts make "you hold the larger" more likely. Without information about the prior, by symmetry, switching has zero expected gain.
:::

:::problem
id: secretary-problem
title: The Secretary Problem
difficulty: 3
tags: optimal stopping
source: Classic
--- prompt
You interview $n$ candidates in random order and must accept or reject each immediately. You want to maximise the probability of choosing the single best one. For large $n$, the optimal strategy rejects the first fraction $r$ of candidates and then takes the first one better than all before. What is $r$ (and the success probability)?
--- choices
- $r = 1/2$, success $1/2$
+ $r = 1/e \approx 0.368$, success $\approx 0.368$
- $r = 1/3$, success $1/3$
- $r = 0.25$, success $0.25$
--- hint
Skip the first $rn$ candidates, then take the first one who beats all of them. Skip too few and you jump too early; skip too many and the best was probably among those you let go.
--- hint
For large $n$ the chance of success is about $-r\ln r$. Set its derivative to zero to find the best $r$.
--- solution
With cutoff $r n$, the success probability is approximately $-r\ln r$, maximised at $r = 1/e$, giving success probability $1/e \approx 36.8\%$ — remarkable, since it doesn't shrink as $n$ grows.
:::
