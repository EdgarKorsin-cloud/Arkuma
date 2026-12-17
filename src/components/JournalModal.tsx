import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { CompletedMissionRecord, ResourceHistoryPoint } from '../types/game';
import { 
  BookOpen, 
  X, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Archive, 
  Crosshair, 
  ChevronDown, 
  ChevronUp, 
  Users, 
  Globe2, 
  Wrench,
  Activity,
  Fuel,
  Shield,
  HeartHandshake
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';
import { soundManager } from '../utils/sound';

interface JournalModalProps {
  onClose: () => void;
  initialTab?: 'archive' | 'resources' | 'encounters' | 'daily';
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    value?: number;
    color?: string;
    payload?: ResourceHistoryPoint;
  }>;
}

const ResourceChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="bg-slate-950/95 border border-cyan-500/40 rounded-xl p-3 shadow-2xl text-xs font-mono-sci min-w-[200px]">
      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2">
        <span className="text-cyan-400 font-bold">{point.label}</span>
        <span className="text-[10px] text-slate-400">Telemetry</span>
      </div>
      <p className="text-[11px] text-slate-200 font-sans mb-2 leading-snug">
        {point.event}
      </p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between">
            <span className="flex items-center space-x-1.5 text-slate-300 capitalize">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: entry.color }}
              />
              <span>{entry.dataKey}</span>
            </span>
            <span className="font-bold text-white">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const JournalModal: React.FC<JournalModalProps> = ({ onClose, initialTab = 'archive' }) => {
  const { state, refuelShip } = useGame();
  
  // Navigation tabs: 'archive' (Mission Log Archive), 'resources' (Resource Usage History), 'encounters' (Historical Encounters), 'daily' (Daily Captain's Log)
  const [activeTab, setActiveTab] = useState<'archive' | 'resources' | 'encounters' | 'daily'>(initialTab);
  
  // Series visibility toggles for Resource Usage History chart
  const [visibleSeries, setVisibleSeries] = useState<{ fuel: boolean; hull: boolean; morale: boolean }>({
    fuel: true,
    hull: true,
    morale: true
  });

  // Filters for Archive
  const [archiveFilterOutcome, setArchiveFilterOutcome] = useState<string>('All');
  const [archiveSearchQuery, setArchiveSearchQuery] = useState<string>('');
  const [expandedMissionId, setExpandedMissionId] = useState<string | null>(null);

  // Filters for Daily logs
  const [dailyFilterCategory, setDailyFilterCategory] = useState<string>('All');
  const [dailySearchQuery, setDailySearchQuery] = useState<string>('');

  const completedMissions = state.completedMissions || [];
  const resourceHistory = state.resourceHistory && state.resourceHistory.length > 0
    ? state.resourceHistory
    : [
        {
          id: 'fallback-0',
          day: state.currentDay,
          label: `Day ${state.currentDay}`,
          event: 'Current Telemetry Snapshot',
          fuel: state.ship.fuelCurrent ?? 100,
          hull: state.ship.hullMax > 0 ? Math.round((state.ship.hullCurrent / state.ship.hullMax) * 100) : 100,
          morale: state.ship.morale ?? 88
        }
      ];

  // Filtered Archive records
  const filteredMissions = completedMissions.filter(m => {
    if (archiveFilterOutcome !== 'All') {
      if (archiveFilterOutcome === 'victory' && m.outcome !== 'victory') return false;
      if (archiveFilterOutcome === 'partial' && m.outcome !== 'partial') return false;
      if (archiveFilterOutcome === 'failure' && m.outcome !== 'failure') return false;
      if (archiveFilterOutcome === 'abandoned' && m.outcome !== 'abandoned') return false;
    }
    if (archiveSearchQuery.trim()) {
      const q = archiveSearchQuery.toLowerCase();
      const matchTitle = m.title.toLowerCase().includes(q);
      const matchSys = m.systemName.toLowerCase().includes(q);
      const matchType = m.type.toLowerCase().includes(q);
      const matchSummary = m.summary.toLowerCase().includes(q);
      const matchCrew = m.deployedCrewNames.some(c => c.toLowerCase().includes(q));
      return matchTitle || matchSys || matchType || matchSummary || matchCrew;
    }
    return true;
  });

  // Filtered Daily logs
  const filteredDailyLogs = state.journal.filter(entry => {
    if (dailyFilterCategory !== 'All' && entry.category !== dailyFilterCategory) return false;
    if (dailySearchQuery.trim()) {
      const q = dailySearchQuery.toLowerCase();
      return entry.title.toLowerCase().includes(q) || 
             entry.text.toLowerCase().includes(q) || 
             entry.location.toLowerCase().includes(q);
    }
    return true;
  });

  // Calculate cumulative stats for the archive
  const totalVictories = completedMissions.filter(m => m.outcome === 'victory').length;
  const totalPartial = completedMissions.filter(m => m.outcome === 'partial').length;
  const totalSuccesses = totalVictories + totalPartial;
  const totalAttempts = completedMissions.length;
  
  const totalXpEarned = completedMissions.reduce((acc, m) => acc + (m.totalRewards?.xp || 0), 0);
  const totalDilithiumEarned = completedMissions.reduce((acc, m) => acc + (m.totalRewards?.dilithium || 0), 0);
  const totalAlloyEarned = completedMissions.reduce((acc, m) => acc + (m.totalRewards?.alloy || 0), 0);

  // Resource metrics
  const fuelMax = state.ship.fuelMax || 100;
  const currentFuelRaw = state.ship.fuelCurrent ?? fuelMax;
  const currentFuelPct = fuelMax > 0 ? Math.round((currentFuelRaw / fuelMax) * 100) : 100;
  const currentHullPct = state.ship.hullMax > 0 ? Math.round((state.ship.hullCurrent / state.ship.hullMax) * 100) : 100;
  const currentMorale = state.ship.morale ?? 88;
  const firstPoint = resourceHistory[0];
  const fuelDelta = currentFuelPct - firstPoint.fuel;
  const hullDelta = currentHullPct - firstPoint.hull;
  const moraleDelta = currentMorale - firstPoint.morale;

  const toggleSeries = (key: 'fuel' | 'hull' | 'morale') => {
    soundManager.playClick();
    setVisibleSeries(prev => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.fuel && !next.hull && !next.morale) return prev; // Keep at least one active
      return next;
    });
  };

  const toggleExpand = (id: string) => {
    soundManager.playClick();
    setExpandedMissionId(prev => prev === id ? null : id);
  };

  const getOutcomeBadge = (outcome: CompletedMissionRecord['outcome']) => {
    switch (outcome) {
      case 'victory':
        return { label: 'Decisive Victory', color: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60' };
      case 'partial':
        return { label: 'Tactical Success', color: 'bg-cyan-950/80 text-cyan-300 border-cyan-700/60' };
      case 'failure':
        return { label: 'Mission Failed', color: 'bg-rose-950/80 text-rose-300 border-rose-700/60' };
      case 'abandoned':
        return { label: 'Aborted Withdrawal', color: 'bg-amber-950/80 text-amber-300 border-amber-700/60' };
      default:
        return { label: 'Logged', color: 'bg-slate-900 text-slate-300 border-slate-700' };
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[9px] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-display font-bold text-white tracking-wide">
                  Captain's Logbook & Mission Archive
                </h2>
                <span className="text-[10px] font-mono-sci uppercase px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-400 border border-cyan-800/40">
                  {state.ship.name}
                </span>
              </div>
              <span className="text-xs font-mono-sci text-slate-400">
                Temporal Log: Day {state.currentDay} / {state.maxJourneyDays} • {completedMissions.length} Operations Archived
              </span>
            </div>
          </div>

          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Primary Tab Switcher */}
        <div className="px-5 pt-2 border-b border-slate-800 bg-slate-950/60 flex space-x-2 overflow-x-auto">
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('archive'); }}
            className={`py-2 px-3.5 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'archive'
                ? 'border-cyan-400 text-cyan-300 bg-slate-900 shadow-sm'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Archive className="w-3.5 h-3.5 text-cyan-400" />
            <span>Mission Log Archive ({completedMissions.length})</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setActiveTab('resources'); }}
            className={`py-2 px-3.5 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'resources'
                ? 'border-emerald-400 text-emerald-300 bg-slate-900 shadow-sm'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>Resource Usage History</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setActiveTab('encounters'); }}
            className={`py-2 px-3.5 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'encounters'
                ? 'border-indigo-400 text-indigo-300 bg-slate-900 shadow-sm'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Historical Encounters</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setActiveTab('daily'); }}
            className={`py-2 px-3.5 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'daily'
                ? 'border-sky-400 text-sky-300 bg-slate-900 shadow-sm'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            <span>Daily Journal Feed ({state.journal.length})</span>
          </button>
        </div>

        {/* TAB 1: MISSION LOG ARCHIVE */}
        {activeTab === 'archive' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Cumulative Mission Performance Summary Banner */}
            <div className="bg-slate-950/80 border-b border-slate-800 p-3 sm:px-5">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono-sci">
                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">OPERATIONS</span>
                  <span className="text-white font-bold">{completedMissions.length} Missions</span>
                </div>
                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">MISSIONS WON</span>
                  <span className="text-emerald-400 font-bold">{totalSuccesses} / {totalAttempts} Won</span>
                </div>
                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">XP RECOVERED</span>
                  <span className="text-cyan-300 font-bold">+{totalXpEarned} XP</span>
                </div>
                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">DILITHIUM YIELD</span>
                  <span className="text-purple-300 font-bold">+{totalDilithiumEarned} Units</span>
                </div>
                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/80 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-slate-500 block">ALLOY EXTRACTED</span>
                  <span className="text-slate-200 font-bold">+{totalAlloyEarned} Plates</span>
                </div>
              </div>
            </div>

            {/* Filter and Search Toolbar */}
            <div className="p-3 sm:px-5 border-b border-slate-800 bg-slate-950/40 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
                {['All', 'victory', 'partial', 'failure', 'abandoned'].map(outKey => (
                  <button
                    key={outKey}
                    onClick={() => { soundManager.playClick(); setArchiveFilterOutcome(outKey); }}
                    className={`px-2.5 py-1 rounded font-mono-sci font-medium transition-colors ${
                      archiveFilterOutcome === outKey
                        ? 'bg-cyan-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {outKey === 'All' ? 'All Outcomes' : outKey.charAt(0).toUpperCase() + outKey.slice(1)}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[200px] flex-1 sm:flex-initial">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Filter by mission, star, crew..."
                  value={archiveSearchQuery}
                  onChange={(e) => setArchiveSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 font-mono-sci focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Mission Records Feed */}
            <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-3.5">
              {filteredMissions.length === 0 ? (
                <div className="text-center py-16 text-slate-500 font-mono-sci text-xs">
                  <Archive className="w-8 h-8 mx-auto mb-2 opacity-30 text-cyan-400" />
                  No completed missions in the archive match the criteria. Complete tactical operations in star systems to populate the log archive.
                </div>
              ) : (
                filteredMissions.map((mission) => {
                  const badge = getOutcomeBadge(mission.outcome);
                  const isExpanded = expandedMissionId === mission.id;

                  return (
                    <div
                      key={mission.id}
                      className="bg-slate-950/70 border border-slate-800/90 rounded-xl overflow-hidden hover:border-slate-700 transition-all shadow-md"
                    >
                      {/* Mission Summary Card Header */}
                      <div className="p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className={`text-[10px] font-mono-sci uppercase px-2 py-0.5 rounded border font-bold ${badge.color}`}>
                                {badge.label}
                              </span>
                              <span className="text-[10px] font-mono-sci uppercase px-2 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-800">
                                {mission.type}
                              </span>
                              <span className="text-[10px] font-mono-sci px-1.5 py-0.5 rounded bg-slate-900 text-slate-400">
                                {mission.difficulty} Flow
                              </span>
                            </div>

                            <h3 className="font-display font-bold text-white text-base">
                              {mission.title}
                            </h3>
                          </div>

                          <div className="text-right text-xs font-mono-sci text-slate-400">
                            <span className="flex items-center text-cyan-400 font-semibold justify-end">
                              <Clock className="w-3 h-3 mr-1" />
                              Day {mission.dayCompleted}
                            </span>
                            <span className="flex items-center text-slate-400 text-[11px] justify-end mt-0.5">
                              <MapPin className="w-3 h-3 mr-1 text-slate-500" />
                              {mission.systemName} {mission.planetName ? `(${mission.planetName})` : ''}
                            </span>
                          </div>
                        </div>

                        {/* Automated Mission Outcome Summary */}
                        <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800/80 my-3">
                          <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider block mb-1">
                            AUTOMATED MISSION DEBRIEF & SUMMARY
                          </span>
                          <p className="text-xs text-slate-200 font-sans leading-relaxed">
                            {mission.summary}
                          </p>
                        </div>

                        {/* Deployed Away Team & Rewards Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs font-mono-sci">
                          {/* Deployed Specialists */}
                          <div className="flex items-center space-x-1.5">
                            <Users className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                            <span className="text-slate-400 text-[11px]">Officers:</span>
                            <div className="flex flex-wrap gap-1">
                              {mission.deployedCrewNames.map((name) => (
                                <span key={name} className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 text-[10px] border border-slate-800">
                                  {name}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Rewards Mini Pill */}
                          <div className="flex items-center space-x-2 text-[11px]">
                            {mission.totalRewards.xp > 0 && (
                              <span className="text-cyan-300">+{mission.totalRewards.xp} XP</span>
                            )}
                            {mission.totalRewards.dilithium > 0 && (
                              <span className="text-purple-300">+{mission.totalRewards.dilithium} Dilithium</span>
                            )}
                            {mission.totalRewards.alloy > 0 && (
                              <span className="text-slate-300">+{mission.totalRewards.alloy} Alloy</span>
                            )}
                            {mission.totalRewards.dataDisks > 0 && (
                              <span className="text-amber-300">+{mission.totalRewards.dataDisks} Disks</span>
                            )}
                            <span className={mission.paragonShift >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                              {mission.paragonShift >= 0 ? `+${mission.paragonShift}` : mission.paragonShift} Paragon
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Expandable Stage-by-Stage Breakdown Toggle */}
                      {mission.stagesResolved && mission.stagesResolved.length > 0 && (
                        <div className="border-t border-slate-800/80 bg-slate-900/40">
                          <button
                            onClick={() => toggleExpand(mission.id)}
                            className="w-full px-4 py-2 text-[11px] font-mono-sci text-slate-400 hover:text-cyan-300 flex items-center justify-between transition-colors"
                          >
                            <span className="flex items-center">
                              <Crosshair className="w-3 h-3 mr-1 text-cyan-400" />
                              Tactical Stage Breakdown ({mission.stagesResolved.length} Nodes Resolved)
                            </span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>

                          {isExpanded && (
                            <div className="px-4 pb-3 space-y-2 pt-1 border-t border-slate-800/40 font-mono-sci text-xs">
                              {mission.stagesResolved.map((stage, sIdx) => (
                                <div
                                  key={`stage-${sIdx}`}
                                  className={`p-2.5 rounded-lg border text-[11px] flex items-start justify-between gap-3 ${
                                    stage.passed
                                      ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-200'
                                      : 'bg-rose-950/20 border-rose-800/40 text-rose-200'
                                  }`}
                                >
                                  <div className="space-y-0.5">
                                    <div className="flex items-center space-x-2">
                                      <span className="font-bold text-white">
                                        Stage {stage.stageIndex}: {stage.skill.toUpperCase()}
                                      </span>
                                      <span className="text-slate-400">
                                        • Assigned: <strong className="text-white">{stage.assignedCrewName}</strong>
                                      </span>
                                    </div>
                                    <p className="text-slate-300 font-sans text-[11px]">
                                      {stage.description}
                                    </p>
                                  </div>

                                  <div className="text-right shrink-0">
                                    {stage.passed ? (
                                      <span className="text-emerald-400 flex items-center font-bold">
                                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                                        Rolled {stage.rollResult ?? '—'} (Passed)
                                      </span>
                                    ) : (
                                      <span className="text-rose-400 flex items-center font-bold">
                                        <XCircle className="w-3.5 h-3.5 mr-1" />
                                        Rolled {stage.rollResult ?? '—'} (Failed)
                                      </span>
                                    )}
                                    <span className="text-[10px] text-slate-500 block">
                                      Duration: {stage.durationDays}d
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: RESOURCE USAGE HISTORY */}
        {activeTab === 'resources' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Current Status KPI Summary Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono-sci">
              {/* Fuel Card */}
              <div className="bg-slate-950/80 border border-cyan-800/40 rounded-xl p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] uppercase text-cyan-400 font-bold flex items-center space-x-1.5">
                    <Fuel className="w-3.5 h-3.5" />
                    <span>Fuel Reserve</span>
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                    fuelDelta >= 0 ? 'bg-cyan-950 text-cyan-300' : 'bg-amber-950 text-amber-300'
                  }`}>
                    {fuelDelta >= 0 ? `+${fuelDelta}` : `${fuelDelta}`} vs Day {firstPoint.day}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-display font-bold text-white">{Math.round(currentFuelRaw)} / {fuelMax}</span>
                  <button
                    onClick={() => refuelShip()}
                    disabled={currentFuelRaw >= fuelMax || state.earthInventory.dilithium < 10}
                    className={`px-2 py-1 rounded text-[10px] font-bold transition-colors ${
                      currentFuelRaw < fuelMax && state.earthInventory.dilithium >= 10
                        ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                        : 'bg-slate-900 text-slate-500 border border-slate-800 cursor-not-allowed'
                    }`}
                    title="Synthesize +30 Fuel using 10 Dilithium"
                  >
                    +30 (10 Dilithium)
                  </button>
                </div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-2">
                  <div className="bg-cyan-400 h-full transition-all" style={{ width: `${currentFuelPct}%` }} />
                </div>
              </div>

              {/* Hull Card */}
              <div className="bg-slate-950/80 border border-emerald-800/40 rounded-xl p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] uppercase text-emerald-400 font-bold flex items-center space-x-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    <span>Hull Integrity</span>
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                    hullDelta >= 0 ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'
                  }`}>
                    {hullDelta >= 0 ? `+${hullDelta}` : `${hullDelta}`} vs Day {firstPoint.day}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-display font-bold text-white">{state.ship.hullCurrent} / {state.ship.hullMax}</span>
                  <span className="text-[11px] text-slate-400">
                    Index {currentHullPct}
                  </span>
                </div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-2">
                  <div
                    className={`h-full transition-all ${currentHullPct < 35 ? 'bg-rose-500' : 'bg-emerald-400'}`}
                    style={{ width: `${currentHullPct}%` }}
                  />
                </div>
              </div>

              {/* Morale Card */}
              <div className="bg-slate-950/80 border border-amber-800/40 rounded-xl p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] uppercase text-amber-400 font-bold flex items-center space-x-1.5">
                    <HeartHandshake className="w-3.5 h-3.5" />
                    <span>Crew Morale</span>
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                    moraleDelta >= 0 ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'
                  }`}>
                    {moraleDelta >= 0 ? `+${moraleDelta}` : `${moraleDelta}`} vs Day {firstPoint.day}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-display font-bold text-white">{currentMorale}</span>
                  <span className="text-[11px] text-slate-400">
                    {currentMorale >= 80 ? 'High Spirits' : currentMorale >= 55 ? 'Steady' : currentMorale >= 30 ? 'Strained' : 'Critical'}
                  </span>
                </div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-2">
                  <div className="bg-amber-400 h-full transition-all" style={{ width: `${currentMorale}%` }} />
                </div>
              </div>
            </div>

            {/* Recharts LineChart Container */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 shadow-inner">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-sm font-display font-bold text-white">
                    Voyage Telemetry Trends ({resourceHistory.length} Checkpoints)
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono-sci">
                    Fuel, Hull, and Morale tracked across star jumps, orbital transfers, and missions
                  </p>
                </div>

                {/* Series Visibility Toggles */}
                <div className="flex items-center space-x-2 text-xs font-mono-sci">
                  <button
                    onClick={() => toggleSeries('fuel')}
                    className={`px-2.5 py-1 rounded-lg border flex items-center space-x-1.5 transition-all ${
                      visibleSeries.fuel
                        ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300'
                        : 'bg-slate-900 border-slate-800 text-slate-500 opacity-60'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span>Fuel</span>
                  </button>

                  <button
                    onClick={() => toggleSeries('hull')}
                    className={`px-2.5 py-1 rounded-lg border flex items-center space-x-1.5 transition-all ${
                      visibleSeries.hull
                        ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-500 opacity-60'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>Hull</span>
                  </button>

                  <button
                    onClick={() => toggleSeries('morale')}
                    className={`px-2.5 py-1 rounded-lg border flex items-center space-x-1.5 transition-all ${
                      visibleSeries.morale
                        ? 'bg-amber-950/70 border-amber-500/60 text-amber-300'
                        : 'bg-slate-900 border-slate-800 text-slate-500 opacity-60'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span>Morale</span>
                  </button>
                </div>
              </div>

              <div className="h-64 sm:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={resourceHistory}
                    margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.14)" />
                    <XAxis
                      dataKey="label"
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={{ stroke: '#334155' }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={{ stroke: '#334155' }}
                    />
                    <Tooltip content={<ResourceChartTooltip />} />
                    <ReferenceLine
                      y={25}
                      stroke="rgba(244, 63, 94, 0.45)"
                      strokeDasharray="4 4"
                      label={{ value: 'Critical (25)', fill: '#fb7185', fontSize: 10, position: 'insideTopRight' }}
                    />
                    {visibleSeries.fuel && (
                      <Line
                        type="monotone"
                        dataKey="fuel"
                        name="Fuel"
                        stroke="#22d3ee"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#22d3ee', strokeWidth: 0 }}
                        activeDot={{ r: 5.5, stroke: '#083344', strokeWidth: 2 }}
                      />
                    )}
                    {visibleSeries.hull && (
                      <Line
                        type="monotone"
                        dataKey="hull"
                        name="Hull"
                        stroke="#34d399"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#34d399', strokeWidth: 0 }}
                        activeDot={{ r: 5.5, stroke: '#022c22', strokeWidth: 2 }}
                      />
                    )}
                    {visibleSeries.morale && (
                      <Line
                        type="monotone"
                        dataKey="morale"
                        name="Morale"
                        stroke="#fbbf24"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#fbbf24', strokeWidth: 0 }}
                        activeDot={{ r: 5.5, stroke: '#451a03', strokeWidth: 2 }}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {resourceHistory.length <= 1 && (
                <p className="text-[11px] text-slate-400 font-mono-sci text-center mt-2">
                  Jump to star systems, survey planets, or resolve mission stages to plot live telemetry trends over your 5-year voyage.
                </p>
              )}
            </div>

            {/* Telemetry Checkpoint History Table */}
            <div className="space-y-2">
              <span className="text-xs font-mono-sci uppercase text-slate-400 block">
                Recorded Telemetry Checkpoints ({resourceHistory.length})
              </span>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {[...resourceHistory].reverse().map((pt) => (
                  <div
                    key={pt.id}
                    className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-sci"
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-cyan-400 font-bold border border-slate-800">
                        {pt.label}
                      </span>
                      <span className="text-slate-200 font-sans">{pt.event}</span>
                    </div>

                    <div className="flex items-center space-x-3 text-[11px]">
                      <span className="text-cyan-300">Fuel: <strong>{pt.fuel}</strong></span>
                      <span className="text-emerald-300">Hull: <strong>{pt.hull}</strong></span>
                      <span className="text-amber-300">Morale: <strong>{pt.morale}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: HISTORICAL ENCOUNTERS */}
        {activeTab === 'encounters' && (
          <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-4">
            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-indigo-800/50">
              <span className="text-xs font-mono-sci uppercase text-indigo-300 font-bold block mb-1">
                Historical Sector Encounters & Salvage Telemetry
              </span>
              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                Chronicles of first contact signals with sentient alien civilizations, derelict wrecks salvaged from previous voyages, and high-priority astronomical discoveries.
              </p>
            </div>

            {/* Alien Civilizations Encounter Dossiers */}
            <div className="space-y-3">
              <span className="text-xs font-mono-sci uppercase text-slate-400 block">
                Civilization Diplomatic Records
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {state.civilizations.map((civ) => (
                  <div key={civ.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold text-white text-sm">
                        {civ.name}
                      </span>
                      <span className="text-[10px] font-mono-sci px-1.5 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-800">
                        {civ.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-sans leading-relaxed line-clamp-3">
                      {civ.description}
                    </p>
                    <div className="text-[10px] font-mono-sci text-slate-400 pt-1 border-t border-slate-800/60">
                      <span>Standing: </span>
                      <strong className="text-cyan-400">{civ.relationship}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Derelict Shipwrecks Salvaged */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-mono-sci uppercase text-slate-400 block">
                Derelict Shipwreck Salvages from Past Expeditions
              </span>

              <div className="space-y-2.5">
                {state.pastJourneys.map((pj) => (
                  <div
                    key={pj.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2">
                        <Wrench className="w-3.5 h-3.5 text-amber-400" />
                        <span className="font-display font-bold text-white text-sm">
                          {pj.shipName}
                        </span>
                        <span className={`text-[10px] font-mono-sci uppercase px-1.5 py-0.2 rounded border ${
                          pj.outcome === 'returned' ? 'text-emerald-300 border-emerald-800' : 'text-amber-300 border-amber-800'
                        }`}>
                          {pj.outcome}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-sans">
                        {pj.lootDescription}
                      </p>
                    </div>

                    <span className="text-xs font-mono-sci font-bold text-slate-400">
                      {pj.yearsSurvived} Years Logged
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DAILY JOURNAL FEED */}
        {activeTab === 'daily' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Filters */}
            <div className="p-3 sm:px-5 border-b border-slate-800 bg-slate-950/40 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
                {['All', 'Voyage', 'Mission', 'Diplomacy', 'Salvage'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => { soundManager.playClick(); setDailyFilterCategory(cat); }}
                    className={`px-3 py-1 text-xs rounded font-medium font-mono-sci transition-colors ${
                      dailyFilterCategory === cat
                        ? 'bg-cyan-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Search daily entries..."
                  value={dailySearchQuery}
                  onChange={(e) => setDailySearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 font-mono-sci focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Entries List */}
            <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-3">
              {filteredDailyLogs.length === 0 ? (
                <div className="text-center py-12 text-slate-500 font-mono-sci text-xs">
                  No journal logs match the specified search parameters.
                </div>
              ) : (
                filteredDailyLogs.map(entry => (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono-sci uppercase px-2 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-800">
                          {entry.category}
                        </span>
                        <h3 className="font-display font-bold text-white text-sm">
                          {entry.title}
                        </h3>
                      </div>

                      <div className="flex items-center space-x-3 text-[11px] font-mono-sci text-slate-400">
                        <span className="flex items-center text-slate-300">
                          <Clock className="w-3 h-3 mr-1 text-cyan-400" />
                          Day {entry.day}
                        </span>
                        <span className="flex items-center">
                          <MapPin className="w-3 h-3 mr-1 text-slate-500" />
                          {entry.location}
                        </span>
                        {entry.success !== undefined && (
                          entry.success ? (
                            <span className="text-emerald-400 flex items-center font-bold"><CheckCircle2 className="w-3 h-3 mr-1" /> Success</span>
                          ) : (
                            <span className="text-rose-400 flex items-center font-bold"><XCircle className="w-3 h-3 mr-1" /> Incident</span>
                          )
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      {entry.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
