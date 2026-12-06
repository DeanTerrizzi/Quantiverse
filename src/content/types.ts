import type { Tolerance } from '@/lib/expr';

export type TrackId = 'launchpad' | 'orbit' | 'engine-room' | 'deep-space' | 'mission-control';

export interface TrackTheme {
  /** Tailwind gradient stops, e.g. "from-emerald-400 to-teal-500". */
  gradient: string;
  text: string;
  soft: string;
  ring: string;
  dot: string;
  hex: string;
}

export interface TrackMeta {
  id: TrackId;
  title: string;
  level: string;
  tagline: string;
  description: string;
  icon: string;
  theme: TrackTheme;
}

export interface ModuleMeta {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface Track extends TrackMeta {
  modules: Module[];
  lessonCount: number;
}

export interface Module extends ModuleMeta {
  trackId: TrackId;
  lessons: Lesson[];
  index: number;
}

export interface Choice {
  text: string;
  correct: boolean;
}

export interface Question {
  id: string;
  prompt: string;
  kind: 'single' | 'multi' | 'numeric';
  choices: Choice[];
  answer?: number;
  answerText?: string;
  tolerance?: Tolerance;
  explanation?: string;
  hint?: string;
}

export interface CodeExercise {
  id: string;
  title: string;
  /** Python runs locally in Pyodide; C++ runs on Compiler Explorer once the learner opts in. */
  lang: 'python' | 'cpp';
  prompt: string;
  starter: string;
  solution: string;
  tests: string;
  hint?: string;
}

export type CalloutVariant = 'tip' | 'note' | 'warning' | 'key' | 'interview' | 'example' | 'history' | 'formula' | 'plain';

/** One line of a formula's key: a symbol and what it means. */
export interface SymbolRow {
  symbol: string;
  meaning: string;
}

export type Block =
  | { type: 'md'; text: string }
  | { type: 'quiz'; questions: Question[] }
  | { type: 'widget'; id: string; props: Record<string, unknown> }
  | { type: 'callout'; variant: CalloutVariant; title?: string; text: string }
  | { type: 'exercise'; exercise: CodeExercise }
  | { type: 'reveal'; title: string; text: string }
  /** A formula's key: an optional reading in words (`intro`), then each symbol and its meaning. `text` is the raw source. */
  | { type: 'symbols'; title?: string; text: string; intro: string; rows: SymbolRow[] };

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  xp: number;
  tags: string[];
  added: string;
  /** Earlier lessons this one builds on, shown as "Before you start". */
  requires: string[];
  trackId: TrackId;
  moduleId: string;
  /** Position inside its module (0-based). */
  order: number;
  /** Position in the whole curriculum (0-based). */
  globalIndex: number;
  blocks: Block[];
  questions: Question[];
  exercises: CodeExercise[];
  headings: { id: string; text: string }[];
  source: string;
}

export type ProblemKind = 'numeric' | 'choice' | 'open' | 'code';

export interface Problem {
  id: string;
  title: string;
  topic: string;
  difficulty: 1 | 2 | 3 | 4;
  tags: string[];
  kind: ProblemKind;
  prompt: string;
  answer?: number;
  answerText?: string;
  tolerance?: Tolerance;
  choices: Choice[];
  hints: string[];
  solution: string;
  source?: string;
  xp: number;
  added: string;
  /** Present when kind === 'code'. */
  exercise?: CodeExercise;
}

export interface Flashcard {
  id: string;
  deckId: string;
  front: string;
  back: string;
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  icon: string;
  cards: Flashcard[];
}

export interface ContentIssue {
  file: string;
  message: string;
}
