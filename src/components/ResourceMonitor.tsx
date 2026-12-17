import React from 'react';
import { useGame } from '../context/GameContext';
import {
  Shield,
  Fuel,
  Zap,
  BatteryCharging,
  HeartHandshake,
  AlertTriangle,
  Activity
} from 'lucide-react';
import { estimateRemainingRangeDays } from '../utils/fuel';
import { INITIAL_FOOD_RATIONS, getStressTier } from '../utils/morale';

interface ResourceMonitorProps {
  onInspectShip?: () => void;
  onInspectResources?: () => void;
}

export const ResourceMonitor: React.FC<ResourceMonitorProps> = ({
  onInspectShip,
  onInspectResources
}) => {
  const { state } = useGame();

  const hullPercent = state.ship.hullMax > 0
    ? Math.max(0, Math.min(100, Math.round((state.ship.hullCurrent / state.ship.hullMax) * 100)))
    : 0;
  const fuelMax = state.ship.fuelMax || 100;
  const fuelCurrent = state.ship.fuelCurrent ?? fuelMax;
  const fuelPercent = fuelMax > 0
    ? Math.max(0, Math.min(100, Math.round((fuelCurrent / fuelMax) * 100)))
    : 0;
  const moralePercent = Math.max(0, Math.min(100, Math.round(state.ship.morale ?? 88)));
  const stressPercent = Math.max(0, Math.min(100, Math.round(state.ship.stress ?? 10)));
  const stressTier = getStressTier(stressPercent);
  const foodRations = state.earthInventory.food ?? INITIAL_FOOD_RATIONS;
  const rangeDays = estimateRemainingRangeDays(fuelCurrent, state.ship.enginesCount, state.ship.upgrades);

  const isHullCritical = hullPercent < 20;
  const isHullLow = hullPercent >= 20 && hullPercent < 35;

  const isFuelCritical = fuelPercent < 20;
  const isFuelLow = fuelPercent >= 20 && fuelPercent < 35;
  const isStressCritical = stressPercent >= 75;

  return (
    <div className="flex items-center space-x-2 sm:space-x-3 text-xs font-mono-sci">
      {/* Compact Mobile Flashing Critical Alert Badges (visible on < md screens when critical) */}
      {(isHullCritical || isFuelCritical) && (
        <div className="flex md:hidden items-center space-x-1.5" role="status" aria-live="polite">
          {isHullCritical && (
            <button
              onClick={onInspectShip}
              className="px-2 py-1 rounded-lg border animate-hud-flash-danger text-rose-200 flex items-center space-x-1 text-[10px] font-bold tracking-wide"
              title={`CRITICAL HULL BREACH: ${state.ship.hullCurrent}/${state.ship.hullMax}`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-ping" />
              <span>HULL {state.ship.hullCurrent}/{state.ship.hullMax}</span>
            </button>
          )}
          {isFuelCritical && (
            <button
              onClick={onInspectResources}
              className="px-2 py-1 rounded-lg border animate-hud-flash-amber text-amber-200 flex items-center space-x-1 text-[10px] font-bold tracking-wide"
              title={`CRITICAL FUEL DEPLETION: ${Math.round(fuelCurrent)}/${fuelMax} (~${rangeDays}d range) — Return to Sol Home Base or synthesize fuel!`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 animate-ping" />
              <span>FUEL {Math.round(fuelCurrent)}/{fuelMax}</span>
            </button>
          )}
        </div>
      )}

      {/* Full HUD Resource Gauges (Desktop & Tablet) */}
      <div className="hidden md:flex items-center space-x-2.5">
        {/* Hull Gauge */}
        <button
          type="button"
          onClick={onInspectShip}
          className={`flex items-center space-x-1.5 px-2 py-1 rounded-lg border transition-all text-left ${
            isHullCritical
              ? 'animate-hud-flash-danger text-rose-100'
              : isHullLow
              ? 'bg-rose-950/30 border-rose-700/50 text-rose-200'
              : 'bg-slate-900/70 border-slate-800/80 hover:border-slate-700'
          }`}
          title={`Hull Integrity: ${state.ship.hullCurrent}/${state.ship.hullMax}${isHullCritical ? ' — CRITICAL! Click to repair.' : ''}`}
          aria-label={`Hull ${state.ship.hullCurrent} of ${state.ship.hullMax}${isHullCritical ? ' critical warning' : ''}`}
        >
          <div className="relative flex items-center justify-center">
            {isHullCritical ? (
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
            ) : (
              <Shield className={`w-3.5 h-3.5 ${isHullLow ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`} />
            )}
          </div>
          <div className="w-16">
            <div className="flex justify-between items-center text-[10px] leading-none mb-1">
              <span className={isHullCritical ? 'text-rose-300 font-bold' : 'text-slate-400'}>
                {isHullCritical ? 'HULL!' : 'HULL'}
              </span>
              <span className={isHullCritical ? 'text-rose-200 font-bold animate-pulse tabular-nums' : 'text-slate-200 font-semibold tabular-nums'}>
                {state.ship.hullCurrent}
              </span>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  isHullCritical
                    ? 'bg-rose-500 animate-pulse'
                    : isHullLow
                    ? 'bg-rose-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${hullPercent}%` }}
              />
            </div>
          </div>
          {isHullCritical && (
            <span className="text-[9px] font-bold uppercase px-1 py-0.5 rounded bg-rose-600 text-white animate-pulse">
              CRIT
            </span>
          )}
        </button>

        {/* Fuel Gauge */}
        <button
          type="button"
          onClick={onInspectResources}
          className={`flex items-center space-x-1.5 px-2 py-1 rounded-lg border transition-all text-left ${
            isFuelCritical
              ? 'animate-hud-flash-amber text-amber-100'
              : isFuelLow
              ? 'bg-amber-950/30 border-amber-700/50 text-amber-200'
              : 'bg-slate-900/70 border-slate-800/80 hover:border-slate-700'
          }`}
          title={`Fuel Reserve: ${Math.round(fuelCurrent)}/${fuelMax} (~${rangeDays}d range)${isFuelCritical ? ' — CRITICAL LOW FUEL! Return to Sol Home Base or synthesize Dilithium fuel.' : isFuelLow ? ' — Low Fuel: Plan return to Sol Home Base.' : ''}`}
          aria-label={`Fuel ${Math.round(fuelCurrent)} of ${fuelMax}${isFuelCritical ? ' critical warning' : ''}`}
        >
          <div className="relative flex items-center justify-center">
            {isFuelCritical ? (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
            ) : (
              <Fuel className={`w-3.5 h-3.5 ${isFuelLow ? 'text-amber-400 animate-pulse' : 'text-cyan-400'}`} />
            )}
          </div>
          <div className="w-16">
            <div className="flex justify-between items-center text-[10px] leading-none mb-1">
              <span className={isFuelCritical ? 'text-amber-300 font-bold' : 'text-slate-400'}>
                {isFuelCritical ? 'FUEL!' : 'FUEL'}
              </span>
              <span className={isFuelCritical ? 'text-amber-200 font-bold animate-pulse tabular-nums' : 'text-slate-200 font-semibold tabular-nums'}>
                {Math.round(fuelCurrent)}
              </span>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  isFuelCritical
                    ? 'bg-rose-500 animate-pulse'
                    : isFuelLow
                    ? 'bg-amber-500'
                    : 'bg-cyan-400'
                }`}
                style={{ width: `${fuelPercent}%` }}
              />
            </div>
          </div>
          {isFuelCritical && (
            <span className="text-[9px] font-bold uppercase px-1 py-0.5 rounded bg-amber-600 text-slate-950 animate-pulse">
              LOW
            </span>
          )}
        </button>

        {/* Morale & Stress */}
        <button
          type="button"
          onClick={onInspectShip}
          className={`hidden xl:flex items-center space-x-2 px-2 py-1 rounded-lg border transition-colors ${
            isStressCritical
              ? 'bg-rose-950/40 border-rose-600/70 hover:border-rose-500'
              : 'bg-slate-900/70 border-slate-800/80 hover:border-slate-700'
          }`}
          title={`Crew Morale: ${moralePercent} • Stress: ${stressPercent} (${stressTier.label}) • Food: ${foodRations} — Click to open Ship Status & Rest`}
        >
          <HeartHandshake className={`w-3.5 h-3.5 ${moralePercent < 35 ? 'text-rose-400' : 'text-amber-400'}`} />
          <div>
            <span className="text-[9px] text-slate-400 block leading-none">MORALE</span>
            <span className="text-amber-300 font-bold text-[11px] tabular-nums">{moralePercent}</span>
          </div>
          <div className="border-l border-slate-800 pl-2 flex items-center space-x-1">
            <Activity className={`w-3.5 h-3.5 ${stressTier.textClass}`} />
            <div>
              <span className="text-[9px] text-slate-400 block leading-none">STRESS</span>
              <span className={`${stressTier.textClass} font-bold text-[11px] tabular-nums`}>{stressPercent}</span>
            </div>
          </div>
        </button>

        {/* Power */}
        <div
          className="hidden lg:flex items-center space-x-1 px-1.5"
          title={`Power: ${state.ship.power}`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <div>
            <span className="text-[9px] text-slate-400 block leading-none">PWR</span>
            <span className="text-amber-300 font-bold text-[11px]">{state.ship.power}</span>
          </div>
        </div>

        {/* Energy */}
        <div
          className="hidden lg:flex items-center space-x-1 px-1.5"
          title={`Energy: ${state.ship.energy}`}
        >
          <BatteryCharging className="w-3.5 h-3.5 text-cyan-400" />
          <div>
            <span className="text-[9px] text-slate-400 block leading-none">ENG</span>
            <span className="text-cyan-300 font-bold text-[11px]">{state.ship.energy}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
