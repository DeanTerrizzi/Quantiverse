import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { contentIssues, decks, lessonById, lessons, problems, tracks } from '../src/content';
import { dollarClosesMath, parseBlocks, parseSymbols } from '../src/content/parser';
import { glossary } from '../src/content/glossary';
import { KATEX_MACROS_PLAIN } from './katex-macros';
import { LABS, labById } from '../src/widgets/registry';

/** Extract inline and display math from Markdown (skipping code fences and escaped dollars). */
function extractMath(md: string): string[] {
  const out: string[] = [];
  const text = md
    .split('\n')
    .reduce<{ lines: string[]; fence: boolean }>(
      (acc, line) => {
        if (/^\s{0,3}(```|~~~)/.test(line)) acc.fence = !acc.fence;
        else if (!acc.fence) acc.lines.push(line);
        return acc;
      },
      { lines: [], fence: false },
    )
    .lines.join('\n')
    .replace(/`[^`\n]*`/g, '')
    .replace(/\\\$/g, '');
  const display = /\$\$([\s\S]+?)\$\$/g;
  let rest = text.replace(display, (_, m: string) => {
    out.push(m);
    return ' ';
  });
  rest = rest.replace(/\$([^$\n]+?)\$/g, (_, m: string) => {
    out.push(m);
    return ' ';
  });
  return out;
}

function allMarkdown(): { where: string; text: string }[] {
  const items: { where: string; text: string }[] = [];
  for (const l of lessons) {
    for (const b of l.blocks) {
      if (b.type === 'md' || b.type === 'callout' || b.type === 'reveal' || b.type === 'symbols') items.push({ where: l.source, text: b.text });
      if (b.type === 'quiz')
        for (const q of b.questions) {
          items.push({ where: `${l.source} ${q.id}`, text: [q.prompt, q.explanation ?? '', q.hint ?? '', ...q.choices.map((c) => c.text)].join('\n\n') });
        }
      if (b.type === 'exercise') items.push({ where: `${l.source} ${b.exercise.id}`, text: [b.exercise.prompt, b.exercise.hint ?? ''].join('\n\n') });
    }
  }
  for (const p of problems) items.push({ where: `problem ${p.id}`, text: [p.prompt, p.solution, ...p.hints, ...p.choices.map((c) => c.text)].join('\n\n') });
  for (const d of decks) for (const c of d.cards) items.push({ where: `deck ${d.id}`, text: `${c.front}\n\n${c.back}` });
  for (const lab of LABS) items.push({ where: `lab ${lab.id}`, text: [lab.description, ...lab.experiments].join('\n\n') });
  for (const e of glossary) items.push({ where: `glossary ${e.id}`, text: e.definition });
  return items;
}

describe('content', () => {
  it('parses without issues', () => {
    expect(contentIssues.map((i) => `${i.file}: ${i.message}`)).toEqual([]);
  });

  it('has lessons in every declared module', () => {
    for (const t of tracks) for (const m of t.modules) expect(m.lessons.length, `${m.id} has no lessons`).toBeGreaterThan(0);
  });

  it('has unique lesson ids and valid quizzes', () => {
    const ids = new Set<string>();
    for (const l of lessons) {
      expect(ids.has(l.id), `duplicate ${l.id}`).toBe(false);
      ids.add(l.id);
      expect(l.questions.length, `${l.id} should have a quiz`).toBeGreaterThan(0);
      for (const q of l.questions) {
        if (q.kind === 'numeric') expect(Number.isFinite(q.answer), `${q.id} answer`).toBe(true);
        else {
          expect(q.choices.length, `${q.id} choices`).toBeGreaterThanOrEqual(2);
          expect(q.choices.some((c) => c.correct), `${q.id} needs a correct choice`).toBe(true);
        }
      }
    }
  });

  it('only embeds known widgets', () => {
    for (const l of lessons)
      for (const b of l.blocks) if (b.type === 'widget') expect(labById[b.id], `${l.id} embeds unknown widget ${b.id}`).toBeTruthy();
  });

  it('labs reference real lessons', () => {
    const ids = new Set(lessons.map((l) => l.id));
    const missing = LABS.flatMap((lab) => (lab.related ?? []).filter((id) => !ids.has(id)).map((id) => `${lab.id} -> ${id}`));
    expect(missing).toEqual([]);
  });

  it('problems are well formed', () => {
    for (const p of problems) {
      if (p.kind === 'numeric') expect(Number.isFinite(p.answer), p.id).toBe(true);
      if (p.kind === 'choice') expect(p.choices.filter((c) => c.correct).length, p.id).toBe(1);
      if (p.kind === 'code') expect(p.exercise?.tests, p.id).toBeTruthy();
      expect(p.solution.length, `${p.id} solution`).toBeGreaterThan(20);
    }
  });

  it('every question and exercise offers a hint', () => {
    const missing: string[] = [];
    for (const l of lessons)
      l.blocks.forEach((b, i) => {
        if (b.type === 'quiz') for (const q of b.questions) if (!q.hint?.trim()) missing.push(`${l.source} ${q.id}: add an H: line`);
        if (b.type === 'exercise' && !b.exercise.hint?.trim()) missing.push(`${l.source} ${b.exercise.id}: add a --- hint section`);
        // Interview questions asked in prose come with a model answer; a ":::reveal Hint" goes just before it.
        const prev = l.blocks[i - 1];
        if (b.type === 'reveal' && /^model answer/i.test(b.title) && !(prev?.type === 'reveal' && /^hint/i.test(prev.title)))
          missing.push(`${l.source} "${b.title}": add a :::reveal Hint just before it`);
      });
    for (const p of problems) if (!p.hints.some((h) => h.trim())) missing.push(`problem ${p.id}: add a --- hint section`);
    expect(missing).toEqual([]);
  });

  it('every math expression compiles with KaTeX', () => {
    const errors: string[] = [];
    for (const { where, text } of allMarkdown()) {
      for (const expr of extractMath(text)) {
        try {
          katex.renderToString(expr, { throwOnError: true, strict: 'ignore', macros: { ...KATEX_MACROS_PLAIN } });
        } catch (e) {
          errors.push(`${where}: ${(e as Error).message.split('\n')[0]} in "${expr.slice(0, 80)}"`);
        }
      }
    }
    expect(errors).toEqual([]);
  });
});

describe('lesson format', () => {
  it('reads formula keys: a line in words, then symbol rows', () => {
    const { intro, rows } = parseSymbols(
      [
        '**In words:** the average of the values, weighted by their chances.',
        '$\\E[X]$ — the expected value of $X$',
        '- $p(x)$: the chance that $X = x$',
        '$a$, $b$ – two constants',
        '`np.mean` — NumPy\'s average',
        '$P(A | B)$ — the chance of $A$ once you know $B$ happened',
      ].join('\n'),
    );
    expect(intro).toBe('**In words:** the average of the values, weighted by their chances.');
    expect(rows).toEqual([
      { symbol: '$\\E[X]$', meaning: 'the expected value of $X$' },
      { symbol: '$p(x)$', meaning: 'the chance that $X = x$' },
      { symbol: '$a$, $b$', meaning: 'two constants' },
      { symbol: '`np.mean`', meaning: "NumPy's average" },
      { symbol: '$P(A | B)$', meaning: 'the chance of $A$ once you know $B$ happened' },
    ]);
  });

  it('flags a formula key without rows', () => {
    const issues: { file: string; message: string }[] = [];
    const [block] = parseBlocks(':::symbols\nJust words.\n:::', 'x', { file: 'x.md', issues });
    expect(block).toMatchObject({ type: 'symbols', intro: 'Just words.', rows: [] });
    expect(issues).toHaveLength(1);
  });

  it('catches an escaped dollar that closes a formula early', () => {
    expect(dollarClosesMath(String.raw`about $100 \times 0.2 \approx \$1.26$ a day`)).toBe(true);
    expect(dollarClosesMath(String.raw`costs \$5, or $x = 2$, and $$y = \$3$$`)).toBe(false);
    expect(dollarClosesMath(String.raw`$P^{\text{\textdollar}}(t)$ and \$10`)).toBe(false);
  });

  it('points "Before you start" at earlier lessons', () => {
    // contentIssues (checked above) already rejects unknown and later lessons; this guards the field itself.
    for (const l of lessons) for (const id of l.requires) expect(lessonById[id].globalIndex, `${l.id} requires ${id}`).toBeLessThan(l.globalIndex);
  });
});
