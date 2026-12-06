---
id: nlp-signals
title: Text as Data — NLP Signals
summary: From word counts to transformers. Sentiment from news, filings and earnings calls, embeddings and LLMs, and backtesting text signals without fooling yourself.
minutes: 40
xp: 85
tags: nlp, sentiment, llm, alternative data, signals
added: 0.2.0
requires: deep-learning-llms, fundamental-law
---

Information usually reaches markets as **text** first: a headline, an earnings release, a central-bank statement, an analyst downgrade. Turning text into numbers that predict returns, a **signal**, is one of the most active areas of quant research. The field is called **natural language processing** (NLP). Large language models (LLMs) have made its tools far more powerful, and its pitfalls more subtle.

## Sources of text

- **News and wires:** fast, short and high-volume. Signals decay within minutes to days.
- **Corporate filings:** in the US, the annual **10-K**, the quarterly **10-Q**, and the **8-K** for major events. They're long and slow, and changes in wording from one year to the next carry signal.
- **Earnings-call transcripts:** tone, hedging language, and how management answers analysts' questions.
- **Central-bank communication:** statements, minutes and speeches. **Hawkish** wording, leaning towards higher interest rates, or **dovish** wording, leaning towards lower ones, moves rates markets.
- **Social media and forums:** noisy and prone to manipulation, but occasionally they move prices, as in the 2021 meme-stock episode.

## Bag of words and dictionaries

The simplest approach, the **bag of words**, ignores word order and just counts words. A **dictionary** approach counts words from lists of positive and negative terms, and **tone** is often defined as

$$\text{tone} = \frac{\#\text{positive} - \#\text{negative}}{\#\text{positive} + \#\text{negative}}$$

:::symbols
**In words:** the balance of positive over negative words, scaled to lie between −1 (all negative) and +1 (all positive).
$\#\text{positive}$ — the number of words in the text that appear on the positive list
$\#\text{negative}$ — the number on the negative list
:::

For example, a paragraph with 3 positive and 5 negative words has tone $(3 - 5)/(3 + 5) = -0.25$.

Dictionaries must fit the domain. Loughran and McDonald (2011) showed that general-purpose word lists misclassify finance language. Words like *liability*, *tax*, *cost* and *capital* count as "negative" in a psychology dictionary, but are neutral in a 10-K. Their finance-specific lists are still a standard baseline.

Boilerplate is the enemy of signal. **TF-IDF** weighting (term frequency times inverse document frequency) counts each word by how often it appears in a document, times $\ln(N/\text{df})$, where $N$ is the number of documents and $\text{df}$ the number containing the word. A word that appears in 10 of 1,000 filings gets a weight of $\ln(100) \approx 4.6$ per use; a word that appears in every filing gets $\ln(1) = 0$.

## Embeddings and transformers

Word lists ignore context: "not good" and "good" differ by one word. **Embeddings** map text to lists of numbers, vectors, in which similar meanings sit close together. Closeness is usually measured by **cosine similarity**, the cosine of the angle between two vectors:

$$\cos\theta = \frac{u \cdot v}{\lVert u\rVert\,\lVert v\rVert}$$

It's 1 for vectors pointing the same way and 0 for unrelated ones. For example, $u = (3, 4)$ and $v = (4, 3)$ give $24/(5 \times 5) = 0.96$: very similar. Real embeddings have hundreds or thousands of dimensions, but the formula is the same.

**Transformer** models such as BERT read whole sentences at once ([Deep Learning & LLMs in Quant](#/lesson/deep-learning-llms)). Finance-tuned variants, such as FinBERT, classify sentiment far better than dictionaries. LLMs go further:

- **Zero-shot scoring:** ask a model whether a headline is good or bad news for the company.
- **Extraction:** pull guidance numbers, risk factors or topics out of long documents.
- **Similarity:** embed this year's filing and last year's, and measure how much the language changed. Cohen, Malloy and Nguyen (2020) found that firms whose annual reports change substantially tend to underperform, and that markets are slow to notice: "lazy prices".

Lopez-Lira and Tang (2023) found that ChatGPT's scores of news headlines predicted next-day stock returns more strongly than older sentiment measures. It's one of many papers showing that LLMs add information, alongside debate about how much survives costs and look-ahead bias.

## From text to a tradable signal

1. **Timestamp everything.** When could you *actually* have read this text? Use the publication time, and add a realistic delay for processing.
2. **Map entities.** Which companies, and so which tickers, does the text refer to? Watch for name changes, subsidiaries and ambiguous names.
3. **Measure novelty.** Repeated or stale stories carry little new information. Compare each story with recent ones, for example by cosine similarity.
4. **Aggregate.** Combine the scores for each stock with decay over time, such as exponentially weighted sentiment. With a half-life of 1 day, a story from 2 days ago counts $2^{-2} = 0.25$ as much as one from today.
5. **Neutralise and rank.** Strip out market, sector and size effects, then rank stocks against each other on each date.
6. **Evaluate** with the **information coefficient** (IC): the rank correlation between the signal and later returns, plus how it decays over longer horizons and how much trading it implies.

The rank correlation used for the IC is **Spearman's**: replace each value by its rank and compute the ordinary correlation of the ranks. Without ties, it's $1 - 6\sum d_i^2/(n(n^2 - 1))$, where $d_i$ is the difference in stock $i$'s two ranks. For example, if five stocks ranked 1 to 5 by the signal have return ranks 3, 1, 2, 4 and 5, then $\sum d_i^2 = 4 + 1 + 1 + 0 + 0 = 6$ and the IC is $1 - 36/120 = 0.7$.

:::callout warning Look-ahead bias, LLM edition
An LLM trained on data up to 2024 may have *read about* the outcomes you are trying to predict in a 2019 backtest. It can "predict" returns by remembering them. Glasserman and Lin (2023) examine exactly this effect for GPT-based sentiment. Defences: evaluate only on data after the model's training cutoff, use point-in-time models, strip identifying details from texts, and treat stellar in-sample results with suspicion.
:::

Now build the two basic tools, a dictionary tone score and the rank IC:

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

A text signal with a daily IC of 0.02 to 0.05 is *good*. By the fundamental law ([Active Management & the Fundamental Law](#/lesson/fundamental-law)), even an IC of 0.03, applied to 400 independent bets a year, gives an information ratio of about $0.03 \times \sqrt{400} = 0.6$. But news signals decay fast, so costs and latency decide whether they're profitable, and many firms buy the same vendor sentiment feeds, so crowding erodes the edge. The lasting advantages come from the unglamorous parts: better timestamps, cleaner entity mapping, domain-specific models and careful evaluation.

:::reveal Going deeper: learning word weights from returns, word vectors and cheaper models
- **Learning the dictionary from returns.** Instead of fixing word lists in advance, Ke, Kelly and Xiu (2019) learned which words go with positive and negative returns directly from the data, screening words by how their appearance relates to the next returns, then fitting their weights. The learned lists beat off-the-shelf dictionaries.
- **Word vectors.** Early embeddings such as word2vec (2013) learned a vector for each word from the words around it, and famously captured analogies through arithmetic: king − man + woman ≈ queen. Transformer embeddings go further, giving each word a different vector depending on its context.
- **Prompting, fine-tuning and distillation.** Prompting a large model is flexible but slow and expensive at scale. Fine-tuning a smaller model on labelled examples, or **distilling** a large model's judgements into a small one, gives most of the accuracy at a fraction of the cost and latency, and makes the model version fixed and reproducible.
- **Testing for memorisation.** Replace company names with placeholders, shift dates, or compare performance just before and just after a model's training cutoff. A signal that only works on text the model could have seen is memory, not insight.
:::

:::callout key Key takeaways
- Text arrives before most other data: news, filings, earnings calls, central-bank statements and social media.
- Dictionary tone, $(P - N)/(P + N)$, is a baseline; use finance-specific word lists, such as Loughran–McDonald, and down-weight boilerplate with TF-IDF.
- Embeddings and transformers capture context; LLMs can score, extract and compare documents, and changes in a filing's language carry signal.
- A tradable signal needs honest timestamps, entity mapping, novelty, decay, neutralisation and evaluation by rank IC.
- Small ICs are normal; latency, costs, crowding and LLM look-ahead decide what survives.
:::

:::quiz
Q: A document contains 6 positive and 2 negative dictionary words. What is its tone, $(P - N)/(P + N)$?
= 0.5
H: Put $P = 6$ and $N = 2$ into the tone formula $(P - N)/(P + N)$.
E: $(6 - 2)/(6 + 2) = 0.5$.

Q: Why did Loughran and McDonald build finance-specific word lists?
+ General dictionaries classify common finance words such as "liability" and "tax" as negative
- Finance text is written in a different language
- General dictionaries are too small
- Regulators required it
H: In everyday English, words such as \"liability\", \"tax\" or \"cost\" sound negative. In a company report, are they?
E: Misclassified neutral words add noise and spurious correlations.

Q: What is a major look-ahead risk when using an LLM to score historical news?
+ The model may have seen later information about outcomes during training
- LLMs cannot read numbers
- News timestamps are always wrong
- LLM outputs are random
H: A model trained on data up to some recent date may have read how the story ended. Why is that a problem when scoring old news?
E: Evaluate after the model's training cutoff, or use point-in-time models.

Q: The information coefficient (IC) of a signal is…
+ The rank correlation between the signal and subsequent returns
- The signal's Sharpe ratio
- The percentage of profitable trades
- The R² of a regression of prices on time
H: IC measures how well a signal ranks stocks by their later returns. Which kind of correlation is used?
E: IC measures cross-sectional predictive power; the fundamental law links it to the information ratio.

Q: News-sentiment signals typically…
+ Decay quickly, over minutes to days, so latency and costs matter a lot
- Persist for years
- Are uncorrelated with returns by construction
- Only work for bonds
H: How fast do prices usually react to news that everyone can read?
E: Markets absorb news fast; most of the edge comes in the first moments after publication.
:::
