---
id: fundamental-law
title: Active Management & the Fundamental Law
summary: Information ratio, information coefficient and breadth — the equation that explains why quants trade so many small bets.
minutes: 28
xp: 60
tags: active management, information ratio, alpha
requires: factor-models
---

How good does a forecast have to be to build a great strategy? Surprisingly, not very good, **if** you can apply it many times. Richard Grinold's **fundamental law of active management** (1989) makes this precise, and it explains why quant funds make thousands of small bets rather than a few big ones.

It's the idea from *How Quants Make Money*, that a slightly favourable coin tossed a million times is a business, turned into a formula you can use to judge any strategy.

## The players

**Active management** means trying to beat a **benchmark**, such as the S&P 500 for a fund of large US stocks. Your **active return** is your return minus the benchmark's. Three quantities matter:

- **Information ratio (IR):** your average active return per year, divided by its volatility. That volatility is called **active risk** or **tracking error**: how far your results wander from the benchmark's. The IR is the Sharpe ratio of your *bets*. For example, beating the benchmark by 2% a year on average with 4% tracking error gives $IR = 0.5$, which is good; a sustained IR of 1 is exceptional.
- **Information coefficient (IC):** the correlation between your forecasts and the returns that actually follow, measured across the stocks you forecast. It's your skill per bet.
- **Breadth (BR):** the number of *independent* bets you make per year.

An IC sounds tiny until you translate it. For simple up-or-down calls, $IC = 2p - 1$, where $p$ is the fraction you get right. An IC of 0.04 means being right 52% of the time: the slightly favourable coin from *How Quants Make Money*.

## The law

$$IR \approx IC \times \sqrt{BR}$$

:::symbols
**In words:** the quality of a strategy is its skill per bet times the square root of how many independent bets it makes.
$IR$ — the information ratio: active return per unit of active risk
$IC$ — the information coefficient: the correlation between forecasts and outcomes
$BR$ — breadth: the number of independent bets per year
:::

Why the square root? Each independent bet adds a small expected profit, so the total edge grows in proportion to the number of bets. The noise grows only with its square root, as the square-root law from *Law of Large Numbers & the CLT* says. Edge divided by noise therefore grows like $\sqrt{BR}$.

:::callout example Worked example
A stock picker makes one high-conviction call per quarter on a single stock, with IC = 0.20. Breadth is 4: $IR \approx 0.2 \times 2 = 0.4$.

A quant model forecasts 500 stocks every month with IC = 0.03. Breadth is 6,000: $IR \approx 0.03 \times \sqrt{6000} \approx 2.3$.

A much weaker per-bet signal, applied broadly, wins by a wide margin.
:::

:::reveal Going deeper: deriving the law
Take $N$ stocks whose residual returns are independent, each with residual volatility $\omega$. Your forecast for stock $n$ is $\alpha_n = \omega \times IC \times z_n$, where $z_n$ is a standardised score (this recipe is explained below). A mean–variance investor with risk aversion $\lambda$ holds active positions $h_n = \alpha_n/(\lambda\omega^2)$. Then
- the expected active return is $\sum_n h_n\alpha_n = \frac{1}{\lambda\omega^2}\sum_n \alpha_n^2$;
- the active risk is $\sqrt{\sum_n h_n^2\omega^2} = \frac{1}{\lambda\omega}\sqrt{\sum_n \alpha_n^2}$.

Their ratio is

$$IR = \frac{1}{\omega}\sqrt{\sum_n \alpha_n^2} = IC\sqrt{\sum_n z_n^2}.$$

Standardised scores have an average square of 1, so $\sum_n z_n^2 \approx N$ and $IR \approx IC\sqrt{N}$. Notice that the risk aversion $\lambda$ cancels: it changes how big your bets are, not how good they are.
:::

## Why breadth is hard to get

"Independent" is the catch. Forecasting 500 stocks with the same signal doesn't give 500 independent bets if the signal mostly loads on one sector or one factor: the bets rise and fall together, so they act like a few big bets.

A useful rule of thumb: $N$ bets with an average correlation $\rho$ between them act like about $N/(1 + (N-1)\rho)$ independent ones. With 500 bets and a correlation of just 0.1, that's $500/(1 + 49.9) \approx 10$. Even a correlation of 0.01 cuts them to about 83.

Rebalancing daily with a signal that changes slowly doesn't multiply breadth either. If today's forecast is almost the same as yesterday's, today's bet is almost the same bet.

## The transfer coefficient

Real portfolios face **constraints**: no short selling (long-only), limits on each position's size, limits on how much you trade. These stop you from turning your forecasts into perfectly aligned positions. Roger Clarke, Harindra de Silva and Steven Thorley extended the law in 2002:

$$IR \approx TC \times IC \times \sqrt{BR}$$

:::symbols
**In words:** the same law, discounted by how faithfully your actual positions follow your forecasts.
$TC$ — the **transfer coefficient**, between 0 and 1: the correlation between the positions your forecasts call for and the ones you actually hold
:::

For example, a signal with IC 0.03 and breadth 1,600 could reach $IR \approx 0.03 \times 40 = 1.2$ unconstrained. With a transfer coefficient of 0.5, that halves to 0.6.

Long-only constraints commonly push the transfer coefficient down to 0.3–0.6, destroying much of a signal's value. The reason: a long-only fund can't short a stock it expects to fall. The most it can do is not own it, which is an underweight equal to the stock's benchmark weight, and for most stocks that weight is tiny. So most negative views are wasted. That's one reason quant funds prefer long–short portfolios.

## From forecasts to positions

A raw signal, such as a value score or a sentiment reading, isn't a return forecast yet. Grinold and Kahn's recipe converts it:

$$\text{alpha} = \text{volatility} \times IC \times \text{score}$$

:::symbols
**In words:** the expected extra return is the stock's volatility, times your skill, times how unusual today's signal is.
$\text{alpha}$ — the expected active return of the stock
$\text{volatility}$ — strictly, the stock's residual volatility: the part of its risk no factor explains
$\text{score}$ — the signal turned into a **z-score**: how many standard deviations above or below average it is, as in *The Distribution Zoo*
:::

It's the regression line from *Correlation & Linear Regression*: the slope is the correlation rescaled by the volatilities, $\hat\beta = r \cdot s_y/s_x$. Since the score has standard deviation 1, the slope is just $IC \times \text{volatility}$.

For example, a stock with 25% residual volatility, a signal 2 standard deviations above average and an IC of 0.04 gets an alpha forecast of $0.25 \times 0.04 \times 2 = 2\%$ a year.

The recipe shrinks forecasts towards zero in proportion to their unreliability: a modest IC means modest alphas. Without that shrinkage, an optimiser would treat a noisy signal as gospel and bet far too much on it.

## What ICs are realistic?

Daily or monthly cross-sectional ICs for genuine equity signals are typically small, often in the 0.01–0.05 range. An IC of 0.10 sustained out of sample would be extraordinary. If your backtest shows IC = 0.3, suspect a bug or **look-ahead bias** (accidentally using information that wasn't yet available at the time) before celebrating.

:::callout interview Interview insight
The fundamental law is a favourite conversation in quant researcher interviews: "How would you improve a strategy's IR?" — improve the signal (IC), find more independent bets (breadth), or relax constraints (transfer coefficient), always net of costs.
:::

:::callout key Key takeaways
- The information ratio is the Sharpe ratio of active bets: active return divided by tracking error.
- The fundamental law: $IR \approx IC \times \sqrt{BR}$. A weak signal applied to many independent bets can beat a strong signal used rarely.
- An IC of 0.04 is like being right 52% of the time; real equity signals usually have ICs of 0.01–0.05.
- Breadth counts *independent* bets: correlated forecasts and slow signals add far less than their raw count.
- Constraints reduce the transfer coefficient: $IR \approx TC \times IC \times \sqrt{BR}$. Long-only funds waste most negative views.
- Turn signals into forecasts with alpha = volatility × IC × score, which shrinks noisy signals towards zero.
:::

:::quiz
Q: A signal has IC 0.05 and is applied to 400 independent bets per year. What is the approximate IR?
= 1 ~ 0
H: The fundamental law of active management: $IR \approx IC \times \sqrt{\text{breadth}}$.
E: $IR = 0.05 \times \sqrt{400} = 0.05 \times 20 = 1$.

Q: To double the IR while keeping IC fixed, breadth must…
- Double
+ Quadruple
- Halve
- Stay the same
H: IR grows with the *square root* of breadth. To multiply $\sqrt{BR}$ by 2, by what must $BR$ be multiplied?
E: IR scales with $\sqrt{BR}$; doubling it needs $4\times$ the independent bets.

Q: A long-only constraint reduces the transfer coefficient from 1 to 0.4. With IC 0.04 and breadth 2,500, what is the new IR?
= 0.4*0.04*50 ~ 0.0001
H: With constraints, $IR \approx TC \times IC \times \sqrt{\text{breadth}}$, where TC is the transfer coefficient.
E: $0.4 \times 0.04 \times \sqrt{2500} = 0.4 \times 0.04 \times 50 = 0.8$ (vs 2.0 unconstrained).

Q: Why might 500 stock forecasts provide far fewer than 500 independent bets?
+ The forecasts may be driven by a few common factors, making bets correlated
- Because only 500 stocks exist
- Because IC is always zero
H: Breadth counts *independent* bets. If most of the 500 forecasts move together because of the same few drivers, how many truly separate bets are there?
E: Correlated bets don't add independent information; effective breadth is much smaller.

Q: A new signal shows a monthly cross-sectional IC of 0.35 in backtest. What is the most sensible first reaction?
+ Check for look-ahead bias and data errors
- Lever up immediately
- Publish a paper
H: Typical good signals have ICs of a few hundredths. When a result looks far too good to be true, what is it usually?
E: ICs that large are almost never real out of sample; bugs and leakage are the usual culprits.
:::
