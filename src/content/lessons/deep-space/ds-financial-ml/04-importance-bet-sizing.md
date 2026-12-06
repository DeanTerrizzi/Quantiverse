---
id: importance-bet-sizing
title: Feature Importance & Bet Sizing
summary: Permutation importance done out of sample, substitution effects and clustered importance, then turning predicted probabilities into position sizes that don't overtrade.
minutes: 40
xp: 100
tags: machine learning, feature importance, bet sizing, meta-labeling
added: 0.5.0
requires: purged-cv, trees-ensembles
---

Two questions remain once a model validates: **why** does it work, and **how much** should you bet on each prediction? [Trees, Ensembles & Feature Importance](#/lesson/trees-ensembles) described MDI, permutation importance and SHAP. Here we implement importance properly, and add the sizing layer that turns probabilities into positions.

## Importance is the research tool

López de Prado's "first law of backtesting" reads: *backtesting is not a research tool; feature importance is.* Rerunning backtests until one looks good is a selection process that manufactures false discoveries. Asking *which* features the model relies on, *when* they matter and *why* they should work is how you learn something you can trust. A feature that tops the ranking without an economic story is more often a leak than a discovery.

## Permutation importance, out of sample

**Mean decrease accuracy** (MDA), better called **permutation importance**, works like this:

1. Fit the model on the training folds of a purged cross-validation ([Purged & Combinatorial Cross-Validation in Code](#/lesson/purged-cv)).
2. Score it on the test fold: log-loss for classifiers, mean squared error for regressions.
3. Shuffle one feature's column within the test fold, which breaks its link to the label while keeping its distribution, and score again.
4. The importance is the loss of performance, averaged over shuffles and folds.

For example, if a model's mean squared error on a test fold is 1.00, and shuffling a momentum feature raises it to 1.08, momentum's importance is 0.08. If shuffling a size feature gives 0.99, its importance is −0.01: the model does no worse without it, and the small improvement is just noise.

Because it's measured out of sample, permutation importance can conclude that **nothing** matters, which is a useful outcome. In-sample MDI can't: every feature used in some split gets some credit. If you do use MDI, set `max_features=1`, so every feature gets a chance to split, and ignore exact zeros, which only mean the feature was never drawn.

**Single feature importance** (SFI) is the complement: train and score a model on each feature *alone*. It can't be fooled by substitutes, but it misses features that only help in combination with others.

## Substitution effects

When two features carry the same information, importance is **split** between them. Shuffle one and the model still has the other, so each looks weak, and refitting without either one in turn (**drop-column importance**) can make both look worthless. Concluding that "neither matters" is wrong. There are two fixes:

- **Clustered importance.** Group correlated features into clusters, and shuffle each **cluster** as a block, applying the same row permutation to all its columns. A common way to cluster is hierarchical clustering on the **correlation distance** $\sqrt{\tfrac12(1 - \rho)}$, which is 0 for perfectly correlated features and grows as they diverge: features with correlation 0.9 are about 0.22 apart.
- **Orthogonal features.** Standardise the features and apply **principal component analysis** (PCA), which rewrites them as uncorrelated combinations ranked by how much of their variation each explains, then measure the importance of those components. As a sanity check, the components the model finds important should be ones that explain a lot of variance; if they aren't, suspect overfitting.

Now build permutation importance that can shuffle clusters together:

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

A classifier outputs a probability, not a position. One way to convert it: treat the prediction as a test of the null hypothesis "the outcome is a coin flip". For two outcomes, with predicted probability $p$ that the bet is right,

$$z = \frac{p - \tfrac12}{\sqrt{p(1 - p)}}, \qquad m = 2\Phi(z) - 1 \in (-1, 1)$$

:::symbols
**In words:** measure how far the predicted probability is from a coin flip, in standard deviations, and map that to a position between −1 and 1.
$p$ — the predicted probability that the bet is right
$z$ — the test statistic: how many standard deviations $p$ is from $\tfrac12$
$\Phi$ — the standard normal cumulative distribution function
$m$ — the bet size, as a fraction of the maximum position
:::

$p = 0.5$ gives no bet, and confidence near 1 gives nearly a full position. For example, $p = 0.6$ gives $z = 0.1/\sqrt{0.24} \approx 0.204$ and $m = 2 \times 0.581 - 1 \approx 0.16$: a small bet. $p = 0.9$ gives $z = 0.4/0.3 \approx 1.33$ and $m \approx 0.82$.

With meta-labeling ([Labels, Leakage & Purged Cross-Validation](#/lesson/financial-ml-pitfalls)), $p$ is the probability that the primary model's side is correct: the position is the side times $m$, and $p < 0.5$ means skipping the trade. For $K$ classes, use the predicted class's probability, with $\tfrac1K$ in place of $\tfrac12$.

Three refinements stop sizing from becoming a source of noise and costs:

- **Average active bets.** Each signal stays alive until its label's barrier is hit. Rather than letting every new signal override the last, hold the **average** size of all bets still active, which smooths turnover. With active bets of 0.5, 0.2 and −0.1, the position is 0.2.
- **Discretise.** Round the size to steps, $m^* = \text{round}(m / d)\cdot d$, say with $d = 0.1$, so tiny changes in conviction don't trigger trades: a size of 0.47 becomes 0.5.
- **Size dynamically.** As the price approaches the model's forecast, the remaining expected gain shrinks, so the target position should too. A sigmoid such as $m = x / \sqrt{\omega + x^2}$, where $x$ is the gap between forecast and price, sizes the position. Choosing $\omega$ so that a gap of 2 dollars gives 95% of the maximum position gives $\omega \approx 0.43$, and then a gap of 1 dollar gives about 84%. Inverting the sigmoid gives limit prices that never lock in a loss on the way.

Now code the sizing layer:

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

:::reveal Going deeper: Kelly versus test-statistic sizing, importance over time and interactions
- **Compared with Kelly.** For an even-odds bet won with probability $p$, the Kelly fraction is $2p - 1$ ([Position Sizing & the Kelly Criterion](#/lesson/kelly)). At $p = 0.6$ that's 0.2, against 0.16 from the formula above; at $p = 0.9$, 0.8 against 0.82. The test-statistic rule bets less on weak signals, where the probability itself is least reliable, and roughly the same on strong ones.
- **Calibrate first.** Both rules assume $p$ is a real probability. Tree ensembles and boosted models are often badly calibrated. Fit a **calibration** map, such as isotonic regression, on validation data before sizing, or the sizes will be systematically too big or too small.
- **Importance over time.** Computing permutation importance separately for each year, or each market regime, shows *when* a feature works. A feature that matters only in one crisis is a weaker discovery than one that matters steadily.
- **Interactions.** SHAP interaction values split each prediction into pairwise contributions, showing which features matter only in combination: exactly what single feature importance misses.
:::

:::callout key Key takeaways
- Feature importance, not repeated backtesting, is the research tool: ask which features matter, when, and why.
- Permutation importance (MDA) is measured out of sample and can say that nothing matters; SFI tests features alone and misses interactions.
- Correlated features split their importance; shuffle clusters together, or use orthogonal components.
- Turn probabilities into sizes with $z = (p - \tfrac12)/\sqrt{p(1 - p)}$ and $m = 2\Phi(z) - 1$, and skip bets with $p \le 0.5$ under meta-labeling.
- Average active bets, discretise sizes and size dynamically, so conviction wobbles don't become costly trades.
:::

:::quiz
Q: Two features are exact copies, and the model uses both equally. What does shuffling one of them at a time show?
+ Each looks much less important than the information they share, because the model still sees the other copy
- Both look twice as important
- The model crashes
- The ranking is unaffected by duplicates
H: Shuffling one copy destroys it, but the model can still read the same information from the other copy. How much does performance drop?
E: Shuffle correlated features together as a cluster to measure their joint importance.

Q: Why can permutation importance conclude that no feature matters, while MDI can't?
+ Permutation importance is measured out of sample; MDI credits every in-sample split
- MDI is always zero
- Permutation importance ignores the labels
- MDI is only for linear models
H: MDI adds up how much each feature improved the splits on the training data, so every used feature gets some credit. Permutation importance measures the drop on unseen data. Which can come out at zero or below?
E: That ability to say "nothing works" is exactly what you want from a research tool.

Q: A meta-labeling model gives p = 0.5 that the primary signal is right. What position should you take?
= 0
H: Bet size is $m = 2\Phi(z) - 1$, where $z$ measures how far $p$ is from 0.5. A probability of exactly 0.5 means no conviction either way.
E: $z = 0$, so $m = 2\Phi(0) - 1 = 0$.

Q: Why discretise bet sizes?
+ To avoid trading on tiny changes in conviction, which costs money without adding information
- To make sizes exactly match the probabilities
- Because exchanges only accept round lots of 10%
- To increase turnover
H: Conviction wobbles a little from day to day. If every tiny wobble changes your position, what do you pay for each change, and what do you gain?
E: Averaging active bets and discretising both reduce needless trading.

Q: What is the main weakness of single feature importance (SFI)?
+ It misses features that are only useful in combination with others
- It suffers from substitution effects
- It can only be computed in sample
- It requires tree models
H: SFI tests each feature on its own. What does it miss about features that only help when combined with others?
E: Each feature is evaluated alone, so interactions are invisible to it.
:::
