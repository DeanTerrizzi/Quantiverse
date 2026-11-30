---
id: crypto-markets
title: Crypto Market Structure & DeFi
summary: 24/7 fragmented venues, perpetual futures and funding, basis trades, stablecoins, AMMs and impermanent loss, and MEV — microstructure on hard mode.
minutes: 28
xp: 90
tags: crypto, defi, perpetual futures, amm, mev, microstructure
added: 0.2.0
---

Crypto markets are a natural laboratory for microstructure. They trade around the clock on hundreds of venues, offer leverage through instruments that do not exist elsewhere, publish every on-chain trade, and fail in spectacular, instructive ways. Many quant trading firms now trade them, and the same ideas apply: inventory, adverse selection, latency and carry.

## A fragmented, 24/7 market

- **Centralised exchanges** (CEXs) run familiar limit order books, with maker/taker fees and sometimes maker rebates. Liquidity is split across many venues, so the same coin trades at slightly different prices in different places. Cross-venue arbitrage and market making tie them together.
- **No closing auction, no weekend.** Risk management never sleeps, and thin weekend liquidity produces sharp moves.
- **Counterparty risk is real.** Your assets sit on the exchange. The collapse of FTX in November 2022 showed what happens when an exchange misuses customer funds. Quant firms spread assets across venues and treat exchange credit risk like any other credit risk.

## Perpetual futures and funding

The most traded crypto instrument is the **perpetual future** ("perp"): a future with no expiry. With no expiry date to force convergence, perps use **funding payments**. Every few hours (often eight), longs pay shorts when the perp trades above spot, and shorts pay longs when it trades below. Funding pulls the perp back towards spot.

A funding rate of $+0.01\%$ per 8 hours is $0.03\%$ a day, about $0.0001 \times 3 \times 365 \approx 11\%$ a year in simple terms. In bull markets funding can run much higher, as leveraged longs pay up.

## The basis trade

**Cash-and-carry:** buy spot and short the perp (or a dated future). The position is delta-neutral and collects the funding or the futures premium. For a dated future the annualised basis is
$$\text{basis} = \left(\frac{F}{S} - 1\right)\frac{365}{\text{days to expiry}}.$$
It looks riskless, but it is not:

- Funding can turn negative.
- The short leg can be **liquidated** in a sharp rally if margin runs out, leaving you unhedged.
- Spot and perp may sit on different venues, so you take exchange risk on both.
- **Auto-deleveraging**: in extreme moves, some exchanges forcibly close profitable positions.

## Stablecoins

Stablecoins (USDT, USDC and others) are tokens designed to trade at \$1. They are backed by cash and short-term Treasuries, or, for "algorithmic" designs, by nothing but incentives. TerraUSD (UST) collapsed in May 2022 in a classic run. In March 2023 USDC briefly fell to roughly 88 cents when part of its reserves was stuck at Silicon Valley Bank. **Depeg risk** is credit and liquidity risk dressed up as a dollar.

## Automated market makers

Decentralised exchanges often replace the order book with a formula. A **constant-product** AMM (Uniswap v2 style) holds reserves $x$ of token X and $y$ of token Y and allows any trade that keeps
$$x \cdot y = k.$$
The marginal price is $y/x$. To buy $\Delta x$ you must add $\Delta y$ so that $(x - \Delta x)(y + \Delta y) = k$:
$$\Delta y = \frac{y\,\Delta x}{x - \Delta x}.$$
Buying a fraction $q$ of the pool costs an average of $1/(1 - q)$ times the starting price, before fees. **Price impact is convex**, and the pool can never be emptied. Arbitrageurs trade against the pool whenever its price drifts from the CEX price, so pools track the market.

:::widget amm
:::

## Impermanent loss

A liquidity provider (LP) deposits both tokens and earns the fees, typically 0.05% to 1% of volume. When the price of X moves by a factor $r$, arbitrageurs rebalance the pool, and the LP's position is worth $\sqrt r$ times its starting value, while simply holding the tokens is worth $(1 + r)/2$ times. The ratio is the **impermanent loss**:
$$\text{IL}(r) = \frac{2\sqrt r}{1 + r} - 1.$$
A doubling costs 5.7%, and so does a halving. The LP is effectively **short volatility**: it sells into rallies and buys into dips, at prices that arbitrageurs pick. Milionis, Moallemi, Roughgarden and Zhang (2022) make this precise as **loss-versus-rebalancing** (LVR). LPs profit only if fees exceed LVR. **Concentrated liquidity** (Uniswap v3) lets LPs provide liquidity only within a price range, like a ladder of limit orders: more fee income per dollar, but more exposure to moves.

:::widget amm
{"mode": "lp"}
:::

## MEV: the mempool is public

On many blockchains, pending transactions wait in a public **mempool** before a block producer includes them. Whoever orders transactions can extract value (**maximal extractable value**, MEV):

- **Sandwich attacks:** a bot sees your large swap, buys just before it (pushing the price up), then sells just after, pocketing your price impact. Setting a tight **slippage tolerance** limits the damage.
- **Arbitrage and liquidations:** searchers race to rebalance pools and liquidate undercollateralised loans.
- **Private order flow:** services such as Flashbots let users send transactions privately to block builders, avoiding the public mempool.

## Doing research in crypto

On-chain data is fully public: every swap, every LP position, every liquidation. CEX order books, funding rates and open interest are available through exchange APIs. The usual traps still apply. Survivorship bias is extreme (thousands of dead tokens), volumes can be inflated by wash trading on less reputable venues, and regime changes come fast.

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

:::quiz
Q: A fee-free pool holds 100 ETH and 300,000 USDC. How many USDC does it cost to buy 10 ETH?
= 300000*10/90 ~ 0.01%
E: $\Delta y = y\Delta x/(x - \Delta x) = 300{,}000 \times 10/90 \approx 33{,}333$, an average of \$3,333 per ETH against a pool price of \$3,000.

Q: The ETH price triples. What is the impermanent loss? (as a decimal)
= 2*sqrt(3)/4 - 1 ~ 0.5%
E: $2\sqrt3/(1 + 3) - 1 \approx -0.134$, so the LP position is worth 13.4% less than holding.

Q: Perp funding is +0.01% every 8 hours. What is that per year, roughly (simple, 365 days, as a decimal)?
= 0.0001*3*365 ~ 1%
E: Three payments a day: $0.0001 \times 3 \times 365 \approx 0.11$, about 11% a year.

Q: The perp trades above spot and funding is positive. Who pays whom?
+ Longs pay shorts
- Shorts pay longs
- The exchange pays both sides
- Nobody, funding only applies at expiry
E: Positive funding makes being long more expensive, which pushes the perp back down towards spot.

Q: A sandwich attack…
+ Buys just before your swap and sells right after, profiting from your price impact
- Splits your order across two exchanges
- Steals your private key
- Is a type of stablecoin
E: The attacker front-runs and back-runs your transaction in the same block.

Q: A cash-and-carry basis trade is long spot and…
+ Short the future or perp
- Long the future
- Short spot as well
- Long a call option
E: Long spot plus short futures is delta-neutral and collects the futures premium or funding.
:::
