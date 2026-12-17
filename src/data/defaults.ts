import { 
  ShipModelOption, 
  CrewMember, 
  StarSystem, 
  Civilization, 
  Mission, 
  MissionDifficulty,
  MissionType,
  CrewRole,
  Planet,
  PastJourneyMarker,
  ShipBlock,
  QuadrantId
} from '../types/game';
import { enrichCrewMember } from '../utils/crewTraits';
import {
  generateChaoticGalaxyCoords,
  buildConnectedHyperlanes,
  ensureChaoticMapAndHyperlanes
} from '../utils/hyperlanes';

// 7 Available Ship Options from the design document (with Champions League Fantasy commission pricing)
export const SHIP_OPTIONS: ShipModelOption[] = [
  {
    type: 'Science',
    shipClass: 'Light',
    baseBlocks: 36,
    extraBlocks: 4,
    totalBlocks: 40,
    hullBonus: 70,
    powerBonus: 100,
    energyBonus: 110,
    budgetCost: 16.0,
    description: 'High energy, agile exploration vessel. Enhanced sensor relays and laboratory space, but fragile hull armor.'
  },
  {
    type: 'Military',
    shipClass: 'Light',
    baseBlocks: 36,
    extraBlocks: 4,
    totalBlocks: 40,
    hullBonus: 95,
    powerBonus: 105,
    energyBonus: 90,
    budgetCost: 18.0,
    description: 'Fast interceptor equipped with reinforced kinetic deflectors, combat telemetry, and dual tactical turrets.'
  },
  {
    type: 'Diplomacy',
    shipClass: 'Medium',
    baseBlocks: 42,
    extraBlocks: 6,
    totalBlocks: 48,
    hullBonus: 100,
    powerBonus: 90,
    energyBonus: 100,
    budgetCost: 22.0,
    description: 'Spacious multi-deck cruiser with extensive diplomatic suites, crew lounges, and superior living quarters.'
  },
  {
    type: 'Science',
    shipClass: 'Medium',
    baseBlocks: 42,
    extraBlocks: 6,
    totalBlocks: 48,
    hullBonus: 85,
    powerBonus: 120,
    energyBonus: 115,
    budgetCost: 24.0,
    description: 'The backbone of scientific discovery. Houses multiple research bays, quantum computer arrays, and auxiliary power banks.'
  },
  {
    type: 'Military',
    shipClass: 'Heavy',
    baseBlocks: 36,
    extraBlocks: 8,
    totalBlocks: 44,
    hullBonus: 140,
    powerBonus: 130,
    energyBonus: 75,
    budgetCost: 31.0,
    description: 'Massive dreadnought hull. Built to endure intense siege fire, equipped with heavy barracks and fortified shield generators.'
  },
  {
    type: 'Diplomacy',
    shipClass: 'Heavy',
    baseBlocks: 36,
    extraBlocks: 8,
    totalBlocks: 44,
    hullBonus: 115,
    powerBonus: 85,
    energyBonus: 85,
    budgetCost: 28.0,
    description: 'Grand flagship ambassador. Massive cargo bays for alien gift exchange, opulent staterooms, and high-capacity crew berths.'
  },
  {
    type: 'Science',
    shipClass: 'Heavy',
    baseBlocks: 36,
    extraBlocks: 8,
    totalBlocks: 44,
    hullBonus: 110,
    powerBonus: 135,
    energyBonus: 95,
    budgetCost: 32.0,
    description: 'Deep-void mothership. Massive containment facilities, antimatter test chambers, and astronomical survey observatories.'
  }
];

const RAW_INITIAL_CREW_CANDIDATES: CrewMember[] = [
  {
    id: 'crew-1',
    name: 'Juan-Luis Dink',
    role: 'Soldier',
    background: 'Mercenary, from the slums. Hardened by street warfare and void-dock skirmishes.',
    stats: {
      science: 24,
      diplomacy: 38,
      engineering: 62,
      security: 91,
      medicine: 45
    },
    traits: ['Close-Quarters Breacher (Boosts Security, Mitigates Hazards)', 'Rapid Deployment (Faster Steps, Versatile Checks)'],
    equipment: ['Heavy gun', 'Armor', 'Survival rations'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'juan-luis'
  },
  {
    id: 'crew-2',
    name: 'Arturo Weeli',
    role: 'Command',
    background: 'Mercenary, orphan of a once rich family. Tactical mind driven by ancestral honor.',
    stats: {
      science: 42,
      diplomacy: 82,
      engineering: 50,
      security: 78,
      medicine: 35
    },
    traits: ['Bridge & Away Tactician (Squad Aura, Boosts Diplomacy)', 'Unbreakable Cadence (Fatigue Immune, Stress Relief)'],
    equipment: ['Stun gun', 'Cyber deck', 'Literature collection'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'arturo'
  },
  {
    id: 'crew-3',
    name: 'Sonia Weeli',
    role: 'Diplomat',
    background: 'Disgraced noble diplomat turned interstellar negotiator. Charismatic and cunning.',
    stats: {
      science: 35,
      diplomacy: 94,
      engineering: 30,
      security: 60,
      medicine: 40
    },
    traits: ['High-Court Envoy (Boosts Diplomacy, Morale Shield)', 'Linguistic Cryptographer (Boosts SCI/ENG, Extra Salvage)'],
    equipment: ['Disguise', 'Wine (alcohol beverages)', 'Literature collection'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'sonia'
  },
  {
    id: 'crew-4',
    name: 'Dr. Karen Berta',
    role: 'Scientist',
    background: 'Science academy honors, specialty: Medicine, Energy, Agricultural terraforming.',
    stats: {
      science: 92,
      diplomacy: 45,
      engineering: 70,
      security: 20,
      medicine: 86
    },
    traits: ['Xenobiology Laureate (Boosts Science, Extra Resource Yield)', 'Field Improviser (All-Round Check Boost, Hazard Mitigation)'],
    equipment: ['Science recorder', 'Medical recorder', 'Survival rations'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'karen'
  },
  {
    id: 'crew-5',
    name: 'Lana Fonial',
    role: 'Medic',
    background: 'Frontline trauma surgeon from the Science Academy hospital ring.',
    stats: {
      science: 68,
      diplomacy: 55,
      engineering: 40,
      security: 35,
      medicine: 96
    },
    traits: ['Clinical Field Mentor (Boosts Medicine, Mentor XP Gain)', 'Triage Stabilizer (Stress Relief, Morale Shield)'],
    equipment: ['Medical recorder', 'EV suit', 'Wine (alcohol beverages)'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'lana'
  },
  {
    id: 'crew-6',
    name: 'Rog Fennan',
    role: 'Engineer',
    background: 'Command academy logistics division, specialty: Sub-light drives and power routing.',
    stats: {
      science: 72,
      diplomacy: 32,
      engineering: 94,
      security: 55,
      medicine: 28
    },
    traits: ['Sub-Warp Optimizer (Boosts Engineering, Faster Steps)', 'Quartermaster Routing (Extra Yield, Faster Steps)'],
    equipment: ['Engineering tool', 'Hacking stick', 'EV suit'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'rog'
  },
  {
    id: 'crew-7',
    name: 'Lig Fennan',
    role: 'Soldier',
    background: 'Command academy heavy assault corps. Master of breach operations.',
    stats: {
      science: 25,
      diplomacy: 35,
      engineering: 65,
      security: 93,
      medicine: 50
    },
    traits: ['Demolition Vanguard (Boosts Security, Extra Salvage)', 'Reactive Deflectors (Strong Hazard Mitigation, Boosts Engineering)'],
    equipment: ['Explosives', 'Heavy gun', 'Armor'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'lig'
  },
  {
    id: 'crew-8',
    name: 'Akin Malo',
    role: 'Engineer',
    background: 'Street pro turned explorer. Scavenger of ancient derelicts and asteroid mines.',
    stats: {
      science: 65,
      diplomacy: 40,
      engineering: 88,
      security: 70,
      medicine: 30
    },
    traits: ['Derelict Scavenger (High Resource Yield, Boosts Engineering)', 'Black-Market Slicer (Boosts SEC/ENG, Bonus XP)'],
    equipment: ['Cyber deck', 'Engineering tool', 'Music collection'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'akin'
  },
  {
    id: 'crew-9',
    name: 'Hermes Sabino',
    role: 'Scientist',
    background: 'Street pro turned Scientist. Self-taught astrophysicist and xenobiologist.',
    stats: {
      science: 89,
      diplomacy: 52,
      engineering: 74,
      security: 38,
      medicine: 64
    },
    traits: ['Deep-Void Theorist (Boosts Science, Bonus XP)', 'Street Polymath (Versatile Checks, Faster Steps)'],
    equipment: ['Science recorder', 'Hacking stick', 'Literature collection'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'hermes'
  },
  {
    id: 'crew-10',
    name: 'Eacha Malo',
    role: 'Diplomat',
    background: 'Street pro turned Security & contraband broker. Knows every underworld dialect.',
    stats: {
      science: 30,
      diplomacy: 85,
      engineering: 45,
      security: 75,
      medicine: 40
    },
    traits: ['Contraband Broker (Boosts Diplomacy & Security, Extra Yield)', 'Cool Under Pressure (Fatigue Immune, Stress Relief)'],
    equipment: ['Disguise', 'Stun gun', 'Music collection'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'eacha'
  }
];

export const INITIAL_CREW_CANDIDATES: CrewMember[] = RAW_INITIAL_CREW_CANDIDATES.map(enrichCrewMember);

export const INITIAL_CIVILIZATIONS: Civilization[] = [
  {
    id: 'civ-orion',
    name: 'The Xylar Concordat',
    category: 'Space Farers',
    description: 'An advanced starfaring federation with crystalline ring fleets and vast sensor arrays. They value diplomacy, shared research, and strict non-aggression treaties.',
    paragonScore: 15,
    relationship: 'Neutral',
    icon: 'galaxy',
    preferredValues: 'Scientific enlightenment, peaceful parley, resource sharing'
  },
  {
    id: 'civ-telaria',
    name: 'Telarian Synth-Collective',
    category: 'Non-space traveling but Advanced',
    description: 'Subterranean civilization that achieved post-scarcity computation and neural interconnects, yet voluntarily chose not to leave their home planet.',
    paragonScore: 5,
    relationship: 'Neutral',
    icon: 'cpu',
    preferredValues: 'Data exchange, logical consistency, non-intrusive contact'
  },
  {
    id: 'civ-korrak',
    name: 'Clan Korrak Prime',
    category: 'Non-space traveling not Advanced',
    description: 'A proud, iron-age clan society residing on high-gravity volcanic savannas. Honor-bound warriors wary of off-world gods and sky vessels.',
    paragonScore: -10,
    relationship: 'Cautious',
    icon: 'shield',
    preferredValues: 'Bravery in combat, martial respect, straight-forward barter'
  }
];

// Initial Past Journey Debris from previous attempts
export const INITIAL_PAST_JOURNEYS: PastJourneyMarker[] = [
  {
    id: 'debris-1',
    systemId: 'sys-8',
    shipName: 'SS Icarus Horizon',
    outcome: 'stranded',
    yearsSurvived: 3.8,
    salvaged: false,
    lootDescription: 'Recovered Experimental Quantum Core (+35 Dilithium, +18 Data Disks)'
  },
  {
    id: 'debris-2',
    systemId: 'sys-19',
    shipName: 'Vanguard Alpha',
    outcome: 'lost',
    yearsSurvived: 2.1,
    salvaged: false,
    lootDescription: 'Salvaged Heavy Armor Plates (+40 Alloy, +12 Bio-Samples)'
  }
];

export const GALAXY_MAP_NAME = 'Arkuma Galaxy';
export const GALAXY_MAP_WIDTH = 1760;
export const GALAXY_MAP_HEIGHT = 1480;
export const QUADRANT_SYSTEM_COUNT = 90;
export const GALAXY_SYSTEM_COUNT = QUADRANT_SYSTEM_COUNT * 4;

const ALPHA_QUADRANT_SYSTEM_NAMES: string[] = [
  'Sol (Earth Base)', 'Alpha Centauri', 'Sirius Reach', 'Vega Prime', 'Epsilon Eridani',
  'Tau Ceti', 'Procyon Navis', 'Altair Nebula', 'Betelgeuse Rim', 'Rigel Expanse',
  'Deneb Veil', 'Aldebaran Core', 'Antares Maw', 'Spica Haven', 'Polaris Apex',
  'Castor Outpost', 'Pollux Drift', 'Regulus Forge', 'Canopus Abyss', 'Fomalhaut Tide',
  'Arcturus Gate', 'Capella Beacon', 'Achernar Void', 'Mira Spiral', 'Wolf 359 Cluster',
  'Gliese 667', 'Kepler-186', 'Trappist-1', 'Cygnus Rift', 'Arkuma Prime (Deep Reach)',
  'Barnard Crossing', 'Ross 128 Bastion', 'Luyten Shoal', 'Lacaille Forge', 'Kapteyn Spur',
  'Kruger Halo', 'Groombridge Spire', 'Indi Meridian', 'Pavonis Crest', 'Tucana Archive',
  'Hydri Conduit', 'Eridani Frontier', 'Cassiopeia Crown', 'Perseus Anvil', 'Andromeda Verge',
  'Draconis Spine', 'Lyra Resonance', 'Aquila Vanguard', 'Scorpii Crucible', 'Sagitta Run',
  'Auriga Lattice', 'Tauri Citadel', 'Geminorum Twin', 'Orionis Beltway', 'Monoceros Drift',
  'Puppis Anchorage', 'Vela Shroud', 'Carinae Bloom', 'Centauri Outer', 'Crucis Beacon',
  'Trianguli Point', 'Arietis Threshold', 'Ceti Abyssal', 'Fornax Ember', 'Sculptoris Halo',
  'Phoenicis Ash', 'Doradus Rift', 'Volans Passage', 'Chamaeleon Mist', 'Musca Outpost',
  'Circini Array', 'Norma Trench', 'Arae Sanctuary', 'Telescopium Eye', 'Microscopii Lens',
  'Capricorni Ridge', 'Aquarii Well', 'Piscis Horizon', 'Delphini Echo', 'Equulei Relay',
  'Vulpecula Haze', 'Lacertae Fringe', 'Cephei Watch', 'Camelopardalis Void', 'Lyncis Crossing',
  'Cancri Hollow', 'Leonis Bastion', 'Virginis Spire', 'Bootis Terminus', 'Corvus Edge'
];

const BETA_PREFIXES = [
  'Beta', 'Valkyrie', 'Xylar', 'Nereid', 'Boreal', 'Kharis', 'Sovereign', 'Caldera', 'Zephyr', 'Halcyon',
  'Thule', 'Vortex', 'Cygnus', 'Pyre', 'Maelstrom'
];
const CHARLIE_PREFIXES = [
  'Charlie', 'Kestrel', 'Tarkin', 'Solstice', 'Bastion', 'Helios', 'Vesper', 'Onyx', 'Astraea', 'Cinder',
  'Talon', 'Tempest', 'Riftward', 'Echo', 'Nautilus'
];
const DELTA_PREFIXES = [
  'Delta', 'Arkuma', 'Hyperion', 'Aegis', 'Zenith', 'Chronos', 'Singularity', 'Sovereign', 'Elysium', 'Oblivion',
  'Apex', 'Catalyst', 'Nexus', 'Vanguard', 'Continuum'
];
const OUTER_SUFFIXES = [
  'Gate', 'Spire', 'Drift', 'Expanse', 'Haven', 'Maw', 'Beacon', 'Conduit', 'Crown', 'Crossing',
  'Shoal', 'Forge', 'Anvil', 'Horizon', 'Watch', 'Trench', 'Citadel', 'Sanctuary'
];

function buildQuadrantSystemNames(quadrant: QuadrantId): string[] {
  if (quadrant === 'alpha') return ALPHA_QUADRANT_SYSTEM_NAMES;
  const prefixes =
    quadrant === 'beta' ? BETA_PREFIXES : quadrant === 'charlie' ? CHARLIE_PREFIXES : DELTA_PREFIXES;
  const gatewayTitle =
    quadrant === 'beta'
      ? 'Beta Gateway Terminus'
      : quadrant === 'charlie'
      ? 'Charlie Gateway Spire'
      : 'Delta Gateway Nexus';

  const names: string[] = [gatewayTitle];
  for (let i = 1; i < QUADRANT_SYSTEM_COUNT; i++) {
    const p = prefixes[i % prefixes.length];
    const s = OUTER_SUFFIXES[Math.floor(i / prefixes.length) + ((i * 3) % OUTER_SUFFIXES.length)];
    const suffix = s || 'Reach';
    const sectorNum = Math.floor(i / 15) + 1;
    names.push(`${p} ${suffix} ${sectorNum > 1 ? `-${sectorNum}` : ''}`.trim());
  }
  return names;
}

export const REFUEL_STATION_MAP: Record<number, string> = {
  0: 'Sol Orbital Home Base',
  15: 'Castor Refuel Outpost',
  31: 'Ross 128 Starbase',
  55: 'Puppis Fleet Anchorage',
  69: 'Musca Frontier Depot',
  79: 'Equulei Relay Fuel Dock'
};

const QUADRANT_STATION_INDICES: Record<QuadrantId, Record<number, string>> = {
  alpha: REFUEL_STATION_MAP,
  beta: {
    0: 'Beta Gateway Fuel Hub',
    14: 'Valkyrie Deep Dock',
    33: 'Caldera Nebula Depot',
    52: 'Halcyon Fleet Anchorage',
    71: 'Cygnus Frontier Outpost',
    84: 'Thule Rim Refuel Station'
  },
  charlie: {
    0: 'Charlie Gateway Fuel Hub',
    16: 'Kestrel Corridor Dock',
    35: 'Vesper Reef Depot',
    54: 'Bastion Fleet Anchorage',
    72: 'Helios Frontier Outpost',
    83: 'Nautilus Edge Fuel Dock'
  },
  delta: {
    0: 'Delta Gateway Fuel Hub',
    15: 'Hyperion Core Dock',
    34: 'Chronos Singularity Depot',
    53: 'Aegis Deep Anchorage',
    70: 'Elysium Frontier Outpost',
    82: 'Zenith Outer Fuel Dock'
  }
};

export function getStationMetaForSystemId(systemId: string): { hasRefuelStation: boolean; stationName?: string } {
  const quadMatch = /^(beta|charlie|delta)-sys-(\d+)$/.exec(systemId);
  if (quadMatch) {
    const quadrant = quadMatch[1] as QuadrantId;
    const idx = Number(quadMatch[2]);
    const stationName = QUADRANT_STATION_INDICES[quadrant]?.[idx];
    return stationName ? { hasRefuelStation: true, stationName } : { hasRefuelStation: false };
  }
  const match = /^sys-(\d+)$/.exec(systemId);
  if (!match) return { hasRefuelStation: false };
  const idx = Number(match[1]);
  const stationName = REFUEL_STATION_MAP[idx];
  return stationName ? { hasRefuelStation: true, stationName } : { hasRefuelStation: false };
}

export const PLANET_REGEN_PER_MISSION_PCT = 30;

export function getPlanetBaseYield(planet: Planet): Planet['resourcesYield'] {
  return planet.baseResourcesYield || planet.resourcesYield;
}

export function getPlanetAvailablePct(planet: Planet): number {
  if (typeof planet.resourceAvailablePct === 'number') {
    return Math.max(0, Math.min(100, planet.resourceAvailablePct));
  }
  return planet.visited ? 0 : 100;
}

export function scaleResourcesByPct(
  base: Planet['resourcesYield'],
  pct: number
): Planet['resourcesYield'] {
  const clamped = Math.max(0, Math.min(100, pct));
  if (clamped <= 0) {
    return { alloy: 0, dilithium: 0, bioSamples: 0 };
  }
  const ratio = clamped / 100;
  return {
    alloy: base.alloy > 0 ? Math.max(1, Math.round(base.alloy * ratio)) : 0,
    dilithium: base.dilithium > 0 ? Math.max(1, Math.round(base.dilithium * ratio)) : 0,
    bioSamples: base.bioSamples > 0 ? Math.max(1, Math.round(base.bioSamples * ratio)) : 0
  };
}

const QUADRANT_SEEDS: Record<QuadrantId, { coordSeed: number; laneSeed: number }> = {
  alpha: { coordSeed: 20261201, laneSeed: 884217 },
  beta: { coordSeed: 31415927, laneSeed: 441903 },
  charlie: { coordSeed: 57182819, laneSeed: 773129 },
  delta: { coordSeed: 99124753, laneSeed: 618033 }
};

export function generateQuadrantSystems(quadrant: QuadrantId): StarSystem[] {
  const spectralTypes: StarSystem['spectralType'][] = ['G', 'A', 'K', 'M', 'B', 'O', 'Pulsar', 'Neutron'];
  const planetTypes: Planet['type'][] = ['Terrestrial', 'Oceanic', 'Volcanic', 'Barren', 'Gas Giant', 'Glacial', 'Alien Outpost'];
  const names = buildQuadrantSystemNames(quadrant);
  const { coordSeed, laneSeed } = QUADRANT_SEEDS[quadrant];
  const coords = generateChaoticGalaxyCoords(names.length, GALAXY_MAP_WIDTH, GALAXY_MAP_HEIGHT, coordSeed);
  const idPrefix = quadrant === 'alpha' ? 'sys-' : `${quadrant}-sys-`;
  const stationMap = QUADRANT_STATION_INDICES[quadrant];
  const yieldBonus = quadrant === 'alpha' ? 0 : quadrant === 'beta' ? 4 : quadrant === 'charlie' ? 8 : 12;

  const rawSystems: StarSystem[] = names.map((name, index) => {
    const x = coords[index].x;
    const y = coords[index].y;
    const sysId = `${idPrefix}${index}`;

    const planetCount = index === 0 ? 3 : Math.floor(Math.random() * 4) + 1;
    const planets: Planet[] = Array.from({ length: planetCount }).map((_, pIdx) => {
      const pType = planetTypes[(index + pIdx * 2) % planetTypes.length];
      const baseYield = {
        alloy: Math.floor(Math.random() * 15) + 5 + yieldBonus,
        dilithium: Math.floor(Math.random() * 12) + 2 + Math.floor(yieldBonus * 0.7),
        bioSamples: Math.floor(Math.random() * 10) + 1 + Math.floor(yieldBonus * 0.5)
      };
      return {
        id: `${sysId}-p-${pIdx}`,
        name: `${name} ${['I', 'II', 'III', 'IV'][pIdx]}`,
        type: pType,
        distanceFromStarDays: index === 0 ? (pIdx === 0 ? 1 : 2) : Math.floor(Math.random() * 19) + 2,
        hasMission: pIdx === 0 && !(quadrant === 'alpha' && index === 0),
        resourcesYield: { ...baseYield },
        baseResourcesYield: { ...baseYield },
        resourceAvailablePct: 100,
        visited: false
      };
    });

    let civilizationId: string | undefined;
    if (index === 6 || index === 14 || index === 38) civilizationId = 'civ-orion';
    if (index === 11 || index === 21 || index === 54) civilizationId = 'civ-telaria';
    if (index === 8 || index === 18 || index === 67) civilizationId = 'civ-korrak';

    const hasDebris = index === 8 || index === 19 || index === 48 || index === 73;
    const debrisName = hasDebris
      ? quadrant === 'alpha'
        ? index === 8
          ? 'SS Icarus Horizon Wreck'
          : index === 19
          ? 'Vanguard Alpha Debris Field'
          : index === 48
          ? 'USS Meridian-IV Hulk'
          : 'Pioneer-IX Relay Wreck'
        : `${quadrant.charAt(0).toUpperCase() + quadrant.slice(1)} Drift Wreckage #${index}`
      : undefined;

    const stationName = stationMap[index];

    return {
      id: sysId,
      name,
      quadrant,
      x,
      y,
      spectralType: spectralTypes[(index + (quadrant === 'beta' ? 2 : quadrant === 'charlie' ? 4 : quadrant === 'delta' ? 6 : 0)) % spectralTypes.length],
      planets,
      civilizationId,
      hasMission: !(quadrant === 'alpha' && index === 0),
      missionId: !(quadrant === 'alpha' && index === 0) ? `mission-${sysId}` : undefined,
      visited: quadrant === 'alpha' && index === 0,
      hasRefuelStation: Boolean(stationName),
      stationName,
      hasDebris,
      debrisName,
      debrisSalvaged: false
    };
  });

  return buildConnectedHyperlanes(rawSystems, laneSeed);
}

export function ensureAllQuadrantSystems(systems: StarSystem[]): StarSystem[] {
  const quadrants: QuadrantId[] = ['alpha', 'beta', 'charlie', 'delta'];
  const byQuadrant: Record<QuadrantId, StarSystem[]> = {
    alpha: [],
    beta: [],
    charlie: [],
    delta: []
  };

  systems.forEach((sys) => {
    const q: QuadrantId =
      sys.quadrant ||
      (sys.id.startsWith('beta-')
        ? 'beta'
        : sys.id.startsWith('charlie-')
        ? 'charlie'
        : sys.id.startsWith('delta-')
        ? 'delta'
        : 'alpha');
    byQuadrant[q].push({ ...sys, quadrant: q });
  });

  const combined: StarSystem[] = [];
  for (const q of quadrants) {
    if (byQuadrant[q].length >= QUADRANT_SYSTEM_COUNT) {
      combined.push(...ensureChaoticMapAndHyperlanes(byQuadrant[q], GALAXY_MAP_WIDTH, GALAXY_MAP_HEIGHT));
    } else {
      combined.push(...generateQuadrantSystems(q));
    }
  }
  return combined;
}

export function regenerateSystemsForNewMission(systems: StarSystem[]): StarSystem[] {
  const allQuadrantSystems = ensureAllQuadrantSystems(systems);
  return allQuadrantSystems.map((sys) => ({
    ...sys,
    visited: sys.id === 'sys-0' ? true : Boolean(sys.visited),
    missionCompleted: Boolean(sys.missionCompleted),
    planets: sys.planets.map((planet) => {
      const base = getPlanetBaseYield(planet);
      const currentPct = getPlanetAvailablePct(planet);
      const nextPct =
        planet.visited || currentPct < 100
          ? Math.min(100, currentPct + PLANET_REGEN_PER_MISSION_PCT)
          : 100;
      return {
        ...planet,
        baseResourcesYield: { ...base },
        resourceAvailablePct: nextPct,
        resourcesYield: scaleResourcesByPct(base, nextPct)
      };
    })
  }));
}

// Generates all 4 chaotic, hyperlane-connected quadrants across Arkuma Galaxy
export function generateGalaxySystems(): StarSystem[] {
  return [
    ...generateQuadrantSystems('alpha'),
    ...generateQuadrantSystems('beta'),
    ...generateQuadrantSystems('charlie'),
    ...generateQuadrantSystems('delta')
  ];
}

// Generates procedural missions following the 9 archetypes and 3 flow diagrams
export function generateMissionForSystem(systemId: string, systemName: string, difficulty: MissionDifficulty): Mission {
  const missionTypes: { type: MissionType; tags: (keyof CrewMember['stats'])[]; title: string }[] = [
    { type: 'Search and Rescue', tags: ['security', 'engineering', 'diplomacy'], title: `Extraction at ${systemName}` },
    { type: 'First Contact', tags: ['diplomacy', 'security', 'science'], title: `Strange Signals in ${systemName}` },
    { type: 'Diplomatic', tags: ['diplomacy', 'engineering'], title: `Treaty Envoy to ${systemName}` },
    { type: 'Conquest', tags: ['security', 'medicine', 'engineering'], title: `Securing High Orbit at ${systemName}` },
    { type: 'Mining', tags: ['engineering', 'science'], title: `Deep Crust Extraction on ${systemName}` },
    { type: 'Undercover Operation', tags: ['diplomacy', 'security'], title: `Shadow Infiltration in ${systemName}` },
    { type: 'Investigation', tags: ['science', 'engineering'], title: `Ancient Megastructure of ${systemName}` },
    { type: 'Building', tags: ['engineering', 'science'], title: `Sub-Space Beacon Construction at ${systemName}` },
    { type: 'Military Ops', tags: ['security', 'medicine'], title: `Pirate Fleet Counter-Assault in ${systemName}` }
  ];

  const randomTypeObj = missionTypes[Math.floor(Math.random() * missionTypes.length)];
  const stepsCount = difficulty === 'Easy' ? 3 : difficulty === 'Medium' ? 4 : 5;

  // Easy Flow: Column 0 has 2 branching choices (Node 1 OR Node 2), Column 1 has 1 choice (Node 3)
  // Medium Flow: Column 0 -> Column 1 -> Column 2 -> Column 3
  // Hard Flow: Column 0 -> Column 1 -> Column 2 -> Column 3 -> Column 4

  const columns: Mission['columns'] = [];

  if (difficulty === 'Easy') {
    // Column 0: 2 choices
    columns.push({
      index: 0,
      nodes: [
        {
          id: `${systemId}-s0-a`,
          columnIndex: 0,
          description: `Approach the ${systemName} orbital anomaly with passive stealth scanners to avoid triggering alarms.`,
          skillToCheck: 'science',
          targetDifficulty: 38,
          imageType: 'scanner',
          durationDays: Math.floor(Math.random() * 8) + 3,
          passedText: `Passive analysis bypassed early warning satellites. Sensor telemetry decoded without alert.`,
          failedText: `Frequency noise triggered an automated ping. Scanners suffered an overload flare.`,
          rewardDescription: `+25 XP, +10 Data Disks, plus bonus on the next engineering check.`,
          penaltyDescription: `Minor sensor burn-in. Next step suffers a check penalty.`,
          xpReward: 25,
          resourceReward: { dataDisks: 10 },
          paragonDelta: 4,
          bonusToNextStep: { skill: 'engineering', bonusPercent: 5 }
        },
        {
          id: `${systemId}-s0-b`,
          columnIndex: 0,
          description: `Deploy an armed reconnaissance shuttle to secure a landing perimeter by force.`,
          skillToCheck: 'security',
          targetDifficulty: 42,
          imageType: 'combat',
          durationDays: Math.floor(Math.random() * 6) + 2,
          passedText: `Tactical perimeter established swiftly. Outlying hostile drones neutralized.`,
          failedText: `Shuttle caught crossfire; hull plating took scuffs before clearing the LZ.`,
          rewardDescription: `+30 XP, +8 Alloy, plus bonus to future security rolls.`,
          penaltyDescription: `Spent extra munitions; team is slightly fatigued.`,
          xpReward: 30,
          resourceReward: { alloy: 8 },
          paragonDelta: -3,
          bonusToNextStep: { skill: 'security', bonusPercent: 5 }
        }
      ]
    });

    // Column 1: Node 3 -> Final
    columns.push({
      index: 1,
      nodes: [
        {
          id: `${systemId}-s1-a`,
          columnIndex: 1,
          description: `Access the central vault terminal and extract the encrypted planetary core data.`,
          skillToCheck: 'engineering',
          targetDifficulty: 45,
          imageType: 'terminal',
          durationDays: Math.floor(Math.random() * 10) + 4,
          passedText: `Quantum decryption key accepted! The complete alien codex and mineral maps were transferred to Arkuma.`,
          failedText: `Firewalls locked down. The away team had to cut the power conduit and extract with partial records.`,
          rewardDescription: `+45 XP, +15 Dilithium, +12 Data Disks, +8 Earth Credits.`,
          penaltyDescription: `Extracted only scrap telemetry. Low resource yield.`,
          xpReward: 45,
          resourceReward: { dilithium: 15, dataDisks: 12, credits: 8 },
          paragonDelta: 5
        }
      ]
    });
  } else if (difficulty === 'Medium') {
    const skillsOrder: (keyof CrewMember['stats'])[] = ['diplomacy', 'engineering', 'security', 'science'];
    for (let c = 0; c < 4; c++) {
      const skill = skillsOrder[c];
      columns.push({
        index: c,
        nodes: [
          {
            id: `${systemId}-s${c}-a`,
            columnIndex: c,
            description: `Stage ${c + 1}: ${c === 0 ? 'Commence diplomatic hail or cipher exchange' : c === 1 ? 'Bypass high-density power conduits' : c === 2 ? 'Defend evacuation corridor against local sentries' : 'Extract high-priority relic to the transporter beam'}`,
            skillToCheck: skill,
            targetDifficulty: 48 + c * 6,
            imageType: c % 2 === 0 ? 'science' : 'security',
            durationDays: Math.floor(Math.random() * 10) + 4,
            passedText: `Stage ${c + 1} executed with textbook precision. Target milestone achieved.`,
            failedText: `Stage ${c + 1} faced severe friction; equipment strain and delays incurred.`,
            rewardDescription: `+35 XP, +10 Alloy, +5 Dilithium.`,
            penaltyDescription: `Lost tactical initiative on subsequent phase.`,
            xpReward: 35,
            resourceReward: { alloy: 10, dilithium: 5 },
            paragonDelta: c % 2 === 0 ? 3 : -2,
            bonusToNextStep: c < 3 ? { skill: skillsOrder[c + 1], bonusPercent: 6 } : undefined
          }
        ]
      });
    }
  } else {
    // Hard difficulty: 5 stages
    const hardSkills: (keyof CrewMember['stats'])[] = ['security', 'engineering', 'diplomacy', 'medicine', 'science'];
    for (let c = 0; c < 5; c++) {
      const skill = hardSkills[c];
      columns.push({
        index: c,
        nodes: [
          {
            id: `${systemId}-s${c}-a`,
            columnIndex: c,
            description: `Tier ${c + 1} Gauntlet: ${c === 0 ? 'Engage deep-void interdictor grid' : c === 1 ? 'Hack planetary core lattice' : c === 2 ? 'Negotiate ceasefire under threat of antimatter bombardment' : c === 3 ? 'Treat critical vacuum toxicity among crew casualties' : 'Stabilize the singularity containment before collapse'}`,
            skillToCheck: skill,
            targetDifficulty: 55 + c * 5,
            imageType: 'hazard',
            durationDays: Math.floor(Math.random() * 12) + 5,
            passedText: `Phenomenal performance! The crew overcame extreme odds with courage.`,
            failedText: `Critical failure! Severe equipment damage and near disaster aboard the dropcraft.`,
            rewardDescription: `+60 XP, +25 Dilithium, +20 Alloy, +15 Bio-Samples.`,
            penaltyDescription: `Crew suffered morale and physical strain on next check.`,
            xpReward: 60,
            resourceReward: { dilithium: 25, alloy: 20, bioSamples: 15 },
            paragonDelta: c === 2 ? 10 : 2,
            bonusToNextStep: c < 4 ? { skill: hardSkills[c + 1], bonusPercent: 8 } : undefined
          }
        ]
      });
    }
  }

  return {
    id: `mission-${systemId}`,
    title: randomTypeObj.title,
    type: randomTypeObj.type,
    difficulty,
    systemId,
    planetName: `${systemName} Prime`,
    tags: randomTypeObj.tags,
    synopsis: `Arkuma long-range sensors detect an urgent opportunity in ${systemName}. Requires coordinated away team action over several weeks.`,
    columns,
    completed: false
  };
}

export function buildDefaultBlocksForShip(type: ShipModelOption['type'], shipClass: ShipModelOption['shipClass'], totalBlocks: number): ShipBlock[] {
  const blocks: ShipBlock[] = [];
  
  // Prebuilt blocks according to document:
  // Light: 36 blocks, prebuilt Quarters, Labs, and Power.
  // Medium: 42 blocks, prebuilt Quarters, Power.
  // Heavy: 36 blocks, prebuilt Defenses, prebuilt Quarters, and Power.
  // Type Bonuses:
  // Science: Extra power facility, +12 blocks.
  // Military: Extra Defense Feature x2, prebuilt Barrack.
  // Diplomacy: Extra quarters, Crew amenities, +6 blocks.

  let idCounter = 1;

  // Base prebuilts
  blocks.push({ id: `block-${idCounter++}`, type: 'Quarters', level: 1, name: 'Crew Quarters A' });
  blocks.push({ id: `block-${idCounter++}`, type: 'Power', level: 1, name: 'Main Fusion Core' });

  if (shipClass === 'Light') {
    blocks.push({ id: `block-${idCounter++}`, type: 'Labs', level: 1, name: 'Astrophysics Lab' });
    blocks.push({ id: `block-${idCounter++}`, type: 'Engines', level: 1, name: 'Sub-Warp Thrusters' });
  } else if (shipClass === 'Heavy') {
    blocks.push({ id: `block-${idCounter++}`, type: 'Defenses', level: 1, name: 'Kinetic Shield Grid' });
    blocks.push({ id: `block-${idCounter++}`, type: 'Defenses', level: 1, name: 'Ablative Armor Plating' });
    blocks.push({ id: `block-${idCounter++}`, type: 'Barracks', level: 1, name: 'Marine Barracks' });
  } else {
    // Medium
    blocks.push({ id: `block-${idCounter++}`, type: 'Labs', level: 1, name: 'General Science Lab' });
    blocks.push({ id: `block-${idCounter++}`, type: 'Amenities', level: 1, name: 'Crew Mess & Holo-Deck' });
  }

  // Type bonuses
  if (type === 'Science') {
    blocks.push({ id: `block-${idCounter++}`, type: 'Power', level: 1, name: 'Auxiliary Antimatter Cell' });
    blocks.push({ id: `block-${idCounter++}`, type: 'Labs', level: 1, name: 'Xenology Research Chamber' });
  } else if (type === 'Military') {
    blocks.push({ id: `block-${idCounter++}`, type: 'Defenses', level: 1, name: 'Point Defense Grid' });
    blocks.push({ id: `block-${idCounter++}`, type: 'Defenses', level: 1, name: 'Hardened Bulkheads' });
    blocks.push({ id: `block-${idCounter++}`, type: 'Barracks', level: 1, name: 'Special Ops Garrison' });
  } else if (type === 'Diplomacy') {
    blocks.push({ id: `block-${idCounter++}`, type: 'Quarters', level: 1, name: 'Ambassadorial Suites' });
    blocks.push({ id: `block-${idCounter++}`, type: 'Amenities', level: 1, name: 'Diplomatic Banquet Lounge' });
  }

  // Fill remaining slots up to totalBlocks with Empty slots
  while (blocks.length < totalBlocks) {
    blocks.push({
      id: `block-${idCounter++}`,
      type: 'Empty',
      level: 0,
      name: `Open Compartment #${blocks.length + 1}`
    });
  }

  return blocks;
}
