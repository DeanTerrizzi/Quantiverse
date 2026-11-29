---
id: pandas
title: pandas for Market Data
summary: Series, DataFrames, time indexes, rolling windows and resampling — the daily tools of a quant researcher.
minutes: 25
xp: 70
tags: python, pandas, time series
---

If NumPy is the engine, **pandas** is the dashboard. It adds labels — dates, tickers — to arrays, and makes time-series operations (returns, rolling statistics, resampling, alignment) one-liners.

## Series and DataFrames

A `Series` is a labelled 1-D array; a `DataFrame` is a table of aligned Series sharing an index.

```python
import numpy as np
import pandas as pd

dates = pd.bdate_range("2024-01-01", periods=5)          # business days
px = pd.Series([100, 101.2, 100.7, 102.0, 103.5], index=dates, name="AAPL")
df = pd.DataFrame({"AAPL": px, "MSFT": px * 3.9 + np.arange(5)})
df.head()
```

Selecting: `df["AAPL"]` (a column), `df.loc["2024-01-03"]` (a row by label), `df.iloc[0]` (a row by position).

## Returns in one line

```python
rets = df.pct_change().dropna()          # simple returns
log_rets = np.log(df).diff().dropna()    # log returns
```

Operations **align on the index**: adding two Series with different dates matches them up and fills gaps with `NaN`. That alignment is pandas' superpower — and a source of silent bugs if you forget it.

## Rolling windows

Most quant signals are computed on trailing windows:

```python
vol_20d = rets["AAPL"].rolling(20).std() * np.sqrt(252)   # annualised rolling volatility
ma_50 = px.rolling(50).mean()                              # moving average
zscore = (px - px.rolling(60).mean()) / px.rolling(60).std()
```

`ewm` gives exponentially weighted versions, e.g. `rets.ewm(span=30).std()`.

:::callout warning Look-ahead bias lives here
A rolling statistic at date $t$ uses data up to and including $t$. If your strategy trades *at* the close of day $t$ using a signal computed *from* that close, you may be cheating. Shift signals with `.shift(1)` so today's position only uses yesterday's information.
:::

## Resampling and grouping

```python
monthly_px = px.resample("ME").last()              # month-end prices
monthly_ret = monthly_px.pct_change()
by_weekday = rets.groupby(rets.index.dayofweek).mean()   # average return by weekday
```

## Missing data

Real data has holidays, halted stocks and bad ticks. `dropna()` removes missing rows, `ffill()` carries the last value forward (fine for prices, dangerous for returns), and `isna().sum()` counts gaps. Always inspect before you compute.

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
E: pandas aligns on the index; where one side is missing, the result is `NaN` (unless you use `.add(..., fill_value=0)`).

Q: Your signal is computed from today's close and you trade at today's close. What simple fix removes the look-ahead?
+ Shift the signal by one day with `.shift(1)`
- Use `.dropna()`
- Use a longer rolling window
- Use log returns instead of simple returns
E: Shifting ensures today's position only uses information available before today's trade.

Q: Which method gives month-end values from a daily series?
- `df.rolling(21).last()`
+ `df.resample("ME").last()`
- `df.groupby("month").first()`
- `df.shift(21)`
E: `resample` changes the frequency; `"ME"` means month end and `.last()` takes the final observation in each month.
:::
