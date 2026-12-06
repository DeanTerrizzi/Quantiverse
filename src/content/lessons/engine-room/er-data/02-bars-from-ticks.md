---
id: bars-from-ticks
title: Sampling Bars from Ticks
summary: Why clock-time bars mislead, tick, volume and dollar bars, information-driven imbalance bars, event sampling with the CUSUM filter, and how to build bars correctly in a stream.
minutes: 44
xp: 90
tags: data engineering, bars, sampling, microstructure, C++
added: 0.5.0
requires: cleaning-market-data
---

Models rarely consume raw ticks. They consume **bars**: summaries of a run of trades, usually the open, high, low and close prices (**OHLC**), the volume, and the **VWAP**, the volume-weighted average price. How you cut the stream of trades into bars decides the statistical behaviour of every feature and label built on top.

This lesson is about choosing that sampling rule, and about building bars correctly in code. The cleaned trades come from [Cleaning Market Data](#/lesson/cleaning-market-data).

## The trouble with time bars

One-minute or five-minute bars are the default almost everywhere, yet markets don't process information on a clock. Trading activity follows a **U shape** through the day: heavy after the open, quiet at lunch, heavy into the close, with bursts around news and data releases. So time bars sample quiet periods too often and busy periods too rarely.

The consequence shows up in the returns. Suppose each trade moves the price by a random, normally distributed amount. The return over a fixed *time* interval is then a sum over a *random number* of trades, and a mix of normal distributions with different variances has fat tails and volatility clustering.

For example, suppose each trade moves the price by a normal amount with a standard deviation of 1 cent, and half of all 5-minute intervals contain 25 trades while the other half contain 400. The quiet intervals' returns have a standard deviation of $\sqrt{25} = 5$ cents, the busy ones' $\sqrt{400} = 20$ cents. Pooled together, they have an **excess kurtosis** of about 2.3, where a normal distribution has 0 ([Describing Data: Moments & Fat Tails](#/lesson/descriptive-stats)): a narrow peak from the quiet intervals and fat tails from the busy ones.

Mandelbrot and Taylor (1967) and Clark (1973) observed that returns measured per fixed number of **transactions**, or per fixed **volume**, look much closer to independent normal draws. Ané and Geman (2000) confirmed it on modern data: the market runs on a business clock, not the wall clock.

## Activity bars

| Bar | Closes after | Strengths | Watch out for |
|---|---|---|---|
| Tick | a fixed number of trades | tracks activity | order fragmentation: one 1,000-lot buy can print as 1 trade or 100 |
| Volume | a fixed number of shares or contracts | immune to fragmentation | share counts change with splits and buybacks |
| Dollar | a fixed traded value (price × size) | stable across price levels and corporate actions | needs a currency-consistent value |

**Fragmentation** means a single large order being filled in many small pieces, which a tick bar counts as many trades.

Dollar bars are often the best default for stocks. If a stock's price halves, the same money buys twice as many shares, so volume bars would arrive twice as often while nothing about the stock's activity has changed. Dollar bars don't care.

Opening and closing **auctions** are a special case. An auction collects orders for a while, then matches them all at a single price, printing one huge trade worth thousands of ordinary ones. Either give auctions their own bars, or split their volume across several bars, but never let one auction print distort a tick bar.

**Choosing the threshold.** Pick a target number of bars per day, say 50, and set the threshold to a *trailing* estimate of daily dollar volume divided by 50. For example, a stock that has traded about \$300 million a day recently gets a threshold of \$6 million per bar. Don't use the average over the whole sample: it contains the future. Recalibrate from time to time, and log every threshold change so bars can be rebuilt exactly.

The lab below cuts one simulated stream of trades into **Time**, **Tick**, **Volume** and **Dollar** bars. Compare the **Excess kurtosis** of time bars and dollar bars at the same **Target bars per day**. The **Jarque–Bera statistic** is a test of normality that grows with skewness and excess kurtosis, and **Volatility clustering** shows how strongly big moves follow big moves. Then move **Day shown** to the news day, and watch where the activity bars crowd.

:::widget price-bars
:::

## Building bars in a stream

A bar builder is a small state machine fed one trade at a time, and the same code should run in research and in live trading:

- The trade that **reaches** the threshold belongs to the bar it completes, and the bar is sent out right then. The next trade opens a new bar.
- The bar's timestamp is the time of its **last** trade: that's when the bar becomes known. Stamping bars with their first trade's time is look-ahead.
- Track the open, high, low, close, volume, traded value, VWAP (value ÷ volume) and trade count, and often buy and sell volume separately.
- Decide what happens at the end of the session: close the partial bar, or carry it over to the next day. Either is fine, as long as it's consistent and documented.
- Be deterministic. The same trades must always produce the same bars, bit for bit, so bars can be cached and compared.

Now build a streaming dollar-bar builder. For example, with a \$5,000 threshold, trades worth \$2,000, \$1,500 and \$2,500 complete a bar on the third trade, with a traded value of \$6,000: the overshoot stays in the bar that the trade completes.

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

Activity bars sample faster when *more* trading happens. López de Prado's **imbalance bars** sample faster when *one-sided* trading happens, which is the footprint informed traders leave behind ([Informed Trading: Kyle & Glosten–Milgrom](#/lesson/informed-trading) explains why order-flow imbalance carries information).

1. Sign each trade with the **tick rule**: $b_t = +1$ if the price rose, $-1$ if it fell, and the previous sign if it didn't change. This guesses whether the trade was buyer- or seller-initiated.
2. Add up the imbalance since the bar started: $\theta_T = \sum_{t=1}^{T} b_t$, or $\sum b_t v_t$ for volume or dollar imbalance, where $v_t$ is the trade's size.
3. Close the bar when the imbalance reaches the size you'd expect:

$$|\theta_T| \ge \mathbb{E}_0[T]\,\big|2P[b_t = 1] - 1\big|$$

:::symbols
**In words:** close the bar once buys and sells are out of balance by more than a typical bar's worth of imbalance.
$\theta_T$ — the running imbalance: buys minus sells over the bar's first $T$ trades
$\mathbb{E}_0[T]$ — the expected number of trades in a bar, an exponentially weighted average over previous bars
$P[b_t = 1]$ — the probability that a trade is a buy, estimated the same way
$2P[b_t = 1] - 1$ — the expected imbalance per trade: buys' share minus sells' share
:::

For example, if recent bars have averaged 200 trades and 55% of trades have been buys, the threshold is $200 \times |2 \times 0.55 - 1| = 20$: the bar closes once buys outnumber sells, or sells outnumber buys, by 20.

When buyers and sellers are balanced, a bar takes a long time to fill; when one side dominates, bars arrive quickly. **Run bars** are a cousin that counts the buys and the sells in a bar *separately*, catching large orders sliced into many small ones. In practice the thresholds feed back on themselves: short bars lower $\mathbb{E}_0[T]$, which shortens the next bars. So production versions clamp the expected bar size within bounds.

## Sampling events: the CUSUM filter

Even with good bars, you rarely want a prediction at *every* bar. The **symmetric CUSUM filter** (CUSUM is short for *cumulative sum*) samples an **event** only when the price has moved meaningfully in one direction since the last event:

$$S_t^+ = \max\big(0,\ S_{t-1}^+ + \Delta p_t\big), \qquad S_t^- = \min\big(0,\ S_{t-1}^- + \Delta p_t\big)$$

:::symbols
**In words:** one running sum collects rises and the other collects falls; moves in the opposite direction wear them back down, but never past zero.
$\Delta p_t$ — the price change at step $t$ (use log prices to work in returns)
$S_t^+$ — the running sum of rises, floored at 0
$S_t^-$ — the running sum of falls, capped at 0
$h$ — the threshold: an event fires when $S_t^+ > h$ or $S_t^- < -h$, and that side resets to zero
:::

For example, with $h = 1$ and prices 0, 0.4, 0.3, 0.8 and 1.2, the changes are +0.4, −0.1, +0.5 and +0.4. The rising sum goes 0.4, 0.3, 0.8, 1.2, and fires at the last price, when it passes 1. The falling sum only ever reaches −0.1.

Unlike "sample whenever the price is $h$ away from the last event", CUSUM ignores back-and-forth noise: a drift has to build up. Set $h$ relative to recent volatility, and use the events as the starting points of triple-barrier labels ([Labels, Leakage & Purged Cross-Validation](#/lesson/financial-ml-pitfalls)).

Now implement the filter. Check the falling side first, and reset only the side that fired.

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

- **Conservation:** the total volume and traded value across all bars, plus the unfinished bar, equal the totals of the input trades.
- **Thresholds:** every completed bar reaches its threshold, and removing its last trade would put it below.
- **Equivalence:** a simple batch implementation (cumulative sums and `searchsorted`) and the streaming builder must agree exactly.
- **Replay:** rebuilding a day from raw captures reproduces the stored bars bit for bit.

:::reveal Going deeper: business clocks, toxicity and trade signing
- **Subordination.** Clark (1973) modelled the price as Brownian motion run on a random "business clock" that ticks with trading activity. Measured in clock time, such a process has fat tails; measured in business time, it's normal. Activity bars are a way of sampling on that clock.
- **VPIN.** Easley, López de Prado and O'Hara (2012) estimated order-flow "toxicity" from imbalances measured on volume bars, and argued it rose before the 2010 Flash Crash. Later studies disputed how well it predicts, a reminder to test any such signal out of sample.
- **Signing trades.** The tick rule is the simplest guess at who initiated a trade. The **Lee–Ready** algorithm (1991) compares the trade price with the midpoint of the quotes, using the tick rule only for trades at the midpoint; **bulk volume classification** splits each bar's volume using the size of its price change. Each is right only most of the time.
- **Overlapping labels.** Events from CUSUM produce labels whose time spans overlap, so they aren't independent samples. [Sample Weights & the Sequential Bootstrap](#/lesson/sample-weights) shows how to weight them.
:::

:::callout key Key takeaways
- Time bars mix quiet and busy periods, which gives returns fat tails and volatility clustering; activity bars sample on the market's business clock.
- Tick bars count trades, volume bars count shares and dollar bars count traded value. Dollar bars are a robust default; set thresholds from trailing data.
- A streaming builder puts the threshold-crossing trade in the bar it completes, and stamps each bar with its last trade's time.
- Imbalance and run bars sample faster when trading is one-sided, the footprint of informed flow.
- The CUSUM filter samples events only when a move has built up in one direction, ignoring back-and-forth noise.
- Test bar builders for conservation, thresholds, batch equivalence and exact replay.
:::

:::quiz
Q: Why do returns over fixed time intervals tend to have fat tails even if each trade moves the price by a normally distributed amount?
+ The number of trades in each interval varies, so time-bar returns are a mixture of normals with different variances
- Trades are always fat-tailed
- Time bars include auction prints
- Clocks drift
H: Some 5-minute intervals contain 10 trades and others 1,000. A sum of many normal moves has a bigger variance than a sum of a few. What do you get by mixing such intervals together?
E: Sampling by activity (ticks, volume, dollars) removes most of that mixing.

Q: A stock's price doubles over a year while its dollar volume stays constant. How does the number of daily **volume** bars change, for a fixed volume threshold?
+ It halves: the same dollars buy half as many shares
- It doubles
- It stays the same
- It depends on the number of trades only
H: Volume bars count shares. If the price doubles but the dollars traded stay the same, how many shares change hands each day?
E: Dollar bars avoid this drift because they measure traded value.

Q: A bar is formed from trades between 10:00:01 and 10:03:47. Which timestamp should it carry in a backtest?
+ 10:03:47, the time of its last trade, when the bar became known
- 10:00:01, when it started
- The midpoint, 10:01:54
- The next bar's start time
H: A backtest may only use a bar once the bar is complete. When does this bar become complete?
E: Stamping a bar with its start time lets a strategy act on information it doesn't have yet.

Q: What makes tick imbalance bars close quickly?
+ A run of trades on the same side (buys or sells) that is larger than expected
- Very low volume
- A wide bid–ask spread
- A price that oscillates up and down
H: An imbalance bar closes when buys and sells stop balancing out. What kind of trading pushes the imbalance up fast?
E: One-sided flow is a footprint of informed trading.

Q: Prices go 0, 0.5, 0, 0.5, 0 and so on. How many events does a symmetric CUSUM filter with h = 0.6 produce?
= 0
H: Trace the two running sums: each +0.5 rise is followed by a −0.5 fall that cancels it. Does either sum ever get past 0.6?
E: Each fall cancels the previous rise, so neither running sum ever exceeds 0.6.
:::
