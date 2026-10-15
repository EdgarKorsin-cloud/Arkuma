export type ShipType = 'Science' | 'Military' | 'Diplomacy';
export type ShipClass = 'Light' | 'Medium' | 'Heavy';

export type BlockType = 
  | 'Labs' 
  | 'Quarters' 
  | 'Barracks' 
  | 'Amenities' 
  | 'Defenses' 
  | 'Power' 
  | 'Engines' 
  | 'Empty';

export interface ShipBlock {
  id: string;
  type: BlockType;
  level: number;
  name: string;
}

export interface ShipModelOption {
  type: ShipType;
  shipClass: ShipClass;
  baseBlocks: number;
  extraBlocks: number;
  totalBlocks: number;
  hullBonus: number;
  powerBonus: number;
  energyBonus: number;
  description: string;
}

export type CrewRole = 'Scientist' | 'Command' | 'Engineer' | 'Diplomat' | 'Soldier' | 'Medic';

export interface CrewStats {
  science: number;
  diplomacy: number;
  engineering: number;
  security: number;
  medicine: number;
}

export interface CrewMember {
  id: string;
  name: string;
  role: CrewRole;
  background: string;
  stats: CrewStats;
  traits: string[];
  equipment: string[];
  xp: number;
  level: number;
  fatiguedSteps: number; // 0 = fresh, 1 = acted last step, 2 = heavily fatigued
  avatarSeed: string;
  customAvatarUrl?: string;
  isRecruit?: boolean;
}

export type MissionType = 
  | 'Search and Rescue'
  | 'First Contact'
  | 'Diplomatic'
  | 'Conquest'
  | 'Mining'
  | 'Undercover Operation'
  | 'Investigation'
  | 'Building'
  | 'Military Ops';

export type MissionDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface MissionStep {
  id: string;
  columnIndex: number;
  description: string;
  skillToCheck: keyof CrewStats;
  targetDifficulty: number; // 20 - 95
  imageType: string;
  durationDays: number;
  passedText: string;
  failedText: string;
  rewardDescription: string;
  penaltyDescription: string;
  xpReward: number;
  resourceReward?: {
    dilithium?: number;
    alloy?: number;
    bioSamples?: number;
    dataDisks?: number;
    credits?: number;
  };
  paragonDelta: number; // Positive = Paragon, Negative = Rogue
  bonusToNextStep?: {
    skill: keyof CrewStats;
    bonusPercent: number;
  };
  chosen?: boolean;
  assignedCrewId?: string;
  status?: 'pending' | 'passed' | 'failed';
  rollResult?: number;
  effectiveSkill?: number;
}

export interface MissionNodeColumn {
  index: number;
  nodes: MissionStep[];
}

export interface Mission {
  id: string;
  title: string;
  type: MissionType;
  difficulty: MissionDifficulty;
  systemId: string;
  planetName?: string;
  tags: (keyof CrewStats)[];
  synopsis: string;
  columns: MissionNodeColumn[];
  completed: boolean;
  outcome?: 'victory' | 'failure' | 'abandoned';
}

export interface Planet {
  id: string;
  name: string;
  type: 'Terrestrial' | 'Gas Giant' | 'Oceanic' | 'Volcanic' | 'Barren' | 'Glacial' | 'Alien Outpost';
  distanceFromStarDays: number; // 2 - 20 days
  hasMission: boolean;
  resourcesYield: {
    alloy: number;
    dilithium: number;
    bioSamples: number;
  };
  visited: boolean;
}

export interface StarSystem {
  id: string;
  name: string;
  x: number; // Galaxy coordinate 0 - 1000
  y: number;
  spectralType: 'O' | 'B' | 'A' | 'G' | 'K' | 'M' | 'Pulsar' | 'Neutron';
  planets: Planet[];
  civilizationId?: string;
  hasMission: boolean;
  missionId?: string;
  visited: boolean;
  hasDebris?: boolean;
  debrisName?: string;
  debrisSalvaged?: boolean;
}

export type CivilizationCategory = 
  | 'Space Farers'
  | 'Non-space traveling but Advanced'
  | 'Non-space traveling not Advanced';

export interface Civilization {
  id: string;
  name: string;
  category: CivilizationCategory;
  description: string;
  paragonScore: number; // -100 (Rogue) to +100 (Paragon)
  relationship: 'Hostile' | 'Cautious' | 'Neutral' | 'Friendly' | 'Allied';
  icon: string;
  preferredValues: string;
}

export interface JournalEntry {
  id: string;
  day: number;
  title: string;
  location: string;
  category: 'Voyage' | 'Mission' | 'Diplomacy' | 'Salvage' | 'Ship Log';
  text: string;
  success?: boolean;
}

export interface EarthInventory {
  dilithium: number;
  alloy: number;
  quantumCores: number;
  bioSamples: number;
  dataDisks: number;
  credits: number;
  outpostsBuilt: number;
  unlockedTech: string[];
}

export interface ShipState {
  name: string;
  type: ShipType;
  shipClass: ShipClass;
  blocks: ShipBlock[];
  totalBlockSlots: number;
  hullMax: number;
  hullCurrent: number;
  power: number; // Damage & systems
  energy: number; // Engines & speed
  quartersCount: number;
  labsCount: number;
  barracksCount: number;
  amenitiesCount: number;
  defensesCount: number;
  powerCount: number;
  enginesCount: number;
}

export interface CompletedMissionRecord {
  id: string;
  title: string;
  type: MissionType;
  difficulty: MissionDifficulty;
  systemId: string;
  systemName: string;
  planetName?: string;
  dayCompleted: number;
  outcome: 'victory' | 'partial' | 'failure' | 'abandoned';
  summary: string;
  stagesResolved: {
    stageIndex: number;
    description: string;
    skill: keyof CrewStats;
    passed: boolean;
    assignedCrewName: string;
    rollResult?: number;
    effectiveSkill?: number;
    durationDays: number;
  }[];
  totalRewards: {
    xp: number;
    dilithium: number;
    alloy: number;
    bioSamples: number;
    dataDisks: number;
    credits: number;
  };
  paragonShift: number;
  deployedCrewNames: string[];
}

export interface PastJourneyMarker {
  id: string;
  systemId: string;
  shipName: string;
  outcome: 'stranded' | 'lost' | 'returned';
  yearsSurvived: number;
  salvaged: boolean;
  lootDescription: string;
}

export interface GameState {
  inJourney: boolean;
  journeyCompleted: boolean;
  currentDay: number; // 0 to 1825 (5 years = 1825 days)
  maxJourneyDays: number;
  currentSystemId: string;
  currentPlanetId?: string;
  ship: ShipState;
  crew: CrewMember[];
  maxCrewSlots: number;
  systems: StarSystem[];
  civilizations: Civilization[];
  activeMission?: Mission;
  completedMissions: CompletedMissionRecord[];
  journal: JournalEntry[];
  earthInventory: EarthInventory;
  pastJourneys: PastJourneyMarker[];
  paragonGlobal: number; // -100 to +100
  activeAwayTeamIds: string[];
  stats: {
    missionsAttempted: number;
    missionsSucceeded: number;
    systemsVisited: number;
    planetsSurveyed: number;
    debrisSalvaged: number;
    totalDistanceTraveledLightDays: number;
  };
}
