/** XP -> level curve. Level L starts at 40 * (L - 1)^2 XP. */
export function levelFromXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 40)) + 1;
}

export function xpForLevel(level: number): number {
  return 40 * (level - 1) ** 2;
}

export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const start = xpForLevel(level);
  const end = xpForLevel(level + 1);
  return { level, start, end, into: xp - start, needed: end - start, fraction: (xp - start) / (end - start) };
}

const RANKS: { level: number; title: string; emoji: string }[] = [
  { level: 1, title: 'Stargazer', emoji: '🔭' },
  { level: 3, title: 'Cadet', emoji: '🧑‍🚀' },
  { level: 5, title: 'Quant Intern', emoji: '📝' },
  { level: 7, title: 'Junior Analyst', emoji: '📊' },
  { level: 9, title: 'Analyst', emoji: '📈' },
  { level: 11, title: 'Associate', emoji: '🧮' },
  { level: 13, title: 'Quant Researcher', emoji: '🔬' },
  { level: 15, title: 'Senior Quant', emoji: '🧠' },
  { level: 17, title: 'Lead Quant', emoji: '🛰️' },
  { level: 19, title: 'Portfolio Manager', emoji: '💼' },
  { level: 22, title: 'Head of Research', emoji: '🏛️' },
  { level: 25, title: 'Quant Legend', emoji: '🌌' },
];

export function rankFor(level: number) {
  let rank = RANKS[0];
  for (const r of RANKS) if (level >= r.level) rank = r;
  return rank;
}

export function nextRank(level: number) {
  return RANKS.find((r) => r.level > level) ?? null;
}

export const ALL_RANKS = RANKS;
