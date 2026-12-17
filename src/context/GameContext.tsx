import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  GameState, 
  ShipModelOption, 
  CrewMember, 
  Mission, 
  MissionStep, 
  ShipBlock, 
  BlockType,
  PastJourneyMarker,
  JournalEntry,
  CompletedMissionRecord,
  ResourceHistoryPoint,
  ShipUpgradeSystem,
  HudEventCategory,
  HudEventEntry,
  MiaExpeditionRecord,
  MiaReason,
  MiaCrewSnapshot,
  StarSystem,
  Civilization,
  RankChangeAlert,
  QuadrantId,
  MissionStepResult,
  CivilizationInvolvementEvent,
  CivilizationContextKind,
  ShipboardEventChoice,
  ShipboardEventKind
} from '../types/game';
import { 
  SHIP_OPTIONS, 
  INITIAL_CREW_CANDIDATES, 
  INITIAL_CIVILIZATIONS, 
  INITIAL_PAST_JOURNEYS, 
  generateGalaxySystems, 
  generateMissionForSystem, 
  buildDefaultBlocksForShip,
  GALAXY_MAP_NAME,
  GALAXY_MAP_WIDTH,
  GALAXY_MAP_HEIGHT,
  QUADRANT_SYSTEM_COUNT,
  GALAXY_SYSTEM_COUNT,
  getStationMetaForSystemId,
  getPlanetBaseYield,
  getPlanetAvailablePct,
  scaleResourcesByPct,
  regenerateSystemsForNewMission,
  ensureAllQuadrantSystems
} from '../data/defaults';
import {
  getHyperlaneTravelStatus
} from '../utils/hyperlanes';
import {
  QUADRANT_META,
  QUADRANT_GATEWAY_COST,
  DEFAULT_QUADRANT_GATEWAYS,
  normalizeQuadrantGateways,
  canAffordQuadrantGateway,
  getSystemQuadrant,
  getQuadrantUnlockStatus
} from '../utils/quadrants';
import {
  DANGEROUS_EVENT_CHANCE,
  calculateDangerousChoiceSuccessChance,
  generateDangerousEvent,
  getDangerousChoiceBlockReason,
  getLivingCrew
} from '../data/dangerousEvents';
import {
  getNavyRankForXp,
  calculateMissionPlayerXpDelta,
  deriveInitialXpFromHistory,
  getRankUpProudMessage,
  getRankDownEncouragementMessage
} from '../utils/ranks';
import { 
  SHIP_UPGRADE_TRACKS, 
  canAffordUpgrade, 
  getShipUpgradeBonuses 
} from '../data/shipUpgrades';
import {
  RELAY_OUTPOST_COST,
  canAffordRelayOutpost,
  getOutpostBonuses
} from '../data/outposts';
import { soundManager } from '../utils/sound';
import {
  calculateJumpTravelDays,
  calculateJumpFuelBurn,
  calculateOrbitalFuelBurn,
  calculateMissionStepFuelBurn
} from '../utils/fuel';
import {
  MIA_DISCOVERY_CHANCE,
  buildCommissionRosterCandidates,
  getDefaultAvailableShipName,
  getMiaLockedCrewIds,
  getMiaLockedShipNames
} from '../utils/mia';
import {
  JUMP_ANOMALY_CHANCE,
  ORBITAL_ANOMALY_CHANCE,
  generateSpaceAnomalyEvent,
  getAnomalyChoiceBlockReason
} from '../data/spaceAnomalies';
import {
  REST_FOOD_COST,
  INITIAL_FOOD_RATIONS,
  SOL_RESUPPLY_MIN_FOOD,
  getMissionReadinessModifier,
  calculateStepStressGain,
  calculateStressMoraleDrain,
  calculateRestRecovery
} from '../utils/morale';
import {
  enrichCrewMember,
  isCrewFatigueImmune,
  calculateCrewSkillTraitBonus,
  getStepDurationAfterTraits,
  getHullMitigationAfterTraits,
  calculateMissionOutcomePassives,
  getCrewSpecialtyTraits
} from '../utils/crewTraits';
import {
  loadDesktopSaveSnapshot,
  persistDesktopSaveSnapshot,
  triggerHaptic,
  unlockAchievement
} from '../utils/platform';

import { computeStepEnemyCombatOutcome } from '../utils/tacticalCombat';
import {
  rollCivilizationInvolvement,
  applyCivilizationInvolvementToState
} from '../data/civilizationEvents';
import {
  generateShipboardCrewEvent,
  getShipboardChoiceBlockReason
} from '../data/shipboardCrewEvents';

interface GameContextType {
  state: GameState;
  startNewJourney: (shipOption: ShipModelOption, shipName: string, selectedCrew: CrewMember[]) => void;
  travelToSystem: (targetSystemId: string) => { daysSpent: number; success: boolean; message: string };
  travelToPlanet: (planetId: string) => void;
  startMission: (missionId: string) => void;
  dismissMiaDiscovery: () => void;
  dismissCivilizationEvent: () => void;
  triggerShipboardCrewEvent: (options?: { preferredKind?: ShipboardEventKind }) => boolean;
  resolveShipboardCrewEvent: (choiceId: string) => { success: boolean; choice?: ShipboardEventChoice; message: string };
  resolveSpaceAnomaly: (choiceId: string) => { success: boolean; message: string };
  resolveDangerousEvent: (choiceId: string) => { success: boolean; message: string };
  setAwayTeam: (crewIds: string[]) => void;
  executeMissionStep: (stepId: string, assignedCrewId: string) => MissionStepResult;
  completeActiveMission: () => void;
  abandonActiveMission: () => void;
  restCrew: () => { success: boolean; message: string };
  installBlock: (blockIndex: number, type: BlockType) => boolean;
  upgradeBlock: (blockIndex: number) => boolean;
  removeBlock: (blockIndex: number) => boolean;
  repairShip: () => boolean;
  refuelShip: () => boolean;
  refuelAtHomeBase: () => boolean;
  refuelAtStation: () => { success: boolean; message: string };
  dismissRankAlert: () => void;
  upgradeShipSystem: (system: ShipUpgradeSystem) => { success: boolean; message: string };
  buildRelayOutpost: () => { success: boolean; message: string };
  buildQuadrantGateway: (quadrant: QuadrantId) => { success: boolean; message: string };
  transitToQuadrant: (quadrant: QuadrantId) => { success: boolean; message: string };
  salvageDebris: (systemId: string) => void;
  end5YearJourney: (deliberateReturnHome: boolean) => void;
  addJournalEntry: (title: string, location: string, category: JournalEntry['category'], text: string, success?: boolean) => void;
  clearEventLog: () => void;
  updateCustomCrewAvatar: (crewId: string, dataUrl: string) => void;
  updateCrewBiography: (crewId: string, biography: string) => void;
  resetGameToMenu: () => void;
  exportSaveJson: () => string;
  importSaveJson: (rawJson: string) => { success: boolean; message: string };
  soundEnabled: boolean;
  toggleSound: () => void;
}

const LOCAL_STORAGE_KEY = 'ARKUMA_GAME_STATE_V1';

const GameContext = createContext<GameContextType | undefined>(undefined);

const makeHudEvent = (
  day: number,
  category: HudEventCategory,
  title: string,
  detail: string
): HudEventEntry => ({
  id: `ev-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
  day,
  category,
  title,
  detail
});

const prependHudEvents = (existing: HudEventEntry[] | undefined, additions: HudEventEntry[]): HudEventEntry[] => {
  if (additions.length === 0) return existing || [];
  return [...additions, ...(existing || [])].slice(0, 45);
};

const withAppliedCivilizationEvent = (
  nextState: GameState,
  civEvent: CivilizationInvolvementEvent | null | undefined
): GameState => {
  if (!civEvent) return nextState;
  const applied = applyCivilizationInvolvementToState(nextState, civEvent);
  return {
    ...nextState,
    ship: applied.ship,
    earthInventory: applied.earthInventory,
    civilizations: applied.civilizations,
    paragonGlobal: applied.paragonGlobal,
    lastCivilizationEvent: civEvent,
    eventLog: prependHudEvents(nextState.eventLog, [applied.hudEvent]),
    journal: [applied.journalEntry, ...nextState.journal]
  };
};

const maybeRollAndApplyCivilization = (
  nextState: GameState,
  contextKind: CivilizationContextKind,
  contextTitle: string,
  preferredCivilizationId?: string
): GameState => {
  const civEvent = rollCivilizationInvolvement({
    civilizations: nextState.civilizations,
    paragonGlobal: nextState.paragonGlobal,
    contextKind,
    contextTitle,
    day: nextState.currentDay,
    preferredCivilizationId
  });
  return withAppliedCivilizationEvent(nextState, civEvent);
};

const INITIAL_HISTORICAL_MISSIONS: CompletedMissionRecord[] = [
  {
    id: 'hist-mission-1',
    title: 'Sol Orbital Shakedown & Sensor Calibration',
    type: 'Investigation',
    difficulty: 'Easy',
    systemId: 'sys-0',
    systemName: 'Sol (Earth Base)',
    planetName: 'Sol III (Earth)',
    dayCompleted: 0,
    outcome: 'victory',
    summary: 'Pre-launch trial run in Earth orbit. Deep-space telemetry transmitters and antimatter drive manifolds were stress-tested by the senior staff. Flawless execution across all orbital checkpoints.',
    stagesResolved: [
      {
        stageIndex: 1,
        description: 'Passive orbital scanner diagnostics and quantum noise attenuation.',
        skill: 'science',
        passed: true,
        assignedCrewName: 'Dr. Karen Berta',
        rollResult: 22,
        effectiveSkill: 92,
        durationDays: 2
      },
      {
        stageIndex: 2,
        description: 'Main reactor containment lock-down and emergency power reroute drill.',
        skill: 'engineering',
        passed: true,
        assignedCrewName: 'Rog Fennan',
        rollResult: 41,
        effectiveSkill: 94,
        durationDays: 3
      }
    ],
    totalRewards: {
      xp: 60,
      dilithium: 15,
      alloy: 20,
      bioSamples: 5,
      dataDisks: 18,
      credits: 50
    },
    paragonShift: 6,
    deployedCrewNames: ['Dr. Karen Berta', 'Rog Fennan', 'Arturo Weeli', 'Juan-Luis Dink']
  },
  {
    id: 'hist-mission-2',
    title: 'Lunar Outpost Distress Extraction',
    type: 'Search and Rescue',
    difficulty: 'Easy',
    systemId: 'sys-0',
    systemName: 'Sol (Earth Base)',
    planetName: 'Luna Outpost Beta',
    dayCompleted: 0,
    outcome: 'victory',
    summary: 'Simulated search-and-rescue drill to recover a trapped mining survey crew in Luna sub-surface lava tubes. Breached debris walls and provided critical medical triage before evacuation.',
    stagesResolved: [
      {
        stageIndex: 1,
        description: 'Breach pressurized collapse zone using demolition charges.',
        skill: 'security',
        passed: true,
        assignedCrewName: 'Lig Fennan',
        rollResult: 38,
        effectiveSkill: 93,
        durationDays: 1
      },
      {
        stageIndex: 2,
        description: 'Deploy advanced trauma synthesis to stabilize injured surveyors.',
        skill: 'medicine',
        passed: true,
        assignedCrewName: 'Lana Fonial',
        rollResult: 19,
        effectiveSkill: 96,
        durationDays: 2
      }
    ],
    totalRewards: {
      xp: 75,
      dilithium: 10,
      alloy: 25,
      bioSamples: 15,
      dataDisks: 10,
      credits: 40
    },
    paragonShift: 8,
    deployedCrewNames: ['Lig Fennan', 'Lana Fonial', 'Arturo Weeli', 'Juan-Luis Dink']
  }
];

const INITIAL_RESOURCE_HISTORY: ResourceHistoryPoint[] = [
  {
    id: 'rh-init-0',
    day: 0,
    label: 'Day 0',
    event: 'Orbital Shakedown & Commissioning',
    fuel: 100,
    hull: 100,
    morale: 88,
    stress: 10
  }
];

function createResourcePoint(
  day: number,
  event: string,
  fuelCurrent: number,
  hullCurrent: number,
  hullMax: number,
  morale: number,
  fuelMax: number = 100,
  stress?: number
): ResourceHistoryPoint {
  const hullPct = hullMax > 0 ? Math.min(100, Math.max(0, Math.round((hullCurrent / hullMax) * 100))) : 100;
  const fuelPct = fuelMax > 0 ? Math.min(100, Math.max(0, Math.round((fuelCurrent / fuelMax) * 100))) : 100;
  return {
    id: `rh-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    day,
    label: `Day ${day}`,
    event,
    fuel: fuelPct,
    hull: hullPct,
    morale: Math.min(100, Math.max(0, Math.round(morale))),
    stress: typeof stress === 'number' ? Math.min(100, Math.max(0, Math.round(stress))) : undefined
  };
}

function toMiaCrewSnapshot(member: CrewMember): MiaCrewSnapshot {
  return {
    id: member.id,
    name: member.name,
    role: member.role,
    background: member.background,
    stats: { ...member.stats },
    traits: [...member.traits],
    equipment: [...member.equipment],
    level: member.level,
    avatarSeed: member.avatarSeed,
    customAvatarUrl: member.customAvatarUrl
  };
}

function buildMiaLossState(
  prev: GameState,
  params: {
    reason: MiaReason;
    targetDay: number;
    systemId: string;
    systemName: string;
    nextHull: number;
    nextFuel: number;
    nextMorale: number;
    updatedSystems: StarSystem[];
    historyLabel: string;
    extraEvents?: HudEventEntry[];
    extraDistanceDays?: number;
  }
): GameState {
  const {
    reason,
    targetDay,
    systemId,
    systemName,
    nextHull,
    nextFuel,
    nextMorale,
    updatedSystems,
    historyLabel,
    extraEvents = [],
    extraDistanceDays = 0
  } = params;

  const reasonLabel =
    reason === 'fuel_depleted'
      ? 'Fuel Reserves Exhausted'
      : reason === 'crew_lost'
      ? 'All Crew Officers Killed in Action'
      : '5-Year Expedition Limit Exceeded';

  const miaRecord: MiaExpeditionRecord = {
    id: `mia-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    shipName: prev.ship.name,
    shipType: prev.ship.type,
    shipClass: prev.ship.shipClass,
    systemId,
    systemName,
    reason,
    dayLost: targetDay,
    crew: prev.crew.filter(c => !c.isDead).map(toMiaCrewSnapshot),
    found: false
  };

  const marker: PastJourneyMarker = {
    id: `legacy-${Date.now()}`,
    systemId,
    shipName: prev.ship.name,
    outcome: 'lost',
    yearsSurvived: Number((targetDay / 365).toFixed(1)),
    salvaged: false,
    lootDescription: `MIA Distress Signal: ${prev.ship.name} (${reasonLabel} near ${systemName})`
  };

  const systemsWithBeacon = updatedSystems.map(s =>
    s.id === systemId && s.id !== 'sys-0'
      ? {
          ...s,
          visited: true,
          hasDebris: true,
          debrisName: `${prev.ship.name} (MIA)`,
          debrisSalvaged: false
        }
      : s
  );

  const miaEvent = makeHudEvent(
    targetDay,
    'critical',
    reason === 'crew_lost' ? `EXPEDITION LOST: ${prev.ship.name}` : `MISSING IN ACTION: ${prev.ship.name}`,
    `${reasonLabel} near ${systemName} on Day ${targetDay}. Telemetry lost — vessel and crew marked lost.`
  );

  const miaJournal: JournalEntry = {
    id: `journal-mia-${Date.now()}`,
    day: targetDay,
    title: `FINAL LOG — ${prev.ship.name} ${reason === 'crew_lost' ? 'ALL HANDS LOST' : 'MISSING IN ACTION'}`,
    location: systemName,
    category: 'Voyage',
    text: `${reasonLabel}. Contact with ${prev.ship.name} was lost near ${systemName} on Day ${targetDay}.`,
    success: false
  };

  const nextStress = Math.min(100, (prev.ship.stress ?? 10) + 15);
  const historyPoint = createResourcePoint(
    targetDay,
    `MIA: ${historyLabel}`,
    nextFuel,
    nextHull,
    prev.ship.hullMax,
    nextMorale,
    prev.ship.fuelMax,
    nextStress
  );

  return {
    ...prev,
    inJourney: false,
    journeyCompleted: true,
    miaReason: reason,
    miaMissions: reason === 'crew_lost' ? (prev.miaMissions || []) : [miaRecord, ...(prev.miaMissions || [])],
    lastMiaDiscovery: null,
    activeSpaceAnomaly: null,
    activeDangerousEvent: null,
    activeShipboardCrewEvent: null,
    lastCivilizationEvent: null,
    currentDay: targetDay,
    currentSystemId: systemId,
    currentPlanetId: undefined,
    activeMission: undefined,
    ship: {
      ...prev.ship,
      hullCurrent: nextHull,
      fuelCurrent: nextFuel,
      morale: nextMorale,
      stress: nextStress
    },
    systems: systemsWithBeacon,
    pastJourneys: [marker, ...(prev.pastJourneys || [])],
    resourceHistory: [...(prev.resourceHistory || []), historyPoint],
    journal: [miaJournal, ...prev.journal],
    eventLog: prependHudEvents(prev.eventLog, [miaEvent, ...extraEvents]),
    stats: {
      ...prev.stats,
      systemsVisited: systemsWithBeacon.filter(s => s.visited).length,
      totalDistanceTraveledLightDays: prev.stats.totalDistanceTraveledLightDays + extraDistanceDays
    }
  };
}

function calculateInitialState(): GameState {
  // Try loading from localStorage
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.ship && parsed.crew && parsed.systems) {
          if (!parsed.completedMissions || parsed.completedMissions.length === 0) {
            parsed.completedMissions = INITIAL_HISTORICAL_MISSIONS;
          }
          if (typeof parsed.ship.fuelCurrent !== 'number') {
            parsed.ship.fuelCurrent = 100;
          }
          if (typeof parsed.ship.fuelMax !== 'number') {
            parsed.ship.fuelMax = 100;
          }
          if (typeof parsed.ship.morale !== 'number') {
            parsed.ship.morale = 88;
          }
          if (typeof parsed.ship.stress !== 'number') {
            parsed.ship.stress = 10;
          }
          if (!parsed.ship.upgrades) {
            parsed.ship.upgrades = { shieldLevel: 0, engineLevel: 0, sensorLevel: 0 };
          }
          if (typeof parsed.ship.sensorRating !== 'number') {
            parsed.ship.sensorRating = 100 + (parsed.ship.upgrades.sensorLevel || 0) * 20;
          }
          if (!parsed.earthInventory) {
            parsed.earthInventory = {
              dilithium: 50,
              alloy: 80,
              quantumCores: 2,
              bioSamples: 20,
              dataDisks: 35,
              food: INITIAL_FOOD_RATIONS,
              credits: 200,
              outpostsBuilt: 0,
              quadrantGateways: { ...DEFAULT_QUADRANT_GATEWAYS },
              unlockedTech: ['Basic Sub-Warp', 'Deflector Matrix']
            };
          } else {
            if (typeof parsed.earthInventory.food !== 'number') {
              parsed.earthInventory.food = INITIAL_FOOD_RATIONS;
            }
            parsed.earthInventory.quadrantGateways = normalizeQuadrantGateways(
              parsed.earthInventory.quadrantGateways
            );
          }

          const completedSysIds = new Set<string>(
            (parsed.completedMissions || [])
              .filter((cm: CompletedMissionRecord) => cm.outcome !== 'abandoned')
              .map((cm: CompletedMissionRecord) => cm.systemId)
          );

          // Migrate pre-90-system maps cleanly into Alpha Quadrant, then ensure Beta/Charlie/Delta exist
          if (Array.isArray(parsed.systems) && parsed.systems.length < QUADRANT_SYSTEM_COUNT) {
            const expandedSystems = generateGalaxySystems();
            const savedById = new Map<string, StarSystem>(
              parsed.systems.map((sys: StarSystem) => [sys.id, sys])
            );
            parsed.systems = expandedSystems.map(sys => {
              const prevSys = savedById.get(sys.id);
              const meta = getStationMetaForSystemId(sys.id);
              const baseSys = {
                ...sys,
                hasRefuelStation: sys.hasRefuelStation ?? meta.hasRefuelStation,
                stationName: sys.stationName ?? meta.stationName
              };
              if (!prevSys) {
                return baseSys.hasMission && completedSysIds.has(baseSys.id)
                  ? { ...baseSys, visited: true, missionCompleted: true }
                  : baseSys;
              }
              const visitedPlanetsById = new Map<string, boolean>(
                (prevSys.planets || []).map(p => [p.id, Boolean(p.visited)])
              );
              return {
                ...baseSys,
                visited: Boolean(prevSys.visited || (baseSys.hasMission && completedSysIds.has(baseSys.id))),
                missionCompleted: Boolean(prevSys.missionCompleted || (baseSys.hasMission && completedSysIds.has(baseSys.id))),
                hasDebris: prevSys.hasDebris ?? baseSys.hasDebris,
                debrisName: prevSys.debrisName ?? baseSys.debrisName,
                debrisSalvaged: prevSys.debrisSalvaged ?? baseSys.debrisSalvaged,
                planets: baseSys.planets.map(p => {
                  const isVis = visitedPlanetsById.get(p.id) ?? p.visited;
                  const base = getPlanetBaseYield(p);
                  const pct = typeof p.resourceAvailablePct === 'number' ? p.resourceAvailablePct : (isVis ? 0 : 100);
                  return {
                    ...p,
                    visited: isVis,
                    baseResourcesYield: { ...base },
                    resourceAvailablePct: pct,
                    resourcesYield: scaleResourcesByPct(base, pct)
                  };
                })
              };
            });
          } else {
            parsed.systems = parsed.systems.map((sys: StarSystem) => {
              const meta = getStationMetaForSystemId(sys.id);
              return {
                ...sys,
                quadrant: sys.quadrant || getSystemQuadrant(sys.id),
                hasRefuelStation: sys.hasRefuelStation ?? meta.hasRefuelStation,
                stationName: sys.stationName ?? meta.stationName,
                visited: sys.hasMission && completedSysIds.has(sys.id) ? true : sys.visited,
                missionCompleted: sys.hasMission && completedSysIds.has(sys.id) ? true : sys.missionCompleted,
                planets: (sys.planets || []).map(p => {
                  const base = getPlanetBaseYield(p);
                  const pct = getPlanetAvailablePct(p);
                  return {
                    ...p,
                    baseResourcesYield: { ...base },
                    resourceAvailablePct: pct,
                    resourcesYield: scaleResourcesByPct(base, pct)
                  };
                })
              };
            });
          }

          parsed.systems = ensureAllQuadrantSystems(parsed.systems);
          if (!parsed.activeQuadrant) {
            parsed.activeQuadrant = getSystemQuadrant(parsed.currentSystemId || 'sys-0');
          }

          if (!parsed.resourceHistory || parsed.resourceHistory.length === 0) {
            const hullPct = parsed.ship.hullMax > 0
              ? Math.round((parsed.ship.hullCurrent / parsed.ship.hullMax) * 100)
              : 100;
            const fuelPct = parsed.ship.fuelMax > 0
              ? Math.round((parsed.ship.fuelCurrent / parsed.ship.fuelMax) * 100)
              : 100;
            parsed.resourceHistory = [
              {
                id: 'rh-migrated-0',
                day: 0,
                label: 'Day 0',
                event: 'Journey Launch',
                fuel: 100,
                hull: 100,
                morale: 88,
                stress: 10
              },
              ...(parsed.currentDay > 0
                ? [
                    {
                      id: 'rh-migrated-cur',
                      day: parsed.currentDay,
                      label: `Day ${parsed.currentDay}`,
                      event: 'Current Telemetry Checkpoint',
                      fuel: fuelPct,
                      hull: hullPct,
                      morale: parsed.ship.morale,
                      stress: parsed.ship.stress
                    }
                  ]
                : [])
            ];
          }
          if (!parsed.eventLog || !Array.isArray(parsed.eventLog)) {
            parsed.eventLog = [
              makeHudEvent(
                parsed.currentDay || 0,
                'system',
                'Telemetry Feed Online',
                'Monitoring critical hull/fuel alerts, transit hazards, and crew morale.'
              )
            ];
          }
          if (!Array.isArray(parsed.miaMissions)) {
            parsed.miaMissions = [];
          }
          if (parsed.lastMiaDiscovery === undefined) {
            parsed.lastMiaDiscovery = null;
          }
          if (parsed.activeSpaceAnomaly === undefined) {
            parsed.activeSpaceAnomaly = null;
          }
          if (parsed.activeDangerousEvent === undefined) {
            parsed.activeDangerousEvent = null;
          }
          if (parsed.rankChangeAlert === undefined) {
            parsed.rankChangeAlert = null;
          }
          if (parsed.lastCivilizationEvent === undefined) {
            parsed.lastCivilizationEvent = null;
          }
          if (parsed.activeShipboardCrewEvent === undefined) {
            parsed.activeShipboardCrewEvent = null;
          }
          if (typeof parsed.playerXp !== 'number') {
            parsed.playerXp = deriveInitialXpFromHistory(parsed.completedMissions);
          }
          if (Array.isArray(parsed.crew)) {
            parsed.crew = parsed.crew.map((c: CrewMember) => enrichCrewMember(c));
          }
          return parsed;
        }
      } catch {
        // Fallback
      }
    }
  }

  const defaultOption = SHIP_OPTIONS[3]; // Science Medium
  const defaultBlocks = buildDefaultBlocksForShip(defaultOption.type, defaultOption.shipClass, defaultOption.totalBlocks);
  const defaultSystems = generateGalaxySystems();

  return {
    inJourney: false,
    journeyCompleted: false,
    miaReason: undefined,
    miaMissions: [],
    lastMiaDiscovery: null,
    activeSpaceAnomaly: null,
    activeDangerousEvent: null,
    activeShipboardCrewEvent: null,
    lastCivilizationEvent: null,
    rankChangeAlert: null,
    playerXp: 0,
    currentDay: 0,
    maxJourneyDays: 1825, // 5 years = 1825 days
    currentSystemId: 'sys-0', // Sol (Earth Base)
    activeQuadrant: 'alpha',
    ship: {
      name: 'USS Arkuma',
      type: defaultOption.type,
      shipClass: defaultOption.shipClass,
      blocks: defaultBlocks,
      totalBlockSlots: defaultOption.totalBlocks,
      hullMax: defaultOption.hullBonus + 30,
      hullCurrent: defaultOption.hullBonus + 30,
      fuelCurrent: 100,
      fuelMax: 100,
      morale: 88,
      stress: 10,
      power: defaultOption.powerBonus,
      energy: defaultOption.energyBonus,
      sensorRating: 100,
      upgrades: {
        shieldLevel: 0,
        engineLevel: 0,
        sensorLevel: 0
      },
      quartersCount: 2,
      labsCount: 2,
      barracksCount: 0,
      amenitiesCount: 1,
      defensesCount: 0,
      powerCount: 2,
      enginesCount: 1
    },
    crew: INITIAL_CREW_CANDIDATES.slice(0, 6),
    maxCrewSlots: 8,
    systems: defaultSystems,
    civilizations: INITIAL_CIVILIZATIONS,
    completedMissions: INITIAL_HISTORICAL_MISSIONS,
    resourceHistory: INITIAL_RESOURCE_HISTORY,
    journal: [
      {
        id: 'entry-0',
        day: 0,
        title: 'Mission Launch: 5-Year Deep Space Mandate',
        location: 'Sol (Earth Base)',
        category: 'Voyage',
        text: `Arkuma is cleared for deep void exploration. The United Earth Council grants full discretion to explore up to ${GALAXY_SYSTEM_COUNT} star systems across the four quadrants of ${GALAXY_MAP_NAME} (Alpha, Beta, Charlie, and Delta) and evaluate intelligent civilizations. Monitor fuel reserves closely and dock at Sol Base or orbital stations to refuel.`
      }
    ],
    eventLog: [
      makeHudEvent(
        0,
        'system',
        'Expedition Telemetry Active',
        'All decks nominal at Sol Orbital Base. Full deuterium reserves loaded.'
      )
    ],
    earthInventory: {
      dilithium: 50,
      alloy: 80,
      quantumCores: 2,
      bioSamples: 20,
      dataDisks: 35,
      food: INITIAL_FOOD_RATIONS,
      credits: 200,
      outpostsBuilt: 0,
      quadrantGateways: { ...DEFAULT_QUADRANT_GATEWAYS },
      unlockedTech: ['Basic Sub-Warp', 'Deflector Matrix']
    },
    pastJourneys: INITIAL_PAST_JOURNEYS,
    paragonGlobal: 10,
    activeAwayTeamIds: INITIAL_CREW_CANDIDATES.slice(0, 4).map(c => c.id),
    stats: {
      missionsAttempted: 0,
      missionsSucceeded: 0,
      systemsVisited: 1,
      planetsSurveyed: 0,
      debrisSalvaged: 0,
      totalDistanceTraveledLightDays: 0
    }
  };
}

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GameState>(calculateInitialState);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Auto-save to localStorage and Steam Desktop disk/cloud on updates
  useEffect(() => {
    try {
      const serialized = JSON.stringify(state);
      localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
      persistDesktopSaveSnapshot(serialized);
    } catch {
      // quota or private mode
    }
  }, [state]);

  // Hydrate from Steam Desktop disk/cloud save if newer or localStorage empty
  useEffect(() => {
    loadDesktopSaveSnapshot().then((diskRaw) => {
      if (!diskRaw) return;
      try {
        const localRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (!localRaw) {
          const parsed = JSON.parse(diskRaw) as GameState;
          if (parsed && parsed.ship && parsed.systems) {
            setState(parsed);
          }
        }
      } catch {
        // Ignore malformed disk backup
      }
    });
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundManager.enabled = next;
    if (next) soundManager.playClick();
  };

  const addJournalEntry = (title: string, location: string, category: JournalEntry['category'], text: string, success?: boolean) => {
    const newEntry: JournalEntry = {
      id: `entry-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      day: state.currentDay,
      title,
      location,
      category,
      text,
      success
    };
    setState(prev => ({
      ...prev,
      journal: [newEntry, ...prev.journal]
    }));
  };

  const startNewJourney = (shipOption: ShipModelOption, shipName: string, selectedCrew: CrewMember[]) => {
    soundManager.playWarp();
    const blocks = buildDefaultBlocksForShip(shipOption.type, shipOption.shipClass, shipOption.totalBlocks);
    const sourceSystems =
      state.systems && state.systems.length >= QUADRANT_SYSTEM_COUNT
        ? ensureAllQuadrantSystems(state.systems)
        : generateGalaxySystems();
    const persistedSystems = regenerateSystemsForNewMission(sourceSystems);
    const carriedVisitedCount = persistedSystems.filter(s => s.visited).length;
    const carriedSurveyedPlanets = persistedSystems.reduce(
      (sum, s) => sum + s.planets.filter(p => p.visited).length,
      0
    );

    // Defensive check against selecting unfound MIA ship names or crew IDs
    const miaRecords = state.miaMissions || [];
    const lockedShipNames = getMiaLockedShipNames(miaRecords);
    const lockedCrewIds = getMiaLockedCrewIds(miaRecords);

    const requestedShipName = (shipName || 'USS Arkuma').trim();
    const safeShipName = lockedShipNames.has(requestedShipName.toLowerCase())
      ? getDefaultAvailableShipName(miaRecords)
      : requestedShipName;

    const validSelectedCrew = selectedCrew.filter(c => !lockedCrewIds.has(c.id));
    if (validSelectedCrew.length < 6) {
      const pool = buildCommissionRosterCandidates(miaRecords).filter(
        c => !lockedCrewIds.has(c.id) && !validSelectedCrew.some(existing => existing.id === c.id)
      );
      while (validSelectedCrew.length < 6 && pool.length > 0) {
        const next = pool.shift();
        if (next) validSelectedCrew.push(next);
      }
    }

    // Recalculate stats based on ship option & installed blocks
    let hullBonus = shipOption.hullBonus;
    let powerBonus = shipOption.powerBonus;
    let energyBonus = shipOption.energyBonus;
    let quarters = 0;
    let labs = 0;
    let barracks = 0;
    let amenities = 0;
    let defenses = 0;
    let powerCount = 0;
    let engines = 0;

    blocks.forEach(b => {
      if (b.type === 'Defenses') { defenses++; hullBonus += 15; }
      if (b.type === 'Power') { powerCount++; powerBonus += 10; }
      if (b.type === 'Engines') { engines++; energyBonus += 12; }
      if (b.type === 'Quarters') quarters++;
      if (b.type === 'Labs') labs++;
      if (b.type === 'Barracks') barracks++;
      if (b.type === 'Amenities') amenities++;
    });

    const cleanCrew = validSelectedCrew.slice(0, 6).map(c => enrichCrewMember({
      ...c,
      fatiguedSteps: 0,
      xp: 0,
      level: 1,
      isDead: false,
      deathDay: undefined,
      deathCause: undefined
    }));

    // Starting crew 6 members + 2 vacant slots = 8 slots base
    const maxCrewSlots = 6 + 2 + (quarters * 2);

    const initialStress = Math.max(0, 10 - amenities * 2);
    const initialMorale = Math.min(100, 85 + amenities * 4);
    const initialFood = Math.max(INITIAL_FOOD_RATIONS, state.earthInventory.food ?? INITIAL_FOOD_RATIONS);

    const newState: GameState = {
      inJourney: true,
      journeyCompleted: false,
      miaReason: undefined,
      miaMissions: miaRecords,
      lastMiaDiscovery: null,
      activeSpaceAnomaly: null,
      activeDangerousEvent: null,
      activeShipboardCrewEvent: null,
      lastShipboardEventDay: undefined,
      lastCivilizationEvent: null,
      rankChangeAlert: null,
      playerXp: state.playerXp ?? 0,
      currentDay: 0,
      maxJourneyDays: 1825, // 5 years
      currentSystemId: 'sys-0',
      activeQuadrant: 'alpha',
      currentPlanetId: undefined,
      ship: {
        name: safeShipName,
        type: shipOption.type,
        shipClass: shipOption.shipClass,
        blocks,
        totalBlockSlots: shipOption.totalBlocks,
        hullMax: hullBonus,
        hullCurrent: hullBonus,
        fuelCurrent: 100,
        fuelMax: 100,
        morale: initialMorale,
        stress: initialStress,
        power: powerBonus,
        energy: energyBonus,
        sensorRating: shipOption.type === 'Science' ? 115 : 100,
        upgrades: {
          shieldLevel: 0,
          engineLevel: 0,
          sensorLevel: 0
        },
        quartersCount: quarters,
        labsCount: labs,
        barracksCount: barracks,
        amenitiesCount: amenities,
        defensesCount: defenses,
        powerCount: powerCount,
        enginesCount: engines
      },
      crew: cleanCrew,
      maxCrewSlots,
      systems: persistedSystems,
      civilizations: INITIAL_CIVILIZATIONS,
      activeMission: undefined,
      completedMissions: state.completedMissions || [],
      resourceHistory: [
        createResourcePoint(
          0,
          `Departed Sol aboard ${safeShipName}`,
          100,
          hullBonus,
          hullBonus,
          initialMorale,
          100,
          initialStress
        )
      ],
      journal: [
        {
          id: `entry-${Date.now()}`,
          day: 0,
          title: `Departure of ${safeShipName}`,
          location: 'Sol Orbital Shipyard',
          category: 'Voyage',
          text: `Ship commissioned: ${shipOption.shipClass} ${shipOption.type} vessel with ${cleanCrew.length} crew specialists. 5-year journey across ${GALAXY_MAP_NAME} (${GALAXY_SYSTEM_COUNT} systems in 4 quadrants) has commenced!${
            carriedVisitedCount > 1
              ? ` ${carriedVisitedCount} previously charted systems and ${carriedSurveyedPlanets} surveyed worlds remain logged with regenerated surface reserves.`
              : ''
          }`
        }
      ],
      eventLog: [
        makeHudEvent(
          0,
          'system',
          `Departed Sol: ${safeShipName}`,
          `Full fuel reserves loaded, crew morale at ${initialMorale}, and ${initialFood} Food Rations stocked.${
            carriedVisitedCount > 1
              ? ` ${carriedVisitedCount} charted systems carried over with regenerated surface deposits.`
              : ''
          }`
        )
      ],
      earthInventory: {
        ...state.earthInventory,
        food: initialFood,
        quadrantGateways: normalizeQuadrantGateways(state.earthInventory.quadrantGateways)
      },
      pastJourneys: state.pastJourneys,
      paragonGlobal: 0,
      activeAwayTeamIds: cleanCrew.slice(0, 4).map(c => c.id),
      stats: {
        missionsAttempted: 0,
        missionsSucceeded: 0,
        systemsVisited: carriedVisitedCount,
        planetsSurveyed: carriedSurveyedPlanets,
        debrisSalvaged: 0,
        totalDistanceTraveledLightDays: 0
      }
    };

    setState(newState);
    unlockAchievement('ACH_FIRST_VOYAGE');
  };

  const travelToSystem = (targetSystemId: string) => {
    const fromSys = state.systems.find(s => s.id === state.currentSystemId);
    const toSys = state.systems.find(s => s.id === targetSystemId);

    if (!fromSys || !toSys || fromSys.id === toSys.id) {
      return { daysSpent: 0, success: false, message: 'Invalid target destination' };
    }

    const laneCheck = getHyperlaneTravelStatus(fromSys, toSys);
    if (!laneCheck.canTravel) {
      soundManager.playFailure();
      return {
        daysSpent: 0,
        success: false,
        message: laneCheck.reason || `Cannot travel to ${toSys.name}: hyperlane locked or disconnected.`
      };
    }

    const days = calculateJumpTravelDays(fromSys, toSys, state.ship.energy, state.earthInventory.outpostsBuilt);
    const jumpFuelBurn = calculateJumpFuelBurn(days, state.ship.enginesCount, state.ship.upgrades);
    const isReturningHome = targetSystemId === 'sys-0';
    const hasInsufficientFuel = state.ship.fuelCurrent < jumpFuelBurn;
    const nextDay = state.currentDay + days;
    const isTimeExceeded = nextDay > state.maxJourneyDays || (nextDay >= state.maxJourneyDays && !isReturningHome);

    // If attempting jump without enough fuel, reserves exhaust mid-void -> MIA
    if (hasInsufficientFuel) {
      soundManager.playFailure();
      const reason: MiaReason = isTimeExceeded ? 'time_exceeded' : 'fuel_depleted';
      setState(prev =>
        buildMiaLossState(prev, {
          reason,
          targetDay: nextDay,
          systemId: toSys.id,
          systemName: toSys.name,
          nextHull: prev.ship.hullCurrent,
          nextFuel: 0,
          nextMorale: 10,
          updatedSystems: prev.systems,
          historyLabel: `Fuel exhausted en route to ${toSys.name}`,
          extraDistanceDays: days
        })
      );
      return {
        daysSpent: days,
        success: false,
        message: `${state.ship.name} ran out of fuel en route to ${toSys.name} and is now Missing in Action!`
      };
    }

    soundManager.playWarp();

    // Roll harsher deep-space transit hazards on hyperlane crossings
    const bonusesPre = getShipUpgradeBonuses(state.ship.upgrades);
    const shieldMitigation = 1 - bonusesPre.damageMitigationPct / 100;
    let hazardHullDelta = 0;
    let hazardFuelDelta = 0;
    let hazardMoraleDelta = 0;
    let hazardSummary: { title: string; detail: string; isPositive?: boolean } | null = null;

    if (!isReturningHome) {
      const hazardRoll = Math.random();
      const hazardChance = Math.min(0.68, 0.30 + days / 750);
      if (hazardRoll < hazardChance) {
        const typeRoll = Math.random();
        if (typeRoll < 0.30) {
          hazardHullDelta = -Math.max(3, Math.round(14 * shieldMitigation));
          hazardMoraleDelta = -3;
          hazardSummary = {
            title: 'Micrometeoroid Storm Impact',
            detail: `High-velocity debris tore across the hyperlane to ${toSys.name} (${hazardHullDelta} Hull, -3 Morale).`
          };
        } else if (typeRoll < 0.56) {
          hazardFuelDelta = -6;
          hazardMoraleDelta = -4;
          hazardSummary = {
            title: 'Ion Nebula Shear',
            detail: `Violent plasma shear destabilized thrusters (-6 extra Fuel, -4 Morale).`
          };
        } else if (typeRoll < 0.80) {
          hazardHullDelta = -Math.max(3, Math.round(11 * shieldMitigation));
          hazardMoraleDelta = -5;
          hazardSummary = {
            title: 'Subspace Gravity Shear',
            detail: `Gravitational eddy battered all decks (${hazardHullDelta} Hull, -5 Morale).`
          };
        } else {
          hazardFuelDelta = -5;
          hazardHullDelta = -Math.max(2, Math.round(8 * shieldMitigation));
          hazardSummary = {
            title: 'Coronal Solar Flare',
            detail: `Radiation storm overloaded shields and reserves (${hazardHullDelta} Hull, -5 extra Fuel).`
          };
        }
      } else if (hazardRoll > 0.89) {
        hazardMoraleDelta = 3;
        hazardSummary = {
          title: 'Tachyon Slipstream Tailwind',
          detail: `Smooth harmonic crossing lifted crew spirits (+3 Morale).`,
          isPositive: true
        };
      }
    }

    const projectedNextFuel = isReturningHome
      ? state.ship.fuelMax
      : Math.max(0, state.ship.fuelCurrent - jumpFuelBurn + hazardFuelDelta);
    const willBeFuelDepleted = !isReturningHome && projectedNextFuel <= 0;

    // 15% chance of dangerous encounter (Pirates, Hostile/Contested Civilizations, Space Fauna, Space Flora) along hyperlanes
    const rawDanger =
      !isTimeExceeded &&
      !willBeFuelDepleted &&
      !state.activeDangerousEvent &&
      !state.activeSpaceAnomaly &&
      Math.random() < DANGEROUS_EVENT_CHANCE
        ? generateDangerousEvent({
            state,
            source: 'hyperlane',
            location: `${fromSys.name} → ${toSys.name} Hyperlane`,
            day: nextDay
          })
        : null;

    const triggeredDanger = rawDanger
      ? {
          ...rawDanger,
          civilizationInvolvement:
            rollCivilizationInvolvement({
              civilizations: state.civilizations,
              paragonGlobal: state.paragonGlobal,
              contextKind: 'encounter',
              contextTitle: rawDanger.title,
              day: nextDay,
              preferredCivilizationId: rawDanger.civilizationId
            }) ?? undefined
        }
      : null;

    const rawAnomaly =
      !triggeredDanger &&
      !isReturningHome &&
      !isTimeExceeded &&
      !willBeFuelDepleted &&
      !state.activeSpaceAnomaly &&
      Math.random() < JUMP_ANOMALY_CHANCE
        ? generateSpaceAnomalyEvent(toSys.name, nextDay)
        : null;

    const triggeredAnomaly = rawAnomaly
      ? {
          ...rawAnomaly,
          civilizationInvolvement:
            rollCivilizationInvolvement({
              civilizations: state.civilizations,
              paragonGlobal: state.paragonGlobal,
              contextKind: 'encounter',
              contextTitle: rawAnomaly.title,
              day: nextDay
            }) ?? undefined
        }
      : null;

    setState(prev => {
      const updatedSystems = prev.systems.map(s => {
        if (s.id === targetSystemId) {
          return { ...s, visited: true };
        }
        return s;
      });

      const restedCrew = prev.crew.map(c =>
        c.isDead
          ? c
          : {
              ...c,
              fatiguedSteps: 0
            }
      );

      const actualFuelBurn = calculateJumpFuelBurn(days, prev.ship.enginesCount, prev.ship.upgrades);
      const rawNextFuel = isReturningHome
        ? prev.ship.fuelMax
        : Math.max(0, prev.ship.fuelCurrent - actualFuelBurn + hazardFuelDelta);

      const nextHull = Math.max(1, prev.ship.hullCurrent + hazardHullDelta);

      const moraleTravelShift = (isReturningHome
        ? 12
        : prev.ship.amenitiesCount * 2 - Math.floor(days / 130) * 3) + hazardMoraleDelta;
      const nextMorale = Math.min(100, Math.max(10, prev.ship.morale + moraleTravelShift));
      const actualMoraleDelta = nextMorale - prev.ship.morale;

      const stressShift = isReturningHome
        ? -12
        : hazardSummary
        ? (hazardSummary.isPositive ? -3 : 6)
        : 2;
      const nextStress = Math.min(100, Math.max(0, (prev.ship.stress ?? 10) + stressShift));

      const prevFood = prev.earthInventory.food ?? INITIAL_FOOD_RATIONS;
      const nextFood = isReturningHome
        ? Math.max(prevFood, SOL_RESUPPLY_MIN_FOOD)
        : prevFood;
      const foodToppedUp = nextFood - prevFood;

      const newEvents: HudEventEntry[] = [];
      if (hazardSummary) {
        newEvents.push(
          makeHudEvent(
            nextDay,
            hazardSummary.isPositive ? 'morale' : 'hazard',
            hazardSummary.title,
            hazardSummary.detail
          )
        );
      }

      // Check 5-year limit exceeded or fuel depleted
      if (isTimeExceeded || (!isReturningHome && rawNextFuel <= 0)) {
        const lossReason: MiaReason = isTimeExceeded ? 'time_exceeded' : 'fuel_depleted';
        return buildMiaLossState(prev, {
          reason: lossReason,
          targetDay: nextDay,
          systemId: toSys.id,
          systemName: toSys.name,
          nextHull,
          nextFuel: isReturningHome ? prev.ship.fuelCurrent : rawNextFuel,
          nextMorale,
          updatedSystems,
          historyLabel: `Jump to ${toSys.name}`,
          extraEvents: newEvents,
          extraDistanceDays: days
        });
      }

      if (triggeredDanger) {
        newEvents.push(
          makeHudEvent(
            nextDay,
            'critical',
            `Red Alert: ${triggeredDanger.title}`,
            `${triggeredDanger.enemyName} intercepted ${prev.ship.name} along the hyperlane to ${toSys.name}!`
          )
        );
      }

      if (triggeredAnomaly) {
        newEvents.push(
          makeHudEvent(
            nextDay,
            'system',
            `Space Anomaly: ${triggeredAnomaly.title}`,
            `${triggeredAnomaly.classification} encountered en route to ${toSys.name}.`
          )
        );
      }

      const jumpLabel = isReturningHome
        ? `Docked at ${toSys.name} (Refueled)`
        : `Jump to ${toSys.name} (${days}d, -${actualFuelBurn} Fuel)`;

      const historyPoint = createResourcePoint(
        nextDay,
        jumpLabel,
        rawNextFuel,
        nextHull,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax,
        nextStress
      );

      if (actualMoraleDelta !== 0) {
        newEvents.push(
          makeHudEvent(
            nextDay,
            'morale',
            actualMoraleDelta > 0
              ? `Crew Morale Up (+${actualMoraleDelta})`
              : `Crew Morale Dropped (${actualMoraleDelta})`,
            isReturningHome
              ? `Crew spirits rallied upon docking at ${toSys.name} (Morale: ${nextMorale}, Stress: ${nextStress}).`
              : `After ${days}d transit to ${toSys.name}, shipboard morale sits at ${nextMorale}.`
          )
        );
      }
      const nextFuelPct = prev.ship.fuelMax > 0 ? Math.round((rawNextFuel / prev.ship.fuelMax) * 100) : 0;
      const nextHullPct = prev.ship.hullMax > 0 ? Math.round((nextHull / prev.ship.hullMax) * 100) : 0;
      if (nextFuelPct < 20) {
        newEvents.push(
          makeHudEvent(
            nextDay,
            'critical',
            `Critical Fuel Reserve (${Math.round(rawNextFuel)}/${prev.ship.fuelMax})`,
            `Only ${Math.round(rawNextFuel)}/${prev.ship.fuelMax} fuel left. Return to Sol Home Base or synthesize Dilithium!`
          )
        );
      }
      if (nextHullPct < 20) {
        newEvents.push(
          makeHudEvent(
            nextDay,
            'critical',
            `Critical Hull Breach (${nextHull}/${prev.ship.hullMax})`,
            `Hull integrity down to ${nextHull}/${prev.ship.hullMax}. Immediate engineering repairs advised.`
          )
        );
      }
      if (isReturningHome) {
        newEvents.push(
          makeHudEvent(
            nextDay,
            'system',
            `Docked at ${toSys.name}`,
            `Sol Orbital Dock replenished fuel reserves to full capacity${foodToppedUp > 0 ? ` and restocked +${foodToppedUp} Food Rations` : ''}.`
          )
        );
      }

      const arrivedState: GameState = {
        ...prev,
        currentDay: nextDay,
        currentSystemId: targetSystemId,
        currentPlanetId: undefined,
        activeMission: undefined,
        activeDangerousEvent: triggeredDanger ?? prev.activeDangerousEvent,
        activeSpaceAnomaly: triggeredAnomaly ?? prev.activeSpaceAnomaly,
        ship: {
          ...prev.ship,
          hullCurrent: nextHull,
          fuelCurrent: rawNextFuel,
          morale: nextMorale,
          stress: nextStress
        },
        earthInventory: foodToppedUp > 0
          ? { ...prev.earthInventory, food: nextFood }
          : prev.earthInventory,
        crew: restedCrew,
        systems: updatedSystems,
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        eventLog: prependHudEvents(prev.eventLog, newEvents),
        stats: {
          ...prev.stats,
          systemsVisited: prev.systems.filter(s => s.visited || s.id === targetSystemId).length,
          totalDistanceTraveledLightDays: prev.stats.totalDistanceTraveledLightDays + days
        }
      };

      if (!triggeredDanger && !triggeredAnomaly) {
        return maybeRollAndApplyCivilization(
          arrivedState,
          'encounter',
          `Hyperlane Transit to ${toSys.name}`
        );
      }

      return arrivedState;
    });

    if (isTimeExceeded || willBeFuelDepleted) {
      soundManager.playFailure();
      return {
        daysSpent: days,
        success: false,
        message: isTimeExceeded
          ? `${state.ship.name} exceeded the 5-year limit (${nextDay} / 1825d) and went Missing in Action!`
          : `${state.ship.name} exhausted all fuel reserves and went Missing in Action!`
      };
    }

    const lowFuelAdvisory =
      !isReturningHome && projectedNextFuel < state.ship.fuelMax * 0.3
        ? ` Warning: Fuel reserve down to ${Math.round(projectedNextFuel)}/${state.ship.fuelMax} — return to a refueling base soon.`
        : '';

    const dangerJournalSuffix = triggeredDanger
      ? ` RED ALERT on hyperlane: ${triggeredDanger.title} (${triggeredDanger.enemyName}).`
      : '';

    const anomalyJournalSuffix = triggeredAnomaly
      ? ` Rare Space Anomaly detected: ${triggeredAnomaly.title} (${triggeredAnomaly.classification}).`
      : '';

    addJournalEntry(
      `Hyper-Drive Jump to ${toSys.name}`,
      toSys.name,
      'Voyage',
      isReturningHome
        ? `Returned from ${fromSys.name} to ${toSys.name} in ${days} standard days. Orbital docking replenished deuterium fuel tanks and provisioned galley food stores.${dangerJournalSuffix}`
        : `Traveled hyperlane from ${fromSys.name} to ${toSys.name} in ${days} standard days, burning ${jumpFuelBurn} fuel units.${hazardSummary ? ` ${hazardSummary.title}: ${hazardSummary.detail}` : ''}${dangerJournalSuffix}${anomalyJournalSuffix}${lowFuelAdvisory}`
    );

    if (triggeredDanger) {
      soundManager.playFailure();
      return {
        daysSpent: days,
        success: true,
        message: `Red Alert en route to ${toSys.name}: ${triggeredDanger.title}!`
      };
    }

    if (isReturningHome) {
      return {
        daysSpent: days,
        success: true,
        message: `Docked at ${toSys.name} (${days}d). Fuel tanks refilled to full capacity!`
      };
    }

    if (triggeredAnomaly) {
      return {
        daysSpent: days,
        success: true,
        message: `Arrived in ${toSys.name} (${days}d) — Rare Space Anomaly detected: ${triggeredAnomaly.title}!`
      };
    }

    return {
      daysSpent: days,
      success: true,
      message: hazardSummary && !hazardSummary.isPositive
        ? `Arrived in ${toSys.name} (${days}d) — ${hazardSummary.title}!`
        : `Arrived in ${toSys.name} (${days}d, -${jumpFuelBurn} fuel).`
    };
  };

  const travelToPlanet = (planetId: string) => {
    const curSys = state.systems.find(s => s.id === state.currentSystemId);
    if (!curSys) return;

    const planet = curSys.planets.find(p => p.id === planetId);
    if (!planet) return;

    const days = planet.distanceFromStarDays; // 2 to 20 days
    soundManager.playClick();

    const bonuses = getShipUpgradeBonuses(state.ship.upgrades);
    const outpostBonuses = getOutpostBonuses(state.earthInventory.outpostsBuilt);
    const totalSurveyMultiplier = bonuses.surveyYieldMultiplier * (1 + outpostBonuses.miningYieldBonusPct / 100);
    const isFirstSurvey = !planet.visited;
    const availablePct = getPlanetAvailablePct(planet);
    const hasHarvestableResources = availablePct > 0;
    const baseYield = getPlanetBaseYield(planet);
    const scaledYield = scaleResourcesByPct(baseYield, availablePct);
    const harvestedAlloy = hasHarvestableResources ? Math.round(scaledYield.alloy * totalSurveyMultiplier) : 0;
    const harvestedDilithium = hasHarvestableResources ? Math.round(scaledYield.dilithium * totalSurveyMultiplier) : 0;
    const harvestedBio = hasHarvestableResources ? Math.round(scaledYield.bioSamples * totalSurveyMultiplier) : 0;
    const baseFoodYield = planet.type === 'Terrestrial' || planet.type === 'Oceanic' ? 16 : 7;
    const harvestedFood = hasHarvestableResources
      ? Math.max(1, Math.round(baseFoodYield * (availablePct / 100) * totalSurveyMultiplier))
      : 0;

    setState(prev => {
      const updatedSystems = prev.systems.map(s => {
        if (s.id === prev.currentSystemId) {
          return {
            ...s,
            visited: true,
            planets: s.planets.map(p => {
              if (p.id !== planetId) return p;
              const base = getPlanetBaseYield(p);
              return {
                ...p,
                visited: true,
                baseResourcesYield: { ...base },
                resourceAvailablePct: 0,
                resourcesYield: { alloy: 0, dilithium: 0, bioSamples: 0 }
              };
            })
          };
        }
        return s;
      });

      const nextDay = prev.currentDay + days;
      const fuelCost = calculateOrbitalFuelBurn(days);
      const orbitalHazardRoll = Math.random();
      const orbitalShieldMitigation = 1 - bonuses.damageMitigationPct / 100;
      const orbitalHullHit = orbitalHazardRoll < 0.26
        ? Math.max(2, Math.round(7 * orbitalShieldMitigation))
        : 0;
      const nextHull = Math.max(1, prev.ship.hullCurrent - orbitalHullHit);
      const rawNextFuel = Math.max(0, prev.ship.fuelCurrent - fuelCost);

      // Check 5-year limit or fuel exhaustion during orbital transfer
      const exceedsTime = nextDay > prev.maxJourneyDays || (nextDay >= prev.maxJourneyDays && prev.currentSystemId !== 'sys-0');
      if (exceedsTime || rawNextFuel <= 0) {
        return buildMiaLossState(prev, {
          reason: exceedsTime ? 'time_exceeded' : 'fuel_depleted',
          targetDay: nextDay,
          systemId: curSys.id,
          systemName: `${curSys.name} (${planet.name})`,
          nextHull,
          nextFuel: rawNextFuel,
          nextMorale: prev.ship.morale,
          updatedSystems,
          historyLabel: `Orbital transfer to ${planet.name}`
        });
      }

      // 30% chance to locate & involve an MIA ship and crew during planetary survey
      const unfoundMias = hasHarvestableResources ? (prev.miaMissions || []).filter(m => !m.found) : [];
      const foundMia =
        unfoundMias.length > 0 && Math.random() < MIA_DISCOVERY_CHANCE
          ? unfoundMias[Math.floor(Math.random() * unfoundMias.length)]
          : null;

      let nextMiaMissions = prev.miaMissions || [];
      let nextCrew = prev.crew;
      let nextLastMiaDiscovery = prev.lastMiaDiscovery || null;
      let miaAlloyBonus = 0;
      let miaDilithiumBonus = 0;
      let miaDataBonus = 0;
      let miaFuelBonus = 0;
      let miaMoraleBonus = 0;
      let recruitedCrewName: string | undefined;

      const orbitalEvents: HudEventEntry[] = [];
      const extraJournals: JournalEntry[] = [];

      // 15% chance of dangerous encounter in star systems during planetary approach / survey
      const rawSystemDanger =
        !foundMia &&
        !prev.activeDangerousEvent &&
        !prev.activeSpaceAnomaly &&
        !prev.activeMission &&
        Math.random() < DANGEROUS_EVENT_CHANCE
          ? generateDangerousEvent({
              state: prev,
              source: 'system',
              location: `${curSys.name} — ${planet.name}`,
              day: nextDay
            })
          : null;

      const triggeredSystemDanger = rawSystemDanger
        ? {
            ...rawSystemDanger,
            civilizationInvolvement:
              rollCivilizationInvolvement({
                civilizations: prev.civilizations,
                paragonGlobal: prev.paragonGlobal,
                contextKind: 'encounter',
                contextTitle: rawSystemDanger.title,
                day: nextDay,
                preferredCivilizationId: rawSystemDanger.civilizationId
              }) ?? undefined
          }
        : null;

      if (triggeredSystemDanger) {
        orbitalEvents.push(
          makeHudEvent(
            nextDay,
            'critical',
            `Red Alert: ${triggeredSystemDanger.title}`,
            `${triggeredSystemDanger.enemyName} ambushed ${prev.ship.name} in ${curSys.name} near ${planet.name}!`
          )
        );
      }

      const rawOrbitalAnomaly =
        !foundMia &&
        !triggeredSystemDanger &&
        !prev.activeDangerousEvent &&
        !prev.activeSpaceAnomaly &&
        !prev.activeMission &&
        Math.random() < ORBITAL_ANOMALY_CHANCE
          ? generateSpaceAnomalyEvent(`${curSys.name} — ${planet.name}`, nextDay)
          : null;

      const triggeredOrbitalAnomaly = rawOrbitalAnomaly
        ? {
            ...rawOrbitalAnomaly,
            civilizationInvolvement:
              rollCivilizationInvolvement({
                civilizations: prev.civilizations,
                paragonGlobal: prev.paragonGlobal,
                contextKind: 'encounter',
                contextTitle: rawOrbitalAnomaly.title,
                day: nextDay
              }) ?? undefined
          }
        : null;

      if (triggeredOrbitalAnomaly) {
        orbitalEvents.push(
          makeHudEvent(
            nextDay,
            'system',
            `Space Anomaly: ${triggeredOrbitalAnomaly.title}`,
            `${triggeredOrbitalAnomaly.classification} detected during orbital approach to ${planet.name}.`
          )
        );
      }

      if (foundMia) {
        miaAlloyBonus = 25;
        miaDilithiumBonus = 25;
        miaDataBonus = 15;
        miaFuelBonus = 15;
        miaMoraleBonus = 8;

        nextMiaMissions = nextMiaMissions.map(m =>
          m.id === foundMia.id
            ? {
                ...m,
                found: true,
                discoveredDay: nextDay,
                discoveredLocation: `${curSys.name} — ${planet.name}`
              }
            : m
        );

        // If a berth is vacant, welcome a survivor back to active duty
        if (prev.crew.length < prev.maxCrewSlots) {
          const survivor = foundMia.crew.find(sc => !prev.crew.some(active => active.id === sc.id));
          if (survivor) {
            recruitedCrewName = survivor.name;
            nextCrew = [
              ...prev.crew,
              {
                ...survivor,
                xp: Math.max(0, (survivor.level - 1) * 100),
                fatiguedSteps: 0,
                isRecruit: true
              }
            ];
          }
        }

        const rewardsSummary = `+25 Alloy, +25 Dilithium, +15 Data Disks, +15 Fuel, +8 Morale${
          recruitedCrewName ? `, Survivor ${recruitedCrewName} joined roster` : ''
        }`;

        nextLastMiaDiscovery = {
          miaId: foundMia.id,
          shipName: foundMia.shipName,
          shipType: foundMia.shipType,
          shipClass: foundMia.shipClass,
          location: `${curSys.name} — ${planet.name}`,
          reason: foundMia.reason,
          crew: foundMia.crew,
          rewardsSummary,
          recruitedCrewName
        };

        orbitalEvents.push(
          makeHudEvent(
            nextDay,
            'system',
            `MIA Vessel Found: ${foundMia.shipName}`,
            `Survey on ${planet.name} located survivors (${foundMia.crew.slice(0, 3).map(c => c.name).join(', ')}). ${rewardsSummary}.`
          )
        );

        extraJournals.push({
          id: `journal-mia-survey-${Date.now()}`,
          day: nextDay,
          title: `MIA Rescue & Survey Assistance: ${foundMia.shipName}`,
          location: `${curSys.name} — ${planet.name}`,
          category: 'Salvage',
          text: `Planetary sensors on ${planet.name} picked up the missing ${foundMia.shipClass} ${foundMia.shipType} vessel ${foundMia.shipName} (lost Day ${foundMia.dayLost}). Surviving officers (${foundMia.crew.map(c => c.name).join(', ')}) shared deep-surface scan telemetry and salvaged reserves (${rewardsSummary}).`,
          success: true
        });
      }

      const nextFuel = Math.min(prev.ship.fuelMax, rawNextFuel + miaFuelBonus);
      const nextMorale = Math.min(100, prev.ship.morale + (hasHarvestableResources ? 2 : 0) + miaMoraleBonus);
      const moraleDelta = nextMorale - prev.ship.morale;
      const currentStress = prev.ship.stress ?? 10;

      const historyPoint = createResourcePoint(
        nextDay,
        foundMia ? `Survey & MIA Find: ${foundMia.shipName}` : `Orbital Transfer: ${planet.name}`,
        nextFuel,
        nextHull,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax,
        currentStress
      );

      if (orbitalHullHit > 0) {
        orbitalEvents.push(
          makeHudEvent(
            nextDay,
            'hazard',
            `Orbital Debris Impact at ${planet.name}`,
            `Micrometeoroid ring grazed hull during approach (-${orbitalHullHit} Hull).`
          )
        );
      }
      if (moraleDelta > 0) {
        orbitalEvents.push(
          makeHudEvent(
            nextDay,
            'morale',
            `Crew Morale Up (+${moraleDelta})`,
            foundMia
              ? `Locating survivors from ${foundMia.shipName} on ${planet.name} inspired the crew (Morale: ${nextMorale}).`
              : `Survey of ${planet.name} energized science teams (Morale: ${nextMorale}).`
          )
        );
      }
      const nextFuelPct = prev.ship.fuelMax > 0 ? Math.round((nextFuel / prev.ship.fuelMax) * 100) : 0;
      if (nextFuelPct < 20) {
        orbitalEvents.push(
          makeHudEvent(
            nextDay,
            'critical',
            `Critical Fuel Reserve (${Math.round(nextFuel)}/${prev.ship.fuelMax})`,
            `Orbital transfer lowered fuel to ${Math.round(nextFuel)}/${prev.ship.fuelMax}. Return to a refueling station!`
          )
        );
      }

      const baseSurveyJournal: JournalEntry = {
        id: `entry-orbit-${Date.now()}`,
        day: nextDay,
        title: `Orbital Insertion: ${planet.name}`,
        location: planet.name,
        category: 'Voyage',
        text: hasHarvestableResources
          ? `Transferred orbit to ${planet.name} (${planet.type}) in ${days} days. Extracted available surface deposits: +${harvestedAlloy} Alloy, +${harvestedDilithium} Dilithium, +${harvestedBio} Bio-Samples, +${harvestedFood} Food Rations (deposits regenerate partially on future expeditions).`
          : `Transferred orbit to ${planet.name} (${planet.type}) in ${days} days. Surface deposits remain depleted until a future expedition.`
      };

      const totalSurveyedPlanets = updatedSystems.reduce(
        (sum, s) => sum + s.planets.filter(p => p.visited).length,
        0
      );

      const surveyState: GameState = {
        ...prev,
        currentDay: nextDay,
        currentPlanetId: planetId,
        miaMissions: nextMiaMissions,
        lastMiaDiscovery: nextLastMiaDiscovery,
        activeDangerousEvent: triggeredSystemDanger ?? prev.activeDangerousEvent,
        activeSpaceAnomaly: triggeredOrbitalAnomaly ?? prev.activeSpaceAnomaly,
        crew: nextCrew,
        ship: {
          ...prev.ship,
          hullCurrent: nextHull,
          fuelCurrent: nextFuel,
          morale: nextMorale
        },
        earthInventory: hasHarvestableResources
          ? {
              ...prev.earthInventory,
              alloy: prev.earthInventory.alloy + harvestedAlloy + miaAlloyBonus,
              dilithium: prev.earthInventory.dilithium + harvestedDilithium + miaDilithiumBonus,
              bioSamples: prev.earthInventory.bioSamples + harvestedBio,
              dataDisks: prev.earthInventory.dataDisks + miaDataBonus,
              food: (prev.earthInventory.food ?? INITIAL_FOOD_RATIONS) + harvestedFood
            }
          : prev.earthInventory,
        systems: updatedSystems,
        journal: [...extraJournals, baseSurveyJournal, ...prev.journal],
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        eventLog: prependHudEvents(prev.eventLog, orbitalEvents),
        stats: {
          ...prev.stats,
          systemsVisited: updatedSystems.filter(s => s.visited).length,
          planetsSurveyed: totalSurveyedPlanets
        }
      };

      if (!triggeredSystemDanger && !triggeredOrbitalAnomaly) {
        return maybeRollAndApplyCivilization(
          surveyState,
          'activity',
          `Planetary Survey: ${planet.name}`
        );
      }

      return surveyState;
    });
  };

  const dismissMiaDiscovery = () => {
    setState(prev => ({
      ...prev,
      lastMiaDiscovery: null
    }));
  };

  const dismissCivilizationEvent = () => {
    setState(prev => ({
      ...prev,
      lastCivilizationEvent: null
    }));
  };

  const startMission = (missionId: string) => {
    const curSys = state.systems.find(s => s.id === state.currentSystemId);
    if (!curSys) return;

    soundManager.playHail();
    const mission = generateMissionForSystem(curSys.id, curSys.name, 'Medium');
    mission.id = missionId;

    // 30% chance to find & involve an unfound MIA ship & crew in this mission
    const unfoundMias = (state.miaMissions || []).filter(m => !m.found);
    const foundMia =
      unfoundMias.length > 0 && Math.random() < MIA_DISCOVERY_CHANCE
        ? unfoundMias[Math.floor(Math.random() * unfoundMias.length)]
        : null;

    if (foundMia) {
      mission.miaEncounter = {
        miaId: foundMia.id,
        shipName: foundMia.shipName,
        shipType: foundMia.shipType,
        shipClass: foundMia.shipClass,
        reason: foundMia.reason,
        dayLost: foundMia.dayLost,
        systemLostName: foundMia.systemName,
        crew: foundMia.crew,
        skillBonusPct: 12
      };
      mission.synopsis = `${mission.synopsis} Long-range scanners also locked onto the missing ${foundMia.shipName} (${foundMia.crew.slice(0, 2).map(c => c.name).join(' & ')}) — survivors are assisting the away team with tactical support.`;
    }

    const civInvolvement = rollCivilizationInvolvement({
      civilizations: state.civilizations,
      paragonGlobal: state.paragonGlobal,
      contextKind: 'mission',
      contextTitle: mission.title,
      day: state.currentDay
    });

    if (civInvolvement) {
      mission.civilizationInvolvement = civInvolvement;
      mission.synopsis = `${mission.synopsis} Diplomatic intercept: ${civInvolvement.civilizationName} (${civInvolvement.headline}).`;
    }

    const startHudAdditions: HudEventEntry[] = [];
    if (foundMia) {
      startHudAdditions.push(
        makeHudEvent(
          state.currentDay,
          'system',
          `MIA Crew Found: ${foundMia.shipName}`,
          `Survivors (${foundMia.crew.slice(0, 3).map(c => c.name).join(', ')}) joined ${mission.title} with tactical assistance.`
        )
      );
    }
    if (civInvolvement) {
      startHudAdditions.push(
        makeHudEvent(
          state.currentDay,
          'system',
          `Civilization Involvement: ${civInvolvement.civilizationName}`,
          `${civInvolvement.headline} reported in the ${mission.title} operational zone.`
        )
      );
    }

    setState(prev => ({
      ...prev,
      activeMission: mission,
      miaMissions: foundMia
        ? (prev.miaMissions || []).map(m =>
            m.id === foundMia.id
              ? {
                  ...m,
                  found: true,
                  discoveredDay: prev.currentDay,
                  discoveredLocation: `${curSys.name} (${mission.title})`
                }
              : m
          )
        : prev.miaMissions,
      eventLog: startHudAdditions.length > 0
        ? prependHudEvents(prev.eventLog, startHudAdditions)
        : prev.eventLog,
      journal: [
        {
          id: `entry-brief-${Date.now()}`,
          day: prev.currentDay,
          title: foundMia
            ? `Mission Briefing + MIA Contact: ${foundMia.shipName}`
            : `Mission Briefing: ${mission.title}`,
          location: curSys.name,
          category: 'Mission',
          text: foundMia
            ? `Initiated ${mission.type} (${mission.difficulty}). Located missing vessel ${foundMia.shipName} and surviving crew (${foundMia.crew.map(c => c.name).join(', ')}), who are actively assisting away team operations.`
            : `Initiated ${mission.type} (${mission.difficulty}). Deploying tactical away team.`
        },
        ...prev.journal
      ],
      stats: {
        ...prev.stats,
        missionsAttempted: prev.stats.missionsAttempted + 1
      }
    }));
  };

  const setAwayTeam = (crewIds: string[]) => {
    soundManager.playClick();
    setState(prev => ({
      ...prev,
      activeAwayTeamIds: crewIds.slice(0, 4)
    }));
  };

  const executeMissionStep = (stepId: string, assignedCrewId: string) => {
    if (!state.activeMission) {
      return { success: false, roll: 0, effectiveSkill: 0, text: 'No active mission' };
    }

    soundManager.playDiceRoll();

    // Find step in active mission
    let currentStep: MissionStep | null = null;
    state.activeMission.columns.forEach(col => {
      col.nodes.forEach(n => {
        if (n.id === stepId) currentStep = n;
      });
    });

    const crewMember = state.crew.find(c => c.id === assignedCrewId);
    if (!currentStep || !crewMember || crewMember.isDead) {
      return { success: false, roll: 0, effectiveSkill: 0, text: 'Invalid step or living specialist unavailable' };
    }

    const step: MissionStep = currentStep;
    const livingCrew = getLivingCrew(state.crew);

    // Calculate skill check
    const baseSkill = crewMember.stats[step.skillToCheck];
    const awayIds = (state.activeAwayTeamIds && state.activeAwayTeamIds.length > 0
      ? state.activeAwayTeamIds
      : livingCrew.slice(0, 4).map(c => c.id)
    ).filter(id => livingCrew.some(c => c.id === id));
    const awayTeamMembers = livingCrew.filter(c => awayIds.includes(c.id));

    // Specialty trait personal & squad aura bonuses
    const traitBonusResult = calculateCrewSkillTraitBonus(crewMember, step.skillToCheck, awayTeamMembers);
    const traitBonus = traitBonusResult.totalBonus;

    // Ship bonus
    let shipBonus = 0;
    if (state.ship.type === 'Science' && (step.skillToCheck === 'science' || step.skillToCheck === 'engineering')) shipBonus += 6;
    if (state.ship.type === 'Military' && step.skillToCheck === 'security') shipBonus += 6;
    if (state.ship.type === 'Diplomacy' && step.skillToCheck === 'diplomacy') shipBonus += 6;

    // Labs / Barracks bonuses + Sensor Upgrade bonus
    const upgradeBonuses = getShipUpgradeBonuses(state.ship.upgrades);
    if (step.skillToCheck === 'science' || step.skillToCheck === 'medicine') shipBonus += state.ship.labsCount * 2;
    if (step.skillToCheck === 'security') shipBonus += state.ship.barracksCount * 2;
    if (step.skillToCheck === 'science' || step.skillToCheck === 'engineering') {
      shipBonus += upgradeBonuses.sensorSkillCheckBonus;
    } else if (step.skillToCheck === 'diplomacy' && upgradeBonuses.sensorLevel >= 3) {
      shipBonus += Math.round(upgradeBonuses.sensorSkillCheckBonus * 0.5);
    }

    const hasLeaderTrait = isCrewFatigueImmune(crewMember);
    let fatiguePenalty = 0;
    if (!hasLeaderTrait) {
      if (crewMember.fatiguedSteps >= 2) {
        fatiguePenalty = 20;
      } else if (crewMember.fatiguedSteps === 1) {
        fatiguePenalty = 8;
      }
    }

    const miaAssistBonus = state.activeMission.miaEncounter
      ? state.activeMission.miaEncounter.skillBonusPct
      : 0;

    const readinessBonus = getMissionReadinessModifier(
      state.ship.morale,
      state.ship.stress ?? 10
    ).bonusPct;

    const effectiveSkill = Math.min(
      95,
      Math.max(5, baseSkill + traitBonus + shipBonus + miaAssistBonus + readinessBonus - fatiguePenalty)
    );
    
    // Roll 1 to 100
    const roll = Math.floor(Math.random() * 100) + 1;
    const isSuccess = roll <= effectiveSkill;

    if (isSuccess) {
      soundManager.playSuccess();
    } else {
      soundManager.playFailure();
    }

    const stepDuration = getStepDurationAfterTraits(step.durationDays, crewMember);
    const mentorShareRatio = getCrewSpecialtyTraits(crewMember).reduce(
      (maxRatio, t) => Math.max(maxRatio, t.effects.teacherShareRatio || 0),
      0
    );
    const traitHullMitigation = getHullMitigationAfterTraits(crewMember);

    // Higher mission lethality: critical step failures carry real crewmate KIA risk
    let crewFatalityTriggered = false;
    if (!isSuccess && roll >= 88) {
      const baseDeathChance = roll >= 96 ? 0.58 : 0.34;
      const mitigatedDeathChance = Math.max(0.12, baseDeathChance * (1 - traitHullMitigation * 0.55));
      crewFatalityTriggered = Math.random() < mitigatedDeathChance;
    }

    const nextDayPreview = state.currentDay + stepDuration;
    const deathCauseText = crewFatalityTriggered
      ? `Killed in action during ${state.activeMission.title} (${step.skillToCheck.toUpperCase()} failure)`
      : undefined;

    const shieldMitigation = (1 - upgradeBonuses.damageMitigationPct / 100) * (1 - traitHullMitigation);
    const isCriticalBreach = !isSuccess && roll >= 85;
    const rawEnemyStrike = !isSuccess ? (isCriticalBreach ? 22 : 10) : 0;
    const hullDamagePreview = !isSuccess ? Math.max(isCriticalBreach ? 3 : 2, Math.round(rawEnemyStrike * shieldMitigation)) : 0;
    const shieldMitigatedPreview = Math.max(0, rawEnemyStrike - hullDamagePreview);
    const extraFailFuelPreview = !isSuccess ? (isCriticalBreach ? 4 : 2) : 0;
    const stressGainPreview =
      calculateStepStressGain(
        isSuccess,
        state.activeMission.difficulty,
        state.ship.amenitiesCount
      ) + (crewFatalityTriggered ? 14 : !isSuccess ? 4 : 0);

    const tacticalFeedback = computeStepEnemyCombatOutcome({
      mission: state.activeMission,
      stageIndex: step.columnIndex,
      specialist: crewMember,
      skillUsed: step.skillToCheck,
      isSuccess,
      roll,
      effectiveSkill,
      shipPower: state.ship.power,
      hullDamageTaken: hullDamagePreview,
      shieldMitigated: shieldMitigatedPreview,
      stressDelta: stressGainPreview,
      isCriticalBreach
    });

    setState(prev => {
      if (!prev.activeMission) return prev;
      const nextDay = prev.currentDay + stepDuration;

      const xpGainForActive = isSuccess ? step.xpReward : Math.round(step.xpReward * 0.25);
      const mentorShareXp = isSuccess && mentorShareRatio > 0 ? Math.max(2, Math.round(xpGainForActive * mentorShareRatio)) : 0;

      const updatedCrew = prev.crew.map(c => {
        if (c.isDead) return c;
        if (c.id === assignedCrewId) {
          if (crewFatalityTriggered) {
            return {
              ...c,
              isDead: true,
              deathDay: nextDay,
              deathCause: deathCauseText || `KIA during ${prev.activeMission?.title || 'Away Operation'}`
            };
          }
          const nextFatigue = hasLeaderTrait ? 0 : c.fatiguedSteps + 1;
          const newXp = c.xp + xpGainForActive;
          const newLevel = Math.floor(newXp / 100) + 1;
          return {
            ...c,
            xp: newXp,
            level: newLevel,
            fatiguedSteps: nextFatigue
          };
        } else {
          const isAwayTeammate = awayIds.includes(c.id);
          const sharedGain = isAwayTeammate ? mentorShareXp : 0;
          const newXp = c.xp + sharedGain;
          return {
            ...c,
            xp: newXp,
            level: Math.floor(newXp / 100) + 1,
            fatiguedSteps: Math.max(0, c.fatiguedSteps - 1)
          };
        }
      });

      const livingAfter = getLivingCrew(updatedCrew);
      let nextAwayIds = prev.activeAwayTeamIds.filter(id => livingAfter.some(c => c.id === id));
      if (crewFatalityTriggered && nextAwayIds.length < 4) {
        const replacement = livingAfter.find(c => !nextAwayIds.includes(c.id));
        if (replacement) nextAwayIds = [...nextAwayIds, replacement.id];
      }

      // Update active mission column node
      const updatedColumns = prev.activeMission.columns.map(col => {
        if (col.index === step.columnIndex) {
          return {
            ...col,
            nodes: col.nodes.map(n => {
              if (n.id === step.id) {
                return {
                  ...n,
                  chosen: true,
                  assignedCrewId,
                  status: isSuccess ? 'passed' : 'failed',
                  rollResult: roll,
                  effectiveSkill
                } as MissionStep;
              }
              return n;
            })
          };
        }
        return col;
      });

      const nextEarthInventory = { ...prev.earthInventory };
      let fuelBonus = 0;
      if (isSuccess && step.resourceReward) {
        if (step.resourceReward.dilithium) {
          nextEarthInventory.dilithium += step.resourceReward.dilithium;
          fuelBonus += Math.round(step.resourceReward.dilithium * 0.45);
        }
        if (step.resourceReward.alloy) nextEarthInventory.alloy += step.resourceReward.alloy;
        if (step.resourceReward.bioSamples) nextEarthInventory.bioSamples += step.resourceReward.bioSamples;
        if (step.resourceReward.dataDisks) nextEarthInventory.dataDisks += step.resourceReward.dataDisks;
        if (step.resourceReward.credits) nextEarthInventory.credits += step.resourceReward.credits;
      }
      if (isSuccess) {
        nextEarthInventory.food = (nextEarthInventory.food ?? INITIAL_FOOD_RATIONS) + 5;
      }

      // Harsher hull & fuel penalties on mission step failures
      let nextHull = prev.ship.hullCurrent;
      const extraFailFuelLoss = extraFailFuelPreview;
      if (!isSuccess) {
        nextHull = Math.max(1, nextHull - hullDamagePreview);
      }

      const stepFuelBurn = calculateMissionStepFuelBurn(stepDuration) + extraFailFuelLoss;
      const nextFuel = Math.min(prev.ship.fuelMax, Math.max(0, prev.ship.fuelCurrent - stepFuelBurn + fuelBonus));

      // Accumulate crew stress (amplified on failure / crew death)
      const prevStress = prev.ship.stress ?? 10;
      const stressGain = stressGainPreview;
      const nextStress = Math.min(100, prevStress + stressGain);
      const stressMoraleDrain = calculateStressMoraleDrain(nextStress);

      const moraleDelta = (isSuccess
        ? 3 + (prev.ship.amenitiesCount >= 2 ? 2 : 0)
        : crewFatalityTriggered
        ? -18
        : roll >= 85
        ? -12
        : -8) + stressMoraleDrain;
      const nextMorale = Math.min(100, Math.max(10, prev.ship.morale + moraleDelta));

      const stepEvents: HudEventEntry[] = [];
      if (crewFatalityTriggered) {
        stepEvents.push(
          makeHudEvent(
            nextDay,
            'critical',
            `OFFICER KIA: ${crewMember.name}`,
            `${crewMember.name} was killed in action during ${prev.activeMission.title} (${step.skillToCheck.toUpperCase()} failure).`
          )
        );
      }

      const exceedsTime = nextDay > prev.maxJourneyDays || (nextDay >= prev.maxJourneyDays && prev.currentSystemId !== 'sys-0');
      if (exceedsTime || nextFuel <= 0 || livingAfter.length === 0) {
        const curSys = prev.systems.find(s => s.id === prev.currentSystemId);
        const lossReason: MiaReason =
          livingAfter.length === 0 ? 'crew_lost' : exceedsTime ? 'time_exceeded' : 'fuel_depleted';
        return buildMiaLossState(prev, {
          reason: lossReason,
          targetDay: nextDay,
          systemId: prev.currentSystemId,
          systemName: curSys ? curSys.name : prev.activeMission.title,
          nextHull,
          nextFuel,
          nextMorale,
          updatedSystems: prev.systems,
          historyLabel: `Mission Stage: ${prev.activeMission.title}`,
          extraEvents: stepEvents
        });
      }

      const nextParagon = Math.min(100, Math.max(-100, prev.paragonGlobal + (isSuccess ? step.paragonDelta : Math.round(step.paragonDelta * 0.5))));

      const historyPoint = createResourcePoint(
        nextDay,
        crewFatalityTriggered
          ? `KIA: ${crewMember.name} (${prev.activeMission.title})`
          : `Mission Stage: ${crewMember.name} (${isSuccess ? 'Passed' : 'Failed'})`,
        nextFuel,
        nextHull,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax,
        nextStress
      );

      const hullDelta = nextHull - prev.ship.hullCurrent;
      const moraleActualDelta = nextMorale - prev.ship.morale;
      if (hullDelta < 0) {
        const nextHullPct = prev.ship.hullMax > 0 ? Math.round((nextHull / prev.ship.hullMax) * 100) : 0;
        stepEvents.push(
          makeHudEvent(
            nextDay,
            nextHullPct < 20 ? 'critical' : 'hazard',
            nextHullPct < 20 ? `Critical Hull Stress (${nextHull}/${prev.ship.hullMax})` : 'Away Operation Hull Impact',
            `${crewMember.name} encountered heavy resistance (${hullDelta} Hull, -${extraFailFuelLoss} extra Fuel, now ${nextHull}/${prev.ship.hullMax}).`
          )
        );
      }
      if (moraleActualDelta !== 0) {
        stepEvents.push(
          makeHudEvent(
            nextDay,
            'morale',
            moraleActualDelta > 0
              ? `Crew Morale Up (+${moraleActualDelta})`
              : `Crew Morale Dropped (${moraleActualDelta})`,
            `${crewMember.name} ${isSuccess ? 'succeeded in' : 'suffered a setback during'} ${step.skillToCheck} operation (Morale: ${nextMorale}, Stress: ${nextStress}).`
          )
        );
      }
      if (nextStress >= 75) {
        stepEvents.push(
          makeHudEvent(
            nextDay,
            'critical',
            `Crew Burnout Warning (Stress: ${nextStress})`,
            `Elevated mission stress is degrading readiness. Visit Ship Status to Rest the crew with Food Rations.`
          )
        );
      } else if (prevStress < 45 && nextStress >= 45) {
        stepEvents.push(
          makeHudEvent(
            nextDay,
            'morale',
            `High Crew Strain (Stress: ${nextStress})`,
            `Mission stress is eroding readiness. Consider resting the crew on Ship Status.`
          )
        );
      }
      const nextFuelPct = prev.ship.fuelMax > 0 ? Math.round((nextFuel / prev.ship.fuelMax) * 100) : 0;
      if (nextFuelPct < 20) {
        stepEvents.push(
          makeHudEvent(
            nextDay,
            'critical',
            `Critical Fuel Reserve (${Math.round(nextFuel)}/${prev.ship.fuelMax})`,
            `Shuttle & orbital burn left ${Math.round(nextFuel)}/${prev.ship.fuelMax} fuel.`
          )
        );
      }

      return {
        ...prev,
        currentDay: nextDay,
        ship: {
          ...prev.ship,
          hullCurrent: nextHull,
          fuelCurrent: nextFuel,
          morale: nextMorale,
          stress: nextStress
        },
        crew: updatedCrew,
        activeAwayTeamIds: nextAwayIds,
        earthInventory: nextEarthInventory,
        paragonGlobal: nextParagon,
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        eventLog: prependHudEvents(prev.eventLog, stepEvents),
        stats: {
          ...prev.stats,
          crewFatalities: (prev.stats.crewFatalities || 0) + (crewFatalityTriggered ? 1 : 0)
        },
        activeMission: {
          ...prev.activeMission,
          columns: updatedColumns
        }
      };
    });

    const resultNarrative = crewFatalityTriggered
      ? `${step.failedText} TRAGEDY: ${crewMember.name} was killed in action on Day ${nextDayPreview}!`
      : isSuccess
      ? step.passedText
      : step.failedText;
    addJournalEntry(
      crewFatalityTriggered ? `OFFICER KIA: ${crewMember.name}` : `Mission Stage [${crewMember.name}]`,
      state.activeMission.title,
      'Mission',
      `${crewMember.name} performed ${step.skillToCheck.toUpperCase()} operation (${isSuccess ? 'SUCCESS' : 'FAILURE'}). ${resultNarrative}`,
      isSuccess
    );

    return {
      success: isSuccess,
      roll,
      effectiveSkill,
      text: resultNarrative,
      crewDiedName: crewFatalityTriggered ? crewMember.name : undefined,
      tactical: tacticalFeedback
    };
  };

  const completeActiveMission = () => {
    soundManager.playSuccess();
    setState(prev => {
      if (!prev.activeMission) return prev;
      const m = prev.activeMission;
      const curSys = prev.systems.find(s => s.id === m.systemId) || prev.systems[0];

      // Collect resolved stages from all columns
      const resolvedStages: {
        stageIndex: number;
        description: string;
        skill: keyof CrewMember['stats'];
        passed: boolean;
        assignedCrewName: string;
        rollResult?: number;
        effectiveSkill?: number;
        durationDays: number;
      }[] = [];

      let totalXp = 0;
      let totalDilithium = 0;
      let totalAlloy = 0;
      let totalBioSamples = 0;
      let totalDataDisks = 0;
      let totalCredits = 0;
      let totalParagon = 0;
      let passedCount = 0;
      let totalStagesAttempted = 0;
      const deployedNames = new Set<string>();

      m.columns.forEach(col => {
        const chosenNode = col.nodes.find(n => n.chosen || n.status === 'passed' || n.status === 'failed');
        if (chosenNode) {
          totalStagesAttempted++;
          const isPassed = chosenNode.status === 'passed';
          if (isPassed) passedCount++;

          const crew = prev.crew.find(c => c.id === chosenNode.assignedCrewId);
          const crewName = crew ? crew.name : 'Unknown Specialist';
          if (crew) deployedNames.add(crew.name);

          totalXp += isPassed ? chosenNode.xpReward : Math.round(chosenNode.xpReward * 0.3);
          if (isPassed && chosenNode.resourceReward) {
            totalDilithium += chosenNode.resourceReward.dilithium || 0;
            totalAlloy += chosenNode.resourceReward.alloy || 0;
            totalBioSamples += chosenNode.resourceReward.bioSamples || 0;
            totalDataDisks += chosenNode.resourceReward.dataDisks || 0;
            totalCredits += chosenNode.resourceReward.credits || 0;
          }
          totalParagon += isPassed ? chosenNode.paragonDelta : Math.round(chosenNode.paragonDelta * 0.5);

          resolvedStages.push({
            stageIndex: col.index + 1,
            description: chosenNode.description,
            skill: chosenNode.skillToCheck,
            passed: isPassed,
            assignedCrewName: crewName,
            rollResult: chosenNode.rollResult,
            effectiveSkill: chosenNode.effectiveSkill,
            durationDays: chosenNode.durationDays
          });
        }
      });

      const outcome: 'victory' | 'partial' | 'failure' = 
        passedCount === totalStagesAttempted && totalStagesAttempted > 0 
          ? 'victory' 
          : passedCount > 0 
          ? 'partial' 
          : 'failure';

      // Aggregate away-team specialty trait passives for mission completion
      const deployedIds = prev.activeAwayTeamIds && prev.activeAwayTeamIds.length > 0
        ? prev.activeAwayTeamIds
        : prev.crew.slice(0, 4).map(c => c.id);
      const deployedAwayMembers = prev.crew.filter(c => deployedIds.includes(c.id));
      const outcomePassives = calculateMissionOutcomePassives(deployedAwayMembers);

      const yieldRatio = outcomePassives.rewardYieldBonusPct / 100;
      const passiveBonusDilithium = totalDilithium > 0 ? Math.round(totalDilithium * yieldRatio) : 0;
      const passiveBonusAlloy = totalAlloy > 0 ? Math.round(totalAlloy * yieldRatio) : 0;
      const passiveBonusBio = totalBioSamples > 0 ? Math.round(totalBioSamples * yieldRatio) : 0;
      const passiveBonusData = totalDataDisks > 0 ? Math.round(totalDataDisks * yieldRatio) : 0;
      const passiveBonusCredits = totalCredits > 0 ? Math.round(totalCredits * yieldRatio) : 0;

      totalDilithium += passiveBonusDilithium;
      totalAlloy += passiveBonusAlloy;
      totalBioSamples += passiveBonusBio;
      totalDataDisks += passiveBonusData;
      totalCredits += passiveBonusCredits;

      const passiveBonusCrewXp = outcomePassives.xpBonusPct > 0
        ? Math.round(totalXp * (outcomePassives.xpBonusPct / 100))
        : 0;
      totalXp += passiveBonusCrewXp;

      const baseXpDelta = calculateMissionPlayerXpDelta({
        outcome,
        passedCount,
        totalStagesAttempted,
        stageXpSum: totalXp,
        difficulty: m.difficulty
      });
      const xpDelta =
        baseXpDelta > 0 && outcomePassives.xpBonusPct > 0
          ? Math.round(baseXpDelta * (1 + outcomePassives.xpBonusPct / 100))
          : baseXpDelta;
      const prevXp = prev.playerXp ?? 0;
      const nextXp = Math.max(0, prevXp + xpDelta);
      const prevRank = getNavyRankForXp(prevXp);
      const nextRank = getNavyRankForXp(nextXp);
      if (nextRank.isFlagRank) {
        unlockAchievement('ACH_ADMIRAL_RANK');
      }
      let rankAlert: RankChangeAlert | null = null;
      if (nextRank.index !== prevRank.index) {
        const direction: 'up' | 'down' = nextRank.index > prevRank.index ? 'up' : 'down';
        rankAlert = {
          id: `rank-${Date.now()}`,
          direction,
          previousRank: prevRank,
          newRank: nextRank,
          xpDelta,
          totalXp: nextXp,
          missionTitle: m.title,
          message:
            direction === 'up'
              ? getRankUpProudMessage(nextRank.title, m.title)
              : getRankDownEncouragementMessage(nextRank.title, m.title)
        };
      }

      const miaEncounter = m.miaEncounter;
      let miaBonusDilithium = 0;
      let miaBonusAlloy = 0;
      let miaBonusDataDisks = 0;
      let miaBonusMorale = 0;
      let nextCrew = prev.crew.map(c => {
        if (passiveBonusCrewXp > 0 && deployedIds.includes(c.id)) {
          const share = Math.max(1, Math.round(passiveBonusCrewXp / Math.max(1, deployedAwayMembers.length)));
          const updatedXp = c.xp + share;
          return { ...c, xp: updatedXp, level: Math.floor(updatedXp / 100) + 1 };
        }
        return c;
      });
      let rescuedCrewName: string | undefined;

      if (miaEncounter) {
        miaBonusDilithium = 20;
        miaBonusAlloy = 25;
        miaBonusDataDisks = 15;
        miaBonusMorale = 8;
        totalDilithium += miaBonusDilithium;
        totalAlloy += miaBonusAlloy;
        totalDataDisks += miaBonusDataDisks;

        if (prev.crew.length < prev.maxCrewSlots) {
          const survivor = miaEncounter.crew.find(sc => !prev.crew.some(active => active.id === sc.id));
          if (survivor) {
            rescuedCrewName = survivor.name;
            nextCrew = [
              ...nextCrew,
              enrichCrewMember({
                ...survivor,
                xp: Math.max(0, (survivor.level - 1) * 100),
                fatiguedSteps: 0,
                isRecruit: true
              })
            ];
          }
        }
      }

      // Generate automatic descriptive summary
      const leadCrew = Array.from(deployedNames).slice(0, 3).join(', ') || 'Away Team';
      const outcomeLabel = outcome === 'victory' 
        ? 'Decisive operational triumph' 
        : outcome === 'partial' 
        ? 'Tactical success with contested objectives' 
        : 'Severe mission friction';

      const miaSummarySuffix = miaEncounter
        ? ` Found & collaborated with missing vessel ${miaEncounter.shipName} (${miaEncounter.crew.slice(0, 3).map(c => c.name).join(', ')}), recovering bonus salvage${rescuedCrewName ? ` and welcoming survivor ${rescuedCrewName}` : ''}.`
        : '';

      const traitPassiveNotes: string[] = [];
      if (outcomePassives.rewardYieldBonusPct > 0) {
        traitPassiveNotes.push('Squad Salvage Boost');
      }
      if (outcomePassives.xpBonusPct > 0) {
        traitPassiveNotes.push('XP Mastery Bonus');
      }
      if (outcomePassives.stressReductionOnComplete > 0) {
        traitPassiveNotes.push('Debrief Stress Recovery');
      }
      const traitSummarySuffix = traitPassiveNotes.length > 0
        ? ` Away-team specialty passives triggered: ${traitPassiveNotes.join(', ')}.`
        : '';

      const summaryText = `${outcomeLabel} in ${curSys.name}. Officers [${leadCrew}] navigated ${passedCount} of ${totalStagesAttempted} tactical stages, overcoming challenges in ${m.tags.join(', ')}. Secured +${totalXp} Crew XP (${xpDelta >= 0 ? '+' : ''}${xpDelta} Naval Service XP) and key reserves (+${totalDilithium} Dilithium, +${totalAlloy} Alloy, +${totalDataDisks} Data Disks). Paragon alignment shifted by ${totalParagon >= 0 ? '+' + totalParagon : totalParagon}.${traitSummarySuffix}${miaSummarySuffix}`;

      const newRecord = {
        id: `archive-${Date.now()}-${m.id}`,
        title: m.title,
        type: m.type,
        difficulty: m.difficulty,
        systemId: m.systemId,
        systemName: curSys.name,
        planetName: m.planetName,
        dayCompleted: prev.currentDay,
        outcome,
        summary: summaryText,
        stagesResolved: resolvedStages,
        totalRewards: {
          xp: totalXp,
          dilithium: totalDilithium,
          alloy: totalAlloy,
          bioSamples: totalBioSamples,
          dataDisks: totalDataDisks,
          credits: totalCredits
        },
        paragonShift: totalParagon,
        deployedCrewNames: Array.from(deployedNames)
      };

      const missionJournalEntry: JournalEntry = {
        id: `journal-mission-${Date.now()}`,
        day: prev.currentDay,
        title: `Archive: ${m.title} [${outcome.toUpperCase()}]`,
        location: curSys.name,
        category: 'Mission',
        text: summaryText,
        success: outcome === 'victory' || outcome === 'partial'
      };

      // Higher failure outcome penalties (including catastrophic crewmate KIA risk & supply/fuel drain)
      const livingBeforeComplete = getLivingCrew(nextCrew);
      const anyDiedDuringStages = prev.crew.some(c => c.isDead && deployedIds.includes(c.id));
      let failureFatalityName: string | undefined;
      if (outcome === 'failure' && !anyDiedDuringStages && livingBeforeComplete.length > 0 && Math.random() < 0.35) {
        const pool = livingBeforeComplete.filter(c => deployedIds.includes(c.id));
        const candidates = pool.length > 0 ? pool : livingBeforeComplete;
        const victim = candidates[Math.floor(Math.random() * candidates.length)];
        failureFatalityName = victim.name;
        nextCrew = nextCrew.map(c =>
          c.id === victim.id
            ? {
                ...c,
                isDead: true,
                deathDay: prev.currentDay,
                deathCause: `KIA during chaotic extraction from ${m.title}`
              }
            : c
        );
      }

      const livingAfterComplete = getLivingCrew(nextCrew);
      let nextAwayIdsComplete = prev.activeAwayTeamIds.filter(id => livingAfterComplete.some(c => c.id === id));
      if (failureFatalityName && nextAwayIdsComplete.length < 4) {
        const rep = livingAfterComplete.find(c => !nextAwayIdsComplete.includes(c.id));
        if (rep) nextAwayIdsComplete = [...nextAwayIdsComplete, rep.id];
      }

      const failureFuelPenalty = outcome === 'failure' ? 8 : 0;
      const failureCreditPenalty = outcome === 'failure' ? Math.min(prev.earthInventory.credits, 20) : 0;
      const nextFuelAfterComplete = Math.max(0, prev.ship.fuelCurrent - failureFuelPenalty);

      const baseMoraleDelta = outcome === 'victory'
        ? 6
        : outcome === 'partial'
        ? 2
        : outcomePassives.moraleProtectOnFail
        ? -9
        : -16;
      const moraleOutcomeDelta = baseMoraleDelta + miaBonusMorale - (failureFatalityName ? 8 : 0);
      const nextMorale = Math.min(100, Math.max(10, prev.ship.morale + moraleOutcomeDelta));
      const rawStressDelta = outcome === 'failure' ? 14 : 4;
      const missionStressDelta = Math.max(1, rawStressDelta - outcomePassives.stressReductionOnComplete + (failureFatalityName ? 8 : 0));
      const nextStress = Math.min(100, (prev.ship.stress ?? 10) + missionStressDelta);
      const missionFoodYield = outcome === 'victory' || outcome === 'partial' ? 10 : 0;

      const historyPoint = createResourcePoint(
        prev.currentDay,
        `Mission Complete: ${m.title} (${outcome})`,
        nextFuelAfterComplete,
        prev.ship.hullCurrent,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax,
        nextStress
      );

      const updatedSystems = prev.systems.map(s =>
        s.id === m.systemId
          ? { ...s, visited: true, missionCompleted: true }
          : s
      );

      const actualMissionMoraleDelta = nextMorale - prev.ship.morale;
      const completeEvents: HudEventEntry[] = [
        makeHudEvent(
          prev.currentDay,
          outcome === 'failure' ? 'critical' : 'system',
          `Mission ${outcome.toUpperCase()}: ${m.title}`,
          `${curSys.name} operation concluded (${passedCount}/${totalStagesAttempted} stages passed, Naval XP: ${xpDelta >= 0 ? '+' : ''}${xpDelta}).${outcome === 'failure' ? ` Extraction cost -${failureFuelPenalty} Fuel & -${failureCreditPenalty} Credits.` : ''}${traitPassiveNotes.length > 0 ? ` Traits: ${traitPassiveNotes.join(' · ')}.` : ''}${missionFoodYield > 0 ? ` +${missionFoodYield} Food Rations secured.` : ''}${miaEncounter ? ` MIA crew from ${miaEncounter.shipName} assisted!` : ''}`
        )
      ];
      if (failureFatalityName) {
        completeEvents.unshift(
          makeHudEvent(
            prev.currentDay,
            'critical',
            `OFFICER KIA: ${failureFatalityName}`,
            `${failureFatalityName} died covering the emergency shuttle extraction from ${m.title}.`
          )
        );
      }
      if (actualMissionMoraleDelta !== 0) {
        completeEvents.push(
          makeHudEvent(
            prev.currentDay,
            'morale',
            actualMissionMoraleDelta > 0
              ? `Crew Morale Surged (+${actualMissionMoraleDelta})`
              : `Crew Morale Shaken (${actualMissionMoraleDelta})`,
            `Post-mission debrief left morale at ${nextMorale} and stress at ${nextStress}.`
          )
        );
      }

      const extraJournals: JournalEntry[] = [missionJournalEntry];
      if (failureFatalityName) {
        extraJournals.unshift({
          id: `journal-kia-${Date.now()}`,
          day: prev.currentDay,
          title: `Fallen Officer: ${failureFatalityName}`,
          location: curSys.name,
          category: 'Mission',
          text: `During the catastrophic extraction from ${m.title}, ${failureFatalityName} was killed in action protecting the shuttle team.`,
          success: false
        });
      }
      if (rankAlert) {
        completeEvents.unshift(
          makeHudEvent(
            prev.currentDay,
            rankAlert.direction === 'up' ? 'system' : 'critical',
            rankAlert.direction === 'up'
              ? `Promoted to ${rankAlert.newRank.title}!`
              : `Rank Reduced to ${rankAlert.newRank.title}`,
            rankAlert.message
          )
        );
        extraJournals.unshift({
          id: `journal-rank-${Date.now()}`,
          day: prev.currentDay,
          title:
            rankAlert.direction === 'up'
              ? `Admiralty Promotion: ${rankAlert.newRank.title}`
              : `Admiralty Review: Reassigned to ${rankAlert.newRank.title}`,
          location: curSys.name,
          category: 'Voyage',
          text: rankAlert.message,
          success: rankAlert.direction === 'up'
        });
      }

      if (livingAfterComplete.length === 0) {
        return buildMiaLossState(
          { ...prev, crew: nextCrew },
          {
            reason: 'crew_lost',
            targetDay: prev.currentDay,
            systemId: curSys.id,
            systemName: curSys.name,
            nextHull: prev.ship.hullCurrent,
            nextFuel: nextFuelAfterComplete,
            nextMorale,
            updatedSystems,
            historyLabel: `All Crew Lost: ${m.title}`,
            extraEvents: completeEvents
          }
        );
      }

      const completedState: GameState = {
        ...prev,
        activeMission: undefined,
        playerXp: nextXp,
        rankChangeAlert: rankAlert ?? prev.rankChangeAlert,
        crew: nextCrew,
        activeAwayTeamIds: nextAwayIdsComplete,
        systems: updatedSystems,
        earthInventory: {
          ...prev.earthInventory,
          dilithium: prev.earthInventory.dilithium + miaBonusDilithium + passiveBonusDilithium,
          alloy: prev.earthInventory.alloy + miaBonusAlloy + passiveBonusAlloy,
          bioSamples: prev.earthInventory.bioSamples + passiveBonusBio,
          dataDisks: prev.earthInventory.dataDisks + miaBonusDataDisks + passiveBonusData,
          credits: Math.max(0, prev.earthInventory.credits + passiveBonusCredits - failureCreditPenalty),
          food: (prev.earthInventory.food ?? INITIAL_FOOD_RATIONS) + missionFoodYield
        },
        ship: {
          ...prev.ship,
          fuelCurrent: nextFuelAfterComplete,
          morale: nextMorale,
          stress: nextStress
        },
        completedMissions: [newRecord, ...(prev.completedMissions || [])],
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        journal: [...extraJournals, ...prev.journal],
        eventLog: prependHudEvents(prev.eventLog, completeEvents),
        stats: {
          ...prev.stats,
          missionsSucceeded: prev.stats.missionsSucceeded + (outcome === 'victory' || outcome === 'partial' ? 1 : 0),
          crewFatalities: (prev.stats.crewFatalities || 0) + (failureFatalityName ? 1 : 0)
        }
      };

      return withAppliedCivilizationEvent(completedState, m.civilizationInvolvement);
    });
    unlockAchievement('ACH_FIRST_MISSION');
  };

  const abandonActiveMission = () => {
    soundManager.playClick();
    setState(prev => {
      if (!prev.activeMission) return prev;
      const m = prev.activeMission;
      const curSys = prev.systems.find(s => s.id === m.systemId) || prev.systems[0];

      const xpDelta = calculateMissionPlayerXpDelta({
        outcome: 'abandoned',
        passedCount: 0,
        totalStagesAttempted: 0,
        stageXpSum: 0,
        difficulty: m.difficulty
      });
      const prevXp = prev.playerXp ?? 0;
      const nextXp = Math.max(0, prevXp + xpDelta);
      const prevRank = getNavyRankForXp(prevXp);
      const nextRank = getNavyRankForXp(nextXp);
      let rankAlert: RankChangeAlert | null = null;
      if (nextRank.index < prevRank.index) {
        rankAlert = {
          id: `rank-${Date.now()}`,
          direction: 'down',
          previousRank: prevRank,
          newRank: nextRank,
          xpDelta,
          totalXp: nextXp,
          missionTitle: m.title,
          message: getRankDownEncouragementMessage(nextRank.title, m.title)
        };
      }

      const newRecord = {
        id: `archive-${Date.now()}-${m.id}`,
        title: m.title,
        type: m.type,
        difficulty: m.difficulty,
        systemId: m.systemId,
        systemName: curSys.name,
        planetName: m.planetName,
        dayCompleted: prev.currentDay,
        outcome: 'abandoned' as const,
        summary: `Operation aborted by command order in ${curSys.name}. Away team performed tactical extraction to the shuttle before mission objectives could be completed (Naval Service XP: ${xpDelta}).`,
        stagesResolved: [],
        totalRewards: { xp: 0, dilithium: 0, alloy: 0, bioSamples: 0, dataDisks: 0, credits: 0 },
        paragonShift: -2,
        deployedCrewNames: prev.activeAwayTeamIds.map(id => prev.crew.find(c => c.id === id)?.name || 'Specialist')
      };

      const abandonJournal: JournalEntry = {
        id: `journal-abandon-${Date.now()}`,
        day: prev.currentDay,
        title: `Aborted: ${m.title}`,
        location: curSys.name,
        category: 'Mission',
        text: `Command ordered emergency withdrawal from ${m.title}. Tactical mission logged as abandoned (${xpDelta} Naval XP).`,
        success: false
      };

      const nextMorale = Math.max(10, prev.ship.morale - 8);
      const nextStress = Math.min(100, (prev.ship.stress ?? 10) + 6);
      const historyPoint = createResourcePoint(
        prev.currentDay,
        `Mission Aborted: ${m.title}`,
        prev.ship.fuelCurrent,
        prev.ship.hullCurrent,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax,
        nextStress
      );

      const abortMoraleDelta = nextMorale - prev.ship.morale;
      const abortEvents: HudEventEntry[] = [
        makeHudEvent(
          prev.currentDay,
          'critical',
          `Mission Aborted: ${m.title}`,
          `Emergency extraction ordered in ${curSys.name} (Naval XP: ${xpDelta}).`
        )
      ];
      if (abortMoraleDelta !== 0) {
        abortEvents.push(
          makeHudEvent(
            prev.currentDay,
            'morale',
            `Crew Morale Dropped (${abortMoraleDelta})`,
            `Aborted mission dampened shipboard morale to ${nextMorale} (Stress: ${nextStress}).`
          )
        );
      }

      const extraJournals: JournalEntry[] = [abandonJournal];
      if (rankAlert) {
        abortEvents.unshift(
          makeHudEvent(
            prev.currentDay,
            'critical',
            `Rank Reduced to ${rankAlert.newRank.title}`,
            rankAlert.message
          )
        );
        extraJournals.unshift({
          id: `journal-rank-${Date.now()}`,
          day: prev.currentDay,
          title: `Admiralty Review: Reassigned to ${rankAlert.newRank.title}`,
          location: curSys.name,
          category: 'Voyage',
          text: rankAlert.message,
          success: false
        });
      }

      return {
        ...prev,
        activeMission: undefined,
        playerXp: nextXp,
        rankChangeAlert: rankAlert ?? prev.rankChangeAlert,
        ship: {
          ...prev.ship,
          morale: nextMorale,
          stress: nextStress
        },
        completedMissions: [newRecord, ...(prev.completedMissions || [])],
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        journal: [...extraJournals, ...prev.journal],
        eventLog: prependHudEvents(prev.eventLog, abortEvents)
      };
    });
  };

  const installBlock = (blockIndex: number, type: BlockType): boolean => {
    if (blockIndex < 0 || blockIndex >= state.ship.blocks.length) return false;
    soundManager.playClick();

    setState(prev => {
      const updatedBlocks = [...prev.ship.blocks];
      const previousBlock = updatedBlocks[blockIndex];
      updatedBlocks[blockIndex] = {
        id: `block-${Date.now()}-${blockIndex}`,
        type,
        level: 1,
        name: `${type} Facility Module`
      };

      // Recalculate counts
      let quarters = 0, labs = 0, barracks = 0, amenities = 0, defenses = 0, powerCount = 0, engines = 0;
      updatedBlocks.forEach(b => {
        if (b.type === 'Defenses') defenses++;
        if (b.type === 'Power') powerCount++;
        if (b.type === 'Engines') engines++;
        if (b.type === 'Quarters') quarters++;
        if (b.type === 'Labs') labs++;
        if (b.type === 'Barracks') barracks++;
        if (b.type === 'Amenities') amenities++;
      });

      const defenseDelta = (type === 'Defenses' ? 1 : 0) - (previousBlock?.type === 'Defenses' ? 1 : 0);
      const powerDelta = (type === 'Power' ? 1 : 0) - (previousBlock?.type === 'Power' ? 1 : 0);
      const engineDelta = (type === 'Engines' ? 1 : 0) - (previousBlock?.type === 'Engines' ? 1 : 0);

      const nextHullMax = Math.max(40, prev.ship.hullMax + defenseDelta * 18);
      const nextHullCurrent = Math.min(nextHullMax, prev.ship.hullCurrent + Math.max(0, defenseDelta * 18));
      const nextPower = Math.max(50, prev.ship.power + powerDelta * 14);
      const nextEnergy = Math.max(50, prev.ship.energy + engineDelta * 12);
      const nextMorale = type === 'Amenities' ? Math.min(100, prev.ship.morale + 5) : prev.ship.morale;

      const historyPoint = (type === 'Amenities' || type === 'Defenses' || type === 'Engines')
        ? createResourcePoint(
            prev.currentDay,
            `Installed ${type} Module`,
            prev.ship.fuelCurrent,
            nextHullCurrent,
            nextHullMax,
            nextMorale,
            prev.ship.fuelMax
          )
        : null;

      return {
        ...prev,
        ship: {
          ...prev.ship,
          blocks: updatedBlocks,
          quartersCount: quarters,
          labsCount: labs,
          barracksCount: barracks,
          amenitiesCount: amenities,
          defensesCount: defenses,
          powerCount,
          enginesCount: engines,
          hullMax: nextHullMax,
          hullCurrent: nextHullCurrent,
          morale: nextMorale,
          power: nextPower,
          energy: nextEnergy
        },
        resourceHistory: historyPoint ? [...(prev.resourceHistory || []), historyPoint] : prev.resourceHistory
      };
    });
    return true;
  };

  const upgradeBlock = (blockIndex: number): boolean => {
    soundManager.playClick();
    setState(prev => {
      const updatedBlocks = [...prev.ship.blocks];
      const target = updatedBlocks[blockIndex];
      if (!target || target.type === 'Empty') return prev;

      updatedBlocks[blockIndex] = {
        ...target,
        level: target.level + 1,
        name: `${target.type} Facility Mk ${target.level + 1}`
      };

      return {
        ...prev,
        ship: {
          ...prev.ship,
          blocks: updatedBlocks
        }
      };
    });
    return true;
  };

  const removeBlock = (blockIndex: number): boolean => {
    soundManager.playClick();
    setState(prev => {
      const updatedBlocks = [...prev.ship.blocks];
      const removed = updatedBlocks[blockIndex];
      updatedBlocks[blockIndex] = {
        id: `block-empty-${blockIndex}`,
        type: 'Empty',
        level: 0,
        name: `Open Compartment #${blockIndex + 1}`
      };

      let quarters = 0, labs = 0, barracks = 0, amenities = 0, defenses = 0, powerCount = 0, engines = 0;
      updatedBlocks.forEach(b => {
        if (b.type === 'Defenses') defenses++;
        if (b.type === 'Power') powerCount++;
        if (b.type === 'Engines') engines++;
        if (b.type === 'Quarters') quarters++;
        if (b.type === 'Labs') labs++;
        if (b.type === 'Barracks') barracks++;
        if (b.type === 'Amenities') amenities++;
      });

      const defenseDelta = removed?.type === 'Defenses' ? -1 : 0;
      const powerDelta = removed?.type === 'Power' ? -1 : 0;
      const engineDelta = removed?.type === 'Engines' ? -1 : 0;
      const nextHullMax = Math.max(40, prev.ship.hullMax + defenseDelta * 18);

      return {
        ...prev,
        ship: {
          ...prev.ship,
          blocks: updatedBlocks,
          quartersCount: quarters,
          labsCount: labs,
          barracksCount: barracks,
          amenitiesCount: amenities,
          defensesCount: defenses,
          powerCount,
          enginesCount: engines,
          hullMax: nextHullMax,
          hullCurrent: Math.min(nextHullMax, prev.ship.hullCurrent),
          power: Math.max(50, prev.ship.power + powerDelta * 14),
          energy: Math.max(50, prev.ship.energy + engineDelta * 12)
        }
      };
    });
    return true;
  };

  const repairShip = (): boolean => {
    if (state.ship.hullCurrent >= state.ship.hullMax) return false;
    soundManager.playClick();
    setState(prev => {
      const nextMorale = Math.min(100, prev.ship.morale + 3);
      const historyPoint = createResourcePoint(
        prev.currentDay,
        'Hull Repaired to Full Integrity',
        prev.ship.fuelCurrent,
        prev.ship.hullMax,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax
      );
      const repairedState: GameState = {
        ...prev,
        ship: {
          ...prev.ship,
          hullCurrent: prev.ship.hullMax,
          morale: nextMorale
        },
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        eventLog: prependHudEvents(prev.eventLog, [
          makeHudEvent(
            prev.currentDay,
            'system',
            'Hull Repaired to Full Integrity',
            `Engineering sealed all hull breaches (${prev.ship.hullMax}/${prev.ship.hullMax} HP).`
          ),
          ...(nextMorale > prev.ship.morale
            ? [makeHudEvent(prev.currentDay, 'morale', `Crew Morale Up (+${nextMorale - prev.ship.morale})`, `Full hull integrity reassured crew (${nextMorale}).`)]
            : [])
        ])
      };
      return maybeRollAndApplyCivilization(repairedState, 'activity', 'Hull Engineering Repair');
    });
    return true;
  };

  const refuelShip = (): boolean => {
    if (state.ship.fuelCurrent >= state.ship.fuelMax || state.earthInventory.dilithium < 10) return false;
    soundManager.playSuccess();
    setState(prev => {
      const nextFuel = Math.min(prev.ship.fuelMax, prev.ship.fuelCurrent + 30);
      const nextMorale = Math.min(100, prev.ship.morale + 2);
      const historyPoint = createResourcePoint(
        prev.currentDay,
        'Dilithium Fuel Synthesis (+30)',
        nextFuel,
        prev.ship.hullCurrent,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax
      );
      const refueledState: GameState = {
        ...prev,
        ship: {
          ...prev.ship,
          fuelCurrent: nextFuel,
          morale: nextMorale
        },
        earthInventory: {
          ...prev.earthInventory,
          dilithium: prev.earthInventory.dilithium - 10
        },
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        eventLog: prependHudEvents(prev.eventLog, [
          makeHudEvent(
            prev.currentDay,
            'system',
            'Dilithium Fuel Synthesized',
            `Converted 10 Dilithium into +30 Fuel (now ${Math.round(nextFuel)}/${prev.ship.fuelMax}).`
          ),
          ...(nextMorale > prev.ship.morale
            ? [makeHudEvent(prev.currentDay, 'morale', `Crew Morale Up (+${nextMorale - prev.ship.morale})`, `Fuel synthesis eased bridge tension (${nextMorale}).`)]
            : [])
        ])
      };
      return maybeRollAndApplyCivilization(refueledState, 'activity', 'Dilithium Fuel Synthesis');
    });
    return true;
  };

  const refuelAtStation = (): { success: boolean; message: string } => {
    const curSys = state.systems.find(s => s.id === state.currentSystemId);
    const meta = getStationMetaForSystemId(state.currentSystemId);
    const isStation = Boolean(curSys?.hasRefuelStation || meta.hasRefuelStation || state.currentSystemId === 'sys-0');
    if (!curSys || !isStation) {
      return { success: false, message: 'No refueling station in this system.' };
    }

    const stationLabel = curSys.stationName || meta.stationName || `${curSys.name} Refuel Station`;
    const isHomeBase = state.currentSystemId === 'sys-0';
    const prevFood = state.earthInventory.food ?? INITIAL_FOOD_RATIONS;

    if (isHomeBase && state.ship.fuelCurrent >= state.ship.fuelMax && prevFood >= SOL_RESUPPLY_MIN_FOOD) {
      return { success: false, message: 'Fuel tanks and Food Rations are already at full capacity.' };
    }
    if (!isHomeBase && state.ship.fuelCurrent >= state.ship.fuelMax) {
      return { success: false, message: 'Fuel tanks are already at full capacity.' };
    }

    const feePaid = isHomeBase ? 0 : Math.min(15, state.earthInventory.credits);
    soundManager.playSuccess();

    setState(prev => {
      const liveSys = prev.systems.find(s => s.id === prev.currentSystemId);
      const liveMeta = getStationMetaForSystemId(prev.currentSystemId);
      if (!liveSys || (!liveSys.hasRefuelStation && !liveMeta.hasRefuelStation && prev.currentSystemId !== 'sys-0')) {
        return prev;
      }

      const liveHome = prev.currentSystemId === 'sys-0';
      const liveStationLabel = liveSys.stationName || liveMeta.stationName || `${liveSys.name} Refuel Station`;
      const nextFuel = prev.ship.fuelMax;
      const nextMorale = Math.min(100, prev.ship.morale + (liveHome ? 3 : 2));
      const nextStress = Math.max(0, (prev.ship.stress ?? 10) - (liveHome ? 8 : 5));
      const nextFood = liveHome
        ? Math.max(prev.earthInventory.food ?? 0, SOL_RESUPPLY_MIN_FOOD)
        : prev.earthInventory.food ?? INITIAL_FOOD_RATIONS;
      const fee = liveHome ? 0 : Math.min(15, prev.earthInventory.credits);

      const historyPoint = createResourcePoint(
        prev.currentDay,
        `${liveStationLabel} Full Refuel`,
        nextFuel,
        prev.ship.hullCurrent,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax,
        nextStress
      );

      const stationRefuelState: GameState = {
        ...prev,
        ship: {
          ...prev.ship,
          fuelCurrent: nextFuel,
          morale: nextMorale,
          stress: nextStress
        },
        earthInventory: {
          ...prev.earthInventory,
          food: nextFood,
          credits: prev.earthInventory.credits - fee
        },
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        eventLog: prependHudEvents(prev.eventLog, [
          makeHudEvent(
            prev.currentDay,
            'system',
            liveHome
              ? 'Sol Orbital Refuel & Provisioning Complete'
              : `Refueled at ${liveStationLabel}`,
            liveHome
              ? `Fuel reserves restored to ${nextFuel}/${prev.ship.fuelMax} and Food Rations at ${nextFood}.`
              : `Deuterium tanks topped to ${nextFuel}/${prev.ship.fuelMax}${fee > 0 ? ` for ${fee} Credits` : ' via fleet emergency waiver'}.`
          ),
          ...(nextMorale > prev.ship.morale
            ? [makeHudEvent(prev.currentDay, 'morale', `Crew Morale Up (+${nextMorale - prev.ship.morale})`, `Docking at ${liveStationLabel} lifted crew morale to ${nextMorale}.`)]
            : [])
        ])
      };
      return maybeRollAndApplyCivilization(stationRefuelState, 'activity', `Docking at ${liveStationLabel}`);
    });

    return {
      success: true,
      message: isHomeBase
        ? `Fuel tanks and provisions replenished to full capacity at ${stationLabel}!`
        : `Fuel tanks refilled to full capacity at ${stationLabel}${feePaid > 0 ? ` (-${feePaid} Credits)` : ' (Emergency Waiver)'}!`
    };
  };

  const refuelAtHomeBase = (): boolean => {
    return refuelAtStation().success;
  };

  const dismissRankAlert = () => {
    soundManager.playClick();
    setState(prev => ({
      ...prev,
      rankChangeAlert: null
    }));
  };

  const upgradeShipSystem = (system: ShipUpgradeSystem): { success: boolean; message: string } => {
    const track = SHIP_UPGRADE_TRACKS[system];
    const currentUpgrades = state.ship.upgrades || { shieldLevel: 0, engineLevel: 0, sensorLevel: 0 };
    const currentLevel =
      system === 'shield'
        ? currentUpgrades.shieldLevel
        : system === 'engine'
        ? currentUpgrades.engineLevel
        : currentUpgrades.sensorLevel;

    if (currentLevel >= track.maxLevel) {
      return { success: false, message: `${track.title} is already at maximum Mk V specification.` };
    }

    const nextTier = track.tiers[currentLevel];
    if (!nextTier) {
      return { success: false, message: 'Upgrade specification unavailable.' };
    }

    if (!canAffordUpgrade(state.earthInventory, nextTier.cost)) {
      soundManager.playFailure();
      return { success: false, message: `Insufficient resources for ${nextTier.tierName}.` };
    }

    soundManager.playSuccess();

    setState(prev => {
      const prevUpgrades = prev.ship.upgrades || { shieldLevel: 0, engineLevel: 0, sensorLevel: 0 };
      const nextUpgrades = {
        ...prevUpgrades,
        shieldLevel: system === 'shield' ? prevUpgrades.shieldLevel + 1 : prevUpgrades.shieldLevel,
        engineLevel: system === 'engine' ? prevUpgrades.engineLevel + 1 : prevUpgrades.engineLevel,
        sensorLevel: system === 'sensor' ? prevUpgrades.sensorLevel + 1 : prevUpgrades.sensorLevel
      };

      const nextInventory = {
        ...prev.earthInventory,
        alloy: prev.earthInventory.alloy - (nextTier.cost.alloy || 0),
        dilithium: prev.earthInventory.dilithium - (nextTier.cost.dilithium || 0),
        dataDisks: prev.earthInventory.dataDisks - (nextTier.cost.dataDisks || 0),
        bioSamples: prev.earthInventory.bioSamples - (nextTier.cost.bioSamples || 0),
        quantumCores: prev.earthInventory.quantumCores - (nextTier.cost.quantumCores || 0),
        credits: prev.earthInventory.credits - (nextTier.cost.credits || 0),
        unlockedTech: Array.from(new Set([...prev.earthInventory.unlockedTech, nextTier.tierName]))
      };

      let nextHullMax = prev.ship.hullMax;
      let nextHullCurrent = prev.ship.hullCurrent;
      let nextEnergy = prev.ship.energy;
      let nextFuelMax = prev.ship.fuelMax;
      let nextFuelCurrent = prev.ship.fuelCurrent;
      let nextSensorRating = prev.ship.sensorRating ?? 100;

      if (system === 'shield') {
        nextHullMax += 25;
        nextHullCurrent += 25;
      } else if (system === 'engine') {
        nextEnergy += 14;
        nextFuelMax += 10;
        nextFuelCurrent = Math.min(nextFuelMax, nextFuelCurrent + 10);
      } else if (system === 'sensor') {
        nextSensorRating += 20;
      }

      const nextMorale = Math.min(100, prev.ship.morale + 3);
      const historyPoint = createResourcePoint(
        prev.currentDay,
        `Upgraded ${track.title}: ${nextTier.tierName}`,
        nextFuelCurrent,
        nextHullCurrent,
        nextHullMax,
        nextMorale,
        nextFuelMax
      );

      const upgradeLog: JournalEntry = {
        id: `entry-upg-${Date.now()}`,
        day: prev.currentDay,
        title: `Engineering Retrofit: ${nextTier.tierName}`,
        location: prev.systems.find(s => s.id === prev.currentSystemId)?.name || prev.ship.name,
        category: 'Ship Log',
        text: `Installed ${nextTier.tierName} on ${prev.ship.name}. Effects: ${nextTier.statDeltaDescription}.`,
        success: true
      };

      const upgradedState: GameState = {
        ...prev,
        ship: {
          ...prev.ship,
          hullMax: nextHullMax,
          hullCurrent: nextHullCurrent,
          energy: nextEnergy,
          fuelMax: nextFuelMax,
          fuelCurrent: nextFuelCurrent,
          sensorRating: nextSensorRating,
          morale: nextMorale,
          upgrades: nextUpgrades
        },
        earthInventory: nextInventory,
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        journal: [upgradeLog, ...prev.journal],
        eventLog: prependHudEvents(prev.eventLog, [
          makeHudEvent(
            prev.currentDay,
            'system',
            `Upgrade Online: ${nextTier.tierName}`,
            `${track.title} retrofitted (${nextTier.statDeltaDescription}).`
          ),
          ...(nextMorale > prev.ship.morale
            ? [makeHudEvent(prev.currentDay, 'morale', `Crew Morale Up (+${nextMorale - prev.ship.morale})`, `New hardware retrofit boosted crew confidence (${nextMorale}).`)]
            : [])
        ])
      };
      return maybeRollAndApplyCivilization(upgradedState, 'activity', `Ship Retrofit: ${nextTier.tierName}`);
    });

    return {
      success: true,
      message: `Retrofit complete: ${nextTier.tierName} online!`
    };
  };

  const salvageDebris = (systemId: string) => {
    const sys = state.systems.find(s => s.id === systemId);
    if (!sys || !sys.hasDebris || sys.debrisSalvaged) return;

    soundManager.playSuccess();
    setState(prev => {
      const updatedSystems = prev.systems.map(s => {
        if (s.id === systemId) {
          return { ...s, debrisSalvaged: true };
        }
        return s;
      });

      const nextFuel = Math.min(prev.ship.fuelMax, prev.ship.fuelCurrent + 20);
      const nextMorale = Math.min(100, prev.ship.morale + 5);
      const historyPoint = createResourcePoint(
        prev.currentDay,
        `Salvaged ${sys.debrisName || 'Derelict'}`,
        nextFuel,
        prev.ship.hullCurrent,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax
      );

      const salvagedState: GameState = {
        ...prev,
        systems: updatedSystems,
        ship: {
          ...prev.ship,
          fuelCurrent: nextFuel,
          morale: nextMorale
        },
        earthInventory: {
          ...prev.earthInventory,
          dilithium: prev.earthInventory.dilithium + 35,
          alloy: prev.earthInventory.alloy + 40,
          dataDisks: prev.earthInventory.dataDisks + 20,
          quantumCores: prev.earthInventory.quantumCores + 1
        },
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        eventLog: prependHudEvents(prev.eventLog, [
          makeHudEvent(
            prev.currentDay,
            'system',
            `Derelict Salvaged: ${sys.debrisName || sys.name}`,
            `Recovered +20 Fuel, +35 Dilithium, +40 Alloy, and +1 Quantum Core.`
          ),
          ...(nextMorale > prev.ship.morale
            ? [makeHudEvent(prev.currentDay, 'morale', `Crew Morale Up (+${nextMorale - prev.ship.morale})`, `Successful salvage raised crew morale to ${nextMorale}.`)]
            : [])
        ]),
        stats: {
          ...prev.stats,
          debrisSalvaged: prev.stats.debrisSalvaged + 1
        }
      };
      return maybeRollAndApplyCivilization(
        salvagedState,
        'activity',
        `Derelict Salvage: ${sys.debrisName || sys.name}`
      );
    });

    addJournalEntry(
      `Salvaged Derelict: ${sys.debrisName}`,
      sys.name,
      'Salvage',
      `Recovered intact flight recorder and experimental core modules from past expedition wreck. +35 Dilithium, +40 Alloy, +20 Data Disks, +1 Quantum Core.`
    );
  };

  const end5YearJourney = (deliberateReturnHome: boolean) => {
    soundManager.playHail();
    setState(prev => {
      // If deliberateReturnHome and at Earth or choosing to return:
      const outcome = deliberateReturnHome ? 'returned' : 'stranded';
      
      // Create new debris or legacy marker for future journeys
      const newPastMarker: PastJourneyMarker = {
        id: `legacy-${Date.now()}`,
        systemId: prev.currentSystemId,
        shipName: prev.ship.name,
        outcome: outcome,
        yearsSurvived: Math.min(5, Number((prev.currentDay / 365).toFixed(1))),
        salvaged: false,
        lootDescription: `Relic Cache of ${prev.ship.name} (${outcome === 'returned' ? 'Earth Museum Archive' : 'Deep Space Beacon'})`
      };

      return {
        ...prev,
        journeyCompleted: true,
        pastJourneys: [newPastMarker, ...prev.pastJourneys]
      };
    });
    unlockAchievement('ACH_FIVE_YEAR_RETURN');
  };

  const updateCustomCrewAvatar = (crewId: string, dataUrl: string) => {
    setState(prev => ({
      ...prev,
      crew: prev.crew.map(c => c.id === crewId ? { ...c, customAvatarUrl: dataUrl } : c)
    }));
  };

  const updateCrewBiography = (crewId: string, biography: string) => {
    const cleaned = biography.trim();
    if (!cleaned) return;
    setState(prev => ({
      ...prev,
      crew: prev.crew.map(c => (c.id === crewId ? { ...c, biography: cleaned } : c))
    }));
  };

  const triggerShipboardCrewEvent = (options?: { preferredKind?: ShipboardEventKind }): boolean => {
    if (
      !state.inJourney ||
      state.journeyCompleted ||
      state.activeMission ||
      state.activeDangerousEvent ||
      state.activeSpaceAnomaly ||
      state.activeShipboardCrewEvent
    ) {
      return false;
    }

    const previewLiving = getLivingCrew(state.crew);
    if (previewLiving.length < 2) return false;

    soundManager.playHail();

    setState(prev => {
      if (
        !prev.inJourney ||
        prev.journeyCompleted ||
        prev.activeMission ||
        prev.activeDangerousEvent ||
        prev.activeSpaceAnomaly ||
        prev.activeShipboardCrewEvent
      ) {
        return prev;
      }

      const generated = generateShipboardCrewEvent({
        crew: prev.crew,
        shipName: prev.ship.name,
        day: prev.currentDay,
        stress: prev.ship.stress,
        morale: prev.ship.morale,
        preferredKind: options?.preferredKind
      });

      if (!generated) return prev;

      const deckHudEvent = makeHudEvent(
        prev.currentDay,
        generated.kind === 'conflict' ? 'hazard' : 'morale',
        generated.kind === 'conflict'
          ? `Deck Conflict: ${generated.title}`
          : `Crew Bonding: ${generated.title}`,
        `${generated.crewAName} and ${generated.crewBName} in ${generated.locationDeck} await captain mediation.`
      );

      return {
        ...prev,
        activeShipboardCrewEvent: generated,
        eventLog: prependHudEvents(prev.eventLog, [deckHudEvent])
      };
    });

    return true;
  };

  const resolveShipboardCrewEvent = (
    choiceId: string
  ): { success: boolean; choice?: ShipboardEventChoice; message: string } => {
    const activeEvent = state.activeShipboardCrewEvent;
    if (!activeEvent) {
      return { success: false, message: 'No active crew mediation event.' };
    }
    const choice = activeEvent.choices.find(c => c.id === choiceId);
    if (!choice) {
      return { success: false, message: 'Invalid mediation choice.' };
    }
    const blockReason = getShipboardChoiceBlockReason(state, choice);
    if (blockReason) {
      soundManager.playFailure();
      return { success: false, message: blockReason };
    }

    soundManager.playSuccess();
    triggerHaptic(12);

    setState(prev => {
      const liveEvent = prev.activeShipboardCrewEvent;
      if (!liveEvent) return prev;
      const liveChoice = liveEvent.choices.find(c => c.id === choiceId);
      if (!liveChoice || getShipboardChoiceBlockReason(prev, liveChoice)) return prev;

      const e = liveChoice.effects;
      const nextMorale = Math.min(100, Math.max(10, prev.ship.morale + (e.morale || 0)));
      const nextStress = Math.min(100, Math.max(0, (prev.ship.stress ?? 10) + (e.stress || 0)));
      const nextHull = Math.min(prev.ship.hullMax, Math.max(1, prev.ship.hullCurrent + (e.hull || 0)));
      const nextFuel = Math.min(prev.ship.fuelMax, Math.max(1, prev.ship.fuelCurrent + (e.fuel || 0)));
      const nextParagon = Math.min(100, Math.max(-100, prev.paragonGlobal + (e.paragon || 0)));

      const nextInventory = {
        ...prev.earthInventory,
        alloy: Math.max(0, prev.earthInventory.alloy + (e.alloy || 0)),
        credits: Math.max(0, prev.earthInventory.credits + (e.credits || 0)),
        dataDisks: Math.max(0, prev.earthInventory.dataDisks + (e.dataDisks || 0)),
        food: Math.max(0, (prev.earthInventory.food ?? INITIAL_FOOD_RATIONS) + (e.food || 0))
      };

      const matchesTarget = (
        crewId: string,
        target: 'a' | 'b' | 'both' | undefined
      ): boolean => {
        if (!target) return false;
        if (target === 'both') return crewId === liveEvent.crewAId || crewId === liveEvent.crewBId;
        if (target === 'a') return crewId === liveEvent.crewAId;
        return crewId === liveEvent.crewBId;
      };

      const nextCrew = prev.crew.map(member => {
        if (member.isDead) return member;
        let updated = member;

        if (e.xpAmount && matchesTarget(member.id, e.xpTarget)) {
          const nextXp = member.xp + e.xpAmount;
          updated = {
            ...updated,
            xp: nextXp,
            level: Math.floor(nextXp / 100) + 1
          };
        }

        if (e.statBoost && matchesTarget(member.id, e.statBoost.target)) {
          const skill = e.statBoost.skill;
          updated = {
            ...updated,
            stats: {
              ...updated.stats,
              [skill]: Math.min(99, (updated.stats[skill] || 0) + e.statBoost.amount)
            }
          };
        }

        if (matchesTarget(member.id, e.clearFatigue)) {
          updated = {
            ...updated,
            fatiguedSteps: 0
          };
        }

        return updated;
      });

      const historyPoint = createResourcePoint(
        prev.currentDay,
        `Crew Mediation: ${liveEvent.title}`,
        nextFuel,
        nextHull,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax,
        nextStress
      );

      const mediationJournal: JournalEntry = {
        id: `entry-shipboard-${Date.now()}`,
        day: prev.currentDay,
        title: `${liveEvent.kind === 'conflict' ? 'Resolved Conflict' : 'Shipboard Bonding'}: ${liveEvent.title}`,
        location: `${prev.ship.name} — ${liveEvent.locationDeck}`,
        category: 'Ship Log',
        text: `${liveEvent.crewAName} & ${liveEvent.crewBName}: Captain chose "${liveChoice.label}". ${liveChoice.resolutionText} (${liveChoice.outcomeSummary})`,
        success: (e.morale || 0) >= 0
      };

      const mediationHudEvent = makeHudEvent(
        prev.currentDay,
        (e.morale || 0) < 0 ? 'hazard' : 'morale',
        `Mediation Complete: ${liveEvent.title}`,
        `${liveChoice.resolutionText} (${liveChoice.outcomeSummary})`
      );

      return {
        ...prev,
        activeShipboardCrewEvent: null,
        lastShipboardEventDay: prev.currentDay,
        paragonGlobal: nextParagon,
        crew: nextCrew,
        ship: {
          ...prev.ship,
          morale: nextMorale,
          stress: nextStress,
          hullCurrent: nextHull,
          fuelCurrent: nextFuel
        },
        earthInventory: nextInventory,
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        journal: [mediationJournal, ...prev.journal],
        eventLog: prependHudEvents(prev.eventLog, [mediationHudEvent])
      };
    });

    return {
      success: true,
      choice,
      message: choice.resolutionText
    };
  };

  const resetGameToMenu = () => {
    soundManager.playClick();
    setState(prev => ({
      ...prev,
      inJourney: false,
      journeyCompleted: false,
      activeSpaceAnomaly: null,
      activeShipboardCrewEvent: null,
      lastCivilizationEvent: null
    }));
  };

  const resolveSpaceAnomaly = (choiceId: string): { success: boolean; message: string } => {
    const anomaly = state.activeSpaceAnomaly;
    if (!anomaly) {
      return { success: false, message: 'No active space anomaly.' };
    }
    const choice = anomaly.choices.find(c => c.id === choiceId);
    if (!choice) {
      return { success: false, message: 'Invalid anomaly choice.' };
    }
    const blockReason = getAnomalyChoiceBlockReason(state, choice);
    if (blockReason) {
      soundManager.playFailure();
      return { success: false, message: blockReason };
    }

    soundManager.playSuccess();

    setState(prev => {
      const liveAnomaly = prev.activeSpaceAnomaly;
      if (!liveAnomaly) return prev;
      const liveChoice = liveAnomaly.choices.find(c => c.id === choiceId);
      if (!liveChoice || getAnomalyChoiceBlockReason(prev, liveChoice)) return prev;

      const e = liveChoice.effects;
      const nextFuel = Math.min(prev.ship.fuelMax, Math.max(1, prev.ship.fuelCurrent + (e.fuel || 0)));
      const nextHull = Math.min(prev.ship.hullMax, Math.max(1, prev.ship.hullCurrent + (e.hull || 0)));
      const nextMorale = Math.min(100, Math.max(10, prev.ship.morale + (e.morale || 0)));
      const nextDay = Math.min(prev.maxJourneyDays - 1, Math.max(0, prev.currentDay + (e.days || 0)));
      const nextParagon = Math.min(100, Math.max(-100, prev.paragonGlobal + (e.paragon || 0)));

      const nextInventory = {
        ...prev.earthInventory,
        alloy: Math.max(0, prev.earthInventory.alloy + (e.alloy || 0)),
        dilithium: Math.max(0, prev.earthInventory.dilithium + (e.dilithium || 0)),
        bioSamples: Math.max(0, prev.earthInventory.bioSamples + (e.bioSamples || 0)),
        dataDisks: Math.max(0, prev.earthInventory.dataDisks + (e.dataDisks || 0)),
        quantumCores: Math.max(0, prev.earthInventory.quantumCores + (e.quantumCores || 0)),
        food: Math.max(0, (prev.earthInventory.food ?? INITIAL_FOOD_RATIONS) + (e.food || 0)),
        credits: Math.max(0, prev.earthInventory.credits + (e.credits || 0))
      };

      const historyPoint = createResourcePoint(
        nextDay,
        `Anomaly: ${liveAnomaly.title}`,
        nextFuel,
        nextHull,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax,
        prev.ship.stress ?? 10
      );

      const anomalyJournal: JournalEntry = {
        id: `entry-anom-${Date.now()}`,
        day: nextDay,
        title: `Space Anomaly: ${liveAnomaly.title}`,
        location: liveAnomaly.location,
        category: 'Voyage',
        text: `${liveChoice.label} — ${liveChoice.outcomeText} (Cost: ${liveChoice.costSummary} | Yield: ${liveChoice.rewardSummary})`,
        success: true
      };

      const anomalyEvents: HudEventEntry[] = [
        makeHudEvent(
          nextDay,
          (e.hull || 0) < 0 && (e.quantumCores || 0) === 0 && (e.fuel || 0) <= 0 ? 'hazard' : 'system',
          `Anomaly Resolved: ${liveAnomaly.title}`,
          liveChoice.outcomeText
        )
      ];

      const moraleDelta = nextMorale - prev.ship.morale;
      if (moraleDelta !== 0) {
        anomalyEvents.push(
          makeHudEvent(
            nextDay,
            'morale',
            moraleDelta > 0
              ? `Crew Morale Up (+${moraleDelta})`
              : `Crew Morale Dropped (${moraleDelta})`,
            `Encounter near ${liveAnomaly.location} shifted crew morale to ${nextMorale}.`
          )
        );
      }

      const nextFuelPct = prev.ship.fuelMax > 0 ? Math.round((nextFuel / prev.ship.fuelMax) * 100) : 0;
      const nextHullPct = prev.ship.hullMax > 0 ? Math.round((nextHull / prev.ship.hullMax) * 100) : 0;
      if (nextFuelPct < 20) {
        anomalyEvents.push(
          makeHudEvent(
            nextDay,
            'critical',
            `Critical Fuel Reserve (${Math.round(nextFuel)}/${prev.ship.fuelMax})`,
            `Fuel reserves down to ${Math.round(nextFuel)}/${prev.ship.fuelMax}.`
          )
        );
      }
      if (nextHullPct < 20) {
        anomalyEvents.push(
          makeHudEvent(
            nextDay,
            'critical',
            `Critical Hull Breach (${nextHull}/${prev.ship.hullMax})`,
            `Hull integrity at ${nextHull}/${prev.ship.hullMax}. Engineering repairs advised.`
          )
        );
      }

      const resolvedAnomalyState: GameState = {
        ...prev,
        currentDay: nextDay,
        activeSpaceAnomaly: null,
        paragonGlobal: nextParagon,
        ship: {
          ...prev.ship,
          fuelCurrent: nextFuel,
          hullCurrent: nextHull,
          morale: nextMorale
        },
        earthInventory: nextInventory,
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        journal: [anomalyJournal, ...prev.journal],
        eventLog: prependHudEvents(prev.eventLog, anomalyEvents)
      };

      return withAppliedCivilizationEvent(resolvedAnomalyState, liveAnomaly.civilizationInvolvement);
    });

    if (anomaly.templateId.startsWith('odyssey-')) {
      unlockAchievement('ACH_ODYSSEY_SURVIVOR');
    }
    triggerHaptic(15);
    return { success: true, message: choice.outcomeText };
  };

  const resolveDangerousEvent = (choiceId: string): { success: boolean; message: string } => {
    const danger = state.activeDangerousEvent;
    if (!danger) {
      return { success: false, message: 'No active dangerous encounter.' };
    }
    const choice = danger.choices.find(c => c.id === choiceId);
    if (!choice) {
      return { success: false, message: 'Invalid encounter choice.' };
    }
    const blockReason = getDangerousChoiceBlockReason(state, choice);
    if (blockReason) {
      soundManager.playFailure();
      return { success: false, message: blockReason };
    }

    const { chancePct, specialist } = calculateDangerousChoiceSuccessChance(state, choice);
    const roll = Math.floor(Math.random() * 100) + 1;
    const isVictory = Boolean(choice.guaranteedEscape) || roll <= chancePct;

    if (isVictory) {
      soundManager.playSuccess();
    } else {
      soundManager.playFailure();
    }

    const outcomeText = isVictory ? choice.winNarrative : choice.failNarrative;

    setState(prev => {
      const liveDanger = prev.activeDangerousEvent;
      if (!liveDanger) return prev;
      const liveChoice = liveDanger.choices.find(c => c.id === choiceId);
      if (!liveChoice || getDangerousChoiceBlockReason(prev, liveChoice)) return prev;

      const e = liveChoice.effects;
      const upgradeBonuses = getShipUpgradeBonuses(prev.ship.upgrades);
      const shieldMitigation = 1 - upgradeBonuses.damageMitigationPct / 100;

      const nextFuel = Math.max(0, prev.ship.fuelCurrent - (e.fuelCost || 0));
      const hullHit = isVictory ? 0 : Math.max(2, Math.round(e.hullPenaltyOnFail * shieldMitigation));
      const nextHull = Math.max(1, prev.ship.hullCurrent - hullHit);
      const moraleShift = isVictory ? e.moraleDeltaOnWin : e.moraleDeltaOnFail;
      const nextMorale = Math.min(100, Math.max(10, prev.ship.morale + moraleShift));
      const nextStress = Math.min(100, Math.max(0, (prev.ship.stress ?? 10) + e.stressDelta));
      const nextParagon = Math.min(100, Math.max(-100, prev.paragonGlobal + (e.paragonDelta || 0)));

      // Update civilization standing if this was a civilization conflict
      const updatedCivilizations =
        liveDanger.civilizationId && e.civParagonDelta
          ? prev.civilizations.map(c => {
              if (c.id !== liveDanger.civilizationId) return c;
              const nextScore = Math.min(100, Math.max(-100, c.paragonScore + (e.civParagonDelta || 0)));
              const effective = nextParagon + nextScore;
              const nextRel: Civilization['relationship'] =
                effective >= 40
                  ? 'Allied'
                  : effective >= 10
                  ? 'Friendly'
                  : effective >= -10
                  ? 'Neutral'
                  : effective >= -35
                  ? 'Cautious'
                  : 'Hostile';
              return { ...c, paragonScore: nextScore, relationship: nextRel };
            })
          : prev.civilizations;

      // Rewards / costs
      const rewards = isVictory ? e.rewardsOnWin : {};
      const nextInventory = {
        ...prev.earthInventory,
        alloy: Math.max(0, prev.earthInventory.alloy - (e.alloyCost || 0) + (rewards.alloy || 0)),
        dilithium: Math.max(0, prev.earthInventory.dilithium + (rewards.dilithium || 0)),
        bioSamples: Math.max(0, prev.earthInventory.bioSamples + (rewards.bioSamples || 0)),
        dataDisks: Math.max(0, prev.earthInventory.dataDisks + (rewards.dataDisks || 0)),
        credits: Math.max(0, prev.earthInventory.credits - (e.creditsCost || 0) + (rewards.credits || 0)),
        food: Math.max(0, (prev.earthInventory.food ?? INITIAL_FOOD_RATIONS) + (rewards.food || 0))
      };

      // Naval XP & potential promotion on combat win
      const xpGain = rewards.playerXp || 0;
      const prevXp = prev.playerXp ?? 0;
      const nextXp = prevXp + xpGain;
      const prevRank = getNavyRankForXp(prevXp);
      const nextRank = getNavyRankForXp(nextXp);
      let rankAlert: RankChangeAlert | null = null;
      if (nextRank.index > prevRank.index) {
        rankAlert = {
          id: `rank-${Date.now()}`,
          direction: 'up',
          previousRank: prevRank,
          newRank: nextRank,
          xpDelta: xpGain,
          totalXp: nextXp,
          missionTitle: liveDanger.title,
          message: getRankUpProudMessage(nextRank.title, liveDanger.title)
        };
      }

      // Check crew fatality risk on failed engagement
      let nextCrew = prev.crew;
      let killedCrewName: string | undefined;
      const livingBefore = getLivingCrew(prev.crew);
      if (!isVictory && e.crewDeathRiskOnFail > 0 && livingBefore.length > 0) {
        const deathChance = Math.max(0.08, e.crewDeathRiskOnFail * shieldMitigation);
        if (Math.random() < deathChance) {
          const preferredVictim =
            specialist && !specialist.isDead
              ? specialist
              : livingBefore[Math.floor(Math.random() * livingBefore.length)];
          killedCrewName = preferredVictim.name;
          nextCrew = prev.crew.map(c =>
            c.id === preferredVictim.id
              ? {
                  ...c,
                  isDead: true,
                  deathDay: prev.currentDay,
                  deathCause: `KIA during ${liveDanger.title} (${liveDanger.enemyName})`
                }
              : c
          );
        }
      }

      const livingAfter = getLivingCrew(nextCrew);
      let nextAwayIds = prev.activeAwayTeamIds.filter(id => livingAfter.some(c => c.id === id));
      if (killedCrewName && nextAwayIds.length < 4) {
        const rep = livingAfter.find(c => !nextAwayIds.includes(c.id));
        if (rep) nextAwayIds = [...nextAwayIds, rep.id];
      }

      const dangerEvents: HudEventEntry[] = [
        makeHudEvent(
          prev.currentDay,
          isVictory ? 'system' : 'critical',
          `${isVictory ? 'Threat Repelled' : 'Combat Setback'}: ${liveDanger.title}`,
          `${outcomeText}${hullHit > 0 ? ` (-${hullHit} Hull)` : ''}${xpGain > 0 ? ` (+${xpGain} Naval XP)` : ''}`
        )
      ];
      if (killedCrewName) {
        dangerEvents.unshift(
          makeHudEvent(
            prev.currentDay,
            'critical',
            `OFFICER KIA: ${killedCrewName}`,
            `${killedCrewName} was killed during the clash with ${liveDanger.enemyName}!`
          )
        );
      }

      const curSys = prev.systems.find(s => s.id === prev.currentSystemId);

      // Check all crew dead or fuel depleted during evasive burn
      if (livingAfter.length === 0 || (nextFuel <= 0 && prev.currentSystemId !== 'sys-0')) {
        return buildMiaLossState(
          { ...prev, crew: nextCrew, civilizations: updatedCivilizations },
          {
            reason: livingAfter.length === 0 ? 'crew_lost' : 'fuel_depleted',
            targetDay: prev.currentDay,
            systemId: prev.currentSystemId,
            systemName: curSys ? curSys.name : liveDanger.location,
            nextHull,
            nextFuel,
            nextMorale,
            updatedSystems: prev.systems,
            historyLabel: `Combat Loss: ${liveDanger.title}`,
            extraEvents: dangerEvents
          }
        );
      }

      const historyPoint = createResourcePoint(
        prev.currentDay,
        `Encounter: ${liveDanger.title}`,
        nextFuel,
        nextHull,
        prev.ship.hullMax,
        nextMorale,
        prev.ship.fuelMax,
        nextStress
      );

      const dangerJournal: JournalEntry = {
        id: `entry-danger-${Date.now()}`,
        day: prev.currentDay,
        title: `${isVictory ? 'Repelled' : 'Damaged by'}: ${liveDanger.title}`,
        location: liveDanger.location,
        category: 'Voyage',
        text: `${liveChoice.label} — ${outcomeText}${killedCrewName ? ` Officer ${killedCrewName} was killed in action.` : ''}`,
        success: isVictory
      };

      const resolvedDangerState: GameState = {
        ...prev,
        activeDangerousEvent: null,
        playerXp: nextXp,
        rankChangeAlert: rankAlert ?? prev.rankChangeAlert,
        paragonGlobal: nextParagon,
        civilizations: updatedCivilizations,
        crew: nextCrew,
        activeAwayTeamIds: nextAwayIds,
        ship: {
          ...prev.ship,
          fuelCurrent: nextFuel,
          hullCurrent: nextHull,
          morale: nextMorale,
          stress: nextStress
        },
        earthInventory: nextInventory,
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        journal: [dangerJournal, ...prev.journal],
        eventLog: prependHudEvents(prev.eventLog, dangerEvents),
        stats: {
          ...prev.stats,
          crewFatalities: (prev.stats.crewFatalities || 0) + (killedCrewName ? 1 : 0)
        }
      };

      return withAppliedCivilizationEvent(resolvedDangerState, liveDanger.civilizationInvolvement);
    });

    if (danger.category === 'odyssey') {
      unlockAchievement('ACH_ODYSSEY_SURVIVOR');
    }
    triggerHaptic(isVictory ? 12 : [20, 40, 20]);
    return { success: isVictory, message: outcomeText };
  };

  const clearEventLog = () => {
    soundManager.playClick();
    setState(prev => ({
      ...prev,
      eventLog: []
    }));
  };

  const buildRelayOutpost = (): { success: boolean; message: string } => {
    if (!canAffordRelayOutpost(state.earthInventory)) {
      soundManager.playFailure();
      return {
        success: false,
        message: `Insufficient banked minerals for a Relay Station (${RELAY_OUTPOST_COST.alloy} Alloy, ${RELAY_OUTPOST_COST.dilithium} Dilithium, ${RELAY_OUTPOST_COST.quantumCores} Quantum Cores required).`
      };
    }

    soundManager.playSuccess();
    const nextOutpostNumber = (state.earthInventory.outpostsBuilt || 0) + 1;

    setState(prev => {
      if (!canAffordRelayOutpost(prev.earthInventory)) return prev;
      const newCount = (prev.earthInventory.outpostsBuilt || 0) + 1;

      const newJournal: JournalEntry = {
        id: `entry-outpost-${Date.now()}`,
        day: prev.currentDay,
        title: `Deep-Space Relay #${newCount} Commissioned`,
        location: 'Sol Command',
        category: 'Ship Log',
        text: `United Earth Command commissioned Sub-Space Relay Outpost #${newCount} (${RELAY_OUTPOST_COST.alloy} Alloy, ${RELAY_OUTPOST_COST.dilithium} Dilithium, ${RELAY_OUTPOST_COST.quantumCores} Quantum Cores). Active network accelerates hyperlane travel and amplifies planetary survey yields.`,
        success: true
      };

      const relayEvent = makeHudEvent(
        prev.currentDay,
        'system',
        `Relay Station #${newCount} Online`,
        `Sub-space network upgraded — faster hyperlane transits and enriched planetary survey yields.`
      );

      const outpostState: GameState = {
        ...prev,
        earthInventory: {
          ...prev.earthInventory,
          alloy: prev.earthInventory.alloy - RELAY_OUTPOST_COST.alloy,
          dilithium: prev.earthInventory.dilithium - RELAY_OUTPOST_COST.dilithium,
          quantumCores: prev.earthInventory.quantumCores - RELAY_OUTPOST_COST.quantumCores,
          outpostsBuilt: newCount
        },
        journal: [newJournal, ...prev.journal],
        eventLog: prependHudEvents(prev.eventLog, [relayEvent])
      };
      return maybeRollAndApplyCivilization(
        outpostState,
        'activity',
        `Relay Outpost #${newCount} Commissioning`
      );
    });

    return {
      success: true,
      message: `Sub-Space Relay Outpost #${nextOutpostNumber} constructed and online!`
    };
  };

  const buildQuadrantGateway = (quadrant: QuadrantId): { success: boolean; message: string } => {
    const meta = QUADRANT_META[quadrant];
    if (!meta.requiresGatewayBuild) {
      return {
        success: false,
        message: `${meta.label} is the outer frontier of Arkuma Galaxy and does not require an outward gateway.`
      };
    }

    const unlock = getQuadrantUnlockStatus(state.systems, state.earthInventory.quadrantGateways, quadrant);
    if (!unlock.unlocked) {
      soundManager.playFailure();
      return {
        success: false,
        message: `Unlock ${meta.label} before constructing its Quadrant Gateway.`
      };
    }

    const currentGateways = normalizeQuadrantGateways(state.earthInventory.quadrantGateways);
    if (currentGateways[quadrant]) {
      return {
        success: false,
        message: `${meta.label} Gateway is already built and operational.`
      };
    }

    if (!canAffordQuadrantGateway(state.earthInventory)) {
      soundManager.playFailure();
      return {
        success: false,
        message: `Insufficient reserves for ${meta.label} Gateway (${QUADRANT_GATEWAY_COST.alloy} Alloy, ${QUADRANT_GATEWAY_COST.dilithium} Dilithium, ${QUADRANT_GATEWAY_COST.quantumCores} Quantum Cores, ${QUADRANT_GATEWAY_COST.dataDisks} Data Disks).`
      };
    }

    soundManager.playSuccess();

    setState(prev => {
      const liveGateways = normalizeQuadrantGateways(prev.earthInventory.quadrantGateways);
      if (liveGateways[quadrant] || !canAffordQuadrantGateway(prev.earthInventory)) return prev;

      const updatedGateways = { ...liveGateways, [quadrant]: true };
      const nextUnlockOrder: QuadrantId[] = ['beta', 'charlie', 'delta'];
      const newlyUnlocked = nextUnlockOrder.find(qId => {
        const beforeUnlock = getQuadrantUnlockStatus(prev.systems, liveGateways, qId).unlocked;
        const afterUnlock = getQuadrantUnlockStatus(prev.systems, updatedGateways, qId).unlocked;
        return !beforeUnlock && afterUnlock;
      });

      const gatewayJournal: JournalEntry = {
        id: `entry-gateway-${quadrant}-${Date.now()}`,
        day: prev.currentDay,
        title: `Quadrant Gateway Built: ${meta.label}`,
        location: meta.label,
        category: 'Ship Log',
        text: `Constructed the inter-quadrant Sub-Space Gateway in ${meta.label} (${QUADRANT_GATEWAY_COST.alloy} Alloy, ${QUADRANT_GATEWAY_COST.dilithium} Dilithium, ${QUADRANT_GATEWAY_COST.quantumCores} Quantum Cores, ${QUADRANT_GATEWAY_COST.dataDisks} Data Disks).${
          newlyUnlocked
            ? ` Corridor stabilized — ${QUADRANT_META[newlyUnlocked].label} is now unlocked for expedition transit!`
            : ''
        }`,
        success: true
      };

      const gatewayEvents: HudEventEntry[] = [
        makeHudEvent(
          prev.currentDay,
          'system',
          `${meta.label} Gateway Operational`,
          newlyUnlocked
            ? `Sub-space aperture stabilized! ${QUADRANT_META[newlyUnlocked].label} is now unlocked for travel.`
            : `Gateway online in ${meta.label}. Complete full quadrant survey to unlock the next frontier.`
        )
      ];

      const gatewayBuiltState: GameState = {
        ...prev,
        earthInventory: {
          ...prev.earthInventory,
          alloy: prev.earthInventory.alloy - QUADRANT_GATEWAY_COST.alloy,
          dilithium: prev.earthInventory.dilithium - QUADRANT_GATEWAY_COST.dilithium,
          quantumCores: prev.earthInventory.quantumCores - QUADRANT_GATEWAY_COST.quantumCores,
          dataDisks: prev.earthInventory.dataDisks - QUADRANT_GATEWAY_COST.dataDisks,
          quadrantGateways: updatedGateways
        },
        journal: [gatewayJournal, ...prev.journal],
        eventLog: prependHudEvents(prev.eventLog, gatewayEvents)
      };
      return maybeRollAndApplyCivilization(
        gatewayBuiltState,
        'activity',
        `${meta.label} Quadrant Gateway Construction`
      );
    });

    if (quadrant === 'alpha') unlockAchievement('ACH_ALPHA_GATEWAY');
    if (quadrant === 'beta') unlockAchievement('ACH_BETA_GATEWAY');
    if (quadrant === 'charlie') unlockAchievement('ACH_CHARLIE_GATEWAY');

    const postGateways = { ...currentGateways, [quadrant]: true };
    if (getQuadrantUnlockStatus(state.systems, postGateways, 'delta').unlocked) {
      unlockAchievement('ACH_DELTA_UNLOCKED');
    }

    return {
      success: true,
      message: `${meta.label} Quadrant Gateway constructed and online!`
    };
  };

  const transitToQuadrant = (targetQuadrant: QuadrantId): { success: boolean; message: string } => {
    if (state.activeMission || state.activeDangerousEvent || state.activeSpaceAnomaly) {
      soundManager.playFailure();
      return {
        success: false,
        message: 'Resolve your active mission or encounter before initiating inter-quadrant gateway transit.'
      };
    }

    const unlock = getQuadrantUnlockStatus(state.systems, state.earthInventory.quadrantGateways, targetQuadrant);
    const meta = QUADRANT_META[targetQuadrant];
    if (!unlock.unlocked) {
      soundManager.playFailure();
      return {
        success: false,
        message: `${meta.label} is locked: ${unlock.missingRequirements[0] || 'Prerequisites incomplete.'}`
      };
    }

    const entryId = meta.entrySystemId;
    const targetSys = state.systems.find(s => s.id === entryId);
    if (!targetSys) {
      return { success: false, message: `Entry sector for ${meta.label} could not be located.` };
    }

    if (state.currentSystemId === entryId) {
      return { success: false, message: `Already positioned at ${targetSys.name}.` };
    }

    const transitDays = 4;
    const nextDay = state.currentDay + transitDays;
    const exceedsTime = nextDay > state.maxJourneyDays || (nextDay >= state.maxJourneyDays && entryId !== 'sys-0');

    if (exceedsTime) {
      soundManager.playFailure();
      setState(prev =>
        buildMiaLossState(prev, {
          reason: 'time_exceeded',
          targetDay: nextDay,
          systemId: entryId,
          systemName: targetSys.name,
          nextHull: prev.ship.hullCurrent,
          nextFuel: prev.ship.fuelCurrent,
          nextMorale: prev.ship.morale,
          updatedSystems: prev.systems,
          historyLabel: `Gateway transit to ${meta.label}`,
          extraDistanceDays: transitDays
        })
      );
      return {
        success: false,
        message: `${state.ship.name} exceeded the 5-year mission horizon during gateway transit to ${meta.label}!`
      };
    }

    soundManager.playWarp();

    setState(prev => {
      const updatedSystems = prev.systems.map(s =>
        s.id === entryId ? { ...s, visited: true } : s
      );
      const historyPoint = createResourcePoint(
        nextDay,
        `Gateway Transit: ${meta.label}`,
        prev.ship.fuelCurrent,
        prev.ship.hullCurrent,
        prev.ship.hullMax,
        prev.ship.morale,
        prev.ship.fuelMax,
        prev.ship.stress ?? 10
      );

      const transitJournal: JournalEntry = {
        id: `entry-qtransit-${Date.now()}`,
        day: nextDay,
        title: `Quadrant Gateway Transit: ${meta.label}`,
        location: targetSys.name,
        category: 'Voyage',
        text: `Entered the Quadrant Gateway corridor and arrived at ${targetSys.name} in ${meta.label} (${transitDays} days).`,
        success: true
      };

      const transitEvent = makeHudEvent(
        nextDay,
        'system',
        `Arrived in ${meta.label}`,
        `Gateway transit completed to ${targetSys.name} (${transitDays}d).`
      );

      const gatewayTransitState: GameState = {
        ...prev,
        currentDay: nextDay,
        currentSystemId: entryId,
        activeQuadrant: targetQuadrant,
        currentPlanetId: undefined,
        activeMission: undefined,
        systems: updatedSystems,
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        journal: [transitJournal, ...prev.journal],
        eventLog: prependHudEvents(prev.eventLog, [transitEvent]),
        stats: {
          ...prev.stats,
          systemsVisited: updatedSystems.filter(s => s.visited).length,
          totalDistanceTraveledLightDays: prev.stats.totalDistanceTraveledLightDays + transitDays
        }
      };
      return maybeRollAndApplyCivilization(
        gatewayTransitState,
        'encounter',
        `Gateway Transit to ${meta.label}`
      );
    });

    return {
      success: true,
      message: `Gateway transit complete — arrived at ${targetSys.name} in ${meta.label} (${transitDays}d).`
    };
  };

  const restCrew = (): { success: boolean; message: string } => {
    const currentFood = state.earthInventory.food ?? INITIAL_FOOD_RATIONS;
    if (currentFood < REST_FOOD_COST) {
      soundManager.playFailure();
      return {
        success: false,
        message: `Need ${REST_FOOD_COST} Food Rations to host a shipwide rest cycle (have ${currentFood}).`
      };
    }

    const currentStress = state.ship.stress ?? 0;
    const hasFatiguedCrew = state.crew.some(c => !c.isDead && c.fatiguedSteps > 0);
    if (currentStress === 0 && state.ship.morale >= 100 && !hasFatiguedCrew) {
      return {
        success: false,
        message: 'Crew is already at peak readiness with zero stress.'
      };
    }

    soundManager.playSuccess();
    const previewRecovery = calculateRestRecovery(state.ship);

    setState(prev => {
      const prevFood = prev.earthInventory.food ?? INITIAL_FOOD_RATIONS;
      if (prevFood < REST_FOOD_COST) return prev;

      const recovery = calculateRestRecovery(prev.ship);
      const restedCrew = prev.crew.map(c => (c.isDead ? c : { ...c, fatiguedSteps: 0 }));
      const curSysName = prev.systems.find(s => s.id === prev.currentSystemId)?.name || prev.ship.name;

      const historyPoint = createResourcePoint(
        prev.currentDay,
        `Crew Rest Cycle (-${REST_FOOD_COST} Food)`,
        prev.ship.fuelCurrent,
        prev.ship.hullCurrent,
        prev.ship.hullMax,
        recovery.nextMorale,
        prev.ship.fuelMax,
        recovery.nextStress
      );

      const restJournal: JournalEntry = {
        id: `entry-rest-${Date.now()}`,
        day: prev.currentDay,
        title: 'Shipwide Crew Rest & Mess Provisioning',
        location: curSysName,
        category: 'Ship Log',
        text: `Allocated ${REST_FOOD_COST} Food Rations for off-duty mess rotation and shore-leave recreation. Crew stress dropped to ${recovery.nextStress} (-${recovery.stressReduction}), morale rose to ${recovery.nextMorale} (+${recovery.moraleGain}), and all living officer mission fatigue cleared.`,
        success: true
      };

      const restEvent = makeHudEvent(
        prev.currentDay,
        'morale',
        `Crew Rested (-${REST_FOOD_COST} Food)`,
        `Stress lowered to ${recovery.nextStress} (-${recovery.stressReduction}), Morale at ${recovery.nextMorale} (+${recovery.moraleGain}). Readiness restored.`
      );

      const restedState: GameState = {
        ...prev,
        ship: {
          ...prev.ship,
          stress: recovery.nextStress,
          morale: recovery.nextMorale
        },
        crew: restedCrew,
        earthInventory: {
          ...prev.earthInventory,
          food: prevFood - REST_FOOD_COST
        },
        resourceHistory: [...(prev.resourceHistory || []), historyPoint],
        journal: [restJournal, ...prev.journal],
        eventLog: prependHudEvents(prev.eventLog, [restEvent])
      };
      return maybeRollAndApplyCivilization(
        restedState,
        'activity',
        'Shipwide Rest & Recreation Rotation'
      );
    });

    return {
      success: true,
      message: `Crew rested (-${REST_FOOD_COST} Food): Stress -${previewRecovery.stressReduction} (now ${previewRecovery.nextStress}), Morale +${previewRecovery.moraleGain} (now ${previewRecovery.nextMorale}), fatigue cleared.`
    };
  };

  const exportSaveJson = (): string => {
    return JSON.stringify(state, null, 2);
  };

  const importSaveJson = (rawJson: string): { success: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson) as GameState;
      if (!parsed || !parsed.ship || !Array.isArray(parsed.systems) || !Array.isArray(parsed.crew)) {
        return { success: false, message: 'Invalid Arkuma save file format.' };
      }
      if (!parsed.earthInventory.quadrantGateways) {
        parsed.earthInventory.quadrantGateways = { ...DEFAULT_QUADRANT_GATEWAYS };
      } else {
        parsed.earthInventory.quadrantGateways = normalizeQuadrantGateways(parsed.earthInventory.quadrantGateways);
      }
      parsed.systems = ensureAllQuadrantSystems(parsed.systems);
      parsed.crew = parsed.crew.map(enrichCrewMember);
      setState(parsed);
      persistDesktopSaveSnapshot(JSON.stringify(parsed));
      soundManager.playSuccess();
      return { success: true, message: `Loaded save for ${parsed.ship.name} (Day ${parsed.currentDay}).` };
    } catch {
      soundManager.playFailure();
      return { success: false, message: 'Could not parse save file JSON.' };
    }
  };

  return (
    <GameContext.Provider
      value={{
        state,
        startNewJourney,
        travelToSystem,
        travelToPlanet,
        startMission,
        dismissMiaDiscovery,
        dismissCivilizationEvent,
        triggerShipboardCrewEvent,
        resolveShipboardCrewEvent,
        resolveSpaceAnomaly,
        resolveDangerousEvent,
        setAwayTeam,
        executeMissionStep,
        completeActiveMission,
        abandonActiveMission,
        restCrew,
        installBlock,
        upgradeBlock,
        removeBlock,
        repairShip,
        refuelShip,
        refuelAtHomeBase,
        refuelAtStation,
        dismissRankAlert,
        upgradeShipSystem,
        buildRelayOutpost,
        buildQuadrantGateway,
        transitToQuadrant,
        salvageDebris,
        end5YearJourney,
        addJournalEntry,
        clearEventLog,
        updateCustomCrewAvatar,
        updateCrewBiography,
        resetGameToMenu,
        exportSaveJson,
        importSaveJson,
        soundEnabled,
        toggleSound
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
