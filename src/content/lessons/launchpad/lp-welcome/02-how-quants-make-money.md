---
id: how-quants-make-money
title: How Quants Make Money
summary: Market making, statistical arbitrage, risk premia and derivatives — the business models behind quant finance.
minutes: 14
xp: 45
tags: careers, edge, sharpe ratio
---

Every quant firm answers one question: **why should we expect to make money?** If you can't answer it for a strategy, you don't have a strategy — you have a lottery ticket. There are only a handful of good answers.

## 1. Market making: getting paid for immediacy

A market maker continuously quotes a price to buy (the **bid**) and a price to sell (the **ask**). If a stock is quoted at 99.99 / 100.01, the market maker hopes to buy at 99.99 from impatient sellers and sell at 100.01 to impatient buyers, earning the 2-cent **spread** for providing liquidity.

The risks are real:

- **Inventory risk.** After buying from sellers you hold stock — and the price can fall.
- **Adverse selection.** The traders most eager to trade with you are often the ones who know something. If someone happily lifts your offer, maybe the price is about to rise.

Quant market makers (think of firms like Citadel Securities, Jane Street, Optiver or IMC) model fair value, inventory and order flow in real time across thousands of instruments.

## 2. Statistical arbitrage: many small, smart bets

Stat-arb funds forecast *relative* returns — which stocks will beat which others over the next minutes, days or weeks — using patterns like mean reversion, momentum or reactions to news. Each individual bet is barely better than a coin flip, but there are thousands of them, and they are hedged so that the market's overall direction matters little.

## 3. Risk premia: getting paid to hold risk others avoid

Some returns are compensation for bearing risk. Stocks earn more than cash on average because they can crash. Strategies like *value*, *carry* or *selling options* (insurance) have historically earned premia because they lose money at painful times. Factor-investing firms harvest these premia systematically and diversify across many of them.

## 4. Derivatives and structuring: pricing and hedging promises

Banks sell customised contracts — options, swaps, structured notes — to clients. Quants build the models that **price** these contracts consistently and **hedge** the resulting risks. The bank earns a margin, not a directional bet. This is where Black–Scholes, stochastic calculus and numerical methods earn their keep.

## 5. Execution: trading big without moving the market

A pension fund that needs to buy \$500 million of stock can't do it in one order without pushing the price up. Execution algorithms slice large orders over time to minimise **market impact**. Quants design these algorithms and measure their cost.

:::callout key Key idea
Every strategy needs a story for **who is on the other side and why they're willing to lose to you**: impatient traders paying for immediacy, investors paying to offload risk, or slower participants reacting late to information.
:::

## The economics of a tiny edge

Imagine a strategy that bets one unit per trade and wins 52% of the time, with equal-sized wins and losses. The expected profit per trade is

$$0.52 \times 1 - 0.48 \times 1 = 0.04 \text{ units},$$

while the standard deviation per trade is about 1 unit. One trade is almost pure noise. But with 1,000 independent trades per day:

- expected daily profit $= 1000 \times 0.04 = 40$ units,
- daily standard deviation $\approx \sqrt{1000} \times 1 \approx 31.6$ units.

The mean grows like $n$ but the noise only grows like $\sqrt{n}$. This is why high-frequency strategies can be extraordinarily consistent — and why their edges must be applied over and over.

:::callout formula The Sharpe ratio
The **Sharpe ratio** measures return per unit of risk: $SR = \dfrac{\E[R] - r_f}{\sigma(R)}$, annualised by multiplying a daily Sharpe by $\sqrt{252}$. A Sharpe of 1 is good for a long-term strategy; market-making desks can run far higher because of their breadth — but with limited capacity.
:::

## Capacity and costs

Edges are fragile. Two forces eat them:

- **Transaction costs**: spreads, exchange fees and market impact. A strategy earning 3 basis points per trade dies if each trade costs 4.
- **Capacity**: the more money you push through an edge, the more your own trading moves prices against you. Many brilliant strategies can only manage modest sums.

This is why quants obsess over *net* returns after realistic costs, and why the best opportunities are often small and fast.

:::quiz
Q: A market maker quotes 49.98 / 50.02 and buys 100 shares at the bid and sells 100 shares at the ask. Ignoring fees, what is the profit in dollars?
= 4 ~ 0.001
E: The round trip earns the 4-cent spread on 100 shares: $0.04 \times 100 = 4$ dollars.

Q: What is **adverse selection** for a market maker?
- Choosing the wrong stocks to quote
+ Trading disproportionately with counterparties who have better information
- Being selected last in the order queue
- Holding too much cash
E: Informed traders are more eager to trade when your price is wrong, so the trades you get are biased against you.

Q: A strategy's edge per trade is fixed and trades are independent. If you quadruple the number of trades, the ratio of expected profit to its standard deviation changes by a factor of…
- 1
+ 2
- 4
- 16
E: Expected profit scales with $n$ and standard deviation with $\sqrt{n}$, so their ratio scales with $\sqrt{n}$: $\sqrt{4} = 2$.

Q: Which is the best description of a risk premium?
- A fee paid to brokers
+ Extra expected return earned as compensation for bearing a risk others want to avoid
- A guaranteed arbitrage profit
- The spread between bid and ask
E: Risk premia (equity, value, carry, volatility) pay off on average precisely because they hurt at bad times.

Q: Why might a strategy with a brilliant backtest have low capacity?
- Because it has too few trades
+ Because trading larger size moves prices against you and erodes the edge
- Because exchanges limit the number of strategies
- Because Sharpe ratios fall with time automatically
E: Market impact grows with size, so small edges can only absorb limited capital before costs swamp them.
:::
