---
id: jumps-levy
title: Jumps & Lévy Processes
summary: Poisson jumps, the Merton and Kou models, Lévy processes and the Lévy–Khintchine formula, and why jumps steepen short-dated skew.
minutes: 30
xp: 95
tags: jumps, levy processes, merton, variance gamma, incomplete markets
added: 0.2.0
---

On 19 October 1987 the S&P 500 fell about 20% in a single day. Under Black–Scholes with 20% annual volatility, that is a move of more than 20 standard deviations, which should essentially never happen. Since that crash, index option prices have shown a permanent **skew**, and models have had to allow prices to **jump**.

## Why diffusions are not enough

A diffusion moves continuously, with typical moves over a short interval $\Delta t$ of size $\sigma\sqrt{\Delta t}$. Over one day it cannot produce a 10% gap without absurd volatility. Real returns at short horizons have **fat tails** (high kurtosis), and short-dated options are priced as if large gaps are possible. Stochastic volatility mostly affects longer maturities. Jumps fill the gap at the short end.

## The Poisson process

A Poisson process $N_t$ counts events arriving at rate $\lambda$:
$$P(N_t = k) = e^{-\lambda t}\frac{(\lambda t)^k}{k!}.$$
Waiting times between jumps are exponential with mean $1/\lambda$. A **compound Poisson process** $\sum_{i=1}^{N_t} Y_i$ adds a random jump size $Y_i$ at each arrival.

## Merton's jump-diffusion (1976)

Add lognormal jumps to geometric Brownian motion. Under the pricing measure,
$$\frac{dS_t}{S_{t^-}} = (r - \lambda\bar\kappa)\,dt + \sigma\,dW_t + (J - 1)\,dN_t, \qquad \ln J \sim N(\mu_J, \delta^2),$$
where $\bar\kappa = E[J - 1] = e^{\mu_J + \delta^2/2} - 1$ is the average percentage jump. The drift correction $-\lambda\bar\kappa$ **compensates** the jumps, keeping the discounted price a martingale.

Condition on the number of jumps $n$. Given $n$ jumps, $\ln S_T$ is normal, so the price is a **Poisson-weighted sum of Black–Scholes prices**:
$$C = \sum_{n=0}^{\infty} e^{-\lambda' T}\frac{(\lambda' T)^n}{n!}\,\text{BS}\!\left(S, K, T, r_n, \sigma_n\right),$$
with $\lambda' = \lambda(1 + \bar\kappa)$, $\sigma_n^2 = \sigma^2 + n\delta^2/T$ and $r_n = r - \lambda\bar\kappa + n\ln(1 + \bar\kappa)/T$. The series converges fast: 30 to 50 terms are plenty.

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

Kou (2002) draws log-jumps from an **asymmetric double-exponential** distribution: up-jumps and down-jumps have separate rates and sizes. Exponential jumps are memoryless, so barrier and lookback options get closed-form prices. The asymmetry captures the fact that crashes are larger than rallies.

## Lévy processes

A **Lévy process** has independent, stationary increments. Brownian motion, the Poisson process and their combinations are all examples. Everything about one is captured by its **characteristic exponent** $\psi$, with $E[e^{iuX_t}] = e^{t\psi(u)}$, given by the **Lévy–Khintchine formula**:
$$\psi(u) = i\gamma u - \tfrac12\sigma^2u^2 + \int_{\mathbb R}\left(e^{iux} - 1 - iux\,\mathbf 1_{|x| < 1}\right)\nu(dx).$$
The three pieces are a drift $\gamma$, a Brownian part $\sigma$ and the **Lévy measure** $\nu$, the intensity of jumps of each size. When $\nu$ has finite total mass, jumps are rare and the process is compound Poisson plus diffusion. **Infinite-activity** models, with infinitely many small jumps in any interval, include:

- **Variance Gamma** (Madan, Carr, Chang): Brownian motion with drift, run on a **gamma-distributed random clock**. Business time speeds up and slows down.
- **NIG** (normal inverse Gaussian) and **CGMY**: flexible tails, with good fits to return distributions.

The characteristic function is known in closed form for all of these, so options can be priced by **Fourier inversion**, the subject of the next lesson.

## Skew term structure

Jumps produce steep skew at short maturities. As maturity grows, many small jumps average out (the central limit theorem again), and the jump-induced skew decays roughly like $1/T$. Observed equity skews decay more slowly, roughly like $T^{-0.4}$. No single mechanism fits every maturity, which is why practitioners combine stochastic volatility with jumps (Bates, 1996), or reach for rough volatility.

## Hedging when prices jump

With jumps, a stock and a bond can no longer replicate an option. Delta hedging leaves **jump risk**: the gap move happens before you can rebalance. The market is **incomplete**, so there are many risk-neutral measures, and prices include a **jump risk premium** that investors demand. Traders hedge jumps with other options, such as OTM puts, rather than with the stock.

:::callout key Key idea
Jumps fix the short end of the smile. Stochastic volatility fixes the long end. Realistic equity models usually need both, plus a calibration that respects how each one shapes the surface.
:::

:::quiz
Q: Jumps arrive as a Poisson process with rate $\lambda = 2$ per year. What is the probability of no jump in the next six months?
= exp(-1) ~ 0.5%
E: $P(N_{0.5} = 0) = e^{-2 \times 0.5} = e^{-1} \approx 0.368$.

Q: Why does Merton's model include the drift term $-\lambda\bar\kappa$?
+ It compensates the average jump so that the discounted price is a martingale
- It makes volatility constant
- It ensures prices stay positive
- It is a dividend yield
E: Without the compensator, expected growth would include the jumps and the risk-neutral drift would no longer be $r$.

Q: Log jump sizes are $N(-0.1, 0.1^2)$. What is the mean percentage jump $\bar\kappa = E[J] - 1$? (as a decimal)
= exp(-0.095) - 1 ~ 0.5%
E: $\bar\kappa = e^{-0.1 + 0.005} - 1 = e^{-0.095} - 1 \approx -0.0906$.

Q: Which feature of the volatility surface do jumps explain best?
+ Steep skew at short maturities
- The long-run level of volatility
- Put–call parity
- Negative interest rates
E: Over short horizons diffusions cannot move far, but jumps can, so short-dated OTM puts become expensive.

Q: The Variance Gamma process can be built as…
+ Brownian motion with drift evaluated at a gamma-distributed random time
- A Poisson process with gamma-distributed rates
- Geometric Brownian motion with gamma volatility
- A GARCH model with gamma shocks
E: Subordinating Brownian motion with a gamma clock creates infinitely many small jumps.

Q: With jumps in the stock price, a delta-hedged option position is…
+ Still exposed to jump risk, because markets are incomplete
- Perfectly hedged
- Riskless if rebalanced daily
- Free of volatility risk
E: A gap happens before you can rebalance, so the stock alone cannot replicate the option.
:::
