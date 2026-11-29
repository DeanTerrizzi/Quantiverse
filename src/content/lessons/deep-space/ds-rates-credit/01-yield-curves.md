---
id: yield-curves
title: Yield Curves, Duration & Convexity
summary: Discount factors, spot and forward rates, bootstrapping, swaps and key-rate risk — the infrastructure of fixed income.
minutes: 24
xp: 80
tags: fixed income, yield curve, swaps
---

Every fixed-income price starts from the **yield curve**: how much the market charges to borrow for each maturity. Building it, interpolating it and measuring sensitivity to it is daily work on any rates desk.

## Three equivalent descriptions

- **Discount factors** $P(0, T)$: the price today of \$1 paid at $T$.
- **Spot (zero) rates** $y(T)$: with continuous compounding, $P(0, T) = e^{-y(T)\,T}$.
- **Forward rates**: the rate locked in today for borrowing between $T_1$ and $T_2$:
$$f(0; T_1, T_2) = \frac{y(T_2)T_2 - y(T_1)T_1}{T_2 - T_1} = -\frac{\ln P(0,T_2) - \ln P(0,T_1)}{T_2 - T_1}.$$
The **instantaneous forward rate** is $f(0, T) = -\frac{\partial}{\partial T}\ln P(0, T)$.

Knowing any one curve gives the others. When the curve slopes upward, forwards lie above spot rates.

## Bootstrapping

Markets quote coupon bonds, deposits, futures and swaps — not zero rates. **Bootstrapping** extracts discount factors sequentially: the shortest instrument gives the first discount factor; each subsequent instrument has exactly one new unknown. Between nodes, interpolate (linear in log discount factors, or smooth splines — each choice implies different forward curves).

## Interest rate swaps

A plain-vanilla swap exchanges fixed payments $K$ for floating payments (now typically compounded **SOFR** in USD) on a notional. With payment dates $T_1, \dots, T_n$ and accrual fractions $\tau_i$, the floating leg of a standard swap is worth $1 - P(0, T_n)$ per unit notional, and the fixed leg is $K\sum_i\tau_iP(0, T_i)$. The **par swap rate** makes them equal:
$$S_{\text{par}} = \frac{1 - P(0, T_n)}{\sum_{i=1}^n \tau_i\,P(0, T_i)}.$$
The denominator $A = \sum \tau_iP(0, T_i)$ is the **annuity** (or PV01).

:::callout history LIBOR to SOFR
After the LIBOR manipulation scandals, regulators phased LIBOR out; USD LIBOR panels ended in mid-2023. New swaps reference overnight risk-free rates (SOFR in the US, SONIA in the UK, €STR in the euro area), compounded in arrears.
:::

## Portfolio sensitivity

**Duration and convexity** (from Bonds 101) summarise exposure to a parallel shift. But curves twist and bend. Desks therefore measure:

- **DV01/PV01:** value change for a 1bp parallel shift.
- **Key-rate durations:** sensitivity to a bump at each benchmark maturity (2y, 5y, 10y, 30y…), so hedges can be matched point by point.
- **Bucketed risk:** the same idea across all curve instruments.

:::widget bond-calculator
{"coupon": 0.03, "years": 30, "ytm": 0.045}
:::

## What moves the curve

PCA of daily yield changes finds three factors explaining nearly all variation:

1. **Level** — parallel shifts (the bulk of variance).
2. **Slope** — steepening/flattening between short and long maturities.
3. **Curvature** — the belly moving relative to the wings.

The curve's shape reflects expected future short rates (monetary policy), plus **term premia** — extra compensation for holding long bonds — and convexity effects at long maturities.

:::quiz
Q: The 1-year zero rate is 3% and the 2-year zero rate is 4% (continuous). What is the forward rate from year 1 to year 2 (in %)?
= 5 ~ 0.0001
E: $f = (0.04 \times 2 - 0.03 \times 1)/1 = 0.05$, i.e. 5%.

Q: A discount factor $P(0, 5) = 0.80$. What is the 5-year continuously compounded zero rate (in %, 2 decimals)?
= -100*ln(0.8)/5 ~ 0.01
E: $y = -\ln(0.8)/5 \approx 4.46\%$.

Q: Annual-pay swap: $P(0,1) = 0.97$, $P(0,2) = 0.93$, $P(0,3) = 0.89$, $\tau_i = 1$. What is the 3-year par swap rate (in %, 2 decimals)?
= 100*(1 - 0.89)/(0.97 + 0.93 + 0.89) ~ 0.01
E: $(1 - 0.89)/(2.79) \approx 3.94\%$.

Q: When the yield curve is upward sloping, forward rates are…
+ Above the corresponding spot rates
- Below the spot rates
- Equal to the spot rates
E: Forwards are the marginal rates that pull the average (spot) rate upward.

Q: Which risk measure captures exposure to a twist of the yield curve?
- Modified duration alone
+ Key-rate durations
- Convexity alone
- Credit spread duration
E: Key-rate durations measure sensitivity to each maturity separately, capturing non-parallel moves.
:::
