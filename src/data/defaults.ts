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
  ShipBlock
} from '../types/game';

// 7 Available Ship Options from the design document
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
    description: 'Deep-void mothership. Massive containment facilities, antimatter test chambers, and astronomical survey observatories.'
  }
];

export const INITIAL_CREW_CANDIDATES: CrewMember[] = [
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
    traits: ['Quick (-2% mission time)', 'Shields (+3% protection)'],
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
    traits: ['Leader (no exhaustion, +2% success diplomacy)', 'Strategist (+2% success check, crew)'],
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
    traits: ['Charismatic (+3% diplomacy)', 'Decoder (+3% speed to decode, language, programs)'],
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
    traits: ['Researcher (+3% research time)', 'Resourceful (+2% success check)'],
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
    traits: ['Resourceful (+2% success check)', 'Teacher (every 5 xp points, decoding crew gets 1)'],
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
    traits: ['Logistics (-4% mission time)', 'Quick (-2% mission time)'],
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
    traits: ['Militarist (+3% combat checks)', 'Shields (+3% protection)'],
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
    traits: ['Resourceful (+2% success check)', 'Decoder (+3% speed to decode, language, programs)'],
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
    traits: ['Researcher (+3% research time)', 'Quick (-2% mission time)'],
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
    traits: ['Charismatic (+3% diplomacy)', 'Leader (no exhaustion, +2% success diplomacy)'],
    equipment: ['Disguise', 'Stun gun', 'Music collection'],
    xp: 0,
    level: 1,
    fatiguedSteps: 0,
    avatarSeed: 'eacha'
  }
];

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

// Generates 30 connected star systems with planets and missions
export function generateGalaxySystems(): StarSystem[] {
  const systemNames = [
    'Sol (Earth Base)', 'Alpha Centauri', 'Sirius Reach', 'Vega Prime', 'Epsilon Eridani',
    'Tau Ceti', 'Procyon Navis', 'Altair Nebula', 'Betelgeuse Rim', 'Rigel Expanse',
    'Deneb Veil', 'Aldebaran Core', 'Antares Maw', 'Spica Haven', 'Polaris Apex',
    'Castor Outpost', 'Pollux Drift', 'Regulus Forge', 'Canopus Abyss', 'Fomalhaut Tide',
    'Arcturus Gate', 'Capella Beacon', 'Achernar Void', 'Mira Spiral', 'Wolf 359 Cluster',
    'Gliese 667', 'Kepler-186', 'Trappist-1', 'Cygnus Rift', 'Arkuma Prime (Deep Reach)'
  ];

  const spectralTypes: StarSystem['spectralType'][] = ['G', 'A', 'K', 'M', 'B', 'O', 'Pulsar', 'Neutron'];

  return systemNames.map((name, index) => {
    // Sol is system 0 at center/base
    let x = 120;
    let y = 140;
    if (index > 0) {
      // Spiral or galactic web distribution
      const angle = (index / 29) * Math.PI * 3.4;
      const radius = 100 + (index / 29) * 780;
      x = Math.round(500 + Math.cos(angle) * (radius * 0.52) + (Math.sin(index * 3) * 45));
      y = Math.round(450 + Math.sin(angle) * (radius * 0.44) + (Math.cos(index * 2) * 40));
    }

    const planetCount = index === 0 ? 3 : Math.floor(Math.random() * 4) + 1; // 1 to 4 planets
    const planetTypes: Planet['type'][] = ['Terrestrial', 'Oceanic', 'Volcanic', 'Barren', 'Gas Giant', 'Glacial', 'Alien Outpost'];
    
    const planets: Planet[] = Array.from({ length: planetCount }).map((_, pIdx) => {
      const pType = planetTypes[(index + pIdx * 2) % planetTypes.length];
      return {
        id: `sys-${index}-p-${pIdx}`,
        name: `${name} ${['I', 'II', 'III', 'IV'][pIdx]}`,
        type: pType,
        distanceFromStarDays: Math.floor(Math.random() * 19) + 2, // 2 to 20 days
        hasMission: pIdx === 0 && index !== 0,
        resourcesYield: {
          alloy: Math.floor(Math.random() * 15) + 5,
          dilithium: Math.floor(Math.random() * 12) + 2,
          bioSamples: Math.floor(Math.random() * 10) + 1
        },
        visited: false
      };
    });

    // Match civs
    let civilizationId: string | undefined;
    if (index === 6 || index === 14) civilizationId = 'civ-orion';
    if (index === 11 || index === 21) civilizationId = 'civ-telaria';
    if (index === 8 || index === 18) civilizationId = 'civ-korrak';

    const hasDebris = index === 8 || index === 19;
    const debrisName = index === 8 ? 'SS Icarus Horizon Wreck' : index === 19 ? 'Vanguard Alpha Debris Field' : undefined;

    return {
      id: `sys-${index}`,
      name,
      x: Math.max(40, Math.min(940, x)),
      y: Math.max(40, Math.min(840, y)),
      spectralType: spectralTypes[index % spectralTypes.length],
      planets,
      civilizationId,
      hasMission: index !== 0,
      missionId: index !== 0 ? `mission-${index}` : undefined,
      visited: index === 0,
      hasDebris,
      debrisName,
      debrisSalvaged: false
    };
  });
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
          rewardDescription: `+25 XP, +10 Data Disks, +5% bonus on the next engineering check.`,
          penaltyDescription: `Minor sensor burn-in. Next step suffers -5% check penalty.`,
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
          rewardDescription: `+30 XP, +8 Alloy, +5% bonus to future security rolls.`,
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
            penaltyDescription: `Crew suffered morale and physical strain. -10% on next check.`,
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
