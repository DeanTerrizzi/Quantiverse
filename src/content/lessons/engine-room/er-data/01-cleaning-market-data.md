---
id: cleaning-market-data
title: Cleaning Market Data
summary: Corporate actions and adjustment factors, survivorship and the security master, robust bad-tick filters, arbitrage checks for derivatives data, missing data and trading calendars.
minutes: 46
xp: 90
tags: data engineering, corporate actions, survivorship, data quality, engineering
added: 0.5.0
requires: backtesting, market-data-engineering
---

[Market Data Engineering](#/lesson/market-data-engineering) was about getting today's feed right, in real time. Research has a different problem: **years of history** that must be made consistent before a single backtest runs.

Most "amazing" backtest results that collapse in live trading trace back to one of the bugs in this lesson. So experienced quants treat data cleaning as engineering, with tests, versioning and reviews, not as a one-off notebook.

## Corporate actions

A **corporate action** is something a company does that changes its shares: a split, a dividend, a merger. A company's share price can jump for reasons that have nothing to do with investors' wealth, and a backtest that sees those jumps as returns will "discover" profits that never existed.

- **Splits and reverse splits.** In a 2-for-1 split every share becomes two, and the price halves. Nobody lost money, but the raw price series shows a −50% day. A reverse split merges shares, and the price jumps up.
- **Cash dividends.** A dividend is paid to whoever owns the share before its **ex-date** (ex-dividend date). On the ex-date the price drops by roughly the dividend, which shareholders receive in cash. So price returns understate what holders earned; **total returns** include the dividend.
- **Spin-offs, mergers and rights issues.** In a spin-off, shareholders are handed shares of a new company, so the parent's price drops by the value spun off. In a stock-for-stock merger, the target's shares convert into the buyer's at a fixed **exchange ratio**, and the target disappears. A rights issue lets existing shareholders buy new shares at a discount.
- **Identifier changes.** Tickers get reused and companies rename themselves. A history keyed by ticker can splice two different companies together.

The fix is an **adjustment factor**, applied to every price *before* each event so that returns across the event are continuous:

| Event on ex-date $t$ | Factor applied to prices before $t$ | Volume before $t$ |
|---|---|---|
| $r$-for-1 split | $1/r$ | multiplied by $r$ |
| cash dividend $D$ | $1 - D/C_{t-1}$, with $C_{t-1}$ the raw close before the ex-date | unchanged |

For example, a stock closes at \$150, then splits 3-for-1 and opens around \$50. The raw series shows a fall of 66.7%. Multiplying every earlier price by $1/3$ turns that \$150 into \$50, and the fake crash disappears.

Dividend factors give the adjusted series approximately **total-return** behaviour. Suppose a stock closes at \$40.00, goes ex-dividend for \$0.60, and closes at \$39.70 on the ex-date. Its factor is $1 - 0.60/40 = 0.985$, so the earlier close becomes \$39.40, and the adjusted return is $39.70/39.40 - 1 \approx 0.761\%$. The true total return, counting the cash, is $(39.70 + 0.60)/40 - 1 = 0.750\%$. In general the adjusted return across the ex-date is $C_t/(C_{t-1} - D) - 1$, which is very close to the total return $(C_t + D)/C_{t-1} - 1$, and exactly equal when the price falls by exactly the dividend.

:::callout warning Adjusted series are not point-in-time
Back-adjusting rewrites history every time a new action happens: today's adjusted close for 2015 differs from the one your colleague stored last year. Store **raw prices plus a corporate-actions table**, and compute adjusted views on read. Then any backtest can be reproduced exactly, and "as of" queries can ignore actions announced after the as-of date.
:::

A cheap and effective test: flag every day where the raw return is close to a common split ratio (−50%, −66.7%, +100%) and check that the actions table explains it. Unexplained jumps are either missing actions or bad data.

Now write the back-adjustment. Process each action in turn, and remember that every factor uses the **raw** close before its ex-date.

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

If your universe is "today's S&P 500 members", every stock in the backtest is, by construction, a company that survived and grew. The bankruptcies, the **delistings** (stocks removed from the exchange) and the index deletions are gone, and so is a large chunk of the downside. This **survivorship bias** inflates long-only backtests, and can wreck research on short selling or small companies.

The cure is a **point-in-time universe**: the set of stocks as it actually was on each date.

- Index membership *as of each date*, including names later removed.
- Delisted securities kept until their last day, with a **delisting return**: the loss from the last trading price to whatever holders finally received. Delistings for poor performance often lose 30% or more at the end (Shumway, 1997), so dropping that final return flatters any strategy that held them.
- A **security master**, a database that maps every identifier through time: a permanent internal id (or CRSP's PERMNO, or a FIGI) linked to the tickers, exchanges, share classes, currencies, lot sizes and tick sizes the security had on each date.

A related trap is **look-ahead in the universe itself**. Filtering on "stocks with at least ten years of data" or "average volume over the whole sample" uses information from the future. Every filter must be computable on the date it's applied.

## Bad ticks

Raw trade and quote data contains **prints** (reported trades or quotes) that never happened at a tradable price: fat-finger trades later cancelled, reports that arrived late or out of sequence, decimal-shift errors (\$2.00 instead of \$20.00), odd lots, stale quotes, crossed markets (bid above ask) and the occasional price of zero. Clean them in two layers:

1. **Rules from the exchange's own flags.** Trades carry **condition codes** (late, out of sequence, average-price, corrected, cancelled). Apply these first; they're cheap and easy to explain.
2. **Statistical filters** for what the flags miss. Compare each print with a **robust** estimate of the local price level, one that a few wild values can't drag around: a rolling **median**, with a scale given by the **median absolute deviation** (MAD), the median distance of the prices from their median.

$$\text{reject } p \text{ if } |p - \text{med}| > k \times \text{scale}, \qquad \text{scale} = 1.4826 \times \text{MAD}$$

:::symbols
**In words:** reject a price that sits more than $k$ typical deviations from the recent median.
$p$ — the new price being checked
$\text{med}$ — the median of the recent accepted prices
$\text{MAD}$ — the median of the distances $|x - \text{med}|$ over those prices
$k$ — how many typical deviations count as too far, such as 6
$1.4826$ — the constant that makes $1.4826 \times \text{MAD}$ equal the standard deviation for normally distributed data
:::

Why not the mean and standard deviation? Because the outliers you're hunting corrupt them. For example, take the prices 20.00, 20.01, 20.02, 20.01 and a decimal-shift error, 2.00. Their mean is 16.41, nowhere near any real price, and their standard deviation is huge, so the bad print can hide itself. Their median is still 20.01.

Without the bad print, the recent prices 20.00, 20.01, 20.02, 20.01 and 20.03 have a median of 20.01 and distances from it of 0.01, 0, 0.01, 0 and 0.02, so the MAD is 0.01. The scale is $1.4826 \times 0.01 \approx 0.015$, and with $k = 6$ the limit is about 0.09 either side of 20.01. A print at 20.05 is accepted; one at 20.15 is rejected.

Design choices matter:

- Keep a reference window of **accepted** prices only, so one bad tick can't drag the median towards the next one.
- Put a floor under the scale, for example a basis point of the price. Otherwise, in a perfectly flat market the MAD is zero, and every one-cent move looks infinitely far away.
- Prefer **causal** windows, which use only past data, so research cleaning matches what a live system can do. A centred window cleans history more accurately, but it uses the future.
- A real jump, such as a price gap on news, will be flagged until the window catches up. Production filters **re-anchor** when several consecutive prints agree with each other.
- Never delete silently. Store a flag and a reason code next to the raw tick, so the decision can be checked and revisited.

For quotes, also check that the bid is at most the ask, that spreads are within a multiple of their usual size, and that trades print inside (or near) the quotes of the moment.

Now build the causal filter: a warm-up period, a window of accepted prices, the median and MAD, and a floor on the scale.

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

Option and futures prices must obey no-arbitrage relations ([Put–Call Parity & Price Bounds](#/lesson/put-call-parity)), so violations reveal bad data, or, rarely, a real opportunity that probably isn't tradable after costs. For calls at strikes $K - h$, $K$ and $K + h$ with the same expiry:

- **Monotonicity:** call prices fall as the strike rises; put prices rise.
- **Slope bounds:** a call spread is worth between 0 and the discounted strike width, so $-e^{-rT} \le \partial C/\partial K \le 0$.
- **Convexity:** a **butterfly** (long one call at $K - h$, short two at $K$, long one at $K + h$) never pays out less than zero, so its price can't be negative: $C(K-h) - 2C(K) + C(K+h) \ge 0$.
- **Calendar:** at the same moneyness, the total implied variance $\sigma^2 T$ must not decrease with maturity ([The Volatility Surface & Stochastic Volatility](#/lesson/vol-surface)).
- **Put–call parity:** $C - P = e^{-rT}(F - K)$, up to bid–ask spreads. Large gaps mean stale quotes or a wrong forward price $F$.

For example, calls at strikes 45, 50 and 55 priced 6.20, 3.00 and 0.90 pass: the prices fall, the slope $(3.00 - 6.20)/5 = -0.64$ is between −1 and 0, and the butterfly is worth $6.20 - 2 \times 3.00 + 0.90 = 1.10 \ge 0$.

Run these checks on **bid and ask** prices separately when you have them: mid prices can break them even when no arbitrage exists. For futures, check calendar spreads against the bounds set by carry costs, and handle contract **rolls** (switching from an expiring contract to the next) explicitly. One way is to build a continuous series from returns, as with the "ETF trick" in López de Prado's *Advances in Financial Machine Learning*.

## Missing data

First decide *why* a value is missing: no trade happened, the stock was halted, the feed dropped it, or the instrument didn't exist yet. Each needs different handling.

- **Forward-fill prices**, never returns, and only up to a maximum age, with a "stale" flag. Filling missing returns with zeros understates volatility and correlation.
- **Don't interpolate** between the last observation and the next in anything a backtest uses: the next observation is the future.
- **Model-based filling** (regress the asset on the market or on similar assets, and use the fitted value, as Kelliher describes) can be fine for risk models. But it fills in only the part explained by the market, and so understates each asset's own (**idiosyncratic**) risk. Document it.
- **Asynchronous closes**, with markets in different time zones closing at different times, create fake lead–lag effects and depress daily correlations. Use synchronous snapshots (for example, every market at 16:00 London time) when cross-market timing matters.

## Calendars and time

Every exchange has its own holidays, half days and session times. Futures trade almost around the clock with a daily break, and many sessions start the *evening before* the trade date they belong to. Daylight-saving changes shift one market against another twice a year, on different weekends in Europe and the US. Store timestamps in UTC, and derive trading dates from an **exchange calendar** library, not from the wall clock.

## A data-quality pipeline

Treat data like code:

1. **Raw zone:** immutable captures exactly as received (files, pcaps, vendor downloads), with checksums.
2. **Validated zone:** the same rows with quality flags and reason codes; nothing deleted.
3. **Derived views:** adjusted prices, bars and features, computed reproducibly from the layers below, and versioned.

Automate checks on every load: row counts per day against expectations, duplicate keys, gaps, out-of-range values, return outliers, unexplained jumps and changes to the data's format. Alert on failures, and record which data version every backtest used ([Git, Tests & Reproducible Research](#/lesson/reproducible-research)).

:::reveal Going deeper: breakdown points, restatements and backfill
- **Breakdown points.** A statistic's **breakdown point** is the fraction of bad data it can absorb before it can be dragged arbitrarily far. The mean's is 0%: one wild value moves it anywhere. The median's is 50%, the best possible. A rolling median with a MAD scale is known as the **Hampel filter**.
- **Point-in-time fundamentals.** Company accounts are published weeks after the quarter ends and are often restated later. Backtests must use each figure as first reported, from its publication date, which is why vendors sell "point-in-time" fundamental databases.
- **Backfill bias.** When a hedge fund joins a database, it often brings its past returns with it, and funds tend to join after a good run. So database averages overstate how well funds did, a cousin of survivorship bias.
- **Harder corporate actions.** Rights issues priced below the market need a factor based on the theoretical ex-rights price, and stock dividends behave like small splits. Each event type needs its own tested formula.
:::

:::callout key Key takeaways
- Corporate actions create fake returns. Adjust with factors applied before each ex-date, computed on read from raw prices and an actions table.
- Survivorship bias flatters backtests: use point-in-time universes, keep delisted stocks with their delisting returns, and map identifiers through time with a security master.
- Bad ticks: apply exchange condition codes, then a causal filter built on the median and MAD of accepted prices, with a floor on the scale. Flag; never delete.
- Derivatives data must pass no-arbitrage checks: monotonicity, slope bounds, convexity, calendar and put–call parity.
- Forward-fill prices, not returns, with a maximum age; never interpolate with future data; watch for asynchronous closes.
- Use exchange calendars and UTC, and run data through raw, validated and derived zones with automated checks.
:::

:::quiz
Q: A stock closes at \$80 and then undergoes a 4-for-1 split. In the back-adjusted series, what is that pre-split close?
= 20
H: After a 4-for-1 split each old share becomes 4 new ones, so earlier prices are divided by 4 to stay comparable.
E: Prices before the ex-date are multiplied by $1/4$.

Q: Why store raw prices plus a corporate-actions table instead of only an adjusted price series?
+ Adjusted histories change whenever a new action occurs, so stored series can't reproduce past backtests or answer "as of" queries
- Adjusted prices take more disk space
- Raw prices are always more accurate than adjusted prices
- Corporate actions are confidential
H: An adjusted price history changes every time a new split or dividend happens. Could you then reproduce last year's backtest exactly from the stored series?
E: Computing adjustments on read keeps everything reproducible and point-in-time.

Q: Which universe definition creates survivorship bias in a 20-year backtest?
+ The stocks in today's S&P 500 index
- Index membership as of each historical date
- All stocks listed on each date, including those later delisted
- A security master with delisting returns
H: Which list of companies was chosen *after the fact*, and so already excludes the firms that failed?
E: Today's members are, by construction, the companies that survived and grew.

Q: Why should a bad-tick filter compare each print with a rolling median and MAD rather than a rolling mean and standard deviation?
+ The median and MAD are robust: the outliers being hunted barely move them
- They are faster to compute
- Means can't be computed on prices
- Standard deviations are always zero for prices
H: A single wildly wrong print drags the mean and inflates the standard deviation, and can end up hiding itself. Which statistics barely move when one value goes crazy?
E: One huge bad print can inflate a standard deviation enough to hide itself.

Q: For calls with strikes 95, 100 and 105, prices are 7.0, 4.0 and 0.5. What is the butterfly value $C(95) - 2C(100) + C(105)$, and what does it say?
+ −0.5: negative, so the quotes are inconsistent (bad data or an arbitrage)
- 0.5: positive, so the data is fine
- −0.5: negative values are normal for butterflies
- 1.5: the data is fine
H: Work out $7.0 - 2 \times 4.0 + 0.5$. A butterfly's payoff is never negative, so what should its price be?
E: A butterfly has a non-negative payoff, so its price can't be negative.

Q: A halted stock's price is forward-filled for two weeks. What does this do to its measured volatility and correlations?
+ Understates both: the filled days show zero returns
- Overstates both
- Has no effect
- Understates volatility but overstates correlations
H: Forward-filling repeats the same price every day, so the return on each filled day is zero. What does a run of zero returns do to volatility and to co-movement with other stocks?
E: Flag stale values and exclude them from risk estimates.
:::
