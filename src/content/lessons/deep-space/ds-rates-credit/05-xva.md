---
id: xva
title: Counterparty Risk & XVA
summary: Exposure profiles, CVA and DVA, netting and collateral, wrong-way risk, and the funding and capital adjustments that reshaped derivatives pricing after 2008.
minutes: 28
xp: 90
tags: xva, cva, counterparty risk, collateral, credit
added: 0.2.0
---

Before 2008, many derivatives desks priced trades as if every counterparty would always pay. Then Lehman Brothers defaulted, and banks discovered how much counterparty risk they were holding. The Basel Committee later observed that roughly **two-thirds** of counterparty credit losses during the crisis came from *mark-to-market* losses on the credit quality of counterparties (CVA), not from actual defaults. The result is **XVA**: a family of valuation adjustments that every derivative price now carries.

## Exposure

If your counterparty defaults at time $t$ and the trade is worth $V_t$ to you, you lose the positive part, less whatever you recover:
$$\text{loss} = (1 - R)\max(V_t, 0).$$
Exposure is asymmetric. If the trade is worth $-\$5$m to you, you still owe the full amount to the defaulter's estate.

- **Expected exposure** $EE(t) = E[\max(V_t, 0)]$, a curve over the life of the trade.
- **Potential future exposure** (PFE): a high quantile of exposure (e.g. 97.5%), used for credit limits.
- **Expected positive exposure** (EPE): the time-average of $EE$.

Shapes differ by product. An FX forward's exposure grows like $\sqrt t$ until maturity. A swap's exposure is **hump-shaped**: uncertainty grows over time, but the number of remaining cash flows shrinks.

:::reveal Expected exposure of a forward
If the trade value is $V_t \sim N(0, \sigma^2 t)$, then
$$EE(t) = E[\max(V_t, 0)] = \sigma\sqrt t\,E[\max(Z, 0)] = \frac{\sigma\sqrt t}{\sqrt{2\pi}} \approx 0.4\,\sigma\sqrt t.$$
This is the same $0.4\,\sigma\sqrt t$ that appears in the at-the-money option approximation.
:::

## Credit Valuation Adjustment

CVA is the market value of expected counterparty losses:
$$\text{CVA} = (1 - R)\int_0^T DF(t)\,EE(t)\,dPD(t) \;\approx\; (1 - R)\sum_i DF(t_i)\,EE(t_i)\left[S(t_{i-1}) - S(t_i)\right],$$
where $S(t) = e^{-\lambda t}$ is the counterparty's survival probability. Default intensities come from credit spreads through the **credit triangle**:
$$\lambda \approx \frac{s}{1 - R}.$$
A 120bp spread with 40% recovery implies $\lambda \approx 0.012/0.6 = 2\%$ a year. Quick approximation: CVA $\approx$ EPE $\times$ spread $\times$ duration.

CVA moves every day with credit spreads and market levels. Banks hedge it with credit default swaps and market hedges, and run it as a trading book on a **CVA desk**.

## DVA: your own default

From the counterparty's side, *you* might default. **DVA** is the mirror image of CVA: the value of your own option to default. Including it makes prices symmetric between the two parties. It also means a bank books a gain when its own credit worsens, a famously uncomfortable accounting result.

## Reducing exposure: netting and collateral

- **Netting.** Under an ISDA master agreement, all trades with one counterparty are closed out at their *net* value. A +\$10m trade and a −\$8m trade give \$2m of exposure, not \$10m.
- **Collateral.** A Credit Support Annex (CSA) makes the side that is out of the money post margin. Exposure shrinks to whatever builds up during the **margin period of risk**, the days between the last successful margin call and close-out after a default (often 10 days).
- **Central clearing.** Standardised swaps go through a central counterparty (CCP), which takes initial margin and mutualises losses.

## Wrong-way risk

**Wrong-way risk** means exposure rises exactly when the counterparty is more likely to default. Examples: buying credit protection on a bank from a closely related bank; a currency forward with a company whose fortunes depend on that currency. Independence-based CVA formulas understate it badly, so it needs joint modelling of exposure and credit.

## The rest of the alphabet

- **FVA** (funding): an uncollateralised trade hedged with collateralised trades creates funding costs and benefits.
- **ColVA**: the value of optionality in the collateral agreement, such as which currency or securities can be posted.
- **MVA** (margin): the cost of funding initial margin over the life of a trade.
- **KVA** (capital): the cost of the regulatory capital the trade consumes.

XVA desks manage all of these centrally. Each trade's price includes its *incremental* effect on the bank's portfolio, so the same trade can cost different amounts at different banks.

## How XVA is computed

XVA is a giant Monte Carlo. Simulate all risk factors (rates, FX, credit, equities) on a time grid, revalue **every trade** at every node, often with regression-based "American Monte Carlo", then aggregate by netting set and collateral agreement. Sensitivities across thousands of risk factors come from **AAD** (adjoint algorithmic differentiation), which gives every derivative for a small multiple of the cost of one valuation. XVA platforms are among the most demanding quant-developer projects in banking, and a major source of C++ jobs.

:::exercise
id: cva-discrete
title: Compute CVA from an exposure profile
--- prompt
Write `cva(times, ee, hazard, recovery, r)`, which returns
$(1 - R)\sum_i e^{-r t_i}\,EE(t_i)\,[S(t_{i-1}) - S(t_i)]$ with $S(t) = e^{-\lambda t}$ and $t_0 = 0$. Here `times` holds the grid points $t_1, \dots, t_n$ and `ee` holds the exposures at those points.
--- starter
import numpy as np

def cva(times, ee, hazard, recovery, r=0.0):
    times, ee = np.asarray(times, dtype=float), np.asarray(ee, dtype=float)
    # survival at t_0 = 0, t_1, ..., t_n; default probability in each interval
    pass
--- solution
import numpy as np

def cva(times, ee, hazard, recovery, r=0.0):
    times, ee = np.asarray(times, dtype=float), np.asarray(ee, dtype=float)
    surv = np.exp(-hazard * np.concatenate([[0.0], times]))
    pd = surv[:-1] - surv[1:]
    return (1 - recovery) * np.sum(np.exp(-r * times) * ee * pd)
--- tests
import numpy as np
t = np.linspace(0.25, 5, 20)
v = cva(t, np.full(20, 1e6), 0.02, 0.4)
assert v is not None, "Return the CVA"
assert abs(v - 0.6e6 * (1 - np.exp(-0.1))) < 1e-6, f"Flat exposure: CVA = (1 - R) E (1 - e^(-lambda T)); got {v}"
hump = 1e6 * np.sqrt(t) * (5 - t) / 5
v2 = cva(t, hump, 0.02, 0.4, r=0.03)
manual = 0.6 * sum(np.exp(-0.03 * ti) * e * (np.exp(-0.02 * a) - np.exp(-0.02 * ti)) for a, ti, e in zip(np.concatenate([[0], t[:-1]]), t, hump))
assert abs(v2 - manual) < 1e-6, "Discount each period and weight by its default probability"
assert cva(t, hump, 0.04, 0.4) > cva(t, hump, 0.02, 0.4), "Riskier counterparties mean larger CVA"
--- hint
`surv = np.exp(-hazard * np.concatenate([[0.0], times]))`, then `pd = surv[:-1] - surv[1:]` and sum `exp(-r t) * ee * pd`.
:::

:::quiz
Q: A counterparty's CDS spread is 120bp and recovery is 40%. What hazard rate does the credit triangle imply? (per year, as a decimal)
= 0.02
E: $\lambda \approx s/(1 - R) = 0.012/0.6 = 0.02$.

Q: Expected exposure is a flat \$1m for 5 years, the hazard rate is 2%, recovery is 40% and rates are zero. What is the CVA in dollars?
= 0.6*1000000*(1 - exp(-0.1)) ~ 0.5%
E: $(1 - R)\,E\,(1 - e^{-\lambda T}) = 0.6 \times 10^6 \times (1 - e^{-0.1}) \approx \$57{,}098$.

Q: What does wrong-way risk mean?
+ Exposure tends to rise when the counterparty becomes more likely to default
- The trade was booked with the wrong sign
- Exposure falls when credit worsens
- The collateral is in the wrong currency
E: Correlation between exposure and default makes losses larger than independence-based formulas suggest.

Q: A trade's value is $N(0, \sigma^2 t)$ at time $t$. What is its expected exposure $EE(t)$, approximately?
+ $0.4\,\sigma\sqrt t$
- $\sigma\sqrt t$
- $0$
- $\sigma^2 t$
E: $E[\max(V, 0)] = \sigma\sqrt t/\sqrt{2\pi} \approx 0.4\sigma\sqrt t$.

Q: Why does netting reduce counterparty exposure?
+ Positive and negative trade values with the same counterparty offset at close-out
- It transfers the trades to an exchange
- It removes market risk
- It eliminates the need for collateral
E: Under an ISDA master agreement, the claim on default is the *net* value of all trades.

Q: According to the Basel Committee, roughly what share of counterparty credit losses in the 2008 crisis came from CVA mark-to-market losses rather than actual defaults?
+ About two-thirds
- Under 5%
- About one-tenth
- All of them
E: Credit spreads widened sharply, and the mark-to-market of counterparty risk hit before most defaults happened.
:::
