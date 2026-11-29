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
