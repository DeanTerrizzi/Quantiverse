/**
 * Finds glossary terms in lesson text so they can be underlined and tapped for a definition.
 *
 * Each entry's phrases are expanded into spelling variants (plurals, -ise/-ize, accents…), indexed by their
 * first word, and tried longest first at every word start. Most variants are plain words, compared word by
 * word; the few with punctuation (P&L, C++, Itô's lemma) use a regular expression, compiled on first use.
 * Only the first mention of each term in a block is linked, and nothing inside headings, links, code or maths.
 */

export interface GlossaryTermSource {
  id: string;
  term: string;
  also: string[];
  forms: string[];
  link: boolean;
}

export interface GlossaryHit {
  start: number;
  end: number;
  id: string;
}

interface Candidate {
  id: string;
  length: number;
  caseSensitive: boolean;
  /** The variant's words, when it has no punctuation inside them; lower-cased unless case-sensitive. */
  words?: string[];
  /** Otherwise a pattern, compiled on first use. */
  pattern?: string;
  re?: RegExp;
}

interface Token {
  start: number;
  end: number;
  text: string;
}

const WORD = /[\p{L}\p{N}]+/gu;
const FIRST_WORD = /^[\p{L}\p{N}]+/u;
const PLAIN_WORDS = /^[\p{L}\p{N}]+(?:(?:\s*[-‐‑–]\s*|\s+)[\p{L}\p{N}]+)*$/u;
/** Words in a phrase may be separated in the text by spaces, a line break, a hyphen or an en dash. */
const SEPARATOR = String.raw`(?:\s*[-‐‑–]\s*|\s+)`;
const GAP = /^(?:\s*[-‐‑–]\s*|\s+)$/;
const SPLIT = /\s*[-‐‑–]\s*|\s+/;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

/** British and American spellings, with and without accents. */
function spellings(phrase: string): string[] {
  const out = new Set([phrase]);
  out.add(phrase.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC'));
  for (const p of [...out]) {
    out.add(
      p
        .replace(/([a-z])is(e|ed|es|ing|ation|ations|er|ers)\b/g, '$1iz$2')
        .replace(/yse(d|s)?\b/g, 'yze$1')
        .replace(/iour\b/g, 'ior')
        .replace(/ell(ed|ing)\b/g, 'el$1'),
    );
  }
  return [...out];
}

function plurals(phrase: string): string[] {
  if (!/\p{L}$/u.test(phrase)) return [phrase];
  if (/[^aeiou]y$/i.test(phrase)) return [phrase, `${phrase.slice(0, -1)}ies`];
  if (/(s|x|z|ch|sh)$/i.test(phrase)) return [phrase, `${phrase}es`];
  return [phrase, `${phrase}s`];
}

/** Phrases with two or more capitals (VaR, CAPM, Black–Scholes) are names or acronyms and must match exactly. */
export function isCaseSensitive(phrase: string): boolean {
  return (phrase.match(/\p{Lu}/gu) ?? []).length >= 2;
}

/** Every phrase that links to the entry: the heading unless `nolink`, plus `also` and `forms`. */
export function linkPhrases(entry: GlossaryTermSource): string[] {
  return [...(entry.link ? [entry.term] : []), ...entry.also, ...entry.forms];
}

/** Treats "Black-Scholes", "Black–Scholes" and "black scholes" alike, for spotting duplicates. */
export function phraseKey(phrase: string): string {
  return phrase
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/\s*[-‐‑–]\s*|\s+/g, ' ')
    .trim();
}

function candidate(id: string, variant: string, caseSensitive: boolean): Candidate {
  const base = { id, length: variant.length, caseSensitive };
  if (PLAIN_WORDS.test(variant)) return { ...base, words: variant.split(SPLIT).map((w) => (caseSensitive ? w : w.toLowerCase())) };
  const pattern = variant
    .split(SPLIT)
    .map((word) => escapeRegExp(word).replace(/['’]/g, "['’]"))
    .join(SEPARATOR);
  return { ...base, pattern: `${pattern}(?![\\p{L}\\p{N}])` };
}

/** Where candidate `c` matches the text starting at token `i`, or -1. */
function matchAt(c: Candidate, text: string, tokens: Token[], i: number): number {
  if (c.words) {
    const n = c.words.length;
    if (i + n > tokens.length) return -1;
    for (let k = 0; k < n; k++) {
      const t = tokens[i + k];
      if ((c.caseSensitive ? t.text : t.text.toLowerCase()) !== c.words[k]) return -1;
      if (k > 0 && !GAP.test(text.slice(tokens[i + k - 1].end, t.start))) return -1;
    }
    return tokens[i + n - 1].end;
  }
  c.re ??= new RegExp(c.pattern!, c.caseSensitive ? 'uy' : 'iuy');
  c.re.lastIndex = tokens[i].start;
  const found = c.re.exec(text);
  return found ? tokens[i].start + found[0].length : -1;
}

export class GlossaryMatcher {
  private byFirstWord = new Map<string, Candidate[]>();

  constructor(entries: readonly GlossaryTermSource[]) {
    const seen = new Set<string>();
    for (const entry of entries) {
      for (const phrase of linkPhrases(entry)) {
        const caseSensitive = isCaseSensitive(phrase);
        for (const spelling of spellings(phrase)) {
          for (const variant of plurals(spelling)) {
            const first = variant.match(FIRST_WORD)?.[0].toLowerCase();
            const key = `${entry.id}\u0000${caseSensitive ? variant : variant.toLowerCase()}`;
            if (!first || seen.has(key)) continue;
            seen.add(key);
            const bucket = this.byFirstWord.get(first) ?? [];
            bucket.push(candidate(entry.id, variant.trim(), caseSensitive));
            this.byFirstWord.set(first, bucket);
          }
        }
      }
    }
    for (const bucket of this.byFirstWord.values()) bucket.sort((a, b) => b.length - a.length);
  }

  /**
   * Terms to link in `text`, in order. Entries already in `used` (or `exclude`) are not linked again, but their
   * words are still consumed, so a repeated "implied volatility" never turns into a link on just "volatility".
   */
  find(text: string, used: Set<string> = new Set(), exclude?: string): GlossaryHit[] {
    const tokens: Token[] = [];
    for (const m of text.matchAll(WORD)) tokens.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
    const hits: GlossaryHit[] = [];
    let next = 0;
    for (let i = 0; i < tokens.length; i++) {
      const { start } = tokens[i];
      if (start < next) continue;
      const bucket = this.byFirstWord.get(tokens[i].text.toLowerCase());
      if (!bucket) continue;
      for (const c of bucket) {
        const end = matchAt(c, text, tokens, i);
        if (end < 0) continue;
        next = end;
        if (c.id !== exclude && !used.has(c.id)) {
          used.add(c.id);
          hits.push({ start, end, id: c.id });
        }
        break;
      }
    }
    return hits;
  }
}

/* ------------------------------ remark plugin ------------------------------ */

interface MdNode {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: Record<string, unknown>;
}

const SKIP = new Set(['heading', 'link', 'linkReference', 'code', 'inlineCode', 'math', 'inlineMath', 'html', 'image', 'imageReference', 'definition']);

function termNode(id: string, text: string): MdNode {
  return {
    type: 'glossaryTerm',
    data: { hName: 'a', hProperties: { href: `#/glossary/${id}`, dataTerm: id } },
    children: [{ type: 'text', value: text }],
  };
}

/** Turns the first mention of each glossary term into a link that the Markdown component renders as a GlossaryTerm. */
export function remarkGlossary(options: { matcher: GlossaryMatcher; exclude?: string }) {
  const { matcher, exclude } = options;
  return (tree: MdNode) => {
    const used = new Set<string>();
    const walk = (node: MdNode) => {
      if (!node.children || SKIP.has(node.type)) return;
      const children: MdNode[] = [];
      for (const child of node.children) {
        if (child.type !== 'text' || !child.value) {
          walk(child);
          children.push(child);
          continue;
        }
        const text = child.value;
        let pos = 0;
        for (const hit of matcher.find(text, used, exclude)) {
          if (hit.start > pos) children.push({ type: 'text', value: text.slice(pos, hit.start) });
          children.push(termNode(hit.id, text.slice(hit.start, hit.end)));
          pos = hit.end;
        }
        if (pos === 0) children.push(child);
        else if (pos < text.length) children.push({ type: 'text', value: text.slice(pos) });
      }
      node.children = children;
    };
    walk(tree);
  };
}
