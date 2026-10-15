import React, { useState } from 'react';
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
  UserCheck, 
  AlertTriangle,
  Award
} from 'lucide-react';
import { soundManager } from '../utils/sound';

export const CrewRoster: React.FC = () => {
  const { state, updateCustomCrewAvatar } = useGame();
  const [selectedCrewId, setSelectedCrewId] = useState<string>(state.crew[0]?.id || '');

  const activeCrew = state.crew.find(c => c.id === selectedCrewId) || state.crew[0];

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

  const vacantSlots = Math.max(0, state.maxCrewSlots - state.crew.length);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider block">
            STARSHIP ACTIVE COMPLEMENT
          </span>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide">
            Crew Quarters & Roster
          </h1>
          <p className="text-sm text-slate-400 font-mono-sci">
            Active Personnel: {state.crew.length} / {state.maxCrewSlots} Berths ({vacantSlots} Vacant Slots available for discovery recruits)
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-mono-sci">
          <Users className="w-4 h-4 text-cyan-400" />
          <span className="text-slate-300">Quarters Capacity: {state.maxCrewSlots}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Crew Roster List */}
        <div className="lg:col-span-7 space-y-3">
          <div className="text-xs font-mono-sci uppercase text-slate-400 flex items-center justify-between px-1">
            <span>Active Officers ({state.crew.length})</span>
            <span>Experience & Fatigue Status</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {state.crew.map((member) => {
              const isSelected = selectedCrewId === member.id;
              const hasLeader = member.traits.some(t => t.includes('Leader'));
              const isFatigued = !hasLeader && member.fatiguedSteps > 0;

              return (
                <div
                  key={member.id}
                  onClick={() => { soundManager.playClick(); setSelectedCrewId(member.id); }}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500 shadow-md ring-1 ring-cyan-500/50'
                      : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2.5">
                    <div className="w-12 h-12 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                      {member.customAvatarUrl ? (
                        <img src={member.customAvatarUrl} alt={member.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-lg font-bold font-display text-cyan-300">
                          {member.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-white text-sm truncate">
                          {member.name}
                        </h3>
                        <span className="text-[10px] font-mono-sci bg-slate-800 text-cyan-300 px-1.5 py-0.5 rounded">
                          Lv.{member.level}
                        </span>
                      </div>

                      <div className="flex items-center space-x-1.5 mt-0.5">
                        <span className="text-[10px] font-mono-sci uppercase text-slate-400">
                          {member.role}
                        </span>
                        {isFatigued ? (
                          <span className="text-[9px] font-mono-sci text-amber-400 bg-amber-950/60 px-1 rounded border border-amber-800/40">
                            Fatigued
                          </span>
                        ) : (
                          <span className="text-[9px] font-mono-sci text-emerald-400 bg-emerald-950/60 px-1 rounded border border-emerald-800/40">
                            Rested
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Stat Mini Bars */}
                  <div className="grid grid-cols-5 gap-1 text-[9px] font-mono-sci text-center">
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
                  <span className="text-[10px] block opacity-60">Reserved for Alien / Distress Recruits</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Selected Officer Detail */}
        {activeCrew && (
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl sticky top-20">
              <div className="flex items-start justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center space-x-3">
                  <div className="relative group">
                    <div className="w-14 h-14 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden">
                      {activeCrew.customAvatarUrl ? (
                        <img src={activeCrew.customAvatarUrl} alt={activeCrew.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl font-bold font-display text-cyan-300">
                          {activeCrew.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      )}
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
                    <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider">
                      CREW DOSSIER
                    </span>
                    <h2 className="text-xl font-display font-bold text-white">
                      {activeCrew.name}
                    </h2>
                    <span className="text-xs font-mono-sci text-slate-400">
                      Level {activeCrew.level} {activeCrew.role} • {activeCrew.xp} XP
                    </span>
                  </div>
                </div>
              </div>

              {/* Background */}
              <div className="my-4">
                <span className="text-[11px] font-mono-sci text-slate-400 block mb-1">
                  Background
                </span>
                <p className="bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 text-xs text-slate-300 leading-relaxed font-sans">
                  {activeCrew.background}
                </p>
              </div>

              {/* 5 Stats */}
              <div className="space-y-2 mb-4 font-mono-sci text-xs">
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

              {/* Traits & Gear */}
              <div className="grid grid-cols-2 gap-3 text-xs font-mono-sci">
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 block mb-1">TRAITS</span>
                  <div className="space-y-1">
                    {activeCrew.traits.map(t => (
                      <div key={t} className="text-cyan-300 text-[11px] leading-tight">
                        • {t}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 block mb-1">EQUIPMENT</span>
                  <div className="space-y-1">
                    {activeCrew.equipment.map(e => (
                      <div key={e} className="text-amber-200 text-[11px] leading-tight">
                        • {e}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
