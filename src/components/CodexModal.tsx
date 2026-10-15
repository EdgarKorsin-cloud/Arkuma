import React, { useState } from 'react';
import { BookOpen, X, Rocket, Users, Crosshair, Globe, Shield, Sparkles } from 'lucide-react';
import { soundManager } from '../utils/sound';

interface CodexModalProps {
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({ onClose }) => {
  const [section, setSection] = useState<'ships' | 'crew' | 'missions' | 'civs'>('ships');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                Arkuma Holocron & Codex
              </h2>
              <span className="text-xs font-mono-sci text-slate-400">
                Official Rules, Ship Classes, Roster Roles, Mission Flows, and Civilizations
              </span>
            </div>
          </div>

          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation tabs */}
        <div className="px-5 pt-3 border-b border-slate-800 bg-slate-950/40 flex space-x-2">
          <button
            onClick={() => { soundManager.playClick(); setSection('ships'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors ${
              section === 'ships' ? 'border-cyan-400 text-cyan-300 bg-slate-900' : 'border-transparent text-slate-400'
            }`}
          >
            Starships & Compartments
          </button>
          <button
            onClick={() => { soundManager.playClick(); setSection('crew'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors ${
              section === 'crew' ? 'border-cyan-400 text-cyan-300 bg-slate-900' : 'border-transparent text-slate-400'
            }`}
          >
            Crew Roles & Fatigue
          </button>
          <button
            onClick={() => { soundManager.playClick(); setSection('missions'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors ${
              section === 'missions' ? 'border-cyan-400 text-cyan-300 bg-slate-900' : 'border-transparent text-slate-400'
            }`}
          >
            9 Missions & Flow Diagrams
          </button>
          <button
            onClick={() => { soundManager.playClick(); setSection('civs'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors ${
              section === 'civs' ? 'border-cyan-400 text-cyan-300 bg-slate-900' : 'border-transparent text-slate-400'
            }`}
          >
            Alien Civilizations & Morality
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs font-sans leading-relaxed text-slate-300">
          {section === 'ships' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-bold text-white">3 Ship Types & 3 Classes</h3>
              <p>
                Ships come in 3 main types: <strong>Science</strong> (attracts scientists, more power, +12 blocks bonus), <strong>Military</strong> (attracts security/command, extra shields x2, prebuilt barracks), and <strong>Diplomacy</strong> (attracts command/diplomats, extra quarters and amenities, +6 blocks).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono-sci text-xs">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-cyan-400 font-bold block mb-1">LIGHT CLASS</span>
                  36 base blocks. Less shield, more power/energy, more space for science laboratories.
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-amber-400 font-bold block mb-1">MEDIUM CLASS</span>
                  42 base blocks. Balanced midpoint with prebuilt quarters and fusion power.
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-rose-400 font-bold block mb-1">HEAVY CLASS</span>
                  36 base blocks (+8 bonus). Heavy armor, high shield capacity, barracks and cargo focus.
                </div>
              </div>
            </div>
          )}

          {section === 'crew' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-bold text-white">Crew Statistics & Exhaustion Rules</h3>
              <p>
                Every crew member has 5 stats (1-100): <strong>Science, Diplomacy, Engineering, Security, Medicine</strong>. Ships launch with 6 starting crew members and 2 vacant berths for recruits.
              </p>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="text-amber-300 font-bold font-mono-sci block">Rule: Step Fatigue & Rest</span>
                <p>
                  After each mission step completed, a crew member must rest for one step. If assigned to two steps in a row, they suffer a severe fatigue penalty (-20% check chance), unless they have the <em>Leader</em> trait which grants immunity to exhaustion!
                </p>
              </div>
            </div>
          )}

          {section === 'missions' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-bold text-white">9 Mission Archetypes & Stage Graphs</h3>
              <ul className="list-disc pl-5 space-y-1 font-mono-sci text-xs">
                <li>Search and Rescue (Security, Engineering, Diplomacy)</li>
                <li>First Contact (Diplomacy, Security, Science)</li>
                <li>Diplomatic (Diplomacy, Engineering)</li>
                <li>Conquest (Security, Medicine, Command, Engineering)</li>
                <li>Mining (Engineering, Science, Command)</li>
                <li>Undercover Operation (Diplomacy, Command, Security)</li>
                <li>Investigation (Science, Engineering, Command)</li>
                <li>Building (Relay and station construction)</li>
                <li>Military Ops (Assault & defense gauntlets)</li>
              </ul>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono-sci">
                <span className="text-cyan-400 font-bold block mb-1">FLOW STRUCTURES</span>
                • Easy Flow: [Start] ➔ (Node 1) OR (Node 2) ➔ (Node 3) ➔ [Final]<br/>
                • Medium Flow: [Start] ➔ (Node 1) ➔ (Node 2) ➔ (Node 3) ➔ (Node 4) ➔ [Final]<br/>
                • Hard Flow: [Start] ➔ (Node 1) ➔ (Node 2) ➔ (Node 3) ➔ (Node 4) ➔ (Node 5) ➔ [Final]
              </div>
            </div>
          )}

          {section === 'civs' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-bold text-white">Civilizations & The Paragon/Rogue Scale</h3>
              <p>
                Three sentient civilizations inhabit the sector: <strong>Space Farers</strong> (Xylar Concordat), <strong>Non-space traveling but Advanced</strong> (Telarian Synth-Collective), and <strong>Non-space traveling not Advanced</strong> (Clan Korrak Prime).
              </p>
              <p>
                Every mission choice shifts your galactic alignment between <strong>Paragon (+100)</strong> and <strong>Rogue (-100)</strong>. Civilizations evaluate this score to decide whether to trade, aid in missions, or refuse contact.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
