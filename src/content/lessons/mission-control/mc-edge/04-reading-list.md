---
id: reading-list
title: The Quant Reading List
summary: The books and papers practitioners actually recommend — for interviews, derivatives, statistics, ML, microstructure and culture.
minutes: 20
xp: 30
tags: careers, books, papers
requires: study-plan
---

Quantiverse covers the essentials, but great quants read widely. These are the classics practitioners recommend most often, grouped by purpose, with a note on what each is for. Don't try to read them all: start with one or two that match your goal, and work through them properly.

## Where to start

| If you are… | Start with |
|---|---|
| New to maths, or rusty | Bennett & Briggs, then Blitzstein & Hwang |
| Preparing for trading interviews | Zhou, then Crack, with Mosteller for fun |
| Heading for research | Blitzstein & Hwang, Wasserman, then López de Prado |
| Heading for development | McKinney, Meyers, then Hennessy & Patterson |
| Heading for derivatives or the sell side | Hull, then Shreve, then Gatheral |

## Maths foundations

- **Jeffrey Bennett & William Briggs — *Using and Understanding Mathematics: A Quantitative Reasoning Approach***: numbers, percentages, growth, probability and statistics for everyday decisions. A gentle start if maths feels rusty; pairs with the Math Warm-Up module.

## Interview preparation

- **Xinfeng Zhou — *A Practical Guide to Quantitative Finance Interviews*** ("the green book", after its cover): the standard collection of interview problems, from brainteasers to stochastic calculus.
- **Timothy Crack — *Heard on the Street***: classic quant and trading interview questions with worked answers.
- **Mark Joshi, Nick Denson & Andrew Downes — *Quant Job Interview Questions and Answers***: especially strong for derivatives roles.
- **Frederick Mosteller — *Fifty Challenging Problems in Probability***: short, elegant and timeless puzzles.

## Probability and statistics

- **Joseph Blitzstein & Jessica Hwang — *Introduction to Probability***: intuition first, with superb exercises. Pairs with Probability Foundations.
- **Larry Wasserman — *All of Statistics***: a fast, rigorous tour of statistics for people who already know some probability.

## Derivatives and stochastic calculus

- **John Hull — *Options, Futures, and Other Derivatives***: the industry reference, readable from scratch.
- **Sheldon Natenberg — *Option Volatility and Pricing***: options from a trader's point of view, light on maths and heavy on intuition.
- **Steven Shreve — *Stochastic Calculus for Finance I & II***: the rigorous standard. Volume I uses the binomial model; volume II moves to continuous time.
- **Mark Joshi — *The Concepts and Practice of Mathematical Finance***: bridges the theory and how it's used.
- **Jim Gatheral — *The Volatility Surface***: smiles, and stochastic and local volatility, by a practitioner. Advanced.
- **Nassim Taleb — *Dynamic Hedging***: the practical realities of hedging options, from a trader.

## Portfolios and factors

- **Richard Grinold & Ronald Kahn — *Active Portfolio Management***: the fundamental law and quant portfolio construction.
- **Antti Ilmanen — *Expected Returns***: a broad survey of what's known about why some investments pay more than others.
- **Giuseppe Paleologo — *The Elements of Quantitative Investing***: factor models, risk and portfolio construction from a practitioner.

## Time series, machine learning and research

- **Ruey Tsay — *Analysis of Financial Time Series***: ARMA, GARCH and beyond, with real data.
- **Trevor Hastie, Robert Tibshirani & Jerome Friedman — *The Elements of Statistical Learning***: the mathematical foundations of machine learning. Advanced.
- **Marcos López de Prado — *Advances in Financial Machine Learning***: labelling, purged cross-validation and backtest overfitting, the source of much of the Financial ML, Hands-On module.

## Microstructure and trading

- **Larry Harris — *Trading and Exchanges***: how markets really work, who trades and why. Readable from scratch.
- **Álvaro Cartea, Sebastian Jaimungal & José Penalva — *Algorithmic and High-Frequency Trading***: the maths of market making and execution. Advanced.
- **Jean-Philippe Bouchaud, Julius Bonart, Jonathan Donier & Martin Gould — *Trades, Quotes and Prices***: what order-book data shows about how prices form.
- **Ernest Chan — *Quantitative Trading*** (2nd edition): building and running a small systematic trading business, from backtests to execution.
- **Peng Liu — *Quantitative Trading Strategies Using Python***: hands-on strategy research in Python, from order types to Bayesian optimisation.

## Programming

- **Wes McKinney — *Python for Data Analysis***: pandas, from the person who created it.
- **Scott Meyers — *Effective Modern C++***: how to use modern C++ features well, item by item.
- **Aaron De la Rosa — *Mastering Quantitative Finance with Modern C++*** and ***Advanced Quantitative Finance with Modern C++***: a C++23 pricing library built from first principles, then interest-rate and credit models in production-style code.
- **John Hennessy & David Patterson — *Computer Architecture: A Quantitative Approach***: caches, pipelines and parallelism, the hardware every low-latency developer must understand.
- **Chris Kelliher — *Quantitative Finance with Case Studies in Python*** (2nd edition): a broad practitioner's tour, strong on data cleaning, model validation and real market case studies.

## Landmark papers

These are the papers behind the models you meet in this course. Each lesson linked below explains the idea; reading the original afterwards is a great way to go deeper.

| Paper | What it showed | Where you learn it |
|---|---|---|
| Markowitz (1952) | Diversification can be optimised: the efficient frontier | [Mean–Variance & the Efficient Frontier](#/lesson/mean-variance) |
| Black & Scholes (1973); Merton (1973) | An option can be priced by showing how to hedge it | [The Black–Scholes Formula](#/lesson/black-scholes-formula) |
| Merton (1974) | A company's debt behaves like an option on its assets | [Credit Risk Modeling](#/lesson/credit-risk) |
| Engle (1982); Bollerslev (1986) | Volatility comes in clusters, and can be modelled (ARCH and GARCH) | [Volatility Modeling: ARCH & GARCH](#/lesson/garch) |
| Kyle (1985); Glosten & Milgrom (1985) | Trading by insiders gradually moves prices towards the truth | [Informed Trading: Kyle & Glosten–Milgrom](#/lesson/informed-trading) |
| Fama & French (1993) | A few factors explain much of the variation in stock returns | [Factor Models](#/lesson/factor-models) |
| Heston (1993) | Stochastic volatility with an almost closed-form option price | [Fourier Pricing & the Heston Model](#/lesson/fourier-heston) |
| Dupire (1994) | A local volatility that fits every quoted option price | [The Volatility Surface & Stochastic Volatility](#/lesson/vol-surface) |
| Almgren & Chriss (2000) | The trade-off between market impact and risk when executing | [Optimal Execution & Market Impact](#/lesson/optimal-execution) |
| Longstaff & Schwartz (2001) | American options priced by regression inside Monte Carlo | [American Options & Longstaff–Schwartz](#/lesson/american-lsm) |
| Ledoit & Wolf (2004) | Shrinking a covariance matrix makes it far more reliable | [Covariance Estimation & Shrinkage](#/lesson/covariance-shrinkage) |
| Avellaneda & Stoikov (2008) | Optimal quotes for a market maker who holds inventory | [Market Making & Avellaneda–Stoikov](#/lesson/market-making) |
| Bailey & López de Prado (2014) | The deflated Sharpe ratio, adjusted for the number of trials | [The Statistics of Backtest Overfitting](#/lesson/backtest-overfitting) |

:::callout example Worked example: reading a paper in three passes
Research papers aren't read front to back like novels. Here's the three-pass method, applied to Almgren & Chriss (2000), "Optimal Execution of Portfolio Transactions".

1. **First pass, about 10 minutes:** read the title, abstract, introduction, figures and conclusion. Aim: know the question and the answer. *Here:* how fast should you sell a large position? Selling fast moves the price against you (market impact); selling slowly leaves you exposed to random price moves. They find the set of best possible trade-offs between expected cost and risk.
2. **Second pass, about an hour:** read the model and main results, skipping the proofs. *Here:* prices follow a random walk plus the impact of your own trades, and the trader minimises expected cost plus a penalty for its variance. The answer is a schedule that sells faster at the start the more the trader dislikes risk.
3. **Third pass, a few hours or more:** reproduce one result yourself. *Here:* code the optimal schedule, check that raising the risk penalty front-loads the selling, and compare with the lab in [Optimal Execution & Market Impact](#/lesson/optimal-execution).

Most papers only deserve the first pass. The few that matter to you deserve all three.
:::

## Culture and history

- **Scott Patterson — *The Quants***: the rise of quant investing and the 2007–2008 crisis, told through its people.
- **Gregory Zuckerman — *The Man Who Solved the Market***: the story of Jim Simons and Renaissance Technologies.
- **Roger Lowenstein — *When Genius Failed***: the collapse of the hedge fund Long-Term Capital Management (LTCM) in 1998, and what it teaches about leverage and risk.

:::callout tip How to read technical books
Work the problems. A chapter read passively is mostly forgotten in a week; a chapter whose exercises you solved stays with you. Pair each chapter with the matching Quantiverse lesson and lab.
:::

:::reveal Going deeper: finding and judging research
- **Where new work appears.** Working papers appear first on **SSRN** and in the quantitative finance section of **arXiv**, often years before journal publication. Leading journals include the *Journal of Finance*, the *Review of Financial Studies*, the *Journal of Financial Economics*, *Mathematical Finance*, *Finance and Stochastics* and *Quantitative Finance*.
- **Judging an empirical result.** Ask the questions from [The Statistics of Backtest Overfitting](#/lesson/backtest-overfitting): was it tested out of sample, does it include trading costs, how many variations were tried, has anyone independently reproduced it, and does it still work after publication? Studies of published return predictors find that their returns shrink substantially once the papers are out.
- **Follow citations both ways.** A paper's references show where the idea came from. A citation search, such as "cited by" on Google Scholar, shows where it went next, which is often where the useful improvements are.
:::

:::callout key Key takeaways
- Read for a purpose: pick one or two books matching your target role and work their problems.
- For interviews, the green book (Zhou), Heard on the Street (Crack) and Fifty Challenging Problems (Mosteller) are the classics.
- For depth: Blitzstein & Hwang and Wasserman in statistics, Hull and Shreve in derivatives, López de Prado in financial ML, Harris in market structure.
- The landmark papers sit behind the course's models; read them after the matching lesson.
- Read papers in three passes, and judge empirical claims by their out-of-sample evidence, costs and number of trials.
:::

:::quiz
Q: Which book is commonly called "the green book" of quant interviews?
+ Zhou, *A Practical Guide to Quantitative Finance Interviews*
- Hull, *Options, Futures, and Other Derivatives*
- Shreve, *Stochastic Calculus for Finance*
H: The “green book” is a collection of interview problems, nicknamed for its cover. Which author wrote a practical guide to quant interviews?
E: Zhou's book is the standard interview-problem collection.

Q: Which paper introduced the optimal market-making model with a reservation price and inventory skew?
- Kyle (1985)
+ Avellaneda & Stoikov (2008)
- Almgren & Chriss (2000)
- Heston (1993)
H: The other papers cover trading against an insider, executing a large order, and stochastic volatility. Which one is about a market maker setting quotes?
E: Avellaneda and Stoikov's high-frequency market-making model.

Q: Which book focuses on labeling, purged cross-validation and backtest overfitting?
+ López de Prado, *Advances in Financial Machine Learning*
- Natenberg, *Option Volatility and Pricing*
- Harris, *Trading and Exchanges*
H: Purged cross-validation and the triple-barrier labelling method come from a book about machine learning in finance. Which title matches?
E: It systematised many financial-ML best practices.
:::
