import React, { useState } from 'react';
import { ShipModelOption, ShipType, ShipClass } from '../types/game';
import { SHIP_OPTIONS } from '../data/defaults';
import { 
  Rocket, 
  Shield, 
  Zap, 
  BatteryCharging, 
  Layers, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Sparkles,
  Info
} from 'lucide-react';
import { soundManager } from '../utils/sound';

interface ShipSelectionProps {
  onSelectShip: (selectedOption: ShipModelOption, shipName: string) => void;
  onBack: () => void;
}

export const ShipSelection: React.FC<ShipSelectionProps> = ({ onSelectShip, onBack }) => {
  const [selectedShipIndex, setSelectedShipIndex] = useState<number>(3); // Science Medium default
  const [shipName, setShipName] = useState<string>('USS Arkuma');
  const [filterType, setFilterType] = useState<string>('All');

  const filteredOptions = SHIP_OPTIONS.filter(opt => {
    if (filterType === 'All') return true;
    return opt.type === filterType;
  });

  const currentOption = SHIP_OPTIONS[selectedShipIndex];

  const handleChoose = () => {
    soundManager.playClick();
    onSelectShip(currentOption, shipName.trim() || 'USS Arkuma');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <button
            onClick={() => { soundManager.playClick(); onBack(); }}
            className="inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors mb-2 font-mono-sci"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Menu</span>
          </button>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide">
            Phase 1: Shipyard Commissioning
          </h1>
          <p className="text-sm text-slate-400">
            Select your starship foundation. Hull class, block capacity, and specialized systems determine expedition endurance.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center space-x-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800">
          {['All', 'Science', 'Military', 'Diplomacy'].map((type) => (
            <button
              key={type}
              onClick={() => { soundManager.playClick(); setFilterType(type); }}
              className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
                filterType === type 
                  ? 'bg-cyan-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Ship List & Selected Inspection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Ship Options List */}
        <div className="lg:col-span-7 space-y-3">
          <div className="text-xs font-mono-sci uppercase text-slate-400 flex items-center justify-between px-1">
            <span>Available Starship Blueprints ({filteredOptions.length})</span>
            <span>Document Specification Options</span>
          </div>

          <div className="space-y-3">
            {SHIP_OPTIONS.map((opt, idx) => {
              const isSelected = selectedShipIndex === idx;
              return (
                <div
                  key={`${opt.type}-${opt.shipClass}-${idx}`}
                  onClick={() => { soundManager.playClick(); setSelectedShipIndex(idx); }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/50'
                      : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        opt.type === 'Science' 
                          ? 'bg-cyan-950 text-cyan-400 border border-cyan-800/50' 
                          : opt.type === 'Military'
                          ? 'bg-rose-950 text-rose-400 border border-rose-800/50'
                          : 'bg-amber-950 text-amber-400 border border-amber-800/50'
                      }`}>
                        <Rocket className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-display font-bold text-white text-base">
                            {opt.shipClass} {opt.type}
                          </h3>
                          <span className="text-[10px] font-mono-sci px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">
                            +{opt.extraBlocks} Bonus Blocks
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                          {opt.description}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  {/* Quick Stat Pill */}
                  <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-800/60 text-xs font-mono-sci">
                    <div>
                      <span className="text-slate-500 text-[10px] block">BLOCKS</span>
                      <span className="text-cyan-300 font-bold">{opt.totalBlocks}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">HULL</span>
                      <span className="text-emerald-400 font-bold">{opt.hullBonus}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">POWER</span>
                      <span className="text-amber-400 font-bold">{opt.powerBonus}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">ENERGY</span>
                      <span className="text-sky-400 font-bold">{opt.energyBonus}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Model Inspection & Name Assignment */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 sticky top-20 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-mono-sci text-cyan-400 uppercase tracking-widest block">
                  COMMISSION SPECIFICATIONS
                </span>
                <h2 className="text-xl font-display font-bold text-white">
                  {currentOption.shipClass} {currentOption.type} Class
                </h2>
              </div>
              <div className="px-2.5 py-1 rounded bg-cyan-950 border border-cyan-800 text-cyan-300 font-mono-sci text-xs font-bold">
                {currentOption.totalBlocks} Blocks
              </div>
            </div>

            {/* Custom Ship Name Input */}
            <div className="my-4">
              <label className="block text-xs font-mono-sci text-slate-300 mb-1.5">
                Vessel Registry Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={shipName}
                  onChange={(e) => setShipName(e.target.value)}
                  placeholder="e.g. USS Arkuma"
                  maxLength={28}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2 text-white font-mono-sci text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                />
              </div>
            </div>

            {/* Vessel Description */}
            <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed mb-4">
              {currentOption.description}
            </div>

            {/* Block Structure Breakdown */}
            <div className="space-y-2 mb-4">
              <span className="text-[11px] font-mono-sci text-slate-400 flex items-center">
                <Layers className="w-3.5 h-3.5 mr-1 text-cyan-400" />
                Compartment Allocations ({currentOption.totalBlocks} Blocks)
              </span>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-2 font-mono-sci">
                <div className="flex justify-between text-slate-300">
                  <span>Base Class Hull:</span>
                  <span className="text-white font-semibold">{currentOption.baseBlocks} Blocks</span>
                </div>
                <div className="flex justify-between text-cyan-400">
                  <span>{currentOption.type} Specialty Bonus:</span>
                  <span className="font-semibold">+{currentOption.extraBlocks} Blocks</span>
                </div>
                
                <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                  {currentOption.type === 'Science' && (
                    <p className="text-cyan-300">★ Extra power facility, +12 research potential, attracts Science specialists.</p>
                  )}
                  {currentOption.type === 'Military' && (
                    <p className="text-rose-300">★ Extra Defense Features x2, prebuilt Barrack, attracts Security & Command specialists.</p>
                  )}
                  {currentOption.type === 'Diplomacy' && (
                    <p className="text-amber-300">★ Extra quarters, Crew amenities, +6 blocks, attracts Command & Diplomat specialists.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Core Stats Progress */}
            <div className="space-y-3 mb-6 font-mono-sci text-xs">
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span className="flex items-center text-emerald-400">
                    <Shield className="w-3.5 h-3.5 mr-1" /> Hull (Defense)
                  </span>
                  <span className="text-white font-bold">{currentOption.hullBonus}</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${(currentOption.hullBonus / 160) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span className="flex items-center text-amber-400">
                    <Zap className="w-3.5 h-3.5 mr-1" /> Power (Damage / Systems)
                  </span>
                  <span className="text-white font-bold">{currentOption.powerBonus}</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full" style={{ width: `${(currentOption.powerBonus / 160) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span className="flex items-center text-sky-400">
                    <BatteryCharging className="w-3.5 h-3.5 mr-1" /> Energy (Engine / Travel Speed)
                  </span>
                  <span className="text-white font-bold">{currentOption.energyBonus}</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-sky-500 h-full" style={{ width: `${(currentOption.energyBonus / 160) * 100}%` }} />
                </div>
              </div>
            </div>

            {/* Next Step Button */}
            <button
              onClick={handleChoose}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-display font-bold tracking-wide flex items-center justify-center space-x-2 shadow-lg shadow-cyan-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <span>Confirm Ship & Assemble Crew</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
