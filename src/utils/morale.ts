import { MissionDifficulty, ShipState } from '../types/game';

export const REST_FOOD_COST = 15;
export const INITIAL_FOOD_RATIONS = 120;
export const SOL_RESUPPLY_MIN_FOOD = 120;

export interface StressTierInfo {
  label: string;
  textClass: string;
  barClass: string;
  borderClass: string;
}

export function getStressTier(stress: number): StressTierInfo {
  const s = Math.max(0, Math.min(100, Math.round(stress)));
  if (s >= 75) {
    return {
      label: 'Critical Burnout',
      textClass: 'text-rose-300',
      barClass: 'bg-rose-500',
      borderClass: 'border-rose-500/60'
    };
  }
  if (s >= 45) {
    return {
      label: 'High Strain',
      textClass: 'text-amber-300',
      barClass: 'bg-amber-500',
      borderClass: 'border-amber-500/60'
    };
  }
  if (s >= 20) {
    return {
      label: 'Elevated',
      textClass: 'text-sky-300',
      barClass: 'bg-cyan-400',
      borderClass: 'border-cyan-500/40'
    };
  }
  return {
    label: 'Calm & Ready',
    textClass: 'text-emerald-300',
    barClass: 'bg-emerald-500',
    borderClass: 'border-emerald-500/40'
  };
}

export function getMissionReadinessModifier(
  morale: number,
  stress: number
): {
  bonusPct: number;
  label: string;
  tone: 'positive' | 'neutral' | 'warning' | 'critical';
} {
  const safeMorale = Math.max(0, Math.min(100, morale));
  const safeStress = Math.max(0, Math.min(100, stress));

  const stressPenalty =
    safeStress >= 75 ? -15 : safeStress >= 45 ? -8 : safeStress >= 25 ? -3 : 0;

  const moraleShift =
    safeMorale >= 85 ? 5 : safeMorale < 30 ? -10 : safeMorale < 50 ? -4 : 0;

  const bonusPct = stressPenalty + moraleShift;

  if (bonusPct <= -12) {
    return {
      bonusPct,
      label: 'Burnout Penalty',
      tone: 'critical'
    };
  }
  if (bonusPct < 0) {
    return {
      bonusPct,
      label: 'Stress Strain',
      tone: 'warning'
    };
  }
  if (bonusPct > 0) {
    return {
      bonusPct,
      label: 'Peak Readiness',
      tone: 'positive'
    };
  }
  return {
    bonusPct: 0,
    label: 'Nominal Readiness',
    tone: 'neutral'
  };
}

export function calculateStepStressGain(
  isSuccess: boolean,
  difficulty: MissionDifficulty,
  amenitiesCount: number
): number {
  const base = isSuccess ? 8 : 16;
  const diffBonus = difficulty === 'Hard' ? 4 : difficulty === 'Medium' ? 2 : 0;
  const mitigation = Math.min(6, amenitiesCount * 2);
  return Math.max(4, base + diffBonus - mitigation);
}

export function calculateStressMoraleDrain(nextStress: number): number {
  if (nextStress >= 75) return -5;
  if (nextStress >= 45) return -2;
  return 0;
}

export function calculateRestRecovery(ship: Pick<ShipState, 'stress' | 'morale' | 'amenitiesCount'>): {
  stressReduction: number;
  moraleGain: number;
  nextStress: number;
  nextMorale: number;
} {
  const currentStress = Math.max(0, Math.min(100, ship.stress ?? 0));
  const currentMorale = Math.max(0, Math.min(100, ship.morale ?? 88));
  const stressReduction = 32 + (ship.amenitiesCount || 0) * 5;
  const moraleGain = 12 + (ship.amenitiesCount || 0) * 2;
  const nextStress = Math.max(0, currentStress - stressReduction);
  const nextMorale = Math.min(100, currentMorale + moraleGain);

  return {
    stressReduction: currentStress - nextStress,
    moraleGain: nextMorale - currentMorale,
    nextStress,
    nextMorale
  };
}
