import React, { useState } from 'react';
import { CrewMember, ShipModelOption } from '../types/game';
import { INITIAL_CREW_CANDIDATES } from '../data/defaults';
import { 
  Users, 
  UserPlus, 
  Check, 
  ArrowLeft, 
  ArrowRight, 
  Shield, 
  BookOpen, 
  Cpu, 
  Heart, 
  Compass, 
  Sparkles,
  Briefcase,
  HelpCircle,
  Upload
} from 'lucide-react';
import { soundManager } from '../utils/sound';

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
  // Select initial 6 crew members (out of candidate pool)
  const [selectedCrewIds, setSelectedCrewIds] = useState<string[]>([
    'crew-1', 'crew-2', 'crew-3', 'crew-4', 'crew-5', 'crew-6'
  ]);
  const [activeCandidateId, setActiveCandidateId] = useState<string>('crew-1');
  const [candidatesList, setCandidatesList] = useState<CrewMember[]>(INITIAL_CREW_CANDIDATES);

  const toggleSelectCrew = (id: string) => {
    soundManager.playClick();
    if (selectedCrewIds.includes(id)) {
      if (selectedCrewIds.length <= 1) return; // Must have at least 1
      setSelectedCrewIds(prev => prev.filter(cId => cId !== id));
    } else {
      if (selectedCrewIds.length >= 6) {
        // Replace or notify
        return;
      }
      setSelectedCrewIds(prev => [...prev, id]);
    }
  };

  const activeCandidate = candidatesList.find(c => c.id === activeCandidateId) || candidatesList[0];

  const handleLaunch = () => {
    if (selectedCrewIds.length !== 6) return;
    soundManager.playWarp();
    const chosenCrew = candidatesList.filter(c => selectedCrewIds.includes(c.id));
    onLaunchJourney(chosenCrew);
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

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <button
            onClick={() => { soundManager.playClick(); onBack(); }}
            className="inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors mb-2 font-mono-sci"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Ship Selection</span>
          </button>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide">
            Phase 2: Crew Assembly
          </h1>
          <p className="text-sm text-slate-400">
            Selected Vessel: <span className="text-cyan-300 font-semibold">{shipName}</span> ({shipOption.shipClass} {shipOption.type}).
            Choose exactly <strong className="text-white">6 crew members</strong> for launch (+2 empty slots for deep-space recruits).
          </p>
        </div>

        {/* Selected Counter Badge */}
        <div className="flex items-center space-x-2 bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800">
          <Users className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono-sci text-slate-300">
            Assigned: <strong className={selectedCrewIds.length === 6 ? 'text-emerald-400' : 'text-amber-400'}>{selectedCrewIds.length}</strong> / 6
          </span>
          <span className="text-[10px] text-slate-500 font-mono-sci">(+2 Vacant Slots)</span>
        </div>
      </div>

      {/* Main Grid: Candidate Roster & Selected Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Candidate List */}
        <div className="lg:col-span-7 space-y-3">
          <div className="text-xs font-mono-sci uppercase text-slate-400 flex items-center justify-between px-1">
            <span>Crew Candidates Available ({candidatesList.length})</span>
            <span className="text-cyan-400">Select 6 Specialists</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {candidatesList.map((candidate) => {
              const isSelected = selectedCrewIds.includes(candidate.id);
              const isActive = activeCandidateId === candidate.id;

              return (
                <div
                  key={candidate.id}
                  onClick={() => setActiveCandidateId(candidate.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all relative ${
                    isActive 
                      ? 'ring-1 ring-cyan-400' 
                      : ''
                  } ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500/80 shadow-md'
                      : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2.5">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                      {candidate.customAvatarUrl ? (
                        <img src={candidate.customAvatarUrl} alt={candidate.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-lg font-bold font-display text-cyan-300">
                          {candidate.name.split(' ').map(n => n[0]).join('')}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-white text-sm truncate">
                          {candidate.name}
                        </h3>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSelectCrew(candidate.id);
                          }}
                          className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-cyan-500 text-slate-950'
                              : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                          }`}
                          title={isSelected ? 'Remove from launch crew' : 'Add to launch crew'}
                        >
                          <Check className={`w-3.5 h-3.5 ${isSelected ? 'stroke-[3]' : 'opacity-30'}`} />
                        </button>
                      </div>

                      <div className="flex items-center space-x-1.5 mt-0.5">
                        <span className="text-[10px] font-mono-sci uppercase px-1.5 py-0.2 rounded bg-slate-800 text-cyan-400">
                          {candidate.role}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono-sci truncate">
                          Lv.{candidate.level}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stat Mini Bars */}
                  <div className="grid grid-cols-5 gap-1 text-[9px] font-mono-sci text-center">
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
                  <div className="w-14 h-14 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden">
                    {activeCandidate.customAvatarUrl ? (
                      <img src={activeCandidate.customAvatarUrl} alt={activeCandidate.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-bold font-display text-cyan-300">
                        {activeCandidate.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    )}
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
                  <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider">
                    PERSONNEL DOSSIER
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
                onClick={() => toggleSelectCrew(activeCandidate.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono-sci font-bold transition-colors ${
                  selectedCrewIds.includes(activeCandidate.id)
                    ? 'bg-rose-950 text-rose-300 border border-rose-800/60 hover:bg-rose-900'
                    : selectedCrewIds.length < 6
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                {selectedCrewIds.includes(activeCandidate.id) ? 'Deselect' : 'Enlist'}
              </button>
            </div>

            {/* Background Narrative */}
            <div className="my-4">
              <span className="text-[11px] font-mono-sci text-slate-400 block mb-1">
                Background & Origin
              </span>
              <p className="bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 text-xs text-slate-300 leading-relaxed font-sans">
                {activeCandidate.background}
              </p>
            </div>

            {/* Detailed 5 Stats */}
            <div className="space-y-2 mb-4 font-mono-sci text-xs">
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

            {/* Traits & Equipment */}
            <div className="grid grid-cols-2 gap-3 mb-6 text-xs font-mono-sci">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-500 block mb-1">TRAITS</span>
                <div className="space-y-1">
                  {activeCandidate.traits.map(t => (
                    <div key={t} className="text-cyan-300 text-[11px] leading-tight flex items-start">
                      <span className="text-cyan-500 mr-1">•</span>
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-500 block mb-1">EQUIPMENT</span>
                <div className="space-y-1">
                  {activeCandidate.equipment.map(e => (
                    <div key={e} className="text-amber-200 text-[11px] leading-tight flex items-start">
                      <span className="text-amber-500 mr-1">•</span>
                      <span>{e}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Launch Button */}
            <button
              disabled={selectedCrewIds.length !== 6}
              onClick={handleLaunch}
              className={`w-full py-3.5 px-4 rounded-xl font-display font-bold tracking-wide flex items-center justify-center space-x-2 shadow-lg transition-all ${
                selectedCrewIds.length === 6
                  ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white shadow-emerald-600/30 transform hover:-translate-y-0.5'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {selectedCrewIds.length === 6 
                  ? 'Initiate 5-Year Journey' 
                  : `Select ${6 - selectedCrewIds.length} More Crew Member${6 - selectedCrewIds.length > 1 ? 's' : ''}`}
              </span>
              {selectedCrewIds.length === 6 && <ArrowRight className="w-4 h-4 ml-1" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
