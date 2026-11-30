---
id: importance-bet-sizing
title: Feature Importance & Bet Sizing
summary: Permutation importance done out of sample, substitution effects and clustered importance, then turning predicted probabilities into position sizes that don't overtrade.
minutes: 28
xp: 100
tags: machine learning, feature importance, bet sizing, meta-labeling
added: 0.5.0
---

Two questions remain once a model validates: **why** does it work, and **how much** should you bet on each prediction? [Trees, Ensembles & Feature Importance](#/lesson/trees-ensembles) described MDI, permutation importance and SHAP. Here we implement importance properly and add the sizing layer that turns probabilities into positions.

## Importance is the research tool

López de Prado's "first law of backtesting" reads: *backtesting is not a research tool; feature importance is.* Rerunning backtests until one looks good is a selection process that manufactures false discoveries. Asking *which* features the model relies on, *when* they matter and *why* they should work is how you learn something you can trust. A feature that tops the ranking without an economic story is more often a leak than a discovery.

## Permutation importance, out of sample

**Mean decrease accuracy** (MDA), better called *permutation importance*:

1. Fit the model on the training folds of a [purged cross-validation](#/lesson/purged-cv).
2. Score it on the test fold: log-loss for classifiers, mean squared error for regressions.
3. Shuffle one feature's column within the test fold, which breaks its link to the label while keeping its distribution, and score again.
4. The importance is the loss of performance, averaged over shuffles and folds.

Because it is measured out of sample, permutation importance can conclude that **nothing** matters, which is a useful outcome. In-sample MDI can't: every feature used in some split gets some credit. (If you do use MDI, set `max_features=1` so every feature gets a chance to split, and ignore exact zeros, which only mean the feature was never drawn.)

**Single feature importance** (SFI) is the complement: train and score a model on each feature *alone*. It can't be fooled by substitutes, but it misses features that only help in combination with others.

## Substitution effects

When two features carry the same information, importance is **split** between them. Shuffle one and the model still has the other, so each looks weak, and refitting without either one in turn (drop-column importance) can make both look worthless. Concluding that "neither matters" is wrong. Two fixes:

- **Clustered importance:** group correlated features into clusters (for example, by hierarchical clustering on correlation distance) and shuffle each **cluster** as a block, with the same row permutation applied to all its columns.
- **Orthogonal features:** standardise, apply PCA and measure the importance of principal components. As a sanity check, features the model ranks as important should line up with components that explain a lot of variance; if they don't, suspect overfitting.

:::exercise
id: perm-importance
title: Permutation importance with feature clusters
--- prompt
Write `permutation_importance(predict, X, y, groups=None, n_repeats=10, seed=0)` for a fitted regression model.

- `predict(X)` returns predictions for a NumPy array `X` (rows are observations); `y` holds the true values.
- `groups` is a list of lists of column indices; by default every column is its own group.
- For each group, repeat `n_repeats` times: draw a permutation of the rows with `rng = np.random.default_rng(seed)` (one generator for the whole call), apply the **same** permutation to every column in the group, and record the mean squared error.
- A group's importance is its average shuffled MSE minus the MSE on the unshuffled data. Return one importance per group.
--- starter
import numpy as np

def permutation_importance(predict, X, y, groups=None, n_repeats=10, seed=0):
    if groups is None:
        groups = [[j] for j in range(X.shape[1])]
    return [0.0 for _ in groups]
--- solution
import numpy as np

def permutation_importance(predict, X, y, groups=None, n_repeats=10, seed=0):
    if groups is None:
        groups = [[j] for j in range(X.shape[1])]
    rng = np.random.default_rng(seed)
    base = np.mean((predict(X) - y) ** 2)
    out = []
    for cols in groups:
        losses = []
        for _ in range(n_repeats):
            perm = rng.permutation(X.shape[0])
            Xp = X.copy()
            Xp[:, cols] = X[perm][:, cols]
            losses.append(np.mean((predict(Xp) - y) ** 2))
        out.append(float(np.mean(losses) - base))
    return out
--- tests
import numpy as np
rng = np.random.default_rng(42)
n = 20_000
x0, x1 = rng.standard_normal(n), rng.standard_normal(n)
y = 2 * x0 + 0.1 * rng.standard_normal(n)
X = np.column_stack([x0, x1])
imp = permutation_importance(lambda Z: 2 * Z[:, 0], X, y)
assert abs(imp[0] - 8) < 0.8, f"shuffling x0 should add about 2^2 * 2 = 8 to the MSE, got {imp[0]:.2f}"
assert abs(imp[1]) < 1e-12, "a feature the model ignores has zero importance"
X3 = np.column_stack([x0, x1, x0.copy()])
both = lambda Z: Z[:, 0] + Z[:, 2]
imp = permutation_importance(both, X3, y)
assert abs(imp[0] - 2) < 0.3 and abs(imp[2] - 2) < 0.3, f"each copy alone looks a quarter as important: {imp}"
imp = permutation_importance(both, X3, y, groups=[[0, 2], [1]])
assert abs(imp[0] - 8) < 0.8 and abs(imp[1]) < 1e-12, f"shuffling the cluster together reveals the full importance: {imp}"
assert permutation_importance(both, X3, y, seed=3) == permutation_importance(both, X3, y, seed=3), "same seed, same answer"
--- hint
Compute the baseline MSE once. For each group, loop `n_repeats` times: `perm = rng.permutation(len(X))`, copy `X`, set `Xp[:, cols] = X[perm][:, cols]`, and record the MSE of `predict(Xp)`.
:::

## From probabilities to bet sizes

A classifier outputs a probability, not a position. Treat the prediction as a test of the null hypothesis "the outcome is a coin flip". For two outcomes with predicted probability $p$ that the bet is right,
$$z = \frac{p - \tfrac12}{\sqrt{p(1 - p)}}, \qquad m = 2\Phi(z) - 1 \in (-1, 1),$$
where $\Phi$ is the standard normal CDF. $p = 0.5$ gives no bet, and confidence near 1 gives nearly a full position. With [meta-labeling](#/lesson/financial-ml-pitfalls), $p$ is the probability that the primary model's side is correct: the position is the side times $m$, and $p < 0.5$ means skipping the trade. For $K$ classes, use the predicted class's probability with $\tfrac1K$ in place of $\tfrac12$.

Three refinements stop sizing from becoming a source of noise and costs:

- **Average active bets.** Each signal stays alive until its label's barrier is hit. Rather than letting every new signal override the last, hold the **average** size of all bets still active, which smooths turnover.
- **Discretise.** Round the size to steps, $m^* = \text{round}(m / d)\cdot d$ (say $d = 0.1$), so tiny changes in conviction don't trigger trades.
- **Size dynamically.** As the price approaches the model's forecast, the remaining expected gain shrinks, so the target position should too. A sigmoid such as $m = x / \sqrt{\omega + x^2}$, where $x$ is the gap between forecast and price, sizes the position, and inverting it gives limit prices that never lock in a loss on the way.

:::exercise
id: bet-sizing
title: Bet sizes from probabilities
--- prompt
Write three functions.

- `bet_size(p)`: the size $m = 2\Phi(z) - 1$ with $z = (p - 0.5)/\sqrt{p(1-p)}$, for $0 < p < 1$. Use `math.erf`: $\Phi(z) = \tfrac12\big(1 + \text{erf}(z/\sqrt2)\big)$.
- `discretize(m, step)`: round `m` to the nearest multiple of `step`.
- `average_active(bets, t)`: `bets` is a list of `(start, end, size)`; return the average size of the bets active at time `t` (those with `start <= t <= end`), or `0.0` if none are.
--- starter
import math

def bet_size(p):
    return 0.0

def discretize(m, step):
    return m

def average_active(bets, t):
    return 0.0
--- solution
import math

def bet_size(p):
    z = (p - 0.5) / math.sqrt(p * (1 - p))
    return 2 * (0.5 * (1 + math.erf(z / math.sqrt(2)))) - 1

def discretize(m, step):
    return round(m / step) * step

def average_active(bets, t):
    active = [size for start, end, size in bets if start <= t <= end]
    return sum(active) / len(active) if active else 0.0
--- tests
assert abs(bet_size(0.5)) < 1e-12, "a coin flip means no bet"
assert abs(bet_size(0.7) - 0.3375) < 1e-3, f"p = 0.7 gives a size of about 0.34, got {bet_size(0.7):.4f}"
assert abs(bet_size(0.3) + bet_size(0.7)) < 1e-12, "sizes are symmetric around 0.5"
assert bet_size(0.6) < bet_size(0.8) < bet_size(0.95) < 1, "more confidence, bigger bet, never above 1"
assert abs(discretize(0.3375, 0.1) - 0.3) < 1e-12 and abs(discretize(-0.68, 0.25) + 0.75) < 1e-12, "round to the nearest step"
bets = [(0, 10, 0.4), (5, 15, 0.8), (12, 20, -0.2)]
assert average_active(bets, 3) == 0.4, "one bet active"
assert abs(average_active(bets, 7) - 0.6) < 1e-12, "two bets active at t = 7"
assert abs(average_active(bets, 13) - 0.3) < 1e-12, "a new short bet pulls the average down"
assert average_active(bets, 25) == 0.0, "no active bets: flat"
--- hint
`z = (p - 0.5) / sqrt(p * (1 - p))`, then `2 * Phi(z) - 1`. Discretising is `round(m / step) * step`. For the average, collect the sizes with `start <= t <= end`.
:::

:::quiz
Q: Two features are exact copies, and the model uses both equally. What does shuffling one of them at a time show?
+ Each looks much less important than the information they share, because the model still sees the other copy
- Both look twice as important
- The model crashes
- The ranking is unaffected by duplicates
E: Shuffle correlated features together as a cluster to measure their joint importance.

Q: Why can permutation importance conclude that no feature matters, while MDI can't?
+ Permutation importance is measured out of sample; MDI credits every in-sample split
- MDI is always zero
- Permutation importance ignores the labels
- MDI is only for linear models
E: That ability to say "nothing works" is exactly what you want from a research tool.

Q: A meta-labeling model gives p = 0.5 that the primary signal is right. What position should you take?
= 0
E: $z = 0$, so $m = 2\Phi(0) - 1 = 0$.

Q: Why discretise bet sizes?
+ To avoid trading on tiny changes in conviction, which costs money without adding information
- To make sizes exactly match the probabilities
- Because exchanges only accept round lots of 10%
- To increase turnover
E: Averaging active bets and discretising both reduce needless trading.

Q: What is the main weakness of single feature importance (SFI)?
+ It misses features that are only useful in combination with others
- It suffers from substitution effects
- It can only be computed in sample
- It requires tree models
E: Each feature is evaluated alone, so interactions are invisible to it.
:::
