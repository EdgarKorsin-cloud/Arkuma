import React, { useEffect, useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { Navbar } from './components/Navbar';
import { MainMenu } from './components/MainMenu';
import { ShipSelection } from './components/ShipSelection';
import { CrewSelection } from './components/CrewSelection';
import { GalaxyMap } from './components/GalaxyMap';
import { ShipStatus } from './components/ShipStatus';
import { ShipUpgrades } from './components/ShipUpgrades';
import { CrewRoster } from './components/CrewRoster';
import { CivilizationHub } from './components/CivilizationHub';
import { MissionRunner } from './components/MissionRunner';
import { JournalModal } from './components/JournalModal';
import { EarthCommandModal } from './components/EarthCommandModal';
import { CodexModal } from './components/CodexModal';
import { EndJourneyScreen } from './components/EndJourneyScreen';
import { EventLog } from './components/EventLog';
import { SpaceAnomalyModal } from './components/SpaceAnomalyModal';
import { DangerousEventModal } from './components/DangerousEventModal';
import { RankAlertModal } from './components/RankAlertModal';
import { CivilizationEventToast } from './components/CivilizationEventToast';
import { ShipboardCrewEventModal } from './components/ShipboardCrewEventModal';
import { ShipModelOption, CrewMember } from './types/game';
import { SHIP_OPTIONS } from './data/defaults';
import { ambientAudioManager, AmbientPhase } from './utils/ambientAudio';

type ScreenState = 'menu' | 'ship_select' | 'crew_select' | 'gameplay';

const GameContainer: React.FC = () => {
  const { state, startNewJourney, startMission, resetGameToMenu } = useGame();

  const [screen, setScreen] = useState<ScreenState>(state.inJourney ? 'gameplay' : 'menu');
  const [activeTab, setActiveTab] = useState<'galaxy' | 'ship' | 'upgrades' | 'crew' | 'diplomacy'>('galaxy');

  // New Journey Setup state
  const [chosenShipOption, setChosenShipOption] = useState<ShipModelOption>(SHIP_OPTIONS[3]);
  const [chosenShipName, setChosenShipName] = useState<string>('USS Arkuma');

  // Modals
  const [isJournalOpen, setIsJournalOpen] = useState<boolean>(false);
  const [journalInitialTab, setJournalInitialTab] = useState<'archive' | 'resources' | 'encounters' | 'daily'>('archive');
  const [isEarthCommandOpen, setIsEarthCommandOpen] = useState<boolean>(false);
  const [isCodexOpen, setIsCodexOpen] = useState<boolean>(false);

  // Sync dynamic low-frequency ambient soundscape with current mission phase
  useEffect(() => {
    let phase: AmbientPhase = 'standby';

    if (!state.journeyCompleted && screen === 'gameplay') {
      if (state.activeDangerousEvent) {
        phase = 'danger';
      } else if (state.activeSpaceAnomaly) {
        phase = 'anomaly';
      } else if (state.activeMission) {
        const cols = state.activeMission.columns;
        let activeColIdx = cols.length;
        for (let c = 0; c < cols.length; c++) {
          const finished = cols[c].nodes.some((n) => n.status === 'passed' || n.status === 'failed');
          if (!finished) {
            activeColIdx = c;
            break;
          }
        }
        if (activeColIdx >= cols.length) {
          phase = 'mission_complete';
        } else if (cols.length > 1 && activeColIdx === cols.length - 1) {
          phase = 'mission_climax';
        } else if (activeColIdx === 0) {
          phase = 'mission_early';
        } else {
          phase = 'mission_mid';
        }
      } else if (activeTab === 'galaxy') {
        phase = 'exploration';
      } else {
        phase = 'shipboard';
      }
    }

    const hullPct =
      state.ship.hullMax > 0
        ? Math.max(0, Math.min(100, Math.round((state.ship.hullCurrent / state.ship.hullMax) * 100)))
        : 100;
    const fuelPct =
      state.ship.fuelMax > 0
        ? Math.max(0, Math.min(100, Math.round((state.ship.fuelCurrent / state.ship.fuelMax) * 100)))
        : 100;
    const stressPct = Math.max(0, Math.min(100, Math.round(state.ship.stress ?? 10)));

    ambientAudioManager.updateContext({
      phase,
      quadrant: state.activeQuadrant || 'alpha',
      hullPct,
      stressPct,
      fuelPct,
      missionDifficulty: state.activeMission?.difficulty
    });
  }, [
    screen,
    activeTab,
    state.journeyCompleted,
    state.activeDangerousEvent,
    state.activeSpaceAnomaly,
    state.activeMission,
    state.activeQuadrant,
    state.ship.hullCurrent,
    state.ship.hullMax,
    state.ship.fuelCurrent,
    state.ship.fuelMax,
    state.ship.stress
  ]);

  // If 5-year journey is completed, show end screen debrief
  if (state.journeyCompleted) {
    return (
      <EndJourneyScreen
        onStartNewJourney={() => {
          resetGameToMenu();
          setScreen('ship_select');
        }}
        onReturnToMenu={() => {
          resetGameToMenu();
          setScreen('menu');
        }}
      />
    );
  }

  // Phase 1: Menu
  if (screen === 'menu') {
    return (
      <>
        <MainMenu
          onStartNewJourney={() => setScreen('ship_select')}
          onResumeJourney={() => setScreen('gameplay')}
          onOpenCodex={() => setIsCodexOpen(true)}
          onOpenEarthCommand={() => setIsEarthCommandOpen(true)}
        />
        {isEarthCommandOpen && <EarthCommandModal onClose={() => setIsEarthCommandOpen(false)} />}
        {isCodexOpen && <CodexModal onClose={() => setIsCodexOpen(false)} />}
      </>
    );
  }

  // Phase 2: Ship Selection
  if (screen === 'ship_select') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <ShipSelection
          onSelectShip={(selectedOption, shipName) => {
            setChosenShipOption(selectedOption);
            setChosenShipName(shipName);
            setScreen('crew_select');
          }}
          onBack={() => setScreen('menu')}
        />
      </div>
    );
  }

  // Phase 3: Crew Assembly (Pick 6)
  if (screen === 'crew_select') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <CrewSelection
          shipOption={chosenShipOption}
          shipName={chosenShipName}
          onLaunchJourney={(selectedCrew: CrewMember[]) => {
            startNewJourney(chosenShipOption, chosenShipName, selectedCrew);
            setActiveTab('galaxy');
            setScreen('gameplay');
          }}
          onBack={() => setScreen('ship_select')}
        />
      </div>
    );
  }

  // Phase 4: Active Gameplay Journey
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenJournal={() => {
          setJournalInitialTab('archive');
          setIsJournalOpen(true);
        }}
        onOpenResourceHistory={() => {
          setJournalInitialTab('resources');
          setIsJournalOpen(true);
        }}
        onOpenEarthCommand={() => setIsEarthCommandOpen(true)}
        onReturnToMenu={() => setScreen('menu')}
      />

      <EventLog />

      <main className="flex-1 relative">
        {activeTab === 'galaxy' && (
          <GalaxyMap onStartMission={(missionId) => startMission(missionId)} />
        )}
        {activeTab === 'ship' && (
          <ShipStatus onOpenUpgrades={() => setActiveTab('upgrades')} />
        )}
        {activeTab === 'upgrades' && <ShipUpgrades />}
        {activeTab === 'crew' && <CrewRoster />}
        {activeTab === 'diplomacy' && <CivilizationHub />}
      </main>

      {/* Overlays and Modals */}
      {state.activeMission && <MissionRunner />}
      {!state.journeyCompleted && state.activeDangerousEvent && <DangerousEventModal />}
      {!state.journeyCompleted && state.activeSpaceAnomaly && <SpaceAnomalyModal />}
      {!state.journeyCompleted && activeTab === 'ship' && <ShipboardCrewEventModal />}
      {!state.journeyCompleted && state.rankChangeAlert && <RankAlertModal />}
      {!state.journeyCompleted && <CivilizationEventToast />}
      {isJournalOpen && (
        <JournalModal
          initialTab={journalInitialTab}
          onClose={() => setIsJournalOpen(false)}
        />
      )}
      {isEarthCommandOpen && <EarthCommandModal onClose={() => setIsEarthCommandOpen(false)} />}
      {isCodexOpen && <CodexModal onClose={() => setIsCodexOpen(false)} />}
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <GameContainer />
    </GameProvider>
  );
}
