---
id: xva
title: Counterparty Risk & XVA
summary: Exposure profiles, CVA and DVA, netting and collateral, wrong-way risk, and the funding and capital adjustments that reshaped derivatives pricing after 2008.
minutes: 40
xp: 90
tags: xva, cva, counterparty risk, collateral, credit
added: 0.2.0
requires: credit-risk, american-lsm
---

Before 2008, many derivatives desks priced trades as if every counterparty would always pay. Then Lehman Brothers defaulted, and banks discovered how much counterparty risk they were holding. The Basel Committee later observed that roughly **two-thirds** of counterparty credit losses during the crisis came not from actual defaults, but from **mark-to-market** losses: the fall in a trade's fair value as its counterparty's credit quality worsened. The result is **XVA**: a family of valuation adjustments that every derivative price now carries.

## Exposure

If your counterparty defaults at time $t$ and the trade is worth $V_t$ to you, you lose the positive part, less whatever you recover:

$$\text{loss} = (1 - R)\max(V_t, 0)$$

Exposure is asymmetric. If the trade is worth −\$5m to you, you still owe the full amount to the defaulter's estate, so its default doesn't help you.

- **Expected exposure** $EE(t) = \E[\max(V_t, 0)]$: the average amount you'd be owed at time $t$, counting negative values as zero. It's a curve over the life of the trade.
- **Potential future exposure** (PFE): a high quantile of exposure, such as the 97.5th percentile, used to set credit limits.
- **Expected positive exposure** (EPE): the time-average of $EE$.

Shapes differ by product. An FX forward's exposure grows like $\sqrt t$ until maturity, because uncertainty about the exchange rate keeps growing. For example, if the forward's value moves with a standard deviation of \$1 million per $\sqrt{\text{year}}$, its expected exposure is about \$0.4 million after one year and \$0.8 million after four. A swap's exposure is **hump-shaped**: uncertainty grows over time, but the number of remaining cash flows shrinks, and the hump typically peaks around a third of the way through the swap's life.

:::reveal Expected exposure of a forward
If the trade value is $V_t \sim N(0, \sigma^2 t)$, then
$$\begin{aligned} EE(t) &= E[\max(V_t, 0)] = \sigma\sqrt t\,E[\max(Z, 0)] \\[4pt] &= \frac{\sigma\sqrt t}{\sqrt{2\pi}} \approx 0.4\,\sigma\sqrt t. \end{aligned}$$
This is the same $0.4\,\sigma\sqrt t$ that appears in the at-the-money option approximation.
:::

## Credit Valuation Adjustment

CVA is the market value of expected counterparty losses ([Credit Risk Modeling](#/lesson/credit-risk)):

$$\begin{aligned} \text{CVA} &= (1 - R)\int_0^T DF(t)\,EE(t)\,dPD(t) \\ &\approx (1 - R)\sum_i DF(t_i)\,EE(t_i)\left[S(t_{i-1}) - S(t_i)\right] \end{aligned}$$

:::symbols
**In words:** for each period, multiply the discounted expected exposure by the chance the counterparty defaults in that period, add up, and scale by the fraction lost.
$DF(t)$ — the risk-free discount factor to time $t$
$S(t) = e^{-\lambda t}$ — the counterparty's survival probability
$S(t_{i-1}) - S(t_i)$ — the probability of default between $t_{i-1}$ and $t_i$
:::

Default intensities come from credit spreads through the **credit triangle**, $\lambda \approx s/(1 - R)$. For example, a 90bp spread with 40% recovery implies $\lambda \approx 0.009/0.6 = 1.5\%$ a year.

A quick approximation is CVA ≈ EPE × spread × duration, where the duration is that of the trade's remaining life. For example, a trade with an EPE of \$2 million, against a counterparty whose spread is 100bp, with a duration of 4.5 years, has a CVA of about $2{,}000{,}000 \times 0.01 \times 4.5 = 90{,}000$ dollars.

CVA moves every day with credit spreads and market levels. Banks hedge it with credit default swaps and market hedges, and run it as a trading book on a **CVA desk**.

## DVA: your own default

From the counterparty's side, *you* might default. **DVA** (debit valuation adjustment) is the mirror image of CVA: the value of your own option to default on what you owe. Including it makes prices symmetric between the two parties. It also means a bank books a gain when its own credit worsens, a famously uncomfortable accounting result, which is why regulators strip DVA gains out of bank capital.

## Reducing exposure: netting and collateral

- **Netting.** Under an **ISDA master agreement**, the standard legal contract for derivatives between two parties, all trades with one counterparty are closed out at their *net* value. A +\$10m trade and a −\$8m trade give \$2m of exposure, not \$10m.
- **Collateral.** A **Credit Support Annex** (CSA) to the master agreement makes the side that is out of the money post **variation margin**, cash or securities matching the trade's value. Exposure shrinks to whatever builds up during the **margin period of risk**: the days between the last successful margin call and the close-out after a default, often 10 business days. In the FX forward above, a 10-day margin period cuts the expected exposure to about $0.4 \times 1{,}000{,}000 \times \sqrt{10/252} \approx 79{,}500$ dollars, a tenth of the four-year uncollateralised figure.
- **Central clearing.** Standardised swaps go through a **central counterparty** (CCP), which stands between the two sides, collects **initial margin** (extra collateral against the margin period of risk) and shares any losses beyond it among its members.

## Wrong-way risk

**Wrong-way risk** means exposure rises exactly when the counterparty is more likely to default. Examples: buying credit protection on a bank from a closely related bank; a currency forward with a company whose fortunes depend on that currency. Independence-based CVA formulas understate it badly, so it needs joint modelling of exposure and credit. The opposite, **right-way risk**, where exposure falls as default becomes more likely, reduces CVA.

## The rest of the alphabet

- **FVA** (funding): an uncollateralised trade hedged with collateralised trades creates funding costs and benefits. For example, funding an average of \$5 million of uncollateralised value for three years at a funding spread of 50bp costs about $5{,}000{,}000 \times 0.005 \times 3 = 75{,}000$ dollars.
- **ColVA**: the value of optionality in the collateral agreement, such as which currency or securities can be posted.
- **MVA** (margin): the cost of funding initial margin over the life of a trade.
- **KVA** (capital): the cost of the regulatory capital the trade consumes. Holding \$400,000 of capital for five years at a 10% cost of capital adds roughly \$200,000.

XVA desks manage all of these centrally. Each trade's price includes its *incremental* effect on the bank's portfolio, so the same trade can cost different amounts at different banks.

## How XVA is computed

XVA is a giant Monte Carlo. Simulate all risk factors (rates, FX, credit, equities) on a time grid, revalue **every trade** at every node, often with regression-based "American Monte Carlo" ([American Options & Longstaff–Schwartz](#/lesson/american-lsm)), then aggregate by netting set and collateral agreement. Sensitivities across thousands of risk factors come from **AAD** (adjoint algorithmic differentiation), which runs the calculation backwards to get every derivative for a small multiple of the cost of one valuation. XVA platforms are among the most demanding quant-developer projects in banking, and a major source of C++ jobs.

Now compute CVA from an exposure profile yourself:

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

:::reveal Going deeper: nonlinear pricing, the FVA debate and regulatory capital
- **XVA is nonlinear.** With different rates for borrowing and lending, and default of either party, the value of a portfolio no longer satisfies a linear PDE. It becomes a **backward SDE** ([Feynman–Kac & the Black–Scholes PDE](#/lesson/feynman-kac)). Burgard and Kjaer (2011) derived the PDEs for a derivative with funding costs and bilateral default, which split into CVA, DVA and funding terms.
- **The FVA debate.** Hull and White (2012) argued that FVA shouldn't affect prices, since funding costs are a corporate-finance matter. Practitioners countered that a bank's funding spread is a real cost of doing an uncollateralised trade. Most banks now book FVA, but the theory remains contested.
- **CVA capital.** Basel III added capital for the volatility of CVA itself, now calculated with the standardised SA-CVA or basic BA-CVA approaches, while the standardised approach for counterparty credit risk (SA-CCR) sets exposure at default for default capital.
- **Initial margin.** For uncleared trades, ISDA's **SIMM** model sets initial margin from risk sensitivities. Computing MVA means forecasting future initial margin along every simulated path, which is only practical with AAD or regression approximations.
:::

:::callout key Key takeaways
- Exposure is the positive part of a trade's value: $EE(t) = \E[\max(V_t, 0)]$. Forwards' exposure grows like $0.4\,\sigma\sqrt t$; swaps' exposure is hump-shaped.
- CVA is the discounted expected loss from counterparty default: loss fraction × expected exposure × default probability, summed over time. Hazard rates come from spreads through the credit triangle.
- DVA is the mirror image for your own default; netting, collateral and central clearing shrink exposure dramatically.
- Wrong-way risk, where exposure and default go together, makes independence-based CVA too small.
- FVA, ColVA, MVA and KVA price funding, collateral options, initial margin and capital; all are computed by large Monte Carlo simulations with AAD for sensitivities.
:::

:::quiz
Q: A counterparty's CDS spread is 120bp and recovery is 40%. What hazard rate does the credit triangle imply? (per year, as a decimal)
= 0.02
H: The credit triangle rearranged: $\lambda \approx s/(1 - R)$, with $s = 0.012$.
E: $\lambda \approx s/(1 - R) = 0.012/0.6 = 0.02$.

Q: Expected exposure is a flat \$1m for 5 years, the hazard rate is 2%, recovery is 40% and rates are zero. What is the CVA in dollars?
= 0.6*1000000*(1 - exp(-0.1)) ~ 0.5%
H: With flat exposure and zero rates, CVA = (1 − R) × exposure × probability of default within 5 years, and that probability is $1 - e^{-\lambda T}$.
E: $(1 - R)\,E\,(1 - e^{-\lambda T}) = 0.6 \times 10^6 \times (1 - e^{-0.1}) \approx 57{,}098$ dollars.

Q: What does wrong-way risk mean?
+ Exposure tends to rise when the counterparty becomes more likely to default
- The trade was booked with the wrong sign
- Exposure falls when credit worsens
- The collateral is in the wrong currency
H: \"Wrong way\" means two bad things go together. Which two quantities move together in the wrong direction?
E: Correlation between exposure and default makes losses larger than independence-based formulas suggest.

Q: A trade's value is $N(0, \sigma^2 t)$ at time $t$. What is its expected exposure $EE(t)$, approximately?
+ $0.4\,\sigma\sqrt t$
- $\sigma\sqrt t$
- $0$
- $\sigma^2 t$
H: Exposure counts only positive values: $E[\max(V, 0)]$. For a normal with mean 0 and standard deviation $s$, that is $s/\sqrt{2\pi} \approx 0.4\,s$.
E: $E[\max(V, 0)] = \sigma\sqrt t/\sqrt{2\pi} \approx 0.4\sigma\sqrt t$.

Q: Why does netting reduce counterparty exposure?
+ Positive and negative trade values with the same counterparty offset at close-out
- It transfers the trades to an exchange
- It removes market risk
- It eliminates the need for collateral
H: Under a master agreement, all trades with one counterparty are settled as a single amount on default. What happens to trades that are worth something to you and trades where you owe them?
E: Under an ISDA master agreement, the claim on default is the *net* value of all trades.

Q: According to the Basel Committee, roughly what share of counterparty credit losses in the 2008 crisis came from CVA mark-to-market losses rather than actual defaults?
+ About two-thirds
- Under 5%
- About one-tenth
- All of them
H: In 2008, credit spreads widened long before most counterparties actually failed. Losses from re-valuing counterparty risk hit first. Were they a small or a large share of the total?
E: Credit spreads widened sharply, and the mark-to-market of counterparty risk hit before most defaults happened.
:::
