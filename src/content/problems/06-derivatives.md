---
topic: derivatives
---

:::problem
id: parity-put-price
title: Put from Parity
difficulty: 1
tags: put-call parity
answer: 8 - 100 + 105*e^-0.05
tolerance: 0.01
source: Interview
--- prompt
A European call with strike 105 and 1 year to expiry costs \$8. The stock (no dividends) is at \$100 and $r = 5\%$ continuously compounded. What must the matching European put cost? (2 decimals)
--- solution
$P = C - S + Ke^{-rT} = 8 - 100 + 105e^{-0.05} \approx 8 - 100 + 99.88 = 7.88$.
:::

:::problem
id: one-step-call
title: One-Step Binomial Call
difficulty: 1
tags: binomial model, replication
answer: 5
tolerance: 0.0001
source: Interview
--- prompt
A stock at \$100 will be either \$110 or \$90 in one period. Interest rates are zero. What is a call with strike \$100 worth?
--- solution
Risk-neutral probability: $p^* = \frac{100 - 90}{110 - 90} = 0.5$. Call value $= 0.5 \times 10 + 0.5 \times 0 = 5$. Replication: $\Delta = \frac{10 - 0}{20} = 0.5$ shares and $B = -45$ cash gives $0.5 \times 100 - 45 = 5$.
:::

:::problem
id: straddle-breakeven
title: Straddle Break-Evens
difficulty: 1
tags: options, strategies
source: Interview
--- prompt
You buy a straddle (a call and a put, both strike \$50) for a total premium of \$6. At expiry, for which stock prices do you make a profit?
--- choices
+ Below \$44 or above \$56
- Between \$44 and \$56
- Above \$50 only
- Below \$47 or above \$53
--- solution
The payoff is $|S_T - 50|$; you profit when it exceeds the \$6 premium: $S_T < 44$ or $S_T > 56$.
:::

:::problem
id: hedge-shares
title: Delta-Hedging a Short Call Position
difficulty: 1
tags: delta, hedging
answer: 300
tolerance: 0
source: Interview
--- prompt
You sell 10 call option contracts, each on 100 shares, with delta 0.30. How many shares must you **buy** to be delta-neutral?
--- solution
Total short delta $= 10 \times 100 \times 0.30 = 300$ shares. Buy 300 shares.
:::

:::problem
id: atm-quick-price
title: Quick ATM Price
difficulty: 2
tags: black-scholes, approximation
answer: 0.4*50*0.4*0.5
tolerance: 2%
source: Trading interview
--- prompt
Estimate the price of a 3-month at-the-money call on a \$50 stock with 40% implied volatility (ignore rates). Use the standard mental-math approximation.
--- solution
$C \approx 0.4\,S\sigma\sqrt{T} = 0.4 \times 50 \times 0.4 \times 0.5 = 4$ dollars. (The exact Black–Scholes value is about 3.99.)
:::

:::problem
id: forward-with-dividends
title: Forward Price with Dividends
difficulty: 1
tags: forwards, cost of carry
answer: 50*e^0.06
tolerance: 0.01
source: Interview
--- prompt
An index is at 50 with a continuous dividend yield of 2%. The risk-free rate is 5%. What is the 2-year forward price? (2 decimals)
--- solution
$F = S_0e^{(r - q)T} = 50e^{0.03 \times 2} = 50e^{0.06} \approx 53.09$.
:::

:::problem
id: gamma-pnl
title: Gamma P&L
difficulty: 2
tags: greeks, gamma
answer: 0.4
tolerance: 0.0001
source: Trading interview
--- prompt
A delta-hedged option position has gamma 0.05. The stock moves \$4 before you re-hedge. Ignoring theta, what is the approximate P&L from gamma?
--- solution
$\tfrac12\Gamma(\Delta S)^2 = \tfrac12 \times 0.05 \times 16 = 0.40$. Long gamma always gains from moves of either sign.
:::

:::problem
id: atm-delta
title: Delta of an ATM Call
difficulty: 2
tags: black-scholes, delta
answer: 0.5398
tolerance: 0.0005
source: Interview
--- prompt
Zero interest rates, no dividends, $\sigma = 20\%$, $T = 1$, and $S = K$. What is the Black–Scholes delta of the call? (4 decimals; $N(0.1) = 0.5398$)
--- solution
$d_1 = \frac{0 + \tfrac12(0.04)(1)}{0.2} = 0.1$, so $\Delta = N(0.1) \approx 0.5398$ — slightly above 0.5, because the lognormal drift term pushes $d_1$ positive.
:::

:::problem
id: vega-pnl
title: Vega P&L
difficulty: 1
tags: vega, greeks
answer: 30
tolerance: 0.0001
source: Interview
--- prompt
You hold 100 options, each with vega 0.15 per volatility point. Implied volatility rises from 22% to 24%. Approximately how much does your position gain?
--- solution
$100 \times 0.15 \times 2 = 30$ dollars.
:::

:::problem
id: american-call-early
title: Exercising an American Call Early
difficulty: 2
tags: american options, arbitrage
source: Classic
--- prompt
You hold a deep in-the-money American call on a stock that pays **no dividends**, with three months to expiry. What should you do?
--- choices
- Exercise now to lock in the intrinsic value
+ Never exercise early: selling the call (or hedging) is worth at least as much
- Exercise only if interest rates are positive
- Exercise only if volatility is low
--- solution
The call is worth at least $S - Ke^{-r(T-t)} > S - K$, its exercise value. Exercising early throws away the time value and the interest on the strike. If you want out, sell the option or short the stock instead. (With dividends, early exercise just before the ex-date can be optimal.)
:::

:::problem
id: butterfly-arbitrage
title: A Free Butterfly
difficulty: 3
tags: arbitrage, convexity
answer: 1
tolerance: 0.0001
source: Interview
--- prompt
European calls on the same stock and expiry cost \$12 (strike 90), \$7 (strike 100) and \$1 (strike 110). If you buy the 90 and 110 calls and sell two 100 calls, how much money do you **receive** up front?
--- solution
Cost $= 12 + 1 - 2 \times 7 = -1$: you receive \$1, yet the butterfly's payoff is never negative. That's an arbitrage — call prices must be convex in strike.
:::

:::problem
id: digital-call-price
title: Pricing a Digital
difficulty: 2
tags: digital options, risk-neutral
answer: 100*0.62*e^-0.03
tolerance: 0.01
source: Interview
--- prompt
A cash-or-nothing call pays \$100 if the stock ends above the strike in one year. Under Black–Scholes $N(d_2) = 0.62$, and $r = 3\%$. What is it worth? (2 decimals)
--- solution
$100\,e^{-rT}N(d_2) = 100 \times e^{-0.03} \times 0.62 \approx 60.17$.
:::
