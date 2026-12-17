import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Flame, Laugh, ShieldAlert, X, Globe2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CivilizationTone } from '../types/game';
import { soundManager } from '../utils/sound';

const getToneConfig = (tone: CivilizationTone) => {
  switch (tone) {
    case 'funny':
      return {
        label: 'COMEDIC INCIDENT',
        border: 'border-amber-400/70',
        bg: 'from-amber-950/95 via-slate-950/95 to-slate-900/95',
        badge: 'bg-amber-500/20 border-amber-400/60 text-amber-300',
        icon: <Laugh className="w-4 h-4 text-amber-300" />
      };
    case 'entertaining':
      return {
        label: 'CURIOUS ENCOUNTER',
        border: 'border-emerald-400/70',
        bg: 'from-emerald-950/95 via-slate-950/95 to-slate-900/95',
        badge: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300',
        icon: <Sparkles className="w-4 h-4 text-emerald-300" />
      };
    case 'intense':
      return {
        label: 'INTENSE STANDOFF',
        border: 'border-rose-500/70',
        bg: 'from-rose-950/95 via-slate-950/95 to-slate-900/95',
        badge: 'bg-rose-500/20 border-rose-400/60 text-rose-300',
        icon: <Flame className="w-4 h-4 text-rose-400" />
      };
    default:
      return {
        label: 'DRAMATIC DISPATCH',
        border: 'border-cyan-400/70',
        bg: 'from-cyan-950/95 via-slate-950/95 to-slate-900/95',
        badge: 'bg-cyan-500/20 border-cyan-400/60 text-cyan-300',
        icon: <ShieldAlert className="w-4 h-4 text-cyan-300" />
      };
  }
};

export const CivilizationEventToast: React.FC = () => {
  const { state, dismissCivilizationEvent } = useGame();
  const event = state.lastCivilizationEvent;

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:w-[430px] z-[65]">
      <AnimatePresence>
        {event && (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto rounded-2xl border ${getToneConfig(event.tone).border} bg-gradient-to-br ${getToneConfig(event.tone).bg} backdrop-blur-xl shadow-2xl p-4 text-slate-100`}
          >
            {(() => {
              const cfg = getToneConfig(event.tone);
              return (
                <>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded border text-[10px] font-mono-sci font-bold uppercase ${cfg.badge}`}>
                        {cfg.icon}
                        <span>{cfg.label}</span>
                      </span>
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-[10px] font-mono-sci text-slate-200">
                        <Globe2 className="w-3 h-3 text-cyan-400" />
                        <span>{event.civilizationName}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        dismissCivilizationEvent();
                      }}
                      className="p-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                      aria-label="Dismiss civilization dispatch"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="text-sm font-display font-bold text-white mb-1">
                    {event.headline}
                  </h3>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans mb-2.5">
                    {event.narrative}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono-sci">
                    <span className="text-slate-400 truncate">
                      {event.contextTitle}
                    </span>
                    <span className="text-cyan-300 font-bold shrink-0">
                      {event.outcomeSummary}
                    </span>
                  </div>
                </>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
