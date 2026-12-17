import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { MissionStep, MissionStepResult, MissionStepTacticalFeedback } from '../types/game';
import { 
  Crosshair, 
  Dice5, 
  AlertOctagon, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Award, 
  ShieldAlert,
  X,
  Radio,
  Globe2
} from 'lucide-react';
import { soundManager } from '../utils/sound';
import { getMissionReadinessModifier, getStressTier } from '../utils/morale';
import {
  calculateCrewSkillTraitBonus,
  calculateMissionOutcomePassives,
  getCrewSpecialtyTraits,
  getStepDurationAfterTraits,
  isCrewFatigueImmune
} from '../utils/crewTraits';
import {
  CrewPortrait2D,
  MissionStepArt2D,
  LowerDecksImage,
  LOWER_DECKS_IMAGES
} from './LowerDecksArt';
import { computeLiveTacticalSnapshot } from '../utils/tacticalCombat';
import { CombatImpactBurst, TacticalCombatOverlay } from './TacticalCombatOverlay';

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

  const livingCrew = state.crew.filter(c => !c.isDead);

  // Selected away team (up to 4 living crew members)
  const [selectedAwayIds, setSelectedAwayIds] = useState<string[]>(() => {
    const valid = state.activeAwayTeamIds.filter(id => livingCrew.some(c => c.id === id));
    return valid.length > 0 ? valid.slice(0, 4) : livingCrew.slice(0, 4).map(c => c.id);
  });
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [assignedCrewId, setAssignedCrewId] = useState<string | null>(null);
  const [lastStepResult, setLastStepResult] = useState<MissionStepResult | null>(null);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [tacticalExchanges, setTacticalExchanges] = useState<MissionStepTacticalFeedback[]>([]);
  const [latestBurst, setLatestBurst] = useState<CombatImpactBurst | null>(null);
  const burstTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setTacticalExchanges([]);
    setLatestBurst(null);
  }, [mission.id]);

  useEffect(() => {
    return () => {
      if (burstTimeoutRef.current !== null) {
        window.clearTimeout(burstTimeoutRef.current);
      }
    };
  }, []);

  const validSelectedLiving = livingCrew.filter(c => selectedAwayIds.includes(c.id));
  const awayTeamMembers =
    validSelectedLiving.length > 0 ? validSelectedLiving : livingCrew.slice(0, 4);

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
      if (res.tactical) {
        const feedback = res.tactical;
        setTacticalExchanges((prev) => [...prev, feedback]);
        setLatestBurst({
          id: `burst-${Date.now()}`,
          feedback,
          success: res.success
        });
        if (burstTimeoutRef.current !== null) {
          window.clearTimeout(burstTimeoutRef.current);
        }
        burstTimeoutRef.current = window.setTimeout(() => {
          setLatestBurst(null);
          burstTimeoutRef.current = null;
        }, 2300);
      }
      setIsRolling(false);
      setSelectedStepId(null);
      setAssignedCrewId(null);
    }, 600);
  };

  const getDifficultyTierLabel = (targetDifficulty: number) => {
    if (targetDifficulty < 35) return 'Routine';
    if (targetDifficulty < 55) return 'Standard';
    if (targetDifficulty < 70) return 'Demanding';
    return 'Severe';
  };

  const teamPassives = calculateMissionOutcomePassives(awayTeamMembers);

  const stressPct = Math.max(0, Math.min(100, Math.round(state.ship.stress ?? 10)));
  const moralePct = Math.max(0, Math.min(100, Math.round(state.ship.morale ?? 88)));
  const stressTier = getStressTier(stressPct);
  const readiness = getMissionReadinessModifier(moralePct, stressPct);

  const tacticalSnapshot = computeLiveTacticalSnapshot(mission, tacticalExchanges);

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

      {/* Main Flow: Tactical Overlay, Diagram & Away Team Assignment */}
      <div className="max-w-6xl mx-auto w-full my-4 flex-1 flex flex-col justify-center">
        {/* Real-time Tactical Combat Feedback Overlay */}
        <TacticalCombatOverlay
          shipName={state.ship.name}
          hullCurrent={state.ship.hullCurrent}
          hullMax={state.ship.hullMax}
          snapshot={tacticalSnapshot}
          isEngaging={isRolling}
          latestBurst={latestBurst}
        />

        {/* 2D Away Team Scene Banner */}
        <div className="relative rounded-2xl overflow-hidden cel-frame bg-slate-900 mb-5 h-36 sm:h-44">
          <LowerDecksImage
            src={LOWER_DECKS_IMAGES.awayMission}
            alt="2D animated illustration of away team investigating an alien monolith"
            fallbackType="away"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/55 to-transparent pointer-events-none" />
          <div className="absolute inset-y-0 left-0 p-4 sm:p-5 flex flex-col justify-between max-w-xl">
            <span className="inline-flex w-fit items-center px-2 py-0.5 rounded bg-amber-500/90 text-slate-950 font-mono-sci text-[10px] font-bold uppercase tracking-wider">
              Away Team Surface Log
            </span>
            <div>
              <p className="text-xs sm:text-sm text-slate-100 font-sans line-clamp-2 drop-shadow">
                {mission.synopsis}
              </p>
              <span className="text-[10px] font-mono-sci text-cyan-300 mt-1 block">
                Active Specialists: {awayTeamMembers.map(m => m.name.split(' ')[0]).join(' • ')}
                {teamPassives.rewardYieldBonusPct > 0 && ' · Salvage Yield Boost'}
                {teamPassives.xpBonusPct > 0 && ' · XP Mastery Boost'}
                {teamPassives.teamAuraSkillBonus > 0 && ' · Squad Aura Active'}
              </span>
            </div>
          </div>
        </div>

        {/* MIA Vessel & Crew Discovery Banner */}
        {mission.miaEncounter && (
          <div className="mb-5 bg-amber-950/35 border border-amber-500/60 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
            <div className="space-y-1">
              <div className="flex items-center space-x-2 text-amber-300 font-mono-sci text-[11px] font-bold uppercase">
                <Radio className="w-4 h-4 text-amber-400" />
                <span>MIA Signal Located • Survivors Assisting Away Team</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-[10px]">
                  Tactical Signal Link Active
                </span>
              </div>
              <h3 className="text-base font-display font-bold text-white">
                {mission.miaEncounter.shipName} ({mission.miaEncounter.shipClass} {mission.miaEncounter.shipType})
              </h3>
              <p className="text-xs text-slate-300 font-sans">
                Lost near {mission.miaEncounter.systemLostName} on Day {mission.miaEncounter.dayLost}. Surviving officers have linked tactical comms with your away team and will share salvage upon completion.
              </p>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              {mission.miaEncounter.crew.slice(0, 4).map(survivor => (
                <div
                  key={survivor.id}
                  className="flex flex-col items-center bg-slate-950/80 border border-amber-700/50 rounded-lg p-1.5 w-16"
                  title={`${survivor.name} (${survivor.role})`}
                >
                  <div className="w-9 h-9 rounded cel-frame overflow-hidden bg-slate-800 mb-1">
                    <CrewPortrait2D
                      member={survivor}
                      className="w-full h-full"
                    />
                  </div>
                  <span className="text-[9px] font-mono-sci text-amber-200 truncate w-full text-center">
                    {survivor.name.split(' ')[0]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Civilization Involvement Crossover Banner */}
        {mission.civilizationInvolvement && (() => {
          const civ = mission.civilizationInvolvement;
          const isLightTone = civ.tone === 'funny' || civ.tone === 'entertaining';
          return (
            <div
              className={`mb-5 rounded-2xl p-4 border shadow-lg ${
                isLightTone
                  ? 'bg-amber-950/30 border-amber-500/50'
                  : civ.tone === 'intense'
                  ? 'bg-rose-950/30 border-rose-500/50'
                  : 'bg-cyan-950/30 border-cyan-500/50'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-sci font-bold uppercase text-cyan-300">
                  <Globe2 className="w-3.5 h-3.5" />
                  {civ.civilizationName} · {civ.relationship}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono-sci font-bold uppercase border ${
                    civ.tone === 'funny'
                      ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                      : civ.tone === 'entertaining'
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                      : civ.tone === 'intense'
                      ? 'bg-rose-500/20 border-rose-400/60 text-rose-300'
                      : 'bg-cyan-500/20 border-cyan-400/60 text-cyan-300'
                  }`}
                >
                  {civ.tone === 'funny'
                    ? 'Comedic Incident'
                    : civ.tone === 'entertaining'
                    ? 'Curious Encounter'
                    : civ.tone === 'intense'
                    ? 'Intense Standoff'
                    : 'Dramatic Dispatch'}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-display font-bold text-white mb-0.5">
                {civ.headline}
              </h3>
              <p className="text-xs text-slate-300 font-sans">
                {civ.narrative}
              </p>
            </div>
          );
        })()}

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
                                Tier: {getDifficultyTierLabel(node.targetDifficulty)}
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

                  <div className="mb-3 rounded-xl overflow-hidden cel-frame bg-slate-950">
                    <MissionStepArt2D imageType={activeStep.imageType} className="w-full h-24" />
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed mb-4 font-sans">
                    {activeStep.description}
                  </p>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono-sci space-y-1.5 mb-4">
                    <div className="flex justify-between text-slate-400">
                      <span>Primary Skill Required:</span>
                      <span className="text-cyan-300 font-bold uppercase">{activeStep.skillToCheck}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Challenge Tier:</span>
                      <span className="text-white font-bold">{getDifficultyTierLabel(activeStep.targetDifficulty)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Operational Duration:</span>
                      <span className="text-amber-400 font-bold">{activeStep.durationDays} Solar Days</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs font-mono-sci text-slate-400">
                    <span className="text-[10px] uppercase text-emerald-400 block font-semibold">Success Rewards:</span>
                    <p className="text-slate-300 text-[11px] font-sans">{activeStep.rewardDescription}</p>
                    <p className="text-[10px] text-rose-300/90 font-mono-sci pt-1 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3 text-rose-400 shrink-0" />
                      <span>High Risk: Critical failure (roll 88+) risks hull breach and officer KIA fatality.</span>
                    </p>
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
                      <span className="text-[10px] text-slate-300">(Rolled {lastStepResult.roll})</span>
                    </div>
                    {lastStepResult.crewDiedName && (
                      <div className="mb-1.5 px-2 py-1 rounded bg-rose-950 border border-rose-500 text-rose-100 font-bold text-[11px] flex items-center space-x-1.5">
                        <AlertOctagon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>CASUALTY: {lastStepResult.crewDiedName} was Killed in Action!</span>
                      </div>
                    )}
                    {lastStepResult.tactical && (
                      <div className="flex flex-wrap gap-1.5 mb-1.5 text-[10px]">
                        {lastStepResult.tactical.damageDealt > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-700/60 text-cyan-200 font-bold">
                            -{lastStepResult.tactical.damageDealt} Target DMG
                          </span>
                        )}
                        {lastStepResult.tactical.hullDamageTaken > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-950 border border-rose-700/60 text-rose-200 font-bold">
                            -{lastStepResult.tactical.hullDamageTaken} Hull Taken
                          </span>
                        )}
                        <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300 font-semibold">
                          {lastStepResult.tactical.statusEffectApplied}
                        </span>
                      </div>
                    )}
                    <p className="text-[11px] font-sans">{lastStepResult.text}</p>
                  </div>
                )}
              </div>

              {/* Right Column: Away Team Assignment (Pick 1 Specialist) */}
              <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800 mb-3">
                    <div>
                      <span className="text-xs font-mono-sci uppercase text-slate-400 block">
                        Select Away Team Specialist ({awayTeamMembers.length}/4 Selected)
                      </span>
                      <span className="text-[10px] font-mono-sci text-cyan-400">
                        Rule: Consecutive actions cause Fatigue Penalty; mission stress affects readiness.
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-[10px] font-mono-sci">
                      <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300 tabular-nums">
                        Morale {moralePct} • <span className={stressTier.textClass}>Stress {stressPct}</span>
                      </span>
                      <span className={`px-2 py-0.5 rounded border font-bold ${
                        readiness.tone === 'positive'
                          ? 'bg-emerald-950/60 border-emerald-600/50 text-emerald-300'
                          : readiness.tone === 'critical'
                          ? 'bg-rose-950/60 border-rose-600/50 text-rose-300'
                          : readiness.tone === 'warning'
                          ? 'bg-amber-950/60 border-amber-600/50 text-amber-300'
                          : 'bg-slate-950 border-slate-700 text-cyan-300'
                      }`}>
                        {readiness.label}
                      </span>
                    </div>
                  </div>

                  {/* Specialist Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                    {awayTeamMembers.map((member) => {
                      const isAssigned = assignedCrewId === member.id;
                      const hasLeader = isCrewFatigueImmune(member);
                      const isFatigued = !hasLeader && member.fatiguedSteps > 0;
                      const traitCalc = calculateCrewSkillTraitBonus(member, activeStep.skillToCheck, awayTeamMembers);
                      const adjustedDays = getStepDurationAfterTraits(activeStep.durationDays, member);
                      const primaryTrait = getCrewSpecialtyTraits(member)[0];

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
                            <div className="w-11 h-11 rounded-lg cel-frame bg-slate-800 overflow-hidden shrink-0">
                              <CrewPortrait2D member={member} className="w-full h-full" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="text-xs font-bold text-white truncate font-display">
                                {member.name}
                              </h4>
                              <span className="text-[10px] text-cyan-400 font-mono-sci block">
                                {member.role} · Base {member.stats[activeStep.skillToCheck]}
                                {adjustedDays < activeStep.durationDays && ` · ${adjustedDays}d`}
                              </span>
                            </div>
                          </div>

                          {/* Base Skill & Trait Synergy */}
                          <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs font-mono-sci">
                            <span className="text-slate-400 text-[10px]">
                              Base {activeStep.skillToCheck.toUpperCase()}{traitCalc.totalBonus > 0 ? ' · Trait Synergy' : ''}:
                            </span>
                            <span className="text-emerald-400 font-bold tabular-nums">{member.stats[activeStep.skillToCheck]}</span>
                          </div>

                          {primaryTrait && (
                            <span className="text-[9px] text-amber-300/90 font-mono-sci block mt-1 truncate" title={primaryTrait.bonusDescription}>
                              ★ {primaryTrait.name}: {primaryTrait.bonusDescription}
                            </span>
                          )}

                          {isFatigued && (
                            <span className="text-[9px] text-amber-400 font-mono-sci flex items-center mt-1">
                              <AlertOctagon className="w-3 h-3 mr-1" />
                              {member.fatiguedSteps >= 2 ? 'Severe Fatigue Penalty' : 'Mild Fatigue Penalty'}
                            </span>
                          )}

                          {hasLeader && (
                            <span className="text-[9px] text-cyan-300 font-mono-sci flex items-center mt-1">
                              <Sparkles className="w-3 h-3 mr-1" />
                              Fatigue-Immune Cadence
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
