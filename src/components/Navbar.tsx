import React from 'react';
import { useGame } from '../context/GameContext';
import { 
  Rocket, 
  Shield, 
  Zap, 
  BatteryCharging, 
  Clock, 
  BookOpen, 
  Building2, 
  Layers, 
  Volume2, 
  VolumeX, 
  Code,
  Users
} from 'lucide-react';

interface NavbarProps {
  activeTab: 'galaxy' | 'ship' | 'crew' | 'diplomacy';
  setActiveTab: (tab: 'galaxy' | 'ship' | 'crew' | 'diplomacy') => void;
  onOpenJournal: () => void;
  onOpenEarthCommand: () => void;
  onOpenAssetStudio: () => void;
  onReturnToMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenJournal,
  onOpenEarthCommand,
  onOpenAssetStudio,
  onReturnToMenu
}) => {
  const { state, soundEnabled, toggleSound, end5YearJourney } = useGame();

  const currentYear = Math.floor(state.currentDay / 365) + 1;
  const currentDayOfYear = (state.currentDay % 365) + 1;
  const daysRemaining = Math.max(0, state.maxJourneyDays - state.currentDay);
  const progressPercent = Math.min(100, Math.round((state.currentDay / state.maxJourneyDays) * 100));

  const hullPercent = Math.round((state.ship.hullCurrent / state.ship.hullMax) * 100);

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-cyan-500/20 px-3 py-2 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Ship Name */}
        <div className="flex items-center space-x-3">
          <button 
            onClick={onReturnToMenu}
            className="group flex items-center space-x-2 text-left focus:outline-none"
            title="Return to Main Menu"
          >
            <div className="w-8 h-8 rounded bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
              <Rocket className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-display font-bold text-base sm:text-lg tracking-wider bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 bg-clip-text text-transparent">
                  ARKUMA
                </span>
                <span className="text-[10px] font-mono-sci uppercase px-1.5 py-0.5 rounded bg-cyan-950/60 text-cyan-400 border border-cyan-800/50">
                  {state.ship.shipClass} {state.ship.type}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono-sci truncate max-w-[140px] sm:max-w-xs">
                {state.ship.name}
              </p>
            </div>
          </button>
        </div>

        {/* 5-Year Journey Day Clock & Status Gauges */}
        <div className="flex items-center space-x-4 sm:space-x-6">
          {/* Day & Year Clock */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1 text-center min-w-[130px]">
            <div className="flex items-center justify-between text-[11px] font-mono-sci text-slate-400">
              <span className="flex items-center text-cyan-400 font-semibold">
                <Clock className="w-3 h-3 mr-1" />
                Y{currentYear} D{currentDayOfYear}
              </span>
              <span>{state.currentDay} / {state.maxJourneyDays}d</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1 overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${progressPercent > 85 ? 'bg-amber-500' : 'bg-cyan-500'}`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[9px] text-slate-400 block mt-0.5">
              {daysRemaining > 0 ? `${daysRemaining} days remaining` : '5-Year Mandate Expired'}
            </span>
          </div>

          {/* Vitals: Hull, Power, Energy */}
          <div className="hidden md:flex items-center space-x-4 text-xs font-mono-sci">
            {/* Hull */}
            <div className="flex items-center space-x-1.5" title={`Hull: ${state.ship.hullCurrent}/${state.ship.hullMax}`}>
              <Shield className={`w-3.5 h-3.5 ${hullPercent < 35 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`} />
              <div className="w-16">
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>HULL</span>
                  <span>{hullPercent}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${hullPercent < 35 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                    style={{ width: `${hullPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Power */}
            <div className="flex items-center space-x-1.5" title={`Power: ${state.ship.power}`}>
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <div>
                <span className="text-[10px] text-slate-400 block">PWR</span>
                <span className="text-amber-300 font-bold">{state.ship.power}</span>
              </div>
            </div>

            {/* Energy */}
            <div className="flex items-center space-x-1.5" title={`Energy: ${state.ship.energy}`}>
              <BatteryCharging className="w-3.5 h-3.5 text-cyan-400" />
              <div>
                <span className="text-[10px] text-slate-400 block">ENG</span>
                <span className="text-cyan-300 font-bold">{state.ship.energy}</span>
              </div>
            </div>
          </div>
        </div>

        {/* View Switcher Tabs & Tools */}
        <div className="flex items-center space-x-1.5 sm:space-x-2">
          <nav className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800">
            <button
              onClick={() => setActiveTab('galaxy')}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-colors flex items-center space-x-1 ${
                activeTab === 'galaxy' 
                  ? 'bg-cyan-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Rocket className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Star Map</span>
            </button>
            <button
              onClick={() => setActiveTab('ship')}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-colors flex items-center space-x-1 ${
                activeTab === 'ship' 
                  ? 'bg-cyan-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ship Interior</span>
            </button>
            <button
              onClick={() => setActiveTab('crew')}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-colors flex items-center space-x-1 ${
                activeTab === 'crew' 
                  ? 'bg-cyan-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Crew ({state.crew.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('diplomacy')}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-colors flex items-center space-x-1 ${
                activeTab === 'diplomacy' 
                  ? 'bg-cyan-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="hidden sm:inline">Civilizations</span>
              <span className="sm:hidden">Civs</span>
            </button>
          </nav>

          {/* Quick Action Buttons */}
          <button
            onClick={onOpenJournal}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
            title="Captain's Journal"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenEarthCommand}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
            title="Earth Command & Meta Inventory"
          >
            <Building2 className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenAssetStudio}
            className="p-1.5 rounded-lg bg-indigo-950/60 border border-indigo-700/50 text-indigo-300 hover:text-indigo-100 hover:border-indigo-400 transition-colors"
            title="Asset Sharing & Unity C# Bridge"
          >
            <Code className="w-4 h-4" />
          </button>

          <button
            onClick={toggleSound}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            title={soundEnabled ? 'Mute SFX' : 'Enable SFX'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Complete 5-Year Journey / Return Home Button */}
          {state.currentSystemId === 'sys-0' ? (
            <button
              onClick={() => end5YearJourney(true)}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 transition-colors"
              title="Return to Earth and finish the 5-Year Odyssey"
            >
              Return Home
            </button>
          ) : daysRemaining <= 0 ? (
            <button
              onClick={() => end5YearJourney(false)}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/30 transition-colors animate-pulse"
              title="5-Year limit reached: Conclude expedition"
            >
              Conclude
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
};
