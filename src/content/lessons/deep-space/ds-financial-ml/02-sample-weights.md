---
id: sample-weights
title: Sample Weights & the Sequential Bootstrap
summary: Measure how much overlapping labels share, weight samples by their uniqueness, bootstrap without redundancy, and weight by attributed returns and recency.
minutes: 26
xp: 100
tags: machine learning, sample weights, bootstrap, overlapping labels
added: 0.5.0
---

Financial labels usually span many bars: a [triple-barrier label](#/lesson/financial-ml-pitfalls) may take days to resolve, and a new label starts every time an event fires. Labels that overlap share outcomes, so a dataset of 10,000 rows may contain the information of a few hundred independent observations. Models that assume IID rows, and the bagging inside random forests in particular, overfit that duplicated information. This lesson measures the overlap and builds weights that correct for it.

## Concurrency

Index bars by $t$ and labels by $i$, and let label $i$ span the bars $[t_{i,0}, t_{i,1}]$ whose returns decide it. Define the indicator $1_{t,i} = 1$ if label $i$ spans bar $t$, and the **concurrency** of bar $t$:
$$c_t = \sum_i 1_{t,i},$$
the number of labels that depend on bar $t$'s return.

## Uniqueness

If $c_t$ labels share bar $t$, each owns a $1/c_t$ share of it. The **uniqueness** of label $i$ at bar $t$ is $u_{t,i} = 1_{t,i}/c_t$, and its **average uniqueness** over its lifespan is
$$\bar u_i = \frac{\sum_t u_{t,i}}{\sum_t 1_{t,i}},$$
a number between 0 (completely redundant) and 1 (shares nothing). $\bar u_i$ is the reciprocal of the harmonic mean of $c_t$ over the label's life. Uniqueness uses label end times, which lie in the future, but that's fine: weights are computed on the training set together with the labels and never used to make predictions.

Two practical uses:

- **Sample weights.** Pass $\bar u_i$ (or the attribution weights below) as `sample_weight`, so a label that shares its outcome with nine others counts as a tenth of an observation.
- **Bagging.** A bootstrap that draws as many rows as the data has produces in-bag samples that duplicate each other, and out-of-bag samples nearly identical to in-bag ones, so out-of-bag scores are inflated. A simple fix is to draw only a fraction equal to the mean uniqueness (scikit-learn's `BaggingClassifier(max_samples=…)`).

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
2. Before each further draw, compute for every candidate $j$ the average uniqueness it *would* have if added to the labels drawn so far (counting repeats): $u_{t,j} = 1_{t,j}\,/\,(1 + c^{\text{drawn}}_t)$, averaged over $j$'s span.
3. Draw $j$ with probability proportional to that average uniqueness, and repeat until the sample is full.

Repeats remain possible, but they become unlikely, so the bootstrap sample is much closer to IID.

**A worked example.** Three labels span bars $\{0, 1, 2\}$, $\{2, 3\}$ and $\{4, 5\}$. Suppose the first draw picks label 2 (the middle one). For the second draw:

- Label 1 would share bar 2 with label 2: uniqueness $1, 1, \tfrac12$, average $\tfrac56$.
- Label 2 again would share both of its bars with itself: average $\tfrac12$.
- Label 3 overlaps nothing: average $1$.

Normalising $\left(\tfrac56, \tfrac12, 1\right)$ gives draw probabilities $\left(\tfrac{5}{14}, \tfrac{3}{14}, \tfrac{6}{14}\right)$. The redundant choice is the least likely, and the label with no overlap the most likely. In López de Prado's Monte Carlo experiments, the median average uniqueness of a sample rose from about 0.6 with the standard bootstrap to about 0.7 with the sequential one.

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

Uniqueness treats every label the same however much happened during its life. Labels whose outcome came with large returns are more informative than those decided by tiny moves. **Return attribution** gives each label the absolute sum of the returns it uniquely owns:
$$\tilde w_i = \left|\sum_{t=t_{i,0}}^{t_{i,1}} \frac{r_t}{c_t}\right|, \qquad w_i = \tilde w_i \,\frac{I}{\sum_j \tilde w_j},$$
scaled so the weights sum to the number of labels $I$, the scale most libraries assume. This suits labels based on the sign of the outcome. If you also have a "neutral" class for small moves, don't use it: the small-return labels would be underweighted precisely where they matter.

## Time decay

Markets evolve, so older observations may deserve less weight. A convenient form decays weights **linearly in cumulative uniqueness** rather than calendar time, so a burst of redundant labels doesn't age the past too quickly. The newest observation keeps weight 1, and a parameter $c$ sets the oldest:

| $c$ | Effect |
|---|---|
| 1 | no decay |
| between 0 and 1 | linear decay, the oldest observation keeps weight $c$ |
| 0 | linear decay to zero for the oldest |
| below 0 | the oldest fraction $|c|$ of observations gets weight zero |

## Class weights

Rare outcomes, such as crashes, defaults or the profitable 5% of trades, are often what you care about most. Rebalance them with class weights (scikit-learn's `class_weight='balanced'`, or `'balanced_subsample'` inside a random forest) so the model can't score well by always predicting the majority class. Multiply class weights with the sample weights above.

:::quiz
Q: Five labels each span the same 4 bars and nothing else overlaps them. What is each label's average uniqueness?
= 0.2
E: Every bar is shared by 5 labels, so each label owns $1/5$ of each.

Q: Why do out-of-bag scores of a random forest look too good when labels overlap?
+ Out-of-bag rows overlap in-bag rows that share their outcomes, so they are not truly unseen
- Out-of-bag rows are always the most recent
- Random forests can't handle overlapping labels at all
- The bootstrap never draws overlapping rows
E: Draw fewer rows (mean uniqueness), use the sequential bootstrap, or validate with purged CV.

Q: In the sequential bootstrap, which candidate becomes least likely after a draw?
+ The label just drawn, since it overlaps itself completely
- The label with no overlap
- The longest label
- All candidates stay equally likely
E: Repeats are allowed but penalised by their overlap with the sample so far.

Q: In the time-decay scheme, what does c = 0 mean?
+ Weights fall linearly from 1 for the newest observation to 0 for the oldest
- No decay at all
- Only the newest observation is used
- The oldest observations get the most weight
E: Negative c goes further, setting the oldest observations' weights to zero.

Q: Why scale attribution weights so they sum to the number of labels?
+ Libraries assume a default weight of 1 per row, so hyperparameters such as minimum leaf weight keep their meaning
- To make the weights probabilities
- Because returns must sum to one
- It is required for log-loss to work
E: Only relative weights change the fit, but absolute scale interacts with regularisation settings.
:::
