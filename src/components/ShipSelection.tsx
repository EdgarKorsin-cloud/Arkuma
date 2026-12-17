import React, { useState } from 'react';
import { ShipModelOption } from '../types/game';
import { SHIP_OPTIONS } from '../data/defaults';
import { useGame } from '../context/GameContext';
import { 
  Shield, 
  Zap, 
  BatteryCharging, 
  Layers, 
  ArrowRight, 
  ArrowLeft, 
  Check,
  AlertTriangle,
  Ban,
  Coins
} from 'lucide-react';
import { soundManager } from '../utils/sound';
import { ShipArtwork2D } from './LowerDecksArt';
import {
  getDefaultAvailableShipName,
  getMiaLockedShipNames,
  getUnfoundMiaRecords
} from '../utils/mia';
import {
  FANTASY_COMMISSION_BUDGET,
  formatFantasyCredits,
  getShipBudgetCost
} from '../utils/crewTraits';

interface ShipSelectionProps {
  onSelectShip: (selectedOption: ShipModelOption, shipName: string) => void;
  onBack: () => void;
}

export const ShipSelection: React.FC<ShipSelectionProps> = ({ onSelectShip, onBack }) => {
  const { state } = useGame();
  const unfoundMias = getUnfoundMiaRecords(state.miaMissions);
  const lockedShipNames = getMiaLockedShipNames(state.miaMissions);

  const [selectedShipIndex, setSelectedShipIndex] = useState<number>(3); // Science Medium default
  const [shipName, setShipName] = useState<string>(() => getDefaultAvailableShipName(state.miaMissions));
  const [filterType, setFilterType] = useState<string>('All');

  const filteredOptions = SHIP_OPTIONS.filter(opt => {
    if (filterType === 'All') return true;
    return opt.type === filterType;
  });

  const currentOption = SHIP_OPTIONS[selectedShipIndex];
  const currentShipCost = getShipBudgetCost(currentOption);
  const remainingForCrew = FANTASY_COMMISSION_BUDGET - currentShipCost;
  const avgPerBerth = remainingForCrew / 6;
  const shipSharePct = Math.min(100, Math.round((currentShipCost / FANTASY_COMMISSION_BUDGET) * 100));

  const trimmedName = shipName.trim();
  const isShipNameMia = trimmedName.length > 0 && lockedShipNames.has(trimmedName.toLowerCase());

  const handleChoose = () => {
    if (isShipNameMia) {
      soundManager.playFailure();
      return;
    }
    soundManager.playClick();
    onSelectShip(currentOption, trimmedName || getDefaultAvailableShipName(state.miaMissions));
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
            <span>Return to Menu</span>
          </button>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide">
            Phase 1: Shipyard Commissioning
          </h1>
          <p className="text-sm text-slate-400">
            Allocate your <strong className="text-amber-300">{formatFantasyCredits(FANTASY_COMMISSION_BUDGET)}</strong> Commission Budget across hull class and your 6-officer roster.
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

      {/* Fantasy Commission Budget Bar */}
      <div className="mb-6 bg-slate-900/90 border border-amber-500/40 rounded-xl p-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-2.5">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-300">
              <Coins className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono-sci uppercase text-amber-400 tracking-wider block">
                Admiralty Fantasy Commission Cap
              </span>
              <span className="text-sm font-display font-bold text-white">
                {currentOption.shipClass} {currentOption.type} Hull Allocation
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono-sci tabular-nums">
            <div>
              <span className="text-slate-400 block text-[10px]">TOTAL CAP</span>
              <span className="text-white font-bold">{formatFantasyCredits(FANTASY_COMMISSION_BUDGET)}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">SHIP PRICE</span>
              <span className="text-amber-300 font-bold">-{formatFantasyCredits(currentShipCost)}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">CREW PURSE (6 BERTHS)</span>
              <span className="text-emerald-400 font-bold">{formatFantasyCredits(remainingForCrew)}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">AVG / OFFICER</span>
              <span className="text-cyan-300 font-bold">{formatFantasyCredits(avgPerBerth)}</span>
            </div>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden flex">
          <div
            className="bg-amber-400 h-full transition-all duration-300"
            style={{ width: `${shipSharePct}%` }}
            title={`Ship Cost: ${formatFantasyCredits(currentShipCost)}`}
          />
          <div
            className="bg-emerald-500/35 h-full flex-1"
            title={`Remaining for Crew: ${formatFantasyCredits(remainingForCrew)}`}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono-sci text-slate-400 mt-1.5">
          <span>Heavy flagships leave tighter officer budgets; Light hulls unlock elite all-star squads.</span>
          <span className="text-emerald-300 tabular-nums">{formatFantasyCredits(remainingForCrew)} Remaining for Phase 2 Crew</span>
        </div>
      </div>

      {/* Main Grid: Ship List & Selected Inspection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Ship Options List */}
        <div className="lg:col-span-7 space-y-3">
          <div className="text-xs font-mono-sci uppercase text-slate-400 flex items-center justify-between px-1">
            <span>Available Starship Blueprints ({filteredOptions.length})</span>
            <span>Transfer Valuation</span>
          </div>

          <div className="space-y-3">
            {SHIP_OPTIONS.map((opt, idx) => ({ opt, idx }))
              .filter(({ opt }) => filterType === 'All' || opt.type === filterType)
              .map(({ opt, idx }) => {
              const isSelected = selectedShipIndex === idx;
              const price = getShipBudgetCost(opt);
              const crewLeft = FANTASY_COMMISSION_BUDGET - price;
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
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      <div className={`w-16 h-12 rounded-lg overflow-hidden cel-frame shrink-0 relative ${
                        opt.type === 'Science' 
                          ? 'ring-1 ring-cyan-500/50' 
                          : opt.type === 'Military'
                          ? 'ring-1 ring-rose-500/50'
                          : 'ring-1 ring-amber-500/50'
                      }`}>
                        <ShipArtwork2D type={opt.type} shipClass={opt.shipClass} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="flex items-center flex-wrap gap-2">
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

                    <div className="flex items-center space-x-2 shrink-0">
                      <div className="text-right font-mono-sci tabular-nums">
                        <span className="text-xs font-bold text-amber-300 block">
                          {formatFantasyCredits(price)}
                        </span>
                        <span className="text-[9px] text-emerald-400 block">
                          Leaves {formatFantasyCredits(crewLeft)}
                        </span>
                      </div>
                      {isSelected && (
                        <span className="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quick Stat Row */}
                  <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-800/60 text-xs font-mono-sci tabular-nums">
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
              <div className="text-right font-mono-sci tabular-nums">
                <div className="px-2.5 py-1 rounded bg-amber-950/70 border border-amber-600/60 text-amber-300 text-xs font-bold">
                  {formatFantasyCredits(currentShipCost)}
                </div>
                <span className="text-[10px] text-cyan-300 block mt-1">{currentOption.totalBlocks} Blocks</span>
              </div>
            </div>

            {/* Featured 2D Retro-Futuristic Ship Illustration */}
            <div className="mt-4 relative rounded-xl overflow-hidden cel-frame bg-slate-950 aspect-[4/3]">
              <ShipArtwork2D
                type={currentOption.type}
                shipClass={currentOption.shipClass}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent px-3 py-2 flex items-center justify-between text-[10px] font-mono-sci">
                <span className="text-amber-300 font-bold uppercase">
                  {currentOption.shipClass} Frame · {currentOption.type} Spec
                </span>
                <span className="text-cyan-300">2D Hull Schematic</span>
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
                  placeholder="e.g. USS Arkuma-II"
                  maxLength={28}
                  className={`w-full bg-slate-950 border rounded-lg px-3.5 py-2 text-white font-mono-sci text-sm focus:outline-none focus:ring-1 ${
                    isShipNameMia
                      ? 'border-rose-500 focus:border-rose-400 focus:ring-rose-400'
                      : 'border-slate-700 focus:border-cyan-400 focus:ring-cyan-400'
                  }`}
                />
              </div>
              {isShipNameMia && (
                <p className="mt-1.5 text-[11px] font-mono-sci text-rose-400 flex items-center space-x-1">
                  <Ban className="w-3.5 h-3.5 shrink-0" />
                  <span>{trimmedName} is currently Missing in Action and cannot be recommissioned.</span>
                </p>
              )}
              {unfoundMias.length > 0 && (
                <div className="mt-2 p-2.5 rounded-lg bg-rose-950/30 border border-rose-800/50 text-[10px] font-mono-sci text-rose-200 flex items-start space-x-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    MIA Ships Unplayable: {unfoundMias.map(m => `${m.shipName} (Day ${m.dayLost})`).join(', ')}. (Survivors may still be discovered on future surveys and missions.)
                  </span>
                </div>
              )}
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

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-2 font-mono-sci tabular-nums">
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
            <div className="space-y-3 mb-6 font-mono-sci text-xs tabular-nums">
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
              disabled={isShipNameMia}
              className={`w-full py-3.5 px-4 rounded-xl font-display font-bold tracking-wide flex items-center justify-center space-x-2 transition-all ${
                isShipNameMia
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-lg shadow-cyan-500/25 transform hover:-translate-y-0.5'
              }`}
            >
              <span>{isShipNameMia ? 'Vessel Name MIA — Rename Ship' : `Draft 6 Crew (${formatFantasyCredits(remainingForCrew)} Left)`}</span>
              {!isShipNameMia && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
