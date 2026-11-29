---
id: optimal-execution
title: Optimal Execution & Market Impact
summary: Implementation shortfall, the square-root law, Almgren–Chriss trajectories and execution algorithms.
minutes: 24
xp: 80
tags: execution, market impact, almgren-chriss
---

A large order moves the market against itself. Execution is the art of trading big while giving away as little as possible — a problem worth billions of dollars a year to asset managers, and a core quant specialty.

## Measuring cost: implementation shortfall

**Implementation shortfall** (Perold, 1988) compares your actual execution with the price when you decided to trade (the **arrival price**):
$$\text{IS} = \sum_i q_i\,(p_i - p_{\text{arrival}}) \quad \text{(for a buy)},$$
plus the opportunity cost of any shares you failed to execute. It captures spread, impact and timing costs together. Transaction cost analysis (TCA) reports IS in basis points against benchmarks such as arrival price and VWAP.

## The square-root law

Across markets, decades and asset classes, the average impact of a metaorder of size $Q$ is remarkably well described by
$$\Delta P \approx Y\,\sigma_{\text{daily}}\sqrt{\frac{Q}{V_{\text{daily}}}},$$
with $Y$ of order 1. Trading 1% of daily volume in a stock with 2% daily volatility costs roughly $2\% \times \sqrt{0.01} = 0.2\%$ (20 basis points). Impact is concave: doubling size raises the cost per share by only $\sqrt2$.

## The Almgren–Chriss model (2000)

Sell $X$ shares over $[0, T]$ in $N$ slices. Holdings $x_k$ decline from $X$ to 0; trades $n_k = x_{k-1} - x_k$.

- **Permanent impact** shifts the price by $\gamma n_k$ per trade.
- **Temporary impact** worsens each execution by $\eta\,n_k/\tau$ (faster trading costs more).
- The price also diffuses with volatility $\sigma$.

Expected cost and variance of cost:
$$\E[C] = \tfrac12\gamma X^2 + \frac{\eta}{\tau}\sum_k n_k^2, \qquad \Var[C] = \sigma^2\tau\sum_k x_k^2.$$

Minimising $\E[C] + \lambda\Var[C]$ for risk aversion $\lambda$ gives
$$x_k = X\,\frac{\sinh\big(\kappa(T - t_k)\big)}{\sinh(\kappa T)}, \qquad \kappa \approx \sqrt{\frac{\lambda\sigma^2}{\eta}}.$$

- $\lambda = 0$: $\kappa \to 0$ and the schedule is a straight line — **TWAP**, minimising expected cost.
- Large $\lambda$: front-load the selling to cut exposure to price moves, paying more impact.

Varying $\lambda$ traces an **efficient frontier** of execution strategies, exactly like Markowitz.

:::widget execution
:::

## Execution algorithms in practice

- **TWAP:** equal slices over time.
- **VWAP:** follow the market's typical intraday volume curve (heavier at the open and close).
- **POV / participation:** trade a fixed fraction of market volume.
- **Implementation-shortfall algos:** Almgren–Chriss-style urgency, adapting to price and liquidity.
- **Liquidity-seeking:** probe dark pools and hidden liquidity for large blocks.

Modern algorithms also choose **how** to trade each slice: passive limit orders (earn the spread, risk not filling) versus aggressive market orders (pay the spread, certain fill), with smart order routing across venues.

## Transient impact

Real impact partly **decays** after trading stops. Obizhaeva and Wang (2013) model a limit order book that refills at a finite resilience rate, producing optimal strategies with block trades at the start and end and continuous trading in between. Propagator models (Bouchaud and others) generalise this with impact kernels that decay over time.

:::quiz
Q: A stock has 1.5% daily volatility. You buy 4% of daily volume. Using the square-root law with $Y = 1$, what is the expected impact in basis points?
= 1.5*sqrt(0.04)*100 ~ 0.001
E: $1.5\% \times \sqrt{0.04} = 0.3\% = 30$ bp.

Q: If you quadruple the order size, how does the square-root-law impact per share change?
+ It doubles
- It quadruples
- It stays the same
- It halves
E: Impact scales with $\sqrt{Q}$: $\sqrt4 = 2$.

Q: In Almgren–Chriss, what is the optimal schedule for a risk-neutral trader ($\lambda = 0$)?
+ Trade at a constant rate (TWAP)
- Trade everything immediately
- Trade everything at the end
- Follow the VWAP curve
E: Without risk aversion, minimising quadratic temporary impact means spreading trades evenly.

Q: Increasing risk aversion in Almgren–Chriss causes the trader to…
+ Sell faster early on, accepting higher impact to reduce price risk
- Sell more slowly
- Stop trading entirely
- Trade only at the close
E: Higher $\lambda$ raises urgency $\kappa$, front-loading the schedule.

Q: A buy order's arrival price is \$50.00; you fill 10,000 shares at an average of \$50.06. What is the implementation shortfall in dollars?
= 600 ~ 0.001
E: $10{,}000 \times (50.06 - 50.00) = 600$ dollars, i.e. 12 bp.
:::
