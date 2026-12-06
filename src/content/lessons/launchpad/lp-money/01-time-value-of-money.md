---
id: time-value-of-money
title: The Time Value of Money
summary: Compounding, discounting, present value, annuities and NPV — the arithmetic underneath every price.
minutes: 24
xp: 45
tags: finance, compounding, discounting
requires: numbers-and-percentages, powers-and-logs
---

Would you rather have \$100 today or \$100 a year from now? Today, obviously: you could put it in the bank and have more than \$100 in a year. A dollar today is worth more than a dollar later. This simple idea, the **time value of money**, sits underneath the price of every bond, loan, option and company.

This lesson covers the two directions of the same calculation: **compounding** (what today's money grows into) and **discounting** (what future money is worth today).

## Compounding

Invest \$100 at 5% a year.
- After one year you have $100 \times 1.05 = 105$ dollars.
- In the second year, the 5% applies to the whole \$105, including last year's interest: $105 \times 1.05 = 110.25$. The extra 25 cents is interest earned on interest.

That's **compounding**: $100 \times 1.05^2 = 110.25$. If interest is added $m$ times a year, each time at a rate of $r/m$, for $T$ years:

$$FV = PV\left(1 + \frac{r}{m}\right)^{mT}$$

:::symbols
**In words:** the future value is today's amount, grown by one period's interest once for every period.
$FV$ — the **future value**: what the money grows to
$PV$ — the **present value**: the amount you start with today
$r$ — the yearly interest rate, as a decimal
$m$ — how many times a year interest is added (1 for yearly, 12 for monthly)
$T$ — the number of years
:::

Adding interest more often helps a little: 12% a year paid monthly grows money by 12.68% a year, as you saw in *Powers, Roots & Logarithms*. Taken to the limit, with interest added at every instant ($m \to \infty$), you get **continuous compounding**:
$$FV = PV\,e^{rT}.$$
Quant models use continuous compounding almost everywhere, because exponentials make the algebra clean: growth over two periods is $e^{r_1 T_1} e^{r_2 T_2} = e^{r_1 T_1 + r_2 T_2}$, so rates simply add up.

Try different rates and compounding frequencies below, and compare simple interest (no interest on interest) with compound and continuous interest.

:::widget compounding
{"rate": 0.07}
:::

:::callout tip The Rule of 72
Money doubles in roughly $72/r$ years, where $r$ is the interest rate in percent. At 8%, about 9 years. The exact answer is $\ln 2 / \ln(1 + r)$, with $r$ as a decimal. The rule works because $\ln 2 \approx 0.693$, and the small error from using $r$ in place of $\ln(1 + r)$ pushes the best number up to about 72, which is also handy because it divides evenly by 2, 3, 4, 6, 8, 9 and 12.
:::

## Discounting and present value

Now run the calculation backwards. You'll receive \$1,000 in 3 years. If you can earn 5% a year, what is that worth today? It's the amount that would *grow* into \$1,000:
$$PV = \frac{1{,}000}{1.05^3} = \frac{1{,}000}{1.157625} \approx 863.84 \text{ dollars}.$$
Reversing compounding like this is called **discounting**, and the rate used is the **discount rate**. In general:

$$PV = \frac{CF_T}{(1 + r)^T} \qquad\text{or, continuously,}\qquad PV = CF_T\, e^{-rT}$$

:::symbols
**In words:** a future payment is worth less today: divide it by the growth it would have had.
$CF_T$ — a **cash flow** (a payment) received at time $T$
$r$ — the discount rate
$(1 + r)^T$ or $e^{rT}$ — how much \$1 would grow by time $T$
:::

The factor $DF(T) = e^{-rT}$ is called the **discount factor**: the price today of \$1 paid at time $T$. At 5%, \$1 in 10 years is worth $e^{-0.5} \approx 61$ cents today.

For several payments, discount each one separately and add them up:
$$PV = \sum_{t} \frac{CF_t}{(1+r)^t}.$$
At 10%, receiving \$100 in one year and \$100 in two years is worth $100/1.1 + 100/1.21 \approx 90.91 + 82.64 = 173.55$ dollars today.

## Annuities and perpetuities

An **annuity** pays the same amount $C$ every period for $N$ periods, like a loan repayment or a pension. Adding up all the discounted payments gives a neat formula:

$$PV = C\cdot\frac{1 - (1+r)^{-N}}{r}$$

:::symbols
**In words:** the present value of $N$ equal payments of $C$, each discounted for how long you wait for it.
$C$ — the payment each period
$N$ — the number of payments
$r$ — the discount rate per period
:::

A **perpetuity** pays $C$ forever. Its value is surprisingly simple: $PV = C/r$. Here's why: a bank balance of $C/r$, earning interest at rate $r$, pays you exactly $C$ a year forever without ever shrinking. A **growing perpetuity**, whose payments grow at a rate $g$ that's smaller than $r$, is worth $\frac{C}{r - g}$. That's the **Gordon growth model** for valuing stocks. A company paying a \$2 dividend that grows 3% a year, discounted at 8%, is worth $2/(0.08 - 0.03) = 40$ dollars a share.

:::callout example Worked example: a mortgage
A \$300,000 home loan at 6% a year, repaid monthly over 30 years, is an annuity: the bank pays \$300,000 now and receives equal monthly payments.
1. Monthly rate: $r = 0.06/12 = 0.005$. Number of payments: $N = 30 \times 12 = 360$.
2. Set the annuity's value equal to the loan and solve for the payment:
   $$C = \frac{300{,}000 \times 0.005}{1 - 1.005^{-360}} \approx 1{,}798.65 \text{ dollars a month}.$$
3. Over 30 years you pay $360 \times 1{,}798.65 \approx 647{,}500$ dollars in total: more than twice the amount borrowed.
:::

## Net present value and IRR

A project's **net present value** (NPV) is the present value of all its cash flows, with the money you put in counted as negative. The rule is simple: **take projects with a positive NPV**, because they're worth more than they cost.

:::callout example Worked example: is the project worth it?
Invest \$100 today; receive \$60 in one year and \$60 in two years. Your money could earn 10% elsewhere.
1. $NPV = -100 + \frac{60}{1.1} + \frac{60}{1.21} \approx -100 + 54.545 + 49.587 \approx 4.13$ dollars.
2. The NPV is positive, so the project beats putting the money elsewhere at 10%.
:::

The **internal rate of return** (IRR) is the discount rate that makes the NPV exactly zero: the project's own built-in rate of return. For the project above it's about 13.1%, comfortably above the 10% alternative. IRR is intuitive, but it can mislead when cash flows switch between positive and negative several times (there can be more than one answer), so NPV is the more reliable rule.

:::callout key Key takeaways
- Compounding: $FV = PV(1 + r/m)^{mT}$, or $PV\,e^{rT}$ when continuous.
- Discounting runs it backwards: $PV = CF_T/(1+r)^T$. The discount factor is the price today of \$1 later.
- The value of several payments is the sum of their present values.
- Annuity: $C\,\frac{1 - (1+r)^{-N}}{r}$. Perpetuity: $C/r$. Growing perpetuity: $C/(r - g)$.
- Take positive-NPV projects; the IRR is the rate at which NPV is zero.
:::

:::quiz
Q: \$1,000 is invested at 10% compounded annually. What is it worth after 3 years (in dollars)?
= 1331 ~ 0.01
H: Each year the balance grows by 10%, which means it is multiplied by 1.1. How many times does that happen in 3 years?
E: $1000 \times 1.1^3 = 1331$.

Q: What is the present value of \$500 received in 2 years at a continuously compounded rate of 5%? (2 decimals)
= 500*e^(-0.1) ~ 0.01
H: With continuous compounding, present value is $PV = FV\,e^{-rt}$. Here $FV = 500$, $r = 0.05$ and $t = 2$.
E: $500 e^{-0.05 \times 2} = 500 e^{-0.1} \approx 452.42$.

Q: A perpetuity pays \$40 per year and the discount rate is 8%. What is its present value?
= 500 ~ 0.001
H: A perpetuity paying $C$ every year forever, at discount rate $r$, is worth $C/r$ today.
E: $PV = C/r = 40/0.08 = 500$.

Q: By the Rule of 72, roughly how many years does money take to double at 6% per year?
= 12 ~ 1%
H: The Rule of 72: doubling time in years ≈ 72 ÷ (the interest rate in percent).
E: $72/6 = 12$ years (exact: $\ln 2 / \ln 1.06 \approx 11.9$).

Q: Which compounding frequency gives the highest future value at the same quoted annual rate?
- Annual
- Monthly
- Daily
+ Continuous
H: Compounding more often means interest starts earning its own interest sooner. Which option compounds most often of all?
E: More frequent compounding earns interest on interest sooner; continuous compounding is the limit.
:::
