import React from 'react';
import { NavyRankInfo } from '../types/game';
import { getNavyRankForXp, getNextNavyRank } from '../utils/ranks';

export const NavyInsigniaSVG: React.FC<{ rank: NavyRankInfo; className?: string }> = ({
  rank,
  className = 'w-7 h-5'
}) => {
  if (rank.isFlagRank) {
    const stars = Math.min(5, Math.max(1, rank.insigniaBars));
    return (
      <svg viewBox="0 0 44 24" className={className} aria-hidden="true">
        <rect x="1" y="1" width="42" height="22" rx="3" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.5" />
        <rect x="4" y="16" width="36" height="3.5" rx="1" fill="#fbbf24" />
        <g transform="translate(22, 9)">
          {Array.from({ length: stars }).map((_, idx) => {
            const offsetX = (idx - (stars - 1) / 2) * 7.5;
            return (
              <polygon
                key={idx}
                transform={`translate(${offsetX}, 0)`}
                points="0,-4 1.1,-1.3 4,-1.3 1.7,0.5 2.5,3.4 0,1.7 -2.5,3.4 -1.7,0.5 -4,-1.3 -1.1,-1.3"
                fill="#fde047"
              />
            );
          })}
        </g>
      </svg>
    );
  }

  const bars = Math.min(6, Math.max(1, rank.insigniaBars));
  const spacing = 5.5;
  const totalWidth = (bars - 1) * spacing + 3;
  const startX = (44 - totalWidth) / 2;

  return (
    <svg viewBox="0 0 44 24" className={className} aria-hidden="true">
      <rect x="1" y="1" width="42" height="22" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
      {Array.from({ length: bars }).map((_, idx) => {
        const isHalfStripe = rank.insigniaBars === 2 && idx === 1;
        return (
          <rect
            key={idx}
            x={startX + idx * spacing}
            y={isHalfStripe ? 6 : 4}
            width={isHalfStripe ? 2 : 3}
            height={isHalfStripe ? 12 : 16}
            rx="0.8"
            fill="#fbbf24"
          />
        );
      })}
    </svg>
  );
};

interface NavyRankBadgeProps {
  xp: number;
  compact?: boolean;
}

export const NavyRankBadge: React.FC<NavyRankBadgeProps> = ({ xp, compact = false }) => {
  const rank = getNavyRankForXp(xp);
  const nextRank = getNextNavyRank(xp);

  const progressPct = nextRank
    ? Math.min(100, Math.max(0, Math.round(((xp - rank.minXp) / (nextRank.minXp - rank.minXp)) * 100)))
    : 100;

  if (compact) {
    return (
      <div
        className="bg-slate-900/90 border border-amber-500/40 rounded-lg px-2.5 py-1 flex items-center space-x-2"
        title={
          nextRank
            ? `${rank.title} (${xp} Naval XP — ${nextRank.minXp - xp} XP to ${nextRank.title})`
            : `${rank.title} (${xp} Naval XP — Maximum Flag Rank)`
        }
      >
        <NavyInsigniaSVG rank={rank} className="w-7 h-4 shrink-0" />
        <div className="min-w-[104px]">
          <div className="flex items-center justify-between gap-1.5 text-[10px] font-mono-sci leading-tight">
            <span className="text-amber-300 font-bold whitespace-nowrap">{rank.abbreviation}</span>
            <span className="text-slate-400 tabular-nums whitespace-nowrap">{xp} XP</span>
          </div>
          <div className="w-full bg-slate-800 h-1 rounded-full mt-1 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 border border-amber-500/40 rounded-xl p-3 flex items-center space-x-3">
      <NavyInsigniaSVG rank={rank} className="w-11 h-6 shrink-0" />
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-display font-bold text-amber-300 truncate">
            {rank.title}
          </span>
          <span className="text-[11px] font-mono-sci text-slate-300 tabular-nums shrink-0">
            {xp} XP
          </span>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
          <div
            className="h-full bg-amber-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="text-[10px] font-mono-sci text-slate-400 block mt-1">
          {nextRank
            ? `Next: ${nextRank.title} at ${nextRank.minXp} XP (${nextRank.minXp - xp} XP needed)`
            : 'Highest Admiralty Commission Achieved'}
        </span>
      </div>
    </div>
  );
};
