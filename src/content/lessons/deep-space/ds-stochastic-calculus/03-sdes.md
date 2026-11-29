---
id: sdes
title: Stochastic Differential Equations
summary: Solving and simulating SDEs — Ornstein–Uhlenbeck, integrating factors, and Euler–Maruyama vs. Milstein schemes.
minutes: 24
xp: 80
tags: stochastic calculus, sde, simulation
---

Most quant models are written as **stochastic differential equations**:
$$dX_t = a(t, X_t)\,dt + b(t, X_t)\,dW_t.$$
Some can be solved in closed form; most must be simulated. You need both skills.

## Existence and uniqueness

If $a$ and $b$ are Lipschitz in $x$ (they can't change too fast) and grow at most linearly, the SDE has a unique solution with continuous paths. Square-root diffusions like CIR ($b = \sigma\sqrt x$) violate Lipschitz at zero but are still well posed — a reminder that the textbook conditions are sufficient, not necessary.

## Solved example 1: GBM

$dS = \mu S\,dt + \sigma S\,dW$ has solution $S_t = S_0e^{(\mu - \sigma^2/2)t + \sigma W_t}$ (from Itô's lemma on $\ln S$).

## Solved example 2: Ornstein–Uhlenbeck

$$dX_t = \theta(\mu - X_t)\,dt + \sigma\,dW_t.$$

Use an **integrating factor**: apply Itô to $e^{\theta t}X_t$:
$$d\left(e^{\theta t}X_t\right) = \theta e^{\theta t}X_t\,dt + e^{\theta t}dX_t = \theta\mu e^{\theta t}\,dt + \sigma e^{\theta t}\,dW_t.$$
Integrate and multiply back:
$$X_t = X_0e^{-\theta t} + \mu\left(1 - e^{-\theta t}\right) + \sigma\int_0^t e^{-\theta(t - s)}\,dW_s.$$

The stochastic integral of a deterministic function is Gaussian, so $X_t$ is normal with
$$\E[X_t] = \mu + (X_0 - \mu)e^{-\theta t}, \qquad \Var(X_t) = \frac{\sigma^2}{2\theta}\left(1 - e^{-2\theta t}\right),$$
(variance by the Itô isometry). As $t \to \infty$: $N\!\left(\mu, \frac{\sigma^2}{2\theta}\right)$.

:::widget ou-process
{"theta": 2, "sigma": 1, "x0": 3}
:::

OU models interest rates (Vasicek), pairs-trading spreads, log volatility and commodity convenience yields.

## Numerical schemes

**Euler–Maruyama:**
$$X_{n+1} = X_n + a(X_n)\Delta t + b(X_n)\Delta W_n, \qquad \Delta W_n \sim N(0, \Delta t).$$

**Milstein** adds a correction from Itô's lemma applied to $b$:
$$X_{n+1} = X_n + a\,\Delta t + b\,\Delta W_n + \tfrac12 b\,b'\left((\Delta W_n)^2 - \Delta t\right).$$

## Strong vs. weak convergence

- **Strong** error measures pathwise accuracy, $\E|X_T - \hat X_T|$. Euler–Maruyama: order 0.5; Milstein: order 1.
- **Weak** error measures accuracy of expectations, $|\E[g(X_T)] - \E[g(\hat X_T)]|$. Euler: order 1.

For pricing European payoffs you need weak accuracy, so Euler is often fine. For path-dependent payoffs and hedging simulations, strong accuracy matters more.

:::callout warning Positivity
Euler on CIR or Heston variance can produce negative values, and then $\sqrt{v}$ fails. Practical fixes: full truncation ($v^+$ inside the square root), reflection, or exact/semi-exact schemes such as Andersen's QE scheme.
:::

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

:::quiz
Q: An OU process has $\theta = 2$, $\mu = 0$, $\sigma = 1$. What is its stationary variance?
= 0.25
E: $\sigma^2/(2\theta) = 1/4$.

Q: $X_0 = 5$, $\mu = 1$, $\theta = \ln 2$. What is $\E[X_1]$?
= 3 ~ 0.0001
E: $1 + (5 - 1)e^{-\ln 2} = 1 + 4 \times \tfrac12 = 3$.

Q: What is the strong order of convergence of the Euler–Maruyama scheme?
+ 0.5
- 1
- 1.5
- 2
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
E: Integrals of deterministic functions against Brownian motion are Gaussian with variance given by the Itô isometry.
:::
