---
id: xccy-swaps
title: Cross-Currency Swaps & the Basis
summary: What a cross-currency swap exchanges, constant and resettable notionals, why the basis exists, valuing each leg on collateral-consistent curves, building the basis-adjusted curve, and the risks.
minutes: 38
xp: 110
tags: rates, FX, cross-currency swaps, basis, collateral
added: 0.5.0
requires: fx-markets, sofr-curve
---

A **cross-currency swap** exchanges interest payments in two currencies *and* the notionals themselves. Companies use them to turn euro debt into dollar debt, banks to fund one currency with another, and investors to hedge foreign bonds. [FX Markets — Quotes, Forwards & Carry](#/lesson/fx-markets) introduced **covered interest parity** and the **cross-currency basis**, the persistent gap in that parity. This lesson prices the swaps and builds the curves underneath them.

## Covered interest parity, briefly

Covered interest parity (CIP) says that an FX forward must make borrowing in one currency and swapping into another cost the same as borrowing directly. With spot $X_0$ in dollars per euro and simple one-year rates $r_{\text{USD}}$ and $r_{\text{EUR}}$, the forward should be

$$F = X_0\,\frac{1 + r_{\text{USD}}}{1 + r_{\text{EUR}}}$$

For example, with spot at 1.08, a dollar rate of 4.5% and a euro rate of 3%, parity gives $1.08 \times 1.045/1.03 \approx 1.0957$. The higher-rate currency, the dollar here, trades at a forward discount: it takes more dollars to buy a euro forward than spot.

## What gets exchanged

A standard EUR/USD basis swap over five years, on €100m at a spot rate of 1.10:

1. **Start:** one side pays \$110m and receives €100m.
2. **Every quarter:** the side that received euros pays €STR (the euro overnight rate) on €100m plus a fixed **basis spread**; the side that received dollars pays SOFR on \$110m. Both legs are compounded overnight rates.
3. **Maturity:** the notionals are swapped back at the **same** 1.10, whatever spot is then.

The final re-exchange at the original rate creates large FX exposure as spot moves. Most interbank swaps between US dollars and other currencies are therefore **mark-to-market**, or **resettable**: at each period, the dollar notional resets to the current spot rate, and the change is paid in cash. If the euro rises from 1.10 to 1.15, the dollar notional resets to \$115m, and the \$5m difference changes hands. Exposure is settled as it accrues, as in a futures contract.

Fixed-for-fixed and fixed-for-floating versions exist too. A company that issued a fixed-rate euro bond but earns dollars swaps its euro coupons and principal into dollars.

## Why the basis exists

Under covered interest parity, borrowing dollars through the FX market (borrow euros, swap them into dollars) would cost the same as borrowing dollars directly, and the basis would be zero. Since 2008 it hasn't been. Borrowing dollars synthetically has usually cost **more**, so the EUR/USD and JPY/USD bases have mostly been negative. With a basis of −20bp, for example, the dollar receiver in the swap above gets only €STR − 20bp on the euros it handed over, so its synthetic dollars cost about SOFR + 20bp.

Du, Tepper and Verdelhan (2018) documented that these deviations are persistent, and widen at quarter-ends, when bank balance sheets are most constrained. The arbitrage exists on paper, but it uses balance sheet, which regulation has made expensive. Demand for dollar funding and hedging from foreign banks and investors keeps the basis away from zero.

## Valuing a cross-currency swap

Price each leg in its own currency, then convert at spot:

$$V_{\text{USD}} = \text{PV}_{\text{USD leg}} - X_0\cdot \text{PV}_{\text{EUR leg}}$$

with $X_0$ the spot rate in dollars per euro. The subtle part is **discounting**. Cash flows are discounted at the rate earned on the collateral posted against the trade, as set by its **credit support annex** (CSA). If the collateral is dollar cash:

- Dollar flows are discounted on the SOFR curve.
- Euro flows need a curve for *euro cash flows collateralised in dollars*. Its discount factors $P^{\text{\textdollar}}_{\text{EUR}}(t)$ are the €STR curve adjusted by the cross-currency basis.

The test of the setup is the FX forward. No arbitrage requires

$$F(T) = X_0\,\frac{P^{\text{\textdollar}}_{\text{EUR}}(T)}{P_{\text{USD}}(T)}$$

:::symbols
**In words:** the forward exchange rate is spot, scaled by how much more a euro paid at $T$ is worth today than a dollar paid at $T$.
$X_0$ — today's spot rate, in dollars per euro
$P^{\text{\textdollar}}_{\text{EUR}}(T)$ — the value today, in euros, of €1 paid at $T$, on a trade collateralised in dollars
$P_{\text{USD}}(T)$ — the SOFR discount factor
:::

For example, with spot at 1.08 and three-year discount factors of 0.88 for dollars and 0.92 for dollar-collateralised euros, the three-year forward is $1.08 \times 0.92/0.88 \approx 1.1291$. The basis-adjusted curve is exactly what makes model forwards match quoted forward points. A euro floating leg with notional exchanges, worth par when discounted on its own €STR curve, is **not** at par on the basis-adjusted curve. The basis spread $b$ is the amount that makes it so.

## Building the basis-adjusted curve

The same bootstrap again:

1. Build the domestic curves first: SOFR for US dollars and €STR for euro projection ([Building a SOFR Curve](#/lesson/sofr-curve)).
2. Take par basis spreads for each tenor (1 to 30 years) and solve, tenor by tenor, for the discount factors of the dollar-collateralised euro curve that make each quoted basis swap worth zero.
3. At the short end, use FX forward points directly, and check that the curve reproduces them.

Pricing systems then hold a whole set of curves, indexed by currency **and** collateral currency. A trade's price depends on its CSA, which is why the same swap can have different values for different counterparties.

Now price a fixed-for-fixed swap from two discount curves:

:::exercise
id: xccy-fixed
title: A fixed-for-fixed cross-currency swap
--- prompt
Write two functions. Discount factors are lists for annual payment dates $1, 2, \dots, n$ (year fraction 1).

- `fx_forward(spot, p_dom, p_for)`: the forward rate $X_0\,P_{\text{for}}(T)/P_{\text{dom}}(T)$ in domestic units per foreign unit, for discount factors at $T$.
- `xccy_pv(spot, n_dom, c_dom, dfs_dom, n_for, c_for, dfs_for)`: the value in domestic currency of a constant-notional swap where you **receive** the domestic leg and **pay** the foreign one. Each leg exchanges its notional at the start (the receiver of a leg's coupons pays that notional at time 0), pays annual coupons `c * notional` on every date, and re-exchanges the notional at the last date. Each leg's value is
$-N + c\,N\sum_i P(i) + N\,P(n)$, and the foreign leg is converted at `spot` and subtracted.
--- starter
def fx_forward(spot, p_dom, p_for):
    return spot

def xccy_pv(spot, n_dom, c_dom, dfs_dom, n_for, c_for, dfs_for):
    return 0.0
--- solution
def fx_forward(spot, p_dom, p_for):
    return spot * p_for / p_dom

def _leg(notional, coupon, dfs):
    return -notional + coupon * notional * sum(dfs) + notional * dfs[-1]

def xccy_pv(spot, n_dom, c_dom, dfs_dom, n_for, c_for, dfs_for):
    return _leg(n_dom, c_dom, dfs_dom) - spot * _leg(n_for, c_for, dfs_for)
--- tests
usd = [0.955, 0.913, 0.874, 0.837, 0.802]
eur = [0.975, 0.951, 0.927, 0.903, 0.880]
spot = 1.10
fwd = fx_forward(spot, usd[-1], eur[-1])
assert abs(fwd - 1.10 * 0.880 / 0.802) < 1e-12, "F = spot * P_for / P_dom"
assert fwd > spot, "the currency with lower rates (EUR here) trades at a forward premium"
par = lambda d: (1 - d[-1]) / sum(d)
v = xccy_pv(spot, 110.0, par(usd), usd, 100.0, par(eur), eur)
assert abs(v) < 1e-10, f"par coupons on both legs and notionals at spot: the swap is worth zero, got {v}"
v = xccy_pv(spot, 110.0, par(usd) + 0.001, usd, 100.0, par(eur), eur)
assert abs(v - 110.0 * 0.001 * sum(usd)) < 1e-10, "10bp extra on the received leg is worth 10bp x notional x annuity"
v = xccy_pv(spot, 110.0, par(usd), usd, 100.0, par(eur) + 0.002, eur)
assert abs(v + 1.10 * 100.0 * 0.002 * sum(eur)) < 1e-10, "paying 20bp more on the foreign leg costs that much, converted at spot"
final = 110.0 * usd[-1] - spot * (110.0 / fwd) * eur[-1]
assert abs(final) < 1e-10, "exchanging notionals at the forward rate at maturity is worth zero today"
--- hint
Write a helper for one leg: `-N + c*N*sum(dfs) + N*dfs[-1]`. The swap value is the domestic leg minus `spot` times the foreign leg.
:::

## Risks to manage

- **FX delta.** A constant-notional swap's final exchange is a large FX forward. Resettable swaps pay it away period by period.
- **Basis risk.** Swaps are sensitive to the basis curve as well as the two interest-rate curves, and the basis moves on its own, especially around quarter-ends and year-ends.
- **Collateral and funding.** The CSA currency changes the discount curve and so the value. Moving collateral between currencies has a real cost, which is one reason XVA desks exist ([Counterparty Risk & XVA](#/lesson/xva)).
- **Cross-gamma.** The rates and FX sensitivities interact: the value in dollars of a euro basis point depends on the exchange rate.

:::reveal Going deeper: collateral choice, FX swaps and quanto adjustments
- **Cheapest-to-deliver collateral.** When a CSA lets the poster choose among several currencies, it will post whichever earns the least relative to its value, so the effective discount rate is the highest of the collateral rates at each moment. That choice is an option, valued as **ColVA**, and it makes discounting path-dependent.
- **FX swaps.** Short-dated **FX swaps**, a spot trade plus an opposite forward, are the largest segment of the whole FX market by turnover, and the main way banks borrow currencies for up to a year. They show the same basis as cross-currency swaps at the short end.
- **Quanto adjustments.** A payoff on a euro asset paid in dollars at a fixed exchange rate (a **quanto**) needs the euro asset's drift adjusted by $-\rho\,\sigma_S\,\sigma_X$, where $\sigma_S$ and $\sigma_X$ are the asset's and the exchange rate's volatilities and $\rho$ their correlation. The same correlation effects appear when cross-currency swaps are combined with options.
- **Why balance sheets bind.** Under the leverage ratio, a CIP arbitrage uses capital in proportion to its size, however safe it is. Banks therefore only take it when the basis pays more than their cost of capital, which leaves a band of no arbitrage that widens when balance sheets are tight.
:::

:::callout key Key takeaways
- A cross-currency swap exchanges notionals at the start and end, and floating or fixed interest in two currencies in between; resettable swaps settle FX exposure each period.
- Covered interest parity would make the basis zero, but since 2008 it has been persistently non-zero, usually negative for EUR/USD and JPY/USD, because the arbitrage needs costly balance sheet.
- Value each leg in its own currency and convert at spot, discounting at the rate earned on the trade's collateral.
- With dollar collateral, euro flows use a basis-adjusted curve, bootstrapped from quoted basis swaps so that $F(T) = X_0\,P^{\text{\textdollar}}_{\text{EUR}}(T)/P_{\text{USD}}(T)$ matches forward points.
- Manage FX delta, basis risk, collateral costs and cross-gamma between rates and FX.
:::

:::quiz
Q: In a constant-notional cross-currency swap, at what rate are the notionals re-exchanged at maturity?
+ The spot rate agreed at the start
- The spot rate at maturity
- The forward rate at maturity
- An average of spot rates over the swap's life
H: In a constant-notional swap the amounts swapped at the end are fixed when the trade starts. Which exchange rate did that use?
E: That's why mark-to-market (resettable) swaps are standard for USD pairs: they settle FX exposure as it accrues.

Q: The EUR/USD cross-currency basis has mostly been negative since 2008. What does that mean for someone borrowing dollars synthetically, by borrowing euros and swapping them?
+ It costs more than borrowing dollars directly
- It costs less than borrowing dollars directly
- It costs exactly the same
- It is impossible
H: A negative basis means the euro leg pays below its normal rate when swapped for dollars, so dollars obtained through the swap carry an extra cost. Is synthetic dollar borrowing cheaper or dearer?
E: Demand for dollars and costly bank balance sheets keep covered interest parity from holding.

Q: Spot EUR/USD is 1.10, and the five-year discount factors are 0.802 (USD) and 0.880 (EUR, collateral-consistent). What is the five-year forward? (3 decimals)
= 1.10*0.880/0.802 ~ 0.001
H: With collateral-consistent curves, forward = spot × $P_\text{EUR}(0, T)/P_\text{USD}(0, T)$.
E: $1.10 \times 0.880/0.802 \approx 1.207$.

Q: Why might the same cross-currency swap have different values with two counterparties?
+ Different collateral agreements (CSA currencies) imply different discount curves
- FX rates differ by counterparty
- Coupons are reset differently
- Only one of them is cleared
H: Discount cash flows at the rate paid on the collateral that backs the trade. If two counterparties post collateral in different currencies, what differs?
E: Discount at the rate paid on the collateral that backs the trade.

Q: What extra input, beyond the two single-currency curves, is needed to price a cross-currency swap collateralised in USD?
+ The cross-currency basis curve, giving discount factors for foreign cash flows collateralised in dollars
- The USD inflation curve
- The equity dividend curve
- Nothing else
H: Two single-currency curves don't tell you how foreign cash flows are worth in dollars when the collateral is in dollars. What quoted market fills that gap?
E: It is bootstrapped from quoted basis swaps and must reproduce FX forward points.
:::
