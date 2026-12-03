/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { expandDisplayMath } from '../src/lib/markdown';

const render = (src: string) => renderToStaticMarkup(createElement(ReactMarkdown, { remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }, expandDisplayMath(src)));
const displays = (html: string) => html.split('katex-display').length - 1;

describe('expandDisplayMath', () => {
  it('turns one-line $$ equations into display math', () => {
    expect(displays(render('Intro\n$$x^2$$\nmore text'))).toBe(1);
    expect(displays(render('$$a$$\n$$b$$'))).toBe(2);
  });

  it('leaves inline math, code fences and multi-equation lines alone', () => {
    expect(displays(render('Inline $x$ and $$y$$ in a sentence.'))).toBe(0);
    expect(expandDisplayMath('```\n$$not math$$\n```')).toBe('```\n$$not math$$\n```');
    expect(expandDisplayMath('$$a$$ and $$b$$')).toBe('$$a$$ and $$b$$');
    expect(expandDisplayMath('no math here')).toBe('no math here');
  });

  it('keeps equations inside list items', () => {
    const html = render('1. First\n\n   $$x = 1$$\n\n2. Second');
    expect(displays(html)).toBe(1);
    expect(html.match(/<ol/g)?.length).toBe(1);
  });
});

describe('math styling', () => {
  // src/main.tsx loads katex/dist/katex.min.css, while rehype-katex renders with whichever katex it
  // resolves. KaTeX renames classes between versions (0.19 renamed `sizing` to `katex-sizing`), so a
  // mismatch drew every superscript, subscript and inline fraction full-size.
  const fromApp = createRequire(fileURLToPath(new URL('../src/main.tsx', import.meta.url)));
  const fromRehypeKatex = createRequire(fromApp.resolve('rehype-katex'));

  it('styles math with the same KaTeX version that renders it', () => {
    expect(fromRehypeKatex('katex/package.json').version).toBe(fromApp('katex/package.json').version);
  });

  it('has a stylesheet rule for every size class in rendered math', () => {
    const css = readFileSync(fromApp.resolve('katex/dist/katex.min.css'), 'utf8');
    const html = render('Inline $x^2 + y_1 + \\frac{a}{b}$ and\n\n$$\\sum_{i=1}^n x_i^2$$');
    const classes = new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)));
    const sizing = [...classes].filter((c) => /sizing|^reset-size|^size\d/.test(c));
    expect(sizing.length).toBeGreaterThan(0);
    expect(sizing.filter((c) => !css.includes(`.${c}`))).toEqual([]);
  });
});
