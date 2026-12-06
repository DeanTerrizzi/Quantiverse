---
id: interview-process
title: How Quant Interviews Work
summary: Online assessments, phone screens and superdays — what each stage tests and how interviewers grade you.
minutes: 20
xp: 45
tags: interviews, careers
requires: recruiting-calendar, random-variables
---

Quant interviews are demanding but predictable. If you know the format of each stage, and what the interviewer is really scoring, you can prepare deliberately rather than anxiously. This lesson walks through the stages in order, then shows what a strong answer sounds like.

## Stage 1: Online assessments

An **online assessment** is a timed test you take at home on a website. It's increasingly the first filter, often marked automatically and sometimes taken before anyone reads your CV. Common formats:

- **Mental arithmetic:** for example, the widely reported "80 questions in 8 minutes" screen used by some trading firms. There's no calculator, and candidates report scoring of +1 for a right answer, −1 for a wrong one and 0 for a skip. Firms don't publish formats or pass marks, and formats change.
- **Probability and statistics quizzes:** timed multiple-choice or numeric answers.
- **Coding challenges:** programming problems on platforms such as HackerRank or CodeSignal, usually easy to medium difficulty, sometimes data-manipulation tasks.
- **Sequences, logic and game-based tests:** finding the next number in a sequence, spotting patterns, or playing short interactive games that measure speed and attitude to risk.

Practise under timed conditions. Quantiverse has tools built for this: the [Mental Math Sprint](#/interview/mental-math), whose **80 in 8** mode uses the same scoring, the [Sequences Sprint](#/interview/sequences) and the [Mock Interview](#/interview/mock).

## Stage 2: Phone or video screens

Usually 30–60 minutes with one interviewer, often with a shared online document or code editor:

- **Trading roles:** probability puzzles, **expected value** (the probability-weighted average outcome), betting games, quick estimates, and perhaps a simple market-making exercise.
- **Research roles:** probability and statistics, regression and machine-learning concepts, and a discussion of your research or projects.
- **Developer roles:** live coding, data structures, **complexity** (how an algorithm's running time grows as its input grows) and sometimes the details of C++.

## Stage 3: Superday or final round

Several interviews back to back, often with different teams, on one day or spread over a few: harder probability and maths, deeper coding, market-making or trading games, a deep dive into one of your projects, and **behavioural** or fit conversations (questions about how you work with others and handle setbacks).

## How you're graded

Interviewers say again and again that **the reasoning matters as much as the answer**. Several firms' own interview guidance says they care about how you reach an answer, not only the final number. In practice, they score:

1. **Structure:** do you set the problem up clearly, by defining the outcomes, the unknowns and your assumptions?
2. **Communication:** does the interviewer know what you're thinking? Long silences make that impossible.
3. **Accuracy and speed:** especially for trading roles.
4. **Sanity checks:** do you test the answer with extreme cases, symmetry or a rough estimate?
5. **Coachability:** when you're given a hint, do you use it well?
6. **Composure:** do you stay calm and recover from mistakes?

:::callout example Worked example: what a strong answer sounds like
**Question:** "Deal three cards from a shuffled 52-card deck. What's the probability they're all hearts?"

A strong candidate might say:

1. *Structure:* "The cards are dealt without replacement, so I'll multiply the chances card by card. There are 13 hearts in 52 cards."
2. *Working:* "The first card is a heart with probability 13/52, which is 1/4. Given that, the second is 12/51, and the third is 11/50."
3. *Answer:* "So it's $\frac{13}{52} \times \frac{12}{51} \times \frac{11}{50} = \frac{11}{850}$, about 1.3%."
4. *Sanity check:* "With replacement it would be $(1/4)^3 = 1/64$, about 1.6%. Without replacement, each heart dealt makes the next one less likely, so the answer should be a bit lower than that, and it is."

The whole answer takes about a minute, and the interviewer heard the method, the answer and a check. A weak answer gives the same number after a minute of silence, and the interviewer learns far less about how the candidate thinks.
:::

:::callout tip Think out loud, usefully
Narrate the structure, not every arithmetic step: "Let me condition on the first roll", "By symmetry these two cases are equal", "Sanity check: if p were 1, the answer would be…". If you're stuck, say what you're trying and why.
:::

## Common question types by role

| Role | Expect |
|---|---|
| Trader | Probability, expected value, mental maths, market making, betting and Kelly sizing, brainteasers |
| Researcher | Probability, statistics, regression and ML, research design, Python coding, your past research |
| Developer | Algorithms, data structures, systems, C++ and Python, concurrency, system design |
| All | "Why quant? Why us?", teamwork, handling mistakes |

**Kelly sizing** means choosing a bet size that grows your money fastest over the long run ([Position Sizing & the Kelly Criterion](#/lesson/kelly)). **Concurrency** means several pieces of a program running at the same time, and **system design** means sketching how a larger piece of software should be built.

## Before, during and after

- **Before:** for a video interview, find a quiet room, test the camera, microphone and any coding platform, and keep paper and a pen nearby. Reread your CV: anything on it is fair game.
- **During:** repeat the question back in your own words, ask about anything ambiguous, and state your assumptions out loud. If you realise you've made a mistake, say so and fix it; catching your own error is a good sign, not a bad one.
- **After:** write down every question you were asked while you still remember it, and practise the ones that went badly.

:::reveal Going deeper: what happens behind the scenes
- **Scorecards.** Most interviewers fill in a short written assessment after each interview: a recommendation (often on a scale from strong no to strong yes) and the evidence for it, such as "set up the conditioning cleanly, needed a hint on the final step, checked the answer unprompted". Give them evidence to write down.
- **Debriefs.** Interviewers then compare notes. One standout strength can count for more than several average performances, while a serious concern, especially any sign of dishonesty such as pretending to know something, can outweigh good scores.
- **Hints are part of the test.** Interviewers often plan their hints in advance and record how you use them. Taking a hint and running with it scores far better than stalling, and much better than ignoring it.
- **Follow-ups are deliberate.** A good answer usually earns a harder variant ("now what if the deck has two jokers?"). Struggling with the follow-up is normal; it shows the interviewer where your limit is, which is exactly what they're trying to find out.
:::

:::callout key Key takeaways
- Most processes run online assessment, then phone or video screens, then a final round or superday.
- Online assessments are timed and often automatic: practise mental arithmetic, sequences, probability and coding under the clock.
- Interviewers grade structure, communication, accuracy, sanity checks, coachability and composure, not just the final number.
- A strong answer states the method, gives the answer and checks it, out loud.
- Question types depend on the role: probability and games for traders, statistics and research for researchers, algorithms and systems for developers.
:::

:::quiz
Q: According to interviewers' own guidance, what matters most besides the final answer?
+ The reasoning and how clearly you communicate it
- How quickly you say a number
- Whether you have read the firm's annual report
H: Interviewers want to know how you would think through problems on the job, not just whether you got this one right.
E: Structure and communication are explicitly graded.

Q: In an 80-in-8 style test with +1/−1/0 scoring, you're unsure of an answer. What's generally better than guessing randomly?
+ Skipping, since a wrong answer costs a point
- Always guessing
- Answering zero
H: A right answer earns a point, a wrong one loses a point, and a blank scores 0. If you are more likely to be wrong than right, what is the expected score of a guess?
E: Random guesses have negative expected value when wrong answers are penalised.

Q: Which stage is increasingly automated and timed, often before a human reviews your CV?
+ Online assessments
- Superday
- Offer negotiation
H: Firms receive thousands of applications. Which stage can screen them all automatically before anyone reads a CV?
E: Firms use automated tests as an early filter.
:::
