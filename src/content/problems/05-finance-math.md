---
topic: finance-math
---

:::problem
id: continuous-growth
title: Continuous Compounding
difficulty: 1
tags: compounding
answer: 1000*e^0.3
tolerance: 0.01
source: Interview
--- prompt
\$1,000 is invested at 6% per year, compounded continuously, for 5 years. What is it worth? (dollars, 2 decimals)
--- hint
With continuous compounding, money grows to $Pe^{rT}$. Here $rT = 0.06 \times 5$.
--- solution
$1000\,e^{0.06 \times 5} = 1000\,e^{0.3} \approx 1349.86$.
:::

:::problem
id: effective-annual-rate
title: Effective Annual Rate
difficulty: 1
tags: compounding
answer: 100*(1.01^12 - 1)
tolerance: 0.01
source: Interview
--- prompt
A loan charges 12% per year compounded **monthly**. What is the effective annual rate, in %? (2 decimals)
--- hint
12% a year compounded monthly means 1% a month. One dollar grows to $1.01^{12}$ dollars in a year; subtract 1 to get the rate.
--- solution
$(1 + 0.12/12)^{12} - 1 = 1.01^{12} - 1 \approx 12.68\%$.
:::

:::problem
id: up-then-down
title: Up 100%, Down 50%
difficulty: 1
tags: returns, geometric mean
answer: 0
tolerance: 0.0001
source: Interview
--- prompt
An asset rises 100% in year 1 and falls 50% in year 2. What is its **geometric** average annual return (in %)?
--- hint
Follow one dollar through both years: what is it worth after rising 100% and then falling 50%? The geometric average is the steady yearly return that gives the same end result.
--- solution
Wealth goes $1 \to 2 \to 1$, so the compound return is 0% and the geometric average is $\sqrt{2 \times 0.5} - 1 = 0\%$. The arithmetic average, $(100 - 50)/2 = 25\%$, is badly misleading.
:::

:::problem
id: monthly-to-annual-vol
title: Annualising Monthly Volatility
difficulty: 1
tags: volatility
answer: 5*sqrt(12)
tolerance: 0.01
source: Interview
--- prompt
A fund's monthly returns have a standard deviation of 5%. Assuming independent returns, what is its annualised volatility, in %? (2 decimals)
--- hint
For independent returns, variances add over time, so volatility grows with the square root of time. Multiply the monthly figure by $\sqrt{12}$.
--- solution
$5\% \times \sqrt{12} \approx 17.32\%$.
:::

:::problem
id: two-year-bond
title: Pricing a Two-Year Bond
difficulty: 2
tags: bonds, discounting
answer: 6/1.05 + 106/1.05^2
tolerance: 0.01
source: Interview
--- prompt
A 2-year bond with face value 100 pays an annual coupon of 6%. Its yield to maturity is 5% (annual compounding). What is its price? (2 decimals)
--- hint
The bond pays 6 at the end of year 1, and 106 (the last coupon plus the face value) at the end of year 2.
--- hint
Discount each payment at the yield: divide the year-1 cash flow by $1.05$ and the year-2 cash flow by $1.05^2$, then add them.
--- solution
$$P = \frac{6}{1.05} + \frac{106}{1.05^2} = 5.714 + 96.145 = 101.86.$$
It trades above par because its coupon exceeds its yield.
:::

:::problem
id: zero-mod-duration
title: Duration of a Zero
difficulty: 2
tags: bonds, duration
answer: 10/1.05
tolerance: 0.01
source: Interview
--- prompt
A 10-year zero-coupon bond yields 5% with annual compounding. What is its **modified** duration? (2 decimals)
--- hint
A zero-coupon bond makes a single payment at maturity, so its Macaulay duration is just its maturity.
--- hint
Modified duration is Macaulay duration divided by $(1 + y)$.
--- solution
Macaulay duration equals maturity, 10 years. Modified duration $= D_{\text{Mac}}/(1 + y) = 10/1.05 \approx 9.52$.
:::

:::problem
id: gordon-growth
title: Growing Perpetuity
difficulty: 1
tags: valuation, perpetuity
answer: 40
tolerance: 0.001
source: Interview
--- prompt
A stock will pay a dividend of \$2 next year, growing at 3% per year forever. If investors require an 8% return, what is the stock worth?
--- hint
A dividend that grows at a constant rate forever is a growing perpetuity, worth $D_1/(r - g)$.
--- solution
Gordon growth: $P = \frac{D_1}{r - g} = \frac{2}{0.08 - 0.03} = 40$.
:::

:::problem
id: daily-to-annual-sharpe
title: Annualising a Sharpe Ratio
difficulty: 1
tags: sharpe ratio
answer: 0.1*sqrt(252)
tolerance: 0.01
source: Interview
--- prompt
A strategy's daily Sharpe ratio is 0.1. What is its annualised Sharpe ratio (252 trading days)? (2 decimals)
--- hint
Mean return grows in proportion to time, but volatility only with its square root, so the Sharpe ratio grows with $\sqrt{T}$. Multiply by $\sqrt{252}$.
--- solution
Mean scales with $T$ and volatility with $\sqrt T$, so Sharpe scales with $\sqrt T$: $0.1 \times \sqrt{252} \approx 1.59$.
:::

:::problem
id: forward-rate-1y1y
title: The 1-Year Forward Rate
difficulty: 2
tags: yield curve, forward rates
answer: 100*(1.03^2/1.02 - 1)
tolerance: 0.01
source: Interview
--- prompt
The 1-year spot rate is 2% and the 2-year spot rate is 3% (both annual compounding). What is the implied 1-year rate starting in one year, in %? (2 decimals)
--- hint
Investing for 2 years at the 2-year rate must give the same result as investing for 1 year and then rolling over at the forward rate $f$.
--- hint
Solve $1.03^2 = 1.02 \times (1 + f)$ for $f$.
--- solution
No arbitrage: $(1.03)^2 = 1.02 \times (1 + f)$, so $f = \frac{1.0609}{1.02} - 1 \approx 4.01\%$.
:::

:::problem
id: drawdown-recovery
title: Climbing Out of a Drawdown
difficulty: 1
tags: returns, drawdown
answer: 100*(1/0.65 - 1)
tolerance: 0.01
source: Interview
--- prompt
A portfolio falls 35% from its peak. What return (in %) does it need to get back to the peak? (2 decimals)
--- hint
After a 35% fall, each dollar has become 0.65 dollars. What growth $g$ makes $0.65(1 + g) = 1$?
--- solution
$0.65 \times (1 + g) = 1 \Rightarrow g = 1/0.65 - 1 \approx 53.85\%$.
:::

:::problem
id: annuity-payment
title: The Car Loan
difficulty: 2
tags: annuities
answer: 20000*0.005/(1 - 1.005^-48)
tolerance: 0.01
source: Interview
--- prompt
You borrow \$20,000 at 6% per year (0.5% per month), repaid with 48 equal monthly payments. What is the monthly payment? (2 decimals)
--- hint
The amount borrowed equals the present value of the 48 payments, discounted at 0.5% a month.
--- hint
The present value of $n$ equal payments $C$ is $C\,\frac{1 - (1 + r)^{-n}}{r}$. Set it equal to 20,000 and solve for $C$.
--- solution
$$C = \frac{20{,}000 \times 0.005}{1 - 1.005^{-48}} \approx 469.70.$$
:::

:::problem
id: fm-split-adjust
title: Two Splits Later
difficulty: 1
tags: corporate actions, data
answer: 100
tolerance: 0
added: 0.5.0
--- prompt
A stock closed at \$600. Later it split 3-for-1, and later still 2-for-1. What is that \$600 close on today's back-adjusted series?
--- hint
A 3-for-1 split turns one share into three, so earlier prices are divided by 3 to stay comparable. Apply each split's factor in turn.
--- solution
Factors multiply: $600 / 3 / 2 = $ **\$100**.
:::

:::problem
id: fm-dividend-adjust
title: Dividend Adjustment
difficulty: 2
tags: corporate actions, total return
answer: 39.4
tolerance: 0.01
added: 0.5.0
--- prompt
A stock closes at \$50 the day before going ex-dividend for \$0.75. A month earlier it closed at \$40. What is that earlier close on a dividend-adjusted (total return) series?
--- hint
On the ex-dividend date the price drops by roughly the dividend. A total-return series scales every earlier price by $1 - \text{dividend}/\text{previous close}$.
--- hint
The factor here is $1 - 0.75/50$. Multiply the earlier close of 40 by it.
--- solution
The factor is $1 - 0.75/50 = 0.985$, so $40 \times 0.985 = $ **\$39.40**. Returns computed from the adjusted series include the dividend.
:::

:::problem
id: fm-bootstrap-df
title: Bootstrap a Discount Factor
difficulty: 2
tags: yield curve, bootstrapping, swaps
answer: (1 - 0.045/1.04)/1.045
tolerance: 0.0001
added: 0.5.0
--- prompt
Annual-pay par swap rates are 4% for 1 year and 4.5% for 2 years (year fractions of 1). What is the 2-year discount factor $P(0, 2)$? (4 decimals)
--- hint
$P_1 = 1/1.04$, then solve $0.045(P_1 + P_2) = 1 - P_2$.
--- solution
$P_2 = (1 - 0.045P_1)/1.045 = $ **0.9155**.
:::

:::problem
id: fm-piecewise-survival
title: Survival with Changing Hazard Rates
difficulty: 2
tags: credit, hazard rates
answer: exp(-0.11)
tolerance: 0.0005
added: 0.5.0
--- prompt
A credit's hazard rate is 1% a year for the first two years and 3% a year from year 2 to year 5. What is the probability it survives five years? (4 decimals)
--- hint
The survival probability is $e^{-H}$, where $H$ is the total hazard: rate × time, added up over each period.
--- hint
Here $H = 0.01 \times 2 + 0.03 \times 3$.
--- solution
$Q(5) = e^{-(0.01 \times 2 + 0.03 \times 3)} = e^{-0.11} \approx$ **0.8958**.
:::
