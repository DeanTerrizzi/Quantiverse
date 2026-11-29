---
id: how-markets-work
title: How Markets Work
summary: Order books, bids and asks, market and limit orders, liquidity and the main asset classes.
minutes: 15
xp: 45
tags: markets, order book, liquidity
---

Before modelling markets, you need to know how trades actually happen. Most modern markets are **electronic auctions running continuously**, and at their heart sits the **limit order book**.

## The limit order book

A limit order says: *"I will buy up to 300 shares at \$99.95 or better."* Orders that don't execute immediately rest in the book, sorted by price:

| Bids (buyers) | Price | Asks (sellers) |
|---:|:---:|:---|
|  | 100.10 | 400 |
|  | 100.05 | 700 |
|  | **100.00** | **200** ← best ask |
| best bid → **500** | **99.95** |  |
| 900 | 99.90 |  |
| 300 | 99.85 |  |

- The **best bid** is the highest price someone will pay (99.95); the **best ask** (or offer) is the lowest price someone will sell at (100.00).
- The **spread** is the gap: $100.00 - 99.95 = 0.05$.
- The **mid price** is the average: $(99.95 + 100.00)/2 = 99.975$ — a common estimate of "the" price.
- Prices move in discrete **ticks** (here \$0.05).

## Market orders vs. limit orders

A **market order** trades immediately against the best available prices. Buy 500 shares at market and you take the 200 shares at 100.00 and then 300 more at 100.05. Your average price is

$$\frac{200 \times 100.00 + 300 \times 100.05}{500} = 100.03,$$

worse than the best ask. That extra cost from "walking the book" is **slippage**.

A **limit order** sets a worst acceptable price. It may not execute at all, but it never pays more than you specify. Traders who post limit orders **make** liquidity; traders who send market orders **take** it. Many exchanges pay makers a small rebate and charge takers a fee.

:::callout note Price–time priority
When several orders rest at the same price, most exchanges fill them **first come, first served**. Being early in the queue is so valuable that high-frequency firms spend fortunes on speed.
:::

:::widget order-book
:::

## Liquidity

A market is **liquid** when you can trade large size quickly with little price impact. Signs of liquidity: tight spreads, deep books (lots of size near the best prices) and resilience (the book refills fast after a trade). Liquidity is not constant — it evaporates exactly when everyone wants it, as in a crash.

## Who's trading?

- **Retail investors** — individuals, often routed through brokers to wholesale market makers.
- **Institutions** — pension funds, mutual funds, insurers; large, slow orders executed by algorithms.
- **Hedge funds** — discretionary and systematic strategies seeking alpha.
- **Market makers and HFT firms** — provide liquidity and arbitrage tiny price differences across venues.
- **Banks and dealers** — make markets in bonds, currencies and derivatives for clients.

## The main asset classes

| Asset class | What it is | Quant flavour |
|---|---|---|
| Equities | Shares in companies, plus ETFs | Stat arb, factor models, market making |
| Fixed income | Government and corporate bonds, rates | Yield curves, term-structure models |
| FX | Currency pairs | Carry, macro, high-frequency |
| Commodities | Oil, metals, agriculture (mostly futures) | Term structure, seasonality |
| Derivatives | Futures, options, swaps on all of the above | Pricing, hedging, volatility trading |
| Crypto | Digital assets, traded 24/7 | Market making, arbitrage across venues |

:::callout interview Interview insight
"What happens when you send a market order?" is a common warm-up question. Mention matching against the best opposite quotes, walking the book for large size, slippage, and the fees for taking liquidity.
:::

:::quiz
Q: The best bid is 24.10 and the best ask is 24.14. What is the mid price?
= 24.12 ~ 0.0001
E: Mid $= (24.10 + 24.14)/2 = 24.12$.

Q: Using the book in the lesson (asks: 200 @ 100.00, 700 @ 100.05, 400 @ 100.10), what is the average price paid by a market order to buy 1,000 shares?
= 100.045 ~ 0.0005
E: $200 \times 100.00 + 700 \times 100.05 + 100 \times 100.10 = 100{,}045$, divided by 1,000 shares gives 100.045.

Q: Which order provides liquidity to the market?
- A market buy order
+ A limit sell order resting above the best bid
- A market sell order
- An order that crosses the spread
E: Resting limit orders sit in the book waiting for someone else to trade against them — they *make* liquidity.

Q: Under price–time priority, two sell orders sit at 100.00. Order A arrived at 10:00:01, order B at 10:00:00. A market buy for a small quantity is filled by…
- Order A
+ Order B
- Both equally
- Whichever is larger
E: At the same price, the order that arrived first (B) has priority.

Q: Liquidity tends to be most scarce…
- On quiet days with low volatility
+ During market stress, when many participants want to trade at once
- In the middle of the trading day
- In large-cap stocks
E: Liquidity providers widen spreads or step away when risk spikes, so liquidity dries up exactly when it is needed most.
:::
