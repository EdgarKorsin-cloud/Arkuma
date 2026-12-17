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
  budgetCost: number;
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

export type SpecialtyTraitCategory =
  | 'tactical'
  | 'science'
  | 'diplomacy'
  | 'engineering'
  | 'medical'
  | 'logistics'
  | 'leadership';

export interface CrewSpecialtyEffects {
  skillCheckBonusAll?: number;
  skillBonuses?: Partial<Record<keyof CrewStats, number>>;
  teamAuraSkillBonus?: number;
  missionDurationReductionPct?: number;
  hullHazardReductionPct?: number;
  rewardYieldBonusPct?: number;
  xpBonusPct?: number;
  teacherShareRatio?: number;
  fatigueImmune?: boolean;
  stressReductionOnComplete?: number;
  moraleProtectOnFail?: boolean;
}

export interface CrewSpecialtyTrait {
  id: string;
  name: string;
  category: SpecialtyTraitCategory;
  summary: string;
  bonusDescription: string;
  effects: CrewSpecialtyEffects;
}

export interface CrewMember {
  id: string;
  name: string;
  role: CrewRole;
  background: string;
  biography?: string;
  stats: CrewStats;
  traits: string[];
  specialtyTraits?: CrewSpecialtyTrait[];
  equipment: string[];
  budgetCost?: number;
  xp: number;
  level: number;
  fatiguedSteps: number; // 0 = fresh, 1 = acted last step, 2 = heavily fatigued
  avatarSeed: string;
  customAvatarUrl?: string;
  isRecruit?: boolean;
  isDead?: boolean;
  deathDay?: number;
  deathCause?: string;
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

export interface MiaEncounterInfo {
  miaId: string;
  shipName: string;
  shipType: ShipType;
  shipClass: ShipClass;
  reason: MiaReason;
  dayLost: number;
  systemLostName: string;
  crew: MiaCrewSnapshot[];
  skillBonusPct: number;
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
  miaEncounter?: MiaEncounterInfo;
  civilizationInvolvement?: CivilizationInvolvementEvent;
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
  baseResourcesYield?: {
    alloy: number;
    dilithium: number;
    bioSamples: number;
  };
  resourceAvailablePct?: number;
  visited: boolean;
}

export type QuadrantId = 'alpha' | 'beta' | 'charlie' | 'delta';

export interface StarSystem {
  id: string;
  name: string;
  quadrant?: QuadrantId;
  x: number; // Galaxy coordinate 0 - 1760
  y: number;
  spectralType: 'O' | 'B' | 'A' | 'G' | 'K' | 'M' | 'Pulsar' | 'Neutron';
  planets: Planet[];
  civilizationId?: string;
  hasMission: boolean;
  missionId?: string;
  missionCompleted?: boolean;
  visited: boolean;
  hasRefuelStation?: boolean;
  stationName?: string;
  hasDebris?: boolean;
  debrisName?: string;
  debrisSalvaged?: boolean;
  neighbors?: string[];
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
  food: number;
  outpostsBuilt: number;
  quadrantGateways?: Record<QuadrantId, boolean>;
  unlockedTech: string[];
}

export type ShipUpgradeSystem = 'shield' | 'engine' | 'sensor';

export interface ShipUpgradesState {
  shieldLevel: number; // 0 to 5
  engineLevel: number; // 0 to 5
  sensorLevel: number; // 0 to 5
}

export interface ShipState {
  name: string;
  type: ShipType;
  shipClass: ShipClass;
  blocks: ShipBlock[];
  totalBlockSlots: number;
  hullMax: number;
  hullCurrent: number;
  fuelCurrent: number; // 0 to 100 (%)
  fuelMax: number;
  morale: number; // 0 to 100 (%)
  stress: number; // 0 to 100 (%) - accumulates during missions; lowered by Rest
  power: number; // Damage & systems
  energy: number; // Engines & speed
  sensorRating?: number; // Long-range telemetry & science check bonus
  upgrades?: ShipUpgradesState;
  quartersCount: number;
  labsCount: number;
  barracksCount: number;
  amenitiesCount: number;
  defensesCount: number;
  powerCount: number;
  enginesCount: number;
}

export interface ResourceHistoryPoint {
  id: string;
  day: number;
  label: string;
  event: string;
  fuel: number; // percentage 0-100
  hull: number; // percentage 0-100
  morale: number; // percentage 0-100
  stress?: number; // percentage 0-100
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

export type MiaReason = 'time_exceeded' | 'fuel_depleted' | 'crew_lost';

export interface MiaCrewSnapshot {
  id: string;
  name: string;
  role: CrewRole;
  background: string;
  stats: CrewStats;
  traits: string[];
  equipment: string[];
  level: number;
  avatarSeed: string;
  customAvatarUrl?: string;
}

export interface MiaExpeditionRecord {
  id: string;
  shipName: string;
  shipType: ShipType;
  shipClass: ShipClass;
  systemId: string;
  systemName: string;
  reason: MiaReason;
  dayLost: number;
  crew: MiaCrewSnapshot[];
  found: boolean;
  discoveredDay?: number;
  discoveredLocation?: string;
}

export interface MiaDiscoveryNotice {
  miaId: string;
  shipName: string;
  shipType: ShipType;
  shipClass: ShipClass;
  location: string;
  reason: MiaReason;
  crew: MiaCrewSnapshot[];
  rewardsSummary: string;
  recruitedCrewName?: string;
}

export type SpaceAnomalyVisualType =
  | 'rift'
  | 'tanker'
  | 'nebula'
  | 'magnetar'
  | 'wormhole'
  | 'relic'
  | 'sirens'
  | 'lotus';

export interface SpaceAnomalyDelta {
  fuel?: number;
  hull?: number;
  morale?: number;
  days?: number;
  paragon?: number;
  alloy?: number;
  dilithium?: number;
  bioSamples?: number;
  dataDisks?: number;
  quantumCores?: number;
  credits?: number;
  food?: number;
}

export interface SpaceAnomalyChoice {
  id: string;
  label: string;
  description: string;
  costSummary: string;
  rewardSummary: string;
  outcomeText: string;
  effects: SpaceAnomalyDelta;
}

export interface ActiveSpaceAnomaly {
  id: string;
  templateId: string;
  title: string;
  classification: string;
  visualType: SpaceAnomalyVisualType;
  location: string;
  dayEncountered: number;
  narrative: string;
  choices: SpaceAnomalyChoice[];
  civilizationInvolvement?: CivilizationInvolvementEvent;
}

export type HudEventCategory = 'critical' | 'hazard' | 'morale' | 'system';

export interface HudEventEntry {
  id: string;
  day: number;
  category: HudEventCategory;
  title: string;
  detail: string;
}

export interface NavyRankInfo {
  index: number;
  title: string;
  abbreviation: string;
  minXp: number;
  insigniaBars: number;
  isFlagRank?: boolean;
  subTier?: number;
  romanTier?: string;
}

export interface RankChangeAlert {
  id: string;
  direction: 'up' | 'down';
  previousRank: NavyRankInfo;
  newRank: NavyRankInfo;
  xpDelta: number;
  totalXp: number;
  missionTitle: string;
  message: string;
}

export type DangerousEventCategory = 'pirates' | 'civilization' | 'fauna' | 'flora' | 'odyssey';

export interface DangerousEventChoiceEffects {
  hullPenaltyOnFail: number;
  fuelCost?: number;
  creditsCost?: number;
  alloyCost?: number;
  stressDelta: number;
  moraleDeltaOnWin: number;
  moraleDeltaOnFail: number;
  crewDeathRiskOnFail: number; // 0 to 1 probability on failed engagement
  paragonDelta?: number;
  civParagonDelta?: number;
  rewardsOnWin: {
    alloy?: number;
    dilithium?: number;
    bioSamples?: number;
    dataDisks?: number;
    credits?: number;
    food?: number;
    playerXp?: number;
  };
}

export interface DangerousEventChoice {
  id: string;
  label: string;
  description: string;
  approach: 'combat' | 'tactical' | 'evade';
  primarySkill: keyof CrewStats;
  difficulty: number;
  guaranteedEscape?: boolean;
  riskSummary: string;
  rewardSummary: string;
  winNarrative: string;
  failNarrative: string;
  effects: DangerousEventChoiceEffects;
}

export interface ActiveDangerousEvent {
  id: string;
  templateId: string;
  category: DangerousEventCategory;
  source: 'hyperlane' | 'system';
  title: string;
  enemyName: string;
  threatLevel: 'Moderate' | 'Severe' | 'Lethal';
  location: string;
  dayEncountered: number;
  civilizationId?: string;
  civilizationStanding?: string;
  narrative: string;
  choices: DangerousEventChoice[];
  civilizationInvolvement?: CivilizationInvolvementEvent;
}

export interface GameState {
  inJourney: boolean;
  journeyCompleted: boolean;
  miaReason?: MiaReason;
  miaMissions: MiaExpeditionRecord[];
  lastMiaDiscovery?: MiaDiscoveryNotice | null;
  lastCivilizationEvent?: CivilizationInvolvementEvent | null;
  activeSpaceAnomaly?: ActiveSpaceAnomaly | null;
  activeDangerousEvent?: ActiveDangerousEvent | null;
  activeShipboardCrewEvent?: ActiveShipboardCrewEvent | null;
  lastShipboardEventDay?: number;
  rankChangeAlert?: RankChangeAlert | null;
  playerXp: number;
  currentDay: number; // 0 to 1825 (5 years = 1825 days)
  maxJourneyDays: number;
  currentSystemId: string;
  currentPlanetId?: string;
  activeQuadrant?: QuadrantId;
  ship: ShipState;
  crew: CrewMember[];
  maxCrewSlots: number;
  systems: StarSystem[];
  civilizations: Civilization[];
  activeMission?: Mission;
  completedMissions: CompletedMissionRecord[];
  resourceHistory: ResourceHistoryPoint[];
  journal: JournalEntry[];
  eventLog: HudEventEntry[];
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
    crewFatalities?: number;
  };
}

export type EnemyTacticalStatus =
  | 'Shielded'
  | 'Engaged'
  | 'Shields Breached'
  | 'Disrupted'
  | 'Counter-Attacking'
  | 'Critical'
  | 'Neutralized';

export interface MissionStepTacticalFeedback {
  stageIndex: number;
  specialistName: string;
  skillUsed: keyof CrewStats;
  damageDealt: number;
  hullDamageTaken: number;
  shieldMitigated: number;
  stressDelta: number;
  isCriticalStrike: boolean;
  isCriticalBreach: boolean;
  enemyStatusTransition: EnemyTacticalStatus;
  statusEffectApplied: string;
}

export interface MissionStepResult {
  success: boolean;
  roll: number;
  effectiveSkill: number;
  text: string;
  crewDiedName?: string;
  tactical?: MissionStepTacticalFeedback;
}

export type CivilizationTone = 'dramatic' | 'intense' | 'funny' | 'entertaining';

export type CivilizationContextKind = 'mission' | 'encounter' | 'activity';

export interface CivilizationInvolvementEffects {
  alloy?: number;
  dilithium?: number;
  bioSamples?: number;
  dataDisks?: number;
  credits?: number;
  food?: number;
  fuel?: number;
  hull?: number;
  morale?: number;
  stress?: number;
  paragonDelta?: number;
  civParagonDelta?: number;
}

export interface CivilizationInvolvementEvent {
  id: string;
  civilizationId: string;
  civilizationName: string;
  civilizationIcon: string;
  relationship: Civilization['relationship'];
  contextKind: CivilizationContextKind;
  contextTitle: string;
  tone: CivilizationTone;
  headline: string;
  narrative: string;
  outcomeSummary: string;
  effects: CivilizationInvolvementEffects;
  day: number;
}

export type ShipboardEventKind = 'conflict' | 'bonding';

export interface ShipboardEventChoiceEffects {
  morale?: number;
  stress?: number;
  hull?: number;
  fuel?: number;
  food?: number;
  credits?: number;
  alloy?: number;
  dataDisks?: number;
  paragon?: number;
  xpTarget?: 'a' | 'b' | 'both';
  xpAmount?: number;
  statBoost?: {
    target: 'a' | 'b' | 'both';
    skill: keyof CrewStats;
    amount: number;
  };
  clearFatigue?: 'a' | 'b' | 'both';
}

export interface ShipboardEventChoice {
  id: string;
  label: string;
  tone: 'diplomatic' | 'firm' | 'empathetic' | 'playful';
  description: string;
  outcomeSummary: string;
  resolutionText: string;
  effects: ShipboardEventChoiceEffects;
}

export interface ActiveShipboardCrewEvent {
  id: string;
  templateId: string;
  kind: ShipboardEventKind;
  title: string;
  locationDeck: string;
  day: number;
  crewAId: string;
  crewBId: string;
  crewAName: string;
  crewBName: string;
  crewARole: string;
  crewBRole: string;
  narrative: string;
  dialogueA: string;
  dialogueB: string;
  choices: ShipboardEventChoice[];
}

