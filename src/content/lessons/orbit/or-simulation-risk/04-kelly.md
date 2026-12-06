---
id: kelly
title: Position Sizing & the Kelly Criterion
summary: How much to bet when you have an edge — growth-optimal sizing, why everyone uses fractional Kelly, and the risk of ruin.
minutes: 30
xp: 65
tags: position sizing, kelly criterion, risk
requires: returns, risk-metrics, calculus
---

Having an edge is half the battle. The other half is **how much to bet**. Bet too little and you leave money on the table; bet too much and you go broke, even with an edge.

In 1956 John Kelly, a scientist at Bell Labs, worked out the bet size that makes your money grow fastest in the long run. The mathematician Ed Thorp then used it to beat casino blackjack, and later to run one of the first quant hedge funds. Today the **Kelly criterion** is the starting point for position sizing across trading.

## The setup

You make the same bet over and over, each time staking a fraction $f$ of your current wealth. The bet pays $b$ for every \$1 staked with probability $p$ ("$b$-to-1 odds"), and loses the stake with probability $q = 1 - p$.

Each win multiplies your wealth by $1 + bf$, and each loss by $1 - f$. After $n$ bets with $W$ wins and $L$ losses, your wealth has been multiplied by $(1 + bf)^W(1 - f)^L$. Take logs, as in *Returns: Simple, Log & Compounded*, so that the multiplications become additions, and divide by $n$. By the Law of Large Numbers, $W/n \to p$ and $L/n \to q$, so your wealth grows at a rate per bet of

$$g(f) = p\ln(1 + bf) + q\ln(1 - f)$$

:::symbols
**In words:** the long-run growth rate is the average log-return per bet: the log of the winning multiplier, weighted by how often you win, plus the log of the losing one, weighted by how often you lose.
$f$ — the fraction of wealth staked on each bet
$b$ — the amount won per \$1 staked
$p, q$ — the probabilities of winning and losing
$g(f)$ — the growth rate of log wealth per bet
:::

Maximising the expected **log** of wealth therefore maximises the long-run growth rate. For example, with $p = 0.55$ and even money ($b = 1$), staking 10% of your wealth each time gives $g = 0.55\ln 1.1 + 0.45\ln 0.9 \approx 0.0050$, about 0.5% growth per bet. Staking 20% gives $0.55\ln 1.2 + 0.45\ln 0.8 \approx -0.0001$: no growth at all, despite the same edge on every bet.

## The Kelly fraction

To find the best $f$, set the derivative of $g$ to zero, as in *Calculus for Quants*: $\frac{pb}{1 + bf} = \frac{q}{1 - f}$. Solving gives

$$f^* = \frac{bp - q}{b} = p - \frac{q}{b}$$

:::symbols
**In words:** the Kelly fraction is your edge divided by the odds.
$f^*$ — the **Kelly fraction**: the share of wealth to stake on each bet
$bp - q$ — the **edge**: the expected profit per \$1 staked
:::

For an even-money bet ($b = 1$), $f^* = p - q = 2p - 1$: with a 55% win rate, bet 10% of your bankroll. For a bet paying 1.5-to-1 that wins half the time, $f^* = 0.5 - 0.5/1.5 \approx 16.7\%$. If $f^*$ comes out negative, the bet has no edge: don't take it.

For a continuously traded asset with expected excess return $\mu$ (above the risk-free rate) and volatility $\sigma$, the analogue is

$$f^* = \frac{\mu}{\sigma^2}, \qquad g^* = \frac{\mu^2}{2\sigma^2} = \frac{SR^2}{2}$$

:::symbols
**In words:** hold the asset in proportion to its excess return divided by its variance; the best growth rate is half the squared Sharpe ratio.
$f^*$ — the fraction of wealth to hold in the asset; above 1 means borrowing to invest more than you have
$g^*$ — the growth rate above the risk-free rate at full Kelly
$SR$ — the Sharpe ratio, $\mu/\sigma$, from *Volatility, Sharpe & Drawdowns*
:::

For example, an asset with 5% excess return and 25% volatility has $f^* = 0.05/0.0625 = 0.8$: hold 80% of your wealth in it, earning about $0.2^2/2 = 2\%$ a year of growth above cash. A strategy with a Sharpe ratio of 1 at full Kelly grows at 50% a year, with gut-wrenching drawdowns.

In the lab, three bankrolls bet on the same biased coin: at half Kelly, full Kelly and double Kelly. Compare their median outcomes, and check the growth curve at twice the Kelly fraction.

:::widget kelly
{"p": 0.55, "b": 1}
:::

## Properties of Kelly betting

- **It maximises median wealth** and long-run growth, and it never risks ruin: you never stake everything, so you can never lose everything.
- **Overbetting is far worse than underbetting.** At $2f^*$ the growth rate is approximately zero, as in the 20% example above; beyond it, wealth decays almost surely, even though every bet has positive expectation!
- **Drawdowns are severe.** At full Kelly, the probability of ever falling to half your peak wealth is about 50%.
- **It depends on knowing $p$.** Overestimate your edge and "Kelly" becomes overbetting.

:::callout key Fractional Kelly
Most professionals bet a fraction of Kelly — often a quarter to a half. Half-Kelly gives about **75% of the growth rate with half the volatility**, and protects against overestimating your edge. Since $g(cf^*) \approx g^*(2c - c^2)$, the growth curve is flat near the top: giving up a little growth buys a lot of safety.
:::

Where does $2c - c^2$ come from? In continuous time, holding a fraction $f$ grows at $g(f) = f\mu - \tfrac12 f^2\sigma^2$: the expected return minus a penalty for volatility, as in the $-\tfrac12\sigma^2$ of *Geometric Brownian Motion*. Substitute $f = c\,\mu/\sigma^2$ and you get exactly $g^*(2c - c^2)$. The parabola peaks at $c = 1$ and falls back to zero at $c = 2$, and the volatility of your wealth is $f\sigma$, proportional to $c$.

## Expected value is not enough

Consider a bet that pays +50% or −40% with equal probability, on your whole wealth. Its expected return is +5% per round. But over many rounds you win about half the time, and each win–loss pair multiplies your wealth by $1.5 \times 0.6 = 0.9$. The median outcome per round is $\sqrt{0.9} \approx 0.949$: you almost surely go broke over time. Expected wealth still grows, but only because of a vanishingly small number of extremely lucky paths.

Kelly thinking, maximising expected *log* wealth, avoids this trap. Staking the whole of your wealth is far too much here; the Kelly stake is a quarter of it, which grows at about 0.6% a round.

## Kelly in practice

Real trading adds complications:

- **Many correlated bets.** With several assets, the Kelly portfolio is $f^* = \Sigma^{-1}\mu$, using the covariance matrix: the mean–variance portfolio from *Mean–Variance & the Efficient Frontier* with risk aversion 1.
- **Uncertain edges.** Estimates of $\mu$ are noisy, and Kelly sizing magnifies their errors.
- **Fat tails and jumps**, which the smooth continuous-time formula ignores.
- **Leverage limits** set by brokers and risk managers.

But the core intuition is universal among successful traders: size positions so that the worst plausible losing streak can't destroy you, and prefer long-run growth to expected value.

:::callout interview Interview insight
A favourite: "You have \$100 and can bet repeatedly on a coin that lands heads 65% of the time at even odds. How much do you bet?" Answer: Kelly says 30% of your current bankroll each time; explain why betting it all, or a fixed dollar amount, is worse — and why you might prefer half-Kelly.
:::

:::reveal Going deeper: log utility, drawdowns and Samuelson's objection
- **Kelly is log utility.** Maximising expected $\ln(\text{wealth})$ is the choice of an investor with logarithmic utility, which is mean–variance with risk aversion $\gamma = 1$ in continuous time. Kelly beats any other fixed strategy in the long run *almost surely*, but that doesn't make it everyone's best choice over a finite horizon.
- **Samuelson's objection.** Paul Samuelson argued that investors with other attitudes to risk should not maximise growth. In 1979 he made the point in an article written entirely in words of one syllable, "Why we should not make mean log of wealth big though years to act are long".
- **Drawdowns at fractional Kelly.** In continuous time, betting a fraction $c$ of Kelly, the probability of ever falling to a fraction $x$ of your starting wealth is $x^{2/c - 1}$. At full Kelly the chance of halving is $0.5^1 = 50\%$; at half Kelly it's $0.5^3 = 12.5\%$.
:::

:::callout key Key takeaways
- Repeated bets multiply wealth, so the long-run growth rate is the expected log return per bet, $g(f) = p\ln(1 + bf) + q\ln(1 - f)$.
- The Kelly fraction, $f^* = p - q/b$, maximises growth; for an asset, $f^* = \mu/\sigma^2$ and the best growth is $SR^2/2$.
- Overbetting is worse than underbetting: at twice Kelly, growth falls to about zero, and beyond that wealth decays.
- Half Kelly keeps about 75% of the growth with half the volatility, and protects against overestimated edges.
- Positive expected value isn't enough: a bet sized too large can shrink typical wealth to nothing.
:::

:::quiz
Q: An even-money bet wins with probability 0.6. What is the Kelly fraction?
= 0.2
H: For an even-money bet, the Kelly fraction is $f^* = p - q = 2p - 1$.
E: $f^* = 2p - 1 = 0.2$.

Q: A bet pays 2:1 ($b = 2$) and wins with probability 0.4. What is the Kelly fraction?
= 0.1
H: For a bet paying $b$ to 1, the Kelly fraction is $f^* = p - q/b$, with $q = 1 - p$.
E: $f^* = p - q/b = 0.4 - 0.6/2 = 0.1$.

Q: An asset has excess return 6% and volatility 20%. What is the continuous-time Kelly leverage?
= 1.5
H: For a continuous investment, Kelly leverage is $f^* = \mu/\sigma^2$, using the excess return $\mu$.
E: $f^* = \mu/\sigma^2 = 0.06/0.04 = 1.5$.

Q: Roughly what growth rate does betting twice the Kelly fraction achieve?
+ About zero
- Twice the Kelly growth rate
- Half the Kelly growth rate
- The same as Kelly
H: Near the optimum, growth is a parabola: $g(c\,f^*) \approx g^*\,(2c - c^2)$. Put in $c = 2$.
E: $g(2f^*) \approx g^*(2 \cdot 2 - 4) = 0$ under the quadratic approximation.

Q: What fraction of the Kelly growth rate does half-Kelly achieve (quadratic approximation)?
= 0.75
H: Use the parabola $g(c\,f^*) \approx g^*\,(2c - c^2)$ with $c = 0.5$.
E: $g(cf^*) \approx g^*(2c - c^2)$; with $c = 0.5$: $1 - 0.25 = 0.75$.
:::
