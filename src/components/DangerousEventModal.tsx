import React from 'react';
import { useGame } from '../context/GameContext';
import {
  getDangerousChoiceBlockReason,
  getLivingCrew
} from '../data/dangerousEvents';
import { DangerousEventCategory } from '../types/game';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Fuel,
  Heart,
  Lock,
  Shield,
  Skull,
  Swords,
  Users,
  Globe2
} from 'lucide-react';

const DangerousEncounterArt2D: React.FC<{
  category: DangerousEventCategory;
  title: string;
}> = ({ category, title }) => {
  return (
    <svg
      viewBox="0 0 640 210"
      className="w-full h-full object-cover"
      role="img"
      aria-label={`Illustration of ${title}`}
    >
      <defs>
        <linearGradient id="danger-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#140812" />
          <stop offset="55%" stopColor="#1e1024" />
          <stop offset="100%" stopColor="#090d16" />
        </linearGradient>
        <radialGradient id="danger-glow-red" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#be123c" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#be123c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="danger-glow-green" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#047857" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#047857" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="danger-glow-amber" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#b45309" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#b45309" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="210" fill="url(#danger-bg)" />

      {/* Retro 1950s halftone star specks */}
      <circle cx="44" cy="36" r="2" fill="#fde68a" />
      <circle cx="152" cy="48" r="1.5" fill="#fb7185" />
      <circle cx="242" cy="172" r="2" fill="#f8fafc" />
      <circle cx="545" cy="34" r="2" fill="#38bdf8" />
      <circle cx="592" cy="156" r="1.8" fill="#fbbf24" />

      {category === 'pirates' && (
        <g>
          <ellipse cx="435" cy="104" rx="185" ry="90" fill="url(#danger-glow-red)" />
          {/* Corsair Raider Gunship */}
          <g transform="translate(452, 102) rotate(6)">
            <polygon
              points="-110,0 -42,-36 68,-26 108,0 68,26 -42,36"
              fill="#334155"
              stroke="#090d16"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <polygon
              points="-72,-28 -18,-56 36,-30 -18,-18"
              fill="#e11d48"
              stroke="#090d16"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <polygon
              points="-72,28 -18,56 36,30 -18,18"
              fill="#e11d48"
              stroke="#090d16"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <rect x="-46" y="-8" width="46" height="16" rx="4" fill="#fb7185" stroke="#090d16" strokeWidth="2.4" />
            <circle cx="48" cy="0" r="11" fill="#fbbf24" stroke="#090d16" strokeWidth="2.5" />
          </g>
          {/* Red laser tracer */}
          <line x1="335" y1="95" x2="215" y2="112" stroke="#fb7185" strokeWidth="4" strokeLinecap="round" />
          <line x1="340" y1="115" x2="225" y2="128" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" strokeDasharray="16 8" />
        </g>
      )}

      {category === 'civilization' && (
        <g>
          <ellipse cx="435" cy="105" rx="185" ry="90" fill="url(#danger-glow-amber)" />
          {/* Armed Interdictor Warship */}
          <g transform="translate(455, 104)">
            <circle cx="0" cy="0" r="64" fill="none" stroke="#f59e0b" strokeWidth="7" strokeDasharray="34 10" />
            <polygon
              points="-86,0 -22,-32 62,-22 86,0 62,22 -22,32"
              fill="#475569"
              stroke="#090d16"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <polygon points="-24,-18 28,-10 28,10 -24,18" fill="#fbbf24" stroke="#090d16" strokeWidth="2.6" />
            <circle cx="-48" cy="0" r="9" fill="#38bdf8" stroke="#090d16" strokeWidth="2.4" />
          </g>
          <line x1="358" y1="104" x2="205" y2="108" stroke="#fbbf24" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {category === 'fauna' && (
        <g>
          <ellipse cx="435" cy="105" rx="190" ry="92" fill="url(#danger-glow-red)" />
          {/* Void-Leviathan silhouette */}
          <g transform="translate(448, 108)">
            <path
              d="M-112 -18 C-76 -66, 22 -64, 96 -24 C128 -6, 134 20, 94 34 C38 54, -64 46, -112 16 L-134 28 L-120 0 L-134 -26 Z"
              fill="#7c3aed"
              stroke="#090d16"
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
            <path
              d="M-68 -14 C-24 -38, 36 -34, 78 -10"
              fill="none"
              stroke="#c4b5fd"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="-86" cy="-6" r="7.5" fill="#fde047" stroke="#090d16" strokeWidth="2.2" />
            <polygon points="-108,8 -124,22 -96,20" fill="#f8fafc" stroke="#090d16" strokeWidth="2" />
            <polygon points="-104,-14 -122,-26 -94,-22" fill="#f8fafc" stroke="#090d16" strokeWidth="2" />
          </g>
        </g>
      )}

      {category === 'flora' && (
        <g>
          <ellipse cx="435" cy="105" rx="190" ry="92" fill="url(#danger-glow-green)" />
          {/* Carnivorous Void-Kelp & Thorn Blooms */}
          <g transform="translate(445, 108)">
            <path
              d="M-128 38 C-86 -42, -32 48, 18 -34 C56 -88, 108 -18, 138 -52"
              fill="none"
              stroke="#10b981"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M-128 38 C-86 -42, -32 48, 18 -34 C56 -88, 108 -18, 138 -52"
              fill="none"
              stroke="#090d16"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M-112 -28 C-56 44, 6 -52, 66 26 C96 64, 128 18, 144 42"
              fill="none"
              stroke="#34d399"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <circle cx="-46" cy="-4" r="18" fill="#f43f5e" stroke="#090d16" strokeWidth="3.2" />
            <circle cx="-46" cy="-4" r="7" fill="#fde047" stroke="#090d16" strokeWidth="2" />
            <circle cx="48" cy="-16" r="15" fill="#fb7185" stroke="#090d16" strokeWidth="3" />
            <circle cx="48" cy="-16" r="6" fill="#fde047" stroke="#090d16" strokeWidth="1.8" />
          </g>
        </g>
      )}

      {category === 'odyssey' && (
        <g>
          <ellipse cx="455" cy="106" rx="185" ry="92" fill="url(#danger-glow-amber)" />
          {/* Charybdis Swirling Gravimetric Maelstrom (Lower Right) */}
          <g transform="translate(495, 146)">
            <ellipse cx="0" cy="0" rx="92" ry="30" fill="#0f172a" stroke="#090d16" strokeWidth="3" />
            <ellipse cx="0" cy="0" rx="72" ry="22" fill="none" stroke="#22d3ee" strokeWidth="4" strokeDasharray="24 8" />
            <ellipse cx="0" cy="0" rx="48" ry="14" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="16 6" />
            <ellipse cx="0" cy="0" rx="24" ry="7" fill="#020617" stroke="#fde047" strokeWidth="2.4" />
          </g>
          {/* Scylla Basalt Cliff Spire & Twin Coiled Hydra Necks (Upper Right) */}
          <polygon
            points="356,0 448,0 418,74 378,56"
            fill="#1e293b"
            stroke="#090d16"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <path
            d="M388 54 C350 72, 338 112, 304 100"
            fill="none"
            stroke="#e11d48"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M388 54 C350 72, 338 112, 304 100"
            fill="none"
            stroke="#090d16"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M402 48 C378 96, 368 124, 326 132"
            fill="none"
            stroke="#be123c"
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* Hydra Jaws & Amber Eyes */}
          <g transform="translate(302, 100)">
            <polygon points="10,-10 -22,-6 -6,2" fill="#fb7185" stroke="#090d16" strokeWidth="2.4" />
            <polygon points="10,10 -20,8 -6,2" fill="#e11d48" stroke="#090d16" strokeWidth="2.4" />
            <circle cx="-4" cy="-3" r="3" fill="#fde047" />
          </g>
          <g transform="translate(324, 132)">
            <polygon points="10,-9 -20,-4 -4,2" fill="#fb7185" stroke="#090d16" strokeWidth="2.4" />
            <polygon points="10,9 -18,7 -4,2" fill="#be123c" stroke="#090d16" strokeWidth="2.4" />
            <circle cx="-3" cy="-2" r="2.8" fill="#fde047" />
          </g>
        </g>
      )}

      {/* Player Expedition Vessel Brace Silhouette */}
      <g transform="translate(118, 114) scale(0.92)">
        <path
          d="M-56 -8 C-28 -26, 26 -24, 62 -10 L70 10 C32 22, -24 22, -56 8 Z"
          fill="#e2e8f0"
          stroke="#090d16"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path d="M-36 -6 L54 -4" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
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

export const DangerousEventModal: React.FC = () => {
  const { state, resolveDangerousEvent } = useGame();
  const event = state.activeDangerousEvent;

  if (!event) return null;

  const livingCrew = getLivingCrew(state.crew);
  const fuelPct =
    state.ship.fuelMax > 0
      ? Math.round((state.ship.fuelCurrent / state.ship.fuelMax) * 100)
      : 0;
  const hullPct =
    state.ship.hullMax > 0
      ? Math.round((state.ship.hullCurrent / state.ship.hullMax) * 100)
      : 0;

  const categoryLabel =
    event.category === 'pirates'
      ? 'Pirate Ambush'
      : event.category === 'civilization'
      ? `Civilization Conflict (${event.civilizationStanding || 'Contested'})`
      : event.category === 'fauna'
      ? 'Hostile Space Fauna'
      : event.category === 'odyssey'
      ? 'Odyssey Epic Hazard'
      : 'Hostile Space Flora';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dangerous-event-title"
    >
      <div className="w-full max-w-3xl bg-slate-900 border border-rose-500/45 rounded-2xl shadow-2xl overflow-hidden my-auto cel-frame">
        {/* Top Illustration Header */}
        <div className="relative h-44 sm:h-52 w-full bg-slate-950 border-b border-slate-800 overflow-hidden">
          <DangerousEncounterArt2D category={event.category} title={event.title} />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 sm:left-6 sm:right-6 flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-sci text-rose-300">
              <span className="inline-flex items-center gap-1.5 font-bold uppercase">
                <Swords className="w-3.5 h-3.5 text-rose-400" />
                {event.source === 'hyperlane' ? 'Hyperlane Combat Alert' : 'System Hazard Alert'}
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-amber-300 font-semibold">{categoryLabel}</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-slate-300 inline-flex items-center gap-1">
                <Compass className="w-3 h-3 text-slate-400" />
                {event.location}
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-slate-400 tabular-nums">Day {event.dayEncountered}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <h2
                id="dangerous-event-title"
                className="font-display text-xl sm:text-2xl font-bold text-white tracking-wide"
              >
                {event.title}
              </h2>
              <span className="text-xs font-mono-sci font-bold text-rose-300 shrink-0">
                Threat: {event.threatLevel}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {event.narrative}
          </p>

          {event.civilizationInvolvement && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/25 p-3.5 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-sci">
                <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
                  <Globe2 className="w-3.5 h-3.5" />
                  {event.civilizationInvolvement.civilizationName}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-[10px] uppercase text-cyan-300 font-bold">
                  {event.civilizationInvolvement.tone}
                </span>
              </div>
              <div className="text-sm font-display font-bold text-white">
                {event.civilizationInvolvement.headline}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {event.civilizationInvolvement.narrative}
              </p>
            </div>
          )}

          {/* Ship & Crew Readiness Strip */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5 px-3.5 rounded-xl bg-slate-950/85 border border-slate-800 text-xs font-mono-sci tabular-nums">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Shield className={`w-3.5 h-3.5 ${hullPct < 25 ? 'text-rose-400' : 'text-emerald-400'}`} />
                Hull: <strong className={hullPct < 25 ? 'text-rose-300' : 'text-emerald-300'}>{state.ship.hullCurrent}/{state.ship.hullMax}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Fuel className={`w-3.5 h-3.5 ${fuelPct < 20 ? 'text-rose-400' : 'text-amber-400'}`} />
                Fuel: <strong className={fuelPct < 20 ? 'text-rose-300' : 'text-amber-300'}>{Math.round(state.ship.fuelCurrent)}/{state.ship.fuelMax}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Heart className="w-3.5 h-3.5 text-pink-400" />
                Morale: <strong className="text-pink-300">{state.ship.morale}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                Living Crew: <strong className="text-cyan-300">{livingCrew.length}</strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400">
              <span>Credits <strong className="text-amber-300">{state.earthInventory.credits}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Alloy <strong className="text-slate-200">{state.earthInventory.alloy}</strong></span>
            </div>
          </div>

          {/* Tactical Response Choices */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Command Tactical Order (Red Alert)</span>
              <span className="inline-flex items-center gap-1 text-rose-300 font-mono-sci">
                <Skull className="w-3.5 h-3.5" />
                Failed engagements carry hull &amp; crew fatality risk
              </span>
            </div>

            <div className="space-y-2.5">
              {event.choices.map((choice) => {
                const blockReason = getDangerousChoiceBlockReason(state, choice);
                const isDisabled = Boolean(blockReason);
                const specialist = [...livingCrew].sort(
                  (a, b) => b.stats[choice.primarySkill] - a.stats[choice.primarySkill]
                )[0];

                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => resolveDangerousEvent(choice.id)}
                    className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 ${
                      isDisabled
                        ? 'bg-slate-950/50 border-slate-800/80 opacity-55 cursor-not-allowed'
                        : choice.approach === 'combat'
                        ? 'bg-slate-950/90 border-rose-500/40 hover:border-rose-400 hover:bg-slate-800/80 cursor-pointer'
                        : choice.approach === 'tactical'
                        ? 'bg-slate-950/90 border-cyan-500/35 hover:border-cyan-400 hover:bg-slate-800/80 cursor-pointer'
                        : 'bg-slate-950/75 border-slate-700/80 hover:border-slate-500 hover:bg-slate-800/70 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display font-bold text-sm sm:text-base text-slate-100">
                            {choice.label}
                          </span>
                          <span
                            className={`text-xs font-mono-sci font-bold tabular-nums ${
                              choice.guaranteedEscape
                                ? 'text-slate-300'
                                : 'text-amber-300'
                            }`}
                          >
                            {choice.guaranteedEscape
                              ? 'Guaranteed Escape'
                              : `${choice.primarySkill.toUpperCase()}${specialist ? ` (${specialist.name.split(' ')[0]})` : ''}`}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 leading-snug">
                          {choice.description}
                        </p>
                        <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-sci tabular-nums">
                          <span className="text-rose-300">
                            {choice.riskSummary}
                          </span>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className="text-emerald-300">
                            {choice.rewardSummary}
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
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 text-rose-300">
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
