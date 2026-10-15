import React from 'react';
import { useGame } from '../context/GameContext';
import { 
  Rocket, 
  Play, 
  RotateCcw, 
  BookOpen, 
  Building2, 
  Code, 
  Sparkles, 
  ShieldCheck, 
  Compass, 
  Volume2, 
  VolumeX,
  FileCode2,
  FolderArchive
} from 'lucide-react';

interface MainMenuProps {
  onStartNewJourney: () => void;
  onResumeJourney: () => void;
  onOpenCodex: () => void;
  onOpenEarthCommand: () => void;
  onOpenAssetStudio: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartNewJourney,
  onResumeJourney,
  onOpenCodex,
  onOpenEarthCommand,
  onOpenAssetStudio
}) => {
  const { state, soundEnabled, toggleSound } = useGame();

  const canResume = state.inJourney && !state.journeyCompleted;

  return (
    <div className="relative min-h-screen bg-slate-950 flex flex-col justify-between overflow-hidden text-slate-100">
      {/* Background Starfield and Galactic Nebula Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.18),rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_80%_60%,rgba(99,102,241,0.15),rgba(0,0,0,0))] pointer-events-none" />
      
      {/* Subtle Grid Lines */}
      <div 
        className="absolute inset-0 opacity-[0.07] pointer-events-none" 
        style={{
          backgroundImage: `linear-gradient(#38bdf8 1px, transparent 1px), linear-gradient(90deg, #38bdf8 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />

      {/* Top Header / Status bar */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-cyan-500 via-sky-600 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/25">
            <div className="w-full h-full bg-slate-950 rounded-[7px] flex items-center justify-center">
              <Rocket className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <span className="text-xs font-mono-sci uppercase tracking-widest text-cyan-400 font-semibold block">
              UNITED EARTH DEEP EXPEDITION PROTOCOL
            </span>
            <span className="text-xs text-slate-400 font-mono-sci">
              Standard Temporal Horizon: 1,825 Solar Days (5 Years)
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={toggleSound}
            className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
            title={soundEnabled ? 'Mute SFX' : 'Enable SFX'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      {/* Main Center Content / Title Hero */}
      <main className="relative z-10 max-w-4xl mx-auto px-6 py-8 text-center flex flex-col items-center justify-center flex-1">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-800/60 text-cyan-300 text-xs font-mono-sci mb-6 shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>DEEP SPACE STRATEGY ODYSSEY</span>
        </div>

        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight font-display mb-4">
          <span className="bg-gradient-to-r from-cyan-300 via-sky-100 to-indigo-300 bg-clip-text text-transparent drop-shadow-sm">
            ARKUMA
          </span>
        </h1>

        <p className="max-w-2xl text-slate-300 text-base sm:text-lg mb-10 leading-relaxed font-light">
          Assemble an elite starship crew, configure modular hull compartments, and navigate a 
          treacherous 5-year journey across uncharted star systems, planetary frontiers, and 
          enigmatic alien civilizations. Every tactical choice, diplomatic stance, and step determines 
          whether you return home to Earth as heroes or vanish into the deep dark.
        </p>

        {/* Primary Action Buttons */}
        <div className="w-full max-w-md flex flex-col space-y-3.5">
          {canResume && (
            <button
              onClick={onResumeJourney}
              className="w-full group py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-display font-bold text-base tracking-wide flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/25 transition-all duration-200 transform hover:-translate-y-0.5"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Resume 5-Year Journey</span>
              <span className="text-xs font-mono-sci bg-emerald-950/50 px-2 py-0.5 rounded ml-2">
                Day {state.currentDay}
              </span>
            </button>
          )}

          <button
            onClick={onStartNewJourney}
            className={`w-full group py-3.5 px-6 rounded-xl text-white font-display font-bold text-base tracking-wide flex items-center justify-center space-x-2 shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 ${
              canResume 
                ? 'bg-slate-900 border border-cyan-500/40 hover:bg-slate-800 text-cyan-200' 
                : 'bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-cyan-500/25'
            }`}
          >
            {canResume ? <RotateCcw className="w-5 h-5 text-cyan-400" /> : <Rocket className="w-5 h-5" />}
            <span>{canResume ? 'Commission New Journey' : 'Embark on 5-Year Journey'}</span>
          </button>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={onOpenEarthCommand}
              className="py-2.5 px-4 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 text-xs font-mono-sci flex items-center justify-center space-x-2 transition-colors"
            >
              <Building2 className="w-4 h-4 text-cyan-400" />
              <span>Earth Command</span>
            </button>

            <button
              onClick={onOpenCodex}
              className="py-2.5 px-4 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 text-xs font-mono-sci flex items-center justify-center space-x-2 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>Journey Codex</span>
            </button>
          </div>

          <button
            onClick={onOpenAssetStudio}
            className="w-full py-2.5 px-4 rounded-lg bg-indigo-950/50 border border-indigo-700/50 hover:border-indigo-400 text-indigo-200 hover:text-white text-xs font-mono-sci flex items-center justify-center space-x-2 transition-colors shadow-sm"
          >
            <Code className="w-4 h-4 text-indigo-400" />
            <span>Asset Studio & Unity C# Bridge</span>
          </button>
        </div>
      </main>

      {/* Footer Feature Highlights */}
      <footer className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 border-t border-slate-800/80">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 flex items-start space-x-2.5">
            <Compass className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200 block">30 Star Systems</span>
              <span className="text-slate-400">Chart distances from 30 to 700 days with orbital exploration.</span>
            </div>
          </div>

          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 flex items-start space-x-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200 block">7 Ship Models</span>
              <span className="text-slate-400">Science, Military, and Diplomacy types across Light, Medium, Heavy.</span>
            </div>
          </div>

          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 flex items-start space-x-2.5">
            <FolderArchive className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200 block">Branching Mission Nodes</span>
              <span className="text-slate-400">Tactical checks, fatigue management, and Paragon vs Rogue outcomes.</span>
            </div>
          </div>

          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 flex items-start space-x-2.5">
            <FileCode2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-200 block">Unity C# Ready</span>
              <span className="text-slate-400">Exportable C# mechanics & custom image asset sharing integration.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
