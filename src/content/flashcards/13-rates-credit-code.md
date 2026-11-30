---
id: rates-credit-code
title: Rates & Credit in Code
description: SOFR curves, normal-vol options, Bermudans by Monte Carlo, CDS survival curves and cross-currency swaps, as a desk builds them.
icon: ChartSpline
---

Q: What is SOFR?
A: The Secured Overnight Financing Rate: the volume-weighted median rate of overnight Treasury repo, published by the New York Fed each business day for the previous day. Term rates come from compounding it in arrears.

Q: USD SOFR OIS conventions
A: Fixed vs. compounded SOFR, annual payments on both legs, ACT/360, a two-day payment lag and T+2 settlement.

Q: Value of a compounded SOFR leg over [Tₛ, Tₑ] on a single curve
A: P(0, Tₛ) − P(0, Tₑ): compounding the daily rates telescopes the daily discount factors.

Q: Par condition for an annual OIS
A: S·Σ τᵢ P(0, Tᵢ) = 1 − P(0, Tₙ). The sum is the annuity (PV01).

Q: Why does bootstrapping need a root finder?
A: Quotes skip maturities, so coupon dates between pillars depend on the interpolation and on the unknown next pillar. Solve one unknown per instrument (bisection, Newton, Brent).

Q: Which interpolation gives flat forwards, and which is non-local?
A: Linear in log discount factors gives piecewise-flat forwards (local). A cubic spline on zero rates is smooth but spreads a bump along the whole curve.

Q: Meeting dates and turns
A: Put curve nodes at central-bank meetings with flat forwards between them, and add explicit jumps for month-, quarter- and year-end funding spikes.

Q: Futures convexity adjustment (Ho–Lee approximation)
A: forward ≈ futures rate − ½σ²T₁T₂. Daily margining favours the short futures holder, so futures rates sit above forwards.

Q: Bachelier call and put (undiscounted)
A: C = (F − K)Φ(d) + sφ(d), P = (K − F)Φ(−d) + sφ(d), with s = σ√T and d = (F − K)/s. C − P = F − K.

Q: Normal vs. Black vol near the money
A: σ_N ≈ σ_B·F. A 20% Black vol on a 4% forward is about 80bp normal.

Q: At-the-money Bachelier price
A: σ√T/√(2π) ≈ 0.4σ√T (undiscounted). An ATM straddle costs about 0.8·A·σ√T for a swaption.

Q: Caplet on compounded SOFR: effective variance
A: σ²(Tₛ + (Tₑ − Tₛ)/3), with volatility fading linearly through the accrual period, because the rate is only known at the end.

Q: Payer minus receiver swaption
A: A(0)·(S − K): a forward-starting swap paying K.

Q: Implied normal vol: two practical tips
A: Price is increasing in volatility, so bracketing works. Deep in the money, invert the out-of-the-money option via parity instead.

Q: Lower bound for a Bermudan swaption
A: The most valuable co-terminal European. The excess is the switch option.

Q: Hull–White bond price in the x–y form
A: P(t,T) = P(0,T)/P(0,t)·exp(−B·x − ½B²y), with B = (1 − e^{−a(T−t)})/a and y(t) = σ²(1 − e^{−2at})/(2a).

Q: Biases in Longstaff–Schwartz
A: Pricing on the training paths is biased high; pricing on fresh paths with the learned rule is biased low. A dual upper bound brackets the true price.

Q: Which Hull–White parameter drives Bermudan model risk?
A: Mean reversion: European prices barely pin it down, yet it sets how correlated rates are across exercise dates.

Q: Standard CDS coupons and dates
A: 100bp or 500bp in North America (also 25bp and 1,000bp in Europe), paid quarterly on 20 Mar/Jun/Sep/Dec, ACT/360, with an upfront for the difference from the fair spread.

Q: RPV01 (risky annuity)
A: Σ τᵢ P(tᵢ)Q(tᵢ) plus accrued premium on default ≈ Σ ½τᵢ P(t̂ᵢ)(Q(tᵢ₋₁) − Q(tᵢ)).

Q: Protection leg and par spread
A: Prot = (1 − R)Σ P(t̂ᵢ)(Q(tᵢ₋₁) − Q(tᵢ)); par spread = Prot / RPV01 ≈ λ(1 − R).

Q: A negative bootstrapped hazard rate means…
A: Inconsistent quotes: survival would increase with time. Check for stale quotes or an extreme inversion.

Q: CDS mark-to-market and CS01
A: Protection buyer's value = (s − C)·RPV01. CS01 ≈ RPV01 × 1bp per unit notional.

Q: Constant vs. mark-to-market cross-currency swaps
A: Constant-notional swaps re-exchange notionals at the original rate (large FX exposure). MTM swaps reset the dollar notional to spot each period and pay the difference.

Q: Why has the EUR/USD basis been negative?
A: Synthetic dollar borrowing costs more than direct borrowing; the arbitrage needs costly bank balance sheet, and dollar demand stays high.

Q: FX forward from collateral-consistent curves
A: F(T) = X₀·P_for(T)/P_dom(T), with the foreign curve adjusted for the cross-currency basis and the collateral currency.
