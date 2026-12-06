---
id: numbers-and-percentages
title: Fractions, Percentages & Basis Points
summary: Three ways to write the same number, the percent-change traps that catch beginners, and the tiny units traders quote in.
minutes: 16
xp: 40
tags: math basics, percentages, beginner
added: 0.5.0
---

Almost every number in finance is a fraction of something: the chance that a trade wins, the share of your money in one stock, how far a price moved today. This lesson makes sure you can read and work with those numbers without hesitating.

If percentages already feel easy, skim it and try the quiz at the end. Every later lesson leans on these few ideas, so it's worth five minutes to be sure.

## One number, three outfits

The same amount can be written as a **fraction**, a **decimal** or a **percentage**:

| Fraction | Decimal | Percentage | In words |
|---|---|---|---|
| $\tfrac12$ | 0.5 | 50% | a half |
| $\tfrac14$ | 0.25 | 25% | a quarter |
| $\tfrac16$ | 0.1667 | 16.67% | one in six: the chance a die shows a six |
| $\tfrac{1}{100}$ | 0.01 | 1% | one in a hundred |

Moving between them takes one step each:

- **Fraction to decimal:** divide the top number by the bottom one. $3/8 = 3 \div 8 = 0.375$.
- **Decimal to percentage:** multiply by 100 and add the % sign. $0.375$ is $37.5\%$. "Per cent" literally means "per hundred".
- **Percentage to decimal:** divide by 100. $7\%$ is $0.07$.

Always turn a percentage into a decimal before you multiply with it. 5% of 200 dollars is $0.05 \times 200 = 10$ dollars, not $5 \times 200$.

:::callout tip Probabilities are fractions
A **probability** is a number from 0 to 1 that measures how likely something is: 0 means it can't happen, 1 means it's certain. The chance of rolling a six is $\tfrac16$, which you'll also see written as 0.167 or 16.7%. All three mean the same thing.
:::

## Working with fractions

Probability is mostly arithmetic with fractions, so here are the four moves you need.

- **Multiply:** top times top, bottom times bottom. $\tfrac12 \times \tfrac13 = \tfrac{1}{6}$. In words: half of a third is a sixth. You'll use this to find the chance of two unrelated things both happening, such as a coin landing heads ($\tfrac12$) *and* a die showing a six ($\tfrac16$): $\tfrac12 \times \tfrac16 = \tfrac{1}{12}$.
- **Add:** first rewrite both fractions with the same bottom number. $\tfrac12 + \tfrac13 = \tfrac36 + \tfrac26 = \tfrac56$.
- **Divide:** flip the second fraction and multiply. $\tfrac34 \div \tfrac12 = \tfrac34 \times \tfrac21 = \tfrac64 = 1.5$.
- **Simplify:** divide the top and bottom by the same number. $\tfrac{6}{36} = \tfrac{1}{6}$ (both divided by 6).

## Percent change

When a price moves, you usually care about the move *relative to where it started*. A 5-dollar rise is huge for a 10-dollar stock and tiny for a 1,000-dollar one.

$$\text{percent change} = \frac{\text{new} - \text{old}}{\text{old}} \times 100\%$$

:::symbols
**In words:** how far it moved, as a share of where it started.
$\text{new} - \text{old}$ — the change: positive if it went up, negative if it went down
$\text{old}$ — the starting value; dividing by it makes moves on cheap and expensive things comparable
$\times 100\%$ — turns the decimal into a percentage
:::

:::callout example Worked example: a stock goes up, then back down
1. A stock goes from \$50 to \$55. The change is $55 - 50 = 5$ dollars.
2. Divide by where it started: $5 / 50 = 0.10$, a rise of **10%**.
3. Next day it falls back to \$50. The change is $50 - 55 = -5$, and it started that day at 55, so $-5/55 \approx -0.0909$: a fall of about **9.1%**.

Same 5 dollars each way, different percentages, because each day's move is measured against a different starting price.
:::

In finance, the percent change in the value of an investment over some period is called its **return**. You will meet returns properly in the *Returns, Risk & Money* module; for now, a return is just a percent change.

## Moves multiply, they don't add

To apply a percent change, multiply by a **growth factor** of $1 + r$, where $r$ is the change as a decimal:

- up 10%: multiply by $1.10$;
- down 10%: multiply by $0.90$;
- up 3.5%: multiply by $1.035$.

Two moves in a row multiply their growth factors. This one fact causes more beginner mistakes than anything else in finance:

:::callout warning Up 10% then down 10% is not break-even
Start with \$100. Up 10% gives $100 \times 1.10 = 110$. Down 10% then gives $110 \times 0.90 = 99$. You lost 1%, because the second 10% was taken from a bigger number.

Bigger swings hurt more. Up 50% then down 50% leaves $100 \times 1.5 \times 0.5 = 75$ dollars. And losses need bigger gains to undo them: after losing 50%, you need **+100%** to get back to where you started.
:::

This "multiply, don't add" rule is the reason the next lesson is about powers and logarithms.

## Working backwards

A common question runs the other way: *after a 20% rise the price is \$60; what was it before?*

Call the old price $x$. A 20% rise means multiplying by 1.2, so
$$x \times 1.2 = 60.$$
To get $x$ on its own, do the same thing to both sides of the equals sign: divide both by 1.2.
$$x = \frac{60}{1.2} = 50.$$

The tempting shortcut, taking 20% off the new price ($60 \times 0.8 = 48$), is wrong: the 20% was 20% *of the old price*, not of the new one.

:::callout tip The one rule of algebra
An equation is a balance. You may do anything you like to one side (add, subtract, multiply, divide) as long as you do exactly the same to the other side. Every rearrangement in this course is that rule applied a few times.
:::

## Percent versus percentage points

Suppose an interest rate rises from 2% to 3%. How much did it rise?

- By **1 percentage point**: the gap between the two numbers, $3\% - 2\%$.
- By **50 percent**: that gap relative to where it started, $1/2$.

Both are true; they answer different questions. Headlines mix them up all the time. Quants never do. The same goes for probabilities: a strategy whose win rate improves from 52% to 54% got better by 2 percentage points.

## Basis points

Interest rates, fees and price differences in finance are often tiny, so traders use a smaller unit, the **basis point** (written bp and often said "bip"). One basis point is one hundredth of a percentage point:

$$1\text{ bp} = 0.01\% = 0.0001, \qquad 100\text{ bp} = 1\%.$$

A central bank that "raises rates by 25 basis points" moves its rate from, say, 4.00% to 4.25%. A trading cost of 2 bp on a trade worth \$1,000,000 is $0.0002 \times 1{,}000{,}000 = 200$ dollars.

:::callout example Worked example: costs can eat a whole edge
1. A strategy expects to make 5 bp per trade before costs. Each trade costs 3 bp in fees and other costs. What's left is 2 bp per trade.
2. It trades \$10 million a day. Per day: $0.0002 \times 10{,}000{,}000 = 2{,}000$ dollars.
3. Over 250 trading days in a year: $2{,}000 \times 250 = 500{,}000$ dollars.
4. If costs rise to 5 bp, what's left is zero, and so is the profit.

An **edge** is a small, repeatable advantage, and it is usually measured in basis points. That's why quants count costs in basis points too.
:::

## Very big and very small numbers

Finance mixes huge amounts (a fund with 20 billion dollars) with tiny ones (a 0.3 bp cost). **Scientific notation** keeps both readable by writing a number as "something times a power of ten":

- $3{,}200{,}000 = 3.2 \times 10^{6}$: move the decimal point 6 places right.
- $0.0004 = 4 \times 10^{-4}$: move it 4 places left.

In code you'll see the same numbers as `3.2e6` and `4e-4`. Traders also abbreviate: k for thousand, m or mm for million, bn for billion.

The **order of magnitude** of a number is its rough size as a power of ten. Is the answer about a thousand, or about a million? Checking that before trusting a calculation catches a surprising number of mistakes. The *Estimation (Fermi)* problems in the Practice Arena train exactly this.

## Rounding without losing money

The symbol $\approx$ means "approximately equal to": $\tfrac13 \approx 0.333$. Keep full precision while you calculate and round only the final answer. Rounding early lets small errors pile up: $3 \times 0.333 = 0.999$, not 1. In a model that multiplies hundreds of numbers together, that adds up.

:::callout key Key takeaways
- A fraction, a decimal and a percentage can all describe the same amount. Convert percentages to decimals before multiplying.
- Percent change is $(\text{new} - \text{old})/\text{old}$. Each move is measured against its own starting point.
- Moves multiply: up 10% then down 10% loses 1%.
- A percentage point is the gap between two percentages; a basis point is a hundredth of a percentage point.
- Keep full precision and round at the end.
:::

:::quiz
Q: Write $\tfrac38$ as a percentage (for example, type 12.5 for 12.5%).
= 37.5
H: Divide 3 by 8 to get a decimal, then multiply by 100.
E: $3 \div 8 = 0.375$, and $0.375 \times 100 = 37.5\%$.

Q: A stock rises from \$80 to \$92. What is the percent change? (Type 5 for 5%.)
= 15
H: Percent change is (new − old) ÷ old. Then multiply by 100.
E: $(92 - 80)/80 = 12/80 = 0.15$, which is 15%.

Q: You invest \$200. It rises 25%, then falls 20%. How much do you have now (in dollars)?
= 200
H: Multiply by one growth factor per move: 1.25 for the rise, then 0.80 for the fall.
E: $200 \times 1.25 = 250$, and $250 \times 0.80 = 200$. Here the fall exactly undoes the rise, because $1.25 \times 0.80 = 1$. A 20% fall is not "smaller" than a 25% rise once you account for the bigger starting point.

Q: An interest rate moves from 4% to 5%. Which statements are true? (Select all that apply.)
+ It rose by 1 percentage point
+ It rose by 25 percent
+ It rose by 100 basis points
- It rose by 1 percent
H: Percentage points measure the gap between the two rates. Percent measures that gap relative to the starting rate. One percentage point is 100 basis points.
E: The gap is $5\% - 4\% = 1$ percentage point, which is 100 bp. Relative to the starting rate it's $1/4 = 25\%$. "Rose by 1 percent" would mean from 4% to 4.04%.

Q: A trade of \$2,000,000 costs 1.5 basis points. What does it cost in dollars?
= 300
H: One basis point is 0.0001 as a decimal, so 1.5 bp is 0.00015.
E: $0.00015 \times 2{,}000{,}000 = 300$ dollars.

Q: After a 25% gain a stock is worth \$75. What was it worth before the gain (in dollars)?
= 60
H: Call the old price $x$. Then $x \times 1.25 = 75$. Divide both sides by 1.25.
E: $x = 75 / 1.25 = 60$. Taking 25% off 75 gives 56.25, which is wrong: the 25% was of the old price, not the new one.

Q: What is $\tfrac13 + \tfrac14$? (A fraction such as 7/12 or a decimal is fine.)
= 7/12
H: Rewrite both fractions with 12 on the bottom: $\tfrac13 = \tfrac{4}{12}$ and $\tfrac14 = \tfrac{3}{12}$.
E: $\tfrac{4}{12} + \tfrac{3}{12} = \tfrac{7}{12} \approx 0.583$.
:::
