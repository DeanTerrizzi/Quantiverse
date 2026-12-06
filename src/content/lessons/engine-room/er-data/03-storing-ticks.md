---
id: storing-ticks
title: Storing and Querying Ticks
summary: Columnar files from the inside, the encodings that shrink ticks, partitioning, as-of joins and point-in-time (bitemporal) data for research that can be reproduced.
minutes: 42
xp: 90
tags: data engineering, storage, columnar, parquet, kdb, joins
added: 0.5.0
requires: sql-for-quants, cleaning-market-data
---

A research team's tick store grows by billions of rows a year, and every backtest, feature pipeline and **TCA** (transaction cost analysis) report reads from it. Getting its design right pays off every day: queries that take seconds instead of hours, histories that can be reproduced exactly, and storage measured in terabytes instead of petabytes.

[Market Data Engineering](#/lesson/market-data-engineering) introduced columnar storage. This lesson opens it up, then covers the two queries that research leans on most: as-of joins, and point-in-time lookups.

## Rows versus columns

Trading systems write **rows**: one trade at a time, with all its fields together. Research reads **columns**: "the price and size of every AAPL trade in March" touches two fields of millions of rows. A row store would have to read every field of every row to answer that.

A **columnar** layout stores each field contiguously, like the structure of arrays from [The Memory Hierarchy](#/lesson/memory-hierarchy):

- Queries read only the columns they need.
- Values of one type sit together, so they **compress** far better than mixed rows.
- Scans are sequential, and vectorise well ([Inside the CPU: Pipelines, Branches & ILP](#/lesson/cpu-pipeline) explains why that matters).

That's why kdb+/q, Parquet, ClickHouse, DuckDB, Polars and Arrow are all columnar.

## Inside a Parquet file

**Parquet**, the most common open file format for research data, is organised in three levels:

1. **Row groups**: blocks of consecutive rows, typically tens to hundreds of megabytes.
2. Within each row group, one **column chunk** per column.
3. Within each chunk, **pages** of encoded, compressed values.

Each column chunk records **statistics**, such as its minimum and maximum values. So a query for `symbol = 'MSFT' AND ts BETWEEN …` can skip every row group whose ranges can't match, without even decompressing it. This is called **predicate pushdown** (a *predicate* is the query's condition). It only works well if the data is **sorted**. Sort each file by `(symbol, timestamp)` and each row group covers a narrow range, so a query for one symbol over one hour may touch just one or two row groups out of hundreds.

**Apache Arrow** is the matching *in-memory* columnar format. Tools that speak Arrow (pandas, Polars, DuckDB, Spark) can hand data to each other without copying or converting it.

## Encodings that shrink ticks

General-purpose compression (Snappy, LZ4, Zstandard) works much better after a **lightweight encoding** has exposed the structure in the data:

- **Dictionary encoding:** store each distinct symbol or exchange code once, and replace the values with small integer ids. `NASDAQ`, `NYSE` and `ARCA` become 0, 1 and 2.
- **Run-length encoding:** "the next 5,000 values are `NASDAQ`" becomes one pair.
- **Scaled integers:** store prices as whole numbers of ticks ($\text{price} / \text{tick size}$), never as floats. With a 1-cent tick, \$41.37 is stored as 4,137. Integers are exact, and successive values are close together.
- **Delta encoding:** sorted timestamps are huge numbers (nanoseconds since 1970), but the *gaps* between them are small. Store the first value, and then only the differences.
- **Zigzag + varint:** differences between prices can be negative. **Zigzag** encoding maps signed integers to unsigned ones so that small magnitudes stay small: $z = 2d$ for $d \ge 0$ and $z = -2d - 1$ for $d < 0$, so 0, −1, 1, −2, 2 become 0, 1, 2, 3, 4. A **varint** then writes the number 7 bits per byte, using each byte's top bit as a "more bytes follow" flag, so small numbers take one byte instead of eight.

For example, a difference of 3 zigzags to 6 and a difference of −4 to 7, each one byte as a varint. The number 100 fits in one varint byte (`0x64`), since one byte holds up to 127. The number 1,000 needs two: its low 7 bits with the "more" flag set (`0xE8`), then the remaining bits (`0x07`).

Combined, a tick that takes 32 bytes as raw `int64` and `double` fields often shrinks to a handful of bytes.

Now write the encoder and its decoder: differences, then zigzag, then varint, and back again.

:::exercise
id: delta-varint
title: Delta, zigzag and varint encoding
--- prompt
Write `encode(values)` and `decode(data)` for a list of Python integers.

- `encode` takes successive differences (the first value is a difference from 0), maps each difference $d$ to $z = 2d$ if $d \ge 0$ and $z = -2d - 1$ otherwise (zigzag), then writes $z$ as a varint: 7 bits per byte, **least significant group first**, with the byte's top bit (`0x80`) set when more bytes follow. It returns `bytes`.
- `decode` reverses all three steps and returns the original list.
--- starter
def encode(values):
    return b''

def decode(data):
    return []
--- solution
def encode(values):
    out = bytearray()
    prev = 0
    for v in values:
        d = v - prev
        prev = v
        z = 2 * d if d >= 0 else -2 * d - 1
        while True:
            byte = z & 0x7F
            z >>= 7
            if z:
                out.append(byte | 0x80)
            else:
                out.append(byte)
                break
    return bytes(out)

def decode(data):
    values, prev, z, shift = [], 0, 0, 0
    for byte in data:
        z |= (byte & 0x7F) << shift
        if byte & 0x80:
            shift += 7
            continue
        d = z >> 1 if z % 2 == 0 else -((z + 1) >> 1)
        prev += d
        values.append(prev)
        z, shift = 0, 0
    return values
--- tests
assert encode([0, -1, 0, 1, -1]) == bytes([0, 1, 2, 2, 3]), "zigzag: deltas 0, -1, +1, +1, -2 encode to 0, 1, 2, 2, 3"
assert encode([300]) == bytes([0xD8, 0x04]), "300 zigzags to 600 = 0b100_1011000, written low 7 bits first with a continuation bit"
import random
rng = random.Random(1)
vals = [rng.randint(-10**12, 10**12) for _ in range(500)]
assert decode(encode(vals)) == vals, "decode must invert encode"
assert decode(encode([])) == [], "empty input"
ts, t = [], 1_700_000_000_000_000_000
for _ in range(10_000):
    t += rng.randint(1_000, 50_000)
    ts.append(t)
blob = encode(ts)
assert decode(blob) == ts, "round trip on nanosecond timestamps"
assert len(blob) < 3.2 * len(ts), f"microsecond gaps should take about 3 bytes each, not 8 ({len(blob) / len(ts):.2f} bytes per value)"
prices, p = [], 4_150
for _ in range(10_000):
    p += rng.choice([-1, 0, 0, 1])
    prices.append(p)
assert len(encode(prices)) == len(prices) + 1, "tick-by-tick price changes fit in one byte each (two for the first value)"
--- hint
Zigzag first: `z = 2*d` or `-2*d - 1`. Varint: loop taking `z & 0x7F`, shift `z` right by 7, and set `0x80` on the byte if anything is left. To decode, accumulate `(byte & 0x7F) << shift` until a byte without the top bit, then undo zigzag and add to the running value.
:::

## Partitioning and layout

Tick stores are usually a directory tree of immutable files, for example `trades/date=2024-03-15/part-00.parquet`. The data is **partitioned** by date (and sometimes by a hash of the symbol), so a query for one day opens only that day's files.

- Avoid swarms of tiny files: every file has costs to open and to read its metadata. Aim for files of hundreds of megabytes, and **compact** small intraday files into large ones overnight.
- Keep raw partitions **immutable**. Corrections are written as new versions, never as edits in place. Table formats such as Apache Iceberg and Delta Lake add versioned metadata, so a backtest can read the table "as it was" on a given date.
- Choose narrow types: `int64` nanoseconds for time, `int32` ticks for prices, and dictionary-encoded symbols.

**kdb+/q**, long the standard at banks and trading firms, uses the same ideas. Tables are *splayed* (one file per column) and *partitioned* by date, and attributes such as `p#` (parted) and `s#` (sorted) tell the engine how the data is grouped, so lookups jump straight to the right rows. Open-source engines such as DuckDB, ClickHouse and Polars query Parquet directly with similar tricks.

## As-of joins

The workhorse of time-series research is the **as-of join**: for each trade, attach the **latest quote at or before** the trade's time. It's how you measure effective spreads, classify trades as buyer- or seller-initiated, and compute slippage against the mid at the time.

For example, suppose quotes arrive at 10:00:00.100 (mid \$50.00), 10:00:00.250 (mid \$50.02) and 10:00:00.900 (mid \$50.01). A trade at 10:00:00.300 gets the \$50.02 mid. A trade at 10:00:00.250 also gets \$50.02 under "at or before", but \$50.00 under "strictly before".

- Both inputs must be sorted by time (within each symbol).
- A **two-pointer merge** walks both lists once, so its cost grows in proportion to $n + m$ for $n$ trades and $m$ quotes. A binary search for each trade costs about $n \log m$.
- Add a **staleness tolerance**: a quote from three minutes ago shouldn't price a trade.
- Decide whether a quote with exactly the trade's timestamp counts. For classifying trades you often want the quote *strictly before* the trade, since the trade itself may have changed the quote.

kdb+'s `aj`, pandas' `merge_asof`, Polars' `join_asof` and DuckDB's `ASOF JOIN` all implement this pattern.

Now write the join with two pointers, so it walks each list only once.

:::exercise
id: asof-join
title: An as-of join in linear time
--- prompt
Write `asof_join(trade_times, quotes, tolerance=None)`.

- `trade_times` is a sorted list of times; `quotes` is a list of `(time, value)` pairs sorted by time.
- For each trade, return the value of the **last quote whose time is at or before the trade's time**.
- Return `None` for a trade if no such quote exists, or if `tolerance` is set and the quote is **more than** `tolerance` older than the trade.

Walk both lists once (two pointers), so the join is linear in the input sizes.
--- starter
def asof_join(trade_times, quotes, tolerance=None):
    return [None] * len(trade_times)
--- solution
def asof_join(trade_times, quotes, tolerance=None):
    out, j, last = [], 0, None
    for t in trade_times:
        while j < len(quotes) and quotes[j][0] <= t:
            last = quotes[j]
            j += 1
        if last is None or (tolerance is not None and t - last[0] > tolerance):
            out.append(None)
        else:
            out.append(last[1])
    return out
--- tests
quotes = [(1, 'a'), (4, 'b'), (4, 'c'), (9, 'd')]
assert asof_join([0, 1, 3, 4, 8, 9, 20], quotes) == [None, 'a', 'a', 'c', 'c', 'd', 'd'], "latest quote at or before each trade (ties: the last one)"
assert asof_join([5, 12, 14], quotes, tolerance=3) == ['c', 'd', None], "a quote more than 3 units old is stale"
assert asof_join([10, 11], quotes, tolerance=2) == ['d', 'd'], "exactly at the tolerance is still fine"
assert asof_join([], quotes) == [] and asof_join([1, 2], []) == [None, None], "empty inputs"
import bisect, random
rng = random.Random(3)
qt = sorted(rng.uniform(0, 1000) for _ in range(3000))
qs = [(t, i) for i, t in enumerate(qt)]
tt = sorted(rng.uniform(0, 1000) for _ in range(3000))
expect = []
for t in tt:
    k = bisect.bisect_right(qt, t) - 1
    expect.append(None if k < 0 or t - qt[k] > 0.5 else k)
assert asof_join(tt, qs, tolerance=0.5) == expect, "must agree with a binary-search reference on random data"
--- hint
Keep an index `j` into `quotes` and the `last` quote seen. For each trade, advance `j` while `quotes[j][0] <= t`, remembering the quote. Then check whether `last` exists and is fresh enough.
:::

## Point-in-time data

Prices are recorded once and rarely change, but much research data **does** change. Company accounts get restated, economic figures get revised, index changes are announced days before they take effect, and vendors backfill corrections. Research needs to know not just *what* a value was, but **when it was known**.

A **bitemporal** table stores two times for every fact:

| Column | Meaning |
|---|---|
| `effective_date` (valid time) | the period the value describes, e.g. Q1 earnings |
| `known_at` (transaction time) | when the value became available to you |

A backtest decision at time $t$ may only use rows with `known_at` ≤ $t$, taking the latest such version of each fact. For example, a decision made in August 2023 that reads a company's second-quarter 2023 sales as revised in March 2024 is look-ahead, even though the quarter itself was over. Many published anomalies weaken or vanish when they're tested on point-in-time data.

:::callout tip Rules for a tick store that lasts
Keep raw captures forever, make everything derived rebuildable, version every dataset and record which version each backtest read. Sort, partition and type columns for the questions you ask most often, and measure query times as carefully as you measure strategy returns.
:::

:::reveal Going deeper: page indexes, float compression and SQL time travel
- **Finer skipping.** Newer Parquet files can store minimum and maximum values for every page, not just every row group, and **Bloom filters**, compact structures that can say "this value is definitely not here", for lookups on columns that aren't sorted.
- **Compressing floats.** Facebook's Gorilla time-series database (2015) stores each floating-point value as the XOR of it and the previous value, which is mostly zero bits when values change slowly, and stores timestamps as differences of differences. Many time-series databases use variants.
- **Late data.** In streaming systems, data can arrive out of order. **Watermarks** mark the point after which the system assumes no earlier data will arrive, so results can be finalised, and late data can still be handled as a correction.
- **Time travel in SQL.** The SQL:2011 standard added system-versioned tables, which keep every past version of each row, and queries such as `FOR SYSTEM_TIME AS OF '2024-03-01'`: bitemporal storage built into the database.
:::

:::callout key Key takeaways
- Research reads columns. Columnar formats read only the columns needed, and compress well.
- Parquet files hold row groups, column chunks and pages; min/max statistics let sorted files skip most of their data.
- Lightweight encodings (dictionary, run-length, scaled integers, delta, zigzag and varint) expose structure before compression.
- Partition by date into large, immutable files, and version every dataset.
- As-of joins attach the latest quote at or before each trade, in linear time, with a staleness tolerance.
- Bitemporal data records when each value became known, and backtests must filter on it.
:::

:::quiz
Q: Why do columnar formats suit research queries so well?
+ Queries read only the columns they need, and same-typed values stored together compress well
- They store every field of a row together
- They are always held in memory
- They can't be compressed, so reads are faster
H: A research query usually reads a few fields (say price and size) over millions of rows. How does a format that stores each field together help with that, and with compression?
E: Row stores suit transactional writes; column stores suit analytical scans.

Q: How does sorting a Parquet file by (symbol, timestamp) speed up a query for one symbol over one hour?
+ Row-group min/max statistics become tight, so most row groups can be skipped without reading them
- Sorting changes the compression codec
- Parquet requires sorted data to be readable at all
- It doesn't: sorting only affects writes
H: Each row group records the min and max of its columns. If the data are sorted by symbol and time, how narrow are those ranges, and what can the reader skip?
E: Predicate pushdown relies on selective statistics.

Q: Under zigzag encoding (0, −1, 1, −2, 2 map to 0, 1, 2, 3, 4), what does −3 map to?
= 5
H: The pattern alternates: 0, −1, 1, −2, 2 map to 0, 1, 2, 3, 4. Negatives go to odd numbers: −1 → 1, −2 → 3. Continue the pattern.
E: Negative $d$ maps to $-2d - 1 = 5$.

Q: How many bytes does a varint (7 bits per byte) need for the value 200?
= 2
H: Each varint byte holds 7 bits, so one byte holds values up to 127. Is 200 bigger than that?
E: 200 needs 8 bits, more than the 7 that fit in one byte.

Q: A backtest in April 2024 reads Q1 earnings using the latest revised value, published in 2025. What is wrong?
+ It uses information that wasn't known in April 2024: the query must filter on when values became known
- Nothing: Q1 ended before April 2024
- Earnings should never be used in backtests
- It should use the earliest effective date instead
H: In April 2024, could anyone have known a figure that was published in 2025?
E: Bitemporal storage keeps both when a fact applies and when it was known.
:::
