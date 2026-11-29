---
id: order-books
title: Limit Order Books & Microstructure
summary: What the spread is made of, Roll's model, queue dynamics, order-flow imbalance and the microprice.
minutes: 24
xp: 80
tags: microstructure, order book, high frequency
---

At high frequency, "the price" dissolves into a living order book: queues of orders arriving, cancelling and executing in microseconds. **Market microstructure** studies how this mechanism forms prices — and it's the daily bread of market makers and HFT firms.

## Why is there a spread?

The bid–ask spread compensates liquidity providers for three costs:

1. **Order-processing costs** — fees, technology, labour.
2. **Inventory risk** — holding positions they didn't choose while prices move.
3. **Adverse selection** — losing to better-informed traders. In liquid markets this is typically the largest component.

## Roll's model: inferring the spread from prices

Suppose the efficient price follows a random walk and trades occur at $m_t \pm \frac{s}{2}$, with buys and sells equally likely and independent. Bouncing between bid and ask creates negative autocorrelation in price changes:
$$\Cov(\Delta p_t, \Delta p_{t-1}) = -\frac{s^2}{4} \quad\Longrightarrow\quad s = 2\sqrt{-\Cov(\Delta p_t, \Delta p_{t-1})}.$$
An elegant way to estimate spreads from trade prices alone.

## Effective and realised spreads

- **Effective spread:** $2|p_{\text{trade}} - m|$ — what a trade actually paid relative to the mid at that moment.
- **Realised spread:** $2\,q\,(p_{\text{trade}} - m_{t+\Delta})$ with $q = \pm1$ the trade direction — what a liquidity provider keeps after the price moves over the next interval.
- **Price impact:** effective minus realised spread — the adverse-selection component.

## Queues and priority

Under price–time priority, a resting order's chance of execution depends on its **queue position**. Being near the front at the best price is valuable: you get filled by small market orders before the price moves against you. Large-tick stocks (where the spread is usually one tick) have long queues and intense competition for priority; small-tick stocks behave more like continuous prices.

## Order-flow imbalance and the microprice

Imbalance between bid and ask queues predicts short-term price moves. With best bid size $Q_b$ and best ask size $Q_a$, define the imbalance
$$I = \frac{Q_b}{Q_b + Q_a}.$$
A simple **microprice** weights the quotes by imbalance:
$$P_{\text{micro}} = I\cdot P_{\text{ask}} + (1 - I)\cdot P_{\text{bid}}.$$
A heavy bid queue (high $I$) suggests the next move is up, so the fair price leans toward the ask. Cont, Kukanov and Stoikov (2014) showed that **order-flow imbalance** — net changes in queue sizes — explains short-horizon price changes with remarkable linearity.

:::widget order-book
:::

## Fragmentation and latency

US equities trade on more than a dozen exchanges plus many off-exchange venues. Prices are linked by arbitrage and regulation (national best bid and offer), and **latency** — microseconds to move information between venues — creates fleeting opportunities. Co-location, microwave links and FPGA hardware are the arms race's weapons.

:::callout key Key idea
Spreads are mostly the price of adverse selection. Everything a market maker does — fast cancellation, imbalance signals, skewing quotes — is about not being the stale quote that informed flow picks off.
:::

:::quiz
Q: Price changes have first-order autocovariance −0.0004 (in dollars²). What spread does Roll's model imply (in dollars)?
= 2*sqrt(0.0004)
E: $s = 2\sqrt{0.0004} = 2 \times 0.02 = 0.04$.

Q: The best bid is 100.00 with 900 shares and the best ask is 100.02 with 300 shares. What is the imbalance-weighted microprice?
= 0.75*100.02 + 0.25*100.00 ~ 0.0001
E: $I = 900/1200 = 0.75$, so $0.75 \times 100.02 + 0.25 \times 100.00 = 100.015$.

Q: Which component typically dominates the spread in liquid markets?
- Order-processing costs
- Inventory costs
+ Adverse selection
E: Losses to informed traders are the main cost liquidity providers must recover.

Q: A trade buys at 50.03 when the mid is 50.00. Five seconds later the mid is 50.025. What is the realised spread (in cents) earned by the liquidity provider who sold?
H: Realised spread $= 2q(p - m_{t+\Delta})$ with $q = +1$ for a buyer-initiated trade.
= 1 ~ 0.0001
E: $2 \times (50.03 - 50.025) = 0.01$ dollars = 1 cent, versus an effective spread of 6 cents — most of it was adverse selection.

Q: Why is queue position valuable for a limit order?
+ Orders at the front get filled first, often before the price moves against them
- Orders at the back pay lower fees
- Queue position determines the trade price
E: Front-of-queue orders capture fills from small, uninformed flow; back-of-queue orders tend to fill only when large informed orders sweep the level.
:::
