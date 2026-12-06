---
id: credit-risk
title: Credit Risk Modeling
summary: Hazard rates, the credit triangle, Merton's structural model, CDS pricing, correlation and CVA.
minutes: 38
xp: 85
tags: credit risk, cds, merton model, cva
requires: yield-curves, jumps-levy
---

**Credit risk** is the risk that a borrower or counterparty fails to pay: it **defaults**. Pricing it means modelling *when* default happens and *how much* is lost. Two families of models dominate: **reduced-form** models, which treat default as a random event that strikes without warning, and **structural** models, which treat it as the economic outcome of a firm's assets falling below its debts.

## The vocabulary of loss

Three numbers describe a credit loss:

- **Exposure at default** (EAD): how much is owed when default happens.
- **Probability of default** (PD): how likely default is over a period.
- **Loss given default** (LGD): the fraction of the exposure lost, $1 - R$, where the **recovery rate** $R$ is the fraction eventually recovered.

Their product is the **expected loss**: $EL = \text{EAD} \times PD \times LGD$. For example, a \$5 million loan with a one-year default probability of 1.5% and 30% recovery has an expected loss of $5{,}000{,}000 \times 0.015 \times 0.7 = 52{,}500$ dollars.

## Hazard rates and survival

In reduced-form models, default arrives like the first event of a Poisson process ([Jumps & Lévy Processes](#/lesson/jumps-levy)) with **hazard rate**, or **default intensity**, $\lambda$: the rate of default per year for a firm that has survived so far. The probability of surviving to time $t$ is

$$S(t) = e^{-\lambda t}$$

or $e^{-\int_0^t\lambda_s\,ds}$ when the intensity changes over time. For example, with $\lambda = 3\%$, the ten-year survival probability is $e^{-0.3} \approx 74.1\%$. For small $\lambda$, the probability of default within the next year, given survival so far, is about $\lambda$: here $1 - e^{-0.03} \approx 2.96\%$.

## The credit triangle

Suppose you lose a fraction $(1 - R)$ of the notional on default, with the recovery rate $R$ often assumed to be 40% for **senior unsecured** debt (debt that's first in line among unsecured creditors, but backed by no specific assets). Each year, default strikes with probability about $\lambda$ and costs $(1 - R)$, so a risky bond must pay a **spread** over the risk-free rate of about

$$s \approx \lambda(1 - R)$$

:::symbols
**In words:** the extra yield a lender demands is the default rate times the fraction lost in a default.
$s$ — the credit spread, per year
$\lambda$ — the hazard rate
$R$ — the recovery rate
:::

These three quantities form the **credit triangle**: know two and you know the third. A five-year spread of 200bp with 40% recovery implies $\lambda \approx 0.02/0.6 \approx 3.3\%$ a year, and so a five-year default probability of $1 - e^{-0.0333 \times 5} \approx 15.4\%$.

## Credit default swaps

A **credit default swap** (CDS) is insurance against default. The protection buyer pays a periodic premium, the spread $s$, until default or maturity. The protection seller pays $(1 - R)$ times the notional if default happens.

- **Premium leg:** $s\sum_i \tau_i\,P(0, T_i)\,S(T_i)$, plus the premium accrued between the last payment date and default.
- **Protection leg:** $(1 - R)\int_0^T P(0, t)\,(-dS(t))$.

:::symbols
**In words:** the buyer's payments count only if the firm is still alive to receive them, and the seller's payout is weighted by the chance of default in each small interval.
$P(0, T_i)$ — the risk-free discount factor
$S(T_i)$ — the survival probability to each payment date
$-dS(t)$ — the probability of default in the small interval around $t$
:::

The **par spread** makes the two legs equal; with a flat hazard rate it's approximately $\lambda(1 - R)$ again. Market CDS quotes are inverted to bootstrap hazard-rate curves, just as yield curves are bootstrapped from bond and swap quotes ([CDS Pricing & Survival Curves](#/lesson/cds-bootstrap)). Since 2009, most CDS trade with a standard coupon, such as 100bp or 500bp, plus an **upfront** payment that makes up the difference from the par spread.

## Merton's structural model (1974)

Merton treated a firm's total assets, worth $V$, as following GBM: $dV = \mu V\,dt + \sigma_V V\,dW$. Its debt is a single zero-coupon bond with face value $D$ due at $T$. At maturity:

- If $V_T \ge D$: the debt is repaid, and equity holders get $V_T - D$.
- If $V_T < D$: the firm defaults, and debt holders get $V_T$.

So **equity is a call option on the firm's assets** with strike $D$ ([The Black–Scholes Formula](#/lesson/black-scholes-formula)), and risky debt equals risk-free debt minus a put on the assets. The risk-neutral default probability is $N(-d_2)$. Under the real-world drift $\mu$, the same quantity is called the **distance to default**:

$$DD = \frac{\ln(V/D) + (\mu - \tfrac12\sigma_V^2)T}{\sigma_V\sqrt{T}}$$

:::symbols
**In words:** how many standard deviations the firm's assets are above its debt, measured at the debt's maturity.
$V, D$ — the value of the firm's assets and the face value of its debt
$\mu$ — the assets' real-world expected growth rate
$\sigma_V$ — the volatility of the assets, not of the shares
:::

The distance to default is the basis of commercial default-probability models, such as Moody's KMV approach, with real-world default probability $N(-DD)$. For example, a firm with assets of 150, one-year debt of 100, asset volatility 20% and asset growth 7% has $DD \approx 2.28$: a default probability of about 1.1%.

Asset values and their volatility can't be observed directly. In practice they're inferred from the share price and its volatility, by solving the two Merton equations for equity's value and volatility together.

:::callout example Insight from Merton
Equity holders are long volatility: risky projects raise the value of their call option at the expense of debt holders. This **asset substitution** problem is why bond covenants exist.
:::

## Default correlation and the 2008 lesson

Portfolio products, such as **collateralised debt obligations** (CDOs), split the losses on a pool of loans into **tranches**: junior tranches absorb the first losses, senior tranches only lose after many defaults. Their prices depend on **joint** default: how likely many borrowers are to default together.

The industry-standard **Gaussian copula** (Li, 2000) linked individual default times through correlated normal variables with a single correlation parameter. It badly underestimated the probability of many defaults at once, because defaults cluster in recessions more than a Gaussian dependence allows, and it mispriced senior tranches before the 2007–2008 crisis. Gaussian dependence has no **tail dependence**: extreme events in different variables are almost independent. The lesson: dependence models need tail dependence, and stress testing.

## Counterparty risk and CVA

A derivatives counterparty can default too, owing you whatever the trade is worth at the time. The **credit valuation adjustment** (CVA) prices that risk:

$$\text{CVA} \approx (1 - R)\int_0^T P(0, t)\,\text{EE}(t)\,dPD(t)$$

:::symbols
**In words:** CVA adds up, over time, the loss fraction times the discounted average amount you'd be owed times the chance the counterparty defaults then.
$\text{EE}(t)$ — the **expected positive exposure**: the average of the trade's value to you at time $t$ when it's positive, usually computed by Monte Carlo
$dPD(t)$ — the probability that the counterparty defaults in the small interval around $t$
:::

For example, with a flat expected exposure of \$1 million, a hazard rate of 1.5% for four years, 40% recovery and no discounting, CVA is about $0.6 \times 1{,}000{,}000 \times (1 - e^{-0.06}) \approx 34{,}900$ dollars. Banks run large **XVA** desks that manage CVA and related adjustments for funding (FVA), capital (KVA) and margin (MVA) ([Counterparty Risk & XVA](#/lesson/xva)).

:::reveal Going deeper: first passage, doubly stochastic defaults and the Vasicek portfolio model
- **Spreads that vanish.** In Merton's model, assets diffuse continuously, so a healthy firm can't default soon, and short-maturity spreads go to zero: the example firm's one-year spread is only about 11bp. Observed short spreads are much higher. **First-passage** models (Black and Cox, 1976) default the moment assets hit a barrier, and adding jumps to assets brings short spreads up to realistic levels.
- **Doubly stochastic defaults.** If the intensity $\lambda_t$ is itself random, for example a CIR process, survival is $\E\big[e^{-\int_0^t\lambda_s\,ds}\big]$: exactly the bond-pricing problem of [Short-Rate Models](#/lesson/short-rate-models), with the same affine formulas. Duffie and Singleton (1999) showed that, under recovery of market value, a risky bond is priced by discounting at $r + \lambda(1 - R)$.
- **The Vasicek portfolio model.** In a large pool where each borrower defaults with probability $p$, and defaults depend on one common factor $M$ with correlation $\rho$, the fraction defaulting given $M$ is $N\!\left(\frac{N^{-1}(p) - \sqrt\rho\,M}{\sqrt{1 - \rho}}\right)$. Taking a 99.9% bad value of $M$ gives the Basel internal-ratings formula for bank capital.
- **Risk-neutral versus real-world.** Default probabilities implied by CDS spreads are typically several times historical default rates: investors demand a premium for bearing default risk, which tends to strike in bad times.
:::

:::callout key Key takeaways
- Expected loss is exposure × probability of default × loss given default, where loss given default is $1 - R$.
- Reduced-form models make default the first jump of a Poisson process with hazard rate $\lambda$; survival is $e^{-\lambda t}$.
- The credit triangle, $s \approx \lambda(1 - R)$, links spreads, hazard rates and recovery. CDS quotes are bootstrapped into hazard-rate curves.
- In Merton's model, equity is a call on the firm's assets and risky debt is risk-free debt minus a put; the distance to default measures credit quality.
- Joint defaults need models with tail dependence: the Gaussian copula's failure helped cause the 2008 crisis. CVA prices counterparty default risk on derivatives.
:::

:::quiz
Q: A hazard rate of 2% per year is constant. What is the 5-year survival probability? (4 decimals)
= e^-0.1 ~ 0.0001
H: With a constant hazard rate $\lambda$, survival to time $T$ is $e^{-\lambda T}$.
E: $S(5) = e^{-0.02 \times 5} = e^{-0.1} \approx 0.9048$.

Q: A CDS spread is 150bp and recovery is 40%. What hazard rate does the credit triangle imply (in %)?
= 0.015/0.6*100 ~ 0.01
H: The credit triangle rearranged: hazard rate ≈ spread ÷ (1 − recovery). Use 150bp = 0.015.
E: $\lambda \approx s/(1 - R) = 0.015/0.6 = 2.5\%$.

Q: In Merton's model, equity is equivalent to…
+ A call option on the firm's assets with strike equal to the debt's face value
- A put option on the firm's assets
- A forward contract on the debt
- A risk-free bond
H: At the debt's maturity, shareholders get whatever is left after paying the debt, or nothing if the firm is worth less than the debt. What option pays $\max(V_T - D, 0)$?
E: Equity holders receive $\max(V_T - D, 0)$.

Q: What major flaw did the Gaussian copula exhibit before 2008?
+ It underestimated the likelihood of many defaults occurring together
- It overestimated individual default probabilities
- It could not be computed quickly
- It ignored recovery rates entirely
H: A normal (Gaussian) dependence structure makes joint extreme events very rare. In 2007–08, did defaults happen one at a time, or together?
E: Gaussian dependence has no tail dependence, so joint extreme defaults looked far too unlikely.

Q: Expected loss on a \$10 million loan with 1-year default probability 3% and recovery 40%? (dollars)
= 10000000*0.03*0.6 ~ 0
H: Expected loss = exposure × probability of default × loss given default, where loss given default = 1 − recovery.
E: $EL = \text{EAD} \times PD \times LGD = 10{,}000{,}000 \times 0.03 \times 0.6 = 180{,}000$.
:::
