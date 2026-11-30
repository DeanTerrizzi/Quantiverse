---
id: bars-from-ticks
title: Sampling Bars from Ticks
summary: Why clock-time bars mislead, tick, volume and dollar bars, information-driven imbalance bars, event sampling with the CUSUM filter, and how to build bars correctly in a stream.
minutes: 28
xp: 90
tags: data engineering, bars, sampling, microstructure, C++
added: 0.5.0
---

Models rarely consume raw ticks. They consume **bars**: summaries (open, high, low, close, volume, VWAP) of a run of trades. How you cut the stream into bars decides the statistical properties of every feature and label built on top. This lesson is about choosing the sampling rule, and about building bars correctly in code. The cleaned trades come from [Cleaning Market Data](#/lesson/cleaning-market-data).

## The trouble with time bars

One-minute or five-minute bars are the default almost everywhere, yet markets don't process information on a clock. Trading activity follows a **U shape** through the day: heavy after the open, quiet at lunch, heavy into the close, with bursts around news and data releases. Time bars therefore oversample quiet periods and undersample busy ones.

The consequence shows up in the returns. If each trade moves the price by a random amount, the return over a fixed *time* interval is a sum over a *random number* of trades. A mixture of normals with different variances has fat tails and volatility clustering. Mandelbrot and Taylor (1967) and Clark (1973) observed that returns measured per fixed number of **transactions**, or per fixed **volume**, look much closer to independent Gaussian draws. Ané and Geman (2000) confirmed it on modern data: the market runs on a business clock, not the wall clock.

## Activity bars

| Bar | Closes after | Strengths | Watch out for |
|---|---|---|---|
| Tick | a fixed number of trades | tracks activity | order fragmentation: one 1,000-lot buy can print as 1 trade or 100 |
| Volume | a fixed number of shares or contracts | immune to fragmentation | share counts change with splits and buybacks |
| Dollar | a fixed traded value (price × size) | stable across price levels and corporate actions | needs a currency-consistent value |

Dollar bars are often the best default for equities. If a stock doubles, the same money buys half the shares, so volume bars would sample half as often; dollar bars don't care.

Opening and closing **auctions** are a special case. An auction prints one huge trade at the clearing price, worth thousands of ordinary ticks. Either give auctions their own bars, or split their volume across several bars, but never let one auction print distort a tick bar.

**Choosing the threshold.** Pick a target number of bars per day, say 50, and set the threshold to a *trailing* estimate of daily dollar volume divided by 50. Don't use the full-sample average: it contains the future. Recalibrate periodically, and log every threshold change so bars can be rebuilt exactly.

:::widget price-bars
:::

## Building bars in a stream

A bar builder is a small state machine fed one trade at a time, the same code in research and live trading:

- The trade that **reaches** the threshold belongs to the bar it completes, and the bar is emitted right then. The next trade opens a new bar.
- The bar's timestamp is the time of its **last** trade: that's when the bar becomes known. Stamping bars with their first trade's time is look-ahead.
- Track open, high, low, close, volume, traded value, VWAP (value ÷ volume), trade count, and often buy and sell volume separately.
- Decide what happens at the session end: close the partial bar or carry it over. Either is fine if it is consistent and documented.
- Be deterministic. The same trades must always produce the same bars, bit for bit, so bars can be cached and diffed.

:::exercise
id: cpp-dollar-bars
title: A streaming dollar-bar builder
lang: cpp
--- prompt
Implement `DollarBarBuilder::on_trade(ts_ns, price, size)`. Each trade adds `price * size` to the current bar's traded value. When a trade brings the bar's value to the threshold **or above**, return the completed `Bar` (including that trade) and start a fresh bar with the next trade. Otherwise return `std::nullopt`.

A completed bar has `start_ns` and `end_ns` (first and last trade times), open, high, low, close, total `volume` (shares), traded `value`, `vwap = value / volume` and the number of `trades`.
--- starter
#include <algorithm>
#include <cstdint>
#include <optional>

struct Bar {
    std::int64_t start_ns = 0, end_ns = 0;
    double open = 0, high = 0, low = 0, close = 0;
    double volume = 0, value = 0, vwap = 0;
    int trades = 0;
};

class DollarBarBuilder {
public:
    explicit DollarBarBuilder(double threshold) : threshold_(threshold) {}

    std::optional<Bar> on_trade(std::int64_t ts_ns, double price, double size) {
        return std::nullopt;
    }

private:
    double threshold_;
    Bar cur_{};
};
--- solution
#include <algorithm>
#include <cstdint>
#include <optional>

struct Bar {
    std::int64_t start_ns = 0, end_ns = 0;
    double open = 0, high = 0, low = 0, close = 0;
    double volume = 0, value = 0, vwap = 0;
    int trades = 0;
};

class DollarBarBuilder {
public:
    explicit DollarBarBuilder(double threshold) : threshold_(threshold) {}

    std::optional<Bar> on_trade(std::int64_t ts_ns, double price, double size) {
        if (cur_.trades == 0) {
            cur_ = Bar{};
            cur_.start_ns = ts_ns;
            cur_.open = cur_.high = cur_.low = price;
        }
        cur_.end_ns = ts_ns;
        cur_.high = std::max(cur_.high, price);
        cur_.low = std::min(cur_.low, price);
        cur_.close = price;
        cur_.volume += size;
        cur_.value += price * size;
        cur_.trades += 1;
        if (cur_.value >= threshold_) {
            Bar done = cur_;
            done.vwap = done.value / done.volume;
            cur_.trades = 0;
            return done;
        }
        return std::nullopt;
    }

private:
    double threshold_;
    Bar cur_{};
};
--- tests
    DollarBarBuilder b(1000.0);
    QV_CHECK(!b.on_trade(1, 10.0, 50), "$500 traded: no bar yet");
    QV_CHECK(!b.on_trade(2, 11.0, 30), "$830 traded: no bar yet");
    auto bar = b.on_trade(3, 9.0, 30);
    QV_CHECK(bar.has_value(), "$1,100 traded: the third trade completes a bar");
    QV_CHECK(bar->start_ns == 1 && bar->end_ns == 3, "start and end are the first and last trade times");
    QV_CHECK(bar->open == 10.0 && bar->high == 11.0 && bar->low == 9.0 && bar->close == 9.0, "open, high, low and close");
    QV_CLOSE(bar->volume, 110.0, 1e-12, "volume is the total size");
    QV_CLOSE(bar->value, 1100.0, 1e-9, "value is the total price x size");
    QV_CLOSE(bar->vwap, 10.0, 1e-12, "vwap = value / volume");
    QV_CHECK(bar->trades == 3, "three trades in the bar");
    auto big = b.on_trade(4, 10.0, 100);
    QV_CHECK(big.has_value() && big->trades == 1 && big->open == 10.0 && big->start_ns == 4, "exactly $1,000 in one trade closes a new one-trade bar");
    double total = 0, emitted = 0;
    DollarBarBuilder c(2500.0);
    for (int i = 0; i < 1000; ++i) {
        const double px = 100.0 + (i % 7) - 3, sz = 1 + (i * 37) % 11;
        total += sz;
        if (auto done = c.on_trade(100 + i, px, sz)) {
            emitted += done->volume;
            QV_CHECK(done->value >= 2500.0, "every completed bar reaches the threshold");
        }
    }
    QV_CHECK(emitted <= total && total - emitted < 2500.0 / 97.0, "no volume is lost: only the unfinished bar is left over");
--- hint
Start a new bar when `cur_.trades == 0` (set start, open, high and low from the trade). Then update end, high, low, close, volume, value and the count. If `value >= threshold_`, copy the bar, set its `vwap`, reset `cur_.trades = 0` and return the copy.
:::

## Information-driven bars

Activity bars sample faster when *more* trading happens. López de Prado's **imbalance bars** sample faster when *one-sided* trading happens, which is what informed traders leave behind ([Informed Trading](#/lesson/informed-trading) explains why order-flow imbalance carries information).

1. Sign each trade with the **tick rule**: $b_t = +1$ if the price rose, $-1$ if it fell, and the previous sign if unchanged.
2. Accumulate the imbalance since the bar started: $\theta_T = \sum_{t=1}^{T} b_t$ (or $\sum b_t v_t$ for volume or dollar imbalance).
3. Close the bar when $|\theta_T|$ exceeds its expected size, $\mathbb{E}_0[T]\,\big|2P[b_t = 1] - 1\big|$, where both expectations are exponentially weighted averages over previous bars.

When buyers and sellers are balanced, a bar takes a long time to fill; when one side dominates, bars arrive quickly. **Run bars** are the cousin that counts the buys and sells in a bar *separately*, catching large orders sliced into many children. In practice the thresholds feed back on themselves (short bars lower $\mathbb{E}_0[T]$, which shortens the next bars), so production versions clamp the expected bar size within bounds.

## Sampling events: the CUSUM filter

Even with good bars, you rarely want a prediction at *every* bar. The **symmetric CUSUM filter** samples an *event* only when the price has moved meaningfully in one direction since the last event:
$$S_t^+ = \max\big(0,\ S_{t-1}^+ + \Delta p_t\big), \qquad S_t^- = \min\big(0,\ S_{t-1}^- + \Delta p_t\big),$$
with an event when $S_t^+ > h$ or $S_t^- < -h$, after which that side resets to zero. Unlike "sample whenever the price is $h$ away from the last event", CUSUM ignores back-and-forth noise: a drift has to accumulate. Set $h$ relative to recent volatility, and use the events as the starting points of [triple-barrier labels](#/lesson/financial-ml-pitfalls).

:::exercise
id: cusum-events
title: The symmetric CUSUM filter
--- prompt
Write `cusum_events(prices, h)` that returns the indices `i` (with `i >= 1`) at which the symmetric CUSUM filter fires. Use the differences of the given series, $\Delta p_i = p_i - p_{i-1}$ (pass log prices to work in returns):

- `s_pos = max(0, s_pos + diff)` and `s_neg = min(0, s_neg + diff)`.
- If `s_neg < -h`: reset `s_neg` to 0 and record an event.
- Otherwise, if `s_pos > h`: reset `s_pos` to 0 and record an event.

Both sums start at zero. The comparisons are strict.
--- starter
def cusum_events(prices, h):
    return []
--- solution
def cusum_events(prices, h):
    events, s_pos, s_neg = [], 0.0, 0.0
    for i in range(1, len(prices)):
        diff = prices[i] - prices[i - 1]
        s_pos = max(0.0, s_pos + diff)
        s_neg = min(0.0, s_neg + diff)
        if s_neg < -h:
            s_neg = 0.0
            events.append(i)
        elif s_pos > h:
            s_pos = 0.0
            events.append(i)
    return events
--- tests
assert cusum_events([0.0, 0.4, 0.8, 1.2], 1.0) == [3], "a steady rise of 1.2 crosses h = 1 at index 3"
assert cusum_events([0.0, -0.6, -1.2], 1.0) == [2], "falls are detected too"
assert cusum_events([0.0, 0.5] * 20, 1.0) == [], "back-and-forth noise never accumulates"
assert cusum_events([0.0, 0.5, 1.0], 1.0) == [], "exactly h does not fire: the comparison is strict"
up = [0.25 * i for i in range(31)]
assert cusum_events(up, 1.0) == [5, 10, 15, 20, 25, 30], "after an event the sum restarts, so the next one needs another h of movement"
assert cusum_events([0.0, 1.5, 0.0], 1.0) == [1, 2], "a big jump up and straight back down fires twice"
--- hint
Loop from index 1, update both running sums with the price difference, then check the negative side first and the positive side second, resetting only the side that fired.
:::

## Testing bar builders

Bar code is easy to get almost right, so test it like a pricing library:

- **Conservation:** total volume and traded value across bars, plus the unfinished bar, equal the totals of the input trades.
- **Thresholds:** every completed bar reaches its threshold, and removing its last trade would put it below.
- **Equivalence:** a simple batch implementation (cumulative sums and `searchsorted`) and the streaming builder must agree exactly.
- **Replay:** rebuilding a day from raw captures reproduces the stored bars bit for bit.

:::quiz
Q: Why do returns over fixed time intervals tend to have fat tails even if each trade moves the price by a normally distributed amount?
+ The number of trades in each interval varies, so time-bar returns are a mixture of normals with different variances
- Trades are always fat-tailed
- Time bars include auction prints
- Clocks drift
E: Sampling by activity (ticks, volume, dollars) removes most of that mixing.

Q: A stock's price doubles over a year while its dollar volume stays constant. How does the number of daily **volume** bars change, for a fixed volume threshold?
+ It halves: the same dollars buy half as many shares
- It doubles
- It stays the same
- It depends on the number of trades only
E: Dollar bars avoid this drift because they measure traded value.

Q: A bar is formed from trades between 10:00:01 and 10:03:47. Which timestamp should it carry in a backtest?
+ 10:03:47, the time of its last trade, when the bar became known
- 10:00:01, when it started
- The midpoint, 10:01:54
- The next bar's start time
E: Stamping a bar with its start time lets a strategy act on information it doesn't have yet.

Q: What makes tick imbalance bars close quickly?
+ A run of trades on the same side (buys or sells) that is larger than expected
- Very low volume
- A wide bid–ask spread
- A price that oscillates up and down
E: One-sided flow is a footprint of informed trading.

Q: Prices go 0, 0.5, 0, 0.5, 0 and so on. How many events does a symmetric CUSUM filter with h = 0.6 produce?
= 0
E: Each fall cancels the previous rise, so neither running sum ever exceeds 0.6.
:::
