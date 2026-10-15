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
  CompletedMissionRecord
} from '../types/game';
import { 
  SHIP_OPTIONS, 
  INITIAL_CREW_CANDIDATES, 
  INITIAL_CIVILIZATIONS, 
  INITIAL_PAST_JOURNEYS, 
  generateGalaxySystems, 
  generateMissionForSystem, 
  buildDefaultBlocksForShip 
} from '../data/defaults';
import { soundManager } from '../utils/sound';

interface GameContextType {
  state: GameState;
  startNewJourney: (shipOption: ShipModelOption, shipName: string, selectedCrew: CrewMember[]) => void;
  travelToSystem: (targetSystemId: string) => { daysSpent: number; success: boolean; message: string };
  travelToPlanet: (planetId: string) => void;
  startMission: (missionId: string) => void;
  setAwayTeam: (crewIds: string[]) => void;
  executeMissionStep: (stepId: string, assignedCrewId: string) => { success: boolean; roll: number; effectiveSkill: number; text: string };
  completeActiveMission: () => void;
  abandonActiveMission: () => void;
  installBlock: (blockIndex: number, type: BlockType) => boolean;
  upgradeBlock: (blockIndex: number) => boolean;
  removeBlock: (blockIndex: number) => boolean;
  repairShip: () => boolean;
  salvageDebris: (systemId: string) => void;
  end5YearJourney: (deliberateReturnHome: boolean) => void;
  addJournalEntry: (title: string, location: string, category: JournalEntry['category'], text: string, success?: boolean) => void;
  updateCustomCrewAvatar: (crewId: string, dataUrl: string) => void;
  resetGameToMenu: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
}

const LOCAL_STORAGE_KEY = 'ARKUMA_GAME_STATE_V1';

const GameContext = createContext<GameContextType | undefined>(undefined);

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
    currentDay: 0,
    maxJourneyDays: 1825, // 5 years = 1825 days
    currentSystemId: 'sys-0', // Sol (Earth Base)
    ship: {
      name: 'USS Arkuma',
      type: defaultOption.type,
      shipClass: defaultOption.shipClass,
      blocks: defaultBlocks,
      totalBlockSlots: defaultOption.totalBlocks,
      hullMax: defaultOption.hullBonus + 30,
      hullCurrent: defaultOption.hullBonus + 30,
      power: defaultOption.powerBonus,
      energy: defaultOption.energyBonus,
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
    journal: [
      {
        id: 'entry-0',
        day: 0,
        title: 'Mission Launch: 5-Year Deep Space Mandate',
        location: 'Sol (Earth Base)',
        category: 'Voyage',
        text: 'Arkuma is cleared for deep void exploration. The United Earth Council grants full discretion to explore up to 30 outer star systems, evaluate intelligent civilizations, and return home with discoveries before the 5-year fuel decay threshold (1,825 days).'
      }
    ],
    earthInventory: {
      dilithium: 50,
      alloy: 80,
      quantumCores: 2,
      bioSamples: 20,
      dataDisks: 35,
      credits: 200,
      outpostsBuilt: 0,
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

  // Auto-save to localStorage on updates
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // quota or private mode
    }
  }, [state]);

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
    const freshSystems = generateGalaxySystems();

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

    const cleanCrew = selectedCrew.map(c => ({
      ...c,
      fatiguedSteps: 0,
      xp: 0,
      level: 1
    }));

    // Starting crew 6 members + 2 vacant slots = 8 slots base
    const maxCrewSlots = 6 + 2 + (quarters * 2);

    const newState: GameState = {
      inJourney: true,
      journeyCompleted: false,
      currentDay: 0,
      maxJourneyDays: 1825, // 5 years
      currentSystemId: 'sys-0',
      currentPlanetId: undefined,
      ship: {
        name: shipName || 'USS Arkuma',
        type: shipOption.type,
        shipClass: shipOption.shipClass,
        blocks,
        totalBlockSlots: shipOption.totalBlocks,
        hullMax: hullBonus,
        hullCurrent: hullBonus,
        power: powerBonus,
        energy: energyBonus,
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
      systems: freshSystems,
      civilizations: INITIAL_CIVILIZATIONS,
      activeMission: undefined,
      completedMissions: state.completedMissions || [],
      journal: [
        {
          id: `entry-${Date.now()}`,
          day: 0,
          title: `Departure of ${shipName || 'USS Arkuma'}`,
          location: 'Sol Orbital Shipyard',
          category: 'Voyage',
          text: `Ship commissioned: ${shipOption.shipClass} ${shipOption.type} vessel with ${cleanCrew.length} crew specialists. 5-year journey has commenced!`
        }
      ],
      earthInventory: state.earthInventory,
      pastJourneys: state.pastJourneys,
      paragonGlobal: 0,
      activeAwayTeamIds: cleanCrew.slice(0, 4).map(c => c.id),
      stats: {
        missionsAttempted: 0,
        missionsSucceeded: 0,
        systemsVisited: 1,
        planetsSurveyed: 0,
        debrisSalvaged: 0,
        totalDistanceTraveledLightDays: 0
      }
    };

    setState(newState);
  };

  const travelToSystem = (targetSystemId: string) => {
    const fromSys = state.systems.find(s => s.id === state.currentSystemId);
    const toSys = state.systems.find(s => s.id === targetSystemId);

    if (!fromSys || !toSys || fromSys.id === toSys.id) {
      return { daysSpent: 0, success: false, message: 'Invalid target destination' };
    }

    // Distance calculation: between 30 and 700 days
    const dx = fromSys.x - toSys.x;
    const dy = fromSys.y - toSys.y;
    const rawDist = Math.sqrt(dx * dx + dy * dy);
    
    // Scale distance based on ship energy/engine
    const engineFactor = Math.max(0.7, 1 - ((state.ship.energy - 100) * 0.002));
    const daysRaw = Math.round(((rawDist / 900) * 670 + 30) * engineFactor);
    const days = Math.min(700, Math.max(30, daysRaw));

    const nextDay = state.currentDay + days;
    soundManager.playWarp();

    // Check if journey reaches or exceeds 5 years
    const isExceeded = nextDay >= state.maxJourneyDays;

    setState(prev => {
      const updatedSystems = prev.systems.map(s => {
        if (s.id === targetSystemId) {
          return { ...s, visited: true };
        }
        return s;
      });

      // Resting crew during long hyperspace travel clears step fatigue
      const restedCrew = prev.crew.map(c => ({
        ...c,
        fatiguedSteps: 0
      }));

      return {
        ...prev,
        currentDay: nextDay,
        currentSystemId: targetSystemId,
        currentPlanetId: undefined,
        activeMission: undefined,
        crew: restedCrew,
        systems: updatedSystems,
        stats: {
          ...prev.stats,
          systemsVisited: prev.systems.filter(s => s.visited || s.id === targetSystemId).length,
          totalDistanceTraveledLightDays: prev.stats.totalDistanceTraveledLightDays + days
        }
      };
    });

    addJournalEntry(
      `Hyper-Drive Jump to ${toSys.name}`,
      toSys.name,
      'Voyage',
      `Traveled from ${fromSys.name} to ${toSys.name}. Sub-space voyage lasted ${days} standard days. Ship systems nominal.`
    );

    if (isExceeded) {
      // 5-Year Journey reached
      return { daysSpent: days, success: true, message: `Voyage time reached 5-Year journey limit (${nextDay} / 1825 days)!` };
    }

    return { daysSpent: days, success: true, message: `Arrived safely in ${toSys.name}. Travel time: ${days} days.` };
  };

  const travelToPlanet = (planetId: string) => {
    const curSys = state.systems.find(s => s.id === state.currentSystemId);
    if (!curSys) return;

    const planet = curSys.planets.find(p => p.id === planetId);
    if (!planet) return;

    const days = planet.distanceFromStarDays; // 2 to 20 days
    soundManager.playClick();

    setState(prev => {
      const updatedSystems = prev.systems.map(s => {
        if (s.id === prev.currentSystemId) {
          return {
            ...s,
            planets: s.planets.map(p => p.id === planetId ? { ...p, visited: true } : p)
          };
        }
        return s;
      });

      return {
        ...prev,
        currentDay: prev.currentDay + days,
        currentPlanetId: planetId,
        systems: updatedSystems,
        stats: {
          ...prev.stats,
          planetsSurveyed: prev.stats.planetsSurveyed + (planet.visited ? 0 : 1)
        }
      };
    });

    addJournalEntry(
      `Orbital Insertion: ${planet.name}`,
      planet.name,
      'Voyage',
      `Transferred orbit to ${planet.name} (${planet.type}). Maneuver required ${days} days.`
    );
  };

  const startMission = (missionId: string) => {
    const curSys = state.systems.find(s => s.id === state.currentSystemId);
    if (!curSys) return;

    soundManager.playHail();
    // Generate fresh mission if needed
    const mission = generateMissionForSystem(curSys.id, curSys.name, 'Medium');
    mission.id = missionId;

    setState(prev => ({
      ...prev,
      activeMission: mission,
      stats: {
        ...prev.stats,
        missionsAttempted: prev.stats.missionsAttempted + 1
      }
    }));

    addJournalEntry(
      `Mission Briefing: ${mission.title}`,
      curSys.name,
      'Mission',
      `Initiated ${mission.type} (${mission.difficulty}). Deploying tactical away team.`
    );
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
    if (!currentStep || !crewMember) {
      return { success: false, roll: 0, effectiveSkill: 0, text: 'Invalid step or crew' };
    }

    const step: MissionStep = currentStep;

    // Calculate skill check
    const baseSkill = crewMember.stats[step.skillToCheck];
    
    // Trait bonuses
    let traitBonus = 0;
    if (crewMember.traits.some(t => t.includes('Resourceful'))) traitBonus += 2;
    if (crewMember.traits.some(t => t.includes('Strategist'))) traitBonus += 2;
    if (crewMember.traits.some(t => t.includes('Charismatic')) && step.skillToCheck === 'diplomacy') traitBonus += 3;
    if (crewMember.traits.some(t => t.includes('Militarist')) && step.skillToCheck === 'security') traitBonus += 3;
    if (crewMember.traits.some(t => t.includes('Decoder')) && (step.skillToCheck === 'science' || step.skillToCheck === 'engineering')) traitBonus += 3;
    if (crewMember.traits.some(t => t.includes('Leader')) && step.skillToCheck === 'diplomacy') traitBonus += 2;

    // Ship bonus
    let shipBonus = 0;
    if (state.ship.type === 'Science' && (step.skillToCheck === 'science' || step.skillToCheck === 'engineering')) shipBonus += 6;
    if (state.ship.type === 'Military' && step.skillToCheck === 'security') shipBonus += 6;
    if (state.ship.type === 'Diplomacy' && step.skillToCheck === 'diplomacy') shipBonus += 6;

    // Labs / Barracks bonuses
    if (step.skillToCheck === 'science' || step.skillToCheck === 'medicine') shipBonus += state.ship.labsCount * 2;
    if (step.skillToCheck === 'security') shipBonus += state.ship.barracksCount * 2;

    // Fatigue penalty rule:
    // After each step completed, crew member needs to do nothing for 1 step.
    // If chosen 2 steps in a row, receives penalty, UNLESS has Leader trait
    const hasLeaderTrait = crewMember.traits.some(t => t.includes('Leader'));
    let fatiguePenalty = 0;
    if (!hasLeaderTrait) {
      if (crewMember.fatiguedSteps >= 2) {
        fatiguePenalty = 20; // Consecutive fatigue penalty
      } else if (crewMember.fatiguedSteps === 1) {
        fatiguePenalty = 8;
      }
    }

    const effectiveSkill = Math.min(95, Math.max(5, baseSkill + traitBonus + shipBonus - fatiguePenalty));
    
    // Roll 1 to 100
    const roll = Math.floor(Math.random() * 100) + 1;
    const isSuccess = roll <= effectiveSkill;

    if (isSuccess) {
      soundManager.playSuccess();
    } else {
      soundManager.playFailure();
    }

    const stepDuration = step.durationDays; // 1 to 20 days

    setState(prev => {
      if (!prev.activeMission) return prev;

      // Update fatigue:
      // The assigned crew member increments fatigue (unless Leader)
      // All other crew members rest (-1 step)
      const updatedCrew = prev.crew.map(c => {
        if (c.id === assignedCrewId) {
          const nextFatigue = hasLeaderTrait ? 0 : c.fatiguedSteps + 1;
          const xpGain = isSuccess ? step.xpReward : Math.round(step.xpReward * 0.3);
          const newXp = c.xp + xpGain;
          const newLevel = Math.floor(newXp / 100) + 1;
          return {
            ...c,
            xp: newXp,
            level: newLevel,
            fatiguedSteps: nextFatigue
          };
        } else {
          return {
            ...c,
            fatiguedSteps: Math.max(0, c.fatiguedSteps - 1)
          };
        }
      });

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

      // Update resources & paragon
      const nextEarthInventory = { ...prev.earthInventory };
      if (isSuccess && step.resourceReward) {
        if (step.resourceReward.dilithium) nextEarthInventory.dilithium += step.resourceReward.dilithium;
        if (step.resourceReward.alloy) nextEarthInventory.alloy += step.resourceReward.alloy;
        if (step.resourceReward.bioSamples) nextEarthInventory.bioSamples += step.resourceReward.bioSamples;
        if (step.resourceReward.dataDisks) nextEarthInventory.dataDisks += step.resourceReward.dataDisks;
        if (step.resourceReward.credits) nextEarthInventory.credits += step.resourceReward.credits;
      }

      // Hull damage penalty if critical failure
      let nextHull = prev.ship.hullCurrent;
      if (!isSuccess && roll > 90) {
        nextHull = Math.max(1, nextHull - 12);
      }

      const nextParagon = Math.min(100, Math.max(-100, prev.paragonGlobal + (isSuccess ? step.paragonDelta : Math.round(step.paragonDelta * 0.5))));

      return {
        ...prev,
        currentDay: prev.currentDay + stepDuration,
        ship: {
          ...prev.ship,
          hullCurrent: nextHull
        },
        crew: updatedCrew,
        earthInventory: nextEarthInventory,
        paragonGlobal: nextParagon,
        activeMission: {
          ...prev.activeMission,
          columns: updatedColumns
        }
      };
    });

    const resultNarrative = isSuccess ? step.passedText : step.failedText;
    addJournalEntry(
      `Mission Stage [${crewMember.name}]`,
      state.activeMission.title,
      'Mission',
      `${crewMember.name} performed ${step.skillToCheck.toUpperCase()} check. Rolled ${roll} vs ${effectiveSkill}% (${isSuccess ? 'SUCCESS' : 'FAILURE'}). ${resultNarrative}`,
      isSuccess
    );

    return {
      success: isSuccess,
      roll,
      effectiveSkill,
      text: resultNarrative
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

      // Generate automatic descriptive summary
      const leadCrew = Array.from(deployedNames).slice(0, 3).join(', ') || 'Away Team';
      const outcomeLabel = outcome === 'victory' 
        ? 'Decisive operational triumph' 
        : outcome === 'partial' 
        ? 'Tactical success with contested objectives' 
        : 'Severe mission friction';

      const summaryText = `${outcomeLabel} in ${curSys.name}. Officers [${leadCrew}] navigated ${passedCount} of ${totalStagesAttempted} tactical stages, overcoming challenges in ${m.tags.join(', ')}. Secured +${totalXp} XP and key reserves (+${totalDilithium} Dilithium, +${totalAlloy} Alloy, +${totalDataDisks} Data Disks). Paragon alignment shifted by ${totalParagon >= 0 ? '+' + totalParagon : totalParagon}.`;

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

      return {
        ...prev,
        activeMission: undefined,
        completedMissions: [newRecord, ...(prev.completedMissions || [])],
        journal: [missionJournalEntry, ...prev.journal],
        stats: {
          ...prev.stats,
          missionsSucceeded: prev.stats.missionsSucceeded + (outcome === 'victory' || outcome === 'partial' ? 1 : 0)
        }
      };
    });
  };

  const abandonActiveMission = () => {
    soundManager.playClick();
    setState(prev => {
      if (!prev.activeMission) return prev;
      const m = prev.activeMission;
      const curSys = prev.systems.find(s => s.id === m.systemId) || prev.systems[0];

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
        summary: `Operation aborted by command order in ${curSys.name}. Away team performed tactical extraction to the shuttle before mission objectives could be completed.`,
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
        text: `Command ordered emergency withdrawal from ${m.title}. Tactical mission logged as abandoned.`,
        success: false
      };

      return {
        ...prev,
        activeMission: undefined,
        completedMissions: [newRecord, ...(prev.completedMissions || [])],
        journal: [abandonJournal, ...prev.journal]
      };
    });
  };

  const installBlock = (blockIndex: number, type: BlockType): boolean => {
    if (blockIndex < 0 || blockIndex >= state.ship.blocks.length) return false;
    soundManager.playClick();

    setState(prev => {
      const updatedBlocks = [...prev.ship.blocks];
      updatedBlocks[blockIndex] = {
        id: `block-${Date.now()}-${blockIndex}`,
        type,
        level: 1,
        name: `${type} Facility Module`
      };

      // Recalculate stats
      let quarters = 0, labs = 0, barracks = 0, amenities = 0, defenses = 0, powerCount = 0, engines = 0;
      let hullBonus = prev.ship.hullMax;
      let powerBonus = prev.ship.power;
      let energyBonus = prev.ship.energy;

      updatedBlocks.forEach(b => {
        if (b.type === 'Defenses') defenses++;
        if (b.type === 'Power') powerCount++;
        if (b.type === 'Engines') engines++;
        if (b.type === 'Quarters') quarters++;
        if (b.type === 'Labs') labs++;
        if (b.type === 'Barracks') barracks++;
        if (b.type === 'Amenities') amenities++;
      });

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
          hullMax: 70 + defenses * 18,
          power: 90 + powerCount * 14,
          energy: 90 + engines * 12
        }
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
      updatedBlocks[blockIndex] = {
        id: `block-empty-${blockIndex}`,
        type: 'Empty',
        level: 0,
        name: `Open Compartment #${blockIndex + 1}`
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

  const repairShip = (): boolean => {
    if (state.ship.hullCurrent >= state.ship.hullMax) return false;
    soundManager.playClick();
    setState(prev => ({
      ...prev,
      ship: {
        ...prev.ship,
        hullCurrent: prev.ship.hullMax
      }
    }));
    return true;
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

      return {
        ...prev,
        systems: updatedSystems,
        earthInventory: {
          ...prev.earthInventory,
          dilithium: prev.earthInventory.dilithium + 35,
          alloy: prev.earthInventory.alloy + 40,
          dataDisks: prev.earthInventory.dataDisks + 20,
          quantumCores: prev.earthInventory.quantumCores + 1
        },
        stats: {
          ...prev.stats,
          debrisSalvaged: prev.stats.debrisSalvaged + 1
        }
      };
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
  };

  const updateCustomCrewAvatar = (crewId: string, dataUrl: string) => {
    setState(prev => ({
      ...prev,
      crew: prev.crew.map(c => c.id === crewId ? { ...c, customAvatarUrl: dataUrl } : c)
    }));
  };

  const resetGameToMenu = () => {
    soundManager.playClick();
    setState(prev => ({
      ...prev,
      inJourney: false,
      journeyCompleted: false
    }));
  };

  return (
    <GameContext.Provider
      value={{
        state,
        startNewJourney,
        travelToSystem,
        travelToPlanet,
        startMission,
        setAwayTeam,
        executeMissionStep,
        completeActiveMission,
        abandonActiveMission,
        installBlock,
        upgradeBlock,
        removeBlock,
        repairShip,
        salvageDebris,
        end5YearJourney,
        addJournalEntry,
        updateCustomCrewAvatar,
        resetGameToMenu,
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
