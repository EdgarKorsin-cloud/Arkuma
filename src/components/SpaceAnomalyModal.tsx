import React from 'react';
import { useGame } from '../context/GameContext';
import { getAnomalyChoiceBlockReason } from '../data/spaceAnomalies';
import { SpaceAnomalyVisualType } from '../types/game';
import {
  AlertTriangle,
  Compass,
  Fuel,
  Heart,
  Shield,
  Sparkles,
  ArrowRight,
  Lock,
  Globe2
} from 'lucide-react';

const SpaceAnomalyArt2D: React.FC<{
  visualType: SpaceAnomalyVisualType;
  title: string;
}> = ({ visualType, title }) => {
  return (
    <svg
      viewBox="0 0 640 210"
      className="w-full h-full object-cover"
      role="img"
      aria-label={`2D illustration of ${title}`}
    >
      <defs>
        <linearGradient id="anom-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#070c18" />
          <stop offset="55%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#081226" />
        </linearGradient>
        <radialGradient id="anom-glow-cyan" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45" />
          <stop offset="65%" stopColor="#0284c7" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="anom-glow-amber" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
          <stop offset="65%" stopColor="#d97706" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="anom-glow-emerald" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.45" />
          <stop offset="65%" stopColor="#059669" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="210" fill="url(#anom-bg)" />

      {/* Background cartoon stars */}
      <circle cx="48" cy="34" r="1.8" fill="#e2e8f0" />
      <circle cx="112" cy="164" r="2" fill="#38bdf8" />
      <circle cx="176" cy="48" r="1.5" fill="#fbbf24" />
      <circle cx="520" cy="40" r="2" fill="#e2e8f0" />
      <circle cx="585" cy="148" r="2.2" fill="#22d3ee" />
      <circle cx="488" cy="176" r="1.6" fill="#f8fafc" />
      <path d="M84 62 L86 68 L92 70 L86 72 L84 78 L82 72 L76 70 L82 68 Z" fill="#f8fafc" />
      <path d="M556 66 L558 72 L564 74 L558 76 L556 82 L554 76 L548 74 L554 72 Z" fill="#38bdf8" />

      {visualType === 'rift' && (
        <g>
          <ellipse cx="385" cy="105" rx="190" ry="95" fill="url(#anom-glow-cyan)" />
          {/* Folded temporal ribbon */}
          <path
            d="M235 168 C295 142, 310 52, 395 42 C462 34, 515 74, 560 40 C512 96, 468 158, 390 165 C330 170, 290 144, 235 168 Z"
            fill="#0ea5e9"
            fillOpacity="0.32"
            stroke="#090d16"
            strokeWidth="3.5"
          />
          <path
            d="M270 152 C320 120, 342 68, 405 62 C455 58, 495 82, 535 58"
            fill="none"
            stroke="#67e8f9"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M295 138 C345 110, 368 85, 422 86 C456 87, 482 102, 514 88"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="3"
            strokeDasharray="10 6"
            strokeLinecap="round"
          />
          <polygon points="392,78 408,104 392,130 376,104" fill="#cffafe" stroke="#090d16" strokeWidth="2.8" />
        </g>
      )}

      {visualType === 'tanker' && (
        <g>
          <ellipse cx="400" cy="110" rx="170" ry="85" fill="url(#anom-glow-amber)" />
          {/* Tilted pre-federation cryo tanker */}
          <g transform="translate(410, 108) rotate(-14)">
            <rect x="-120" y="-26" width="230" height="52" rx="14" fill="#64748b" stroke="#090d16" strokeWidth="3.4" />
            <rect x="-92" y="-34" width="44" height="68" rx="8" fill="#94a3b8" stroke="#090d16" strokeWidth="3" />
            <rect x="-24" y="-34" width="44" height="68" rx="8" fill="#cbd5e1" stroke="#090d16" strokeWidth="3" />
            <rect x="44" y="-34" width="44" height="68" rx="8" fill="#94a3b8" stroke="#090d16" strokeWidth="3" />
            <rect x="-80" y="-12" width="20" height="24" rx="4" fill="#38bdf8" stroke="#090d16" strokeWidth="2" />
            <rect x="-12" y="-12" width="20" height="24" rx="4" fill="#fbbf24" stroke="#090d16" strokeWidth="2" />
            <rect x="56" y="-12" width="20" height="24" rx="4" fill="#38bdf8" stroke="#090d16" strokeWidth="2" />
            {/* Damaged stern breach */}
            <path d="M108 -18 L128 -10 L118 0 L132 12 L108 20 Z" fill="#f97316" stroke="#090d16" strokeWidth="2.5" />
          </g>
        </g>
      )}

      {visualType === 'nebula' && (
        <g>
          <ellipse cx="395" cy="105" rx="200" ry="95" fill="url(#anom-glow-emerald)" />
          <path
            d="M225 142 C265 62, 340 42, 415 74 C470 98, 520 45, 580 74 C562 138, 496 176, 422 156 C355 138, 290 178, 225 142 Z"
            fill="#10b981"
            fillOpacity="0.34"
            stroke="#090d16"
            strokeWidth="3.2"
          />
          <path
            d="M256 126 C308 82, 366 90, 422 114 C470 135, 512 96, 550 105"
            fill="none"
            stroke="#6ee7b7"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle cx="318" cy="106" r="10" fill="#a7f3d0" stroke="#090d16" strokeWidth="2.4" />
          <circle cx="436" cy="96" r="14" fill="#34d399" stroke="#090d16" strokeWidth="2.6" />
          <circle cx="498" cy="126" r="8" fill="#67e8f9" stroke="#090d16" strokeWidth="2.2" />
          <circle cx="372" cy="134" r="7" fill="#fde68a" stroke="#090d16" strokeWidth="2" />
        </g>
      )}

      {visualType === 'magnetar' && (
        <g>
          <ellipse cx="405" cy="105" rx="185" ry="92" fill="url(#anom-glow-amber)" />
          {/* Tilted ore horizon rings */}
          <ellipse
            cx="405"
            cy="108"
            rx="158"
            ry="38"
            transform="rotate(-12 405 108)"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="6"
            strokeDasharray="18 8"
          />
          <ellipse
            cx="405"
            cy="108"
            rx="124"
            ry="28"
            transform="rotate(-12 405 108)"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="3.5"
          />
          {/* Core magnetar */}
          <circle cx="405" cy="108" r="32" fill="#fef3c7" stroke="#090d16" strokeWidth="3.5" />
          <circle cx="405" cy="108" r="20" fill="#fbbf24" />
          {/* Polar beams */}
          <path d="M394 18 L405 76 L416 18 Z" fill="#38bdf8" fillOpacity="0.65" stroke="#090d16" strokeWidth="2" />
          <path d="M394 196 L405 140 L416 196 Z" fill="#38bdf8" fillOpacity="0.65" stroke="#090d16" strokeWidth="2" />
          {/* Floating ore chunks */}
          <polygon points="274,116 290,108 296,124 280,130" fill="#94a3b8" stroke="#090d16" strokeWidth="2.4" />
          <polygon points="518,86 536,78 542,96 522,102" fill="#cbd5e1" stroke="#090d16" strokeWidth="2.4" />
        </g>
      )}

      {visualType === 'wormhole' && (
        <g>
          <ellipse cx="405" cy="105" rx="175" ry="92" fill="url(#anom-glow-cyan)" />
          <circle cx="405" cy="105" r="76" fill="#082f49" stroke="#090d16" strokeWidth="3.6" />
          <circle cx="405" cy="105" r="58" fill="none" stroke="#22d3ee" strokeWidth="4" strokeDasharray="14 6" />
          <circle cx="405" cy="105" r="40" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="3" />
          <circle cx="405" cy="105" r="22" fill="#020617" stroke="#e0f2fe" strokeWidth="2.5" />
          {/* Echo signal waves */}
          <path d="M298 64 C272 86, 272 124, 298 146" fill="none" stroke="#fbbf24" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M512 64 C538 86, 538 124, 512 146" fill="none" stroke="#fbbf24" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {visualType === 'relic' && (
        <g>
          <ellipse cx="405" cy="105" rx="170" ry="88" fill="url(#anom-glow-amber)" />
          {/* Crystalline precursor monolith fragment */}
          <g transform="translate(405, 105) rotate(8)">
            <polygon
              points="0,-72 52,-36 62,38 0,74 -62,38 -52,-36"
              fill="#334155"
              stroke="#090d16"
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
            <polygon
              points="0,-52 34,-26 40,24 0,50 -40,24 -34,-26"
              fill="#1e293b"
              stroke="#fbbf24"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <polygon points="0,-24 18,0 0,24 -18,0" fill="#38bdf8" stroke="#090d16" strokeWidth="2.4" />
            <line x1="-34" y1="0" x2="-18" y2="0" stroke="#fbbf24" strokeWidth="3" />
            <line x1="18" y1="0" x2="34" y2="0" stroke="#fbbf24" strokeWidth="3" />
          </g>
        </g>
      )}

      {visualType === 'sirens' && (
        <g>
          <ellipse cx="415" cy="105" rx="195" ry="92" fill="url(#anom-glow-cyan)" />
          {/* Jagged Crystalline Reef Spires */}
          <polygon points="318,195 344,74 374,195" fill="#4f46e5" stroke="#090d16" strokeWidth="3.2" strokeLinejoin="round" />
          <polygon points="392,195 430,42 468,195" fill="#6366f1" stroke="#090d16" strokeWidth="3.4" strokeLinejoin="round" />
          <polygon points="482,195 516,84 548,195" fill="#4338ca" stroke="#090d16" strokeWidth="3.2" strokeLinejoin="round" />
          {/* Harmonic Siren Song Waves */}
          <circle cx="430" cy="84" r="22" fill="none" stroke="#fde047" strokeWidth="3" strokeDasharray="10 6" />
          <circle cx="430" cy="84" r="44" fill="none" stroke="#38bdf8" strokeWidth="2.8" strokeDasharray="14 8" />
          <circle cx="430" cy="84" r="68" fill="none" stroke="#f472b6" strokeWidth="2.4" strokeDasharray="18 10" />
          <polygon points="430,66 440,84 430,102 420,84" fill="#fef08a" stroke="#090d16" strokeWidth="2.2" />
        </g>
      )}

      {visualType === 'lotus' && (
        <g>
          <ellipse cx="415" cy="105" rx="190" ry="92" fill="url(#anom-glow-amber)" />
          {/* Tranquil Garden Asteroid */}
          <ellipse cx="425" cy="138" rx="92" ry="36" fill="#475569" stroke="#090d16" strokeWidth="3.4" />
          {/* Glowing Retro Lotus Blooms */}
          <g transform="translate(388, 108)">
            <path d="M0 10 C-22 -8, -26 -30, 0 -38 C26 -30, 22 -8, 0 10 Z" fill="#f472b6" stroke="#090d16" strokeWidth="2.6" />
            <path d="M0 10 C-36 0, -40 -20, -14 -28" fill="#fbbf24" stroke="#090d16" strokeWidth="2.4" />
            <path d="M0 10 C36 0, 40 -20, 14 -28" fill="#fbbf24" stroke="#090d16" strokeWidth="2.4" />
            <circle cx="0" cy="-16" r="6" fill="#fef08a" stroke="#090d16" strokeWidth="1.8" />
          </g>
          <g transform="translate(462, 114) scale(0.82)">
            <path d="M0 10 C-22 -8, -26 -30, 0 -38 C26 -30, 22 -8, 0 10 Z" fill="#ec4899" stroke="#090d16" strokeWidth="2.8" />
            <circle cx="0" cy="-14" r="6" fill="#fde047" stroke="#090d16" strokeWidth="1.8" />
          </g>
          {/* Floating Golden Pollen Spores */}
          <circle cx="326" cy="68" r="5" fill="#fde047" stroke="#090d16" strokeWidth="1.6" />
          <circle cx="428" cy="52" r="6" fill="#fbcfe8" stroke="#090d16" strokeWidth="1.6" />
          <circle cx="516" cy="72" r="5" fill="#fde047" stroke="#090d16" strokeWidth="1.6" />
          <circle cx="292" cy="108" r="4" fill="#fbbf24" />
        </g>
      )}

      {/* Player Expedition Ship Silhouette Approaching from Left */}
      <g transform="translate(116, 114) scale(0.9)">
        <path
          d="M-56 -8 C-28 -26, 26 -24, 62 -10 L70 10 C32 22, -24 22, -56 8 Z"
          fill="#e2e8f0"
          stroke="#090d16"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path d="M-36 -6 L54 -4" stroke="#22d3ee" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="-16" cy="-16" rx="18" ry="8" fill="#94a3b8" stroke="#090d16" strokeWidth="2.5" />
        <ellipse cx="-16" cy="-18" rx="11" ry="4.5" fill="#38bdf8" stroke="#090d16" strokeWidth="1.8" />
        <rect x="44" y="-22" width="38" height="11" rx="4" fill="#cbd5e1" stroke="#090d16" strokeWidth="2.5" />
        <rect x="66" y="-19" width="14" height="5" rx="2" fill="#38bdf8" />
        <rect x="44" y="10" width="40" height="12" rx="4" fill="#cbd5e1" stroke="#090d16" strokeWidth="2.5" />
        <rect x="68" y="13" width="14" height="6" rx="2" fill="#38bdf8" />
      </g>
    </svg>
  );
};

export const SpaceAnomalyModal: React.FC = () => {
  const { state, resolveSpaceAnomaly } = useGame();
  const anomaly = state.activeSpaceAnomaly;

  if (!anomaly) return null;

  const fuelPct =
    state.ship.fuelMax > 0
      ? Math.round((state.ship.fuelCurrent / state.ship.fuelMax) * 100)
      : 0;
  const hullPct =
    state.ship.hullMax > 0
      ? Math.round((state.ship.hullCurrent / state.ship.hullMax) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="space-anomaly-title"
    >
      <div className="w-full max-w-3xl bg-slate-900 border border-cyan-500/35 rounded-2xl shadow-2xl overflow-hidden my-auto cel-frame">
        {/* Top Banner Illustration */}
        <div className="relative h-44 sm:h-52 w-full bg-slate-950 border-b border-slate-800 overflow-hidden">
          <SpaceAnomalyArt2D visualType={anomaly.visualType} title={anomaly.title} />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 sm:left-6 sm:right-6 flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-sci text-amber-300">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Rare Space Anomaly
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-cyan-300">{anomaly.classification}</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-slate-300 inline-flex items-center gap-1">
                <Compass className="w-3 h-3 text-slate-400" />
                {anomaly.location}
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-slate-400 tabular-nums">Day {anomaly.dayEncountered}</span>
            </div>
            <h2
              id="space-anomaly-title"
              className="font-display text-xl sm:text-2xl font-bold text-white tracking-wide"
            >
              {anomaly.title}
            </h2>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {/* Narrative */}
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {anomaly.narrative}
          </p>

          {anomaly.civilizationInvolvement && (
            <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/25 p-3.5 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-sci">
                <span className="inline-flex items-center gap-1.5 font-bold text-cyan-300">
                  <Globe2 className="w-3.5 h-3.5" />
                  {anomaly.civilizationInvolvement.civilizationName}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-[10px] uppercase text-amber-300 font-bold">
                  {anomaly.civilizationInvolvement.tone}
                </span>
              </div>
              <div className="text-sm font-display font-bold text-white">
                {anomaly.civilizationInvolvement.headline}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {anomaly.civilizationInvolvement.narrative}
              </p>
            </div>
          )}

          {/* Compact Current Ship & Reserve Snapshot (unboxed typographic strip) */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5 px-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono-sci tabular-nums">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Fuel className={`w-3.5 h-3.5 ${fuelPct < 20 ? 'text-rose-400' : 'text-amber-400'}`} />
                Fuel: <strong className={fuelPct < 20 ? 'text-rose-300' : 'text-amber-300'}>{Math.round(state.ship.fuelCurrent)}/{state.ship.fuelMax}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Shield className={`w-3.5 h-3.5 ${hullPct < 20 ? 'text-rose-400' : 'text-emerald-400'}`} />
                Hull: <strong className={hullPct < 20 ? 'text-rose-300' : 'text-emerald-300'}>{state.ship.hullCurrent}/{state.ship.hullMax}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Heart className="w-3.5 h-3.5 text-pink-400" />
                Morale: <strong className="text-pink-300">{state.ship.morale}</strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400">
              <span>Alloy <strong className="text-slate-200">{state.earthInventory.alloy}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Dilithium <strong className="text-cyan-300">{state.earthInventory.dilithium}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Bio <strong className="text-emerald-300">{state.earthInventory.bioSamples}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Disks <strong className="text-indigo-300">{state.earthInventory.dataDisks}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Cores <strong className="text-amber-300">{state.earthInventory.quantumCores}</strong></span>
            </div>
          </div>

          {/* Decision Trade-Offs */}
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-slate-400">
              Select Bridge Response
            </div>

            <div className="space-y-2.5">
              {anomaly.choices.map((choice, idx) => {
                const blockReason = getAnomalyChoiceBlockReason(state, choice);
                const isDisabled = Boolean(blockReason);
                const isSafeBypass = idx === anomaly.choices.length - 1;

                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => resolveSpaceAnomaly(choice.id)}
                    className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      isDisabled
                        ? 'bg-slate-950/50 border-slate-800/80 opacity-55 cursor-not-allowed'
                        : isSafeBypass
                        ? 'bg-slate-950/75 border-slate-700/80 hover:border-slate-500 hover:bg-slate-800/70 cursor-pointer'
                        : 'bg-slate-950/90 border-cyan-500/30 hover:border-cyan-400 hover:bg-slate-800/80 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-sm sm:text-base text-slate-100">
                            {choice.label}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 leading-snug">
                          {choice.description}
                        </p>
                        <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-sci tabular-nums">
                          <span className="text-rose-300">
                            Cost: {choice.costSummary}
                          </span>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className="text-emerald-300">
                            Outcome: {choice.rewardSummary}
                          </span>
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
                          <AlertTriangle className="w-4 h-4 text-amber-400/70" />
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
        </div>
      </div>
    </div>
  );
};
