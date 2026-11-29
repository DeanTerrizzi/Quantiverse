---
id: trees-ensembles
title: Trees, Ensembles & Feature Importance
summary: Decision trees, random forests and gradient boosting on tabular financial data — and how to tell which features matter.
minutes: 22
xp: 75
tags: machine learning, random forests, gradient boosting, shap
---

For tabular data — the kind quants work with most — tree ensembles are frequently the strongest off-the-shelf models. They capture non-linearities and interactions without manual feature engineering, and they're robust to monotone transformations and outliers in features.

## Decision trees

A tree recursively splits the feature space ("is momentum > 0.3?") to make leaves as pure as possible (lowest variance for regression, lowest impurity for classification). Deep trees fit training data almost perfectly — and overfit badly. Single trees are high-variance learners.

## Bagging and random forests

**Bagging** trains many trees on bootstrap samples and averages them. Averaging $B$ predictors with variance $\sigma^2$ and pairwise correlation $\rho$ gives variance
$$\rho\sigma^2 + \frac{1 - \rho}{B}\sigma^2.$$
More trees shrink the second term; to shrink the first, the trees must be **decorrelated**.

**Random forests** decorrelate by also sampling a random subset of features at each split. They're hard to break, need little tuning, and provide out-of-bag error estimates for free. In finance, remember that bootstrap samples drawn from overlapping labels are not independent — use sample-uniqueness weights or sequential bootstrap.

## Gradient boosting

**Boosting** builds trees sequentially, each fitting the errors (gradients of the loss) of the ensemble so far, with a small learning rate:
$$F_m(x) = F_{m-1}(x) + \nu\,h_m(x).$$
Implementations like XGBoost, LightGBM and CatBoost dominate tabular-data competitions. Key hyperparameters: learning rate, number of trees (use early stopping), tree depth, minimum leaf size, subsampling of rows and columns, and regularisation terms. **Monotonic constraints** let you encode economic priors (e.g. predicted return must not decrease with a value signal).

## Feature importance

Knowing *why* a model predicts what it does is essential for trust and for spotting leakage.

- **MDI (mean decrease in impurity):** sums impurity reductions from splits on each feature. Fast, but biased toward high-cardinality and noisy continuous features, and computed in-sample.
- **MDA / permutation importance:** shuffle one feature in the validation set and measure the drop in performance. Out-of-sample and model-agnostic — preferred.
- **SHAP values:** game-theoretic attributions of each prediction to features, with consistent local and global explanations.

:::callout warning Substitution effects
When two features are highly correlated, importance gets split between them, and permuting one barely hurts because the other substitutes. Cluster correlated features and measure importance per cluster (clustered MDA) to avoid concluding that neither matters.
:::

## Practical recipe for a tabular alpha model

1. Point-in-time features with documented timing; rank or z-score them cross-sectionally each date.
2. Targets defined net of market or sector (residual returns), volatility-scaled.
3. Purged, embargoed validation; tune lightly.
4. Prefer shallow trees, strong subsampling and early stopping.
5. Inspect permutation/SHAP importance; investigate anything surprising — it's often leakage.
6. Evaluate the **portfolio** built from predictions, with costs, not just accuracy or $R^2$.

:::quiz
Q: Why do random forests sample a subset of features at each split?
+ To decorrelate the trees so averaging reduces variance more
- To speed up training only
- To reduce bias
- To make trees deeper
E: Averaging helps less when trees are correlated; feature subsampling breaks the correlation.

Q: 100 trees each have prediction variance 1 and pairwise correlation 0.3. What is the variance of their average?
= 0.3 + 0.7/100
E: $\rho\sigma^2 + (1 - \rho)\sigma^2/B = 0.3 + 0.007 = 0.307$.

Q: Which feature-importance method is computed out-of-sample and is model-agnostic?
- MDI
+ Permutation importance (MDA)
- Tree depth
- Number of splits
E: Shuffling a feature on validation data and measuring the performance drop works for any model.

Q: In gradient boosting, each new tree is fitted to…
+ The errors (negative gradients) of the current ensemble
- A fresh bootstrap sample of the original targets
- Only the most important feature
- The test set
E: Boosting corrects the ensemble's mistakes step by step.

Q: Two features are 0.95 correlated and both genuinely useful. What can happen to their individual permutation importances?
+ Both can look small, because each substitutes for the other
- Both look large
- One becomes negative infinity
E: Substitution effects mask importance; cluster correlated features first.
:::
