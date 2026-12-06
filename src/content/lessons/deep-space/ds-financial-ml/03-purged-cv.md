---
id: purged-cv
title: Purged & Combinatorial Cross-Validation in Code
summary: See leakage inflate cross-validation on pure noise, implement purged k-fold with an embargo, and build combinatorial purged CV, which turns one backtest into a distribution of them.
minutes: 40
xp: 100
tags: machine learning, cross-validation, leakage, backtesting
added: 0.5.0
requires: financial-ml-pitfalls, sample-weights
---

[Labels, Leakage & Purged Cross-Validation](#/lesson/financial-ml-pitfalls) introduced purging, embargoes and combinatorial purged cross-validation (CPCV). This lesson shows the leak happening, then implements the fixes.

## When does information leak?

Overlap alone isn't enough. Training observation $i$ leaks into test observation $j$ when **both** their features and their labels are near-duplicates: $(X_i, Y_i) \approx (X_j, Y_j)$. Financial data makes that combination common:

- Features built from rolling windows, such as moving averages, volatilities and z-scores, are **serially correlated**: $X_t \approx X_{t+1}$. Two consecutive values of a 50-day average share 49 of their 50 days.
- Labels built from overlapping future windows share most of their returns: $Y_t \approx Y_{t+1}$. Two consecutive 20-day returns share 19 of their 20 days.

Shuffle the rows into folds and every test row has near-copies of itself in the training set. A flexible model then simply *looks up* the answer, and cross-validation reports skill that doesn't exist.

The lab below does exactly that to a random walk, using a nearest-neighbour model that predicts each row from the training rows with the most similar features. Set **Label horizon h (bars)** to 1: labels don't overlap, and every scheme scores about the **True accuracy** of 50%. Raise it to 20 or more: **Shuffled k-fold** climbs far above 50% on data that's unpredictable by construction, while **Purged + embargo** stays near 50%. Compare **Contiguous k-fold**, which keeps time order but doesn't purge, and use the timeline to see which training samples purging removes. Then change **Folds**.

:::widget cv-leakage
:::

A useful diagnostic from López de Prado: if cross-validated performance keeps improving as you increase the number of folds towards the number of observations, information is leaking. More folds put more overlapping neighbours of each test row into training.

## Purged k-fold, step by step

Give every observation the span of bars its label depends on, $[t_{i,0}, t_{i,1}]$, and keep observations in time order.

1. **Split without shuffling** into $k$ contiguous test folds.
2. For each fold, find the time window its labels cover: from the earliest start to the latest end.
3. **Purge** every training observation whose span overlaps that window. That removes observations just before the fold (their labels run into it) and just after it (their labels started inside it).
4. **Embargo** observations whose spans *start* shortly after the window ends, within $h$ bars (often $h \approx 0.01T$, for $T$ bars in all). Their features may still be computed from bars inside the test window. Observations *before* the test fold need no embargo: their information was available before the test period began.

For example, take 10 observations whose labels each span two bars, observation $i$ covering bars $i$ and $i + 1$, split into 5 folds of 2. For the fold containing observations 4 and 5, the labels cover bars 4 to 6. Observations 0, 1 and 2 end before bar 4 and stay. Observation 3 ends at bar 4, and observation 6 starts at bar 6, so both are purged. With an embargo of 1 bar, observation 7, which starts at bar 7, is dropped too, leaving 0, 1, 2, 8 and 9 for training.

Score each fold with a probabilistic metric such as **log-loss**: minus the average log of the probability the model gave to what actually happened. Predicting 70% for an outcome that happens costs $-\ln 0.7 \approx 0.36$; predicting 70% for one that doesn't costs $-\ln 0.3 \approx 1.20$, so confident mistakes are punished hardest. Weight the score by the same sample weights used in training ([Sample Weights & the Sequential Bootstrap](#/lesson/sample-weights)). Check how your library handles this: some versions of scikit-learn's `cross_val_score` passed sample weights to `fit` but not to the scorer. Writing the cross-validation loop yourself, about twenty lines, removes the doubt.

Now write it:

:::exercise
id: purged-kfold
title: Purged k-fold with an embargo
--- prompt
Write `purged_kfold(spans, n_splits, embargo=0)`. Observation `i` has label span `spans[i] = (start, end)` in bar units, and observations are sorted by start.

- Split the indices `0..n-1` into `n_splits` contiguous test folds, as equal as possible: fold `f` is `range(f * n // n_splits, (f + 1) * n // n_splits)`.
- For each fold, let `lo` be the smallest start and `hi` the largest end in the fold.
- A training index `i` (not in the fold) is kept only if its span ends before the window (`end < lo`) **or** starts after the window and the embargo (`start > hi + embargo`).

Return a list of `(train, test)` pairs of index lists, both sorted.
--- starter
def purged_kfold(spans, n_splits, embargo=0):
    n = len(spans)
    folds = []
    for f in range(n_splits):
        test = list(range(f * n // n_splits, (f + 1) * n // n_splits))
        train = [i for i in range(n) if i not in test]
        folds.append((train, test))
    return folds
--- solution
def purged_kfold(spans, n_splits, embargo=0):
    n = len(spans)
    folds = []
    for f in range(n_splits):
        test = list(range(f * n // n_splits, (f + 1) * n // n_splits))
        lo = min(spans[i][0] for i in test)
        hi = max(spans[i][1] for i in test)
        in_test = set(test)
        train = [i for i in range(n) if i not in in_test and (spans[i][1] < lo or spans[i][0] > hi + embargo)]
        folds.append((train, test))
    return folds
--- tests
spans = [(t, t) for t in range(10)]
folds = purged_kfold(spans, 5)
assert [f[1] for f in folds] == [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]], "contiguous, equal test folds"
assert folds[2][0] == [0, 1, 2, 3, 6, 7, 8, 9], "labels that don't overlap need no purging"
spans = [(t, t + 2) for t in range(12)]
train, test = purged_kfold(spans, 3)[1]
assert test == [4, 5, 6, 7], "the middle fold"
assert train == [0, 1, 10, 11], f"the fold's labels cover bars 4 to 9, so spans ending at bar 4 or later and starting at bar 9 or earlier are purged; got {train}"
train, _ = purged_kfold(spans, 3, embargo=2)[1]
assert train == [0, 1], f"an embargo of 2 bars also drops the spans starting at bars 10 and 11; got {train}"
for embargo in (0, 3):
    for train, test in purged_kfold([(t, t + 4) for t in range(50)], 5, embargo):
        lo = min(t for t in test); hi = max(t + 4 for t in test)
        assert all(i + 4 < lo or i > hi + embargo for i in train), "no training span may overlap the test window or its embargo"
covered = sorted(i for _, test in purged_kfold([(t, t) for t in range(23)], 4) for i in test)
assert covered == list(range(23)), "every observation is tested exactly once"
--- hint
For each fold, compute `lo` and `hi` from the test spans, then keep training indices whose span either ends before `lo` or starts after `hi + embargo`.
:::

## Combinatorial purged cross-validation

Walk-forward testing and ordinary cross-validation both produce **one** backtest path, and so one Sharpe ratio, which is easy to overfit by trying variations until one looks good ([The Statistics of Backtest Overfitting](#/lesson/backtest-overfitting)). CPCV produces many.

1. Split the data into $N$ contiguous groups.
2. For every choice of $k$ groups as the test set, train on the other $N - k$ groups, with purging and an embargo at every boundary, and predict the $k$ test groups. There are $\binom{N}{k}$ such **splits**.
3. Every group is tested in $\binom{N-1}{k-1}$ of the splits. Stitch the predictions into **backtest paths**: path $p$ uses, for each group, that group's $p$-th test prediction. The number of complete paths is

   $$\varphi[N, k] = \frac{k}{N}\binom{N}{k} = \binom{N-1}{k-1}$$

:::symbols
**In words:** each split tests $k$ of the $N$ groups, so across all the splits there are enough test predictions to assemble this many full histories.
$\binom{N}{k}$ — "$N$ choose $k$": the number of ways to pick $k$ test groups from $N$
$\varphi[N, k]$ — the number of complete out-of-sample backtest paths
:::

A small example: with $N = 4$ groups and $k = 2$, the 6 splits test groups $(0, 1), (0, 2), (0, 3), (1, 2), (1, 3)$ and $(2, 3)$, numbered 0 to 5. Group 0 is tested in splits 0, 1 and 2; group 1 in splits 0, 3 and 4; group 2 in 1, 3 and 5; group 3 in 2, 4 and 5. The first path takes each group's first test: splits $[0, 0, 1, 2]$ for groups 0 to 3. The second takes each group's second, $[1, 3, 3, 4]$, and the third $[2, 4, 5, 5]$. That's $\varphi[4, 2] = 3$ full out-of-sample histories, each built from models trained on half the data.

In general each model trains on a fraction $1 - k/N$ of the data. With $k = 1$, CPCV collapses to ordinary cross-validation, with one path; $k = 2$ gives $N - 1$ paths while still training on most of the data. With $N = 5$, for instance, there are 10 splits and 4 paths, and each model trains on 60% of the data.

Computing a Sharpe ratio on every path gives a **distribution** of performance. A strategy whose paths disagree wildly, or whose median Sharpe ratio is unimpressive, isn't ready, however good its best path looks.

Now assemble the paths in code:

:::exercise
id: cpcv-paths
title: Assembling CPCV backtest paths
--- prompt
Write `cpcv_paths(n_groups, k)` returning `(splits, paths)`.

- `splits` lists every combination of `k` test groups out of `range(n_groups)`, as sorted tuples in lexicographic order (as `itertools.combinations` produces them).
- `paths` is a list of $\varphi = \binom{N-1}{k-1}$ paths. Path `p` is a list with one entry per group `g`: the index into `splits` of the `p`-th split (in order) whose test set contains `g`.
--- starter
from itertools import combinations

def cpcv_paths(n_groups, k):
    splits = list(combinations(range(n_groups), k))
    return splits, []
--- solution
from itertools import combinations

def cpcv_paths(n_groups, k):
    splits = list(combinations(range(n_groups), k))
    tested_in = [[s for s, groups in enumerate(splits) if g in groups] for g in range(n_groups)]
    n_paths = len(tested_in[0])
    paths = [[tested_in[g][p] for g in range(n_groups)] for p in range(n_paths)]
    return splits, paths
--- tests
from math import comb
splits, paths = cpcv_paths(6, 2)
assert len(splits) == 15 and splits[0] == (0, 1) and splits[-1] == (4, 5), "15 lexicographic splits for N = 6, k = 2"
assert len(paths) == 5, f"phi[6, 2] = 5 paths, got {len(paths)}"
assert paths[0] == [0, 0, 1, 2, 3, 4], f"path 1 uses the first split that tests each group; got {paths[0]}"
assert all(g in splits[s] for path in paths for g, s in enumerate(path)), "each entry must be a split that tests that group"
used = [(g, s) for path in paths for g, s in enumerate(path)]
assert len(used) == len(set(used)) == 15 * 2, "every (group, split) prediction is used exactly once"
for n, k in [(5, 1), (8, 3), (10, 2)]:
    s, p = cpcv_paths(n, k)
    assert len(s) == comb(n, k) and len(p) == comb(n - 1, k - 1) == k * comb(n, k) // n, f"counts for N = {n}, k = {k}"
assert cpcv_paths(5, 1)[1] == [[0, 1, 2, 3, 4]], "with k = 1 there is one path: ordinary cross-validation"
--- hint
For each group, list the indices of the splits that test it, in order. Every group appears in the same number of splits; path `p` takes entry `p` of each group's list.
:::

## Tuning without leaking

Hyperparameters need their own validation, and it must happen **inside** each training set: an inner purged cross-validation on the training folds only. Tuning against the outer test folds turns them into training data, and the estimate you report is no longer out of sample. Keep a log of every configuration tried: the number of trials is exactly what the deflated Sharpe ratio needs ([The Statistics of Backtest Overfitting](#/lesson/backtest-overfitting)).

:::reveal Going deeper: nested costs, the probability of backtest overfitting and library shortcuts
- **The cost of nesting.** Nested cross-validation with $k_{\text{out}}$ outer and $k_{\text{in}}$ inner folds, trying $m$ configurations, fits $k_{\text{out}} \times k_{\text{in}} \times m$ models. With CPCV outside, multiply by $\binom{N}{k}$ instead of $k_{\text{out}}$. Cheap models and coarse grids keep this manageable.
- **The probability of backtest overfitting.** Bailey, Borwein, López de Prado and Zhu (2017) split the history into many pieces and, for every way of dividing them in half, choose the best configuration on one half and see where it ranks on the other. The fraction of divisions in which the in-sample winner ranks below the median out of sample estimates the probability that your selection process is overfitting.
- **Why a small embargo usually suffices.** Once overlapping labels are purged, what remains after the test fold is feature overlap alone, which, as the first section showed, doesn't leak by itself. The embargo is a safety margin for features computed from test-period bars, not a second purge.
- **Library shortcuts.** scikit-learn's `TimeSeriesSplit` has a `gap` parameter that drops samples between training and test sets: a one-sided purge for walk-forward splits. It knows nothing about label spans, so you must set the gap to at least the label horizon yourself.
:::

:::callout key Key takeaways
- Leakage needs both near-duplicate features and near-duplicate labels, which rolling features and overlapping labels make common; shuffled k-fold then finds skill in pure noise.
- Purged k-fold keeps folds contiguous, removes training observations whose label spans overlap the test window, and embargoes observations that start just after it.
- Score folds with weighted log-loss, and write the loop yourself if you're unsure what your library does with weights.
- CPCV tests every combination of $k$ of $N$ groups and assembles $\varphi[N, k] = \binom{N-1}{k-1}$ backtest paths, giving a distribution of performance.
- Tune hyperparameters with an inner purged cross-validation, and log every trial.
:::

:::quiz
Q: A model is trained on observation $t$ and tested on $t + 1$. When does that leak information?
+ When both the features and the labels of the two observations are near-duplicates
- Whenever the features overlap in time
- Whenever the labels share any information
- Only when the model is linear
H: Leakage needs the model to see the answer in disguise. If only the features overlap, or only the labels, is a training row really a copy of the test row?
E: Overlapping features with independent labels, or overlapping labels with unrelated features, are not enough on their own.

Q: Why does the embargo apply only to training observations after the test fold?
+ Observations before the fold used information that was available before the test period began
- Observations before the fold are always purged entirely
- Embargoes are symmetric by definition
- Serial correlation only runs forward in time
H: Rows *after* the test fold can have features computed from test-period data. Could rows from *before* the fold have used anything from the test period?
E: Features of observations just after the test fold can be computed from test-period data.

Q: How many CPCV backtest paths do N = 10 groups with k = 2 test groups produce?
= 9
H: For $k = 2$ test groups, the number of backtest paths is $\varphi[N, 2] = N - 1$.
E: $\varphi[N, 2] = N - 1$.

Q: Cross-validated accuracy keeps rising as the number of folds grows toward the number of observations. What does that suggest?
+ Information is leaking: more folds put more overlapping neighbours of each test row into training
- The model is improving because it trains on more data
- Nothing: this is normal
- The labels are too short
H: More folds put more of each test row's overlapping neighbours into the training set. Is the rising score genuine skill or something else?
E: With proper purging, the gains from more folds level off quickly.

Q: What does CPCV report that walk-forward testing cannot?
+ A distribution of out-of-sample performance across many backtest paths
- A single, more accurate Sharpe ratio
- Performance without any training
- The optimal hyperparameters
H: Walk-forward gives one history and one result. CPCV recombines groups into many different backtest paths. What can you see with many paths that you can't with one?
E: A distribution exposes strategies whose good result depends on one lucky path.
:::
