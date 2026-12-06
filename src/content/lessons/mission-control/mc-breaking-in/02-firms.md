---
id: firms
title: The Firm Landscape
summary: Proprietary trading firms, market makers, hedge funds, banks and asset managers — how they make money and what they hire for.
minutes: 22
xp: 40
tags: careers, firms, industry
requires: roles, how-quants-make-money
---

Quant jobs live in several kinds of firms, each with its own way of making money, culture and hiring style. How a firm makes money shapes your day far more than its name does, so this lesson starts there. The firms named below are well-known examples to help you get your bearings, not rankings or endorsements, and the landscape changes all the time.

A few words first. **Capital** is the money a firm trades or invests with. **Outside capital** is money that belongs to investors, such as pension funds, university endowments and wealthy families, rather than to the firm itself. **Liquidity** is how easily something can be bought or sold quickly without moving its price; a firm **provides liquidity** by always being ready to trade.

## Proprietary trading firms and market makers

**What they are:** firms that trade only their own capital. Many are **market makers**: they quote prices at which they'll buy and sell all day, on stock and options exchanges, futures, **ETFs** (exchange-traded funds, baskets of assets that trade like a single share), bonds and crypto. They earn a tiny margin on each of a vast number of trades.

**Culture:** usually technology-driven and collaborative, with flat structures (few layers of management) and heavy investment in training graduates.

*Examples:* Jane Street, Citadel Securities, Optiver, IMC, Susquehanna (SIG), Hudson River Trading, Jump Trading, DRW, Tower Research, Five Rings, Flow Traders, Virtu, XTX Markets.

**Hiring:** large graduate classes for trader, researcher and developer roles, with an intense focus on probability, mental maths, games and coding. Many hire straight from undergraduate degrees.

## Systematic hedge funds and quant asset managers

**What they are:** firms that manage outside capital with **systematic** strategies, meaning rules written in code rather than one person's judgement for each trade. Typical strategies are **statistical arbitrage** (many small bets that prices which have drifted out of line with related prices will come back), **trend following** in futures (betting that prices which have been rising keep rising, and falling ones keep falling), **factor portfolios** (tilting towards traits such as cheapness or recent strength, as in [Factor Models](#/lesson/factor-models)) and machine-learning signals.

*Examples:* Renaissance Technologies, D. E. Shaw, Two Sigma, AQR, Man Group (Man AHL and Man Numeric), WorldQuant, G-Research, Qube, Cubist (Point72's systematic arm), PDT Partners, Voleon.

**Hiring:** strong emphasis on research ability, often with PhDs in researcher roles, plus engineers. Interviews include statistics, machine learning, research case studies and coding.

## Multi-strategy hedge funds

**What they are:** funds that split their capital between many independent teams called **pods**. A pod is usually a portfolio manager with a few analysts or researchers, running its own strategy. Each pod gets a slice of capital and strict **risk limits** set centrally: caps on how much it can lose, how concentrated it can be and which exposures it may hold. Quantitative pods sit alongside **discretionary** pods, where people pick the trades. Pods that break their limits have their capital cut, so the losses of one pod can't sink the whole fund.

*Examples:* Citadel, Millennium, Point72, Balyasny, ExodusPoint.

**Hiring:** each team hires for its own strategy, so experienced hires are common, though graduate programmes exist too.

## Investment banks

**What they are:** the sell side. Their quant teams price and hedge **derivatives** (contracts whose value depends on something else, such as an option on a share index), build risk systems, develop electronic market making for clients, and run "strats" teams that support trading desks.

*Examples:* Goldman Sachs, JPMorgan, Morgan Stanley, Bank of America, Citi, Barclays, BNP Paribas, Deutsche Bank.

**Hiring:** graduate programmes for quant analysts, strats and risk, with more stochastic calculus and derivatives in interviews, and more structured career ladders (clear titles and promotion steps).

## Asset managers, insurers and others

Large **asset managers**, which invest savings for pension funds and the public, run systematic equity and multi-asset teams. Insurers and pension funds hire quants for **asset–liability modelling**: making sure the investments will cover the payments promised years ahead, such as pensions and insurance claims. **Fintechs** (financial technology start-ups), exchanges, data vendors and crypto firms hire for market making, analytics and infrastructure.

## The landscape at a glance

| Firm type | Main way of making money | Typical quant hires | Interview flavour |
|---|---|---|---|
| Prop firm / market maker | Small margin on huge trading volume | Traders, researchers, developers | Probability, mental maths, games, coding |
| Systematic fund | Fees and a share of profits on outside capital | Researchers, engineers | Statistics, ML, research cases, coding |
| Multi-strategy fund | Fees and profits from many pods | Experienced PMs and pod researchers | Track record, strategy depth |
| Investment bank | Client business: spreads and fees on products | Desk quants, strats, risk | Stochastic calculus, derivatives, coding |
| Asset manager / insurer | A small fee on very large assets | Systematic researchers, risk | Statistics, portfolio theory |

:::callout example Worked example: rough sums for three business models
These numbers are made up but realistic in shape, to show why the businesses feel so different.

1. **Market maker.** Suppose that after hedging and losses to better-informed traders, a firm keeps 0.1 cents per share on 50 million shares a day. That's $0.001 \times 50{,}000{,}000 = 50{,}000$ dollars a day, or about $50{,}000 \times 252 \approx 12.6$ million dollars over a year of 252 trading days, before paying for technology, exchange fees and staff. Tiny margins, enormous volume, and speed and accuracy decide everything.
2. **Hedge fund.** A fund manages 1 billion dollars and charges a 2% management fee plus a 20% performance fee on profits after that fee. In a year with a 10% gross return, it makes 100 million dollars: the management fee takes 20 million, the performance fee takes $0.2 \times 80 = 16$ million, and investors keep 64 million, a 6.4% return. Fees are big when the fund does well, so performance is everything.
3. **Asset manager.** A systematic equity fund charges 0.25% a year on 20 billion dollars: $0.0025 \times 20{,}000 = 50$ million dollars a year, whatever the market does. Low fees, huge assets: the emphasis is on reliable, scalable processes.
:::

## How to compare firms

- **Business model:** providing liquidity, finding alpha or serving clients. It shapes your day.
- **Team structure:** one collaborative firm-wide book, where everyone's work feeds a shared set of positions, or independent pods.
- **Technology and data:** the quality of the infrastructure and research tools you'd use every day.
- **Training:** a structured graduate programme or sink-or-swim.
- **Pay structure:** a salary plus a bonus is almost universal, but whether the bonus depends on your own P&L, your team's or the firm's varies widely. Figures vary by year, location and performance, so ask directly, and check recent, reputable sources.

:::callout warning Research before you apply
Read each firm's own careers pages and its engineering or research blogs, talk to people who work there, and use recent information from several sources for anything about pay. Anonymous forums are useful hints but unreliable on specifics.
:::

:::reveal Going deeper: why the landscape looks like this
- **Why so much trading left the banks.** After the 2008 financial crisis, rules such as the US **Volcker Rule** largely barred banks from trading their own money for profit. Much of that activity moved to prop firms and hedge funds, while banks concentrated on serving clients.
- **How multi-strategy funds charge.** Many large multi-strategy funds use **pass-through fees**: instead of a fixed management fee, investors pay the fund's actual costs, including staff pay, plus a performance fee. That lets them pay heavily for proven portfolio managers, which is one reason they hire so many experienced people.
- **Market makers' P&L is steadier.** Earning a small margin on millions of trades a day gives smooth daily results, which is why these firms can invest heavily and plan long term. A fund betting on signals over weeks or months has bumpier results, and its capacity (how much money a strategy can handle before its own trading eats the edge) limits how big it can grow.
- **Read the contract.** Many trading firms and funds use notice periods, **gardening leave** (a period, after you resign, when you're paid but not allowed to work, so you can't take fresh knowledge to a competitor) or non-compete clauses. The rules differ by country and change over time, so read the terms before you sign.
:::

:::callout key Key takeaways
- Prop firms and market makers trade their own capital and earn small margins on huge volume; they hire many graduates and test probability, mental maths and coding.
- Systematic hedge funds and quant asset managers invest outside capital with rule-based strategies; researcher roles lean on statistics, machine learning and research rigour.
- Multi-strategy funds split capital between independent pods with strict, centrally set risk limits.
- Banks are the sell side: derivatives pricing, hedging, risk and strats, with more stochastic calculus in interviews.
- Compare firms by business model, team structure, technology, training and pay structure, and check facts with the firm and its people, not rumours.
:::

:::quiz
Q: Which type of firm primarily trades its own capital and often provides liquidity on exchanges?
+ Proprietary trading firm / market maker
- Pension fund
- Retail brokerage
- Credit rating agency
H: Liquidity providers stand ready to buy and sell all day. Which firm here trades for itself, rather than for clients or savers?
E: Prop firms and market makers earn from trading with their own money, frequently by making markets.

Q: In a multi-strategy "pod" model, what typically happens?
+ Many independent teams run strategies under strict, centrally set risk limits
- All employees trade one shared strategy
- Only discretionary trading is allowed
H: A “pod” is a small, self-contained team. Picture a platform made of many pods: who decides each pod's trades, and who sets the overall risk limits?
E: Pods have autonomy within risk budgets set by the platform.

Q: Interviews at sell-side derivatives quant teams most often emphasise…
+ Stochastic calculus and derivatives pricing
- Market-making card games only
- Marketing skills
H: Sell-side derivatives teams spend their days pricing and hedging options and other contracts. Interviews test the skills that job uses.
E: Banks' quant teams price and hedge derivatives, so the math of pricing is central.

Q: What is the most reliable source for a specific firm's hiring process?
+ The firm's own careers pages and conversations with current employees
- A single anonymous forum post
- Social-media rumours
H: Prefer information that comes straight from the firm, or from people who work there, over one person's unverified story.
E: Primary sources and multiple data points beat anecdotes.
:::
