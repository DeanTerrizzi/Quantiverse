---
id: event-studies
title: Event Studies & Abnormal Returns
summary: Measure how prices react to news, from earnings and index changes to announcements, using abnormal returns, CARs and honest statistics.
minutes: 24
xp: 75
tags: event studies, abnormal returns, earnings, market model, statistics
added: 0.2.0
---

Did the earnings surprise move the stock? Does joining the S&P 500 raise a company's price? Do prices drift before mergers are announced? An **event study** answers questions like these. It is one of the most widely used tools in empirical finance, and a staple of event-driven trading research.

## The idea

A stock's return on any day mixes market-wide moves with company-specific news. To isolate an event's effect:

1. Model **normal returns**: what the stock would have done without the event.
2. Compute **abnormal returns** (AR): actual minus normal.
3. Add them up across an **event window** to get the cumulative abnormal return (CAR).
4. Average across many events and test whether the result is statistically different from zero.

## Normal returns: the market model

Estimate, over an **estimation window** that ends well before the event (say days −250 to −30),
$$R_{i,t} = \alpha_i + \beta_i R_{m,t} + \varepsilon_{i,t}.$$
Then, in the **event window** (say days −1 to +1),
$$AR_{i,t} = R_{i,t} - (\hat\alpha_i + \hat\beta_i R_{m,t}), \qquad CAR_i = \sum_{t = -1}^{+1} AR_{i,t}.$$
Keep the windows apart: if the event leaks into the estimation window, it contaminates your idea of "normal". Alternatives to the market model include factor models (Fama–French) and characteristic-matched portfolios.

:::callout example A worked example
A stock has $\hat\beta = 1.2$ and $\hat\alpha \approx 0$. On announcement day the market falls 1% and the stock falls only 0.2%. The normal return was $1.2 \times (-1\%) = -1.2\%$, so the abnormal return is $-0.2\% - (-1.2\%) = +1\%$. The news was **good**, even though the stock fell.
:::

## From one event to many

One event is anecdote; a thousand are evidence. Average the abnormal returns across $N$ events, aligned in **event time** (day 0 = announcement), to get the average abnormal return $\overline{AR}_t$ and its cumulative version $\overline{CAR}$. If the events are independent and each AR has standard deviation $\sigma$,
$$t = \frac{\overline{AR}_0}{\sigma/\sqrt N}.$$
With 100 events, $\sigma = 2\%$ and a mean day-0 AR of 0.5%, the t-stat is $0.005/(0.02/10) = 2.5$.

Real data break the textbook assumptions, so practitioners adjust:

- **Event-induced variance:** volatility rises around events. Standardise each AR by its own volatility (Patell; Boehmer–Musumeci–Poulsen tests).
- **Clustering:** events on the same day (all banks reporting in one week) are correlated. Use calendar-time portfolios, or cluster standard errors by date.
- **Non-normality:** use sign tests or rank tests as robustness checks.

## What event studies have found

- **Post-earnings-announcement drift (PEAD).** Prices keep drifting in the direction of an earnings surprise for weeks after the announcement (Ball & Brown, 1968; Bernard & Thomas, 1989). It is one of the most persistent anomalies, though it has weakened as more traders exploit it.
- **Index inclusion.** Stocks added to major indices jump on the announcement, as index funds must buy them, and part of the jump often reverses later. Trading desks forecast index changes precisely for this reason.
- **Mergers.** Targets jump on announcement; acquirers' returns are often flat to negative. **Merger arbitrage** trades the remaining spread between the target's price and the offer.

## Pitfalls

- **Timing.** A firm that reports after the close on day $t$ is really a day $t+1$ event. Getting day 0 wrong spreads the effect across days and weakens it.
- **Look-ahead in surprises.** Measure the surprise against the consensus forecast *as it stood before* the announcement, not a later revision.
- **Confounding events.** Earnings released on the same day as a CEO change.
- **Survivorship and selection.** Firms that delisted after bad news vanish from the sample unless you keep them.
- **Multiple testing.** Try 50 event windows and one will look significant by chance.

:::exercise
id: event-car
title: Market-model abnormal returns
--- prompt
Write `market_model_car(stock, market, est, evt)`. Here `stock` and `market` are arrays of daily returns, and `est` and `evt` are `(start, end)` index pairs using Python slice convention (end excluded). Fit $R_s = \alpha + \beta R_m$ by least squares on the estimation window, then return `(alpha, beta, car)`, where `car` is the sum of abnormal returns over the event window.
--- starter
import numpy as np

def market_model_car(stock, market, est, evt):
    stock, market = np.asarray(stock), np.asarray(market)
    # 1. fit alpha, beta on the estimation window (np.polyfit(x, y, 1) returns [slope, intercept])
    # 2. abnormal returns in the event window, then sum
    pass
--- solution
import numpy as np

def market_model_car(stock, market, est, evt):
    stock, market = np.asarray(stock), np.asarray(market)
    s, m = stock[est[0]:est[1]], market[est[0]:est[1]]
    beta, alpha = np.polyfit(m, s, 1)
    es, em = stock[evt[0]:evt[1]], market[evt[0]:evt[1]]
    ar = es - (alpha + beta * em)
    return alpha, beta, ar.sum()
--- tests
import numpy as np
rng = np.random.default_rng(0)
m = rng.normal(0, 0.01, 300)
s = 0.0005 + 1.3 * m
s[260] += 0.05
out = market_model_car(s, m, (0, 250), (255, 266))
assert out is not None, "Return (alpha, beta, car)"
a, b, car = out
assert abs(b - 1.3) < 1e-9 and abs(a - 0.0005) < 1e-9, "Without noise the fit should recover alpha and beta exactly"
assert abs(car - 0.05) < 1e-9, f"CAR should be the 5% jump, got {car}"
noisy = s + rng.normal(0, 0.004, 300)
_, b2, car2 = market_model_car(noisy, m, (0, 250), (255, 266))
assert abs(b2 - 1.3) < 0.1 and abs(car2 - 0.05) < 0.04, "With noise, estimates should be close"
--- hint
`beta, alpha = np.polyfit(m_est, s_est, 1)`, then `ar = s_evt - (alpha + beta * m_evt)` and return `ar.sum()` as the CAR.
:::

:::quiz
Q: A stock has $\beta = 1.2$ and $\alpha = 0$. On event day the market falls 1% and the stock falls 0.2%. What is the abnormal return? (as a decimal)
= 0.01 ~ 1%
E: $AR = -0.002 - 1.2 \times (-0.01) = +0.010$.

Q: Why should the estimation window end well before the event?
+ So the event's own effect does not contaminate the estimate of normal returns
- To make the regression faster
- Because betas change every day
- Regulations require it
E: Pre-event leakage (rumours, run-ups) would bias alpha and beta.

Q: 100 independent events each have abnormal-return volatility 2%, and the average day-0 AR is 0.5%. What is the t-statistic?
= 2.5
E: The standard error is $0.02/\sqrt{100} = 0.002$, so $t = 0.005/0.002 = 2.5$.

Q: Post-earnings-announcement drift refers to…
+ Prices continuing to move in the direction of an earnings surprise for weeks afterwards
- Prices reversing immediately after earnings
- Volatility falling after earnings
- Analysts revising forecasts before announcements
E: PEAD is a classic underreaction anomaly (Ball & Brown 1968; Bernard & Thomas 1989).

Q: A company announces earnings at 4:30 pm, after the close on day $t$. Which day is event day 0?
+ Day $t+1$, the first session that can react
- Day $t$
- Day $t-1$
- It doesn't matter
E: Misaligned event days dilute the measured reaction.
:::
