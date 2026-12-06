---
id: optimal-execution
title: Optimal Execution & Market Impact
summary: Implementation shortfall, the square-root law, Almgren–Chriss trajectories, execution algorithms and transient impact.
minutes: 40
xp: 80
tags: execution, market impact, almgren-chriss
requires: informed-trading, mean-variance
---

A pension fund that decides to buy a million shares can't just press "buy". An order that size would sweep through every waiting sell order in the book, pushing the price up as it goes. Large orders move the market against themselves, and the movement is called **market impact**. **Execution** is the craft of trading big while giving away as little as possible: a problem worth billions of dollars a year to asset managers, and a core quant speciality.

The large order, called a **metaorder** or **parent order**, is cut into many small **child orders** sent over minutes, hours or days. That creates the central trade-off:

- **Trade fast**, and each child order pushes the price harder, so impact costs more.
- **Trade slowly**, and impact is cheaper, but the price can drift away while you wait. That's **timing risk**.

## Measuring cost: implementation shortfall

The standard measure of execution cost is **implementation shortfall** (Perold, 1988). It compares what you actually paid with the price when you decided to trade, the **arrival price**. For a buy order of $Q$ shares:

$$\text{IS} = \sum_i q_i\,(p_i - p_{\text{arrival}}) + \Big(Q - \sum_i q_i\Big)(p_{\text{end}} - p_{\text{arrival}})$$

:::symbols
**In words:** what you overpaid on the shares you bought, plus what you missed on the shares you never got.
$q_i, p_i$ — the size and price of each fill
$p_{\text{arrival}}$ — the price when the decision to trade was made
$Q$ — the number of shares you meant to buy
$p_{\text{end}}$ — the price when you stopped trading; the second term is the **opportunity cost** of the unfilled shares
:::

For a sell order, flip the signs. Shortfall captures the spread, impact and timing costs together, which is why it's the benchmark most investors care about.

For example, a fund decides to buy 20,000 shares when the price is 40.00. It buys 15,000 at an average of 40.05, then gives up as the price runs to 40.30. The shortfall is $15{,}000 \times 0.05 + 5{,}000 \times 0.30 = 750 + 1{,}500 = 2{,}250$ dollars. That's about 28 basis points of the 800,000 dollars it meant to invest, and most of it came from the shares it didn't buy.

**Transaction cost analysis** (TCA) reports costs like these in basis points against several benchmarks, such as the arrival price, the day's closing price, and **VWAP**, the volume-weighted average price of all trading over the period.

## The square-root law

How much does a metaorder move the price? Across markets, decades and asset classes, the average impact of a metaorder of $Q$ shares is remarkably well described by

$$\Delta P \approx Y\,\sigma_{\text{daily}}\sqrt{\frac{Q}{V_{\text{daily}}}}$$

:::symbols
**In words:** impact is the stock's daily volatility, scaled by the square root of the order's share of a day's trading.
$\Delta P$ — the average price move caused by the metaorder, as a fraction of the price
$\sigma_{\text{daily}}$ — the stock's daily volatility
$Q, V_{\text{daily}}$ — the metaorder's size and the stock's typical daily volume, in shares
$Y$ — a constant of order 1, estimated from data
:::

Trading 1% of daily volume in a stock with 2% daily volatility costs roughly $2\% \times \sqrt{0.01} = 0.2\%$: 20 basis points. Impact is **concave**: doubling the order raises the cost per share by only a factor of $\sqrt 2$, although the total cost, impact times size, grows like $Q^{3/2}$.

Two things about the law are surprising. It barely depends on how the order is split or how long it takes, within reason. And it isn't linear, unlike the impact in Kyle's model ([Informed Trading: Kyle & Glosten–Milgrom](#/lesson/informed-trading)).

## The Almgren–Chriss model (2000)

Almgren and Chriss turned the fast-versus-slow trade-off into an optimisation. Sell $X$ shares over a period $[0, T]$, in $N$ slices of length $\tau = T/N$. Holdings $x_k$ fall from $X$ to 0, and the $k$-th trade sells $n_k = x_{k-1} - x_k$ shares. Three forces act:

- **Permanent impact:** each sale pushes the price down for good, by $\gamma$ per share sold.
- **Temporary impact:** trading $n_k$ shares in a slice of length $\tau$ gets a price worse by $\eta\,n_k/\tau$, which disappears afterwards. Faster trading costs more per share.
- **Volatility:** meanwhile the price wanders randomly, with volatility $\sigma$ in dollars per share.

Careful with the letters: here $\gamma$ is permanent impact and $\lambda$, below, is risk aversion, unlike in [Market Making & Avellaneda–Stoikov](#/lesson/market-making) and Kyle's model.

The cost of the whole sale has expectation and variance

$$\E[C] = \tfrac12\gamma X^2 + \frac{\eta}{\tau}\sum_k n_k^2, \qquad \Var[C] = \sigma^2\tau\sum_k x_k^2$$

:::symbols
**In words:** permanent impact costs the same whatever you do; temporary impact punishes big trades; and every share still unsold carries price risk.
$\tfrac12\gamma X^2$ — the permanent-impact cost, the same for any schedule
$\frac{\eta}{\tau}\sum_k n_k^2$ — the temporary-impact cost, quadratic in each slice's size, so it favours many equal small trades
$\sigma^2\tau\sum_k x_k^2$ — the variance from holding $x_k$ unsold shares during each slice, which favours selling early
:::

A trader with risk aversion $\lambda$ minimises $\E[C] + \lambda\Var[C]$. The solution is

$$x_k = X\,\frac{\sinh\big(\kappa(T - t_k)\big)}{\sinh(\kappa T)}, \qquad \kappa \approx \sqrt{\frac{\lambda\sigma^2}{\eta}}$$

:::symbols
**In words:** the shares left decay smoothly from $X$ to 0, faster when the urgency $\kappa$ is higher.
$t_k$ — the time of the $k$-th slice
$\kappa$ — the **urgency**: it grows with risk aversion and volatility, and falls as temporary impact gets more expensive
$\sinh$ — the hyperbolic sine, $\sinh(z) = \tfrac12(e^z - e^{-z})$
:::

- With $\lambda = 0$, $\kappa \to 0$ and the schedule becomes a straight line, **TWAP**: sell at a constant rate, which minimises expected cost.
- With large $\lambda$, the selling is **front-loaded** to cut exposure to price moves, at the price of more impact.

For example, with $\kappa T = 2$, the shares left halfway through are $X\sinh(1)/\sinh(2) \approx 0.32X$: 68% has already been sold, against 50% for TWAP.

Each value of $\lambda$ gives one schedule, with one expected cost and one variance. Varying $\lambda$ traces an **efficient frontier** of execution strategies, exactly like the Markowitz frontier of portfolios ([Mean–Variance & the Efficient Frontier](#/lesson/mean-variance)).

The lab below sells 1,000,000 shares over 5 days. At the starting settings, **Half sold after** shows about 0.9 days, and the **Expected impact cost** is about twice TWAP's, in exchange for a **Std. dev. of cost** a little over half of TWAP's. Drag **Risk aversion λ** all the way left: the schedule straightens into TWAP, with the lowest cost and the highest risk. Drag it right, and the selling becomes ever more front-loaded. Raise **Daily volatility (\$/share)**, and the same risk aversion demands faster selling; raise **Temporary impact η**, and it slows down again, because speed has become more expensive. Then switch to **Frontier** to see every choice of λ as a point on the efficient frontier.

:::widget execution
:::

## Execution algorithms in practice

Brokers offer standard algorithms, each a recipe for slicing a parent order:

- **TWAP** (time-weighted average price): equal slices over time.
- **VWAP** (volume-weighted average price): trade in proportion to the market's typical volume through the day, which is U-shaped, heaviest at the open and close. The aim is to match the day's VWAP.
- **POV**, or **participation**: trade a fixed fraction of market volume as it happens, such as 10%.
- **Implementation-shortfall algorithms:** Almgren–Chriss-style urgency, adapting to price and liquidity as the order progresses.
- **Liquidity-seeking algorithms:** probe dark pools and hidden orders to find large blocks.
- **Closing-auction orders:** many funds are measured against the closing price, and trade a large share of their volume in the exchange's closing auction.

Algorithms also choose *how* to trade each slice: passively, with limit orders that earn the spread but may not be filled, or aggressively, with market orders that pay the spread but are filled for certain. A **smart order router** decides which venues to send each child order to ([Limit Order Books & Microstructure](#/lesson/order-books)).

## Transient impact

Real impact partly **decays** after trading stops: the book refills, and the price drifts part of the way back. Obizhaeva and Wang (2013) modelled a limit order book that refills at a finite **resilience** rate. Their optimal strategy trades a block at the start, trades continuously in between, and trades another block at the end.

**Propagator models** (Bouchaud and others) generalise this: each trade's impact fades over time according to a decay kernel $G$, so the price is the sum of all past trades' fading impacts,

$$P_t = P_0 + \sum_{s < t} G(t - s)\,\varepsilon_s\,f(v_s) + \text{noise}$$

where $\varepsilon_s = \pm1$ is the sign of the trade at time $s$, $v_s$ its size, and $f$ a concave function. Because trade signs are strongly autocorrelated, with metaorders producing long runs of buys or sells, the kernel must decay slowly for prices to remain unpredictable.

:::reveal Going deeper: why a square root, no-manipulation conditions and adaptive schedules
- **Why a square root?** One explanation is **latent liquidity**: the supply and demand that traders would reveal if the price moved towards them grow roughly linearly with distance from the current price. Absorbing a metaorder of size $Q$ then needs a price move whose square is proportional to $Q$ (Tóth and co-authors, 2011).
- **No price manipulation.** An impact model must not let a trader make money by buying and then selling in a round trip. Huberman and Stanzl (2004) showed that permanent impact must then be linear in size. Gatheral (2010) worked out which combinations of impact function and decay kernel are consistent: exponential decay with nonlinear impact, for example, allows manipulation.
- **Adaptive schedules.** Almgren–Chriss schedules are fixed in advance. Allowing the schedule to react to prices improves the mean–variance frontier: Almgren and Lorenz (2007) showed that the optimal trader speeds up when the price moves in their favour, spending the windfall on lower risk.
- **Alpha decay.** If the reason for trading is a signal that fades over time, waiting costs expected profit as well as adding risk. The optimal schedule then front-loads even for a trader who ignores risk, balancing **alpha decay** against impact.
:::

:::callout key Key takeaways
- Large orders are split into child orders, trading off market impact (trading fast) against timing risk (trading slowly).
- Implementation shortfall measures the cost of the shares you bought against the arrival price, plus the opportunity cost of those you didn't.
- The square-root law: average impact $\approx Y\sigma_{\text{daily}}\sqrt{Q/V_{\text{daily}}}$, so impact per share grows with the square root of size.
- Almgren–Chriss minimises expected cost plus $\lambda$ times its variance, giving $x_k = X\sinh(\kappa(T - t_k))/\sinh(\kappa T)$: TWAP when $\lambda = 0$, front-loaded when risk aversion is high.
- In practice, TWAP, VWAP, participation and shortfall algorithms slice orders, routers choose venues, and impact partly decays after trading stops.
:::

:::quiz
Q: A stock has 1.5% daily volatility. You buy 4% of daily volume. Using the square-root law with $Y = 1$, what is the expected impact in basis points?
= 1.5*sqrt(0.04)*100 ~ 0.001
H: Square-root law: impact $\approx Y\,\sigma\sqrt{Q/V}$. Here $\sigma = 1.5\%$ and $Q/V = 0.04$. Convert to basis points at the end.
E: $1.5\% \times \sqrt{0.04} = 0.3\% = 30$ bp.

Q: If you quadruple the order size, how does the square-root-law impact per share change?
+ It doubles
- It quadruples
- It stays the same
- It halves
H: Impact grows like $\sqrt{Q}$. If $Q$ becomes $4Q$, what happens to $\sqrt{Q}$?
E: Impact scales with $\sqrt{Q}$: $\sqrt4 = 2$.

Q: In Almgren–Chriss, what is the optimal schedule for a risk-neutral trader ($\lambda = 0$)?
+ Trade at a constant rate (TWAP)
- Trade everything immediately
- Trade everything at the end
- Follow the VWAP curve
H: With no penalty for risk, only impact matters, and temporary impact cost is quadratic in trading speed. What schedule minimises a sum of squares?
E: Without risk aversion, minimising quadratic temporary impact means spreading trades evenly.

Q: Increasing risk aversion in Almgren–Chriss causes the trader to…
+ Sell faster early on, accepting higher impact to reduce price risk
- Sell more slowly
- Stop trading entirely
- Trade only at the close
H: A risk-averse trader worries about the price moving while the order is still unfinished. Does that make them trade faster or slower at the start?
E: Higher $\lambda$ raises urgency $\kappa$, front-loading the schedule.

Q: A buy order's arrival price is \$50.00; you fill 10,000 shares at an average of \$50.06. What is the implementation shortfall in dollars?
= 600 ~ 0.001
H: Implementation shortfall for a buy = shares × (average fill price − arrival price).
E: $10{,}000 \times (50.06 - 50.00) = 600$ dollars, i.e. 12 bp.
:::
