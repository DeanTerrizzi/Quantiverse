---
title: Glossary
---

<!--
One entry per "## Term". Optional lines straight after the heading:
  also:   other names, shown on the Glossary page and underlined in lessons
  forms:  other spellings to underline but not show (hedging, hedged…)
  nolink: yes  - don't underline the heading itself (it's too common a word); "also" and "forms" still are
  see:    the id of the lesson that teaches it (or several, comma-separated)
Then a plain-English definition of one to three sentences, written for someone meeting the idea for the first time.

Matching is automatic for plurals (s, es, y → ies), -ise/-ize and -our/-or spellings, -lled/-led,
accents (Itô/Ito), straight or curly apostrophes, and hyphen, en dash or space between words.
Phrases with two or more capital letters (VaR, CAPM, Black–Scholes) match case-sensitively; others ignore case.
Only the first mention of each term in a block of text is underlined, and never inside headings, links, code or maths.
Give every phrase to one entry only (a test checks); when a short word has several meanings, use nolink and list
the unambiguous phrases instead.
-->

## Asset
see: how-markets-work
Anything of value that can be owned and traded: a stock, a bond, a currency, a barrel of oil, a bitcoin.

## Stock
also: equity, share price
forms: stocks, equities
see: how-markets-work
A small slice of ownership in a company. Its price moves with what investors expect the company to earn in future, and many stocks also pay a share of profits as dividends.

## Bond
see: bonds-101
A loan you make to a government or company, packaged so it can be traded. The borrower pays you interest (coupons) on a schedule and returns the loan amount (the face value) at the end.

## Dividend
see: returns
A cash payment a company makes to its shareholders, usually from profits. Total return counts dividends as well as the change in price.

## Portfolio
see: mean-variance
The collection of investments someone holds together. Quants care about the portfolio as a whole: how its pieces move together decides its overall risk.

## Liquidity
also: liquid, illiquid
see: how-markets-work
How easily you can buy or sell something quickly without moving its price. A liquid market has many willing buyers and sellers and a narrow bid–ask spread.

## Bid and ask
also: bid, best bid, best ask, ask price, offer price
forms: bid price
nolink: yes
see: how-markets-work
The bid is the highest price someone is currently willing to pay; the ask (or offer) is the lowest price someone is willing to sell at. You buy at the ask and sell at the bid.

## Bid–ask spread
also: bid-ask spread, quoted spread
see: how-markets-work
The gap between the best ask and the best bid. It is the cost of trading straight away, and the income a market maker earns for being ready to trade with anyone.

## Order book
also: limit order book, LOB
see: how-markets-work
The exchange's live list of all waiting buy and sell limit orders, sorted by price. The top of the book is the best bid and the best ask.

## Limit order
see: how-markets-work
An order to buy or sell at a set price or better. If nobody will trade at that price yet, it waits in the order book until someone does or you cancel it.

## Market order
see: how-markets-work
An order to buy or sell immediately at the best prices currently available. It is certain to trade but not certain of the price, especially when it is large.

## Market maker
also: market making, liquidity provider
see: how-markets-work
A trader who continuously offers to both buy (bid) and sell (ask). They earn the spread between the two, and must manage the risk of being traded against by better-informed traders.

## Long and short positions
also: long position, short position, short selling, go long, go short, sell short
forms: short-selling, shorting, short sale, going long, going short
nolink: yes
see: how-markets-work
Being long means you own something and profit if its price rises. Being short means you have sold something you borrowed, to buy it back later, so you profit if its price falls.

## Leverage
also: levered, leveraged
see: kelly
Using borrowed money (or derivatives) to hold positions bigger than your own capital. It multiplies gains and losses alike: with 3× leverage, a 10% fall costs you 30%.

## Margin
also: margin call, initial margin, variation margin
nolink: yes
see: xva, forwards-futures
Cash or securities you must deposit with your broker or exchange as a safety buffer when you borrow or trade futures. If losses eat into it, you get a margin call to top it up.

## Hedge fund
see: firms
An investment firm that manages money for wealthy clients and institutions, free to use leverage, short selling and derivatives. Quant hedge funds trade with systematic, model-driven strategies.

## Proprietary trading firm
also: prop firm, prop trading, prop shop, proprietary trading
see: firms
A firm that trades only its own money rather than clients'. Many are market makers and high-frequency traders.

## Buy side and sell side
also: buy side, sell side
forms: buy-side, sell-side
nolink: yes
see: firms
The buy side invests money (hedge funds, asset managers, pension funds). The sell side makes markets, structures products and serves those investors (mainly investment banks).

## High-frequency trading
also: HFT
see: how-markets-work, how-quants-make-money
Trading by computer programs that react in microseconds and hold positions for seconds or less. Speed, market making and careful engineering are what make money here.

## Statistical arbitrage
also: stat arb
see: how-quants-make-money
Trading many small, statistically likely mispricings at once, such as two related stocks drifting apart. Each bet is uncertain, but across thousands of bets the edge shows up.

## Arbitrage
also: no-arbitrage, arbitrage-free
forms: no arbitrage
see: forwards-futures
A set of trades that locks in a profit with no risk and none of your own money. Real arbitrage disappears fast as traders grab it, so pricing models assume prices leave none: the no-arbitrage principle.

## P&L
also: PnL, profit and loss
see: returns, greeks
Profit and loss: how much money a trade, strategy or desk has made or lost over a period.

## Alpha
see: capm
Return beyond what a strategy's exposure to the market (and other known risk factors) explains. Alpha is the part that comes from skill or an edge, and it is what quant funds are paid for.

## Beta
see: capm
How strongly an investment moves with the market. A beta of 1.5 means it tends to rise or fall 1.5% when the market moves 1%.

## Exchange-traded fund
also: ETF
see: how-markets-work
A fund that holds a basket of assets, such as all the stocks in an index, and trades on an exchange like a single stock.

## Basis point
also: bps
see: bonds-101
One hundredth of a percent: 0.01%. Interest rates and spreads are quoted in basis points, so a rise from 4.00% to 4.25% is 25 basis points.

## Interest rate
see: time-value-of-money
The price of borrowing money, quoted as a percentage per year. Lenders want it because money now is worth more than the same money later.

## Compounding
also: compound interest
forms: compounded
see: time-value-of-money
Earning interest on your interest. At 10% a year, 100 grows to 110 after one year and 121 after two, because the second year's interest is paid on 110.

## Continuous compounding
also: continuously compounded
see: time-value-of-money
Compounding infinitely often. Money grows as $e^{rt}$, which makes the maths of returns and option pricing much tidier.

## Time value of money
see: time-value-of-money
The idea that money today is worth more than the same amount later, because today's money can be invested to earn interest in the meantime.

## Present value
also: PV
see: time-value-of-money
What a future payment is worth today: the amount you would need to invest now to end up with that payment. You find it by discounting.

## Discounting
also: discount factor, discount rate, discount curve
see: time-value-of-money
Turning a future amount into today's value by dividing by the growth it could have earned. At 5% a year, 105 in one year is worth $105/1.05 = 100$ today. Reinforcement learning borrows the idea: a discount factor below 1 makes rewards further in the future count for less.

## Net present value
also: NPV
see: time-value-of-money
The present value of everything a project or trade pays you, minus what it costs. A positive NPV means it is worth more than it costs.

## Annuity
see: time-value-of-money
A series of equal payments at regular intervals, such as loan repayments. In swaps, the annuity is the present value of receiving 1 per year on each payment date.

## Perpetuity
see: time-value-of-money
A stream of payments that goes on forever. A payment $C$ a year discounted at rate $r$ is worth $C/r$; if it grows at rate $g$ it is worth $C/(r - g)$.

## Simple return
see: returns
The percentage change in value: (new price − old price) / old price, plus any dividend.

## Log return
also: logarithmic return, continuously compounded return
see: returns
The natural log of the price ratio, $\ln(P_1/P_0)$. Log returns add up over time, which makes them convenient for statistics and models.

## Excess return
see: capm
Return above the risk-free rate: what an investment earned beyond what cash in the bank would have.

## Risk-free rate
also: risk-free interest rate
see: returns, risk-neutral-pricing
The return on an investment with (almost) no chance of loss, such as short-term government bills. It is the baseline every risky investment is compared with.

## Volatility
also: vol
see: risk-metrics
How much a price swings, measured as the standard deviation of its returns, usually per year. A stock with 20% volatility typically moves about 20% up or down over a year.

## Annualise
forms: annualised, annualized, annualize, annualising, annualizing
see: risk-metrics
Convert a daily or monthly figure into a yearly one. Average returns scale with time (× 252 trading days), while volatility scales with the square root of time (× $\sqrt{252}$).

## Sharpe ratio
see: risk-metrics
Average excess return divided by volatility: how much reward you earn for each unit of risk. Above 1 a year is good for a strategy; above 2 is excellent.

## Drawdown
also: maximum drawdown, max drawdown
see: risk-metrics
The fall from a portfolio's highest value to a later low, as a percentage. The maximum drawdown is the worst such fall: the pain an investor actually lives through.

## Maturity
see: bonds-101
The date when a bond or contract ends and makes its final payment. Time to maturity is how long is left.

## Coupon
see: bonds-101
A regular interest payment from a bond, quoted as a percentage of its face value. A 5% coupon on 100 face value pays 5 a year.

## Face value
also: par value, at par
forms: par
see: bonds-101
The amount a bond repays at maturity, often 100 or 1,000. A bond priced "at par" costs exactly its face value.

## Zero-coupon bond
also: zero-coupon, zero coupon bond
see: bonds-101
A bond that pays no coupons, only its face value at maturity, so it sells for less than that. Its price is a pure discount factor.

## Yield to maturity
also: YTM, bond yield
see: bonds-101
The single interest rate that makes the present value of a bond's payments equal its price. When bond prices fall, yields rise.

## Duration
also: Macaulay duration, modified duration
forms: bond duration
nolink: yes
see: bonds-101
How sensitive a bond's price is to interest rates. A modified duration of 7 means the price drops about 7% if yields rise 1 percentage point. Macaulay duration is the average time until you are paid.

## DV01
also: PV01, BPV
see: yield-curves
The change in a bond's or swap's value when yields move by one basis point. Traders use it to size hedges.

## Convexity
also: convex
see: yield-curves
In maths, a convex function curves upward like a bowl. For bonds, convexity measures how a bond's price curve bends as yields change: duration alone is a straight-line approximation, and convexity corrects it.

## Yield curve
also: term structure of interest rates
see: yield-curves
A chart of interest rates (yields) against maturity. It usually slopes upward, because lenders want more to lock money away for longer.

## Credit spread
see: bonds-101, credit-risk
The extra yield a risky borrower pays over a safe government bond of the same maturity, to compensate lenders for the chance of default.

## Default
also: default risk, probability of default, credit default
nolink: yes
see: credit-risk
When a borrower fails to make a payment it owes. Credit models estimate how likely default is and how much would be recovered.

## Risk premium
also: equity risk premium, volatility risk premium, variance risk premium
see: factor-models, capm
The extra return investors demand for holding something risky instead of something safe. The equity risk premium is how much more stocks are expected to earn than government bills.

## Systematic risk
also: market risk, undiversifiable risk, idiosyncratic risk, specific risk, idiosyncratic
see: capm
Systematic (market) risk hits everything at once, like a recession, so diversification cannot remove it. Idiosyncratic risk belongs to one company, such as a failed product, and largely cancels out across many holdings.

## Exposure
see: factor-models
How much you stand to gain or lose when some price or risk factor moves. A portfolio with 1.2 market exposure moves about 1.2% when the market moves 1%.

## Mark-to-market
also: marked to market, MTM
see: futures-curves, xva
Valuing a position at today's market price rather than what you paid for it. Futures and many trading books are marked to market every day.

## Stock index
also: market index, index fund, S&P 500, Nasdaq, FTSE 100
see: event-studies, backtesting
A number that tracks a basket of stocks, such as the 500 large US companies in the S&P 500. Index funds simply hold the basket.

## Benchmark
see: risk-metrics, numerical-verification
In investing, the index a portfolio's performance is measured against. In engineering, a benchmark is a timed test of how fast code runs.

## Equity curve
see: backtesting
A chart of a strategy's account value over time. Its slope shows returns and its dips show drawdowns.

## Earnings
also: earnings per share, EPS, earnings announcement, earnings announcements
see: event-studies
A company's profit over a period. Earnings announcements are scheduled events that often move a stock sharply.

## Book value
also: book-to-market, price-to-book, book equity
see: factor-models
A company's accounting net worth: assets minus liabilities. Comparing it with market value (book-to-market) is the classic measure of "value".

## Treasury
also: Treasuries, Treasury bill, Treasury bills, T-bill, Treasury bond, Treasury note, government bond
see: bonds-101
Debt issued by the US government: bills (up to a year), notes (2–10 years) and bonds (20–30 years). Treasuries are treated as close to risk-free and anchor all other interest rates.

## Central bank
also: Federal Reserve, ECB, Bank of England, monetary policy, policy rate, fed funds rate
see: yield-curves
The institution that sets a country's short-term interest rates and manages its money supply, such as the US Federal Reserve. Its rate decisions ripple through every bond, loan and currency.

## Inflation
see: factor-models
The rate at which prices in general rise, so that money buys less over time. Interest rates usually move with expected inflation.

## Repo
also: repurchase agreement, repo rate, reverse repo
see: sofr-curve
A short-term loan backed by bonds: one side sells bonds and agrees to buy them back later at a slightly higher price. The extra is the repo interest rate, and overnight Treasury repo rates are what SOFR measures.

## Commodity
also: commodities
see: futures-curves
A raw material traded in bulk, such as oil, gold, wheat or copper. Most commodity trading happens through futures.

## Clearing house
also: clearinghouse, central counterparty, CCP
see: forwards-futures
An organisation that steps between the two sides of every trade on an exchange, so each side's counterparty is the clearing house. It collects margin from everyone, which keeps one default from spreading.

## Broker
also: brokerage, prime broker
see: how-markets-work
A firm that sends orders to the market on clients' behalf and holds their accounts. Prime brokers also lend hedge funds cash and securities.

## Open interest
see: crypto-markets
The number of futures or option contracts currently outstanding (opened and not yet closed). Unlike volume, it measures how much risk is still held.

## Derivative
see: options-basics, calculus
In finance, a contract whose value depends on ("derives from") the price of something else, such as a stock, an interest rate or a commodity: options, futures and swaps are derivatives. In calculus, a derivative is the rate at which a function changes, the slope of its graph at a point.

## Underlying asset
also: underlying
see: options-basics
The asset a derivative's value depends on, such as the stock an option lets you buy. Often just called "the underlying".

## Forward contract
also: forwards, forward price
see: forwards-futures
An agreement to buy or sell something at a fixed price on a set future date. Nothing is paid up front; at the end the buyer gains if the market price is above the agreed price and loses if it is below.

## Futures contract
also: futures
see: forwards-futures
A standardised forward contract traded on an exchange. Gains and losses are settled every day through margin, which almost removes the risk that the other side fails to pay.

## Spot price
also: spot, spot market
see: futures-curves, forwards-futures
The price for buying or selling something for immediate delivery, as opposed to a forward or futures price agreed today for a later date. In pricing code, "spot" is the current price of the underlying.

## Option
see: options-basics
A contract that gives its owner the right, but not the obligation, to buy (a call) or sell (a put) something at a fixed price (the strike) on or before a set date (the expiry). The buyer pays for this right up front; the price is called the premium.

## Call option
also: long call, short call, call price, call payoff
see: options-basics
An option to buy the underlying at the strike price. It pays $\max(S_T - K, 0)$ at expiry, so it gains when the price rises above the strike.

## Put option
also: long put, short put, put price, put payoff
see: options-basics
An option to sell the underlying at the strike price. It pays $\max(K - S_T, 0)$ at expiry, so it gains when the price falls below the strike. Buying puts is a common way to insure a portfolio.

## Strike price
also: strike, exercise price
see: options-basics
The fixed price at which an option lets you buy (call) or sell (put) the underlying, usually written $K$.

## Expiry
also: expiration, expiration date, expiry date, time to expiry, time to expiration
see: options-basics
The date an option or futures contract ends. At expiry an option is either exercised or expires worthless.

## Premium
see: options-basics
The price paid to buy an option. More generally, an extra amount paid or earned for taking something on, as in a risk premium.

## Payoff
also: payoff function, payoff diagram
see: options-basics
What a derivative pays at the end, as a function of the underlying's price. A call's payoff is $\max(S_T - K, 0)$.

## Moneyness
also: in the money, at the money, out of the money, ITM, ATM, OTM
see: options-basics
Where the underlying's price sits relative to an option's strike. A call is in the money when the price is above the strike (exercising now would pay), at the money when they are about equal, and out of the money when the price is below.

## Intrinsic value
also: time value
see: options-basics
What an option would pay if exercised right now, such as $\max(S - K, 0)$ for a call. The rest of its price is time value: the worth of the chance that it pays more before expiry.

## Exercise
nolink: yes
also: early exercise, exercise boundary, optimal exercise, exercise date, exercise dates, exercise decision, exercised
see: options-basics, american-lsm
Using an option's right: buying (call) or selling (put) the underlying at the strike. European options can only be exercised at expiry, American options at any time before.

## European option
also: European-style, European call, European put
see: options-basics
An option that can only be exercised on its expiry date. Most pricing formulas, including Black–Scholes, are for European options.

## American option
also: American-style, American call, American put
see: american-lsm
An option that can be exercised at any time up to expiry. The extra flexibility makes it worth at least as much as the European version, and pricing it means finding the best moment to exercise.

## Bermudan option
also: Bermudan, Bermudan swaption
see: bermudan-lsmc
An option that can be exercised only on a set list of dates, between European (one date) and American (any time). Bermudan swaptions are among the most traded exotic interest-rate products.

## Put–call parity
see: put-call-parity
The exact link between European call and put prices with the same strike and expiry: $C - P = S - Ke^{-rT}$. If it fails, there is an arbitrage.

## Black–Scholes model
also: Black–Scholes, Black–Scholes formula, Black–Scholes equation, Black–Scholes–Merton, BSM
see: black-scholes-formula
The classic 1973 model for pricing options. It assumes the stock follows geometric Brownian motion with constant volatility and that you can hedge continuously, and gives a formula for the price of European options.

## Implied volatility
also: implied vol, IV
see: hedging-implied-vol
The volatility you must plug into Black–Scholes to reproduce an option's market price. It is how the market quotes options, and it shows how much movement traders expect.

## Realised volatility
also: realised vol, historical volatility
see: volatility-trading
The volatility a price actually showed over a past period, measured from its returns. Comparing it with implied volatility is the heart of volatility trading.

## Volatility smile
also: smile, volatility skew, vol smile, vol skew
see: vol-surface
The pattern where implied volatility differs across strikes instead of being flat as Black–Scholes assumes. For stock indices it slopes down (a skew): out-of-the-money puts cost more because traders pay up for crash protection.

## Volatility surface
also: vol surface, implied volatility surface
see: vol-surface
Implied volatility plotted across both strike and expiry. Traders and models need it to price anything consistently with the options already trading.

## Term structure
see: yield-curves, vol-surface
How a quantity changes with time to maturity: interest rates (the yield curve), implied volatility or futures prices, plotted against expiry.

## Greeks
also: the Greeks, option Greeks
see: greeks
The sensitivities of an option's price to the things that move it, each named after a Greek letter: delta (price), gamma (how delta changes), vega (volatility), theta (time) and rho (interest rates). Traders use them to measure and hedge risk.

## Delta
see: greeks
For an option, how much its price changes when the underlying moves by 1: a call with delta 0.6 gains about 0.60. Outside options, "delta" just means a change or difference, as in delta encoding.

## Gamma
see: greeks
How fast an option's delta changes as the underlying moves. Long-gamma positions gain from big moves in either direction; short-gamma positions lose. (The gamma function and gamma distribution in probability are unrelated uses of the name.)

## Vega
see: greeks
How much an option's price changes when implied volatility rises by one percentage point. Option buyers are long vega: they gain when volatility rises.

## Theta
see: greeks
How much an option's value changes as one day passes, all else equal. Bought options usually lose value over time, the price of their gamma. The letter θ is also a common symbol for a model's unknown parameters.

## Rho
see: greeks
How much an option's price changes when interest rates rise by one percentage point. The letter ρ also often stands for correlation.

## Delta hedging
also: delta hedge, delta-hedged, delta-neutral, dynamic hedging
see: hedging-implied-vol
Holding $-\Delta$ units of the underlying against an option so that small price moves cancel out. The hedge must be adjusted as delta changes, and the profit or loss from doing so depends on how volatile the price really turns out to be.

## Hedge
forms: hedging, hedged, hedger, hedgers
see: hedging-implied-vol
A position taken to offset the risk of another, such as selling futures against stock you own. A perfect hedge removes the risk, and with it the chance of profiting from that risk.

## Hedge ratio
also: minimum-variance hedge ratio, optimal hedge ratio
see: cointegration-pairs, forwards-futures
How many units of a hedging instrument to hold per unit of the position being hedged, chosen so their combined value moves as little as possible.

## Replication
also: replicating portfolio, replicating strategy, static replication, dynamic replication
see: binomial-model
Building a portfolio of simpler assets that pays exactly what a derivative pays in every scenario. By the no-arbitrage principle, the derivative must then cost the same as that portfolio.

## Risk-neutral pricing
also: risk-neutral, risk-neutral measure, risk-neutral probability, risk-neutral world, risk-neutral valuation
see: risk-neutral-pricing
Pricing a derivative as its expected payoff, discounted at the risk-free rate, using adjusted risk-neutral probabilities instead of real-world ones. The adjustment makes prices consistent with hedging and free of arbitrage, so investors' attitudes to risk drop out.

## Binomial tree
also: binomial model, binomial lattice, trinomial tree, Cox–Ross–Rubinstein, CRR, recombining tree
see: binomial-model
A model where the price moves up or down by set amounts in each small time step, forming a tree of possible paths. Working backwards from expiry through the tree prices options, including American ones.

## Monte Carlo simulation
also: Monte Carlo, Monte Carlo method
see: monte-carlo
Estimating a quantity by simulating thousands or millions of random scenarios and averaging the results. It prices complex derivatives and measures risk when no formula exists.

## Finite difference method
also: finite difference, finite-difference method, Crank–Nicolson, explicit scheme, implicit scheme
see: finite-differences
Solving a pricing equation (a PDE) on a grid of prices and times, replacing derivatives with differences between neighbouring grid points. Crank–Nicolson is the most common scheme.

## Partial differential equation
also: PDE
see: feynman-kac
An equation linking a function's rates of change in several variables, such as an option's value against both price and time. The Black–Scholes equation is the best-known one in finance.

## Exotic option
also: exotic, exotics, path-dependent
see: exotics
Any option with features beyond a plain call or put, such as a payoff that depends on the price path (barrier, Asian, lookback), on several assets, or on unusual exercise rights.

## Barrier option
also: knock-out, knock-in, up-and-out, down-and-out, up-and-in, down-and-in
see: exotics
An option that switches on (knock-in) or off (knock-out) if the underlying touches a set price level, the barrier. Barriers make options cheaper but harder to hedge near the barrier.

## Asian option
also: average-price option, average-rate option
see: exotics
An option whose payoff depends on the average price over a period rather than the final price. Averaging makes it cheaper and harder to manipulate.

## Digital option
also: binary option, cash-or-nothing
see: exotics
An option that pays a fixed amount if the underlying finishes above (or below) the strike, and nothing otherwise.

## Swap
also: interest rate swap, IRS, swap rate, par swap rate, fixed leg, floating leg
see: sofr-curve
A contract where two parties exchange streams of payments. In an interest rate swap one side pays a fixed rate and the other a floating rate (such as SOFR) on the same notional; the swap rate is the fixed rate that makes the deal worth zero at the start.

## Swaption
see: normal-vol-options
An option to enter an interest rate swap at a fixed rate on a future date. Swaptions are the main way to trade interest-rate volatility.

## Caps and floors
nolink: yes
also: caplet, floorlet, interest rate cap, interest rate floor
see: normal-vol-options
A cap pays out whenever a floating interest rate rises above a set level, protecting borrowers; a floor pays when it falls below one. Each single-period piece is a caplet or floorlet.

## Notional
also: notional amount, notional value, notional principal
see: sofr-curve
The reference amount used to calculate a contract's payments, such as 10 million in a swap. It is usually never exchanged itself.

## SOFR
also: Secured Overnight Financing Rate
see: sofr-curve
The Secured Overnight Financing Rate, the main US benchmark interest rate since LIBOR was retired. It is the rate on overnight loans backed by US Treasury bonds.

## LIBOR
also: London Interbank Offered Rate
see: sofr-curve
The London Interbank Offered Rate, for decades the benchmark rate for loans and swaps, set from banks' own estimates of their borrowing costs. After a manipulation scandal it was replaced by rates based on real transactions, such as SOFR.

## Overnight index swap
also: OIS
see: sofr-curve
A swap that exchanges a fixed rate for the compounded overnight rate (such as SOFR) over its life. OIS rates are the standard curve for discounting collateralised trades.

## Forward rate
also: instantaneous forward rate, forward rate agreement, FRA
see: yield-curves
An interest rate agreed today for borrowing over a future period, such as a one-year rate starting in two years. Forward rates follow from today's zero rates by no-arbitrage.

## Zero rate
also: zero curve, spot rate, zero-coupon rate, zero-coupon yield
see: yield-curves
The interest rate for a single payment at a future date with nothing paid in between: the yield of a zero-coupon bond. The zero curve plots these rates by maturity. (In currency markets, "spot rate" simply means today's exchange rate.)

## Day count convention
also: day count, Act/360, Act/365, 30/360, year fraction
see: sofr-curve
The rule for turning dates into the fraction of a year used in interest calculations. Act/360 counts actual days and divides by 360; using the wrong one changes every payment.

## Bootstrap
forms: bootstrapping, bootstrapped
see: yield-curves, estimation
Two different ideas share the name. Bootstrapping a yield curve means solving for rates one maturity at a time, each step using the ones already found. In statistics, the bootstrap measures uncertainty by recomputing an estimate on many random resamples of the data.

## Credit default swap
also: CDS
see: cds-bootstrap
Insurance against a borrower defaulting. The buyer pays a regular premium (the CDS spread); if the borrower defaults, the seller covers the loss.

## Hazard rate
also: default intensity
see: credit-risk
The probability per unit of time that a borrower defaults, given it has survived so far. Credit models usually back hazard rates out of CDS spreads.

## Recovery rate
also: loss given default, LGD
see: credit-risk
The fraction of what is owed that lenders get back after a default, often assumed to be about 40% for senior corporate bonds. Loss given default is one minus the recovery rate.

## Counterparty risk
also: counterparty credit risk, CCR, counterparty, counterparties
see: xva
The risk that the other side of a contract defaults before paying what it owes. It is why banks demand collateral and charge valuation adjustments such as CVA.

## XVA
also: CVA, DVA, FVA, KVA, MVA, credit valuation adjustment, valuation adjustment
see: xva
The family of adjustments banks add to a derivative's value for the real costs of trading it: CVA for the counterparty's default risk, DVA for the bank's own, FVA for funding, KVA for capital and MVA for initial margin.

## Collateral
forms: collateralised, collateralized
also: CSA, credit support annex
see: xva
Cash or securities pledged to cover what one party owes another, which the holder can keep if the other side defaults. Swap counterparties exchange collateral daily as the trade's value moves.

## Cross-currency swap
also: xccy, cross-currency basis, xccy basis
see: xccy-swaps
A swap that exchanges interest payments in two currencies, usually swapping the notionals at the start and end. The cross-currency basis is an extra spread on one leg, a sign of how hard it is to borrow one currency against another.

## Foreign exchange
also: FX, exchange rate, currency pair
see: fx-markets
The market for trading one currency for another. An exchange rate of EUR/USD 1.10 means one euro costs 1.10 US dollars.

## Covered interest parity
also: CIP, interest rate parity, uncovered interest parity, UIP
see: fx-markets
The no-arbitrage rule linking spot and forward exchange rates to the two currencies' interest rates: $F = S e^{(r_d - r_f)T}$. Uncovered interest parity is the much weaker claim that expected currency moves offset interest differences, and in practice it often fails.

## Short-rate model
also: short rate, Vasicek, Vasicek model, Hull–White, Hull–White model, CIR, Cox–Ingersoll–Ross
see: short-rate-models
A model of the instantaneous ("short") interest rate as a random process, from which the whole yield curve and bond prices follow. Vasicek, Hull–White and CIR are the classic examples.

## HJM framework
also: HJM, Heath–Jarrow–Morton
see: hjm-market-models
The Heath–Jarrow–Morton approach models the whole curve of forward rates at once. Its key result is that, to rule out arbitrage, the drift of the forward rates is fixed by their volatilities.

## LIBOR market model
also: LMM, BGM, SOFR market model
see: hjm-market-models
A model of the discrete forward rates that traders actually quote, each one lognormal under its own measure. It prices caps consistently with the market's Black formula and is widely used for exotic rates products.

## Normal volatility
also: normal vol, Bachelier model, Bachelier, basis-point volatility, bp vol
see: normal-vol-options
Volatility measured in absolute terms (basis points per year) rather than as a percentage of the level. Rates options are quoted this way, with the Bachelier model, because rates can be near zero or negative.

## SABR model
also: SABR
see: normal-vol-options
A stochastic volatility model widely used to fit the volatility smile of interest-rate options. Its parameters control the level, skew and curvature of the smile.

## Stochastic volatility
also: stochastic vol, stoch vol
see: vol-surface, fourier-heston
Models in which volatility is itself random rather than constant. They explain the volatility smile and how it changes over time; Heston and SABR are the best known.

## Heston model
also: Heston
see: fourier-heston
A stochastic volatility model in which variance is pulled back towards a long-run level and is correlated with the stock price. It is popular because European options have a fast, near-exact price via Fourier methods.

## Local volatility
also: local vol, Dupire, Dupire's formula
see: vol-surface
A model where volatility is a fixed function of price and time, chosen (with Dupire's formula) to match every vanilla option price exactly. It fits today's surface perfectly but predicts how the surface will move poorly.

## Jump diffusion
also: jump-diffusion model, Merton jump-diffusion, jump process
see: jumps-levy
A model where prices move smoothly most of the time but occasionally jump, capturing sudden crashes and news. Merton's model adds normally distributed jumps to geometric Brownian motion.

## Lévy process
also: variance gamma, CGMY, NIG, normal inverse Gaussian
see: jumps-levy
A broad family of random processes whose increments are independent and identically distributed and can include jumps of any size. Brownian motion and the Poisson process are the simplest examples.

## Rough volatility
also: rough vol, rough Bergomi, rBergomi
see: rough-volatility
Models in which volatility moves far more jaggedly than Brownian motion, with a Hurst exponent around 0.1. They match how volatility really behaves and the steep short-dated smile remarkably well.

## Hurst exponent
also: Hurst parameter, fractional Brownian motion, fBm
see: rough-volatility
A number between 0 and 1 describing how a series' moves relate over time. A value of 0.5 is a random walk, above 0.5 trends persist, and below 0.5 moves tend to reverse.

## Characteristic function
see: fourier-heston
The Fourier transform of a probability distribution, $\varphi(u) = \E[e^{iuX}]$. Many models have simple characteristic functions even when their densities are messy, which makes Fourier pricing fast.

## Fourier transform
also: FFT, fast Fourier transform, Carr–Madan, COS method, Fourier pricing, Fourier
see: fourier-heston
A way to rewrite a function as a sum of waves of different frequencies. In option pricing it turns a model's characteristic function into prices; the fast Fourier transform (FFT) does this for many strikes at once.

## Calibration
forms: calibrate, calibrated, calibrating
see: calibration-engines
Choosing a model's parameters so that its prices match the prices seen in the market. In machine learning it also means making predicted probabilities match how often things really happen.

## Variance swap
also: var swap, volatility swap
see: volatility-trading
A contract that pays the difference between the realised variance of returns over its life and a strike agreed at the start: a pure bet on volatility, which can be replicated with a strip of options.

## VIX
also: VIX index, volatility index
see: volatility-trading
An index of the 30-day volatility implied by S&P 500 option prices, often called the "fear gauge" because it jumps when markets fall.

## Contango and backwardation
nolink: yes
also: contango, backwardation, backwardated
see: futures-curves
A futures curve is in contango when later-dated contracts cost more than nearer ones, and in backwardation when they cost less. Which one applies drives the return from rolling futures positions.

## Futures curve
also: forward curve
see: futures-curves
The prices of futures contracts on the same asset plotted by expiry date. Its shape reflects storage costs, interest rates and expected supply and demand.

## Roll yield
also: roll return
see: futures-curves
The return from replacing an expiring futures contract with a later one. In backwardation rolling earns money; in contango it costs money.

## Carry
nolink: yes
also: carry trade, cost of carry, positive carry, negative carry
see: futures-curves
The return from holding a position if prices do not move: interest or dividends earned minus financing and storage costs. A carry trade borrows in a low-yielding currency or asset to hold a higher-yielding one.

## Convenience yield
see: futures-curves
The benefit of physically holding a commodity rather than a futures contract on it, such as keeping a factory running during a shortage. It explains why futures can trade below spot even though storage costs money.

## Basis
nolink: yes
also: futures basis, basis risk, basis trade
see: futures-curves
The gap between two closely related prices, most often spot minus futures. Basis risk is the danger that a hedge and the position it protects stop moving together.

## Random variable
see: random-variables
A quantity whose value is decided by chance, such as the result of a die roll or tomorrow's return. It comes with a probability distribution saying how likely each value is.

## Probability distribution
also: distribution
see: distributions
A description of all the values a random quantity can take and how likely each one is. Its shape tells you the typical value, the spread, and how often extremes happen.

## Probability density function
also: PDF, probability density, density function
see: distributions
For a continuous random variable, the curve whose area over any range gives the probability of landing in that range. The height itself is not a probability; only areas are.

## Cumulative distribution function
also: CDF, cumulative distribution
see: random-variables
The probability that a random variable comes out at or below a given value, $F(x) = \Prob(X \le x)$. It rises from 0 to 1.

## Expected value
also: expectation, EV, expected payoff
see: random-variables
The long-run average of a random quantity: each possible value times its probability, added up. A bet with positive expected value makes money on average over many repeats.

## Linearity of expectation
see: random-variables
The rule that the expected value of a sum is the sum of the expected values, $\E[X + Y] = \E[X] + \E[Y]$, even when $X$ and $Y$ are dependent. It cracks many interview puzzles.

## Variance
see: random-variables
The average squared distance of a random quantity from its mean: a measure of spread. Its square root is the standard deviation.

## Standard deviation
also: std, std dev, SD
see: descriptive-stats
The typical distance of values from their average: the square root of the variance, in the same units as the data. For returns, it is called volatility.

## Covariance
also: covariance matrix
see: random-variables
How two random quantities move together: positive if they tend to rise and fall together, negative if one tends to rise when the other falls. A covariance matrix lists it for every pair of assets in a portfolio.

## Correlation
forms: correlated, uncorrelated
also: correlation coefficient, Pearson correlation
see: random-variables
Covariance rescaled to lie between −1 and +1. +1 means two things move in perfect lockstep, 0 means no straight-line relationship, and −1 means they move exactly opposite.

## Normal distribution
also: Gaussian, Gaussian distribution, bell curve, standard normal, normally distributed
see: distributions
The symmetric bell-shaped distribution described by its mean and standard deviation. About 68% of values fall within one standard deviation of the mean and 95% within two.

## Log-normal distribution
also: log-normal, lognormal, log-normally, lognormally distributed
see: gbm
The distribution of a quantity whose logarithm is normally distributed. It is never negative and has a long right tail, which is why it is the textbook model for stock prices.

## Uniform distribution
also: uniformly distributed
see: distributions
A distribution where every value in a range is equally likely, like a fair die or a random number between 0 and 1.

## Binomial distribution
also: binomial
see: distributions
The number of successes in a fixed number of independent tries, each with the same chance of success, such as the number of heads in 10 coin flips.

## Poisson distribution
also: Poisson
see: distributions
The number of events in a fixed time when events happen independently at a steady average rate, such as trades arriving in a minute.

## Exponential distribution
also: exponentially distributed
see: distributions
The waiting time until the next event when events arrive at a steady rate. It is memoryless: having waited already does not make the event any more likely to come soon.

## Geometric distribution
also: geometric random variable
see: generating-functions
The number of tries until the first success, such as rolling a die until a six appears. On average it takes $1/p$ tries.

## Student's t-distribution
also: t-distribution, Student-t, Student's t
see: hypothesis-testing
A bell-shaped distribution with fatter tails than the normal. It describes test statistics computed from small samples and is a simple model for fat-tailed returns.

## Fat tails
also: fat-tailed, heavy tails, heavy-tailed, tail risk
see: distributions
Extreme outcomes happening far more often than a normal distribution predicts. Market returns are fat-tailed: crashes that "should" happen once in thousands of years happen every decade or so.

## Skewness
forms: skewed
also: negative skew, positive skew
see: descriptive-stats
How lopsided a distribution is. Negative skew means occasional large losses with frequent small gains, the profile of selling insurance or options.

## Kurtosis
also: excess kurtosis, leptokurtic
see: descriptive-stats
A measure of how heavy a distribution's tails are. The normal distribution has kurtosis 3 (excess kurtosis 0); daily stock returns are far higher.

## Moments
nolink: yes
also: first moment, second moment, higher moments, moment generating function, MGF
see: generating-functions
Summaries of a distribution: the mean (first moment), variance (second), skewness (third) and kurtosis (fourth). The moment generating function packs all of them into one function.

## Generating function
also: probability generating function, PGF
see: generating-functions
A function that encodes a whole sequence of probabilities as the coefficients of a power series. Multiplying generating functions corresponds to adding independent random variables, which makes many counting problems easy.

## Central limit theorem
also: CLT
see: lln-clt
The result that the average of many independent random quantities is approximately normally distributed, whatever their own distribution, with spread shrinking like $1/\sqrt{n}$.

## Law of large numbers
also: LLN
see: lln-clt
The result that the average of many independent repeats of a random experiment settles down to the expected value. It is why casinos, and Monte Carlo simulations, work.

## Independence
also: i.i.d., iid, IID, independent and identically distributed, statistically independent
see: conditional-probability
Two random events are independent if knowing one tells you nothing about the other. "i.i.d." samples are independent and all drawn from the same distribution, the assumption behind most basic statistics.

## Conditional probability
also: conditional expectation, conditioning
see: conditional-probability
The probability of something given that you know something else has happened, written $\Prob(A \mid B)$. A conditional expectation is the average outcome given what you know.

## Bayes' theorem
also: Bayes' rule, Bayes rule, Bayesian, Bayes
see: conditional-probability
The rule for updating a probability when new evidence arrives: $\Prob(A \mid B) = \Prob(B \mid A)\,\Prob(A)/\Prob(B)$. Bayesian methods treat unknown parameters as uncertain and update beliefs about them with data.

## Prior and posterior
nolink: yes
also: prior distribution, posterior, posterior distribution, prior belief
see: conditional-probability
In Bayesian statistics, the prior is what you believe before seeing the data, and the posterior is the updated belief after combining the prior with the data.

## Combinatorics
also: permutation, binomial coefficient, n choose k, counting principle
see: probability-counting
The mathematics of counting arrangements. A permutation is an ordering of items; "$n$ choose $k$", written $\binom{n}{k}$, counts the ways to pick $k$ items from $n$ when order does not matter.

## Indicator function
also: indicator variable, indicator random variable
see: random-variables
A random variable that equals 1 if an event happens and 0 if not. Its expected value is the event's probability, a trick that turns hard counting problems into easy sums.

## Stopping time
also: optional stopping, optional stopping theorem
see: random-walks-martingales
A random time whose arrival you can recognise when it happens without looking into the future, such as "the first time the price hits 100". The optional stopping theorem says a fair game stays fair even if you choose when to stop this way, within limits.

## Gambler's ruin
see: random-walks-martingales
The classic problem of a gambler betting until they either reach a target or go broke. It gives the probability of each outcome and shows why a small edge, or a big bankroll, matters so much.

## Estimator
also: unbiased estimator, point estimate
see: estimation
A rule for turning data into a guess of an unknown quantity, such as using the sample average to estimate the true mean. Good estimators are unbiased (right on average) and precise (vary little from sample to sample).

## Bias
forms: biased, unbiased
see: estimation
In statistics, how far an estimator's average answer sits from the true value (and a biased coin or die is simply one that is not fair). In machine learning, the error from a model too simple to capture the pattern; in a neural network, a bias is also the constant added inside each neuron.

## Standard error
see: estimation
The standard deviation of an estimate across hypothetical repeated samples: how uncertain the estimate is. The standard error of an average is $\sigma/\sqrt{n}$, so four times the data halves it.

## Confidence interval
also: confidence intervals
see: estimation
A range computed from data that would contain the true value in, say, 95% of repeated experiments. Wide intervals mean the data cannot pin the value down.

## Maximum likelihood estimation
also: MLE, maximum likelihood
see: estimation
Choosing the parameter values under which the observed data would have been most probable. It is the default way to fit statistical models such as GARCH.

## Likelihood
also: likelihood function, log-likelihood
see: conditional-probability, estimation
How probable the observed data are under a given model or parameter value, viewed as a function of the parameter. Estimation and model comparison both work by comparing likelihoods.

## Hypothesis test
also: hypothesis testing, statistical test, significance test, statistically significant, statistical significance, significance level, null hypothesis
see: hypothesis-testing
A procedure for asking whether data are consistent with a default assumption (the null hypothesis), such as "this strategy's true average return is zero". A result is statistically significant if data this extreme would be rare were the null true.

## p-value
also: p value
see: hypothesis-testing
The probability of seeing results at least as extreme as yours if the null hypothesis were true. A small p-value is evidence against the null, but it is not the probability that the null is true.

## t-statistic
also: t-stat, t-test, t statistic
see: hypothesis-testing
An estimate divided by its standard error: how many standard errors it sits from zero. A t-statistic above about 2 is the usual bar for significance, and researchers now ask for 3 or more in finance.

## Multiple testing
also: multiple comparisons, Bonferroni, false discovery rate, FDR, p-hacking, data snooping, data mining
see: backtest-overfitting
Testing many ideas and keeping the best. With enough tries, something always looks significant by luck, so the bar for each test has to rise with the number of tests.

## Linear regression
also: regression, OLS, ordinary least squares, least squares, regression coefficient
see: regression
Fitting a straight line (or plane) through data to explain one variable with others, by making the squared prediction errors as small as possible. The coefficients say how much the outcome changes per unit of each input.

## R-squared
also: R², coefficient of determination
see: regression
The fraction of the variation in an outcome that a regression explains, from 0 to 1. In return prediction, an R² of 1% can already be valuable.

## Residual
see: regression
The part of an observation a model fails to explain: actual value minus fitted value. Patterns left in the residuals mean the model has missed something.

## Autocorrelation
also: serial correlation, autocorrelated, ACF, autocorrelation function, PACF
see: arma
The correlation of a series with its own past values. Returns have little autocorrelation, but their size (volatility) has a lot.

## Time series
see: stationarity
A sequence of observations in time order, such as daily prices. Time-series methods account for the fact that each value depends on what came before.

## Stationarity
forms: stationary, non-stationary, nonstationary
also: unit root, ADF test, augmented Dickey–Fuller
see: stationarity
A series is stationary if its statistical behaviour (average, spread, correlations) does not change over time. Prices are not stationary but returns roughly are, which is why models work on returns.

## ARMA model
also: ARMA, ARIMA, AR(1), MA(1), autoregressive, autoregression
see: arma
A time-series model where each value depends on its own recent past (the AR part) and on recent random shocks (the MA part). AR(1) is the simplest: today is a fraction of yesterday plus noise.

## GARCH
also: GARCH(1,1), ARCH, EGARCH, GJR-GARCH
see: garch
A model in which today's volatility depends on yesterday's volatility and yesterday's surprise. It captures volatility clustering and is the workhorse for forecasting risk.

## Volatility clustering
see: garch, descriptive-stats
The tendency of large moves to follow large moves and calm to follow calm. Volatility is predictable even when the direction of returns is not.

## Cointegration
forms: cointegrated
also: Engle–Granger, Johansen test
see: cointegration-pairs
When two prices that each wander randomly have a combination that keeps returning to a stable level, such as two share classes of the same company. It is the basis of pairs trading.

## Pairs trading
also: pairs trade, pair trading
see: cointegration-pairs
Trading two related assets against each other: buying the one that has become cheap relative to the other and selling the rich one, betting the gap closes.

## Mean reversion
also: mean-reverting, mean revert, reverts to the mean
see: cointegration-pairs
The tendency of a quantity to drift back towards an average level after moving away from it. Volatility, interest rates and spreads between related assets tend to mean-revert.

## Moving average
also: moving averages, rolling mean, rolling average, exponential moving average, EWMA, EMA
see: pandas
An average over a sliding window of recent values, used to smooth noisy data. An exponentially weighted moving average (EWMA) gives recent values more weight.

## Random walk
see: random-walks-martingales
A path built by adding independent random steps, like a coin-flip walk. Prices behave roughly like random walks, so past moves say little about the next one.

## Martingale
also: supermartingale, submartingale
see: random-walks-martingales
A random process whose expected future value, given everything known now, equals its current value: a fair game. Under the risk-neutral measure, discounted prices are martingales.

## Markov chain
also: Markov property, Markov process, transition matrix, Markov
see: markov-chains
A random process where the next state depends only on the current state, not on how it got there. A transition matrix holds the probabilities of moving between states.

## Stochastic process
also: stochastic
see: random-walks-martingales
"Stochastic" means random. A stochastic process is a quantity that evolves randomly over time, such as a stock price or an interest rate.

## Brownian motion
also: Wiener process, standard Brownian motion
see: brownian-motion
The continuous-time random walk at the heart of financial models: a path that starts at 0, moves continuously, and whose changes over separate periods are independent and normally distributed with variance equal to the time elapsed.

## Geometric Brownian motion
also: GBM
see: gbm
A model where a price's percentage changes follow Brownian motion with a drift. It keeps prices positive and makes them log-normal; Black–Scholes assumes stocks follow it.

## Drift
see: gbm
In a random process, the average direction it moves over time; the random part on top is the diffusion. In machine learning and production systems, drift means data slowly changing away from what a model was built on.

## Diffusion
also: diffusion term, diffusion coefficient
see: sdes
The random, noise-driven part of a process's movement, as opposed to its drift. Processes driven by Brownian motion are called diffusions.

## Ornstein–Uhlenbeck process
also: OU process, Ornstein-Uhlenbeck
see: sdes
A mean-reverting random process: it is pulled back towards a long-run level at a rate proportional to how far away it is. It models interest rates, spreads and volatility.

## Poisson process
also: arrival rate
see: jumps-levy
A model of events arriving randomly at a steady average rate, with independent, exponentially distributed gaps between them. It models jumps, defaults and order arrivals.

## Stochastic calculus
also: Itô calculus, Ito calculus
see: brownian-motion, ito-integral
Calculus for random processes. Brownian paths are too jagged for ordinary calculus, so the rules change; Itô's lemma is the new chain rule.

## Stochastic differential equation
also: SDE
see: sdes
An equation describing how a quantity changes over a tiny time step as a drift term plus a random term, such as $\d S = \mu S\,\d t + \sigma S\,\d W$ for a stock price.

## Itô's lemma
also: Itô's formula, Itô lemma
see: itos-lemma
The chain rule of stochastic calculus. It tells you how a function of a random process moves, and has an extra second-derivative term that ordinary calculus lacks because Brownian motion is so jagged.

## Itô integral
also: stochastic integral
see: ito-integral
The integral of one process against the random increments of Brownian motion, $\int H_t\,\d W_t$. It represents the gains from trading a strategy $H$ in a randomly moving asset.

## Quadratic variation
see: ito-integral
The sum of squared changes of a process over a period, as the steps get smaller. For Brownian motion it equals the elapsed time, which is the source of the extra term in Itô's lemma.

## Girsanov's theorem
also: Girsanov, change of measure, measure change, Radon–Nikodym derivative
see: girsanov
The result that changing the probability measure changes a Brownian motion's drift but not its volatility. It is the mathematics behind switching from real-world to risk-neutral probabilities.

## Feynman–Kac formula
also: Feynman–Kac
see: feynman-kac
The bridge between expectations and partial differential equations: the expected discounted payoff of a diffusion solves a PDE. It is why options can be priced either by simulation or by solving an equation.

## Probability measure
also: real-world measure, physical measure, pricing measure, equivalent measure
see: girsanov
A consistent rule for assigning probabilities to events. Quant finance uses several on the same set of outcomes: the real-world measure for forecasting, and risk-neutral ones for pricing.

## Numéraire
see: girsanov
The asset used as the unit for measuring all other prices, such as a bank account or a bond. Each choice of numéraire comes with its own pricing measure, and a clever choice can make a pricing problem much simpler.

## Filtration
see: girsanov
The growing record of information available at each point in time. Saying a strategy is adapted to the filtration means it uses only what was known at the time, with no peeking at the future.

## Discretisation
also: Euler scheme, Euler–Maruyama, Milstein, time step
see: sdes, monte-carlo
Turning continuous time into small steps so a computer can simulate it. The Euler–Maruyama scheme advances an SDE by its drift times the step plus its volatility times a random normal draw.

## Matrix
forms: matrices
see: linear-algebra
A rectangular grid of numbers. Matrices let you handle many equations, assets or data points at once, for example a covariance matrix of all asset pairs.

## Vector
see: linear-algebra
A list of numbers, such as the weights of a portfolio or the returns of five stocks on one day. In C++, `std::vector` is a resizable array.

## Dot product
also: inner product
see: linear-algebra
Multiply two vectors entry by entry and add up the results. A portfolio's return is the dot product of its weights and the assets' returns.

## Matrix inverse
also: inverse matrix, invertible, singular matrix
see: linear-algebra
The matrix that undoes another, so that multiplying them gives the identity. Solving many models means inverting a matrix, and nearly singular matrices make the results unstable.

## Eigenvalue
also: eigenvector, eigendecomposition, spectral decomposition
see: linear-algebra
An eigenvector of a matrix is a direction the matrix only stretches, and its eigenvalue is the stretch factor. For a covariance matrix, eigenvectors are independent sources of risk and eigenvalues their variances.

## Principal component analysis
also: PCA, principal component
see: linear-algebra
A way to summarise many correlated variables with a few uncorrelated combinations that capture most of the variation. Three components (level, slope, curvature) explain most moves in a yield curve.

## Cholesky decomposition
also: Cholesky, Cholesky factorisation
see: linear-algebra-code
Writing a covariance matrix as $LL^\top$ with $L$ lower-triangular. Multiplying independent random draws by $L$ produces correlated ones, which is how simulations generate correlated asset returns.

## Linear algebra
see: linear-algebra
The mathematics of vectors and matrices. It underpins portfolio maths, regression, risk models and machine learning.

## Partial derivative
see: calculus
How a function of several variables changes when you move one of them and hold the others fixed. Option Greeks are partial derivatives of the price.

## Gradient
see: calculus, optimization
The vector of a function's partial derivatives. It points in the direction of steepest increase, so optimisers step against it to go downhill.

## Integral
see: calculus
The area under a curve, or the total accumulated from a rate of change. Expected values of continuous random variables are integrals.

## Taylor expansion
also: Taylor series, Taylor approximation, Taylor's theorem
see: calculus
Approximating a function near a point by a polynomial built from its derivatives there: $f(x + h) \approx f(x) + f'(x)h + \tfrac12 f''(x)h^2$. Delta and gamma are the first two terms of an option's Taylor expansion.

## Exponential function
also: Euler's number, exp
see: gbm, calculus
The function $e^x$, where $e \approx 2.718$. It describes continuous growth: money growing at rate $r$ for time $t$ becomes $e^{rt}$ times larger.

## Natural logarithm
also: natural log, logarithm, ln
see: calculus
The inverse of the exponential function: $\ln(e^x) = x$. It turns multiplication into addition, which is why log returns add up over time.

## Optimisation
also: optimiser
see: optimization
Finding the inputs that make something as large or as small as possible, such as the portfolio weights with the least risk for a target return.

## Convex optimisation
also: convex problem, convex function
see: optimization
Optimisation problems shaped like a bowl, where any local minimum is the global one. They can be solved reliably and fast, so practitioners try to phrase problems this way.

## Lagrange multiplier
also: Lagrangian
see: optimization
A tool for optimising with constraints, such as "weights must add to 1". Each constraint gets a multiplier that measures how much the best result would improve if the constraint were relaxed a little.

## Root finding
also: Newton's method, Newton–Raphson, bisection, Brent's method
see: calibration-engines
Numerical methods for solving $f(x) = 0$ when no formula exists, such as finding the volatility that matches an option price. Newton's method is fast when it works; bisection is slow but cannot fail.

## Interpolation
forms: interpolate, interpolated, interpolating
also: linear interpolation, cubic spline, spline, extrapolation
see: yield-curves
Estimating values between known data points, such as rates for maturities between quoted bonds. Extrapolation, estimating beyond the data, is much riskier.

## Convergence
forms: converge, converges, converged
also: rate of convergence, convergence rate
see: numerical-verification
A numerical method converges if its answer gets closer to the truth as you add steps, paths or grid points. The rate tells you how much more work buys how much more accuracy.

## Variance reduction
also: antithetic variates, control variate, importance sampling, quasi-Monte Carlo, Sobol, low-discrepancy
see: monte-carlo-engine
Tricks that make a Monte Carlo estimate more precise without more simulations, such as pairing each random path with its mirror image (antithetic variates).

## Random number generator
also: RNG, PRNG, pseudo-random, pseudorandom, Mersenne Twister, random seed
see: monte-carlo-engine, first-simulations
An algorithm that produces numbers that look random but are completely determined by a starting value, the seed. Fixing the seed makes a simulation reproducible.

## Diversification
forms: diversify, diversified, diversifying
see: mean-variance
Spreading money across many investments that do not move in lockstep, so their individual surprises partly cancel. It lowers risk without necessarily lowering expected return.

## Mean–variance optimisation
also: mean-variance, Markowitz, portfolio optimisation, MVO
see: mean-variance
Harry Markowitz's 1952 method for choosing portfolio weights: the highest expected return for each level of risk (variance). It is the starting point of modern portfolio theory.

## Efficient frontier
see: mean-variance
The set of portfolios with the highest expected return for each level of risk. Any portfolio below it could be improved for free.

## CAPM
also: capital asset pricing model
see: capm
The Capital Asset Pricing Model: an asset's expected excess return equals its beta times the market's expected excess return. Anything earned beyond that is alpha.

## Factor model
also: risk factor, factor exposure, factor loading, factor returns, Fama–French, factor investing
see: factor-models
A model that explains asset returns through a few common drivers (factors) such as the market, company size, value and momentum. Each asset's sensitivity to a factor is its loading or exposure.

## SMB and HML
nolink: yes
also: SMB, HML, small minus big, high minus low
see: factor-models
Two of the factors in the Fama–French model. SMB (small minus big) is the return of small companies minus large ones; HML (high minus low) is the return of cheap stocks, with a high book-to-market ratio, minus expensive ones.

## Momentum
see: factor-models
The tendency of assets that have risen recently to keep rising for a while, and fallers to keep falling. Momentum strategies bet on it. In machine learning, momentum is also a trick that speeds up gradient descent.

## Information ratio
see: fundamental-law
Average active return (return above a benchmark) divided by tracking error. It is the Sharpe ratio of a manager's bets relative to the benchmark.

## Information coefficient
also: IC
see: fundamental-law
The correlation between a signal's forecasts and the returns that followed: how skilful each prediction is. An IC of 0.05 sounds tiny but can be very profitable across many bets.

## Fundamental law of active management
also: fundamental law, breadth
see: fundamental-law
Grinold's rule of thumb that the information ratio is roughly skill times the square root of breadth: $IR \approx IC\sqrt{N}$, where $N$ is the number of independent bets a year. Many small edges beat one big one.

## Tracking error
see: fundamental-law
The volatility of a portfolio's return minus its benchmark's: how far it strays from the index it is measured against.

## Signal
also: trading signal, alpha signal, signal-to-noise
see: fundamental-law, how-quants-make-money
A number computed from data that predicts something useful, usually future returns, and drives trading decisions. Most of a quant researcher's job is finding signals and checking they are real.

## Value at Risk
also: VaR, value-at-risk
see: var-es
A loss level that should be exceeded only rarely: a one-day 99% VaR of 1 million means losses beyond 1 million are expected on about 1 day in 100. It says nothing about how bad those days are.

## Expected shortfall
also: ES, CVaR, conditional value at risk, expected tail loss
see: var-es
The average loss on the bad days beyond VaR. It describes how bad the tail is, which VaR ignores, and regulators now require it for banks.

## Stress test
also: stress testing, scenario analysis
see: credit-risk, var-es
Revaluing a portfolio under extreme but plausible scenarios, such as a 2008-style crash or a sudden rate jump, to see what it would lose.

## Kelly criterion
also: Kelly, Kelly betting, fractional Kelly, half-Kelly, Kelly fraction
see: kelly
The bet size that makes wealth grow fastest over the long run: for simple bets, edge divided by odds. Full Kelly is very volatile, so practitioners often bet half or less.

## Covariance shrinkage
also: shrinkage, Ledoit–Wolf, shrinkage estimator
see: covariance-shrinkage
Pulling a noisy estimated covariance matrix towards a simple target, such as equal correlations. A little bias buys a large reduction in noise, and portfolios built on it behave far better.

## Black–Litterman model
also: Black–Litterman
see: black-litterman-risk-parity
A way to blend the market's implied expected returns with an investor's own views, weighted by confidence. It produces sensible portfolios instead of the extreme ones raw mean–variance optimisation gives.

## Risk parity
also: equal risk contribution, ERC, inverse volatility
see: black-litterman-risk-parity
Building a portfolio so that each asset or asset class contributes the same amount of risk, rather than the same amount of money.

## Rebalancing
forms: rebalance, rebalanced, rebalances
see: fundamental-law, hedging-implied-vol
Trading a portfolio back to its target weights after prices have moved them. It costs trading fees, so how often to do it is a real decision.

## Transaction costs
also: transaction cost, trading costs, trading cost, TCA, transaction cost analysis
see: optimal-execution, backtesting
Everything it costs to trade: commissions, the bid–ask spread, and the price moving against you as you trade. Many strategies that look profitable before costs lose money after them.

## Slippage
see: how-markets-work, backtesting
The difference between the price you expected when you decided to trade and the price you actually got.

## Market impact
also: price impact, square-root law, square-root impact, temporary impact, permanent impact
see: optimal-execution
The price moving against you because of your own trading: buying pushes prices up. It grows with order size, roughly with the square root of the share of daily volume you trade.

## Turnover
see: backtesting
How much of a portfolio is traded over a period, for example 200% a year. High turnover means high transaction costs.

## Backtest
forms: backtesting, backtested, back-test
see: backtesting
Testing a trading strategy on historical data to see how it would have performed. A backtest is easy to fool, so most of the work is making it honest.

## Look-ahead bias
also: lookahead bias, look-ahead
see: backtesting
Letting a backtest use information that was not available at the time, such as trading at today's close on a signal computed from that same close. It makes strategies look far better than they could be.

## Survivorship bias
see: backtesting
Testing only on assets that still exist today, silently dropping the ones that went bankrupt or were delisted. It inflates backtested returns.

## In-sample and out-of-sample
nolink: yes
also: in-sample, out-of-sample, OOS, holdout, hold-out
see: backtesting
In-sample data are what a model or strategy was built and tuned on; out-of-sample data were kept aside and only used for the final test. Only out-of-sample performance is evidence the idea works.

## Walk-forward testing
also: walk-forward, walk-forward analysis
see: backtesting
Repeatedly fitting a strategy on a window of past data and testing it on the period just after, then rolling forward. It mimics how the strategy would actually have been run.

## Deflated Sharpe ratio
also: DSR, probabilistic Sharpe ratio, PSR
see: backtest-overfitting
A Sharpe ratio adjusted downward for how many strategies were tried before picking this one, and for fat tails and short history. It asks whether the best backtest is better than luck.

## Backtest overfitting
also: PBO, probability of backtest overfitting, CSCV
see: backtest-overfitting
Tuning a strategy until it fits the noise in historical data rather than a real effect. The more variations you try, the more likely the best one is overfit.

## Event study
also: abnormal return, cumulative abnormal return
see: event-studies
Measuring how prices react to a type of event, such as earnings announcements, by comparing returns around the event with what would normally be expected. The difference is the abnormal return.

## Machine learning
also: ML
see: ml-foundations
Algorithms that learn patterns from data instead of being given explicit rules. In finance the data are noisy and keep changing, so machine learning needs extra care.

## Supervised learning
also: unsupervised learning, supervised, unsupervised
see: ml-foundations
Supervised learning fits a model to examples with known answers (labels), such as past features and the returns that followed. Unsupervised learning finds structure, such as clusters, without any answers.

## Features and labels
nolink: yes
also: feature engineering, feature and label, features and labels, feature pipeline, feature matrix, input features, labelling, labelled data, training labels
see: ml-foundations
Features are the inputs a model uses to make a prediction, such as yesterday's return or a volatility estimate. The label is the answer it learns to predict, such as whether the price rose over the next week.

## Training set
also: training data, test set, validation set, train/test split, training and test sets
see: ml-foundations
The data a model learns from. A separate validation set is used to choose settings, and a test set, kept untouched until the end, measures how well it really works.

## Overfitting
forms: overfit, overfits, overfitted, over-fitting
also: underfitting, underfit
see: ml-foundations
When a model learns the noise in its training data instead of the real pattern, so it looks great on past data and fails on new data. Underfitting is the opposite: a model too simple to capture the pattern.

## Bias–variance trade-off
also: bias-variance tradeoff, bias–variance
see: ml-foundations
Simple models miss real patterns (high bias); flexible models chase noise (high variance). The best predictions come from a balance, tuned on data the model has not seen.

## Cross-validation
also: k-fold, k-fold cross-validation
see: ml-foundations
Estimating how well a model works on new data by repeatedly training on part of the data and testing on the rest, then averaging the results.

## Purged cross-validation
also: purging, purged k-fold, embargo, combinatorial purged cross-validation, CPCV
see: purged-cv
Cross-validation adapted for financial time series: training examples whose labels overlap the test period are removed (purged), and a gap (embargo) is left after it, so information cannot leak between the two.

## Data leakage
also: leakage, information leakage
see: financial-ml-pitfalls
When information from the test data, or from the future, sneaks into training. The model then looks far better than it will be in real trading.

## Regularisation
forms: regularised
also: ridge regression, lasso, ridge, L1 penalty, L2 penalty, weight decay, dropout, elastic net
see: ml-foundations
Penalising model complexity so a model cannot chase noise. Ridge shrinks all coefficients towards zero; lasso sets many exactly to zero.

## Hyperparameter
also: hyperparameter tuning
see: ml-foundations
A setting chosen before training rather than learned from the data, such as a tree's depth or the strength of regularisation. Hyperparameters are tuned on validation data.

## Loss function
also: training loss, cost function, objective function
see: ml-foundations
The quantity a learning algorithm or optimiser tries to make as small as possible, such as the average squared prediction error.

## Gradient descent
also: stochastic gradient descent, SGD, learning rate
see: optimization
Minimising a function by repeatedly taking small steps downhill, against the gradient. The learning rate sets the step size; stochastic gradient descent uses a random batch of data for each step.

## Classification
also: classifier, binary classification, logistic regression
see: ml-foundations, trees-ensembles
Predicting a category rather than a number, such as "up or down tomorrow". Logistic regression is the simplest classifier.

## Confusion matrix
also: precision and recall, F1 score, false positive, false negative, true positive, true negative, ROC curve, AUC
see: hypothesis-testing, ml-foundations
A table counting a classifier's right and wrong calls of each kind. Precision is the share of predicted positives that were right; recall is the share of real positives that were caught.

## Decision tree
also: tree-based
see: trees-ensembles
A model that predicts by asking a sequence of yes/no questions about the features, like "was yesterday's return above 1%?", ending in a leaf with a prediction.

## Random forest
also: bagging
see: trees-ensembles
Many decision trees, each trained on a random sample of the data and features, with their predictions averaged. Averaging cancels much of each tree's noise.

## Gradient boosting
also: boosting, XGBoost, LightGBM, gradient-boosted trees
see: trees-ensembles
Building trees one after another, each one correcting the errors of those before it. It is often the most accurate method for tabular data.

## Feature importance
also: MDI, MDA, SHAP, permutation importance, SFI
see: importance-bet-sizing
Measures of how much each input contributes to a model's predictions, for example how much accuracy drops when a feature's values are shuffled (permutation importance).

## Neural network
also: neural net, deep learning, MLP, multilayer perceptron
see: deep-learning-llms
A model built from layers of simple units, each taking a weighted sum of its inputs and applying a non-linear function. Deep learning uses networks with many layers.

## Transformer
also: self-attention, attention mechanism
see: deep-learning-llms
The neural network design behind modern language models. Its attention mechanism lets every word (or time step) weigh the relevance of every other one.

## Large language model
also: LLM, language model
see: deep-learning-llms
A very large transformer trained to predict the next word on huge amounts of text, such as the models behind modern chat assistants. In finance they read news, filings and transcripts.

## Embedding
also: word embedding
see: nlp-signals
A list of numbers representing a word, document or other object so that similar things get similar numbers. Models work with embeddings instead of raw text.

## Natural language processing
also: NLP, sentiment analysis, sentiment, text mining
see: nlp-signals
Using computers to read and analyse text. In trading, it turns news, earnings call transcripts and filings into signals, such as a sentiment score.

## Reinforcement learning
also: RL, Q-learning, policy gradient, reward function, Markov decision process, MDP
see: reinforcement-learning
Learning by trial and error: an agent takes actions, receives rewards, and learns a policy (a rule for acting) that maximises total reward. It suits sequential decisions such as executing a large order.

## Fractional differentiation
also: fractional differencing, fractionally differentiated, fracdiff
see: fractional-differentiation
Differencing a price series by a fraction (say 0.4) instead of fully converting it to returns. The result is stationary enough for models while keeping some of the memory that returns throw away.

## Triple-barrier method
also: triple barrier, triple-barrier labelling, triple-barrier labels
see: financial-ml-pitfalls
A way to label trades for machine learning: each one ends at a profit-taking level, a stop-loss level, or a time limit, whichever comes first, and the label records which.

## Meta-labelling
also: meta-labeling, meta-label, meta-labels
see: financial-ml-pitfalls
A second model that decides whether to act on a first model's signals, and how much to bet. The first model picks the direction; the meta-model filters out the bets likely to fail.

## Sample weights
also: sample weighting, average uniqueness, sample uniqueness
see: sample-weights
Weights that tell a model how much each training example should count. In finance, examples whose outcome windows overlap share information, so they are weighted down by their uniqueness.

## Bet sizing
also: bet size, position sizing
see: importance-bet-sizing
Deciding how much to trade on each signal, typically more when the model is more confident. Good sizing can matter as much as the direction of the bet.

## Bars
nolink: yes
also: time bars, tick bars, volume bars, dollar bars, imbalance bars, information-driven bars, OHLC
see: bars-from-ticks
Summaries of trading over an interval: the open, high, low and close prices (OHLC) and volume. Bars can close after a fixed time, or after a fixed number of trades, shares or dollars traded.

## Tick
also: tick size, tick data
see: order-books, storing-ticks
The smallest step a price can move, such as one cent (the tick size). "Tick data" uses the word differently: one tick is a single market data update, such as a trade or quote change.

## Mid price
also: mid-price, midprice, mid-quote
see: how-markets-work, order-books
The average of the best bid and best ask: a simple estimate of an asset's fair value at that moment.

## Microprice
also: micro-price, weighted mid
see: order-books
A fairer estimate of value than the mid price, which leans towards the side of the book with less size waiting: if the bid has far more size than the ask, the next move is more likely up.

## Order flow
also: order flow imbalance, OFI, order imbalance
see: order-books
The stream of buy and sell orders arriving at the market. More aggressive buying than selling (an imbalance) tends to push prices up over the next moments.

## Price–time priority
also: price-time priority, time priority, FIFO, pro-rata
see: order-books
The usual rule for matching orders: the best price trades first, and among orders at the same price, the earliest trades first. Some markets share fills pro rata by size instead.

## Queue position
see: order-books
Where your limit order sits in the line of orders at its price. Orders near the front get filled sooner and suffer less from adverse selection.

## Adverse selection
see: informed-trading
The risk that whoever trades with you knows more than you do. A market maker's fills come disproportionately from informed traders just before prices move against it.

## Informed trader
also: informed traders, informed trading, noise trader, noise traders, uninformed
see: informed-trading
An informed trader trades on knowledge of where the price is going; a noise (uninformed) trader trades for other reasons, such as needing cash. Market makers lose to the first group and earn from the second.

## Kyle model
also: Kyle's lambda, Kyle lambda
see: informed-trading
Albert Kyle's 1985 model of an informed trader hiding among noise traders. Kyle's lambda measures how far prices move per unit of order flow: the market's price impact.

## Glosten–Milgrom model
also: Glosten–Milgrom
see: informed-trading
A model showing that the bid–ask spread exists even without costs, because market makers must charge for the chance of trading against someone better informed.

## PIN
also: VPIN, probability of informed trading
see: informed-trading
The probability of informed trading: an estimate of how much order flow comes from traders with private information. VPIN is a faster version computed from volume buckets.

## Inventory risk
also: inventory
see: market-making
The risk a market maker carries from the position its trades leave it with. To shed unwanted inventory it shifts its quotes to make trades in the opposite direction more likely.

## Avellaneda–Stoikov model
also: Avellaneda–Stoikov, reservation price
see: market-making
A model for setting a market maker's quotes. It centres them on a reservation price shifted away from the mid against the current inventory, with a spread that balances fill rate against risk.

## Fill
nolink: yes
also: partial fill, fill rate, fill probability, filled order
see: backtest-engine-design, market-making
A fill is an order (or part of one) actually trading. The fill rate is how often your orders trade, and the price you get filled at is what decides profit.

## Optimal execution
also: execution algorithm, execution algo, algorithmic execution
see: optimal-execution
Splitting a large order into smaller trades over time to balance market impact (trading fast is expensive) against risk (trading slowly leaves you exposed to price moves).

## Implementation shortfall
also: arrival price
see: optimal-execution
The difference between the price when you decided to trade (the arrival price) and the average price you actually achieved, plus the cost of any part left unfilled.

## VWAP
also: volume-weighted average price
see: optimal-execution
The volume-weighted average price over a period. Execution algorithms often aim to trade at or better than VWAP, spreading orders in proportion to typical volume.

## TWAP
also: time-weighted average price
see: optimal-execution
The time-weighted average price. A TWAP algorithm trades an order in equal slices at regular intervals.

## Almgren–Chriss model
also: Almgren–Chriss
see: optimal-execution
The classic model of optimal execution, which trades off the market impact of fast trading against the price risk of slow trading and gives the best schedule for a chosen risk aversion.

## Dark pool
also: lit market, lit venue
see: optimal-execution
A trading venue that does not display its orders before they trade, letting large investors trade without revealing their intentions. Ordinary exchanges with visible order books are "lit".

## Maker–taker fees
also: maker-taker, maker fee, taker fee, liquidity taker, liquidity rebate
see: trading-system-architecture, crypto-markets
A fee scheme where traders who add liquidity with resting limit orders (makers) pay little or earn a rebate, while those who remove it with market orders (takers) pay a fee.

## Matching engine
see: market-data-engineering, trading-system-architecture
The exchange software that holds the order book and pairs buy and sell orders according to its priority rules.

## Colocation
also: co-location, colocated, co-located
see: order-books
Renting space for your servers inside the exchange's data centre, so orders and market data travel metres rather than kilometres.

## Market data
also: market data feed, data feed, feed handler
see: market-data-engineering
The stream of prices, quotes, trades and order book updates published by exchanges. A feed handler is the program that reads and decodes it.

## Perpetual futures
also: perpetual swap, perpetuals, perps, funding rate
see: crypto-markets
Crypto futures with no expiry date. A periodic funding payment between longs and shorts keeps their price close to the spot price.

## Automated market maker
also: AMM, constant product, liquidity pool
see: crypto-markets
A crypto exchange design where trades happen against a pool of tokens priced by a formula, such as keeping the product of the two balances constant, instead of an order book.

## Stablecoin
see: crypto-markets
A crypto token designed to hold a steady value, usually one US dollar, typically by holding dollar reserves.

## Blockchain
also: on-chain, off-chain
see: crypto-markets
A shared, tamper-resistant ledger of transactions kept by many computers at once. "On-chain" activity is recorded on it.

## MEV
also: maximal extractable value
see: crypto-markets
Maximal extractable value: the profit available to whoever orders the transactions in a block, for example by trading just before and after a large swap (a sandwich).

## Latency
forms: latencies, low-latency
see: memory-hierarchy
The delay between something happening and the response, such as between a price update arriving and your order leaving. In high-frequency trading it is measured in microseconds or less.

## Throughput
see: cpu-pipeline, parallelism
How much work a system completes per second, such as messages processed. It is different from latency: a system can handle a lot in bulk yet respond slowly to each item.

## Microsecond
also: microseconds, nanosecond, nanoseconds, millisecond, milliseconds
see: memory-hierarchy
A millisecond is a thousandth of a second, a microsecond a millionth and a nanosecond a billionth. Light travels about 30 cm in a nanosecond.

## Cache
also: CPU cache, L1 cache, L2 cache, L3 cache, cache line, cache miss, cache misses, cache-friendly
see: memory-hierarchy
A small, fast store of recently used data, kept close at hand so it is quick to reach again. CPU caches sit on the processor: reading from one takes about a nanosecond, while main memory takes around a hundred times longer, so how data is laid out often decides how fast code runs.
## Memory hierarchy
see: memory-hierarchy
The layers of storage from fastest and smallest to slowest and largest: registers, CPU caches, main memory (RAM), then disk and network.

## RAM
also: main memory, DRAM
see: memory-hierarchy
Main memory: where a running program's data lives. It is large but far slower than the CPU caches.

## Branch prediction
also: branch predictor, branch misprediction, mispredict, branchless
see: cpu-pipeline
The processor's guess about which way an `if` will go, so it can keep working ahead. A wrong guess costs around 15–20 cycles, which matters in tight loops.

## CPU pipeline
also: instruction pipeline, pipelining, pipelined
see: cpu-pipeline
The processor works on many instructions at once, each at a different stage, like an assembly line. Anything that stalls the line, such as waiting for memory, slows everything.

## SIMD
also: AVX, AVX2, AVX-512, SIMD instructions
see: parallelism
Single instruction, multiple data: processor instructions that apply the same operation to several numbers at once, such as adding eight pairs of numbers in one step.

## Vectorisation
forms: vectorised, vectorise
see: python-numpy
Writing code that works on whole arrays at once instead of looping over elements. NumPy runs array operations in fast compiled code, often with SIMD instructions, so vectorised Python can be hundreds of times faster than a loop.

## Thread
also: threads, multithreading, multithreaded, multi-threaded, threading
see: concurrency-low-latency
An independent sequence of instructions within a program. Several threads can run at once on different processor cores and share the program's memory, which is powerful and error-prone.

## Concurrency
also: concurrent
see: concurrency-low-latency
Several tasks in progress at the same time, possibly interleaved on one core. Parallelism is the special case where they literally run simultaneously on different cores.

## Parallelism
forms: parallelise, parallelised, parallelising
also: parallel computing, data parallelism
see: parallelism
Doing several pieces of work literally at the same time on different processor cores or machines, such as simulating Monte Carlo paths in batches.

## Race condition
also: data race
see: concurrency-low-latency
A bug where the result depends on the unpredictable timing of threads, such as two threads updating the same number at once. It can pass every test and still fail in production.

## Mutex
also: mutexes, lock contention
see: concurrency-low-latency
A lock that lets only one thread at a time into a section of code. Waiting for locks adds unpredictable delays, so low-latency systems avoid them on the hot path.

## Lock-free
also: lock-free queue, wait-free, atomic, atomics, atomic operation
see: concurrency-low-latency
Code that lets threads share data without locks, using atomic operations that the hardware guarantees happen in one indivisible step.

## Ring buffer
also: circular buffer, SPSC queue
see: concurrency-low-latency
A fixed-size array used as a queue whose end wraps around to the start. A single-producer, single-consumer ring buffer is the standard way to pass messages between threads quickly.

## Kernel bypass
also: DPDK, Onload, RDMA
see: concurrency-low-latency
Reading network data straight from the network card in your own program, skipping the operating system's networking code, to cut microseconds of latency.

## FPGA
also: field-programmable gate array
see: trading-system-architecture
A chip whose circuits can be reprogrammed. Trading firms put simple, latency-critical logic on FPGAs to react in nanoseconds.

## Big-O notation
also: big-O, time complexity
see: coding-interviews
A way to describe how an algorithm's running time grows with input size, ignoring constants: $O(n)$ grows in proportion to the input, $O(n^2)$ with its square.

## Hash map
also: hash table, hashmap, dictionary, dict, unordered_map
see: coding-interviews
A data structure that stores key–value pairs and finds a value from its key in roughly constant time, whatever the size.

## Data structure
see: coding-interviews
A way of organising data in memory, such as an array, hash map, queue or tree. The right choice can make code orders of magnitude faster.

## Algorithm
also: algo, algos, algorithmic trading
see: coding-interviews
A step-by-step recipe a computer follows to solve a problem. In trading, an "algo" is a program that decides and sends orders automatically.

## Compiler
also: compiled language, compiled code, compilation
see: cpp-for-quants
A program that translates source code (such as C++) into machine instructions before it runs. Compiled code runs much faster than interpreted Python, at the cost of a build step.

## Interpreter
also: interpreted language
see: python-numpy
A program that runs source code line by line as it reads it, like the standard Python interpreter. It is flexible but slower than compiled code.

## Python
see: python-numpy
A popular, readable programming language. Quants use it for research, data analysis and prototyping, mostly through libraries such as NumPy and pandas.

## NumPy
see: python-numpy
The core Python library for fast arrays and numerical work. Nearly every quant Python tool is built on it.

## pandas
also: DataFrame
see: pandas
A Python library for labelled tables of data (DataFrames) and time series. It handles dates, alignment, rolling windows and resampling with very little code.

## C++
also: C++17, C++20, C++23, modern C++
see: cpp-for-quants
A fast, compiled programming language that gives fine control over memory and hardware. Pricing libraries and low-latency trading systems are usually written in it.

## C++ template
also: templates, template metaprogramming, function template, class template
see: cpp-modern-essentials
C++ code written once for any type, such as a pricer that works with `double` or with an automatic-differentiation number type. The compiler generates a fast version for each type used.

## RAII
also: resource acquisition is initialisation
see: cpp-for-quants
Resource acquisition is initialisation: the C++ pattern where an object acquires a resource (memory, a file, a lock) when created and releases it automatically when it goes out of scope, so nothing leaks.

## Move semantics
also: rvalue, std::move
see: cpp-modern-essentials
A C++ feature that lets one object hand over its resources (such as a large buffer) to another instead of copying them.

## Undefined behaviour
also: UB
see: cpp-for-quants
C++ code that breaks the language's rules, such as reading past the end of an array. The standard says nothing about what happens, so the program may seem to work, crash, or silently give wrong answers.

## Pointer
also: pointers, smart pointer, smart pointers
see: cpp-for-quants
A variable that holds the memory address of another value. Smart pointers in C++ free that memory automatically when it is no longer needed.

## Memory allocation
also: heap allocation, stack allocation, allocator, heap-allocated, stack-allocated
see: pricing-library-design, memory-hierarchy
Reserving memory for data. The stack is fast, automatic memory for local variables; the heap is flexible memory requested at run time, which is slower, so low-latency code avoids allocating on the hot path.

## Garbage collection
also: garbage collector
see: cpp-for-quants
Automatic freeing of memory a program no longer uses, as in Python, Java and C#. Its occasional pauses are one reason ultra-low-latency systems use C++.

## Floating point
also: floating-point, IEEE 754, double precision, double-precision, machine epsilon, rounding error, catastrophic cancellation
see: numerical-verification, generic-numerics
How computers store real numbers: about 16 significant digits for a `double`. Most decimals cannot be stored exactly, so $0.1 + 0.2 \ne 0.3$ exactly, and subtracting nearly equal numbers loses precision.

## Automatic differentiation
also: AD, AAD, adjoint differentiation, autodiff, dual number, dual numbers
see: generic-numerics
A technique that computes exact derivatives of a program's output alongside the output itself, by applying the chain rule to every operation. Banks use adjoint AD to get all the Greeks of a big book at the cost of a few price evaluations.

## SQL
also: SQL query, SQL queries
see: sql-for-quants
The standard language for asking questions of databases: selecting, filtering, joining and aggregating tables.

## Database
also: time-series database, kdb+, kdb
see: storing-ticks
Software for storing data and answering questions about it. Time-series databases such as kdb+ are built for the huge, time-ordered tables of tick data.

## Parquet
also: Parquet files, columnar storage, columnar, column store, Apache Arrow
see: storing-ticks
A file format that stores data column by column and compresses it well. Reading one column of a huge table without loading the rest makes research queries fast.

## API
also: APIs, application programming interface
see: python-numpy
An application programming interface: the set of functions or requests one piece of software offers to others. A good API is hard to misuse.

## Unit test
also: unit tests, unit testing, test suite, pytest, regression test, regression tests
see: reproducible-research
A small automated check that one piece of code gives the right answer. A regression test checks that a change did not break something that used to work.

## Version control
also: Git, git, commit history
see: reproducible-research
A system that records every change to code so you can see who changed what, return to any earlier version, and work in parallel. Git is the standard.

## Reproducibility
forms: reproducible
see: reproducible-research
Being able to rerun an analysis and get exactly the same result: same data, same code version, same random seeds. Without it, research results cannot be trusted or debugged.

## Event-driven architecture
also: event-driven, event loop, event queue
see: backtest-engine-design
A design where a program reacts to events (a market data update, a fill, a timer) as they arrive, one at a time. Backtesters built this way can run the same code live.

## Order management system
also: OMS, execution management system, EMS
see: trading-system-architecture
The software that tracks every order's life: sent, acknowledged, partly filled, filled or cancelled, along with the resulting positions.

## Risk checks
also: pre-trade risk checks, pre-trade risk, kill switch, risk limits, position limits
see: trading-system-architecture
Automatic limits every order must pass before reaching the market, such as maximum size and position. A kill switch stops all trading at once when something goes wrong.

## Profiling
also: profiler, flame graph
see: cpp-for-quants
Measuring where a program actually spends its time, so you optimise the slow parts rather than guess.

## Quant roles
nolink: yes
also: quant researcher, quantitative researcher, quant trader, quantitative trader, quant developer, quantitative developer
see: roles
Quant researchers find and test trading ideas with data and maths; quant traders run strategies and manage risk in live markets; quant developers build the fast, reliable software everything runs on.

## Online assessment
also: OA
see: interview-process
An automated test, usually timed, that many firms send early in the application process: maths, probability, coding or pattern-spotting questions.

## Superday
also: super day, final round
see: interview-process
The final stage of many quant interview processes: several back-to-back interviews on one day, often on site.

## Fermi estimate
also: Fermi problem, Fermi question, Fermi estimation
see: mental-math-markets
A rough estimate of a quantity you cannot look up, such as how many piano tuners work in Chicago, built from sensible guesses multiplied together. Interviewers use them to see how you reason.
