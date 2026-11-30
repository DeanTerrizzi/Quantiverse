---
id: what-is-quant
title: What Is Quantitative Finance?
summary: The field, its history, and the mindset that separates quants from everyone else.
minutes: 12
xp: 40
tags: careers, history, mindset
---

Quantitative finance is the art of turning markets into mathematics — and mathematics back into decisions. A **quant** uses probability, statistics, programming and economic reasoning to price securities, measure risk, and find repeatable edges in noisy data.

If you have ever wondered how a hedge fund decides what to buy, how a bank knows what an option is worth, or how a trading firm can quote prices on thousands of instruments every second, the answer is: quants built the models and the machines.

## A one-page history

Modern quant finance is younger than you might think:

| Year | Milestone | Why it matters |
|---|---|---|
| 1900 | Louis Bachelier models prices as a random walk | The first mathematical theory of markets — Brownian motion, five years before Einstein |
| 1952 | Harry Markowitz, *Portfolio Selection* | Diversification becomes mathematics: risk is variance, and correlation is everything |
| 1964 | William Sharpe's CAPM | A price for risk: expected return depends on beta |
| 1973 | Black, Scholes & Merton option pricing | Options can be *replicated*, so they can be *priced* — derivatives markets explode |
| 1980s | Statistical arbitrage, early quant funds | Firms trade small, statistically reliable mispricings at scale |
| 1998 | Long-Term Capital Management collapses | A lesson in leverage, correlation and model risk that every quant still studies |
| 2000s | Electronic markets and high-frequency trading | Speed, microstructure and engineering become core quant skills |
| 2010s–now | Machine learning, alternative data, LLMs | Huge datasets, low signal-to-noise — research rigor matters more than ever |

:::callout history Fun fact
Bachelier's 1900 thesis was largely ignored for over fifty years. It was rediscovered in the 1950s and now underpins the entire theory of option pricing.
:::

## What do quants actually do?

Almost every quant job is some mix of three activities:

1. **Model** — describe the world with mathematics. What is this option worth? How volatile will this portfolio be tomorrow? What is the probability this borrower defaults?
2. **Research** — search data for *edge*: patterns that predict future prices well enough to profit after costs. Then try very hard to prove yourself wrong.
3. **Build** — turn models into fast, reliable, tested software that trades, hedges or reports risk in production.

Different roles weight these differently. A *quant researcher* lives in research, a *quant developer* lives in build, a *quant trader* blends modelling with real-time decision making, and a *risk quant* models what can go wrong. You'll meet them all in the Mission Control track.

## The quant mindset

Tools change; the mindset doesn't. Four habits define it:

- **Think in distributions, not point forecasts.** "The stock will go up" is an opinion. "The 1-day return has mean 0.03% and standard deviation 1.8%" is a model you can test and trade.
- **Expected value drives decisions.** A bet that wins 40% of the time can be excellent if the payoff is large enough. You will learn to compute and compare expected values instinctively.
- **Edge is small; breadth is big.** Most real trading edges are tiny — a fraction of a percent. They become profitable by being applied *many* times, independently.
- **Be your own harshest critic.** Markets are noisy. With enough searching you can always find a pattern that worked in the past. Great quants assume they are fooling themselves until the evidence says otherwise.

:::callout key Key idea
A quant's job is not to predict the future perfectly. It's to make decisions whose **expected value is positive** and whose **risk is understood** — over and over again.
:::

## A tiny taste: expected value

Suppose a game costs \$1 to play. You roll a fair die and win \$5 if it shows a six, otherwise nothing. Should you play?

The expected payout is $\frac{1}{6} \times 5 = 0.833$ dollars, which is less than the \$1 cost. On average you lose about 17 cents per game. A casino would happily offer this game; a quant would decline it — or, better, offer to *be the house*.

This simple calculation — probability times payoff, compared against price — is the seed of option pricing, insurance, market making and every trading strategy you'll study.

## How this app will take you there

Quantiverse is organised into five tracks:

- **Launchpad** (beginner): probability, statistics, calculus, linear algebra, returns, bonds, Python and engineering basics.
- **Orbit** (intermediate): stochastic processes, derivatives, Black–Scholes, portfolio theory, time series, Monte Carlo and risk.
- **Engine Room** (developer): modern C++, numerical engines, performance engineering and trading-system design.
- **Deep Space** (advanced): stochastic calculus, exotic and American options, interest-rate and credit models, market microstructure, machine learning and research rigor.
- **Mission Control** (career): roles, firms, interviews, projects and a study plan.

Each lesson mixes explanation, interactive labs, quizzes and coding. Use the Practice Arena for interview problems, Labs to build intuition, and Flashcards to make formulas stick.

:::quiz
Q: Who first modelled stock prices as a random walk?
- Harry Markowitz
+ Louis Bachelier
- Fischer Black
- Eugene Fama
E: Louis Bachelier's 1900 thesis, *Théorie de la spéculation*, modelled prices with what we now call Brownian motion.

Q: A game costs \$2. You flip a fair coin: heads pays \$5, tails pays \$0. What is the expected profit per game (in dollars)?
= 0.5
E: Expected payout is $0.5 \times 5 = 2.5$; subtract the \$2 cost to get an expected profit of \$0.50.

Q: Which statement best captures the quant mindset?
- Quants aim to predict prices perfectly
+ Quants make many positive-expected-value decisions with understood risk
- Quants avoid all risk
- Quants rely mainly on intuition and news
E: Perfect prediction is impossible. The goal is a repeatable statistical edge, sized sensibly, applied many times.

Q: Which of these are core activities of most quant roles? (Select all that apply.)
+ Building mathematical models
+ Researching data for predictive signals
+ Writing reliable software
- Marketing financial products to retail clients
E: Modelling, research and building are the three pillars. Different roles weight them differently.
:::
