---
id: feynman-kac
title: Feynman–Kac & the Black–Scholes PDE
summary: Two ways to price — PDEs and expectations — and the theorem that shows they are the same thing.
minutes: 24
xp: 80
tags: pde, feynman-kac, black-scholes
---

There are two great roads to a derivative's price: solve a **partial differential equation**, or compute an **expectation**. The Feynman–Kac theorem shows they lead to the same place — and knowing both lets you choose the better tool for each problem.

## Deriving the Black–Scholes PDE

Let $V(t, S)$ be the option value with $dS = \mu S\,dt + \sigma S\,dW$. By Itô's lemma,
$$dV = \left(V_t + \mu S V_S + \tfrac12\sigma^2S^2V_{SS}\right)dt + \sigma S V_S\,dW.$$

Form the portfolio $\Pi = V - \Delta S$ (long option, short $\Delta$ shares). Its change is
$$d\Pi = dV - \Delta\,dS = \left(V_t + \tfrac12\sigma^2S^2V_{SS}\right)dt + (V_S - \Delta)\,dS.$$

Choose $\Delta = V_S$: the risky term vanishes. A riskless portfolio must earn the risk-free rate, $d\Pi = r\Pi\,dt = r(V - SV_S)\,dt$. Equating:

$$\boxed{\;V_t + \tfrac12\sigma^2S^2V_{SS} + rSV_S - rV = 0\;}$$

with terminal condition $V(T, S) = \text{payoff}(S)$. The real-world drift $\mu$ has disappeared — hedging removes it.

## Reading the PDE

In Greek terms: $\Theta + \frac12\sigma^2S^2\Gamma + rS\Delta - rV = 0$. A delta-hedged option's time decay exactly pays for its gamma, adjusted for financing. Every European payoff satisfies the *same* PDE; only the terminal and boundary conditions differ.

## The Feynman–Kac theorem

Consider the PDE
$$u_t + a(t, x)\,u_x + \tfrac12 b(t, x)^2\,u_{xx} - r\,u = 0, \qquad u(T, x) = g(x).$$
Its solution is the expectation
$$u(t, x) = \E\left[e^{-r(T-t)}\,g(X_T)\,\middle|\,X_t = x\right], \qquad dX_s = a(s, X_s)\,ds + b(s, X_s)\,dW_s.$$

Apply it to Black–Scholes: $a = rS$, $b = \sigma S$. The PDE solution is $e^{-r(T-t)}\E[g(S_T)]$ where $S$ follows GBM **with drift $r$** — precisely risk-neutral pricing.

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

## Solving Black–Scholes directly

With $x = \ln S$ and time-to-expiry $\tau = T - t$, the BS PDE becomes a constant-coefficient diffusion, which a further change of variables turns into the **heat equation** $u_\tau = \frac12\sigma^2u_{xx}$. The heat kernel (a Gaussian) convolved with the payoff produces the $N(d_1), N(d_2)$ formula. Black and Scholes found it essentially this way.

:::widget delta-hedging
{"implied": 0.2, "realized": 0.2}
:::

:::quiz
Q: In the derivation, why does the hedged portfolio earn the risk-free rate?
+ Because choosing $\Delta = V_S$ removes all randomness, and riskless portfolios must earn $r$ to prevent arbitrage
- Because investors are risk-neutral
- Because the stock drift equals $r$ in the real world
E: Instantaneously riskless + no arbitrage ⟹ return $r$. No assumption about preferences is needed.

Q: By Feynman–Kac, the solution of $u_t + 0.03\,x\,u_x + \tfrac12(0.2x)^2u_{xx} - 0.03u = 0$, $u(T,x) = g(x)$, is a discounted expectation where $X$ has drift…
+ $0.03X$
- $0$
- $0.2X$
- The real-world drift
E: The first-order coefficient is the drift of $X$ under the pricing measure.

Q: An option has $\Gamma = 0.02$, $\Delta = 0.5$, $V = 10$, $S = 100$, $\sigma = 0.2$, $r = 0.05$. What is $\Theta$ (per year) according to the BS PDE?
H: $\Theta = rV - rS\Delta - \tfrac12\sigma^2S^2\Gamma$.
= 0.5 - 2.5 - 4
E: $0.05(10) - 0.05(100)(0.5) - \tfrac12(0.04)(10000)(0.02) = 0.5 - 2.5 - 4 = -6$.

Q: Which method suffers most from the curse of dimensionality?
- Monte Carlo
+ Finite-difference PDE solvers
- Closed-form formulas
E: Grids grow exponentially with the number of state variables; Monte Carlo's error rate doesn't.

Q: Which quantity does NOT appear in the Black–Scholes PDE?
+ The stock's real-world drift $\mu$
- Volatility $\sigma$
- The risk-free rate $r$
- Gamma
E: Delta hedging cancels the $\mu$ terms.
:::
