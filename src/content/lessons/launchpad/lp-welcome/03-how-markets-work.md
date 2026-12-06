---
id: how-markets-work
title: How Markets Work
summary: Order books, bids and asks, market and limit orders, liquidity and the main asset classes.
minutes: 18
xp: 45
tags: markets, order book, liquidity
requires: how-quants-make-money
---

A market is simply a place where buyers and sellers meet. Today most financial markets are computers: an **exchange** such as the New York Stock Exchange or Nasdaq runs a program that collects everyone's orders and matches buyers with sellers, all day long, thousands of times a second.

Before you can model markets, you need to know how a trade actually happens. That's what this lesson is about.

## The limit order book

Most people who want to trade don't accept whatever price is going. They say what they're willing to pay, like a standing offer on a second-hand marketplace website. In a market, such an offer is called a **limit order**: *"I will buy up to 300 shares, at \$99.95 each or less."*

Orders that can't be matched straight away wait in a list called the **limit order book**, sorted by price. Buyers' prices are called **bids**; sellers' prices are called **asks** (or offers). Here's a small book for one stock:

| Bids (buyers) | Price | Asks (sellers) |
|---:|:---:|:---|
|  | 100.10 | 400 |
|  | 100.05 | 700 |
|  | **100.00** | **200** ← best ask |
| best bid → **500** | **99.95** |  |
| 900 | 99.90 |  |
| 300 | 99.85 |  |

Read it from the middle outwards. The numbers on each side are how many shares are waiting at that price: buyers want 500 shares at 99.95, 900 at 99.90 and so on; sellers offer 200 at 100.00, 700 at 100.05 and so on.

- The **best bid** is the highest price any buyer will pay: 99.95.
- The **best ask** is the lowest price any seller will accept: 100.00.
- The **bid–ask spread** (usually just "the spread") is the gap between them: $100.00 - 99.95 = 0.05$.
- The **mid price** is halfway between: $(99.95 + 100.00)/2 = 99.975$. When people quote "the" price of a stock, they usually mean something close to this.
- Prices move in fixed steps called **ticks**, here 5 cents.

No trade happens while the best bid is below the best ask: nobody's willing to meet in the middle. A trade happens when someone crosses that gap.

## Market orders versus limit orders

A **market order** says "trade right now, at the best prices available". It's matched immediately against the waiting orders on the other side.

:::callout example Worked example: buying 500 shares at market
Using the book above:
1. The cheapest sellers are at 100.00, but only 200 shares are offered there. You take all 200.
2. You still need 300 more, so you move up to the next price, 100.05, and take 300 of the 700 offered.
3. Your average price is the total cost divided by the number of shares:
   $$\frac{200 \times 100.00 + 300 \times 100.05}{500} = 100.03.$$
:::

You paid 3 cents a share more than the best ask, because your order was too big for the best price alone. Eating through several price levels like this is called **walking the book**, and the extra cost is called **slippage**.

A limit order works the other way round: it sets the worst price you'll accept. It might never trade, but it will never pay more than you said.

Traders who post limit orders that wait in the book are **makers**: they *make* liquidity, offering others something to trade against. Traders who send market orders are **takers**: they *take* that liquidity. Many exchanges pay makers a small rebate and charge takers a fee.

:::callout note Price–time priority
When several orders wait at the same price, most exchanges fill them first come, first served. Being early in the queue is so valuable that high-frequency trading firms spend fortunes to be a few millionths of a second faster.
:::

Try it in the playground below. Send a big market buy and watch it walk up the book. Then post a limit bid between the best bid and the best ask, and watch the spread and the mid price change.

:::widget order-book
:::

## Going long and going short

Buying something because you expect it to rise is **going long**: you profit if the price goes up.

You can also profit from a fall, by **going short**. You borrow shares from a broker, sell them now, and buy them back later to return them. Sell at 100, buy back at 90, and you keep the 10 difference, minus a fee for borrowing the shares. A short position loses money if the price rises instead. And because a price can keep on rising, the possible loss has no ceiling.

Quants write positions as signed numbers: +500 shares means long 500, and −500 means short 500. A portfolio that holds equal amounts long and short is **market-neutral**: it profits when its longs do better than its shorts, whichever way the whole market moves.

## Liquidity

A market is **liquid** when you can trade a large amount quickly without moving the price much. Three things to look for:

- **tight spreads**: buyers and sellers close together;
- **depth**: plenty of shares waiting near the best prices;
- **resilience**: the book fills back up quickly after a big trade.

Liquidity isn't constant. It tends to disappear exactly when everyone wants it, such as during a crash, when buyers step away and spreads widen.

## Who's trading?

- **Retail investors**: individuals trading through apps and brokers, whose orders are often filled by large market makers.
- **Institutions**: pension funds, mutual funds and insurers. They trade large amounts slowly, using execution algorithms.
- **Hedge funds**: investment firms seeking **alpha** (returns beyond what the market as a whole delivers), using either human judgement or systematic models.
- **Market makers and high-frequency trading (HFT) firms**: they provide liquidity and profit from tiny price differences between trading venues.
- **Banks and dealers**: they make markets in bonds, currencies and derivatives for their clients.

## The main asset classes

An **asset class** is a family of similar investments. Each has its own quant specialities:

| Asset class | What it is | Quant flavour |
|---|---|---|
| Equities | Shares in companies, plus ETFs (funds that trade like a single share) | Stat arb, factor models, market making |
| Fixed income | Bonds: loans to governments and companies; interest rates | Yield curves, interest-rate models |
| FX | Currencies, traded in pairs such as euro/dollar | Carry, macro, high-frequency |
| Commodities | Oil, metals, crops (mostly traded as futures) | Futures curves, seasonal patterns |
| Derivatives | Futures, options and swaps on all of the above | Pricing, hedging, volatility trading |
| Crypto | Digital assets, traded around the clock | Market making, arbitrage between exchanges |

:::callout interview Interview insight
"What happens when you send a market order?" is a common warm-up question. Mention matching against the best opposite quotes, walking the book when the order is large, slippage, and the fees for taking liquidity.
:::

:::callout key Key takeaways
- A limit order book lists waiting buy orders (bids) and sell orders (asks) by price. The spread is the gap between the best bid and the best ask.
- Market orders trade immediately and can walk the book (slippage). Limit orders control price but may not trade.
- Going long profits from a rise; going short profits from a fall, with no ceiling on the loss.
- Liquid markets have tight spreads, depth and resilience, but liquidity vanishes in a crisis.
:::

:::quiz
Q: The best bid is 24.10 and the best ask is 24.14. What is the mid price?
= 24.12 ~ 0.0001
H: The mid price is exactly halfway between the best bid and the best ask.
E: Mid $= (24.10 + 24.14)/2 = 24.12$.

Q: Using the book in the lesson (asks: 200 @ 100.00, 700 @ 100.05, 400 @ 100.10), what is the average price paid by a market order to buy 1,000 shares?
= 100.045 ~ 0.0005
H: Fill the order level by level: 200 shares at 100.00, then 700 at 100.05, then the last 100 at 100.10. Divide the total cost by 1,000 shares.
E: $200 \times 100.00 + 700 \times 100.05 + 100 \times 100.10 = 100{,}045$, divided by 1,000 shares gives 100.045.

Q: Which order provides liquidity to the market?
- A market buy order
+ A limit sell order resting above the best bid
- A market sell order
- An order that crosses the spread
H: Providing liquidity means placing an order that waits in the book for someone else to trade against it. Which option waits instead of trading straight away?
E: Resting limit orders sit in the book waiting for someone else to trade against them — they *make* liquidity.

Q: Under price–time priority, two sell orders sit at 100.00. Order A arrived at 10:00:01, order B at 10:00:00. A market buy for a small quantity is filled by…
- Order A
+ Order B
- Both equally
- Whichever is larger
H: At the same price, who is served first: the order that arrived earlier, or the one that arrived later?
E: At the same price, the order that arrived first (B) has priority.

Q: Liquidity tends to be most scarce…
- On quiet days with low volatility
+ During market stress, when many participants want to trade at once
- In the middle of the trading day
- In large-cap stocks
H: Liquidity comes from people willing to quote prices. When risk suddenly jumps, what do those people do?
E: Liquidity providers widen spreads or step away when risk spikes, so liquidity dries up exactly when it is needed most.
:::
