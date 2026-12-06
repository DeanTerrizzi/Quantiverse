---
id: pandas
title: pandas for Market Data
summary: Series, DataFrames, time indexes, rolling windows and resampling — the daily tools of a quant researcher.
minutes: 33
xp: 70
tags: python, pandas, time series
requires: python-numpy
---

A NumPy array is just numbers. Real market data comes with labels: a date for every row, and a **ticker** for every column (the short code that identifies a stock, such as AAPL for Apple or MSFT for Microsoft). **pandas** keeps those labels attached to the numbers. With it, returns, rolling statistics and monthly summaries each take a single line. If NumPy is the engine, pandas is the dashboard.

## Series and DataFrames

pandas has two main building blocks:
- A **Series** is a column of numbers with a label on every row. The labels are called the **index**; for market data, they're usually dates.
- A **DataFrame** is a table: several Series side by side, sharing the same index. Think of a spreadsheet whose rows are dates and whose columns are stocks.

```python
import numpy as np
import pandas as pd

dates = pd.bdate_range("2024-01-01", periods=5)    # 5 business days (Mon-Fri) from 1 Jan 2024
px = pd.Series([100, 101.2, 100.7, 102.0, 103.5], index=dates, name="AAPL")
df = pd.DataFrame({"AAPL": px, "MSFT": px * 3.9 + np.arange(5)})   # two columns of made-up prices
df.head()                                          # show the first few rows
```

`df` now looks like this:

| | AAPL | MSFT |
|---|---|---|
| 2024-01-01 | 100.0 | 390.00 |
| 2024-01-02 | 101.2 | 395.68 |
| 2024-01-03 | 100.7 | 394.73 |
| 2024-01-04 | 102.0 | 400.80 |
| 2024-01-05 | 103.5 | 407.65 |

To pick out parts of it:
- `df["AAPL"]` is one column, as a Series.
- `df.loc["2024-01-03"]` is one row, found by its **label** (`loc` = location by label).
- `df.iloc[0]` is one row, found by its **position**, counting from 0 (`iloc` = integer location).

## Returns in one line

```python
rets = df.pct_change().dropna()          # simple returns: today / yesterday - 1
log_rets = np.log(df).diff().dropna()    # log returns: differences of log prices
```

- `pct_change()` computes each row's percentage change from the row before: the simple return. AAPL's first return is $101.2/100 - 1 = 0.012$.
- The first row has no "yesterday", so its return is `NaN` ("not a number"): pandas' marker for a missing value. `dropna()` drops the rows that contain one.
- `np.log(df).diff()` takes the log of every price, then each row's difference from the row before: the log returns, as in the NumPy lesson.

## Alignment: matching by label

When you combine two Series, pandas matches their rows **by label**, not by position:

```python
a = pd.Series([1.0, 2.0, 3.0], index=pd.to_datetime(["2024-01-01", "2024-01-02", "2024-01-03"]))
b = pd.Series([10.0, 20.0], index=pd.to_datetime(["2024-01-02", "2024-01-03"]))
a + b
# 2024-01-01     NaN    <- b has no value on this date
# 2024-01-02    12.0
# 2024-01-03    23.0
```

This **alignment** is pandas' superpower: two stocks with different holidays, or a price series and a signal starting on different dates, line up automatically. It's also a source of silent bugs. Forget about it and `NaN`s creep into your results, or you combine data you didn't mean to.

## Rolling windows

Most quant signals are computed over a **rolling window**: the most recent $N$ days, sliding forward one day at a time. A 20-day rolling volatility on any date uses that day's return and the 19 before it.

```python
vol_20d = rets["AAPL"].rolling(20).std() * np.sqrt(252)   # annualised 20-day volatility
ma_50 = px.rolling(50).mean()                              # 50-day moving average
zscore = (px - px.rolling(60).mean()) / px.rolling(60).std()
```

- The first 19 values of `vol_20d` are `NaN`: the window isn't full yet.
- A **moving average** is the average price over the last 50 days. It smooths out day-to-day noise to show the trend.
- The **z-score**, from *The Distribution Zoo*, counts how many standard deviations today's price is from its 60-day average. A z-score of +2 means the price is unusually high compared with its recent past, the kind of reading a mean-reversion trader might bet will fall back.

A plain rolling window treats its last $N$ days equally and ignores everything older. An **exponentially weighted** version, `ewm`, gives every past day a weight that shrinks the further back it is. It reacts faster to new data, and doesn't jump when an old, extreme day drops out of the window: `rets.ewm(span=30).std()`.

:::callout warning Look-ahead bias lives here
**Look-ahead bias** means a backtest uses information that wasn't available at the time: a guaranteed way to fool yourself.

A rolling statistic dated day $t$ uses data up to and including day $t$'s closing price. If your backtest trades *at* day $t$'s close using a signal computed *from* that close, it's assuming you knew the closing price before it happened. The fix is one method:

```python
position = signal.shift(1)   # move the signal down one row: today's position uses yesterday's signal
```
:::

## Resampling and grouping

```python
monthly_px = px.resample("ME").last()              # month-end prices
monthly_ret = monthly_px.pct_change()              # monthly returns
by_weekday = rets.groupby(rets.index.dayofweek).mean()   # average return by weekday
```

- `resample` changes the **frequency** of a time series, for example from daily to monthly. `"ME"` means "month end", and `.last()` keeps the last value in each month.
- `groupby` splits the rows into groups and summarises each one. Here the groups are the days of the week (`dayofweek` is 0 for Monday up to 4 for Friday), so `by_weekday` has five numbers: the average return on Mondays, on Tuesdays, and so on.

## Missing data

Real data has holidays, trading **halts** (when an exchange pauses trading in a stock) and **bad ticks** (wrong prices from data errors). Three tools help:
- `isna().sum()` counts the missing values in each column.
- `dropna()` removes rows with missing values.
- `ffill()` ("forward fill") copies the last known value forward into the gaps. That's fine for prices, since the price didn't change while nothing traded. It's dangerous for returns: copying yesterday's return invents a move that never happened. A day with no trading had a return of 0.

Always look at your data before you compute with it.

:::reveal Going deeper: when the data itself lies
Even complete, clean-looking data can mislead a backtest:
- **Survivorship bias.** A database listing only today's companies leaves out the ones that went bust or were taken over. A strategy tested on the survivors looks better than it would have been, because the losers were quietly removed.
- **Corporate actions.** In a 2-for-1 **stock split**, every share becomes two and the price halves overnight, but nobody loses money. Raw prices show a fake 50% crash. Use prices **adjusted** for splits and dividends when computing returns.
- **Point-in-time data.** Companies revise their reported figures, and data vendors fix errors after the fact. A backtest must use each number as it was known *on that date*, not today's corrected version, or it has look-ahead bias in disguise.

Professional research teams spend a large share of their time on exactly these problems.
:::

:::callout key Key takeaways
- A Series is a labelled column; a DataFrame is a table of Series sharing an index (usually dates).
- `pct_change()` and `np.log(df).diff()` give simple and log returns; `dropna()` removes the missing first row.
- pandas aligns on labels: a date missing from one side gives `NaN`.
- `rolling(N)` computes trailing-window statistics; `ewm` weights recent days more.
- Shift signals with `.shift(1)` to avoid look-ahead bias. `resample` changes frequency; `groupby` summarises by group.
:::

## Your turn

The starter code makes up some prices for you to test with. The line `100 * np.exp(np.cumsum(rng.normal(0, 0.01, 300)))` draws 300 random daily log returns of around 1%, adds them up into a running total with `cumsum`, and turns that into prices starting near 100 with `exp`.

First, a rolling volatility: daily returns, a rolling standard deviation, and the square-root-of-time rule.

:::exercise
id: pd-rolling-vol
title: Rolling volatility
--- prompt
Write `rolling_vol(prices, window=20)` that takes a pandas Series of prices and returns a Series of **annualised** rolling volatility of daily simple returns: compute returns with `pct_change()`, take a rolling standard deviation over `window` days, and multiply by $\sqrt{252}$.
--- starter
import numpy as np
import pandas as pd

def rolling_vol(prices, window=20):
    # your code here
    pass

rng = np.random.default_rng(1)
px = pd.Series(100 * np.exp(np.cumsum(rng.normal(0, 0.01, 300))),
               index=pd.bdate_range("2024-01-01", periods=300))
print(rolling_vol(px).tail())
--- solution
import numpy as np
import pandas as pd

def rolling_vol(prices, window=20):
    returns = prices.pct_change()
    return returns.rolling(window).std() * np.sqrt(252)

rng = np.random.default_rng(1)
px = pd.Series(100 * np.exp(np.cumsum(rng.normal(0, 0.01, 300))),
               index=pd.bdate_range("2024-01-01", periods=300))
print(rolling_vol(px).tail())
--- tests
import numpy as np
import pandas as pd
rng = np.random.default_rng(7)
p = pd.Series(50 * np.exp(np.cumsum(rng.normal(0, 0.02, 120))), index=pd.bdate_range("2023-01-02", periods=120))
v = rolling_vol(p, window=10)
assert isinstance(v, pd.Series), "Return a pandas Series"
assert len(v) == len(p), "Keep the same index as the input"
r = p.pct_change()
manual = r.iloc[-10:].std() * np.sqrt(252)
assert abs(v.iloc[-1] - manual) < 1e-10, "Last value should equal the annualised std of the last 10 returns"
assert v.iloc[:10].isna().all(), "The first values should be NaN until the window is full"
--- hint
Chain the steps: `prices.pct_change().rolling(window).std() * np.sqrt(252)`.
:::

Next, monthly returns from daily prices: resample to month-end, then compute the returns.

:::exercise
id: pd-monthly-returns
title: Monthly returns
--- prompt
Write `monthly_returns(prices)` that takes a daily price Series and returns **monthly simple returns** computed from month-end prices, with the first (undefined) month dropped. Use `resample("ME").last()`.
--- starter
import numpy as np
import pandas as pd

def monthly_returns(prices):
    # your code here
    pass

idx = pd.bdate_range("2024-01-01", "2024-06-28")
px = pd.Series(np.linspace(100, 125, len(idx)), index=idx)
print(monthly_returns(px))
--- solution
import numpy as np
import pandas as pd

def monthly_returns(prices):
    month_end = prices.resample("ME").last()
    return month_end.pct_change().dropna()

idx = pd.bdate_range("2024-01-01", "2024-06-28")
px = pd.Series(np.linspace(100, 125, len(idx)), index=idx)
print(monthly_returns(px))
--- tests
import numpy as np
import pandas as pd
idx = pd.bdate_range("2024-01-01", "2024-06-28")
px = pd.Series(np.linspace(100, 125, len(idx)), index=idx)
m = monthly_returns(px)
assert isinstance(m, pd.Series), "Return a pandas Series"
assert len(m) == 5, "Six months of data give five monthly returns"
jan = px[px.index.month == 1].iloc[-1]
feb = px[px.index.month == 2].iloc[-1]
assert abs(m.iloc[0] - (feb / jan - 1)) < 1e-12, "First value should be the February return"
assert not m.isna().any(), "Drop the undefined first month"
--- hint
`prices.resample("ME").last()` gives month-end prices; then `.pct_change().dropna()`.
:::

:::quiz
Q: Two Series with partially overlapping date indexes are added. What happens on dates present in only one of them?
- An error is raised
- The single available value is used
+ The result is NaN on those dates
H: pandas lines the two Series up by date before adding. On a date where one side has no value, what is \"a number plus a missing value\"?
E: pandas aligns on the index; where one side is missing, the result is `NaN` (unless you use `.add(..., fill_value=0)`).

Q: Your signal is computed from today's close and you trade at today's close. What simple fix removes the look-ahead?
+ Shift the signal by one day with `.shift(1)`
- Use `.dropna()`
- Use a longer rolling window
- Use log returns instead of simple returns
H: The fix is to make each day's position use the signal from the day *before*. Which method moves a series down by one row?
E: Shifting ensures today's position only uses information available before today's trade.

Q: Which method gives month-end values from a daily series?
- `df.rolling(21).last()`
+ `df.resample("ME").last()`
- `df.groupby("month").first()`
- `df.shift(21)`
H: You want to change the data's frequency from daily to monthly and keep the last value in each month. Which method exists to change frequency?
E: `resample` changes the frequency; `"ME"` means month end and `.last()` takes the final observation in each month.
:::
