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

:::problem
id: code-vwap
title: Volume-Weighted Average Price
difficulty: 1
tags: python, vwap, execution
source: Developer interview
added: 0.2.0
--- prompt
Write `vwap(trades)` where `trades` is a list of `(price, qty)` tuples. Return the volume-weighted average price, or `None` if the total quantity is zero (including an empty list).
--- starter
def vwap(trades):
    pass

print(vwap([(10, 100), (12, 300)]))
--- reference
def vwap(trades):
    volume = sum(q for _, q in trades)
    if volume == 0:
        return None
    return sum(p * q for p, q in trades) / volume
--- tests
assert vwap([(10, 100), (12, 300)]) == 11.5, "VWAP of 100 @ 10 and 300 @ 12 is 11.5"
assert vwap([]) is None, "No trades: return None"
assert vwap([(100.0, 0)]) is None, "Zero volume: return None"
assert abs(vwap([(99.5, 10), (100.5, 30), (100.0, 60)]) - 100.1) < 1e-12, "Check a three-trade example"
--- hint
Total notional divided by total quantity: `sum(p * q) / sum(q)`.
--- solution
VWAP $= \sum p_i q_i / \sum q_i$. Guard the zero-volume case explicitly. Returning `None` (or raising) is better than silently dividing by zero or returning 0, which looks like a real price.
:::

:::problem
id: code-sliding-max
title: Sliding-Window Maximum
difficulty: 2
tags: python, deque, sliding window
source: Developer interview
added: 0.2.0
--- prompt
Write `sliding_max(prices, k)` returning the maximum of every window of `k` consecutive prices: `len(prices) - k + 1` values. Aim for $O(n)$ total time using a `collections.deque` of indices.
--- starter
from collections import deque

def sliding_max(prices, k):
    pass

print(sliding_max([1, 3, -1, -3, 5, 3, 6, 7], 3))
--- reference
from collections import deque

def sliding_max(prices, k):
    dq, out = deque(), []
    for i, p in enumerate(prices):
        while dq and prices[dq[-1]] <= p:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(prices[dq[0]])
    return out
--- tests
import random
assert sliding_max([1, 3, -1, -3, 5, 3, 6, 7], 3) == [3, 3, 5, 5, 6, 7], "Classic example"
assert sliding_max([4, 2, 9], 1) == [4, 2, 9], "Window of 1 returns the input"
assert sliding_max([4, 2, 9, 1], 4) == [9], "One window covering everything"
rng = random.Random(3)
xs = [rng.randint(0, 1000) for _ in range(3000)]
assert sliding_max(xs, 40) == [max(xs[i:i + 40]) for i in range(len(xs) - 39)], "Must match brute force on random data"
--- hint
Keep indices in the deque with *decreasing* prices. Pop from the back while the new price is at least as large, and pop from the front when the index leaves the window.
--- solution
The deque holds candidate maxima in decreasing order. A price smaller than a newer one can never be a window maximum again, so it is discarded. The front is always the current maximum. Every index is pushed and popped at most once, so the algorithm is $O(n)$ rather than the brute-force $O(nk)$.
:::

:::problem
id: code-running-median
title: Running Median With Two Heaps
difficulty: 3
tags: python, heaps, streaming
source: Developer interview
added: 0.2.0
--- prompt
Write `running_median(stream)` returning a list whose $i$-th entry is the median of the first $i + 1$ values. For an even count, use the average of the two middle values. Use two heaps (a max-heap for the lower half and a min-heap for the upper half) so that each update is $O(\log n)$.
--- starter
import heapq

def running_median(stream):
    low, high = [], []   # low is a max-heap (store negatives), high is a min-heap
    out = []
    for x in stream:
        pass
    return out

print(running_median([5, 15, 1, 3]))
--- reference
import heapq

def running_median(stream):
    low, high = [], []
    out = []
    for x in stream:
        if low and x > -low[0]:
            heapq.heappush(high, x)
        else:
            heapq.heappush(low, -x)
        if len(low) > len(high) + 1:
            heapq.heappush(high, -heapq.heappop(low))
        elif len(high) > len(low):
            heapq.heappush(low, -heapq.heappop(high))
        out.append(-low[0] if len(low) > len(high) else (-low[0] + high[0]) / 2)
    return out
--- tests
import random
from statistics import median
assert running_median([5, 15, 1, 3]) == [5, 10, 5, 4], "Medians of prefixes of [5, 15, 1, 3]"
assert running_median([]) == [], "Empty stream"
rng = random.Random(1)
xs = [rng.uniform(-100, 100) for _ in range(500)]
got = running_median(xs)
assert len(got) == 500, "One median per element"
assert all(abs(g - median(xs[:i + 1])) < 1e-9 for i, g in enumerate(got)), "Must match the median of every prefix"
--- hint
Push into `low` (as a negative) or `high` depending on which side of the current median the value falls, then rebalance so `len(low)` is `len(high)` or `len(high) + 1`.
--- solution
The lower half lives in a max-heap and the upper half in a min-heap, with sizes kept within one of each other. The median is the top of the larger heap, or the average of both tops. Each insertion and rebalance costs $O(\log n)$, against $O(n)$ for re-sorting a list each time.
:::

:::problem
id: code-top-k-symbols
title: Most-Traded Symbols
difficulty: 2
tags: python, counting, sorting
source: Developer interview
added: 0.2.0
--- prompt
Write `top_k_symbols(trades, k)` where `trades` is a list of `(symbol, qty)` tuples. Return the `k` symbols with the largest total quantity, sorted by total quantity descending, with ties broken alphabetically.
--- starter
from collections import Counter

def top_k_symbols(trades, k):
    pass

print(top_k_symbols([("AAPL", 100), ("MSFT", 50), ("AAPL", 20), ("TSLA", 90)], 2))
--- reference
from collections import Counter

def top_k_symbols(trades, k):
    totals = Counter()
    for sym, qty in trades:
        totals[sym] += qty
    return [s for s, _ in sorted(totals.items(), key=lambda kv: (-kv[1], kv[0]))[:k]]
--- tests
assert top_k_symbols([("AAPL", 100), ("MSFT", 50), ("AAPL", 20), ("TSLA", 90)], 2) == ["AAPL", "TSLA"], "AAPL 120, TSLA 90, MSFT 50"
assert top_k_symbols([("B", 5), ("A", 5), ("C", 5)], 2) == ["A", "B"], "Ties break alphabetically"
assert top_k_symbols([("X", 1)], 3) == ["X"], "k larger than the number of symbols"
assert top_k_symbols([], 2) == [], "No trades"
--- hint
Aggregate with a `Counter`, then sort the items by the key `(-total, symbol)`.
--- solution
Aggregate first ($O(n)$), then sort the distinct symbols by `(-volume, symbol)`. Negating the volume gives descending order while the symbol sorts ascending. For a huge number of symbols, `heapq.nsmallest(k, ..., key=...)` avoids sorting everything.
:::

:::problem
id: code-merge-intervals
title: Merge Trading Sessions
difficulty: 2
tags: python, intervals, sorting
source: Developer interview
added: 0.2.0
--- prompt
Write `merge_intervals(intervals)` that merges overlapping `[start, end]` intervals. Intervals that merely touch, such as `[1, 4]` and `[4, 5]`, also merge. Return the merged intervals sorted by start. The input may be unsorted.
--- starter
def merge_intervals(intervals):
    pass

print(merge_intervals([[1, 3], [2, 6], [8, 10], [15, 18]]))
--- reference
def merge_intervals(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out
--- tests
assert merge_intervals([[1, 3], [2, 6], [8, 10], [15, 18]]) == [[1, 6], [8, 10], [15, 18]], "Classic example"
assert merge_intervals([[1, 4], [4, 5]]) == [[1, 5]], "Touching intervals merge"
assert merge_intervals([[5, 7], [1, 2], [2, 3], [6, 10]]) == [[1, 3], [5, 10]], "Unsorted input"
assert merge_intervals([[1, 10], [2, 3]]) == [[1, 10]], "A contained interval disappears"
assert merge_intervals([]) == [], "Empty input"
--- hint
Sort by start. Walk through the intervals, extending the last merged interval whenever the next one starts at or before its end.
--- solution
After sorting by start, overlapping intervals are adjacent, so one pass suffices. Extend the current interval's end with `max` (to handle containment) or start a new one. Sorting dominates: $O(n \log n)$.
:::

:::problem
id: code-max-profit-k
title: Best Profit With k Trades
difficulty: 3
tags: python, dynamic programming, trading
source: Developer interview
added: 0.2.0
--- prompt
Write `max_profit(prices, k)` returning the maximum profit from at most `k` round trips (buy, then later sell), holding at most one unit at a time and never shorting. Use dynamic programming in $O(nk)$ time.
--- starter
def max_profit(prices, k):
    pass

print(max_profit([3, 2, 6, 5, 0, 3], 2))
--- reference
def max_profit(prices, k):
    if not prices or k == 0:
        return 0
    buy = [-float("inf")] * (k + 1)
    sell = [0] * (k + 1)
    for p in prices:
        for j in range(1, k + 1):
            buy[j] = max(buy[j], sell[j - 1] - p)
            sell[j] = max(sell[j], buy[j] + p)
    return sell[k]
--- tests
assert max_profit([3, 2, 6, 5, 0, 3], 2) == 7, "Buy 2 sell 6, buy 0 sell 3"
assert max_profit([2, 4, 1], 2) == 2, "Only one profitable trade exists"
assert max_profit([1, 2, 3, 4, 5], 1) == 4, "One trade: buy at 1, sell at 5"
assert max_profit([5, 4, 3, 2, 1], 3) == 0, "Falling prices: don't trade"
assert max_profit([3, 3, 5, 0, 0, 3, 1, 4], 2) == 6, "Two trades: 0 to 3, then 1 to 4"
assert max_profit([1, 5, 2, 8], 0) == 0, "Zero trades allowed"
--- hint
Keep `buy[j]` (best cash after the j-th purchase) and `sell[j]` (best cash after the j-th sale). For each price, update `buy[j] = max(buy[j], sell[j-1] - p)` and `sell[j] = max(sell[j], buy[j] + p)`.
--- solution
The state is how many trades you have used and whether you are holding. `buy[j]` is the most cash you can have while holding after your $j$-th purchase; `sell[j]` is the most after your $j$-th sale. Each price updates them in $O(k)$, so the total is $O(nk)$. With unlimited trades the answer is the sum of all positive daily moves.
:::

:::problem
id: code-lru-cache
title: LRU Cache
difficulty: 2
tags: python, data structures, caching
source: Developer interview
added: 0.2.0
--- prompt
Implement `LRUCache(capacity)` with `get(key)`, which returns the value or `None` and marks the key as recently used, and `put(key, value)`, which inserts or updates and evicts the **least recently used** key when over capacity. Both operations should be $O(1)$. `collections.OrderedDict` helps.
--- starter
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        pass

    def put(self, key, value):
        pass
--- reference
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)
--- tests
c = LRUCache(2)
c.put("a", 1); c.put("b", 2)
assert c.get("a") == 1, "get returns the stored value"
c.put("c", 3)
assert c.get("b") is None, "b was least recently used, so it is evicted"
assert c.get("c") == 3, "c is present"
c.put("a", 10)
c.put("d", 4)
assert c.get("c") is None, "Updating a made c the least recently used"
assert c.get("a") == 10 and c.get("d") == 4, "a was updated, d inserted"
assert len(c.data) == 2, "Never exceed capacity"
--- hint
`OrderedDict.move_to_end(key)` marks a key as most recent; `popitem(last=False)` removes the oldest.
--- solution
An LRU cache pairs a hash map (O(1) lookup) with a recency order (O(1) move and evict). `OrderedDict` provides both. In C++ you would combine `std::unordered_map` with a doubly linked list of keys, storing list iterators in the map.
:::

:::problem
id: code-kadane
title: Best Consecutive Run
difficulty: 2
tags: python, dynamic programming, arrays
source: Developer interview
added: 0.3.0
--- prompt
Write `best_run(xs)` returning `(total, start, end)` for the contiguous slice `xs[start:end]` with the largest sum. The list is non-empty. If all values are negative, return the single largest value. Use Kadane's algorithm: one pass, $O(1)$ extra memory.
--- starter
def best_run(xs):
    pass

print(best_run([3, -5, 4, -1, 2, 1, -5, 4]))
--- reference
def best_run(xs):
    best, best_start, best_end = xs[0], 0, 1
    here, start = 0, 0
    for i, x in enumerate(xs):
        if here <= 0:
            here, start = x, i
        else:
            here += x
        if here > best:
            best, best_start, best_end = here, start, i + 1
    return best, best_start, best_end
--- tests
assert best_run([3, -5, 4, -1, 2, 1, -5, 4]) == (6, 2, 6), "the best run is xs[2:6] = [4, -1, 2, 1]"
assert best_run([-3, -1, -2]) == (-1, 1, 2), "all negative: take the single largest value"
assert best_run([5]) == (5, 0, 1), "a single element"
assert best_run([1, 2, 3]) == (6, 0, 3), "all positive: the whole list"
import random
rng = random.Random(4)
for _ in range(200):
    xs = [rng.randint(-10, 10) for _ in range(rng.randint(1, 15))]
    total, s, e = best_run(xs)
    brute = max(sum(xs[i:j]) for i in range(len(xs)) for j in range(i + 1, len(xs) + 1))
    assert total == brute and sum(xs[s:e]) == total, f"wrong answer for {xs}"
--- hint
Track the best sum of a run ending at the current element (`here`). If `here` has dropped to zero or below, a new run starting at the current element can only be better.
--- solution
Kadane's insight is that the best run ending at position $i$ either extends the best run ending at $i - 1$ or starts fresh at $i$, whichever is larger. One pass, constant memory, and returning the indices too is what turns a puzzle answer into production code (for example, finding a strategy's worst drawdown window).
:::

:::problem
id: code-fisher-yates
title: An Unbiased Shuffle
difficulty: 2
tags: python, randomised algorithms
source: Developer interview
added: 0.3.0
--- prompt
Write `shuffle(a, rng)` that shuffles the list `a` **in place** with the Fisher–Yates algorithm, drawing random integers only with `rng.randint(lo, hi)` (inclusive bounds). Do not call `random.shuffle`.
--- starter
def shuffle(a, rng):
    pass
--- reference
def shuffle(a, rng):
    for i in range(len(a) - 1, 0, -1):
        j = rng.randint(0, i)
        a[i], a[j] = a[j], a[i]
--- tests
import random
from collections import Counter
a = list(range(10))
shuffle(a, random.Random(1))
assert sorted(a) == list(range(10)), "a shuffle must be a permutation of the input"
assert a != list(range(10)), "the list should actually be shuffled"
rng = random.Random(7)
counts = Counter()
for _ in range(60_000):
    b = [0, 1, 2]
    shuffle(b, rng)
    counts[tuple(b)] += 1
assert len(counts) == 6, "all six permutations of three items must be possible"
assert all(abs(c - 10_000) < 450 for c in counts.values()), f"each permutation should appear about 10,000 times, got {dict(counts)}"
--- hint
Loop `i` from `len(a) - 1` down to 1, pick `j = rng.randint(0, i)`, and swap `a[i]` with `a[j]`.
--- solution
Each step picks the element for position $i$ uniformly from the not-yet-placed elements, so every permutation has probability $1/n!$. The tempting variant that picks $j$ from the whole array is biased: it has $n^n$ equally likely choice sequences, which cannot divide evenly among $n!$ permutations.
:::

:::problem
id: code-fib-mod
title: Fibonacci Modulo m, Fast
difficulty: 3
tags: python, recursion, number theory
source: Developer interview
added: 0.3.0
--- prompt
Write `fib_mod(n, m)` returning $F(n) \bmod m$ (with $F(0) = 0$, $F(1) = 1$) in $O(\log n)$ time, for $n$ up to $10^{18}$. Use fast doubling: $F(2k) = F(k)\,[2F(k+1) - F(k)]$ and $F(2k+1) = F(k)^2 + F(k+1)^2$.
--- starter
def fib_mod(n, m):
    pass
--- reference
def fib_mod(n, m):
    def pair(k):
        if k == 0:
            return 0, 1
        a, b = pair(k // 2)
        c = a * ((2 * b - a) % m) % m
        d = (a * a + b * b) % m
        return (d, (c + d) % m) if k % 2 else (c, d)
    return pair(n)[0]
--- tests
assert fib_mod(10, 1000) == 55, "F(10) = 55"
assert fib_mod(0, 7) == 0 and fib_mod(1, 7) == 1, "base cases"
a, b = 0, 1
for k in range(300):
    assert fib_mod(k, 1_000_003) == a % 1_000_003, f"wrong value at n = {k}"
    a, b = b, a + b
def check(n, m):
    x, y = 0, 1
    M = [[1, 1], [1, 0]]
    R = [[1, 0], [0, 1]]
    while n:
        if n & 1:
            R = [[(R[0][0]*M[0][0] + R[0][1]*M[1][0]) % m, (R[0][0]*M[0][1] + R[0][1]*M[1][1]) % m], [(R[1][0]*M[0][0] + R[1][1]*M[1][0]) % m, (R[1][0]*M[0][1] + R[1][1]*M[1][1]) % m]]
        M = [[(M[0][0]*M[0][0] + M[0][1]*M[1][0]) % m, (M[0][0]*M[0][1] + M[0][1]*M[1][1]) % m], [(M[1][0]*M[0][0] + M[1][1]*M[1][0]) % m, (M[1][0]*M[0][1] + M[1][1]*M[1][1]) % m]]
        n >>= 1
    return R[0][1]
assert fib_mod(10**18, 10**9 + 7) == check(10**18, 10**9 + 7), "n = 10^18 must work, and fast"
--- hint
Write a recursive helper returning the pair $(F(k), F(k+1))$ for $k = n // 2$, apply the doubling formulas, and pick the right pair depending on whether $n$ is odd.
--- solution
Fast doubling halves $n$ at each step, so $10^{18}$ needs only about 60 levels of recursion. Reducing modulo $m$ at each step keeps the numbers small. The same "exponentiation by squaring" idea computes powers of matrices, modular powers in cryptography, and many-step transition probabilities of Markov chains.
:::

:::problem
id: code-horner
title: Evaluate a Polynomial
difficulty: 1
tags: python, numerical methods
source: Developer interview
added: 0.3.0
--- prompt
Write `horner(coeffs, x)` that evaluates the polynomial whose coefficients are given from the **highest** degree down (for example `[2, -3, 1]` is $2x^2 - 3x + 1$), using Horner's rule: one multiplication and one addition per coefficient.
--- starter
def horner(coeffs, x):
    pass
--- reference
def horner(coeffs, x):
    result = 0.0
    for c in coeffs:
        result = result * x + c
    return result
--- tests
assert horner([2, -3, 1], 2) == 3, "2*4 - 3*2 + 1 = 3"
assert horner([5], 10) == 5, "a constant polynomial"
assert horner([], 3) == 0, "the empty polynomial is zero"
assert abs(horner([1, 0, 0, 0, -1], 1.5) - (1.5**4 - 1)) < 1e-12, "x^4 - 1 at 1.5"
--- hint
Start from 0 and, for each coefficient, multiply the running result by `x` and add the coefficient.
--- solution
Horner's rule needs $n$ multiplications for degree $n$ and is numerically stable. Rational approximations to the normal CDF and its inverse (such as Acklam's) are evaluated exactly this way.
:::

:::problem
id: code-time-bars
title: OHLCV Time Bars
difficulty: 2
tags: python, bars, market data
added: 0.5.0
--- prompt
Write `time_bars(trades, seconds)`. `trades` is a list of `(t, price, size)` sorted by time `t` (in seconds). Group trades into bars by `int(t // seconds)` and return one tuple per **non-empty** bar, in order: `(bar_start, open, high, low, close, volume)`, where `bar_start = bucket * seconds`.
--- starter
def time_bars(trades, seconds):
    return []
--- reference
def time_bars(trades, seconds):
    bars = []
    for t, price, size in trades:
        start = int(t // seconds) * seconds
        if bars and bars[-1][0] == start:
            s, o, h, l, c, v = bars[-1]
            bars[-1] = (s, o, max(h, price), min(l, price), price, v + size)
        else:
            bars.append((start, price, price, price, price, size))
    return bars
--- tests
trades = [(0.5, 10.0, 100), (12.0, 10.2, 50), (59.9, 9.9, 10), (61.0, 10.1, 5), (185.0, 10.4, 7)]
assert time_bars(trades, 60) == [(0, 10.0, 10.2, 9.9, 9.9, 160), (60, 10.1, 10.1, 10.1, 10.1, 5), (180, 10.4, 10.4, 10.4, 10.4, 7)], "three non-empty one-minute bars"
assert time_bars([], 60) == [], "no trades, no bars"
assert time_bars([(5.0, 1.0, 1), (6.0, 2.0, 1)], 1) == [(5, 1.0, 1.0, 1.0, 1.0, 1), (6, 2.0, 2.0, 2.0, 2.0, 1)], "one-second bars"
--- hint
Compute each trade's bucket start. If it matches the last bar's start, update high, low, close and volume; otherwise open a new bar.
--- solution
A single pass with constant work per trade, the same shape as a streaming bar builder. Empty intervals produce no bar, so downstream code must not assume bars are evenly spaced.
:::

:::problem
id: code-tick-rule
title: Sign Trades with the Tick Rule
difficulty: 1
tags: python, microstructure
added: 0.5.0
--- prompt
Write `tick_rule(prices)` returning one sign per trade **after the first**: +1 if the price rose from the previous trade, −1 if it fell, and the previous sign if it was unchanged. If the very first change is zero, use +1.
--- starter
def tick_rule(prices):
    return []
--- reference
def tick_rule(prices):
    signs, last = [], 1
    for prev, cur in zip(prices, prices[1:]):
        if cur > prev:
            last = 1
        elif cur < prev:
            last = -1
        signs.append(last)
    return signs
--- tests
assert tick_rule([10.00, 10.01, 10.01, 10.00, 10.00, 10.02]) == [1, 1, -1, -1, 1], "unchanged prices keep the previous sign"
assert tick_rule([5, 5, 4]) == [1, -1], "a first zero change defaults to +1"
assert tick_rule([7]) == [] and tick_rule([]) == [], "fewer than two trades: no signs"
--- hint
Track the last non-zero direction and append it for every trade after the first.
--- solution
The tick rule is a quick way to classify trades as buyer- or seller-initiated when quotes aren't available. With quotes, Lee and Ready's method compares the trade price with the prevailing midpoint first and falls back to the tick rule at the midpoint.
:::

:::problem
id: code-survival
title: Survival from Piecewise Hazard Rates
difficulty: 2
tags: python, credit
added: 0.5.0
--- prompt
Write `survival(hazards, tenors, t)`. Hazard rate `hazards[k]` applies between `tenors[k-1]` (or 0 for `k = 0`) and `tenors[k]`, and the last rate continues beyond the last tenor. Return $Q(t) = \exp\left(-\int_0^t \lambda(s)\,ds\right)$.
--- starter
import math

def survival(hazards, tenors, t):
    return 1.0
--- reference
import math

def survival(hazards, tenors, t):
    total, prev = 0.0, 0.0
    for k, (lam, end) in enumerate(zip(hazards, tenors)):
        last = k == len(tenors) - 1
        upper = t if last else min(t, end)
        if upper > prev:
            total += lam * (upper - prev)
        prev = end
        if t <= end:
            break
    return math.exp(-total)
--- tests
import math
assert abs(survival([0.01, 0.03], [2, 5], 5) - math.exp(-0.11)) < 1e-12, "1% for two years, then 3% for three"
assert abs(survival([0.01, 0.03], [2, 5], 1) - math.exp(-0.01)) < 1e-12, "inside the first interval"
assert abs(survival([0.01, 0.03], [2, 5], 7) - math.exp(-0.17)) < 1e-12, "the last rate continues beyond the last tenor"
assert survival([0.02], [5], 0) == 1.0, "survival at time 0 is 1"
--- hint
Accumulate $\lambda_k$ times the overlap of $[0, t]$ with each interval, letting the last interval run to $t$.
--- solution
Piecewise-constant hazards are the market standard (the ISDA CDS model uses them), so survival curves are products of exponentials, cheap to evaluate and easy to bootstrap one interval at a time.
:::
