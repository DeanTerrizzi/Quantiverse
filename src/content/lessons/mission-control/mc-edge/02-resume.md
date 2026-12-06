---
id: resume
title: Your Quant Resume
summary: A one-page resume that survives a 30-second skim — structure, impact bullets, skills and common mistakes.
minutes: 19
xp: 35
tags: careers, resume
requires: roles, projects
---

Your **resume**, called a **CV** in Britain and much of Europe, gets a brief skim before anyone decides to read further. Sometimes software reads it first: many firms use an **applicant tracking system**, which stores applications and pulls out the text so recruiters can search and filter it. A resume has one job: make a busy reviewer think "this person can do the work; let's talk."

## Structure (one page)

1. **Header:** your name, email, phone, links to GitHub and LinkedIn, and your location or right to work if relevant.
2. **Education:** degree, institution, dates, your grades if strong (a **GPA**, grade point average, in the US; a degree classification such as a First in the UK), relevant courses (probability, stochastic processes, statistics, machine learning, algorithms, numerical methods), and honours and scholarships.
3. **Experience:** internships, research positions and relevant jobs, most relevant first.
4. **Projects:** 2–4 strong quant or technical projects, with links ([Projects That Get You Hired](#/lesson/projects)).
5. **Skills:** programming languages (Python, C++…), libraries (NumPy, pandas, PyTorch…) and tools (Git, Linux, SQL).
6. **Awards and competitions:** maths olympiads, programming contests, trading competitions and data-science competition results.

Keep the layout simple: standard headings, one column, a normal font and a PDF file. Application systems that extract text can scramble fancy layouts, and a scrambled resume reads like a careless one.

## A one-page layout

Here's what that structure looks like filled in, for a made-up student:

```
ALEX TAYLOR
alex@example.com
github.com/alextaylor
London · Right to work: UK

EDUCATION
University of Somewhere
BSc Mathematics, 2023–2026
Predicted First. Courses: probability,
stochastic processes, statistics,
numerical methods, algorithms.

EXPERIENCE
Data Science Intern
Example Analytics Ltd, Jun–Sep 2025
• Cut a nightly forecasting job from
  3 hours to 12 minutes by vectorising
  pandas code and caching features, so
  the forecasts now update hourly.

PROJECTS
Market-making simulator (Python)
github.com/alextaylor/mm-sim
• Implemented Avellaneda–Stoikov
  quoting against simulated informed
  traders; inventory-aware quotes
  halved P&L volatility versus
  symmetric quotes.

SKILLS
Python (NumPy, pandas, PyTorch),
C++17, SQL, Git, Linux

AWARDS
Example Trading Challenge 2025:
top 5% of 2,000 teams
```

## Write impact bullets

Each bullet should follow **action + what + result**, with numbers:

- Weak: "Worked on a trading strategy using Python."
- Strong: "Built a cross-sectional momentum strategy on 1,500 US stocks with point-in-time data; net Sharpe 0.9 after costs over 2010–2020, validated with purged walk-forward testing."

Quantify wherever you honestly can: speed-ups, dataset sizes, accuracy improvements, money saved, users served.

:::callout example Worked example: from a vague bullet to a strong one
Start with: "Did a project on options."

1. **Action: what did you actually do?** "Built an implied-volatility solver."
2. **What: how, and on what?** "…in Python, using Newton's method with a bisection fallback, on 50,000 option quotes."
3. **Result: what number shows it worked?** "…converging on 99.8% of quotes in under 2 seconds in total."

Final bullet: "Built a Python implied-volatility solver (Newton's method with a bisection fallback) for 50,000 option quotes; it converged on 99.8% of quotes in under 2 seconds in total."

Every part invites a good interview question: why the fallback, what happened to the other 0.2%, how you made it fast. That's exactly what you want a bullet to do.
:::

## Tailor by role

- **Trading:** highlight competitions, probability and maths awards, quick decision-making, and any trading experience.
- **Research:** emphasise depth in statistics and machine learning, research outputs and rigorous projects.
- **Development:** emphasise systems work, performance optimisation, large codebases and C++.

## Common mistakes

- More than one page as a student or early-career candidate.
- Vague bullets with no outcomes.
- Listing every technology you've touched. Keep to what you could be interviewed on.
- Typos and inconsistent formatting. Attention to detail is part of the job.
- Claims that are inflated or can't be checked. Interviewers will ask about everything you list.

:::callout tip Final check
Ask someone in the industry, or a careers adviser, to review it. Read it aloud to catch errors, and make sure every line is something you'd be happy to discuss for five minutes.
:::

:::reveal Going deeper: how reviewers read, and the awkward cases
- **What a 30-second skim looks for.** Usually: evidence of quantitative depth (subject, grades, courses), one or two standout signals (a competition result, a strong internship, a serious project), proof that you can code, and an absence of red flags such as typos or vague filler. Put your strongest signal where the eye lands first, near the top.
- **Grades that aren't your strength.** Lead with what is: competition rankings, top marks in the most relevant courses, or a project that shows the same skills. Don't hide the degree, but don't lead with a weak number either.
- **Career changes and gaps.** A one-line explanation is enough ("Career break to care for a family member", "Self-directed study in quant finance; projects below"). Then let the projects carry the argument.
- **Cover letters.** Many quant applications don't ask for one. When they do, keep it to three short paragraphs: why this firm, what evidence you'd bring, and why this role.
:::

:::callout key Key takeaways
- One page, a simple layout, and a clear order: header, education, experience, projects, skills, awards.
- Write every bullet as action, what and result, with honest numbers.
- Tailor the emphasis to the role: competitions for trading, research depth for research, systems for development.
- List only what you could be interviewed on, because you will be.
- Check for typos, get a review from someone experienced, and be ready to talk about every line for five minutes.
:::

:::quiz
Q: Which bullet is strongest?
+ "Implemented a Monte Carlo pricer for Asian options in C++ with a control variate, cutting standard error by 90% at equal runtime"
- "Used C++ for finance"
- "Familiar with Monte Carlo methods"
H: Strong bullets say what you did, how you did it, and what measurable result it produced. Which one has all three?
E: It states what you did, how, and a quantified result.

Q: How long should a student's quant resume be?
+ One page
- Two to three pages
- As long as needed to list everything
H: Recruiters often spend under a minute on each resume. What is the standard length for students and early-career applicants?
E: One focused page is the norm for students and early-career candidates.

Q: You list "Rust" but have only completed a tutorial. What's the risk?
+ An interviewer may test you on it, exposing an overstated claim
- None — skills sections are never checked
H: Interviewers often pick something from your resume and ask detailed questions about it. What happens if it's something you barely know?
E: Only list what you can discuss and use competently.
:::
