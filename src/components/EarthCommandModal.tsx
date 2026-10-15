import React from 'react';
import { useGame } from '../context/GameContext';
import { 
  Building2, 
  X, 
  Database, 
  Sparkles, 
  Compass, 
  ShieldCheck, 
  Cpu, 
  Flame, 
  Award,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { soundManager } from '../utils/sound';

interface EarthCommandModalProps {
  onClose: () => void;
}

export const EarthCommandModal: React.FC<EarthCommandModalProps> = ({ onClose }) => {
  const { state, addJournalEntry } = useGame();
  const { earthInventory, pastJourneys } = state;

  const handleBuildOutpost = () => {
    if (earthInventory.alloy < 40 || earthInventory.dilithium < 25) return;
    soundManager.playSuccess();
    earthInventory.alloy -= 40;
    earthInventory.dilithium -= 25;
    earthInventory.outpostsBuilt += 1;

    addJournalEntry(
      'Deep-Space Relay Constructed',
      'Sol Command',
      'Ship Log',
      `United Earth Command commissioned Outpost #${earthInventory.outpostsBuilt} using banked expedition minerals. Long-range hyperlane telemetry expanded.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-lg bg-cyan-950 border border-cyan-800/60 flex items-center justify-center text-cyan-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                United Earth Command & Meta-Inventory
              </h2>
              <span className="text-xs font-mono-sci text-slate-400">
                Sol Orbital Base • Banked Resources & Relic Archives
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

        {/* Content */}
        <div className="p-5 flex-1 overflow-y-auto space-y-6">
          {/* Earth Inventory Resource Cards */}
          <div>
            <span className="text-xs font-mono-sci uppercase text-slate-400 block mb-3">
              Banked Earth Resources (Persistent across 5-Year Voyages)
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono-sci text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-950/60 text-cyan-400 flex items-center justify-center font-bold">
                  D
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">DILITHIUM</span>
                  <span className="text-sm font-bold text-cyan-300">{earthInventory.dilithium}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center font-bold">
                  A
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">ALLOY</span>
                  <span className="text-sm font-bold text-white">{earthInventory.alloy}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-purple-950/60 text-purple-400 flex items-center justify-center font-bold">
                  Q
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">QUANTUM CORES</span>
                  <span className="text-sm font-bold text-purple-300">{earthInventory.quantumCores}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-950/60 text-emerald-400 flex items-center justify-center font-bold">
                  B
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">BIO-SAMPLES</span>
                  <span className="text-sm font-bold text-emerald-300">{earthInventory.bioSamples}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-amber-950/60 text-amber-400 flex items-center justify-center font-bold">
                  D
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">DATA DISKS</span>
                  <span className="text-sm font-bold text-amber-300">{earthInventory.dataDisks}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-yellow-950/60 text-yellow-400 flex items-center justify-center font-bold">
                  C
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">CREDITS</span>
                  <span className="text-sm font-bold text-yellow-300">{earthInventory.credits}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Deep-Space Station Construction */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono-sci uppercase mb-1">
                <Layers className="w-3.5 h-3.5" />
                <span>Deep Space Relay Construction</span>
              </div>
              <h3 className="text-base font-display font-bold text-white">
                Sub-Space Comms Outpost ({earthInventory.outpostsBuilt} Active)
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-md">
                Constructing outposts to distant systems reduces travel time and unlocks high-yield mining facilities.
              </p>
              <div className="text-[11px] font-mono-sci text-slate-400 mt-2">
                Cost: <span className="text-white font-bold">40 Alloy</span> + <span className="text-cyan-300 font-bold">25 Dilithium</span>
              </div>
            </div>

            <button
              onClick={handleBuildOutpost}
              disabled={earthInventory.alloy < 40 || earthInventory.dilithium < 25}
              className={`px-4 py-2.5 rounded-lg text-xs font-mono-sci font-bold flex items-center space-x-1.5 shrink-0 ${
                earthInventory.alloy >= 40 && earthInventory.dilithium >= 25
                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Construct Relay</span>
            </button>
          </div>

          {/* Past Journeys & Debris Archive */}
          <div>
            <span className="text-xs font-mono-sci uppercase text-slate-400 block mb-3">
              Historical Expeditions & Marked Ships ({pastJourneys.length})
            </span>

            <div className="space-y-2.5">
              {pastJourneys.map(pj => (
                <div
                  key={pj.id}
                  className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-xs font-mono-sci flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-white block font-display text-sm">
                      {pj.shipName}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Outcome: <strong className={pj.outcome === 'returned' ? 'text-emerald-400' : 'text-amber-400'}>{pj.outcome.toUpperCase()}</strong> • Survived {pj.yearsSurvived} Years
                    </span>
                    <p className="text-[11px] text-slate-300 mt-0.5">{pj.lootDescription}</p>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[10px] ${
                    pj.salvaged ? 'bg-slate-900 text-slate-500' : 'bg-amber-950 text-amber-300 border border-amber-800/40'
                  }`}>
                    {pj.salvaged ? 'Salvaged' : 'Active Debris'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
