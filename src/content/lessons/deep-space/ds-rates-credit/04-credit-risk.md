---
id: credit-risk
title: Credit Risk Modeling
summary: Hazard rates, the credit triangle, Merton's structural model, CDS pricing, correlation and CVA.
minutes: 26
xp: 85
tags: credit risk, cds, merton model, cva
---

Credit risk is the risk that a borrower or counterparty fails to pay. Pricing it means modelling **when** default happens and **how much** is lost. Two families of models dominate: reduced-form (default as a random event) and structural (default as an economic outcome).

## Hazard rates and survival

In reduced-form models, default arrives like the first event of a Poisson process with **hazard rate** (default intensity) $\lambda$. The probability of surviving to $t$ is
$$S(t) = e^{-\lambda t}$$
(or $e^{-\int_0^t\lambda_s\,ds}$ with time-varying intensity). The probability of default within one year, given survival so far, is about $\lambda$ for small $\lambda$.

## The credit triangle

If you lose $(1 - R)$ of notional on default (recovery rate $R$, often assumed 40% for senior unsecured debt), a risky bond must pay a spread over the risk-free rate of approximately
$$s \approx \lambda(1 - R).$$
A 5-year spread of 200bp with 40% recovery implies $\lambda \approx 0.02/0.6 \approx 3.3\%$ per year.

## Credit default swaps

A **CDS** is insurance against default. The protection buyer pays a periodic premium (the spread $s$) until default or maturity; the seller pays $(1 - R)$ times notional on default.

- **Premium leg:** $s\sum_i \tau_i\,P(0, T_i)\,S(T_i)$ (plus accrued premium at default).
- **Protection leg:** $(1 - R)\int_0^T P(0, t)\,(-dS(t))$.

The **par spread** equates them; with a flat hazard rate it's approximately $\lambda(1 - R)$ again. Market CDS quotes are inverted to bootstrap hazard-rate curves, just like bootstrapping yield curves.

## Merton's structural model (1974)

A firm's asset value follows GBM, $dV = \mu V\,dt + \sigma_V V\,dW$. Debt is a zero-coupon bond with face $D$ due at $T$. At maturity:

- If $V_T \ge D$: debt is repaid; equity gets $V_T - D$.
- If $V_T < D$: default; debt holders get $V_T$.

So **equity is a call option on the firm's assets** with strike $D$, and risky debt equals risk-free debt minus a put on the assets. The risk-neutral default probability is $N(-d_2)$, and the **distance to default**
$$DD = \frac{\ln(V/D) + (\mu - \tfrac12\sigma_V^2)T}{\sigma_V\sqrt{T}}$$
(under the real-world drift) is the basis of commercial default-probability models (e.g. Moody's KMV approach).

:::callout example Insight from Merton
Equity holders are long volatility: risky projects raise the value of their call option at the expense of debt holders. This **asset substitution** problem is why bond covenants exist.
:::

## Default correlation and the 2008 lesson

Portfolio products (CDOs) depend on **joint** default. The industry-standard **Gaussian copula** linked individual default times through correlated normals with a single correlation parameter. It badly underestimated the probability of many defaults at once — defaults cluster in recessions more than a Gaussian dependence allows — and mispriced senior tranches before the 2007–2008 crisis. Lesson: dependence models need tail dependence and stress testing.

## Counterparty risk and CVA

Derivatives exposure to a counterparty can default too. **Credit valuation adjustment** prices it:
$$\text{CVA} \approx (1 - R)\int_0^T P(0, t)\,\text{EE}(t)\,dPD(t),$$
where $\text{EE}(t)$ is the expected positive exposure (usually computed by Monte Carlo). Banks run large "XVA" desks managing CVA and related adjustments for funding (FVA), capital (KVA) and margin (MVA).

:::quiz
Q: A hazard rate of 2% per year is constant. What is the 5-year survival probability? (4 decimals)
= e^-0.1 ~ 0.0001
E: $S(5) = e^{-0.02 \times 5} = e^{-0.1} \approx 0.9048$.

Q: A CDS spread is 150bp and recovery is 40%. What hazard rate does the credit triangle imply (in %)?
= 0.015/0.6*100 ~ 0.01
E: $\lambda \approx s/(1 - R) = 0.015/0.6 = 2.5\%$.

Q: In Merton's model, equity is equivalent to…
+ A call option on the firm's assets with strike equal to the debt's face value
- A put option on the firm's assets
- A forward contract on the debt
- A risk-free bond
E: Equity holders receive $\max(V_T - D, 0)$.

Q: What major flaw did the Gaussian copula exhibit before 2008?
+ It underestimated the likelihood of many defaults occurring together
- It overestimated individual default probabilities
- It could not be computed quickly
- It ignored recovery rates entirely
E: Gaussian dependence has no tail dependence, so joint extreme defaults looked far too unlikely.

Q: Expected loss on a \$10 million loan with 1-year default probability 3% and recovery 40%? (dollars)
= 10000000*0.03*0.6 ~ 0
E: $EL = \text{EAD} \times PD \times LGD = 10{,}000{,}000 \times 0.03 \times 0.6 = 180{,}000$.
:::
