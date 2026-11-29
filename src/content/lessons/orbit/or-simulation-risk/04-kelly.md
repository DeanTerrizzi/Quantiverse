---
id: kelly
title: Position Sizing & the Kelly Criterion
summary: How much to bet when you have an edge — growth-optimal sizing, why everyone uses fractional Kelly, and the risk of ruin.
minutes: 20
xp: 65
tags: position sizing, kelly criterion, risk
---

Having an edge is half the battle. The other half is **how much to bet**. Bet too little and you leave money on the table; bet too much and you go broke — even with an edge. In 1956 John Kelly, a Bell Labs scientist, found the bet size that maximises long-run growth.

## The setup

You repeatedly bet a fraction $f$ of your wealth on a bet that wins $b$ per unit staked with probability $p$, and loses the stake with probability $q = 1 - p$. After many bets, wealth grows at the rate
$$g(f) = p\ln(1 + bf) + q\ln(1 - f).$$
Maximising the expected **log** of wealth maximises the long-run growth rate (by the law of large numbers applied to log returns).

## The Kelly fraction

Setting $g'(f) = 0$:
$$f^* = \frac{bp - q}{b} = p - \frac{q}{b}.$$
For an even-money bet ($b = 1$): $f^* = p - q = 2p - 1$. With a 55% win rate, bet 10% of your bankroll.

The continuous-time analogue for an asset with excess return $\mu$ and volatility $\sigma$:
$$f^* = \frac{\mu}{\sigma^2}, \qquad g^* = \frac{\mu^2}{2\sigma^2} = \frac{SR^2}{2}.$$
A Sharpe-1 strategy at full Kelly grows at 50% per year — with gut-wrenching drawdowns.

:::widget kelly
{"p": 0.55, "b": 1}
:::

## Properties of Kelly betting

- **Maximises median wealth** and long-run growth; it never risks ruin (you never bet everything).
- **Overbetting is far worse than underbetting.** At $2f^*$ the growth rate is approximately zero; beyond it, wealth decays almost surely — even though every bet has positive expectation!
- **Drawdowns are severe.** At full Kelly, the probability of ever falling to half your peak wealth is about 50%.
- **It depends on knowing $p$.** Overestimate your edge and "Kelly" becomes overbetting.

:::callout key Fractional Kelly
Most professionals bet a fraction of Kelly — often a quarter to a half. Half-Kelly gives about **75% of the growth rate with half the volatility**, and protects against overestimating your edge. Since $g(cf^*) \approx g^*(2c - c^2)$, the growth curve is flat near the top: giving up a little growth buys a lot of safety.
:::

## Expected value is not enough

Consider a bet that pays +50% or −40% with equal probability on your whole wealth. Its expected return is +5% per round, but the median outcome is $\sqrt{1.5 \times 0.6} = 0.949$ per round — you almost surely go broke over time. Expected wealth is driven by a vanishingly small number of lucky paths. Kelly thinking — maximise expected *log* wealth — avoids this trap.

## Kelly in practice

Real trading adds complications: correlated bets (use a covariance matrix: $f^* = \Sigma^{-1}\mu$), uncertainty in edge estimates, fat tails and leverage limits. But the core intuition — size positions so the worst plausible streak doesn't destroy you, and prefer growth over expected value — is universal among successful traders.

:::callout interview Interview insight
A favourite: "You have \$100 and can bet repeatedly on a coin that lands heads 60% of the time at even odds. How much do you bet?" Answer: Kelly says 20% of your current bankroll each time; explain why betting it all, or a fixed dollar amount, is worse — and why you might prefer half-Kelly.
:::

:::quiz
Q: An even-money bet wins with probability 0.6. What is the Kelly fraction?
= 0.2
E: $f^* = 2p - 1 = 0.2$.

Q: A bet pays 2:1 ($b = 2$) and wins with probability 0.4. What is the Kelly fraction?
= 0.1
E: $f^* = p - q/b = 0.4 - 0.6/2 = 0.1$.

Q: An asset has excess return 6% and volatility 20%. What is the continuous-time Kelly leverage?
= 1.5
E: $f^* = \mu/\sigma^2 = 0.06/0.04 = 1.5$.

Q: Roughly what growth rate does betting twice the Kelly fraction achieve?
+ About zero
- Twice the Kelly growth rate
- Half the Kelly growth rate
- The same as Kelly
E: $g(2f^*) \approx g^*(2 \cdot 2 - 4) = 0$ under the quadratic approximation.

Q: What fraction of the Kelly growth rate does half-Kelly achieve (quadratic approximation)?
= 0.75
E: $g(cf^*) \approx g^*(2c - c^2)$; with $c = 0.5$: $1 - 0.25 = 0.75$.
:::
