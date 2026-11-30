---
id: reproducible-research
title: Git, Tests & Reproducible Research
summary: Version control, unit tests, seeds and point-in-time data, plus the bugs (look-ahead, leakage, hidden state) that tests catch before they cost money.
minutes: 24
xp: 75
tags: git, testing, reproducibility, look-ahead bias, engineering
added: 0.2.0
---

A backtest you cannot reproduce is worthless. A pricing function without tests is a liability waiting to happen. Research code at a fund becomes production code that trades real money, so quant teams treat engineering hygiene as part of the science. Interviewers notice which candidates do.

## Version control with git

Git records every change as a **commit**, a snapshot with a message, author and parent. The habits that matter:

- **Small, focused commits** with messages that say *why*: "Use mid price for returns: trade prints are noisy".
- **Branches and pull requests.** Every change is reviewed before it reaches the main branch.
- **Tag results.** When a backtest goes into a research note, record the commit hash that produced it. Anyone can then check it out and rerun.
- **`git bisect`** binary-searches history to find the commit that changed a result. It finds "the Sharpe dropped from 1.4 to 0.9 at some point last month" in a handful of steps.
- **Do not commit data dumps or secrets.** Commit code and configuration, and reference data by version.

```bash
git switch -c feature/vol-scaling
git add signal.py tests/test_signal.py
git commit -m "Scale positions by 60-day realised vol"
git bisect start; git bisect bad; git bisect good v1.3   # hunt a regression
```

## Tests that catch quant bugs

A unit test pins down behaviour you know must hold. Quant finance is full of **identities and limits** that make excellent tests:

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

- **Identities:** put–call parity, probabilities summing to one, portfolio weights summing to one.
- **Limits:** zero volatility, zero time to expiry, deep in or out of the money.
- **Known values:** textbook examples, numbers checked against an independent implementation.
- **Regression ("golden") tests:** a backtest's summary statistics stored and compared on every change, so silent drift gets flagged.
- **Properties:** "a signal computed at time $t$ must not change when I perturb data after $t$" is a test for look-ahead bias.

## The reproducibility checklist

1. **Seeds.** Every random number comes from an explicit generator, `rng = np.random.default_rng(seed)`, passed to the code that needs it. Avoid hidden global state.
2. **Pinned environments.** Record exact package versions in a lock file or container image. Library upgrades do change numerical results.
3. **Point-in-time data.** Store each value with the date it **became known**, not the date it refers to. Revised GDP, restated earnings and back-filled index membership all leak the future.
4. **Configuration as data.** Keep parameters in a config file that is saved alongside each result.
5. **Notebooks for exploring, modules for results.** A notebook cell run out of order can produce results that no one can recreate.

## The most expensive bug: look-ahead

Look-ahead bias lets a backtest use information it could not have had at the time. The most common form is computing a signal from today's close and pretending to trade *at* today's close:

```python
signal = (prices > prices.rolling(20).mean()).astype(float)
pnl = signal * prices.pct_change()            # wrong: decides and earns on the same bar
pnl = signal.shift(1) * prices.pct_change()   # right: yesterday's decision earns today's return
```

The wrong version partly knows each day's return when it decides its position, so its Sharpe ratio can look spectacular. Check any backtest that looks too good for a missing `shift`.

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

- **Survivorship bias:** testing on today's index members only, so the companies that went bust or were dropped never appear.
- **Leakage in machine learning:** fitting a scaler or selecting features on the full sample before splitting into train and test.
- **Timezone and calendar mistakes:** a 4 pm New York close and a London close are not simultaneous, and holidays differ between exchanges.
- **Corporate actions:** splits and dividends create fake returns unless prices are adjusted.

:::callout key Key idea
Treat every surprisingly good result as a bug until proven otherwise. The cheapest place to find a look-ahead bug is in a unit test; the most expensive is in live trading.
:::

:::quiz
Q: A strategy computes its signal from today's close and assumes it trades at today's close. This is…
+ Look-ahead bias
- Survivorship bias
- Overfitting
- Mean reversion
E: The decision uses information (today's close) that is only known at the instant the trade supposedly happens. Shift the signal by one bar.

Q: Which git command binary-searches history for the commit that introduced a regression?
+ `git bisect`
- `git blame`
- `git stash`
- `git rebase`
E: bisect repeatedly checks out the midpoint between a known good and a known bad commit.

Q: Which is the best unit test for a Black–Scholes pricer?
+ Check that put–call parity holds to within $10^{-10}$
- Check that the call price is positive for one input
- Print the price and inspect it by eye
- Compare against the price from yesterday's run without knowing which is right
E: Identities that must hold for *any* input catch far more bugs than spot checks.

Q: Why prefer `rng = np.random.default_rng(seed)` over calling `np.random.seed(seed)`?
+ A local generator has no hidden global state, so results do not depend on what code ran before
- It produces "more random" numbers
- `np.random.seed` does not exist
- It is the only way to draw normal numbers
E: Passing generators explicitly makes every function reproducible in isolation.

Q: "Point-in-time" data means…
+ Each value is stored with the date it became known, including later revisions as separate records
- Data sampled at a single instant each day
- Data with no missing values
- Real-time streaming data only
E: Point-in-time databases let a backtest see exactly what was knowable on each date.
:::
