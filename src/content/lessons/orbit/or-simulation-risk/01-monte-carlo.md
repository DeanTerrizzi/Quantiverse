---
id: monte-carlo
title: Monte Carlo Methods
summary: Pricing by simulation, the 1/√N law, and variance-reduction tricks that buy accuracy for free.
minutes: 24
xp: 75
tags: monte carlo, simulation, variance reduction
---

When a derivative's payoff depends on a whole path, on several assets, or on anything that makes the math ugly, quants simulate. **Monte Carlo** turns pricing into averaging — and its accuracy is governed by one inescapable law.

## Pricing as averaging

By risk-neutral pricing, $V_0 = e^{-rT}\E^{\Q}[\text{payoff}]$. So:

1. Simulate $N$ scenarios of the underlying under $\Q$.
2. Compute the payoff in each.
3. Average and discount: $\hat V = e^{-rT}\frac1N\sum_{i=1}^N \text{payoff}_i$.

The standard error is $\hat\sigma_{\text{payoff}}\,e^{-rT}/\sqrt N$, and a 95% confidence interval is $\hat V \pm 1.96\,\text{SE}$.

:::widget monte-carlo
{"logN": 4}
:::

## The 1/√N law

Error falls like $1/\sqrt N$, independent of dimension. That's both the curse and the blessing:

- **Curse:** 100× the work for one more digit.
- **Blessing:** a 100-asset basket option is no harder per path than a single-asset one. Grid-based PDE methods explode with dimension; Monte Carlo doesn't.

So the way to improve Monte Carlo is usually to **reduce the variance** of what you average, not to add paths.

## Variance reduction

**Antithetic variates.** For every normal draw $Z$, also use $-Z$ and average the two payoffs. For monotone payoffs the pair is negatively correlated, so its average has lower variance. Free and simple.

**Control variates.** If $Y$ has a known mean and is correlated with your payoff $X$, use
$$\hat X_{cv} = \bar X - b\left(\bar Y - \E[Y]\right), \qquad b^* = \frac{\Cov(X, Y)}{\Var(Y)}.$$
Classic choice: price an arithmetic Asian option using the geometric Asian (which has a closed form) as the control. Variance can drop by orders of magnitude.

**Importance sampling.** For rare events (deep OTM options, tail risk), sample more from the important region and reweight by the likelihood ratio.

**Quasi–Monte Carlo.** Replace random numbers with low-discrepancy sequences (Sobol, Halton) that fill space evenly; error can approach $1/N$ for smooth problems.

## Simulating paths

For path-dependent products, discretise time. For GBM, use the exact step:
$$S_{t+\Delta t} = S_t\exp\!\left((r - \tfrac12\sigma^2)\Delta t + \sigma\sqrt{\Delta t}\,Z\right).$$
For SDEs without exact solutions, use **Euler–Maruyama**:
$$X_{t+\Delta t} = X_t + a(X_t)\Delta t + b(X_t)\sqrt{\Delta t}\,Z,$$
which introduces a discretisation bias that shrinks as $\Delta t \to 0$.

:::exercise
id: mc-call
title: Price a call by Monte Carlo
--- prompt
Write `mc_call(S0, K, T, r, sigma, n, seed)` that prices a European call by simulating `n` terminal prices under the risk-neutral measure **with antithetic variates** (use `n // 2` normal draws `z` and also `-z`). Return the discounted average payoff. The Black–Scholes price for `(100, 100, 1, 0.05, 0.2)` is 10.4506.
--- starter
import numpy as np

def mc_call(S0, K, T, r, sigma, n=200_000, seed=0):
    rng = np.random.default_rng(seed)
    z = rng.standard_normal(n // 2)
    # simulate terminal prices for z and -z, average the payoffs, discount
    pass

print(mc_call(100, 100, 1.0, 0.05, 0.2))
--- solution
import numpy as np

def mc_call(S0, K, T, r, sigma, n=200_000, seed=0):
    rng = np.random.default_rng(seed)
    z = rng.standard_normal(n // 2)
    drift = (r - 0.5 * sigma**2) * T
    vol = sigma * np.sqrt(T)
    s_up = S0 * np.exp(drift + vol * z)
    s_dn = S0 * np.exp(drift - vol * z)
    payoff = 0.5 * (np.maximum(s_up - K, 0) + np.maximum(s_dn - K, 0))
    return np.exp(-r * T) * payoff.mean()

print(mc_call(100, 100, 1.0, 0.05, 0.2))
--- tests
price = mc_call(100, 100, 1.0, 0.05, 0.2, n=400_000, seed=1)
assert price is not None, "Return the price"
assert abs(price - 10.4506) < 0.06, f"Price {price:.4f} is too far from Black-Scholes 10.4506"
deep_otm = mc_call(100, 200, 0.5, 0.05, 0.2, n=100_000, seed=2)
assert 0 <= deep_otm < 0.01, "A deep out-of-the-money call should be nearly worthless"
assert abs(mc_call(100, 100, 1.0, 0.05, 0.2, seed=3) - mc_call(100, 100, 1.0, 0.05, 0.2, seed=3)) < 1e-12, "Use the seed"
--- hint
Terminal prices: `S0 * np.exp((r - 0.5*sigma**2)*T + sigma*np.sqrt(T)*z)`, and the same with `-z`. Average the two payoff arrays, take the mean and multiply by `np.exp(-r*T)`.
:::

:::callout interview Interview insight
"Your Monte Carlo price has a standard error of 0.05 with 10,000 paths; how many paths for 0.01?" — 250,000. Then mention variance reduction as the smarter alternative.
:::

:::quiz
Q: A Monte Carlo estimate uses 40,000 paths and has standard error 0.02. What is its standard error with 160,000 paths?
= 0.01
E: Quadrupling paths halves the error: $0.02/2 = 0.01$.

Q: Which variance-reduction method uses an instrument with a known expected value?
- Antithetic variates
+ Control variates
- Importance sampling
- Bootstrapping
E: Control variates subtract the observed error in a correlated quantity whose true mean is known.

Q: Why does Monte Carlo handle high-dimensional problems better than grid-based PDE solvers?
+ Its error rate $1/\sqrt N$ does not depend on the number of dimensions
- It is always faster for any problem
- It needs no random numbers
- PDEs cannot price options
E: Grids grow exponentially with dimension; Monte Carlo's convergence rate doesn't.

Q: With control variate $Y$, $\Cov(X, Y) = 4$ and $\Var(Y) = 5$. What is the optimal coefficient $b^*$?
= 0.8
E: $b^* = \Cov(X,Y)/\Var(Y) = 4/5 = 0.8$.

Q: Euler–Maruyama discretisation introduces…
+ A bias that shrinks as the time step gets smaller
- No error at all
- An error that grows with the number of paths
E: It approximates the SDE over each step; smaller steps reduce the discretisation bias.
:::
