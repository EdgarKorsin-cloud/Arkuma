import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useGame } from '../context/GameContext';
import { getShipboardChoiceBlockReason } from '../data/shipboardCrewEvents';
import { ActiveShipboardCrewEvent, ShipboardEventChoice } from '../types/game';
import { CrewPortrait2D } from './LowerDecksArt';
import {
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Lock,
  MessageSquareWarning,
  Shield,
  Sparkles,
  Heart,
  Activity,
  Utensils
} from 'lucide-react';
import { INITIAL_FOOD_RATIONS } from '../utils/morale';

interface ResolvedOutcomeSnapshot {
  event: ActiveShipboardCrewEvent;
  choice: ShipboardEventChoice;
}

export const ShipboardCrewEventModal: React.FC = () => {
  const { state, resolveShipboardCrewEvent } = useGame();
  const [resolvedOutcome, setResolvedOutcome] = useState<ResolvedOutcomeSnapshot | null>(null);
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);

  const activeEvent = state.activeShipboardCrewEvent;
  const displayEvent = resolvedOutcome?.event ?? activeEvent;

  if (!displayEvent) return null;

  const isConflict = displayEvent.kind === 'conflict';
  const crewA = state.crew.find(c => c.id === displayEvent.crewAId);
  const crewB = state.crew.find(c => c.id === displayEvent.crewBId);
  const foodRations = state.earthInventory.food ?? INITIAL_FOOD_RATIONS;

  const handleSelectChoice = (choice: ShipboardEventChoice) => {
    const res = resolveShipboardCrewEvent(choice.id);
    if (!res.success) {
      setErrorFeedback(res.message);
      return;
    }
    setErrorFeedback(null);
    setResolvedOutcome({
      event: displayEvent,
      choice: res.choice ?? choice
    });
  };

  const handleCloseOutcome = () => {
    setResolvedOutcome(null);
    setErrorFeedback(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shipboard-crew-event-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className={`w-full max-w-3xl bg-slate-900 rounded-2xl shadow-2xl overflow-hidden my-auto cel-frame border ${
          isConflict ? 'border-amber-500/45' : 'border-emerald-500/45'
        }`}
      >
        {/* Header Bar */}
        <div
          className={`px-5 py-4 sm:px-6 border-b border-slate-800 ${
            isConflict
              ? 'bg-gradient-to-r from-amber-950/45 via-slate-900 to-slate-900'
              : 'bg-gradient-to-r from-emerald-950/45 via-slate-900 to-slate-900'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-sci">
            <span
              className={`inline-flex items-center gap-1.5 font-bold uppercase ${
                isConflict ? 'text-amber-300' : 'text-emerald-300'
              }`}
            >
              {isConflict ? (
                <MessageSquareWarning className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <HeartHandshake className="w-3.5 h-3.5 text-emerald-400" />
              )}
              {isConflict ? 'Crew Conflict' : 'Crew Bonding'}
            </span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="text-cyan-300 font-semibold">{displayEvent.locationDeck}</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="text-slate-400 tabular-nums">Day {displayEvent.day}</span>
          </div>

          <h2
            id="shipboard-crew-event-title"
            className="font-display text-xl sm:text-2xl font-bold text-white tracking-wide mt-1"
          >
            {displayEvent.title}
          </h2>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {/* Crew Dialogue Pair */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 flex items-start gap-3">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-700 bg-slate-900 shrink-0">
                {crewA ? (
                  <CrewPortrait2D member={crewA} className="w-full h-full" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-mono-sci text-slate-400">
                    {displayEvent.crewAName.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display font-bold text-sm text-white truncate">
                    {displayEvent.crewAName}
                  </span>
                  <span className="text-[11px] font-mono-sci text-cyan-400">
                    {displayEvent.crewARole}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 italic leading-snug">
                  {displayEvent.dialogueA}
                </p>
              </div>
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 flex items-start gap-3">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-700 bg-slate-900 shrink-0">
                {crewB ? (
                  <CrewPortrait2D member={crewB} className="w-full h-full" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-mono-sci text-slate-400">
                    {displayEvent.crewBName.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display font-bold text-sm text-white truncate">
                    {displayEvent.crewBName}
                  </span>
                  <span className="text-[11px] font-mono-sci text-amber-300">
                    {displayEvent.crewBRole}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 italic leading-snug">
                  {displayEvent.dialogueB}
                </p>
              </div>
            </div>
          </div>

          {/* Situation Narrative */}
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {displayEvent.narrative}
          </p>

          {/* Ship Readiness & Supplies Strip */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5 px-3.5 rounded-xl bg-slate-950/85 border border-slate-800 text-xs font-mono-sci tabular-nums">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Heart className="w-3.5 h-3.5 text-pink-400" />
                Morale <strong className="text-pink-300">{Math.round(state.ship.morale)}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                Stress <strong className="text-amber-300">{Math.round(state.ship.stress ?? 10)}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                Hull <strong className="text-emerald-300">{state.ship.hullCurrent}/{state.ship.hullMax}</strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Utensils className="w-3 h-3 text-emerald-400" />
                Food <strong className="text-emerald-300">{foodRations}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Alloy <strong className="text-slate-200">{state.earthInventory.alloy}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Credits <strong className="text-amber-300">{state.earthInventory.credits}</strong></span>
            </div>
          </div>

          {errorFeedback && (
            <div className="px-3.5 py-2 rounded-lg border border-rose-500/50 bg-rose-950/50 text-xs font-mono-sci text-rose-200">
              {errorFeedback}
            </div>
          )}

          {/* Resolution View OR Mediation Choices */}
          {resolvedOutcome ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="rounded-xl border border-emerald-500/45 bg-emerald-950/25 p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <div className="text-xs font-mono-sci uppercase text-emerald-300 font-bold">
                    Mediation Complete · {resolvedOutcome.choice.label}
                  </div>
                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                    {resolvedOutcome.choice.resolutionText}
                  </p>
                  <div className="text-xs font-mono-sci text-cyan-300 tabular-nums pt-1">
                    {resolvedOutcome.choice.outcomeSummary}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCloseOutcome}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Continue Watch
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Captain&apos;s Mediation Decision</span>
                <span className="inline-flex items-center gap-1.5 font-mono-sci text-cyan-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  Shapes crew morale, stress &amp; camaraderie
                </span>
              </div>

              <div className="space-y-2.5">
                {displayEvent.choices.map((choice) => {
                  const blockReason = getShipboardChoiceBlockReason(state, choice);
                  const isDisabled = Boolean(blockReason);

                  return (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleSelectChoice(choice)}
                      className={`w-full min-h-[44px] text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                        isDisabled
                          ? 'bg-slate-950/50 border-slate-800/80 opacity-55 cursor-not-allowed'
                          : choice.tone === 'empathetic' || choice.tone === 'playful'
                          ? 'bg-slate-950/90 border-emerald-500/35 hover:border-emerald-400 hover:bg-slate-800/80 cursor-pointer'
                          : choice.tone === 'diplomatic'
                          ? 'bg-slate-950/90 border-cyan-500/35 hover:border-cyan-400 hover:bg-slate-800/80 cursor-pointer'
                          : 'bg-slate-950/85 border-amber-500/35 hover:border-amber-400 hover:bg-slate-800/80 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-display font-bold text-sm sm:text-base text-slate-100">
                              {choice.label}
                            </span>
                            <span className="text-xs font-mono-sci font-semibold capitalize text-slate-400">
                              {choice.tone}
                            </span>
                          </div>

                          <p className="text-xs sm:text-sm text-slate-300 leading-snug">
                            {choice.description}
                          </p>

                          <div className="pt-1 text-xs font-mono-sci text-emerald-300 tabular-nums">
                            {choice.outcomeSummary}
                          </div>

                          {blockReason && (
                            <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-mono-sci text-amber-300">
                              <Lock className="w-3.5 h-3.5 shrink-0" />
                              <span>{blockReason}</span>
                            </div>
                          )}
                        </div>

                        <div className="shrink-0 self-center">
                          {isDisabled ? (
                            <Lock className="w-4 h-4 text-amber-400/70" />
                          ) : (
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 text-cyan-300">
                              <ArrowRight className="w-4 h-4" />
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
