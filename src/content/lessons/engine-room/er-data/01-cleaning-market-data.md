---
id: cleaning-market-data
title: Cleaning Market Data
summary: Corporate actions and adjustment factors, survivorship and the security master, robust bad-tick filters, arbitrage checks for derivatives data, missing data and trading calendars.
minutes: 28
xp: 90
tags: data engineering, corporate actions, survivorship, data quality, engineering
added: 0.5.0
---

[Market Data Engineering](#/lesson/market-data-engineering) was about getting today's feed right in real time. Research has a different problem: **years of history** that must be made consistent before a single backtest runs. Most "amazing" backtest results that collapse in production trace back to one of the bugs in this lesson, so experienced quants treat data cleaning as engineering, with tests, versioning and reviews, not as a one-off notebook.

## Corporate actions

A company's share price can jump for reasons that have nothing to do with investors' wealth. A backtest that sees those jumps as returns will "discover" alpha that never existed.

- **Splits and reverse splits.** In a 2-for-1 split every share becomes two and the price halves. Nobody lost money, but the raw series shows a −50% day.
- **Cash dividends.** On the **ex-date** the price drops by roughly the dividend, which shareholders receive in cash. Price returns understate what holders earned; **total returns** include the dividend.
- **Spin-offs, mergers and rights issues.** A spin-off hands shareholders shares of a new company, so the parent's price drops by the value spun off. In a stock-for-stock merger the target's shares convert at an exchange ratio and the target disappears.
- **Identifier changes.** Tickers get reused and companies rename. A history keyed by ticker can splice two different companies together.

The fix is an **adjustment factor** applied to prices *before* each event, so returns across the event are continuous:

| Event on ex-date $t$ | Factor applied to prices before $t$ | Volume before $t$ |
|---|---|---|
| $r$-for-1 split | $1/r$ | multiplied by $r$ |
| cash dividend $D$ | $1 - D/C_{t-1}$, with $C_{t-1}$ the raw close before the ex-date | unchanged |

With dividend factors, the adjusted series has **total-return** semantics: the adjusted return across the ex-date equals $(C_t + D)/C_{t-1} - 1$.

:::callout warning Adjusted series are not point-in-time
Back-adjusting rewrites history every time a new action happens: today's adjusted close for 2015 differs from the one your colleague stored last year. Store **raw prices plus a corporate-actions table**, and compute adjusted views on read. Then any backtest can be reproduced exactly, and "as of" queries can ignore actions announced after the as-of date.
:::

A cheap and effective test: flag every day where the raw return is close to a common split ratio ($-50\%$, $-66.7\%$, $+100\%$) and check the actions table explains it. Unexplained jumps are either missing actions or bad data.

:::exercise
id: adjust-closes
title: Back-adjust prices for splits and dividends
--- prompt
Write `adjust_closes(closes, actions)` that returns back-adjusted closes.

- `closes` is a list of daily closes, oldest first.
- `actions` is a list of `(i, kind, value)` tuples, where `i` is the index of the **ex-date**. A `'split'` has `value = r` for an $r$-for-1 split. A `'dividend'` has `value = D`, the cash amount per share.

Prices **before** index `i` are multiplied by the event's factor: $1/r$ for a split, and $1 - D/C_{i-1}$ for a dividend, where $C_{i-1}$ is the **raw** close just before the ex-date. The latest close is never changed, and the input list must not be modified.
--- starter
def adjust_closes(closes, actions):
    adjusted = list(closes)
    return adjusted
--- solution
def adjust_closes(closes, actions):
    adjusted = [float(c) for c in closes]
    for i, kind, value in actions:
        if kind == 'split':
            factor = 1.0 / value
        elif kind == 'dividend':
            factor = 1.0 - value / closes[i - 1]
        else:
            raise ValueError(f'unknown action {kind!r}')
        for j in range(i):
            adjusted[j] *= factor
    return adjusted
--- tests
def close(a, b):
    return all(abs(x - y) < 1e-9 for x, y in zip(a, b)) and len(a) == len(b)

raw = [100.0, 102.0, 51.0, 52.0]
out = adjust_closes(raw, [(2, 'split', 2)])
assert close(out, [50.0, 51.0, 51.0, 52.0]), f"a 2-for-1 split halves earlier prices, got {out}"
assert raw == [100.0, 102.0, 51.0, 52.0], "do not modify the input list"

out = adjust_closes([50.0, 50.0, 49.0, 49.5], [(2, 'dividend', 1.0)])
assert close(out, [49.0, 49.0, 49.0, 49.5]), f"a $1 dividend on a $50 stock scales earlier prices by 0.98, got {out}"
assert abs(out[2] / out[1] - 1 - ((49.0 + 1.0) / 50.0 - 1)) < 1e-12, "adjusted returns must equal total returns"

raw = [80.0, 84.0, 21.5, 21.0, 20.4, 20.6]
out = adjust_closes(raw, [(2, 'split', 4), (4, 'dividend', 0.42)])
assert abs(out[-1] - 20.6) < 1e-12, "the latest close never changes"
assert abs(out[0] - 80.0 / 4 * (1 - 0.42 / 21.0)) < 1e-9, "factors from several events multiply"
assert abs(out[2] / out[1] - 21.5 / 21.0) < 1e-9, "returns across the split must use the split-adjusted price"
--- hint
Loop over the actions; for each one compute the factor (from the **raw** closes) and multiply every adjusted price with an index below the ex-date.
:::

## Survivorship and the security master

If your universe is "today's S&P 500 members", every stock in the backtest is, by construction, a company that survived and grew. The bankruptcies, the delistings and the index deletions are gone, and so is a large chunk of the downside. **Survivorship bias** inflates long-only backtests and can wreck short-side or small-cap research.

The cure is a **point-in-time universe**:

- Index membership *as of each date*, including names later removed.
- Delisted securities kept to their last day, with a **delisting return**. Performance-related delistings often lose 30% or more of their value at the end (Shumway, 1997), so dropping that final return flatters any strategy that held them.
- A **security master** that maps every identifier through time: a permanent internal id (or CRSP's PERMNO, or a FIGI) linked to the tickers, exchanges, share classes, currencies, lot sizes and tick sizes it had on each date.

A related trap is **look-ahead in the universe itself**: filtering on "stocks with at least ten years of data" or "average volume over the sample" uses information from the future. Every filter must be computable on the date it is applied.

## Bad ticks

Raw trade and quote data contains prints that never happened at a tradable price: fat-finger trades later cancelled, reports that arrived late or out of sequence, decimal-shift errors, odd lots, stale quotes, crossed markets (bid above ask) and the occasional price of zero. Clean in two layers:

1. **Rules from the venue's own flags.** Trades carry *condition codes* (late, out of sequence, average-price, corrected, cancelled). Apply these first; they are cheap and explainable.
2. **Statistical filters** for what the flags miss. Compare each print to a robust estimate of the local price level, a rolling **median**, scaled by the **median absolute deviation** (MAD). Means and standard deviations are themselves corrupted by the outliers you are hunting; medians are not. For normally distributed data, $1.4826 \times \text{MAD}$ estimates the standard deviation.

Design choices matter:

- Keep a reference window of **accepted** prices only, so one bad tick cannot drag the median toward the next one.
- Floor the scale (for example at a basis point of price), or a perfectly flat market makes every one-tick move look infinite.
- Prefer **causal** windows (past data only), so research cleaning matches what a live system can do. A centred window cleans history more accurately but uses the future.
- A real jump, such as a price gap on news, will be flagged until the window catches up. Production filters **re-anchor** when several consecutive prints agree with each other.
- Never delete silently. Store a flag and a reason code next to the raw tick, so the decision can be audited and revisited.

For quotes, also check that bid ≤ ask, that spreads are within a multiple of their typical size, and that trades print inside (or near) the prevailing quotes.

:::exercise
id: flag-bad-ticks
title: A robust, causal bad-tick filter
--- prompt
Write `flag_bad_ticks(prices, window=20, k=6.0, min_scale=1e-4)` that returns a list of booleans, `True` for prices to reject.

- The first 5 prices are accepted without checks (warm-up).
- After that, the reference set is the last `window` **accepted** prices (rejected prices never enter it).
- Let `med` be the median of the reference set and `mad` the median of `|x - med|` over the reference set. Use `scale = max(1.4826 * mad, min_scale * med)`.
- Reject a price if `|price - med| > k * scale`; otherwise accept it.

The filter must only use the past: flags for the first `n` prices cannot change when more prices are appended.
--- starter
import statistics

def flag_bad_ticks(prices, window=20, k=6.0, min_scale=1e-4):
    return [False] * len(prices)
--- solution
import statistics

def flag_bad_ticks(prices, window=20, k=6.0, min_scale=1e-4):
    accepted, flags = [], []
    for p in prices:
        if len(accepted) < 5:
            accepted.append(p)
            flags.append(False)
            continue
        ref = accepted[-window:]
        med = statistics.median(ref)
        mad = statistics.median(abs(x - med) for x in ref)
        scale = max(1.4826 * mad, min_scale * med)
        bad = abs(p - med) > k * scale
        flags.append(bad)
        if not bad:
            accepted.append(p)
    return flags
--- tests
import random
rng = random.Random(7)
prices, p = [], 100.0
for _ in range(400):
    p += rng.choice([-0.01, 0.0, 0.01])
    prices.append(round(p, 2))
spikes = {50: 10.0, 120: 1.1, 121: 1.1, 300: 0.1}
dirty = [round(x * spikes.get(i, 1.0), 2) for i, x in enumerate(prices)]
flags = flag_bad_ticks(dirty)
found = {i for i, f in enumerate(flags) if f}
assert found == set(spikes), f"expected to flag exactly {sorted(spikes)}, flagged {sorted(found)}"
assert flag_bad_ticks(dirty[:200]) == flags[:200], "the filter must be causal"
flat = [100.0] * 30 + [100.01] + [100.0] * 5
assert not any(flag_bad_ticks(flat)), "a one-cent move in a flat market is not a bad tick (scale floor)"
assert flag_bad_ticks([100.0] * 10 + [0.0])[-1], "a zero price must be rejected"
--- hint
Keep a separate `accepted` list. For each new price take `accepted[-window:]`, compute the median and the MAD with `statistics.median`, apply the floor, compare, and append the price to `accepted` only if it passes.
:::

## Consistency checks for derivatives data

Option and futures prices must obey no-arbitrage relations, so violations reveal bad data (or, rarely, a real opportunity that probably isn't tradable after costs). For calls at strikes $K - h$, $K$, $K + h$ on the same expiry:

- **Monotonicity:** call prices fall as the strike rises; puts rise.
- **Slope bounds:** a call spread is worth between 0 and the discounted strike width, so $-e^{-rT} \le \partial C/\partial K \le 0$.
- **Convexity:** a butterfly can't have negative value: $C(K-h) - 2C(K) + C(K+h) \ge 0$.
- **Calendar:** for the same moneyness, total implied variance $\sigma^2 T$ must not decrease with maturity.
- **Put–call parity:** $C - P = e^{-rT}(F - K)$ up to bid–ask spreads; large residuals mean stale quotes or a wrong forward.

Run these checks on **bid and ask** separately when you have them: mid prices can violate them even when no arbitrage exists. For futures, check calendar spreads against carry bounds and handle contract **rolls** explicitly, for example by building a continuous series from returns (as with the "ETF trick" in López de Prado's *Advances in Financial Machine Learning*).

## Missing data

First decide *why* a value is missing: no trade happened, the stock was halted, the feed dropped it, or the instrument didn't exist yet. Each needs different handling.

- **Forward-fill prices**, never returns, and only with a maximum age and a "stale" flag. Filling returns with zeros understates volatility and correlation.
- **Don't interpolate** between the last and the next observation in anything a backtest consumes: the next observation is the future.
- **Model-based filling** (regress the asset on the market or on similar assets and use the fitted value, as Kelliher describes) can be fine for risk models, but it fills in the systematic part only and understates idiosyncratic risk. Document it.
- **Asynchronous closes** across time zones create fake lead–lag effects and depress daily correlations. Use synchronous snapshots (for example, all markets at 16:00 London time) when cross-market timing matters.

## Calendars and time

Every exchange has its own holidays, half days and session times. Futures trade almost around the clock with a daily break, and many sessions start the *evening before* the trade date. Daylight-saving changes move one market against another twice a year, on different weekends in Europe and the US. Store timestamps in UTC; derive trading dates from an **exchange calendar** library, not from the wall clock.

## A data-quality pipeline

Treat data like code:

1. **Raw zone:** immutable captures exactly as received (files, pcaps, vendor dumps), with checksums.
2. **Validated zone:** the same rows with quality flags and reason codes; nothing deleted.
3. **Derived views:** adjusted prices, bars and features, computed reproducibly from the layers below and versioned.

Automate checks on every load: row counts per day against expectations, duplicate keys, gaps, out-of-range values, return outliers, unexplained jumps and schema changes. Alert on failures, and record which data version every backtest used ([Reproducible Research](#/lesson/reproducible-research)).

:::quiz
Q: A stock closes at \$80 and then undergoes a 4-for-1 split. In the back-adjusted series, what is that pre-split close?
= 20
E: Prices before the ex-date are multiplied by $1/4$.

Q: Why store raw prices plus a corporate-actions table instead of only an adjusted price series?
+ Adjusted histories change whenever a new action occurs, so stored series can't reproduce past backtests or answer "as of" queries
- Adjusted prices take more disk space
- Raw prices are always more accurate than adjusted prices
- Corporate actions are confidential
E: Computing adjustments on read keeps everything reproducible and point-in-time.

Q: Which universe definition creates survivorship bias in a 20-year backtest?
+ The stocks in today's S&P 500 index
- Index membership as of each historical date
- All stocks listed on each date, including those later delisted
- A security master with delisting returns
E: Today's members are, by construction, the companies that survived and grew.

Q: Why should a bad-tick filter compare each print with a rolling median and MAD rather than a rolling mean and standard deviation?
+ The median and MAD are robust: the outliers being hunted barely move them
- They are faster to compute
- Means can't be computed on prices
- Standard deviations are always zero for prices
E: One huge bad print can inflate a standard deviation enough to hide itself.

Q: For calls with strikes 95, 100 and 105, prices are 7.0, 4.0 and 0.5. What is the butterfly value $C(95) - 2C(100) + C(105)$, and what does it say?
+ −0.5: negative, so the quotes are inconsistent (bad data or an arbitrage)
- 0.5: positive, so the data is fine
- −0.5: negative values are normal for butterflies
- 1.5: the data is fine
E: A butterfly has a non-negative payoff, so its price can't be negative.

Q: A halted stock's price is forward-filled for two weeks. What does this do to its measured volatility and correlations?
+ Understates both: the filled days show zero returns
- Overstates both
- Has no effect
- Understates volatility but overstates correlations
E: Flag stale values and exclude them from risk estimates.
:::
