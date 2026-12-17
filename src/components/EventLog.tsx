import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { HudEventCategory, HudEventEntry } from '../types/game';
import {
  AlertTriangle,
  Flame,
  HeartHandshake,
  Activity,
  ChevronDown,
  ChevronUp,
  Trash2,
  BellRing
} from 'lucide-react';
import { soundManager } from '../utils/sound';

type FilterTab = 'all' | 'critical' | 'hazard' | 'morale';

export const EventLog: React.FC = () => {
  const { state, clearEventLog } = useGame();
  const [expanded, setExpanded] = useState<boolean>(false);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const latestSeenIdRef = useRef<string | null>(null);

  const events: HudEventEntry[] = state.eventLog || [];
  const filteredEvents = events.filter((ev) => {
    if (filter === 'all') return true;
    return ev.category === filter;
  });

  const criticalCount = events.filter((e) => e.category === 'critical').length;
  const hazardCount = events.filter((e) => e.category === 'hazard').length;

  // Auto-scroll to top (newest notification) and briefly highlight incoming event
  useEffect(() => {
    const newest = events[0];
    if (!newest) return;

    if (latestSeenIdRef.current && latestSeenIdRef.current !== newest.id) {
      setHighlightedId(newest.id);
      const timer = setTimeout(() => setHighlightedId(null), 1800);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
      latestSeenIdRef.current = newest.id;
      return () => clearTimeout(timer);
    }

    latestSeenIdRef.current = newest.id;
  }, [events]);

  const formatSolarStamp = (day: number) => {
    const yr = Math.floor(day / 365) + 1;
    const d = (day % 365) + 1;
    return `Y${yr} D${d}`;
  };

  const getCategoryMeta = (cat: HudEventCategory) => {
    switch (cat) {
      case 'critical':
        return {
          label: 'CRITICAL',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
          badgeClass: 'bg-rose-950/90 border-rose-600/60 text-rose-300',
          rowClass: 'bg-rose-950/25 border-rose-800/50'
        };
      case 'hazard':
        return {
          label: 'HAZARD',
          icon: <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
          badgeClass: 'bg-amber-950/90 border-amber-600/60 text-amber-300',
          rowClass: 'bg-amber-950/20 border-amber-800/40'
        };
      case 'morale':
        return {
          label: 'MORALE',
          icon: <HeartHandshake className="w-3.5 h-3.5 text-cyan-400 shrink-0" />,
          badgeClass: 'bg-cyan-950/90 border-cyan-600/60 text-cyan-300',
          rowClass: 'bg-cyan-950/20 border-cyan-800/40'
        };
      default:
        return {
          label: 'SYSTEM',
          icon: <Activity className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
          badgeClass: 'bg-emerald-950/80 border-emerald-700/50 text-emerald-300',
          rowClass: 'bg-slate-900/60 border-slate-800/80'
        };
    }
  };

  return (
    <section
      aria-label="Ship Event Log HUD"
      className="bg-slate-950/95 border-b border-slate-800/90 px-3 py-2 sm:px-6"
    >
      <div className="max-w-7xl mx-auto">
        {/* Controls Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center space-x-2 text-xs font-mono-sci">
            <BellRing className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="font-semibold text-slate-200 whitespace-nowrap">
              Event Log
            </span>
            <span className="text-slate-500 text-[11px] tabular-nums">
              {events.length} total
              {criticalCount > 0 ? ` · ${criticalCount} critical` : ''}
              {hazardCount > 0 ? ` · ${hazardCount} hazards` : ''}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Category Filter Buttons */}
            <div className="flex items-center bg-slate-900 p-0.5 rounded-md border border-slate-800 text-[10px] font-mono-sci">
              {([
                { id: 'all', label: 'All' },
                { id: 'critical', label: 'Critical' },
                { id: 'hazard', label: 'Hazards' },
                { id: 'morale', label: 'Morale' }
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setFilter(tab.id);
                  }}
                  className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab.id
                      ? 'bg-cyan-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {events.length > 0 && (
              <button
                type="button"
                onClick={clearEventLog}
                className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 text-[10px] font-mono-sci flex items-center space-x-1 transition-colors whitespace-nowrap shrink-0"
                title="Clear HUD Event Log"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setExpanded((prev) => !prev);
              }}
              className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-300 text-[10px] font-mono-sci flex items-center space-x-1 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{expanded ? 'Compact' : 'Expand'}</span>
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* Scrolling Real-Time Notification Stream */}
        <div
          ref={scrollContainerRef}
          className={`overflow-y-auto space-y-1 pr-1 transition-all duration-200 ${
            expanded ? 'max-h-52' : 'max-h-[68px]'
          }`}
        >
          {filteredEvents.length === 0 ? (
            <div className="px-3 py-2 rounded-lg bg-slate-900/50 border border-slate-800/80 text-xs font-mono-sci text-slate-500">
              No {filter === 'all' ? '' : `${filter} `}ship notifications recorded yet. Jump to a system or run an operation to monitor telemetry.
            </div>
          ) : (
            filteredEvents.map((ev) => {
              const meta = getCategoryMeta(ev.category);
              const isNew = highlightedId === ev.id;
              return (
                <div
                  key={ev.id}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono-sci flex items-center justify-between gap-2 transition-opacity duration-200 ${
                    meta.rowClass
                  } ${isNew ? 'ring-1 ring-cyan-400/80' : ''}`}
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    {meta.icon}
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="font-semibold text-slate-100 truncate">
                      {ev.title}
                    </span>
                    <span className="text-slate-400 hidden sm:inline truncate">
                      — {ev.detail}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                    {formatSolarStamp(ev.day)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
