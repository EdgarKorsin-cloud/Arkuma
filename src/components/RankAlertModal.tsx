import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { soundManager } from '../utils/sound';
import { NavyInsigniaSVG } from './NavyRankBadge';

export const RankAlertModal: React.FC = () => {
  const { state, dismissRankAlert } = useGame();
  const alert = state.rankChangeAlert;

  useEffect(() => {
    if (!alert) return;
    if (alert.direction === 'up') {
      soundManager.playSuccess();
      try {
        confetti({
          particleCount: 85,
          spread: 70,
          origin: { y: 0.55 }
        });
      } catch {}
    } else {
      soundManager.playFailure();
    }
  }, [alert?.id]);

  if (!alert) return null;

  const isPromotion = alert.direction === 'up';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rank-alert-title"
    >
      <div
        className={`max-w-lg w-full rounded-2xl border p-6 shadow-2xl bg-slate-900 ${
          isPromotion ? 'border-amber-400/70' : 'border-rose-500/70'
        }`}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center space-x-3">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                isPromotion
                  ? 'bg-amber-500/20 border border-amber-400/60 text-amber-300'
                  : 'bg-rose-500/20 border border-rose-400/60 text-rose-300'
              }`}
            >
              {isPromotion ? <Award className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
            </div>
            <div>
              <span
                className={`text-[10px] font-mono-sci uppercase tracking-widest font-bold block ${
                  isPromotion ? 'text-amber-400' : 'text-rose-400'
                }`}
              >
                {isPromotion ? 'ADMIRALTY PROMOTION DISPATCH' : 'ADMIRALTY COMMAND REVIEW'}
              </span>
              <h2 id="rank-alert-title" className="text-xl font-display font-bold text-white">
                {isPromotion
                  ? `Promoted to ${alert.newRank.title}`
                  : `Rank Reduced to ${alert.newRank.title}`}
              </h2>
            </div>
          </div>

          <span
            className={`px-2 py-1 rounded text-xs font-mono-sci font-bold tabular-nums shrink-0 ${
              alert.xpDelta >= 0
                ? 'bg-emerald-950/80 border border-emerald-600/60 text-emerald-300'
                : 'bg-rose-950/80 border border-rose-600/60 text-rose-300'
            }`}
          >
            {alert.xpDelta >= 0 ? `+${alert.xpDelta}` : alert.xpDelta} XP
          </span>
        </div>

        {/* Rank Transition Visual */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5 min-w-0">
            <NavyInsigniaSVG rank={alert.previousRank} className="w-10 h-6 shrink-0 opacity-75" />
            <div className="min-w-0">
              <span className="text-[10px] font-mono-sci text-slate-500 block">PREVIOUS</span>
              <span className="text-xs font-display font-semibold text-slate-300 truncate block">
                {alert.previousRank.title}
              </span>
            </div>
          </div>

          <ArrowRight
            className={`w-5 h-5 shrink-0 ${isPromotion ? 'text-amber-400' : 'text-rose-400'}`}
          />

          <div className="flex items-center space-x-2.5 min-w-0">
            <NavyInsigniaSVG rank={alert.newRank} className="w-11 h-6 shrink-0" />
            <div className="min-w-0">
              <span
                className={`text-[10px] font-mono-sci block ${
                  isPromotion ? 'text-amber-400' : 'text-rose-400'
                }`}
              >
                NEW RANK
              </span>
              <span className="text-xs font-display font-bold text-white truncate block">
                {alert.newRank.title}
              </span>
            </div>
          </div>
        </div>

        {/* Proudness / Encouragement Message */}
        <div
          className={`rounded-xl p-4 mb-4 border text-sm leading-relaxed ${
            isPromotion
              ? 'bg-amber-950/30 border-amber-500/40 text-amber-100'
              : 'bg-sky-950/30 border-sky-500/40 text-sky-100'
          }`}
        >
          <p className="font-sans">{alert.message}</p>
        </div>

        <div className="flex items-center justify-between text-xs font-mono-sci text-slate-400 mb-5">
          <span className="truncate pr-3">Operation: {alert.missionTitle}</span>
          <span className="tabular-nums text-slate-200 shrink-0">
            Total Service: <strong className="text-amber-300">{alert.totalXp} XP</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={dismissRankAlert}
          className={`w-full py-3 px-4 rounded-xl font-display font-bold text-sm flex items-center justify-center space-x-2 transition-colors ${
            isPromotion
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              : 'bg-cyan-600 hover:bg-cyan-500 text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Acknowledge Admiralty Dispatch</span>
        </button>
      </div>
    </div>
  );
};
