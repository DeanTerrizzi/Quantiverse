import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, BookA, X } from 'lucide-react';
import { lessonById } from '@/content';
import { glossaryById } from '@/content/glossary';
import { Markdown } from './Markdown';
import { useGlossaryPopover } from './GlossaryTerm';

const GAP = 8;
const MARGIN = 12;

/** A term's other names, shortest (acronyms) first, at most four. */
function otherNames(also: string[]): string {
  const shown = [...also].sort((a, b) => a.length - b.length).slice(0, 4);
  return shown.join(', ') + (also.length > shown.length ? '…' : '');
}

/**
 * The definition card for the glossary term that was tapped. It sits just below the term (or above it when there
 * is no room), follows it while the page scrolls, and closes on a tap elsewhere, Escape, or a new page.
 */
export function GlossaryPopover() {
  const open = useGlossaryPopover((s) => s.open);
  const hide = useGlossaryPopover((s) => s.hide);
  const { pathname } = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const entry = open ? glossaryById[open.id] : undefined;

  useEffect(() => {
    hide();
  }, [pathname, hide]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const place = () => {
      const box = ref.current;
      if (!box || !open.anchor.isConnected) return hide();
      const term = open.anchor.getClientRects()[0] ?? open.anchor.getBoundingClientRect();
      const area = document.querySelector('main')?.getBoundingClientRect() ?? new DOMRect(0, 0, window.innerWidth, window.innerHeight);
      if (term.bottom < area.top || term.top > area.bottom) return hide();
      const { offsetWidth: w, offsetHeight: h } = box;
      const left = Math.max(MARGIN, Math.min(term.left + term.width / 2 - w / 2, window.innerWidth - w - MARGIN));
      const below = term.bottom + GAP;
      const above = term.top - GAP - h;
      setPos({ top: below + h <= area.bottom - MARGIN || above < area.top + MARGIN ? below : above, left });
    };
    place();
    let frame = 0;
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
    };
  }, [open, hide]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!ref.current?.contains(target) && !open.anchor.contains(target)) hide();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      hide();
      open.anchor.focus();
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    if (open.keyboard) ref.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, hide]);

  if (!open || !entry) return null;
  const currentLesson = pathname.match(/^\/lesson\/([^/]+)/)?.[1];
  const taughtHere = currentLesson !== undefined && entry.see.includes(currentLesson);
  const lesson = entry.see.map((id) => lessonById[id]).find(Boolean);

  return createPortal(
    <div
      key={open.key}
      ref={ref}
      role="dialog"
      aria-label={`${entry.term}: meaning`}
      tabIndex={-1}
      className="animate-pop card fixed z-[60] w-[min(22rem,calc(100vw-1.5rem))] p-4 shadow-2xl outline-none"
      style={pos ? { top: pos.top, left: pos.left } : { top: 0, left: 0, visibility: 'hidden' }}
    >
      <div className="flex items-start gap-2.5">
        <BookA className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand-ink" aria-hidden />
        <div className="min-w-0 flex-1">
          <div className="leading-snug font-bold text-ink">{entry.term}</div>
          {entry.also.length > 0 && <div className="mt-0.5 text-xs text-muted">Also: {otherNames(entry.also)}</div>}
        </div>
        <button type="button" onClick={hide} aria-label="Close" className="-mt-1 -mr-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink">
          <X className="h-4 w-4" />
        </button>
      </div>
      <Markdown small className="mt-2 [&_p:last-child]:mb-0">
        {entry.definition}
      </Markdown>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3 text-sm font-semibold">
        {taughtHere ? (
          <span className="text-muted">Taught in this lesson</span>
        ) : (
          lesson && (
            <Link to={`/lesson/${lesson.id}`} className="inline-flex min-w-0 items-center gap-1 rounded-md text-brand-ink hover:underline">
              <span className="truncate">Learn it: {lesson.title}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          )
        )}
        <Link to={`/glossary/${entry.id}`} className="rounded-md text-muted hover:text-ink">
          All terms
        </Link>
      </div>
    </div>,
    document.body,
  );
}
