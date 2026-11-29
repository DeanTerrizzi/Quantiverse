---
id: time-value-of-money
title: The Time Value of Money
summary: Compounding, discounting, present value, annuities and NPV — the arithmetic underneath every price.
minutes: 16
xp: 45
tags: finance, compounding, discounting
---

A dollar today is worth more than a dollar next year: you could invest today's dollar and earn interest. This simple idea — the **time value of money** — underlies the price of every bond, loan, option and company.

## Compounding

Invest \$100 at 5% per year. After one year you have \$105; after two, interest earns interest:
$$100 \times 1.05^2 = 110.25.$$

In general, with annual rate $r$ compounded $m$ times per year for $T$ years:
$$FV = PV\left(1 + \frac{r}{m}\right)^{mT}.$$

As $m \to \infty$ we get **continuous compounding**:
$$FV = PV\,e^{rT}.$$
Quant models use continuous compounding almost everywhere because exponentials make the algebra clean.

:::widget compounding
{"rate": 0.07}
:::

:::callout tip The Rule of 72
Money doubles in about $72/r$ years when $r$ is the percentage rate. At 8%, about 9 years. The exact answer is $\ln 2 / \ln(1 + r)$; the rule works because $\ln 2 \approx 0.693$ and the approximation error pushes the best numerator up to about 72.
:::

## Discounting and present value

Reverse compounding to find what a future cash flow is worth today:
$$PV = \frac{CF_T}{(1 + r)^T} \qquad\text{or}\qquad PV = CF_T\, e^{-rT}.$$
The factor $DF(T) = e^{-rT}$ is the **discount factor**: the price today of \$1 paid at time $T$.

The present value of a stream of cash flows is the sum of their individual present values:
$$PV = \sum_{t} \frac{CF_t}{(1+r)^t}.$$

## Annuities and perpetuities

An **annuity** pays $C$ each period for $N$ periods:
$$PV = C\cdot\frac{1 - (1+r)^{-N}}{r}.$$
A **perpetuity** pays $C$ forever: $PV = C/r$. A growing perpetuity whose payments grow at rate $g < r$ is worth $\frac{C}{r - g}$ — the Gordon growth model used to value stocks.

:::callout example Worked example: a mortgage
A \$300,000 loan at 6% annual rate, repaid monthly over 30 years, is an annuity with $r = 0.005$ per month and $N = 360$. Solving for the payment:
$$C = \frac{300{,}000 \times 0.005}{1 - 1.005^{-360}} \approx 1{,}798.65 \text{ dollars per month}.$$
:::

## Net present value and IRR

A project's **net present value** (NPV) is the present value of all its cash flows, including the initial investment (negative). Take projects with positive NPV.

The **internal rate of return** (IRR) is the discount rate that makes NPV zero. It's intuitive but can be misleading for unusual cash-flow patterns; NPV is the more reliable decision rule.

:::quiz
Q: \$1,000 is invested at 10% compounded annually. What is it worth after 3 years (in dollars)?
= 1331 ~ 0.01
E: $1000 \times 1.1^3 = 1331$.

Q: What is the present value of \$500 received in 2 years at a continuously compounded rate of 5%? (2 decimals)
= 500*e^(-0.1) ~ 0.01
E: $500 e^{-0.05 \times 2} = 500 e^{-0.1} \approx 452.42$.

Q: A perpetuity pays \$40 per year and the discount rate is 8%. What is its present value?
= 500 ~ 0.001
E: $PV = C/r = 40/0.08 = 500$.

Q: By the Rule of 72, roughly how many years does money take to double at 6% per year?
= 12 ~ 1%
E: $72/6 = 12$ years (exact: $\ln 2 / \ln 1.06 \approx 11.9$).

Q: Which compounding frequency gives the highest future value at the same quoted annual rate?
- Annual
- Monthly
- Daily
+ Continuous
E: More frequent compounding earns interest on interest sooner; continuous compounding is the limit.
:::
