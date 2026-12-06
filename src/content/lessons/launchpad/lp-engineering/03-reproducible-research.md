---
id: reproducible-research
title: Git, Tests & Reproducible Research
summary: Version control, unit tests, seeds and point-in-time data, plus the bugs (look-ahead, leakage, hidden state) that tests catch before they cost money.
minutes: 34
xp: 75
tags: git, testing, reproducibility, look-ahead bias, engineering
added: 0.2.0
requires: pandas, first-simulations
---

A **backtest** is a simulation of how a strategy would have performed on past data. A backtest that nobody can reproduce is worthless: if you can't get the same numbers twice, you can't tell a real edge from a bug. A pricing function without tests is a liability waiting to happen.

At a fund, research code becomes production code that trades real money. So quant teams treat engineering hygiene as part of the science, and interviewers notice which candidates do. This lesson covers the three essentials: tracking every change with git, testing with the identities finance gives you for free, and making results reproducible. Then it tackles the most expensive bug in quant research.

## Version control with git

Without version control, projects fill up with files like `backtest_final_v2_REALLY_final.py`, and nobody knows which one produced last month's results. **Git** solves this: it records the full history of a project, every version of every file, who changed it and why, and lets you go back to any point.

The words you need:
- A **repository** ("repo") is a project folder whose history git tracks.
- A **commit** is a saved snapshot of the project, with a message, an author and a link to the snapshot before it. Each commit has a unique ID called its **hash**, such as `3f2a9c1`.
- A **branch** is a separate line of work, so you can try an idea without disturbing the main version.
- A **pull request** asks for a branch to be merged into the main version, after teammates have reviewed the changes.

The habits that matter:
- **Small, focused commits**, with messages that say *why*: "Use mid price for returns: trade prints are noisy".
- **Branches and pull requests**, so every change is reviewed before it reaches the main branch.
- **Record the commit behind every result.** When a backtest goes into a research note, note the commit hash that produced it. Anyone can then check out that exact version and rerun it.
- **`git bisect` to hunt down regressions.** A **regression** is something that used to work and now doesn't. Say the Sharpe ratio was 1.4 a month ago and is 0.9 now, with 100 commits in between. `git bisect` tests the middle commit, then the middle of whichever half contains the change, and so on: about 7 steps instead of up to 100. It's a binary search through history.
- **Don't commit data dumps or secrets** (passwords, keys). Commit code and configuration, and refer to data by version.

These commands are typed in a **terminal**, a window for typing commands:

```bash
git switch -c feature/vol-scaling          # create a new branch and switch to it
git add signal.py tests/test_signal.py     # choose the changed files for the next commit
git commit -m "Scale positions by 60-day realised vol"   # save the snapshot, with a message
git bisect start; git bisect bad; git bisect good v1.3   # hunt a regression since version 1.3
```

## Tests that catch quant bugs

A **unit test** is a small piece of code that checks another piece of code gives the right answer. A test runner such as `pytest` runs all of them automatically after every change, so you find out at once when something breaks.

Quant finance is full of **identities and limits** that make excellent tests:

```python
# test_pricing.py, run with `pytest`
from math import exp
from pricing import bs_call, bs_put

def test_put_call_parity():
    S, K, T, r, sigma = 100, 95, 0.5, 0.03, 0.25
    lhs = bs_call(S, K, T, r, sigma) - bs_put(S, K, T, r, sigma)
    assert abs(lhs - (S - K * exp(-r * T))) < 1e-10

def test_zero_vol_limit():
    assert abs(bs_call(100, 90, 1, 0.0, 1e-8) - 10) < 1e-6
```

- `assert` means "check that this is true, and fail loudly if it isn't".
- **Put–call parity**, which you'll meet in the Orbit track, says that for any inputs a call price minus a put price must equal $S - Ke^{-rT}$. A pricer that breaks it is wrong, whatever its individual prices look like.
- The second test is a **limit**: with almost no volatility and zero interest rates, a call with strike 90 on a stock at 100 is certain to pay exactly 10.
- `abs(a - b) < 1e-10` compares decimals with a small tolerance instead of `==`, because computer arithmetic has tiny rounding errors: in Python, `0.1 + 0.2 == 0.3` is `False`.

Good sources of tests:
- **Identities:** put–call parity, probabilities adding up to one, portfolio weights adding up to one.
- **Limits:** zero volatility, zero time left, an option very deep in or out of the money.
- **Known values:** textbook examples, or numbers checked against an independent implementation.
- **Regression ("golden") tests:** a backtest's summary statistics, stored and compared on every change, so silent drift gets flagged.
- **Properties:** "a signal computed at time $t$ must not change when I alter data after $t$" is a test for look-ahead bias.

:::reveal Going deeper: property-based testing
A normal test checks a few inputs you chose. A **property-based** testing tool, such as Python's Hypothesis, generates hundreds of random inputs and checks that a property holds for all of them. For an option pricer: put–call parity holds; the call price never falls when the stock price rises; and the call price stays between $\max(S - Ke^{-rT}, 0)$ and $S$, the bounds that rule out risk-free profits. When the tool finds a failing input, it **shrinks** it to the simplest case that still fails, which often points straight at the bug: a negative time, a zero volatility, an extreme strike. Professional pricing libraries are tested this way.
:::

## The reproducibility checklist

1. **Seeds.** Every random number comes from an explicit generator, `rng = np.random.default_rng(seed)`, passed to the code that needs it. Avoid **hidden global state**: a single shared generator that any code can draw from or reset, so your results depend on what else happened to run first.
2. **Pinned environments.** Record the exact version of every library in a **lock file** or a **container image** (a packaged snapshot of the whole software setup). Library upgrades can and do change numerical results.
3. **Point-in-time data.** Store each value with the date it **became known**, not just the date it refers to. A country's GDP (the size of its economy) is first estimated, then revised for months; companies sometimes restate past earnings; index membership lists get filled in after the fact. Using the later versions leaks the future into the past.
4. **Configuration as data.** Keep parameters in a configuration file, and save a copy alongside each result.
5. **Notebooks for exploring, scripts for results.** Notebooks (such as Jupyter, which mixes code and output in cells) are great for exploring, but cells run out of order can produce results nobody can recreate. Final results should come from code that runs from top to bottom.

## The most expensive bug: look-ahead

**Look-ahead bias**, from the pandas lesson, lets a backtest use information it couldn't have had at the time. The most common form: compute a signal from today's close, and pretend to trade *at* today's close.

```python
signal = (prices > prices.rolling(20).mean()).astype(float)   # 1.0 when above the 20-day average, else 0.0
pnl = signal * prices.pct_change()            # wrong: decides and earns on the same day
pnl = signal.shift(1) * prices.pct_change()   # right: yesterday's decision earns today's return
```

Why is the first version wrong? Day $t$'s return runs from day $t-1$'s close to day $t$'s close. The wrong version multiplies it by a signal that already *uses* day $t$'s close. Suppose the price jumps from 100 to 105 on day $t$: that jump can push the price above its average, switching the signal on, and the wrong version then earns the very +5% that caused the switch. Big up days systematically switch the signal on, so the strategy partly knows each day's return when it decides. Its Sharpe ratio can look spectacular.

If a backtest looks too good to be true, check it for a missing `shift` first.

The starter below has exactly this bug, using a 3-day moving average. (`fillna(0.0)` makes days without a valid signal earn 0, and `.round(4).tolist()` just tidies up the printout.)

:::exercise
id: fix-lookahead
title: Find and fix the look-ahead bug
--- prompt
`strategy_returns(prices)` is meant to go long one unit when the price is above its 3-day moving average and stay flat otherwise, earning the **next** day's return. It has a look-ahead bug. Fix it so the position held over day $t$ is decided using prices up to day $t - 1$ only. Days without a valid signal earn 0.
--- starter
import pandas as pd

def strategy_returns(prices):
    prices = pd.Series(prices, dtype=float)
    ret = prices.pct_change()
    signal = (prices > prices.rolling(3).mean()).astype(float)
    return (signal * ret).fillna(0.0)

print(strategy_returns([100, 101, 103, 102, 104, 107, 105]).round(4).tolist())
--- solution
import pandas as pd

def strategy_returns(prices):
    prices = pd.Series(prices, dtype=float)
    ret = prices.pct_change()
    signal = (prices > prices.rolling(3).mean()).astype(float)
    return (signal.shift(1) * ret).fillna(0.0)

print(strategy_returns([100, 101, 103, 102, 104, 107, 105]).round(4).tolist())
--- tests
import numpy as np
p = [100, 101, 103, 102, 104, 107, 105, 103, 104, 106, 108, 107]
out = np.asarray(strategy_returns(p), dtype=float)
expected = [0.0]
for t in range(1, len(p)):
    pos = 0.0
    if t - 1 >= 2:
        ma = sum(p[t - 3:t]) / 3
        pos = 1.0 if p[t - 1] > ma else 0.0
    expected.append(pos * (p[t] / p[t - 1] - 1))
assert len(out) == len(p), "Return one value per day"
assert np.allclose(out, expected), "The position held over day t must be decided with prices up to t-1"
q = list(p); q[-1] = 50.0
out2 = np.asarray(strategy_returns(q), dtype=float)
assert np.allclose(out[:-1], out2[:-1]), "Changing the last price must not change earlier returns"
--- hint
Yesterday's decision earns today's return: multiply `signal.shift(1)` by `ret`.
:::

Next, a reproducibility bug. `np.random.normal` draws from NumPy's hidden global generator, so its numbers depend on whatever code ran before it.

:::exercise
id: seeded-sim
title: Make a simulation reproducible
--- prompt
`simulate_pnl(n, seed)` should return an array of `n` daily P&Ls drawn from a normal distribution with mean 0 and standard deviation 1,000. The starter uses NumPy's hidden **global** random state, so its results depend on whatever ran before it. Rewrite it to use a local generator, `np.random.default_rng(seed)`, so the same seed always gives the same numbers.
--- starter
import numpy as np

def simulate_pnl(n, seed=0):
    return np.random.normal(0, 1000, n)

print(simulate_pnl(3, seed=42))
--- solution
import numpy as np

def simulate_pnl(n, seed=0):
    rng = np.random.default_rng(seed)
    return rng.normal(0, 1000, n)

print(simulate_pnl(3, seed=42))
--- tests
import numpy as np
np.random.seed(1); a = simulate_pnl(1000, seed=42)
np.random.seed(2); b = simulate_pnl(1000, seed=42)
assert np.array_equal(a, b), "Same seed must give identical results regardless of global state"
c = simulate_pnl(1000, seed=7)
assert not np.array_equal(a, c), "Different seeds should give different paths"
assert abs(a.std() - 1000) < 100 and abs(a.mean()) < 150, "Draw from N(0, 1000^2)"
--- hint
`rng = np.random.default_rng(seed)` then `rng.normal(0, 1000, n)`.
:::

## Other silent killers

- **Survivorship bias:** testing only on companies that are in the index today, so the ones that went bust or were dropped never appear.
- **Leakage in machine learning:** information from the test data sneaking into training. A common example is scaling the data (subtracting the mean and dividing by the standard deviation) using the *whole* dataset, before splitting it into a training part, used to fit the model, and a test part, used to check it. The test data was supposed to be unseen.
- **Time zone and calendar mistakes:** a 4 pm New York close and a London close don't happen at the same moment, and exchanges have different holidays.
- **Corporate actions:** stock splits and dividends create fake returns unless prices are adjusted for them.

:::callout key Key idea
Treat every surprisingly good result as a bug until proven otherwise. The cheapest place to find a look-ahead bug is in a unit test; the most expensive is in live trading.
:::

:::callout key Key takeaways
- Git records every version of a project. Make small commits that explain why, record the commit behind each result, and use `git bisect` to find regressions.
- Unit tests built on identities (like put–call parity), limits and known values catch quant bugs early.
- Reproducibility: explicit seeds, pinned library versions, point-in-time data, saved configurations, and results from top-to-bottom code.
- Look-ahead bias is the most expensive bug: shift signals so yesterday's decision earns today's return.
:::

:::quiz
Q: A strategy computes its signal from today's close and assumes it trades at today's close. This is…
+ Look-ahead bias
- Survivorship bias
- Overfitting
- Mean reversion
H: When exactly is today's closing price known, and when does the strategy pretend to trade? Name the bias that comes from using information before it exists.
E: The decision uses information (today's close) that is only known at the instant the trade supposedly happens. Shift the signal by one bar.

Q: Which git command binary-searches history for the commit that introduced a regression?
+ `git bisect`
- `git blame`
- `git stash`
- `git rebase`
H: You know an old commit that worked and a new one that doesn't. The command you want halves the range of suspects at every step, like a binary search. Its name comes from the maths word for cutting in two.
E: bisect repeatedly checks out the midpoint between a known good and a known bad commit.

Q: Which is the best unit test for a Black–Scholes pricer?
+ Check that put–call parity holds to within $10^{-10}$
- Check that the call price is positive for one input
- Print the price and inspect it by eye
- Compare against the price from yesterday's run without knowing which is right
H: A strong test checks something that must hold for *every* input and needs nobody to judge the output by eye. Which option is a law that prices must always obey?
E: Identities that must hold for *any* input catch far more bugs than spot checks.

Q: Why prefer `rng = np.random.default_rng(seed)` over calling `np.random.seed(seed)`?
+ A local generator has no hidden global state, so results do not depend on what code ran before
- It produces "more random" numbers
- `np.random.seed` does not exist
- It is the only way to draw normal numbers
H: `np.random.seed` resets one shared, global generator that all code draws from. What happens to your results if some other code draws random numbers in between?
E: Passing generators explicitly makes every function reproducible in isolation.

Q: "Point-in-time" data means…
+ Each value is stored with the date it became known, including later revisions as separate records
- Data sampled at a single instant each day
- Data with no missing values
- Real-time streaming data only
H: A backtest must only see what was known on each date. Data is often revised later, so think about which records you would need to keep, and with which dates.
E: Point-in-time databases let a backtest see exactly what was knowable on each date.
:::
