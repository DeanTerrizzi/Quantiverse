---
id: python-numpy
title: Python & NumPy Essentials
summary: Vectorised thinking with NumPy arrays — returns, volatility and drawdowns in a few lines of real code.
minutes: 35
xp: 70
tags: python, numpy, coding
requires: returns, risk-metrics
---

**Python** is the main language of quant research: it reads almost like English, and it has superb free libraries for numbers and data. **NumPy** is the library at the heart of it, built for doing math on large collections of numbers at once.

You don't need any programming experience for this lesson. It starts from the very basics, and by the end you'll compute returns, volatility and drawdowns in a few lines of real code that runs right here in the app.

:::callout note Running Python in Quantiverse
Code runs locally in a sandboxed Python (Pyodide) with NumPy and pandas. The first run downloads the runtime (about 15 MB) and needs an internet connection; after that it's cached.
:::

## Python in five minutes

A **program** is a list of instructions that the computer runs from top to bottom. Here's a tiny one; each part is explained below.

```python
# Lines starting with # are comments: notes for humans, ignored by Python.
price = 100.0            # store the number 100.0 under the name "price"
rate = 0.05
print(price * (1 + rate) ** 2)   # shows 110.25

prices = [100.0, 101.5, 99.8]    # a list: several values in order
print(prices[0])                 # shows 100.0: positions start at 0

def grow(start, rate, years):        # define a reusable recipe called "grow"
    return start * (1 + rate) ** years   # the answer it hands back

print(grow(100, 0.05, 2))        # shows 110.25
```

- **Variables.** `price = 100.0` stores a value under a name. The `=` means "store", not "is equal to".
- **Numbers and arithmetic.** `+`, `-`, `*` (times) and `/` (divide) work as you'd expect; `**` means "to the power of", so `1.05 ** 2` is $1.05^2 = 1.1025$.
- **`print(...)`** shows a value on screen.
- **Lists.** `[100.0, 101.5, 99.8]` is an ordered collection. Positions are counted from 0, so `prices[0]` is the first element and `prices[2]` the third.
- **Functions.** `def` defines a **function**: a named recipe that takes inputs (here `start`, `rate` and `years`) and `return`s an answer. The indented lines below `def` are the function's body: Python uses indentation, usually 4 spaces, to see which lines belong together. Writing `grow(100, 0.05, 2)` runs the recipe with those inputs, which is called *calling* the function.

Python can do much more, but that's enough to start. The rest comes from **libraries**: collections of ready-made tools. This line loads NumPy and gives it the short nickname `np`, so its tools are written `np.something`:

```python
import numpy as np
```

## NumPy arrays: math on many numbers at once

Python lists can't do math on their contents: `[1, 2] * 2` gives `[1, 2, 1, 2]`, the list repeated. A NumPy **array** can: `np.array([1, 2]) * 2` gives `[2, 4]`. Arithmetic on arrays happens **element-wise**, meaning separately for each element, with no extra code from you.

Here's the payoff. To compute daily returns from five prices, line up each "today" with its "yesterday":

```python
import numpy as np

prices = np.array([100.0, 101.5, 99.8, 102.3, 103.1])
today = prices[1:]        # from position 1 to the end: [101.5, 99.8, 102.3, 103.1]
yesterday = prices[:-1]   # everything except the last: [100.0, 101.5, 99.8, 102.3]
simple = today / yesterday - 1   # all four simple returns in one line
print(simple.round(4))    # [ 0.015  -0.0167  0.0251  0.0078]

log_r = np.diff(np.log(prices))  # log returns
```

`today / yesterday` divides the two arrays position by position, giving every day's growth factor at once; subtracting 1 turns them into simple returns, exactly as in *Returns: Simple, Log & Compounded*. For the log returns, `np.log` takes the natural log of every price and `np.diff` subtracts each element from the next one. Since $\ln P_t - \ln P_{t-1} = \ln(P_t/P_{t-1})$, the differences of log prices are the log returns.

Without NumPy you'd write a **loop**, which repeats some lines once for each value in a sequence:

```python
simple = []                          # start with an empty list
for i in range(1, len(prices)):      # i takes the values 1, 2, 3, 4
    simple.append(prices[i] / prices[i - 1] - 1)   # add one return to the list
```

Here `len(prices)` is the number of prices (5), and `range(1, 5)` produces 1, 2, 3 and 4: the end is excluded. The **vectorised** version, which works on whole arrays, is shorter, closer to the math, and typically 10 to 100 times faster on big data, because NumPy runs the loop internally in fast compiled code instead of one slow Python step at a time.

:::reveal Going deeper: why vectorised code is so much faster
A Python list doesn't hold numbers directly. It holds pointers to separate number objects scattered around memory, each carrying its own type information and bookkeeping: a Python float takes 24 bytes, where NumPy needs 8. On every step, a Python loop must check each object's type, pick the right addition routine and create a brand-new object for the result.

A NumPy array stores raw 8-byte numbers side by side in one block of memory, all of the same type, and its loops are compiled C code that knows that type in advance. The processor can stream neighbouring numbers through its fast caches, and even handle several at once with **SIMD** instructions (one instruction acting on 4 or 8 numbers). The Engine Room track goes much deeper into this kind of performance engineering.
:::

## Picking out elements: indexing, slicing and masks

```python
r = np.array([0.01, -0.02, 0.005, 0.03, -0.01])   # five daily returns
r[0]            # 0.01: the first element (positions start at 0)
r[-1]           # -0.01: negative positions count from the end
r[1:4]          # [-0.02, 0.005, 0.03]: positions 1, 2 and 3 (the end is excluded)
r < 0           # [False, True, False, False, True]
r[r < 0]        # [-0.02, -0.01]: keep only the positions marked True
(r > 0).mean()  # 0.6: True counts as 1 and False as 0, so this is the fraction of up days
```

- An **index** picks one element by position.
- A **slice**, `start:end`, picks a run of elements, from `start` up to *but not including* `end`. Leave out `start` to begin at the beginning, or `end` to go to the end.
- A **boolean mask** is an array of `True`/`False` values, one per element. Comparisons like `r < 0` produce one, and `r[mask]` keeps only the elements where the mask is `True`. Masks let you filter data without writing any loops.

## Summarising: aggregations

A handful of functions do most of the everyday work. On the five returns `r` above:

| Function | What it gives | On `r` |
|---|---|---|
| `np.mean(r)` | the average | 0.003 |
| `np.sum(r)` | the total | 0.015 |
| `np.max(r)` | the largest value | 0.03 |
| `np.std(r, ddof=1)` | the sample standard deviation | about 0.0192 |
| `np.cumsum(r)` | the running total | [0.01, −0.01, −0.005, 0.025, 0.015] |
| `np.cumprod(1 + r)` | the running product: what \$1 grows into | [1.01, 0.9898, …] |
| `np.maximum.accumulate(x)` | the running maximum: the peak so far | used for drawdowns |

:::callout warning Watch out: `np.std` divides by $n$
By default, `np.std` divides by $n$, which gives the *population* standard deviation. For the *sample* standard deviation from *Describing Data: Moments & Fat Tails*, which divides by $n - 1$, pass `ddof=1` ("delta degrees of freedom": NumPy divides by $n - \text{ddof}$). The pandas library, in the next lesson, uses `ddof=1` by default. This mismatch catches out professionals too.
:::

## Tables of numbers: shapes and broadcasting

Arrays can have two dimensions, like a spreadsheet. Every array has a **shape**: an array with shape `(252, 5)` has 252 rows and 5 columns, say 252 days of returns for 5 assets.

```python
rng = np.random.default_rng(0)                  # a random number generator (more below)
returns = rng.normal(0, 0.01, size=(252, 5))    # made-up returns: 252 days x 5 assets
weights = np.array([0.3, 0.2, 0.2, 0.2, 0.1])   # fraction of money in each asset; adds to 1
port = returns @ weights          # daily portfolio returns: shape (252,)
means = returns.mean(axis=0)      # each asset's average return: shape (5,)
demeaned = returns - means        # subtract each column's own average
```

- **`@`** is matrix multiplication, from *Linear Algebra Essentials*. For each day (row), it multiplies each asset's return by its weight and adds the results: the portfolio's return that day, the weighted average from *Returns: Simple, Log & Compounded*. The shared size, 5, is used up, leaving one number per day.
- **`axis=0`** tells `mean` to work down the rows, giving one average per column. (`axis=1` would work across each row, giving one average per day.)
- **Broadcasting** is how `returns - means` works even though the shapes differ, `(252, 5)` and `(5,)`: NumPy stretches the 5 averages down all 252 rows. The rule is to compare shapes from the right; each pair of sizes must be equal, or one of them must be 1 (a missing size counts as 1).

## Random numbers

Simulations need random numbers. Computers make **pseudo-random** numbers: a fixed recipe that produces numbers which look random, starting from a number called the **seed**. The same seed gives the same numbers every time, so anyone who re-runs your code gets exactly your results. That's called **reproducibility**, and it matters in research.

Use NumPy's modern random-number API (the set of functions a library offers you), `np.random.default_rng`, and give it a seed:

```python
rng = np.random.default_rng(seed=42)   # a generator with seed 42
z = rng.standard_normal(10_000)        # 10,000 draws from the standard normal N(0, 1)
coin = rng.integers(0, 2, size=100)    # 100 coin flips: 0 or 1 (the upper end, 2, is excluded)
```

Underscores in numbers are just for readability: `10_000` is 10000.

:::callout key Key takeaways
- Python basics: variables store values, lists hold sequences (counted from 0), and `def` defines functions that `return` answers.
- NumPy arrays do element-wise math on whole arrays at once: shorter and much faster than loops.
- Slices (`start:end`, end excluded) and boolean masks pick out the data you want.
- `np.std` divides by $n$ unless you pass `ddof=1`.
- `@` is matrix multiplication; broadcasting stretches size-1 dimensions to match.
- Always seed your random number generator so results can be reproduced.
:::

## Your turn

Each exercise gives you starter code to edit. Press **Run** to try your code, and **Check solution** to run the tests. Stuck? Press **Hint**, and if you're still stuck, **Solution** shows a worked answer.

First, the log returns from earlier, as a function of your own.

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

Next, annualised volatility: the sample standard deviation, scaled up with the square-root-of-time rule from *Volatility, Sharpe & Drawdowns*.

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

Finally, maximum drawdown. Remember the recipe: track the running peak, measure how far below it you are at every point, and take the worst.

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
H: Look at NumPy's `ddof` argument (\"delta degrees of freedom\"): it divides by $n - \text{ddof}$. What is the default value of `ddof`?
E: NumPy defaults to `ddof=0`. Pass `ddof=1` for the sample standard deviation (pandas defaults to `ddof=1`).

Q: `returns` has shape (252, 10) and `weights` has shape (10,). What is the shape of `returns @ weights`?
- (10,)
+ (252,)
- (252, 10)
- (10, 252)
H: `@` is matrix multiplication. A (252 × 10) array times a length-10 vector uses up the shared size of 10. What size is left?
E: Matrix–vector multiplication contracts the shared dimension of 10, leaving one portfolio return per day.

Q: Why is vectorised NumPy code usually much faster than a Python `for` loop?
+ The loop runs in compiled code over contiguous memory instead of the Python interpreter
- NumPy uses the GPU automatically
- Python loops are limited to 1,000 iterations
H: In a Python loop, the interpreter handles every element one at a time, with overhead at each step. Where does NumPy do that work instead?
E: NumPy pushes the per-element work into optimised C, avoiding Python's per-iteration overhead.
:::
