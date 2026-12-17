import { EarthInventory } from '../types/game';

export interface RelayOutpostCost {
  alloy: number;
  dilithium: number;
  quantumCores: number;
}

// Calibrated so a commander must complete at least three 5-year expeditions
// to stockpile enough Alloy, Dilithium, and Quantum Cores for a single Relay Station.
export const RELAY_OUTPOST_COST: RelayOutpostCost = {
  alloy: 960,
  dilithium: 540,
  quantumCores: 7
};

export function canAffordRelayOutpost(inventory: EarthInventory): boolean {
  return (
    inventory.alloy >= RELAY_OUTPOST_COST.alloy &&
    inventory.dilithium >= RELAY_OUTPOST_COST.dilithium &&
    inventory.quantumCores >= RELAY_OUTPOST_COST.quantumCores
  );
}

export function getOutpostBonuses(outpostsBuilt: number = 0) {
  const count = Math.max(0, outpostsBuilt);
  return {
    outpostsBuilt: count,
    travelTimeReductionPct: Math.min(35, count * 8),
    miningYieldBonusPct: Math.min(75, count * 15)
  };
}
