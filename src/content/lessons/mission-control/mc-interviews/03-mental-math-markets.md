---
id: mental-math-markets
title: Mental Math & Market-Making Games
summary: Arithmetic tricks for speed tests, and how to make markets, update and manage risk in trading interviews.
minutes: 18
xp: 55
tags: interviews, mental math, market making
---

Trading interviews test two related muscles: computing quickly and accurately in your head, and making sensible decisions with prices under uncertainty. Both improve dramatically with deliberate practice.

## Mental math techniques

**Multiplication**
- Split into friendly parts: $47 \times 8 = 40 \times 8 + 7 \times 8 = 320 + 56 = 376$.
- Use round numbers: $49 \times 21 = 50 \times 21 - 21 = 1029$.
- Difference of squares: $47 \times 53 = 50^2 - 3^2 = 2491$.
- Squares near 50: $(50 + a)^2 = 2500 + 100a + a^2$, so $54^2 = 2916$.
- $\times 25 = \times 100 / 4$; $\times 125 = \times 1000/8$; $\times 5 = \times 10/2$.

**Division and fractions** — memorise eighths, sixteenths, sixths, sevenths and twelfths:

| Fraction | Decimal | Fraction | Decimal |
|---|---|---|---|
| 1/8 | 0.125 | 1/6 | 0.1667 |
| 3/8 | 0.375 | 1/7 | 0.1429 |
| 5/8 | 0.625 | 1/9 | 0.1111 |
| 7/8 | 0.875 | 1/12 | 0.0833 |
| 1/16 | 0.0625 | 1/11 | 0.0909 |

**Percentages** — $x\%$ of $y$ = $y\%$ of $x$: 18% of 50 = 50% of 18 = 9.

**Test strategy** — under +1/−1 scoring, skip what you can't do quickly; don't spend 30 seconds on one question; keep moving.

Train with the **Mental Math Sprint** in Interview Prep — regular short sessions beat occasional long ones.

## Market-making games

The interviewer names an uncertain quantity (the sum of three dice, the number of piano tuners in a city, the height of a building) and asks you to "make a market": a **bid** (where you'd buy) and an **ask** (where you'd sell), sometimes with a maximum width.

How to play well:

1. **Estimate fair value** with a quick, explainable calculation. Sum of three dice: $3 \times 3.5 = 10.5$.
2. **Choose a width** reflecting your uncertainty and the counterparty's possible information. Unsure? Quote wider.
3. **Quote around fair value:** "9 at 12".
4. **Update on trades.** If someone buys from you at 12, ask why — they may know something. Raise your fair value.
5. **Skew for inventory.** If you're already short, move both quotes up to attract sellers and discourage buyers.
6. **Talk through it:** "I'm short two lots and they keep buying, so I'm moving up a point."

:::callout key Key idea
Width is humility; skew is inventory management; updating is learning from order flow. Interviewers want to see all three — plus calm, consistent reasoning.
:::

Practise with the **Market-Making Game**, where informed traders know more dice than you.

## Betting and Kelly questions

"You have \$100 and a 60/40 even-money bet you can take repeatedly. How much do you bet?" — Kelly says 20% of your current bankroll; mention fractional Kelly for robustness. Always state the objective (maximise long-run growth vs. expected value) because the answer depends on it.

## Fermi estimation

"How many golf balls fit in a school bus?" Break the problem into factors you can estimate, state assumptions, compute roughly, and sanity-check. Order of magnitude and clear structure matter more than the exact number.

:::quiz
Q: Compute $48 \times 52$ in your head.
= 2496 ~ 0
E: $(50 - 2)(50 + 2) = 2500 - 4 = 2496$.

Q: What is 7/8 as a decimal?
= 0.875 ~ 0
E: $7/8 = 0.875$.

Q: What is 15% of 64?
= 9.6 ~ 0
E: $0.15 \times 64 = 9.6$ (or 64% of 15).

Q: You quote 10 at 12 on the sum of three dice and get lifted on your offer twice. What is a sensible next move?
+ Raise your fair value and skew both quotes up
- Lower your quotes to sell more
- Keep exactly the same quotes
- Refuse to quote
E: Repeated buying suggests information and leaves you short; move up.

Q: What is a fair value for the sum of four dice?
= 14 ~ 0
E: $4 \times 3.5 = 14$.
:::
