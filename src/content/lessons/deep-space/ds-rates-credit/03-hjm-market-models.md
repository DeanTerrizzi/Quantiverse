---
id: hjm-market-models
title: HJM & Market Models
summary: Modelling the whole forward curve, the HJM drift condition, and Black's formula for caps and swaptions.
minutes: 26
xp: 85
tags: interest rates, hjm, libor market model, black's formula
---

Short-rate models derive the curve from one number. The **Heath–Jarrow–Morton (HJM)** framework (1992) takes the opposite approach: model the entire forward curve directly, and let no-arbitrage dictate its drift.

## The HJM framework

For each maturity $T$, the instantaneous forward rate evolves as
$$df(t, T) = \alpha(t, T)\,dt + \sigma(t, T)\,dW_t.$$
Today's forward curve $f(0, T)$ is the initial condition, so the model fits the current curve automatically.

## The HJM drift condition

Under the risk-neutral measure, no arbitrage forces
$$\alpha(t, T) = \sigma(t, T)\int_t^T \sigma(t, u)\,du.$$

The drift isn't a free choice: once you specify forward-rate volatilities, the drift is determined. This is the deep lesson of HJM — **in arbitrage-free models, volatility determines drift**.

With constant $\sigma$ this gives the Ho–Lee model; with $\sigma(t, T) = \sigma e^{-a(T-t)}$ it gives Hull–White. Short-rate models are special cases of HJM.

## Market models (LMM)

HJM works with unobservable instantaneous forwards. The **LIBOR Market Model** (Brace–Gatarek–Musiela, Jamshidian, 1997) models the simply compounded forward rates that actual products reference:
$$F_i(t) = \frac{1}{\tau_i}\left(\frac{P(t, T_i)}{P(t, T_{i+1})} - 1\right).$$
Under its own $T_{i+1}$-forward measure, each $F_i$ is a martingale; with lognormal dynamics $dF_i = \sigma_iF_i\,dW^{i+1}$, caplet prices follow Black's formula exactly. Post-LIBOR, the same machinery is applied to forward-looking or backward-looking compounded risk-free rates.

## Black's formula for caplets

A caplet pays $\tau_i\max(F_i(T_i) - K, 0)$ at $T_{i+1}$. Using the $T_{i+1}$-forward measure:
$$\text{Caplet} = \tau_i\,P(0, T_{i+1})\left[F_i(0)N(d_1) - KN(d_2)\right], \qquad d_{1,2} = \frac{\ln(F_i/K) \pm \tfrac12\sigma_i^2T_i}{\sigma_i\sqrt{T_i}}.$$
A **cap** is a strip of caplets; a **floor** is a strip of floorlets.

## Swaptions

A payer swaption gives the right to enter a swap paying fixed $K$. Using the **annuity** $A(t) = \sum\tau_iP(t, T_i)$ as numéraire, the par swap rate $S(t)$ is a martingale, and
$$\text{Payer swaption} = A(0)\left[S(0)N(d_1) - KN(d_2)\right].$$

## Normal (Bachelier) volatility

When rates are near or below zero, lognormal models break (you can't take $\ln$ of a negative rate). Desks now quote **normal volatility** in basis points per year, using Bachelier's model $dF = \sigma_N\,dW$:
$$\text{Caplet} \propto (F - K)N(d) + \sigma_N\sqrt{T}\,\varphi(d), \qquad d = \frac{F - K}{\sigma_N\sqrt T}.$$
Smiles are interpolated with SABR (often in shifted or normal form).

:::callout key Key idea
Each product has a natural numéraire that makes its underlying rate a martingale: the forward bond for caplets, the annuity for swaptions. Choosing it turns complicated pricing problems into Black-style formulas.
:::

:::quiz
Q: In HJM, what determines the risk-neutral drift of forward rates?
+ The forward-rate volatility structure
- The real-world expected change in rates
- Today's short rate only
- Nothing — it is a free parameter
E: The HJM drift condition: $\alpha(t,T) = \sigma(t,T)\int_t^T\sigma(t,u)\,du$.

Q: With constant forward volatility $\sigma = 0.01$, what is the HJM drift $\alpha(0, 5)$?
= 0.01*0.01*5
E: $\alpha = \sigma \int_0^5 \sigma\,du = 0.01 \times 0.05 = 0.0005$.

Q: Under which measure is the forward rate $F_i$ for the period $[T_i, T_{i+1}]$ a martingale?
- The risk-neutral (bank-account) measure
+ The $T_{i+1}$-forward measure
- The $T_i$-forward measure
- The stock measure
E: $F_i$ is a ratio of bond prices with $P(t, T_{i+1})$ in the denominator, so it is a martingale under the measure with that bond as numéraire.

Q: Why have desks moved to normal (Bachelier) volatility quotes for rates?
+ Lognormal models cannot handle zero or negative rates
- Normal models are always more accurate
- Regulators require it
E: Black's formula needs positive rates; Bachelier works for any rate level.

Q: What numéraire makes the par swap rate a martingale?
- The money-market account
- A zero-coupon bond
+ The annuity (PV01) of the swap
E: The swap rate equals floating-leg value divided by the annuity, so it is a martingale under the annuity measure.
:::
