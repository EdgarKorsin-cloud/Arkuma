import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Crosshair,
  Shield,
  Swords,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Flame,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { EnemyTacticalStatus, MissionStepTacticalFeedback } from '../types/game';
import { LiveTacticalCombatSnapshot } from '../utils/tacticalCombat';

export interface CombatImpactBurst {
  id: string;
  feedback: MissionStepTacticalFeedback;
  success: boolean;
}

interface TacticalCombatOverlayProps {
  shipName: string;
  hullCurrent: number;
  hullMax: number;
  snapshot: LiveTacticalCombatSnapshot;
  isEngaging: boolean;
  latestBurst: CombatImpactBurst | null;
}

const getEnemyStatusBadgeStyle = (status: EnemyTacticalStatus): string => {
  switch (status) {
    case 'Shielded':
      return 'bg-sky-950/80 border-sky-500/60 text-sky-300';
    case 'Shields Breached':
      return 'bg-amber-950/80 border-amber-500/70 text-amber-300';
    case 'Disrupted':
      return 'bg-indigo-950/80 border-indigo-400/70 text-indigo-300';
    case 'Counter-Attacking':
      return 'bg-rose-950/90 border-rose-500/80 text-rose-200';
    case 'Critical':
      return 'bg-orange-950/90 border-orange-500/80 text-orange-200';
    case 'Neutralized':
      return 'bg-emerald-950/80 border-emerald-500/70 text-emerald-300';
    default:
      return 'bg-slate-900 border-slate-700 text-slate-300';
  }
};

export const TacticalCombatOverlay: React.FC<TacticalCombatOverlayProps> = ({
  shipName,
  hullCurrent,
  hullMax,
  snapshot,
  isEngaging,
  latestBurst
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(false);

  const friendlyHullPct =
    hullMax > 0 ? Math.max(0, Math.min(100, Math.round((hullCurrent / hullMax) * 100))) : 100;
  const enemyArmorPct =
    snapshot.enemyMaxArmor > 0
      ? Math.max(0, Math.min(100, Math.round((snapshot.enemyArmor / snapshot.enemyMaxArmor) * 100)))
      : 0;
  const enemyShieldPct =
    snapshot.enemyMaxShield > 0
      ? Math.max(0, Math.min(100, Math.round((snapshot.enemyShield / snapshot.enemyMaxShield) * 100)))
      : 0;

  return (
    <>
      {/* Non-blocking Floating Impact Feedback Flash */}
      <div className="pointer-events-none fixed inset-x-0 top-20 z-[70] flex justify-center px-4">
        <AnimatePresence>
          {latestBurst && (
            <motion.div
              key={latestBurst.id}
              initial={{ opacity: 0, y: 18, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -22, scale: 0.95 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className={`px-4 py-2.5 rounded-xl border backdrop-blur-xl shadow-2xl flex flex-wrap items-center gap-3 font-mono-sci text-xs ${
                latestBurst.feedback.isCriticalStrike
                  ? 'bg-amber-950/90 border-amber-400 text-amber-100 shadow-amber-500/25'
                  : latestBurst.success
                  ? 'bg-cyan-950/90 border-cyan-400 text-cyan-100 shadow-cyan-500/25'
                  : 'bg-rose-950/90 border-rose-500 text-rose-100 shadow-rose-500/30'
              }`}
            >
              <span className="flex items-center gap-1.5 font-bold uppercase">
                {latestBurst.feedback.isCriticalStrike ? (
                  <Flame className="w-4 h-4 text-amber-400" />
                ) : latestBurst.success ? (
                  <Crosshair className="w-4 h-4 text-cyan-300" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                )}
                <span>
                  {latestBurst.feedback.isCriticalStrike
                    ? 'CRITICAL STRIKE'
                    : latestBurst.success
                    ? 'TACTICAL HIT'
                    : latestBurst.feedback.isCriticalBreach
                    ? 'HULL BREACH COUNTER'
                    : 'ENEMY COUNTER-FIRE'}
                </span>
              </span>

              {latestBurst.feedback.damageDealt > 0 && (
                <span className="px-2 py-0.5 rounded bg-slate-950/80 border border-cyan-500/50 text-cyan-300 font-bold tabular-nums">
                  -{latestBurst.feedback.damageDealt} ENEMY DMG
                </span>
              )}

              {latestBurst.feedback.hullDamageTaken > 0 ? (
                <span className="px-2 py-0.5 rounded bg-slate-950/80 border border-rose-500/60 text-rose-300 font-bold tabular-nums">
                  -{latestBurst.feedback.hullDamageTaken} HULL TAKEN
                  {latestBurst.feedback.shieldMitigated > 0
                    ? ` (${latestBurst.feedback.shieldMitigated} Shielded)`
                    : ''}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded bg-slate-950/80 border border-emerald-500/50 text-emerald-300 font-bold">
                  0 HULL DMG
                </span>
              )}

              <span className="text-[11px] text-slate-200 font-semibold">
                Target → {latestBurst.feedback.enemyStatusTransition} ({latestBurst.feedback.statusEffectApplied})
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sticky Collapsible Tactical Combat Overlay HUD */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className={`sticky top-2 z-[60] max-w-6xl mx-auto w-full mb-4 rounded-xl border backdrop-blur-xl shadow-2xl transition-colors ${
          isEngaging
            ? 'bg-slate-950/95 border-amber-400/70 shadow-amber-500/15'
            : snapshot.enemyStatus === 'Counter-Attacking'
            ? 'bg-slate-950/95 border-rose-500/60 shadow-rose-950/30'
            : snapshot.enemyStatus === 'Neutralized'
            ? 'bg-slate-950/95 border-emerald-500/60 shadow-emerald-950/25'
            : 'bg-slate-950/92 border-cyan-500/40 shadow-cyan-950/30'
        }`}
      >
        {/* Top Compact Tactical Strip */}
        <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <motion.div
              animate={isEngaging ? { rotate: [0, 90, 180], scale: [1, 1.15, 1] } : undefined}
              transition={{ duration: 0.7, repeat: isEngaging ? Infinity : 0 }}
              className={`w-7 h-7 rounded-lg flex items-center justify-center border ${
                isEngaging
                  ? 'bg-amber-950/80 border-amber-400/70 text-amber-300'
                  : snapshot.enemyStatus === 'Neutralized'
                  ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                  : 'bg-cyan-950/80 border-cyan-500/60 text-cyan-300'
              }`}
            >
              {snapshot.enemyStatus === 'Neutralized' ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Crosshair className="w-4 h-4" />
              )}
            </motion.div>

            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-mono-sci font-bold uppercase tracking-wider text-white">
                  Tactical Combat HUD
                </span>
                <span
                  className={`text-[10px] font-mono-sci uppercase px-1.5 py-0.5 rounded border font-bold ${
                    isEngaging
                      ? 'bg-amber-950/90 border-amber-400/60 text-amber-300 animate-pulse'
                      : getEnemyStatusBadgeStyle(snapshot.enemyStatus)
                  }`}
                >
                  {isEngaging ? 'Engaging Hostile...' : snapshot.enemyStatus}
                </span>
              </div>
              <span className="text-[10px] font-mono-sci text-slate-400 block">
                Hostile: {snapshot.enemyProfile.name} ({snapshot.enemyProfile.classification})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono-sci text-[11px]">
            <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-cyan-300 tabular-nums">
              Dealt: <strong className="text-white">{snapshot.totalDamageDealt}</strong>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-rose-300 tabular-nums">
              Hull Lost: <strong className="text-white">{snapshot.totalHullDamageTaken}</strong>
            </div>
            {snapshot.totalShieldMitigated > 0 && (
              <div className="hidden sm:block px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-emerald-300 tabular-nums">
                Blocked: <strong className="text-white">{snapshot.totalShieldMitigated}</strong>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-colors"
              title={collapsed ? 'Expand Tactical Overlay' : 'Minimize Tactical Overlay'}
            >
              {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Expanded Real-Time Combat Telemetry & Status Matrix */}
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-slate-800/80"
            >
              <div className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3">
                {/* Friendly Force Card */}
                <div className="md:col-span-4 relative bg-slate-900/85 border border-slate-800 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-mono-sci font-bold text-cyan-300 flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="truncate max-w-[150px]">{shipName}</span>
                    </span>
                    <span className={`text-[11px] font-mono-sci font-bold tabular-nums ${
                      friendlyHullPct < 20
                        ? 'text-rose-400'
                        : friendlyHullPct < 50
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }`}>
                      {hullCurrent} / {hullMax} Hull
                    </span>
                  </div>

                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden mb-2">
                    <motion.div
                      animate={{ width: `${friendlyHullPct}%` }}
                      transition={{ duration: 0.4 }}
                      className={`h-full ${
                        friendlyHullPct < 20
                          ? 'bg-rose-500'
                          : friendlyHullPct < 50
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono-sci text-slate-400">
                    <span>Shield Absorbed: {snapshot.totalShieldMitigated}</span>
                    <span className="text-rose-300">Damage Taken: -{snapshot.totalHullDamageTaken}</span>
                  </div>

                  <AnimatePresence>
                    {latestBurst && latestBurst.feedback.hullDamageTaken > 0 && (
                      <motion.span
                        key={`f-${latestBurst.id}`}
                        initial={{ opacity: 0, y: 6, scale: 0.9 }}
                        animate={{ opacity: 1, y: -4, scale: 1 }}
                        exit={{ opacity: 0, y: -14 }}
                        className="absolute -top-2 right-2 px-1.5 py-0.5 rounded bg-rose-600 text-white font-mono-sci text-[10px] font-bold shadow-lg"
                      >
                        -{latestBurst.feedback.hullDamageTaken} HULL
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                {/* Live Tactical Exchange Feed (Center) */}
                <div className="md:col-span-4 bg-slate-900/65 border border-slate-800/80 rounded-lg p-2.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[10px] font-mono-sci text-slate-400 mb-1">
                    <span className="uppercase font-bold text-slate-300 flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>Combat Feed</span>
                    </span>
                    <span>
                      {snapshot.stagesPassed} Won · {snapshot.stagesFailed} Hit
                    </span>
                  </div>

                  {snapshot.exchanges.length === 0 ? (
                    <p className="text-[11px] font-mono-sci text-slate-500 my-auto text-center">
                      Assign a specialist below to initiate tactical exchange.
                    </p>
                  ) : (
                    <div className="space-y-1 max-h-16 overflow-y-auto pr-1">
                      {snapshot.exchanges
                        .slice(-2)
                        .reverse()
                        .map((ex, i) => (
                          <div
                            key={`${ex.stageIndex}-${i}`}
                            className="flex items-center justify-between text-[10px] font-mono-sci bg-slate-950/80 border border-slate-800/80 rounded px-2 py-1"
                          >
                            <span className="truncate text-slate-300 pr-2">
                              S{ex.stageIndex + 1} · {ex.specialistName.split(' ')[0]} ·{' '}
                              <span className="text-amber-300">{ex.statusEffectApplied}</span>
                            </span>
                            <span className="shrink-0 font-bold tabular-nums">
                              {ex.damageDealt > 0 && (
                                <span className="text-cyan-300 mr-1.5">-{ex.damageDealt}</span>
                              )}
                              {ex.hullDamageTaken > 0 && (
                                <span className="text-rose-400">-{ex.hullDamageTaken}H</span>
                              )}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Hostile Threat Card */}
                <div className="md:col-span-4 relative bg-slate-900/85 border border-slate-800 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-mono-sci font-bold text-rose-300 flex items-center gap-1">
                      <Swords className="w-3.5 h-3.5 text-rose-400" />
                      <span className="truncate max-w-[140px]">{snapshot.enemyProfile.name}</span>
                    </span>
                    <span className="text-[11px] font-mono-sci font-bold text-slate-200 tabular-nums">
                      {snapshot.enemyArmor} / {snapshot.enemyMaxArmor}
                    </span>
                  </div>

                  {/* Enemy Shield + Armor Stacked Bars */}
                  <div className="space-y-1 mb-2">
                    <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden" title="Hostile Shields">
                      <motion.div
                        animate={{ width: `${enemyShieldPct}%` }}
                        transition={{ duration: 0.4 }}
                        className="h-full bg-sky-400"
                      />
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden" title="Hostile Hull/Integrity">
                      <motion.div
                        animate={{ width: `${enemyArmorPct}%` }}
                        transition={{ duration: 0.4 }}
                        className={`h-full ${
                          enemyArmorPct <= 30 ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Active Enemy Status Changes */}
                  <div className="flex flex-wrap items-center gap-1">
                    {snapshot.activeStatusEffects.length > 0 ? (
                      snapshot.activeStatusEffects.slice(-2).map((effect) => (
                        <span
                          key={effect}
                          className="text-[9px] font-mono-sci px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-amber-300 font-semibold"
                        >
                          {effect}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] font-mono-sci text-slate-400">
                        Shields Online: {snapshot.enemyShield}/{snapshot.enemyMaxShield}
                      </span>
                    )}
                  </div>

                  <AnimatePresence>
                    {latestBurst && latestBurst.feedback.damageDealt > 0 && (
                      <motion.span
                        key={`e-${latestBurst.id}`}
                        initial={{ opacity: 0, y: 6, scale: 0.9 }}
                        animate={{ opacity: 1, y: -4, scale: 1 }}
                        exit={{ opacity: 0, y: -14 }}
                        className={`absolute -top-2 right-2 px-1.5 py-0.5 rounded font-mono-sci text-[10px] font-bold shadow-lg ${
                          latestBurst.feedback.isCriticalStrike
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-cyan-600 text-white'
                        }`}
                      >
                        {latestBurst.feedback.isCriticalStrike ? 'CRIT ' : ''}-{latestBurst.feedback.damageDealt} DMG
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
};
