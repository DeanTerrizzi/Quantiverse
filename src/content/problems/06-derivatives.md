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
--- hint
Put–call parity says $C - P = S - Ke^{-rT}$. Rearrange it for $P$.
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
--- hint
With zero interest rates, find the risk-neutral probability $p$ of the up move from $100 = 110p + 90(1 - p)$.
--- hint
The call pays 10 if the stock goes up and 0 if it goes down. Its value is the risk-neutral average payoff.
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
--- hint
At expiry a straddle pays $|S_T - 50|$, the stock's distance from the strike. You profit only when that distance is more than the 6 dollars you paid.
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
--- hint
Your position's delta is contracts × shares per contract × delta. Selling calls gives you negative delta, so buy that many shares to cancel it.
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
--- hint
The rule of thumb for an at-the-money option is $C \approx 0.4\,S\,\sigma\sqrt{T}$.
--- hint
Three months is $T = 0.25$, so $\sqrt{T} = 0.5$.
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
--- hint
The forward price grows the spot price at the interest rate minus the dividend yield: $F = S_0e^{(r - q)T}$.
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
--- hint
For a delta-hedged position, the P&L from a move $\Delta S$ is about $\tfrac12\Gamma(\Delta S)^2$.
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
--- hint
The Black–Scholes call delta is $N(d_1)$, with $d_1 = \frac{\ln(S/K) + (r + \sigma^2/2)T}{\sigma\sqrt{T}}$.
--- hint
With $S = K$ and $r = 0$, only the $\sigma^2/2$ term is left, so $d_1 = \tfrac12\sigma\sqrt{T}$.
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
--- hint
Vega is one option's gain per 1-point rise in volatility. Multiply by the number of options and by how many points volatility rose.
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
--- hint
Exercising gets you $S - K$ today, but the call is always worth at least $S - Ke^{-r(T - t)}$, which is more. With no dividends to collect, what do you gain by owning the stock early?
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
--- hint
Add up the cash flows: you pay for the 90 and 110 calls, and receive the price of two 100 calls.
--- hint
Up-front cost $= 12 + 1 - 2 \times 7$; a negative cost means you receive money. Can the butterfly's payoff at expiry ever be negative?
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
--- hint
Under the risk-neutral measure, the chance of finishing above the strike is $N(d_2)$. The digital is worth its discounted expected payout.
--- hint
Price $= 100 \times e^{-rT} \times N(d_2)$.
--- solution
$100\,e^{-rT}N(d_2) = 100 \times e^{-0.03} \times 0.62 \approx 60.17$.
:::

:::problem
id: der-normal-vol
title: Black Vol to Normal Vol
difficulty: 1
tags: rates, volatility, bachelier
answer: 80
tolerance: 2
added: 0.5.0
--- prompt
A swaption has a Black (lognormal) volatility of 25% and the forward swap rate is 3.2%. Roughly what is its normal volatility, in basis points per year?
--- hint
Lognormal (Black) volatility is a percentage of the rate, while normal volatility is in rate units. Near the money, $\sigma_N \approx \sigma_B \times F$.
--- hint
1% is 100 basis points.
--- solution
Near the money $\sigma_N \approx \sigma_B F = 0.25 \times 3.2\% = 0.8\%$: about **80bp**.
:::

:::problem
id: der-straddle
title: Pricing a Swaption Straddle
difficulty: 2
tags: rates, swaptions, bachelier
answer: 2*4.6*0.009*sqrt(2)/sqrt(2*pi)*100
tolerance: 0.02
added: 0.5.0
--- prompt
An at-the-money 2-year expiry swaption straddle has an underlying annuity of 4.6 and a normal volatility of 90bp. What does it cost, as a percentage of notional? (2 decimals)
--- hint
Each leg is worth $A\,\sigma_N\sqrt T/\sqrt{2\pi}$ at the money.
--- solution
$2 \times 4.6 \times 0.009 \times \sqrt2 / \sqrt{2\pi} \approx$ **4.67%** of notional. The price is linear in volatility, which is why straddles are the cleanest way to trade it.
:::

:::problem
id: der-swaption-parity
title: Payer Minus Receiver
difficulty: 2
tags: rates, swaptions, parity
answer: -84
tolerance: 0.5
added: 0.5.0
--- prompt
A payer and a receiver swaption have the same strike of 4%, expiry and underlying swap. The forward swap rate is 3.8% and the annuity is 4.2. What is the payer price minus the receiver price, in basis points of notional?
--- hint
Long a payer and short a receiver at the same strike is a forward-starting swap paying the fixed rate $K$. It is worth $A(S - K)$.
--- hint
$S - K = 3.8\% - 4\% = -0.2\%$. Multiply by the annuity and convert to basis points (1bp = 0.01%).
--- solution
Parity gives $A(S - K) = 4.2 \times (-0.002) = -0.0084$, or **−84bp**: the payer is cheaper because the forward rate is below its strike.
:::

:::problem
id: der-sofr-caplet-expiry
title: The Effective Expiry of a SOFR Caplet
difficulty: 3
tags: rates, caps, SOFR
answer: 1 + 0.25/3
tolerance: 0.001
added: 0.5.0
--- prompt
A caplet on compounded SOFR accrues from year 1.00 to year 1.25 and pays at year 1.25. With a volatility that fades linearly to zero through the accrual period, the effective variance is $\sigma^2(T_s + (T_e - T_s)/3)$. What effective expiry, in years, should go into the Bachelier formula? (3 decimals)
--- hint
Compare the formula with $\sigma^2 T_{\text{eff}}$: the effective expiry is whatever multiplies $\sigma^2$.
--- hint
Here $T_s = 1.00$ and $T_e = 1.25$.
--- solution
$1 + 0.25/3 \approx$ **1.083** years: the rate keeps moving during the accrual period, unlike a LIBOR fixing at its start.
:::

:::problem
id: der-futures-convexity
title: Futures Convexity Adjustment
difficulty: 3
tags: rates, futures, convexity
answer: 4.875
tolerance: 0.05
added: 0.5.0
--- prompt
Using the approximation $\text{forward} \approx \text{futures} - \tfrac12\sigma^2T_1T_2$ with a short-rate normal volatility of 100bp a year, how many basis points lower than the futures rate is the forward rate for a contract covering years 3 to 3.25?
--- hint
Put in $\sigma = 0.01$ (100bp a year), $T_1 = 3$ and $T_2 = 3.25$.
--- hint
The result is a rate in decimals; multiply by 10,000 to convert it to basis points.
--- solution
$\tfrac12 \times 0.01^2 \times 3 \times 3.25 = 0.0004875$: about **4.9bp**. The adjustment grows roughly with the square of maturity.
:::

:::problem
id: der-bermudan-bound
title: Bounds on a Bermudan
difficulty: 2
tags: rates, bermudan swaptions
added: 0.5.0
--- prompt
A Bermudan payer swaption can be exercised annually from year 2 to year 9 into a swap ending at year 10. Which statement is always true?
--- choices
+ It is worth at least the most valuable of the co-terminal European swaptions (2y into 8y, 3y into 7y, …)
- It is worth exactly the sum of the co-terminal European swaptions
- It is worth less than the 2y into 8y European swaption
- It is worth the same as a 10-year swap
--- hint
Holding the Bermudan, you could decide today to exercise only on one particular date and ignore the others. What does that tell you about its value compared with each European swaption?
--- solution
Holding the Bermudan, you could commit today to exercising only on one date, so its value is at least that of each European it contains. The extra value is the switch option, which depends on the model.
:::
