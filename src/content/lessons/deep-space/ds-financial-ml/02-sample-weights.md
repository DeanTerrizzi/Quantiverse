---
id: sample-weights
title: Sample Weights & the Sequential Bootstrap
summary: Measure how much overlapping labels share, weight samples by their uniqueness, bootstrap without redundancy, and weight by attributed returns and recency.
minutes: 38
xp: 100
tags: machine learning, sample weights, bootstrap, overlapping labels
added: 0.5.0
requires: financial-ml-pitfalls, trees-ensembles
---

Financial labels usually span many **bars** (the time steps of the data, such as days or minutes). A triple-barrier label may take days to resolve, and a new label starts every time an event fires ([Labels, Leakage & Purged Cross-Validation](#/lesson/financial-ml-pitfalls)). Labels that overlap share outcomes, so a dataset of 10,000 rows may contain the information of only a few hundred independent observations.

Most models assume the rows are **IID**: independent and identically distributed, each a fresh draw that tells you something new. The bagging inside random forests in particular relies on it ([Trees, Ensembles & Feature Importance](#/lesson/trees-ensembles)). Given overlapping rows, models overfit the duplicated information. This lesson measures the overlap and builds weights that correct for it.

## Concurrency

Index bars by $t$ and labels by $i$, and let label $i$ span the bars $[t_{i,0}, t_{i,1}]$ whose returns decide it. Write $1_{t,i} = 1$ if label $i$ spans bar $t$, and 0 otherwise. The **concurrency** of bar $t$ is

$$c_t = \sum_i 1_{t,i}$$

:::symbols
**In words:** count how many labels depend on each bar's return.
$1_{t,i}$ — 1 if label $i$'s span includes bar $t$, otherwise 0
$c_t$ — the concurrency: the number of labels sharing bar $t$
:::

A running example: three labels span bars $\{0, 1, 2\}$, $\{1, 2\}$ and $\{3, 4, 5\}$. The concurrencies of bars 0 to 5 are 1, 2, 2, 1, 1, 1: bars 1 and 2 are each shared by the first two labels.

## Uniqueness

If $c_t$ labels share bar $t$, each owns a $1/c_t$ share of it. The **uniqueness** of label $i$ at bar $t$ is $u_{t,i} = 1_{t,i}/c_t$, and its **average uniqueness** over its lifespan is

$$\bar u_i = \frac{\sum_t u_{t,i}}{\sum_t 1_{t,i}}$$

:::symbols
**In words:** a label's average share of the bars it depends on.
$u_{t,i}$ — label $i$'s share of bar $t$
$\sum_t 1_{t,i}$ — the number of bars label $i$ spans
$\bar u_i$ — between 0 (completely redundant) and 1 (shares nothing)
:::

In the running example, the first label owns $1, \tfrac12, \tfrac12$ of its bars, an average of $\tfrac23$; the second owns $\tfrac12, \tfrac12$, an average of $\tfrac12$; the third shares nothing, so its uniqueness is 1.

$\bar u_i$ is also the reciprocal of the **harmonic mean** of $c_t$ over the label's life. Uniqueness uses label end times, which lie in the future, but that's fine: the weights are computed on the training set together with the labels, and never used to make predictions.

Two practical uses:

- **Sample weights.** Pass $\bar u_i$, or the attribution weights below, as the model's `sample_weight`, so a label that shares its outcome with nine others counts as a tenth of an observation.
- **Bagging.** A bootstrap that draws as many rows as the data has produces in-bag samples that duplicate each other, and out-of-bag samples nearly identical to in-bag ones, so out-of-bag scores are inflated. A simple fix is to draw only a fraction of rows equal to the mean uniqueness (scikit-learn's `BaggingClassifier(max_samples=…)`).

Now compute concurrency and uniqueness in code:

:::exercise
id: avg-uniqueness
title: Concurrency and average uniqueness
--- prompt
Write `average_uniqueness(spans, n_bars)`. Each span is a pair `(start, end)` of bar indices, **inclusive**, with `0 <= start <= end < n_bars`. Compute the concurrency of every bar, then return the list of average uniquenesses $\bar u_i$, one per span.
--- starter
def average_uniqueness(spans, n_bars):
    return [1.0] * len(spans)
--- solution
def average_uniqueness(spans, n_bars):
    c = [0] * n_bars
    for s, e in spans:
        for t in range(s, e + 1):
            c[t] += 1
    out = []
    for s, e in spans:
        out.append(sum(1.0 / c[t] for t in range(s, e + 1)) / (e - s + 1))
    return out
--- tests
u = average_uniqueness([(0, 2), (2, 3), (4, 5)], 6)
expected = [5 / 6, 3 / 4, 1.0]
assert all(abs(a - b) < 1e-12 for a, b in zip(u, expected)), f"expected {expected}, got {u}"
u = average_uniqueness([(0, 9)] * 4, 10)
assert all(abs(x - 0.25) < 1e-12 for x in u), "four identical labels each own a quarter"
spans = [(t, t + 9) for t in range(100)]
u = average_uniqueness(spans, 110)
assert abs(u[50] - 0.1) < 1e-12, "in the middle of daily 10-bar labels, each bar is shared by 10 labels"
assert u[0] > u[50] and u[-1] > u[50], "labels at the edges overlap less"
--- hint
First pass: add 1 to `c[t]` for every bar of every span. Second pass: for each span, average `1 / c[t]` over its bars.
:::

## The sequential bootstrap

Rather than drawing uniformly, the **sequential bootstrap** makes each draw less likely to pick labels that overlap what has already been drawn:

1. The first draw is uniform over all labels.
2. Before each further draw, compute for every candidate $j$ the average uniqueness it *would* have if added to the labels drawn so far, counting repeats: $u_{t,j} = 1_{t,j}\,/\,(1 + c^{\text{drawn}}_t)$, averaged over $j$'s span.
3. Draw $j$ with probability proportional to that average uniqueness, and repeat until the sample is full.

:::symbols
**In words:** a candidate's chance of being drawn shrinks with how much it would overlap the sample so far.
$c^{\text{drawn}}_t$ — the number of already-drawn labels that span bar $t$
$1 + c^{\text{drawn}}_t$ — the concurrency bar $t$ would have if candidate $j$ were added
:::

Repeats remain possible, but they become unlikely, so the bootstrap sample is much closer to IID.

**A worked example.** Take the running example, and suppose the first draw picks the second label, $\{1, 2\}$. For the second draw:

- The first label would share bars 1 and 2 with it: uniqueness $1, \tfrac12, \tfrac12$, average $\tfrac23$.
- The second label again would share both of its bars with itself: average $\tfrac12$.
- The third label overlaps nothing: average 1.

The three averages add up to $\tfrac{13}{6}$, so normalising gives draw probabilities $\tfrac{4}{13}$, $\tfrac{3}{13}$ and $\tfrac{6}{13}$. The redundant repeat is the least likely choice, and the label with no overlap the most likely. In López de Prado's Monte Carlo experiments, the median average uniqueness of a sample rose from about 0.6 with the standard bootstrap to about 0.7 with the sequential one.

Now code the draw probabilities:

:::exercise
id: seq-bootstrap
title: Sequential bootstrap draw probabilities
--- prompt
Write `seq_bootstrap_probs(spans, n_bars, drawn)`. `spans` are inclusive `(start, end)` bar ranges and `drawn` is the list of label indices drawn so far (it may contain repeats). Return the list of probabilities for the next draw: each candidate's average uniqueness given the labels already drawn, normalised to sum to 1. With nothing drawn yet, every label has probability $1/I$.
--- starter
def seq_bootstrap_probs(spans, n_bars, drawn):
    n = len(spans)
    return [1.0 / n] * n
--- solution
def seq_bootstrap_probs(spans, n_bars, drawn):
    c = [0] * n_bars
    for i in drawn:
        s, e = spans[i]
        for t in range(s, e + 1):
            c[t] += 1
    avg = []
    for s, e in spans:
        avg.append(sum(1.0 / (c[t] + 1) for t in range(s, e + 1)) / (e - s + 1))
    total = sum(avg)
    return [a / total for a in avg]
--- tests
spans = [(0, 2), (2, 3), (4, 5)]
p = seq_bootstrap_probs(spans, 6, [])
assert all(abs(x - 1 / 3) < 1e-12 for x in p), "the first draw is uniform"
p = seq_bootstrap_probs(spans, 6, [1])
assert all(abs(a - b) < 1e-12 for a, b in zip(p, [5 / 14, 3 / 14, 6 / 14])), f"after drawing the middle label, expected 5/14, 3/14, 6/14, got {p}"
p = seq_bootstrap_probs(spans, 6, [1, 2])
assert all(abs(a - b) < 1e-12 for a, b in zip(p, [5 / 11, 3 / 11, 3 / 11])), f"after drawing labels 2 and 3, expected 5/11, 3/11, 3/11, got {p}"
p = seq_bootstrap_probs([(0, 4), (5, 9)], 10, [0, 0, 0])
assert p[1] > 0.7, "a label drawn three times becomes much less likely than an untouched one"
assert abs(sum(seq_bootstrap_probs([(t, t + 5) for t in range(30)], 40, [3, 7, 7])) - 1) < 1e-12, "probabilities sum to 1"
--- hint
Build the concurrency of the drawn labels (counting repeats). For each candidate, average `1 / (c[t] + 1)` over its bars (the `+ 1` is the candidate itself), then divide by the total.
:::

## Weighting by attributed returns

Uniqueness treats every label the same, however much happened during its life. But labels whose outcome came with large returns are more informative than those decided by tiny moves. **Return attribution** gives each label the absolute sum of the returns it uniquely owns:

$$\tilde w_i = \left|\sum_{t=t_{i,0}}^{t_{i,1}} \frac{r_t}{c_t}\right|, \qquad w_i = \tilde w_i \,\frac{I}{\sum_j \tilde w_j}$$

:::symbols
**In words:** credit each label with its share of every return it depends on, take the size of the total, then rescale so the average weight is 1.
$r_t$ — the return of bar $t$, shared equally among the $c_t$ labels that span it
$\tilde w_i$ — label $i$'s raw weight
$I$ — the number of labels; the final weights $w_i$ add up to $I$, the scale most libraries assume
:::

For example, bars 0 to 3 return +2%, +1%, −1% and +3%. Label A spans bars 0–2 and label B spans bars 1–3, so the concurrencies are 1, 2, 2, 1. Label A gets $|0.02 + 0.005 - 0.005| = 0.02$ and label B gets $|0.005 - 0.005 + 0.03| = 0.03$. Rescaled to add up to 2, the weights are 0.8 and 1.2.

This suits labels based on the sign of the outcome. If you also have a "neutral" class for small moves, don't use it: the small-return labels would be underweighted precisely where they matter.

## Time decay

Markets evolve, so older observations may deserve less weight. A convenient form decays weights **linearly in cumulative uniqueness** rather than in calendar time, so a burst of redundant labels doesn't age the past too quickly. The newest observation keeps weight 1, and a parameter $c$ sets the oldest:

| $c$ | Effect |
|---|---|
| 1 | no decay |
| between 0 and 1 | linear decay, the oldest observation keeps weight $c$ |
| 0 | linear decay to zero for the oldest |
| below 0 | the oldest fraction $\lvert c\rvert$ of observations gets weight zero |

For example, with $c = 0.5$ and a total cumulative uniqueness of 200, an observation whose cumulative uniqueness is 100, halfway through, gets weight $0.5 + 0.5 \times 100/200 = 0.75$.

## Class weights

Rare outcomes, such as crashes, defaults or the profitable 5% of trades, are often what you care about most. Rebalance them with **class weights**, so the model can't score well by always predicting the majority class. scikit-learn's `class_weight='balanced'` gives each class the weight $n/(K\,n_k)$, for $n$ rows, $K$ classes and $n_k$ rows in class $k$; `'balanced_subsample'` does the same inside each tree of a random forest. With classes of 95% and 5%, the weights are about 0.53 and 10. Multiply class weights by the sample weights above.

:::reveal Going deeper: effective sample size, why weights matter for trees, and alternatives
- **Effective sample size.** With $n$ rows whose labels each span $h$ bars and start every bar, the mean uniqueness is about $1/h$, and the data hold roughly $n/h$ independent observations. Standard errors, and significance tests built on them, should use that number, not $n$.
- **How trees use weights.** In a weighted tree, impurity is computed from weighted class proportions, and the minimum leaf size becomes a minimum leaf *weight*. That's why the overall scale of the weights matters: rescaling them changes how much data a leaf needs.
- **Bootstrap alternatives.** The **block bootstrap** resamples contiguous blocks of time, preserving dependence within each block; it's the standard tool for dependent time series in statistics. The sequential bootstrap instead targets overlap of labels directly.
- **Down-sampling events.** Sampling labels only when something happens, such as a cumulative-sum filter firing after a move of a given size, reduces overlap at the source and makes the remaining rows more informative.
:::

:::callout key Key takeaways
- Overlapping labels share outcomes; the concurrency $c_t$ counts how many labels depend on each bar.
- A label's average uniqueness, the mean of $1/c_t$ over its span, measures how much of its outcome it owns, and makes a natural sample weight.
- Bagging on overlapping rows inflates out-of-bag scores; draw fewer rows or use the sequential bootstrap, which penalises candidates by their overlap with the sample so far.
- Return-attribution weights favour labels decided by large moves; time decay down-weights old observations by cumulative uniqueness.
- Class weights rebalance rare outcomes; multiply them by the sample weights.
:::

:::quiz
Q: Five labels each span the same 4 bars and nothing else overlaps them. What is each label's average uniqueness?
= 0.2
H: A label's uniqueness on a bar is 1 ÷ (number of labels covering that bar). Here every bar is covered by all 5 labels.
E: Every bar is shared by 5 labels, so each label owns $1/5$ of each.

Q: Why do out-of-bag scores of a random forest look too good when labels overlap?
+ Out-of-bag rows overlap in-bag rows that share their outcomes, so they are not truly unseen
- Out-of-bag rows are always the most recent
- Random forests can't handle overlapping labels at all
- The bootstrap never draws overlapping rows
H: An out-of-bag row was never drawn itself, but its neighbours that overlap it in time probably were. Is it really unseen by the model?
E: Draw fewer rows (mean uniqueness), use the sequential bootstrap, or validate with purged CV.

Q: In the sequential bootstrap, which candidate becomes least likely after a draw?
+ The label just drawn, since it overlaps itself completely
- The label with no overlap
- The longest label
- All candidates stay equally likely
H: The sequential bootstrap lowers a candidate's chance of being drawn in proportion to how much it overlaps what has already been drawn. Which candidate overlaps the sample most?
E: Repeats are allowed but penalised by their overlap with the sample so far.

Q: In the time-decay scheme, what does c = 0 mean?
+ Weights fall linearly from 1 for the newest observation to 0 for the oldest
- No decay at all
- Only the newest observation is used
- The oldest observations get the most weight
H: The decay parameter $c$ sets the weight of the oldest observation, and weights rise linearly to 1 for the newest. What is the oldest weight when $c = 0$?
E: Negative c goes further, setting the oldest observations' weights to zero.

Q: Why scale attribution weights so they sum to the number of labels?
+ Libraries assume a default weight of 1 per row, so hyperparameters such as minimum leaf weight keep their meaning
- To make the weights probabilities
- Because returns must sum to one
- It is required for log-loss to work
H: Many settings, such as minimum leaf weight, are designed assuming each row has weight 1. What scale keeps those settings meaning the same thing?
E: Only relative weights change the fit, but absolute scale interacts with regularisation settings.
:::
