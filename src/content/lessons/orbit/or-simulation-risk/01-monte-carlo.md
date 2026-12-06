---
id: monte-carlo
title: Monte Carlo Methods
summary: Pricing by simulation, the 1/√N law, and variance-reduction tricks that buy accuracy for free.
minutes: 34
xp: 75
tags: monte carlo, simulation, variance reduction
requires: risk-neutral-pricing, first-simulations
---

When a derivative's payoff depends on a whole price path, on several assets at once, or on anything else that makes the maths ugly, quants **simulate**. They use random numbers to generate thousands of possible futures, work out the payoff in each, and average. The method is called **Monte Carlo**, after the casino, a code name chosen by the scientists who developed it at Los Alamos in the 1940s.

Monte Carlo turns pricing into averaging, and its accuracy is governed by one inescapable law. This lesson covers that law, the tricks that beat it, and how to simulate whole paths.

## Pricing as averaging

From *Risk-Neutral Pricing*, a derivative's price is its discounted expected payoff under the risk-neutral measure: $V_0 = e^{-rT}\E^{\Q}[\text{payoff}]$. An expected value is a long-run average, so estimate it with an average:

1. Simulate $N$ scenarios of the underlying under $\Q$, with drift $r$.
2. Compute the payoff in each.
3. Average and discount: $\hat V = e^{-rT}\frac1N\sum_{i=1}^N \text{payoff}_i$.

How accurate is the answer? It's an average of $N$ independent draws, so by the square-root law from *Law of Large Numbers & the CLT* its standard error is

$$\text{SE} = \frac{\hat\sigma_{\text{payoff}}\,e^{-rT}}{\sqrt N}$$

:::symbols
**In words:** the typical error of a Monte Carlo price is the spread of the payoffs, discounted, divided by the square root of the number of paths.
$\hat\sigma_{\text{payoff}}$ — the standard deviation of the simulated payoffs
$N$ — the number of simulated paths
$e^{-rT}$ — the discount factor
:::

By the Central Limit Theorem the estimate is approximately normal, so a 95% confidence interval is $\hat V \pm 1.96\,\text{SE}$.

For example, 10,000 paths give an average discounted payoff of \$10.38, and the discounted payoffs have a standard deviation of \$14.70. The standard error is $14.70/\sqrt{10{,}000} = 0.147$, so the 95% interval is $10.38 \pm 0.29$: from \$10.09 to \$10.67. To shrink the standard error to 0.05, you'd need about $(0.147/0.05)^2 \approx 8.6$ times as many paths: roughly 86,000.

The lab prices a call by simulation, next to the exact Black–Scholes price. Quadruple the number of paths and watch the confidence interval only halve. Then switch on the variance-reduction tricks below and watch the standard error fall without adding a single path.

:::widget monte-carlo
{"logN": 4}
:::

## The 1/√N law

Monte Carlo's error falls like $1/\sqrt N$, whatever the number of dimensions: the number of random inputs each scenario needs. That's both the curse and the blessing:

- **Curse:** 100× the work for one more digit of accuracy.
- **Blessing:** an option on a basket of 100 stocks is no harder per path than one on a single stock. Grid-based methods, which solve the pricing PDE on a mesh of points, need about 100 points per dimension: $100^2 = 10{,}000$ points for two assets, but $100^{10} = 10^{20}$ for ten. Monte Carlo's cost per path grows only in proportion to the number of assets.

So the way to improve Monte Carlo is usually to **reduce the variance** of what you average, not to add paths.

## Variance reduction

**Antithetic variates.** For every normal draw $Z$, also use $-Z$, and average the two payoffs. If a payoff rises with the stock price, as a call's does, then a high payoff from $Z$ comes with a low one from $-Z$: the pair is negatively correlated, so its average varies much less than the average of two independent draws. It's free and simple, and it also makes the simulated draws perfectly symmetric.

**Control variates.** Suppose you also simulate a quantity $Y$ whose true mean you already know, and which is correlated with your payoff $X$. If $Y$'s sample average came out too high, $X$'s probably did too, so correct for it:

$$\hat X_{cv} = \bar X - b\left(\bar Y - \E[Y]\right), \qquad b^* = \frac{\Cov(X, Y)}{\Var(Y)}$$

:::symbols
**In words:** subtract a multiple of the control's visible error from your estimate; the best multiple is the regression slope of $X$ on $Y$.
$\bar X, \bar Y$ — the simulation averages of the payoff and of the control
$\E[Y]$ — the control's known true mean
$b$ — how much of the control's error to subtract; $b^*$ is the best choice
:::

With the best $b$, the variance falls by a factor of $1 - \rho^2$, where $\rho$ is the correlation between $X$ and $Y$. For example, if $\Var(X) = 25$, $\Var(Y) = 16$ and $\Cov(X, Y) = 18$, then $b^* = 18/16 = 1.125$ and $\rho = 18/(5 \times 4) = 0.9$. The variance drops to $1 - 0.81 = 0.19$ of its original size: the same accuracy with about a fifth of the paths.

A classic choice: price an **arithmetic Asian option**, whose payoff depends on the stock's average price over its life, using the geometric Asian option as the control. It averages prices by multiplying rather than adding, which gives it an exact formula. The two are extremely highly correlated, and variance can drop by a factor of 100 or more.

**Importance sampling.** For rare events, such as a deep out-of-the-money option or an extreme loss, most paths contribute nothing. Sample more from the region that matters and reweight each path to correct for the change.

**Quasi–Monte Carlo.** Replace random numbers with **low-discrepancy sequences** (Sobol, Halton), deterministic points that fill space more evenly than random ones, like a grid you can extend one point at a time. For smooth problems the error can approach $1/N$ instead of $1/\sqrt N$.

## Simulating paths

For **path-dependent** products, whose payoff depends on the route the price takes and not just where it ends, divide time into steps. For GBM there's an exact step, from *Geometric Brownian Motion*:

$$S_{t+\Delta t} = S_t\exp\!\left((r - \tfrac12\sigma^2)\Delta t + \sigma\sqrt{\Delta t}\,Z\right)$$

:::symbols
**In words:** each step multiplies the price by a random lognormal factor, with no approximation at all.
$\Delta t$ — the length of each time step
$Z$ — a fresh standard normal draw for each step
:::

For models without an exact solution, written as a **stochastic differential equation** (SDE), use the **Euler–Maruyama** scheme:

$$X_{t+\Delta t} = X_t + a(X_t)\Delta t + b(X_t)\sqrt{\Delta t}\,Z$$

:::symbols
**In words:** take a small step forward, assuming the drift and volatility stay fixed at their current values during the step.
$a(X_t)$ — the drift: the expected rate of change at the current value
$b(X_t)$ — the volatility at the current value
:::

It introduces a **discretisation bias**, because the drift and volatility really change during each step. The bias shrinks as $\Delta t \to 0$. With big steps Euler can even produce impossible values: applied to GBM, a large step and a big negative shock give a negative stock price.

Now write a Monte Carlo pricer with antithetic variates.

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

:::reveal Going deeper: reweighting, convergence orders and multilevel Monte Carlo
- **Importance sampling in one line.** To estimate $\E[f(Z)]$ with $Z \sim N(0,1)$, draw from $N(\mu, 1)$ instead and weight each sample by the likelihood ratio $e^{-\mu Z + \mu^2/2}$. Choosing $\mu$ near the region that matters, such as the strike of a deep out-of-the-money option, can cut variance enormously.
- **Weak and strong convergence.** Euler–Maruyama's error in *prices* (weak error) shrinks in proportion to $\Delta t$, but its error in individual *paths* (strong error) shrinks only like $\sqrt{\Delta t}$. The **Milstein** scheme adds a correction term that improves strong convergence to order $\Delta t$.
- **Multilevel Monte Carlo** (Giles, 2008). Combine many cheap paths with coarse time steps and a few expensive paths with fine ones, simulating the *differences* between levels with shared random numbers. To reach accuracy $\varepsilon$, the cost falls from about $\varepsilon^{-3}$ to about $\varepsilon^{-2}$.
- **Greeks by simulation.** Bump the input and reprice using the *same* random numbers (common random numbers), so that the noise cancels in the difference; or use pathwise and likelihood-ratio estimators, which need no bumping.
:::

:::callout key Key takeaways
- Monte Carlo prices by averaging simulated payoffs under $\Q$ and discounting; report the standard error, $\hat\sigma e^{-rT}/\sqrt N$, and a confidence interval.
- Error falls like $1/\sqrt N$: four times the paths halves it. But the rate doesn't depend on dimension, which is why Monte Carlo wins for many-asset problems.
- Reduce variance instead of adding paths: antithetic variates, control variates (variance × $(1 - \rho^2)$), importance sampling and quasi–Monte Carlo.
- Simulate GBM with the exact step; for other SDEs, Euler–Maruyama's bias shrinks with the step size.
:::

:::quiz
Q: A Monte Carlo estimate uses 40,000 paths and has standard error 0.02. What is its standard error with 160,000 paths?
= 0.01
H: Monte Carlo error shrinks like $1/\sqrt{N}$. 160,000 paths is 4 times 40,000.
E: Quadrupling paths halves the error: $0.02/2 = 0.01$.

Q: Which variance-reduction method uses an instrument with a known expected value?
- Antithetic variates
+ Control variates
- Importance sampling
- Bootstrapping
H: One method pairs your simulation with a related quantity whose true average you already know, and corrects your estimate using the error you see in it. Its name says it \"controls\" the error.
E: Control variates subtract the observed error in a correlated quantity whose true mean is known.

Q: Why does Monte Carlo handle high-dimensional problems better than grid-based PDE solvers?
+ Its error rate $1/\sqrt N$ does not depend on the number of dimensions
- It is always faster for any problem
- It needs no random numbers
- PDEs cannot price options
H: A grid with 100 points per dimension needs $100^d$ points in $d$ dimensions. How does Monte Carlo's error depend on $d$?
E: Grids grow exponentially with dimension; Monte Carlo's convergence rate doesn't.

Q: With control variate $Y$, $\Cov(X, Y) = 4$ and $\Var(Y) = 5$. What is the optimal coefficient $b^*$?
= 0.8
H: The optimal control-variate coefficient is $b^* = \Cov(X, Y)/\Var(Y)$, the same formula as a regression slope.
E: $b^* = \Cov(X,Y)/\Var(Y) = 4/5 = 0.8$.

Q: Euler–Maruyama discretisation introduces…
+ A bias that shrinks as the time step gets smaller
- No error at all
- An error that grows with the number of paths
H: Euler–Maruyama treats the drift and volatility as fixed within each time step. What happens to that approximation as the steps get smaller?
E: It approximates the SDE over each step; smaller steps reduce the discretisation bias.
:::
