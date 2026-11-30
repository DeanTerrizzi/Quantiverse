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
--- solution
$Q(5) = e^{-(0.01 \times 2 + 0.03 \times 3)} = e^{-0.11} \approx$ **0.8958**.
:::
