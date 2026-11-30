---
id: reading-list
title: The Quant Reading List
summary: The books and papers practitioners actually recommend — for interviews, derivatives, statistics, ML, microstructure and culture.
minutes: 10
xp: 30
tags: careers, books, papers
---

Quantiverse covers the essentials, but great quants read widely. These are the classics practitioners recommend most often, grouped by purpose. Start with one or two per category relevant to your goal.

## Interview preparation

- **Xinfeng Zhou — *A Practical Guide to Quantitative Finance Interviews*** ("the green book"): the standard collection of interview problems.
- **Timothy Crack — *Heard on the Street***: classic quant and trading interview questions.
- **Mark Joshi, Nick Denson & Andrew Downes — *Quant Job Interview Questions and Answers***: especially strong for derivatives roles.
- **Frederick Mosteller — *Fifty Challenging Problems in Probability***: short, elegant, timeless.

## Probability and statistics

- **Joseph Blitzstein & Jessica Hwang — *Introduction to Probability***: intuition-first, with superb exercises.
- **Larry Wasserman — *All of Statistics***: a fast, rigorous tour.

## Derivatives and stochastic calculus

- **John Hull — *Options, Futures, and Other Derivatives***: the industry reference.
- **Sheldon Natenberg — *Option Volatility and Pricing***: the trader's view of options.
- **Steven Shreve — *Stochastic Calculus for Finance I & II***: the rigorous standard (binomial, then continuous time).
- **Mark Joshi — *The Concepts and Practice of Mathematical Finance***: bridges theory and practice.
- **Jim Gatheral — *The Volatility Surface***: smiles, stochastic and local volatility.
- **Nassim Taleb — *Dynamic Hedging***: practical hedging from a trader's perspective.

## Portfolios and factors

- **Richard Grinold & Ronald Kahn — *Active Portfolio Management***: the fundamental law and quant portfolio construction.
- **Antti Ilmanen — *Expected Returns***: a broad survey of what's known about return premia.
- **Giuseppe Paleologo — *The Elements of Quantitative Investing***: factor models, risk and portfolio construction from a practitioner.

## Time series, ML and research

- **Ruey Tsay — *Analysis of Financial Time Series***.
- **Trevor Hastie, Robert Tibshirani & Jerome Friedman — *The Elements of Statistical Learning***.
- **Marcos López de Prado — *Advances in Financial Machine Learning***: labeling, purged CV, backtest overfitting.

## Microstructure and trading

- **Larry Harris — *Trading and Exchanges***: how markets really work.
- **Álvaro Cartea, Sebastian Jaimungal & José Penalva — *Algorithmic and High-Frequency Trading***.
- **Jean-Philippe Bouchaud, Julius Bonart, Jonathan Donier & Martin Gould — *Trades, Quotes and Prices***.
- **Ernest Chan — *Quantitative Trading*** (2nd ed.): building and running a systematic trading business, from backtests to execution.
- **Peng Liu — *Quantitative Trading Strategies Using Python***: hands-on strategy research in Python, from order types to Bayesian optimisation.

## Programming

- **Wes McKinney — *Python for Data Analysis*** (by pandas' creator).
- **Scott Meyers — *Effective Modern C++***.
- **Aaron De la Rosa — *Mastering Quantitative Finance with Modern C++*** and ***Advanced Quantitative Finance with Modern C++***: a C++23 pricing library from first principles, then interest-rate and credit models in production-style code.
- **John Hennessy & David Patterson — *Computer Architecture: A Quantitative Approach***: caches, pipelines and parallelism, the hardware every low-latency developer must understand.
- **Chris Kelliher — *Quantitative Finance with Case Studies in Python*** (2nd ed.): a broad practitioner's tour, strong on data cleaning, model validation and real market case studies.

## Landmark papers

Markowitz (1952) on portfolio selection; Black & Scholes (1973) and Merton (1973) on option pricing; Merton (1974) on credit; Kyle (1985) and Glosten & Milgrom (1985) on informed trading; Engle (1982) and Bollerslev (1986) on ARCH/GARCH; Fama & French (1993) on factors; Heston (1993) on stochastic volatility; Dupire (1994) on local volatility; Almgren & Chriss (2000) on execution; Longstaff & Schwartz (2001) on American options; Ledoit & Wolf (2004) on shrinkage; Avellaneda & Stoikov (2008) on market making; Bailey & López de Prado (2014) on the deflated Sharpe ratio.

## Culture and history

- **Scott Patterson — *The Quants***.
- **Gregory Zuckerman — *The Man Who Solved the Market*** (Renaissance Technologies).
- **Roger Lowenstein — *When Genius Failed*** (LTCM).

:::callout tip How to read technical books
Work the problems. A chapter read passively is mostly forgotten in a week; a chapter whose exercises you solved stays with you. Pair each chapter with the matching Quantiverse lesson and lab.
:::

:::quiz
Q: Which book is commonly called "the green book" of quant interviews?
+ Zhou, *A Practical Guide to Quantitative Finance Interviews*
- Hull, *Options, Futures, and Other Derivatives*
- Shreve, *Stochastic Calculus for Finance*
E: Zhou's book is the standard interview-problem collection.

Q: Which paper introduced the optimal market-making model with a reservation price and inventory skew?
- Kyle (1985)
+ Avellaneda & Stoikov (2008)
- Almgren & Chriss (2000)
- Heston (1993)
E: Avellaneda and Stoikov's high-frequency market-making model.

Q: Which book focuses on labeling, purged cross-validation and backtest overfitting?
+ López de Prado, *Advances in Financial Machine Learning*
- Natenberg, *Option Volatility and Pricing*
- Harris, *Trading and Exchanges*
E: It systematised many financial-ML best practices.
:::
