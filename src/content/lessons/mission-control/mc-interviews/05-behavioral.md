---
id: behavioral
title: Behavioral & Fit Interviews
summary: "Why quant?", project deep-dives, handling mistakes, and the questions you should ask them.
minutes: 19
xp: 40
tags: interviews, behavioral, communication
requires: roles, interview-process
---

Technical skill gets you to the final round; judgement, communication and character get you the offer. **Behavioural** and **fit** interviews are the conversations about how you work: how you handle mistakes, disagreements and pressure, and whether you'd work well with this team. Quant firms are usually small, collaborative and high-stakes, so they care a great deal about how you work with others and how you handle being wrong.

## Questions you'll almost certainly get

- **"Why quant? Why trading, research or development?"** Be specific and honest. Connect your answer to things you've actually done: a project, a course, a competition, an obsession with puzzles.
- **"Why our firm?"** Show you understand how they make money (market making, a systematic fund or a bank, as in [The Firm Landscape](#/lesson/firms)) and what attracts you to it.
- **"Walk me through a project."** Expect deep follow-up questions: why that approach, what alternatives you tried, how you checked it worked, and what you'd do differently.
- **"Tell me about a time you failed or made a mistake."** They want ownership, what you learned and how you changed.
- **"Tell me about a disagreement with a teammate."** Show that you can disagree productively and change your mind when the evidence says so.

## Use a structure: STAR

**STAR** is a simple order for telling a story about yourself:

1. **Situation:** the background, in a sentence or two.
2. **Task:** what you were responsible for.
3. **Action:** what *you* did. This is the heart of the answer, so give it the most time.
4. **Result:** how it turned out, with numbers where possible.

Keep each answer to about two minutes, and finish with what you learned.

:::callout example Worked example: a mistake, told with STAR
**"Tell me about a time you made a mistake."**

- *Situation:* "In my final-year project, I built a backtest of a trend-following strategy on ten years of futures data."
- *Task:* "I was presenting the results to my supervisor, and two classmates were building on my code."
- *Action:* "The backtest showed a Sharpe ratio of 2.1, which seemed too good to be true. I checked the timing and found I'd used each day's closing price both to calculate the signal and to trade, so the strategy was using information it couldn't have had. I fixed it by trading a day later, reran everything, and told my supervisor and the two classmates the same day, so they wouldn't build on wrong numbers."
- *Result:* "The Sharpe ratio fell to 0.6. Less exciting, but real. Since then I add a test to every backtest that delays the signals by a day and checks that nothing depends on same-day data."

It works because it's specific (real numbers, a real bug), it takes ownership ("I'd used"), it shows the candidate acting quickly to protect others, and it ends with a lasting change in how they work.
:::

## Prepare a story bank

You can't predict every question, but most behavioural questions draw on the same handful of themes. Prepare five or six true stories, each told with STAR, and you'll be able to adapt one to almost anything:

| Theme | Questions it answers |
|---|---|
| A project you're proud of | "Walk me through a project", "What are you best at?" |
| A mistake or failure | "Tell me about a failure", "What would you do differently?" |
| A disagreement | "A conflict with a teammate", "A time you changed your mind" |
| Pressure or a deadline | "A stressful situation", "How do you prioritise?" |
| Learning something hard quickly | "How do you learn?", "Why do you think you'd pick this up?" |
| Helping or leading others | "A time you led a team", "A time you helped someone" |

## Preparing for a project deep dive

Interviewers often pick one project from your CV and keep asking "why?" until they reach the edge of your knowledge. Before the interview:

- Know every number you quote, and how you calculated it.
- Be ready to explain each design choice and the alternatives you rejected.
- Have an answer to "how do you know it isn't overfitted?" (fitted to noise rather than a real pattern).
- Know what you'd do with another month, and what you'd do differently from the start.

## Traits firms look for

- **Intellectual honesty:** saying "I don't know" and "I was wrong" readily.
- **Curiosity:** genuine interest in markets, mathematics and technology.
- **Rigour under pressure:** calm, systematic thinking when the stakes are high.
- **Collaboration:** most successful strategies are team efforts.
- **Risk awareness:** comfort with uncertainty, without recklessness.

## Questions to ask them

Interviews usually end with "Do you have any questions for us?" Good questions show interest and help you decide whether you want the job:

- "What does a typical week look like for someone in this role in their first year?"
- "How are new joiners trained and mentored?"
- "How do research ideas go from proposal to production here?"
- "What distinguishes the people who thrive here?"
- "What's something you've changed your mind about since joining?"

## Red flags to avoid

- Claiming credit for team work, or not knowing the details of your own project.
- Bluffing on a question you don't know.
- Talking only about money.
- Dismissing questions as trivial, or arguing with the interviewer's hints.

:::callout key Key idea
Every interview is also a test of whether people want to sit next to you for the next five years. Be clear, honest, curious and kind.
:::

:::reveal Going deeper: what interviewers are really listening for
- **"I" versus "we".** Say "we" for the team's work and "I" for yours, and make the difference clear. Interviewers will ask "what exactly did you do?", and vague answers make them assume the worst. If your culture discourages talking about yourself, practise stating your own contribution plainly: precision isn't boasting.
- **Specifics are evidence.** "I improved the model" tells them nothing; "I cut the error by a fifth by fixing how missing prices were filled" tells them what you did, how you measured it and that you understand it.
- **Consistency.** Interviewers compare your stories with your CV and with each other. Stories that are true and well remembered stay consistent under follow-up questions; exaggerated ones fall apart.
- **How you take feedback.** In technical rounds, the way you respond to a hint or a correction is itself a behavioural signal: thanking the interviewer and using the hint shows exactly the coachability firms want.
:::

:::callout key Key takeaways
- Expect "Why quant?", "Why us?", a project deep dive, a mistake and a disagreement, and prepare for each.
- Tell stories with STAR: situation, task, action, result. Spend most of the time on your actions, use numbers, and end with what you learned.
- A bank of five or six true stories covers almost every behavioural question.
- Firms look for honesty, curiosity, rigour under pressure, collaboration and risk awareness.
- Ask thoughtful questions at the end, and never bluff, take credit for others' work or dismiss a hint.
:::

:::quiz
Q: What does STAR stand for?
+ Situation, Task, Action, Result
- Strategy, Tactics, Analysis, Review
- Skills, Talent, Ability, Rigor
H: STAR walks through a story in order: the background, your job in it, what you did, and how it turned out.
E: A simple structure for concise behavioral answers.

Q: An interviewer asks about a technique in your project you don't fully understand. Best response?
+ Explain honestly what you know, what you don't, and how you'd find out
- Improvise a confident answer
- Change the subject
H: Interviewers can usually tell when someone is bluffing, and trading needs people who admit what they don't know. Which answer shows that?
E: Intellectual honesty is one of the most valued traits.

Q: Which is the strongest answer to "Why quant?"
+ A specific story connecting real experiences (projects, puzzles, courses) to the role
- "Because it pays well"
- "My friends applied"
H: Anyone can say they like money or that friends applied. Which answer shows real, specific interest backed by things you have actually done?
E: Specific, authentic motivation backed by evidence is convincing.
:::
