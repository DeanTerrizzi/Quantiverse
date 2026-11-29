---
id: first-simulations
title: Your First Simulations
summary: Monte Carlo from scratch — estimate π, check the birthday problem and simulate stock prices with NumPy.
minutes: 25
xp: 75
tags: python, monte carlo, simulation
---

When the math gets hard, simulate. **Monte Carlo** methods estimate quantities by generating many random scenarios and averaging. They price exotic options, measure portfolio risk and check your answers to probability puzzles. They are also wonderfully simple.

## The recipe

1. Write down a random experiment you can simulate.
2. Run it $N$ times (vectorised!).
3. Average the quantity you care about.
4. Report the estimate **with its standard error** $\hat\sigma/\sqrt N$.

## Estimating π with darts

Throw darts uniformly at the unit square. The fraction landing inside the quarter circle $x^2 + y^2 \le 1$ approaches its area, $\pi/4$.

```python
import numpy as np
rng = np.random.default_rng(0)
n = 1_000_000
x, y = rng.random(n), rng.random(n)
inside = (x**2 + y**2 <= 1)
pi_hat = 4 * inside.mean()
se = 4 * inside.std() / np.sqrt(n)
print(pi_hat, "+/-", 1.96 * se)
```

With a million darts the error is around $\pm 0.003$. To gain one more digit you'd need a hundred million — the $1/\sqrt N$ law again.

:::exercise
id: sim-pi
title: Estimate π
--- prompt
Write `estimate_pi(n, seed)` that throws `n` random darts at the unit square using `np.random.default_rng(seed)` and returns the Monte Carlo estimate of π.
--- starter
import numpy as np

def estimate_pi(n, seed=0):
    rng = np.random.default_rng(seed)
    # your code here
    pass

print(estimate_pi(100_000))
--- solution
import numpy as np

def estimate_pi(n, seed=0):
    rng = np.random.default_rng(seed)
    x = rng.random(n)
    y = rng.random(n)
    return 4 * np.mean(x**2 + y**2 <= 1)

print(estimate_pi(100_000))
--- tests
import numpy as np
v = estimate_pi(400_000, seed=3)
assert v is not None, "Return the estimate"
assert abs(v - np.pi) < 0.02, f"Estimate {v} is too far from pi"
assert estimate_pi(1000, seed=1) == estimate_pi(1000, seed=1), "Use the seed so results are reproducible"
--- hint
`4 * np.mean(x**2 + y**2 <= 1)` — the mean of a boolean array is the fraction of `True` values.
:::

## Checking a puzzle by simulation

Earlier you computed that 23 people give a 50.7% chance of a shared birthday. Simulation is the perfect sanity check — and in interviews, "I'd verify this with a quick simulation" is a great sentence.

:::exercise
id: sim-birthday
title: Birthday problem by simulation
--- prompt
Write `birthday_prob(n_people, trials, seed)` that simulates `trials` rooms of `n_people` with uniformly random birthdays (365 days) and returns the fraction of rooms where at least two people share a birthday.
--- starter
import numpy as np

def birthday_prob(n_people, trials=20_000, seed=0):
    rng = np.random.default_rng(seed)
    # your code here
    pass

print(birthday_prob(23))
--- solution
import numpy as np

def birthday_prob(n_people, trials=20_000, seed=0):
    rng = np.random.default_rng(seed)
    days = rng.integers(0, 365, size=(trials, n_people))
    days.sort(axis=1)
    shared = (np.diff(days, axis=1) == 0).any(axis=1)
    return shared.mean()

print(birthday_prob(23))
--- tests
p23 = birthday_prob(23, trials=20_000, seed=1)
assert p23 is not None, "Return a probability"
assert abs(p23 - 0.5073) < 0.02, f"Got {p23}; expected about 0.507"
assert birthday_prob(1, trials=1000, seed=1) == 0, "One person cannot share a birthday"
assert birthday_prob(60, trials=5000, seed=2) > 0.98, "With 60 people a match is almost certain"
--- hint
Generate a `(trials, n_people)` array of integers, sort each row, and check whether any adjacent pair is equal using `np.diff(..., axis=1) == 0`.
:::

## Simulating stock prices

Under geometric Brownian motion, the price after time $T$ is
$$S_T = S_0 \exp\!\left(\left(\mu - \tfrac{\sigma^2}{2}\right)T + \sigma\sqrt{T}\,Z\right), \qquad Z \sim N(0,1).$$
No need to simulate the whole path if you only need the end point.

:::exercise
id: sim-gbm
title: Simulate terminal stock prices
--- prompt
Write `gbm_terminal(S0, mu, sigma, T, n, seed)` returning a NumPy array of `n` simulated terminal prices using the formula above. Check that the sample mean is close to $S_0 e^{\mu T}$.
--- starter
import numpy as np

def gbm_terminal(S0, mu, sigma, T, n, seed=0):
    rng = np.random.default_rng(seed)
    z = rng.standard_normal(n)
    # your code here
    pass

s = gbm_terminal(100, 0.08, 0.2, 1.0, 100_000)
print(s.mean(), 100 * np.exp(0.08))
--- solution
import numpy as np

def gbm_terminal(S0, mu, sigma, T, n, seed=0):
    rng = np.random.default_rng(seed)
    z = rng.standard_normal(n)
    return S0 * np.exp((mu - 0.5 * sigma**2) * T + sigma * np.sqrt(T) * z)

s = gbm_terminal(100, 0.08, 0.2, 1.0, 100_000)
print(s.mean(), 100 * np.exp(0.08))
--- tests
import numpy as np
s = gbm_terminal(100, 0.08, 0.2, 1.0, 200_000, seed=5)
assert s is not None and len(s) == 200_000, "Return an array of n prices"
assert (s > 0).all(), "GBM prices are always positive"
assert abs(s.mean() / (100 * np.exp(0.08)) - 1) < 0.005, "Mean should be close to S0*exp(mu*T)"
med = np.median(s)
assert abs(med / (100 * np.exp((0.08 - 0.02) * 1.0)) - 1) < 0.01, "Median should be close to S0*exp((mu - sigma^2/2)T)"
--- hint
Use `S0 * np.exp((mu - 0.5 * sigma**2) * T + sigma * np.sqrt(T) * z)`.
:::

:::callout tip Simulation hygiene
Always set a seed when you want reproducibility, vectorise instead of looping, report standard errors, and test your simulator against a case with a known answer before trusting it on one without.
:::

:::quiz
Q: A Monte Carlo estimate with 10,000 samples has a standard error of 0.04. Roughly how many samples give a standard error of 0.01?
= 160000 ~ 0
E: Error scales as $1/\sqrt N$: to cut it by 4 you need $16\times$ the samples.

Q: Why simulate only $S_T$ rather than the whole path when pricing a European option?
+ The payoff depends only on the final price, and $S_T$ can be sampled exactly in one step
- Paths are impossible to simulate
- It gives a biased but faster answer
E: For path-independent payoffs under GBM, the terminal distribution is known exactly, so one step is exact and much faster.

Q: Under GBM with $\mu = 10\%$ and $\sigma = 30\%$, which is larger after 1 year?
+ The mean price
- The median price
- They are equal
E: Mean $= S_0e^{0.10}$ and median $= S_0e^{0.10 - 0.045}$; the mean is higher because of the right-skewed lognormal tail.
:::
