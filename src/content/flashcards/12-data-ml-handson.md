---
id: data-ml-handson
title: Research Data & Financial ML
description: Cleaning and storing market data, sampling bars, and the hands-on financial ML toolkit: fractional differencing, sample weights, purged CV and bet sizing.
icon: Database
---

Q: Adjustment factor for an r-for-1 split, and for a cash dividend D
A: Multiply all earlier prices by 1/r for a split, and by 1 − D/C for a dividend, where C is the raw close before the ex-date. Dividend factors give total-return semantics.

Q: Why store raw prices plus a corporate-actions table?
A: Back-adjusted histories change whenever a new action occurs. Raw data plus actions lets you rebuild any adjusted view, reproduce old backtests and answer "as of" queries.

Q: Survivorship bias, and its cure
A: Testing on today's surviving stocks drops bankruptcies and delistings. Use point-in-time universes with delisted names and their delisting returns.

Q: Why use median and MAD to filter bad ticks?
A: They are robust to the outliers being hunted. For normal data, 1.4826 × MAD estimates the standard deviation. Keep a window of accepted prices only and floor the scale.

Q: Time vs. tick vs. volume vs. dollar bars
A: Time bars ignore activity, so their returns are fat-tailed and clustered. Activity bars sample on a business clock and give returns closer to IID normal. Dollar bars are robust to price level and share-count changes.

Q: Which timestamp should a bar carry?
A: The time of its last trade, when the bar became known. Using the start time is look-ahead.

Q: Tick imbalance bars
A: Sign trades with the tick rule and close the bar when the cumulative imbalance |Σb| exceeds its expected size E[T]·|2P(b=1) − 1|. They sample faster when one-sided (informed) flow arrives.

Q: Symmetric CUSUM filter
A: S⁺ = max(0, S⁺ + Δp), S⁻ = min(0, S⁻ + Δp); fire an event when either crosses ±h and reset that side. Back-and-forth noise doesn't accumulate.

Q: How do Parquet files let a query skip data?
A: Each row group's column chunks store min/max statistics. Sorted files have tight ranges, so non-matching row groups are skipped (predicate pushdown).

Q: Zigzag and varint encoding
A: Zigzag maps signed to unsigned (0, −1, 1, −2 → 0, 1, 2, 3); varints store 7 bits per byte with a continuation bit. Small deltas take one byte.

Q: As-of join
A: For each trade, the latest quote at or before its time. On sorted inputs a two-pointer merge is linear. Add a staleness tolerance.

Q: Bitemporal data
A: Store both when a fact applies (valid time) and when it became known (transaction time). Backtests may only use rows known at the decision time.

Q: Fractional differencing weights
A: ω₀ = 1, ω_k = −ω_{k−1}(d − k + 1)/k. d = 1 gives returns (1, −1); 0 < d < 1 gives slowly decaying negative weights.

Q: Why fixed-width window fracdiff (FFD)?
A: Dropping weights below a threshold τ and applying the same window everywhere avoids the drift of the expanding window.

Q: Minimum stationary d, and the E-mini example
A: The smallest d whose FFD series passes an ADF test. López de Prado found about 0.35 for E-mini S&P futures, keeping a 0.995 correlation with log prices.

Q: Concurrency and average uniqueness
A: c_t = number of labels spanning bar t. Uniqueness u = 1/c_t; a label's average uniqueness is the mean of 1/c_t over its life.

Q: Sequential bootstrap
A: Draw each new sample with probability proportional to its average uniqueness given the samples already drawn. Repeats stay possible but unlikely, so samples are closer to IID.

Q: Return-attribution weights
A: w̃ = |Σ r_t / c_t| over the label's life, scaled to sum to the number of labels. Labels with large unique returns count more.

Q: Purging and embargo
A: Purge training observations whose label spans overlap the test fold's. Embargo those starting shortly after the fold (h ≈ 1% of the data). No embargo is needed before the fold.

Q: Number of CPCV backtest paths
A: φ[N, k] = (k/N)·C(N, k) = C(N−1, k−1). k = 1 is ordinary CV (one path); k = 2 gives N − 1 paths.

Q: MDI vs. MDA vs. SFI
A: MDI: in-sample impurity decrease (trees only). MDA: out-of-sample loss from permuting a feature. SFI: each feature alone, so no substitution effects but no interactions either.

Q: Substitution effects and their fix
A: Correlated features split importance, so each looks weak. Permute clusters of correlated features together, or work with orthogonal (PCA) features.

Q: Bet size from a probability
A: z = (p − ½)/√(p(1−p)), m = 2Φ(z) − 1. p = 0.5 means no bet.

Q: Two refinements to bet sizes
A: Average the sizes of all bets still active, and discretise sizes to steps, so tiny changes in conviction don't trigger trades.
