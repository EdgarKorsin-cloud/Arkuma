import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { ShipUpgradeSystem } from '../types/game';
import {
  SHIP_UPGRADE_TRACKS,
  UpgradeCost,
  canAffordUpgrade,
  getShipUpgradeBonuses
} from '../data/shipUpgrades';
import {
  Shield,
  Zap,
  Radar,
  ArrowUpCircle,
  CheckCircle2,
  Lock,
  Sparkles,
  Wrench,
  Fuel,
  Award,
  AlertCircle
} from 'lucide-react';
import { soundManager } from '../utils/sound';

const ROMAN_TIERS = ['Base', 'Mk I', 'Mk II', 'Mk III', 'Mk IV', 'Mk V'];

/**
 * 2D Lower Decks cel-shaded schematic illustration for Shield, Engine, or Sensor upgrades
 */
const UpgradeSchematic2D: React.FC<{
  system: ShipUpgradeSystem;
  level: number;
}> = ({ system, level }) => {
  if (system === 'shield') {
    const activeColor = level >= 4 ? '#34d399' : level >= 2 ? '#22d3ee' : '#38bdf8';
    return (
      <svg viewBox="0 0 240 120" className="w-full h-32" role="img" aria-label={`Shield capacity tier ${level} 2D schematic`}>
        <rect width="240" height="120" fill="#071324" />
        <path d="M0 30 H240 M0 60 H240 M0 90 H240 M60 0 V120 M120 0 V120 M180 0 V120" stroke="#16263f" strokeWidth="1" />
        {/* Concentric Deflector Shield Arcs scaling with level */}
        {[1, 2, 3, 4, 5].map((tier) => {
          const unlocked = level >= tier;
          return (
            <ellipse
              key={tier}
              cx="120"
              cy="60"
              rx={38 + tier * 11}
              ry={22 + tier * 6}
              fill="none"
              stroke={unlocked ? activeColor : '#1e293b'}
              strokeWidth={unlocked ? 2.6 : 1.5}
              strokeDasharray={unlocked ? undefined : '5 4'}
              opacity={unlocked ? 0.9 : 0.6}
            />
          );
        })}
        {/* Central Mini Ship Silhouette */}
        <path d="M98 62 L138 56 L146 66 L104 70 Z" fill="#cbd5e1" stroke="#090d16" strokeWidth="2.4" />
        <ellipse cx="96" cy="54" rx="22" ry="9" fill="#e2e8f0" stroke="#090d16" strokeWidth="2.6" />
        <rect x="128" y="45" width="32" height="7" rx="3.5" fill={activeColor} stroke="#090d16" strokeWidth="2" />
        <rect x="128" y="68" width="32" height="7" rx="3.5" fill={activeColor} stroke="#090d16" strokeWidth="2" />
      </svg>
    );
  }

  if (system === 'engine') {
    const flameColor = level >= 4 ? '#f59e0b' : level >= 2 ? '#38bdf8' : '#0ea5e9';
    return (
      <svg viewBox="0 0 240 120" className="w-full h-32" role="img" aria-label={`Engine capacity tier ${level} 2D schematic`}>
        <rect width="240" height="120" fill="#130f24" />
        <path d="M0 30 H240 M0 60 H240 M0 90 H240 M60 0 V120 M120 0 V120 M180 0 V120" stroke="#272044" strokeWidth="1" />
        {/* Plasma Exhaust Stream */}
        <path
          d={`M164 46 L${184 + level * 10} 36 L${178 + level * 9} 60 L${184 + level * 10} 84 L164 74 Z`}
          fill={flameColor}
          opacity={0.25 + level * 0.14}
          stroke="#090d16"
          strokeWidth="2"
        />
        {/* Warp Core & Nacelle Body */}
        <rect x="46" y="34" width="122" height="52" rx="14" fill="#cbd5e1" stroke="#090d16" strokeWidth="3" />
        <ellipse cx="48" cy="60" rx="14" ry="24" fill="#fb923c" stroke="#090d16" strokeWidth="3" />
        {/* 5 Power Injector Coils lighting up per level */}
        {[1, 2, 3, 4, 5].map((tier) => {
          const unlocked = level >= tier;
          return (
            <rect
              key={tier}
              x={64 + (tier - 1) * 19}
              y="43"
              width="13"
              height="34"
              rx="4"
              fill={unlocked ? flameColor : '#334155'}
              stroke="#090d16"
              strokeWidth="2.2"
            />
          );
        })}
      </svg>
    );
  }

  // Sensor Dish 2D Schematic
  const beamColor = level >= 4 ? '#c084fc' : '#22d3ee';
  return (
    <svg viewBox="0 0 240 120" className="w-full h-32" role="img" aria-label={`Sensor capacity tier ${level} 2D schematic`}>
      <rect width="240" height="120" fill="#071a24" />
      <path d="M0 30 H240 M0 60 H240 M0 90 H240 M60 0 V120 M120 0 V120 M180 0 V120" stroke="#113142" strokeWidth="1" />
      {/* Expanding Telemetry Waves */}
      {[1, 2, 3, 4, 5].map((tier) => {
        const unlocked = level >= tier;
        return (
          <path
            key={tier}
            d={`M${104 + tier * 20} ${44 - tier * 7} A${16 + tier * 10} ${16 + tier * 10} 0 0 1 ${104 + tier * 20} ${76 + tier * 7}`}
            fill="none"
            stroke={unlocked ? beamColor : '#1e293b'}
            strokeWidth={unlocked ? 3 : 1.5}
            strokeLinecap="round"
            strokeDasharray={unlocked ? undefined : '4 4'}
          />
        );
      })}
      {/* 2D Sensor Dish Assembly */}
      <rect x="34" y="48" width="38" height="24" rx="5" fill="#94a3b8" stroke="#090d16" strokeWidth="2.8" />
      <path d="M68 26 C92 28 96 92 68 94 Z" fill="#e2e8f0" stroke="#090d16" strokeWidth="3" strokeLinejoin="round" />
      <line x1="84" y1="60" x2="104" y2="60" stroke="#090d16" strokeWidth="4" strokeLinecap="round" />
      <circle cx="105" cy="60" r="6" fill={beamColor} stroke="#090d16" strokeWidth="2.4" />
    </svg>
  );
};

export const ShipUpgrades: React.FC = () => {
  const { state, upgradeShipSystem, repairShip, refuelShip } = useGame();
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const [expandedSystem, setExpandedSystem] = useState<ShipUpgradeSystem | null>(null);

  const upgrades = state.ship.upgrades || { shieldLevel: 0, engineLevel: 0, sensorLevel: 0 };
  const bonuses = getShipUpgradeBonuses(upgrades);
  const totalTiersInstalled = bonuses.shieldLevel + bonuses.engineLevel + bonuses.sensorLevel;
  const maxTotalTiers = 15;

  const currentSystem = state.systems.find(s => s.id === state.currentSystemId);

  const handleUpgrade = (system: ShipUpgradeSystem) => {
    const res = upgradeShipSystem(system);
    setFeedback(res);
    setTimeout(() => setFeedback(null), 4000);
  };

  const renderCostChips = (cost: UpgradeCost) => {
    const items: { label: string; required: number; owned: number }[] = [];
    if (cost.alloy) items.push({ label: 'Alloy', required: cost.alloy, owned: state.earthInventory.alloy });
    if (cost.dilithium) items.push({ label: 'Dilithium', required: cost.dilithium, owned: state.earthInventory.dilithium });
    if (cost.dataDisks) items.push({ label: 'Data Disks', required: cost.dataDisks, owned: state.earthInventory.dataDisks });
    if (cost.bioSamples) items.push({ label: 'Bio-Samples', required: cost.bioSamples, owned: state.earthInventory.bioSamples });
    if (cost.quantumCores) items.push({ label: 'Quantum Cores', required: cost.quantumCores, owned: state.earthInventory.quantumCores });
    if (cost.credits) items.push({ label: 'Credits', required: cost.credits, owned: state.earthInventory.credits });

    return (
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => {
          const hasEnough = item.owned >= item.required;
          return (
            <span
              key={item.label}
              className={`px-2 py-1 rounded text-[11px] font-mono-sci border flex items-center space-x-1 ${
                hasEnough
                  ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300'
                  : 'bg-rose-950/50 border-rose-700/60 text-rose-300'
              }`}
            >
              <span className="font-bold">{item.required}</span>
              <span className="opacity-85">{item.label}</span>
              <span className="text-[10px] opacity-70">({item.owned})</span>
            </span>
          );
        })}
      </div>
    );
  };

  const systemConfigs: {
    system: ShipUpgradeSystem;
    level: number;
    icon: React.ReactNode;
    accentText: string;
    accentBg: string;
    accentBar: string;
    buttonClass: string;
    currentStats: { label: string; value: string }[];
  }[] = [
    {
      system: 'shield',
      level: bonuses.shieldLevel,
      icon: <Shield className="w-5 h-5 text-emerald-400" />,
      accentText: 'text-emerald-300',
      accentBg: 'bg-emerald-950/60 border-emerald-700/60',
      accentBar: 'bg-emerald-400',
      buttonClass: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-600/25',
      currentStats: [
        { label: 'Max Hull Capacity', value: `${state.ship.hullMax}` },
        { label: 'Shield Upgrade Bonus', value: `+${bonuses.hullMaxBonus} Hull` },
        { label: 'Breach Mitigation', value: bonuses.shieldLevel > 0 ? `Mk ${bonuses.shieldLevel} Deflectors` : 'Standard Hull' }
      ]
    },
    {
      system: 'engine',
      level: bonuses.engineLevel,
      icon: <Zap className="w-5 h-5 text-amber-400" />,
      accentText: 'text-amber-300',
      accentBg: 'bg-amber-950/60 border-amber-700/60',
      accentBar: 'bg-amber-400',
      buttonClass: 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-amber-600/25',
      currentStats: [
        { label: 'Total Engine Rating', value: `${state.ship.energy}` },
        { label: 'Max Fuel Capacity', value: `${state.ship.fuelMax}` },
        { label: 'Warp Efficiency', value: bonuses.engineLevel > 0 ? `Mk ${bonuses.engineLevel} Injectors` : 'Standard Drive' }
      ]
    },
    {
      system: 'sensor',
      level: bonuses.sensorLevel,
      icon: <Radar className="w-5 h-5 text-cyan-400" />,
      accentText: 'text-cyan-300',
      accentBg: 'bg-cyan-950/60 border-cyan-700/60',
      accentBar: 'bg-cyan-400',
      buttonClass: 'bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 shadow-cyan-600/25',
      currentStats: [
        { label: 'Sensor Array Rating', value: `${state.ship.sensorRating ?? bonuses.sensorRating}` },
        { label: 'Telemetry Calibration', value: bonuses.sensorLevel > 0 ? `Mk ${bonuses.sensorLevel} Array` : 'Baseline' },
        { label: 'Planetary Survey Yield', value: bonuses.sensorLevel > 0 ? 'Enhanced Extraction' : 'Standard' }
      ]
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-[10px] font-mono-sci uppercase text-amber-400 tracking-wider block">
            ENGINEERING RETROFIT BAY // 5-YEAR PROGRESSION
          </span>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide">
            Ship Upgrades & Systems Capacity
          </h1>
          <p className="text-sm text-slate-400 font-mono-sci">
            {state.ship.name} ({state.ship.shipClass} {state.ship.type}) • Stationed at {currentSystem?.name || 'Deep Space'}
          </p>
        </div>

        {/* Readiness & Quick Drydock Maintenance */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 flex items-center space-x-3">
            <div>
              <span className="text-[10px] font-mono-sci text-slate-400 block">RETROFIT PROGRESS</span>
              <span className="text-sm font-mono-sci font-bold text-cyan-300">
                {totalTiersInstalled} / {maxTotalTiers} Tiers Installed
              </span>
            </div>
            <div className="w-20 bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${Math.round((totalTiersInstalled / maxTotalTiers) * 100)}%` }}
              />
            </div>
          </div>

          <button
            onClick={() => repairShip()}
            disabled={state.ship.hullCurrent >= state.ship.hullMax}
            className={`px-3 py-2 rounded-xl text-xs font-mono-sci font-bold flex items-center space-x-1.5 border transition-colors ${
              state.ship.hullCurrent < state.ship.hullMax
                ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white shadow'
                : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
            }`}
            title="Restore hull integrity to current maximum"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Repair ({state.ship.hullCurrent}/{state.ship.hullMax})</span>
          </button>

          <button
            onClick={() => refuelShip()}
            disabled={state.ship.fuelCurrent >= state.ship.fuelMax || state.earthInventory.dilithium < 10}
            className={`px-3 py-2 rounded-xl text-xs font-mono-sci font-bold flex items-center space-x-1.5 border transition-colors ${
              state.ship.fuelCurrent < state.ship.fuelMax && state.earthInventory.dilithium >= 10
                ? 'bg-cyan-600 hover:bg-cyan-500 border-cyan-400 text-white shadow'
                : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
            }`}
            title="Synthesize +30 Fuel using 10 Dilithium"
          >
            <Fuel className="w-3.5 h-3.5" />
            <span>Refuel (-10 Dilithium)</span>
          </button>
        </div>
      </div>

      {/* Collected Resource Bank */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 mb-6 shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-mono-sci uppercase text-slate-400 flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Available Collected Resources</span>
          </span>
          <span className="text-[11px] font-mono-sci text-slate-400">
            Earned from missions, orbital planet surveys, and derelict salvage
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono-sci text-xs">
          <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Alloy</span>
            <span className="text-white font-bold text-sm">{state.earthInventory.alloy}</span>
          </div>
          <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 flex items-center justify-between">
            <span className="text-cyan-400">Dilithium</span>
            <span className="text-cyan-300 font-bold text-sm">{state.earthInventory.dilithium}</span>
          </div>
          <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 flex items-center justify-between">
            <span className="text-amber-400">Data Disks</span>
            <span className="text-amber-300 font-bold text-sm">{state.earthInventory.dataDisks}</span>
          </div>
          <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 flex items-center justify-between">
            <span className="text-emerald-400">Bio-Samples</span>
            <span className="text-emerald-300 font-bold text-sm">{state.earthInventory.bioSamples}</span>
          </div>
          <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 flex items-center justify-between">
            <span className="text-purple-400">Q-Cores</span>
            <span className="text-purple-300 font-bold text-sm">{state.earthInventory.quantumCores}</span>
          </div>
          <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 flex items-center justify-between">
            <span className="text-yellow-400">Credits</span>
            <span className="text-yellow-300 font-bold text-sm">{state.earthInventory.credits}</span>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`mb-6 px-4 py-3 rounded-xl border font-mono-sci text-xs flex items-center space-x-2 shadow-lg ${
            feedback.success
              ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
              : 'bg-rose-950/70 border-rose-500 text-rose-200'
          }`}
        >
          {feedback.success ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span className="font-bold">{feedback.message}</span>
        </div>
      )}

      {/* 3 Primary Upgrade Tracks: Shield, Engine, Sensor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {systemConfigs.map((cfg) => {
          const track = SHIP_UPGRADE_TRACKS[cfg.system];
          const nextTier = cfg.level < track.maxLevel ? track.tiers[cfg.level] : null;
          const affordable = nextTier ? canAffordUpgrade(state.earthInventory, nextTier.cost) : false;
          const isExpanded = expandedSystem === cfg.system;

          return (
            <div
              key={cfg.system}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between"
            >
              <div>
                {/* 2D Lower Decks Schematic Banner */}
                <div className="relative border-b-2 border-slate-950 bg-slate-950">
                  <UpgradeSchematic2D system={cfg.system} level={cfg.level} />
                  <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono-sci font-bold uppercase border ${cfg.accentBg} ${cfg.accentText}`}>
                      {ROMAN_TIERS[cfg.level]} • Tier {cfg.level}/{track.maxLevel}
                    </span>
                  </div>
                </div>

                {/* Title & Tier Meter */}
                <div className="p-5">
                  <div className="flex items-center space-x-2.5 mb-1.5">
                    <div className={`w-9 h-9 rounded-lg border flex items-center justify-center ${cfg.accentBg}`}>
                      {cfg.icon}
                    </div>
                    <div>
                      <h2 className="text-xl font-display font-bold text-white leading-tight">
                        {track.title}
                      </h2>
                      <p className="text-[11px] text-slate-400">{track.subtitle}</p>
                    </div>
                  </div>

                  {/* 5-Block Progress Indicator */}
                  <div className="grid grid-cols-5 gap-1.5 my-4">
                    {[1, 2, 3, 4, 5].map((tierNum) => (
                      <div
                        key={tierNum}
                        className={`h-2 rounded-sm transition-all ${
                          cfg.level >= tierNum ? cfg.accentBar : 'bg-slate-800'
                        }`}
                        title={`${ROMAN_TIERS[tierNum]} ${cfg.level >= tierNum ? '(Installed)' : '(Locked)'}`}
                      />
                    ))}
                  </div>

                  {/* Current Live Stats */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 mb-4 space-y-1.5 text-xs font-mono-sci">
                    {cfg.currentStats.map((stat) => (
                      <div key={stat.label} className="flex items-center justify-between">
                        <span className="text-slate-400">{stat.label}</span>
                        <span className={`font-bold ${cfg.accentText}`}>{stat.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Next Tier Retrofit Box */}
                  {nextTier ? (
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-mono-sci uppercase text-slate-500 block">
                            NEXT RETROFIT SPEC
                          </span>
                          <h3 className="text-sm font-display font-bold text-white">
                            {nextTier.tierName}
                          </h3>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono-sci font-bold border ${cfg.accentBg} ${cfg.accentText}`}>
                          {ROMAN_TIERS[nextTier.level]}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {nextTier.summary}
                      </p>

                      <div className="text-[11px] font-mono-sci text-cyan-300 bg-cyan-950/30 border border-cyan-800/40 rounded-lg px-2.5 py-1.5">
                        {nextTier.statDeltaDescription}
                      </div>

                      <div>
                        <span className="text-[10px] font-mono-sci uppercase text-slate-500 block mb-1.5">
                          Required Materials (Owned in parentheses):
                        </span>
                        {renderCostChips(nextTier.cost)}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-emerald-950/30 border border-emerald-700/50 rounded-xl p-4 text-center">
                      <Award className="w-7 h-7 text-emerald-400 mx-auto mb-1.5" />
                      <h3 className="text-sm font-display font-bold text-emerald-300">
                        Peak Mk V Specification Active
                      </h3>
                      <p className="text-xs text-slate-300 mt-1">
                        All {track.title.toLowerCase()} retrofits have been installed for the 5-year voyage.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Footer + Expandable Roadmap */}
              <div className="px-5 pb-5 space-y-3">
                {nextTier && (
                  <button
                    onClick={() => handleUpgrade(cfg.system)}
                    disabled={!affordable}
                    className={`w-full py-3 px-4 rounded-xl font-display font-bold text-sm tracking-wide flex items-center justify-center space-x-2 shadow-lg transition-all ${
                      affordable
                        ? `${cfg.buttonClass} text-white transform hover:-translate-y-0.5`
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {affordable ? (
                      <ArrowUpCircle className="w-4 h-4" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                    <span>
                      {affordable
                        ? `Install ${ROMAN_TIERS[nextTier.level]} Upgrade`
                        : `Insufficient Resources for ${ROMAN_TIERS[nextTier.level]}`}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setExpandedSystem(isExpanded ? null : cfg.system);
                  }}
                  className="w-full py-1.5 text-[11px] font-mono-sci text-slate-400 hover:text-cyan-300 transition-colors text-center"
                >
                  {isExpanded ? 'Hide 5-Tier Roadmap ▲' : 'View All 5 Progression Tiers ▼'}
                </button>

                {isExpanded && (
                  <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                    {track.tiers.map((tier) => {
                      const unlocked = cfg.level >= tier.level;
                      const isNext = cfg.level + 1 === tier.level;
                      return (
                        <div
                          key={tier.level}
                          className={`p-2 rounded-lg border text-[11px] font-mono-sci flex items-start justify-between gap-2 ${
                            unlocked
                              ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-200'
                              : isNext
                              ? 'bg-slate-950 border-cyan-700/50 text-slate-200'
                              : 'bg-slate-950/50 border-slate-800/60 text-slate-500'
                          }`}
                        >
                          <div>
                            <span className="font-bold block">{tier.tierName}</span>
                            <span className="text-[10px] opacity-85">{tier.statDeltaDescription}</span>
                          </div>
                          {unlocked ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <span className="text-[10px] uppercase shrink-0">
                              {isNext ? 'Next' : 'Locked'}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
