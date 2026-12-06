import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookA, Search, X } from 'lucide-react';
import { lessonById } from '@/content';
import { glossary, type GlossaryEntry } from '@/content/glossary';
import { Markdown } from '@/components/Markdown';
import { PageHeader } from '@/components/ui';
import { cn } from '@/lib/util';

function letterOf(term: string): string {
  const c = term.normalize('NFD')[0].toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
}

const LETTERS = [...new Set(glossary.map((e) => letterOf(e.term)))];

/** Best matches first: a term that starts with the query, then other names, then the definition text. */
function search(query: string): GlossaryEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const scored: { entry: GlossaryEntry; score: number }[] = [];
  for (const entry of glossary) {
    const term = entry.term.toLowerCase();
    const names = entry.also.join(' · ').toLowerCase();
    const text = entry.definition.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (term.startsWith(w)) score += 8;
      else if (term.includes(w)) score += 5;
      else if (names.includes(w)) score += 4;
      else if (text.includes(w)) score += 1;
      else {
        score = 0;
        break;
      }
    }
    if (score) scored.push({ entry, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.entry);
}

function TermCard({ entry, active }: { entry: GlossaryEntry; active: boolean }) {
  const taught = entry.see.map((id) => lessonById[id]).filter(Boolean);
  return (
    <article id={`term-${entry.id}`} className={cn('card scroll-mt-32 p-4 sm:scroll-mt-44 sm:p-5', active && 'ring-2 ring-brand/60')}>
      <h3 className="font-display text-lg leading-snug font-bold text-ink">{entry.term}</h3>
      {entry.also.length > 0 && <div className="mt-0.5 text-sm text-muted">Also: {entry.also.join(', ')}</div>}
      <Markdown small glossary glossaryExclude={entry.id} className="mt-2 [&_p:last-child]:mb-0">
        {entry.definition}
      </Markdown>
      {taught.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold">
          <span className="text-faint">Learn it:</span>
          {taught.map((l) => (
            <Link key={l.id} to={`/lesson/${l.id}`} className="inline-flex items-center gap-1 rounded-md text-brand-ink hover:underline">
              {l.title} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}

export function Glossary() {
  const { termId } = useParams();
  const [query, setQuery] = useState('');
  const results = useMemo(() => (query.trim() ? search(query) : null), [query]);
  const groups = useMemo(() => LETTERS.map((letter) => ({ letter, entries: glossary.filter((e) => letterOf(e.term) === letter) })), []);
  // Hundreds of entries: show the first ones at once and add the rest a few frames later, so the page opens fast.
  const [shown, setShown] = useState(() => (termId ? glossary.length : 40));
  useEffect(() => {
    if (shown >= glossary.length) return;
    const t = setTimeout(() => setShown((n) => n + 60), 16);
    return () => clearTimeout(t);
  }, [shown]);
  let index = 0;

  // Opened from a term ("All terms"): bring its entry into view once the page has settled.
  useEffect(() => {
    if (!termId) return;
    setQuery('');
    setShown(glossary.length);
    const t = setTimeout(() => document.getElementById(`term-${termId}`)?.scrollIntoView({ block: 'start' }), 60);
    return () => clearTimeout(t);
  }, [termId]);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Reference"
        title="Glossary"
        subtitle={`${glossary.length} terms from across the course, each explained in plain English. In lessons, tap any underlined word to see its meaning without leaving the page.`}
        icon={<BookA className="h-7 w-7" />}
      />
      <div className="sticky -top-2 z-10 -mx-1 mb-5 bg-bg/90 px-1 pt-3 pb-3 backdrop-blur-md">
        <label className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface px-4 focus-within:border-brand/60">
          <Search className="h-5 w-5 shrink-0 text-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search terms and meanings…"
            aria-label="Search the glossary"
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-faint"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="-mr-2 grid h-9 w-9 place-items-center rounded-lg text-muted hover:text-ink">
              <X className="h-4.5 w-4.5" />
            </button>
          )}
        </label>
        {!results && (
          <nav aria-label="Jump to letter" className="-mx-1 mt-2 flex gap-1 overflow-x-auto px-1 [mask-image:linear-gradient(to_right,black_85%,transparent)] sm:flex-wrap sm:overflow-visible sm:[mask-image:none]">
            {LETTERS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => document.getElementById(`letter-${l}`)?.scrollIntoView({ block: 'start' })}
                className="grid h-8 min-w-8 shrink-0 place-items-center rounded-lg px-1.5 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-ink"
              >
                {l}
              </button>
            ))}
          </nav>
        )}
      </div>

      {results ? (
        <section aria-live="polite">
          <div className="mb-3 text-sm text-muted">
            {results.length === 0 ? `No terms match “${query.trim()}”.` : `${results.length} ${results.length === 1 ? 'term' : 'terms'}`}
          </div>
          <div className="space-y-3">
            {results.map((e) => (
              <TermCard key={e.id} entry={e} active={false} />
            ))}
          </div>
        </section>
      ) : (
        groups.map(({ letter, entries }) => (
          <section key={letter} id={`letter-${letter}`} className="scroll-mt-32 sm:scroll-mt-44">
            <h2 className="mt-7 mb-3 font-display text-2xl font-bold text-brand-ink first:mt-0">{letter}</h2>
            <div className="space-y-3">
              {entries.map((e) => (index++ < shown ? <TermCard key={e.id} entry={e} active={e.id === termId} /> : null))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
