import { ShipUpgradesState, StarSystem } from '../types/game';
import { getShipUpgradeBonuses } from '../data/shipUpgrades';
import { getOutpostBonuses } from '../data/outposts';

export const MAX_JOURNEY_DAYS = 1825; // 5 solar years
export const INITIAL_FUEL_CAPACITY = 100;

// +15% faster fuel consumption across all travel and away-team operations
export const FUEL_BURN_MULTIPLIER = 1.15;

// Baseline: initial 100 fuel units map to a maximum 5-year (1,825-day) travel endurance
// before the +15% faster burn rate, ensuring players must return to Sol Home Base or refuel.
export const BASE_DAYS_PER_FUEL = MAX_JOURNEY_DAYS / INITIAL_FUEL_CAPACITY; // 18.25

export function calculateJumpTravelDays(
  fromSys: Pick<StarSystem, 'x' | 'y' | 'id'>,
  toSys: Pick<StarSystem, 'x' | 'y' | 'id'>,
  shipEnergy: number,
  outpostsBuilt: number = 0
): number {
  if (fromSys.id === toSys.id) return 0;
  const dx = fromSys.x - toSys.x;
  const dy = fromSys.y - toSys.y;
  const rawDist = Math.sqrt(dx * dx + dy * dy);
  const engineFactor = Math.max(0.55, 1 - (shipEnergy - 100) * 0.0022);
  const outpostFactor = 1 - getOutpostBonuses(outpostsBuilt).travelTimeReductionPct / 100;
  const daysRaw = Math.round(((rawDist / 1540) * 670 + 30) * engineFactor * outpostFactor);
  return Math.min(700, Math.max(20, daysRaw));
}

export function calculateJumpFuelBurn(
  days: number,
  enginesCount: number,
  upgrades?: ShipUpgradesState
): number {
  if (days <= 0) return 0;
  const bonuses = getShipUpgradeBonuses(upgrades);
  const blockEfficiency = Math.max(0.65, 1 - enginesCount * 0.08);
  const upgradeEfficiency = 1 - bonuses.fuelBurnReductionPct / 100;
  const baseFiveYearBurn = days / BASE_DAYS_PER_FUEL;
  return Math.max(
    2,
    Math.round(baseFiveYearBurn * FUEL_BURN_MULTIPLIER * blockEfficiency * upgradeEfficiency)
  );
}

export function calculateOrbitalFuelBurn(days: number): number {
  return Math.max(1, Math.round((days / 7) * FUEL_BURN_MULTIPLIER));
}

export function calculateMissionStepFuelBurn(durationDays: number): number {
  return Math.max(2, Math.round((2 + durationDays * 0.08) * FUEL_BURN_MULTIPLIER));
}

export function estimateRemainingRangeDays(
  fuelCurrent: number,
  enginesCount: number,
  upgrades?: ShipUpgradesState
): number {
  if (fuelCurrent <= 0) return 0;
  const bonuses = getShipUpgradeBonuses(upgrades);
  const blockEfficiency = Math.max(0.65, 1 - enginesCount * 0.08);
  const upgradeEfficiency = 1 - bonuses.fuelBurnReductionPct / 100;
  const effectiveBurnPerDay =
    (1 / BASE_DAYS_PER_FUEL) * FUEL_BURN_MULTIPLIER * blockEfficiency * upgradeEfficiency;
  if (effectiveBurnPerDay <= 0) return MAX_JOURNEY_DAYS;
  return Math.round(fuelCurrent / effectiveBurnPerDay);
}
