---
id: python-numpy
title: Python & NumPy Essentials
summary: Vectorised thinking with NumPy arrays — returns, volatility and drawdowns in a few lines of real code.
minutes: 25
xp: 70
tags: python, numpy, coding
---

Python is the lingua franca of quant research, and **NumPy** is its engine. NumPy arrays let you operate on millions of numbers at once with code that reads like math. In this lesson you'll write real code that runs right here in the app.

:::callout note Running Python in Quantiverse
Code runs locally in a sandboxed Python (Pyodide) with NumPy and pandas. The first run downloads the runtime (about 15 MB) and needs an internet connection; after that it's cached.
:::

## Arrays and vectorisation

A NumPy array holds numbers of one type in contiguous memory. Arithmetic applies element-wise — no loops needed:

```python
import numpy as np

prices = np.array([100.0, 101.5, 99.8, 102.3, 103.1])
simple = prices[1:] / prices[:-1] - 1      # element-wise division
log_r  = np.diff(np.log(prices))           # log returns
print(simple.round(4))   # [ 0.015  -0.0167  0.0251  0.0078]
```

**Vectorised** code like this is both shorter and typically 10–100× faster than an explicit Python loop, because the loop runs in compiled C.

## Indexing, slicing and boolean masks

```python
r = np.array([0.01, -0.02, 0.005, 0.03, -0.01])
r[0], r[-1]            # first and last
r[1:4]                 # elements 1, 2, 3
r[r < 0]               # boolean mask: only negative returns
(r > 0).mean()         # fraction of up days: True counts as 1
```

## Aggregations

`np.mean`, `np.std`, `np.sum`, `np.max`, `np.cumsum`, `np.cumprod` and `np.maximum.accumulate` do most of the work. Note that **`np.std` uses $n$ by default** — pass `ddof=1` for the sample standard deviation.

## Broadcasting

Arrays of different shapes combine by **broadcasting**: dimensions of size 1 stretch to match.

```python
returns = np.random.default_rng(0).normal(0, 0.01, size=(252, 5))  # 252 days x 5 assets
weights = np.array([0.3, 0.2, 0.2, 0.2, 0.1])
port = returns @ weights          # matrix-vector product: daily portfolio returns
demeaned = returns - returns.mean(axis=0)   # subtract each column's mean
```

## Random numbers

Use the modern generator API with a seed for reproducibility:

```python
rng = np.random.default_rng(seed=42)
z = rng.standard_normal(10_000)
coin = rng.integers(0, 2, size=100)
```

Now it's your turn.

:::exercise
id: py-log-returns
title: Log returns
--- prompt
Write a function `log_returns(prices)` that takes a list or array of prices and returns a NumPy array of log returns, $r_t = \ln(P_t / P_{t-1})$. The result has one fewer element than the input.
--- starter
import numpy as np

def log_returns(prices):
    prices = np.asarray(prices, dtype=float)
    # your code here
    pass

print(log_returns([100, 110, 99]))
--- solution
import numpy as np

def log_returns(prices):
    prices = np.asarray(prices, dtype=float)
    return np.diff(np.log(prices))

print(log_returns([100, 110, 99]))
--- tests
import numpy as np
r = log_returns([100, 110, 99])
assert r is not None, "log_returns returned None — did you forget to return?"
assert len(r) == 2, "There should be one fewer return than prices"
assert abs(r[0] - np.log(1.1)) < 1e-12, "First log return should be ln(110/100)"
assert abs(r[1] - np.log(99 / 110)) < 1e-12, "Second log return should be ln(99/110)"
r2 = log_returns(np.linspace(50, 60, 11))
assert abs(r2.sum() - np.log(60 / 50)) < 1e-12, "Log returns should add up to the total log return"
--- hint
`np.log` works element-wise on arrays, and `np.diff(x)` returns `x[1:] - x[:-1]`.
:::

:::exercise
id: py-annual-vol
title: Annualised volatility
--- prompt
Write `annualized_vol(returns, periods_per_year=252)` returning the **sample** standard deviation of the returns (use `ddof=1`) scaled by $\sqrt{\text{periods per year}}$.
--- starter
import numpy as np

def annualized_vol(returns, periods_per_year=252):
    # your code here
    pass

daily = np.array([0.01, -0.005, 0.007, -0.012, 0.004])
print(annualized_vol(daily))
--- solution
import numpy as np

def annualized_vol(returns, periods_per_year=252):
    returns = np.asarray(returns, dtype=float)
    return returns.std(ddof=1) * np.sqrt(periods_per_year)

daily = np.array([0.01, -0.005, 0.007, -0.012, 0.004])
print(annualized_vol(daily))
--- tests
import numpy as np
x = np.array([0.01, -0.005, 0.007, -0.012, 0.004])
expected = np.std(x, ddof=1) * np.sqrt(252)
v = annualized_vol(x)
assert v is not None, "Return a number"
assert abs(v - expected) < 1e-12, f"Expected {expected:.6f}, got {v}"
m = annualized_vol(x, periods_per_year=12)
assert abs(m - np.std(x, ddof=1) * np.sqrt(12)) < 1e-12, "Respect the periods_per_year argument"
--- hint
`np.std(x, ddof=1)` gives the sample standard deviation; multiply by `np.sqrt(periods_per_year)`.
:::

:::exercise
id: py-max-drawdown
title: Maximum drawdown
--- prompt
Write `max_drawdown(equity)` that returns the maximum drawdown of an equity curve as a **positive fraction** (e.g. 0.3 for a 30% fall). Use `np.maximum.accumulate` to track the running peak — no Python loops needed.
--- starter
import numpy as np

def max_drawdown(equity):
    equity = np.asarray(equity, dtype=float)
    # running_peak = ...
    # drawdowns = ...
    pass

print(max_drawdown([100, 130, 91, 140, 112]))
--- solution
import numpy as np

def max_drawdown(equity):
    equity = np.asarray(equity, dtype=float)
    running_peak = np.maximum.accumulate(equity)
    drawdowns = 1 - equity / running_peak
    return drawdowns.max()

print(max_drawdown([100, 130, 91, 140, 112]))
--- tests
assert abs(max_drawdown([100, 130, 91, 140, 112]) - 0.3) < 1e-12, "Expected 0.30 for the example"
assert abs(max_drawdown([1, 2, 3, 4])) < 1e-12, "A rising curve has zero drawdown"
assert abs(max_drawdown([100, 50, 25, 200, 100]) - 0.75) < 1e-12, "Drawdown from 100 to 25 is 75%"
--- hint
`np.maximum.accumulate([1, 3, 2, 5])` gives `[1, 3, 3, 5]`. Drawdown at each point is `1 - equity / running_peak`.
:::

:::quiz
Q: What does `np.std(x)` compute by default?
+ The population standard deviation (dividing by $n$)
- The sample standard deviation (dividing by $n-1$)
- The variance
E: NumPy defaults to `ddof=0`. Pass `ddof=1` for the sample standard deviation (pandas defaults to `ddof=1`).

Q: `returns` has shape (252, 10) and `weights` has shape (10,). What is the shape of `returns @ weights`?
- (10,)
+ (252,)
- (252, 10)
- (10, 252)
E: Matrix–vector multiplication contracts the shared dimension of 10, leaving one portfolio return per day.

Q: Why is vectorised NumPy code usually much faster than a Python `for` loop?
+ The loop runs in compiled code over contiguous memory instead of the Python interpreter
- NumPy uses the GPU automatically
- Python loops are limited to 1,000 iterations
E: NumPy pushes the per-element work into optimised C, avoiding Python's per-iteration overhead.
:::
