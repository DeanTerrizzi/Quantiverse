import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { BookA, BookOpen, CornerDownLeft, FlaskConical, Gamepad2, Search, Target } from 'lucide-react';
import { lessons, moduleById, problems } from '@/content';
import { glossary } from '@/content/glossary';
import { LABS } from '@/widgets/registry';
import { cn } from '@/lib/util';
import { useUI } from '@/store/ui';

interface Item {
  kind: 'Lesson' | 'Problem' | 'Lab' | 'Page' | 'Term';
  title: string;
  sub: string;
  to: string;
  haystack: string;
}

const PAGES: Item[] = [
  { kind: 'Page', title: 'Mental Math Sprint', sub: '80-in-8 style arithmetic drill', to: '/interview/mental-math', haystack: 'mental math arithmetic optiver 80 in 8 speed' },
  { kind: 'Page', title: 'Market-Making Game', sub: 'Quote bid/ask on dice', to: '/interview/market-making', haystack: 'market making game trading dice bid ask' },
  { kind: 'Page', title: 'Mock Interview', sub: 'Timed mixed problems', to: '/interview/mock', haystack: 'mock interview timed practice' },
  { kind: 'Page', title: 'Probability Gauntlet', sub: 'Rapid-fire probability with lives and streaks', to: '/interview/gauntlet', haystack: 'probability gauntlet streak quick questions dice cards' },
  { kind: 'Page', title: 'Sequences Sprint', sub: 'Find the next number', to: '/interview/sequences', haystack: 'sequences pattern recognition next number online assessment' },
  { kind: 'Page', title: 'Flashcards', sub: 'Spaced-repetition review', to: '/flashcards', haystack: 'flashcards review memory formulas' },
  { kind: 'Page', title: 'Glossary', sub: 'Every term, in plain English', to: '/glossary', haystack: 'glossary dictionary terms definitions meaning jargon' },
  { kind: 'Page', title: 'Settings', sub: 'Theme, sound, data', to: '/settings', haystack: 'settings theme dark light sound export import' },
  { kind: 'Page', title: 'Profile & Badges', sub: 'Stats and achievements', to: '/profile', haystack: 'profile achievements badges stats level' },
];

/** A definition as one line of plain text (maths and Markdown marks removed) for the result's second line. */
function plainText(md: string): string {
  return md
    .replace(/\$+([^$]*)\$+/g, (_, m: string) => m.replace(/\\[a-zA-Z]+|[{}^_\\]/g, ''))
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function score(item: Item, terms: string[]): number {
  let s = 0;
  const title = item.title.toLowerCase();
  for (const t of terms) {
    if (title.startsWith(t)) s += 6;
    else if (title.includes(t)) s += 4;
    else if (item.haystack.includes(t)) s += 1;
    else return 0;
  }
  return s;
}

export function SearchPalette() {
  const open = useUI((s) => s.searchOpen);
  const setOpen = useUI((s) => s.setSearchOpen);
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  // The full placeholder doesn't fit a phone's search box, especially with large text.
  const narrow = window.matchMedia?.('(max-width: 639px)').matches ?? false;
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const index = useMemo<Item[]>(
    () => [
      ...lessons.map((l) => ({ kind: 'Lesson' as const, title: l.title, sub: moduleById[l.moduleId]?.title ?? '', to: `/lesson/${l.id}`, haystack: `${l.title} ${l.summary} ${l.tags.join(' ')}`.toLowerCase() })),
      ...LABS.map((l) => ({ kind: 'Lab' as const, title: l.title, sub: l.category, to: `/labs/${l.id}`, haystack: `${l.title} ${l.description} ${l.category}`.toLowerCase() })),
      ...problems.map((p) => ({ kind: 'Problem' as const, title: p.title, sub: p.tags.slice(0, 3).join(' · '), to: `/practice/${p.id}`, haystack: `${p.title} ${p.tags.join(' ')} ${p.topic}`.toLowerCase() })),
      ...glossary.map((e) => ({ kind: 'Term' as const, title: e.term, sub: plainText(e.definition), to: `/glossary/${e.id}`, haystack: `${e.term} ${e.also.join(' ')}`.toLowerCase() })),
      ...PAGES,
    ],
    [],
  );

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return index.filter((i) => i.kind === 'Lesson').slice(0, 8);
    return index
      .map((i) => ({ i, s: score(i, terms) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 12)
      .map((x) => x.i);
  }, [q, index]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);
  useEffect(() => setActive(0), [q]);

  if (!open) return null;
  const go = (item: Item | undefined) => {
    if (!item) return;
    setOpen(false);
    navigate(item.to);
  };
  const icon = { Lesson: BookOpen, Problem: Target, Lab: FlaskConical, Page: Gamepad2, Term: BookA };

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-start justify-center p-6 pt-[12vh]" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="animate-pop card relative w-full max-w-xl overflow-hidden p-0">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="h-5 w-5 text-faint" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(results.length - 1, a + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === 'Enter') go(results[active]);
            }}
            placeholder={narrow ? 'Search everything…' : 'Search lessons, labs, problems…'}
            className="h-14 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-faint"
          />
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <div className="px-3 py-8 text-center text-sm text-muted">Nothing found for “{q}”.</div>}
          {results.map((r, i) => {
            const Cmp = icon[r.kind];
            return (
              <button
                key={r.kind + r.to}
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r)}
                className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left', i === active ? 'bg-surface-2' : '')}
              >
                <Cmp className="h-4.5 w-4.5 shrink-0 text-brand-ink" />
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-2 text-sm font-semibold text-ink">{r.title}</div>
                  <div className="truncate text-xs text-muted">{r.sub}</div>
                </div>
                <span className="text-[11px] font-semibold text-faint">{r.kind}</span>
                {i === active && <CornerDownLeft className="h-4 w-4 text-faint" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
