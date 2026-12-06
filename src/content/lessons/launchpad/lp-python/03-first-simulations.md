---
id: first-simulations
title: Your First Simulations
summary: Monte Carlo from scratch — estimate π, check the birthday problem and simulate stock prices with NumPy.
minutes: 32
xp: 75
tags: python, monte carlo, simulation
requires: python-numpy, lln-clt
---

When the math gets hard, simulate. **Monte Carlo** methods, named after the famous casino, estimate a quantity by playing out many random scenarios on a computer and averaging the results. Quants use them to price complicated options, measure portfolio risk and check their answers to probability puzzles.

They're also wonderfully simple. If you can describe a random experiment, you can simulate it, and that's exactly what you'll do in this lesson, three times.

## The recipe

1. Describe a random experiment the computer can play out.
2. Run it $N$ times, all at once with NumPy arrays.
3. Average the quantity you care about. By the Law of Large Numbers, the average closes in on the true expected value.
4. Report the estimate **with its standard error**, so everyone knows how precise it is:

$$\text{SE} = \frac{\hat\sigma}{\sqrt N}$$

:::symbols
**In words:** the typical error of a simulated average is the spread of the individual results divided by the square root of the number of runs, the square-root law from *Law of Large Numbers & the CLT*.
$\hat\sigma$ — "sigma hat": the standard deviation of the individual simulated results (the hat means it's estimated from data)
$N$ — the number of runs
:::

By the CLT, the true value lies within about $\pm 1.96\,\text{SE}$ of the estimate 95% of the time. That's the **95% margin of error**.

## Estimating π with darts

Picture a square dartboard 1 unit wide, with a quarter circle of radius 1 drawn from one corner. The square's area is 1, and the quarter circle's is $\pi \times 1^2 / 4 = \pi/4$. Throw darts at random points in the square: the fraction that lands inside the quarter circle closes in on $\pi/4$. Multiply by 4, and you're estimating $\pi$.

A dart at the point $(x, y)$ is inside the quarter circle when its distance from the corner is at most 1, which by Pythagoras means $x^2 + y^2 \le 1$.

```python
import numpy as np
rng = np.random.default_rng(0)
n = 1_000_000
x, y = rng.random(n), rng.random(n)   # n random points: each coordinate is between 0 and 1
inside = (x**2 + y**2 <= 1)           # True for every dart inside the quarter circle
pi_hat = 4 * inside.mean()            # the fraction inside, times 4
se = 4 * inside.std() / np.sqrt(n)    # its standard error
print(pi_hat, "+/-", 1.96 * se)       # the estimate and its 95% margin of error
```

(`x, y = a, b` sets two variables at once.)

With a million darts the margin of error is about $\pm 0.003$. Getting one more correct digit means cutting the error tenfold, which takes a hundred times as many darts: 100 million. That's the $1/\sqrt N$ law again, and it's the main weakness of Monte Carlo.

Your turn: put the dartboard into a function.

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

In *Probability & Counting* you worked out that in a room of 23 people, there's a 50.7% chance that two of them share a birthday. A simulation is the perfect sanity check. In interviews, "I'd verify this with a quick simulation" is a great sentence.

Here's a plan you can turn into code:
1. Make a table with one row per simulated room and one column per person, filled with random birthdays from 0 to 364: `rng.integers(0, 365, size=(trials, n_people))`.
2. Sort each row with `.sort(axis=1)`. Equal birthdays then sit next to each other.
3. A room has a shared birthday if any two neighbours in its row are equal. `np.diff(..., axis=1)` gives the differences between neighbours along each row, and `.any(axis=1)` asks whether *any* value in each row is `True`.
4. The fraction of rooms with a match estimates the probability.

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

The standard model for stock prices is **geometric Brownian motion** (GBM), which you'll study properly in the Orbit track. Its key property: the log return over any period is normally distributed. That means you can generate a price $T$ years from now in a single step:

$$S_T = S_0 \exp\!\left(\left(\mu - \tfrac{\sigma^2}{2}\right)T + \sigma\sqrt{T}\,Z\right), \qquad Z \sim N(0,1)$$

:::symbols
**In words:** draw a normal log return, with a typical growth part and a random part, and grow today's price by it.
$S_0$, $S_T$ — the price today, and at time $T$ (in years)
$\mu$ — the **drift**: the expected return per year
$\sigma$ — the volatility per year
$\mu - \sigma^2/2$ — the typical growth rate, after the volatility drag from *Returns: Simple, Log & Compounded*
$\sigma\sqrt{T}$ — the volatility over $T$ years, by the square-root-of-time rule
$Z \sim N(0, 1)$ — a random draw from the standard normal distribution ($\sim$ means "is distributed as")
$\exp(x)$ — another way to write $e^x$
:::

If you only need the price at the end, there's no need to simulate every day along the way.

Expect two different "centres". The **average** simulated price should be close to $S_0 e^{\mu T}$, but the **median**, the typical outcome, is lower: $S_0 e^{(\mu - \sigma^2/2)T}$. With $S_0 = 100$, $\mu = 8\%$, $\sigma = 20\%$ and $T = 1$, that's an average of about 108.33 and a median of about 106.18. A few big winners pull the average up, as you saw in the GBM widget.

:::reveal Going deeper: where the average and the median come from
If $X$ is normal with mean $m$ and variance $s^2$, then $\E[e^X] = e^{m + s^2/2}$, one of the standard facts about the lognormal distribution. Here $X$ is the log return, with $m = (\mu - \sigma^2/2)T$ and $s^2 = \sigma^2 T$, so
$$\E[S_T] = S_0\,e^{(\mu - \sigma^2/2)T + \sigma^2 T/2} = S_0\,e^{\mu T}.$$
The $+s^2/2$ exactly cancels the volatility drag. The median is different: half of the normal draws fall below $m$, and $e^x$ never changes the order of numbers, so the median price is $S_0 e^m = S_0 e^{(\mu - \sigma^2/2)T}$.
:::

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
- **Seed** your random number generator whenever you want results others can reproduce.
- **Vectorise** instead of looping.
- **Report standard errors**: an estimate without one is only half an answer.
- **Test your simulator** on a case with a known answer (like $\pi$, or the birthday problem) before trusting it on one without.
:::

:::callout key Key takeaways
- Monte Carlo: simulate a random experiment many times and average the results.
- The standard error is $\hat\sigma/\sqrt N$; a 95% margin of error is about $\pm 1.96$ standard errors. Ten times the precision costs a hundred times the runs.
- Simulations are a quick, reliable check on probability calculations.
- Under GBM, $S_T = S_0 \exp((\mu - \sigma^2/2)T + \sigma\sqrt T Z)$ can be sampled in one step. Its average is $S_0e^{\mu T}$; its median is lower.
:::

:::quiz
Q: A Monte Carlo estimate with 10,000 samples has a standard error of 0.04. Roughly how many samples give a standard error of 0.01?
= 160000 ~ 0
H: Monte Carlo error shrinks like $1/\sqrt{N}$. To make the error 4 times smaller, how many times more samples do you need?
E: Error scales as $1/\sqrt N$: to cut it by 4 you need $16\times$ the samples.

Q: Why simulate only $S_T$ rather than the whole path when pricing a European option?
+ The payoff depends only on the final price, and $S_T$ can be sampled exactly in one step
- Paths are impossible to simulate
- It gives a biased but faster answer
H: Look at what a European option's payoff depends on. Does it care about the path the price took, or only where the price ended?
E: For path-independent payoffs under GBM, the terminal distribution is known exactly, so one step is exact and much faster.

Q: Under GBM with $\mu = 10\%$ and $\sigma = 30\%$, which is larger after 1 year?
+ The mean price
- The median price
- They are equal
H: Under GBM the price is lognormal: the median is $S_0e^{(\mu - \sigma^2/2)T}$ while the mean is $S_0e^{\mu T}$.
E: Mean $= S_0e^{0.10}$ and median $= S_0e^{0.10 - 0.045}$; the mean is higher because of the right-skewed lognormal tail.
:::
