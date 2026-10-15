import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { MissionStep, CrewMember, CrewStats } from '../types/game';
import { 
  Crosshair, 
  Users, 
  Dice5, 
  ShieldCheck, 
  AlertOctagon, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Clock, 
  Award, 
  ShieldAlert,
  HelpCircle,
  X
} from 'lucide-react';
import { soundManager } from '../utils/sound';

export const MissionRunner: React.FC = () => {
  const { 
    state, 
    setAwayTeam, 
    executeMissionStep, 
    completeActiveMission, 
    abandonActiveMission 
  } = useGame();

  const mission = state.activeMission;
  if (!mission) return null;

  // Selected away team (up to 4 crew members)
  const [selectedAwayIds, setSelectedAwayIds] = useState<string[]>(
    state.activeAwayTeamIds.length === 4 
      ? state.activeAwayTeamIds 
      : state.crew.slice(0, 4).map(c => c.id)
  );
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [assignedCrewId, setAssignedCrewId] = useState<string | null>(null);
  const [lastStepResult, setLastStepResult] = useState<{
    success: boolean;
    roll: number;
    effectiveSkill: number;
    text: string;
  } | null>(null);
  const [isRolling, setIsRolling] = useState<boolean>(false);

  const awayTeamMembers = state.crew.filter(c => selectedAwayIds.includes(c.id));

  // Determine current active column
  // Find first column that has no completed step
  let activeColumnIndex = 0;
  for (let c = 0; c < mission.columns.length; c++) {
    const col = mission.columns[c];
    const hasFinished = col.nodes.some(n => n.status === 'passed' || n.status === 'failed');
    if (!hasFinished) {
      activeColumnIndex = c;
      break;
    }
    if (c === mission.columns.length - 1) {
      activeColumnIndex = mission.columns.length; // all done
    }
  }

  const isMissionFinished = activeColumnIndex >= mission.columns.length;

  const currentColumn = !isMissionFinished ? mission.columns[activeColumnIndex] : null;

  // Active step chosen in current column (or default to first node)
  const activeStep: MissionStep | null = 
    currentColumn 
      ? (currentColumn.nodes.find(n => n.id === selectedStepId) || currentColumn.nodes[0]) 
      : null;

  const handleToggleAwayMember = (crewId: string) => {
    soundManager.playClick();
    if (selectedAwayIds.includes(crewId)) {
      if (selectedAwayIds.length <= 1) return;
      const updated = selectedAwayIds.filter(id => id !== crewId);
      setSelectedAwayIds(updated);
      setAwayTeam(updated);
    } else {
      if (selectedAwayIds.length >= 4) return;
      const updated = [...selectedAwayIds, crewId];
      setSelectedAwayIds(updated);
      setAwayTeam(updated);
    }
  };

  const handleRollCheck = () => {
    if (!activeStep || !assignedCrewId) return;
    setIsRolling(true);

    setTimeout(() => {
      const res = executeMissionStep(activeStep.id, assignedCrewId);
      setLastStepResult(res);
      setIsRolling(false);
      setSelectedStepId(null);
      setAssignedCrewId(null);
    }, 600);
  };

  const calculateCrewChance = (crew: CrewMember, skillName: keyof CrewStats) => {
    const baseStat = crew.stats[skillName];
    let traitBonus = 0;
    if (crew.traits.some(t => t.includes('Resourceful'))) traitBonus += 2;
    if (crew.traits.some(t => t.includes('Strategist'))) traitBonus += 2;
    if (crew.traits.some(t => t.includes('Charismatic')) && skillName === 'diplomacy') traitBonus += 3;
    if (crew.traits.some(t => t.includes('Militarist')) && skillName === 'security') traitBonus += 3;
    if (crew.traits.some(t => t.includes('Decoder')) && (skillName === 'science' || skillName === 'engineering')) traitBonus += 3;
    if (crew.traits.some(t => t.includes('Leader')) && skillName === 'diplomacy') traitBonus += 2;

    let shipBonus = 0;
    if (state.ship.type === 'Science' && (skillName === 'science' || skillName === 'engineering')) shipBonus += 6;
    if (state.ship.type === 'Military' && skillName === 'security') shipBonus += 6;
    if (state.ship.type === 'Diplomacy' && skillName === 'diplomacy') shipBonus += 6;

    const hasLeaderTrait = crew.traits.some(t => t.includes('Leader'));
    let fatiguePenalty = 0;
    if (!hasLeaderTrait) {
      if (crew.fatiguedSteps >= 2) fatiguePenalty = 20;
      else if (crew.fatiguedSteps === 1) fatiguePenalty = 8;
    }

    return Math.min(95, Math.max(5, baseStat + traitBonus + shipBonus - fatiguePenalty));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col justify-between overflow-y-auto p-4 sm:p-6 text-slate-100">
      {/* Top Bar / Mission Header */}
      <div className="max-w-6xl mx-auto w-full flex items-center justify-between pb-4 border-b border-cyan-500/20">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono-sci uppercase px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/60">
              {mission.type} • {mission.difficulty}
            </span>
            <span className="text-xs font-mono-sci text-slate-400">
              Away Team Operational Deployment
            </span>
          </div>
          <h1 className="text-2xl font-display font-bold text-white tracking-wide mt-1">
            {mission.title}
          </h1>
        </div>

        <button
          onClick={abandonActiveMission}
          className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
          title="Abort Operation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Flow: Diagram & Away Team Assignment */}
      <div className="max-w-6xl mx-auto w-full my-6 flex-1 flex flex-col justify-center">
        {/* Step Flow Diagram */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 mb-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
            <span className="text-xs font-mono-sci uppercase text-slate-400">
              Mission Flow Architecture: {mission.difficulty} Diagram ({mission.columns.length} Stages)
            </span>
            <span className="text-xs font-mono-sci text-cyan-400 font-semibold">
              Stage {Math.min(activeColumnIndex + 1, mission.columns.length)} of {mission.columns.length}
            </span>
          </div>

          {/* Columns Diagram Grid */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 overflow-x-auto py-2">
            {/* Start Node */}
            <div className="px-3 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-center min-w-[80px]">
              <span className="text-[10px] font-mono-sci text-slate-400 block">ORIGIN</span>
              <span className="text-xs font-bold font-display text-white">Orbit</span>
            </div>

            <ArrowRight className="w-4 h-4 text-slate-600 hidden md:block shrink-0" />

            {/* Stage Columns */}
            {mission.columns.map((col, cIdx) => {
              const isCurrentCol = cIdx === activeColumnIndex;
              const isPastCol = cIdx < activeColumnIndex;

              return (
                <React.Fragment key={col.index}>
                  <div className="flex flex-col space-y-2 min-w-[170px]">
                    <span className="text-[10px] font-mono-sci uppercase text-slate-500 text-center">
                      Stage {cIdx + 1} {col.nodes.length > 1 ? `(Choose 1 of ${col.nodes.length})` : ''}
                    </span>

                    {col.nodes.map(node => {
                      const isSelectedNode = activeStep?.id === node.id;
                      const isPassed = node.status === 'passed';
                      const isFailed = node.status === 'failed';

                      return (
                        <div
                          key={node.id}
                          onClick={() => {
                            if (isCurrentCol) {
                              soundManager.playClick();
                              setSelectedStepId(node.id);
                            }
                          }}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            isPassed
                              ? 'bg-emerald-950/40 border-emerald-500/80 text-emerald-300'
                              : isFailed
                              ? 'bg-rose-950/40 border-rose-500/80 text-rose-300'
                              : isCurrentCol && isSelectedNode
                              ? 'bg-cyan-950/50 border-cyan-400 ring-2 ring-cyan-500/40 shadow-lg cursor-pointer'
                              : isCurrentCol
                              ? 'bg-slate-900 border-slate-700 hover:border-cyan-500/50 cursor-pointer'
                              : 'bg-slate-950/40 border-slate-800/60 opacity-50'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-mono-sci mb-1">
                            <span className="uppercase font-bold text-white">
                              {node.skillToCheck} Check
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {node.durationDays}d
                            </span>
                          </div>

                          <p className="text-xs text-slate-300 line-clamp-2 mb-2 font-sans">
                            {node.description}
                          </p>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-[10px] font-mono-sci">
                            {isPassed ? (
                              <span className="text-emerald-400 flex items-center font-bold">
                                <CheckCircle2 className="w-3 h-3 mr-1" /> Passed (Rolled {node.rollResult})
                              </span>
                            ) : isFailed ? (
                              <span className="text-rose-400 flex items-center font-bold">
                                <XCircle className="w-3 h-3 mr-1" /> Failed (Rolled {node.rollResult})
                              </span>
                            ) : (
                              <span className="text-cyan-400 font-semibold">
                                Target: {node.targetDifficulty}%
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {cIdx < mission.columns.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-slate-600 hidden md:block shrink-0" />
                  )}
                </React.Fragment>
              );
            })}

            <ArrowRight className="w-4 h-4 text-slate-600 hidden md:block shrink-0" />

            {/* Final Target Node */}
            <div className={`px-3 py-2 rounded-lg border text-center min-w-[80px] ${
              isMissionFinished 
                ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300' 
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}>
              <span className="text-[10px] font-mono-sci text-slate-400 block">TARGET</span>
              <span className="text-xs font-bold font-display text-white">Final</span>
            </div>
          </div>
        </div>

        {/* If Mission Completed */}
        {isMissionFinished ? (
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-cyan-500/40 rounded-2xl p-6 text-center max-w-xl mx-auto shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3">
              <Award className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-display font-bold text-white mb-2">
              Mission Completed
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6 font-sans">
              All tactical nodes have been resolved. The away team has returned to the shuttle bay with collected research data, artifacts, and resources.
            </p>

            <button
              onClick={completeActiveMission}
              className="py-3 px-8 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-display font-bold text-sm shadow-lg shadow-cyan-500/25 transition-all"
            >
              Collect Rewards & Log to Journal
            </button>
          </div>
        ) : (
          /* Active Step Assignment & Roll Section */
          activeStep && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Active Step Details */}
              <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 text-[10px] font-mono-sci uppercase text-cyan-400 mb-2">
                    <Crosshair className="w-3 h-3" />
                    <span>Executing Stage {activeColumnIndex + 1}</span>
                  </div>

                  <h3 className="text-lg font-display font-bold text-white mb-2">
                    {activeStep.skillToCheck.toUpperCase()} Challenge
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed mb-4 font-sans">
                    {activeStep.description}
                  </p>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono-sci space-y-1.5 mb-4">
                    <div className="flex justify-between text-slate-400">
                      <span>Primary Skill Required:</span>
                      <span className="text-cyan-300 font-bold uppercase">{activeStep.skillToCheck}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Target Difficulty Check:</span>
                      <span className="text-white font-bold">{activeStep.targetDifficulty}%</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Operational Duration:</span>
                      <span className="text-amber-400 font-bold">{activeStep.durationDays} Solar Days</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs font-mono-sci text-slate-400">
                    <span className="text-[10px] uppercase text-emerald-400 block font-semibold">Success Rewards:</span>
                    <p className="text-slate-300 text-[11px] font-sans">{activeStep.rewardDescription}</p>
                  </div>
                </div>

                {lastStepResult && (
                  <div className={`mt-4 p-3 rounded-lg border text-xs font-mono-sci ${
                    lastStepResult.success 
                      ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200' 
                      : 'bg-rose-950/60 border-rose-500/60 text-rose-200'
                  }`}>
                    <div className="font-bold flex items-center space-x-1.5 mb-1">
                      {lastStepResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
                      <span>{lastStepResult.success ? 'Success!' : 'Challenge Failed!'}</span>
                      <span className="text-[10px] text-slate-300">(Rolled {lastStepResult.roll} vs {lastStepResult.effectiveSkill}%)</span>
                    </div>
                    <p className="text-[11px] font-sans">{lastStepResult.text}</p>
                  </div>
                )}
              </div>

              {/* Right Column: Away Team Assignment (Pick 1 Specialist) */}
              <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                    <span className="text-xs font-mono-sci uppercase text-slate-400">
                      Select Away Team Specialist ({awayTeamMembers.length}/4 Selected)
                    </span>
                    <span className="text-[10px] font-mono-sci text-cyan-400">
                      Rule: Consecutive actions cause Fatigue Penalty!
                    </span>
                  </div>

                  {/* Specialist Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                    {awayTeamMembers.map((member) => {
                      const isAssigned = assignedCrewId === member.id;
                      const chance = calculateCrewChance(member, activeStep.skillToCheck);
                      const hasLeader = member.traits.some(t => t.includes('Leader'));
                      const isFatigued = !hasLeader && member.fatiguedSteps > 0;

                      return (
                        <div
                          key={member.id}
                          onClick={() => {
                            soundManager.playClick();
                            setAssignedCrewId(member.id);
                          }}
                          className={`p-3 rounded-xl border cursor-pointer transition-all ${
                            isAssigned
                              ? 'bg-cyan-950/50 border-cyan-400 ring-2 ring-cyan-500/50 shadow'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5 mb-2">
                            <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-display font-bold text-cyan-300 text-xs">
                              {member.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="text-xs font-bold text-white truncate font-display">
                                {member.name}
                              </h4>
                              <span className="text-[10px] text-cyan-400 font-mono-sci block">
                                {member.role} • Base {member.stats[activeStep.skillToCheck]}
                              </span>
                            </div>
                          </div>

                          {/* Calculated Chance & Fatigue Flag */}
                          <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs font-mono-sci">
                            <span className="text-slate-400 text-[10px]">Effective:</span>
                            <span className="text-emerald-400 font-bold">{chance}%</span>
                          </div>

                          {isFatigued && (
                            <span className="text-[9px] text-amber-400 font-mono-sci flex items-center mt-1">
                              <AlertOctagon className="w-3 h-3 mr-1" />
                              Fatigue Penalty (-{member.fatiguedSteps >= 2 ? '20%' : '8%'})
                            </span>
                          )}

                          {hasLeader && (
                            <span className="text-[9px] text-cyan-300 font-mono-sci flex items-center mt-1">
                              <Sparkles className="w-3 h-3 mr-1" />
                              Leader (Immune to Fatigue)
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Roll Execution Action */}
                <button
                  disabled={!assignedCrewId || isRolling}
                  onClick={handleRollCheck}
                  className={`w-full py-3.5 px-4 rounded-xl font-display font-bold tracking-wide flex items-center justify-center space-x-2 shadow-lg transition-all ${
                    assignedCrewId && !isRolling
                      ? 'bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-cyan-600/30 transform hover:-translate-y-0.5'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Dice5 className={`w-5 h-5 ${isRolling ? 'animate-spin' : ''}`} />
                  <span>
                    {isRolling 
                      ? 'Simulating Tactical Roll (d100)...' 
                      : assignedCrewId 
                      ? 'Execute Skill Check' 
                      : 'Assign a Crew Specialist Above'}
                  </span>
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};
