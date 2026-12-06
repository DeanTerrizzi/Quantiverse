import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { durableStorage } from '@/lib/platform';
import { addDays, dayKey } from '@/lib/util';
import { levelFromXp } from '@/lib/levels';
import { lessonById, problemById } from '@/content';
import { useUI } from './ui';
import { ACHIEVEMENTS } from './achievements';

export type Experience = 'new' | 'some' | 'strong' | 'pro';
export type Role = 'researcher' | 'trader' | 'developer' | 'risk' | 'curious';
export type CardGrade = 'again' | 'hard' | 'good' | 'easy';

export interface Profile {
  name: string;
  avatar: string;
  experience: Experience;
  role: Role;
  dailyGoal: number;
  onboarded: boolean;
  createdAt: string;
}

export interface Settings {
  theme: 'dark' | 'light' | 'system';
  sound: boolean;
  reduceMotion: boolean;
  confetti: boolean;
  /** The learner agreed to compile C++ on Compiler Explorer (godbolt.org). */
  cppRemote: boolean;
  /** Underline glossary terms in lessons; tapping one shows its meaning. */
  glossaryLinks: boolean;
}

export interface LessonRecord {
  completedAt: string;
  score: number;
  total: number;
}

export interface QuizRecord {
  correct: boolean;
  firstTry: boolean;
  attempts: number;
  revealed?: boolean;
}

export interface ProblemRecord {
  status: 'solved' | 'attempted' | 'revealed';
  attempts: number;
  hints: number;
  solvedAt?: string;
  xp?: number;
}

export interface CardRecord {
  box: number;
  due: string;
  reviews: number;
  lapses: number;
}

export interface MentalMathResult {
  at: string;
  mode: string;
  score: number;
  correct: number;
  wrong: number;
}

export interface ProgressData {
  schema: 1;
  profile: Profile;
  xp: number;
  dailyXp: Record<string, number>;
  lessons: Record<string, LessonRecord>;
  quiz: Record<string, QuizRecord>;
  problems: Record<string, ProblemRecord>;
  exercises: Record<string, string>;
  cards: Record<string, CardRecord>;
  cardReviews: number;
  labs: Record<string, string>;
  achievements: Record<string, string>;
  mentalMath: { best: Record<string, number>; history: MentalMathResult[] };
  marketMaking: { games: number; wins: number; bestPnl: number | null; totalPnl: number };
  mock: { sessions: number; best: number; history: { at: string; score: number; total: number }[] };
  drills: { gauntlet: { games: number; best: number; bestStreak: number }; sequences: { games: number; best: number } };
  streak: { current: number; best: number; lastDate: string | null };
  lastLessonId: string | null;
  lastSeenVersion: string | null;
  settings: Settings;
}

interface Actions {
  awardXp(amount: number, reason: string): void;
  completeOnboarding(profile: Omit<Profile, 'onboarded' | 'createdAt'>): void;
  updateProfile(patch: Partial<Profile>): void;
  setSettings(patch: Partial<Settings>): void;
  answerQuestion(id: string, correct: boolean): void;
  revealQuestion(id: string): void;
  completeLesson(id: string): boolean;
  setLastLesson(id: string): void;
  attemptProblem(id: string, correct: boolean): void;
  takeHint(id: string): void;
  revealProblem(id: string): void;
  selfGradeProblem(id: string, solved: boolean): void;
  passExercise(id: string): void;
  visitLab(id: string): void;
  reviewCard(id: string, grade: CardGrade): void;
  recordMentalMath(r: Omit<MentalMathResult, 'at'>): void;
  recordMarketMaking(pnl: number): void;
  recordMock(score: number, total: number): void;
  recordGauntlet(score: number, bestStreak: number): void;
  recordSequences(correct: number): void;
  markVersionSeen(version: string): void;
  checkAchievements(): void;
  exportData(): string;
  importData(json: string): boolean;
  resetAll(): void;
}

export type ProgressState = ProgressData & Actions;

export function initialData(): ProgressData {
  return {
    schema: 1,
    profile: { name: '', avatar: '🧑‍🚀', experience: 'new', role: 'curious', dailyGoal: 50, onboarded: false, createdAt: new Date().toISOString() },
    xp: 0,
    dailyXp: {},
    lessons: {},
    quiz: {},
    problems: {},
    exercises: {},
    cards: {},
    cardReviews: 0,
    labs: {},
    achievements: {},
    mentalMath: { best: {}, history: [] },
    marketMaking: { games: 0, wins: 0, bestPnl: null, totalPnl: 0 },
    mock: { sessions: 0, best: 0, history: [] },
    drills: { gauntlet: { games: 0, best: 0, bestStreak: 0 }, sequences: { games: 0, best: 0 } },
    streak: { current: 0, best: 0, lastDate: null },
    lastLessonId: null,
    lastSeenVersion: null,
    settings: { theme: 'dark', sound: true, reduceMotion: false, confetti: true, cppRemote: false, glossaryLinks: true },
  };
}

/** Leitner-style review intervals (days) for boxes 1..6. */
const CARD_INTERVALS = [1, 3, 7, 14, 30, 60];

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...initialData(),

      awardXp(amount, reason) {
        if (!(amount > 0)) return;
        const s = get();
        const today = dayKey();
        const before = s.dailyXp[today] ?? 0;
        const prevLevel = levelFromXp(s.xp);
        const xp = s.xp + amount;
        let streak = s.streak;
        let streakUp = false;
        if (streak.lastDate !== today) {
          const continued = streak.lastDate === addDays(today, -1);
          const current = continued ? streak.current + 1 : 1;
          streak = { current, best: Math.max(streak.best, current), lastDate: today };
          streakUp = continued;
        }
        set({ xp, dailyXp: { ...s.dailyXp, [today]: before + amount }, streak });
        const ui = useUI.getState();
        ui.pushToast({ kind: 'xp', title: `+${amount} XP`, body: reason, amount });
        if (streakUp && streak.current > 1) ui.pushToast({ kind: 'streak', title: `${streak.current}-day streak!`, body: 'Keep the flame alive 🔥' });
        if (before < s.profile.dailyGoal && before + amount >= s.profile.dailyGoal) {
          ui.pushToast({ kind: 'goal', title: 'Daily goal reached!', body: `You hit ${s.profile.dailyGoal} XP today. Nice work.` });
        }
        const level = levelFromXp(xp);
        if (level > prevLevel) ui.showLevelUp(level);
        get().checkAchievements();
      },

      completeOnboarding(profile) {
        set({ profile: { ...profile, onboarded: true, createdAt: new Date().toISOString() } });
      },

      updateProfile(patch) {
        set({ profile: { ...get().profile, ...patch } });
      },

      setSettings(patch) {
        set({ settings: { ...get().settings, ...patch } });
      },

      answerQuestion(id, correct) {
        const s = get();
        const prev = s.quiz[id];
        if (prev?.correct || prev?.revealed) return;
        const firstTry = !prev && correct;
        set({ quiz: { ...s.quiz, [id]: { correct, firstTry, attempts: (prev?.attempts ?? 0) + 1 } } });
        if (correct) get().awardXp(firstTry ? 10 : 4, firstTry ? 'Correct on the first try' : 'Got there!');
      },

      revealQuestion(id) {
        const s = get();
        const prev = s.quiz[id];
        if (prev?.correct) return;
        set({ quiz: { ...s.quiz, [id]: { correct: false, firstTry: false, attempts: prev?.attempts ?? 0, revealed: true } } });
      },

      completeLesson(id) {
        const s = get();
        const lesson = lessonById[id];
        if (!lesson || s.lessons[id]) return false;
        const score = lesson.questions.filter((q) => s.quiz[q.id]?.firstTry).length;
        set({ lessons: { ...s.lessons, [id]: { completedAt: new Date().toISOString(), score, total: lesson.questions.length } } });
        get().awardXp(lesson.xp, `Completed “${lesson.title}”`);
        return true;
      },

      setLastLesson(id) {
        if (get().lastLessonId !== id) set({ lastLessonId: id });
      },

      attemptProblem(id, correct) {
        const s = get();
        const prev = s.problems[id] ?? { status: 'attempted' as const, attempts: 0, hints: 0 };
        if (prev.status === 'solved') return;
        if (correct) {
          const p = problemById[id];
          const base = p?.xp ?? 20;
          const xp = prev.status === 'revealed' ? 0 : Math.max(5, Math.round(base * Math.pow(0.7, prev.hints)));
          set({ problems: { ...s.problems, [id]: { ...prev, status: 'solved', attempts: prev.attempts + 1, solvedAt: new Date().toISOString(), xp } } });
          if (xp > 0) get().awardXp(xp, `Solved “${p?.title ?? id}”`);
          else get().checkAchievements();
        } else {
          set({ problems: { ...s.problems, [id]: { ...prev, status: prev.status === 'revealed' ? 'revealed' : 'attempted', attempts: prev.attempts + 1 } } });
        }
      },

      takeHint(id) {
        const s = get();
        const prev = s.problems[id] ?? { status: 'attempted' as const, attempts: 0, hints: 0 };
        if (prev.status === 'solved') return;
        set({ problems: { ...s.problems, [id]: { ...prev, hints: prev.hints + 1 } } });
      },

      revealProblem(id) {
        const s = get();
        const prev = s.problems[id] ?? { status: 'attempted' as const, attempts: 0, hints: 0 };
        if (prev.status === 'solved') return;
        set({ problems: { ...s.problems, [id]: { ...prev, status: 'revealed' } } });
      },

      selfGradeProblem(id, solved) {
        if (solved) get().attemptProblem(id, true);
        else get().revealProblem(id);
      },

      passExercise(id) {
        const s = get();
        if (s.exercises[id]) return;
        set({ exercises: { ...s.exercises, [id]: new Date().toISOString() } });
        get().awardXp(30, 'Coding exercise passed');
      },

      visitLab(id) {
        const s = get();
        if (s.labs[id]) return;
        set({ labs: { ...s.labs, [id]: new Date().toISOString() } });
        get().awardXp(15, 'New lab explored');
      },

      reviewCard(id, grade) {
        const s = get();
        const prev = s.cards[id] ?? { box: 0, due: dayKey(), reviews: 0, lapses: 0 };
        let box = prev.box;
        let interval: number;
        if (grade === 'again') {
          box = 1;
          interval = 0;
        } else if (grade === 'hard') {
          box = Math.max(1, box);
          interval = Math.max(1, Math.floor(CARD_INTERVALS[box - 1] / 2));
        } else {
          box = Math.min(6, box + (grade === 'good' ? 1 : 2));
          interval = CARD_INTERVALS[box - 1];
        }
        const due = addDays(dayKey(), interval);
        set({
          cards: { ...s.cards, [id]: { box, due, reviews: prev.reviews + 1, lapses: prev.lapses + (grade === 'again' ? 1 : 0) } },
          cardReviews: s.cardReviews + 1,
        });
        get().awardXp(2, 'Flashcard reviewed');
      },

      recordMentalMath(r) {
        const s = get();
        const best = Math.max(s.mentalMath.best[r.mode] ?? -Infinity, r.score);
        set({
          mentalMath: {
            best: { ...s.mentalMath.best, [r.mode]: best },
            history: [...s.mentalMath.history, { ...r, at: new Date().toISOString() }].slice(-100),
          },
        });
        const xp = Math.min(80, Math.max(0, r.correct));
        if (xp > 0) get().awardXp(xp, 'Mental math practice');
        else get().checkAchievements();
      },

      recordMarketMaking(pnl) {
        const s = get();
        const mm = s.marketMaking;
        set({
          marketMaking: {
            games: mm.games + 1,
            wins: mm.wins + (pnl > 0 ? 1 : 0),
            bestPnl: mm.bestPnl === null ? pnl : Math.max(mm.bestPnl, pnl),
            totalPnl: mm.totalPnl + pnl,
          },
        });
        get().awardXp(pnl > 0 ? 30 : 15, pnl > 0 ? 'Profitable market making!' : 'Market-making practice');
      },

      recordMock(score, total) {
        const s = get();
        set({
          mock: {
            sessions: s.mock.sessions + 1,
            best: Math.max(s.mock.best, score),
            history: [...s.mock.history, { at: new Date().toISOString(), score, total }].slice(-50),
          },
        });
        get().awardXp(10 + score * 8, 'Mock interview completed');
      },

      recordGauntlet(score, bestStreak) {
        const g = get().drills;
        set({
          drills: {
            ...g,
            gauntlet: { games: g.gauntlet.games + 1, best: Math.max(g.gauntlet.best, score), bestStreak: Math.max(g.gauntlet.bestStreak, bestStreak) },
          },
        });
        const xp = Math.min(60, score);
        if (xp > 0) get().awardXp(xp, 'Probability Gauntlet');
        else get().checkAchievements();
      },

      recordSequences(correct) {
        const g = get().drills;
        set({ drills: { ...g, sequences: { games: g.sequences.games + 1, best: Math.max(g.sequences.best, correct) } } });
        const xp = Math.min(40, correct * 2);
        if (xp > 0) get().awardXp(xp, 'Sequence drill');
        else get().checkAchievements();
      },

      markVersionSeen(version) {
        set({ lastSeenVersion: version });
      },

      checkAchievements() {
        const s = get();
        const fresh = ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && a.test(s));
        if (!fresh.length) return;
        const now = new Date().toISOString();
        set({ achievements: { ...s.achievements, ...Object.fromEntries(fresh.map((a) => [a.id, now])) } });
        const ui = useUI.getState();
        for (const a of fresh) ui.pushToast({ kind: 'achievement', title: a.title, body: a.description, icon: a.icon });
        const bonus = fresh.reduce((n, a) => n + a.xp, 0);
        if (bonus > 0) get().awardXp(bonus, 'Achievement bonus');
      },

      exportData() {
        const s = get();
        const data: Record<string, unknown> = {};
        for (const key of Object.keys(initialData()) as (keyof ProgressData)[]) data[key] = s[key];
        return JSON.stringify({ app: 'quantiverse', exportedAt: new Date().toISOString(), data }, null, 2);
      },

      importData(json) {
        try {
          const parsed = JSON.parse(json) as { app?: string; data?: Partial<ProgressData> };
          if (parsed.app !== 'quantiverse' || !parsed.data || typeof parsed.data.xp !== 'number') return false;
          set({ ...initialData(), ...parsed.data, schema: 1 });
          return true;
        } catch {
          return false;
        }
      },

      resetAll() {
        set({ ...initialData() });
      },
    }),
    {
      name: 'quantiverse-progress',
      version: 1,
      storage: createJSONStorage(() => durableStorage),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ProgressData>;
        const base = initialData();
        return {
          ...current,
          ...p,
          profile: { ...base.profile, ...p.profile },
          settings: { ...base.settings, ...p.settings },
          mentalMath: { ...base.mentalMath, ...p.mentalMath },
          marketMaking: { ...base.marketMaking, ...p.marketMaking },
          mock: { ...base.mock, ...p.mock },
          drills: {
            gauntlet: { ...base.drills.gauntlet, ...p.drills?.gauntlet },
            sequences: { ...base.drills.sequences, ...p.drills?.sequences },
          },
          streak: { ...base.streak, ...p.streak },
        };
      },
    },
  ),
);

/** The streak as it stands today (a missed day means it has lapsed). */
export function liveStreak(streak: ProgressData['streak'], today = dayKey()): number {
  if (!streak.lastDate) return 0;
  if (streak.lastDate === today || streak.lastDate === addDays(today, -1)) return streak.current;
  return 0;
}

export function dueCards(cards: Record<string, CardRecord>, ids: string[], today = dayKey()): { due: string[]; fresh: string[] } {
  const due: string[] = [];
  const fresh: string[] = [];
  for (const id of ids) {
    const c = cards[id];
    if (!c) fresh.push(id);
    else if (c.due <= today) due.push(id);
  }
  return { due, fresh };
}
