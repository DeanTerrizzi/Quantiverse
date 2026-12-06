---
id: backtest-engine-design
title: Designing a Backtesting Engine
summary: Vectorised versus event-driven engines, making look-ahead impossible by construction, fill and cost models from next-bar to queue position, and testing the backtester itself.
minutes: 38
xp: 90
tags: backtesting, software design, event-driven, execution simulation, engineering
added: 0.3.0
requires: backtesting, market-data-engineering
---

A **backtest** simulates how a strategy would have performed on past data. [Backtesting Without Lying to Yourself](#/lesson/backtesting) covered the statistical traps: overfitting, survivorship and costs. This lesson is about the **engine**, the software that replays history through a strategy.

Most look-ahead bugs and unrealistic fills are engineering mistakes. A well-designed engine makes them impossible, rather than merely unlikely.

## Two architectures

**Vectorised** engines compute signals and returns for the whole history at once, with array operations:

```python
signal = (prices > prices.rolling(20).mean()).astype(float)
pnl = signal.shift(1) * prices.pct_change() - costs
```

Line by line: the signal is 1 on days when the price closes above its 20-day average, and 0 otherwise. `pct_change()` gives each day's return, and `shift(1)` moves the signal one day later, so each day's return is earned by *yesterday's* signal. Without the shift, a signal computed from Tuesday's close would "earn" Tuesday's return, the very move that made it fire.

Vectorised engines are blazingly fast, and ideal for screening thousands of ideas. But realism is limited, and look-ahead is one missing `shift(1)` away ([Git, Tests & Reproducible Research](#/lesson/reproducible-research)).

**Event-driven** engines replay history as a stream of **events**, one at a time and in time order, exactly as live trading delivers them:

```text
MarketEvent ─► Strategy ─► OrderEvent ─► Risk ─► ExecutionSimulator ─► FillEvent ─► Portfolio
     ▲                                                                                  │
     └──────────────────────────── next event from the data handler ◄───────────────────┘
```

A **market event** (a new bar or tick) goes to the strategy, which may send an **order event**. After the risk checks, the **execution simulator** decides whether and how the order fills and sends a **fill event** to the portfolio, which updates positions, cash and P&L. Then the data handler releases the next event.

Event-driven engines are slower, but the strategy code can be **the same code that trades live**. It only ever sees events, so it can't peek at the future. Path-dependent logic (stops, inventory limits, partial fills) and multi-asset portfolios come naturally. A common pattern is to screen ideas with a vectorised engine and confirm the survivors with an event-driven one.

## Look-ahead: impossible by construction

**Look-ahead bias** means using information in the backtest that wasn't available at the time. An engine can rule it out by design:

- The **data handler** releases each event only when simulated time reaches its timestamp. The strategy has no way to reach future data.
- Use **receive timestamps** ([Market Data Engineering](#/lesson/market-data-engineering)) and **point-in-time** reference data: data as it was known on each date. Index membership changes over time, and company accounts are often revised later, so use the figures as first reported.
- A signal computed from a bar's close can only trade **after** that close: at the next bar's open, or after an explicit delay for latency.
- Apply **corporate actions**, such as stock splits and dividends, as they happened, rather than adjusting the whole history in advance where the strategy can see it.

## Fill and cost models

The execution simulator is where optimism hides. In rough order of realism:

| Model | Assumes | Danger |
|---|---|---|
| Fill at the signal bar's close | you trade at a price you only learned at that instant | look-ahead in disguise |
| Fill at the next bar's open | a delay of one bar | ignores spread and impact |
| Mid plus half the spread, plus impact | crossing the spread, with size-dependent impact (e.g. the square-root law) | needs calibration ([Optimal Execution & Market Impact](#/lesson/optimal-execution)) |
| Queue-position simulation | a limit order fills only after the volume ahead of it trades | needs order-by-order data |

Here the **mid** is the midpoint between the best bid and the best ask, and **market impact** is the price move your own trading causes.

Passive (limit) orders are especially treacherous. Assuming a buy fills whenever the price *touches* your limit ignores the queue of orders ahead of you. It also ignores **adverse selection**: your passive buy tends to fill precisely when sellers are pushing the price down, so fills come just before the market moves against you. A safer rule is to fill only when the price **trades through** your level.

Costs include commissions and exchange fees (or rebates), the spread, market impact, borrowing costs for short positions, financing, and slippage from your own latency. For example, buying 1,000 shares at a mid of \$50.00, with a 4-cent spread and a 1 basis-point commission (0.01%), costs half the spread on every share, 1,000 × \$0.02 = \$20, plus 0.01% of \$50,000 = \$5 of commission: \$25 in all, or 5 basis points of the \$50,000 traded, before any impact.

## Engineering the engine

- **Determinism**: the same data, parameters and random seed must give the same result, bit for bit, so that changes can be compared exactly.
- **Separation**: keep data, strategy, portfolio, execution and analytics behind separate interfaces, as in [Designing a Pricing Library](#/lesson/pricing-library-design).
- **Speed**: profile it. Event loops in Python are slow, so hot paths move to NumPy, Numba or C++. Many teams run the same C++ core in backtests and in live trading.
- **Test the backtester itself.** Feed it synthetic data with a known answer: a strategy that buys and holds should earn exactly the asset's return minus costs. Check **accounting identities**, such as cash plus the value of positions equalling equity. And compare it against a vectorised implementation on simple strategies.

For example, start with \$10,000 in cash and buy 50 shares at \$100 with a \$5 commission. Cash is now \$10,000 − \$5,000 − \$5 = \$4,995. If the shares close at \$102, the position is worth \$5,100, so equity is \$10,095: a profit of \$95, which is exactly 50 × \$2 − \$5. An engine whose equity doesn't add up like this, at every step, has a bug.

:::reveal Going deeper: queues, impact and latency in simulation
- **Simulating the queue.** With order-by-order data, track the quantity ahead of your simulated limit order. Trades at your price reduce it. Cancellations might come from ahead of you or behind you, and nobody can see which, so common assumptions spread them evenly through the queue or take them from the back. The choice changes simulated fill rates noticeably, so test both.
- **Your own impact.** A backtest replays prices that didn't react to your trades. For larger strategies, impact lingers for minutes to days, so serious simulators push later prices by the impact the strategy's earlier trades would have caused.
- **Latency.** At high frequency, results depend heavily on the delays between the data arriving, your order being sent and the exchange acknowledging it. Model each delay explicitly, and test how sensitive the strategy is to doubling them.
- **Reactive simulation.** History can't respond to your orders. **Agent-based simulators** populate a synthetic market with other traders that do respond, which helps study impact and execution algorithms, at the cost of depending on how realistic those agents are.
:::

Now write an event-driven backtest loop. For example, if you hold 2 units from yesterday's close of 50, today opens at 51, you trade to 3 units at the open paying 1 basis point, and the close is 52, today's P&L is $2 \times (51 - 50) + 3 \times (52 - 51) - 1 \times 51 \times 0.0001 = 4.9949$.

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

:::callout key Key takeaways
- Vectorised engines are fast for screening; event-driven engines are realistic, and let the same strategy code run live.
- Make look-ahead impossible by construction: release events by timestamp, use point-in-time data, and trade only after the signal's data is known.
- Fill models range from naive (at the close) to queue simulation. Passive fills are where optimism hides: fill only when the price trades through.
- Costs are commissions, spread, impact, borrowing, financing and latency slippage.
- Test the backtester itself: known-answer strategies, accounting identities, and determinism.
:::

:::quiz
Q: What is the main advantage of an event-driven backtester over a vectorised one?
+ The strategy sees data only as events arrive, so it cannot look ahead, and the same code can trade live
- It is always faster
- It needs no data
- It removes the need for transaction costs
H: An event-driven engine feeds the strategy one event at a time, in time order, just like a live market. What mistake does that make impossible, and what can you reuse in production?
E: Vectorised engines are faster, but realism and safety favour event-driven designs.

Q: A strategy computes its signal from a bar's close and assumes it trades at that same close. What is wrong?
+ It trades at a price known only at the instant of decision: look-ahead bias
- Nothing: closes are the fairest prices
- It overstates transaction costs
- It ignores dividends
H: The close is only known at the moment the market closes. Can you compute a signal from it and still trade at that exact price?
E: Trade at the next open, or after an explicit latency, instead.

Q: Why is "a limit buy fills whenever the price touches my limit" optimistic?
+ It ignores the queue ahead of you, and the adverse selection of fills that happen as the market moves against you
- Limit orders never fill
- Touches are not recorded in the data
- Exchanges forbid limit orders in backtests
H: When the price just touches your limit, other orders were waiting there before yours. And fills tend to happen when the market is about to move against you. Why does that make the rule optimistic?
E: A safer rule fills only when the price trades through the limit.

Q: How can you test the backtester itself?
+ Run strategies with known answers on synthetic data and check accounting identities
- Compare its results with live trading only
- Trust the results if the Sharpe ratio looks reasonable
- Run it twice and check the answers differ
H: How do you check any calculator? Feed it problems whose answers you already know. What known answers exist for a backtester?
E: A buy-and-hold strategy must earn exactly the asset's return minus costs.
:::
