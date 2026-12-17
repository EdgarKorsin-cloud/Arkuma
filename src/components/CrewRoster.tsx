import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';
import { CrewMember } from '../types/game';
import { 
  Users, 
  Sparkles, 
  Shield, 
  BookOpen, 
  Cpu, 
  Heart, 
  Compass, 
  Upload, 
  AlertTriangle,
  HeartHandshake,
  Activity,
  Utensils,
  Award,
  FileText,
  Wand2,
  Loader2
} from 'lucide-react';
import { soundManager } from '../utils/sound';
import { CrewPortrait2D } from './LowerDecksArt';
import { INITIAL_FOOD_RATIONS, getStressTier, getMissionReadinessModifier } from '../utils/morale';
import {
  calculateMissionOutcomePassives,
  formatFantasyCredits,
  getCrewBiography,
  getCrewBudgetCost,
  getCrewSpecialtyTraits,
  isCrewFatigueImmune
} from '../utils/crewTraits';

export const CrewRoster: React.FC = () => {
  const { state, updateCustomCrewAvatar, updateCrewBiography } = useGame();
  const [selectedCrewId, setSelectedCrewId] = useState<string>(state.crew[0]?.id || '');
  const [generatingIds, setGeneratingIds] = useState<Record<string, boolean>>({});
  const [isGeneratingAll, setIsGeneratingAll] = useState<boolean>(false);
  const [bioErrors, setBioErrors] = useState<Record<string, string>>({});
  const [generatedBadges, setGeneratedBadges] = useState<Record<string, boolean>>({});

  const activeCrew = state.crew.find(c => c.id === selectedCrewId) || state.crew[0];
  const livingCrew = state.crew.filter(c => !c.isDead);
  const deadCrewCount = state.crew.length - livingCrew.length;
  const moralePct = Math.max(0, Math.min(100, Math.round(state.ship.morale ?? 88)));
  const stressPct = Math.max(0, Math.min(100, Math.round(state.ship.stress ?? 10)));
  const stressTier = getStressTier(stressPct);
  const readiness = getMissionReadinessModifier(moralePct, stressPct);
  const foodRations = state.earthInventory.food ?? INITIAL_FOOD_RATIONS;

  const awayTeamIds =
    state.activeAwayTeamIds && state.activeAwayTeamIds.length > 0
      ? state.activeAwayTeamIds
      : livingCrew.slice(0, 4).map(c => c.id);
  const activeAwayMembers = livingCrew.filter(c => awayTeamIds.includes(c.id));
  const squadPassives = calculateMissionOutcomePassives(
    activeAwayMembers.length > 0 ? activeAwayMembers : livingCrew
  );

  const handleAvatarUpload = (crewId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          updateCustomCrewAvatar(crewId, reader.result as string);
          soundManager.playSuccess();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const currentSystemName =
    state.systems.find(s => s.id === state.currentSystemId)?.name || 'Sol Sector';

  const requestBackstoryForMember = async (member: CrewMember): Promise<boolean> => {
    setGeneratingIds(prev => ({ ...prev, [member.id]: true }));
    setBioErrors(prev => {
      const next = { ...prev };
      delete next[member.id];
      return next;
    });

    try {
      const memberTraits = getCrewSpecialtyTraits(member).map(t => ({
        name: t.name,
        summary: t.summary
      }));

      const response = await fetch('/api/crew/backstory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crewMember: {
            id: member.id,
            name: member.name,
            role: member.role,
            background: member.background,
            biography: getCrewBiography(member),
            traits: member.traits,
            specialtyTraits: memberTraits,
            equipment: member.equipment,
            stats: member.stats,
            level: member.level,
            isDead: Boolean(member.isDead),
            deathCause: member.deathCause
          },
          journeyContext: {
            shipName: state.ship.name,
            shipType: state.ship.type,
            shipClass: state.ship.shipClass,
            currentDay: state.currentDay,
            currentSystemName,
            activeQuadrant: state.activeQuadrant || 'alpha'
          }
        })
      });

      const payload = (await response.json().catch(() => ({}))) as {
        backstory?: string;
        error?: string;
      };

      if (!response.ok || !payload.backstory) {
        throw new Error(payload.error || 'Could not generate officer backstory.');
      }

      updateCrewBiography(member.id, payload.backstory);
      setGeneratedBadges(prev => ({ ...prev, [member.id]: true }));
      soundManager.playSuccess();
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach backstory generator.';
      setBioErrors(prev => ({ ...prev, [member.id]: message }));
      soundManager.playFailure();
      return false;
    } finally {
      setGeneratingIds(prev => ({ ...prev, [member.id]: false }));
    }
  };

  const handleGenerateBackstory = (member: CrewMember) => {
    if (generatingIds[member.id] || isGeneratingAll) return;
    soundManager.playClick();
    setSelectedCrewId(member.id);
    void requestBackstoryForMember(member);
  };

  const handleGenerateAllBackstories = async () => {
    if (isGeneratingAll || state.crew.length === 0) return;
    soundManager.playClick();
    setIsGeneratingAll(true);
    try {
      for (const member of state.crew) {
        setSelectedCrewId(member.id);
        const ok = await requestBackstoryForMember(member);
        if (!ok) {
          break;
        }
      }
    } finally {
      setIsGeneratingAll(false);
    }
  };

  const vacantSlots = Math.max(0, state.maxCrewSlots - livingCrew.length);
  const activeTraits = activeCrew ? getCrewSpecialtyTraits(activeCrew) : [];
  const activeBio = activeCrew ? getCrewBiography(activeCrew) : '';
  const isActiveGenerating = activeCrew ? Boolean(generatingIds[activeCrew.id]) : false;
  const activeBioError = activeCrew ? bioErrors[activeCrew.id] : undefined;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-[10px] font-mono-sci uppercase text-amber-400 tracking-wider block">
            STARSHIP ACTIVE COMPLEMENT & SERVICE DOSSIERS
          </span>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide">
            Crew Quarters & Roster
          </h1>
          <p className="text-sm text-slate-400 font-mono-sci">
            Active Personnel: <span className="tabular-nums">{livingCrew.length} / {state.maxCrewSlots}</span> Berths · {vacantSlots} Vacant Slots
            {deadCrewCount > 0 ? ` · ${deadCrewCount} Fallen (KIA)` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-sci">
          <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            <HeartHandshake className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400">Morale:</span>
            <span className="text-amber-300 font-bold tabular-nums">{moralePct}</span>
          </div>
          <div className={`flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-lg border ${stressTier.borderClass}`}>
            <Activity className={`w-4 h-4 ${stressTier.textClass}`} />
            <span className="text-slate-400">Stress:</span>
            <span className={`${stressTier.textClass} font-bold tabular-nums`}>{stressPct} ({stressTier.label})</span>
          </div>
          <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            <Utensils className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400">Food:</span>
            <span className="text-emerald-300 font-bold tabular-nums">{foodRations}</span>
          </div>
          <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            <Users className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-300">Readiness: <strong>{readiness.label}</strong></span>
          </div>
        </div>
      </div>

      {/* Squad-Wide Passive Outcome Synergy Summary */}
      <div className="mb-6 bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-mono-sci uppercase text-amber-400 tracking-wider block">
              Active Away-Team Passive Synergies
            </span>
            <p className="text-xs text-slate-300 font-sans">
              Combined specialty traits from your active squad automatically enhance mission outcomes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-sci">
          <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-emerald-300">
            {squadPassives.rewardYieldBonusPct > 0 ? 'Salvage Yield Synergy Active' : 'Standard Salvage Extraction'}
          </span>
          <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-cyan-300">
            {squadPassives.xpBonusPct > 0 ? 'XP Mastery Synergy Active' : 'Standard XP Progression'}
          </span>
          <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-amber-300">
            {squadPassives.teamAuraSkillBonus > 0 ? 'Squad Check Aura Active' : 'No Squad Check Aura'}
          </span>
          <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-sky-300">
            {squadPassives.stressReductionOnComplete > 0 ? 'Stress Recovery Buffer Active' : 'Standard Stress Cadence'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Crew Roster List */}
        <div className="lg:col-span-7 space-y-3">
          <div className="text-xs font-mono-sci uppercase text-slate-400 flex flex-wrap items-center justify-between gap-2 px-1">
            <span>Active Officers ({livingCrew.length}{deadCrewCount > 0 ? ` · ${deadCrewCount} KIA` : ''})</span>
            <button
              type="button"
              onClick={() => void handleGenerateAllBackstories()}
              disabled={isGeneratingAll || state.crew.length === 0}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono-sci normal-case transition-all ${
                isGeneratingAll
                  ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-300 cursor-wait'
                  : 'bg-slate-900 border-cyan-500/40 text-cyan-300 hover:bg-cyan-950/50 hover:border-cyan-400 cursor-pointer'
              }`}
            >
              {isGeneratingAll ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Generating Crew Biographies...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-3 h-3" />
                  <span>Generate All Backstories</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {state.crew.map((member) => {
              const isSelected = selectedCrewId === member.id;
              const isDead = Boolean(member.isDead);
              const hasLeader = isCrewFatigueImmune(member);
              const isFatigued = !hasLeader && member.fatiguedSteps > 0;
              const memberTraits = getCrewSpecialtyTraits(member);
              const memberCost = getCrewBudgetCost(member);
              const isCardGenerating = Boolean(generatingIds[member.id]);

              return (
                <div
                  key={member.id}
                  onClick={() => { soundManager.playClick(); setSelectedCrewId(member.id); }}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isDead
                      ? isSelected
                        ? 'bg-rose-950/35 border-rose-500 shadow-md ring-1 ring-rose-500/40'
                        : 'bg-rose-950/15 border-rose-900/50 hover:bg-rose-950/25 opacity-80'
                      : isSelected
                      ? 'bg-cyan-950/40 border-cyan-500 shadow-md ring-1 ring-cyan-500/50'
                      : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2.5">
                    <div className={`w-14 h-14 rounded-lg cel-frame bg-slate-800 flex items-center justify-center overflow-hidden shrink-0 ${isDead ? 'grayscale opacity-70' : ''}`}>
                      <CrewPortrait2D member={member} className="w-full h-full" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className={`font-display font-bold text-sm truncate ${isDead ? 'text-rose-200 line-through' : 'text-white'}`}>
                          {member.name}
                        </h3>
                        <span className="text-[10px] font-mono-sci bg-slate-800 text-cyan-300 px-1.5 py-0.5 rounded tabular-nums shrink-0">
                          Lv.{member.level}
                        </span>
                      </div>

                      <div className="flex items-center flex-wrap gap-1.5 mt-0.5">
                        <span className="text-[10px] font-mono-sci uppercase text-slate-400">
                          {member.role}
                        </span>
                        <span className="text-[10px] font-mono-sci text-amber-300 tabular-nums">
                          · {formatFantasyCredits(memberCost)}
                        </span>
                        {isDead ? (
                          <span className="text-[9px] font-mono-sci text-rose-300 bg-rose-950/80 px-1.5 py-0.5 rounded border border-rose-600/60 font-bold">
                            KIA · Day {member.deathDay ?? state.currentDay}
                          </span>
                        ) : isFatigued ? (
                          <span className="text-[9px] font-mono-sci text-amber-400 bg-amber-950/60 px-1 rounded border border-amber-800/40">
                            Fatigued
                          </span>
                        ) : (
                          <span className="text-[9px] font-mono-sci text-emerald-400 bg-emerald-950/60 px-1 rounded border border-emerald-800/40">
                            {hasLeader ? 'Cadence Ready' : 'Rested'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Specialty Trait Preview */}
                  {memberTraits[0] && (
                    <div className="mb-2 px-2 py-1 rounded bg-slate-950/80 border border-slate-800/80 text-[10px] font-mono-sci text-amber-300 truncate">
                      ★ {memberTraits[0].name} · <span className="text-slate-300">{memberTraits[0].bonusDescription}</span>
                    </div>
                  )}

                  {/* Stat Mini Bars */}
                  <div className="grid grid-cols-5 gap-1 text-[9px] font-mono-sci text-center tabular-nums">
                    <div className="bg-slate-950/70 p-1 rounded">
                      <span className="text-slate-500 block">SCI</span>
                      <span className="text-cyan-300 font-bold">{member.stats.science}</span>
                    </div>
                    <div className="bg-slate-950/70 p-1 rounded">
                      <span className="text-slate-500 block">DIP</span>
                      <span className="text-amber-300 font-bold">{member.stats.diplomacy}</span>
                    </div>
                    <div className="bg-slate-950/70 p-1 rounded">
                      <span className="text-slate-500 block">ENG</span>
                      <span className="text-sky-300 font-bold">{member.stats.engineering}</span>
                    </div>
                    <div className="bg-slate-950/70 p-1 rounded">
                      <span className="text-slate-500 block">SEC</span>
                      <span className="text-rose-300 font-bold">{member.stats.security}</span>
                    </div>
                    <div className="bg-slate-950/70 p-1 rounded">
                      <span className="text-slate-500 block">MED</span>
                      <span className="text-emerald-300 font-bold">{member.stats.medicine}</span>
                    </div>
                  </div>

                  {/* Card Footer: Quick Backstory Trigger */}
                  <div className="mt-2 pt-2 border-t border-slate-800/70 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-sci text-slate-400 truncate">
                      {generatedBadges[member.id] ? 'AI Dossier Generated' : 'Archive Dossier'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGenerateBackstory(member);
                      }}
                      disabled={isCardGenerating || isGeneratingAll}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono-sci font-semibold transition-all ${
                        isCardGenerating
                          ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300 cursor-wait'
                          : 'bg-slate-950/90 border-amber-500/40 text-amber-300 hover:bg-amber-500/15 hover:border-amber-400 cursor-pointer'
                      }`}
                      title={`Generate dynamic AI backstory for ${member.name}`}
                    >
                      {isCardGenerating ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Writing...</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-3 h-3" />
                          <span>Backstory</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Empty Vacant Slots */}
            {Array.from({ length: vacantSlots }).map((_, i) => (
              <div
                key={`vacant-${i}`}
                className="p-3.5 rounded-xl border border-dashed border-slate-800 bg-slate-950/30 flex items-center justify-center text-center text-slate-500 font-mono-sci text-xs"
              >
                <div>
                  <Users className="w-5 h-5 mx-auto mb-1 opacity-30" />
                  <span>Vacant Berth #{state.crew.length + i + 1}</span>
                  <span className="text-[10px] block opacity-60">Reserved for Rescued MIA Crew / Recruits</span>
                </div>
              </div>
            ))}
          </div>

          {state.miaMissions && state.miaMissions.some(m => !m.found) && (
            <div className="mt-4 bg-rose-950/25 border border-rose-800/50 rounded-xl p-3.5 text-xs font-mono-sci">
              <div className="flex items-center space-x-2 text-rose-300 font-bold mb-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span>Missing in Action Ships &amp; Crews (May Be Discovered on Surveys &amp; Missions)</span>
              </div>
              <div className="space-y-1.5 text-[11px] text-rose-200/80">
                {state.miaMissions.filter(m => !m.found).map(mia => (
                  <div key={mia.id} className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/60 px-2.5 py-1.5 rounded border border-rose-900/40">
                    <span>
                      <strong className="text-white">{mia.shipName}</strong> · {mia.crew.map(c => c.name).join(', ')}
                    </span>
                    <span className="text-[10px] text-rose-400 tabular-nums">
                      Lost Day {mia.dayLost} ({mia.systemName})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Selected Officer Detail */}
        {activeCrew && (
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl sticky top-20">
              <div className="flex items-start justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center space-x-3">
                  <div className="relative group">
                    <div className={`w-18 h-18 rounded-xl cel-frame bg-slate-800 flex items-center justify-center overflow-hidden ${activeCrew.isDead ? 'grayscale opacity-75' : ''}`}>
                      <CrewPortrait2D member={activeCrew} className="w-full h-full" />
                    </div>
                    <label className="absolute inset-0 bg-slate-950/80 rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity text-[10px] font-mono-sci text-cyan-300 text-center px-1">
                      <Upload className="w-3.5 h-3.5 mb-0.5" />
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => handleAvatarUpload(activeCrew.id, e)} 
                      />
                    </label>
                  </div>

                  <div>
                    <span className={`text-[10px] font-mono-sci uppercase tracking-wider ${activeCrew.isDead ? 'text-rose-400 font-bold' : 'text-amber-400'}`}>
                      {activeCrew.isDead ? `KIA MEMORIAL RECORD · DAY ${activeCrew.deathDay ?? state.currentDay}` : 'PERSONNEL SERVICE FILE'}
                    </span>
                    <h2 className="text-xl font-display font-bold text-white">
                      {activeCrew.name}
                    </h2>
                    <span className="text-xs font-mono-sci text-slate-400 tabular-nums">
                      Level {activeCrew.level} {activeCrew.role} · {activeCrew.xp} XP · {formatFantasyCredits(getCrewBudgetCost(activeCrew))}
                    </span>
                  </div>
                </div>
              </div>

              {activeCrew.isDead && (
                <div className="mt-4 bg-rose-950/40 border border-rose-600/60 rounded-lg p-3 text-xs font-mono-sci text-rose-200">
                  <span className="font-bold text-rose-300 block uppercase text-[10px] mb-0.5">
                    Killed in Action (Day {activeCrew.deathDay ?? state.currentDay})
                  </span>
                  <span className="font-sans text-[11px] text-rose-100">
                    {activeCrew.deathCause || 'Lost in the line of deep-space duty.'}
                  </span>
                </div>
              )}

              {/* Officer Biography + Dynamic Backstory Generator */}
              <div className="my-4">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-mono-sci text-slate-400 flex items-center space-x-1.5 uppercase">
                    <FileText className="w-3.5 h-3.5 text-amber-400" />
                    <span>Officer Biography</span>
                    {generatedBadges[activeCrew.id] && (
                      <span className="px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-[9px] text-cyan-300 normal-case">
                        AI Generated
                      </span>
                    )}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleGenerateBackstory(activeCrew)}
                    disabled={isActiveGenerating || isGeneratingAll}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono-sci font-semibold transition-all ${
                      isActiveGenerating
                        ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300 cursor-wait'
                        : 'bg-amber-500/15 border-amber-400/60 text-amber-300 hover:bg-amber-500/25 hover:border-amber-300 cursor-pointer'
                    }`}
                  >
                    {isActiveGenerating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Drafting...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Backstory</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-slate-950/75 p-3.5 rounded-lg border border-slate-800/80 min-h-[76px]">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={`${activeCrew.id}-${activeBio}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="text-xs text-slate-200 leading-relaxed font-sans"
                    >
                      {activeBio}
                    </motion.p>
                  </AnimatePresence>
                </div>

                {activeBioError && (
                  <div className="mt-2 rounded-lg border border-rose-500/50 bg-rose-950/40 px-3 py-2 text-[11px] font-mono-sci text-rose-200 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{activeBioError}</span>
                  </div>
                )}
              </div>

              {/* Specialty Traits (Passive Mission Outcome Bonuses) */}
              <div className="mb-4">
                <span className="text-[11px] font-mono-sci text-slate-400 flex items-center space-x-1.5 mb-1.5 uppercase">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Specialty Traits (Passive Bonuses)</span>
                </span>
                <div className="space-y-2">
                  {activeTraits.map(trait => (
                    <div
                      key={trait.id}
                      className="bg-slate-950/90 p-3 rounded-lg border border-cyan-500/30"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-display font-bold text-white">
                          {trait.name}
                        </span>
                        <span className="text-[10px] font-mono-sci uppercase text-amber-300">
                          {trait.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-sans mb-1.5">
                        {trait.summary}
                      </p>
                      <div className="text-[11px] font-mono-sci font-semibold text-emerald-300 tabular-nums">
                        Passive Effect: {trait.bonusDescription}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5 Stats */}
              <div className="space-y-2 mb-4 font-mono-sci text-xs tabular-nums">
                <span className="text-[11px] text-slate-400 block mb-1">Skill Aptitudes</span>

                <div>
                  <div className="flex justify-between text-slate-400 mb-0.5 text-[11px]">
                    <span className="flex items-center text-cyan-400"><Compass className="w-3 h-3 mr-1" /> Science</span>
                    <span className="text-white font-bold">{activeCrew.stats.science}</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-cyan-500 h-full" style={{ width: `${activeCrew.stats.science}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-400 mb-0.5 text-[11px]">
                    <span className="flex items-center text-amber-400"><BookOpen className="w-3 h-3 mr-1" /> Diplomacy</span>
                    <span className="text-white font-bold">{activeCrew.stats.diplomacy}</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full" style={{ width: `${activeCrew.stats.diplomacy}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-400 mb-0.5 text-[11px]">
                    <span className="flex items-center text-sky-400"><Cpu className="w-3 h-3 mr-1" /> Engineering</span>
                    <span className="text-white font-bold">{activeCrew.stats.engineering}</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-sky-500 h-full" style={{ width: `${activeCrew.stats.engineering}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-400 mb-0.5 text-[11px]">
                    <span className="flex items-center text-rose-400"><Shield className="w-3 h-3 mr-1" /> Security</span>
                    <span className="text-white font-bold">{activeCrew.stats.security}</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-rose-500 h-full" style={{ width: `${activeCrew.stats.security}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-400 mb-0.5 text-[11px]">
                    <span className="flex items-center text-emerald-400"><Heart className="w-3 h-3 mr-1" /> Medicine</span>
                    <span className="text-white font-bold">{activeCrew.stats.medicine}</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full" style={{ width: `${activeCrew.stats.medicine}%` }} />
                  </div>
                </div>
              </div>

              {/* Equipment */}
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono-sci">
                <span className="text-[10px] text-slate-500 block mb-1.5">STANDARD ISSUE EQUIPMENT</span>
                <div className="flex flex-wrap gap-2">
                  {activeCrew.equipment.map(e => (
                    <span key={e} className="text-amber-200 text-[11px] bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {e}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
