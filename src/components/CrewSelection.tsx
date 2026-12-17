import React, { useMemo, useState } from 'react';
import { CrewMember, ShipModelOption } from '../types/game';
import { useGame } from '../context/GameContext';
import { 
  Users, 
  Check, 
  ArrowLeft, 
  ArrowRight, 
  Shield, 
  BookOpen, 
  Cpu, 
  Heart, 
  Compass, 
  Sparkles,
  Upload,
  Ban,
  AlertTriangle,
  Coins,
  Wand2,
  FileText
} from 'lucide-react';
import { soundManager } from '../utils/sound';
import { CrewPortrait2D } from './LowerDecksArt';
import {
  buildCommissionRosterCandidates,
  getMiaLockedCrewIds,
  getUnfoundMiaRecords
} from '../utils/mia';
import {
  FANTASY_COMMISSION_BUDGET,
  autoDraftCrewWithinBudget,
  calculateMissionOutcomePassives,
  formatFantasyCredits,
  getCrewBiography,
  getCrewBudgetCost,
  getCrewSpecialtyTraits,
  getShipBudgetCost
} from '../utils/crewTraits';

interface CrewSelectionProps {
  shipOption: ShipModelOption;
  shipName: string;
  onLaunchJourney: (selectedCrew: CrewMember[]) => void;
  onBack: () => void;
}

export const CrewSelection: React.FC<CrewSelectionProps> = ({
  shipOption,
  shipName,
  onLaunchJourney,
  onBack
}) => {
  const { state } = useGame();
  const lockedCrewIds = useMemo(() => getMiaLockedCrewIds(state.miaMissions), [state.miaMissions]);
  const unfoundMias = getUnfoundMiaRecords(state.miaMissions);

  const shipCost = getShipBudgetCost(shipOption);
  const crewBudgetCap = Math.max(0, FANTASY_COMMISSION_BUDGET - shipCost);

  const [candidatesList, setCandidatesList] = useState<CrewMember[]>(() =>
    buildCommissionRosterCandidates(state.miaMissions)
  );
  const [selectedCrewIds, setSelectedCrewIds] = useState<string[]>(() => {
    const initialCandidates = buildCommissionRosterCandidates(state.miaMissions);
    return autoDraftCrewWithinBudget(initialCandidates, lockedCrewIds, crewBudgetCap, shipOption.type);
  });
  const [activeCandidateId, setActiveCandidateId] = useState<string>(() => {
    const firstPlayable = buildCommissionRosterCandidates(state.miaMissions).find(
      c => !lockedCrewIds.has(c.id)
    );
    return firstPlayable?.id || 'crew-1';
  });
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');

  const selectedCrewObjects = useMemo(
    () => candidatesList.filter(c => selectedCrewIds.includes(c.id) && !lockedCrewIds.has(c.id)),
    [candidatesList, selectedCrewIds, lockedCrewIds]
  );

  const crewSpend = useMemo(
    () => selectedCrewObjects.reduce((sum, c) => sum + getCrewBudgetCost(c), 0),
    [selectedCrewObjects]
  );

  const totalSpend = shipCost + crewSpend;
  const remainingBudget = Math.round((FANTASY_COMMISSION_BUDGET - totalSpend) * 10) / 10;
  const isOverBudget = remainingBudget < -0.001;
  const openBerths = Math.max(0, 6 - selectedCrewIds.length);
  const avgLeftPerBerth = openBerths > 0 ? remainingBudget / openBerths : remainingBudget;

  const squadPassives = useMemo(
    () => calculateMissionOutcomePassives(selectedCrewObjects),
    [selectedCrewObjects]
  );

  const sortedCandidates = useMemo(() => {
    const list = [...candidatesList];
    if (sortBy === 'price_asc') {
      return list.sort((a, b) => getCrewBudgetCost(a) - getCrewBudgetCost(b));
    }
    if (sortBy === 'price_desc') {
      return list.sort((a, b) => getCrewBudgetCost(b) - getCrewBudgetCost(a));
    }
    return list;
  }, [candidatesList, sortBy]);

  const toggleSelectCrew = (id: string) => {
    if (lockedCrewIds.has(id)) {
      soundManager.playFailure();
      return;
    }
    if (selectedCrewIds.includes(id)) {
      if (selectedCrewIds.length <= 1) return;
      soundManager.playClick();
      setSelectedCrewIds(prev => prev.filter(cId => cId !== id));
    } else {
      if (selectedCrewIds.length >= 6) {
        soundManager.playFailure();
        return;
      }
      const candidate = candidatesList.find(c => c.id === id);
      const candidateCost = candidate ? getCrewBudgetCost(candidate) : 0;
      if (crewSpend + candidateCost > crewBudgetCap + 0.001) {
        // Still allow preview or guard clearly? Block picking if strictly over cap, just like UCL Fantasy!
        soundManager.playFailure();
        return;
      }
      soundManager.playClick();
      setSelectedCrewIds(prev => [...prev, id]);
    }
  };

  const handleAutoDraft = () => {
    soundManager.playClick();
    const drafted = autoDraftCrewWithinBudget(candidatesList, lockedCrewIds, crewBudgetCap, shipOption.type);
    setSelectedCrewIds(drafted);
  };

  const activeCandidate = candidatesList.find(c => c.id === activeCandidateId) || candidatesList[0];
  const isActiveLockedMia = lockedCrewIds.has(activeCandidate.id);
  const activeCost = getCrewBudgetCost(activeCandidate);
  const activeTraits = getCrewSpecialtyTraits(activeCandidate);
  const activeBio = getCrewBiography(activeCandidate);
  const activeIsSelected = selectedCrewIds.includes(activeCandidate.id);
  const cannotAffordActive = !activeIsSelected && (crewSpend + activeCost > crewBudgetCap + 0.001);

  const canLaunch = selectedCrewObjects.length === 6 && !isOverBudget;

  const handleLaunch = () => {
    if (!canLaunch) {
      soundManager.playFailure();
      return;
    }
    soundManager.playWarp();
    onLaunchJourney(selectedCrewObjects);
  };

  const handleAvatarUpload = (crewId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setCandidatesList(prev => prev.map(c => c.id === crewId ? { ...c, customAvatarUrl: reader.result as string } : c));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const shipPct = Math.min(100, Math.round((shipCost / FANTASY_COMMISSION_BUDGET) * 100));
  const crewPct = Math.min(100 - shipPct, Math.round((crewSpend / FANTASY_COMMISSION_BUDGET) * 100));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <button
            onClick={() => { soundManager.playClick(); onBack(); }}
            className="inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors mb-2 font-mono-sci"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Ship Selection</span>
          </button>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide">
            Phase 2: Fantasy Crew Draft &amp; Assembly
          </h1>
          <p className="text-sm text-slate-400">
            Vessel: <span className="text-cyan-300 font-semibold">{shipName}</span> ({shipOption.shipClass} {shipOption.type} · {formatFantasyCredits(shipCost)}).
            Draft <strong className="text-white">6 specialists</strong> within your remaining <strong className="text-emerald-400">{formatFantasyCredits(crewBudgetCap)}</strong> crew cap.
          </p>
        </div>

        {/* Selected Counter & Auto-Draft */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleAutoDraft}
            className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/50 text-amber-300 text-xs font-mono-sci font-bold flex items-center space-x-1.5 transition-colors"
            title="Automatically select an optimal 6-officer squad within remaining budget"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Auto-Draft Squad</span>
          </button>

          <div className="flex items-center space-x-2 bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800">
            <Users className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono-sci text-slate-300 tabular-nums">
              Drafted: <strong className={selectedCrewIds.length === 6 ? 'text-emerald-400' : 'text-amber-400'}>{selectedCrewIds.length}</strong> / 6
            </span>
          </div>
        </div>
      </div>

      {/* UCL Fantasy-Style Commission Budget Bar */}
      <div className={`mb-6 bg-slate-900/95 border rounded-xl p-4 shadow-lg ${isOverBudget ? 'border-rose-500/70' : 'border-amber-500/40'}`}>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-2.5">
          <div className="flex items-center space-x-2.5">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
              isOverBudget
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
            }`}>
              <Coins className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono-sci uppercase text-amber-400 tracking-wider block">
                Transfer Purse &amp; Squad Valuation
              </span>
              <span className="text-sm font-display font-bold text-white">
                {shipName} ({formatFantasyCredits(shipCost)}) + {selectedCrewIds.length}/6 Officers ({formatFantasyCredits(crewSpend)})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono-sci tabular-nums">
            <div>
              <span className="text-slate-400 block text-[10px]">TOTAL CAP</span>
              <span className="text-white font-bold">{formatFantasyCredits(FANTASY_COMMISSION_BUDGET)}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">TOTAL SPENT</span>
              <span className="text-cyan-300 font-bold">{formatFantasyCredits(totalSpend)}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">REMAINING IN BANK</span>
              <span className={`font-bold ${isOverBudget ? 'text-rose-400' : 'text-emerald-400'}`}>
                {formatFantasyCredits(remainingBudget)}
              </span>
            </div>
            {openBerths > 0 && (
              <div>
                <span className="text-slate-400 block text-[10px]">AVG / OPEN BERTH</span>
                <span className="text-amber-300 font-bold">{formatFantasyCredits(Math.max(0, avgLeftPerBerth))}</span>
              </div>
            )}
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden flex">
          <div
            className="bg-amber-400 h-full transition-all duration-300"
            style={{ width: `${shipPct}%` }}
            title={`Ship Hull: ${formatFantasyCredits(shipCost)}`}
          />
          <div
            className={`${isOverBudget ? 'bg-rose-500' : 'bg-cyan-400'} h-full transition-all duration-300`}
            style={{ width: `${crewPct}%` }}
            title={`Crew Spend: ${formatFantasyCredits(crewSpend)}`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-sci text-slate-400 mt-2">
          <span>
            Squad Passives: <strong className="text-emerald-300">{squadPassives.rewardYieldBonusPct > 0 ? 'Salvage Synergy Active' : 'Standard Salvage'}</strong> · <strong className="text-cyan-300">{squadPassives.xpBonusPct > 0 ? 'XP Mastery Active' : 'Standard XP'}</strong> · <strong className="text-amber-300">{squadPassives.teamAuraSkillBonus > 0 ? 'Squad Aura Active' : 'No Aura'}</strong>
          </span>
          <span className="text-slate-400">
            Amber: Ship Hull ({formatFantasyCredits(shipCost)}) · Cyan: Crew Contracts ({formatFantasyCredits(crewSpend)})
          </span>
        </div>
      </div>

      {/* Main Grid: Candidate Roster & Selected Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Candidate List */}
        <div className="lg:col-span-7 space-y-3">
          {unfoundMias.length > 0 && (
            <div className="p-3 rounded-xl bg-rose-950/35 border border-rose-800/60 text-xs font-mono-sci text-rose-200 flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>
                Personnel from Missing in Action missions are marked <strong>MIA — UNPLAYABLE</strong>. Academy Reserve Officers are cleared at value contracts.
              </span>
            </div>
          )}

          <div className="text-xs font-mono-sci uppercase text-slate-400 flex flex-wrap items-center justify-between gap-2 px-1">
            <span>Available Specialists ({candidatesList.length})</span>
            <div className="flex items-center space-x-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[10px]">
              <button
                onClick={() => setSortBy('default')}
                className={`px-2 py-0.5 rounded ${sortBy === 'default' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                Roster
              </button>
              <button
                onClick={() => setSortBy('price_desc')}
                className={`px-2 py-0.5 rounded ${sortBy === 'price_desc' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                Highest Value
              </button>
              <button
                onClick={() => setSortBy('price_asc')}
                className={`px-2 py-0.5 rounded ${sortBy === 'price_asc' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                Budget Picks
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sortedCandidates.map((candidate) => {
              const isMiaLocked = lockedCrewIds.has(candidate.id);
              const isSelected = !isMiaLocked && selectedCrewIds.includes(candidate.id);
              const isActive = activeCandidateId === candidate.id;
              const price = getCrewBudgetCost(candidate);
              const cantAfford = !isSelected && !isMiaLocked && (crewSpend + price > crewBudgetCap + 0.001);
              const primaryTrait = getCrewSpecialtyTraits(candidate)[0];

              return (
                <div
                  key={candidate.id}
                  onClick={() => setActiveCandidateId(candidate.id)}
                  className={`p-3.5 rounded-xl border transition-all relative ${
                    isActive 
                      ? 'ring-1 ring-cyan-400' 
                      : ''
                  } ${
                    isMiaLocked
                      ? 'bg-rose-950/20 border-rose-900/50 opacity-65 cursor-pointer'
                      : isSelected
                      ? 'bg-cyan-950/40 border-cyan-500/80 shadow-md cursor-pointer'
                      : cantAfford
                      ? 'bg-slate-900/35 border-slate-800/60 opacity-75 cursor-pointer'
                      : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-900 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2">
                    {/* Avatar */}
                    <div className={`w-14 h-14 rounded-lg cel-frame bg-slate-800 flex items-center justify-center overflow-hidden shrink-0 ${
                      isMiaLocked ? 'grayscale' : ''
                    }`}>
                      <CrewPortrait2D member={candidate} className="w-full h-full" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="font-display font-bold text-white text-sm truncate">
                          {candidate.name}
                        </h3>
                        {isMiaLocked ? (
                          <span className="px-1.5 py-0.5 rounded bg-rose-900/80 border border-rose-600/60 text-rose-200 text-[9px] font-mono-sci font-bold flex items-center space-x-0.5 shrink-0">
                            <Ban className="w-2.5 h-2.5" />
                            <span>MIA</span>
                          </span>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSelectCrew(candidate.id);
                            }}
                            disabled={!isSelected && (selectedCrewIds.length >= 6 || cantAfford)}
                            className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors shrink-0 ${
                              isSelected
                                ? 'bg-cyan-500 text-slate-950'
                                : cantAfford || selectedCrewIds.length >= 6
                                ? 'bg-slate-800/60 text-slate-600 cursor-not-allowed'
                                : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                            }`}
                            title={
                              isSelected
                                ? 'Remove from launch crew'
                                : cantAfford
                                ? `Exceeds remaining ${formatFantasyCredits(remainingBudget)} budget`
                                : selectedCrewIds.length >= 6
                                ? 'Deselect an officer first (6/6 drafted)'
                                : 'Draft to launch crew'
                            }
                          >
                            <Check className={`w-3.5 h-3.5 ${isSelected ? 'stroke-[3]' : 'opacity-30'}`} />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <span className="text-[10px] font-mono-sci uppercase px-1.5 py-0.2 rounded bg-slate-800 text-cyan-400">
                          {candidate.role}
                        </span>
                        <span className={`text-[11px] font-mono-sci font-bold tabular-nums ${
                          cantAfford ? 'text-rose-400' : 'text-amber-300'
                        }`}>
                          {formatFantasyCredits(price)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Specialty Trait Tag */}
                  {primaryTrait && (
                    <div className="mb-2 px-2 py-1 rounded bg-slate-950/75 border border-slate-800/80 text-[10px] font-mono-sci text-amber-300 truncate">
                      ★ {primaryTrait.name} · <span className="text-slate-300">{primaryTrait.bonusDescription}</span>
                    </div>
                  )}

                  {/* Stat Mini Bars */}
                  <div className="grid grid-cols-5 gap-1 text-[9px] font-mono-sci text-center tabular-nums">
                    <div className="bg-slate-950/70 p-1 rounded" title="Science">
                      <span className="text-slate-500 block">SCI</span>
                      <span className="text-cyan-300 font-bold">{candidate.stats.science}</span>
                    </div>
                    <div className="bg-slate-950/70 p-1 rounded" title="Diplomacy">
                      <span className="text-slate-500 block">DIP</span>
                      <span className="text-amber-300 font-bold">{candidate.stats.diplomacy}</span>
                    </div>
                    <div className="bg-slate-950/70 p-1 rounded" title="Engineering">
                      <span className="text-slate-500 block">ENG</span>
                      <span className="text-sky-300 font-bold">{candidate.stats.engineering}</span>
                    </div>
                    <div className="bg-slate-950/70 p-1 rounded" title="Security">
                      <span className="text-slate-500 block">SEC</span>
                      <span className="text-rose-300 font-bold">{candidate.stats.security}</span>
                    </div>
                    <div className="bg-slate-950/70 p-1 rounded" title="Medicine">
                      <span className="text-slate-500 block">MED</span>
                      <span className="text-emerald-300 font-bold">{candidate.stats.medicine}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Crew Dossier */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 sticky top-20 shadow-xl">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="relative group">
                  <div className="w-18 h-18 rounded-xl cel-frame bg-slate-800 flex items-center justify-center overflow-hidden">
                    <CrewPortrait2D member={activeCandidate} className="w-full h-full" />
                  </div>
                  <label className="absolute inset-0 bg-slate-950/80 rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity text-[10px] font-mono-sci text-cyan-300 text-center px-1">
                    <Upload className="w-3.5 h-3.5 mb-0.5" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => handleAvatarUpload(activeCandidate.id, e)} 
                    />
                  </label>
                </div>

                <div>
                  <span className="text-[10px] font-mono-sci uppercase text-amber-400 tracking-wider">
                    PERSONNEL DOSSIER · {formatFantasyCredits(activeCost)}
                  </span>
                  <h2 className="text-xl font-display font-bold text-white">
                    {activeCandidate.name}
                  </h2>
                  <span className="text-xs font-mono-sci text-slate-400">
                    Role: <strong className="text-white">{activeCandidate.role}</strong>
                  </span>
                </div>
              </div>

              <button
                disabled={isActiveLockedMia || cannotAffordActive || (!activeIsSelected && selectedCrewIds.length >= 6)}
                onClick={() => toggleSelectCrew(activeCandidate.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono-sci font-bold transition-colors shrink-0 ${
                  isActiveLockedMia
                    ? 'bg-rose-950/60 text-rose-300 border border-rose-800/60 cursor-not-allowed'
                    : activeIsSelected
                    ? 'bg-rose-950 text-rose-300 border border-rose-800/60 hover:bg-rose-900'
                    : cannotAffordActive
                    ? 'bg-rose-950/40 text-rose-300 border border-rose-800/50 cursor-not-allowed'
                    : selectedCrewIds.length < 6
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                {isActiveLockedMia
                  ? 'MIA — Unplayable'
                  : activeIsSelected
                  ? 'Release'
                  : cannotAffordActive
                  ? 'Over Budget'
                  : selectedCrewIds.length >= 6
                  ? 'Roster Full'
                  : `Draft (${formatFantasyCredits(activeCost)})`}
              </button>
            </div>

            {/* Full Officer Biography */}
            <div className="my-4">
              <span className="text-[11px] font-mono-sci text-slate-400 flex items-center space-x-1.5 mb-1 uppercase">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>Officer Biography</span>
              </span>
              <p className="bg-slate-950/75 p-3 rounded-lg border border-slate-800/80 text-xs text-slate-200 leading-relaxed font-sans">
                {activeBio}
              </p>
            </div>

            {/* Specialty Traits */}
            <div className="mb-4">
              <span className="text-[11px] font-mono-sci text-slate-400 flex items-center space-x-1.5 mb-1.5 uppercase">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Specialty Traits (Passive Bonuses)</span>
              </span>
              <div className="space-y-2">
                {activeTraits.map(trait => (
                  <div key={trait.id} className="bg-slate-950 p-2.5 rounded-lg border border-cyan-500/30">
                    <div className="flex items-center justify-between text-xs font-display font-bold text-white">
                      <span>{trait.name}</span>
                      <span className="text-[10px] font-mono-sci text-amber-300 uppercase">{trait.category}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-sans mt-0.5">{trait.summary}</p>
                    <p className="text-[11px] text-emerald-300 font-mono-sci font-semibold mt-1 tabular-nums">
                      {trait.bonusDescription}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Detailed 5 Stats */}
            <div className="space-y-2 mb-4 font-mono-sci text-xs tabular-nums">
              <span className="text-[11px] text-slate-400 block mb-1">Skill Aptitudes (1-100)</span>

              <div>
                <div className="flex justify-between text-slate-400 mb-0.5 text-[11px]">
                  <span className="flex items-center text-cyan-400"><Compass className="w-3 h-3 mr-1" /> Science</span>
                  <span className="text-white font-bold">{activeCandidate.stats.science} / 100</span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-cyan-500 h-full" style={{ width: `${activeCandidate.stats.science}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-0.5 text-[11px]">
                  <span className="flex items-center text-amber-400"><BookOpen className="w-3 h-3 mr-1" /> Diplomacy</span>
                  <span className="text-white font-bold">{activeCandidate.stats.diplomacy} / 100</span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full" style={{ width: `${activeCandidate.stats.diplomacy}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-0.5 text-[11px]">
                  <span className="flex items-center text-sky-400"><Cpu className="w-3 h-3 mr-1" /> Engineering</span>
                  <span className="text-white font-bold">{activeCandidate.stats.engineering} / 100</span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-sky-500 h-full" style={{ width: `${activeCandidate.stats.engineering}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-0.5 text-[11px]">
                  <span className="flex items-center text-rose-400"><Shield className="w-3 h-3 mr-1" /> Security</span>
                  <span className="text-white font-bold">{activeCandidate.stats.security} / 100</span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-rose-500 h-full" style={{ width: `${activeCandidate.stats.security}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-0.5 text-[11px]">
                  <span className="flex items-center text-emerald-400"><Heart className="w-3 h-3 mr-1" /> Medicine</span>
                  <span className="text-white font-bold">{activeCandidate.stats.medicine} / 100</span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${activeCandidate.stats.medicine}%` }} />
                </div>
              </div>
            </div>

            {/* Equipment */}
            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 mb-5 text-xs font-mono-sci">
              <span className="text-[10px] text-slate-500 block mb-1">STANDARD ISSUE GEAR</span>
              <div className="flex flex-wrap gap-1.5">
                {activeCandidate.equipment.map(e => (
                  <span key={e} className="text-amber-200 text-[11px] bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {e}
                  </span>
                ))}
              </div>
            </div>

            {/* Launch Button */}
            <button
              disabled={!canLaunch}
              onClick={handleLaunch}
              className={`w-full py-3.5 px-4 rounded-xl font-display font-bold tracking-wide flex items-center justify-center space-x-2 shadow-lg transition-all ${
                canLaunch
                  ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white shadow-emerald-600/30 transform hover:-translate-y-0.5'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isOverBudget
                  ? `Over Budget by ${formatFantasyCredits(Math.abs(remainingBudget))}`
                  : selectedCrewIds.length === 6 
                  ? `Initiate 5-Year Journey (${formatFantasyCredits(totalSpend)} Used)`
                  : `Draft ${6 - selectedCrewIds.length} More Specialist${6 - selectedCrewIds.length > 1 ? 's' : ''}`}
              </span>
              {canLaunch && <ArrowRight className="w-4 h-4 ml-1" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
