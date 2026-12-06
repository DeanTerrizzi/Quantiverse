---
id: jumps-levy
title: Jumps & Lévy Processes
summary: Poisson jumps, the Merton and Kou models, Lévy processes and the Lévy–Khintchine formula, and why jumps steepen short-dated skew.
minutes: 42
xp: 95
tags: jumps, levy processes, merton, variance gamma, incomplete markets
added: 0.2.0
requires: vol-surface, girsanov
---

On 19 October 1987, the S&P 500 fell about 20% in a single day. Under Black–Scholes with 20% annual volatility, a typical day's move is about 1.26%, so that fall was about 18 standard deviations. Under a normal distribution, a move that size shouldn't happen once in the lifetime of the universe. Since that crash, index options have been priced with a permanent **skew**, and models have had to let prices **jump**.

This lesson builds jump models from the ground up: the Poisson process that times the jumps, Merton's and Kou's models, the general family of Lévy processes, and what jumps mean for hedging.

## Why diffusions are not enough

A **diffusion**, such as Brownian motion, moves continuously. Over a short time $\Delta t$ its typical move is $\sigma\sqrt{\Delta t}$, so it can't produce a 10% overnight gap without absurd volatility. Real returns over short horizons have **fat tails**: far more extreme moves than a normal distribution predicts, which shows up as high **kurtosis** ([Describing Data: Moments & Fat Tails](#/lesson/descriptive-stats)). Short-dated options are priced as if big gaps are possible. Stochastic volatility mostly shapes longer expiries, because volatility takes time to change. Jumps fill the gap at the short end.

## The Poisson process

A **Poisson process** $N_t$ counts events that arrive at random, independently of each other, at an average rate of $\lambda$ per unit of time. The chance of exactly $k$ events by time $t$ is

$$P(N_t = k) = e^{-\lambda t}\frac{(\lambda t)^k}{k!}$$

:::symbols
**In words:** with $\lambda t$ events expected, the chance of seeing exactly $k$ of them follows the Poisson distribution.
$\lambda$ — the **intensity**: the average number of events per unit of time
$k!$ — "$k$ factorial", $1 \times 2 \times \dots \times k$, with $0! = 1$
:::

For example, if crashes arrive at $\lambda = 0.5$ a year, one every two years on average, then the chances of no crash, one crash and two crashes over the next year are 60.7%, 30.3% and 7.6%. The waiting times between events are **exponential**, with mean $1/\lambda$: two years here.

A **compound Poisson process** $\sum_{i=1}^{N_t} Y_i$ adds a random jump $Y_i$ at each arrival, so it captures both *when* jumps happen and *how big* they are.

## Merton's jump-diffusion (1976)

Merton added lognormal jumps to [Geometric Brownian Motion](#/lesson/gbm). Under the pricing measure,

$$\begin{gathered} \frac{dS_t}{S_{t^-}} = (r - \lambda\bar\kappa)\,dt + \sigma\,dW_t + (J - 1)\,dN_t, \\ \ln J \sim N(\mu_J, \delta^2) \end{gathered}$$

:::symbols
**In words:** between jumps the stock follows GBM; whenever the Poisson clock ticks, the price is multiplied by a random factor $J$.
$S_{t^-}$ — the price just before time $t$, before any jump at $t$
$J$ — the jump factor: $J = 0.9$ means a 10% drop
$\mu_J, \delta$ — the mean and standard deviation of the log-jump $\ln J$
$\bar\kappa = \E[J - 1] = e^{\mu_J + \delta^2/2} - 1$ — the average percentage jump
$-\lambda\bar\kappa$ — the **compensator**: a drift correction that offsets the jumps' average effect
:::

The compensator keeps the discounted price a martingale, so the stock still grows at $r$ on average under $\Q$. For example, with $\lambda = 0.5$, $\mu_J = -0.15$ and $\delta = 0.1$, the average jump is $e^{-0.145} - 1 \approx -13.5\%$. Jumps cost the stock about $0.5 \times 13.5\% \approx 6.75\%$ a year on average, so between jumps it must drift at $r + 6.75\%$ to make up for them.

**Pricing.** Given that exactly $n$ jumps happen before expiry, $\ln S_T$ is normal, so the call is priced by Black–Scholes with adjusted inputs. Averaging over $n$ with Poisson weights gives a **Poisson-weighted sum of Black–Scholes prices**:

$$C = \sum_{n=0}^{\infty} e^{-\lambda' T}\frac{(\lambda' T)^n}{n!}\,\text{BS}\!\left(S, K, T, r_n, \sigma_n\right)$$

:::symbols
**In words:** each term is the Black–Scholes price in the world where exactly $n$ jumps happen, weighted by how likely that world is.
$\lambda' = \lambda(1 + \bar\kappa)$ — an adjusted jump rate, which absorbs the differences in discounting between the $n$-jump worlds
$\sigma_n^2 = \sigma^2 + n\delta^2/T$ — the variance once $n$ jumps' worth of variance is spread over the option's life
$r_n = r - \lambda\bar\kappa + n\ln(1 + \bar\kappa)/T$ — the rate that makes the $n$-jump world's average growth come out right
:::

The series converges fast. With the parameters above, $\lambda' \approx 0.43$ a year, and for a one-year option the first four terms carry 99.9% of the weight. Thirty to fifty terms are plenty in any case.

**Jumps make a skew.** Add those jumps to a diffusion with $\sigma = 15\%$ and $r = 3\%$, and three-month options have implied volatilities of 26.3% at strike 80, 21.6% at 90, 18.1% at 100, 16.8% at 110 and 16.3% at 120. The diffusion alone would give a flat 15%.

Now build the pricer yourself:

:::exercise
id: merton-call
title: Price a call under Merton jump-diffusion
--- prompt
Implement `merton_call(S, K, T, r, sigma, lam, mu_j, delta, n_terms=60)` using the Poisson-weighted sum of Black–Scholes prices above. A Black–Scholes helper `bs_call` is provided.
--- starter
from math import log, sqrt, exp, erf, factorial

def bs_call(S, K, T, r, sigma):
    N = lambda x: 0.5 * (1 + erf(x / sqrt(2)))
    d1 = (log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * sqrt(T))
    return S * N(d1) - K * exp(-r * T) * N(d1 - sigma * sqrt(T))

def merton_call(S, K, T, r, sigma, lam, mu_j, delta, n_terms=60):
    kbar = exp(mu_j + 0.5 * delta**2) - 1
    # sum the Poisson-weighted Black-Scholes prices
    pass

print(merton_call(100, 100, 1, 0.05, 0.2, 1.0, -0.1, 0.15))
--- solution
from math import log, sqrt, exp, erf, factorial

def bs_call(S, K, T, r, sigma):
    N = lambda x: 0.5 * (1 + erf(x / sqrt(2)))
    d1 = (log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * sqrt(T))
    return S * N(d1) - K * exp(-r * T) * N(d1 - sigma * sqrt(T))

def merton_call(S, K, T, r, sigma, lam, mu_j, delta, n_terms=60):
    kbar = exp(mu_j + 0.5 * delta**2) - 1
    lam2 = lam * (1 + kbar)
    total = 0.0
    for n in range(n_terms):
        sig_n = sqrt(sigma**2 + n * delta**2 / T)
        r_n = r - lam * kbar + n * log(1 + kbar) / T
        weight = exp(-lam2 * T) * (lam2 * T) ** n / factorial(n)
        total += weight * bs_call(S, K, T, r_n, sig_n)
    return total

print(merton_call(100, 100, 1, 0.05, 0.2, 1.0, -0.1, 0.15))
--- tests
p = merton_call(100, 100, 1, 0.05, 0.2, 1.0, -0.1, 0.15)
assert p is not None, "Return the price"
assert abs(p - 12.7613) < 2e-3, f"Expected about 12.7613, got {p}"
assert abs(merton_call(100, 100, 1, 0.05, 0.2, 0.0, -0.1, 0.15) - bs_call(100, 100, 1, 0.05, 0.2)) < 1e-10, "With no jumps you should recover Black-Scholes"
assert abs(merton_call(100, 90, 0.5, 0.03, 0.25, 0.5, -0.2, 0.1) - 14.7815) < 2e-3, "Check an in-the-money case"
--- hint
For each n: `sig_n = sqrt(sigma**2 + n*delta**2/T)`, `r_n = r - lam*kbar + n*log(1+kbar)/T`, weight `exp(-lam2*T)*(lam2*T)**n/factorial(n)` with `lam2 = lam*(1+kbar)`.
:::

## Kou's double-exponential model

Kou (2002) draws log-jumps from an **asymmetric double-exponential** distribution: up-jumps and down-jumps have their own probabilities and average sizes, so crashes can be larger than rallies. Exponential jumps are **memoryless**: when a jump carries the price across a barrier, the overshoot beyond it has the same exponential distribution wherever the jump started. That makes barrier and lookback options solvable in closed form ([Exotic Options](#/lesson/exotics)).

## Lévy processes

A **Lévy process** has **independent, stationary increments**: what happens over one period doesn't depend on the past, and the distribution of a change depends only on the length of the period, not on when it starts. Brownian motion, the Poisson process and combinations of the two are all Lévy processes.

A Lévy process is completely described by its **characteristic function** $\E[e^{iuX_t}] = e^{t\psi(u)}$, a transform of its distribution; $i$ is the imaginary unit, $\sqrt{-1}$. The **characteristic exponent** $\psi$ always has the same three-part form, given by the **Lévy–Khintchine formula**:

$$\psi(u) = i\gamma u - \tfrac12\sigma^2u^2 + \int_{\mathbb R}\left(e^{iux} - 1 - iux\,\mathbf 1_{|x| < 1}\right)\nu(dx)$$

:::symbols
**In words:** every Lévy process is a drift, plus a Brownian motion, plus jumps whose sizes and frequencies are described by $\nu$.
$\gamma$ — the drift
$\sigma$ — the volatility of the Brownian part
$\nu(dx)$ — the **Lévy measure**: how many jumps of size near $x$ happen per unit of time
$iux\,\mathbf 1_{|x| < 1}$ — a correction for small jumps, which keeps the integral finite when there are infinitely many of them
:::

For example, the jumps in the Merton example have a Lévy measure equal to 0.5 times the normal density with mean $-0.15$ and standard deviation $0.1$. Its total mass, 0.5, is the number of jumps per year.

When $\nu$ has finite total mass, jumps are rare, and the process is a compound Poisson process plus a diffusion. **Infinite-activity** models have infinitely many small jumps in any interval, like a constant fizz of tiny moves with occasional big ones:

- **Variance Gamma** (Madan, Carr and Chang): Brownian motion with drift, run on a **random clock** whose increments are gamma-distributed. Running a process on a random clock is called **subordination**: "business time" speeds up on busy days and slows down on quiet ones.
- **NIG** (normal inverse Gaussian) and **CGMY**: flexible tails, with good fits to return distributions.

The characteristic function is known in closed form for all of these, so options can be priced by **Fourier inversion** ([Fourier Pricing & the Heston Model](#/lesson/fourier-heston)).

## Skew term structure

Jumps produce a steep skew at short expiries. As expiry grows, many jumps average out (the central limit theorem again), and the jump-induced skew fades roughly like $1/T$. In the Merton example, two-year implied volatilities run from 20.3% at strike 80 to 18.6% at 120, a gap of under 2 points, against 10 points at three months.

Observed equity skews fade more slowly, roughly like $T^{-0.4}$. No single mechanism fits every expiry, which is why practitioners combine stochastic volatility with jumps (Bates, 1996), or reach for [Rough Volatility](#/lesson/rough-volatility).

## Hedging when prices jump

With jumps, a stock and a bond can no longer replicate an option. Delta hedging leaves **jump risk**: the gap happens before you can rebalance.

For example, suppose you sell a three-month put struck at 90 on a stock at 100 with 15% volatility, collect \$0.21, and hedge its delta of about $-0.06$ by shorting 0.06 shares. If the stock gaps straight to 80, the put is worth about \$9.53, a loss of \$9.32, while the hedge makes only $0.06 \times 20 \approx 1.23$ dollars. The net loss, about \$8.09, is almost 40 times the premium.

The market is **incomplete**: no-arbitrage alone can't pin down a single risk-neutral measure, and prices include a **jump risk premium** that investors demand for bearing crash risk. Traders hedge jumps with other options, such as out-of-the-money puts, rather than with the stock.

:::callout key Key idea
Jumps fix the short end of the smile. Stochastic volatility fixes the long end. Realistic equity models usually need both, plus a calibration that respects how each one shapes the surface.
:::

:::reveal Going deeper: Itô with jumps, the Lévy–Itô decomposition and clustering
- **Itô's lemma with jumps.** For $f(X_t)$, the usual drift and diffusion terms apply between jumps, plus the change $f(X_t) - f(X_{t^-})$ at each jump ([Itô's Lemma](#/lesson/itos-lemma)).
- **The Lévy–Itô decomposition.** Every Lévy process splits into a drift, an independent Brownian motion, a compound Poisson process of large jumps, and a martingale made of compensated small jumps: the three parts of the Lévy–Khintchine formula, path by path.
- **How wild are the jumps?** CGMY's parameter $Y$ grades this. With $Y < 0$ there are finitely many jumps; with $0 \le Y < 1$ infinitely many, but with finite total variation; with $1 \le Y < 2$ the paths have infinite variation and look more like a diffusion.
- **Choosing a measure.** In an incomplete market, one popular choice is the **Esscher transform**, which tilts the real-world distribution exponentially. In practice, jump parameters are calibrated to option prices, which reveal the market's own choice.
- **Clustering.** Crashes come in clusters: one big move raises the chance of another. **Hawkes processes**, whose intensity jumps up after each event and then decays, capture this, and they're also used to model order flow.
:::

:::callout key Key takeaways
- Diffusions can't produce big short-term gaps; jumps can, which explains fat tails and steep short-dated skews.
- A Poisson process with intensity $\lambda$ has $P(N_t = k) = e^{-\lambda t}(\lambda t)^k/k!$ and exponential waiting times; a compound Poisson process adds random jump sizes.
- Merton adds lognormal jumps with a compensator $-\lambda\bar\kappa$ that keeps the discounted price a martingale. Its call price is a Poisson-weighted sum of Black–Scholes prices.
- Lévy processes have independent, stationary increments. The Lévy–Khintchine formula describes them by a drift, a Brownian part and a Lévy measure; Variance Gamma, NIG and CGMY have infinitely many small jumps.
- Jump-induced skew fades like $1/T$, faster than observed skews. Jumps make markets incomplete, so delta hedging leaves gap risk, which is hedged with options.
:::

:::quiz
Q: Jumps arrive as a Poisson process with rate $\lambda = 2$ per year. What is the probability of no jump in the next six months?
= exp(-1) ~ 0.5%
H: A Poisson process with rate $\lambda$ has no jumps in time $t$ with probability $e^{-\lambda t}$. Here $t = 0.5$.
E: $P(N_{0.5} = 0) = e^{-2 \times 0.5} = e^{-1} \approx 0.368$.

Q: Why does Merton's model include the drift term $-\lambda\bar\kappa$?
+ It compensates the average jump so that the discounted price is a martingale
- It makes volatility constant
- It ensures prices stay positive
- It is a dividend yield
H: Jumps add to (or subtract from) the stock's average growth. Under the pricing measure the total expected growth must still be $r$. What does the $-\lambda\bar\kappa$ term cancel?
E: Without the compensator, expected growth would include the jumps and the risk-neutral drift would no longer be $r$.

Q: Log jump sizes are $N(-0.1, 0.1^2)$. What is the mean percentage jump $\bar\kappa = E[J] - 1$? (as a decimal)
= exp(-0.095) - 1 ~ 0.5%
H: If $\ln J \sim N(m, s^2)$ then $E[J] = e^{m + s^2/2}$. Here $m = -0.1$ and $s^2 = 0.01$; subtract 1 at the end.
E: $\bar\kappa = e^{-0.1 + 0.005} - 1 = e^{-0.095} - 1 \approx -0.0906$.

Q: Which feature of the volatility surface do jumps explain best?
+ Steep skew at short maturities
- The long-run level of volatility
- Put–call parity
- Negative interest rates
H: Over a few days, diffusion moves are small. Which part of the surface needs large moves over short horizons, so short-dated out-of-the-money puts stay expensive?
E: Over short horizons diffusions cannot move far, but jumps can, so short-dated OTM puts become expensive.

Q: The Variance Gamma process can be built as…
+ Brownian motion with drift evaluated at a gamma-distributed random time
- A Poisson process with gamma-distributed rates
- Geometric Brownian motion with gamma volatility
- A GARCH model with gamma shocks
H: \"Subordination\" runs a process on a random clock. Variance Gamma takes a familiar process and evaluates it at a random time drawn from which distribution?
E: Subordinating Brownian motion with a gamma clock creates infinitely many small jumps.

Q: With jumps in the stock price, a delta-hedged option position is…
+ Still exposed to jump risk, because markets are incomplete
- Perfectly hedged
- Riskless if rebalanced daily
- Free of volatility risk
H: Delta hedging works by adjusting continuously as the price moves. Can you rebalance in the middle of a jump?
E: A gap happens before you can rebalance, so the stock alone cannot replicate the option.
:::
