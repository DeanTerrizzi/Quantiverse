import { tracks } from '@/content';
import { LABS } from '@/widgets/registry';
import type { ProgressData } from './progress';

export type Tier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  tier: Tier;
  xp: number;
  test(s: ProgressData): boolean;
  /** [current, target] for progress bars. */
  progress?(s: ProgressData): [number, number];
}

const count = (o: Record<string, unknown>) => Object.keys(o).length;
const solved = (s: ProgressData) => Object.values(s.problems).filter((p) => p.status === 'solved').length;
const perfect = (s: ProgressData) => Object.values(s.lessons).filter((l) => l.total > 0 && l.score === l.total).length;
const trackDone = (s: ProgressData, id: string): [number, number] => {
  const t = tracks.find((x) => x.id === id);
  if (!t) return [0, 1];
  const ids = t.modules.flatMap((m) => m.lessons.map((l) => l.id));
  return [ids.filter((x) => s.lessons[x]).length, Math.max(1, ids.length)];
};

const XP_BY_TIER: Record<Tier, number> = { bronze: 10, silver: 25, gold: 50, platinum: 100 };

function milestone(id: string, title: string, description: string, icon: string, tier: Tier, value: (s: ProgressData) => number, target: number): AchievementDef {
  return {
    id,
    title,
    description,
    icon,
    tier,
    xp: XP_BY_TIER[tier],
    test: (s) => value(s) >= target,
    progress: (s) => [Math.min(value(s), target), target],
  };
}

function trackAchievement(id: string, title: string, icon: string, tier: Tier, trackId: string, trackTitle: string): AchievementDef {
  return {
    id,
    title,
    description: `Complete every lesson in ${trackTitle}`,
    icon,
    tier,
    xp: XP_BY_TIER[tier],
    test: (s) => {
      const [done, total] = trackDone(s, trackId);
      return total > 0 && done >= total;
    },
    progress: (s) => trackDone(s, trackId),
  };
}

export const ACHIEVEMENTS: AchievementDef[] = [
  milestone('liftoff', 'Liftoff', 'Complete your first lesson', '🚀', 'bronze', (s) => count(s.lessons), 1),
  milestone('scholar-10', 'Scholar', 'Complete 10 lessons', '📚', 'silver', (s) => count(s.lessons), 10),
  milestone('scholar-25', 'Bookworm', 'Complete 25 lessons', '🐛', 'gold', (s) => count(s.lessons), 25),
  milestone('scholar-50', 'Professor', 'Complete 50 lessons', '🎓', 'platinum', (s) => count(s.lessons), 50),
  trackAchievement('track-launchpad', 'Launchpad Graduate', '🌱', 'gold', 'launchpad', 'Launchpad'),
  trackAchievement('track-orbit', 'Orbit Achieved', '🛰️', 'gold', 'orbit', 'Orbit'),
  trackAchievement('track-engine-room', 'Chief Engineer', '⚙️', 'gold', 'engine-room', 'Engine Room'),
  trackAchievement('track-deep-space', 'Deep Space Explorer', '🌌', 'platinum', 'deep-space', 'Deep Space'),
  trackAchievement('track-mission-control', 'Mission Ready', '🎯', 'gold', 'mission-control', 'Mission Control'),
  milestone('flawless', 'Flawless', 'Ace a lesson quiz on the first try', '💯', 'bronze', perfect, 1),
  milestone('precision', 'Precision Engineer', 'Ace 10 lesson quizzes on the first try', '🎯', 'gold', perfect, 10),
  milestone('solver-1', 'Problem Solver', 'Solve your first practice problem', '🧩', 'bronze', solved, 1),
  milestone('solver-10', 'Puzzle Hunter', 'Solve 10 practice problems', '🕵️', 'silver', solved, 10),
  milestone('solver-50', 'Brainteaser Boss', 'Solve 50 practice problems', '👑', 'gold', solved, 50),
  milestone(
    'deep-end',
    'Into the Deep End',
    'Solve a Hard or Expert problem',
    '🦈',
    'silver',
    (s) => Object.entries(s.problems).filter(([, p]) => p.status === 'solved' && (p.xp ?? 0) >= 30).length,
    1,
  ),
  milestone('streak-3', 'On a Roll', 'Reach a 3-day streak', '🔥', 'bronze', (s) => s.streak.best, 3),
  milestone('streak-7', 'Week Warrior', 'Reach a 7-day streak', '⚔️', 'silver', (s) => s.streak.best, 7),
  milestone('streak-30', 'Unstoppable', 'Reach a 30-day streak', '☄️', 'platinum', (s) => s.streak.best, 30),
  milestone('lab-1', 'Lab Rat', 'Open your first interactive lab', '🧪', 'bronze', (s) => count(s.labs), 1),
  milestone('lab-all', 'Mad Scientist', 'Explore every lab', '⚗️', 'gold', (s) => count(s.labs), LABS.length),
  milestone('code-1', 'Hello, World', 'Pass your first coding exercise', '👋', 'bronze', (s) => count(s.exercises), 1),
  milestone('code-10', 'Code Quant', 'Pass 10 coding exercises', '💻', 'gold', (s) => count(s.exercises), 10),
  milestone('cards-50', 'Memory Palace', 'Review 50 flashcards', '🧠', 'silver', (s) => s.cardReviews, 50),
  milestone('cards-500', 'Total Recall', 'Review 500 flashcards', '🏛️', 'gold', (s) => s.cardReviews, 500),
  milestone('mental-40', 'Quick Maths', 'Score 40+ in an 80-in-8 sprint', '⚡', 'silver', (s) => s.mentalMath.best['sprint'] ?? 0, 40),
  milestone('mental-60', 'Human Calculator', 'Score 60+ in an 80-in-8 sprint', '🧮', 'gold', (s) => s.mentalMath.best['sprint'] ?? 0, 60),
  milestone('market-maker', 'Tight Spreads', 'Finish a market-making game in profit', '💹', 'silver', (s) => s.marketMaking.wins, 1),
  milestone('mock-1', 'Interview Ready', 'Complete a mock interview', '🎤', 'bronze', (s) => s.mock.sessions, 1),
  milestone('gauntlet-10', 'Unbreakable', 'Answer 10 in a row in the Probability Gauntlet', '🛡️', 'silver', (s) => s.drills.gauntlet.bestStreak, 10),
  milestone('sequences-15', 'Pattern Spotter', 'Solve 15 sequences in one drill', '🔢', 'silver', (s) => s.drills.sequences.best, 15),
  milestone('xp-1000', 'Rising Star', 'Earn 1,000 XP', '⭐', 'silver', (s) => s.xp, 1000),
  milestone('xp-5000', 'Supernova', 'Earn 5,000 XP', '🌟', 'gold', (s) => s.xp, 5000),
  milestone('xp-10000', 'Quant Legend', 'Earn 10,000 XP', '🌠', 'platinum', (s) => s.xp, 10000),
];

export const TIER_STYLE: Record<Tier, { label: string; ring: string; bg: string }> = {
  bronze: { label: 'Bronze', ring: 'ring-orange-400/50', bg: 'from-orange-300/30 to-amber-600/20' },
  silver: { label: 'Silver', ring: 'ring-slate-300/60', bg: 'from-slate-200/30 to-slate-500/20' },
  gold: { label: 'Gold', ring: 'ring-yellow-300/70', bg: 'from-yellow-200/40 to-amber-500/25' },
  platinum: { label: 'Platinum', ring: 'ring-fuchsia-300/70', bg: 'from-violet-300/40 to-fuchsia-500/30' },
};
