---
id: crypto-markets
title: Crypto Market Structure & DeFi
summary: 24/7 fragmented venues, perpetual futures and funding, basis trades, stablecoins, AMMs and impermanent loss, and MEV — microstructure on hard mode.
minutes: 42
xp: 90
tags: crypto, defi, perpetual futures, amm, mev, microstructure
added: 0.2.0
requires: market-making, forwards-futures
---

Crypto markets are a natural laboratory for microstructure. They trade around the clock on hundreds of venues, offer leverage through instruments that don't exist elsewhere, publish every on-chain trade, and fail in spectacular, instructive ways. Many quant trading firms now trade them, and the same ideas apply: inventory, adverse selection, latency and carry.

A few words first:

- A **blockchain** is a shared public ledger of transactions, kept in sync by a network of computers rather than by one company. Anything recorded on it is **on-chain**.
- A **token** is an asset recorded on a blockchain. Bitcoin (BTC) and ether (ETH) are the largest; **stablecoins** are tokens meant to stay worth one dollar.
- A **smart contract** is a program stored on a blockchain that runs exactly as written, such as an exchange that trades automatically.
- **DeFi**, decentralised finance, is the collection of trading, lending and other financial services built from smart contracts, with no company in the middle.

## A fragmented, 24/7 market

- **Centralised exchanges** (CEXs) run familiar limit order books ([Limit Order Books & Microstructure](#/lesson/order-books)), with maker and taker fees and sometimes maker rebates. Liquidity is split across many venues, so the same coin trades at slightly different prices in different places. Cross-venue arbitrage and market making tie them together.
- **No closing auction, no weekend.** Risk management never sleeps, and thin weekend liquidity produces sharp moves.
- **Counterparty risk is real.** On a CEX, your assets sit with the exchange. The collapse of FTX in November 2022 showed what happens when an exchange misuses customer funds. Quant firms spread assets across venues and treat exchange credit risk like any other credit risk.

## Perpetual futures and funding

The most traded crypto instrument is the **perpetual future**, or "perp": a future with no expiry date. An ordinary future must converge to the spot price at expiry, which keeps the two linked ([Forwards, Futures & No-Arbitrage](#/lesson/forwards-futures)). A perp never expires, so it uses **funding payments** instead. Every few hours, often every 8 and sometimes every hour, longs pay shorts when the perp trades above spot, and shorts pay longs when it trades below. Funding makes it costly to hold the side that's pushing the perp away from spot, which pulls the perp back.

On most venues the funding rate is the perp's average premium over a spot price index, plus a small fixed interest component. Each payment is the rate times the position's **notional**, its value at current prices. For example, at $+0.02\%$ per 8 hours, a long position worth 50,000 dollars pays 10 dollars every 8 hours. That's $0.06\%$ a day, about $0.0002 \times 3 \times 365 \approx 22\%$ a year in simple terms. In bull markets funding can run much higher, as leveraged longs pay up.

Perps are traded with **leverage**: you post **margin**, a deposit worth only a fraction of the position. With 10× leverage, a move of a little under 10% against you wipes out the margin, and the exchange closes the position: a **liquidation**. Cascades of liquidations, each forced sale pushing the price into the next, cause many of crypto's sharpest moves.

## The basis trade

**Cash-and-carry:** buy spot and short the perp, or a dated future. The position is **delta-neutral**: gains on one leg offset losses on the other, whichever way the price moves. It collects the funding, or the futures premium. For a dated future, the annualised basis is

$$\text{basis} = \left(\frac{F}{S} - 1\right)\frac{365}{\text{days to expiry}}$$

:::symbols
**In words:** the future's premium over spot, scaled up to a yearly rate.
$F$ — the futures price
$S$ — the spot price
:::

For example, a bitcoin future 90 days from expiry at 101,500, with spot at 100,000, has an annualised basis of $0.015 \times 365/90 \approx 6.1\%$. The trade looks riskless, but it isn't:

- Funding can turn negative.
- The short leg can be **liquidated** in a sharp rally if its margin runs out, leaving you unhedged.
- Spot and perp may sit on different venues, so you take exchange risk on both.
- **Auto-deleveraging:** in extreme moves, some exchanges forcibly close profitable positions to cover losses that liquidations couldn't.

## Stablecoins

Stablecoins (USDT, USDC and others) are tokens designed to trade at one dollar. Most are backed by cash and short-term Treasury bills held by the issuer. Approved firms can deposit dollars to create new tokens, or hand tokens back for dollars. If a coin trades at 0.99, arbitrageurs buy it and redeem it for a dollar, which pushes the price back up, as long as redemptions are honoured. "Algorithmic" designs are backed by nothing but incentives.

TerraUSD (UST) collapsed in May 2022 in a classic run. In March 2023, USDC briefly fell to roughly 88 cents when part of its reserves was stuck at the failed Silicon Valley Bank. **Depeg risk** is credit and liquidity risk dressed up as a dollar. Regulation is catching up: the EU's MiCA rules and the US GENIUS Act of 2025 require payment stablecoins to hold high-quality reserves.

## Automated market makers

Decentralised exchanges often replace the order book with a formula, run by a smart contract. A **constant-product automated market maker** (AMM), in the style of Uniswap v2, holds reserves $x$ of token X and $y$ of token Y, and allows any trade that keeps

$$x \cdot y = k$$

The marginal price of X, in units of Y, is $y/x$. To buy $\Delta x$, you must add $\Delta y$ so that $(x - \Delta x)(y + \Delta y) = k$:

$$\Delta y = \frac{y\,\Delta x}{x - \Delta x}$$

:::symbols
**In words:** the more of the pool you take, the more each extra unit costs.
$x, y$ — the pool's reserves of the two tokens
$k$ — their product, which every trade must preserve (before fees)
$\Delta x, \Delta y$ — the amount of X you take out and the amount of Y you pay in
:::

Buying a fraction $q$ of the pool's X costs an average of $1/(1 - q)$ times the starting price, before fees. For example, from a pool of 1,000 SOL and 150,000 USDC, a price of 150, buying 50 SOL (5% of the pool) costs $150{,}000 \times 50/950 \approx 7{,}895$ USDC: about 157.89 per SOL, 5.3% above the pool price. **Price impact is convex**, and the pool can never be emptied. Arbitrageurs trade against the pool whenever its price drifts from the CEX price, so pools track the market.

In the lab below, the pool holds 1,000 ETH and 2,000,000 USDC: a price of 2,000. Set **Buy ETH from the pool** to 10, then 100. The **Price impact** grows far faster than the trade, from about 1% to about 11%. Drag the slider below zero to sell instead, and compare the impact of selling 100 ETH. Then try the three **Fee tier** buttons.

:::widget amm
:::

## Impermanent loss

A **liquidity provider** (LP) deposits both tokens into the pool and earns the trading fees, typically 0.05% to 1% of the volume traded. When the price of X moves by a factor $r$, arbitrageurs rebalance the pool, and the LP's position ends up worth $\sqrt r$ times its starting value, while simply holding the tokens would be worth $(1 + r)/2$ times. The ratio, minus one, is the **impermanent loss**:

$$\text{IL}(r) = \frac{2\sqrt r}{1 + r} - 1$$

:::symbols
**In words:** how much worse off the LP is than someone who just held the two tokens, after the price moves by a factor $r$.
$r$ — the price of X at the end divided by the price at the start
:::

Where the $\sqrt r$ comes from: at price $p$, a pool with $x\,y = k$ holds $x = \sqrt{k/p}$ and $y = \sqrt{kp}$, so its value, $p\,x + y = 2\sqrt{kp}$, grows only with the square root of the price.

A doubling costs 5.7%, and so does a halving. The LP is effectively **short volatility**: the pool sells into rallies and buys into dips, at prices that arbitrageurs pick. Milionis, Moallemi, Roughgarden and Zhang (2022) made this precise as **loss-versus-rebalancing** (LVR): the cost of trading with better-informed arbitrageurs, compared with a portfolio rebalanced at market prices. LPs profit only if fees exceed LVR. **Concentrated liquidity**, introduced by Uniswap v3, lets LPs provide liquidity only within a price range, like a ladder of limit orders: more fee income per dollar, but more exposure to moves.

In **Provide liquidity** mode, the lab deposits 10 ETH and 20,000 USDC, worth 40,000 dollars, and starts with the ETH price doubled: **Impermanent loss** shows the 5.7%. Set **ETH price change** to 0.5×, and the loss is the same. Then adjust **Daily volume (% of pool)** and **Days in the pool**: **Break-even daily volume** shows how much trading it takes for **Fee income** to cover the loss. A big move in a short time needs a great deal.

:::widget amm
{"mode": "lp"}
:::

Now code both formulas:

:::exercise
id: amm-math
title: AMM swap cost and impermanent loss
--- prompt
Write `amm_buy_cost(x, y, dx, fee)`, which returns how much of token Y you must pay to buy `dx` of token X from a constant-product pool with reserves `x`, `y`, when a fraction `fee` of your input is taken as a fee. Raise `ValueError` if `dx >= x`. Then write `impermanent_loss(r)` for a price move by factor `r`.
--- starter
from math import sqrt

def amm_buy_cost(x, y, dx, fee=0.0):
    pass

def impermanent_loss(r):
    pass

print(amm_buy_cost(100, 300_000, 10), impermanent_loss(2))
--- solution
from math import sqrt

def amm_buy_cost(x, y, dx, fee=0.0):
    if dx >= x:
        raise ValueError("cannot buy the whole pool")
    return y * dx / (x - dx) / (1 - fee)

def impermanent_loss(r):
    return 2 * sqrt(r) / (1 + r) - 1

print(amm_buy_cost(100, 300_000, 10), impermanent_loss(2))
--- tests
c = amm_buy_cost(100, 300_000, 10)
assert c is not None, "Return the cost"
assert abs(c - 300_000 * 10 / 90) < 1e-6, f"Expected 33,333.33, got {c}"
assert abs(amm_buy_cost(100, 300_000, 10, 0.003) - c / 0.997) < 1e-6, "The fee is taken from your input"
try:
    amm_buy_cost(100, 300_000, 100)
    raise AssertionError("Buying the whole pool should raise ValueError")
except ValueError:
    pass
assert abs(impermanent_loss(1)) < 1e-12, "No price change, no impermanent loss"
assert abs(impermanent_loss(4) + 0.2) < 1e-12, "A 4x move costs 20%"
assert abs(impermanent_loss(0.25) - impermanent_loss(4)) < 1e-12, "IL is symmetric in the log price move"
--- hint
$(x - \Delta x)(y + \Delta y) = xy$ gives $\Delta y = y\,\Delta x/(x - \Delta x)$. Divide by $(1 - \text{fee})$ for the gross input.
:::

## MEV: the mempool is public

On many blockchains, pending transactions wait in a public **mempool** until a block producer includes them in the next block. Whoever chooses the order of transactions in a block can extract value from it, called **maximal extractable value** (MEV):

- **Sandwich attacks:** a bot sees your large swap, buys just before it, pushing the price up, then sells just after, pocketing your price impact. A tight **slippage tolerance**, the worst price at which you allow your swap to go through, limits the damage.
- **Arbitrage and liquidations:** **searchers** race to rebalance pools and liquidate undercollateralised loans.
- **Private order flow:** services such as Flashbots let users send transactions privately to block builders, bypassing the public mempool.

## Doing research in crypto

On-chain data is fully public: every swap, every LP position, every liquidation. CEX order books, funding rates and **open interest**, the total size of outstanding futures positions, are available through exchange APIs. The usual traps still apply ([Backtesting Without Lying to Yourself](#/lesson/backtesting)). Survivorship bias is extreme, with thousands of dead tokens; volumes on less reputable venues can be inflated by **wash trading**, trading with yourself to fake activity; and regimes change fast.

:::reveal Going deeper: LVR in numbers, concentrated liquidity, pricing perps and who gets the MEV
- **LVR in numbers.** For a constant-product pool, LVR accrues at a rate of $\sigma^2/8$ of the pool's value per unit of time, where $\sigma$ is the volatility of the price. At 60% annual volatility, that's $0.36/8 = 4.5\%$ of the pool a year, which fees must beat before the LP makes anything.
- **Concentrated liquidity.** Inside its range, a Uniswap v3 position behaves like a constant-product pool with much larger "virtual" reserves; outside the range it holds only one token. Narrow ranges earn more fees per dollar but suffer more LVR, a trade-off LPs manage much as option sellers do.
- **Pricing a perp.** He, Manela, Ross and von Wachter (2022) derived no-arbitrage prices for perpetual futures. The fair premium over spot depends on how strongly funding anchors the perp to spot, and on the interest rates of the two assets.
- **Who gets the MEV.** On Ethereum, specialised **builders** assemble blocks and bid for the right to have them proposed, a design called proposer–builder separation. **Order-flow auctions** and batch-auction exchanges try to hand some of the MEV back to the users whose trades create it.
:::

:::callout key Key takeaways
- Crypto trades 24/7 across many venues, and exchange counterparty risk is real.
- Perps never expire. Funding payments between longs and shorts keep them near spot, and leverage brings liquidation cascades.
- Cash-and-carry collects funding or the futures basis, but carries liquidation, venue and auto-deleveraging risks.
- Stablecoins hold their peg through redemption arbitrage, and are only as safe as their reserves.
- Constant-product AMMs keep $x \cdot y = k$, so price impact is convex. LPs suffer impermanent loss, $2\sqrt r/(1 + r) - 1$, and profit only when fees beat loss-versus-rebalancing.
- Public mempools enable MEV such as sandwich attacks; slippage limits and private order flow defend against it.
:::

:::quiz
Q: A fee-free pool holds 100 ETH and 300,000 USDC. How many USDC does it cost to buy 10 ETH?
= 300000*10/90 ~ 0.01%
H: A constant-product pool keeps $x \times y$ fixed. After you take 10 ETH, the pool holds 90 ETH. How much USDC must it hold to keep the product unchanged?
E: $\Delta y = y\Delta x/(x - \Delta x) = 300{,}000 \times 10/90 \approx 33{,}333$, an average of \$3,333 per ETH against a pool price of \$3,000.

Q: The ETH price triples. What is the impermanent loss? (as a decimal)
= 2*sqrt(3)/4 - 1 ~ 0.5%
H: For a constant-product pool, if the price changes by a factor $k$, the LP position is worth $2\sqrt{k}/(1 + k)$ times holding. Subtract 1 to get the loss.
E: $2\sqrt3/(1 + 3) - 1 \approx -0.134$, so the LP position is worth 13.4% less than holding.

Q: Perp funding is +0.01% every 8 hours. What is that per year, roughly (simple, 365 days, as a decimal)?
= 0.0001*3*365 ~ 1%
H: Funding is paid three times a day (every 8 hours). Multiply the rate by the number of payments in a year.
E: Three payments a day: $0.0001 \times 3 \times 365 \approx 0.11$, about 11% a year.

Q: The perp trades above spot and funding is positive. Who pays whom?
+ Longs pay shorts
- Shorts pay longs
- The exchange pays both sides
- Nobody, funding only applies at expiry
H: Funding pushes the perp back toward spot. If the perp is too expensive, who should be discouraged by having to pay?
E: Positive funding makes being long more expensive, which pushes the perp back down towards spot.

Q: A sandwich attack…
+ Buys just before your swap and sells right after, profiting from your price impact
- Splits your order across two exchanges
- Steals your private key
- Is a type of stablecoin
H: Your pending swap is visible to everyone before it is confirmed, and it will move the price. What could someone do just before it and just after it, like the two slices of bread around your trade?
E: The attacker front-runs and back-runs your transaction in the same block.

Q: A cash-and-carry basis trade is long spot and…
+ Short the future or perp
- Long the future
- Short spot as well
- Long a call option
H: Cash-and-carry captures the premium of futures over spot without betting on the price. If you are long spot, which position cancels your price exposure?
E: Long spot plus short futures is delta-neutral and collects the futures premium or funding.
:::
