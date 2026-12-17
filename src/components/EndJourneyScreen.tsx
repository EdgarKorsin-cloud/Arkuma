import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import confetti from 'canvas-confetti';
import { 
  Trophy, 
  RotateCcw, 
  AlertTriangle,
  Radio,
  Ban
} from 'lucide-react';
import { soundManager } from '../utils/sound';
import { CrewPortrait2D } from './LowerDecksArt';
import { NavyRankBadge } from './NavyRankBadge';

interface EndJourneyScreenProps {
  onStartNewJourney: () => void;
  onReturnToMenu: () => void;
}

export const EndJourneyScreen: React.FC<EndJourneyScreenProps> = ({
  onStartNewJourney,
  onReturnToMenu
}) => {
  const { state } = useGame();

  const isMia = Boolean(state.miaReason);
  const isHome = state.currentSystemId === 'sys-0';
  const isHullAlive = state.ship.hullCurrent > 0;
  const isVictory = !isMia && isHome && isHullAlive;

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
    } else if (isMia) {
      soundManager.playFailure();
    } else {
      soundManager.playHail();
    }
  }, [isVictory, isMia]);

  const yearsRecorded = (state.currentDay / 365).toFixed(1);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 sm:p-6 text-slate-100 relative overflow-hidden">
      {/* Background glow */}
      <div className={`absolute inset-0 pointer-events-none opacity-20 ${
        isVictory
          ? 'bg-[radial-gradient(circle_at_center,#22c55e_0,transparent_70%)]'
          : isMia
          ? 'bg-[radial-gradient(circle_at_center,#e11d48_0,transparent_70%)]'
          : 'bg-[radial-gradient(circle_at_center,#f59e0b_0,transparent_70%)]'
      }`} />

      <div className="max-w-3xl w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10 text-center">
        {/* Status Badge */}
        <div className={`w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg ${
          isVictory 
            ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-emerald-500/30' 
            : isMia
            ? 'bg-gradient-to-tr from-rose-700 to-red-600 text-white shadow-rose-500/30'
            : 'bg-gradient-to-tr from-amber-600 to-orange-500 text-white shadow-amber-500/30'
        }`}>
          {isVictory ? <Trophy className="w-10 h-10" /> : isMia ? <Radio className="w-10 h-10" /> : <AlertTriangle className="w-10 h-10" />}
        </div>

        <span className={`text-xs font-mono-sci uppercase tracking-widest block mb-1 ${
          isMia ? 'text-rose-400 font-bold' : 'text-cyan-400'
        }`}>
          {isMia ? 'SUBSPACE TRANSPONDER LOST — MIA PROTOCOL' : '5-YEAR EXPEDITION CONCLUSION REPORT'}
        </span>

        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-white mb-2">
          {isVictory
            ? 'Returned Home: Mission Victorious!'
            : state.miaReason === 'crew_lost'
            ? 'All Hands Lost in Action'
            : isMia
            ? 'Missing in Action: Signal Lost'
            : 'Deep Space Stranded: Pioneer Legacy'}
        </h1>

        <p className="max-w-xl mx-auto text-slate-300 text-sm font-sans leading-relaxed mb-6">
          {isVictory 
            ? `${state.ship.name} made it back to Earth Base within the 5-year timeline. All collected minerals, planetary scans, and civilizational ciphers have been banked into Earth Command archives.`
            : isMia
            ? state.miaReason === 'crew_lost'
              ? `${state.ship.name} lost all crew officers in deep space on Day ${state.currentDay}. The unmanned vessel is derelict and unplayable — launch a new expedition to chart the quadrant and locate its wreckage.`
              : state.miaReason === 'fuel_depleted'
              ? `${state.ship.name} exhausted all deuterium fuel reserves in deep space on Day ${state.currentDay}. Vessel and crew are Missing in Action and are no longer playable — launch a new expedition to explore further (survivors may still be located on surveys and missions).`
              : `${state.ship.name} exceeded the 5-year (1,825-day) voyage threshold on Day ${state.currentDay} before returning to Sol. Vessel and crew are Missing in Action and are no longer playable — launch a new expedition to explore further (survivors may still be located on surveys and missions).`
            : `${state.ship.name} exhausted its 5-year voyage threshold deep in the outer reaches. A permanent beacon and relic cache have been marked for subsequent Earth expeditions to discover and salvage.`}
        </p>

        {isMia && (
          <div className="mb-6 bg-rose-950/40 border border-rose-500/50 rounded-xl p-3.5 text-xs font-mono-sci text-rose-200 flex items-center justify-center space-x-2">
            <Ban className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              <strong>{state.ship.name}</strong> and its {state.crew.length} assigned officers are locked as <strong>{state.miaReason === 'crew_lost' ? 'LOST — UNPLAYABLE' : 'MIA — UNPLAYABLE'}</strong>. A new mission must be started.
            </span>
          </div>
        )}

        <div className="max-w-md mx-auto mb-5">
          <NavyRankBadge xp={state.playerXp ?? 0} />
        </div>

        {/* Detailed Voyage Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-sci text-xs mb-6 text-left">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block">VOYAGE TIME</span>
            <span className={`text-sm font-bold tabular-nums ${state.currentDay > 1825 ? 'text-rose-400' : 'text-cyan-300'}`}>
              {state.currentDay} / 1825 Days
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">{yearsRecorded} Solar Years</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block">SYSTEMS CHARTED</span>
            <span className="text-sm font-bold text-white tabular-nums">{state.stats.systemsVisited} / {state.systems.length} Systems</span>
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

        {/* Crew Manifest */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 mb-6 text-left">
          <span className={`text-[11px] font-mono-sci uppercase block mb-2.5 ${
            isMia ? 'text-rose-400 font-bold' : 'text-slate-400'
          }`}>
            {isMia ? `Missing in Action Personnel (${state.crew.length})` : `Veteran Officers (${state.crew.length})`}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {state.crew.map(c => (
              <div
                key={c.id}
                className={`px-2.5 py-2 rounded-lg border text-xs font-mono-sci flex items-center justify-between ${
                  c.isDead || isMia
                    ? 'bg-rose-950/20 border-rose-900/50 text-rose-200'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <div className={`w-8 h-8 rounded cel-frame overflow-hidden bg-slate-800 shrink-0 ${c.isDead ? 'grayscale opacity-70' : ''}`}>
                    <CrewPortrait2D member={c} className="w-full h-full" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-white block truncate">{c.name}</span>
                    <span className="text-[10px] text-slate-400 block truncate">
                      {c.isDead
                        ? `KIA Day ${c.deathDay ?? state.currentDay} · ${c.role}`
                        : `Lv.${c.level} ${c.role}`}
                    </span>
                  </div>
                </div>
                {c.isDead ? (
                  <span className="px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/70 text-rose-300 text-[9px] font-bold shrink-0">
                    KIA
                  </span>
                ) : isMia ? (
                  <span className="px-1.5 py-0.5 rounded bg-rose-900/80 border border-rose-600/60 text-rose-200 text-[9px] font-bold shrink-0">
                    MIA
                  </span>
                ) : null}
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
            <span>Start New 5-Year Mission</span>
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

