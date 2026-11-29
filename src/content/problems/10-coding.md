---
topic: coding
---

:::problem
id: code-bs-call
title: Implement Black–Scholes
difficulty: 2
tags: python, black-scholes
--- prompt
Implement `bs_call(S, K, T, r, sigma)` returning the Black–Scholes price of a European call (no dividends). Use `math.erf` to build the normal CDF: $N(x) = \tfrac12\left(1 + \text{erf}(x/\sqrt2)\right)$.

Reference: `bs_call(100, 100, 1, 0.05, 0.2)` ≈ 10.4506.
--- starter
from math import log, sqrt, exp, erf

def norm_cdf(x):
    return 0.5 * (1 + erf(x / sqrt(2)))

def bs_call(S, K, T, r, sigma):
    # compute d1, d2 and the price
    pass

print(bs_call(100, 100, 1, 0.05, 0.2))
--- reference
from math import log, sqrt, exp, erf

def norm_cdf(x):
    return 0.5 * (1 + erf(x / sqrt(2)))

def bs_call(S, K, T, r, sigma):
    d1 = (log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * sqrt(T))
    d2 = d1 - sigma * sqrt(T)
    return S * norm_cdf(d1) - K * exp(-r * T) * norm_cdf(d2)
--- tests
from math import exp
p = bs_call(100, 100, 1, 0.05, 0.2)
assert p is not None, "Return the price"
assert abs(p - 10.4506) < 1e-3, f"Expected 10.4506, got {p}"
assert abs(bs_call(50, 40, 0.5, 0.03, 0.3) - 11.2110) < 2e-3, "Check an in-the-money case"
deep = bs_call(100, 10, 1, 0.05, 0.2)
assert abs(deep - (100 - 10 * exp(-0.05))) < 1e-6, "Deep ITM call should be worth S - K e^{-rT}"
--- hint
$d_1 = \frac{\ln(S/K) + (r + \sigma^2/2)T}{\sigma\sqrt T}$, $d_2 = d_1 - \sigma\sqrt T$, price $= S\,N(d_1) - Ke^{-rT}N(d_2)$.
--- solution
Compute $d_1$ and $d_2$, then $C = S\,N(d_1) - Ke^{-rT}N(d_2)$. Test against the textbook value 10.4506 and limiting cases (deep in the money → forward value; deep out of the money → 0).
:::

:::problem
id: code-implied-vol
title: Implied Volatility by Bisection
difficulty: 2
tags: python, implied volatility, root finding
--- prompt
A Black–Scholes call pricer `bs_call` is provided. Implement `implied_vol(price, S, K, T, r)` that finds the volatility in $[10^{-4}, 5]$ reproducing `price` to within $10^{-8}$, using **bisection** (price is increasing in volatility).
--- starter
from math import log, sqrt, exp, erf

def bs_call(S, K, T, r, sigma):
    N = lambda x: 0.5 * (1 + erf(x / sqrt(2)))
    d1 = (log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * sqrt(T))
    return S * N(d1) - K * exp(-r * T) * N(d1 - sigma * sqrt(T))

def implied_vol(price, S, K, T, r, lo=1e-4, hi=5.0):
    # bisection loop
    pass

print(implied_vol(10.4506, 100, 100, 1, 0.05))
--- reference
from math import log, sqrt, exp, erf

def bs_call(S, K, T, r, sigma):
    N = lambda x: 0.5 * (1 + erf(x / sqrt(2)))
    d1 = (log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * sqrt(T))
    return S * N(d1) - K * exp(-r * T) * N(d1 - sigma * sqrt(T))

def implied_vol(price, S, K, T, r, lo=1e-4, hi=5.0):
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if bs_call(S, K, T, r, mid) > price:
            hi = mid
        else:
            lo = mid
        if hi - lo < 1e-12:
            break
    return 0.5 * (lo + hi)
--- tests
for sig in [0.1, 0.25, 0.6, 1.2]:
    for K in [80, 100, 125]:
        px = bs_call(100, K, 0.75, 0.02, sig)
        iv = implied_vol(px, 100, K, 0.75, 0.02)
        assert iv is not None, "Return a volatility"
        assert abs(iv - sig) < 1e-5, f"Recovered {iv} instead of {sig} for K={K}"
--- hint
Keep `lo` and `hi` bracketing the answer: if the price at `mid` is too high, the volatility is too high, so set `hi = mid`.
--- solution
Because the call price is strictly increasing in $\sigma$, bisection always converges: halve the bracket each step, keeping the side that contains the root. It's slower than Newton's method (linear vs quadratic convergence) but can't diverge — production code often combines them.
:::

:::problem
id: code-best-trade
title: Best Single Trade
difficulty: 1
tags: python, algorithms, arrays
--- prompt
Given a list of daily prices, return the **maximum profit** from one buy followed by one later sell (return 0 if no profit is possible). Aim for a single pass, $O(n)$.
--- starter
def max_profit(prices):
    # your code here
    pass

print(max_profit([7, 1, 5, 3, 6, 4]))  # 5
--- reference
def max_profit(prices):
    best = 0
    low = float("inf")
    for p in prices:
        low = min(low, p)
        best = max(best, p - low)
    return best
--- tests
assert max_profit([7, 1, 5, 3, 6, 4]) == 5, "Buy at 1, sell at 6"
assert max_profit([7, 6, 4, 3, 1]) == 0, "Falling prices: no profitable trade"
assert max_profit([2, 4, 1, 10]) == 9, "Buy at 1, sell at 10"
assert max_profit([]) == 0, "Handle an empty list"
import random
random.seed(1)
xs = [random.randint(1, 100) for _ in range(300)]
brute = max([0] + [xs[j] - xs[i] for i in range(len(xs)) for j in range(i + 1, len(xs))])
assert max_profit(xs) == brute, "Mismatch with brute force on random data"
--- hint
Track the lowest price seen so far and the best profit if you sold today.
--- solution
Scan once, maintaining the minimum price so far; at each day the best sale today earns `price - min_so_far`. Keep the maximum. $O(n)$ time, $O(1)$ space — a classic warm-up in trading-firm coding rounds.
:::

:::problem
id: code-rolling-zscore
title: Rolling Z-Score Without pandas
difficulty: 2
tags: python, numpy, signals
--- prompt
Implement `rolling_zscore(x, w)` with NumPy: for each index $t \ge w - 1$, compute $(x_t - \text{mean}) / \text{std}$ over the window $x_{t-w+1}, \dots, x_t$ (population std, `ddof=0`). Earlier entries should be `np.nan`. Return an array the same length as `x`.
--- starter
import numpy as np

def rolling_zscore(x, w):
    x = np.asarray(x, dtype=float)
    out = np.full(len(x), np.nan)
    # your code here
    return out

print(rolling_zscore([1, 2, 3, 4, 10], 3))
--- reference
import numpy as np

def rolling_zscore(x, w):
    x = np.asarray(x, dtype=float)
    out = np.full(len(x), np.nan)
    for t in range(w - 1, len(x)):
        win = x[t - w + 1:t + 1]
        sd = win.std()
        out[t] = (x[t] - win.mean()) / sd if sd > 0 else 0.0
    return out
--- tests
import numpy as np
z = rolling_zscore([1, 2, 3, 4, 10], 3)
assert len(z) == 5, "Return one value per input"
assert np.isnan(z[0]) and np.isnan(z[1]), "First w-1 entries should be NaN"
w3 = np.array([2.0, 3.0, 4.0])
assert abs(z[3] - (4 - w3.mean()) / w3.std()) < 1e-12, "Check the value at t=3"
rng = np.random.default_rng(0)
x = rng.normal(size=200)
zz = rolling_zscore(x, 20)
t = 150
win = x[t - 19:t + 1]
assert abs(zz[t] - (x[t] - win.mean()) / win.std()) < 1e-10, "Mismatch on random data"
--- hint
Loop over `t` from `w - 1` to the end, slice `x[t-w+1:t+1]`, and use `.mean()` and `.std()`. (A vectorised version can use cumulative sums.)
--- solution
The window includes the current value — the right choice for a signal computed at the close of $t$ and traded later. For speed on long series, compute rolling sums of $x$ and $x^2$ with `np.cumsum` to get every window's mean and variance in $O(n)$.
:::

:::problem
id: code-american-put
title: American Put on a Binomial Tree
difficulty: 3
tags: python, binomial tree, american options
--- prompt
Implement `american_put(S, K, T, r, sigma, n)` using a Cox–Ross–Rubinstein tree with `n` steps: $u = e^{\sigma\sqrt{\Delta t}}$, $d = 1/u$, risk-neutral $p = \frac{e^{r\Delta t} - d}{u - d}$. At each node take the maximum of continuation and immediate exercise.

For $S = K = 100$, $T = 1$, $r = 5\%$, $\sigma = 20\%$ the American put is worth about 6.09 (the European put is 5.57).
--- starter
import numpy as np

def american_put(S, K, T, r, sigma, n=500):
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    d = 1 / u
    p = (np.exp(r * dt) - d) / (u - d)
    disc = np.exp(-r * dt)
    # terminal stock prices and payoffs, then backward induction
    pass

print(american_put(100, 100, 1, 0.05, 0.2))
--- reference
import numpy as np

def american_put(S, K, T, r, sigma, n=500):
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    d = 1 / u
    p = (np.exp(r * dt) - d) / (u - d)
    disc = np.exp(-r * dt)
    j = np.arange(n + 1)
    values = np.maximum(K - S * u**j * d**(n - j), 0.0)
    for i in range(n - 1, -1, -1):
        j = np.arange(i + 1)
        stock = S * u**j * d**(i - j)
        values = np.maximum(disc * (p * values[1:] + (1 - p) * values[:-1]), K - stock)
    return values[0]
--- tests
v = american_put(100, 100, 1, 0.05, 0.2, 500)
assert v is not None, "Return the price"
assert abs(v - 6.09) < 0.02, f"Expected about 6.09, got {v}"
assert v > 5.5735 + 0.4, "The American put must be worth more than the European (5.57)"
deep = american_put(100, 200, 1, 0.05, 0.2, 200)
assert abs(deep - 100) < 1e-6, "Deep in the money, the put should be exercised immediately (worth K - S)"
--- hint
Start with `values = max(K - S*u**j*d**(n-j), 0)` for `j = 0..n`. Step back: continuation `disc*(p*values[1:] + (1-p)*values[:-1])`, then take the max with `K - stock` at that step.
--- solution
Backward induction compares, at every node, the discounted risk-neutral expectation (continuation) with the immediate payoff (exercise). Vectorising each time step keeps it fast. Deep in-the-money puts are exercised immediately because receiving $K$ now and earning interest beats waiting.
:::

:::problem
id: code-market-order-fill
title: Fill a Market Order
difficulty: 2
tags: python, order book, microstructure
--- prompt
An order book's ask side is a list of `(price, size)` tuples sorted by price ascending. Implement `fill_market_buy(asks, qty)` returning the **average fill price** of a market buy for `qty` shares, walking the book. If the book doesn't have enough size, fill what's available and return the average of what was filled (or `None` if nothing was filled).
--- starter
def fill_market_buy(asks, qty):
    # your code here
    pass

asks = [(100.00, 200), (100.05, 700), (100.10, 400)]
print(fill_market_buy(asks, 1000))  # 100.045
--- reference
def fill_market_buy(asks, qty):
    filled = 0
    cost = 0.0
    for price, size in asks:
        take = min(size, qty - filled)
        if take <= 0:
            break
        filled += take
        cost += take * price
    return cost / filled if filled else None
--- tests
asks = [(100.00, 200), (100.05, 700), (100.10, 400)]
assert abs(fill_market_buy(asks, 1000) - 100.045) < 1e-9, "Walk the book across three levels"
assert abs(fill_market_buy(asks, 100) - 100.00) < 1e-12, "Small orders fill at the best ask"
total = 200 * 100.00 + 700 * 100.05 + 400 * 100.10
assert abs(fill_market_buy(asks, 5000) - total / 1300) < 1e-9, "Fill what is available"
assert fill_market_buy([], 10) is None, "Empty book returns None"
--- hint
Accumulate `take = min(size, remaining)` at each level until the order is filled.
--- solution
Walk the asks from the best price, taking as much as needed at each level. The gap between the average fill price and the initial mid is your slippage — one component of transaction cost.
:::

:::problem
id: code-perf-stats
title: Strategy Performance Report
difficulty: 2
tags: python, numpy, risk metrics
--- prompt
Implement `perf_stats(returns)` for an array of **daily simple returns**, returning a dict with keys `"ann_return"` (mean × 252), `"ann_vol"` (sample std with `ddof=1` × √252), `"sharpe"` (ann_return / ann_vol) and `"max_dd"` (maximum drawdown of the compounded equity curve starting at 1, as a positive fraction).
--- starter
import numpy as np

def perf_stats(returns):
    r = np.asarray(returns, dtype=float)
    # your code here
    pass

rng = np.random.default_rng(0)
print(perf_stats(rng.normal(0.0005, 0.01, 1000)))
--- reference
import numpy as np

def perf_stats(returns):
    r = np.asarray(returns, dtype=float)
    ann_return = r.mean() * 252
    ann_vol = r.std(ddof=1) * np.sqrt(252)
    equity = np.cumprod(1 + r)
    equity = np.concatenate([[1.0], equity])
    max_dd = (1 - equity / np.maximum.accumulate(equity)).max()
    return {"ann_return": ann_return, "ann_vol": ann_vol, "sharpe": ann_return / ann_vol, "max_dd": max_dd}
--- tests
import numpy as np
s = perf_stats([0.01, -0.02, 0.015, -0.03, 0.02])
assert isinstance(s, dict), "Return a dictionary"
r = np.array([0.01, -0.02, 0.015, -0.03, 0.02])
assert abs(s["ann_return"] - r.mean() * 252) < 1e-12
assert abs(s["ann_vol"] - r.std(ddof=1) * np.sqrt(252)) < 1e-12
assert abs(s["sharpe"] - s["ann_return"] / s["ann_vol"]) < 1e-12
eq = np.cumprod(np.concatenate([[1.0], 1 + r]))
mdd = (1 - eq / np.maximum.accumulate(eq)).max()
assert abs(s["max_dd"] - mdd) < 1e-12, "Check max drawdown of the compounded curve"
assert abs(perf_stats([-0.5, 0.0])["max_dd"] - 0.5) < 1e-12, "A 50% first-day loss is a 50% drawdown"
--- hint
Build the equity curve with `np.cumprod(1 + r)`, prepend 1.0, then use `np.maximum.accumulate` for the running peak.
--- solution
Annualise the mean linearly and the volatility with √252; compute drawdowns on the compounded equity curve, including the starting value of 1 so a loss on day one counts.
:::

:::problem
id: code-mc-asian
title: Monte Carlo Asian Option
difficulty: 3
tags: python, monte carlo, exotics
--- prompt
Implement `asian_call(S0, K, T, r, sigma, n_steps, n_paths, seed)` pricing an **arithmetic-average** Asian call by Monte Carlo under GBM: simulate `n_paths` paths with `n_steps` equally spaced fixings (excluding $t = 0$), average each path's fixings, and discount the mean payoff $\max(\bar S - K, 0)$.

For $S_0 = K = 100$, $T = 1$, $r = 5\%$, $\sigma = 20\%$, 12 monthly fixings, the price is about 6.0 — well below the European call (10.45).
--- starter
import numpy as np

def asian_call(S0, K, T, r, sigma, n_steps=12, n_paths=100_000, seed=0):
    rng = np.random.default_rng(seed)
    dt = T / n_steps
    # simulate log-returns of shape (n_paths, n_steps), build paths, average, price
    pass

print(asian_call(100, 100, 1.0, 0.05, 0.2))
--- reference
import numpy as np

def asian_call(S0, K, T, r, sigma, n_steps=12, n_paths=100_000, seed=0):
    rng = np.random.default_rng(seed)
    dt = T / n_steps
    z = rng.standard_normal((n_paths, n_steps))
    log_paths = np.cumsum((r - 0.5 * sigma**2) * dt + sigma * np.sqrt(dt) * z, axis=1)
    avg = (S0 * np.exp(log_paths)).mean(axis=1)
    return np.exp(-r * T) * np.maximum(avg - K, 0).mean()
--- tests
v = asian_call(100, 100, 1.0, 0.05, 0.2, 12, 200_000, seed=7)
assert v is not None, "Return the price"
assert 5.7 < v < 6.3, f"Expected about 6.0, got {v:.3f}"
assert v < 10.45, "An Asian call must be cheaper than the European call"
low_vol = asian_call(100, 100, 1.0, 0.05, 0.01, 12, 50_000, seed=1)
assert 2.5 < low_vol < 3.0, "With tiny volatility the price is close to the discounted forward-average intrinsic value"
--- hint
`z = rng.standard_normal((n_paths, n_steps))`, cumulative-sum the log increments along `axis=1`, exponentiate times `S0`, then average across steps.
--- solution
Averaging dampens volatility, so the Asian call is much cheaper than the vanilla. With near-zero volatility the average approaches $\frac{1}{12}\sum_k S_0e^{rt_k} \approx 102.7$, giving a price near $e^{-r}(102.7 - 100) \approx 2.6$ — a useful sanity check. The geometric-average Asian (closed form) makes an excellent control variate.
:::
