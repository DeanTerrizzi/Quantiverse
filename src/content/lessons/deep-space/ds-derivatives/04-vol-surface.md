---
id: vol-surface
title: The Volatility Surface & Stochastic Volatility
summary: Smiles, skews and term structures; local volatility, Heston, SABR and jumps — the models that fix Black–Scholes.
minutes: 40
xp: 90
tags: volatility surface, heston, local volatility, sabr
requires: hedging-implied-vol, feynman-kac
---

Black–Scholes assumes a stock has one constant volatility. The market disagrees. An option's **implied volatility** is the volatility that makes the Black–Scholes formula match its market price ([Delta Hedging & Implied Volatility](#/lesson/hedging-implied-vol)), and it differs from strike to strike and from expiry to expiry on the same stock.

Plot implied volatility against strike and expiry, and you get a curved sheet: the **volatility surface**. Describing it, keeping it free of arbitrage, and building models that reproduce it are central problems of derivatives quant work.

## Shapes of the surface

Strikes are usually described by **moneyness**: how far the strike is from the current price, such as $K/S$, or $\ln(K/F)$ relative to the forward price $F$. The far-out strikes on either side are called the **wings**.

- **Skew:** in equity indices, implied volatility is much higher for low strikes. Out-of-the-money puts are expensive because crashes are sudden and large, and investors pay for protection. Index skews have been steep ever since the crash of October 1987.
- **Smile:** in FX and some single stocks, both wings are raised, because big moves are possible in either direction.
- **Term structure:** how implied volatility varies with expiry. Short-dated skews are steep and long-dated ones flatter. In calm markets, short-dated volatility usually sits below long-dated; after a shock, it spikes above it, and the term structure is said to be **inverted**.

The lab below opens on a three-month put struck at 90, 10% below the spot of 100, with a market price of \$1.20: read its **Implied volatility**, about 25%. Then set **Strike K** to 100 and the **Market price of the option** to \$3.00: the at-the-money implied volatility is about 17%. Same stock, same expiry, two volatilities. That gap is the skew.

:::widget implied-vol
{"K": 90, "price": 1.2, "type": "put"}
:::

## No-arbitrage constraints

Not every surface is possible. Two conditions rule out free money.

**No calendar arbitrage.** The **total implied variance** $w = \sigma^2T$, the variance of the log-price up to expiry implied by an option, must not fall as the expiry gets longer at the same moneyness. A longer option covers everything the shorter one does, and more. Implied volatility *can* fall with expiry, but not too fast. For example, a three-month volatility of 30% gives $w = 0.09 \times 0.25 = 0.0225$. A six-month volatility of 20% would give $w = 0.04 \times 0.5 = 0.02$, which is smaller, so it's an arbitrage. Any six-month volatility of at least 21.2% is fine.

**No butterfly arbitrage.** A **butterfly** buys one call at each of two outer strikes and sells two at the strike midway between. Its payoff is a tent shape that is never negative, so it must cost something. That means call prices must be **convex** in the strike: they must curve upwards. For example, calls at strikes 95, 100 and 105 priced 7.00, 4.60 and 2.00 give a butterfly price of $7.00 - 9.20 + 2.00 = -0.20$: you'd be paid 20 cents to own a payoff that can't lose.

Smooth formulas fitted to each expiry's smile, such as **SVI** ("stochastic volatility inspired"), are popular because conditions ruling out these arbitrages can be imposed on their parameters.

## Breeden–Litzenberger: densities from prices

Option prices reveal the probabilities the market uses for pricing. Differentiating call prices twice with respect to the strike recovers the **risk-neutral density** of the price at expiry (Breeden and Litzenberger, 1978):

$$\frac{\partial^2 C}{\partial K^2} = e^{-rT}\,q(K)$$

:::symbols
**In words:** how sharply call prices curve as the strike changes measures how likely the stock is to finish near that strike.
$\partial^2 C/\partial K^2$ — the second derivative of the call price with respect to the strike: its curvature
$q(K)$ — the risk-neutral probability density of $S_T$ at the level $K$
$e^{-rT}$ — the discount factor, because the payoff comes at expiry
:::

The butterfly explains why. A butterfly with wings $h$ either side of $K$ pays a tent of height $h$, so its price is about $e^{-rT}q(K)h^2$, and shrinking $h$ gives the formula. With calls at 95, 100 and 105 priced 7.00, 4.00 and 2.00, the butterfly costs 1.00, so (ignoring discounting) $q(100) \approx 1/25 = 0.04$: about a 20% chance of finishing within 2.5 of 100.

Applied to an equity skew, the recovered density has a fatter left tail than a lognormal: the market prices in more crash risk than Black–Scholes allows.

## Local volatility (Dupire, 1994)

The simplest way to fit the whole surface is to let volatility depend on where the price is and when: a deterministic function $\sigma_{\text{loc}}(S, t)$, called **local volatility**, with $dS = rS\,dt + \sigma_{\text{loc}}(S, t)\,S\,dW$. Dupire showed there's exactly **one** local volatility function that matches every vanilla price. Ignoring dividends,

$$\sigma_{\text{loc}}^2(K, T) = \frac{\partial_T C + rK\,\partial_K C}{\tfrac12 K^2\,\partial_{KK}C}$$

:::symbols
**In words:** local variance is how fast call prices grow with expiry, adjusted for interest, divided by how likely the stock is to be near the strike.
$\partial_T C$ — how much the call price rises as the expiry gets longer
$\partial_K C,\ \partial_{KK} C$ — the first and second derivatives of the call price with respect to the strike; the second is the density from Breeden–Litzenberger
:::

A helpful intuition: an implied volatility is roughly an average of the local volatilities along the paths between today's price and the strike. For short expiries, that makes the local volatility skew about twice as steep as the implied one.

Local volatility fits the surface perfectly by construction. Its flaw is its **dynamics**: how it predicts the surface will move. It predicts that future smiles will be much flatter than today's, and that when the spot falls the smile shifts the wrong way, towards higher strikes, the opposite of what markets do. Products that depend on future smiles, such as forward-start options and cliquets ([Exotic Options](#/lesson/exotics)), are mispriced. It's also fragile in practice: the formula divides by a second derivative of noisy prices, so it needs a smooth, arbitrage-free surface first.

## Stochastic volatility: Heston (1993)

A more realistic idea: volatility is itself random. In **Heston's model**, the variance follows its own mean-reverting process. Under the pricing measure,

$$\begin{gathered} dS_t = rS_t\,dt + \sqrt{v_t}\,S_t\,dW^1_t, \\ dv_t = \kappa(\theta - v_t)\,dt + \xi\sqrt{v_t}\,dW^2_t, \\ dW^1dW^2 = \rho\,dt \end{gathered}$$

:::symbols
**In words:** the stock moves with volatility $\sqrt{v}$, and the variance $v$ is pulled towards a long-run level while being shaken by its own noise, which is correlated with the stock's.
$v_t$ — the variance today; its square root is the volatility
$\kappa$ — the speed at which variance returns to its long-run level; the half-life of a gap is $\ln 2/\kappa$
$\theta$ — the long-run level of variance
$\xi$ — the volatility of variance ("vol of vol"); it creates the smile's **curvature**
$\rho$ — the correlation between the stock's and the variance's shocks. Negative $\rho$, typically around $-0.7$ for equities, creates the **skew**: when prices fall, volatility rises
:::

For example, $v_0 = 0.04$ (a volatility of 20%), $\theta = 0.05$, $\kappa = 2$, $\xi = 0.5$ and $\rho = -0.7$ describe a market whose volatility drifts up towards about 22%, closing half the gap in about four months, with a pronounced skew.

Heston has a semi-closed-form price through its characteristic function, which makes calibrating it to market prices fast ([Fourier Pricing & the Heston Model](#/lesson/fourier-heston)). Its weakness: it struggles to produce the steep skews of short-dated options, because over a few days volatility hasn't had time to move.

## SABR

In rates and FX, traders model each expiry's smile with **SABR** ("stochastic alpha, beta, rho"), which describes the forward price $F$ for that expiry:

$$dF = \alpha F^\beta\,dW^1, \qquad d\alpha = \nu\alpha\,dW^2, \qquad dW^1dW^2 = \rho\,dt$$

:::symbols
**In words:** the forward moves with a random volatility $\alpha$, and $\beta$ decides whether its moves are absolute or proportional.
$\alpha$ — the volatility level, itself random
$\beta$ — the "backbone": $\beta = 0$ gives normal (absolute) moves, $\beta = 1$ lognormal (percentage) moves
$\nu$ — the volatility of $\alpha$, which creates curvature
$\rho$ — the correlation between the forward and its volatility, which creates skew
:::

Hagan's approximate formula (2002) turns the parameters straight into implied volatilities, so traders use SABR to interpolate swaption and cap smiles ([Caps, Floors & Swaptions with Normal Vols](#/lesson/normal-vol-options)).

## Jumps

**Merton's jump-diffusion** (1976) adds occasional jumps to GBM. They arrive at random times, at an average rate of $\lambda$ a year, and their sizes are lognormal. Over a short horizon a diffusion can only move the price a little, in proportion to $\sqrt T$, but a jump can move it a lot. That's why jumps produce steep **short-dated** skews, complementing stochastic volatility's longer-dated effects. Models combining both, such as **Bates** (1996), fit equity surfaces well ([Jumps & Lévy Processes](#/lesson/jumps-levy)).

:::callout key Key idea
Fitting today's surface is necessary but not sufficient. Different models that match the same vanillas imply different **smile dynamics**, and exotic prices depend on those dynamics. Choosing a model is choosing a view on how the surface moves.
:::

:::reveal Going deeper: SVI, mimicking, stochastic local volatility and the Feller condition
- **SVI.** For one expiry, raw SVI (Gatheral, 2004) writes total variance as $w(k) = a + b\left(\rho(k - m) + \sqrt{(k - m)^2 + \sigma^2}\right)$, with $k = \ln(K/F)$; here $\sigma$ is a smoothing parameter, not a volatility. Its wings grow linearly in $k$, the fastest growth Lee's moment formula allows. Gatheral and Jacquier (2014) gave conditions on the parameters that rule out arbitrage.
- **Mimicking.** Gyöngy's theorem links the two families: Dupire's local variance equals the expected instantaneous variance given the price, $\sigma_{\text{loc}}^2(K, T) = \E^{\Q}[\sigma_T^2 \mid S_T = K]$. So a stochastic-volatility model and its "mimicking" local-volatility model price all vanillas identically, yet disagree on exotics.
- **Stochastic local volatility.** Desks often combine both, with volatility $L(S, t)\sqrt{v_t}$. The **leverage function** $L$ is chosen as $L^2 = \sigma_{\text{loc}}^2 / \E[v_t \mid S_t = S]$, so that vanillas are matched exactly while the dynamics stay stochastic.
- **The Feller condition.** Heston's variance stays strictly positive if $2\kappa\theta \ge \xi^2$. The example above has $2\kappa\theta = 0.2$ and $\xi^2 = 0.25$, so its variance can touch zero, which is common in fitted parameters and complicates simulation.
- **SABR's arbitrage.** Hagan's formula is an expansion, and for low strikes and long expiries it can imply a negative density. Arbitrage-free versions solve a PDE for the density instead (Hagan and co-authors, 2014).
:::

:::callout key Key takeaways
- Implied volatility varies by strike and expiry. Equity indices show a skew, FX a smile, and the term structure inverts after shocks.
- Total implied variance must not fall with expiry, and call prices must be convex in strike; otherwise there's an arbitrage.
- Breeden–Litzenberger: the second strike-derivative of call prices is the discounted risk-neutral density.
- Local volatility (Dupire) fits every vanilla exactly but predicts unrealistic smile dynamics. Heston makes variance random, with negative spot–vol correlation for the skew and vol of vol for the curvature.
- SABR interpolates rates and FX smiles; jumps explain steep short-dated skews. Models that fit the same vanillas can still disagree on exotics.
:::

:::quiz
Q: In the Heston model, what parameter mainly produces the equity skew?
+ A negative correlation $\rho$ between spot and variance
- A large mean-reversion speed $\kappa$
- The long-run variance $\theta$
- The interest rate
H: The equity skew means low strikes have higher implied vol: when prices fall, volatility tends to rise. Which Heston parameter links moves in spot to moves in variance?
E: When spot falls, variance tends to rise, fattening the left tail.

Q: What does Breeden–Litzenberger extract from option prices?
+ The risk-neutral probability density
- The real-world volatility
- The local volatility surface
- The equity risk premium
H: Breeden–Litzenberger differentiates call prices twice with respect to the strike. What is $\partial^2 C/\partial K^2$ (up to discounting) under the pricing measure?
E: $\partial^2C/\partial K^2 = e^{-rT}q(K)$.

Q: The main criticism of local-volatility models is that they…
- Cannot fit the current smile
+ Imply unrealistic dynamics of the smile as spot moves
- Have no closed-form calibration
- Allow negative prices
H: Local vol can fit today's surface exactly. The trouble shows up tomorrow: how does it predict the smile will move when spot moves, compared with what markets actually do?
E: Local vol matches today's surface exactly but predicts the smile shifts in ways inconsistent with markets.

Q: Total implied variance at 1 year is 0.04. Which 2-year total variance would indicate calendar arbitrage (at the same moneyness)?
+ 0.035
- 0.04
- 0.08
- 0.10
H: Total implied variance $\sigma^2 T$ cannot decrease as $T$ grows, because a longer option includes the shorter period. Which 2-year number is below the 1-year 0.04?
E: Total variance $\sigma^2T$ must be non-decreasing in $T$; 0.035 < 0.04 violates this.

Q: Which feature is jump-diffusion best at explaining?
+ Steep skews for short-dated options
- The long-run level of volatility
- Negative interest rates
- Put–call parity
H: Over a few days, a diffusion can only move a little, roughly in proportion to $\sqrt{T}$. What can jumps produce over short horizons that diffusions can't?
E: Over short horizons, diffusions can't produce large moves; jumps can, which steepens short-dated skews.
:::
