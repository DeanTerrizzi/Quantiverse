---
topic: markets
---

:::problem
id: mkt-usdjpy-forward
title: A USD/JPY Forward
difficulty: 2
tags: fx, interest parity, forwards
answer: 150*e^(-0.045)
tolerance: 0.05
source: Sell-side interview
added: 0.2.0
--- prompt
USD/JPY spot is 150.00 (yen per dollar). Dollar rates are 5% and yen rates 0.5%, both continuously compounded. What is the 1-year USD/JPY forward under covered interest parity? (2 decimals)
--- hint
$F = S e^{(r_{\text{quote}} - r_{\text{base}})T}$. The base currency here is USD.
--- solution
$F = 150\,e^{(0.005 - 0.05)} = 150\,e^{-0.045} \approx 143.40$. The higher-yielding dollar trades at a forward discount, about 660 yen pips below spot.
:::

:::problem
id: mkt-triangular-arb
title: Triangular Arbitrage
difficulty: 2
tags: fx, arbitrage, cross rates
answer: 1000000*(166/150/1.1 - 1)
tolerance: 1
source: Trading interview
added: 0.2.0
--- prompt
EUR/USD is 1.1000 and USD/JPY is 150.00, but a dealer quotes EUR/JPY at 166.00. Ignoring spreads, how many euros of riskless profit can you make starting with €1,000,000? (2 decimals)
--- hint
The fair cross is $1.10 \times 150 = 165$. The dealer pays too many yen per euro, so sell euros to that dealer.
--- solution
Sell €1,000,000 for ¥166,000,000 at the dealer. Convert to dollars at 150: \$1,106,666.67. Convert back to euros at 1.10: €1,006,060.61. Profit: **€6,060.61**, or $10^6(166/165 - 1)$.
:::

:::problem
id: mkt-roll-yield
title: Annualised Roll Yield
difficulty: 2
tags: futures, roll yield, contango
answer: 12*ln(70/72)
tolerance: 1%
source: Commodities interview
added: 0.2.0
--- prompt
The front-month crude contract trades at \$70 and the next month at \$72. What is the annualised roll yield $12 \ln(F_1/F_2)$ of rolling from the front into the second month? (as a decimal)
--- hint
Rolling sells the cheaper front contract and buys the dearer next one, so expect a negative number. Compute $\ln(70/72)$ and multiply by 12 to annualise.
--- solution
$12\ln(70/72) \approx -0.338$: a roll cost of about 34% a year if the curve keeps this steep contango.
:::

:::problem
id: mkt-contango-bleed
title: The Contango Bleed
difficulty: 2
tags: futures, contango, roll yield
answer: 1.01^(-12) - 1
tolerance: 1%
source: Commodities interview
added: 0.2.0
--- prompt
Spot oil stays exactly flat for a year. The curve keeps a constant shape: each contract is 1% more expensive than the one before it. Each month you buy the second contract and roll out of it a month later, when it has become the front contract. What is the position's total return over 12 months, ignoring collateral interest? (as a decimal)
--- hint
Each month you buy at $1.01^2 S$ and sell at $1.01 S$.
--- solution
Each month returns $1.01S/(1.01^2S) - 1 = 1/1.01 - 1$. Over 12 months: $1.01^{-12} - 1 \approx -0.113$. The position loses 11.3% while spot does not move at all, which is roughly what happened to oil futures funds in the 2009 and 2020 contangos.
:::

:::problem
id: mkt-straddle-implied
title: Implied Vol From a Straddle
difficulty: 2
tags: options, straddle, implied volatility
answer: 8/(0.8*200*sqrt(1/52))
tolerance: 2%
source: Trading interview
added: 0.2.0
--- prompt
A stock trades at \$200. A one-week at-the-money straddle costs \$8. Using the rule of thumb straddle $\approx 0.8\,\sigma S\sqrt T$, what annualised volatility is implied? (as a decimal)
--- hint
Rearrange the rule of thumb: $\sigma \approx \text{straddle}/(0.8\,S\sqrt{T})$.
--- hint
One week is $T = 1/52$ of a year.
--- solution
$\sigma \approx 8/(0.8 \times 200 \times \sqrt{1/52}) \approx 0.36$, so 36% implied vol. With an earnings release that week, that might be cheap.
:::

:::problem
id: mkt-var-swap-pnl
title: Variance Swap P&L
difficulty: 2
tags: variance swaps, volatility
answer: -190000
tolerance: 1
source: Derivatives interview
added: 0.2.0
--- prompt
You are long a variance swap with vega notional \$100,000 and a strike of 20 vol. Realised volatility comes in at 18. What is your P&L in dollars?
--- hint
Variance notional $= N_{\text{vega}}/(2K)$, and the payoff is $N_{\text{var}}(\sigma_r^2 - K^2)$ in vol points.
--- solution
$N_{\text{var}} = 100{,}000/40 = 2{,}500$, so the P&L is $2{,}500 \times (18^2 - 20^2) = 2{,}500 \times (-76) = -190{,}000$ dollars. The vega-notional shortcut, $100{,}000 \times (18 - 20) = -200{,}000$ dollars, is close. The exact payoff loses a little less on the downside (and gains more on the upside) because variance is convex in volatility.
:::

:::problem
id: mkt-implied-correlation
title: Implied Correlation, Two Stocks
difficulty: 3
tags: correlation, dispersion, volatility
answer: 0.0625/0.045 - 1
tolerance: 1%
source: Derivatives interview
added: 0.2.0
--- prompt
An index holds two stocks with weights 50/50. Each stock has 30% implied volatility and the index has 25%. What correlation is implied? (as a decimal)
--- hint
$\sigma_I^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\sigma_1\sigma_2\rho$.
--- solution
$0.0625 = 0.25(0.09) + 0.25(0.09) + 2(0.25)(0.09)\rho = 0.045(1 + \rho)$, so $\rho = 0.0625/0.045 - 1 \approx 0.389$.
:::

:::problem
id: mkt-funding-carry
title: Collecting Funding
difficulty: 1
tags: crypto, perpetual futures, funding
answer: 0.0003*3*30*1000000
tolerance: 1
source: Crypto trading interview
added: 0.2.0
--- prompt
You hold a \$1,000,000 short perpetual future, hedged with spot. Funding is constant at +0.03% every 8 hours, paid by longs to shorts. How much funding do you receive over 30 days, in dollars?
--- hint
Funding is paid every 8 hours, so 3 times a day: 90 payments in 30 days. Each payment is 0.03% of the position size.
--- solution
Three payments a day for 30 days: $0.0003 \times 90 \times 10^6 = 27{,}000$ dollars, about 33% annualised. That is attractive until funding flips, or a rally liquidates the short leg.
:::

:::problem
id: mkt-il-crash
title: Impermanent Loss in a Crash
difficulty: 2
tags: defi, amm, impermanent loss
answer: -0.2
tolerance: 0.001
source: Crypto trading interview
added: 0.2.0
--- prompt
You provide liquidity to a constant-product ETH/USDC pool. ETH then falls 75%, so its price is multiplied by $r = 0.25$. What is your impermanent loss relative to simply holding? (as a decimal; ignore fees)
--- hint
$\text{IL}(r) = 2\sqrt r/(1 + r) - 1$.
--- solution
$2\sqrt{0.25}/1.25 - 1 = 1/1.25 - 1 = -0.2$. The LP is 20% worse off than holding, on top of the fall in ETH itself.
:::

:::problem
id: mkt-cva-rule
title: CVA on the Back of an Envelope
difficulty: 2
tags: cva, counterparty risk, credit
answer: 2000000*0.01*5
tolerance: 1
source: Risk interview
added: 0.2.0
--- prompt
An uncollateralised 5-year swap has expected positive exposure (EPE) of \$2m. The counterparty's credit spread is 100bp. Using CVA ≈ EPE × spread × maturity and ignoring discounting, what is the CVA in dollars?
--- hint
Use the rule of thumb directly: CVA ≈ expected positive exposure × credit spread × maturity. Write 100bp as $0.01$.
--- solution
$2{,}000{,}000 \times 0.01 \times 5 = 100{,}000$ dollars. The spread already contains the loss given default, which is why recovery does not appear: spread ≈ hazard × (1 − R).
:::

:::problem
id: mkt-annualised-basis
title: Annualised Futures Basis
difficulty: 1
tags: futures, basis, crypto
answer: (61500/60000-1)*365/90
tolerance: 1%
source: Crypto trading interview
added: 0.2.0
--- prompt
Bitcoin trades at \$60,000 spot and the 90-day future at \$61,500. What is the annualised basis, using simple interest and a 365-day year? (as a decimal)
--- hint
Over 90 days the future is $61{,}500/60{,}000 - 1$ above spot. Scale that to a year by multiplying by $365/90$.
--- solution
$(61{,}500/60{,}000 - 1) \times 365/90 = 0.025 \times 4.056 \approx 0.101$. A cash-and-carry (long spot, short the future) locks in about 10% a year, less fees and margin costs.
:::

:::problem
id: mkt-parity-arbitrage
title: Which Parity Holds?
difficulty: 1
tags: fx, interest parity
source: Macro interview
added: 0.2.0
--- prompt
Which of these FX relationships is enforced by **arbitrage**, apart from small frictions?
--- choices
+ Covered interest parity
- Uncovered interest parity
- Purchasing power parity
- The carry trade
--- hint
An arbitrage is a set of trades you can do today that locks in a sure profit. Which relationship can be locked in today with a spot trade, two deposits and a forward, and which are only predictions about the future?
--- solution
Covered interest parity can be locked in with a spot trade, two deposits and a forward, so deviations are arbitrage (limited only by balance-sheet costs, the cross-currency basis). Uncovered interest parity and PPP are statements about *expected* or long-run movements, and the data reject UIP, which is why the carry trade earns a premium.
:::

:::problem
id: mkt-cds-upfront
title: Upfront on a High-Yield CDS
difficulty: 2
tags: credit, CDS
answer: -4.92
tolerance: 0.02
added: 0.5.0
--- prompt
A high-yield name's 5-year CDS has a par spread of 380bp and trades with the standard 500bp coupon. Its RPV01 is 4.1. What upfront does the protection **buyer** pay, as a percentage of notional? (Negative means the buyer receives.)
--- hint
Upfront ≈ (par spread − fixed coupon) × RPV01. Work in decimals: 380bp = 0.038 and 500bp = 0.05.
--- hint
A negative result means the coupon the buyer will pay is too high, so the buyer is compensated up front.
--- solution
$(0.038 - 0.05) \times 4.1 = -0.0492$: the buyer **receives 4.92%** upfront, because the coupon it will pay is above the fair spread.
:::

:::problem
id: mkt-credit-triangle-survival
title: From Spread to Survival
difficulty: 2
tags: credit, hazard rates
answer: exp(-0.25)
tolerance: 0.001
added: 0.5.0
--- prompt
A 5-year CDS trades at 300bp with an assumed recovery of 40%. Using the credit triangle and a flat hazard rate, what is the risk-neutral probability of surviving 5 years? (3 decimals)
--- hint
Credit triangle: hazard rate $\lambda \approx \text{spread}/(1 - R)$, which here is $0.03/0.6$.
--- hint
With a flat hazard rate, the chance of surviving $T$ years is $e^{-\lambda T}$.
--- solution
$\lambda \approx 0.03/0.6 = 5\%$, so $Q(5) = e^{-0.25} \approx$ **0.779**.
:::

:::problem
id: mkt-xccy-forward
title: An FX Forward from Two Curves
difficulty: 2
tags: FX, cross-currency, forwards
answer: 1.08*0.93/0.88
tolerance: 0.001
added: 0.5.0
--- prompt
Spot EUR/USD is 1.08 (dollars per euro). The 3-year discount factors are 0.88 for USD and 0.93 for euro cash flows collateralised in dollars. What is the 3-year forward? (3 decimals)
--- hint
No arbitrage: swapping dollars into euros today and investing them must match investing the dollars and locking in the forward. That gives $F = S \times P_{\text{EUR}}(0, T)/P_{\text{USD}}(0, T)$.
--- solution
$F = 1.08 \times 0.93 / 0.88 \approx$ **1.141**. The currency with lower interest rates (here the euro) trades at a forward premium.
:::

:::problem
id: mkt-xccy-basis
title: The Cross-Currency Basis
difficulty: 2
tags: FX, cross-currency, funding
added: 0.5.0
--- prompt
Why has the EUR/USD cross-currency basis stayed persistently negative since 2008, instead of being arbitraged away?
--- choices
+ Exploiting it uses bank balance sheet, which regulation made costly, while demand for synthetic dollar funding stays high
- Covered interest parity never held, even before 2008
- The basis is negative only because of FX transaction costs
- Central banks set the basis directly
--- hint
A price gap only disappears if someone can profit from closing it cheaply. Who would have to do the trade, and what did post-2008 rules make expensive for them?
--- solution
The arbitrage requires borrowing and lending on balance sheet. With leverage and capital constraints, especially binding at quarter-ends, banks charge for it, and the gap persists (Du, Tepper and Verdelhan, 2018).
:::

:::problem
id: mkt-sofr-futures
title: Reading a SOFR Futures Price
difficulty: 1
tags: rates, futures, SOFR
answer: 3.875
tolerance: 0.001
added: 0.5.0
--- prompt
A 3-month SOFR futures contract trades at 96.125. What compounded SOFR rate, in percent, does that imply for its reference quarter (before any convexity adjustment)?
--- hint
SOFR futures are quoted as 100 minus the rate.
--- solution
Price = 100 − rate, so the rate is $100 - 96.125 = $ **3.875%**.
:::
