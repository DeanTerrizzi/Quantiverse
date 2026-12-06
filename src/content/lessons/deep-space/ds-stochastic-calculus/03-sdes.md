---
id: sdes
title: Stochastic Differential Equations
summary: Solving and simulating SDEs — Ornstein–Uhlenbeck, integrating factors, and Euler–Maruyama vs. Milstein schemes.
minutes: 38
xp: 80
tags: stochastic calculus, sde, simulation
requires: itos-lemma
---

Most quant models are written as **stochastic differential equations** (SDEs): recipes for how a quantity changes from one instant to the next, part predictable trend and part random shock.

$$dX_t = a(t, X_t)\,dt + b(t, X_t)\,dW_t$$

:::symbols
**In words:** over a tiny time step, $X$ moves by a drift term plus a random term whose size can depend on where $X$ is.
$a(t, x)$ — the **drift** function: the expected rate of change when $X_t = x$
$b(t, x)$ — the **diffusion** (volatility) function: how strongly the noise moves $X$
$W_t$ — a standard Brownian motion, the source of randomness
:::

A **solution** is a process that satisfies the equation in its integral form, $X_t = X_0 + \int_0^t a\,ds + \int_0^t b\,dW_s$ ([The Itô Integral](#/lesson/ito-integral)). Some SDEs can be solved in closed form; most must be simulated. You need both skills, and this lesson covers both.

## Existence and uniqueness

Not every SDE has a sensible solution. The standard guarantee: if $a$ and $b$ are **Lipschitz** in $x$, meaning they can't change faster than some fixed rate, $|a(t, x) - a(t, y)| \le K|x - y|$, and they grow at most linearly in $x$, then the SDE has exactly one solution with continuous paths.

These conditions are sufficient, not necessary. Square-root diffusions such as the CIR interest-rate model, with $b = \sigma\sqrt{x}$, break the Lipschitz condition at zero, since $\sqrt{x}$ gets infinitely steep there, yet they're still well behaved.

## Solved example 1: GBM

$dS = \mu S\,dt + \sigma S\,dW$ has the solution $S_t = S_0e^{(\mu - \sigma^2/2)t + \sigma W_t}$, from Itô's lemma applied to $\ln S$ ([Itô's Lemma](#/lesson/itos-lemma)).

## Solved example 2: Ornstein–Uhlenbeck

The **Ornstein–Uhlenbeck** (OU) process is the standard model of something pulled back towards a long-run level:

$$dX_t = \theta(\mu - X_t)\,dt + \sigma\,dW_t$$

:::symbols
**In words:** $X$ is pulled towards $\mu$, more strongly the further away it is, while being kicked around by noise of constant size.
$\mu$ — the long-run mean that $X$ is pulled towards
$\theta$ — the speed of **mean reversion**: the gap to $\mu$ shrinks at rate $\theta$, with a half-life of $\ln 2/\theta$
$\sigma$ — the volatility of the random kicks
:::

To solve it, use an **integrating factor**, the same trick as for ordinary linear differential equations. Apply Itô's lemma to $e^{\theta t}X_t$. Because $e^{\theta t}$ has no random part, there's no Itô correction or cross term:

$$d\left(e^{\theta t}X_t\right) = \theta e^{\theta t}X_t\,dt + e^{\theta t}dX_t = \theta\mu e^{\theta t}\,dt + \sigma e^{\theta t}\,dW_t$$

The $X_t$ terms cancel, leaving no $X$ on the right. Integrate from 0 to $t$ and multiply back by $e^{-\theta t}$:

$$X_t = X_0e^{-\theta t} + \mu\left(1 - e^{-\theta t}\right) + \sigma\int_0^t e^{-\theta(t - s)}\,dW_s$$

The stochastic integral of a non-random function is normally distributed, so $X_t$ is normal, with

$$\E[X_t] = \mu + (X_0 - \mu)e^{-\theta t}, \qquad \Var(X_t) = \frac{\sigma^2}{2\theta}\left(1 - e^{-2\theta t}\right)$$

The mean follows from the first two terms, since the integral has mean zero; the variance comes from the Itô isometry. As $t \to \infty$, $X_t$ settles into its **stationary distribution**, $N\!\left(\mu, \frac{\sigma^2}{2\theta}\right)$.

For example, with $X_0 = 10$, $\mu = 4$, $\theta = 0.5$ and $\sigma = 1$, the half-life is $\ln 2/0.5 \approx 1.39$ years. After 2 years the expected value is $4 + 6e^{-1} \approx 6.21$, and the variance is $\frac{1}{1}\left(1 - e^{-2}\right) \approx 0.86$, approaching the stationary variance of 1.

In the simulation below, compare the **Sample std. dev.** with the theoretical **Stationary std. dev.**, $\sigma/\sqrt{2\theta}$. Then raise the **Mean-reversion speed θ**: paths snap back to $\mu$ faster, the half-life shrinks, and the band around $\mu$ narrows.

:::widget ou-process
{"theta": 1, "sigma": 0.8, "x0": 3}
:::

OU processes model interest rates (the Vasicek model), the spreads in pairs trading ([Cointegration & Pairs Trading](#/lesson/cointegration-pairs)), the logarithm of volatility, and commodity convenience yields.

## Numerical schemes

Most SDEs have no closed-form solution, so you simulate them on a grid of time steps $\Delta t$. The simplest scheme freezes the coefficients over each step. This is the **Euler–Maruyama** scheme:

$$\begin{gathered} X_{n+1} = X_n + a(X_n)\,\Delta t + b(X_n)\,\Delta W_n, \\ \Delta W_n \sim N(0, \Delta t) \end{gathered}$$

Freezing $b$ over the step ignores the fact that $b(X)$ itself moves during the step, by about $b'(X)\,b(X)\,\Delta W$. Accounting for that movement, using Itô's lemma on $b$, gives the **Milstein** scheme:

$$X_{n+1} = X_n + a\,\Delta t + b\,\Delta W_n + \tfrac12 b\,b'\left((\Delta W_n)^2 - \Delta t\right)$$

:::symbols
**In words:** the Euler step, plus a correction for how the volatility changes during the step.
$b, b'$ — the diffusion function and its derivative, both evaluated at $X_n$
$(\Delta W_n)^2 - \Delta t$ — a random term with mean zero, since $(\Delta W_n)^2$ averages $\Delta t$
:::

For example, for the CIR model $dX = \kappa(\bar x - X)\,dt + \sigma\sqrt{X}\,dW$, $b = \sigma\sqrt{x}$ and $b' = \sigma/(2\sqrt{x})$, so the correction is $\tfrac12 b\,b' = \tfrac14\sigma^2$: a constant, whatever the level of $X$. When $b$ is constant, as in OU, $b' = 0$ and Milstein is the same as Euler.

## Strong versus weak convergence

There are two ways to measure a scheme's error, and they suit different jobs:

- **Strong** error measures how far the simulated path ends from the true path driven by the same Brownian motion: $\E|X_T - \hat X_T|$. Euler–Maruyama has strong order 0.5; Milstein has order 1.
- **Weak** error measures the error in expectations: $|\E[g(X_T)] - \E[g(\hat X_T)]|$. Euler has weak order 1.

So halving $\Delta t$ cuts Euler's strong error by only about $\sqrt 2 \approx 1.4$, but its weak error by about 2. To price a European payoff, you need weak accuracy, so Euler is often fine. For path-dependent payoffs and hedging simulations, which depend on the paths themselves, strong accuracy matters more.

:::callout warning Positivity
Euler on CIR or Heston variance can produce negative values, and then $\sqrt{v}$ fails. Practical fixes: full truncation ($v^+$ inside the square root), reflection, or exact/semi-exact schemes such as Andersen's QE scheme.
:::

:::reveal Going deeper: uniqueness, exact simulation and multilevel Monte Carlo
- **Yamada–Watanabe.** In one dimension, pathwise uniqueness needs much less than Lipschitz: a diffusion coefficient that's Hölder continuous with exponent ½, as $\sqrt{x}$ is, is enough. That's why CIR is well posed.
- **Strong and weak solutions.** A strong solution is built from a given Brownian motion; a weak solution only needs *some* Brownian motion on *some* probability space. Tanaka's equation $dX = \operatorname{sign}(X)\,dW$ has weak solutions but no strong one.
- **Exact simulation.** OU can be simulated with no discretisation error at all, step by step: $X_{t+\Delta} = \mu + (X_t - \mu)e^{-\theta\Delta} + \sigma\sqrt{(1 - e^{-2\theta\Delta})/(2\theta)}\,Z$ with $Z \sim N(0, 1)$. CIR has an exact (non-central chi-squared) transition too.
- **Multilevel Monte Carlo.** Giles (2008) combines many cheap coarse-grid paths with a few expensive fine-grid corrections, built from the same Brownian increments. With Euler, this cuts the cost of reaching an accuracy $\varepsilon$ from about $\varepsilon^{-3}$ to about $\varepsilon^{-2}(\log\varepsilon)^2$.
:::

Now simulate an OU process with Euler–Maruyama, updating all paths at once with NumPy, and compare the terminal values with the exact mean and variance.

:::exercise
id: sde-euler-ou
title: Simulate an OU process with Euler–Maruyama
--- prompt
Write `simulate_ou(x0, theta, mu, sigma, T, steps, n_paths, seed)` that simulates `n_paths` Euler–Maruyama paths of $dX = \theta(\mu - X)dt + \sigma dW$ and returns an array of the **terminal values** $X_T$. The tests compare the sample mean and variance with the exact formulas.
--- starter
import numpy as np

def simulate_ou(x0, theta, mu, sigma, T, steps, n_paths, seed=0):
    rng = np.random.default_rng(seed)
    dt = T / steps
    x = np.full(n_paths, float(x0))
    # loop over time steps, updating all paths at once
    pass

xt = simulate_ou(2.0, 1.5, 0.0, 0.8, 1.0, 250, 50_000)
print(xt.mean(), xt.var())
--- solution
import numpy as np

def simulate_ou(x0, theta, mu, sigma, T, steps, n_paths, seed=0):
    rng = np.random.default_rng(seed)
    dt = T / steps
    x = np.full(n_paths, float(x0))
    for _ in range(steps):
        dw = rng.standard_normal(n_paths) * np.sqrt(dt)
        x = x + theta * (mu - x) * dt + sigma * dw
    return x

xt = simulate_ou(2.0, 1.5, 0.0, 0.8, 1.0, 250, 50_000)
print(xt.mean(), xt.var())
--- tests
import numpy as np
x0, th, mu, sg, T = 2.0, 1.5, 0.0, 0.8, 1.0
xt = simulate_ou(x0, th, mu, sg, T, 400, 80_000, seed=4)
assert xt is not None and len(xt) == 80_000, "Return one terminal value per path"
m_exact = mu + (x0 - mu) * np.exp(-th * T)
v_exact = sg**2 / (2 * th) * (1 - np.exp(-2 * th * T))
assert abs(xt.mean() - m_exact) < 0.01, f"Mean {xt.mean():.4f} vs exact {m_exact:.4f}"
assert abs(xt.var() / v_exact - 1) < 0.03, f"Variance {xt.var():.4f} vs exact {v_exact:.4f}"
--- hint
Inside the loop: `dw = rng.standard_normal(n_paths) * np.sqrt(dt)` then `x = x + theta*(mu - x)*dt + sigma*dw`. Return `x` after the loop.
:::

:::callout key Key takeaways
- An SDE $dX = a\,dt + b\,dW$ combines a drift and a state-dependent noise. Lipschitz and linear-growth conditions guarantee a unique solution, but aren't necessary.
- GBM is solved by Itô's lemma on $\ln S$; OU by the integrating factor $e^{\theta t}$.
- OU is Gaussian, with mean $\mu + (X_0 - \mu)e^{-\theta t}$, half-life $\ln 2/\theta$ and stationary variance $\sigma^2/(2\theta)$.
- Euler–Maruyama freezes the coefficients over each step; Milstein adds $\tfrac12 b\,b'\big((\Delta W)^2 - \Delta t\big)$.
- Strong error measures paths (Euler order 0.5, Milstein 1); weak error measures expectations (Euler order 1).
- Watch positivity for square-root processes: use full truncation or better schemes.
:::

:::quiz
Q: An OU process has $\theta = 2$, $\mu = 0$, $\sigma = 1$. What is its stationary variance?
= 0.25
H: In the long run, the pull back to the mean (strength $\theta$) balances the random kicks (size $\sigma$). The stationary variance of an OU process is $\sigma^2/(2\theta)$.
E: $\sigma^2/(2\theta) = 1/4$.

Q: $X_0 = 5$, $\mu = 1$, $\theta = \ln 2$. What is $\E[X_1]$?
= 3 ~ 0.0001
H: The OU mean decays toward $\mu$ exponentially: $\E[X_t] = \mu + (X_0 - \mu)e^{-\theta t}$. Note that $e^{-\ln 2} = \tfrac12$.
E: $1 + (5 - 1)e^{-\ln 2} = 1 + 4 \times \tfrac12 = 3$.

Q: What is the strong order of convergence of the Euler–Maruyama scheme?
+ 0.5
- 1
- 1.5
- 2
H: Strong order measures how fast the path-by-path error shrinks as the time step $\Delta t$ gets smaller. Euler–Maruyama's error is dominated by the Brownian steps, which have size about $\sqrt{\Delta t}$.
E: Pathwise error shrinks like $\sqrt{\Delta t}$; Milstein improves this to order 1.

Q: For the SDE $dX = 0.5\,X\,dW$ (no drift), what is the Milstein correction term coefficient multiplying $(\Delta W)^2 - \Delta t$?
H: The correction is $\tfrac12 b\,b'$ with $b(x) = 0.5x$.
+ $0.125\,X_n$
- $0.25\,X_n$
- $0.5\,X_n$
- 0
E: $\tfrac12 b\,b' = \tfrac12(0.5x)(0.5) = 0.125x$.

Q: Why is OU's terminal value normally distributed?
+ It is a linear function of a stochastic integral of a deterministic integrand, which is Gaussian
- Because all SDE solutions are normal
- Because the drift is zero
H: Solving the OU equation gives $X_T$ as a constant plus $\int_0^T \sigma e^{-\theta(T-s)}\,dW_s$. That integrand is a fixed, non-random function of time. What distribution does such an integral have?
E: Integrals of deterministic functions against Brownian motion are Gaussian with variance given by the Itô isometry.
:::
