---
id: mental-math-markets
title: Mental Math & Market-Making Games
summary: Arithmetic tricks for speed tests, and how to make markets, update and manage risk in trading interviews.
minutes: 28
xp: 55
tags: interviews, mental math, market making
requires: numbers-and-percentages, how-quants-make-money, random-variables
---

Trading interviews test two related skills: calculating quickly and accurately in your head, and making sensible decisions about prices when you don't know the answer. Both improve dramatically with deliberate practice, and neither needs talent you don't already have. This lesson gives you the tricks, then shows how to play the market-making games interviewers love.

## Mental maths techniques

### Multiplication

- **Split into friendly parts:** $47 \times 8 = 40 \times 8 + 7 \times 8 = 320 + 56 = 376$.
- **Round, then correct:** $49 \times 21 = 50 \times 21 - 21 = 1050 - 21 = 1029$.
- **Difference of squares:** when two numbers sit equally either side of a round number, use the identity below. For example, $47 \times 53 = (50 - 3)(50 + 3) = 50^2 - 3^2 = 2500 - 9 = 2491$.

$$(a - b)(a + b) = a^2 - b^2$$

:::symbols
**In words:** the product of two numbers equally spaced around a midpoint is the midpoint squared minus the gap squared.
$a$ — the midpoint, ideally a round number
$b$ — how far each number is from the midpoint
:::

- **Squares near 50:** $(50 + a)^2 = 2500 + 100a + a^2$, so $54^2 = 2500 + 400 + 16 = 2916$.
- **Multiply by 5, 25 or 125 by dividing instead:** $\times 5 = \times 10 \div 2$, $\times 25 = \times 100 \div 4$ and $\times 125 = \times 1000 \div 8$. So $36 \times 25 = 3600 \div 4 = 900$.

### Division and fractions

Speed tests are full of fractions, so memorise the common ones as decimals:

| Fraction | Decimal | Fraction | Decimal |
|---|---|---|---|
| 1/8 | 0.125 | 1/6 | 0.1667 |
| 3/8 | 0.375 | 1/7 | 0.1429 |
| 5/8 | 0.625 | 1/9 | 0.1111 |
| 7/8 | 0.875 | 1/12 | 0.0833 |
| 1/16 | 0.0625 | 1/11 | 0.0909 |

Patterns make this easier: each eighth is 0.125 more than the last, ninths repeat their digit ($4/9 = 0.444\ldots$), and elevenths are multiples of 0.0909… ($3/11 = 0.2727\ldots$).

### Percentages

- **Swap them round:** $x\%$ of $y$ equals $y\%$ of $x$, so 18% of 50 is 50% of 18, which is 9.
- **Build from 10% and 5%:** for 35% of 60, 10% is 6, so 30% is 18; 5% is half of 6, which is 3; the total is 21.
- More tools are in [Fractions, Percentages & Basis Points](#/lesson/numbers-and-percentages).

### Check before you answer

- **Last digit:** $47 \times 53$ must end in 1, because $7 \times 3 = 21$.
- **Rough size:** $47 \times 53$ is close to $50 \times 50 = 2500$, so 2491 is believable and 24,910 is not.

### Test strategy

Under +1 for right and −1 for wrong scoring, skip what you can't do quickly, never spend 30 seconds on one question, and keep moving. Train with the [Mental Math Sprint](#/interview/mental-math): regular short sessions beat occasional long ones.

## Market-making games

The interviewer names an uncertain quantity, such as the sum of some dice, the number of piano tuners in a city or the height of a building, and asks you to **make a market**. That means quoting two prices:

- a **bid**, the price at which you'll buy,
- an **ask** (or offer), the price at which you'll sell.

You say them as "bid at ask", so "6 at 8" means you'll buy at 6 and sell at 8. The gap between them is the **width** or spread, and there may be a maximum width. If someone sells to you at your bid, you've been **hit**; if someone buys from you at your ask, you've been **lifted**. Buying leaves you **long** (you own the contract and gain if the value is high); selling leaves you **short** (you gain if the value is low). Your current long or short position is your **inventory**, often counted in **lots**, the standard trade size.

How to play well:

1. **Estimate a fair value** with a quick calculation you can explain, such as an expected value.
2. **Choose a width** that reflects your uncertainty, and the chance that the person trading with you knows more than you. Unsure? Quote wider.
3. **Quote around your fair value.**
4. **Update on trades.** If someone keeps trading in one direction, ask why: they may know something. Move your fair value towards their side.
5. **Skew for inventory.** **Skewing** means moving both quotes in the same direction to steer the trading you get. If you're long, move both quotes down: a lower ask attracts buyers who take your position off you, and a lower bid discourages people selling you more.
6. **Talk through it:** "I'm long two lots and they keep selling, so I'm moving down a point."

:::callout example Worked example: a market on two dice
**"Make me a market on the sum of two dice."**

1. *Fair value:* each die averages 3.5, so the sum averages $3.5 + 3.5 = 7$. The sum can be anywhere from 2 to 12, so you can't be precise. You quote "6 at 8".
2. *A trade:* the interviewer sells you one lot at 6. You're now long one at 6. Why did they sell? Perhaps they think the sum will be low.
3. *New information:* the interviewer reveals that the first die is a 2. Your fair value becomes $2 + 3.5 = 5.5$. The contract you bought at 6 is now worth 5.5 on average, an expected loss of 0.5, and the seller may well have known.
4. *New quotes:* centre on 5.5, then skew down because you're long and want to sell: "4 at 6". If someone lifts your 6, you're flat (no position) again, at a price above fair value.
5. *Say it out loud:* "The first die is a 2, so fair is 5.5. I'm long one, so I'll skew down: 4 at 6."
:::

:::callout key Key idea
Width is humility, skew is managing your inventory, and updating is learning from **order flow** (the trades others make with you). Interviewers want to see all three, plus calm, consistent reasoning.
:::

Practise with the [Market-Making Game](#/interview/market-making). In its **Dice** mode the informed trader always knows one more die than you do, so watch which way they trade. Its **Cards** and **Fermi** modes add dealing without replacement and real-world estimates.

## Betting and Kelly questions

*"You have 100 dollars and can repeatedly take a bet that wins with probability 60% and pays even money. How much do you bet?"* The **Kelly criterion** gives the fraction of your money to bet that makes it grow fastest over the long run ([Position Sizing & the Kelly Criterion](#/lesson/kelly)).

$$f^* = p - \frac{q}{b}$$

:::symbols
**In words:** bet your edge, divided by the odds.
$f^*$ — the fraction of your current money to bet
$p$ — the probability of winning
$q$ — the probability of losing, $1 - p$
$b$ — the net odds: how much you win per 1 dollar bet (1 for even money)
:::

Here $f^* = 0.6 - 0.4/1 = 0.2$, so bet 20% of whatever you have each time, 20 dollars to start. Mention **fractional Kelly**, betting half of that or less, as protection against an overestimated edge: in this game, half Kelly still gives about three-quarters of the long-run growth, while betting double Kelly, 40%, makes your money shrink over time. Always state the goal first, long-run growth or expected value, because the right answer depends on it: to maximise expected value alone you'd bet everything, and eventually lose it all.

## Fermi estimation

A **Fermi problem** asks for a rough estimate of something you can't look up, named after the physicist Enrico Fermi. Break the problem into factors you can estimate, state your assumptions, calculate roughly and sanity-check. Getting the order of magnitude right, with a clear structure, matters more than the exact number.

*Example:* "How many golf balls fit in a school bus?" The inside of a bus is roughly 2.5 m wide, 2 m high and 10 m long, about 50 cubic metres; take away the seats and say 40. A golf ball is about 4 cm across, so with gaps it takes up roughly a 4 cm cube, $0.04^3 = 0.000064$ cubic metres. That gives $40 \div 0.000064 \approx 625{,}000$, so "around half a million to a million". A good answer also says which assumption matters most: here, how much of the bus the seats fill.

:::reveal Going deeper: why the width depends on who you're trading with
- **Informed traders set the spread.** Suppose a contract is worth 0 or 100 with equal chance, so it's worth 50 on average. Some traders, say 20%, know the answer; the rest buy or sell at random. If you're lifted, the buyer is more likely to be informed when the value is 100, so a buy is evidence. Working through Bayes' rule, the value given a buy is 60, and given a sell is 40. A fair market is therefore "40 at 60": the whole width of 20 comes from the informed traders. This is the Glosten–Milgrom model ([Informed Trading: Kyle & Glosten–Milgrom](#/lesson/informed-trading)).
- **Inventory risk sets the skew.** In the Avellaneda–Stoikov model ([Market Making & Avellaneda–Stoikov](#/lesson/market-making)), a market maker quotes around a **reservation price** that moves away from the mid-price in proportion to their inventory, their aversion to risk, the volatility and the time left. That's the skew you used in the worked example, derived properly.
- **Width should scale with uncertainty.** For the sum of two dice the standard deviation is about 2.4, while the information from one revealed die can move fair value by up to 2.5. A width of 2 is reasonable before anything is known; as dice are revealed and less uncertainty remains, quote tighter.
:::

:::callout key Key takeaways
- Mental maths runs on a few tricks: split numbers, round and correct, the difference of squares, and memorised fractions; check the last digit and the rough size.
- In speed tests with penalties for wrong answers, skip slow questions and keep moving.
- Making a market means quoting a bid and an ask around a fair value, with a width that reflects your uncertainty and the risk of informed traders.
- Update your fair value when trades keep coming from one side, and skew both quotes to reduce your inventory.
- For betting questions, state the goal first, then use Kelly: bet $p - q/b$ of your money, or less to be safe.
:::

:::quiz
Q: Compute $48 \times 52$ in your head.
= 2496 ~ 0
H: Write it as $(50 - 2)(50 + 2)$ and use $(a - b)(a + b) = a^2 - b^2$.
E: $(50 - 2)(50 + 2) = 2500 - 4 = 2496$.

Q: What is 7/8 as a decimal?
= 0.875 ~ 0
H: $1/8 = 0.125$. Multiply by 7, or work out $1 - 1/8$.
E: $7/8 = 0.875$.

Q: What is 15% of 64?
= 9.6 ~ 0
H: 10% of 64 is 6.4, and 5% is half of that. Add them.
E: $0.15 \times 64 = 9.6$ (or 64% of 15).

Q: You quote 10 at 12 on the sum of three dice and get lifted on your offer twice. What is a sensible next move?
+ Raise your fair value and skew both quotes up
- Lower your quotes to sell more
- Keep exactly the same quotes
- Refuse to quote
H: Being “lifted” means someone bought from you at your offer, here twice. That leaves you short, and suggests the buyer thinks the true value is higher. Which way should your quotes move?
E: Repeated buying suggests information and leaves you short; move up.

Q: What is a fair value for the sum of four dice?
= 14 ~ 0
H: One die averages $3.5$, and expected values add up.
E: $4 \times 3.5 = 14$.
:::
