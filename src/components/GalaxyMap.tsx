import React, { useState, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { StarSystem, Planet } from '../types/game';
import { 
  Rocket, 
  Compass, 
  Globe, 
  ShieldAlert, 
  Sparkles, 
  Clock, 
  MapPin, 
  Navigation, 
  ChevronRight, 
  AlertTriangle,
  Layers,
  Crosshair,
  Wrench,
  ZoomIn,
  ZoomOut,
  Maximize2
} from 'lucide-react';
import { soundManager } from '../utils/sound';

interface GalaxyMapProps {
  onStartMission: (missionId: string) => void;
}

export const GalaxyMap: React.FC<GalaxyMapProps> = ({ onStartMission }) => {
  const { state, travelToSystem, travelToPlanet, salvageDebris } = useGame();
  const [selectedSystemId, setSelectedSystemId] = useState<string>(state.currentSystemId);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [travelFeedback, setTravelFeedback] = useState<string | null>(null);

  const currentSystem = state.systems.find(s => s.id === state.currentSystemId) || state.systems[0];
  const inspectedSystem = state.systems.find(s => s.id === selectedSystemId) || currentSystem;

  // Calculate distance between current and inspected system in days
  const calculateDays = (fromSys: StarSystem, toSys: StarSystem) => {
    if (fromSys.id === toSys.id) return 0;
    const dx = fromSys.x - toSys.x;
    const dy = fromSys.y - toSys.y;
    const rawDist = Math.sqrt(dx * dx + dy * dy);
    const engineFactor = Math.max(0.7, 1 - ((state.ship.energy - 100) * 0.002));
    const daysRaw = Math.round(((rawDist / 900) * 670 + 30) * engineFactor);
    return Math.min(700, Math.max(30, daysRaw));
  };

  const travelDays = calculateDays(currentSystem, inspectedSystem);
  const arrivalDay = state.currentDay + travelDays;
  const isTooLong = arrivalDay > state.maxJourneyDays;

  const handleTravel = (targetSysId: string) => {
    const res = travelToSystem(targetSysId);
    setTravelFeedback(res.message);
    setTimeout(() => setTravelFeedback(null), 4000);
  };

  const handlePlanetTravel = (planetId: string) => {
    travelToPlanet(planetId);
  };

  const getSpectralColor = (type: StarSystem['spectralType']) => {
    switch (type) {
      case 'O': return '#38bdf8'; // Blue
      case 'B': return '#818cf8'; // Deep blue
      case 'A': return '#f8fafc'; // White
      case 'G': return '#facc15'; // Yellow (Sol)
      case 'K': return '#fb923c'; // Orange
      case 'M': return '#f87171'; // Red
      case 'Pulsar': return '#c084fc'; // Violet
      case 'Neutron': return '#22d3ee'; // Cyan
      default: return '#facc15';
    }
  };

  // Find nearest 3 neighbors for clean hyperlanes
  const hyperlanes: { from: StarSystem; to: StarSystem }[] = [];
  state.systems.forEach((sys, i) => {
    const sorted = [...state.systems]
      .filter(other => other.id !== sys.id)
      .sort((a, b) => {
        const da = Math.hypot(sys.x - a.x, sys.y - a.y);
        const db = Math.hypot(sys.x - b.x, sys.y - b.y);
        return da - db;
      });
    
    // Connect to 2 closest
    sorted.slice(0, 2).forEach(neighbor => {
      const exists = hyperlanes.some(
        h => (h.from.id === sys.id && h.to.id === neighbor.id) || (h.from.id === neighbor.id && h.to.id === sys.id)
      );
      if (!exists) {
        hyperlanes.push({ from: sys, to: neighbor });
      }
    });
  });

  return (
    <div className="relative min-h-[calc(100vh-65px)] bg-slate-950 flex flex-col lg:flex-row overflow-hidden">
      {/* Galaxy Map Canvas / SVG Area */}
      <div 
        className="flex-1 relative h-[55vh] lg:h-auto overflow-hidden bg-slate-950 select-none cursor-grab active:cursor-grabbing"
        onMouseDown={(e) => {
          setIsPanning(true);
          setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
        }}
        onMouseMove={(e) => {
          if (isPanning) {
            setPanOffset({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
          }
        }}
        onMouseUp={() => setIsPanning(false)}
        onMouseLeave={() => setIsPanning(false)}
      >
        {/* Subtle coordinate grid overlay */}
        <div 
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle, #38bdf8 1px, transparent 1px)`,
            backgroundSize: '28px 28px'
          }}
        />

        {/* Map Controls */}
        <div className="absolute top-4 left-4 z-20 flex flex-col space-y-2">
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-1 flex items-center space-x-1 shadow-lg">
            <button
              onClick={() => { soundManager.playClick(); setZoomLevel(prev => Math.min(2, prev + 0.2)); }}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => { soundManager.playClick(); setZoomLevel(prev => Math.max(0.6, prev - 0.2)); }}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => { soundManager.playClick(); setZoomLevel(1); setPanOffset({ x: 0, y: 0 }); }}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
              title="Reset View"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] font-mono-sci text-slate-400">
            Sector 1: 30 Systems Charted
          </div>
        </div>

        {/* Feedback Alert toast */}
        {travelFeedback && (
          <div className="absolute top-4 right-4 z-30 bg-cyan-950/90 border border-cyan-500 text-cyan-200 px-4 py-2 rounded-lg font-mono-sci text-xs shadow-lg flex items-center space-x-2 animate-bounce">
            <Rocket className="w-4 h-4 text-cyan-400" />
            <span>{travelFeedback}</span>
          </div>
        )}

        {/* Interactive SVG Starfield */}
        <svg 
          className="w-full h-full"
          viewBox="0 0 1000 880"
          style={{
            transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`,
            transformOrigin: 'center center',
            transition: isPanning ? 'none' : 'transform 0.15s ease-out'
          }}
        >
          <defs>
            <radialGradient id="solGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
            <filter id="starGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Hyperlanes */}
          {hyperlanes.map((lane, idx) => (
            <line
              key={`lane-${idx}`}
              x1={lane.from.x}
              y1={lane.from.y}
              x2={lane.to.x}
              y2={lane.to.y}
              stroke="rgba(56, 189, 248, 0.18)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          ))}

          {/* Travel Line from Current to Inspected System */}
          {currentSystem.id !== inspectedSystem.id && (
            <line
              x1={currentSystem.x}
              y1={currentSystem.y}
              x2={inspectedSystem.x}
              y2={inspectedSystem.y}
              stroke="#38bdf8"
              strokeWidth="2"
              strokeDasharray="6 4"
              className="animate-pulse"
            />
          )}

          {/* Star System Nodes */}
          {state.systems.map((sys) => {
            const isCurrent = sys.id === state.currentSystemId;
            const isSelected = sys.id === selectedSystemId;
            const starColor = getSpectralColor(sys.spectralType);
            const isEarth = sys.id === 'sys-0';

            return (
              <g
                key={sys.id}
                className="cursor-pointer group"
                onClick={() => {
                  soundManager.playClick();
                  setSelectedSystemId(sys.id);
                }}
              >
                {/* Selection Rings */}
                {isSelected && (
                  <circle
                    cx={sys.x}
                    cy={sys.y}
                    r="19"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                    className="animate-spin"
                    style={{ transformOrigin: `${sys.x}px ${sys.y}px`, animationDuration: '8s' }}
                  />
                )}

                {/* Current Ship Position Ring */}
                {isCurrent && (
                  <circle
                    cx={sys.x}
                    cy={sys.y}
                    r="24"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="1.8"
                    opacity="0.8"
                    className="animate-ping"
                    style={{ transformOrigin: `${sys.x}px ${sys.y}px`, animationDuration: '3s' }}
                  />
                )}

                {/* Star Glow */}
                <circle
                  cx={sys.x}
                  cy={sys.y}
                  r={isEarth ? 12 : 9}
                  fill={starColor}
                  opacity="0.3"
                  filter="url(#starGlow)"
                />

                {/* Star Core */}
                <circle
                  cx={sys.x}
                  cy={sys.y}
                  r={isEarth ? 7 : 5}
                  fill={starColor}
                  className="transition-transform group-hover:scale-125"
                />

                {/* Debris / Derelict Marker from past voyages */}
                {sys.hasDebris && (
                  <g transform={`translate(${sys.x + 8}, ${sys.y - 12})`}>
                    <circle r="5" fill={sys.debrisSalvaged ? '#64748b' : '#f59e0b'} />
                    <text
                      y="2"
                      textAnchor="middle"
                      fontSize="6"
                      fill="#020617"
                      fontWeight="bold"
                    >
                      !
                    </text>
                  </g>
                )}

                {/* System Name Label */}
                <text
                  x={sys.x}
                  y={sys.y + 16}
                  textAnchor="middle"
                  fill={isSelected ? '#38bdf8' : isCurrent ? '#4ade80' : '#cbd5e1'}
                  fontSize="9"
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight={isSelected || isCurrent ? 'bold' : 'normal'}
                  className="pointer-events-none select-none drop-shadow"
                >
                  {sys.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="absolute bottom-3 left-4 z-20 bg-slate-950/80 backdrop-blur-sm border border-slate-800/80 rounded-lg px-3 py-1.5 flex items-center space-x-3 text-[10px] font-mono-sci text-slate-400">
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            <span>Current Vessel</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
            <span>Selected</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
            <span>Derelict Debris</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
            <span>Sol / Earth</span>
          </div>
        </div>
      </div>

      {/* Right Inspection & Planetary Orbital Panel */}
      <div className="w-full lg:w-96 bg-slate-900/95 border-t lg:border-t-0 lg:border-l border-slate-800 p-4 sm:p-5 flex flex-col justify-between overflow-y-auto max-h-[48vh] lg:max-h-[calc(100vh-65px)]">
        <div>
          {/* Header */}
          <div className="flex items-start justify-between pb-3 border-b border-slate-800">
            <div>
              <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider flex items-center">
                <Compass className="w-3 h-3 mr-1" />
                SYSTEM TELEMETRY
              </span>
              <h2 className="text-xl font-display font-bold text-white">
                {inspectedSystem.name}
              </h2>
              <div className="flex items-center space-x-2 text-xs font-mono-sci text-slate-400 mt-0.5">
                <span>Class {inspectedSystem.spectralType} Star</span>
                <span>•</span>
                <span>{inspectedSystem.planets.length} Planets</span>
                {inspectedSystem.id === state.currentSystemId && (
                  <>
                    <span>•</span>
                    <span className="text-emerald-400 font-bold">Vessel in Orbit</span>
                  </>
                )}
              </div>
            </div>

            <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-cyan-400">
              <Globe className="w-5 h-5" />
            </div>
          </div>

          {/* Travel Navigation Planner */}
          {inspectedSystem.id !== state.currentSystemId ? (
            <div className="my-4 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80">
              <div className="flex justify-between items-center text-xs font-mono-sci mb-2">
                <span className="text-slate-400 flex items-center">
                  <Navigation className="w-3.5 h-3.5 mr-1 text-cyan-400" />
                  Hyperlane Transit
                </span>
                <span className="text-cyan-300 font-bold">{travelDays} Days</span>
              </div>

              <div className="text-[11px] font-mono-sci text-slate-400 space-y-1 mb-3">
                <div className="flex justify-between">
                  <span>Current Date:</span>
                  <span>Day {state.currentDay} / 1825</span>
                </div>
                <div className="flex justify-between">
                  <span>Arrival Date:</span>
                  <span className={isTooLong ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                    Day {arrivalDay} / 1825
                  </span>
                </div>
                {isTooLong && (
                  <p className="text-[10px] text-rose-400 pt-1 flex items-center">
                    <AlertTriangle className="w-3 h-3 mr-1 shrink-0" />
                    Exceeds 5-Year Mandate threshold!
                  </p>
                )}
              </div>

              <button
                onClick={() => handleTravel(inspectedSystem.id)}
                className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-mono-sci text-xs font-bold flex items-center justify-center space-x-1.5 shadow-md shadow-cyan-600/20 transition-all"
              >
                <Rocket className="w-4 h-4" />
                <span>Engage Sub-Space Jump ({travelDays}d)</span>
              </button>
            </div>
          ) : (
            <div className="my-3 bg-emerald-950/30 border border-emerald-800/40 p-2.5 rounded-lg text-xs font-mono-sci text-emerald-300 flex items-center space-x-2">
              <MapPin className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>Arkuma is stationed here. Orbital systems online.</span>
            </div>
          )}

          {/* Derelict Ship / Debris Salvage from Past Expeditions */}
          {inspectedSystem.hasDebris && (
            <div className="mb-4 bg-amber-950/30 border border-amber-700/50 p-3 rounded-xl">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-amber-200">
                      {inspectedSystem.debrisName || 'Past Voyage Derelict'}
                    </h4>
                    <p className="text-[10px] text-slate-400">
                      Debris field from an earlier 5-year journey attempt.
                    </p>
                  </div>
                </div>

                {!inspectedSystem.debrisSalvaged ? (
                  <button
                    disabled={inspectedSystem.id !== state.currentSystemId}
                    onClick={() => salvageDebris(inspectedSystem.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono-sci font-bold flex items-center space-x-1 ${
                      inspectedSystem.id === state.currentSystemId
                        ? 'bg-amber-600 hover:bg-amber-500 text-white shadow'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Wrench className="w-3 h-3" />
                    <span>Salvage</span>
                  </button>
                ) : (
                  <span className="text-[10px] font-mono-sci text-slate-500 uppercase">
                    Salvaged
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Mission in this System */}
          {inspectedSystem.hasMission && (
            <div className="mb-4 bg-slate-950 p-3.5 rounded-xl border border-cyan-800/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono-sci uppercase text-cyan-400 font-semibold flex items-center">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Tactical Mission Detected
                </span>
                <span className="text-[10px] font-mono-sci px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/60">
                  Medium Flow
                </span>
              </div>

              <h4 className="text-sm font-bold text-white font-display mb-1">
                Investigation & Discovery at {inspectedSystem.name}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed mb-3">
                Unusual energy discharges have been detected in low orbit. Requires an away team of 4 specialists to investigate.
              </p>

              {inspectedSystem.id === state.currentSystemId ? (
                <button
                  onClick={() => onStartMission(inspectedSystem.missionId || `m-${inspectedSystem.id}`)}
                  className="w-full py-2.5 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono-sci text-xs font-bold flex items-center justify-center space-x-2 shadow-lg shadow-cyan-600/30 transition-colors"
                >
                  <Crosshair className="w-4 h-4" />
                  <span>Deploy Away Team (4 Specialists)</span>
                </button>
              ) : (
                <p className="text-[10px] font-mono-sci text-slate-500 text-center">
                  Must travel to system to commence mission.
                </p>
              )}
            </div>
          )}

          {/* Orbital Planets Breakdown (Up to 4 planets) */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono-sci uppercase text-slate-400 flex items-center">
              <Layers className="w-3 h-3 mr-1 text-cyan-400" />
              Orbital Bodies ({inspectedSystem.planets.length})
            </span>

            <div className="space-y-2">
              {inspectedSystem.planets.map((planet) => {
                const isSelectedPlanet = state.currentPlanetId === planet.id;
                const canOrbit = inspectedSystem.id === state.currentSystemId;

                return (
                  <div
                    key={planet.id}
                    className={`p-2.5 rounded-lg border text-xs font-mono-sci transition-colors ${
                      isSelectedPlanet
                        ? 'bg-cyan-950/40 border-cyan-500'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px]">
                          🪐
                        </div>
                        <div>
                          <span className="font-bold text-white block">
                            {planet.name}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {planet.type} • {planet.distanceFromStarDays}d transit
                          </span>
                        </div>
                      </div>

                      {canOrbit && (
                        <button
                          onClick={() => handlePlanetTravel(planet.id)}
                          className={`px-2 py-1 rounded text-[10px] font-bold transition-colors ${
                            isSelectedPlanet 
                              ? 'bg-cyan-500 text-slate-950' 
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {isSelectedPlanet ? 'In Orbit' : 'Transfer'}
                        </button>
                      )}
                    </div>

                    {/* Resources */}
                    <div className="flex items-center space-x-3 text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-800/60">
                      <span>Alloy: +{planet.resourcesYield.alloy}</span>
                      <span>Dilithium: +{planet.resourcesYield.dilithium}</span>
                      <span>Bio: +{planet.resourcesYield.bioSamples}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
