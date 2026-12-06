---
id: feynman-kac
title: Feynman–Kac & the Black–Scholes PDE
summary: Two ways to price — PDEs and expectations — and the theorem that shows they are the same thing.
minutes: 38
xp: 80
tags: pde, feynman-kac, black-scholes
requires: girsanov, greeks
---

There are two great roads to a derivative's price. One is to solve a **partial differential equation** (PDE): an equation linking a function's rates of change with respect to several variables, here time and the stock price. The other is to compute an **expectation**: an average payoff under the right probabilities.

The Feynman–Kac theorem shows that the two roads lead to the same place. Knowing both lets you choose the better tool for each problem.

## Deriving the Black–Scholes PDE

Let $V(t, S)$ be the value of an option on a stock following $dS = \mu S\,dt + \sigma S\,dW$. The derivation takes five steps.

1. **Apply Itô's lemma** to $V$ ([Itô's Lemma](#/lesson/itos-lemma)):

   $$dV = \left(V_t + \mu S V_S + \tfrac12\sigma^2S^2V_{SS}\right)dt + \sigma S V_S\,dW$$

2. **Form a hedged portfolio**: long the option, short $\Delta$ shares, $\Pi = V - \Delta S$. Its change is

   $$d\Pi = dV - \Delta\,dS = \left(V_t + \tfrac12\sigma^2S^2V_{SS}\right)dt + (V_S - \Delta)\,dS$$

3. **Remove the risk**: choose $\Delta = V_S$, and the $dS$ term, the only random one, vanishes.
4. **Apply no-arbitrage**: a riskless portfolio must earn the risk-free rate, so $d\Pi = r\Pi\,dt = r(V - SV_S)\,dt$.
5. **Equate the two expressions** for $d\Pi$:

$$\boxed{\;V_t + \tfrac12\sigma^2S^2V_{SS} + rSV_S - rV = 0\;}$$

:::symbols
**In words:** the option's time decay, plus its gain from the stock's wiggles, plus the financing terms, must add up to zero.
$V_t$ — the rate of change of the option's value with time: theta
$V_S, V_{SS}$ — the first and second derivatives with respect to the stock price: delta and gamma
$r$ — the risk-free rate
:::

The PDE comes with a **terminal condition**, $V(T, S) = \text{payoff}(S)$, which says what the option is worth at expiry. The real-world drift $\mu$ has disappeared: hedging removed it. The derivation assumes continuous rebalancing, no trading costs, and constant $\sigma$ and $r$.

## Reading the PDE

In Greek terms ([The Greeks](#/lesson/greeks)): $\Theta + \frac12\sigma^2S^2\Gamma + rS\Delta - rV = 0$. A delta-hedged option's time decay exactly pays for its gamma, adjusted for financing.

For example, an option worth \$6 on a \$50 stock, with $\Delta = 0.6$, $\Gamma = 0.04$, $\sigma = 30\%$ and $r = 4\%$, must have $\Theta = rV - rS\Delta - \tfrac12\sigma^2S^2\Gamma = 0.24 - 1.20 - 4.50 = -5.46$ dollars a year, about 1.5 cents a calendar day.

Every European payoff satisfies the *same* PDE; only the terminal and boundary conditions differ. Simple payoffs make good checks. The stock itself, $V = S$, has $V_t = 0$, $V_S = 1$ and $V_{SS} = 0$, so the PDE reads $rS - rS = 0$. A forward contract, $V = S - Ke^{-r(T-t)}$, has $V_t = -rKe^{-r(T-t)}$, and the terms again cancel exactly.

## The Feynman–Kac theorem

Consider the PDE

$$u_t + a(t, x)\,u_x + \tfrac12 b(t, x)^2\,u_{xx} - r\,u = 0, \qquad u(T, x) = g(x)$$

Its solution is the expectation

$$\begin{gathered} u(t, x) = \E\left[e^{-r(T-t)}\,g(X_T)\,\middle|\,X_t = x\right], \\ dX_s = a(s, X_s)\,ds + b(s, X_s)\,dW_s \end{gathered}$$

:::symbols
**In words:** to solve the PDE, simulate a process whose drift and volatility are read off the PDE's coefficients, start it at $x$, and average the discounted terminal value.
$a(t, x)$ — the coefficient of $u_x$, which becomes the drift of $X$
$b(t, x)^2$ — twice the coefficient of $u_{xx}$, which becomes the variance rate of $X$
$r$ — the coefficient of $-u$, which becomes the discount rate
$g$ — the terminal condition, which becomes the payoff
:::

**Why it's true.** Apply Itô's lemma to $M_s = e^{-r(s-t)}\,u(s, X_s)$:

$$\begin{aligned} dM_s = {} & e^{-r(s-t)}\left[u_s + a\,u_x + \tfrac12 b^2 u_{xx} - r\,u\right]ds \\ & + e^{-r(s-t)}\,b\,u_x\,dW_s \end{aligned}$$

The bracket is exactly the PDE, so it's zero. That leaves only the $dW$ term, so $M$ is a martingale (given some integrability), and $u(t, x) = M_t = \E[M_T] = \E\big[e^{-r(T-t)}g(X_T)\big]$.

Apply it to Black–Scholes: $a = rS$ and $b = \sigma S$. The PDE's solution is $e^{-r(T-t)}\E[g(S_T)]$, where $S$ follows GBM **with drift $r$**: precisely risk-neutral pricing, arrived at without mentioning measures at all.

:::callout key Key idea
**PDE ⟺ expectation.** The drift in the PDE's first-order term tells you which measure the expectation is under. Feynman–Kac is the bridge between the analyst's view (PDEs) and the probabilist's view (martingales).
:::

## Choosing a method

| Method | Best for | Weak spots |
|---|---|---|
| Closed form | Vanilla Europeans, simple barriers | Rarely available |
| PDE / finite differences | Low dimension (1–3 factors), American exercise, accurate Greeks | Curse of dimensionality |
| Monte Carlo | High dimension, path dependence | Slow convergence, American options need extra work |
| Trees | Teaching, American options in 1D | Less efficient than PDEs |
| Fourier (FFT, COS) | Models with known characteristic functions (Heston, Lévy) | European payoffs mainly |

The **curse of dimensionality**: a grid with 100 points per variable needs $100^d$ points for $d$ variables, a million for three. Monte Carlo's error shrinks like $1/\sqrt{N}$ whatever the dimension. The later lessons on [Finite-Difference Methods](#/lesson/finite-differences) and [American Options & Longstaff–Schwartz](#/lesson/american-lsm) build both kinds of solver.

## Solving Black–Scholes directly

With $x = \ln S$ and the time to expiry $\tau = T - t$, the Black–Scholes PDE becomes one with constant coefficients:

$$V_\tau = \tfrac12\sigma^2 V_{xx} + \left(r - \tfrac12\sigma^2\right)V_x - rV$$

Shifting $x$ to remove the drift term, and multiplying by $e^{r\tau}$ to remove the discounting, turns it into the **heat equation** $u_\tau = \frac12\sigma^2u_{xx}$, which describes heat spreading along a rod. Its solution spreads the payoff out with a Gaussian of variance $\sigma^2\tau$, and integrating a call payoff against that Gaussian produces the $N(d_1)$ and $N(d_2)$ of [The Black–Scholes Formula](#/lesson/black-scholes-formula). Black and Scholes found their formula essentially this way.

The lab below tests the PDE's central promise: an option sold at the implied volatility and delta-hedged should break even when the stock's realised volatility matches. With the two equal, the **Average hedged P&L** is close to zero. Raise **Re-hedge every … trading days**: the average stays near zero but the **P&L std. dev.** grows, because the PDE assumes continuous hedging. Then set the realised volatility above the implied one, and watch the gamma losses.

:::widget delta-hedging
{"implied": 0.2, "realized": 0.2}
:::

:::reveal Going deeper: uniqueness, killing rates and nonlinear pricing
- **Uniqueness needs growth conditions.** A PDE can have more than one solution, and Feynman–Kac picks out the one that doesn't grow too fast. In models where the discounted price is a strict local martingale, the PDE has several solutions, and the expectation gives the smallest, a mathematical signature of bubbles.
- **Variable discounting.** With a short rate that depends on the state, the discount factor becomes $e^{-\int_t^T r(s, X_s)\,ds}$, and the PDE's $-ru$ term becomes $-r(t, x)\,u$. This is how bond prices in short-rate models solve PDEs ([Short-Rate Models](#/lesson/short-rate-models)).
- **Several factors.** With $d$ correlated drivers, the PDE gains mixed derivatives $\rho_{ij}b_ib_j\,u_{x_ix_j}$, one for each pair of variables.
- **Nonlinear Feynman–Kac.** When the pricing equation is nonlinear, for example with different rates for borrowing and lending, or with credit and funding adjustments, the expectation becomes a **backward SDE** (Pardoux and Peng, 1990). BSDEs are the natural language of XVA ([Counterparty Risk & XVA](#/lesson/xva)).
:::

:::callout key Key takeaways
- Delta hedging removes the random term, and no-arbitrage makes the hedged portfolio earn $r$, giving the Black–Scholes PDE $V_t + \tfrac12\sigma^2S^2V_{SS} + rSV_S - rV = 0$.
- The real-world drift $\mu$ drops out. In Greek terms, theta pays for gamma, adjusted for financing.
- Feynman–Kac: a linear PDE with terminal condition $g$ is solved by a discounted expectation of $g(X_T)$, where the PDE's coefficients give $X$'s drift and volatility.
- For Black–Scholes, that expectation uses drift $r$: risk-neutral pricing.
- Choose the method by the problem: PDEs in low dimensions and for American exercise, Monte Carlo in high dimensions, Fourier when the characteristic function is known.
:::

:::quiz
Q: In the derivation, why does the hedged portfolio earn the risk-free rate?
+ Because choosing $\Delta = V_S$ removes all randomness, and riskless portfolios must earn $r$ to prevent arbitrage
- Because investors are risk-neutral
- Because the stock drift equals $r$ in the real world
H: With $\Delta = V_S$ the $dW$ terms cancel, so the portfolio's change over the next instant is known for sure. If a riskless portfolio earned more or less than the bank account, what could a trader do?
E: Instantaneously riskless + no arbitrage ⟹ return $r$. No assumption about preferences is needed.

Q: By Feynman–Kac, the solution of $u_t + 0.03\,x\,u_x + \tfrac12(0.2x)^2u_{xx} - 0.03u = 0$, $u(T,x) = g(x)$, is a discounted expectation where $X$ has drift…
+ $0.03X$
- $0$
- $0.2X$
- The real-world drift
H: Feynman–Kac matches each term of the PDE to the process $X$: the coefficient of $u_x$ is the drift of $X$, and the coefficient of $\tfrac12 u_{xx}$ is its variance rate. Read off the $u_x$ coefficient.
E: The first-order coefficient is the drift of $X$ under the pricing measure.

Q: An option has $\Gamma = 0.02$, $\Delta = 0.5$, $V = 10$, $S = 100$, $\sigma = 0.2$, $r = 0.05$. What is $\Theta$ (per year) according to the BS PDE?
H: $\Theta = rV - rS\Delta - \tfrac12\sigma^2S^2\Gamma$.
= 0.5 - 2.5 - 4
E: $0.05(10) - 0.05(100)(0.5) - \tfrac12(0.04)(10000)(0.02) = 0.5 - 2.5 - 4 = -6$.

Q: Which method suffers most from the curse of dimensionality?
- Monte Carlo
+ Finite-difference PDE solvers
- Closed-form formulas
H: Count grid points: 100 points per state variable means $100^d$ points for $d$ variables, while Monte Carlo's error shrinks like $1/\sqrt{N}$ in any dimension. Which method needs a grid?
E: Grids grow exponentially with the number of state variables; Monte Carlo's error rate doesn't.

Q: Which quantity does NOT appear in the Black–Scholes PDE?
+ The stock's real-world drift $\mu$
- Volatility $\sigma$
- The risk-free rate $r$
- Gamma
H: Delta hedging removes the stock's random moves from the portfolio. Which input describes how the stock moves on average, and does it survive the hedge?
E: Delta hedging cancels the $\mu$ terms.
:::
