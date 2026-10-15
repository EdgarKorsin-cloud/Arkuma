import React, { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { Navbar } from './components/Navbar';
import { MainMenu } from './components/MainMenu';
import { ShipSelection } from './components/ShipSelection';
import { CrewSelection } from './components/CrewSelection';
import { GalaxyMap } from './components/GalaxyMap';
import { ShipStatus } from './components/ShipStatus';
import { CrewRoster } from './components/CrewRoster';
import { CivilizationHub } from './components/CivilizationHub';
import { MissionRunner } from './components/MissionRunner';
import { JournalModal } from './components/JournalModal';
import { EarthCommandModal } from './components/EarthCommandModal';
import { AssetManagerModal } from './components/AssetManagerModal';
import { CodexModal } from './components/CodexModal';
import { EndJourneyScreen } from './components/EndJourneyScreen';
import { ShipModelOption, CrewMember } from './types/game';
import { SHIP_OPTIONS } from './data/defaults';

type ScreenState = 'menu' | 'ship_select' | 'crew_select' | 'gameplay';

const GameContainer: React.FC = () => {
  const { state, startNewJourney, startMission, resetGameToMenu } = useGame();

  const [screen, setScreen] = useState<ScreenState>(state.inJourney ? 'gameplay' : 'menu');
  const [activeTab, setActiveTab] = useState<'galaxy' | 'ship' | 'crew' | 'diplomacy'>('galaxy');

  // New Journey Setup state
  const [chosenShipOption, setChosenShipOption] = useState<ShipModelOption>(SHIP_OPTIONS[3]);
  const [chosenShipName, setChosenShipName] = useState<string>('USS Arkuma');

  // Modals
  const [isJournalOpen, setIsJournalOpen] = useState<boolean>(false);
  const [isEarthCommandOpen, setIsEarthCommandOpen] = useState<boolean>(false);
  const [isAssetStudioOpen, setIsAssetStudioOpen] = useState<boolean>(false);
  const [isCodexOpen, setIsCodexOpen] = useState<boolean>(false);

  // If 5-year journey is completed, show end screen debrief
  if (state.journeyCompleted) {
    return (
      <EndJourneyScreen
        onStartNewJourney={() => {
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
          onOpenAssetStudio={() => setIsAssetStudioOpen(true)}
        />
        {isEarthCommandOpen && <EarthCommandModal onClose={() => setIsEarthCommandOpen(false)} />}
        {isAssetStudioOpen && <AssetManagerModal onClose={() => setIsAssetStudioOpen(false)} />}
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
        onOpenJournal={() => setIsJournalOpen(true)}
        onOpenEarthCommand={() => setIsEarthCommandOpen(true)}
        onOpenAssetStudio={() => setIsAssetStudioOpen(true)}
        onReturnToMenu={() => setScreen('menu')}
      />

      <main className="flex-1 relative">
        {activeTab === 'galaxy' && (
          <GalaxyMap onStartMission={(missionId) => startMission(missionId)} />
        )}
        {activeTab === 'ship' && <ShipStatus />}
        {activeTab === 'crew' && <CrewRoster />}
        {activeTab === 'diplomacy' && <CivilizationHub />}
      </main>

      {/* Overlays and Modals */}
      {state.activeMission && <MissionRunner />}
      {isJournalOpen && <JournalModal onClose={() => setIsJournalOpen(false)} />}
      {isEarthCommandOpen && <EarthCommandModal onClose={() => setIsEarthCommandOpen(false)} />}
      {isAssetStudioOpen && <AssetManagerModal onClose={() => setIsAssetStudioOpen(false)} />}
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
