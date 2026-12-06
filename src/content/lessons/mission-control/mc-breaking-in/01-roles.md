---
id: roles
title: Quant Roles Decoded
summary: Researcher, trader, developer, risk, strats — what each role really does day to day, and which fits you.
minutes: 22
xp: 40
tags: careers, roles
requires: what-is-quant, how-quants-make-money
---

"Quant" covers several very different jobs. Knowing which one you want shapes what you study, which projects you build and how you interview. This lesson explains each role in plain words: what the people do all day, what they need to know, who tends to get hired, and where in this course you can learn each skill.

## First, some vocabulary

Job adverts and recruiters use these words constantly, so it's worth getting them straight:

- **Buy side and sell side.** The **buy side** is firms that invest or trade to make returns: hedge funds, asset managers and proprietary trading firms. The **sell side** is banks and brokers that sell financial services to clients: carrying out their trades, quoting prices, and designing and pricing products for them.
- **Hedge fund:** a private investment fund for institutions and wealthy investors that can use almost any strategy, including betting on prices falling.
- **Proprietary trading firm** (a "prop shop"): a firm that trades only its own money and has no outside clients.
- **Desk:** a team on a trading floor that handles one kind of product, such as the interest-rates desk or the equity-options desk.
- **Front, middle and back office:** at a bank, the **front office** earns the revenue (traders, salespeople, structurers and the quants who support them); the **middle office** controls risk (risk management and model validation); the **back office** settles trades and keeps the records.
- **Signal:** a number calculated from data that predicts something, such as which stocks will do better than others next week.
- **Alpha:** return beyond what you'd earn just for taking market risk. In practice, people say "alpha" for the predictive edge a strategy is built on.
- **P&L:** profit and loss, the money a trader, desk or strategy has made or lost.
- **Systematic or discretionary:** a systematic strategy follows rules written in code; a discretionary one relies on a person's judgement for each trade. Quants mostly work on systematic strategies, or build tools for discretionary traders.

The firms themselves are the subject of the next lesson, [The Firm Landscape](#/lesson/firms).

## Quant Researcher (QR)

**What they do:** search for signals and build the models that use them. That covers **alpha research** (finding and testing signals), **portfolio construction** (deciding how much of each asset to hold) and **risk models** (estimating how assets move together, so the portfolio doesn't secretly make one big bet).

**A typical day:** form a hypothesis, such as "stocks whose analysts keep raising their profit forecasts tend to keep doing well"; clean the data needed to test it; run experiments; read papers; and argue with colleagues about whether a result is real or luck.

**Core skills:** statistics and probability, machine learning, time series, and research rigour: avoiding **overfitting** (fitting noise instead of a real pattern) and **leakage** (accidentally letting information from the future into a test). Add Python, often C++, and the ability to explain results clearly.

**Background:** often a PhD or a strong master's degree in mathematics, statistics, physics, computer science or machine learning, though the profile is broadening. Recruiters increasingly treat machine learning as a baseline skill and expect researchers to write production-quality code.

**Where to learn it here:** [Hypothesis Testing & p-Values](#/lesson/hypothesis-testing), [ML Foundations for Quants](#/lesson/ml-foundations) and [The Statistics of Backtest Overfitting](#/lesson/backtest-overfitting).

## Quant Trader (QT)

**What they do:** make trading decisions in real time, usually through heavy automation. They set and adjust strategy parameters, manage risk, react to news, and often do **market making**: continuously quoting a price to buy and a slightly higher price to sell, and earning the difference, in markets such as options or futures. At many trading firms, traders also do research and write code.

**A typical day:** before the market opens, check positions and overnight news. During the day, watch the automated strategies, widen or tighten quotes as the market gets more or less volatile, and decide how much risk to take on when a large order arrives. After the close, review the P&L and what drove it.

**Core skills:** probability and expected value under time pressure, fast mental arithmetic, intuition for **options** (contracts giving the right to buy or sell later at a fixed price), decisiveness, risk management, game theory (reasoning about what other traders will do) and clear communication.

**Background:** often strong undergraduates in mathematics, physics, computer science, engineering or economics. Interviews emphasise probability puzzles, mental maths and market-making games.

**Where to learn it here:** [Conditional Probability & Bayes](#/lesson/conditional-probability), [Market Making & Avellaneda–Stoikov](#/lesson/market-making) and [Mental Math & Market-Making Games](#/lesson/mental-math-markets).

## Quant Developer (QD) / Software Engineer

**What they do:** build the systems everything runs on: trading engines, **low-latency** infrastructure (systems that react within microseconds, millionths of a second), **backtesting** platforms (which replay history to test a strategy), data pipelines, research tools and risk systems.

**A typical day:** find out why the program that reads market data got 2 microseconds slower, review a colleague's code, write tests for a new pricing library, and fix a data feed that broke overnight.

**Core skills:** software engineering (C++ and Python, sometimes Rust, Java or OCaml), data structures and algorithms, operating systems and networking, performance optimisation and testing. Finance knowledge helps, but it can be learned on the job.

**Where to learn it here:** the Engine Room track, starting with [Modern C++ Essentials for Quant Code](#/lesson/cpp-modern-essentials), then [Anatomy of a Trading System](#/lesson/trading-system-architecture) and [Concurrency for Low-Latency Systems](#/lesson/concurrency-low-latency).

## Sell-side Quant / Strats

**What they do:** at banks, build the models that price and **hedge** (offset the risk of) **derivatives**: contracts whose value depends on something else, such as an option on a stock or an interest-rate swap. They support traders and **structurers** (who design tailor-made products for clients) and write the pricing libraries for rates, credit, equity and FX (foreign-exchange) products. "Strats", short for strategists, is a title used at Goldman Sachs and some other banks for people who blend modelling, programming and support for a trading desk.

**A typical day:** a trader asks why the model's price for a complex option jumped overnight. You trace it to a change in the market's volatility data, fix a numerical problem in the solver, then go back to adding a new product type to the library.

**Core skills:** stochastic calculus (the maths of quantities that move randomly over time), numerical methods (solving pricing equations on a grid, called PDE methods after the partial differential equations involved, and Monte Carlo simulation), derivatives pricing, C++ and Python, and knowledge of the products.

**Where to learn it here:** [The Black–Scholes Formula](#/lesson/black-scholes-formula), [Itô's Lemma](#/lesson/itos-lemma) and [Finite-Difference Methods](#/lesson/finite-differences).

## Risk Quant & Model Validation

**What they do:** **risk quants** measure the risk of portfolios and of the whole firm. Their tools include **Value at Risk** (VaR: a loss that should be exceeded on only a small, chosen fraction of days, such as 1 day in 100), **expected shortfall** (ES: the average loss on those bad days), **stress tests** (revaluing every position under an extreme scenario, such as a market crash) and **counterparty exposure** (how much the firm would lose if a trading partner went bust). **Model validation** quants independently test models built by other people, trying to break them before the market does.

Banks organise this as **three lines of defence**. The first line is the business that builds and uses the models. The **second line**, risk management and model validation, checks them independently. The third line, internal audit, checks that the whole process works. Bank regulators expect that independence: the people who validate a model must not be the people who built it.

**Core skills:** statistics, derivatives and risk models, regulation, healthy scepticism and clear writing. A validation report has to convince people who didn't build the model.

**Where to learn it here:** [VaR & Expected Shortfall](#/lesson/var-es), [Counterparty Risk & XVA](#/lesson/xva) and [Verifying Numerical Code](#/lesson/numerical-verification).

## Other paths

- **Quant portfolio manager (PM):** runs a systematic **book** (the set of positions they're responsible for) and owns its research, risk and P&L. Usually a later-career role.
- **Data scientist or ML researcher at a fund:** works with **alternative data** (non-traditional data such as satellite images, card transactions or web traffic), text and language models. These roles are increasingly common, and some focus specifically on large language models.
- **Execution or TCA quant:** designs the algorithms that trade large orders cheaply, and measures what trading really costs (**TCA**, transaction cost analysis).

## The roles side by side

| Role | Heaviest weight | Interview focus |
|---|---|---|
| Quant Researcher | Statistics, ML, research design | Probability, statistics, ML, coding, a research case |
| Quant Trader | Probability, decisions under uncertainty | Mental maths, puzzles, market making, betting games |
| Quant Developer | Software engineering | Algorithms, systems, C++ and Python |
| Sell-side quant | Derivatives maths, numerical methods | Stochastic calculus, pricing, coding |
| Risk / validation | Risk models, statistics | Risk measures, derivatives, case studies |

:::callout example Worked example: one idea, five jobs
Follow one idea from start to finish to see how the roles connect.

1. A **researcher** suspects that stocks whose analysts keep raising their profit forecasts keep outperforming. Testing it on 15 years of data, they find a modest edge that survives trading costs and isn't just a well-known effect in disguise.
2. A **developer** builds the pipeline that collects the analysts' forecasts every night, checks them for errors, and has the signal ready by 7:00 am, before the market opens.
3. A **portfolio manager** or **trader** decides how much money to put behind it, and starts small: 50 million dollars rather than 500 million, so an early mistake stays cheap.
4. A **risk quant** checks that the new positions keep the fund's VaR within its limit, and stress tests what happens if the stocks with rising forecasts suddenly fall together.
5. A **validation quant** (at a bank) or a sceptical senior researcher (at a fund) tries to break the result: rerunning it from different start dates, checking that no future data leaked in, and asking how many versions were tried before this one worked.

At a large firm, five different people might do these jobs. At a small one, one person might do three of them.
:::

:::callout tip Choosing a direction
Ask yourself which of these sounds most like fun:

- Long, open-ended problems and scientific rigour → **research**.
- Fast decisions, games and competition → **trading**.
- Building robust, fast systems → **development**.
- The maths of derivatives, and working closely with a desk → **sell-side quant**.
- Finding the flaw in someone else's work → **risk and validation**.

You can move between them later; many people do.
:::

:::reveal Going deeper: titles, hybrids, pay and moving between roles
- **Titles vary.** The same job can be called quantitative researcher, quant analyst, strategist, research scientist or desk quant, and the same title can mean different jobs at different firms. Read the job description, not the title.
- **Hybrid roles are common.** Some trading firms hire "quant traders" who spend half their time on research; many funds expect researchers to ship production code; small firms blur every boundary.
- **How pay works, in general terms.** Most quant jobs pay a salary plus a bonus. The bonus tends to be a bigger and more variable share of pay in roles closest to P&L, such as trading and portfolio management, and a smaller share in development and risk. Actual figures vary widely by firm, city, year and performance, so check recent, credible sources rather than headlines.
- **Moving between roles.** Common moves include developer to researcher (often by building research tools first), trader to portfolio manager, sell-side quant to buy-side researcher, and validation to front-office modelling. The skills that transfer best are the ones in this course: probability, statistics, coding and clear thinking.
:::

:::callout key Key takeaways
- "Quant" means several different jobs: researcher, trader, developer, sell-side quant (strats), and risk or validation quant, plus portfolio managers, data scientists and execution quants.
- The buy side invests or trades to make returns; the sell side serves clients and prices products for them.
- Researchers find and test signals, traders make real-time decisions, developers build the systems, sell-side quants price and hedge derivatives, and risk and validation quants measure and challenge.
- Each role's interviews test its core skills, so choosing a direction early tells you what to study.
- Titles vary and roles blend, and many people move between roles during a career.
:::

:::quiz
Q: Which role's interviews most heavily feature mental math and market-making games?
- Quant Developer
+ Quant Trader
- Model Validation
- Data Engineer
H: Mental math and market-making games test quick decisions about prices and risk. Which of these jobs makes those decisions all day?
E: Trading interviews test fast, accurate reasoning under uncertainty — mental math, betting and market-making games.

Q: A role focused on building low-latency trading infrastructure in C++ is best described as…
+ Quant Developer
- Quant Researcher
- Risk Quant
- Structurer
H: Building fast, reliable systems is software engineering. Which role is the engineering side of a quant team?
E: Systems and performance engineering are the core of quant development.

Q: Which skills are most central to sell-side derivatives quant roles? (Select all that apply.)
+ Stochastic calculus
+ Numerical methods such as PDE solvers and Monte Carlo
- Fast mental arithmetic only
+ C++ and Python programming
H: A bank's derivatives quants price and hedge complex contracts. They need the maths behind the models, ways to compute prices numerically, and code to run it all. Pick every option that fits.
E: Pricing and hedging models need stochastic calculus, numerics and solid implementation skills.

Q: What does a model-validation quant primarily do?
+ Independently test and challenge models built by others
- Execute client trades
- Design trading floor layouts
H: The word “validation” is the clue. Banks must have someone other than a model's builder check that it actually works.
E: Validation is the independent "second line" check on model risk.
:::
