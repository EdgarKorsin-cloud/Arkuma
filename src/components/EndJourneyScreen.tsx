import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import confetti from 'canvas-confetti';
import { 
  Trophy, 
  Sparkles, 
  RotateCcw, 
  Award, 
  Compass, 
  Crosshair, 
  ShieldCheck, 
  Globe2, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { soundManager } from '../utils/sound';

interface EndJourneyScreenProps {
  onStartNewJourney: () => void;
  onReturnToMenu: () => void;
}

export const EndJourneyScreen: React.FC<EndJourneyScreenProps> = ({
  onStartNewJourney,
  onReturnToMenu
}) => {
  const { state } = useGame();

  const isHome = state.currentSystemId === 'sys-0';
  const isHullAlive = state.ship.hullCurrent > 0;
  const isVictory = isHome && isHullAlive;

  useEffect(() => {
    if (isVictory) {
      soundManager.playSuccess();
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {}
    } else {
      soundManager.playHail();
    }
  }, [isVictory]);

  const yearsRecorded = (state.currentDay / 365).toFixed(1);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 sm:p-6 text-slate-100 relative overflow-hidden">
      {/* Background glow */}
      <div className={`absolute inset-0 pointer-events-none opacity-20 ${
        isVictory ? 'bg-[radial-gradient(circle_at_center,#22c55e_0,transparent_70%)]' : 'bg-[radial-gradient(circle_at_center,#f59e0b_0,transparent_70%)]'
      }`} />

      <div className="max-w-3xl w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10 text-center">
        {/* Status Badge */}
        <div className={`w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg ${
          isVictory 
            ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-emerald-500/30' 
            : 'bg-gradient-to-tr from-amber-600 to-orange-500 text-white shadow-amber-500/30'
        }`}>
          {isVictory ? <Trophy className="w-10 h-10" /> : <AlertTriangle className="w-10 h-10" />}
        </div>

        <span className="text-xs font-mono-sci uppercase tracking-widest text-cyan-400 block mb-1">
          5-YEAR EXPEDITION CONCLUSION REPORT
        </span>

        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-white mb-2">
          {isVictory ? 'Returned Home: Mission Victorious!' : 'Deep Space Stranded: Pioneer Legacy'}
        </h1>

        <p className="max-w-xl mx-auto text-slate-300 text-sm font-sans leading-relaxed mb-6">
          {isVictory 
            ? `${state.ship.name} made it back to Earth Base within the 5-year timeline. All collected minerals, planetary scans, and civilizational ciphers have been banked into Earth Command archives.`
            : `${state.ship.name} exhausted its 5-year voyage threshold deep in the outer reaches. A permanent beacon and relic cache have been marked for subsequent Earth expeditions to discover and salvage.`}
        </p>

        {/* Detailed Voyage Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-sci text-xs mb-6 text-left">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block">VOYAGE TIME</span>
            <span className="text-sm font-bold text-cyan-300">{state.currentDay} / 1825 Days</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">{yearsRecorded} Solar Years</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block">SYSTEMS CHARTED</span>
            <span className="text-sm font-bold text-white">{state.stats.systemsVisited} / 30 Systems</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">{state.stats.planetsSurveyed} Planets</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block">MISSIONS PASSED</span>
            <span className="text-sm font-bold text-emerald-400">{state.stats.missionsSucceeded} / {state.stats.missionsAttempted}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">{state.stats.debrisSalvaged} Salvages</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block">MORAL ALIGNMENT</span>
            <span className={`text-sm font-bold ${state.paragonGlobal >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
              {state.paragonGlobal >= 0 ? `+${state.paragonGlobal} Paragon` : `${state.paragonGlobal} Rogue`}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Civilization Score</span>
          </div>
        </div>

        {/* Surviving Officers */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 mb-6 text-left">
          <span className="text-[11px] font-mono-sci uppercase text-slate-400 block mb-2">
            Veteran Officers ({state.crew.length})
          </span>
          <div className="flex flex-wrap gap-2">
            {state.crew.map(c => (
              <div key={c.id} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-xs font-mono-sci text-slate-300 flex items-center space-x-1.5">
                <span className="text-cyan-400 font-bold">Lv.{c.level}</span>
                <span>{c.name}</span>
                <span className="text-[10px] text-slate-500">({c.role})</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onStartNewJourney}
            className="w-full sm:w-auto py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-display font-bold text-sm flex items-center justify-center space-x-2 shadow-lg shadow-cyan-600/25 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Launch New 5-Year Expedition</span>
          </button>

          <button
            onClick={onReturnToMenu}
            className="w-full sm:w-auto py-3.5 px-6 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-mono-sci text-xs font-bold transition-colors"
          >
            <span>Return to Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
