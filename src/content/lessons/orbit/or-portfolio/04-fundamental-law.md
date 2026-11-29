---
id: fundamental-law
title: Active Management & the Fundamental Law
summary: Information ratio, information coefficient and breadth — the equation that explains why quants trade so many small bets.
minutes: 18
xp: 60
tags: active management, information ratio, alpha
---

How good does a forecast have to be to build a great strategy? Surprisingly, not very good — **if** you can apply it many times. Grinold's **fundamental law of active management** makes this precise.

## The players

- **Information ratio (IR):** annualised active return divided by active risk (tracking error). It's the Sharpe ratio of your *bets*.
- **Information coefficient (IC):** the correlation between your forecasts and subsequent realised returns. Skill per bet.
- **Breadth (BR):** the number of *independent* bets per year.

## The law

$$IR \approx IC \times \sqrt{BR}.$$

:::callout example Worked example
A stock picker makes one high-conviction call per quarter on a single stock, with IC = 0.20. Breadth is 4: $IR \approx 0.2 \times 2 = 0.4$.

A quant model forecasts 500 stocks every month with IC = 0.03. Breadth is 6,000: $IR \approx 0.03 \times \sqrt{6000} \approx 2.3$.

A much weaker per-bet signal, applied broadly, wins by a wide margin.
:::

## Why breadth is hard to get

"Independent" is the catch. Forecasting 500 stocks with the same signal doesn't give 500 independent bets if the signal mostly loads on one sector or one factor — effective breadth can be a small fraction of the nominal count. Rebalancing daily with a signal that changes slowly doesn't multiply breadth either.

## The transfer coefficient

Constraints (long-only, position limits, turnover limits) stop you from turning forecasts into perfectly aligned positions. Clarke, de Silva and Thorley extended the law:
$$IR \approx TC \times IC \times \sqrt{BR},$$
where the **transfer coefficient** $TC \in [0, 1]$ is the correlation between ideal and actual positions. Long-only constraints commonly push TC down to 0.3–0.6, destroying much of a signal's value — one reason quant funds prefer long–short.

## From forecasts to positions

Grinold and Kahn's recipe for turning a raw signal into an expected-return forecast:
$$\text{alpha} = \text{volatility} \times IC \times \text{score},$$
where *score* is a standardised (z-scored) signal. Forecasts are shrunk toward zero in proportion to their unreliability — a modest IC means modest alphas.

## What ICs are realistic?

Daily or monthly cross-sectional ICs for genuine equity signals are typically small — often in the 0.01–0.05 range. An IC of 0.10 sustained out of sample would be extraordinary. If your backtest shows IC = 0.3, suspect a bug or look-ahead bias before celebrating.

:::callout interview Interview insight
The fundamental law is a favourite conversation in quant researcher interviews: "How would you improve a strategy's IR?" — improve the signal (IC), find more independent bets (breadth), or relax constraints (transfer coefficient), always net of costs.
:::

:::quiz
Q: A signal has IC 0.05 and is applied to 400 independent bets per year. What is the approximate IR?
= 1 ~ 0
E: $IR = 0.05 \times \sqrt{400} = 0.05 \times 20 = 1$.

Q: To double the IR while keeping IC fixed, breadth must…
- Double
+ Quadruple
- Halve
- Stay the same
E: IR scales with $\sqrt{BR}$; doubling it needs $4\times$ the independent bets.

Q: A long-only constraint reduces the transfer coefficient from 1 to 0.4. With IC 0.04 and breadth 2,500, what is the new IR?
= 0.4*0.04*50 ~ 0.0001
E: $0.4 \times 0.04 \times \sqrt{2500} = 0.4 \times 0.04 \times 50 = 0.8$ (vs 2.0 unconstrained).

Q: Why might 500 stock forecasts provide far fewer than 500 independent bets?
+ The forecasts may be driven by a few common factors, making bets correlated
- Because only 500 stocks exist
- Because IC is always zero
E: Correlated bets don't add independent information; effective breadth is much smaller.

Q: A new signal shows a monthly cross-sectional IC of 0.35 in backtest. What is the most sensible first reaction?
+ Check for look-ahead bias and data errors
- Lever up immediately
- Publish a paper
E: ICs that large are almost never real out of sample; bugs and leakage are the usual culprits.
:::
