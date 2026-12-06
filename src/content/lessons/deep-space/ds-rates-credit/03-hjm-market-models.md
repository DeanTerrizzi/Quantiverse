---
id: hjm-market-models
title: HJM & Market Models
summary: Modelling the whole forward curve, the HJM drift condition, and Black's formula for caps and swaptions.
minutes: 38
xp: 85
tags: interest rates, hjm, libor market model, black's formula
requires: short-rate-models, girsanov
---

Short-rate models derive the whole curve from one number. The **Heath–Jarrow–Morton (HJM)** framework (1992) takes the opposite approach: model the entire forward curve directly, and let no-arbitrage dictate how it drifts.

This lesson builds HJM and its famous drift condition, then the **market models** that work with the rates real products pay, and the Black-style formulas that price caps, floors and swaptions.

## The HJM framework

For each maturity $T$, the instantaneous forward rate $f(t, T)$ ([Yield Curves, Duration & Convexity](#/lesson/yield-curves)) evolves as

$$df(t, T) = \alpha(t, T)\,dt + \sigma(t, T)\,dW_t$$

:::symbols
**In words:** every point on the forward curve moves with its own drift and its own sensitivity to the same random shocks.
$f(t, T)$ — the forward rate at time $t$ for an instant of borrowing at time $T$
$\alpha(t, T)$ — that forward's drift
$\sigma(t, T)$ — that forward's volatility, which can differ by maturity
:::

That's one equation for every maturity: infinitely many, all driven by the same Brownian motion (or by several, in multi-factor versions). Today's forward curve $f(0, T)$ is the starting point, so the model fits the current curve automatically.

## The HJM drift condition

Under the risk-neutral measure, no arbitrage forces

$$\alpha(t, T) = \sigma(t, T)\int_t^T \sigma(t, u)\,du$$

:::symbols
**In words:** a forward's drift equals its own volatility times the total volatility of all forwards between now and its maturity.
$\int_t^T \sigma(t, u)\,du$ — the volatility of the log-price of the zero-coupon bond maturing at $T$
:::

The drift isn't a free choice: once you specify the forward-rate volatilities, the drift is determined. This is the deep lesson of HJM: **in arbitrage-free models, volatility determines drift**. It comes from requiring every discounted bond price to be a martingale; the derivation is in the reveal at the end.

For example, with a constant volatility of $\sigma = 0.012$ (1.2 percentage points a year), the ten-year forward drifts at $\alpha = 0.012 \times 0.012 \times 10 = 0.00144$, about 14bp a year. The drift grows with maturity: it's a convexity correction, and long bonds have the most convexity.

With constant $\sigma$, HJM gives the Ho–Lee model; with $\sigma(t, T) = \sigma e^{-a(T-t)}$, it gives Hull–White ([Short-Rate Models](#/lesson/short-rate-models)). Short-rate models are special cases of HJM.

## Market models (LMM)

HJM works with instantaneous forward rates, which nobody trades. The **LIBOR Market Model** (Brace, Gatarek and Musiela, and Jamshidian, 1997) models the simply compounded forward rates that real products reference. For the period from $T_i$ to $T_{i+1}$, with accrual fraction $\tau_i$,

$$F_i(t) = \frac{1}{\tau_i}\left(\frac{P(t, T_i)}{P(t, T_{i+1})} - 1\right)$$

:::symbols
**In words:** the forward rate is the simple interest rate that turns \$1 at $T_i$ into the right amount at $T_{i+1}$, given today's bond prices.
$P(t, T_i), P(t, T_{i+1})$ — today's prices of zero-coupon bonds maturing at the start and the end of the period
$\tau_i$ — the period's length in years
:::

For example, with $P(0, 1) = 0.97$ and $P(0, 1.5) = 0.955$, the six-month forward rate starting in a year is $(0.97/0.955 - 1)/0.5 \approx 3.14\%$.

Under its own **$T_{i+1}$-forward measure**, the one that uses the bond $P(t, T_{i+1})$ as numéraire, each $F_i$ is a martingale. The reason: $\tau_iF_iP(t, T_{i+1}) = P(t, T_i) - P(t, T_{i+1})$ is the price of a traded portfolio, and a traded price divided by the numéraire is a martingale ([Girsanov & Martingale Pricing](#/lesson/girsanov)). With lognormal dynamics, $dF_i = \sigma_iF_i\,dW^{i+1}$, caplet prices follow Black's formula exactly.

LIBOR is gone, but the same machinery is applied to compounded risk-free rates such as SOFR, both forward-looking and backward-looking ones.

## Black's formula for caplets

A **caplet** is a call option on a forward rate: it pays $\tau_i\max(F_i(T_i) - K, 0)$ at $T_{i+1}$, protecting a floating-rate borrower against the rate for one period rising above $K$. Using the $T_{i+1}$-forward measure,

$$\begin{aligned} \text{Caplet} &= \tau_i\,P(0, T_{i+1})\left[F_i(0)N(d_1) - KN(d_2)\right], \\[4pt] d_{1,2} &= \frac{\ln(F_i/K) \pm \tfrac12\sigma_i^2T_i}{\sigma_i\sqrt{T_i}} \end{aligned}$$

It's the Black–Scholes formula with the forward rate as the underlying, discounted from the payment date.

For example, take a six-month caplet fixing in one year, with forward rate 4%, strike 4.5%, lognormal volatility 20% and $P(0, 1.5) = 0.94$. Then $d_1 \approx -0.489$ and $d_2 \approx -0.689$, and on a notional of \$10 million the caplet is worth about \$6,830.

A **cap** is a strip of caplets covering consecutive periods; a **floor** is a strip of **floorlets**, the matching puts, which protect a lender against rates falling.

## Swaptions

A **payer swaption** gives the right, at expiry $T$, to enter a swap paying the fixed rate $K$; a **receiver swaption** gives the right to receive it. Using the **annuity** $A(t) = \sum\tau_iP(t, T_i)$ of the underlying swap as numéraire, the par swap rate $S(t)$ is a martingale, and

$$\text{Payer swaption} = A(0)\left[S(0)N(d_1) - KN(d_2)\right]$$

with $d_{1,2}$ as for the caplet, using $S(0)$ and the swap rate's volatility.

## Normal (Bachelier) volatility

When rates are near or below zero, lognormal models break: you can't take the logarithm of a negative rate. Desks now quote **normal volatility**, in basis points per year, using Bachelier's model $dF = \sigma_N\,dW$, in which the rate moves by amounts that don't depend on its level:

$$\begin{aligned} \text{Caplet} &= \tau_i\,P(0, T_{i+1})\left[(F - K)N(d) + \sigma_N\sqrt{T}\,\varphi(d)\right], \\[4pt] d &= \frac{F - K}{\sigma_N\sqrt T} \end{aligned}$$

:::symbols
**In words:** the caplet is worth its expected payoff when the rate at fixing is normally distributed around today's forward.
$\sigma_N$ — the normal volatility, in rate units per $\sqrt{\text{year}}$: 100bp means a standard deviation of 1 percentage point over a year
$\varphi(d)$ — the standard normal density, $e^{-d^2/2}/\sqrt{2\pi}$
:::

A normal volatility of 100bp a year means typical daily moves of about $100/\sqrt{252} \approx 6.3$bp. At the money, $F = K$, so $d = 0$ and the formula collapses to a handy rule of thumb: the price is about $0.4 \times \sigma_N\sqrt T$ times the annuity. For example, a one-year option on a five-year swap with an annuity of 4.5 and $\sigma_N = 100$bp is worth about $4.5 \times 0.01 \times 0.399 \approx 0.0180$ per unit of notional: about \$180,000 on \$10 million.

Smiles are interpolated with SABR, often in shifted or normal form ([The Volatility Surface & Stochastic Volatility](#/lesson/vol-surface)). [Caps, Floors & Swaptions with Normal Vols](#/lesson/normal-vol-options) builds these pricers in code.

:::callout key Key idea
Each product has a natural numéraire that makes its underlying rate a martingale: the forward bond for caplets, the annuity for swaptions. Choosing it turns complicated pricing problems into Black-style formulas.
:::

:::reveal Going deeper: deriving the drift condition, LMM drifts and post-LIBOR models
- **Deriving the drift condition.** A bond's price is $P(t, T) = \exp\left(-\int_t^T f(t, u)\,du\right)$. Applying Itô's lemma, its return has drift $r_t - \int_t^T \alpha(t, u)\,du + \tfrac12\left(\int_t^T\sigma(t, u)\,du\right)^2$. No arbitrage requires that drift to equal $r_t$ under $\Q$, so $\int_t^T \alpha\,du = \tfrac12\left(\int_t^T \sigma\,du\right)^2$. Differentiating with respect to $T$ gives the condition.
- **Markovian HJM.** A general HJM model depends on the whole history of the curve. Special volatility structures, such as $\sigma(t, T) = \sigma(t)e^{-a(T - t)}$, collapse it to a few state variables (Ritchken and Sankarasubramanian), which makes trees and PDEs possible again.
- **LMM drifts.** Each $F_i$ is driftless only under its own measure. Simulating all of them together, for example under the **spot measure** (rolling over short bonds), adds drifts: $dF_i/F_i = \sigma_i\sum_{j = \beta(t)}^{i}\frac{\tau_j\rho_{ij}\sigma_jF_j}{1 + \tau_jF_j}\,dt + \sigma_i\,dW_i$, where $\beta(t)$ is the next reset date and $\rho_{ij}$ the correlations between forwards.
- **Swaption volatility from caplet volatilities.** A swap rate is roughly a weighted average of forward rates, so **Rebonato's formula** approximates its volatility from the forward volatilities and their correlations. Fitting caps and swaptions together pins down those correlations.
- **After LIBOR.** Lyashenko and Mercurio's **forward market model** (2019) extends LMM to backward-looking compounded rates, whose value keeps changing during the accrual period itself.
:::

:::callout key Key takeaways
- HJM models every forward rate at once, starting from today's curve, so it fits that curve automatically.
- No arbitrage fixes the drift: $\alpha(t, T) = \sigma(t, T)\int_t^T\sigma(t, u)\,du$. Volatility determines drift, and short-rate models are special cases.
- Market models describe the simply compounded forwards that products pay. Each $F_i$ is a martingale under its $T_{i+1}$-forward measure, so caplets follow Black's formula.
- The par swap rate is a martingale under the annuity measure, so swaptions follow Black's formula with the annuity in front.
- Near or below zero rates, desks quote normal (Bachelier) volatility in basis points; at the money, an option is worth about $0.4\,\sigma_N\sqrt T$ times its annuity.
:::

:::quiz
Q: In HJM, what determines the risk-neutral drift of forward rates?
+ The forward-rate volatility structure
- The real-world expected change in rates
- Today's short rate only
- Nothing — it is a free parameter
H: HJM's key result is that under the risk-neutral measure the drift isn't free: no arbitrage fixes it in terms of something else in the model. Which input?
E: The HJM drift condition: $\alpha(t,T) = \sigma(t,T)\int_t^T\sigma(t,u)\,du$.

Q: With constant forward volatility $\sigma = 0.01$, what is the HJM drift $\alpha(0, 5)$?
= 0.01*0.01*5
H: With constant $\sigma$, the HJM drift is $\alpha(0, T) = \sigma \int_0^T \sigma\,du = \sigma^2 T$.
E: $\alpha = \sigma \int_0^5 \sigma\,du = 0.01 \times 0.05 = 0.0005$.

Q: Under which measure is the forward rate $F_i$ for the period $[T_i, T_{i+1}]$ a martingale?
- The risk-neutral (bank-account) measure
+ The $T_{i+1}$-forward measure
- The $T_i$-forward measure
- The stock measure
H: $F_i$ is a ratio of bond prices with $P(t, T_{i+1})$ on the bottom. A price divided by the numéraire is a martingale under that numéraire's measure.
E: $F_i$ is a ratio of bond prices with $P(t, T_{i+1})$ in the denominator, so it is a martingale under the measure with that bond as numéraire.

Q: Why have desks moved to normal (Bachelier) volatility quotes for rates?
+ Lognormal models cannot handle zero or negative rates
- Normal models are always more accurate
- Regulators require it
H: In a lognormal model rates can't reach zero or go below it. What happened to many rates in the 2010s?
E: Black's formula needs positive rates; Bachelier works for any rate level.

Q: What numéraire makes the par swap rate a martingale?
- The money-market account
- A zero-coupon bond
+ The annuity (PV01) of the swap
H: The par swap rate equals the floating leg's value divided by something. Whatever sits in that denominator is the numéraire that makes the ratio a martingale.
E: The swap rate equals floating-leg value divided by the annuity, so it is a martingale under the annuity measure.
:::
