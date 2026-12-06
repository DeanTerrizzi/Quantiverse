---
id: financial-ml-pitfalls
title: Labels, Leakage & Purged Cross-Validation
summary: Triple-barrier labels, meta-labeling, overlapping outcomes, the many forms of leakage, and the validation techniques built for financial data.
minutes: 38
xp: 80
tags: machine learning, labeling, leakage, cross-validation
requires: ml-foundations, backtesting
---

Most failed ML projects in finance don't fail because of the model. They fail at the **data** stage: badly defined targets, information leaking from the future, and validation schemes that flatter the result. Marcos López de Prado's *Advances in Financial Machine Learning* (2018) systematised the fixes covered here.

Three words recur. The **label** is what the model is asked to predict. **Leakage** is any way information the model couldn't have had at the time sneaks into training. **Validation** is how you estimate performance on data the model hasn't seen ([ML Foundations for Quants](#/lesson/ml-foundations)).

## What should the model predict?

The most common label is the **fixed-horizon label**: the sign of the return over the next $h$ bars, sometimes with a dead zone, such as "up if the return beats +1%". It's simple but crude:

- **It ignores the path.** A trade that would have hit its stop-loss on day 2 gets labelled a winner if the price recovers by day 10.
- **It ignores volatility.** A 1% threshold is a big move for a sleepy utility stock and noise for a volatile tech stock, and the same stock is sleepy in some years and wild in others.

**Triple-barrier labels** mimic how a trade actually ends. From each event, set three barriers:

- an **upper barrier**, the profit-take, at say $+2\sigma$;
- a **lower barrier**, the stop-loss, at $-2\sigma$;
- a **vertical barrier**, a time limit.

Here $\sigma$ is a current estimate of volatility. The label is whichever barrier is touched first: $+1$ for the upper, $-1$ for the lower, and the sign of the return (or zero) if the time limit comes first. Because the barriers scale with volatility, a label means the same thing in calm and stormy markets.

For example, a stock at 50 with a daily volatility of 1.5% gets barriers at $\pm 2 \times 1.5\% = \pm 3\%$: 51.50 and 48.50, with a 10-day time limit. If the price dips to 48.40 on day 3 and recovers to 51.00 by day 10, the triple-barrier label is $-1$: the stop-loss was hit. A 10-day fixed-horizon label would have called it a winner.

## Meta-labeling

**Meta-labeling** separates deciding the *direction* of a bet from deciding its *size*:

1. A **primary model** decides the side, long or short. It can be a simple rule, a fundamental view or another model.
2. A secondary ML model predicts **whether the primary signal will be right**, and its confidence sets the position size, or skips the trade.

For example, a momentum rule signals 100 trades, and 55 of them make money. A meta-model that keeps only 40 of those trades, 30 of them winners, raises **precision**, the fraction of trades taken that win, from 55% to 75%. The cost is **recall**, the fraction of all the winners that you caught: $30/55 \approx 55\%$.

Meta-labeling raises precision, gives the ML model an easier question (a yes-or-no about a bet someone else chose), and works on top of discretionary signals that aren't models at all.

## Overlapping labels and sample uniqueness

If each label spans 10 days and you create a label every day, consecutive labels share 9 of their 10 days of outcome. The observations are **not independent**, so the effective sample size is much smaller than the number of rows, and models overfit the duplicated information.

The **uniqueness** of a label measures how much of its outcome it shares. For each day the label spans, count how many labels cover that day, take one over that count, and average across the label's days. For example, a label whose 4 days are covered by 1, 2, 2 and 4 labels has uniqueness $(1 + \tfrac12 + \tfrac12 + \tfrac14)/4 \approx 0.56$. A label nobody overlaps has uniqueness 1.

The remedies: weight samples by uniqueness, use the **sequential bootstrap**, which prefers to draw samples that overlap the ones already drawn as little as possible, or simply sample less often ([Sample Weights & the Sequential Bootstrap](#/lesson/sample-weights)).

## Leakage

Leakage is any path by which information unavailable at prediction time reaches the model:

- **Features computed with future data.** A centred moving average uses the days after each point. Normalising a feature with the whole sample's mean and standard deviation uses the test period's statistics.
- **Revised data.** Company accounts and economic statistics get revised. Training on today's revised figures, rather than the numbers known at the time, leaks the revisions. **Point-in-time** databases store what was known when.
- **Timestamps.** A signal computed from the closing price can't be traded at that same close. Announcement times, time zones and data-vendor delays all need checking.
- **Labels overlapping** between the training and test sets.
- **Survivorship-biased universes:** testing only on companies that still exist today leaves out the ones that went bust ([Backtesting Without Lying to Yourself](#/lesson/backtesting)).
- **Hyperparameters tuned on the test set.**
- **Pretraining data, for language models.** An LLM asked to "predict" the market's reaction to 2020 news may simply remember it.

## Purged and embargoed cross-validation

Standard k-fold cross-validation shuffles time, so training folds contain information about the test folds. **Purged k-fold CV** fixes that:

1. Split the timeline into contiguous folds.
2. **Purge:** remove from the training set any observation whose label period overlaps the label period of any test observation.
3. **Embargo:** also drop a small buffer of observations *after* the test fold, because serial correlation can leak information backwards.

For example, take 1,000 daily observations with 10-day labels, in 5 folds of 200. For each test fold, purging removes about 10 training observations on each side of it, whose labels reach into the test period's outcomes, and an embargo of 1% drops another 10 just after it. [Purged & Combinatorial Cross-Validation in Code](#/lesson/purged-cv) builds this, with a lab that shows shuffled folds "finding" skill in pure noise.

**Combinatorial purged CV** (CPCV) goes further. Split the timeline into $N$ groups and test on every combination of $k$ of them, training on the rest with purging. Stitching the test results together gives many complete backtest paths rather than one: with $N = 5$ and $k = 2$ there are 10 splits, and they make 4 full paths. That gives a *distribution* of backtest performance rather than one lucky path.

:::callout warning The validation hierarchy
A walk-forward backtest is a single path through history — easy to overfit with enough tries. Cross-validation with purging gives more test samples; CPCV gives a distribution. None of them protects you if you keep tweaking until something works. Track how many experiments you've run.
:::

:::reveal Going deeper: trend-scanning labels, feature–label leakage and testing LLMs for memory
- **Trend-scanning labels.** Instead of fixing barriers, fit a straight-line trend to the prices over each of a range of future horizons, and label each point by the sign of the trend with the largest $t$-statistic. The label adapts its own horizon to the strongest trend (López de Prado, 2020).
- **When does overlap leak?** Overlapping labels alone don't leak. A training row leaks into a test row when *both* its features and its label are near-copies of the test row's. Rolling-window features make the first common, overlapping labels the second, which is why financial data leaks so easily.
- **Weights beyond uniqueness.** Samples can also be weighted by the size of the return they're attributed, so large, informative moves count more, and by age, so older data counts less as markets change.
- **Testing a language model for memory.** To check whether an LLM is remembering rather than reasoning, mask company names and dates, use models whose training data ends before the test period, or compare performance before and after the model's training cutoff. A sharp drop after the cutoff is a sign of memorisation.
:::

:::callout key Key takeaways
- Label carefully: triple-barrier labels respect the trade's path and scale with volatility, unlike fixed-horizon labels.
- Meta-labeling uses a second model to decide whether, and how much, to act on a primary signal, trading recall for precision.
- Overlapping labels make observations dependent; weight them by uniqueness, use the sequential bootstrap, or sample less often.
- Leakage comes from future-looking features, revised data, timestamps, overlapping labels, survivorship, test-set tuning and LLM pretraining.
- Use purged, embargoed cross-validation for time series, and CPCV for a distribution of results, and keep count of your experiments.
:::

:::quiz
Q: In the triple-barrier method, what does the vertical barrier represent?
+ A maximum holding period
- A volatility-scaled profit target
- A stop-loss
- A transaction-cost threshold
H: The triple barrier has an upper barrier (take profit), a lower barrier (stop loss) and a third one drawn vertically on a time axis. What limit does a vertical line on a time axis set?
E: If neither horizontal barrier is touched before the time limit, the label is set at the vertical barrier.

Q: What is the main purpose of meta-labeling?
+ To predict whether a primary model's bet will be correct, so as to size or filter it
- To choose the direction of every trade
- To label data without prices
- To remove overlapping samples
H: A primary model already chooses the direction (long or short). What is left for a second model to decide about each bet?
E: The secondary model focuses on precision and position sizing, given a side chosen elsewhere.

Q: Labels each span 20 days and are created daily. Roughly how many labels overlap any given day?
= 20 ~ 0
H: A label made on day $t$ covers days $t$ to $t + 19$. How many labels, made on consecutive days, cover any single day?
E: Each day falls inside about 20 consecutive label windows, so samples are far from independent.

Q: What does "purging" remove in purged cross-validation?
+ Training observations whose label periods overlap the test period
- Outliers from the test set
- Features with low importance
- The most recent data
H: Purging cleans the *training* set. Which training rows could contain information about the test period's outcomes?
E: Overlapping labels would let test outcomes leak into training.

Q: Which is an example of leakage?
+ Normalising a feature with the mean and std of the entire sample, including the test period
- Using lagged returns as features
- Training on data from 2010–2018 and testing on 2019–2020
- Scaling barriers by trailing volatility
H: Leakage means the model gets information it wouldn't have had at the time. Which option uses statistics computed partly from the future?
E: Full-sample statistics contain information from the future.
:::
