---
id: financial-ml-pitfalls
title: Labels, Leakage & Purged Cross-Validation
summary: Triple-barrier labels, meta-labeling, overlapping outcomes and the validation techniques built for financial data.
minutes: 24
xp: 80
tags: machine learning, labeling, leakage, cross-validation
---

Most failed ML projects in finance don't fail because of the model. They fail at the **data** stage: badly defined targets, information leaking from the future, and validation schemes that flatter the result. Marcos López de Prado's *Advances in Financial Machine Learning* (2018) systematised the fixes covered here.

## What should the model predict?

**Fixed-horizon labels** — the sign of the return over the next $h$ bars — are common but crude: they ignore the path (a trade might hit a stop-loss along the way) and they use fixed horizons regardless of volatility.

**Triple-barrier labels** mimic how a trade actually ends. From each event, set:

- an **upper barrier** (profit-take) at, say, $+2\sigma$,
- a **lower barrier** (stop-loss) at $-2\sigma$,
- a **vertical barrier** (time limit).

The label is which barrier is touched first: $+1$, $-1$, or the sign (or zero) at the time limit. Barriers scale with current volatility, so labels mean the same thing in calm and stormy markets.

## Meta-labeling

Separate *direction* from *sizing*:

1. A primary model (rules, a fundamental view, or another model) decides the side: long or short.
2. A secondary ML model predicts **whether the primary signal will be right**, using its confidence to size the position (or skip the trade).

Meta-labeling raises precision, reduces the ML model's burden (a binary question about a given bet), and works with discretionary signals.

## Overlapping labels and sample uniqueness

If each label spans 10 days and you create a label every day, consecutive labels share 9 days of outcome. Observations are **not independent**, so effective sample size is much smaller than the row count, and models overfit the duplicated information. Remedies: weight samples by **uniqueness** (inverse of how many labels overlap them), use sequential bootstrap, or sample less frequently.

## Leakage

Leakage is any path by which information unavailable at prediction time reaches the model:

- Features computed with future data (centred moving averages, full-sample normalisation, revised fundamentals).
- Labels overlapping between training and test sets.
- Survivorship-biased universes.
- Hyperparameters tuned on the test set.
- For language models: **pretraining data** that already contains the future (an LLM asked to "predict" 2020 news reactions may simply remember them).

## Purged and embargoed cross-validation

Standard k-fold shuffles time, so training folds contain information about test folds. **Purged k-fold CV**:

1. Split the timeline into contiguous folds.
2. **Purge:** remove from the training set any observation whose label period overlaps the test fold's label period.
3. **Embargo:** also drop a small buffer of observations *after* the test fold, since serial correlation can leak information backwards.

**Combinatorial purged CV** (CPCV) generates many train/test path combinations, giving a *distribution* of backtest performance rather than one lucky path.

:::callout warning The validation hierarchy
A walk-forward backtest is a single path through history — easy to overfit with enough tries. Cross-validation with purging gives more test samples; CPCV gives a distribution. None of them protects you if you keep tweaking until something works. Track how many experiments you've run.
:::

:::quiz
Q: In the triple-barrier method, what does the vertical barrier represent?
+ A maximum holding period
- A volatility-scaled profit target
- A stop-loss
- A transaction-cost threshold
E: If neither horizontal barrier is touched before the time limit, the label is set at the vertical barrier.

Q: What is the main purpose of meta-labeling?
+ To predict whether a primary model's bet will be correct, so as to size or filter it
- To choose the direction of every trade
- To label data without prices
- To remove overlapping samples
E: The secondary model focuses on precision and position sizing, given a side chosen elsewhere.

Q: Labels each span 20 days and are created daily. Roughly how many labels overlap any given day?
= 20 ~ 0
E: Each day falls inside about 20 consecutive label windows, so samples are far from independent.

Q: What does "purging" remove in purged cross-validation?
+ Training observations whose label periods overlap the test period
- Outliers from the test set
- Features with low importance
- The most recent data
E: Overlapping labels would let test outcomes leak into training.

Q: Which is an example of leakage?
+ Normalising a feature with the mean and std of the entire sample, including the test period
- Using lagged returns as features
- Training on data from 2010–2018 and testing on 2019–2020
- Scaling barriers by trailing volatility
E: Full-sample statistics contain information from the future.
:::
