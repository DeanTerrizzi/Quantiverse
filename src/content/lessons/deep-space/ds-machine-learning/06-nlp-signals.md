---
id: nlp-signals
title: Text as Data — NLP Signals
summary: From word counts to transformers. Sentiment from news, filings and earnings calls, embeddings and LLMs, and backtesting text signals without fooling yourself.
minutes: 26
xp: 85
tags: nlp, sentiment, llm, alternative data, signals
added: 0.2.0
---

Information usually reaches markets as **text** first: a headline, an earnings release, a central-bank statement, an analyst downgrade. Turning text into numbers that predict returns is one of the most active areas of quant research. Large language models (LLMs) have made the tools far more powerful, and the pitfalls more subtle.

## Sources of text

- **News and wires:** fast, short and high-volume. Signals decay within minutes to days.
- **Corporate filings** (10-K, 10-Q, 8-K): long and slow. Changes in wording from one year to the next carry signal.
- **Earnings call transcripts:** tone, hedging language, and how management answers analysts' questions.
- **Central-bank communication:** hawkish or dovish wording moves rates markets.
- **Social media and forums:** noisy and prone to manipulation, but occasionally they move prices (the 2021 meme-stock episode).

## Bag of words and dictionaries

The simplest approach counts words from lists. **Tone** is often defined as
$$\text{tone} = \frac{\#\text{positive} - \#\text{negative}}{\#\text{positive} + \#\text{negative}}.$$
Dictionaries must fit the domain. Loughran and McDonald (2011) showed that general-purpose word lists misclassify finance language. Words like *liability*, *tax*, *cost* and *capital* count as "negative" in a psychology dictionary, but are neutral in a 10-K. Their finance-specific lists are still a standard baseline. **TF-IDF** weighting down-weights words that appear everywhere, and boilerplate is the enemy of signal.

## Embeddings and transformers

Word lists ignore context: "not good" and "good" differ by one word. **Embeddings** map text to vectors in which similar meanings sit close together. **Transformer** models such as BERT read whole sentences. Finance-tuned variants (FinBERT and others) classify sentiment far better than dictionaries. LLMs go further:

- **Zero-shot scoring:** ask a model whether a headline is good or bad news for the company.
- **Extraction:** pull guidance numbers, risk factors or topics out of long documents.
- **Similarity:** embed this quarter's filing and last year's, and measure how much the language changed.

Lopez-Lira and Tang (2023) found that ChatGPT's scores of news headlines predicted next-day stock returns, more strongly than older sentiment measures. It is one of many papers showing LLMs add information, alongside debate about how much survives costs and look-ahead.

## From text to a tradable signal

1. **Timestamp everything.** When could you *actually* have read this text? Use publication time and add realistic processing latency.
2. **Map entities.** Which tickers does the text refer to? Watch for name changes, subsidiaries and ambiguous names.
3. **Measure novelty.** Repeated or stale stories carry little new information. Compare each story with recent ones.
4. **Aggregate.** Combine scores per stock with decay over time, e.g. exponentially weighted sentiment.
5. **Neutralise and rank.** Strip out market, sector and size effects, then rank stocks cross-sectionally.
6. **Evaluate** with the **information coefficient** (IC), the rank correlation between signal and forward returns, plus its decay across horizons and the turnover it implies.

:::callout warning Look-ahead bias, LLM edition
An LLM trained on data up to 2024 may have *read about* the outcomes you are trying to predict in a 2019 backtest. It can "predict" returns by remembering them. Glasserman and Lin (2023) examine exactly this effect for GPT-based sentiment. Defences: evaluate only on data after the model's training cutoff, use point-in-time models, strip identifying details from texts, and treat stellar in-sample results with suspicion.
:::

:::exercise
id: text-tone
title: Dictionary tone score
--- prompt
Write `tone(text, positive, negative)`. Lowercase the text and extract words with `re.findall(r"[a-z']+", ...)`. Count matches against the two word sets and return $(P - N)/(P + N)$, or `0.0` when there are no matches.
--- starter
import re

def tone(text, positive, negative):
    words = re.findall(r"[a-z']+", text.lower())
    # count positive and negative words
    pass

print(tone("Strong growth, record margins, but rising costs.", {"strong", "growth", "record"}, {"rising", "costs"}))
--- solution
import re

def tone(text, positive, negative):
    words = re.findall(r"[a-z']+", text.lower())
    p = sum(w in positive for w in words)
    n = sum(w in negative for w in words)
    return (p - n) / (p + n) if p + n else 0.0

print(tone("Strong growth, record margins, but rising costs.", {"strong", "growth", "record"}, {"rising", "costs"}))
--- tests
pos, neg = {"strong", "growth", "record", "beat"}, {"loss", "losses", "weak", "miss", "decline"}
assert tone("Revenue growth was strong, but losses widened.", pos, neg) is not None, "Return a number"
assert abs(tone("Revenue growth was strong, but losses widened.", pos, neg) - 1/3) < 1e-12, "2 positive and 1 negative give 1/3"
assert tone("STRONG beat. Record quarter!", pos, neg) == 1.0, "Matching must be case-insensitive and ignore punctuation"
assert tone("The meeting is on Tuesday.", pos, neg) == 0.0, "No matches gives 0"
assert tone("weak demand, decline in sales, a miss", pos, neg) == -1.0, "All negative gives -1"
--- hint
`p = sum(w in positive for w in words)` counts the positive matches; do the same for negative, and guard against dividing by zero.
:::

:::exercise
id: rank-ic
title: Information coefficient
--- prompt
Write `rank_ic(signal, forward_returns)`, which returns the **Spearman rank correlation**: the Pearson correlation of the two arrays' ranks. Rank with `np.argsort(np.argsort(x))` (there are no ties in the tests).
--- starter
import numpy as np

def rank_ic(signal, forward_returns):
    pass

print(rank_ic([1, 2, 3, 4, 5], [0.01, 0.03, 0.02, 0.05, 0.04]))
--- solution
import numpy as np

def rank_ic(signal, forward_returns):
    rs = np.argsort(np.argsort(signal))
    rf = np.argsort(np.argsort(forward_returns))
    return np.corrcoef(rs, rf)[0, 1]

print(rank_ic([1, 2, 3, 4, 5], [0.01, 0.03, 0.02, 0.05, 0.04]))
--- tests
import numpy as np
v = rank_ic([1, 2, 3, 4, 5], [0.01, 0.03, 0.02, 0.05, 0.04])
assert v is not None, "Return the rank correlation"
assert abs(v - 0.8) < 1e-12, f"Expected 0.8, got {v}"
assert abs(rank_ic([3, 1, 2], [30, 10, 20]) - 1) < 1e-12, "Same ordering gives IC = 1"
assert abs(rank_ic([1, 2, 3, 4], [0.4, 0.3, 0.2, 0.1]) + 1) < 1e-12, "Reversed ordering gives IC = -1"
x = np.array([5.0, 1.0, 3.0, 2.0, 4.0]); y = np.array([0.5, -0.2, 0.0, 10.0, 0.1])
assert abs(rank_ic(x, y) - rank_ic(x**3, np.exp(y))) < 1e-12, "Rank IC is unchanged by monotone transforms"
--- hint
`np.argsort(np.argsort(x))` gives each element's rank; then `np.corrcoef(ranks_a, ranks_b)[0, 1]`.
:::

## Realistic expectations

A text signal with a daily IC of 0.02 to 0.05 is *good*. News signals decay fast, so costs and latency decide whether they are profitable. Many firms buy the same vendor sentiment feeds, so crowding erodes the edge. The lasting advantages come from better timestamps, cleaner entity mapping, domain-specific models and careful evaluation, the unglamorous parts.

:::quiz
Q: A document contains 6 positive and 2 negative dictionary words. What is its tone, $(P - N)/(P + N)$?
= 0.5
E: $(6 - 2)/(6 + 2) = 0.5$.

Q: Why did Loughran and McDonald build finance-specific word lists?
+ General dictionaries classify common finance words such as "liability" and "tax" as negative
- Finance text is written in a different language
- General dictionaries are too small
- Regulators required it
E: Misclassified neutral words add noise and spurious correlations.

Q: What is a major look-ahead risk when using an LLM to score historical news?
+ The model may have seen later information about outcomes during training
- LLMs cannot read numbers
- News timestamps are always wrong
- LLM outputs are random
E: Evaluate after the model's training cutoff, or use point-in-time models.

Q: The information coefficient (IC) of a signal is…
+ The rank correlation between the signal and subsequent returns
- The signal's Sharpe ratio
- The percentage of profitable trades
- The R² of a regression of prices on time
E: IC measures cross-sectional predictive power; the fundamental law links it to the information ratio.

Q: News-sentiment signals typically…
+ Decay quickly, over minutes to days, so latency and costs matter a lot
- Persist for years
- Are uncorrelated with returns by construction
- Only work for bonds
E: Markets absorb news fast; most of the edge comes in the first moments after publication.
:::
