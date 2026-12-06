---
id: event-studies
title: Event Studies & Abnormal Returns
summary: Measure how prices react to news, from earnings and index changes to announcements, using abnormal returns, CARs and honest statistics.
minutes: 34
xp: 75
tags: event studies, abnormal returns, earnings, market model, statistics
added: 0.2.0
requires: capm, hypothesis-testing
---

Did the earnings surprise move the stock? Does joining the S&P 500 raise a company's share price? Do prices drift up before mergers are announced? An **event study** answers questions like these. It's one of the most widely used tools in empirical finance, and a staple of research for event-driven trading.

The challenge is that a stock moves every day for many reasons. On the day a company announces its profits, the whole market may also be rising or falling. An event study separates the part of the move caused by the news from the part that would have happened anyway.

## The idea

A stock's return on any day mixes market-wide moves with company-specific news. To isolate an event's effect:

1. Model **normal returns**: what the stock would have done without the event.
2. Compute **abnormal returns** (AR): actual minus normal.
3. Add them up across an **event window**, the few days around the event, to get the **cumulative abnormal return** (CAR).
4. Average across many events and test whether the result is statistically different from zero.

Days are counted in **event time**: day 0 is the announcement, day −1 the trading day before, day +1 the day after, whatever the calendar dates.

## Normal returns: the market model

The usual model of normal returns is the regression from *CAPM, Beta & Alpha*, called here the **market model**. Estimate it over an **estimation window** that ends well before the event, say days −250 to −30:

$$R_{i,t} = \alpha_i + \beta_i R_{m,t} + \varepsilon_{i,t}$$

:::symbols
**In words:** on a normal day, the stock's return is a constant plus beta times the market's return, plus noise.
$R_{i,t}$ — the return of stock $i$ on day $t$
$R_{m,t}$ — the market's return on day $t$
$\alpha_i, \beta_i$ — the stock's intercept and beta, estimated from the estimation window
$\varepsilon_{i,t}$ — the day's unexplained part
:::

Then, in the **event window** (say days −1 to +1), measure how far each day's return departs from normal, and add those departures up:

$$AR_{i,t} = R_{i,t} - (\hat\alpha_i + \hat\beta_i R_{m,t}), \qquad CAR_i = \sum_{t = -1}^{+1} AR_{i,t}$$

:::symbols
**In words:** the abnormal return is the actual return minus what the market model predicted for that day; the CAR adds the abnormal returns across the event window.
$\hat\alpha_i, \hat\beta_i$ — the estimates from the estimation window (the hats mark estimates)
$AR_{i,t}$ — the abnormal return of stock $i$ on event day $t$
$CAR_i$ — its cumulative abnormal return over the window
:::

Keep the windows apart. If the event leaks into the estimation window, through rumours or a run-up in the price, it contaminates your idea of "normal". Alternatives to the market model include factor models, as in *Factor Models*, and comparing the stock with a portfolio of similar companies (matched on size and value, say).

:::callout example A worked example
A stock has $\hat\beta = 0.8$ and $\hat\alpha \approx 0$. On announcement day the market rises 2% and the stock rises only 0.5%. The normal return was $0.8 \times 2\% = 1.6\%$, so the abnormal return is $0.5\% - 1.6\% = -1.1\%$. The news was **bad**, even though the stock rose.
:::

If the abnormal returns over days −1, 0 and +1 are +0.3%, +1.1% and +0.4%, the CAR is $0.3\% + 1.1\% + 0.4\% = 1.8\%$. Including the day before catches leaks; including the day after catches slow reactions.

## From one event to many

One event is an anecdote; a thousand are evidence. Line up many events in event time and average their abnormal returns day by day, to get the average abnormal return $\overline{AR}_t$ and its cumulative version $\overline{CAR}$. Each event's noise partly cancels out in the average, just as in *Law of Large Numbers & the CLT*.

If the events are independent and each abnormal return has standard deviation $\sigma$, the t-statistic for day 0 is

$$t = \frac{\overline{AR}_0}{\sigma/\sqrt N}$$

:::symbols
**In words:** the average day-0 abnormal return, measured in standard errors.
$\overline{AR}_0$ — the average abnormal return on day 0 across the events
$\sigma$ — the standard deviation of a single event's abnormal return
$N$ — the number of events
:::

For example, with 400 events, $\sigma = 3\%$ and an average day-0 abnormal return of 0.4%, the standard error is $3\%/\sqrt{400} = 0.15\%$ and $t = 0.4/0.15 \approx 2.7$: significant at the usual 5% level, as in *Hypothesis Testing & p-Values*. For a CAR over $L$ days, the standard deviation of each event's CAR is $\sigma\sqrt L$ if the days are independent, so a 3-day CAR averaging 0.9% across the same events has $t = 0.9\%/(3\% \times \sqrt 3/20) \approx 3.5$.

Real data break the textbook assumptions, so practitioners adjust:

- **Event-induced variance:** volatility rises around events, so a plain t-test overstates significance. Standardise each abnormal return by its own volatility, as in the Patell (1976) and Boehmer–Musumeci–Poulsen (1991) tests.
- **Clustering:** events on the same day (all the banks reporting in one week) are correlated, so they aren't independent evidence. Use **calendar-time portfolios**, which hold all event stocks each day and test the portfolio's returns, or cluster standard errors by date.
- **Non-normality:** individual abnormal returns are fat-tailed. Use a **sign test** (do more events have positive than negative abnormal returns?) or a **rank test** as robustness checks.

## What event studies have found

- **Post-earnings-announcement drift (PEAD).** An **earnings surprise** is the gap between the profit a company reports and the **consensus**, the average of analysts' forecasts. Prices keep drifting in the direction of the surprise for weeks after the announcement (Ball & Brown, 1968; Bernard & Thomas, 1989). It's one of the most persistent anomalies, though it has weakened as more traders exploit it.
- **Index inclusion.** Stocks added to major indices jump on the announcement, because index funds must buy them, and part of the jump often reverses later. Trading desks forecast index changes precisely for this reason.
- **Mergers.** Targets jump on announcement, typically towards the offer price; acquirers' returns are often flat to negative. **Merger arbitrage** buys the target and earns the remaining spread between its price and the offer, if the deal completes. When deals fail the target falls sharply, so the payoff looks like selling insurance: small steady gains, occasional large losses.

## Pitfalls

- **Timing.** A firm that reports after the close on day $t$ is really a day $t+1$ event. Getting day 0 wrong spreads the effect across days and weakens it.
- **Look-ahead in surprises.** Measure the surprise against the consensus forecast *as it stood before* the announcement, not a later revision.
- **Confounding events.** If earnings come out on the same day as a CEO change, you can't tell which news moved the price.
- **Survivorship and selection.** Firms that delisted after bad news vanish from the sample unless you keep them, which makes the remaining results look too good.
- **Multiple testing.** Try 50 event windows and one or two will look significant by chance.

:::reveal Going deeper: long-horizon event studies
Short windows are reliable because a few days of normal returns are hard to get badly wrong. Over months or years, small errors in the model of normal returns compound, and results become fragile: Eugene Fama (1998) called this the **bad-model problem**.

- **CAR versus BHAR.** Long-horizon studies often use **buy-and-hold abnormal returns**: the compounded return of the stock minus that of a benchmark. BHARs match an investor's experience, but they're heavily skewed, so ordinary t-tests misbehave (Barber and Lyon, 1997).
- **Calendar-time portfolios.** Mitchell and Stafford (2000) recommend forming, each month, a portfolio of all firms that had the event recently, and regressing its returns on factor models. The intercept is the abnormal return, and the time-series standard errors automatically handle overlapping, correlated events.
- **Many famous long-run anomalies**, such as poor returns after share issues or mergers, shrink or vanish under these more careful methods.
:::

Now put the market model into code. The exercise fits alpha and beta on an estimation window and sums the abnormal returns over an event window.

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

:::callout key Key takeaways
- An event study compares actual returns with normal returns around an event; the difference is the abnormal return, and summing it over the event window gives the CAR.
- Estimate normal returns with the market model (or a factor model) on an estimation window that ends well before the event.
- A stock can fall on good news if the market fell more than its beta predicts, and rise on bad news.
- Average across many events in event time and test with $t = \overline{AR}/(\sigma/\sqrt N)$, adjusting for event-induced variance, clustering and fat tails.
- Classic findings: post-earnings-announcement drift, index-inclusion jumps and merger-target premia.
- Watch timing, look-ahead in surprises, confounding news, survivorship and multiple testing.
:::

:::quiz
Q: A stock has $\beta = 1.2$ and $\alpha = 0$. On event day the market falls 1% and the stock falls 0.2%. What is the abnormal return? (as a decimal)
= 0.01 ~ 1%
H: Abnormal return = actual return − expected return, where the expected return is $\alpha + \beta \times$ the market return.
E: $AR = -0.002 - 1.2 \times (-0.01) = +0.010$.

Q: Why should the estimation window end well before the event?
+ So the event's own effect does not contaminate the estimate of normal returns
- To make the regression faster
- Because betas change every day
- Regulations require it
H: You are estimating the stock's *normal* behaviour. What would happen to that estimate if rumours and leaks around the event were mixed into it?
E: Pre-event leakage (rumours, run-ups) would bias alpha and beta.

Q: 100 independent events each have abnormal-return volatility 2%, and the average day-0 AR is 0.5%. What is the t-statistic?
= 2.5
H: The average of 100 independent abnormal returns has standard error $\sigma/\sqrt{100}$. Then $t$ = average ÷ standard error.
E: The standard error is $0.02/\sqrt{100} = 0.002$, so $t = 0.005/0.002 = 2.5$.

Q: Post-earnings-announcement drift refers to…
+ Prices continuing to move in the direction of an earnings surprise for weeks afterwards
- Prices reversing immediately after earnings
- Volatility falling after earnings
- Analysts revising forecasts before announcements
H: \"Drift\" means a slow, continuing move. After a positive earnings surprise, which way do prices keep going?
E: PEAD is a classic underreaction anomaly (Ball & Brown 1968; Bernard & Thomas 1989).

Q: A company announces earnings at 4:30 pm, after the close on day $t$. Which day is event day 0?
+ Day $t+1$, the first session that can react
- Day $t$
- Day $t-1$
- It doesn't matter
H: The news comes out after the market has closed on day $t$. When is the first chance for the price to react?
E: Misaligned event days dilute the measured reaction.
:::
