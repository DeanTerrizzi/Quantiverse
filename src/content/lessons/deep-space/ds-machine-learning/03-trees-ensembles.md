---
id: trees-ensembles
title: Trees, Ensembles & Feature Importance
summary: Decision trees, random forests and gradient boosting on tabular financial data — and how to tell which features matter.
minutes: 36
xp: 75
tags: machine learning, random forests, gradient boosting, shap
requires: ml-foundations, financial-ml-pitfalls
---

Most quant data is **tabular**: a table with one row per stock per date and one column per feature. On data like that, **tree ensembles**, models built by combining many decision trees, are frequently the strongest off-the-shelf models. They capture non-linear effects and **interactions** (a feature that matters only when another is high) without manual feature engineering. And because they only ever ask whether a feature is above or below a threshold, they're unaffected by any transformation that keeps the order of values, such as taking logs, and robust to outliers in features.

## Decision trees

A **decision tree** splits the data again and again with yes-or-no questions, such as "is 12-month momentum above 0.3?". Each split is chosen to make the groups it creates as **pure** as possible: as alike in their labels as it can. The final groups are the **leaves**, and a tree predicts the average label of the leaf a new example falls into.

For classification, purity is usually measured by **Gini impurity**, $1 - \sum_k p_k^2$, where $p_k$ is the fraction of the group with label $k$. It's the chance that two examples drawn at random from the group have different labels. For regression, the measure is the variance of the labels.

For example, 100 stock-months, 50 up and 50 down, have Gini impurity $1 - 0.5^2 - 0.5^2 = 0.5$. Splitting on "momentum above 0" gives 60 rows with 40 up (impurity 0.444) and 40 rows with 10 up (impurity 0.375). The weighted average is $0.6 \times 0.444 + 0.4 \times 0.375 \approx 0.417$, so the split reduces impurity by about 0.083. The tree tries every feature and threshold and picks the split with the biggest reduction.

Deep trees fit training data almost perfectly, and overfit badly: a change in a few training rows can change the whole tree. Single trees are **high-variance** learners ([ML Foundations for Quants](#/lesson/ml-foundations)).

## Bagging and random forests

**Bagging**, short for bootstrap aggregating, trains many trees, each on a **bootstrap sample** (rows drawn at random with replacement from the training data), and averages their predictions. Averaging $B$ predictors that each have variance $\sigma^2$ and pairwise correlation $\rho$ gives variance

$$\rho\sigma^2 + \frac{1 - \rho}{B}\sigma^2$$

:::symbols
**In words:** averaging cancels the part of the trees' errors that differs between them, but not the part they share.
$B$ — the number of trees
$\sigma^2$ — each tree's prediction variance
$\rho$ — the correlation between two trees' predictions
:::

More trees shrink the second term, but the first term stays however many trees you add. For example, with $\sigma^2 = 2$ and $\rho = 0.6$, 200 trees give $1.2 + 0.004 = 1.204$, and 400 trees still give 1.202. To shrink the first term, the trees must be **decorrelated**: at $\rho = 0.3$, 200 trees give about 0.607.

**Random forests** decorrelate the trees by also choosing a random subset of features to consider at each split, so that one dominant feature can't make every tree alike. They're hard to break, need little tuning, and give a free validation estimate: each bootstrap sample leaves out about 37% of the rows, and predicting those **out-of-bag** rows with only the trees that didn't see them estimates test error. In finance, remember that bootstrap samples drawn from overlapping labels aren't independent: use sample-uniqueness weights or the sequential bootstrap ([Labels, Leakage & Purged Cross-Validation](#/lesson/financial-ml-pitfalls)).

## Gradient boosting

**Boosting** builds trees one after another. Each new tree is fitted to the errors of the ensemble so far, more precisely to the negative gradient of the loss, and added with a small weight:

$$F_m(x) = F_{m-1}(x) + \nu\,h_m(x)$$

:::symbols
**In words:** the new model is the old model plus a small step in the direction that most reduces its errors.
$F_m$ — the ensemble after $m$ trees
$h_m$ — the new tree, fitted to the current errors; for squared loss these are just the residuals $y - F_{m-1}(x)$
$\nu$ — the **learning rate**, often 0.01 to 0.1: small steps that need more trees but overfit less
:::

For example, if the ensemble predicts a return of 0.2% for a stock that actually returned 1.0%, the residual 0.8% is what the next tree tries to predict, and with $\nu = 0.1$ a tree that fitted it exactly would add 0.08%.

Libraries such as XGBoost, LightGBM and CatBoost dominate tabular-data competitions. The key hyperparameters are the learning rate, the number of trees (set by **early stopping**: stop adding trees when validation error stops improving), tree depth, minimum leaf size, the fraction of rows and columns sampled for each tree, and regularisation terms. **Monotonic constraints** let you encode economic priors: for example, that predicted return must not decrease as a value signal increases.

## Feature importance

Knowing *why* a model predicts what it does is essential, both for trusting it and for spotting leakage.

- **MDI** (mean decrease in impurity) adds up the impurity reductions from all the splits on each feature, like the 0.083 above. It's fast, but biased towards features with many possible split points, such as noisy continuous ones, and it's computed on the training data.
- **MDA**, or **permutation importance**, shuffles one feature's values in the validation set and measures how much worse the model does. It's measured out of sample, works for any model, and is preferred.
- **SHAP values** split each individual prediction into contributions from each feature, using the **Shapley value** from game theory: a feature's average extra contribution over all the orders in which features could be added. The contributions add up exactly. For example, if the model's average prediction is 0.1% and it predicts 0.5% for one stock, SHAP might attribute +0.3% to momentum, +0.15% to value and −0.05% to size.

:::callout warning Substitution effects
When two features are highly correlated, importance gets split between them, and permuting one barely hurts because the other substitutes. Cluster correlated features and measure importance per cluster (clustered MDA) to avoid concluding that neither matters.
:::

## Practical recipe for a tabular alpha model

An **alpha model** predicts returns relative to the market, to decide what to buy and sell. A sensible recipe:

1. **Point-in-time features** with documented timing. Rank or z-score them across stocks on each date, so the model compares stocks rather than reacting to market-wide shifts.
2. **Targets** defined relative to the market or sector (residual returns), and scaled by volatility.
3. **Purged, embargoed validation**, with light tuning.
4. **Shallow trees**, strong subsampling and early stopping.
5. **Inspect** permutation and SHAP importance, and investigate anything surprising: it's often leakage.
6. **Evaluate the portfolio** built from the predictions, after costs, not just accuracy or $R^2$.

:::reveal Going deeper: boosting as gradient descent, the limits of trees and what the evidence says
- **Gradient descent in function space.** Friedman (2001) showed that boosting is gradient descent where each step is a tree rather than a vector. XGBoost takes second-order (Newton) steps: with $G$ and $H$ the sums of the loss's first and second derivatives over a leaf, and $\lambda$ a penalty, the leaf's value is $-G/(H + \lambda)$.
- **Out-of-bag estimates can leak.** With overlapping labels, a row's near-duplicates are usually in the bag, so out-of-bag error is optimistic for financial data. Use purged validation instead.
- **Trees can't extrapolate.** A tree's prediction is constant beyond the most extreme threshold it learned, so if a feature moves outside its historical range, as in a regime change, the model simply repeats its most extreme leaf.
- **The evidence.** Gu, Kelly and Xiu (2020) compared many models for predicting US stock returns. Trees and neural networks beat linear models, mainly by capturing interactions, yet monthly out-of-sample $R^2$ stayed well below 1%. Small statistical gains still made large differences to the portfolios built from them.
:::

:::callout key Key takeaways
- Decision trees split data into ever purer groups; deep trees overfit, so single trees are high-variance learners.
- Bagging averages trees on bootstrap samples. The variance of the average is $\rho\sigma^2 + (1 - \rho)\sigma^2/B$, so random forests decorrelate trees by sampling features.
- Gradient boosting adds small trees fitted to the current errors, controlled by the learning rate, depth and early stopping.
- Prefer out-of-sample importance: permutation importance (MDA) and SHAP, clustering correlated features to avoid substitution effects.
- Judge an alpha model by the portfolio it produces after costs, not by accuracy alone.
:::

:::quiz
Q: Why do random forests sample a subset of features at each split?
+ To decorrelate the trees so averaging reduces variance more
- To speed up training only
- To reduce bias
- To make trees deeper
H: Averaging many trees only cancels their errors if the trees make *different* errors. If every tree could pick the same strongest feature first, how similar would they be?
E: Averaging helps less when trees are correlated; feature subsampling breaks the correlation.

Q: 100 trees each have prediction variance 1 and pairwise correlation 0.3. What is the variance of their average?
= 0.3 + 0.7/100
H: The variance of an average of $B$ equally correlated predictions is $\rho\,\sigma^2 + (1 - \rho)\,\sigma^2/B$.
E: $\rho\sigma^2 + (1 - \rho)\sigma^2/B = 0.3 + 0.007 = 0.307$.

Q: Which feature-importance method is computed out-of-sample and is model-agnostic?
- MDI
+ Permutation importance (MDA)
- Tree depth
- Number of splits
H: Which method works by shuffling one feature on validation data and measuring how much worse the model does, whatever the model is?
E: Shuffling a feature on validation data and measuring the performance drop works for any model.

Q: In gradient boosting, each new tree is fitted to…
+ The errors (negative gradients) of the current ensemble
- A fresh bootstrap sample of the original targets
- Only the most important feature
- The test set
H: Boosting builds the ensemble step by step, with each new tree fixing what the current ensemble gets wrong. What does the new tree try to predict?
E: Boosting corrects the ensemble's mistakes step by step.

Q: Two features are 0.95 correlated and both genuinely useful. What can happen to their individual permutation importances?
+ Both can look small, because each substitutes for the other
- Both look large
- One becomes negative infinity
H: If you shuffle one of two near-identical features, the model can lean on the other. What does that do to the measured drop for each?
E: Substitution effects mask importance; cluster correlated features first.
:::
