---
id: powers-and-logs
title: Powers, Roots & Logarithms
summary: Repeated multiplication, square roots, the number e and logarithms — the tools for anything that grows by a percentage.
minutes: 22
xp: 45
tags: math basics, exponents, logarithms, beginner
added: 0.5.0
requires: numbers-and-percentages
---

In the last lesson you saw that percent changes multiply. Money that grows 7% a year for 30 years gets multiplied by 1.07 thirty times. **Powers** are the shorthand for repeated multiplication, and **logarithms** undo them, answering questions like "how many years until my money doubles?"

This lesson covers both, plus square roots and a special number, $e$, that turns up all over quant finance. Nothing here needs more than a calculator.

## Powers: repeated multiplication

$1.07^3$ means $1.07 \times 1.07 \times 1.07$. In general:

$$a^n = \underbrace{a \times a \times \cdots \times a}_{n \text{ copies}}$$

:::symbols
**In words:** "$a$ to the power $n$" is $a$ multiplied by itself, with $n$ copies in total.
$a$ — the **base**: the number being multiplied
$n$ — the **exponent** (or power): how many copies of $a$ are multiplied together
:::

So $2^{10} = 1{,}024$, and $1.05^2 = 1.1025$. Small exponents grow fast: \$1,000 growing 7% a year for 30 years becomes $1{,}000 \times 1.07^{30} \approx 7{,}612$ dollars.

Five rules cover almost everything you'll do with powers. Each one is just counting copies:

1. $a^m \times a^n = a^{m+n}$. That's $m$ copies, then $n$ more. In money terms: 2 years of growth followed by 3 more is 5 years of growth.
2. $(a^m)^n = a^{mn}$. That's $n$ groups of $m$ copies each.
3. $a^0 = 1$. Multiplying by no copies changes nothing: zero years of growth leaves your money as it was.
4. $a^{-n} = 1/a^n$. A negative power divides instead of multiplying, like going back in time.
5. $a^{1/2} = \sqrt{a}$. A power of one half is a square root, because $a^{1/2} \times a^{1/2} = a^{1}$.

The negative-power rule already does real finance. At 5% a year, \$1 paid two years from now is worth $1.05^{-2} = 1/1.1025 \approx 0.907$ dollars today. Turning future money into today's money like this is called **discounting**, and you'll use it to price bonds.

:::callout example Worked example: monthly rates don't just add up
A savings account pays 1% a month. What is that per year?
1. Each month multiplies your money by 1.01.
2. Twelve months multiply it by $1.01^{12} \approx 1.1268$.
3. That's a yearly gain of about **12.68%**, not 12%: each month's interest also earns interest. This is **compounding**.
:::

## Roots

The **square root** of a number is the number that, multiplied by itself, gives it: $\sqrt{25} = 5$ because $5 \times 5 = 25$. Square roots undo squaring.

Quants meet square roots constantly, because **risk grows with the square root of time**. Suppose a stock's daily moves are typically about 1% in size. Over 100 days the typical move is not 100%, but about $1\% \times \sqrt{100} = 10\%$: up days and down days partly cancel. You'll see why in the lessons on random variables and risk; for now, just know that $\sqrt{\ }$ is the tool.

Other roots work the same way. The $n$th root is the power $1/n$: $\sqrt[3]{8} = 8^{1/3} = 2$, because $2 \times 2 \times 2 = 8$.

:::callout example Worked example: the average yearly growth rate
\$100 grew to \$150 over 5 years. What steady yearly rate would do the same?
1. We need a yearly growth factor $g$ with $g^5 = 150/100 = 1.5$.
2. Undo the fifth power with a fifth root: $g = 1.5^{1/5} \approx 1.0845$.
3. So the money grew about **8.45% a year**, not $50\%/5 = 10\%$. This steady rate is called the **compound annual growth rate** (CAGR).
:::

## The number e

Imagine a bank that pays 100% interest a year. Paid once, \$1 becomes \$2. But what if it pays half of that every six months, or a twelfth every month?

| Interest paid | \$1 after one year |
|---|---|
| once a year | $(1 + 1)^1 = 2$ |
| twice a year | $(1 + \tfrac12)^2 = 2.25$ |
| every month | $(1 + \tfrac{1}{12})^{12} \approx 2.613$ |
| every day | $(1 + \tfrac{1}{365})^{365} \approx 2.7146$ |
| every instant | $e \approx 2.71828$ |

Paying more often helps, but less and less, and the total settles on a limit: the number $e \approx 2.71828$. Interest added at every instant is called **continuous compounding**, and at a rate $r$ for a time $t$ it multiplies your money by $e^{rt}$:

$$\text{growth factor} = e^{rt}$$

:::symbols
**In words:** with continuous compounding, money grows by a factor of $e$ raised to rate times time.
$e$ — about 2.71828, the limit in the table above
$r$ — the yearly interest rate as a decimal (5% is 0.05)
$t$ — the time in years
:::

At 5% for 2 years, continuous compounding gives $e^{0.05 \times 2} = e^{0.1} \approx 1.1052$, a touch more than yearly compounding's $1.05^2 = 1.1025$. Quant models almost always use $e$, because, as you're about to see, its logarithm makes the algebra simple.

## Logarithms: undoing powers

At 7% a year, how long does money take to double? We need the number of years $n$ with $1.07^n = 2$. You could try one year at a time, but there's a tool that answers it directly.

A **logarithm** answers the question "what power do I need?" For example, $\log_{10} 1000 = 3$, because $10^3 = 1000$. The **natural logarithm**, written $\ln$, uses $e$ as its base:

$$\ln(e^x) = x \qquad\text{and}\qquad e^{\ln y} = y$$

:::symbols
**In words:** $\ln$ and $e^x$ undo each other, the way square roots undo squaring.
$\ln y$ — "the natural log of $y$": the power you'd raise $e$ to in order to get $y$
$e^x$ — the **exponential function**: $e$ raised to the power $x$, also written $\exp(x)$
:::

A few values are worth knowing by heart: $\ln 1 = 0$ (no growth), $\ln e = 1$, $\ln 2 \approx 0.693$. Numbers below 1 have negative logs ($\ln 0.5 \approx -0.693$), and zero or negative numbers have no log at all.

Logs have three rules, and each comes straight from a rule of powers:

1. $\ln(ab) = \ln a + \ln b$: multiplying inside becomes adding outside.
2. $\ln(a / b) = \ln a - \ln b$: dividing inside becomes subtracting.
3. $\ln(a^n) = n \ln a$: a power inside comes out front as a multiplier.

:::callout example Worked example: how long to double?
At 7% a year, find $n$ with $1.07^n = 2$.
1. Take the natural log of both sides (the balance rule: same thing to both sides): $\ln(1.07^n) = \ln 2$.
2. Rule 3 brings the power down: $n \ln 1.07 = \ln 2$.
3. Divide both sides by $\ln 1.07$: $n = \ln 2 / \ln 1.07 = 0.6931 / 0.06766 \approx$ **10.24 years**.

The famous **Rule of 72** gives a quick estimate of the same thing: $72 / 7 \approx 10.3$ years.
:::

## Why quants love logarithms

Rule 1 turns multiplication into addition, and growth over time is multiplication. Take a stock that rises 10% and then falls 10%:

- Growth factors multiply: $1.10 \times 0.90 = 0.99$, a 1% loss.
- Their logs add: $\ln 1.10 + \ln 0.90 = 0.0953 - 0.1054 = -0.0101$, which is exactly $\ln 0.99$.

The log of a growth factor is called a **log return**. Because log returns simply add up over time, they're much easier to average, chart and model than percent changes, which is why most of the statistics in this course works with them.

There's also a handy shortcut. For small $x$:
$$\ln(1 + x) \approx x.$$
For example, $\ln 1.01 = 0.00995$, almost exactly 0.01. So for small daily moves, log returns and percent returns are nearly the same. For big moves they differ: $\ln 1.5 \approx 0.405$, not 0.5.

:::callout plain
Powers are repeated multiplication, and growth is repeated multiplication, so powers describe growth. Logarithms run that backwards: they turn "multiply this many times" into "add this many times", which is far easier to work with.
:::

Try it: compare simple, compound and continuous interest, and check the Rule of 72 for yourself.

:::widget compounding
{"rate": 0.07}
:::

:::callout key Key takeaways
- $a^n$ is $n$ copies of $a$ multiplied together. Exponents add when you multiply: $a^m a^n = a^{m+n}$. A negative power divides.
- Roots undo powers. Risk grows with the square root of time.
- $e \approx 2.718$ is what compounding approaches when interest is added every instant. A rate $r$ for time $t$ grows money by $e^{rt}$.
- $\ln$ undoes $e^x$, and it turns multiplying into adding: $\ln(ab) = \ln a + \ln b$.
- For small moves, $\ln(1 + x) \approx x$.
:::

:::quiz
Q: What is $2^5$?
= 32
H: Multiply five 2s together.
E: $2 \times 2 \times 2 \times 2 \times 2 = 32$.

Q: Which expression equals $1.05^3 \times 1.05^2$?
+ $1.05^5$
- $1.05^6$
- $2.10^5$
- $1.05^1$
H: Count the copies of 1.05 being multiplied together.
E: Three copies times two more copies is five copies: $1.05^{3+2} = 1.05^5$. Exponents add when you multiply powers of the same base.

Q: A stock's daily moves are typically about 1% in size. Using the square-root-of-time rule, about how big is a typical move over 25 days? (Type 5 for 5%.)
= 5
H: Multiply the daily size by $\sqrt{25}$.
E: $1\% \times \sqrt{25} = 1\% \times 5 = 5\%$. Not 25%, because up days and down days partly cancel.

Q: \$100 grows to \$121 over 2 years. What steady yearly growth rate does that equal? (Type 10 for 10%.)
= 10
H: You need a yearly growth factor $g$ with $g^2 = 1.21$. Undo the square with a square root.
E: $g = \sqrt{1.21} = 1.1$, so 10% a year. Check: $100 \times 1.1 \times 1.1 = 121$.

Q: What is $\ln(e^3)$?
= 3
H: $\ln$ and $e^x$ undo each other.
E: $\ln(e^x) = x$, so $\ln(e^3) = 3$.

Q: \$1,000 grows at 5% a year, compounded continuously, for 2 years. What is it worth (in dollars)?
= 1105.17 ~ 0.05
H: Continuous compounding multiplies by $e^{rt}$. Here $rt = 0.05 \times 2 = 0.1$.
E: $1{,}000 \times e^{0.1} \approx 1{,}000 \times 1.10517 = 1{,}105.17$ dollars.

Q: Using logarithms, how many years does money take to double at 10% a year, compounded yearly? (Round to 2 decimal places.)
= 7.27 ~ 0.01
H: Solve $1.10^n = 2$. Take $\ln$ of both sides, then $n = \ln 2 / \ln 1.10$.
E: $n = 0.6931 / 0.09531 \approx 7.27$ years. The Rule of 72 estimates $72/10 = 7.2$.

Q: A stock's growth factors on three days are 1.02, 0.97 and 1.01. Which statements are true? (Select all that apply.)
+ Its total growth factor is $1.02 \times 0.97 \times 1.01$
+ Its total log return is $\ln 1.02 + \ln 0.97 + \ln 1.01$
- Its total percent return is exactly $2\% - 3\% + 1\% = 0\%$
H: Growth factors multiply, and logarithms turn multiplying into adding. Percent changes don't simply add.
E: The factors multiply to $0.9993$, a loss of about 0.07%, and the logs of the factors add up to $\ln 0.9993$. Adding the percentages gives 0%, which is close only because the moves are small; it isn't exact.
:::
