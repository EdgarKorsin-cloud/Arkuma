import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { BlockType, ShipBlock } from '../types/game';
import { 
  Rocket, 
  Shield, 
  Zap, 
  BatteryCharging, 
  Layers, 
  Plus, 
  ArrowUpCircle, 
  Trash2, 
  Wrench, 
  Sparkles,
  Home,
  FlaskConical,
  Swords,
  Coffee,
  X
} from 'lucide-react';
import { soundManager } from '../utils/sound';

export const ShipStatus: React.FC = () => {
  const { state, installBlock, upgradeBlock, removeBlock, repairShip } = useGame();
  const [selectedBlockIndex, setSelectedBlockIndex] = useState<number | null>(null);

  const selectedBlock: ShipBlock | null = 
    selectedBlockIndex !== null ? state.ship.blocks[selectedBlockIndex] : null;

  const getBlockColor = (type: BlockType) => {
    switch (type) {
      case 'Labs': return 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300';
      case 'Quarters': return 'bg-indigo-950/70 border-indigo-500/60 text-indigo-300';
      case 'Barracks': return 'bg-rose-950/70 border-rose-500/60 text-rose-300';
      case 'Amenities': return 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300';
      case 'Defenses': return 'bg-blue-950/70 border-blue-500/60 text-blue-300';
      case 'Power': return 'bg-amber-950/70 border-amber-500/60 text-amber-300';
      case 'Engines': return 'bg-sky-950/70 border-sky-500/60 text-sky-300';
      default: return 'bg-slate-900/40 border-slate-800 text-slate-500 hover:border-slate-700';
    }
  };

  const getBlockIcon = (type: BlockType) => {
    switch (type) {
      case 'Labs': return <FlaskConical className="w-3.5 h-3.5" />;
      case 'Quarters': return <Home className="w-3.5 h-3.5" />;
      case 'Barracks': return <Swords className="w-3.5 h-3.5" />;
      case 'Amenities': return <Coffee className="w-3.5 h-3.5" />;
      case 'Defenses': return <Shield className="w-3.5 h-3.5" />;
      case 'Power': return <Zap className="w-3.5 h-3.5" />;
      case 'Engines': return <BatteryCharging className="w-3.5 h-3.5" />;
      default: return <Plus className="w-3.5 h-3.5" />;
    }
  };

  const availableModuleTypes: { type: BlockType; name: string; desc: string; icon: React.ReactNode }[] = [
    { type: 'Labs', name: 'Science Laboratory', desc: '+15 Science & Engineering mission check potential', icon: <FlaskConical className="w-4 h-4 text-cyan-400" /> },
    { type: 'Quarters', name: 'Crew Quarters', desc: '+2 Extra crew member capacity', icon: <Home className="w-4 h-4 text-indigo-400" /> },
    { type: 'Barracks', name: 'Security Barracks', desc: '+15 Security & Combat mission check potential', icon: <Swords className="w-4 h-4 text-rose-400" /> },
    { type: 'Amenities', name: 'Crew Amenities', desc: 'Accelerates fatigue recovery and protects morale', icon: <Coffee className="w-4 h-4 text-emerald-400" /> },
    { type: 'Defenses', name: 'Defensive Shield Grid', desc: '+18 Hull defense rating & protection', icon: <Shield className="w-4 h-4 text-blue-400" /> },
    { type: 'Power', name: 'Fusion / Antimatter Core', desc: '+14 Power damage rating & system operations', icon: <Zap className="w-4 h-4 text-amber-400" /> },
    { type: 'Engines', name: 'Sub-Warp Ion Drive', desc: '+12 Energy engine rating; reduces travel days', icon: <BatteryCharging className="w-4 h-4 text-sky-400" /> },
  ];

  const handleInstall = (type: BlockType) => {
    if (selectedBlockIndex === null) return;
    installBlock(selectedBlockIndex, type);
  };

  const handleUpgrade = () => {
    if (selectedBlockIndex === null) return;
    upgradeBlock(selectedBlockIndex);
  };

  const handleDismantle = () => {
    if (selectedBlockIndex === null) return;
    removeBlock(selectedBlockIndex);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider block">
            STARSHIP ARCHITECTURE & ENGINEERING
          </span>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide">
            {state.ship.name}
          </h1>
          <p className="text-sm text-slate-400 font-mono-sci">
            {state.ship.shipClass} Class • {state.ship.type} Type • {state.ship.blocks.length} Compartment Blocks
          </p>
        </div>

        {/* Hull Repair Dock */}
        <div className="flex items-center space-x-3 bg-slate-900 p-2 rounded-xl border border-slate-800">
          <div className="text-right">
            <span className="text-[10px] font-mono-sci text-slate-400 block">HULL INTEGRITY</span>
            <span className="text-sm font-mono-sci font-bold text-emerald-400">
              {state.ship.hullCurrent} / {state.ship.hullMax}
            </span>
          </div>

          <button
            onClick={() => repairShip()}
            disabled={state.ship.hullCurrent >= state.ship.hullMax}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono-sci font-bold flex items-center space-x-1.5 ${
              state.ship.hullCurrent < state.ship.hullMax
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Repair Hull</span>
          </button>
        </div>
      </div>

      {/* Top 3 Core Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-center text-emerald-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono-sci text-slate-400">Hull (Defense)</span>
            <div className="text-xl font-bold font-display text-white">{state.ship.hullMax}</div>
            <span className="text-[10px] text-emerald-400 font-mono-sci">
              +{state.ship.defensesCount * 18} from {state.ship.defensesCount} Defense blocks
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-amber-950/60 border border-amber-800/40 flex items-center justify-center text-amber-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono-sci text-slate-400">Power (Damage & Ops)</span>
            <div className="text-xl font-bold font-display text-white">{state.ship.power}</div>
            <span className="text-[10px] text-amber-400 font-mono-sci">
              +{state.ship.powerCount * 14} from {state.ship.powerCount} Power cores
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-sky-950/60 border border-sky-800/40 flex items-center justify-center text-sky-400">
            <BatteryCharging className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono-sci text-slate-400">Energy (Engine / Speed)</span>
            <div className="text-xl font-bold font-display text-white">{state.ship.energy}</div>
            <span className="text-[10px] text-sky-400 font-mono-sci">
              +{state.ship.enginesCount * 12} from {state.ship.enginesCount} Engine drives
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Blocks Matrix & Module Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Blocks Matrix (Left 8 cols) */}
        <div className="lg:col-span-8 bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base font-display font-bold text-white">
                Hull Compartment Matrix ({state.ship.blocks.length} Blocks)
              </h2>
            </div>
            <span className="text-xs font-mono-sci text-slate-400">
              Click a block to install or upgrade
            </span>
          </div>

          {/* Grid representation */}
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
            {state.ship.blocks.map((block, idx) => {
              const isSelected = selectedBlockIndex === idx;
              return (
                <div
                  key={block.id || idx}
                  onClick={() => { soundManager.playClick(); setSelectedBlockIndex(idx); }}
                  className={`p-2.5 rounded-lg border text-center cursor-pointer transition-all ${
                    getBlockColor(block.type)
                  } ${
                    isSelected ? 'ring-2 ring-cyan-400 scale-[1.03] shadow-lg' : ''
                  }`}
                >
                  <div className="flex items-center justify-center mb-1">
                    {getBlockIcon(block.type)}
                  </div>
                  <div className="text-[11px] font-bold font-display truncate">
                    {block.type === 'Empty' ? `Slot ${idx + 1}` : block.type}
                  </div>
                  <div className="text-[9px] font-mono-sci opacity-75">
                    {block.type === 'Empty' ? 'Open' : `Mk ${block.level}`}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active facilities summary */}
          <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-slate-800 text-xs font-mono-sci text-slate-400">
            <span className="px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-800/40">
              Labs: {state.ship.labsCount}
            </span>
            <span className="px-2 py-0.5 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-800/40">
              Quarters: {state.ship.quartersCount}
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-950/60 text-rose-300 border border-rose-800/40">
              Barracks: {state.ship.barracksCount}
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/40">
              Amenities: {state.ship.amenitiesCount}
            </span>
            <span className="px-2 py-0.5 rounded bg-blue-950/60 text-blue-300 border border-blue-800/40">
              Defenses: {state.ship.defensesCount}
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-800/40">
              Power: {state.ship.powerCount}
            </span>
            <span className="px-2 py-0.5 rounded bg-sky-950/60 text-sky-300 border border-sky-800/40">
              Engines: {state.ship.enginesCount}
            </span>
          </div>
        </div>

        {/* Selected Block Inspector & Action Hub (Right 4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl">
            {selectedBlockIndex !== null && selectedBlock ? (
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                  <div>
                    <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider">
                      COMPARTMENT #{selectedBlockIndex + 1}
                    </span>
                    <h3 className="text-lg font-display font-bold text-white">
                      {selectedBlock.name || `${selectedBlock.type} Module`}
                    </h3>
                  </div>

                  <button
                    onClick={() => setSelectedBlockIndex(null)}
                    className="p-1 rounded text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {selectedBlock.type !== 'Empty' ? (
                  <div className="space-y-4">
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono-sci space-y-1.5">
                      <div className="flex justify-between text-slate-400">
                        <span>Classification:</span>
                        <span className="text-cyan-300 font-bold">{selectedBlock.type}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Tech Level:</span>
                        <span className="text-white font-bold">Mark {selectedBlock.level}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Operational Status:</span>
                        <span className="text-emerald-400 font-bold">Active Online</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button
                        onClick={handleUpgrade}
                        className="py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono-sci text-xs font-bold flex items-center justify-center space-x-1 shadow transition-colors"
                      >
                        <ArrowUpCircle className="w-3.5 h-3.5" />
                        <span>Upgrade Mk {selectedBlock.level + 1}</span>
                      </button>

                      <button
                        onClick={handleDismantle}
                        className="py-2 px-3 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800/60 font-mono-sci text-xs font-bold flex items-center justify-center space-x-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Dismantle</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <span className="text-xs font-mono-sci text-slate-400 block mb-2">
                      Install New Facility Module:
                    </span>

                    <div className="space-y-2">
                      {availableModuleTypes.map((mod) => (
                        <div
                          key={mod.type}
                          onClick={() => handleInstall(mod.type)}
                          className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900 cursor-pointer transition-all flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-2.5">
                            {mod.icon}
                            <div>
                              <span className="text-xs font-bold text-white block">
                                {mod.name}
                              </span>
                              <span className="text-[10px] text-slate-400 line-clamp-1">
                                {mod.desc}
                              </span>
                            </div>
                          </div>

                          <Plus className="w-4 h-4 text-cyan-400 shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <Layers className="w-8 h-8 mx-auto mb-2 opacity-40 text-cyan-400" />
                <p className="text-xs font-mono-sci">
                  Select a compartment block on the hull matrix to view details, upgrade facilities, or construct modules.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
