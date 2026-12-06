---
id: what-is-quant
title: What Is Quantitative Finance?
summary: The field, its history, and the mindset that separates quants from everyone else.
minutes: 14
xp: 40
tags: careers, history, mindset
---

**Quantitative finance** is using maths, data and computers to make decisions about money. The people who do it are called **quants**. They work out what financial products are worth, measure how much could go wrong, and look for small, repeatable advantages hidden in noisy market data.

You don't need any background to start. This first lesson explains what quants do and how they think; the next ones build the skills one step at a time, from fractions all the way to research-level models.

Some questions quants answer every day:

- A **hedge fund** (an investment firm that runs money for wealthy clients and institutions) has a billion dollars. What should it buy, and how much?
- A bank has sold someone an **option**, a contract that pays out if a price moves a certain way. What is a fair price for it, and how does the bank protect itself if the price moves?
- A trading firm offers to buy and sell thousands of different investments every second. At what prices, so that it makes money on average without taking on too much risk?

In each case, quants built the models and the software behind the answer.

## A one-page history

Quant finance is younger than you might think. Don't worry if the names below mean nothing yet: each one gets its own lesson later, and you can tap any underlined word for a quick definition.

| Year | Milestone | Why it matters |
|---|---|---|
| 1900 | Louis Bachelier describes prices as a random walk | The first mathematical theory of markets: prices move by chance, step by step |
| 1952 | Harry Markowitz, *Portfolio Selection* | Spreading money across investments (diversification) becomes mathematics: risk can be measured and reduced |
| 1964 | William Sharpe's CAPM | A price for risk: investments that move more with the whole market should earn more |
| 1973 | Black, Scholes and Merton price options | An option's payoff can be copied with a trading strategy, so its price can be calculated; option markets explode |
| 1980s | Statistical arbitrage and the first quant funds | Firms profit from many small, statistically reliable price mistakes at once |
| 1998 | The fund Long-Term Capital Management collapses | A lesson in borrowing too much and trusting a model too far, still studied by every quant |
| 2000s | Electronic markets and high-frequency trading | Speed and the fine detail of how trades happen become core quant skills |
| 2010s–now | Machine learning, new kinds of data, large language models | Huge datasets with very little real signal in them: careful research matters more than ever |

:::callout history Fun fact
Bachelier's 1900 thesis was largely ignored for over fifty years. It was rediscovered in the 1950s and now underpins the whole theory of option pricing.
:::

## What do quants actually do?

Almost every quant job mixes three activities:

1. **Model.** Describe part of the world with maths. What is this option worth? How much could this portfolio (a collection of investments) lose tomorrow? How likely is this borrower to stop repaying?
2. **Research.** Search data for an **edge**: a pattern that predicts future prices well enough to make money after trading costs. Then try very hard to prove the pattern is a fluke.
3. **Build.** Turn models into fast, reliable, tested software that trades, protects positions or reports risk "in production", which means live, with real money.

Different jobs weight these differently:

- A **quant researcher** spends most of their time on research.
- A **quant developer** spends most of their time building.
- A **quant trader** combines models with fast decisions while the market is open.
- A **risk quant** models what can go wrong and checks other people's models.

The Mission Control track covers each role, and how to get hired into it.

## The quant mindset

Tools change; the mindset doesn't. Four habits define it.

- **Think in ranges, not single guesses.** "The stock will go up tomorrow" is an opinion. A quant says something like: "Tomorrow's move is a gamble whose average is +0.03% and whose typical size is 1.8%, in either direction." That describes the whole range of possible outcomes and how likely each is, which is called a **probability distribution**. Unlike an opinion, it can be tested against data.
- **Expected value drives decisions.** The **expected value** of a bet is what it pays on average if you could repeat it many times. A bet that wins only 40% of the time can be excellent if its wins are big enough. You'll learn to work this out without thinking.
- **Edge is small; repetition makes it big.** Most real trading advantages are tiny, often a fraction of a percent per trade. They become profitable by being applied many times, to many independent bets.
- **Be your own harshest critic.** Markets are noisy. Search long enough and you'll always find a pattern that *would have* worked in the past, purely by luck. Good quants assume they are fooling themselves until the evidence says otherwise.

:::callout key Key idea
A quant's job isn't to predict the future perfectly. It's to make decisions whose **expected value is positive** and whose **risk is understood**, over and over again.
:::

## A tiny taste: expected value

Here's the most important calculation in the course, in its simplest form.

:::callout example Worked example: should you play?
A game costs \$1. You roll a fair die: if it shows a six you win \$5; otherwise you win nothing.
1. The chance of a six is $\tfrac16$. The chance of anything else is $\tfrac56$.
2. Expected payout: each outcome's chance times what it pays, added up: $\tfrac16 \times 5 + \tfrac56 \times 0 \approx 0.833$ dollars.
3. Compare with the price: you pay \$1 to receive \$0.83 on average, so you lose about **17 cents per game**.
:::

A casino would happily offer this game. A quant would decline to play it, or better, offer to *be the casino*: to be the one who takes everybody's dollar and pays out the \$5 prizes.

"Chance times payoff, compared with the price" is the seed of option pricing, insurance, market making and every trading strategy in this course.

## How this app takes you there

Quantiverse has five tracks:

- **Launchpad** (beginner): a maths warm-up from zero, then probability, statistics, calculus, linear algebra, returns, bonds, Python and engineering basics.
- **Orbit** (intermediate): random processes, options and other derivatives, Black–Scholes, portfolio theory, time series, simulation and risk.
- **Engine Room** (developer): modern C++, numerical engines, performance engineering and trading-system design.
- **Deep Space** (advanced): stochastic calculus, exotic and American options, interest-rate and credit models, market microstructure, machine learning and research rigour.
- **Mission Control** (career): roles, firms, interviews, projects and a study plan.

Each lesson mixes explanation, interactive labs, quizzes and coding. Every question has an optional hint if you get stuck. Use the Practice Arena for interview problems, Labs to build intuition, Flashcards to make formulas stick, and the Glossary whenever a word stops you.

:::callout key Key takeaways
- A quant uses maths, data and code to price products, measure risk and find small edges.
- The job is a mix of modelling, research and building software.
- Think in ranges and probabilities, decide by expected value, and doubt your own results.
- Expected value is each outcome's chance times its payoff, added up. Compare it with the price.
:::

:::quiz
Q: Who first modelled stock prices as a random walk?
- Harry Markowitz
+ Louis Bachelier
- Fischer Black
- Eugene Fama
H: Look for the French mathematician whose 1900 thesis came decades before the others' famous work.
E: Louis Bachelier's 1900 thesis, *Théorie de la spéculation*, modelled prices with what we now call Brownian motion.

Q: A game costs \$2. You flip a fair coin: heads pays \$5, tails pays \$0. What is the expected profit per game (in dollars)?
= 0.5
H: Expected payout = for each outcome, its probability × what it pays, all added up. Then subtract the \$2 it costs to play.
E: Expected payout is $0.5 \times 5 + 0.5 \times 0 = 2.5$ dollars. Subtract the \$2 cost to get an expected profit of \$0.50 per game.

Q: Which statement best captures the quant mindset?
- Quants aim to predict prices perfectly
+ Quants make many positive-expected-value decisions with understood risk
- Quants avoid all risk
- Quants rely mainly on intuition and news
H: Nobody can predict prices perfectly. Think about how a casino makes money: a small edge, repeated many times, with the risk kept under control.
E: Perfect prediction is impossible. The goal is a repeatable statistical edge, sized sensibly, applied many times.

Q: Which of these are core activities of most quant roles? (Select all that apply.)
+ Building mathematical models
+ Researching data for predictive signals
+ Writing reliable software
- Marketing financial products to retail clients
H: Quants model, research and build. Which option is a sales job instead?
E: Modelling, research and building are the three pillars. Different roles weight them differently.
:::
