import raw from './glossary.md?raw';
import { parseFrontmatter } from './parser';

export interface GlossaryEntry {
  id: string;
  term: string;
  /** Other names, shown with the entry and underlined in lessons. */
  also: string[];
  /** Other spellings to underline but not show (hedging, hedged…). */
  forms: string[];
  /** False when the heading itself is too common a word to underline; its `also` phrases still are. */
  link: boolean;
  /** Lessons that teach the term, best first. */
  see: string[];
  /** Plain-English definition (Markdown, may contain maths). */
  definition: string;
}

export interface GlossaryIssue {
  term: string;
  message: string;
}

export function glossarySlug(term: string): string {
  return term
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/\+\+/g, 'pp')
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const list = (value: string) =>
  value
    .split(/,\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

/** Parses glossary.md: "## Term", optional `also:`/`forms:`/`nolink:`/`see:`/`id:` lines, then the definition. */
export function parseGlossary(source: string, issues: GlossaryIssue[] = []): GlossaryEntry[] {
  const { body } = parseFrontmatter(source);
  const entries: GlossaryEntry[] = [];
  for (const chunk of body.replace(/<!--[\s\S]*?-->/g, '').split(/^## +/m).slice(1)) {
    const lines = chunk.split('\n');
    const term = lines.shift()!.trim();
    const meta: Record<string, string> = {};
    while (lines.length && /^(also|forms|nolink|see|id):/.test(lines[0])) {
      const line = lines.shift()!;
      const at = line.indexOf(':');
      meta[line.slice(0, at)] = line.slice(at + 1).trim();
    }
    const definition = lines.join('\n').trim();
    if (!definition) issues.push({ term, message: 'has no definition' });
    entries.push({
      id: meta.id || glossarySlug(term),
      term,
      also: list(meta.also ?? ''),
      forms: list(meta.forms ?? ''),
      link: !/^(yes|true)$/i.test(meta.nolink ?? ''),
      see: list(meta.see ?? ''),
      definition,
    });
  }
  return entries.sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
}

export const glossaryIssues: GlossaryIssue[] = [];
export const glossary: GlossaryEntry[] = parseGlossary(raw, glossaryIssues);
export const glossaryById: Record<string, GlossaryEntry> = Object.fromEntries(glossary.map((e) => [e.id, e]));
