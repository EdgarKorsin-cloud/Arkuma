import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { StarSystem, QuadrantId } from '../types/game';
import { 
  Rocket, 
  Compass, 
  Globe, 
  ShieldAlert, 
  Sparkles, 
  MapPin, 
  Navigation, 
  AlertTriangle,
  Layers,
  Crosshair,
  Wrench,
  ZoomIn,
  ZoomOut,
  Maximize2,
  CheckCircle2,
  Eye,
  Fuel,
  Home,
  Radio,
  Lock,
  Unlock,
  Route,
  X,
  Zap
} from 'lucide-react';
import { soundManager } from '../utils/sound';
import { getShipUpgradeBonuses } from '../data/shipUpgrades';
import { getOutpostBonuses } from '../data/outposts';
import {
  calculateJumpTravelDays,
  calculateJumpFuelBurn,
  calculateOrbitalFuelBurn,
  estimateRemainingRangeDays
} from '../utils/fuel';
import { PlanetArt2D, CrewPortrait2D } from './LowerDecksArt';
import {
  GALAXY_MAP_NAME,
  GALAXY_MAP_WIDTH,
  GALAXY_MAP_HEIGHT,
  getPlanetAvailablePct
} from '../data/defaults';
import {
  findShortestHyperlanePath,
  getHyperlaneTravelStatus,
  isHyperlaneUnlockedBetween,
  isSystemFullySurveyed
} from '../utils/hyperlanes';
import {
  QUADRANT_ORDER,
  QUADRANT_META,
  QUADRANT_GATEWAY_COST,
  normalizeQuadrantGateways,
  canAffordQuadrantGateway,
  getSystemQuadrant,
  getQuadrantSystems,
  getQuadrantSurveyProgress,
  getQuadrantUnlockStatus
} from '../utils/quadrants';

interface GalaxyMapProps {
  onStartMission: (missionId: string) => void;
}

export const GalaxyMap: React.FC<GalaxyMapProps> = ({ onStartMission }) => {
  const {
    state,
    travelToSystem,
    travelToPlanet,
    salvageDebris,
    refuelAtStation,
    dismissMiaDiscovery,
    buildQuadrantGateway,
    transitToQuadrant
  } = useGame();

  const shipQuadrant = getSystemQuadrant(state.currentSystemId);
  const [viewedQuadrant, setViewedQuadrant] = useState<QuadrantId>(shipQuadrant);
  const [selectedSystemId, setSelectedSystemId] = useState<string>(state.currentSystemId);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [travelFeedback, setTravelFeedback] = useState<string | null>(null);
  const [mapFilter, setMapFilter] = useState<'all' | 'uncharted' | 'visited'>('all');
  const touchGestureRef = useRef<{
    mode: 'none' | 'pan' | 'pinch';
    startX: number;
    startY: number;
    startDist: number;
    startZoom: number;
  }>({ mode: 'none', startX: 0, startY: 0, startDist: 0, startZoom: 1 });

  useEffect(() => {
    setViewedQuadrant(shipQuadrant);
    setSelectedSystemId(state.currentSystemId);
  }, [shipQuadrant, state.currentSystemId]);

  const quadrantSystems = getQuadrantSystems(state.systems, viewedQuadrant);
  const quadrantProgress = getQuadrantSurveyProgress(state.systems, viewedQuadrant);
  const gateways = normalizeQuadrantGateways(state.earthInventory.quadrantGateways);
  const viewedUnlock = getQuadrantUnlockStatus(
    state.systems,
    gateways,
    viewedQuadrant
  );
  const viewedMeta = QUADRANT_META[viewedQuadrant];
  const canAffordGateway = canAffordQuadrantGateway(state.earthInventory);

  const currentSystem = state.systems.find(s => s.id === state.currentSystemId) || state.systems[0];
  const inspectedSystem = state.systems.find(s => s.id === selectedSystemId) || currentSystem;

  const isSystemResearched = (sys: StarSystem) => {
    const allPlanetsSurveyed = sys.planets.length > 0 && sys.planets.every(p => p.visited);
    return Boolean(sys.missionCompleted || allPlanetsSurveyed);
  };

  const getSystemStatus = (sys: StarSystem): 'researched' | 'visited' | 'uncharted' => {
    if (isSystemResearched(sys)) return 'researched';
    if (sys.visited || sys.planets.some(p => p.visited)) return 'visited';
    return 'uncharted';
  };

  const visitedCount = quadrantSystems.filter(s => getSystemStatus(s) !== 'uncharted').length;
  const researchedCount = quadrantSystems.filter(s => getSystemStatus(s) === 'researched').length;
  const totalResearchedGalaxy = state.systems.filter(s => isSystemFullySurveyed(s)).length;
  const inspectedStatus = getSystemStatus(inspectedSystem);
  const inspectedQuadrant = getSystemQuadrant(inspectedSystem.id);
  const isCrossQuadrantTarget = inspectedQuadrant !== shipQuadrant;
  const inspectedSurveyedPlanets = inspectedSystem.planets.filter(p => p.visited).length;
  const inspectedAvgResourcePct = inspectedSystem.planets.length > 0
    ? Math.round(
        inspectedSystem.planets.reduce((sum, p) => sum + getPlanetAvailablePct(p), 0) /
          inspectedSystem.planets.length
      )
    : 0;

  const upgradeBonuses = getShipUpgradeBonuses(state.ship.upgrades);
  const outpostBonuses = getOutpostBonuses(state.earthInventory.outpostsBuilt);
  const totalSurveyYieldMultiplier =
    upgradeBonuses.surveyYieldMultiplier * (1 + outpostBonuses.miningYieldBonusPct / 100);

  const travelDays = calculateJumpTravelDays(
    currentSystem,
    inspectedSystem,
    state.ship.energy,
    state.earthInventory.outpostsBuilt
  );
  const jumpFuelBurn = calculateJumpFuelBurn(travelDays, state.ship.enginesCount, state.ship.upgrades);
  const isReturningHome = inspectedSystem.id === 'sys-0';
  const hasInsufficientFuel = state.ship.fuelCurrent < jumpFuelBurn;
  const effectiveTravelDays = travelDays;
  const arrivalDay = state.currentDay + effectiveTravelDays;
  const isTooLong = arrivalDay > state.maxJourneyDays || (arrivalDay >= state.maxJourneyDays && !isReturningHome);
  const fuelAfterJump = isReturningHome && !hasInsufficientFuel
    ? state.ship.fuelMax
    : Math.max(0, state.ship.fuelCurrent - jumpFuelBurn);
  const isMiaRiskJump = hasInsufficientFuel || isTooLong || (!isReturningHome && fuelAfterJump <= 0);
  const fuelMax = state.ship.fuelMax || 100;
  const fuelPercent = Math.max(0, Math.min(100, Math.round((state.ship.fuelCurrent / fuelMax) * 100)));
  const remainingRangeDays = estimateRemainingRangeDays(
    state.ship.fuelCurrent,
    state.ship.enginesCount,
    state.ship.upgrades
  );

  const showFeedback = (msg: string) => {
    setTravelFeedback(msg);
    setTimeout(() => setTravelFeedback(null), 4000);
  };

  const handleTravel = (targetSysId: string) => {
    const res = travelToSystem(targetSysId);
    showFeedback(res.message);
  };

  const handlePlanetTravel = (planetId: string) => {
    travelToPlanet(planetId);
  };

  const handleSelectQuadrant = (qId: QuadrantId) => {
    soundManager.playClick();
    setViewedQuadrant(qId);
    setPanOffset({ x: 0, y: 0 });
    if (qId === shipQuadrant) {
      setSelectedSystemId(state.currentSystemId);
    } else {
      setSelectedSystemId(QUADRANT_META[qId].entrySystemId);
    }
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

  const systemById = new Map<string, StarSystem>(quadrantSystems.map(s => [s.id, s]));
  const hyperlanes: { id: string; from: StarSystem; to: StarSystem }[] = [];
  const seenLaneKeys = new Set<string>();

  quadrantSystems.forEach((sys) => {
    (sys.neighbors || []).forEach((neighborId) => {
      const neighbor = systemById.get(neighborId);
      if (!neighbor || neighbor.id === sys.id) return;
      const key = sys.id < neighbor.id ? `${sys.id}__${neighbor.id}` : `${neighbor.id}__${sys.id}`;
      if (seenLaneKeys.has(key)) return;
      seenLaneKeys.add(key);
      hyperlanes.push({ id: key, from: sys, to: neighbor });
    });
  });

  const currentFullySurveyed = isSystemFullySurveyed(currentSystem);
  const currentSurveyedCount = currentSystem.planets.filter(p => p.visited).length;
  const laneTravelStatus = isCrossQuadrantTarget
    ? {
        canTravel: false,
        connected: false,
        reason: `Target lies in ${QUADRANT_META[inspectedQuadrant].label}. Use a Quadrant Gateway to transit quadrants first.`
      }
    : getHyperlaneTravelStatus(currentSystem, inspectedSystem);
  const shortestPathIds =
    !isCrossQuadrantTarget && currentSystem.id !== inspectedSystem.id
      ? findShortestHyperlanePath(quadrantSystems, currentSystem.id, inspectedSystem.id)
      : [];
  const nextHopSystem =
    shortestPathIds.length >= 2 ? systemById.get(shortestPathIds[1]) || null : null;

  const routeEdgeKeys = new Set<string>();
  for (let i = 0; i < shortestPathIds.length - 1; i++) {
    const a = shortestPathIds[i];
    const b = shortestPathIds[i + 1];
    routeEdgeKeys.add(a < b ? `${a}__${b}` : `${b}__${a}`);
  }

  return (
    <div className="relative min-h-[calc(100vh-65px)] bg-slate-950 flex flex-col lg:flex-row overflow-hidden">
      {/* Galaxy Map Canvas / SVG Area */}
      <div 
        className="flex-1 relative h-[55vh] lg:h-auto overflow-hidden bg-slate-950 select-none touch-none cursor-grab active:cursor-grabbing"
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
        onTouchStart={(e) => {
          if (e.touches.length === 1) {
            const t = e.touches[0];
            touchGestureRef.current = {
              mode: 'pan',
              startX: t.clientX - panOffset.x,
              startY: t.clientY - panOffset.y,
              startDist: 0,
              startZoom: zoomLevel
            };
          } else if (e.touches.length === 2) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            touchGestureRef.current = {
              mode: 'pinch',
              startX: 0,
              startY: 0,
              startDist: Math.hypot(dx, dy),
              startZoom: zoomLevel
            };
          }
        }}
        onTouchMove={(e) => {
          const g = touchGestureRef.current;
          if (g.mode === 'pan' && e.touches.length === 1) {
            const t = e.touches[0];
            setPanOffset({ x: t.clientX - g.startX, y: t.clientY - g.startY });
          } else if (g.mode === 'pinch' && e.touches.length === 2 && g.startDist > 0) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const dist = Math.hypot(dx, dy);
            const nextZoom = Math.min(2.2, Math.max(0.55, g.startZoom * (dist / g.startDist)));
            setZoomLevel(Number(nextZoom.toFixed(2)));
          }
        }}
        onTouchEnd={() => {
          touchGestureRef.current.mode = 'none';
        }}
      >
        {/* Subtle coordinate grid overlay */}
        <div 
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle, #38bdf8 1px, transparent 1px)`,
            backgroundSize: '28px 28px'
          }}
        />

        {/* Map Controls & Arkuma Quadrant Switcher */}
        <div
          className="absolute top-4 left-4 z-20 flex flex-col space-y-2 max-w-[calc(100%-2rem)]"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="bg-slate-900/95 border border-cyan-500/40 rounded-lg px-3 py-2 shadow-lg">
            <span className="text-[9px] font-mono-sci uppercase tracking-widest text-cyan-400 block">
              {GALAXY_MAP_NAME} · {viewedMeta.label} Quadrant
            </span>
            <h1 className="text-sm sm:text-base font-display font-bold text-white tracking-wide">
              {viewedMeta.fullName}
            </h1>
            <span className="text-[10px] font-mono-sci text-slate-400 tabular-nums">
              {quadrantSystems.length} Systems • Surveyed {quadrantProgress.surveyedSystems}/{quadrantProgress.totalSystems} • Arkuma Total {totalResearchedGalaxy}/{state.systems.length}
            </span>

            {/* 4-Quadrant Switcher */}
            <div className="mt-2 flex flex-wrap items-center gap-1">
              {QUADRANT_ORDER.map((qId) => {
                const qMeta = QUADRANT_META[qId];
                const qUnlock = getQuadrantUnlockStatus(state.systems, gateways, qId);
                const qProgress = getQuadrantSurveyProgress(state.systems, qId);
                const isViewed = viewedQuadrant === qId;
                const isShipHere = shipQuadrant === qId;
                const hasGw = gateways[qId];

                return (
                  <button
                    key={qId}
                    type="button"
                    onClick={() => handleSelectQuadrant(qId)}
                    className={`px-2 py-1 rounded text-[10px] font-mono-sci flex items-center space-x-1 border transition-colors ${
                      isViewed
                        ? 'bg-cyan-600 border-cyan-400 text-white font-bold shadow'
                        : qUnlock.unlocked
                        ? 'bg-slate-950/90 border-slate-700 text-slate-300 hover:border-cyan-500/60 hover:text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-500 hover:text-slate-300'
                    }`}
                    title={`${qMeta.label}: ${qProgress.surveyedSystems}/${qProgress.totalSystems} surveyed${hasGw ? ' • Gateway Online' : ''}`}
                  >
                    {!qUnlock.unlocked ? (
                      <Lock className="w-3 h-3 text-rose-400 shrink-0" />
                    ) : isShipHere ? (
                      <MapPin className="w-3 h-3 text-emerald-300 shrink-0" />
                    ) : (
                      <Unlock className="w-3 h-3 text-cyan-300 shrink-0" />
                    )}
                    <span>{qMeta.label}</span>
                    {hasGw && (
                      <Zap className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-1 flex items-center space-x-1 shadow-lg w-fit">
            <button
              onClick={() => { soundManager.playClick(); setZoomLevel(prev => Math.min(2.6, prev + 0.25)); }}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => { soundManager.playClick(); setZoomLevel(prev => Math.max(0.45, prev - 0.25)); }}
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
            <span className="px-2 text-[10px] font-mono-sci text-slate-400 tabular-nums">
              {zoomLevel.toFixed(2)}x
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] font-mono-sci text-slate-300 space-y-1 shadow-lg w-fit">
            <div>
              Visited: <span className="text-teal-300 font-bold tabular-nums">{visitedCount}/{quadrantSystems.length}</span> • Researched: <span className="text-emerald-400 font-bold tabular-nums">{researchedCount}/{quadrantSystems.length}</span>
            </div>
            <div className="flex items-center space-x-1 pt-0.5">
              {([
                { id: 'all', label: 'All' },
                { id: 'uncharted', label: 'Uncharted' },
                { id: 'visited', label: 'Visited / Researched' }
              ] as const).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => { soundManager.playClick(); setMapFilter(f.id); }}
                  className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                    mapFilter === f.id
                      ? 'bg-cyan-600 text-white font-bold'
                      : 'bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gateway Construction & Inter-Quadrant Transit Control */}
          {viewedUnlock.unlocked && (viewedQuadrant !== shipQuadrant || (viewedMeta.requiresGatewayBuild && !gateways[viewedQuadrant])) && (
            <div className="bg-slate-900/95 border border-indigo-500/50 rounded-lg px-3 py-2 shadow-lg max-w-xs space-y-2">
              {viewedQuadrant !== shipQuadrant && (
                <button
                  type="button"
                  onClick={() => {
                    const res = transitToQuadrant(viewedQuadrant);
                    showFeedback(res.message);
                  }}
                  className="w-full py-1.5 px-2.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-mono-sci text-[11px] font-bold flex items-center justify-center space-x-1.5 shadow"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>Transit Gateway to {viewedMeta.label}</span>
                </button>
              )}

              {viewedMeta.requiresGatewayBuild && !gateways[viewedQuadrant] && (
                <div className="space-y-1.5 text-[10px] font-mono-sci">
                  <div className="flex items-center justify-between text-amber-300 font-bold">
                    <span>{viewedMeta.label} Quadrant Gateway</span>
                    <span className={quadrantProgress.isComplete ? 'text-emerald-400' : 'text-slate-400'}>
                      {quadrantProgress.surveyedSystems}/{quadrantProgress.totalSystems} Surveyed
                    </span>
                  </div>
                  <p className="text-slate-400 leading-snug">
                    Required with full quadrant survey to unlock the next frontier:
                  </p>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 tabular-nums text-[10px] bg-slate-950/75 border border-slate-800 rounded px-2 py-1.5">
                    <span className={state.earthInventory.alloy >= QUADRANT_GATEWAY_COST.alloy ? 'text-emerald-300' : 'text-slate-300'}>
                      Alloy: {state.earthInventory.alloy}/{QUADRANT_GATEWAY_COST.alloy}
                    </span>
                    <span className={state.earthInventory.dilithium >= QUADRANT_GATEWAY_COST.dilithium ? 'text-emerald-300' : 'text-slate-300'}>
                      Dilithium: {state.earthInventory.dilithium}/{QUADRANT_GATEWAY_COST.dilithium}
                    </span>
                    <span className={state.earthInventory.quantumCores >= QUADRANT_GATEWAY_COST.quantumCores ? 'text-emerald-300' : 'text-slate-300'}>
                      Q-Cores: {state.earthInventory.quantumCores}/{QUADRANT_GATEWAY_COST.quantumCores}
                    </span>
                    <span className={state.earthInventory.dataDisks >= QUADRANT_GATEWAY_COST.dataDisks ? 'text-emerald-300' : 'text-slate-300'}>
                      Data: {state.earthInventory.dataDisks}/{QUADRANT_GATEWAY_COST.dataDisks}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!canAffordGateway}
                    onClick={() => {
                      const res = buildQuadrantGateway(viewedQuadrant);
                      showFeedback(res.message);
                    }}
                    className={`w-full py-1.5 px-2.5 rounded font-bold flex items-center justify-center space-x-1.5 transition-colors ${
                      canAffordGateway
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Construct {viewedMeta.label} Gateway</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Locked Quadrant Overlay */}
        {!viewedUnlock.unlocked && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none p-4"
          >
            <div
              className="pointer-events-auto max-w-md w-full bg-slate-950/92 border border-rose-500/60 rounded-2xl p-5 shadow-2xl backdrop-blur-md space-y-3"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="flex items-center space-x-2 text-rose-300 font-mono-sci text-xs font-bold uppercase tracking-wider">
                <Lock className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{viewedMeta.label} Locked</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {viewedMeta.description} Complete all prerequisite quadrant surveys and gateway installations to open this corridor:
              </p>
              <ul className="space-y-1.5 text-[11px] font-mono-sci text-rose-200 bg-rose-950/35 border border-rose-800/50 rounded-lg p-3">
                {viewedUnlock.missingRequirements.map((reason, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => handleSelectQuadrant(shipQuadrant)}
                className="w-full py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono-sci text-xs font-bold"
              >
                Return Map View to {QUADRANT_META[shipQuadrant].label}
              </button>
            </div>
          </div>
        )}

        {/* Low Fuel Advisory Banner when far from Sol Home Base */}
        {state.currentSystemId !== 'sys-0' && fuelPercent < 35 && (
          <div className="absolute top-4 right-4 z-20 max-w-xs bg-amber-950/90 border border-amber-500/70 text-amber-200 px-3 py-2 rounded-lg font-mono-sci text-[11px] shadow-lg flex items-center justify-between space-x-2">
            <div className="flex items-center space-x-2">
              <Fuel className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
              <span>
                Low Fuel: <strong>{Math.round(state.ship.fuelCurrent)}/{fuelMax}</strong> (~{remainingRangeDays}d range). Dock at a station!
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setViewedQuadrant('alpha');
                setSelectedSystemId('sys-0');
              }}
              className="px-2 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] shrink-0"
            >
              Plot Sol
            </button>
          </div>
        )}

        {/* Feedback Alert toast */}
        {travelFeedback && (
          <div className="absolute top-16 right-4 z-30 bg-cyan-950/90 border border-cyan-500 text-cyan-200 px-4 py-2 rounded-lg font-mono-sci text-xs shadow-lg flex items-center space-x-2 animate-bounce">
            <Rocket className="w-4 h-4 text-cyan-400" />
            <span>{travelFeedback}</span>
          </div>
        )}

        {/* MIA Ship & Crew Discovery Card */}
        {state.lastMiaDiscovery && (
          <div
            className="absolute bottom-14 right-4 z-30 w-80 sm:w-96 bg-slate-900/95 border border-amber-500/70 rounded-2xl p-4 shadow-2xl backdrop-blur-md"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center space-x-2 text-amber-300 font-mono-sci text-[11px] font-bold uppercase">
                <Radio className="w-4 h-4 text-amber-400 shrink-0" />
                <span>MIA Vessel Found During Survey</span>
              </div>
              <button
                type="button"
                onClick={dismissMiaDiscovery}
                className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white"
                title="Dismiss notice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <h4 className="font-display font-bold text-white text-base">
              {state.lastMiaDiscovery.shipName} ({state.lastMiaDiscovery.shipClass} {state.lastMiaDiscovery.shipType})
            </h4>
            <p className="text-[11px] text-slate-300 font-sans mt-1 leading-relaxed">
              Survey scanners on <strong>{state.lastMiaDiscovery.location}</strong> located survivors from this lost expedition. Their surviving crew assisted survey calibration and transferred salvaged supplies.
            </p>
            <div className="flex items-center space-x-1.5 my-2.5 overflow-x-auto pb-1">
              {state.lastMiaDiscovery.crew.slice(0, 6).map(member => (
                <div
                  key={member.id}
                  className="w-9 h-9 rounded-lg cel-frame bg-slate-800 overflow-hidden shrink-0"
                  title={`${member.name} (${member.role})`}
                >
                  <CrewPortrait2D member={member} className="w-full h-full" />
                </div>
              ))}
            </div>
            <div className="bg-emerald-950/50 border border-emerald-700/50 rounded-lg px-2.5 py-1.5 text-[10px] font-mono-sci text-emerald-300">
              {state.lastMiaDiscovery.rewardsSummary}
            </div>
          </div>
        )}

        {/* Interactive SVG Starfield */}
        <svg 
          className="w-full h-full"
          viewBox={`0 0 ${GALAXY_MAP_WIDTH} ${GALAXY_MAP_HEIGHT}`}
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

          {/* Chaotic Nebula Rifts & Asymmetric Sector Contours */}
          <g className="pointer-events-none">
            <ellipse
              cx={GALAXY_MAP_WIDTH * 0.25}
              cy={GALAXY_MAP_HEIGHT * 0.28}
              rx="250"
              ry="175"
              transform={`rotate(-18 ${GALAXY_MAP_WIDTH * 0.25} ${GALAXY_MAP_HEIGHT * 0.28})`}
              fill="rgba(56, 189, 248, 0.035)"
              stroke="rgba(56, 189, 248, 0.08)"
              strokeDasharray="10 14"
            />
            <ellipse
              cx={GALAXY_MAP_WIDTH * 0.77}
              cy={GALAXY_MAP_HEIGHT * 0.62}
              rx="240"
              ry="190"
              transform={`rotate(24 ${GALAXY_MAP_WIDTH * 0.77} ${GALAXY_MAP_HEIGHT * 0.62})`}
              fill="rgba(168, 85, 247, 0.03)"
              stroke="rgba(168, 85, 247, 0.08)"
              strokeDasharray="8 12"
            />
            <ellipse
              cx={GALAXY_MAP_WIDTH * 0.36}
              cy={GALAXY_MAP_HEIGHT * 0.40}
              rx="98"
              ry="74"
              transform={`rotate(14 ${GALAXY_MAP_WIDTH * 0.36} ${GALAXY_MAP_HEIGHT * 0.40})`}
              fill="rgba(15, 23, 42, 0.65)"
              stroke="rgba(244, 63, 94, 0.14)"
              strokeDasharray="4 6"
            />
            <ellipse
              cx={GALAXY_MAP_WIDTH * 0.65}
              cy={GALAXY_MAP_HEIGHT * 0.46}
              rx="108"
              ry="82"
              transform={`rotate(-22 ${GALAXY_MAP_WIDTH * 0.65} ${GALAXY_MAP_HEIGHT * 0.46})`}
              fill="rgba(15, 23, 42, 0.65)"
              stroke="rgba(244, 63, 94, 0.14)"
              strokeDasharray="4 6"
            />
            <text
              x={GALAXY_MAP_WIDTH * 0.36}
              y={GALAXY_MAP_HEIGHT * 0.40}
              textAnchor="middle"
              fill="rgba(244, 63, 94, 0.36)"
              fontSize="9"
              fontFamily="'JetBrains Mono', monospace"
              letterSpacing="2"
            >
              GRAVITY RIFT
            </text>
            <text
              x={GALAXY_MAP_WIDTH * 0.65}
              y={GALAXY_MAP_HEIGHT * 0.46}
              textAnchor="middle"
              fill="rgba(244, 63, 94, 0.36)"
              fontSize="9"
              fontFamily="'JetBrains Mono', monospace"
              letterSpacing="2"
            >
              SUBSPACE VOID
            </text>
          </g>

          {/* Hyperlanes (Locked vs Unlocked) */}
          {hyperlanes.map((lane) => {
            const isUnlocked = isHyperlaneUnlockedBetween(lane.from, lane.to);
            const touchesCurrent =
              lane.from.id === currentSystem.id || lane.to.id === currentSystem.id;
            const touchesInspected =
              lane.from.id === inspectedSystem.id || lane.to.id === inspectedSystem.id;
            const isOnRoute = routeEdgeKeys.has(lane.id);
            const midX = (lane.from.x + lane.to.x) / 2;
            const midY = (lane.from.y + lane.to.y) / 2;

            const strokeColor = isOnRoute
              ? isUnlocked
                ? '#38bdf8'
                : '#f59e0b'
              : isUnlocked
              ? touchesCurrent
                ? 'rgba(34, 211, 238, 0.72)'
                : 'rgba(34, 211, 238, 0.32)'
              : touchesCurrent || touchesInspected
              ? 'rgba(244, 63, 94, 0.42)'
              : 'rgba(100, 116, 139, 0.24)';

            return (
              <g key={lane.id} className="pointer-events-none">
                <line
                  x1={lane.from.x}
                  y1={lane.from.y}
                  x2={lane.to.x}
                  y2={lane.to.y}
                  stroke={strokeColor}
                  strokeWidth={isOnRoute ? 2.6 : touchesCurrent ? 2 : 1.3}
                  strokeDasharray={isUnlocked ? undefined : '4 4'}
                />
                {!isUnlocked && (touchesCurrent || touchesInspected) && (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <circle r="6.2" fill="#090d16" stroke="#f43f5e" strokeWidth="1.2" />
                    <path
                      d="M-2.1 -0.6 V-2.1 A2.1 2.1 0 0 1 2.1 -2.1 V-0.6"
                      fill="none"
                      stroke="#fda4af"
                      strokeWidth="1.1"
                    />
                    <rect x="-2.8" y="-0.6" width="5.6" height="3.8" rx="0.9" fill="#fda4af" />
                  </g>
                )}
              </g>
            );
          })}

          {/* Multi-hop or Direct Hyperlane Route Preview */}
          {currentSystem.id !== inspectedSystem.id &&
            shortestPathIds.length >= 2 &&
            shortestPathIds.slice(0, -1).map((fromId, idx) => {
              const a = systemById.get(fromId);
              const b = systemById.get(shortestPathIds[idx + 1]);
              if (!a || !b) return null;
              return (
                <line
                  key={`route-${a.id}-${b.id}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={idx === 0 && laneTravelStatus.canTravel ? '#38bdf8' : '#f59e0b'}
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                  className="animate-pulse pointer-events-none"
                />
              );
            })}

          {/* Star System Nodes */}
          {quadrantSystems.map((sys) => {
            const isCurrent = sys.id === state.currentSystemId;
            const isSelected = sys.id === selectedSystemId;
            const starColor = getSpectralColor(sys.spectralType);
            const isEarth = sys.id === 'sys-0';
            const hasStation = Boolean(sys.hasRefuelStation || isEarth);
            const sysStatus = getSystemStatus(sys);
            const isVisited = sysStatus === 'visited';
            const isResearched = sysStatus === 'researched';
            const matchesFilter =
              mapFilter === 'all' ||
              (mapFilter === 'uncharted' && sysStatus === 'uncharted') ||
              (mapFilter === 'visited' && sysStatus !== 'uncharted');

            return (
              <g
                key={sys.id}
                className="cursor-pointer group"
                opacity={matchesFilter || isSelected || isCurrent ? 1 : 0.22}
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
                    r="21"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                    className="animate-spin"
                    style={{ transformOrigin: `${sys.x}px ${sys.y}px`, animationDuration: '8s' }}
                  />
                )}

                {/* Solid Blue Ring for Refuel Stations / Bases */}
                {hasStation && (
                  <circle
                    cx={sys.x}
                    cy={sys.y}
                    r={isEarth ? 18 : 15.5}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2.5"
                    opacity="0.95"
                  />
                )}

                {/* Visited / Researched Survey Ring */}
                {isResearched ? (
                  <circle
                    cx={sys.x}
                    cy={sys.y}
                    r={isEarth ? 14 : 11.5}
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="1.8"
                    opacity="0.9"
                  />
                ) : isVisited ? (
                  <circle
                    cx={sys.x}
                    cy={sys.y}
                    r={isEarth ? 14 : 11}
                    fill="none"
                    stroke="#2dd4bf"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                    opacity="0.85"
                  />
                ) : null}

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
                  r={isEarth ? 14 : 10.5}
                  fill={starColor}
                  opacity="0.3"
                  filter="url(#starGlow)"
                />

                {/* Star Core */}
                <circle
                  cx={sys.x}
                  cy={sys.y}
                  r={isEarth ? 8.5 : 6}
                  fill={starColor}
                  className="transition-transform group-hover:scale-125"
                />

                {/* Researched Checkmark or Visited Pin Badge */}
                {isResearched ? (
                  <g transform={`translate(${sys.x - 12}, ${sys.y - 12})`}>
                    <circle r="5.5" fill="#22c55e" stroke="#090d16" strokeWidth="1.4" />
                    <path
                      d="M-2.2 0.2 L-0.5 2 L2.5 -1.8"
                      fill="none"
                      stroke="#020617"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                ) : isVisited ? (
                  <g transform={`translate(${sys.x - 12}, ${sys.y - 12})`}>
                    <circle r="4.8" fill="#2dd4bf" stroke="#090d16" strokeWidth="1.3" />
                    <circle r="1.6" fill="#020617" />
                  </g>
                ) : null}

                {/* 2D Fusion Starship Sprite orbiting player's current system */}
                {isCurrent && (
                  <g transform={`translate(${sys.x - 28}, ${sys.y - 32})`}>
                    <polygon points="10,7 2,16 6,16.5 10,12" fill="#94a3b8" stroke="#090d16" strokeWidth="1" />
                    <polygon points="10,7 18,16 14,16.5 10,12" fill="#94a3b8" stroke="#090d16" strokeWidth="1" />
                    <rect x="2.5" y="13.5" width="3" height="6" rx="1.2" fill="#22d3ee" stroke="#090d16" strokeWidth="1" />
                    <rect x="14.5" y="13.5" width="3" height="6" rx="1.2" fill="#22d3ee" stroke="#090d16" strokeWidth="1" />
                    <path d="M10 1.5 L13.5 9.5 L12 17 L8 17 L6.5 9.5 Z" fill="#f8fafc" stroke="#090d16" strokeWidth="1.3" strokeLinejoin="round" />
                    <circle cx="10" cy="8.5" r="1.8" fill="#f59e0b" />
                  </g>
                )}

                {/* Debris / Derelict Marker from past voyages */}
                {sys.hasDebris && (
                  <g transform={`translate(${sys.x + 11}, ${sys.y - 12})`}>
                    <circle r="5.2" fill={sys.debrisSalvaged ? '#64748b' : '#f59e0b'} stroke="#090d16" strokeWidth="1.2" />
                    <text
                      y="2"
                      textAnchor="middle"
                      fontSize="6.5"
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
                  y={sys.y + 20}
                  textAnchor="middle"
                  fill={
                    isSelected
                      ? '#38bdf8'
                      : isCurrent
                      ? '#4ade80'
                      : isResearched
                      ? '#86efac'
                      : isVisited
                      ? '#5eead4'
                      : '#cbd5e1'
                  }
                  fontSize="10.5"
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight={isSelected || isCurrent || isResearched ? 'bold' : 'normal'}
                  className="pointer-events-none select-none drop-shadow"
                >
                  {sys.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="absolute bottom-3 left-4 z-20 bg-slate-950/85 backdrop-blur-sm border border-slate-800/80 rounded-lg px-3 py-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-mono-sci text-slate-300">
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block ring-2 ring-emerald-400/40" />
            <span>Current Vessel</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-blue-500 inline-block" />
            <span className="text-blue-300 font-semibold">Refuel Station</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-slate-950 font-bold text-[8px] flex items-center justify-center">✓</span>
            <span>Researched</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-dashed border-teal-400 inline-block" />
            <span>Visited</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
            <span>Uncharted</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            <span>Derelict</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-4 h-0.5 bg-cyan-400 inline-block" />
            <span className="text-cyan-300">Unlocked Lane</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-4 border-t-2 border-dashed border-rose-400 inline-block" />
            <span className="text-rose-300">Locked Lane (Survey System)</span>
          </div>
        </div>
      </div>

      {/* Right Inspection & Planetary Orbital Panel */}
      <div className="w-full lg:w-96 bg-slate-900/95 border-t lg:border-t-0 lg:border-l border-slate-800 p-4 sm:p-5 flex flex-col justify-between overflow-y-auto max-h-[48vh] lg:max-h-[calc(100vh-65px)]">
        <div>
          {/* Header */}
          <div className="flex items-start justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider flex items-center">
                  <Compass className="w-3 h-3 mr-1" />
                  SYSTEM TELEMETRY
                </span>
                {inspectedStatus === 'researched' ? (
                  <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-[10px] font-mono-sci font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>RESEARCHED</span>
                  </span>
                ) : inspectedStatus === 'visited' ? (
                  <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-teal-950/80 border border-teal-500/60 text-teal-300 text-[10px] font-mono-sci font-bold">
                    <Eye className="w-3 h-3" />
                    <span>VISITED</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 text-[10px] font-mono-sci font-bold">
                    UNCHARTED
                  </span>
                )}
                {(inspectedSystem.hasRefuelStation || inspectedSystem.id === 'sys-0') && (
                  <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-blue-950/80 border border-blue-500/70 text-blue-300 text-[10px] font-mono-sci font-bold">
                    <Fuel className="w-3 h-3" />
                    <span>REFUEL STATION</span>
                  </span>
                )}
              </div>
              <h2 className="text-xl font-display font-bold text-white">
                {inspectedSystem.name}
              </h2>
              {(inspectedSystem.hasRefuelStation || inspectedSystem.id === 'sys-0') && (
                <p className="text-[11px] font-mono-sci text-blue-300 mt-0.5">
                  {inspectedSystem.stationName || 'Orbital Refuel Station'}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono-sci text-slate-400 mt-0.5">
                <span>Class {inspectedSystem.spectralType} Star</span>
                <span>•</span>
                <span className="tabular-nums">{inspectedSurveyedPlanets}/{inspectedSystem.planets.length} Surveyed</span>
                <span>•</span>
                <span className={`tabular-nums ${
                  inspectedAvgResourcePct === 100
                    ? 'text-cyan-300'
                    : inspectedAvgResourcePct > 0
                    ? 'text-amber-300'
                    : 'text-slate-500'
                }`}>
                  {inspectedAvgResourcePct === 100
                    ? 'Full Reserves'
                    : inspectedAvgResourcePct > 0
                    ? 'Partial Reserves'
                    : 'Depleted'}
                </span>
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
                <div className="flex items-center space-x-2">
                  {laneTravelStatus.canTravel ? (
                    <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-emerald-950/70 border border-emerald-600/50 text-emerald-300 text-[10px]">
                      <Unlock className="w-3 h-3" />
                      <span>Lane Open</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-rose-950/70 border border-rose-600/50 text-rose-300 text-[10px]">
                      <Lock className="w-3 h-3" />
                      <span>{laneTravelStatus.connected ? 'Locked' : 'Off-Lane'}</span>
                    </span>
                  )}
                  <span className="text-cyan-300 font-bold tabular-nums">{effectiveTravelDays} Days</span>
                </div>
              </div>

              {!laneTravelStatus.canTravel && (
                <div className="mb-2.5 px-2.5 py-2 rounded-lg border bg-rose-950/45 border-rose-600/60 text-rose-200 text-[11px] font-mono-sci space-y-1.5">
                  <div className="flex items-start space-x-1.5">
                    <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{laneTravelStatus.reason}</span>
                  </div>
                  {!laneTravelStatus.connected && nextHopSystem && (
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setSelectedSystemId(nextHopSystem.id);
                      }}
                      className="w-full mt-1 py-1.5 px-2 rounded bg-amber-500/90 hover:bg-amber-400 text-slate-950 font-bold text-[10px] flex items-center justify-center space-x-1"
                    >
                      <Route className="w-3 h-3" />
                      <span>
                        Next Hyperlane Hop ({shortestPathIds.length - 1} hops): {nextHopSystem.name}
                      </span>
                    </button>
                  )}
                </div>
              )}

              {inspectedStatus !== 'uncharted' && (
                <div className={`mb-2.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-mono-sci flex items-center space-x-1.5 ${
                  inspectedStatus === 'researched'
                    ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-300'
                    : 'bg-teal-950/40 border-teal-700/60 text-teal-300'
                }`}>
                  {inspectedStatus === 'researched' ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Already Researched ({inspectedSurveyedPlanets}/{inspectedSystem.planets.length} planets surveyed)</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>Previously Visited ({inspectedSurveyedPlanets}/{inspectedSystem.planets.length} planets surveyed)</span>
                    </>
                  )}
                </div>
              )}

              {isReturningHome && !hasInsufficientFuel && !isTooLong && (
                <div className="mb-2.5 px-2.5 py-1.5 rounded-lg border bg-emerald-950/40 border-emerald-700/60 text-emerald-300 text-[10px] font-mono-sci flex items-center space-x-1.5">
                  <Home className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                  <span>
                    Sol Orbital Refuel Dock: Docking within 5 years restores fuel tanks to full capacity.
                  </span>
                </div>
              )}

              {!isReturningHome && inspectedSystem.hasRefuelStation && !hasInsufficientFuel && !isTooLong && (
                <div className="mb-2.5 px-2.5 py-1.5 rounded-lg border bg-blue-950/40 border-blue-600/60 text-blue-300 text-[10px] font-mono-sci flex items-center space-x-1.5">
                  <Fuel className="w-3.5 h-3.5 shrink-0 text-blue-400" />
                  <span>
                    {inspectedSystem.stationName || 'Orbital Refuel Station'}: Full deuterium refueling dock available upon arrival.
                  </span>
                </div>
              )}

              <div className="text-[11px] font-mono-sci text-slate-400 space-y-1 mb-3 tabular-nums">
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
                <div className="flex justify-between">
                  <span>Fuel Required:</span>
                  <span className={hasInsufficientFuel ? 'text-rose-400 font-bold' : 'text-amber-300 font-semibold'}>
                    -{jumpFuelBurn} Fuel (Have {Math.round(state.ship.fuelCurrent)})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Fuel Upon Arrival:</span>
                  <span className={
                    isReturningHome && !hasInsufficientFuel
                      ? 'text-emerald-400 font-bold'
                      : fuelAfterJump <= 0
                      ? 'text-rose-400 font-bold'
                      : fuelAfterJump < fuelMax * 0.2
                      ? 'text-rose-400 font-bold'
                      : fuelAfterJump < fuelMax * 0.35
                      ? 'text-amber-300 font-bold'
                      : 'text-cyan-300'
                  }>
                    {isReturningHome && !hasInsufficientFuel
                      ? `${fuelMax}/${fuelMax} (Full Tank)`
                      : `${Math.round(fuelAfterJump)}/${fuelMax}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Hyperlane Threat Risk:</span>
                  <span className="text-amber-300">Active Frontier Hazard Risk</span>
                </div>
                {isTooLong && (
                  <p className="text-[10px] text-rose-400 pt-1 flex items-center">
                    <AlertTriangle className="w-3 h-3 mr-1 shrink-0" />
                    Exceeds 5-Year limit — Ship &amp; Crew will go Missing in Action!
                  </p>
                )}
                {(hasInsufficientFuel || (!isReturningHome && fuelAfterJump <= 0)) && (
                  <p className="text-[10px] text-rose-400 pt-1 flex items-center">
                    <AlertTriangle className="w-3 h-3 mr-1 shrink-0" />
                    Fuel will run out — Ship &amp; Crew will go Missing in Action! Synthesize Dilithium fuel first.
                  </p>
                )}
              </div>

              <button
                disabled={!laneTravelStatus.canTravel}
                onClick={() => handleTravel(inspectedSystem.id)}
                className={`w-full py-2.5 px-3 rounded-lg font-mono-sci text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                  !laneTravelStatus.canTravel
                    ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    : isMiaRiskJump
                    ? 'bg-gradient-to-r from-rose-700 to-red-700 hover:from-rose-600 hover:to-red-600 text-white shadow-md shadow-rose-600/20'
                    : isReturningHome
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-600/20'
                    : 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-md shadow-cyan-600/20'
                }`}
              >
                {!laneTravelStatus.canTravel ? (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>
                      {laneTravelStatus.connected
                        ? `Hyperlane Locked (Survey ${currentSystem.name})`
                        : 'No Direct Hyperlane Connection'}
                    </span>
                  </>
                ) : (
                  <>
                    <Rocket className="w-4 h-4" />
                    <span>
                      {isMiaRiskJump
                        ? `Engage Risky Jump (MIA Risk • ${effectiveTravelDays}d)`
                        : isReturningHome
                        ? `Return to Sol Base & Refuel (${effectiveTravelDays}d)`
                        : `Engage Hyperlane Jump (${effectiveTravelDays}d)`}
                    </span>
                  </>
                )}
              </button>

              {!isReturningHome && (hasInsufficientFuel || fuelAfterJump < fuelMax * 0.25) && state.currentSystemId !== 'sys-0' && (
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedSystemId('sys-0');
                  }}
                  className="mt-2 w-full py-2 px-3 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-600/60 text-emerald-300 font-mono-sci text-[11px] font-bold flex items-center justify-center space-x-1.5 transition-colors"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Plot Course to Sol Home Base</span>
                </button>
              )}
            </div>
          ) : (
            <div className="my-3 space-y-2">
              <div className="bg-emerald-950/30 border border-emerald-800/40 p-2.5 rounded-lg text-xs font-mono-sci text-emerald-300 flex items-center space-x-2">
                <MapPin className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{state.ship.name} is stationed here. Orbital systems online.</span>
              </div>
              {!currentFullySurveyed ? (
                <div className="bg-amber-950/40 border border-amber-600/60 p-2.5 rounded-lg text-[11px] font-mono-sci text-amber-200 flex items-start space-x-2">
                  <Lock className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                  <span>
                    Outgoing hyperlanes <strong>LOCKED</strong>. Survey all planets below ({currentSurveyedCount}/{currentSystem.planets.length}) to unblock travel to adjacent systems.
                  </span>
                </div>
              ) : (
                <div className="bg-cyan-950/35 border border-cyan-600/50 p-2.5 rounded-lg text-[11px] font-mono-sci text-cyan-200 flex items-center space-x-2">
                  <Unlock className="w-4 h-4 shrink-0 text-cyan-400" />
                  <span>
                    System fully surveyed — {(currentSystem.neighbors || []).length} outgoing hyperlanes unlocked.
                  </span>
                </div>
              )}
              {(inspectedSystem.hasRefuelStation || state.currentSystemId === 'sys-0') && (
                <div className="bg-slate-950 border border-blue-600/50 p-2.5 rounded-lg flex items-center justify-between gap-2">
                  <div className="text-[11px] font-mono-sci">
                    <span className="text-blue-300 font-bold block">
                      {inspectedSystem.stationName || 'Sol Orbital Fuel Dock'}
                    </span>
                    <span className="text-slate-400 block tabular-nums">
                      Reserve: {Math.round(state.ship.fuelCurrent)}/{fuelMax}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {state.currentSystemId === 'sys-0'
                        ? 'Complimentary fleet refuel & food restock'
                        : state.earthInventory.credits >= 15
                        ? 'Station fee: 15 Credits for full tank'
                        : 'Emergency fleet waiver: Free refuel'}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={state.ship.fuelCurrent >= fuelMax}
                    onClick={() => {
                      const res = refuelAtStation();
                      if (res.success) {
                        setTravelFeedback(res.message);
                        setTimeout(() => setTravelFeedback(null), 3500);
                      }
                    }}
                    className={`px-2.5 py-1.5 rounded text-[11px] font-mono-sci font-bold flex items-center space-x-1 shrink-0 ${
                      state.ship.fuelCurrent < fuelMax
                        ? 'bg-blue-600 hover:bg-blue-500 text-white shadow'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Fuel className="w-3.5 h-3.5" />
                    <span>{state.ship.fuelCurrent < fuelMax ? 'Refuel Full' : 'Full Tank'}</span>
                  </button>
                </div>
              )}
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
            <div className={`mb-4 bg-slate-950 p-3.5 rounded-xl border ${
              inspectedSystem.missionCompleted ? 'border-emerald-700/50' : 'border-cyan-800/40'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-mono-sci uppercase font-semibold flex items-center ${
                  inspectedSystem.missionCompleted ? 'text-emerald-400' : 'text-cyan-400'
                }`}>
                  {inspectedSystem.missionCompleted ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      System Mission Researched
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 mr-1" />
                      Tactical Mission Detected
                    </>
                  )}
                </span>
                <span className={`text-[10px] font-mono-sci px-1.5 py-0.5 rounded border ${
                  inspectedSystem.missionCompleted
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60'
                    : 'bg-cyan-950 text-cyan-300 border-cyan-800/60'
                }`}>
                  {inspectedSystem.missionCompleted ? 'Completed' : 'Medium Flow'}
                </span>
              </div>

              <h4 className="text-sm font-bold text-white font-display mb-1">
                Investigation & Discovery at {inspectedSystem.name}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed mb-3">
                {inspectedSystem.missionCompleted
                  ? 'Primary scientific and tactical research in this star system has already been logged in the Mission Archive. You may deploy a follow-up team for additional salvage.'
                  : 'Unusual energy discharges have been detected in low orbit. Requires an away team of 4 specialists to investigate.'}
              </p>

              {inspectedSystem.id === state.currentSystemId ? (
                <button
                  onClick={() => onStartMission(inspectedSystem.missionId || `m-${inspectedSystem.id}`)}
                  className={`w-full py-2.5 px-3 rounded-lg font-mono-sci text-xs font-bold flex items-center justify-center space-x-2 shadow-lg transition-colors ${
                    inspectedSystem.missionCompleted
                      ? 'bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-700/50 shadow-none'
                      : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-600/30'
                  }`}
                >
                  <Crosshair className="w-4 h-4" />
                  <span>
                    {inspectedSystem.missionCompleted
                      ? 'Deploy Follow-Up Team (Already Researched)'
                      : 'Deploy Away Team (4 Specialists)'}
                  </span>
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
                const availablePct = getPlanetAvailablePct(planet);
                const hasYield = availablePct > 0;
                const baseFood = planet.type === 'Terrestrial' || planet.type === 'Oceanic' ? 16 : 7;
                const foodYield = hasYield
                  ? Math.max(1, Math.round(baseFood * (availablePct / 100) * totalSurveyYieldMultiplier))
                  : 0;

                return (
                  <div
                    key={planet.id}
                    className={`p-2.5 rounded-lg border text-xs font-mono-sci transition-colors ${
                      isSelectedPlanet
                        ? 'bg-cyan-950/40 border-cyan-500'
                        : planet.visited
                        ? 'bg-emerald-950/15 border-emerald-800/60 hover:border-emerald-700/80'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-9 h-9 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                          <PlanetArt2D type={planet.type} className="w-8 h-8" />
                        </div>
                        <div>
                          <span className="font-bold text-white block">
                            {planet.name}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {planet.type} • {planet.distanceFromStarDays}d transit (-{calculateOrbitalFuelBurn(planet.distanceFromStarDays)} fuel)
                          </span>
                        </div>
                      </div>

                      {canOrbit && (
                        <button
                          onClick={() => handlePlanetTravel(planet.id)}
                          className={`px-2 py-1 rounded text-[10px] font-bold transition-colors ${
                            isSelectedPlanet 
                              ? 'bg-cyan-500 text-slate-950' 
                              : hasYield && planet.visited
                              ? 'bg-amber-500/90 hover:bg-amber-400 text-slate-950'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {isSelectedPlanet
                            ? 'In Orbit'
                            : hasYield && planet.visited
                            ? 'Harvest'
                            : !planet.visited
                            ? 'Survey'
                            : 'Transfer'}
                        </button>
                      )}
                    </div>

                    {/* Resources */}
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-800/60">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <span className={hasYield ? 'text-slate-300' : 'text-slate-500'}>
                          Alloy: +{hasYield ? Math.round(planet.resourcesYield.alloy * totalSurveyYieldMultiplier) : 0}
                        </span>
                        <span className={hasYield ? 'text-slate-300' : 'text-slate-500'}>
                          Dilithium: +{hasYield ? Math.round(planet.resourcesYield.dilithium * totalSurveyYieldMultiplier) : 0}
                        </span>
                        <span className={hasYield ? 'text-slate-300' : 'text-slate-500'}>
                          Bio: +{hasYield ? Math.round(planet.resourcesYield.bioSamples * totalSurveyYieldMultiplier) : 0}
                        </span>
                        <span className={hasYield ? 'text-emerald-300' : 'text-slate-500'}>
                          Food: +{foodYield}
                        </span>
                      </div>
                      {planet.visited ? (
                        hasYield ? (
                          <span className="text-amber-300 font-bold shrink-0">
                            Surveyed • Regenerating
                          </span>
                        ) : (
                          <span className="text-emerald-400 font-bold shrink-0">
                            Surveyed • Depleted
                          </span>
                        )
                      ) : (
                        <span className="text-cyan-400 shrink-0">Untapped</span>
                      )}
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
