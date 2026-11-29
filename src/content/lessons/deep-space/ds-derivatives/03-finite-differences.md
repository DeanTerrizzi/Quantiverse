---
id: finite-differences
title: Finite-Difference Methods
summary: Solving pricing PDEs on a grid — explicit, implicit and Crank–Nicolson schemes, stability and the Thomas algorithm.
minutes: 24
xp: 80
tags: numerical methods, pde, finite differences
---

When a pricing problem has one to three state variables, **finite-difference (FD) methods** are often the most accurate and fastest tool — and they give smooth Greeks for free. They replace derivatives with differences on a grid and march backward from the payoff.

## The grid

Work with time-to-maturity $\tau = T - t$ and a grid $S_i = i\,\Delta S$ ($i = 0, \dots, I$), $\tau_n = n\,\Delta\tau$. Let $V_i^n \approx V(S_i, \tau_n)$. In $\tau$, the Black–Scholes PDE reads
$$V_\tau = \tfrac12\sigma^2S^2V_{SS} + rSV_S - rV,$$
with initial condition $V_i^0 = \text{payoff}(S_i)$.

## Difference approximations

$$V_S \approx \frac{V_{i+1} - V_{i-1}}{2\Delta S}, \qquad V_{SS} \approx \frac{V_{i+1} - 2V_i + V_{i-1}}{\Delta S^2},$$
both second-order accurate. Collect the spatial terms as $(\mathcal{L}V)_i = a_iV_{i-1} + b_iV_i + c_iV_{i+1}$.

## Three schemes

**Explicit (forward Euler):** $V^{n+1} = V^n + \Delta\tau\,\mathcal{L}V^n$. Each new value is a direct formula of old values — simple and fast per step, but only **conditionally stable**: roughly $\Delta\tau \lesssim \frac{\Delta S^2}{\sigma^2 S_{\max}^2}$. Halve $\Delta S$ and you need four times as many time steps.

**Implicit (backward Euler):** $V^{n+1} - \Delta\tau\,\mathcal{L}V^{n+1} = V^n$. Requires solving a tridiagonal linear system each step, but is **unconditionally stable**. First-order in time.

**Crank–Nicolson:** average the two:
$$V^{n+1} - \tfrac{\Delta\tau}{2}\mathcal{L}V^{n+1} = V^n + \tfrac{\Delta\tau}{2}\mathcal{L}V^n.$$
Second-order in both time and space, unconditionally stable — the default choice. Its weakness: non-smooth payoffs (the kink at the strike, digitals) can cause spurious oscillations in Greeks. **Rannacher smoothing** — a few implicit steps first — fixes this.

## The Thomas algorithm

Implicit schemes produce tridiagonal systems $\alpha_iV_{i-1} + \beta_iV_i + \gamma_iV_{i+1} = d_i$. Gaussian elimination specialised to tridiagonal matrices (the **Thomas algorithm**) solves them in $O(I)$ operations, so implicit steps cost about the same as explicit ones.

## Boundary conditions

- At $S = 0$: a call is worth 0; a put is worth $Ke^{-r\tau}$.
- At $S_{\max}$ (several times the strike): a call ≈ $S - Ke^{-r\tau}$, or impose $V_{SS} = 0$ (linearity).

## American options on a grid

After each time step, enforce $V_i \ge \text{payoff}(S_i)$. For Crank–Nicolson, the cleanest approach solves the linear complementarity problem with **projected SOR** or a penalty method.

## Greeks from the grid

Delta and gamma come straight from finite differences of the solution at $S_0$ — smooth and cheap, unlike Monte Carlo Greeks.

:::callout tip Practical accuracy tips
Place a grid node exactly at the strike (or average the payoff over the cell), use a non-uniform grid concentrated near the spot and strike, transform to log-space for constant coefficients, and check convergence by refining the grid.
:::

:::callout key Key idea
Explicit = simple but conditionally stable. Implicit = stable, first order. Crank–Nicolson = stable and second order, but smooth the start. All three are just different ways to step the same discretised PDE.
:::

:::quiz
Q: An explicit scheme is stable with $\Delta S = 1$ and $\Delta\tau = 0.0004$. If you refine to $\Delta S = 0.5$, roughly what time step keeps it stable?
= 0.0001
E: The stability limit scales with $\Delta S^2$, so $\Delta\tau$ must fall by a factor of 4.

Q: Which scheme is second-order accurate in time and unconditionally stable?
- Explicit
- Fully implicit
+ Crank–Nicolson
E: Crank–Nicolson averages explicit and implicit steps, gaining second-order time accuracy.

Q: What is the cost of solving a tridiagonal system with $I$ unknowns using the Thomas algorithm?
+ $O(I)$
- $O(I^2)$
- $O(I^3)$
- $O(\log I)$
E: Forward elimination and back substitution each take a linear pass.

Q: Why can Crank–Nicolson produce oscillating Greeks for a digital option?
+ The discontinuous payoff excites high-frequency modes that CN damps poorly
- Because it is unstable
- Because the grid is too coarse in time only
E: CN is stable but not strongly damping; Rannacher smoothing (initial implicit steps) removes the oscillations.

Q: Using $V_{i-1} = 4.0$, $V_i = 5.0$, $V_{i+1} = 6.5$ and $\Delta S = 1$, what is the central-difference estimate of gamma?
= 0.5
E: $(6.5 - 2(5.0) + 4.0)/1^2 = 0.5$.
:::
