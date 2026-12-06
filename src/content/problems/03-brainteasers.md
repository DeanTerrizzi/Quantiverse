---
topic: brainteasers
---

:::problem
id: bridge-torch
title: Crossing the Bridge
difficulty: 2
tags: optimization, logic
answer: 17
tolerance: 0
source: Classic
--- prompt
Four people must cross a bridge at night with one torch. At most two can cross at a time, and any crossing needs the torch. They take 1, 2, 5 and 10 minutes respectively; a pair moves at the slower person's pace. What is the minimum total time for everyone to cross?
--- hint
Send the two slowest people together, so the 10-minute walk also covers the 5-minute walker.
--- solution
1 & 2 cross (2), 1 returns (1), 5 & 10 cross (10), 2 returns (2), 1 & 2 cross (2). Total $2 + 1 + 10 + 2 + 2 = 17$ minutes. The intuitive "1 escorts everyone" plan takes 19.
:::

:::problem
id: burning-ropes
title: Two Burning Ropes
difficulty: 1
tags: logic, lateral thinking
source: Classic
--- prompt
You have two ropes, each of which takes exactly 60 minutes to burn, but they burn **unevenly** (half a rope doesn't necessarily take 30 minutes). How can you measure exactly 45 minutes?
--- hint
Lighting a rope at both ends makes it burn out in exactly 30 minutes, however unevenly it burns, because the two flames always meet.
--- hint
Light rope A at both ends and rope B at one end at the same time. When A finishes, B has 30 minutes left. How can you make those 30 minutes burn in 15?
--- solution
Light rope A at **both ends** and rope B at **one end** simultaneously. Rope A burns out after 30 minutes (two flames meet regardless of unevenness). At that moment, light the other end of rope B; its remaining 30 minutes of burn time now goes twice as fast, finishing after 15 more minutes. Total: 45 minutes.
:::

:::problem
id: hat-line-parity
title: 100 Prisoners and Hats
difficulty: 3
tags: parity, strategy
answer: 99
tolerance: 0
source: Classic
--- prompt
100 prisoners stand in a line, each wearing a red or blue hat. Each sees all hats in front but not their own or those behind. Starting from the back, each says "red" or "blue" (heard by all). They may agree a strategy beforehand. How many prisoners can be **guaranteed** to guess correctly?
--- hint
The last person can't be guaranteed anything — but they can transmit one bit of information to everyone else.
--- solution
The back prisoner says "red" if the number of red hats they see is **even**, "blue" if odd. Each subsequent prisoner knows that parity, sees the hats ahead and has heard all guesses behind them (which are correct), so they can deduce their own colour. Everyone except the first speaker is correct: **99** guaranteed.
:::

:::problem
id: pirate-gold
title: Five Rational Pirates
difficulty: 4
tags: game theory, backward induction
answer: 98
tolerance: 0
source: Classic
--- prompt
Five perfectly rational, greedy pirates (ranked A > B > C > D > E) split 100 gold coins. The most senior proposes a split; all vote, and the proposal passes with **at least half** the votes (the proposer votes too, ties pass). If it fails, the proposer is thrown overboard and the next senior proposes. Pirates prefer survival, then more gold, then throwing others overboard. How many coins does A keep?
--- hint
Work backwards from two pirates.
--- solution
- **D, E:** D proposes 100 to himself; his own vote is half — passes. (D 100, E 0)
- **C, D, E:** C needs one more vote: give E 1 coin (better than 0). (C 99, D 0, E 1)
- **B, C, D, E:** B needs one more vote: give D 1 coin. (B 99, C 0, D 1, E 0)
- **A–E:** A needs two more votes: give C 1 and E 1 (each better than 0 under B's plan). (A 98, B 0, C 1, D 0, E 1)

**A keeps 98.**
:::

:::problem
id: clock-angle
title: Clock Hands at 3:15
difficulty: 1
tags: arithmetic
answer: 7.5
tolerance: 0
source: Interview
--- prompt
What is the angle (in degrees) between the hour and minute hands of a clock at **3:15**?
--- hint
At quarter past, the minute hand points at the 3 (90°). The hour hand moves 0.5° every minute, so it has crept past the 3. By how much?
--- solution
The minute hand is at 90°. The hour hand moves 0.5° per minute: at 3:15 it's at $90 + 15 \times 0.5 = 97.5°$. The angle is $7.5°$.
:::

:::problem
id: trailing-zeros
title: Zeros at the End of 100!
difficulty: 2
tags: number theory
answer: 24
tolerance: 0
source: Classic
--- prompt
How many trailing zeros does $100!$ have?
--- hint
Each trailing zero comes from a factor $10 = 2 \times 5$. There are far more 2s than 5s among 1–100, so count the factors of 5.
--- hint
Every multiple of 5 gives one factor of 5, and every multiple of 25 gives an extra one. Add $\lfloor 100/5 \rfloor$ and $\lfloor 100/25 \rfloor$.
--- solution
Each trailing zero needs a factor of 10 = 2 × 5, and factors of 5 are scarcer. Count multiples of 5 and of 25:
$$\left\lfloor \tfrac{100}{5} \right\rfloor + \left\lfloor \tfrac{100}{25} \right\rfloor = 20 + 4 = 24.$$
:::

:::problem
id: light-bulbs
title: 100 Light Bulbs
difficulty: 2
tags: number theory, divisors
answer: 10
tolerance: 0
source: Classic
--- prompt
100 bulbs are off. On pass $k$ ($k = 1, \dots, 100$), you toggle every $k$-th bulb. After 100 passes, how many bulbs are on?
--- hint
Bulb $n$ is toggled once for each divisor of $n$.
--- solution
A bulb ends **on** if it is toggled an odd number of times, i.e. if $n$ has an odd number of divisors. Divisors come in pairs $(d, n/d)$ except when $d = \sqrt n$, so only **perfect squares** have an odd count. There are 10 squares up to 100.
:::

:::problem
id: two-eggs
title: Two Eggs, 100 Floors
difficulty: 3
tags: optimization, dynamic programming
answer: 14
tolerance: 0
source: Classic
--- prompt
You have two identical eggs and a 100-floor building. An egg breaks if dropped from floor $F$ or above and survives below. What is the minimum number of drops that **guarantees** finding $F$ in the worst case?
--- hint
If your first drop is from floor $k$ and it breaks, you must test floors $1, \dots, k-1$ one by one. Decrease the step each time.
--- solution
With $d$ drops you can cover $d + (d-1) + \dots + 1 = \frac{d(d+1)}{2}$ floors: drop first at floor $d$, then $d + (d-1)$, and so on, each step one smaller so the worst case stays $d$. Need $\frac{d(d+1)}{2} \ge 100$, giving $d = 14$ (since $\frac{13 \cdot 14}{2} = 91 < 100 \le 105$).
:::

:::problem
id: chessboard-squares
title: Squares on a Chessboard
difficulty: 2
tags: counting
answer: 204
tolerance: 0
source: Classic
--- prompt
How many squares of **all sizes** are there on a standard 8×8 chessboard?
--- hint
Count by size. How many positions can a $1 \times 1$ square take? A $2 \times 2$? An $8 \times 8$?
--- hint
A $k \times k$ square fits in $(9 - k)^2$ positions, so the total is $1^2 + 2^2 + \dots + 8^2$.
--- solution
There are $(9 - k)^2$ squares of size $k \times k$. Summing:
$$\sum_{k=1}^{8}(9-k)^2 = 1^2 + 2^2 + \dots + 8^2 = \frac{8 \cdot 9 \cdot 17}{6} = 204.$$
:::

:::problem
id: handshakes
title: Handshakes
difficulty: 1
tags: counting
answer: 45
tolerance: 0
source: Classic
--- prompt
Ten people meet and every pair shakes hands exactly once. How many handshakes occur?
--- hint
Each handshake is a pair of people, so count the ways to choose 2 people from 10. (Each person shakes 9 hands, but $10 \times 9$ counts every handshake twice.)
--- solution
$\binom{10}{2} = 45$.
:::

:::problem
id: mislabeled-boxes
title: Mislabeled Fruit Boxes
difficulty: 2
tags: logic
answer: 1
tolerance: 0
source: Classic
--- prompt
Three boxes are labelled "apples", "oranges" and "apples and oranges", but **every label is wrong**. You may draw fruit (without looking inside) from boxes of your choice. What is the minimum number of fruits you must draw to relabel all boxes correctly?
--- hint
Every label is wrong, so the box labelled “apples and oranges” can't be the mixed one: it holds only one kind of fruit.
--- hint
Draw from that box. Once you know what it really holds, use “every label is wrong” to work out the other two.
--- solution
Draw **one** fruit from the box labelled "apples and oranges". Since its label is wrong, it contains only one kind — say apples. Then the box labelled "oranges" can't be oranges (wrong label) or apples (taken), so it's the mixed box, and the box labelled "apples" holds oranges. One draw suffices.
:::

:::problem
id: twelve-coins
title: Twelve Coins, Three Weighings
difficulty: 4
tags: logic, information
source: Classic
--- prompt
Among 12 coins, one is counterfeit and is either heavier or lighter than the others (you don't know which). Using a balance scale **three times**, how can you identify the counterfeit and whether it's heavy or light?
--- hint
Each weighing has three outcomes, so three weighings distinguish up to $3^3 = 27$ cases; you need $12 \times 2 = 24$. Start by weighing 4 against 4.
--- solution
Label coins 1–12. **Weigh 1,2,3,4 vs 5,6,7,8.**

*If balanced:* the fake is among 9–12, and 1–8 are genuine. Weigh 9,10,11 vs 1,2,3. If balanced, 12 is fake: weigh 12 vs 1 to learn heavy/light. If 9,10,11 is heavier (or lighter), the fake is among them and heavy (or light): weigh 9 vs 10 — the heavier (lighter) one is fake, or 11 if they balance.

*If 1–4 is heavier than 5–8:* either one of 1–4 is heavy or one of 5–8 is light. Weigh **1,2,5 vs 3,6,9** (9 is genuine).
- Balanced → fake is 4 (heavy), 7 or 8 (light): weigh 7 vs 8 — the lighter is fake; if balanced, 4 is heavy.
- Left heavier → 1 or 2 heavy, or 6 light: weigh 1 vs 2 — the heavier is fake; if balanced, 6 is light.
- Left lighter → 3 heavy or 5 light: weigh 3 vs 9 — if heavier, 3 is heavy; otherwise 5 is light.

*If 1–4 is lighter:* symmetric with heavy and light swapped.

The design keeps each weighing's three outcomes roughly equally informative — the general principle behind efficient search.
:::
