---
id: cds-bootstrap
title: CDS Pricing & Survival Curves
summary: The standardised CDS contract, pricing both legs including accrued premium on default, bootstrapping hazard rates from quoted spreads, upfronts and quoted spreads, and credit risk measures.
minutes: 28
xp: 110
tags: credit, CDS, hazard rates, bootstrapping
added: 0.5.0
---

[Credit Risk Modeling](#/lesson/credit-risk) introduced hazard rates, survival probabilities, the credit triangle and the two legs of a credit default swap. This lesson builds what a credit desk runs every day: a survival curve bootstrapped from market quotes, priced under the market's standard conventions.

## The standard contract

The 2009 "Big Bang" protocol standardised CDS trading so that contracts became fungible and could be cleared:

- **Fixed coupons.** North American single-name contracts pay 100bp (investment grade) or 500bp (high yield) a year. European contracts also use 25bp and 1,000bp. The difference between the fair spread and the coupon is settled as an **upfront** payment.
- **Standard dates.** Premiums are paid quarterly on the 20th of March, June, September and December, accrued on ACT/360. Maturities fall on those dates too.
- **Full first coupon.** The buyer pays a full quarter's premium on the first payment date and receives the accrued portion back at trade settlement, so every contract on a name has identical cash flows.
- **Auctions.** After a credit event (bankruptcy, failure to pay and, for some contracts, restructuring), an industry auction sets one recovery price for all contracts, which then cash-settle.

The **ISDA standard model** turns quotes into upfronts and back: piecewise-constant hazard rates, piecewise-flat forward interest rates and exact integrals for both legs. Everyone uses it, so quotes mean the same thing on every screen.

## Pricing the legs

With survival probabilities $Q(t)$, discount factors $P(t)$, payment dates $t_i$, year fractions $\tau_i$, recovery $R$ and default assumed in the middle of each period ($\hat t_i$):

- **Premium leg**, per unit of spread: the **risky annuity**, or RPV01,
$$\text{RPV01} = \sum_i \tau_i\,P(t_i)\,Q(t_i) + \sum_i \tfrac12\tau_i\,P(\hat t_i)\big(Q(t_{i-1}) - Q(t_i)\big).$$
The second sum is the **accrued premium on default**: the protection buyer pays the premium accrued since the last payment date, about half a period on average.
- **Protection leg:**
$$\text{Prot} = (1 - R)\sum_i P(\hat t_i)\big(Q(t_{i-1}) - Q(t_i)\big).$$
- **Par spread:** $s = \text{Prot}/\text{RPV01}$. With a flat hazard rate $\lambda$, it is close to the credit triangle, $s \approx \lambda(1 - R)$.

The ISDA model replaces the midpoint sums with exact integrals over small intervals; the difference is a fraction of a basis point.

## Bootstrapping the survival curve

Quotes come at standard tenors: 6 months and 1, 2, 3, 4, 5, 7 and 10 years. Bootstrap them exactly like a [yield curve](#/lesson/sofr-curve):

1. Assume the hazard rate is constant between tenors.
2. For the shortest tenor, find the hazard rate that makes the model's par spread equal the quote. The par spread rises with the hazard rate, so bisection or Brent's method is safe.
3. Keep that hazard rate fixed and solve the next interval with the next quote, and so on.

Checks every build should run:

- Every quote reprices to within a fraction of a basis point.
- **Hazard rates stay non-negative.** A negative forward hazard means survival probability *increases* with time: the quotes are inconsistent (often a steeply inverted curve or a stale quote).
- Recovery is an input, not an output. Changing $R$ changes the hazard rates a lot but the upfronts of standard contracts very little, because the curve is recalibrated to the same quotes.

:::exercise
id: cds-hazards
title: Bootstrap hazard rates from CDS spreads
--- prompt
The starter gives `cds_legs(hazards, tenors, T, r, recovery, freq=4)`. It returns `(rpv01, prot)` for a contract maturing at `T`, with quarterly premiums, a flat continuously compounded interest rate `r`, and hazard `hazards[k]` constant between `tenors[k-1]` (or 0) and `tenors[k]`. Write:

- `bootstrap_hazards(tenors, spreads, recovery=0.4, r=0.03)`: the list of piecewise-constant hazard rates that reprice each tenor's par spread (`prot / rpv01 == spread`), solved tenor by tenor. Use bisection on each new hazard rate in $[0, 5]$.
- `upfront(hazards, tenors, T, coupon, recovery=0.4, r=0.03)`: the protection buyer's upfront payment per unit notional for a contract paying `coupon`, `prot - coupon * rpv01` (negative means the buyer receives money).
--- starter
import math

def cds_legs(hazards, tenors, T, r, recovery, freq=4):
    def survival(t):
        total, prev = 0.0, 0.0
        for lam, end in zip(hazards, tenors):
            if t <= prev:
                break
            total += lam * (min(t, end) - prev)
            prev = end
        return math.exp(-total)
    tau = 1.0 / freq
    rpv01 = prot = 0.0
    for i in range(1, int(round(T * freq)) + 1):
        t0, t1 = (i - 1) * tau, i * tau
        q0, q1 = survival(t0), survival(t1)
        mid = 0.5 * (t0 + t1)
        rpv01 += tau * math.exp(-r * t1) * q1 + 0.5 * tau * math.exp(-r * mid) * (q0 - q1)
        prot += (1 - recovery) * math.exp(-r * mid) * (q0 - q1)
    return rpv01, prot

def bootstrap_hazards(tenors, spreads, recovery=0.4, r=0.03):
    return [s / (1 - recovery) for s in spreads]

def upfront(hazards, tenors, T, coupon, recovery=0.4, r=0.03):
    return 0.0
--- solution
import math

def cds_legs(hazards, tenors, T, r, recovery, freq=4):
    def survival(t):
        total, prev = 0.0, 0.0
        for lam, end in zip(hazards, tenors):
            if t <= prev:
                break
            total += lam * (min(t, end) - prev)
            prev = end
        return math.exp(-total)
    tau = 1.0 / freq
    rpv01 = prot = 0.0
    for i in range(1, int(round(T * freq)) + 1):
        t0, t1 = (i - 1) * tau, i * tau
        q0, q1 = survival(t0), survival(t1)
        mid = 0.5 * (t0 + t1)
        rpv01 += tau * math.exp(-r * t1) * q1 + 0.5 * tau * math.exp(-r * mid) * (q0 - q1)
        prot += (1 - recovery) * math.exp(-r * mid) * (q0 - q1)
    return rpv01, prot

def bootstrap_hazards(tenors, spreads, recovery=0.4, r=0.03):
    hazards = []
    for k, (T, s) in enumerate(zip(tenors, spreads)):
        lo, hi = 0.0, 5.0
        for _ in range(100):
            mid = 0.5 * (lo + hi)
            rpv01, prot = cds_legs(hazards + [mid], tenors[:k + 1], T, r, recovery)
            if prot / rpv01 < s:
                lo = mid
            else:
                hi = mid
        hazards.append(0.5 * (lo + hi))
    return hazards

def upfront(hazards, tenors, T, coupon, recovery=0.4, r=0.03):
    rpv01, prot = cds_legs(hazards, tenors, T, r, recovery)
    return prot - coupon * rpv01
--- tests
tenors = [1, 3, 5, 7, 10]
flat = bootstrap_hazards(tenors, [0.01] * 5)
assert max(flat) - min(flat) < 1e-6, f"a flat spread curve gives flat hazard rates, got {flat}"
assert abs(flat[0] - 0.01 / 0.6) / (0.01 / 0.6) < 0.01, f"credit triangle: lambda is about s/(1-R) = 0.0167, got {flat[0]:.5f}"
spreads = [0.006, 0.009, 0.012, 0.0135, 0.015]
h = bootstrap_hazards(tenors, spreads)
for k, (T, s) in enumerate(zip(tenors, spreads)):
    rpv01, prot = cds_legs(h, tenors, T, 0.03, 0.4)
    assert abs(prot / rpv01 - s) < 1e-10, f"the {T}y quote must reprice: {prot / rpv01:.8f} vs {s}"
assert all(b > a for a, b in zip(h, h[1:])), "an upward-sloping spread curve gives rising forward hazard rates"
assert abs(upfront(h, tenors, 5, 0.012)) < 1e-10, "a contract with coupon equal to the par spread costs nothing upfront"
wide = bootstrap_hazards(tenors, [0.02, 0.025, 0.03, 0.031, 0.032])
u = upfront(wide, tenors, 5, 0.01)
rpv01, _ = cds_legs(wide, tenors, 5, 0.03, 0.4)
assert abs(u - (0.03 - 0.01) * rpv01) < 1e-10 and 0.07 < u < 0.1, f"300bp of protection for a 100bp coupon costs about 2% x RPV01 upfront, got {u:.4f}"
lo_r = upfront(bootstrap_hazards(tenors, spreads, recovery=0.25), tenors, 5, 0.01, recovery=0.25)
hi_r = upfront(bootstrap_hazards(tenors, spreads, recovery=0.40), tenors, 5, 0.01, recovery=0.40)
assert abs(lo_r - hi_r) < 0.0005, "recalibrated to the same quotes, the upfront barely depends on recovery"
--- hint
For each tenor, bisect on the new hazard rate: call `cds_legs(hazards + [mid], tenors[:k + 1], T, r, recovery)`, compare `prot / rpv01` with the quote (it rises with the hazard rate), then append the solution. The upfront is `prot - coupon * rpv01` from one call to `cds_legs`.
:::

## Upfronts, quoted spreads and mark-to-market

- **Upfront.** A buyer of protection paying the standard coupon $C$ owes $(s - C) \times \text{RPV01}$ upfront when the fair spread $s$ is above the coupon, and receives it when below.
- **Quoted spread.** High-yield names trade on upfront; investment-grade names are quoted as a spread. The standard conversion uses a **flat** hazard curve: the quoted spread is the flat spread that reproduces the upfront. It is a quoting device, not the par spread of a bootstrapped curve.
- **Mark-to-market.** A position bought at coupon $C$ is worth $(s - C) \times \text{RPV01}$ to the protection buyer when the market spread is $s$, the same structure as a swap's $(S - K) \times$ annuity (Kelliher draws the parallel explicitly).

## Risk measures

- **CS01:** the value change for a 1bp parallel rise in spreads, about $\text{RPV01} \times 0.0001$ per unit notional. Bucketed CS01 bumps one tenor at a time, as with curve deltas.
- **Recovery sensitivity:** small for standard contracts (see the exercise), large for off-market or bespoke structures.
- **Jump to default:** the immediate P&L if the name defaults right now. A protection seller loses $(1 - R)$ of notional, partly offset by the accrued premium and the existing mark-to-market. Credit desks limit jump-to-default per name, because spreads can't warn you about a sudden default.
- **Indices.** CDX and iTraxx indices are equally weighted CDS on 100 or 125 names, traded as one contract. The index trades at a small **basis** to the average of its constituents (its intrinsic value), which arbitrageurs watch.

:::quiz
Q: A 5-year CDS has a par spread of 250bp and trades with the standard 100bp coupon. Its RPV01 is 4.4. What upfront does the protection buyer pay, as a percentage of notional? (1 decimal)
= 100*(0.025-0.01)*4.4 ~ 0.1
E: $(0.025 - 0.01) \times 4.4 = 6.6\%$.

Q: What does the accrued-premium term in the RPV01 represent?
+ The premium accrued since the last payment date, which the buyer still owes when default occurs
- Interest on the upfront payment
- The recovery value of the bond
- The first full coupon
E: On average default happens mid-period, so about half a period of premium is due.

Q: Bootstrapping returns a negative hazard rate between 7 and 10 years. What does that indicate?
+ The quotes are inconsistent: survival probability would rise with time
- The company is becoming safer, which is normal
- Recovery is too low
- Interest rates are negative
E: Check for a stale or wrong quote, or an extreme curve inversion.

Q: With a flat hazard rate of 2% and 40% recovery, what is the approximate par spread, in basis points?
= 120 ~ 3
E: Credit triangle: $s \approx \lambda(1 - R) = 0.02 \times 0.6 = 1.2\%$.

Q: Why do standard CDS contracts pay fixed coupons with an upfront instead of trading at par spreads?
+ Identical cash flows make contracts fungible, so offsetting trades net and can be cleared centrally
- Fixed coupons remove credit risk
- Upfronts are tax-advantaged
- Par spreads can't be computed
E: The 2009 standardisation made CDS much easier to net and clear.
:::
