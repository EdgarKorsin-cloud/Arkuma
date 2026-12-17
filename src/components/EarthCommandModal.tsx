import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { 
  Building2, 
  X, 
  Layers,
  ArrowUpRight,
  Zap,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { soundManager } from '../utils/sound';
import {
  RELAY_OUTPOST_COST,
  canAffordRelayOutpost
} from '../data/outposts';
import {
  QUADRANT_ORDER,
  QUADRANT_META,
  QUADRANT_GATEWAY_COST,
  normalizeQuadrantGateways,
  canAffordQuadrantGateway,
  getQuadrantSurveyProgress,
  getQuadrantUnlockStatus
} from '../utils/quadrants';
import { QuadrantId } from '../types/game';

interface EarthCommandModalProps {
  onClose: () => void;
}

export const EarthCommandModal: React.FC<EarthCommandModalProps> = ({ onClose }) => {
  const { state, buildRelayOutpost, buildQuadrantGateway } = useGame();
  const { earthInventory, pastJourneys } = state;
  const [relayFeedback, setRelayFeedback] = useState<string | null>(null);
  const [gatewayFeedback, setGatewayFeedback] = useState<string | null>(null);

  const canBuildRelay = canAffordRelayOutpost(earthInventory);
  const gateways = normalizeQuadrantGateways(earthInventory.quadrantGateways);
  const canAffordGateway = canAffordQuadrantGateway(earthInventory);

  const handleBuildOutpost = () => {
    const res = buildRelayOutpost();
    setRelayFeedback(res.message);
    setTimeout(() => setRelayFeedback(null), 4000);
  };

  const handleBuildGateway = (quadrant: QuadrantId) => {
    const res = buildQuadrantGateway(quadrant);
    setGatewayFeedback(res.message);
    setTimeout(() => setGatewayFeedback(null), 4000);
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
                United Earth Command &amp; Meta-Inventory
              </h2>
              <span className="text-xs font-mono-sci text-slate-400">
                Sol Orbital Base • Banked Resources &amp; Relic Archives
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

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 font-mono-sci text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-950/60 text-cyan-400 flex items-center justify-center font-bold">
                  D
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">DILITHIUM</span>
                  <span className="text-sm font-bold text-cyan-300 tabular-nums">{earthInventory.dilithium}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center font-bold">
                  A
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">ALLOY</span>
                  <span className="text-sm font-bold text-white tabular-nums">{earthInventory.alloy}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-purple-950/60 text-purple-400 flex items-center justify-center font-bold">
                  Q
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">QUANTUM CORES</span>
                  <span className="text-sm font-bold text-purple-300 tabular-nums">{earthInventory.quantumCores}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-950/60 text-emerald-400 flex items-center justify-center font-bold">
                  B
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">BIO-SAMPLES</span>
                  <span className="text-sm font-bold text-emerald-300 tabular-nums">{earthInventory.bioSamples}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-amber-950/60 text-amber-400 flex items-center justify-center font-bold">
                  D
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">DATA DISKS</span>
                  <span className="text-sm font-bold text-amber-300 tabular-nums">{earthInventory.dataDisks}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-teal-950/60 text-teal-400 flex items-center justify-center font-bold">
                  F
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">FOOD RATIONS</span>
                  <span className="text-sm font-bold text-teal-300 tabular-nums">{earthInventory.food ?? 120}</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-yellow-950/60 text-yellow-400 flex items-center justify-center font-bold">
                  C
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">CREDITS</span>
                  <span className="text-sm font-bold text-yellow-300 tabular-nums">{earthInventory.credits}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Deep-Space Station Construction */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono-sci uppercase mb-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Deep Space Relay Construction • Strategic Mega-Project</span>
                </div>
                <h3 className="text-base font-display font-bold text-white">
                  Sub-Space Comms Outpost ({earthInventory.outpostsBuilt} Active)
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-lg">
                  Constructing a permanent relay station requires stockpiling minerals across multiple 5-year expeditions (typically 3+ voyages). Each active relay accelerates hyperlane travel speeds and boosts planetary survey yields.
                </p>
              </div>

              <button
                onClick={handleBuildOutpost}
                disabled={!canBuildRelay}
                className={`px-4 py-2.5 rounded-lg text-xs font-mono-sci font-bold flex items-center space-x-1.5 shrink-0 transition-colors ${
                  canBuildRelay
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Construct Relay</span>
              </button>
            </div>

            {/* Required Material Progress Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-800/80 font-mono-sci text-[11px]">
              <div className="bg-slate-900/70 px-3 py-2 rounded-lg border border-slate-800">
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">Alloy</span>
                  <span className={earthInventory.alloy >= RELAY_OUTPOST_COST.alloy ? 'text-emerald-400 font-bold' : 'text-white font-bold'}>
                    {earthInventory.alloy} / {RELAY_OUTPOST_COST.alloy}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${earthInventory.alloy >= RELAY_OUTPOST_COST.alloy ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    style={{ width: `${Math.min(100, Math.round((earthInventory.alloy / RELAY_OUTPOST_COST.alloy) * 100))}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-900/70 px-3 py-2 rounded-lg border border-slate-800">
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">Dilithium</span>
                  <span className={earthInventory.dilithium >= RELAY_OUTPOST_COST.dilithium ? 'text-emerald-400 font-bold' : 'text-cyan-300 font-bold'}>
                    {earthInventory.dilithium} / {RELAY_OUTPOST_COST.dilithium}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${earthInventory.dilithium >= RELAY_OUTPOST_COST.dilithium ? 'bg-emerald-500' : 'bg-cyan-400'}`}
                    style={{ width: `${Math.min(100, Math.round((earthInventory.dilithium / RELAY_OUTPOST_COST.dilithium) * 100))}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-900/70 px-3 py-2 rounded-lg border border-slate-800">
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">Quantum Cores</span>
                  <span className={earthInventory.quantumCores >= RELAY_OUTPOST_COST.quantumCores ? 'text-emerald-400 font-bold' : 'text-purple-300 font-bold'}>
                    {earthInventory.quantumCores} / {RELAY_OUTPOST_COST.quantumCores}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${earthInventory.quantumCores >= RELAY_OUTPOST_COST.quantumCores ? 'bg-emerald-500' : 'bg-purple-400'}`}
                    style={{ width: `${Math.min(100, Math.round((earthInventory.quantumCores / RELAY_OUTPOST_COST.quantumCores) * 100))}%` }}
                  />
                </div>
              </div>
            </div>

            {earthInventory.outpostsBuilt > 0 && (
              <div className="text-[11px] font-mono-sci text-emerald-300 bg-emerald-950/30 border border-emerald-800/50 rounded-lg px-3 py-1.5">
                Active Relay Network Online ({earthInventory.outpostsBuilt} Stations): Accelerating hyperlane transit and amplifying survey resource extraction.
              </div>
            )}

            {relayFeedback && (
              <div className="text-[11px] font-mono-sci text-cyan-200 bg-cyan-950/50 border border-cyan-700/60 rounded-lg px-3 py-1.5">
                {relayFeedback}
              </div>
            )}
          </div>

          {/* Arkuma Quadrant Gateways Panel */}
          <div className="bg-slate-950 p-4 rounded-xl border border-indigo-900/60 space-y-3">
            <div>
              <div className="flex items-center space-x-2 text-indigo-300 text-xs font-mono-sci uppercase mb-1">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>Arkuma Galaxy Expansion • Inter-Quadrant Gateways</span>
              </div>
              <h3 className="text-base font-display font-bold text-white">
                Quadrant Gateways ({QUADRANT_ORDER.filter(q => gateways[q]).length} / 3 Built)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Arkuma spans 4 quadrants: Alpha, Beta, Charlie, and Delta. Every quadrant unlocks sequentially once all preceding quadrants are completely surveyed and equipped with operational Gateways ({QUADRANT_GATEWAY_COST.alloy} Alloy, {QUADRANT_GATEWAY_COST.dilithium} Dilithium, {QUADRANT_GATEWAY_COST.quantumCores} Q-Cores, {QUADRANT_GATEWAY_COST.dataDisks} Data).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono-sci text-xs">
              {QUADRANT_ORDER.map((qId) => {
                const qMeta = QUADRANT_META[qId];
                const qProgress = getQuadrantSurveyProgress(state.systems, qId);
                const qUnlock = getQuadrantUnlockStatus(state.systems, gateways, qId);
                const gwBuilt = gateways[qId];

                return (
                  <div
                    key={qId}
                    className={`p-3 rounded-lg border flex flex-col justify-between space-y-2 ${
                      qUnlock.unlocked
                        ? 'bg-slate-900/75 border-slate-700'
                        : 'bg-slate-900/40 border-slate-800/80 opacity-80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-white flex items-center space-x-1.5">
                          {qUnlock.unlocked ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          )}
                          <span>{qMeta.label} Quadrant</span>
                        </span>
                        <span className={`text-[10px] tabular-nums ${qProgress.isComplete ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
                          {qProgress.surveyedSystems}/{qProgress.totalSystems} Systems
                        </span>
                      </div>

                      {!qUnlock.unlocked && qUnlock.missingRequirements.length > 0 && (
                        <p className="text-[10px] text-rose-300 mt-1 leading-snug">
                          {qUnlock.missingRequirements[0]}
                        </p>
                      )}
                    </div>

                    {qMeta.requiresGatewayBuild ? (
                      gwBuilt ? (
                        <div className="text-[10px] text-emerald-300 bg-emerald-950/40 border border-emerald-700/50 rounded px-2 py-1 font-bold flex items-center space-x-1">
                          <Zap className="w-3 h-3 text-amber-300" />
                          <span>Gateway Operational</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!qUnlock.unlocked || !canAffordGateway}
                          onClick={() => handleBuildGateway(qId)}
                          className={`w-full py-1.5 px-2.5 rounded text-[11px] font-bold flex items-center justify-center space-x-1.5 transition-colors ${
                            qUnlock.unlocked && canAffordGateway
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>Build {qMeta.label} Gateway</span>
                        </button>
                      )
                    ) : (
                      <div className="text-[10px] text-cyan-300 bg-cyan-950/30 border border-cyan-800/50 rounded px-2 py-1">
                        Terminal Frontier Sector
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {gatewayFeedback && (
              <div className="text-[11px] font-mono-sci text-amber-200 bg-amber-950/50 border border-amber-700/60 rounded-lg px-3 py-1.5">
                {gatewayFeedback}
              </div>
            )}
          </div>

          {/* Past Journeys & MIA Vessels Archive */}
          <div>
            <span className="text-xs font-mono-sci uppercase text-slate-400 block mb-3">
              Historical Expeditions &amp; MIA Registry ({pastJourneys.length + (state.miaMissions?.length || 0)})
            </span>

            {state.miaMissions && state.miaMissions.length > 0 && (
              <div className="space-y-2 mb-3">
                {state.miaMissions.map(mia => (
                  <div
                    key={mia.id}
                    className={`p-3 rounded-lg border text-xs font-mono-sci flex items-center justify-between ${
                      mia.found
                        ? 'bg-emerald-950/25 border-emerald-800/50'
                        : 'bg-rose-950/25 border-rose-800/50'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-white block font-display text-sm">
                        {mia.shipName} ({mia.shipClass} {mia.shipType})
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Lost Day {mia.dayLost} near {mia.systemName} • Cause: {mia.reason === 'fuel_depleted' ? 'Fuel Exhausted' : '5-Year Limit Exceeded'}
                      </span>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        Crew ({mia.crew.length}): {mia.crew.map(c => c.name).join(', ')}
                      </p>
                      {mia.found && mia.discoveredLocation && (
                        <p className="text-[10px] text-emerald-300 mt-0.5">
                          Located Day {mia.discoveredDay} at {mia.discoveredLocation}
                        </p>
                      )}
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      mia.found
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                        : 'bg-rose-950 text-rose-300 border border-rose-700/50'
                    }`}>
                      {mia.found ? 'Found' : 'MIA — Unplayable'}
                    </span>
                  </div>
                ))}
              </div>
            )}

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
                      Outcome: <strong className={pj.outcome === 'returned' ? 'text-emerald-400' : pj.outcome === 'lost' ? 'text-rose-400' : 'text-amber-400'}>{pj.outcome.toUpperCase()}</strong> • Survived {pj.yearsSurvived} Years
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
