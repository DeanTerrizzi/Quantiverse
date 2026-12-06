---
id: finite-differences
title: Finite-Difference Methods
summary: Solving pricing PDEs on a grid — explicit, implicit and Crank–Nicolson schemes, stability and the Thomas algorithm.
minutes: 36
xp: 80
tags: numerical methods, pde, finite differences
requires: feynman-kac, american-lsm
---

Most pricing PDEs have no formula for their solution, so we solve them numerically. **Finite-difference (FD) methods** lay a grid of points over prices and times, replace each derivative in the PDE with a difference between neighbouring grid values, and step backwards in time from the payoff.

When a problem has one to three random factors, FD methods are often the most accurate and fastest tool, and they give smooth Greeks almost for free. This lesson builds the grid, the three classic schemes for stepping it, and the tricks that make them work in practice.

## The grid

It's convenient to count time backwards, as the **time to maturity** $\tau = T - t$. Expiry is then $\tau = 0$, and the payoff is where the calculation starts. In $\tau$, the Black–Scholes PDE ([Feynman–Kac & the Black–Scholes PDE](#/lesson/feynman-kac)) reads

$$V_\tau = \tfrac12\sigma^2S^2V_{SS} + rSV_S - rV$$

Lay a grid of prices $S_i = i\,\Delta S$ for $i = 0, \dots, I$, and of times $\tau_n = n\,\Delta\tau$. Write $V_i^n$ for the approximate option value at price $S_i$ and time level $\tau_n$. The superscript $n$ is a label, not a power. The starting values are the payoff, $V_i^0 = \text{payoff}(S_i)$, and each step computes the next time level from the current one.

## Difference approximations

A derivative is a slope, and on a grid a slope can be estimated from neighbouring values:

$$V_S \approx \frac{V_{i+1} - V_{i-1}}{2\Delta S}, \qquad V_{SS} \approx \frac{V_{i+1} - 2V_i + V_{i-1}}{\Delta S^2}$$

:::symbols
**In words:** delta is the rise between the two neighbours divided by the distance between them. Gamma is how much the slope changes from the left gap to the right gap, per unit of price.
$V_{i-1}, V_i, V_{i+1}$ — the option values at three neighbouring prices
$\Delta S$ — the spacing between grid prices
:::

Both formulas are **second-order accurate**: their error shrinks like $\Delta S^2$, so halving the spacing cuts the error about fourfold. A **first-order** formula's error shrinks only like the spacing itself.

For example, a one-year call with strike 100, $r = 5\%$ and $\sigma = 20\%$ is worth 9.2151, 10.4506 and 11.7611 at stock prices 98, 100 and 102. With $\Delta S = 2$, the estimated delta is $(11.7611 - 9.2151)/4 = 0.6365$, against the exact 0.6368. The estimated gamma is $(11.7611 - 20.9012 + 9.2151)/4 \approx 0.0188$, matching the exact value to four decimals.

Substituting these into the PDE gives, at each grid point, a weighted sum of the point and its two neighbours, which we write $(\mathcal{L}V)_i = a_iV_{i-1} + b_iV_i + c_iV_{i+1}$. The weights $a_i$, $b_i$ and $c_i$ depend on $S_i$, $\sigma$ and $r$.

For example, take a put with strike 100 on a coarse grid with $\Delta S = 10$, $\sigma = 20\%$ and $r = 5\%$. At expiry it's worth 10, 0 and 0 at prices 90, 100 and 110. At $S = 100$ the estimates are $V_{SS} \approx 10/100 = 0.1$ and $V_S \approx -10/20 = -0.5$, so

$$\begin{aligned} V_\tau &\approx \tfrac12(0.04)(10{,}000)(0.1) + 0.05(100)(-0.5) - 0 \\ &= 20 - 2.5 = 17.5 \end{aligned}$$

One time step of $\Delta\tau = 0.01$ years raises the at-the-money value from 0 to about 0.175. The kink in the payoff is starting to smooth out, as it should.

## Three schemes

The schemes differ in *when* they evaluate the spatial terms.

**Explicit (forward Euler):** use the current time level.

$$V^{n+1} = V^n + \Delta\tau\,\mathcal{L}V^n$$

Each new value is a direct formula in old ones, exactly the calculation above, so steps are simple and fast. But the scheme is only **conditionally stable**: if the time step is too large, small errors grow from step to step until they swamp the answer.

To see why, take a zigzag of errors, $+1, -1, +1, -1, \dots$, in the heat equation $u_\tau = u_{xx}$. One explicit step multiplies the zigzag by $1 - 4\lambda$, where $\lambda = \Delta\tau/\Delta x^2$. With $\lambda = 0.4$ the factor is $-0.6$, and the zigzag dies away. With $\lambda = 0.6$ the factor is $-1.4$, and after ten steps the zigzag is 29 times larger. Stability needs $\lambda \le \tfrac12$.

For Black–Scholes the same condition becomes, roughly,

$$\Delta\tau \lesssim \frac{\Delta S^2}{\sigma^2 S_{\max}^2}$$

where $S_{\max}$ is the top of the grid. With $\sigma = 20\%$, $S_{\max} = 300$ and $\Delta S = 1$, that's $\Delta\tau \le 1/3{,}600$ of a year: at least 3,600 steps for a one-year option. Halve $\Delta S$ and you need four times as many time steps.

**Implicit (backward Euler):** use the *new* time level.

$$V^{n+1} - \Delta\tau\,\mathcal{L}V^{n+1} = V^n$$

The new values now appear on both sides, so each step means solving a system of linear equations. In return, the scheme is **unconditionally stable**: any time step works. Its error shrinks only like $\Delta\tau$ (first-order in time).

**Crank–Nicolson:** average the two.

$$V^{n+1} - \tfrac{\Delta\tau}{2}\mathcal{L}V^{n+1} = V^n + \tfrac{\Delta\tau}{2}\mathcal{L}V^n$$

It's second-order in both time and price, and unconditionally stable, which makes it the default choice. Its weakness: payoffs with kinks or jumps, such as the strike of a vanilla or a digital's step, can cause false oscillations in the Greeks, because Crank–Nicolson barely damps the fastest zigzags. **Rannacher smoothing**, running a few implicit steps first, fixes this.

:::callout key Key idea
Explicit = simple but conditionally stable. Implicit = stable, first order. Crank–Nicolson = stable and second order, but smooth the start. All three are just different ways to step the same discretised PDE.
:::

## The Thomas algorithm

Each grid point only links to its two neighbours, so the implicit and Crank–Nicolson systems are **tridiagonal**: written as a matrix, the only non-zero entries lie on the main diagonal and the diagonals just above and below it.

$$\alpha_iV_{i-1} + \beta_iV_i + \gamma_iV_{i+1} = d_i$$

Gaussian elimination specialised to this shape, the **Thomas algorithm**, solves it in $O(I)$ operations: one sweep forwards to remove the below-diagonal entries, and one sweep back to read off the answers. So an implicit step costs about the same as an explicit one.

```python
def thomas(a, b, c, d):
    """Solve a tridiagonal system: a below, b on, c above the diagonal; d the right side."""
    n = len(d)
    cp, dp = [0.0] * n, [0.0] * n
    cp[0], dp[0] = c[0] / b[0], d[0] / b[0]
    for i in range(1, n):                     # forward sweep: clear the below-diagonal
        m = b[i] - a[i] * cp[i - 1]
        cp[i] = c[i] / m if i < n - 1 else 0.0
        dp[i] = (d[i] - a[i] * dp[i - 1]) / m
    x = [0.0] * n
    x[-1] = dp[-1]
    for i in range(n - 2, -1, -1):            # back substitution
        x[i] = dp[i] - cp[i] * x[i + 1]
    return x
```

It needs no row swaps when the diagonal entries outweigh their neighbours (the matrix is **diagonally dominant**), as they usually do in pricing.

## Boundary conditions

The grid has edges, and the values there must be set by reasoning about the option:

- **At $S = 0$:** a stock that hits zero stays there, so a call is worth 0, and a put is certain to pay $K$ at expiry, worth $Ke^{-r\tau}$ today.
- **At $S_{\max}$**, several times the strike: a call is almost certain to be exercised, so it's worth about $S - Ke^{-r\tau}$. Alternatively, impose $V_{SS} = 0$, which says the value is a straight line in $S$ there.

## American options on a grid

At each time step, no value may fall below the payoff: $V_i \ge \text{payoff}(S_i)$ ([American Options & Longstaff–Schwartz](#/lesson/american-lsm)). For the explicit scheme, simply raise any value below the payoff after the step. For implicit and Crank–Nicolson steps, the cleanest approach solves the linear complementarity problem exactly, with **projected SOR** (an iterative solver that applies the floor during every sweep) or a **penalty method** (which adds a large term pushing values up wherever they fall below the payoff).

## Greeks from the grid

Delta and gamma come straight from differences of neighbouring grid values at today's price, exactly as in the example above, and theta from consecutive time levels. They're smooth and essentially free, unlike Monte Carlo Greeks. Vega and rho need the PDE solved again with $\sigma$ or $r$ nudged.

:::callout tip Practical accuracy tips
Place a grid node exactly at the strike (or average the payoff over the cell), use a non-uniform grid concentrated near the spot and strike, transform to log-space for constant coefficients, and check convergence by refining the grid.
:::

In log-space, with $x = \ln S$, the PDE becomes $V_\tau = \tfrac12\sigma^2V_{xx} + (r - \tfrac12\sigma^2)V_x - rV$, whose coefficients don't depend on the price. A uniform grid in $x$ is then automatically finer at low prices and coarser at high ones.

:::reveal Going deeper: stability theory, upwinding and several dimensions
- **Von Neumann analysis.** Each scheme multiplies a wave of frequency $\theta$ by an **amplification factor** per step. For the heat equation, the zigzag ($\theta = \pi$) gets $1 - 4\lambda$ (explicit), $1/(1 + 4\lambda)$ (implicit) and $(1 - 2\lambda)/(1 + 2\lambda)$ (Crank–Nicolson). The last has size below 1 for every $\lambda$, so it's stable, but it approaches $-1$ for large $\lambda$: at $\lambda = 10$ it's $-19/21$, so zigzags flip sign each step and shrink by only about 10%. That's the mechanism behind Crank–Nicolson's oscillating Greeks.
- **Lax equivalence.** For a consistent linear scheme, stability is equivalent to convergence: the scheme's answers approach the true solution as the grid is refined if and only if errors can't grow.
- **Upwinding.** When the drift term dominates the diffusion term (low volatility, or a coarse grid), the central-difference weights can turn negative and produce oscillations. One-sided **upwind** differences in the direction the drift moves restore stability, at the cost of first-order accuracy there.
- **Several dimensions.** For models with two or three factors, such as Heston's stochastic volatility, **alternating-direction implicit** (ADI) schemes, for example Craig–Sneyd and Hundsdorfer–Verwer, split each step into one-dimensional implicit solves, so each solve is still tridiagonal ([The Volatility Surface & Stochastic Volatility](#/lesson/vol-surface)).
:::

:::callout key Key takeaways
- Finite differences replace derivatives with differences on a grid, starting from the payoff at expiry and stepping in time to maturity.
- Central differences give delta and gamma with error proportional to $\Delta S^2$.
- Explicit steps are simple but stable only for small time steps ($\Delta\tau \propto \Delta S^2$). Implicit steps are always stable but first order in time. Crank–Nicolson is stable and second order, with Rannacher smoothing for kinked payoffs.
- Implicit systems are tridiagonal, and the Thomas algorithm solves them in $O(I)$ operations.
- Boundary conditions come from reasoning about the option at the grid's edges, and American options add a floor at the payoff, applied by projection or penalties.
:::

:::quiz
Q: An explicit scheme is stable with $\Delta S = 1$ and $\Delta\tau = 0.0004$. If you refine to $\Delta S = 0.5$, roughly what time step keeps it stable?
= 0.0001
H: For the explicit scheme, the largest stable time step scales with $\Delta S^2$. Halving $\Delta S$ multiplies $\Delta S^2$ by what?
E: The stability limit scales with $\Delta S^2$, so $\Delta\tau$ must fall by a factor of 4.

Q: Which scheme is second-order accurate in time and unconditionally stable?
- Explicit
- Fully implicit
+ Crank–Nicolson
H: One scheme averages an explicit and an implicit step. It inherits the stability of the implicit one and gains second-order accuracy from the averaging.
E: Crank–Nicolson averages explicit and implicit steps, gaining second-order time accuracy.

Q: What is the cost of solving a tridiagonal system with $I$ unknowns using the Thomas algorithm?
+ $O(I)$
- $O(I^2)$
- $O(I^3)$
- $O(\log I)$
H: The Thomas algorithm makes one pass forward (elimination) and one pass back (substitution), each touching every unknown once.
E: Forward elimination and back substitution each take a linear pass.

Q: Why can Crank–Nicolson produce oscillating Greeks for a digital option?
+ The discontinuous payoff excites high-frequency modes that CN damps poorly
- Because it is unstable
- Because the grid is too coarse in time only
H: A digital's payoff jumps at the strike. Crank–Nicolson is stable but barely damps high-frequency wiggles. What does a jump in the payoff create?
E: CN is stable but not strongly damping; Rannacher smoothing (initial implicit steps) removes the oscillations.

Q: Using $V_{i-1} = 4.0$, $V_i = 5.0$, $V_{i+1} = 6.5$ and $\Delta S = 1$, what is the central-difference estimate of gamma?
= 0.5
H: Central-difference gamma: $\Gamma \approx (V_{i+1} - 2V_i + V_{i-1})/\Delta S^2$.
E: $(6.5 - 2(5.0) + 4.0)/1^2 = 0.5$.
:::
