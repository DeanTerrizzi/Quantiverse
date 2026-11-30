---
id: sql-for-quants
title: SQL for Quants
summary: Query trades and prices like a pro with SELECT, GROUP BY, joins and window functions, run against a real SQLite database.
minutes: 28
xp: 85
tags: sql, data, databases, engineering
added: 0.2.0
---

Research starts with data, and most data lives in databases. A quant who can pull exactly the right slice of trades, quotes or fundamentals without help moves much faster than one who waits for someone else to export a CSV. This lesson teaches the SQL you will actually use, run against a real SQLite database inside the app.

:::callout note Where you will meet SQL
Banks and HFT firms often store tick data in **kdb+/q**, a column store with its own query language. Elsewhere you will see PostgreSQL, ClickHouse, Snowflake or BigQuery. The concepts here (filter, aggregate, join, window) carry over to all of them, including q and pandas.
:::

## Tables and SELECT

A table is a set of rows with named, typed columns. Take a trades table:

| sym | ts | price | qty |
|---|---|---|---|
| AAPL | 1 | 190.0 | 100 |
| AAPL | 2 | 191.0 | 300 |
| MSFT | 1 | 410.0 | 200 |

```sql
SELECT sym, price, qty
FROM trades
WHERE sym = 'AAPL' AND qty >= 100
ORDER BY ts
LIMIT 10;
```

Read it in the order the database runs it: **FROM** (which table), **WHERE** (which rows), **SELECT** (which columns), **ORDER BY**, **LIMIT**.

## Aggregation: GROUP BY

Aggregates collapse many rows into one per group. The single most common quant aggregate is **VWAP**, the volume-weighted average price:
$$\text{VWAP} = \frac{\sum_i p_i q_i}{\sum_i q_i}.$$

```sql
SELECT sym,
       COUNT(*)                     AS n_trades,
       SUM(qty)                     AS volume,
       SUM(price * qty) / SUM(qty)  AS vwap
FROM trades
GROUP BY sym
HAVING SUM(qty) > 1000;
```

`WHERE` filters rows *before* grouping; `HAVING` filters groups *after* aggregation.

:::exercise
id: sql-vwap
title: VWAP with one query
--- prompt
Write `vwap_by_symbol(conn)` that runs **one** SQL query on the `trades(sym, ts, price, qty)` table and returns a dict mapping each symbol to its VWAP. A helper builds a small in-memory database so you can try it out.
--- starter
import sqlite3

def make_db():
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE trades (sym TEXT, ts INTEGER, price REAL, qty INTEGER)")
    conn.executemany("INSERT INTO trades VALUES (?, ?, ?, ?)", [
        ("AAPL", 1, 190.0, 100), ("AAPL", 2, 191.0, 300), ("MSFT", 1, 410.0, 200),
        ("MSFT", 3, 412.0, 200), ("AAPL", 4, 189.5, 100),
    ])
    return conn

def vwap_by_symbol(conn):
    query = "SELECT ..."   # your SQL here
    return {}

print(vwap_by_symbol(make_db()))
--- solution
import sqlite3

def make_db():
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE trades (sym TEXT, ts INTEGER, price REAL, qty INTEGER)")
    conn.executemany("INSERT INTO trades VALUES (?, ?, ?, ?)", [
        ("AAPL", 1, 190.0, 100), ("AAPL", 2, 191.0, 300), ("MSFT", 1, 410.0, 200),
        ("MSFT", 3, 412.0, 200), ("AAPL", 4, 189.5, 100),
    ])
    return conn

def vwap_by_symbol(conn):
    query = "SELECT sym, SUM(price * qty) * 1.0 / SUM(qty) FROM trades GROUP BY sym"
    return dict(conn.execute(query).fetchall())

print(vwap_by_symbol(make_db()))
--- tests
import sqlite3
v = vwap_by_symbol(make_db())
assert isinstance(v, dict) and len(v) == 2, "Return one entry per symbol"
assert abs(v["AAPL"] - 190.5) < 1e-9, f"AAPL VWAP should be 190.5, got {v.get('AAPL')}"
assert abs(v["MSFT"] - 411.0) < 1e-9, f"MSFT VWAP should be 411, got {v.get('MSFT')}"
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE trades (sym TEXT, ts INTEGER, price REAL, qty INTEGER)")
c.executemany("INSERT INTO trades VALUES (?, ?, ?, ?)", [("X", 1, 10, 1), ("X", 2, 20, 3)])
assert abs(vwap_by_symbol(c)["X"] - 17.5) < 1e-9, "Integer prices: avoid integer division (multiply by 1.0)"
--- hint
`SELECT sym, SUM(price * qty) * 1.0 / SUM(qty) FROM trades GROUP BY sym`, then `dict(conn.execute(query).fetchall())`.
:::

## Joins

Joins combine tables on a key. Attach a sector to each trade:

```sql
SELECT t.sym, s.sector, t.price, t.qty
FROM trades AS t
LEFT JOIN sectors AS s ON s.sym = t.sym;
```

An `INNER JOIN` keeps only rows with a match on both sides. A `LEFT JOIN` keeps every trade and fills missing sectors with `NULL`. Silently dropping rows with an inner join is a classic source of bias. If delisted stocks are missing from your reference table, an inner join quietly removes them: **survivorship bias**.

**As-of joins** are the workhorse of market data. For each trade, you want the latest quote at or before the trade time, not one with an exactly equal timestamp. kdb+ has `aj`, pandas has `merge_asof`, and in plain SQL you can use a correlated subquery:

```sql
SELECT t.ts, t.price,
       (SELECT q.mid FROM quotes q
        WHERE q.sym = t.sym AND q.ts <= t.ts
        ORDER BY q.ts DESC LIMIT 1) AS mid_before
FROM trades t;
```

## Window functions

A window function computes over a set of related rows **without collapsing them**. That is exactly what time series need.

```sql
SELECT sym, day, close,
       close / LAG(close) OVER (PARTITION BY sym ORDER BY day) - 1      AS ret,
       AVG(close) OVER (PARTITION BY sym ORDER BY day
                        ROWS BETWEEN 4 PRECEDING AND CURRENT ROW)       AS ma5,
       ROW_NUMBER() OVER (PARTITION BY sym ORDER BY day DESC)           AS recency
FROM closes;
```

- `PARTITION BY` restarts the calculation for each symbol.
- `LAG`/`LEAD` read the previous/next row: returns, changes, gaps.
- `ROWS BETWEEN ... PRECEDING` gives rolling windows, such as moving averages and rolling volume.
- `ROW_NUMBER() ... = 1` picks the latest row per group, for example "the last quote per symbol".

:::exercise
id: sql-returns
title: Daily returns with LAG
--- prompt
The table `closes(sym, day, close)` holds daily closing prices. Write `daily_returns(conn)` that returns a list of `(sym, day, ret)` tuples, where `ret = close / previous close − 1` within each symbol, ordered by `sym` then `day`. Leave out each symbol's first day, which has no previous close. Use the `LAG` window function. One test stores prices as integers, so make sure you are not doing integer division!
--- starter
import sqlite3

def daily_returns(conn):
    query = """
    SELECT sym, day, ...
    FROM closes
    """
    return []

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE closes (sym TEXT, day INTEGER, close REAL)")
conn.executemany("INSERT INTO closes VALUES (?, ?, ?)", [("A", 1, 100.0), ("A", 2, 110.0), ("A", 3, 99.0)])
print(daily_returns(conn))
--- solution
import sqlite3

def daily_returns(conn):
    query = """
    SELECT sym, day, ret FROM (
        SELECT sym, day,
               close * 1.0 / LAG(close) OVER (PARTITION BY sym ORDER BY day) - 1 AS ret
        FROM closes
    )
    WHERE ret IS NOT NULL
    ORDER BY sym, day
    """
    return conn.execute(query).fetchall()

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE closes (sym TEXT, day INTEGER, close REAL)")
conn.executemany("INSERT INTO closes VALUES (?, ?, ?)", [("A", 1, 100.0), ("A", 2, 110.0), ("A", 3, 99.0)])
print(daily_returns(conn))
--- tests
import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE closes (sym TEXT, day INTEGER, close)")
c.executemany("INSERT INTO closes VALUES (?, ?, ?)", [("B", 1, 50), ("A", 2, 110), ("A", 1, 100), ("B", 2, 55), ("A", 3, 99)])
rows = daily_returns(c)
assert len(rows) == 3, f"Expected 3 returns (first day of each symbol dropped), got {len(rows)}"
assert [r[0] for r in rows] == ["A", "A", "B"] and [r[1] for r in rows] == [2, 3, 2], "Order by sym, then day"
assert abs(rows[0][2] - 0.10) < 1e-12 and abs(rows[1][2] + 0.10) < 1e-12, "A's returns are +10% then -10%"
assert abs(rows[2][2] - 0.10) < 1e-12, "B's return is +10% (careful with integer division)"
--- hint
Compute `close * 1.0 / LAG(close) OVER (PARTITION BY sym ORDER BY day) - 1` in a subquery, then filter `WHERE ret IS NOT NULL` and `ORDER BY sym, day` outside it.
:::

## Pitfalls that cost money

- **Look-ahead in joins.** Joining quarterly fundamentals on the *period end date* uses numbers that were published weeks later. Join on the **announcement date** instead, using point-in-time data.
- **Integer division.** In SQLite (and many languages) `3/2 = 1`. Cast or multiply by `1.0`.
- **NULLs.** `NULL = NULL` is not true. Use `IS NULL`. Aggregates like `AVG` skip NULLs, which may or may not be what you want.
- **Time zones and timestamps.** Store UTC, convert at the edges, and be explicit about whether a timestamp marks the start or the end of a bar.
- **Duplicates.** Corporate actions, re-sent ticks and late corrections create duplicate rows. Count before and after every join.

:::callout key Key idea
Push filtering and aggregation into the database: it is built for it, and moving a billion rows into Python just to average them is slow. Then pull the small result into pandas for modelling.
:::

:::quiz
Q: Which clause filters groups *after* aggregation?
+ HAVING
- WHERE
- ORDER BY
- LIMIT
E: WHERE filters rows before grouping; HAVING filters the aggregated groups.

Q: Trades: 100 shares at \$10 and 300 shares at \$12. What is the VWAP?
= 11.5
E: $(100 \times 10 + 300 \times 12)/400 = 4600/400 = 11.5$.

Q: In SQLite, what does `SELECT 3/2` return?
+ 1
- 1.5
- 2
- An error
E: Both operands are integers, so SQLite performs integer division.

Q: Which window function returns the value from the previous row in the window?
+ LAG
- LEAD
- ROW_NUMBER
- RANK
E: LAG looks back; LEAD looks forward.

Q: Matching each trade to the latest quote at or before the trade time is called…
+ An as-of join
- A cross join
- A full outer join
- A union
E: As-of joins match on the most recent key at or before a timestamp: `aj` in kdb+, `merge_asof` in pandas.

Q: Why can joining fundamentals on the fiscal period end date bias a backtest?
+ The numbers were only published weeks later, so the backtest uses information it could not have had
- SQL cannot join on dates
- Period end dates are always weekends
- It makes the query slower
E: This is look-ahead bias. Use point-in-time data keyed by the date the information became public.
:::
