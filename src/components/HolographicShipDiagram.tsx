import React, { useMemo, useRef, useState } from 'react';
import { BlockType, CrewMember, ShipBlock, ShipState } from '../types/game';
import {
  RotateCcw,
  RotateCw,
  Compass,
  Wrench,
  Users,
  Shield,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Coffee
} from 'lucide-react';
import { soundManager } from '../utils/sound';

export type ModuleDamageTier = 'nominal' | 'strained' | 'critical' | 'empty';
export type CrewDutyState = 'Active Duty' | 'Damage Control' | 'Rest Recovery' | 'Away Team';
type HoloLayerMode = 'all' | 'damage' | 'crew';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  depth: number;
  scale: number;
}

interface CrewStationAssignment {
  member: CrewMember;
  stationKey: 'bridge' | number;
  stationLabel: string;
  duty: CrewDutyState;
  initials: string;
}

interface ModuleTelemetry {
  index: number;
  block: ShipBlock;
  tier: ModuleDamageTier;
  tierLabel: string;
  position: Vec3;
  size: { dx: number; dy: number; dz: number };
  assignedCrew: CrewStationAssignment[];
}

interface HolographicShipDiagramProps {
  ship: ShipState;
  crew: CrewMember[];
  activeAwayTeamIds: string[];
  hasActiveMission: boolean;
  selectedBlockIndex: number | null;
  onSelectBlock: (index: number | null) => void;
  onRepairHull?: () => boolean;
  onRestCrew?: () => void;
}

const DEFAULT_YAW = -36;
const DEFAULT_PITCH = 25;

// 24 well-spaced 3D ship hardpoints across Forward Saucer, Dorsal Deck, Midship Spine, and Nacelles
const HULL_HARDPOINTS: { pos: Vec3; zone: 'saucer' | 'dorsal' | 'mid' | 'core' | 'nacelle' }[] = [
  // Forward Saucer & Lab Ring
  { pos: { x: -102, y: -38, z: 10 }, zone: 'saucer' },
  { pos: { x: -102, y: 38, z: 10 }, zone: 'saucer' },
  { pos: { x: -64, y: -62, z: 8 }, zone: 'saucer' },
  { pos: { x: -64, y: 62, z: 8 }, zone: 'saucer' },
  { pos: { x: -118, y: 0, z: 12 }, zone: 'saucer' },
  { pos: { x: -32, y: -56, z: 8 }, zone: 'saucer' },
  { pos: { x: -32, y: 56, z: 8 }, zone: 'saucer' },
  // Dorsal Spine & Tactical Sponsons
  { pos: { x: -24, y: 0, z: 22 }, zone: 'dorsal' },
  { pos: { x: 10, y: -42, z: 10 }, zone: 'mid' },
  { pos: { x: 10, y: 42, z: 10 }, zone: 'mid' },
  { pos: { x: 16, y: 0, z: 4 }, zone: 'core' },
  { pos: { x: 48, y: 0, z: 2 }, zone: 'core' },
  { pos: { x: 46, y: -42, z: 6 }, zone: 'mid' },
  { pos: { x: 46, y: 42, z: 6 }, zone: 'mid' },
  { pos: { x: 82, y: 0, z: 0 }, zone: 'core' },
  { pos: { x: 84, y: -32, z: 6 }, zone: 'mid' },
  { pos: { x: 84, y: 32, z: 6 }, zone: 'mid' },
  // Aft Nacelle & Propulsion Bays
  { pos: { x: 112, y: -68, z: 22 }, zone: 'nacelle' },
  { pos: { x: 112, y: 68, z: 22 }, zone: 'nacelle' },
  { pos: { x: 146, y: -68, z: 22 }, zone: 'nacelle' },
  { pos: { x: 146, y: 68, z: 22 }, zone: 'nacelle' },
  { pos: { x: -72, y: 0, z: -8 }, zone: 'mid' },
  { pos: { x: -12, y: -24, z: -10 }, zone: 'mid' },
  { pos: { x: -12, y: 24, z: -10 }, zone: 'mid' }
];

function getBlockExposureScore(type: BlockType): number {
  switch (type) {
    case 'Defenses':
      return 22;
    case 'Engines':
      return 18;
    case 'Barracks':
      return 14;
    case 'Labs':
      return 10;
    case 'Power':
      return 8;
    case 'Quarters':
      return 4;
    case 'Amenities':
      return 2;
    default:
      return 0;
  }
}

export function computeModuleDamageTier(
  block: ShipBlock,
  index: number,
  ship: ShipState
): ModuleDamageTier {
  if (block.type === 'Empty') return 'empty';
  const hullMax = Math.max(1, ship.hullMax);
  const hullRatio = Math.max(0, Math.min(1, ship.hullCurrent / hullMax));

  // Full or near-pristine hull keeps all modules completely Nominal
  if (hullRatio >= 0.88) return 'nominal';

  const stressPenalty = ((ship.stress ?? 10) / 100) * 0.14;
  const exposure = getBlockExposureScore(block.type) / 100;
  const deterministicVariance = (((index * 19 + block.level * 7) % 17) - 8) / 100;
  const levelResilience = Math.min(0.14, (block.level - 1) * 0.045);

  const effectiveIntegrity =
    hullRatio - exposure * (1 - hullRatio) - stressPenalty + levelResilience + deterministicVariance;

  if (hullRatio < 0.2 || effectiveIntegrity < 0.34) return 'critical';
  if (effectiveIntegrity < 0.68) return 'strained';
  return 'nominal';
}

function getTierLabel(tier: ModuleDamageTier): string {
  switch (tier) {
    case 'nominal':
      return 'Nominal';
    case 'strained':
      return 'Strained';
    case 'critical':
      return 'Critical';
    default:
      return 'Open Bay';
  }
}

function getPreferredBlocksForRole(role: CrewMember['role']): BlockType[] {
  switch (role) {
    case 'Scientist':
      return ['Labs', 'Power', 'Amenities'];
    case 'Engineer':
      return ['Power', 'Engines', 'Defenses'];
    case 'Soldier':
      return ['Barracks', 'Defenses', 'Engines'];
    case 'Medic':
      return ['Amenities', 'Labs', 'Quarters'];
    case 'Diplomat':
      return ['Quarters', 'Amenities', 'Labs'];
    case 'Command':
    default:
      return ['Defenses', 'Quarters', 'Power'];
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

export const HolographicShipDiagram: React.FC<HolographicShipDiagramProps> = ({
  ship,
  crew,
  activeAwayTeamIds,
  hasActiveMission,
  selectedBlockIndex,
  onSelectBlock,
  onRepairHull,
  onRestCrew
}) => {
  const [yawDeg, setYawDeg] = useState<number>(DEFAULT_YAW);
  const [pitchDeg, setPitchDeg] = useState<number>(DEFAULT_PITCH);
  const [layerMode, setLayerMode] = useState<HoloLayerMode>('all');
  const [bridgeSelected, setBridgeSelected] = useState<boolean>(false);
  const [manualStations, setManualStations] = useState<Record<string, 'bridge' | number>>({});
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0
  });

  const livingCrew = useMemo(() => crew.filter(c => !c.isDead), [crew]);
  const hullMax = Math.max(1, ship.hullMax);
  const hullRatio = ship.hullCurrent / hullMax;
  const isHullCritical = hullRatio < 0.2;
  const shieldLevel = ship.upgrades?.shieldLevel ?? 0;

  // Map blocks to 3D hardpoints based on index & type while preventing overlap
  const moduleData = useMemo(() => {
    const blocks = ship.blocks;
    const damageTiers = blocks.map((block, idx) => computeModuleDamageTier(block, idx, ship));

    // Assign real-time crew station placements
    const usageCount: Record<number, number> = {};
    const assignments: CrewStationAssignment[] = livingCrew.map((member) => {
      const manual = manualStations[member.id];
      let stationKey: 'bridge' | number = 'bridge';

      if (manual !== undefined) {
        if (manual === 'bridge') {
          stationKey = 'bridge';
        } else if (blocks[manual] && blocks[manual].type !== 'Empty') {
          stationKey = manual;
        }
      } else if (member.role === 'Command' && member.fatiguedSteps === 0) {
        stationKey = 'bridge';
      } else {
        const preferences: BlockType[] =
          member.fatiguedSteps > 0
            ? ['Amenities', 'Quarters', ...getPreferredBlocksForRole(member.role)]
            : getPreferredBlocksForRole(member.role);

        let chosenIndex: number | null = null;
        for (const prefType of preferences) {
          const candidates = blocks
            .map((b, idx) => ({ b, idx }))
            .filter(item => item.b.type === prefType);
          if (candidates.length > 0) {
            // Pick least-crowded matching compartment
            candidates.sort((a, b) => (usageCount[a.idx] || 0) - (usageCount[b.idx] || 0));
            chosenIndex = candidates[0].idx;
            break;
          }
        }
        if (chosenIndex !== null) {
          stationKey = chosenIndex;
          usageCount[chosenIndex] = (usageCount[chosenIndex] || 0) + 1;
        } else {
          stationKey = 'bridge';
        }
      }

      const isAway = hasActiveMission && activeAwayTeamIds.includes(member.id);
      const stationTier = typeof stationKey === 'number' ? damageTiers[stationKey] : isHullCritical ? 'critical' : 'nominal';
      let duty: CrewDutyState = 'Active Duty';
      if (isAway) {
        duty = 'Away Team';
      } else if (stationTier === 'critical' || stationTier === 'strained') {
        duty = 'Damage Control';
      } else if (member.fatiguedSteps > 0) {
        duty = 'Rest Recovery';
      }

      const stationLabel =
        stationKey === 'bridge'
          ? 'Command Bridge'
          : `Block #${stationKey + 1} · ${blocks[stationKey]?.type || 'Deck'}`;

      return {
        member,
        stationKey,
        stationLabel,
        duty,
        initials: getInitials(member.name)
      };
    });

    const modules: ModuleTelemetry[] = blocks.map((block, index) => {
      const hp = HULL_HARDPOINTS[index % HULL_HARDPOINTS.length];
      const tier = damageTiers[index];
      const assignedCrew = assignments.filter(a => a.stationKey === index);
      const scaleMult = ship.shipClass === 'Heavy' ? 1.07 : ship.shipClass === 'Light' ? 0.93 : 1;

      return {
        index,
        block,
        tier,
        tierLabel: getTierLabel(tier),
        position: {
          x: hp.pos.x * scaleMult,
          y: hp.pos.y * scaleMult,
          z: hp.pos.z * scaleMult
        },
        size: {
          dx: block.type === 'Empty' ? 9 : 11.5,
          dy: block.type === 'Empty' ? 9 : 11.5,
          dz: block.type === 'Empty' ? 4.5 : 8.5 + Math.min(4, block.level - 1) * 1.4
        },
        assignedCrew
      };
    });

    const bridgeCrew = assignments.filter(a => a.stationKey === 'bridge');

    return { modules, assignments, bridgeCrew };
  }, [ship, livingCrew, manualStations, hasActiveMission, activeAwayTeamIds, isHullCritical]);

  // 3D Projection Helper
  const project = useMemo(() => {
    const yawRad = (yawDeg * Math.PI) / 180;
    const pitchRad = (pitchDeg * Math.PI) / 180;
    const cosY = Math.cos(yawRad);
    const sinY = Math.sin(yawRad);
    const cosP = Math.cos(pitchRad);
    const sinP = Math.sin(pitchRad);
    const cx = 380;
    const cy = 218;
    const focal = 720;

    return (p: Vec3): ProjectedPoint => {
      const rx = p.x * cosY - p.y * sinY;
      const ry = p.x * sinY + p.y * cosY;
      const depth = ry * cosP + p.z * sinP;
      const scale = focal / (focal - depth * 0.45);
      return {
        x: cx + rx * scale * 1.32,
        y: cy + (ry * sinP - p.z * cosP) * scale * 1.32,
        depth,
        scale
      };
    };
  }, [yawDeg, pitchDeg]);

  // Build wireframe rings & hull ribs for the ship silhouette
  const hullGeometry = useMemo(() => {
    const classScale = ship.shipClass === 'Heavy' ? 1.07 : ship.shipClass === 'Light' ? 0.93 : 1;
    const S = (pts: Vec3[]) =>
      pts.map(pt => project({ x: pt.x * classScale, y: pt.y * classScale, z: pt.z * classScale }));
    const polyStr = (pts: ProjectedPoint[]) => pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    // Base holographic projection ring on z = -44
    const baseRingOuter: Vec3[] = [];
    const baseRingInner: Vec3[] = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      baseRingOuter.push({ x: Math.cos(a) * 188, y: Math.sin(a) * 145, z: -46 });
      baseRingInner.push({ x: Math.cos(a) * 130, y: Math.sin(a) * 100, z: -46 });
    }

    // Ship-type specific 3D hull wireframe rings
    const saucerPts: Vec3[] = [];
    const saucerUpperPts: Vec3[] = [];
    const shieldPts: Vec3[] = [];
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      if (ship.type === 'Military') {
        // Angular spearhead hull contour
        const rx = Math.cos(a) * 86 - 52;
        const ry = Math.sin(a) * (Math.cos(a) < 0 ? 44 : 74);
        saucerPts.push({ x: rx, y: ry, z: 6 });
        saucerUpperPts.push({ x: rx * 0.72 - 14, y: ry * 0.68, z: 18 });
      } else if (ship.type === 'Diplomacy') {
        // Sweeping elliptical diplomat saucer
        saucerPts.push({ x: -64 + Math.cos(a) * 78, y: Math.sin(a) * 88, z: 6 });
        saucerUpperPts.push({ x: -64 + Math.cos(a) * 52, y: Math.sin(a) * 60, z: 18 });
      } else {
        // Classic Science circular saucer
        saucerPts.push({ x: -64 + Math.cos(a) * 82, y: Math.sin(a) * 82, z: 6 });
        saucerUpperPts.push({ x: -64 + Math.cos(a) * 54, y: Math.sin(a) * 54, z: 18 });
      }
      shieldPts.push({ x: 8 + Math.cos(a) * 184, y: Math.sin(a) * 124, z: 6 });
    }

    const spineUpper = S([
      { x: -34, y: -18, z: 14 },
      { x: 96, y: -14, z: 10 },
      { x: 108, y: 0, z: 6 },
      { x: 96, y: 14, z: 10 },
      { x: -34, y: 18, z: 14 }
    ]);
    const spineLower = S([
      { x: -24, y: -14, z: -14 },
      { x: 92, y: -10, z: -12 },
      { x: 102, y: 0, z: -8 },
      { x: 92, y: 10, z: -12 },
      { x: -24, y: 14, z: -14 }
    ]);

    const portNacelle = S([
      { x: 84, y: -68, z: 26 },
      { x: 170, y: -68, z: 26 },
      { x: 174, y: -60, z: 18 },
      { x: 80, y: -60, z: 18 }
    ]);
    const starNacelle = S([
      { x: 84, y: 68, z: 26 },
      { x: 170, y: 68, z: 26 },
      { x: 174, y: 60, z: 18 },
      { x: 80, y: 60, z: 18 }
    ]);
    const portPylon = S([
      { x: 64, y: -14, z: 4 },
      { x: 102, y: -64, z: 22 }
    ]);
    const starPylon = S([
      { x: 64, y: 14, z: 4 },
      { x: 102, y: 64, z: 22 }
    ]);

    // Dorsal hull axis line (prow to stern)
    const axisForeAft = S([
      { x: -175, y: 0, z: -46 },
      { x: 185, y: 0, z: -46 }
    ]);
    const axisPortStar = S([
      { x: 0, y: -135, z: -46 },
      { x: 0, y: 135, z: -46 }
    ]);

    return {
      baseRingOuter: polyStr(projectAll(baseRingOuter, project)),
      baseRingInner: polyStr(projectAll(baseRingInner, project)),
      saucer: polyStr(S(saucerPts)),
      saucerUpper: polyStr(S(saucerUpperPts)),
      shield: polyStr(S(shieldPts)),
      spineUpper: polyStr(spineUpper),
      spineLower: polyStr(spineLower),
      portNacelle: polyStr(portNacelle),
      starNacelle: polyStr(starNacelle),
      portPylon,
      starPylon,
      axisForeAft,
      axisPortStar
    };
  }, [project, ship.shipClass, ship.type]);

  // Project 3D module prisms + Bridge and sort back-to-front by depth
  const sortedPrimitives = useMemo(() => {
    const bridgePos: Vec3 = { x: -64, y: 0, z: 28 };
    const bridgeProj = project(bridgePos);

    const moduleRenderables = moduleData.modules.map((mod) => {
      const { x, y, z } = mod.position;
      const { dx, dy, dz } = mod.size;
      const topCorners = [
        project({ x: x - dx, y: y - dy, z: z + dz }),
        project({ x: x + dx, y: y - dy, z: z + dz }),
        project({ x: x + dx, y: y + dy, z: z + dz }),
        project({ x: x - dx, y: y + dy, z: z + dz })
      ];
      const botCorners = [
        project({ x: x - dx, y: y - dy, z }),
        project({ x: x + dx, y: y - dy, z }),
        project({ x: x + dx, y: y + dy, z }),
        project({ x: x - dx, y: y + dy, z })
      ];
      const center = project({ x, y, z: z + dz * 0.5 });
      const markerTop = project({ x, y, z: z + dz + 19 });

      return {
        kind: 'module' as const,
        mod,
        topCorners,
        botCorners,
        center,
        markerTop,
        depth: center.depth
      };
    });

    const allItems = [
      ...moduleRenderables,
      {
        kind: 'bridge' as const,
        pos: bridgePos,
        proj: bridgeProj,
        markerTop: project({ x: bridgePos.x, y: bridgePos.y, z: bridgePos.z + 21 }),
        depth: bridgeProj.depth + 2
      }
    ];

    allItems.sort((a, b) => a.depth - b.depth);
    return allItems;
  }, [moduleData.modules, project]);

  // Power conduit lines from Power cores (or ship core) to Engines / Defenses / Bridge
  const conduitLines = useMemo(() => {
    const coreModule =
      moduleData.modules.find(m => m.block.type === 'Power') ||
      moduleData.modules.find(m => m.block.type !== 'Empty');
    if (!coreModule) return [];
    const origin = project(coreModule.position);
    const targets = moduleData.modules.filter(
      m => m.index !== coreModule.index && m.block.type !== 'Empty'
    );
    return targets.map(target => ({
      id: `${coreModule.index}-${target.index}`,
      from: origin,
      to: project(target.position),
      tier:
        target.tier === 'critical' || coreModule.tier === 'critical'
          ? 'critical'
          : target.tier === 'strained' || coreModule.tier === 'strained'
          ? 'strained'
          : 'nominal'
    }));
  }, [moduleData.modules, project]);

  const counts = useMemo(() => {
    let nominal = 0;
    let strained = 0;
    let critical = 0;
    let empty = 0;
    for (const m of moduleData.modules) {
      if (m.tier === 'nominal') nominal++;
      else if (m.tier === 'strained') strained++;
      else if (m.tier === 'critical') critical++;
      else empty++;
    }
    return { nominal, strained, critical, empty };
  }, [moduleData.modules]);

  const selectedModule =
    !bridgeSelected && selectedBlockIndex !== null
      ? moduleData.modules.find(m => m.index === selectedBlockIndex) ?? null
      : null;

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-holo-interactive="true"]')) return;
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    setYawDeg(prev => prev + dx * 0.45);
    setPitchDeg(prev => Math.max(10, Math.min(54, prev + dy * 0.35)));
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
    }
  };

  const assignCrewToStation = (crewId: string, station: 'bridge' | number) => {
    soundManager.playClick();
    setManualStations(prev => ({ ...prev, [crewId]: station }));
  };

  const getTierPalette = (tier: ModuleDamageTier, isSelected: boolean) => {
    if (tier === 'critical') {
      return {
        topFill: isSelected ? 'rgba(244, 63, 94, 0.52)' : 'rgba(244, 63, 94, 0.32)',
        sideFill: 'rgba(136, 19, 55, 0.45)',
        stroke: isSelected ? '#fda4af' : '#f43f5e',
        text: '#fecdd3'
      };
    }
    if (tier === 'strained') {
      return {
        topFill: isSelected ? 'rgba(245, 158, 11, 0.48)' : 'rgba(245, 158, 11, 0.28)',
        sideFill: 'rgba(120, 53, 15, 0.42)',
        stroke: isSelected ? '#fde68a' : '#f59e0b',
        text: '#fde68a'
      };
    }
    if (tier === 'empty') {
      return {
        topFill: isSelected ? 'rgba(148, 163, 184, 0.24)' : 'rgba(30, 41, 59, 0.28)',
        sideFill: 'rgba(15, 23, 42, 0.32)',
        stroke: isSelected ? '#38bdf8' : '#475569',
        text: '#94a3b8'
      };
    }
    return {
      topFill: isSelected ? 'rgba(34, 211, 238, 0.46)' : 'rgba(6, 182, 212, 0.24)',
      sideFill: 'rgba(14, 116, 144, 0.38)',
      stroke: isSelected ? '#e0f2fe' : '#22d3ee',
      text: '#a5f3fc'
    };
  };

  const getDutyBadgeStyle = (duty: CrewDutyState) => {
    switch (duty) {
      case 'Damage Control':
        return 'text-amber-300';
      case 'Rest Recovery':
        return 'text-indigo-300';
      case 'Away Team':
        return 'text-cyan-300';
      default:
        return 'text-emerald-300';
    }
  };

  const installedModules = moduleData.modules.filter(m => m.block.type !== 'Empty');

  return (
    <section
      aria-label="Holographic Starship Schematic and Real-Time Crew Stations"
      className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5 mb-6 shadow-xl"
    >
      {/* Top Header & Interactive Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-display font-bold text-white tracking-wide">
            Holographic Deck Schematic &amp; Station Telemetry
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono-sci text-slate-400 mt-0.5 tabular-nums">
            <span className="text-emerald-300 font-semibold">{counts.nominal} Nominal</span>
            <span aria-hidden="true">·</span>
            <span className={counts.strained > 0 ? 'text-amber-300 font-semibold' : 'text-slate-400'}>
              {counts.strained} Strained
            </span>
            <span aria-hidden="true">·</span>
            <span className={counts.critical > 0 ? 'text-rose-400 font-semibold' : 'text-slate-400'}>
              {counts.critical} Critical
            </span>
            <span aria-hidden="true">·</span>
            <span>{livingCrew.length} Officers Assigned</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Layer Segmented Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
            {(
              [
                { id: 'all', label: 'All Systems' },
                { id: 'damage', label: 'Damage States' },
                { id: 'crew', label: 'Crew Stations' }
              ] as { id: HoloLayerMode; label: string }[]
            ).map(mode => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setLayerMode(mode.id);
                }}
                className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-mono-sci font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  layerMode === mode.id
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {/* 3D Orbit Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setYawDeg(y => y - 22);
              }}
              title="Rotate Left"
              aria-label="Rotate Hologram Left"
              className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/60 text-slate-300 hover:text-white text-xs font-mono-sci inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Rotate Left</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setYawDeg(y => y + 22);
              }}
              title="Rotate Right"
              aria-label="Rotate Hologram Right"
              className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/60 text-slate-300 hover:text-white text-xs font-mono-sci inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Rotate Right</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setYawDeg(DEFAULT_YAW);
                setPitchDeg(DEFAULT_PITCH);
              }}
              title="Reset Angle"
              aria-label="Reset Hologram Angle"
              className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/60 text-slate-300 hover:text-white text-xs font-mono-sci inline-flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset View</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: 3D Holographic Viewport (Left 7 cols) + Station Telemetry Inspector (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 3D Isometric Holographic SVG Canvas */}
        <div className="lg:col-span-7 relative rounded-xl bg-[#050a14] border border-cyan-900/50 overflow-hidden flex flex-col justify-between">
          <svg
            viewBox="0 0 760 430"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-[330px] sm:h-[400px] lg:h-[430px] select-none cursor-grab active:cursor-grabbing touch-none"
            role="img"
            aria-label={`Interactive 3D holographic schematic of ${ship.name} showing compartment damage and crew stations`}
          >
            <defs>
              <radialGradient id="holo-emitter-glow" cx="50%" cy="55%" r="55%">
                <stop offset="0%" stopColor={isHullCritical ? '#f43f5e' : '#06b6d4'} stopOpacity="0.2" />
                <stop offset="55%" stopColor="#0891b2" stopOpacity="0.07" />
                <stop offset="100%" stopColor="#050a14" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="holo-scanline" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
                <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
              </linearGradient>
              <pattern id="holo-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#0e7490" strokeOpacity="0.16" strokeWidth="0.7" />
              </pattern>
            </defs>

            {/* Backdrop & Projection Grid */}
            <rect width="760" height="430" fill="#050a14" />
            <rect width="760" height="430" fill="url(#holo-grid)" />
            <ellipse cx="380" cy="242" rx="310" ry="150" fill="url(#holo-emitter-glow)" />

            {/* 3D Base Emitter Rings & Axes */}
            <polygon
              points={hullGeometry.baseRingOuter}
              fill="none"
              stroke="#0891b2"
              strokeOpacity="0.35"
              strokeWidth="1.2"
              strokeDasharray="6 4"
            />
            <polygon
              points={hullGeometry.baseRingInner}
              fill="none"
              stroke="#06b6d4"
              strokeOpacity="0.24"
              strokeWidth="1"
            />
            <line
              x1={hullGeometry.axisForeAft[0].x}
              y1={hullGeometry.axisForeAft[0].y}
              x2={hullGeometry.axisForeAft[1].x}
              y2={hullGeometry.axisForeAft[1].y}
              stroke="#0891b2"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <line
              x1={hullGeometry.axisPortStar[0].x}
              y1={hullGeometry.axisPortStar[0].y}
              x2={hullGeometry.axisPortStar[1].x}
              y2={hullGeometry.axisPortStar[1].y}
              stroke="#0891b2"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="4 4"
            />

            {/* Shield Envelope Wireframe */}
            {(shieldLevel > 0 || !isHullCritical) && (
              <polygon
                points={hullGeometry.shield}
                fill="none"
                stroke={isHullCritical ? '#f43f5e' : '#38bdf8'}
                strokeOpacity={isHullCritical ? 0.35 : 0.2 + shieldLevel * 0.05}
                strokeWidth={1.1 + shieldLevel * 0.15}
                strokeDasharray={isHullCritical ? '5 8' : '10 5'}
              />
            )}

            {/* Hull Wireframe Silhouette (Engineering Spine, Pylons, Nacelles, Saucer Decks) */}
            <g opacity={layerMode === 'all' ? 0.9 : 0.55}>
              <polyline
                points={hullGeometry.spineLower}
                fill="rgba(8, 145, 178, 0.06)"
                stroke="#0ea5e9"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              <polyline
                points={hullGeometry.spineUpper}
                fill="rgba(6, 182, 212, 0.08)"
                stroke="#22d3ee"
                strokeOpacity="0.58"
                strokeWidth="1.4"
              />
              <line
                x1={hullGeometry.portPylon[0].x}
                y1={hullGeometry.portPylon[0].y}
                x2={hullGeometry.portPylon[1].x}
                y2={hullGeometry.portPylon[1].y}
                stroke="#22d3ee"
                strokeOpacity="0.5"
                strokeWidth="2"
              />
              <line
                x1={hullGeometry.starPylon[0].x}
                y1={hullGeometry.starPylon[0].y}
                x2={hullGeometry.starPylon[1].x}
                y2={hullGeometry.starPylon[1].y}
                stroke="#22d3ee"
                strokeOpacity="0.5"
                strokeWidth="2"
              />
              <polygon
                points={hullGeometry.portNacelle}
                fill="rgba(14, 165, 233, 0.12)"
                stroke="#38bdf8"
                strokeOpacity="0.65"
                strokeWidth="1.3"
              />
              <polygon
                points={hullGeometry.starNacelle}
                fill="rgba(14, 165, 233, 0.12)"
                stroke="#38bdf8"
                strokeOpacity="0.65"
                strokeWidth="1.3"
              />
              <polygon
                points={hullGeometry.saucer}
                fill="rgba(6, 182, 212, 0.07)"
                stroke="#22d3ee"
                strokeOpacity="0.62"
                strokeWidth="1.5"
              />
              <polygon
                points={hullGeometry.saucerUpper}
                fill="rgba(34, 211, 238, 0.06)"
                stroke="#67e8f9"
                strokeOpacity="0.52"
                strokeWidth="1.2"
              />
            </g>

            {/* Power Conduit Energy Links */}
            {layerMode !== 'crew' && (
              <g>
                {conduitLines.map(line => (
                  <line
                    key={line.id}
                    x1={line.from.x}
                    y1={line.from.y}
                    x2={line.to.x}
                    y2={line.to.y}
                    stroke={
                      line.tier === 'critical'
                        ? '#f43f5e'
                        : line.tier === 'strained'
                        ? '#f59e0b'
                        : '#06b6d4'
                    }
                    strokeOpacity={line.tier === 'nominal' ? 0.25 : 0.45}
                    strokeWidth={line.tier === 'nominal' ? 1 : 1.4}
                    strokeDasharray={line.tier === 'critical' ? '3 4' : '4 3'}
                  />
                ))}
              </g>
            )}

            {/* Depth-Sorted 3D Isometric Compartment Prisms + Command Bridge */}
            {sortedPrimitives.map(item => {
              if (item.kind === 'bridge') {
                const isSelected = bridgeSelected;
                const bridgeTier: ModuleDamageTier = isHullCritical
                  ? 'critical'
                  : hullRatio < 0.6
                  ? 'strained'
                  : 'nominal';
                const p = item.proj;
                const showCrew = layerMode !== 'damage' && moduleData.bridgeCrew.length > 0;

                return (
                  <g
                    key="holo-bridge-node"
                    data-holo-interactive="true"
                    onClick={() => {
                      soundManager.playClick();
                      setBridgeSelected(true);
                      onSelectBlock(null);
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isSelected ? 16 : 12}
                      fill={
                        bridgeTier === 'critical'
                          ? 'rgba(244, 63, 94, 0.28)'
                          : bridgeTier === 'strained'
                          ? 'rgba(245, 158, 11, 0.25)'
                          : 'rgba(56, 189, 248, 0.26)'
                      }
                      stroke={isSelected ? '#ffffff' : bridgeTier === 'critical' ? '#fb7185' : '#67e8f9'}
                      strokeWidth={isSelected ? 2.2 : 1.5}
                    />
                    <text
                      x={p.x}
                      y={p.y + 3.5}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="700"
                      fill="#f8fafc"
                      className="font-mono-sci pointer-events-none"
                    >
                      CMD
                    </text>

                    {showCrew && (
                      <g className="pointer-events-none">
                        <line
                          x1={p.x}
                          y1={p.y - 12}
                          x2={item.markerTop.x}
                          y2={item.markerTop.y + 9}
                          stroke="#67e8f9"
                          strokeOpacity="0.65"
                          strokeWidth="1"
                        />
                        <rect
                          x={item.markerTop.x - 19}
                          y={item.markerTop.y - 8}
                          width="38"
                          height="16"
                          rx="4"
                          fill="#091326"
                          stroke="#38bdf8"
                          strokeWidth="1.2"
                        />
                        <text
                          x={item.markerTop.x}
                          y={item.markerTop.y + 3}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="700"
                          fill="#e0f2fe"
                          className="font-mono-sci"
                        >
                          {moduleData.bridgeCrew.length > 1
                            ? `${moduleData.bridgeCrew[0].initials}+${moduleData.bridgeCrew.length - 1}`
                            : moduleData.bridgeCrew[0].initials}
                        </text>
                      </g>
                    )}
                  </g>
                );
              }

              const { mod, topCorners, botCorners, center, markerTop } = item;
              const isSelected = !bridgeSelected && selectedBlockIndex === mod.index;
              const palette = getTierPalette(mod.tier, isSelected);
              const showCrewMarkers = layerMode !== 'damage' && mod.assignedCrew.length > 0;
              const showDamageGlyph = layerMode !== 'crew' && (mod.tier === 'critical' || mod.tier === 'strained');

              const topPoly = topCorners.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
              const frontFaceA = `${topCorners[1].x.toFixed(1)},${topCorners[1].y.toFixed(1)} ${topCorners[2].x.toFixed(1)},${topCorners[2].y.toFixed(1)} ${botCorners[2].x.toFixed(1)},${botCorners[2].y.toFixed(1)} ${botCorners[1].x.toFixed(1)},${botCorners[1].y.toFixed(1)}`;
              const frontFaceB = `${topCorners[2].x.toFixed(1)},${topCorners[2].y.toFixed(1)} ${topCorners[3].x.toFixed(1)},${topCorners[3].y.toFixed(1)} ${botCorners[3].x.toFixed(1)},${botCorners[3].y.toFixed(1)} ${botCorners[2].x.toFixed(1)},${botCorners[2].y.toFixed(1)}`;

              return (
                <g
                  key={`holo-mod-${mod.index}`}
                  data-holo-interactive="true"
                  onClick={() => {
                    soundManager.playClick();
                    setBridgeSelected(false);
                    onSelectBlock(mod.index);
                  }}
                  className="cursor-pointer"
                >
                  {/* Side faces */}
                  <polygon
                    points={frontFaceA}
                    fill={palette.sideFill}
                    stroke={palette.stroke}
                    strokeWidth={isSelected ? 1.6 : 0.9}
                    strokeDasharray={mod.tier === 'empty' ? '3 2' : undefined}
                  />
                  <polygon
                    points={frontFaceB}
                    fill={palette.sideFill}
                    stroke={palette.stroke}
                    strokeWidth={isSelected ? 1.6 : 0.9}
                    strokeDasharray={mod.tier === 'empty' ? '3 2' : undefined}
                  />
                  {/* Top deck face */}
                  <polygon
                    points={topPoly}
                    fill={palette.topFill}
                    stroke={palette.stroke}
                    strokeWidth={isSelected ? 2.1 : 1.2}
                    strokeDasharray={mod.tier === 'empty' ? '3 2' : undefined}
                  />

                  {/* Selection Ring */}
                  {isSelected && (
                    <circle
                      cx={center.x}
                      cy={center.y}
                      r="17"
                      fill="none"
                      stroke="#f8fafc"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                  )}

                  {/* Module Index or Short Type Glyph */}
                  <text
                    x={(topCorners[0].x + topCorners[2].x) / 2}
                    y={(topCorners[0].y + topCorners[2].y) / 2 + 3}
                    textAnchor="middle"
                    fontSize={mod.tier === 'empty' ? '7.5' : '8'}
                    fontWeight="700"
                    fill={palette.text}
                    className="font-mono-sci pointer-events-none"
                  >
                    {mod.block.type === 'Empty'
                      ? `${mod.index + 1}`
                      : mod.block.type.slice(0, 3).toUpperCase()}
                  </text>

                  {/* Non-hue-only Damage Glyph */}
                  {showDamageGlyph && (
                    <text
                      x={topCorners[0].x + 2}
                      y={topCorners[0].y - 3}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="700"
                      fill={mod.tier === 'critical' ? '#fda4af' : '#fcd34d'}
                      className="pointer-events-none"
                    >
                      {mod.tier === 'critical' ? '✖' : '▲'}
                    </text>
                  )}

                  {/* Real-Time Crew Station Marker */}
                  {showCrewMarkers && (
                    <g className="pointer-events-none">
                      <line
                        x1={(topCorners[0].x + topCorners[2].x) / 2}
                        y1={(topCorners[0].y + topCorners[2].y) / 2 - 4}
                        x2={markerTop.x}
                        y2={markerTop.y + 8}
                        stroke={palette.stroke}
                        strokeOpacity="0.75"
                        strokeWidth="1"
                      />
                      <rect
                        x={markerTop.x - 16}
                        y={markerTop.y - 7}
                        width="32"
                        height="14"
                        rx="3.5"
                        fill="#091326"
                        stroke={
                          mod.assignedCrew.some(c => c.duty === 'Damage Control')
                            ? '#f59e0b'
                            : '#10b981'
                        }
                        strokeWidth="1.1"
                      />
                      <text
                        x={markerTop.x}
                        y={markerTop.y + 3}
                        textAnchor="middle"
                        fontSize="8"
                        fontWeight="700"
                        fill="#f8fafc"
                        className="font-mono-sci"
                      >
                        {mod.assignedCrew.length > 1
                          ? `${mod.assignedCrew[0].initials}+${mod.assignedCrew.length - 1}`
                          : mod.assignedCrew[0].initials}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Bottom Hologram Legend & Gesture Hint */}
          <div className="px-3.5 py-2 border-t border-cyan-950/60 bg-slate-950/85 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-sci text-slate-400">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-cyan-300">● Nominal</span>
              <span className="text-amber-300">▲ Strained</span>
              <span className="text-rose-400">✖ Critical</span>
              <span className="text-slate-400">□ Open Bay</span>
            </div>
            <span className="text-slate-400">Drag to orbit · Click any module or Bridge</span>
          </div>
        </div>

        {/* Right Column: Active Station Telemetry Inspector & Real-Time Crew Assignments */}
        <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
          {/* Selected Station / Module Detail Card */}
          <div className="bg-slate-950/85 border border-slate-800 rounded-xl p-4 space-y-3">
            {bridgeSelected ? (
              <>
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-800">
                  <div>
                    <div className="text-[11px] font-mono-sci text-cyan-400">
                      Command Deck · Dorsal Saucer Crest
                    </div>
                    <h3 className="text-base font-display font-bold text-white">
                      Main Command Bridge
                    </h3>
                  </div>
                  <span
                    className={`text-xs font-mono-sci font-bold inline-flex items-center gap-1 ${
                      isHullCritical
                        ? 'text-rose-400'
                        : hullRatio < 0.6
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }`}
                  >
                    {isHullCritical ? (
                      <XCircle className="w-3.5 h-3.5" />
                    ) : hullRatio < 0.6 ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    {isHullCritical ? 'Critical' : hullRatio < 0.6 ? 'Strained' : 'Nominal'}
                  </span>
                </div>

                <div className="text-xs font-mono-sci text-slate-300 tabular-nums">
                  Hull Integrity: <strong className="text-white">{ship.hullCurrent} / {ship.hullMax}</strong>
                  {' · '}Shield Array Mk <strong className="text-cyan-300">{shieldLevel}</strong>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono-sci text-slate-400">
                    Officers On Bridge Watch ({moduleData.bridgeCrew.length})
                  </div>
                  {moduleData.bridgeCrew.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No officers currently stationed on the Bridge.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {moduleData.bridgeCrew.map(a => (
                        <div
                          key={a.member.id}
                          className="flex items-center justify-between gap-2 text-xs bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-white truncate block">
                              {a.member.name}
                            </span>
                            <span className="text-[11px] font-mono-sci text-slate-400">
                              {a.member.role} · <span className={getDutyBadgeStyle(a.duty)}>{a.duty}</span>
                            </span>
                          </div>
                          {installedModules.length > 0 && (
                            <select
                              aria-label={`Reassign ${a.member.name}`}
                              value="bridge"
                              onChange={e => {
                                const val = e.target.value;
                                assignCrewToStation(a.member.id, val === 'bridge' ? 'bridge' : Number(val));
                              }}
                              className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono-sci text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                            >
                              <option value="bridge">Command Bridge</option>
                              {installedModules.map(m => (
                                <option key={m.index} value={m.index}>
                                  #{m.index + 1} {m.block.type}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : selectedModule ? (
              <>
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-800">
                  <div>
                    <div className="text-[11px] font-mono-sci text-cyan-400 tabular-nums">
                      Compartment #{selectedModule.index + 1} · {selectedModule.block.type === 'Empty' ? 'Available Slot' : `Mark ${selectedModule.block.level}`}
                    </div>
                    <h3 className="text-base font-display font-bold text-white">
                      {selectedModule.block.type === 'Empty'
                        ? `Open Hull Bay #${selectedModule.index + 1}`
                        : selectedModule.block.name || `${selectedModule.block.type} Module`}
                    </h3>
                  </div>

                  <span
                    className={`text-xs font-mono-sci font-bold inline-flex items-center gap-1 ${
                      selectedModule.tier === 'critical'
                        ? 'text-rose-400'
                        : selectedModule.tier === 'strained'
                        ? 'text-amber-300'
                        : selectedModule.tier === 'empty'
                        ? 'text-slate-400'
                        : 'text-emerald-300'
                    }`}
                  >
                    {selectedModule.tier === 'critical' && <XCircle className="w-3.5 h-3.5" />}
                    {selectedModule.tier === 'strained' && <AlertTriangle className="w-3.5 h-3.5" />}
                    {selectedModule.tier === 'nominal' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {selectedModule.tierLabel}
                  </span>
                </div>

                {selectedModule.block.type === 'Empty' ? (
                  <p className="text-xs text-slate-300 leading-relaxed">
                    This compartment bay is ready for construction. Select a module type in the Hull Compartment Matrix below to install new ship capabilities.
                  </p>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-sci text-slate-300">
                      <span>
                        State:{' '}
                        <strong
                          className={
                            selectedModule.tier === 'critical'
                              ? 'text-rose-300'
                              : selectedModule.tier === 'strained'
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                          }
                        >
                          {selectedModule.tierLabel}
                        </strong>
                      </span>
                      {(selectedModule.tier === 'strained' || selectedModule.tier === 'critical') &&
                        onRepairHull &&
                        ship.hullCurrent < ship.hullMax && (
                          <button
                            type="button"
                            onClick={() => onRepairHull()}
                            className="min-h-[32px] px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Wrench className="w-3 h-3" />
                            <span>Repair Hull</span>
                          </button>
                        )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono-sci text-slate-400">
                        Stationed Officers ({selectedModule.assignedCrew.length})
                      </div>
                      {selectedModule.assignedCrew.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          Operating on automated shipboard relays. Reassign an officer below to staff this deck.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {selectedModule.assignedCrew.map(a => (
                            <div
                              key={a.member.id}
                              className="flex items-center justify-between gap-2 text-xs bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5"
                            >
                              <div className="min-w-0">
                                <span className="font-semibold text-white truncate block">
                                  {a.member.name}
                                </span>
                                <span className="text-[11px] font-mono-sci text-slate-400">
                                  {a.member.role} · <span className={getDutyBadgeStyle(a.duty)}>{a.duty}</span>
                                </span>
                              </div>
                              <select
                                aria-label={`Reassign ${a.member.name}`}
                                value={String(selectedModule.index)}
                                onChange={e => {
                                  const val = e.target.value;
                                  assignCrewToStation(a.member.id, val === 'bridge' ? 'bridge' : Number(val));
                                }}
                                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono-sci text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                              >
                                <option value="bridge">Command Bridge</option>
                                {installedModules.map(m => (
                                  <option key={m.index} value={m.index}>
                                    #{m.index + 1} {m.block.type}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="space-y-2 py-1">
                <div className="flex items-center gap-2 text-sm font-display font-bold text-white">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  <span>Select Any Deck Node to Inspect</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Click any 3D module prism or the Command Bridge on the hologram to review damage status, check stationed specialists, or reassign crew duties in real time.
                </p>
                {ship.hullCurrent < ship.hullMax && onRepairHull && (
                  <button
                    type="button"
                    onClick={() => onRepairHull()}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono-sci font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Repair Damaged Modules</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Real-Time Crew Station Assignment List */}
          <div className="bg-slate-950/85 border border-slate-800 rounded-xl p-4 space-y-2.5 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold text-white">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>Real-Time Crew Stations</span>
              </div>
              {onRestCrew && livingCrew.some(c => c.fatiguedSteps > 0) && (
                <button
                  type="button"
                  onClick={onRestCrew}
                  className="text-[11px] font-mono-sci text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Coffee className="w-3 h-3" />
                  <span>Rest Fatigued</span>
                </button>
              )}
            </div>

            {moduleData.assignments.length === 0 ? (
              <p className="text-xs text-slate-500">No living officers aboard.</p>
            ) : (
              <div className="space-y-1.5 max-h-[210px] overflow-y-auto pr-1">
                {moduleData.assignments.map(a => {
                  const isFocused =
                    a.stationKey === 'bridge'
                      ? bridgeSelected
                      : !bridgeSelected && selectedBlockIndex === a.stationKey;

                  return (
                    <div
                      key={a.member.id}
                      onClick={() => {
                        soundManager.playClick();
                        if (a.stationKey === 'bridge') {
                          setBridgeSelected(true);
                          onSelectBlock(null);
                        } else {
                          setBridgeSelected(false);
                          onSelectBlock(a.stationKey);
                        }
                      }}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                        isFocused
                          ? 'bg-cyan-950/40 border-cyan-500/60'
                          : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono-sci text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">
                            {a.initials}
                          </span>
                          <span className="font-semibold text-white truncate">
                            {a.member.name}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono-sci text-slate-400 truncate mt-0.5">
                          {a.stationLabel} · <span className={getDutyBadgeStyle(a.duty)}>{a.duty}</span>
                        </div>
                      </div>

                      <select
                        aria-label={`Assign station for ${a.member.name}`}
                        value={a.stationKey === 'bridge' ? 'bridge' : String(a.stationKey)}
                        onClick={e => e.stopPropagation()}
                        onChange={e => {
                          const val = e.target.value;
                          assignCrewToStation(a.member.id, val === 'bridge' ? 'bridge' : Number(val));
                        }}
                        className="bg-slate-950 border border-slate-700 rounded px-1.5 py-1 text-[11px] font-mono-sci text-slate-200 max-w-[120px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                      >
                        <option value="bridge">Bridge</option>
                        {installedModules.map(m => (
                          <option key={m.index} value={m.index}>
                            #{m.index + 1} {m.block.type}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

function projectAll(pts: Vec3[], projector: (p: Vec3) => ProjectedPoint): ProjectedPoint[] {
  return pts.map(projector);
}
