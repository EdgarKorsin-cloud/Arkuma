import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';
import { BlockType, ShipBlock } from '../types/game';
import {
  SHIPBOARD_ACTION_EVENT_CHANCE,
  SHIPBOARD_TAB_ENTRY_CHANCE,
  SHIPBOARD_WATCH_TICK_CHANCE
} from '../data/shipboardCrewEvents';
import { 
  Shield, 
  Zap, 
  BatteryCharging, 
  Layers, 
  Plus, 
  ArrowUpCircle, 
  Trash2, 
  Wrench, 
  Home,
  FlaskConical,
  Swords,
  Coffee,
  Utensils,
  HeartHandshake,
  Activity,
  Fuel,
  AlertTriangle,
  X
} from 'lucide-react';
import { soundManager } from '../utils/sound';
import { ShipArtwork2D, BridgeDeckArt2D } from './LowerDecksArt';
import { HolographicShipDiagram } from './HolographicShipDiagram';
import {
  REST_FOOD_COST,
  INITIAL_FOOD_RATIONS,
  getStressTier,
  getMissionReadinessModifier
} from '../utils/morale';
import { isCrewFatigueImmune } from '../utils/crewTraits';

interface ShipStatusProps {
  onOpenUpgrades?: () => void;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

const glitchKeyframes = {
  x: [0, -3, 3, -2, 2, 0],
  y: [0, 1, -1, 0.5, 0],
  skewX: [0, -2.5, 2, -1.2, 0],
  opacity: [1, 0.72, 1, 0.84, 1]
};

const glitchTransition = {
  duration: 0.38,
  repeat: Infinity,
  repeatDelay: 1.9,
  ease: 'linear' as const
};

const subtleGlitchKeyframes = {
  x: [0, -1.5, 2, -1, 0],
  skewX: [0, -1.2, 1.2, 0],
  opacity: [1, 0.85, 1]
};

const subtleGlitchTransition = {
  duration: 0.32,
  repeat: Infinity,
  repeatDelay: 2.6,
  ease: 'linear' as const
};

const CriticalGlitchOverlay: React.FC<{ active: boolean; label?: string }> = ({ active, label }) => {
  if (!active) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0.18, 0.45, 0.14, 0.5, 0.18] }}
      transition={{ duration: 0.45, repeat: Infinity, repeatDelay: 1.85 }}
    >
      {/* Chromatic aberration edge flash */}
      <div className="absolute inset-0 border border-rose-500/70 rounded-[inherit] shadow-[inset_2px_0_0_rgba(244,63,94,0.35),inset_-2px_0_0_rgba(34,211,238,0.3)]" />
      {/* Flickering scan bar */}
      <motion.div
        className="absolute inset-x-0 h-3 bg-gradient-to-b from-transparent via-rose-500/25 to-transparent"
        animate={{ y: ['-10%', '340%'] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
      />
      {label && (
        <motion.span
          className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-rose-950/90 border border-rose-500/80 text-rose-200 font-mono-sci text-[9px] font-bold uppercase tracking-wider flex items-center gap-1"
          animate={{ opacity: [1, 0.35, 1] }}
          transition={{ duration: 0.9, repeat: Infinity }}
        >
          <AlertTriangle className="w-2.5 h-2.5 text-rose-400" />
          <span>{label}</span>
        </motion.span>
      )}
    </motion.div>
  );
};

let lastShipboardAutoRollAt = 0;
const SHIPBOARD_AUTO_COOLDOWN_MS = 18000;

export const ShipStatus: React.FC<ShipStatusProps> = ({ onOpenUpgrades }) => {
  const {
    state,
    installBlock,
    upgradeBlock,
    removeBlock,
    repairShip,
    restCrew,
    triggerShipboardCrewEvent
  } = useGame();
  const [selectedBlockIndex, setSelectedBlockIndex] = useState<number | null>(null);
  const [restFeedback, setRestFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const pendingEventTimerRef = useRef<number | null>(null);
  const triggerCrewEventRef = useRef(triggerShipboardCrewEvent);
  triggerCrewEventRef.current = triggerShipboardCrewEvent;

  const isShipboardBlocked = Boolean(
    !state.inJourney ||
      state.journeyCompleted ||
      state.activeMission ||
      state.activeDangerousEvent ||
      state.activeSpaceAnomaly ||
      state.activeShipboardCrewEvent
  );
  const shipboardCanTriggerRef = useRef(false);
  shipboardCanTriggerRef.current =
    !isShipboardBlocked && state.crew.filter(c => !c.isDead).length >= 2;

  const scheduleActionEventRoll = (chance: number, delayMs = 420) => {
    if (Date.now() - lastShipboardAutoRollAt < SHIPBOARD_AUTO_COOLDOWN_MS) return;
    if (pendingEventTimerRef.current !== null) {
      window.clearTimeout(pendingEventTimerRef.current);
    }
    pendingEventTimerRef.current = window.setTimeout(() => {
      pendingEventTimerRef.current = null;
      if (!shipboardCanTriggerRef.current) return;
      if (Date.now() - lastShipboardAutoRollAt < SHIPBOARD_AUTO_COOLDOWN_MS) return;
      if (Math.random() < chance) {
        const triggered = triggerCrewEventRef.current();
        if (triggered) {
          lastShipboardAutoRollAt = Date.now();
        }
      }
    }, delayMs);
  };

  useEffect(() => {
    const isFirstShipVisit = state.lastShipboardEventDay === undefined;
    const mountTimer = window.setTimeout(() => {
      if (!shipboardCanTriggerRef.current) return;
      if (!isFirstShipVisit && Date.now() - lastShipboardAutoRollAt < SHIPBOARD_AUTO_COOLDOWN_MS) {
        return;
      }
      if (isFirstShipVisit || Math.random() < SHIPBOARD_TAB_ENTRY_CHANCE) {
        const triggered = triggerCrewEventRef.current();
        if (triggered) {
          lastShipboardAutoRollAt = Date.now();
        }
      }
    }, 550);

    const watchInterval = window.setInterval(() => {
      if (!shipboardCanTriggerRef.current) return;
      if (Date.now() - lastShipboardAutoRollAt < SHIPBOARD_AUTO_COOLDOWN_MS) return;
      if (Math.random() < SHIPBOARD_WATCH_TICK_CHANCE) {
        const triggered = triggerCrewEventRef.current();
        if (triggered) {
          lastShipboardAutoRollAt = Date.now();
        }
      }
    }, 25000);

    return () => {
      window.clearTimeout(mountTimer);
      window.clearInterval(watchInterval);
      if (pendingEventTimerRef.current !== null) {
        window.clearTimeout(pendingEventTimerRef.current);
        pendingEventTimerRef.current = null;
      }
    };
  }, []);

  const selectedBlock: ShipBlock | null = 
    selectedBlockIndex !== null ? state.ship.blocks[selectedBlockIndex] : null;

  const hullPct =
    state.ship.hullMax > 0
      ? Math.max(0, Math.min(100, Math.round((state.ship.hullCurrent / state.ship.hullMax) * 100)))
      : 100;
  const fuelPct =
    state.ship.fuelMax > 0
      ? Math.max(0, Math.min(100, Math.round((state.ship.fuelCurrent / state.ship.fuelMax) * 100)))
      : 100;
  const isHullCritical = hullPct < 20;
  const isFuelCritical = fuelPct < 20;
  const isSystemCritical = isHullCritical || isFuelCritical;

  const moralePct = Math.max(0, Math.min(100, Math.round(state.ship.morale ?? 88)));
  const stressPct = Math.max(0, Math.min(100, Math.round(state.ship.stress ?? 10)));
  const stressTier = getStressTier(stressPct);
  const readiness = getMissionReadinessModifier(moralePct, stressPct);
  const foodRations = state.earthInventory.food ?? INITIAL_FOOD_RATIONS;
  const livingCrew = state.crew.filter(c => !c.isDead);
  const fatiguedCrewCount = livingCrew.filter(
    c => c.fatiguedSteps > 0 && !isCrewFatigueImmune(c)
  ).length;
  const canRest =
    foodRations >= REST_FOOD_COST &&
    (stressPct > 0 || moralePct < 100 || fatiguedCrewCount > 0);

  const handleRestCrew = () => {
    const res = restCrew();
    setRestFeedback(res);
    setTimeout(() => setRestFeedback(null), 4500);
    if (res.success) {
      scheduleActionEventRoll(SHIPBOARD_ACTION_EVENT_CHANCE);
    }
  };

  const handleRepairHull = () => {
    const ok = repairShip();
    if (ok) {
      scheduleActionEventRoll(SHIPBOARD_ACTION_EVENT_CHANCE);
    }
    return ok;
  };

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
    const ok = installBlock(selectedBlockIndex, type);
    if (ok) {
      scheduleActionEventRoll(SHIPBOARD_ACTION_EVENT_CHANCE);
    }
  };

  const handleUpgrade = () => {
    if (selectedBlockIndex === null) return;
    const ok = upgradeBlock(selectedBlockIndex);
    if (ok) {
      scheduleActionEventRoll(SHIPBOARD_ACTION_EVENT_CHANCE);
    }
  };

  const handleDismantle = () => {
    if (selectedBlockIndex === null) return;
    removeBlock(selectedBlockIndex);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: EASE_SMOOTH }}
        className="flex flex-wrap items-center justify-between gap-4 mb-6"
      >
        <motion.div
          animate={isSystemCritical ? subtleGlitchKeyframes : { x: 0, skewX: 0, opacity: 1 }}
          transition={isSystemCritical ? subtleGlitchTransition : { duration: 0.2 }}
        >
          <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider block">
            STARSHIP ARCHITECTURE & ENGINEERING
          </span>
          <h1
            className="text-3xl font-display font-bold text-white tracking-wide"
            style={
              isSystemCritical
                ? { textShadow: '-2px 0 rgba(244,63,94,0.65), 2px 0 rgba(34,211,238,0.55)' }
                : undefined
            }
          >
            {state.ship.name}
          </h1>
          <p className="text-sm text-slate-400 font-mono-sci">
            {state.ship.shipClass} Class • {state.ship.type} Type • {state.ship.blocks.length} Compartment Blocks
          </p>
        </motion.div>

        {/* Hull Repair & Fuel Status Dock */}
        <motion.div
          whileHover={{ y: -1 }}
          transition={{ duration: 0.2 }}
          className={`relative flex flex-wrap items-center gap-3 bg-slate-900 p-2.5 rounded-xl border ${
            isSystemCritical ? 'border-rose-500/70 shadow-lg shadow-rose-950/40' : 'border-slate-800'
          }`}
        >
          <CriticalGlitchOverlay active={isSystemCritical} />

          {/* Hull Integrity Readout */}
          <motion.div
            animate={isHullCritical ? glitchKeyframes : { x: 0, y: 0, skewX: 0, opacity: 1 }}
            transition={isHullCritical ? glitchTransition : { duration: 0.2 }}
            className="text-right pr-2 border-r border-slate-800"
          >
            <span className="text-[10px] font-mono-sci text-slate-400 block">HULL INTEGRITY</span>
            <span
              className={`text-sm font-mono-sci font-bold tabular-nums ${
                isHullCritical
                  ? 'text-rose-400'
                  : hullPct < 50
                  ? 'text-amber-300'
                  : 'text-emerald-400'
              }`}
              style={
                isHullCritical
                  ? { textShadow: '-1.5px 0 rgba(244,63,94,0.85), 1.5px 0 rgba(34,211,238,0.7)' }
                  : undefined
              }
            >
              {state.ship.hullCurrent} / {state.ship.hullMax}
            </span>
          </motion.div>

          {/* Fuel Reserves Readout */}
          <motion.div
            animate={isFuelCritical ? glitchKeyframes : { x: 0, y: 0, skewX: 0, opacity: 1 }}
            transition={isFuelCritical ? glitchTransition : { duration: 0.2 }}
            className="text-right pr-2 border-r border-slate-800"
          >
            <span className="text-[10px] font-mono-sci text-slate-400 block">FUEL RESERVES</span>
            <span
              className={`text-sm font-mono-sci font-bold tabular-nums ${
                isFuelCritical
                  ? 'text-rose-400'
                  : fuelPct < 45
                  ? 'text-amber-300'
                  : 'text-cyan-300'
              }`}
              style={
                isFuelCritical
                  ? { textShadow: '-1.5px 0 rgba(244,63,94,0.85), 1.5px 0 rgba(34,211,238,0.7)' }
                  : undefined
              }
            >
              {Math.round(state.ship.fuelCurrent)} / {state.ship.fuelMax}
            </span>
          </motion.div>

          <motion.button
            whileHover={state.ship.hullCurrent < state.ship.hullMax ? { scale: 1.03 } : undefined}
            whileTap={state.ship.hullCurrent < state.ship.hullMax ? { scale: 0.97 } : undefined}
            onClick={handleRepairHull}
            disabled={state.ship.hullCurrent >= state.ship.hullMax}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono-sci font-bold flex items-center space-x-1.5 transition-colors ${
              state.ship.hullCurrent < state.ship.hullMax
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Repair Hull</span>
          </motion.button>

          {onOpenUpgrades && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => { soundManager.playClick(); onOpenUpgrades(); }}
              className="px-3 py-1.5 rounded-lg text-xs font-mono-sci font-bold flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 shadow transition-colors"
            >
              <ArrowUpCircle className="w-3.5 h-3.5" />
              <span>Ship Upgrades</span>
            </motion.button>
          )}
        </motion.div>
      </motion.div>

      {/* 2D Animated Vessel & Bridge Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: EASE_SMOOTH }}
          whileHover={{ y: -2, scale: 1.006 }}
          className="relative rounded-xl overflow-hidden cel-frame bg-slate-950 aspect-[16/9]"
        >
          <motion.div
            className="w-full h-full"
            animate={isHullCritical ? glitchKeyframes : { x: 0, y: 0, skewX: 0, opacity: 1 }}
            transition={isHullCritical ? glitchTransition : { duration: 0.2 }}
          >
            <ShipArtwork2D
              type={state.ship.type}
              shipClass={state.ship.shipClass}
              alt={`${state.ship.name} 2D exterior illustration`}
              className="w-full h-full object-cover"
            />
          </motion.div>
          <CriticalGlitchOverlay active={isHullCritical} label="HULL CRITICAL" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent px-3.5 py-2 flex items-center justify-between text-[11px] font-mono-sci z-20">
            <span className="text-cyan-300 font-bold uppercase">Exterior Hull • {state.ship.name}</span>
            <span className={isHullCritical ? 'text-rose-400 font-bold' : 'text-amber-300'}>
              {isHullCritical ? 'Structural Breach Risk' : `${state.ship.shipClass} ${state.ship.type}`}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: EASE_SMOOTH }}
          whileHover={{ y: -2, scale: 1.006 }}
          className="relative rounded-xl overflow-hidden cel-frame bg-slate-950 aspect-[16/9]"
        >
          <motion.div
            className="w-full h-full"
            animate={isSystemCritical ? subtleGlitchKeyframes : { x: 0, skewX: 0, opacity: 1 }}
            transition={isSystemCritical ? subtleGlitchTransition : { duration: 0.2 }}
          >
            <BridgeDeckArt2D className="w-full h-full object-cover" />
          </motion.div>
          <CriticalGlitchOverlay
            active={isSystemCritical}
            label={isHullCritical && isFuelCritical ? 'EMERGENCY' : isFuelCritical ? 'FUEL CRITICAL' : 'RED ALERT'}
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent px-3.5 py-2 flex items-center justify-between text-[11px] font-mono-sci z-20">
            <span className="text-amber-300 font-bold uppercase">Main Command Bridge</span>
            <span className={isSystemCritical ? 'text-rose-400 font-bold' : 'text-emerald-300'}>
              {isHullCritical
                ? 'Hull Breach Alert'
                : isFuelCritical
                ? 'Reserve Power Only'
                : 'Systems Online'}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Interactive 3D-Style Holographic SVG Schematic & Real-Time Crew Stations */}
      <HolographicShipDiagram
        ship={state.ship}
        crew={state.crew}
        activeAwayTeamIds={state.activeAwayTeamIds || []}
        hasActiveMission={Boolean(state.activeMission)}
        selectedBlockIndex={selectedBlockIndex}
        onSelectBlock={setSelectedBlockIndex}
        onRepairHull={handleRepairHull}
        onRestCrew={canRest ? handleRestCrew : undefined}
      />

      {/* Crew Readiness, Stress & Mess Rest Quarters */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 0.14, ease: EASE_SMOOTH }}
        className={`bg-slate-900/90 border ${stressTier.borderClass} rounded-xl p-5 mb-6 shadow-xl`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-800">
          <div>
            <span className="text-[10px] font-mono-sci uppercase text-cyan-400 tracking-wider block">
              CREW WELL-BEING &amp; MISSION READINESS
            </span>
            <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-amber-400" />
              <span>Crew Readiness &amp; Rest Quarters</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Stress accumulates during away-team stages and degrades mission skill checks. Serve galley rations to rest the crew and restore peak readiness.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <motion.div
              whileHover={{ y: -1 }}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 font-mono-sci text-xs"
            >
              <span className="text-[10px] text-slate-400 block">FOOD RATIONS</span>
              <span className="text-sm font-bold text-emerald-300 tabular-nums flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-emerald-400" />
                <span>{foodRations} Units</span>
              </span>
            </motion.div>

            <motion.button
              type="button"
              whileHover={canRest ? { scale: 1.03 } : undefined}
              whileTap={canRest ? { scale: 0.97 } : undefined}
              onClick={handleRestCrew}
              disabled={!canRest}
              className={`px-4 py-2.5 rounded-lg text-xs font-mono-sci font-bold flex items-center space-x-2 transition-colors ${
                canRest
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
              title={
                foodRations < REST_FOOD_COST
                  ? `Requires ${REST_FOOD_COST} Food Rations`
                  : 'Consume Food Rations to reduce crew stress, raise morale, and clear away-team fatigue'
              }
            >
              <Coffee className="w-4 h-4" />
              <span>Rest Crew (-{REST_FOOD_COST} Food)</span>
            </motion.button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono-sci text-xs">
          {/* Morale Bar */}
          <motion.div
            whileHover={{ y: -2, borderColor: 'rgba(56, 189, 248, 0.45)' }}
            transition={{ duration: 0.18 }}
            className="bg-slate-950/80 border border-slate-800 rounded-lg p-3"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-slate-400 text-[11px]">Crew Morale</span>
              <span className={`font-bold tabular-nums ${moralePct >= 75 ? 'text-emerald-300' : moralePct >= 45 ? 'text-amber-300' : 'text-rose-300'}`}>
                {moralePct} / 100
              </span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${moralePct}%` }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className={`h-full ${
                  moralePct >= 75 ? 'bg-emerald-500' : moralePct >= 45 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
              />
            </div>
            <span className="text-[10px] text-slate-400 block mt-1.5">
              Restores morale &amp; mission readiness
            </span>
          </motion.div>

          {/* Stress Bar */}
          <motion.div
            whileHover={{ y: -2, borderColor: 'rgba(56, 189, 248, 0.45)' }}
            transition={{ duration: 0.18 }}
            className="bg-slate-950/80 border border-slate-800 rounded-lg p-3"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-slate-400 text-[11px]">Accumulated Stress</span>
              <span className={`font-bold tabular-nums ${stressTier.textClass}`}>
                {stressPct} • {stressTier.label}
              </span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stressPct}%` }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className={`h-full ${stressTier.barClass}`}
              />
            </div>
            <span className="text-[10px] text-slate-400 block mt-1.5">
              Lowers crew stress ({state.ship.amenitiesCount} Amenities)
            </span>
          </motion.div>

          {/* Mission Readiness Modifier */}
          <motion.div
            whileHover={{ y: -2, borderColor: 'rgba(56, 189, 248, 0.45)' }}
            transition={{ duration: 0.18 }}
            className="bg-slate-950/80 border border-slate-800 rounded-lg p-3 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-[11px]">Mission Readiness</span>
              <Activity className={`w-4 h-4 ${
                readiness.tone === 'positive'
                  ? 'text-emerald-400'
                  : readiness.tone === 'critical'
                  ? 'text-rose-400'
                  : readiness.tone === 'warning'
                  ? 'text-amber-400'
                  : 'text-cyan-400'
              }`} />
            </div>
            <div className={`text-sm font-bold mt-1 ${
              readiness.tone === 'positive'
                ? 'text-emerald-300'
                : readiness.tone === 'critical'
                ? 'text-rose-300'
                : readiness.tone === 'warning'
                ? 'text-amber-300'
                : 'text-cyan-300'
            }`}>
              {readiness.label}
            </div>
            <span className="text-[10px] text-slate-400 mt-1">
              Applies to all away-team skill checks
            </span>
          </motion.div>

          {/* Fatigued Officers */}
          <motion.div
            whileHover={{ y: -2, borderColor: 'rgba(56, 189, 248, 0.45)' }}
            transition={{ duration: 0.18 }}
            className="bg-slate-950/80 border border-slate-800 rounded-lg p-3 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-[11px]">Fatigued Officers</span>
              <span className={`font-bold tabular-nums ${fatiguedCrewCount > 0 ? 'text-amber-300' : 'text-emerald-300'}`}>
                {fatiguedCrewCount} / {livingCrew.length}
              </span>
            </div>
            <div className="text-xs text-slate-200 mt-1">
              {fatiguedCrewCount > 0
                ? `${fatiguedCrewCount} specialist${fatiguedCrewCount > 1 ? 's' : ''} carrying mission fatigue`
                : 'All specialists rested for duty'}
            </div>
            <span className="text-[10px] text-slate-400 mt-1">
              Resting clears all officer fatigue
            </span>
          </motion.div>
        </div>

        <AnimatePresence>
          {restFeedback && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              className={`mt-3 px-3 py-2 rounded-lg border text-xs font-mono-sci ${
                restFeedback.success
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                  : 'bg-rose-950/60 border-rose-500/60 text-rose-200'
              }`}
            >
              {restFeedback.message}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Top 4 Core Metrics Overview (Hull, Fuel, Power, Energy) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Hull Card (Glitches when < 20%) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.18, ease: EASE_SMOOTH }}
          whileHover={{ y: -2, borderColor: isHullCritical ? 'rgba(244, 63, 94, 0.85)' : 'rgba(16, 185, 129, 0.5)' }}
          className={`relative overflow-hidden bg-slate-900/80 border p-4 rounded-xl flex items-center space-x-3.5 ${
            isHullCritical ? 'border-rose-500/70' : 'border-slate-800'
          }`}
        >
          <CriticalGlitchOverlay active={isHullCritical} label="LOW HULL" />
          <motion.div
            animate={isHullCritical ? glitchKeyframes : { x: 0, y: 0, skewX: 0, opacity: 1 }}
            transition={isHullCritical ? glitchTransition : { duration: 0.2 }}
            className="flex items-center space-x-3.5 w-full"
          >
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
              isHullCritical
                ? 'bg-rose-950/70 border-rose-500/60 text-rose-400'
                : 'bg-emerald-950/60 border-emerald-800/40 text-emerald-400'
            }`}>
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-mono-sci text-slate-400 block">Hull Integrity</span>
              <div
                className={`text-xl font-bold font-display tabular-nums ${
                  isHullCritical ? 'text-rose-300' : 'text-white'
                }`}
                style={
                  isHullCritical
                    ? { textShadow: '-2px 0 rgba(244,63,94,0.85), 2px 0 rgba(34,211,238,0.65)' }
                    : undefined
                }
              >
                {state.ship.hullCurrent} / {state.ship.hullMax}
              </div>
              <span className={`text-[10px] font-mono-sci block truncate ${
                isHullCritical ? 'text-rose-400 font-bold' : 'text-emerald-400'
              }`}>
                {isHullCritical
                  ? 'Critical Structural Failure'
                  : `+${state.ship.defensesCount * 18} from ${state.ship.defensesCount} Defense blocks`}
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Fuel Card (Glitches when < 20%) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.21, ease: EASE_SMOOTH }}
          whileHover={{ y: -2, borderColor: isFuelCritical ? 'rgba(244, 63, 94, 0.85)' : 'rgba(34, 211, 238, 0.5)' }}
          className={`relative overflow-hidden bg-slate-900/80 border p-4 rounded-xl flex items-center space-x-3.5 ${
            isFuelCritical ? 'border-rose-500/70' : 'border-slate-800'
          }`}
        >
          <CriticalGlitchOverlay active={isFuelCritical} label="LOW FUEL" />
          <motion.div
            animate={isFuelCritical ? glitchKeyframes : { x: 0, y: 0, skewX: 0, opacity: 1 }}
            transition={isFuelCritical ? glitchTransition : { duration: 0.2 }}
            className="flex items-center space-x-3.5 w-full"
          >
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
              isFuelCritical
                ? 'bg-rose-950/70 border-rose-500/60 text-rose-400'
                : 'bg-cyan-950/60 border-cyan-800/40 text-cyan-400'
            }`}>
              <Fuel className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-mono-sci text-slate-400 block">Deuterium Fuel</span>
              <div
                className={`text-xl font-bold font-display tabular-nums ${
                  isFuelCritical ? 'text-rose-300' : 'text-white'
                }`}
                style={
                  isFuelCritical
                    ? { textShadow: '-2px 0 rgba(244,63,94,0.85), 2px 0 rgba(34,211,238,0.65)' }
                    : undefined
                }
              >
                {Math.round(state.ship.fuelCurrent)} / {state.ship.fuelMax}
              </div>
              <span className={`text-[10px] font-mono-sci block truncate ${
                isFuelCritical ? 'text-rose-400 font-bold' : 'text-cyan-400'
              }`}>
                {isFuelCritical ? 'Reserve Thrusters Only' : 'Warp Tank Nominal'}
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Power Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.24, ease: EASE_SMOOTH }}
          whileHover={{ y: -2, borderColor: 'rgba(245, 158, 11, 0.5)' }}
          className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center space-x-3.5"
        >
          <div className="w-10 h-10 rounded-lg bg-amber-950/60 border border-amber-800/40 flex items-center justify-center text-amber-400 shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-mono-sci text-slate-400 block">Power (Damage &amp; Ops)</span>
            <div className="text-xl font-bold font-display text-white tabular-nums">{state.ship.power}</div>
            <span className="text-[10px] text-amber-400 font-mono-sci block truncate">
              +{state.ship.powerCount * 14} from {state.ship.powerCount} Power cores
            </span>
          </div>
        </motion.div>

        {/* Energy Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.27, ease: EASE_SMOOTH }}
          whileHover={{ y: -2, borderColor: 'rgba(56, 189, 248, 0.5)' }}
          className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center space-x-3.5"
        >
          <div className="w-10 h-10 rounded-lg bg-sky-950/60 border border-sky-800/40 flex items-center justify-center text-sky-400 shrink-0">
            <BatteryCharging className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-mono-sci text-slate-400 block">Energy (Engine / Speed)</span>
            <div className="text-xl font-bold font-display text-white tabular-nums">{state.ship.energy}</div>
            <span className="text-[10px] text-sky-400 font-mono-sci block truncate">
              +{state.ship.enginesCount * 12} from {state.ship.enginesCount} Engine drives
            </span>
          </div>
        </motion.div>
      </div>

      {/* Main Grid: Blocks Matrix & Module Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Blocks Matrix (Left 8 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.28, ease: EASE_SMOOTH }}
          className="lg:col-span-8 bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-xl"
        >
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
                <motion.div
                  key={block.id || idx}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: isSelected ? 1.03 : 1 }}
                  transition={{ duration: 0.25, delay: Math.min(0.45, 0.28 + idx * 0.014), ease: EASE_SMOOTH }}
                  whileHover={{ scale: 1.06, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => { soundManager.playClick(); setSelectedBlockIndex(idx); }}
                  className={`p-2.5 rounded-lg border text-center cursor-pointer transition-colors ${
                    getBlockColor(block.type)
                  } ${
                    isSelected ? 'ring-2 ring-cyan-400 shadow-lg' : ''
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
                </motion.div>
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
        </motion.div>

        {/* Selected Block Inspector & Action Hub (Right 4 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.32, ease: EASE_SMOOTH }}
          className="lg:col-span-4 space-y-4"
        >
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl">
            <AnimatePresence mode="wait">
              {selectedBlockIndex !== null && selectedBlock ? (
                <motion.div
                  key={`block-${selectedBlockIndex}-${selectedBlock.type}-${selectedBlock.level}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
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
                        <motion.button
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={handleUpgrade}
                          className="py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono-sci text-xs font-bold flex items-center justify-center space-x-1 shadow transition-colors"
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5" />
                          <span>Upgrade Mk {selectedBlock.level + 1}</span>
                        </motion.button>

                        <motion.button
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={handleDismantle}
                          className="py-2 px-3 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800/60 font-mono-sci text-xs font-bold flex items-center justify-center space-x-1 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Dismantle</span>
                        </motion.button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span className="text-xs font-mono-sci text-slate-400 block mb-2">
                        Install New Facility Module:
                      </span>

                      <div className="space-y-2">
                        {availableModuleTypes.map((mod) => (
                          <motion.div
                            key={mod.type}
                            whileHover={{ x: 3, borderColor: 'rgba(6, 182, 212, 0.5)' }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleInstall(mod.type)}
                            className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:bg-slate-900 cursor-pointer transition-colors flex items-center justify-between"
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
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="block-empty-inspector"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="text-center py-8 text-slate-500"
                >
                  <Layers className="w-8 h-8 mx-auto mb-2 opacity-40 text-cyan-400" />
                  <p className="text-xs font-mono-sci">
                    Select a compartment block on the hull matrix to view details, upgrade facilities, or construct modules.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

