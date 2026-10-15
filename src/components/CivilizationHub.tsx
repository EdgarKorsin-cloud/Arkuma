import React from 'react';
import { useGame } from '../context/GameContext';
import { Civilization } from '../types/game';
import { 
  Globe2, 
  Sparkles, 
  ShieldCheck, 
  Cpu, 
  ShieldAlert, 
  MessageSquare, 
  Gift, 
  Award,
  Compass
} from 'lucide-react';
import { soundManager } from '../utils/sound';

export const CivilizationHub: React.FC = () => {
  const { state, addJournalEntry } = useGame();

  const handleHail = (civ: Civilization) => {
    soundManager.playHail();
    let reply = '';
    if (state.paragonGlobal >= 30) {
      reply = `${civ.name} honors your peaceful, enlightened diplomacy across the stars. They offer safe passage and high regard.`;
    } else if (state.paragonGlobal <= -30) {
      reply = `${civ.name} issues a stern warning: your rogue aggressions and forceful annexations have not gone unnoticed!`;
    } else {
      reply = `${civ.name} maintains cautious surveillance on Arkuma. Continue your missions honorably.`;
    }

    addJournalEntry(
      `Diplomatic Transmission: ${civ.name}`,
      civ.name,
      'Diplomacy',
      reply
    );
  };

  const getStandingBadge = (score: number) => {
    if (score >= 40) return { label: 'Allied', color: 'bg-emerald-950 text-emerald-300 border-emerald-800' };
    if (score >= 10) return { label: 'Friendly', color: 'bg-cyan-950 text-cyan-300 border-cyan-800' };
    if (score >= -10) return { label: 'Neutral', color: 'bg-slate-900 text-slate-300 border-slate-700' };
    if (score >= -35) return { label: 'Cautious', color: 'bg-amber-950 text-amber-300 border-amber-800' };
    return { label: 'Hostile', color: 'bg-rose-950 text-rose-300 border-rose-800' };
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider block">
            INTERSTELLAR RELATIONS & DIPLOMATIC STANDING
          </span>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide">
            Galactic Civilizations
          </h1>
          <p className="text-sm text-slate-400 font-mono-sci">
            3 Primary Sentient Civilizations monitor your journey choices, mission decisions, and moral actions.
          </p>
        </div>
      </div>

      {/* Global Paragon vs Rogue Alignment Meter */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 mb-8 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-mono-sci uppercase text-slate-400 block">
              Arkuma Moral Philosophy Metric
            </span>
            <h2 className="text-xl font-display font-bold text-white">
              {state.paragonGlobal > 15 ? 'Paragon Path (Peace & Exploration)' : state.paragonGlobal < -15 ? 'Rogue Path (Domination & Extraction)' : 'Pragmatic Neutrality'}
            </h2>
          </div>

          <div className="flex items-center space-x-2 font-mono-sci text-xs">
            <span className="text-rose-400 font-bold">Rogue (-100)</span>
            <span className="text-slate-500">|</span>
            <span className={`font-bold ${state.paragonGlobal >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
              Score: {state.paragonGlobal > 0 ? `+${state.paragonGlobal}` : state.paragonGlobal}
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-cyan-400 font-bold">Paragon (+100)</span>
          </div>
        </div>

        {/* Alignment Progress Bar */}
        <div className="relative w-full h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          {/* Center Mark */}
          <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-slate-600 z-10" />

          {/* Indicator fill */}
          <div 
            className={`h-full transition-all duration-500 ${
              state.paragonGlobal >= 0 
                ? 'bg-gradient-to-r from-cyan-600 to-emerald-500' 
                : 'bg-gradient-to-r from-rose-600 to-amber-500'
            }`}
            style={{
              width: `${Math.abs(state.paragonGlobal) / 2}%`,
              marginLeft: state.paragonGlobal >= 0 ? '50%' : `${50 - (Math.abs(state.paragonGlobal) / 2)}%`
            }}
          />
        </div>

        <p className="text-xs text-slate-400 font-sans mt-3">
          Your alignment shifts with mission step decisions. Civilizations review your Paragon/Rogue rating before providing deep-space assistance, offering recruits, or granting diplomatic immunity.
        </p>
      </div>

      {/* 3 Civilizations Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {state.civilizations.map((civ) => {
          const badge = getStandingBadge(state.paragonGlobal + civ.paragonScore);

          return (
            <div
              key={civ.id}
              className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between pb-3 border-b border-slate-800 mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-cyan-950 border border-cyan-800/60 flex items-center justify-center text-cyan-400">
                      {civ.category === 'Space Farers' ? (
                        <Globe2 className="w-5 h-5" />
                      ) : civ.category === 'Non-space traveling but Advanced' ? (
                        <Cpu className="w-5 h-5" />
                      ) : (
                        <ShieldAlert className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-white text-base">
                        {civ.name}
                      </h3>
                      <span className="text-[10px] font-mono-sci text-cyan-300 block">
                        {civ.category}
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-mono-sci uppercase px-2 py-0.5 rounded border ${badge.color}`}>
                    {badge.label}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans mb-4">
                  {civ.description}
                </p>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono-sci space-y-1 mb-4">
                  <span className="text-slate-500 block text-[10px]">PREFERRED VALUES:</span>
                  <p className="text-cyan-200">{civ.preferredValues}</p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => handleHail(civ)}
                  className="w-full py-2.5 px-3 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-mono-sci text-slate-200 hover:text-white flex items-center justify-center space-x-2 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Transmit Sub-Space Hail</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
