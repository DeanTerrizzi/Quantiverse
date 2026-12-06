---
id: sql-for-quants
title: SQL for Quants
summary: Query trades and prices like a pro with SELECT, GROUP BY, joins and window functions, run against a real SQLite database.
minutes: 36
xp: 85
tags: sql, data, databases, engineering
added: 0.2.0
requires: python-numpy, pandas
---

Research starts with data, and most data lives in **databases**: organised collections of tables, kept on a server and shared by everyone in a firm. **SQL** (Structured Query Language, often pronounced "sequel") is the language for asking a database questions. A quant who can pull exactly the right slice of trades, prices or company data without help moves much faster than one who waits for someone else to export a spreadsheet.

You don't need any database experience. This lesson teaches the SQL you'll actually use, step by step, and the exercises run against a real database (SQLite) inside the app. For the exercises you only need the Python basics from *Python & NumPy Essentials*.

:::callout note Where you will meet SQL
Banks and high-frequency trading firms often store **tick data** (every single trade and quote) in **kdb+**, a very fast database with its own query language, q. Elsewhere you'll see PostgreSQL, ClickHouse, Snowflake or BigQuery. The ideas in this lesson (filter, aggregate, join, window) carry over to all of them, and to pandas too.
:::

## Tables and SELECT

A database **table** is like a spreadsheet: it has rows, and named columns that each hold one type of value (text, whole numbers or decimals). Here's a small table of trades called `trades`:

| sym | ts | price | qty |
|---|---|---|---|
| AAPL | 1 | 190.0 | 100 |
| AAPL | 2 | 191.0 | 300 |
| MSFT | 1 | 410.0 | 200 |

`sym` is the stock's ticker symbol, `ts` is the **timestamp** (when the trade happened; here just 1, 2, 3 to keep it simple), `price` is the price per share and `qty` the quantity: how many shares traded.

You ask questions with a **query**. This one finds AAPL trades of at least 100 shares:

```sql
SELECT sym, price, qty               -- which columns to show
FROM trades                          -- which table to read
WHERE sym = 'AAPL' AND qty >= 100    -- which rows to keep
ORDER BY ts                          -- sort them by time
LIMIT 10;                            -- return at most 10 rows
```

On the table above, it returns:

| sym | price | qty |
|---|---|---|
| AAPL | 190.0 | 100 |
| AAPL | 191.0 | 300 |

A few details:
- `--` starts a **comment**, ignored by the database, like `#` in Python.
- Text values go in single quotes: `'AAPL'`.
- Writing keywords like `SELECT` in capitals is a convention that makes queries easier to read; SQL doesn't mind either way.

Although you *write* `SELECT` first, the database *runs* the clauses in this order: **FROM** (which table), **WHERE** (which rows), **SELECT** (which columns), **ORDER BY** (sort), **LIMIT** (how many). Reading queries in that order makes them much easier to understand.

## Aggregation: GROUP BY

**Aggregate functions** collapse many rows into one number: `COUNT` (how many rows), `SUM`, `AVG` (the average), `MIN` and `MAX`. Add `GROUP BY`, and you get one result row per group instead of one for the whole table.

The most common aggregate in trading is the **VWAP**, the volume-weighted average price: the average price paid per share, where every trade counts in proportion to its size.

$$\text{VWAP} = \frac{\sum_i p_i q_i}{\sum_i q_i}$$

:::symbols
**In words:** the total amount of money spent, divided by the total number of shares bought.
$p_i$ — the price of trade $i$
$q_i$ — the number of shares in trade $i$
$p_i q_i$ — the money that changed hands in trade $i$
:::

For the two AAPL trades above: $(190 \times 100 + 191 \times 300)/(100 + 300) = 76{,}300/400 = 190.75$. That's closer to 191 than to 190, because more shares traded at 191. Traders use VWAP as a benchmark: if you bought shares today below the day's VWAP, you got a better price than the market's average.

```sql
SELECT sym,
       COUNT(*)                     AS n_trades,   -- AS gives the result column a name
       SUM(qty)                     AS volume,
       SUM(price * qty) / SUM(qty)  AS vwap
FROM trades
GROUP BY sym                   -- one result row per symbol
HAVING SUM(qty) > 1000;        -- keep only symbols with more than 1,000 shares traded
```

`WHERE` and `HAVING` both filter, at different moments. `WHERE` filters single rows *before* they're grouped; `HAVING` filters whole groups *after* the totals are computed, so it can use them.

Now try it from Python. The exercise uses Python's built-in `sqlite3` library:
- `conn` is a **connection**: your open line to a database. The starter's `make_db()` builds a small one in memory for you.
- `conn.execute(query).fetchall()` runs a query and returns all the result rows as a list of **tuples**. A tuple is a fixed group of values in round brackets, like `("AAPL", 190.5)`.
- `dict(...)` turns a list of pairs into a **dictionary**: a lookup table, where `d["AAPL"]` gives `190.5`.

One trap: in SQLite, dividing one whole number by another throws away the remainder, so `3/2` gives `1`. Multiplying by `1.0` first forces a decimal answer.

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

A **join** combines two tables by matching a shared column, called the **key**. Say a second table, `sectors`, records which industry each company is in, but it's missing MSFT:

| sym | sector |
|---|---|
| AAPL | Technology |

This query attaches a sector to each trade:

```sql
SELECT t.sym, s.sector, t.price, t.qty
FROM trades AS t                        -- "t" is a short nickname for trades
LEFT JOIN sectors AS s ON s.sym = t.sym;   -- match rows where the symbols are equal
```

`AS t` gives a table a nickname (an **alias**), so `t.sym` means "the `sym` column of `trades`". The two main kinds of join differ in what they do with rows that have no match:
- A `LEFT JOIN` keeps every row of the first table. The MSFT trade stays, with its sector filled in as `NULL`: SQL's marker for "no value", like `NaN` in pandas.
- An `INNER JOIN` keeps only rows that match on both sides. The MSFT trade silently disappears.

Silently dropped rows are a classic source of bias. If companies that were **delisted** (removed from the stock exchange, often after going bust) are missing from your reference table, an inner join quietly removes them, and your backtest only sees the survivors: **survivorship bias**.

### As-of joins

Market data has a special kind of join. A **quote** is a price someone is currently offering to buy or sell at; its **mid** is halfway between the best buying and selling prices. To judge a trade, you want the latest quote at or before the trade's time. Timestamps almost never match exactly, so an ordinary join on equal times finds nothing.

For example, with quotes at times 1, 3 and 5, a trade at time 4 should use the quote from time 3. That's an **as-of join**: kdb+ has `aj`, pandas has `merge_asof`, and in plain SQL you can use a **subquery**, a query inside another query:

```sql
SELECT t.ts, t.price,
       (SELECT q.mid FROM quotes q                  -- for each trade, look through the quotes...
        WHERE q.sym = t.sym AND q.ts <= t.ts        -- ...for the same symbol, at or before the trade
        ORDER BY q.ts DESC LIMIT 1) AS mid_before   -- ...and keep only the newest one
FROM trades t;
```

## Window functions

`GROUP BY` collapses each group into a single row. But for time series you often want a calculation over *related* rows while keeping every row: each day's return needs the previous day's price, yet you still want one row per day. That's what **window functions** do.

```sql
SELECT sym, day, close,
       close / LAG(close) OVER (PARTITION BY sym ORDER BY day) - 1      AS ret,
       AVG(close) OVER (PARTITION BY sym ORDER BY day
                        ROWS BETWEEN 4 PRECEDING AND CURRENT ROW)       AS ma5,
       ROW_NUMBER() OVER (PARTITION BY sym ORDER BY day DESC)           AS recency
FROM closes;
```

Here `closes` holds one closing price per symbol per day. Piece by piece:
- `OVER (...)` says "compute this over a window of rows".
- `PARTITION BY sym` runs the calculation separately for each symbol, like `groupby` in pandas, without collapsing the rows.
- `ORDER BY day` puts each symbol's rows in date order.
- `LAG(close)` reads the previous row's close, so `close / LAG(close) - 1` is the daily simple return. (`LEAD` reads the next row instead.)
- `ROWS BETWEEN 4 PRECEDING AND CURRENT ROW` is a rolling window of this row and the 4 before it: `ma5` is a 5-day moving average.
- `ROW_NUMBER()` numbers each symbol's rows, newest first (`DESC` means descending). Keeping rows where it equals 1 picks the latest row per symbol, for example "the last quote for each stock".

For a symbol whose closes are 50, 55 and 44, `ret` comes out as `NULL` (the first day has no previous close), then $55/50 - 1 = 0.10$, then $44/55 - 1 = -0.20$.

In the next exercise you'll need to drop those `NULL` first days. `WHERE` can't see a column computed by a window function in the same `SELECT`, so compute the returns in a subquery and filter outside it. In Python, a query that spans several lines goes between triple quotes, `"""like this"""`.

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

- **Look-ahead in joins.** A company's **fundamentals** (its reported sales, profits and so on) for the quarter ending 31 March are only published weeks later. Joining them on the period end date hands your backtest numbers nobody had yet. Join on the **announcement date** instead, using **point-in-time** data: values as they were known on each date.
- **Integer division.** In SQLite (and many programming languages), `3/2` is `1`. Multiply by `1.0` or convert the type first.
- **NULLs.** `NULL` means "unknown", so `NULL = NULL` isn't true: two unknowns aren't known to be equal. Test with `IS NULL`. Aggregates like `AVG` skip `NULL`s, which may or may not be what you want.
- **Time zones and timestamps.** Store times in **UTC** (the world's reference clock), convert to local time only for display, and be explicit about whether a timestamp marks the start or the end of a **bar** (one summary row per time interval, such as a 1-minute bar).
- **Duplicates.** Corporate actions, re-sent ticks and late corrections create duplicate rows. Count the rows before and after every join.

:::callout key Key idea
Let the database do the filtering and aggregating: it's built for it, and moving a billion rows into Python just to average them is slow. Then pull the small result into pandas for modelling.
:::

:::reveal Going deeper: why some queries are fast
A database answers `WHERE sym = 'AAPL'` fastest when the table has an **index** on `sym`: a sorted lookup structure (usually a *B-tree*) that lets it jump straight to the matching rows, like a book's index, instead of reading every row. Indexes make reads faster but writes slower, so they're added deliberately. In SQLite, putting `EXPLAIN QUERY PLAN` before a query shows whether it scans the whole table or uses an index.

Market-data databases such as kdb+ and ClickHouse are **column stores**: they keep each column's values together in memory, like NumPy arrays, instead of keeping each row together. Averaging one column over billions of rows then streams through contiguous memory, the same reason vectorised NumPy is fast.
:::

:::callout key Key takeaways
- `SELECT … FROM … WHERE … ORDER BY … LIMIT` picks columns and rows; the database runs `FROM` and `WHERE` before `SELECT`.
- `GROUP BY` with aggregates gives one row per group. `WHERE` filters rows before grouping; `HAVING` filters groups after.
- VWAP = total money traded ÷ total shares traded.
- `LEFT JOIN` keeps unmatched rows with `NULL`s; `INNER JOIN` silently drops them. As-of joins match the latest earlier timestamp.
- Window functions (`LAG`, rolling `AVG`, `ROW_NUMBER`) compute across rows without collapsing them.
- Watch for look-ahead, integer division, `NULL`s, time zones and duplicates.
:::

:::quiz
Q: Which clause filters groups *after* aggregation?
+ HAVING
- WHERE
- ORDER BY
- LIMIT
H: SQL works in steps: first it picks rows, then it groups them, then it computes totals. One clause filters single rows before grouping; you need the one that can see the totals.
E: WHERE filters rows before grouping; HAVING filters the aggregated groups.

Q: Trades: 100 shares at \$10 and 300 shares at \$12. What is the VWAP?
= 11.5
H: VWAP is the volume-weighted average price: multiply each price by its number of shares, add those up, then divide by the total number of shares.
E: $(100 \times 10 + 300 \times 12)/400 = 4600/400 = 11.5$.

Q: In SQLite, what does `SELECT 3/2` return?
+ 1
- 1.5
- 2
- An error
H: Both 3 and 2 are whole numbers (integers). When a database divides one integer by another, what kind of number does it give back?
E: Both operands are integers, so SQLite performs integer division.

Q: Which window function returns the value from the previous row in the window?
+ LAG
- LEAD
- ROW_NUMBER
- RANK
H: One of these functions looks back to earlier rows and another looks ahead. Their names are everyday words for falling behind and being in front.
E: LAG looks back; LEAD looks forward.

Q: Matching each trade to the latest quote at or before the trade time is called…
+ An as-of join
- A cross join
- A full outer join
- A union
H: Trade and quote timestamps almost never match exactly, so an ordinary join on equal times finds nothing. You need a join that takes the latest quote known *as of* each trade's time.
E: As-of joins match on the most recent key at or before a timestamp: `aj` in kdb+, `merge_asof` in pandas.

Q: Why can joining fundamentals on the fiscal period end date bias a backtest?
+ The numbers were only published weeks later, so the backtest uses information it could not have had
- SQL cannot join on dates
- Period end dates are always weekends
- It makes the query slower
H: Ask when the numbers actually became known. Results for a quarter ending 31 March are announced weeks later. What is a backtest doing if it uses them on 31 March?
E: This is look-ahead bias. Use point-in-time data keyed by the date the information became public.
:::
