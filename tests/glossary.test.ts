import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { decks, lessonById, lessons, problems } from '../src/content';
import { glossary, glossaryById, glossaryIssues, parseGlossary } from '../src/content/glossary';
import { GlossaryMatcher, linkPhrases, phraseKey, remarkGlossary } from '../src/lib/glossary';
import { LABS } from '../src/widgets/registry';

const matcher = new GlossaryMatcher(glossary);
const ids = (text: string) => matcher.find(text).map((h) => h.id);
const linked = (text: string) => matcher.find(text).map((h) => text.slice(h.start, h.end));

/** Every block of lesson text, plus problems, flashcards and labs: everything a learner reads. */
const courseText = [
  ...lessons.flatMap((l) =>
    l.blocks.map((b) => {
      if (b.type === 'quiz') return b.questions.map((q) => [q.prompt, q.explanation, q.hint, ...q.choices.map((c) => c.text)].join('\n')).join('\n');
      if (b.type === 'exercise') return [b.exercise.prompt, b.exercise.hint].join('\n');
      return 'text' in b ? b.text : '';
    }),
  ),
  ...problems.map((p) => [p.title, p.prompt, p.solution, ...p.hints].join('\n')),
  ...decks.flatMap((d) => d.cards.map((c) => `${c.front}\n${c.back}`)),
  ...LABS.map((lab) => [lab.description, ...lab.experiments].join('\n')),
];

function lessonText(id: string): string {
  const l = lessonById[id];
  const blocks = l.blocks.map((b) => {
    if (b.type === 'quiz') return b.questions.map((q) => [q.prompt, q.explanation, q.hint].join('\n')).join('\n');
    if (b.type === 'exercise') return b.exercise.prompt;
    return 'text' in b ? b.text : '';
  });
  return [l.title, l.summary, ...blocks].join('\n\n');
}

describe('glossary content', () => {
  it('parses cleanly into uniquely named entries', () => {
    expect(glossaryIssues).toEqual([]);
    expect(glossary.length).toBeGreaterThan(300);
    expect(new Set(glossary.map((e) => e.id)).size).toBe(glossary.length);
    for (const e of glossary) {
      expect(e.definition.length, e.term).toBeGreaterThan(40);
      expect(e.see.length, `${e.term} needs a see: lesson`).toBeGreaterThan(0);
      expect(linkPhrases(e).length, `${e.term} links nothing`).toBeGreaterThan(0);
    }
  });

  it('gives every phrase to one entry only', () => {
    const owner = new Map<string, string>();
    const clashes: string[] = [];
    for (const e of glossary)
      for (const phrase of new Set([e.term, ...e.also, ...e.forms].map(phraseKey))) {
        const other = owner.get(phrase);
        if (other && other !== e.id) clashes.push(`"${phrase}": ${other} and ${e.id}`);
        owner.set(phrase, e.id);
      }
    expect(clashes).toEqual([]);
  });

  it('points every entry at real lessons that use the term', () => {
    const mentions = (id: string, e: string) => matcher.find(lessonText(id)).some((h) => h.id === e);
    const problemsFound: string[] = [];
    for (const e of glossary) {
      const missing = e.see.filter((id) => !lessonById[id]);
      if (missing.length) problemsFound.push(`${e.term}: unknown lesson ${missing.join(', ')}`);
      // Terms that only come up in problems or flashcards can point at the lesson closest to them.
      else if (!e.see.some((id) => mentions(id, e.id)) && lessons.some((l) => mentions(l.id, e.id))) problemsFound.push(`${e.term}: not mentioned in ${e.see.join(', ')}`);
    }
    expect(problemsFound).toEqual([]);
  });

  it('only defines terms the course actually uses', () => {
    const used = new Set(courseText.flatMap((t) => ids(t)));
    expect(glossary.filter((e) => !used.has(e.id)).map((e) => e.term)).toEqual([]);
  });
});

describe('glossary matching', () => {
  it('links plurals and the first mention only', () => {
    expect(linked('Options are contracts. An option has a strike.')).toEqual(['Options', 'strike']);
    expect(ids('Implied volatilities differ by strike')).toEqual(['implied-volatility', 'strike-price']);
  });

  it('prefers the longest phrase and never links part of a repeated one', () => {
    expect(ids('implied volatility')).toEqual(['implied-volatility']);
    expect(ids('Implied volatility moves. Implied volatility again, then volatility.')).toEqual(['implied-volatility', 'volatility']);
    expect(ids('a hedge fund')).toEqual(['hedge-fund']);
  });

  it('accepts hyphens, en dashes, line breaks, British and American spelling, and missing accents', () => {
    expect(ids('Black-Scholes')).toEqual(['black-scholes-model']);
    expect(ids('Black–Scholes')).toEqual(['black-scholes-model']);
    expect(ids('the order\nbook')).toEqual(['order-book']);
    expect(ids('portfolio optimization')).toEqual(['mean-variance-optimisation']);
    expect(ids("Ito's lemma")).toEqual(['itos-lemma']);
    expect(ids('Itô’s lemma')).toEqual(['itos-lemma']);
  });

  it('matches acronyms and names exactly, and never inside a longer word', () => {
    expect(ids('VaR')).toEqual(['value-at-risk']);
    expect(ids('var x = 1')).toEqual([]);
    expect(ids('Stockholm and optional')).toEqual([]);
    expect(ids('P&L and C++')).toEqual(['p-and-l', 'cpp']);
  });

  it('can leave out one entry', () => {
    expect(matcher.find('volatility', new Set(), 'volatility')).toEqual([]);
  });

  it('skips headings, links, code and maths in Markdown', () => {
    const md = [
      '## Volatility',
      'Volatility and the [option](#/lesson/options-basics) price, `delta` in code, $\\delta$ in maths and a strike.',
      '```python\nhedge = 1\n```',
    ].join('\n\n');
    const html = renderToStaticMarkup(createElement(ReactMarkdown, { remarkPlugins: [remarkGfm, remarkMath, [remarkGlossary, { matcher }]] }, md));
    const terms = [...html.matchAll(/data-term="([^"]+)">([^<]+)</g)].map((m) => `${m[1]}:${m[2]}`);
    expect(terms).toEqual(['volatility:Volatility', 'strike-price:strike']);
    expect(html).toContain('href="#/glossary/volatility"');
  });

  it('reads the definition file format', () => {
    const [e] = parseGlossary('## Bid and ask\nalso: bid, ask price\nnolink: yes\nsee: how-markets-work\nThe two prices.\n');
    expect(e).toMatchObject({ id: 'bid-and-ask', term: 'Bid and ask', also: ['bid', 'ask price'], link: false, see: ['how-markets-work'], definition: 'The two prices.' });
    expect(glossaryById['value-at-risk'].also).toContain('VaR');
  });
});
