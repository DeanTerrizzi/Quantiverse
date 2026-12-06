---
id: order-books
title: Limit Order Books & Microstructure
summary: What the spread is made of, Roll's model, effective and realised spreads, queue priority, order-flow imbalance, the microprice and the latency race.
minutes: 38
xp: 80
tags: microstructure, order book, high frequency
requires: how-markets-work, stationarity
---

From a distance, a stock has "a price". Up close, at the scale of milliseconds, there's no single price at all. There's a **limit order book**: the list of buy and sell orders waiting to trade, changing constantly as orders arrive, cancel and execute. **Market microstructure** studies how that machinery turns orders into prices, and what it costs to trade. It's the daily work of market makers, high-frequency trading (HFT) firms and execution desks.

[How Markets Work](#/lesson/how-markets-work) introduced the book. A quick recap of the words used below:

- A **limit order** names a price and waits in the book until someone trades against it. A **market order** trades at once against the best waiting orders.
- The **best bid** is the highest price a buyer is waiting to pay, and the **best ask** is the lowest price a seller is waiting to accept. Together they're the **quotes**, or the **top of the book**.
- The **mid price**, or **mid**, is halfway between them. The **spread** is the gap between them.
- The **tick** is the smallest allowed price step, such as one cent.
- **Depth** is how many shares wait at each price.

## Why is there a spread?

If you buy at the ask and immediately sell back at the bid, you lose the spread. That money goes to whoever posted the quotes you traded against: the **liquidity providers**, such as market makers. It pays them for three costs:

1. **Order-processing costs:** exchange fees, technology and staff.
2. **Inventory risk:** after a trade, a market maker holds a position it didn't choose, and loses if the price moves against it before it can get rid of it.
3. **Adverse selection:** some of the people it trades with know more than it does. They buy just before the price rises and sell just before it falls. In liquid markets this is typically the largest of the three.

A small example shows how adverse selection eats the spread. A market maker quotes 99.95 bid and 100.05 ask, so on every trade it earns half the spread, 5 cents a share, measured against the mid. Suppose four trades in five come from ordinary investors, but one in five comes from a trader who knows the price is about to move 20 cents their way. On those trades the market maker earns its 5 cents and then loses 20, a net loss of 15. On average it makes $0.8 \times 5 - 0.2 \times 15 = 1$ cent a share, barely enough to pay for processing and inventory risk. If informed traders become more common, the spread has to widen. [Informed Trading: Kyle & Glosten–Milgrom](#/lesson/informed-trading) turns this argument into a model.

## Roll's model: the spread hidden in trade prices

Quotes aren't always recorded, especially in older data, but trade prices are. Roll (1984) showed how to estimate the spread from trade prices alone.

Suppose the **efficient price** $m_t$, the price that reflects everything known, follows a random walk. Each trade happens at the ask or at the bid:

$$p_t = m_t + q_t\,\frac{s}{2}$$

where $s$ is the spread, and $q_t = +1$ if a buyer started the trade and $-1$ if a seller did. Buys and sells are equally likely, and independent of each other and of the efficient price. From one trade to the next:

$$\Delta p_t = \Delta m_t + \frac{s}{2}\left(q_t - q_{t-1}\right)$$

Trade prices **bounce** between the bid and the ask. A trade at the ask tends to be followed by a fall back towards the bid, and the other way round, so neighbouring price changes are negatively correlated. Only the bounce term links them, through the shared $q_{t-1}$, which appears with opposite signs in $\Delta p_t$ and $\Delta p_{t-1}$. That gives

$$\begin{gathered} \Cov(\Delta p_t, \Delta p_{t-1}) = -\frac{s^2}{4} \\[4pt] \Longrightarrow\quad s = 2\sqrt{-\Cov(\Delta p_t, \Delta p_{t-1})} \end{gathered}$$

:::symbols
**In words:** the more trade prices bounce back and forth, the wider the spread must be.
$\Delta p_t$ — the change in trade price from one trade to the next
$\Cov(\Delta p_t, \Delta p_{t-1})$ — the first-order **autocovariance** of price changes: how each change moves with the one before it ([Stationarity & Autocorrelation](#/lesson/stationarity))
$s$ — the bid–ask spread
:::

For example, if price changes have an autocovariance of $-0.000225$, in dollars squared, the implied spread is $2\sqrt{0.000225} = 2 \times 0.015 = 0.03$ dollars: 3 cents.

## Effective and realised spreads

The quoted spread says what a small trade *would* pay. Two measures say what trades actually paid, and who came out ahead. Write $p$ for the trade price, $m$ for the mid when the trade happened, $m_{t+\Delta}$ for the mid a short time $\Delta$ later (anything from 5 seconds to 5 minutes), and $q = +1$ for a trade started by a buyer, $-1$ for one started by a seller.

- **Effective spread:** $2q\,(p - m)$, twice the distance from the mid, so that it compares directly with the quoted spread. It's what the trader who started the trade paid.
- **Realised spread:** $2q\,(p - m_{t+\Delta})$, measured against the *later* mid. It's what the liquidity provider kept once the price had moved.
- **Price impact:** the difference, $2q\,(m_{t+\Delta} - m)$: how far the price moved in the direction of the trade. This is the adverse-selection part.

For example, a trade started by a seller ($q = -1$) at 19.98, when the mid is 20.00, has an effective spread of $2 \times (-1) \times (19.98 - 20.00) = 0.04$: 4 cents. A minute later the mid is 19.99, so the realised spread is $2 \times (-1) \times (19.98 - 19.99) = 0.02$, and the price impact is the other 2 cents. The liquidity provider who bought kept 2 cents of the 4; the rest was lost as the price kept falling after the trade.

Trade direction is rarely in the data. The usual guess, the **Lee–Ready** rule, classes trades above the mid as buys and trades below it as sells, and uses the direction of the last price change for trades exactly at the mid.

## Queues and priority

Most exchanges match orders by **price–time priority**: better prices trade first, and among orders at the same price, the earliest trades first. So a waiting order's chance of being filled depends on its **queue position**: how many shares are ahead of it at the same price.

Being near the front is valuable. Small market orders, which are more often uninformed, fill the front of the queue and stop. An order at the back tends to be filled only when a large order sweeps through the whole price level, and large orders are more often informed, so the price often keeps moving against you just after you're filled. A good queue position is a defence against adverse selection, and HFT firms compete hard for it.

How much the competition matters depends on the tick size relative to the price:

- **Large-tick stocks**, often low-priced ones, usually have a spread of exactly one tick. Many traders want to quote at the same two prices, so queues are long and time priority is everything.
- **Small-tick stocks**, often high-priced ones, have spreads of several ticks. Traders can jump the queue by improving the price by one tick, so the book behaves more like a continuous price.

Some futures markets use **pro-rata** matching instead, filling every order at a price in proportion to its size. That rewards posting large orders rather than being first.

## Order-flow imbalance and the microprice

The sizes of the two best queues help predict the next price move. When many more shares wait to buy than to sell, the ask queue is likely to run out first, and the price is likely to tick up. With best bid size $Q_b$ and best ask size $Q_a$, the **imbalance** is

$$I = \frac{Q_b}{Q_b + Q_a}$$

and a simple **microprice** weights the two quotes by it:

$$P_{\text{micro}} = I\,P_{\text{ask}} + (1 - I)\,P_{\text{bid}}$$

:::symbols
**In words:** the fair price leans towards the side that's about to run out.
$Q_b, Q_a$ — the numbers of shares waiting at the best bid and the best ask
$I$ — the imbalance, from 0 (only sellers waiting) to 1 (only buyers waiting)
$P_{\text{bid}}, P_{\text{ask}}$ — the best bid and ask prices
$P_{\text{micro}}$ — a better short-term estimate of fair value than the mid
:::

For example, with 200 shares bid at 50.00 and 600 offered at 50.01, $I = 200/800 = 0.25$. The microprice is $0.25 \times 50.01 + 0.75 \times 50.00 = 50.0025$, below the mid of 50.005: the heavy ask queue suggests the next move is down.

Imbalance is a snapshot. **Order-flow imbalance** (OFI), studied by Cont, Kukanov and Stoikov (2014), measures the *flow* over an interval: add up how much the best bid queue grew and how much the best ask queue shrank, with adjustments when the best prices themselves move. If the bid queue grows by 500 shares while the ask queue shrinks by 300, OFI is $500 + 300 = 800$ shares of net buying pressure. They found that short-horizon price changes are close to proportional to OFI, with a slope roughly inversely proportional to the depth of the book: the same imbalance moves a thin book further.

:::callout key Key idea
Spreads are mostly the price of adverse selection. Everything a market maker does, from fast cancellation to imbalance signals and skewed quotes, is about not being the stale quote that informed flow picks off.
:::

## Fragmentation and latency

US stocks trade on more than a dozen exchanges and many off-exchange venues: **dark pools**, which don't display their orders, and wholesalers that fill retail orders directly. Regulation links them. The best bid and ask across all exchanges form the **national best bid and offer** (NBBO), and a trade generally may not happen at a worse price than a quote displayed on another exchange.

Traders who arbitrage any gap keep prices on different venues together. But information takes time to travel between venues, measured in microseconds: **latency**. When the price moves on one venue, quotes elsewhere are briefly stale, and the fastest trader can trade against them before they're updated. Hence the arms race: **co-location** (renting space for servers inside the exchange's data centre), microwave links between Chicago and New Jersey that beat fibre-optic cable, and **FPGAs**, chips programmed to react to market data in well under a microsecond.

The playground below opens with the best bid at 99.95 and the best ask at 100.05: a 10-cent spread, two ticks of 5 cents. Set **Quantity (shares)** to 100 and press **Market buy**. **Your last fill** shows a slippage of 5 cents a share against the mid, so the effective spread is 10 cents. Press **Reset book**, raise the quantity to 3,000 and buy again: the order walks up several levels, and the slippage grows.

Then test time priority. Press **Reset book**, set the quantity to 300 and **Limit price** to 99.95, the best bid, and press **Limit buy**. Your order joins the *back* of the queue at that price, marked "you". Press **Simulate other traders** a few times: the orders that were there before yours are filled first.

:::widget order-book
:::

:::reveal Going deeper: better microprices, self-exciting order flow and batch auctions
- **A microprice that's a martingale.** The imbalance-weighted price overreacts: with 1 share bid and 1,000 offered, it sits almost on the bid. Stoikov (2018) defined the microprice as the expected mid price far in the future, given today's imbalance and spread, estimated from data as a Markov chain. By construction it's a martingale, the property a fair-value estimate should have, and it predicts short-term moves better than the mid or the weighted mid.
- **Self-exciting order flow.** Orders arrive in bursts: each event makes more events likely in the next few milliseconds. **Hawkes processes** capture this with an arrival rate that jumps after each event and then decays, $\lambda(t) = \mu + \sum_{t_i < t}\alpha\,e^{-\beta(t - t_i)}$. Fitted to real markets, the ratio $\alpha/\beta$, the average number of further events each event triggers, is often close to 1: most activity is a reaction to earlier activity rather than to news.
- **When Roll's estimator fails.** In real data, the autocovariance of price changes is often positive, from large orders split into many trades or from short-term momentum, and then the square root doesn't exist. A Bayesian version (Hasbrouck, 2009) and estimators built from daily highs and lows (Corwin and Schultz, 2012) are used instead.
- **Frequent batch auctions.** Budish, Cramton and Shim (2015) argued that continuous trading itself causes the latency race: every price move creates a prize for the fastest trader. They proposed matching orders in auctions held, say, every tenth of a second, which would turn competition on speed into competition on price.
:::

:::callout key Key takeaways
- A limit order book holds the orders waiting to trade. The spread pays liquidity providers for order processing, inventory risk and, above all, adverse selection.
- Roll's model reads the spread from the bounce in trade prices: $s = 2\sqrt{-\Cov(\Delta p_t, \Delta p_{t-1})}$.
- The effective spread is what a trade paid, the realised spread is what the liquidity provider kept, and the difference is price impact, the cost of adverse selection.
- Under price–time priority, queue position decides who is filled first, and the front of the queue suffers least from informed flow.
- Queue imbalance and order-flow imbalance predict short-term moves; the microprice leans towards the side that's about to run out.
- Fragmented venues are tied together by the NBBO and by arbitrage, and latency makes stale quotes a target.
:::

:::quiz
Q: Price changes have first-order autocovariance −0.0004 (in dollars²). What spread does Roll's model imply (in dollars)?
= 2*sqrt(0.0004)
H: Roll's model: spread $s = 2\sqrt{-\text{cov}}$, using the (negative) first-order autocovariance of price changes.
E: $s = 2\sqrt{0.0004} = 2 \times 0.02 = 0.04$.

Q: The best bid is 100.00 with 900 shares and the best ask is 100.02 with 300 shares. What is the imbalance-weighted microprice?
= 0.75*100.02 + 0.25*100.00 ~ 0.0001
H: Imbalance $I$ = bid size ÷ (bid size + ask size). The microprice weights the ask by $I$ and the bid by $1 - I$.
E: $I = 900/1200 = 0.75$, so $0.75 \times 100.02 + 0.25 \times 100.00 = 100.015$.

Q: Which component typically dominates the spread in liquid markets?
- Order-processing costs
- Inventory costs
+ Adverse selection
H: Of the three costs a market maker must cover, which one comes from trading against people who know more than you?
E: Losses to informed traders are the main cost liquidity providers must recover.

Q: A trade buys at 50.03 when the mid is 50.00. Five seconds later the mid is 50.025. What is the realised spread (in cents) earned by the liquidity provider who sold?
H: Realised spread $= 2q(p - m_{t+\Delta})$ with $q = +1$ for a buyer-initiated trade.
= 1 ~ 0.0001
E: $2 \times (50.03 - 50.025) = 0.01$ dollars = 1 cent, versus an effective spread of 6 cents — most of it was adverse selection.

Q: Why is queue position valuable for a limit order?
+ Orders at the front get filled first, often before the price moves against them
- Orders at the back pay lower fees
- Queue position determines the trade price
H: Orders at the same price are filled first come, first served. When do orders at the back of the queue tend to get filled?
E: Front-of-queue orders capture fills from small, uninformed flow; back-of-queue orders tend to fill only when large informed orders sweep the level.
:::
