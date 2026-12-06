---
topic: estimation
---

:::problem
id: piano-tuners
title: Piano Tuners in Chicago
difficulty: 2
tags: fermi, estimation
source: Classic (Enrico Fermi)
--- prompt
Estimate how many piano tuners work in Chicago. Explain your assumptions — the structure matters more than the number.
--- hint
Estimate households, the share with pianos, tunings per year, and how many tunings one tuner can do in a year.
--- solution
One reasonable chain:

- Population ≈ 2.7 million → ≈ 1.1 million households (≈ 2.5 people each).
- Share of households with a piano ≈ 1 in 20 → ≈ 55,000 pianos; add schools, churches, venues → ≈ 60,000.
- Tuned about once a year → 60,000 tunings per year.
- A tuner does ≈ 4 tunings a day (2 hours each incl. travel) × 250 working days ≈ 1,000 per year.

Estimate: $60{,}000 / 1{,}000 \approx 60$ tuners — "tens to around a hundred" is the right order of magnitude. Interviewers grade the decomposition, the sanity checks and your willingness to state uncertainty.
:::

:::problem
id: golf-balls-bus
title: Golf Balls in a School Bus
difficulty: 2
tags: fermi, volume
source: Classic
--- prompt
Roughly how many golf balls fit inside a school bus?
--- hint
Split it into two estimates: the usable space inside the bus (width × height × length, minus the seats) and the volume of one golf ball, about 4 cm across.
--- hint
Randomly packed balls fill only about 64% of the space. Divide the usable volume by one ball's volume, then apply that 64%.
--- solution
- Interior ≈ 2.5 m wide × 2 m high × 10 m long ≈ 50 m³; subtract seats etc. → ≈ 40 m³.
- A golf ball has diameter ≈ 4.3 cm → volume ≈ $\tfrac{\pi}{6}(0.043)^3 \approx 4.2 \times 10^{-5}$ m³.
- Random packing fills ≈ 64% of space.

$$\frac{40 \times 0.64}{4.2 \times 10^{-5}} \approx 600{,}000.$$
Anything from a few hundred thousand to about a million, with clear reasoning, is a good answer.
:::

:::problem
id: gas-stations
title: Gas Stations in the US
difficulty: 2
tags: fermi, supply and demand
source: Classic
--- prompt
Estimate the number of gas stations in the United States.
--- hint
Estimate demand first: how many vehicles are there in the US, and how often does each one fill up?
--- hint
Then estimate supply: how many fill-ups can one station handle in a day? Divide the fill-ups needed per day by the fill-ups per station.
--- solution
Demand side: ≈ 280 million vehicles, each refuelling roughly once a week → ≈ 40 million fill-ups per day. Supply side: a station with ~8 pumps, each serving ~10 cars per hour over a ~15-hour day at ~40% utilisation → ≈ 500 fill-ups per day. Estimate: $40{,}000{,}000/500 \approx 80{,}000$ stations — the right order of magnitude (published counts are in the low hundreds of thousands once all fuel outlets are included).
:::

:::problem
id: market-make-fermi
title: Make a Market on a Fermi Question
difficulty: 3
tags: market making, estimation
source: Trading interview
--- prompt
An interviewer asks you to "make a market" on the number of commercial flights that take off worldwide on an average day. Explain how you'd set your bid and ask.
--- hint
Get a fair value first: estimate how many passengers fly per day, and divide by the average number of passengers on a flight.
--- hint
Then set your bid and ask around that value. The less sure you are, the wider the gap. Explain how you would move your quotes if someone trades with you.
--- solution
**Estimate fair value:** ≈ 4–5 billion passengers per year ÷ 365 ≈ 12 million per day; at ≈ 120–130 passengers per flight → ≈ 100,000 flights per day.

**Set the width by uncertainty:** your estimate could easily be off by 30–40%, so a market like **"80,000 at 120,000"** is reasonable — wider if the counterparty may know the answer.

**Update and skew:** if they buy at your offer, they may think it's higher — raise your estimate. Explain your reasoning as you go: the decomposition, the uncertainty, and how you'd adjust after trades. (Commonly cited figures are on the order of 100,000 flights per day.)
:::

:::problem
id: ping-pong-plane
title: Ping-Pong Balls in a 747
difficulty: 2
tags: fermi, volume
source: Classic
--- prompt
How many ping-pong balls could fit inside a Boeing 747?
--- hint
Treat the cabin as a cylinder, roughly 6 m across and 70 m long, and allow for seats and other fittings.
--- hint
A ping-pong ball is about 4 cm across, and random packing fills about 64% of the space. Divide the usable volume by the space each ball takes up.
--- solution
- Treat the cabin as a cylinder ≈ 6 m diameter × 70 m long → $\pi \times 3^2 \times 70 \approx 2{,}000$ m³; remove seats, galleys and cargo-hold complications → use ≈ 1,000–1,500 m³ for the main cabin(s).
- A ping-pong ball (4 cm diameter) occupies ≈ 34 cm³; with ~64% packing, each ball effectively uses ≈ 52 cm³.

$$\frac{1{,}200 \times 10^6\ \text{cm}^3}{52\ \text{cm}^3} \approx 20 \text{ to } 25 \text{ million}.$$
State your assumptions; tens of millions is the right order of magnitude.
:::

:::problem
id: daily-coffee
title: Coffees Sold in New York Each Day
difficulty: 1
tags: fermi, consumer
source: Interview
--- prompt
Estimate how many cups of coffee are sold in New York City each day.
--- hint
Start with the number of people in the city on a typical day, residents plus commuters. What share of them buy coffee, and how many cups each?
--- hint
Check your answer another way: the number of cafés and delis × the cups each one sells in a day.
--- solution
Population ≈ 8.5 million plus ≈ 1–2 million commuters and visitors → ≈ 10 million people. Suppose ≈ 60% drink coffee and ≈ 40% of those buy at least one cup a day, averaging ≈ 1.3 purchased cups → $10 \times 0.6 \times 0.4 \times 1.3 \approx 3$ million cups per day. Sanity check with supply: ≈ 10,000 cafés and delis × ≈ 300 cups ≈ 3 million. Two independent routes agreeing is the best sign of a good estimate.
:::
