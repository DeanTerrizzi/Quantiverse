---
id: backtest-engine-design
title: Designing a Backtesting Engine
summary: Vectorised versus event-driven engines, making look-ahead impossible by construction, fill and cost models from next-bar to queue position, and testing the backtester itself.
minutes: 28
xp: 90
tags: backtesting, software design, event-driven, execution simulation, engineering
added: 0.3.0
---

[Backtesting](#/lesson/backtesting) covered the statistical traps: overfitting, survivorship, costs. This lesson is about the **engine**, the software that replays history through a strategy. Most look-ahead bugs and unrealistic fills are engineering mistakes, so a well-designed engine makes them impossible rather than merely unlikely.

## Two architectures

**Vectorised** engines compute signals and returns for the whole history at once with array operations:

```python
signal = (prices > prices.rolling(20).mean()).astype(float)
pnl = signal.shift(1) * prices.pct_change() - costs
```

They are blazingly fast, and ideal for screening thousands of ideas, but realism is limited and look-ahead is one missing `shift(1)` away ([Git, Tests & Reproducible Research](#/lesson/reproducible-research)).

**Event-driven** engines replay history as a stream of events, exactly like live trading:

```text
MarketEvent ─► Strategy ─► OrderEvent ─► Risk ─► ExecutionSimulator ─► FillEvent ─► Portfolio
     ▲                                                                                  │
     └──────────────────────────── next event from the data handler ◄───────────────────┘
```

They are slower, but the strategy code can be **the same code that trades live**: it only ever sees events, so it cannot peek at the future. Path-dependent logic (stops, inventory limits, partial fills) and multi-asset portfolios come naturally. A common pattern is to screen with a vectorised engine and confirm with an event-driven one.

## Look-ahead: impossible by construction

- The **data handler** releases each event only when simulated time reaches its timestamp. The strategy has no handle to future data.
- Use **receive timestamps** and point-in-time reference data (index membership, fundamentals as first reported) ([Market Data Engineering](#/lesson/market-data-engineering)).
- A signal computed from a bar's close can only trade **after** that close: at the next bar's open, or with an explicit latency delay.
- Corporate actions are applied as they happened, not by back-adjusting the whole history the strategy can see.

## Fill and cost models

The execution simulator is where optimism hides. In rough order of realism:

| Model | Assumes | Danger |
|---|---|---|
| Fill at the signal bar's close | you trade at a price you only learned at that instant | look-ahead in disguise |
| Fill at the next bar's open | a delay of one bar | ignores spread and impact |
| Mid plus half the spread, plus impact | crossing the spread, with size-dependent impact (e.g. the square-root law) | needs calibration ([Optimal Execution](#/lesson/optimal-execution)) |
| Queue-position simulation | a limit order fills only after the volume ahead of it trades | needs order-by-order data |

Passive (limit) orders are especially treacherous. Assuming a buy fills whenever the price *touches* your limit ignores the queue ahead of you, and ignores that you fill precisely when the market is moving against you (adverse selection). A safer rule: fill only when the price **trades through** your level.

Costs include commissions and exchange fees (or rebates), spread, market impact, borrow costs for shorts, financing, and slippage from your own latency.

## Engineering the engine

- **Determinism**: the same data, parameters and seed must give the same result, bit for bit, so changes can be diffed.
- **Separation**: data, strategy, portfolio, execution and analytics behind interfaces, as in a [pricing library](#/lesson/pricing-library-design).
- **Speed**: profile it. Event loops in Python are slow, so hot paths move to NumPy, Numba or C++. Many research teams run the same C++ core in backtests and live trading.
- **Test the backtester itself**: feed it synthetic data with a known answer (a strategy that buys and holds should earn exactly the index return minus costs), check accounting identities (cash + positions × prices = equity), and compare against a vectorised implementation on simple strategies.

:::exercise
id: event-backtest
title: An event-driven backtest loop
--- prompt
Write `run_backtest(bars, signal_fn, cost_bps)`. `bars` is a list of `(open, close)` tuples. At each bar's **close**, call `signal_fn(closes_so_far)` with the closes up to and including that bar; it returns a target position (any number of units). The trade to that target executes at the **next** bar's open, paying `cost_bps` basis points on the traded notional (|change in position| × open). Mark to market at every close, with P&L for bar $t$ equal to:

position before the open × (open$_t$ − close$_{t-1}$) + position after the open × (close$_t$ − open$_t$) − costs.

Return the list of **cumulative** P&L after each bar (the first bar has P&L 0).
--- starter
def run_backtest(bars, signal_fn, cost_bps=1.0):
    equity = []
    return equity
--- solution
def run_backtest(bars, signal_fn, cost_bps=1.0):
    equity, pnl, position, target = [], 0.0, 0.0, None
    closes = []
    prev_close = None
    for open_, close in bars:
        bar_pnl = 0.0
        if prev_close is not None:
            bar_pnl += position * (open_ - prev_close)
        if target is not None and target != position:
            bar_pnl -= abs(target - position) * open_ * cost_bps / 10_000
            position = target
        bar_pnl += position * (close - open_)
        pnl += bar_pnl
        equity.append(pnl)
        closes.append(close)
        target = signal_fn(list(closes))
        prev_close = close
    return equity
--- tests
bars = [(100, 101), (102, 104), (103, 102), (105, 107)]
eq = run_backtest(bars, lambda closes: 1, cost_bps=1.0)
assert len(eq) == 4, "return one cumulative P&L per bar"
expected = [0.0, 1.9898, -0.0102, 4.9898]
assert all(abs(a - b) < 1e-9 for a, b in zip(eq, expected)), f"expected {expected}, got {eq}"
seen = []
run_backtest(bars, lambda closes: seen.append(len(closes)) or 0, cost_bps=0.0)
assert seen == [1, 2, 3, 4], "the signal must only ever see closes up to the current bar"
flip = run_backtest([(100, 100), (100, 110), (110, 100), (100, 100)], lambda c: 1 if len(c) == 1 else -1, cost_bps=0.0)
assert abs(flip[-1] - (10 + 10)) < 1e-9, "long through the rally, short through the fall: +10 then +10"
costly = run_backtest([(100, 100), (100, 100), (100, 100)], lambda c: 1 if len(c) % 2 else -1, cost_bps=10.0)
assert abs(costly[-1] - (-(1 * 100 + 2 * 100) * 0.001)) < 1e-9, "costs: trade 1 unit, then 2 units, at 10 bp each"
--- hint
Keep `position`, the pending `target` and `prev_close`. For each bar: add `position * (open - prev_close)`, then trade to the target at the open (paying costs), add `position * (close - open)`, record the cumulative P&L, and finally ask `signal_fn` for the next target.
:::

:::quiz
Q: What is the main advantage of an event-driven backtester over a vectorised one?
+ The strategy sees data only as events arrive, so it cannot look ahead, and the same code can trade live
- It is always faster
- It needs no data
- It removes the need for transaction costs
E: Vectorised engines are faster, but realism and safety favour event-driven designs.

Q: A strategy computes its signal from a bar's close and assumes it trades at that same close. What is wrong?
+ It trades at a price known only at the instant of decision: look-ahead bias
- Nothing: closes are the fairest prices
- It overstates transaction costs
- It ignores dividends
E: Trade at the next open, or after an explicit latency, instead.

Q: Why is "a limit buy fills whenever the price touches my limit" optimistic?
+ It ignores the queue ahead of you, and the adverse selection of fills that happen as the market moves against you
- Limit orders never fill
- Touches are not recorded in the data
- Exchanges forbid limit orders in backtests
E: A safer rule fills only when the price trades through the limit.

Q: How can you test the backtester itself?
+ Run strategies with known answers on synthetic data and check accounting identities
- Compare its results with live trading only
- Trust the results if the Sharpe ratio looks reasonable
- Run it twice and check the answers differ
E: A buy-and-hold strategy must earn exactly the asset's return minus costs.
:::
