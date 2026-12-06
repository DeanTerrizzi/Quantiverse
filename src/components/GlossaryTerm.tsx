import { useId, type ReactNode } from 'react';
import { create } from 'zustand';

interface OpenTerm {
  /** Which underlined occurrence is open (the same term can appear several times on a page). */
  key: string;
  id: string;
  anchor: HTMLElement;
  /** Opened from the keyboard, so focus moves into the popover. */
  keyboard: boolean;
}

interface GlossaryPopoverState {
  open: OpenTerm | null;
  show(term: OpenTerm): void;
  hide(): void;
}

export const useGlossaryPopover = create<GlossaryPopoverState>()((set) => ({
  open: null,
  show: (open) => set({ open }),
  hide: () => set({ open: null }),
}));

/**
 * A glossary term in lesson text: underlined, and tapping it shows the definition in a popover
 * (GlossaryPopover). It is a real link to the term's Glossary entry, so it still works without the popover.
 */
export function GlossaryTerm({ id, children }: { id: string; children: ReactNode }) {
  const key = useId();
  const open = useGlossaryPopover((s) => s.open?.key === key);
  return (
    <a
      href={`#/glossary/${id}`}
      className="qv-term"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(e) => {
        e.preventDefault();
        const { show, hide } = useGlossaryPopover.getState();
        if (open) hide();
        else show({ key, id, anchor: e.currentTarget, keyboard: e.detail === 0 });
      }}
    >
      {children}
    </a>
  );
}
