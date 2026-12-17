import React, { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { soundManager } from '../utils/sound';

interface CodexModalProps {
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({ onClose }) => {
  const [section, setSection] = useState<'ships' | 'crew' | 'missions' | 'quadrants' | 'civs'>('ships');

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
                Official Rules, Ship Classes, Roster Roles, Missions, and Civilizations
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
        <div className="px-5 pt-3 border-b border-slate-800 bg-slate-950/40 flex flex-wrap gap-1.5">
          <button
            onClick={() => { soundManager.playClick(); setSection('ships'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors ${
              section === 'ships' ? 'border-cyan-400 text-cyan-300 bg-slate-900' : 'border-transparent text-slate-400'
            }`}
          >
            Starships &amp; Compartments
          </button>
          <button
            onClick={() => { soundManager.playClick(); setSection('crew'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors ${
              section === 'crew' ? 'border-cyan-400 text-cyan-300 bg-slate-900' : 'border-transparent text-slate-400'
            }`}
          >
            Crew Roles &amp; Fatigue
          </button>
          <button
            onClick={() => { soundManager.playClick(); setSection('missions'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors ${
              section === 'missions' ? 'border-cyan-400 text-cyan-300 bg-slate-900' : 'border-transparent text-slate-400'
            }`}
          >
            9 Mission Archetypes
          </button>
          <button
            onClick={() => { soundManager.playClick(); setSection('quadrants'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors ${
              section === 'quadrants' ? 'border-cyan-400 text-cyan-300 bg-slate-900' : 'border-transparent text-slate-400'
            }`}
          >
            Arkuma Quadrants &amp; Gateways
          </button>
          <button
            onClick={() => { soundManager.playClick(); setSection('civs'); }}
            className={`py-2 px-3 text-xs font-mono-sci rounded-t-lg border-b-2 font-bold transition-colors ${
              section === 'civs' ? 'border-cyan-400 text-cyan-300 bg-slate-900' : 'border-transparent text-slate-400'
            }`}
          >
            Alien Civilizations &amp; Morality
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
              <h3 className="text-base font-display font-bold text-white">Crew Statistics &amp; Exhaustion Rules</h3>
              <p>
                Every crew member has 5 core disciplines (1–100): <strong>Science, Diplomacy, Engineering, Security, Medicine</strong>, along with personal specialty traits that influence expedition outcomes. Ships launch with 6 starting crew members and 2 vacant berths for recruits.
              </p>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="text-amber-300 font-bold font-mono-sci block">Rule: Step Fatigue &amp; Mission Stress</span>
                <p>
                  After each mission step completed, a crew member should rest for one step. Assigning an officer to consecutive steps inflicts a noticeable fatigue penalty on performance—escalating with back-to-back exhaustion—unless they possess the <em>Leader</em> trait granting immunity to exhaustion.
                </p>
                <p>
                  Meanwhile, away-team missions and transit hazards accumulate shipboard <strong>Stress</strong>. Elevated stress drains crew morale and degrades mission readiness. Use the <strong>Rest Crew</strong> action on the <strong>Ship Status</strong> page—consuming 15 Food Rations gathered from planet surveys, mission rewards, or Sol Base—to lower stress, restore morale, and clear fatigue.
                </p>
              </div>
            </div>
          )}

          {section === 'missions' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-bold text-white">9 Mission Archetypes</h3>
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
            </div>
          )}

          {section === 'quadrants' && (
            <div className="space-y-4">
              <h3 className="text-base font-display font-bold text-white">The 4 Quadrants of Arkuma Galaxy</h3>
              <p>
                <strong>Arkuma Galaxy</strong> is divided into four vast, hyperlane-linked quadrants: <strong>Alpha</strong>, <strong>Beta</strong>, <strong>Charlie</strong>, and <strong>Delta</strong>. Travelling within a quadrant relies on uncharted hyperlane corridors—each star system&apos;s outgoing hyperlanes unlock only after every planet orbiting that star is fully surveyed.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono-sci text-xs">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-cyan-400 font-bold block mb-1">ALPHA QUADRANT</span>
                  Starting sector anchored by Sol (Earth Base). Survey every Alpha system and construct the Alpha Quadrant Gateway to open Beta.
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-amber-300 font-bold block mb-1">BETA QUADRANT</span>
                  Unlocks once all Alpha systems are surveyed and the Alpha Gateway is operational. Complete Beta and build its Gateway to reach Charlie.
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-indigo-300 font-bold block mb-1">CHARLIE QUADRANT</span>
                  Unlocks once both Alpha and Beta are completely surveyed and linked by two operational Gateways.
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-rose-300 font-bold block mb-1">DELTA QUADRANT</span>
                  Unlocks only after Alpha, Beta, and Charlie are all fully surveyed and three Quadrant Gateways stand operational.
                </div>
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
