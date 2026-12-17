import { EarthInventory, ShipUpgradeSystem } from '../types/game';

export interface UpgradeCost {
  alloy?: number;
  dilithium?: number;
  dataDisks?: number;
  bioSamples?: number;
  quantumCores?: number;
  credits?: number;
}

export interface ShipUpgradeTierSpec {
  level: number; // 1 to 5
  tierName: string;
  summary: string;
  cost: UpgradeCost;
  statDeltaDescription: string;
}

export interface ShipUpgradeTrack {
  system: ShipUpgradeSystem;
  title: string;
  subtitle: string;
  maxLevel: number;
  tiers: ShipUpgradeTierSpec[];
}

export const SHIP_UPGRADE_TRACKS: Record<ShipUpgradeSystem, ShipUpgradeTrack> = {
  shield: {
    system: 'shield',
    title: 'Shield Capacity',
    subtitle: 'Deflector emitters, multiphasic harmonics, and hull armor reinforcement.',
    maxLevel: 5,
    tiers: [
      {
        level: 1,
        tierName: 'Mk I Reinforced Deflector Grid',
        summary: 'Adds secondary bulkhead emitters and boosts maximum hull capacity.',
        cost: { alloy: 20, dilithium: 10, credits: 30 },
        statDeltaDescription: '+25 Max Hull • Tier I Breach Mitigation'
      },
      {
        level: 2,
        tierName: 'Mk II Polarized Hull Lattice',
        summary: 'Routes auxiliary fusion power into magnetic plating to absorb impacts.',
        cost: { alloy: 35, dilithium: 18, credits: 55 },
        statDeltaDescription: '+50 Max Hull • Tier II Breach Mitigation'
      },
      {
        level: 3,
        tierName: 'Mk III Multiphasic Barrier Array',
        summary: 'Dynamically rotates shield frequencies during hostile encounters and storms.',
        cost: { alloy: 50, dilithium: 28, credits: 90 },
        statDeltaDescription: '+75 Max Hull • Tier III Breach Mitigation'
      },
      {
        level: 4,
        tierName: 'Mk IV Regenerative Quantum Shields',
        summary: 'Integrates a Quantum Core buffer that heals breach stress on impact.',
        cost: { alloy: 70, dilithium: 40, quantumCores: 1, credits: 130 },
        statDeltaDescription: '+100 Max Hull • Tier IV Breach Mitigation'
      },
      {
        level: 5,
        tierName: 'Mk V Ablative Arkuma Aegis',
        summary: 'Peak Earth Command defensive citadel plating for deep-void survival.',
        cost: { alloy: 95, dilithium: 55, quantumCores: 2, credits: 180 },
        statDeltaDescription: '+125 Max Hull • Peak Breach Mitigation'
      }
    ]
  },
  engine: {
    system: 'engine',
    title: 'Engine Capacity',
    subtitle: 'Warp nacelles, plasma manifolds, and expanded deuterium fuel reserves.',
    maxLevel: 5,
    tiers: [
      {
        level: 1,
        tierName: 'Mk I Plasma Injector Manifold',
        summary: 'Optimizes sub-space thrust output, raising Energy and fuel tank volume.',
        cost: { dilithium: 15, alloy: 15, credits: 30 },
        statDeltaDescription: '+14 Energy • +10 Max Fuel • Tier I Fuel Efficiency'
      },
      {
        level: 2,
        tierName: 'Mk II Twin-Core Warp Coils',
        summary: 'Reduces hyperspace transit days across long-haul galactic sectors.',
        cost: { dilithium: 25, alloy: 25, credits: 55 },
        statDeltaDescription: '+28 Energy • +20 Max Fuel • Tier II Fuel Efficiency'
      },
      {
        level: 3,
        tierName: 'Mk III Sub-Space Slipstream Thrusters',
        summary: 'Bends local warp eddies to slash hyperlane travel durations.',
        cost: { dilithium: 38, alloy: 38, credits: 90 },
        statDeltaDescription: '+42 Energy • +30 Max Fuel • Tier III Fuel Efficiency'
      },
      {
        level: 4,
        tierName: 'Mk IV Antimatter Overdrive Nacelles',
        summary: 'Quantum-stabilized plasma injectors extend expedition reach dramatically.',
        cost: { dilithium: 52, alloy: 50, quantumCores: 1, credits: 130 },
        statDeltaDescription: '+56 Energy • +40 Max Fuel • Tier IV Fuel Efficiency'
      },
      {
        level: 5,
        tierName: 'Mk V Transwarp Vector Conduits',
        summary: 'Experimental propulsion architecture built to conquer the 5-year clock.',
        cost: { dilithium: 70, alloy: 65, quantumCores: 2, credits: 180 },
        statDeltaDescription: '+70 Energy • +50 Max Fuel • Peak Fuel Efficiency'
      }
    ]
  },
  sensor: {
    system: 'sensor',
    title: 'Sensor Capacity',
    subtitle: 'Astrophysics dishes, planetary survey scanners, and away-team telemetry uplinks.',
    maxLevel: 5,
    tiers: [
      {
        level: 1,
        tierName: 'Mk I Long-Range Astrometrics',
        summary: 'Boosts away-team Science & Engineering accuracy and planet harvests.',
        cost: { dataDisks: 12, bioSamples: 8, credits: 25 },
        statDeltaDescription: '+20 Sensor • Tier I Sci/Eng Boost • Tier I Survey Yield'
      },
      {
        level: 2,
        tierName: 'Mk II Sub-Space Tachyon Sweep',
        summary: 'Unlocks deep-sector telemetry scanning and sharper orbital mining scans.',
        cost: { dataDisks: 22, bioSamples: 14, credits: 50 },
        statDeltaDescription: '+40 Sensor • Tier II Sci/Eng Boost • Tier II Survey Yield'
      },
      {
        level: 3,
        tierName: 'Mk III Positronic Cipher Array',
        summary: 'Assists diplomatic linguists and scientific decryption during away missions.',
        cost: { dataDisks: 34, bioSamples: 22, credits: 85 },
        statDeltaDescription: '+60 Sensor • Tier III Sci/Eng Boost • Tier III Survey Yield'
      },
      {
        level: 4,
        tierName: 'Mk IV Quantum Graviton Dish',
        summary: 'Deep-crust resonance amplifies resource discovery on every new world.',
        cost: { dataDisks: 48, bioSamples: 30, quantumCores: 1, credits: 125 },
        statDeltaDescription: '+80 Sensor • Tier IV Sci/Eng Boost • Tier IV Survey Yield'
      },
      {
        level: 5,
        tierName: 'Mk V Omnispectral Continuum Lens',
        summary: 'Maximum sensor resolution across uncharted frontiers and anomalies.',
        cost: { dataDisks: 65, bioSamples: 40, quantumCores: 2, credits: 175 },
        statDeltaDescription: '+100 Sensor • Peak Sci/Eng Boost • Peak Survey Yield'
      }
    ]
  }
};

export function canAffordUpgrade(inventory: EarthInventory, cost: UpgradeCost): boolean {
  if ((cost.alloy || 0) > inventory.alloy) return false;
  if ((cost.dilithium || 0) > inventory.dilithium) return false;
  if ((cost.dataDisks || 0) > inventory.dataDisks) return false;
  if ((cost.bioSamples || 0) > inventory.bioSamples) return false;
  if ((cost.quantumCores || 0) > inventory.quantumCores) return false;
  if ((cost.credits || 0) > inventory.credits) return false;
  return true;
}

export function getShipUpgradeBonuses(upgrades?: {
  shieldLevel?: number;
  engineLevel?: number;
  sensorLevel?: number;
}) {
  const shieldLevel = upgrades?.shieldLevel ?? 0;
  const engineLevel = upgrades?.engineLevel ?? 0;
  const sensorLevel = upgrades?.sensorLevel ?? 0;

  return {
    shieldLevel,
    engineLevel,
    sensorLevel,
    hullMaxBonus: shieldLevel * 25,
    damageMitigationPct: shieldLevel * 10, // up to 50%
    energyBonus: engineLevel * 14,
    fuelMaxBonus: engineLevel * 10,
    fuelBurnReductionPct: engineLevel * 8, // up to 40%
    sensorRating: 100 + sensorLevel * 20,
    sensorSkillCheckBonus: sensorLevel * 4, // up to +20%
    surveyYieldMultiplier: 1 + sensorLevel * 0.25 // up to 2.25x
  };
}
