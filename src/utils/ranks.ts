import { CompletedMissionRecord, MissionDifficulty, NavyRankInfo } from '../types/game';

interface BaseNavyRankSpec {
  title: string;
  abbreviation: string;
  baseMinXp: number;
  nextTierMinXp: number;
  insigniaBars: number;
  isFlagRank?: boolean;
}

const ROMAN_SUB_TIERS = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const;

const BASE_NAVY_RANK_TIERS: BaseNavyRankSpec[] = [
  { title: 'Ensign', abbreviation: 'ENS', baseMinXp: 0, nextTierMinXp: 120, insigniaBars: 1 },
  { title: 'Lieutenant Junior Grade', abbreviation: 'LTJG', baseMinXp: 120, nextTierMinXp: 300, insigniaBars: 2 },
  { title: 'Lieutenant', abbreviation: 'LT', baseMinXp: 300, nextTierMinXp: 560, insigniaBars: 3 },
  { title: 'Lieutenant Commander', abbreviation: 'LCDR', baseMinXp: 560, nextTierMinXp: 900, insigniaBars: 4 },
  { title: 'Commander', abbreviation: 'CDR', baseMinXp: 900, nextTierMinXp: 1360, insigniaBars: 5 },
  { title: 'Captain', abbreviation: 'CAPT', baseMinXp: 1360, nextTierMinXp: 1960, insigniaBars: 6 },
  { title: 'Rear Admiral (Lower Half)', abbreviation: 'RDML', baseMinXp: 1960, nextTierMinXp: 2700, insigniaBars: 1, isFlagRank: true },
  { title: 'Rear Admiral', abbreviation: 'RADM', baseMinXp: 2700, nextTierMinXp: 3600, insigniaBars: 2, isFlagRank: true },
  { title: 'Vice Admiral', abbreviation: 'VADM', baseMinXp: 3600, nextTierMinXp: 4700, insigniaBars: 3, isFlagRank: true },
  { title: 'Admiral', abbreviation: 'ADM', baseMinXp: 4700, nextTierMinXp: 6000, insigniaBars: 4, isFlagRank: true },
  { title: 'Fleet Admiral', abbreviation: 'FADM', baseMinXp: 6000, nextTierMinXp: 7560, insigniaBars: 5, isFlagRank: true }
];

export const NAVY_RANKS: NavyRankInfo[] = BASE_NAVY_RANK_TIERS.flatMap((tier, tierIdx) => {
  const span = tier.nextTierMinXp - tier.baseMinXp;
  return ROMAN_SUB_TIERS.map((roman, subIdx) => ({
    index: tierIdx * 6 + subIdx,
    title: `${tier.title} ${roman}`,
    abbreviation: `${tier.abbreviation} ${roman}`,
    minXp: Math.round(tier.baseMinXp + (span * subIdx) / 6),
    insigniaBars: tier.insigniaBars,
    isFlagRank: tier.isFlagRank,
    subTier: subIdx + 1,
    romanTier: roman
  }));
});

export function getNavyRankForXp(xp: number): NavyRankInfo {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let current = NAVY_RANKS[0];
  for (const rank of NAVY_RANKS) {
    if (safeXp >= rank.minXp) {
      current = rank;
    } else {
      break;
    }
  }
  return current;
}

export function getNextNavyRank(xp: number): NavyRankInfo | null {
  const current = getNavyRankForXp(xp);
  return NAVY_RANKS[current.index + 1] ?? null;
}

export function calculateMissionPlayerXpDelta(params: {
  outcome: 'victory' | 'partial' | 'failure' | 'abandoned';
  passedCount: number;
  totalStagesAttempted: number;
  stageXpSum: number;
  difficulty: MissionDifficulty;
}): number {
  const { outcome, passedCount, totalStagesAttempted, stageXpSum, difficulty } = params;
  const diffBonus = difficulty === 'Hard' ? 40 : difficulty === 'Medium' ? 20 : 10;

  if (outcome === 'victory') {
    return Math.max(45, Math.round(stageXpSum * 0.6) + diffBonus);
  }
  if (outcome === 'partial') {
    const ratio = totalStagesAttempted > 0 ? passedCount / totalStagesAttempted : 0.5;
    return Math.max(20, Math.round(stageXpSum * 0.35 * ratio) + Math.round(diffBonus * 0.5));
  }
  if (outcome === 'failure') {
    return -(difficulty === 'Hard' ? 110 : difficulty === 'Medium' ? 85 : 65);
  }
  return -55;
}

export function deriveInitialXpFromHistory(completedMissions: CompletedMissionRecord[] = []): number {
  let xp = 0;
  for (const record of completedMissions) {
    if (record.id.startsWith('hist-mission-')) continue;
    const passedCount = record.stagesResolved.filter(s => s.passed).length;
    const totalStagesAttempted = record.stagesResolved.length;
    const delta = calculateMissionPlayerXpDelta({
      outcome: record.outcome,
      passedCount,
      totalStagesAttempted,
      stageXpSum: record.totalRewards?.xp || 0,
      difficulty: record.difficulty
    });
    xp = Math.max(0, xp + delta);
  }
  return xp;
}

export function getRankUpProudMessage(newRankTitle: string, missionTitle: string): string {
  const messages = [
    `United Earth Admiralty could not be prouder of your command during "${missionTitle}". Your courage, poise, and tactical brilliance have earned you the commission of ${newRankTitle}.`,
    `Bravo, ${newRankTitle}! High Command beams with pride over how decisively you led your crew through "${missionTitle}". Wear your new stripes with honor across the Alpha Quadrant.`,
    `A proud milestone in Naval history: following your exemplary success in "${missionTitle}", Admiralty formally promotes you to ${newRankTitle}. Your crew stands taller beneath your leadership!`
  ];
  const idx = Math.abs(newRankTitle.length + missionTitle.length) % messages.length;
  return messages[idx];
}

export function getRankDownEncouragementMessage(newRankTitle: string, missionTitle: string): string {
  const messages = [
    `Keep your head held high, ${newRankTitle}. Deep space tests even our finest officers, and the setback at "${missionTitle}" does not define your voyage. Regroup, trust your crew, and reclaim your stripes on the next sortie.`,
    `Admiralty knows the frontier is unforgiving. Though "${missionTitle}" brought a painful demotion to ${newRankTitle}, every seasoned commander learns from adversity. Steady the helm—your comeback starts with the very next jump.`,
    `Do not lose heart, ${newRankTitle}. Setbacks like "${missionTitle}" forge stronger captains in the long run. Take stock, rest your crew, and show the Alpha Quadrant what resilience looks like.`
  ];
  const idx = Math.abs(newRankTitle.length + missionTitle.length) % messages.length;
  return messages[idx];
}
