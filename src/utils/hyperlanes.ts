import { StarSystem } from '../types/game';

function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateChaoticGalaxyCoords(
  count: number,
  mapWidth: number,
  mapHeight: number,
  seed: number = 20261201
): { x: number; y: number }[] {
  const rng = createSeededRng(seed);
  const minX = 95;
  const maxX = mapWidth - 95;
  const minY = 85;
  const maxY = mapHeight - 95;

  const clusters = [
    { x: mapWidth * 0.48, y: mapHeight * 0.51, rx: 165, ry: 135 },
    { x: mapWidth * 0.24, y: mapHeight * 0.27, rx: 220, ry: 175 },
    { x: mapWidth * 0.76, y: mapHeight * 0.24, rx: 230, ry: 160 },
    { x: mapWidth * 0.81, y: mapHeight * 0.64, rx: 210, ry: 195 },
    { x: mapWidth * 0.60, y: mapHeight * 0.81, rx: 240, ry: 150 },
    { x: mapWidth * 0.22, y: mapHeight * 0.76, rx: 215, ry: 175 },
    { x: mapWidth * 0.46, y: mapHeight * 0.19, rx: 205, ry: 130 }
  ];

  const riftZones = [
    { x: mapWidth * 0.36, y: mapHeight * 0.40, r: 105 },
    { x: mapWidth * 0.65, y: mapHeight * 0.46, r: 115 },
    { x: mapWidth * 0.43, y: mapHeight * 0.72, r: 95 }
  ];

  const coords: { x: number; y: number }[] = [];

  for (let i = 0; i < count; i++) {
    if (i === 0) {
      coords.push({
        x: Math.round(mapWidth * 0.48),
        y: Math.round(mapHeight * 0.52)
      });
      continue;
    }

    let x: number;
    let y: number;

    if (i <= 4) {
      // Inner chaotic core neighbors near Sol at uneven angles
      const baseAngle = i * 1.47 + (rng() - 0.5) * 0.75;
      const dist = 125 + rng() * 95;
      x = coords[0].x + Math.cos(baseAngle) * dist;
      y = coords[0].y + Math.sin(baseAngle) * dist;
    } else if (rng() < 0.16) {
      // Rogue deep-void systems scattered anywhere outside neat bands
      x = minX + rng() * (maxX - minX);
      y = minY + rng() * (maxY - minY);
    } else {
      const cluster = clusters[Math.floor(rng() * clusters.length)];
      const angle = rng() * Math.PI * 2;
      const radialBias = Math.pow(rng(), 0.72);
      const warp = 0.7 + rng() * 0.65;
      x = cluster.x + Math.cos(angle) * cluster.rx * radialBias * warp + (rng() - 0.5) * 70;
      y = cluster.y + Math.sin(angle) * cluster.ry * radialBias * warp + (rng() - 0.5) * 65;
    }

    // Push coordinates away from void rifts to carve irregular empty channels
    for (const rift of riftZones) {
      const dx = x - rift.x;
      const dy = y - rift.y;
      const dist = Math.hypot(dx, dy);
      if (dist < rift.r && dist > 0.1) {
        const pushOut = rift.r - dist + 14;
        x += (dx / dist) * pushOut;
        y += (dy / dist) * pushOut;
      }
    }

    coords.push({
      x: Math.max(minX, Math.min(maxX, x)),
      y: Math.max(minY, Math.min(maxY, y))
    });
  }

  // Organic collision relaxation so stars and labels remain readable without forming a grid
  for (let iter = 0; iter < 42; iter++) {
    for (let i = 1; i < coords.length; i++) {
      for (let j = 0; j < coords.length; j++) {
        if (i === j) continue;
        const dx = coords[i].x - coords[j].x;
        const dy = coords[i].y - coords[j].y;
        const scaledDist = Math.hypot(dx / 1.18, dy / 0.88);
        const minSep = 88;
        if (scaledDist < minSep) {
          const safeDist = Math.max(1, scaledDist);
          const push = ((minSep - safeDist) / minSep) * 14;
          const nx = dx === 0 && dy === 0 ? Math.cos(i * 1.9) : dx / safeDist;
          const ny = dx === 0 && dy === 0 ? Math.sin(i * 1.9) : dy / safeDist;
          coords[i].x += nx * push;
          coords[i].y += ny * push;
          if (j > 0) {
            coords[j].x -= nx * push * 0.45;
            coords[j].y -= ny * push * 0.45;
          }
        }
      }
      coords[i].x = Math.max(minX, Math.min(maxX, coords[i].x));
      coords[i].y = Math.max(minY, Math.min(maxY, coords[i].y));
    }
  }

  return coords.map(c => ({
    x: Math.round(c.x),
    y: Math.round(c.y)
  }));
}

export function buildConnectedHyperlanes(systems: StarSystem[], seed: number = 884217): StarSystem[] {
  if (systems.length === 0) return systems;
  const rng = createSeededRng(seed);
  const adj = new Map<string, Set<string>>();
  systems.forEach(s => adj.set(s.id, new Set<string>()));

  const addEdge = (aId: string, bId: string) => {
    if (aId === bId) return;
    adj.get(aId)?.add(bId);
    adj.get(bId)?.add(aId);
  };

  // Step 1: Prim's Minimum Spanning Tree guarantees full 90-system reachability from sys-0
  const connected = new Set<number>([0]);
  const remaining = new Set<number>();
  for (let i = 1; i < systems.length; i++) {
    remaining.add(i);
  }

  while (remaining.size > 0) {
    let bestFrom = 0;
    let bestTo = -1;
    let bestCost = Infinity;

    for (const u of connected) {
      const degPenalty = (adj.get(systems[u].id)?.size || 0) * 18;
      for (const v of remaining) {
        const dist = Math.hypot(systems[u].x - systems[v].x, systems[u].y - systems[v].y) + degPenalty;
        if (dist < bestCost) {
          bestCost = dist;
          bestFrom = u;
          bestTo = v;
        }
      }
    }

    if (bestTo === -1) break;
    addEdge(systems[bestFrom].id, systems[bestTo].id);
    connected.add(bestTo);
    remaining.delete(bestTo);
  }

  // Step 2: Ensure Sol (sys-0) has 3-4 branching hyperlanes
  const sol = systems[0];
  const nearSol = [...systems]
    .filter(s => s.id !== sol.id)
    .sort((a, b) => Math.hypot(sol.x - a.x, sol.y - a.y) - Math.hypot(sol.x - b.x, sol.y - b.y));
  for (const candidate of nearSol.slice(0, 4)) {
    if ((adj.get(sol.id)?.size || 0) >= 4) break;
    addEdge(sol.id, candidate.id);
  }

  // Step 3: Add irregular chaotic cross-lanes (1-2 local + occasional void jump)
  for (let i = 0; i < systems.length; i++) {
    const sys = systems[i];
    const currentSet = adj.get(sys.id)!;
    const targetDegree = i === 0 ? 4 : rng() < 0.28 ? 3 : rng() < 0.72 ? 2 : 4;
    if (currentSet.size >= targetDegree) continue;

    const candidates = systems
      .filter(other => other.id !== sys.id && !currentSet.has(other.id))
      .map(other => ({
        other,
        dist: Math.hypot(sys.x - other.x, sys.y - other.y)
      }))
      .sort((a, b) => a.dist - b.dist);

    // Pick unevenly among closest 5 candidates so network is organic rather than geometric
    const pool = candidates.slice(0, 5);
    while (currentSet.size < targetDegree && pool.length > 0) {
      const pickIdx = rng() < 0.65 ? 0 : Math.min(pool.length - 1, Math.floor(rng() * pool.length));
      const chosen = pool.splice(pickIdx, 1)[0];
      if (!chosen) break;
      if ((adj.get(chosen.other.id)?.size || 0) >= 5) continue;
      if (chosen.dist <= 390 || currentSet.size < 2) {
        addEdge(sys.id, chosen.other.id);
      }
    }
  }

  return systems.map(sys => ({
    ...sys,
    neighbors: Array.from(adj.get(sys.id) || [])
  }));
}

export function ensureChaoticMapAndHyperlanes(
  systems: StarSystem[],
  mapWidth: number,
  mapHeight: number
): StarSystem[] {
  const needsHyperlaneMigration =
    systems.length > 0 && systems.some(s => !Array.isArray(s.neighbors) || s.neighbors.length === 0);

  if (!needsHyperlaneMigration) {
    return systems;
  }

  const chaoticCoords = generateChaoticGalaxyCoords(systems.length, mapWidth, mapHeight);
  const relocated = systems.map((sys, idx) => {
    const fallbackCoord = chaoticCoords[idx] || { x: sys.x, y: sys.y };
    return {
      ...sys,
      x: fallbackCoord.x,
      y: fallbackCoord.y
    };
  });

  return buildConnectedHyperlanes(relocated);
}

export function isSystemFullySurveyed(system: StarSystem): boolean {
  if (!system.planets || system.planets.length === 0) return true;
  return system.planets.every(p => Boolean(p.visited));
}

export function areSystemsLinkedByHyperlane(a: StarSystem, b: StarSystem): boolean {
  return Boolean(a.neighbors?.includes(b.id) || b.neighbors?.includes(a.id));
}

export function isHyperlaneUnlockedBetween(fromSys: StarSystem, toSys: StarSystem): boolean {
  if (!areSystemsLinkedByHyperlane(fromSys, toSys)) return false;
  return isSystemFullySurveyed(fromSys) || isSystemFullySurveyed(toSys);
}

export interface HyperlaneTravelCheck {
  connected: boolean;
  unlocked: boolean;
  canTravel: boolean;
  surveyedInCurrent: number;
  totalInCurrent: number;
  reason?: string;
}

export function getHyperlaneTravelStatus(
  fromSys: StarSystem,
  toSys: StarSystem
): HyperlaneTravelCheck {
  const surveyedInCurrent = fromSys.planets.filter(p => p.visited).length;
  const totalInCurrent = fromSys.planets.length;
  const connected = areSystemsLinkedByHyperlane(fromSys, toSys);

  if (!connected) {
    return {
      connected: false,
      unlocked: false,
      canTravel: false,
      surveyedInCurrent,
      totalInCurrent,
      reason: `No direct hyperlane from ${fromSys.name} to ${toSys.name}. Travel must follow connected hyperlanes.`
    };
  }

  const currentDone = isSystemFullySurveyed(fromSys);
  const targetDone = isSystemFullySurveyed(toSys);
  const unlocked = currentDone || targetDone;

  if (!unlocked) {
    return {
      connected: true,
      unlocked: false,
      canTravel: false,
      surveyedInCurrent,
      totalInCurrent,
      reason: `Hyperlane locked: fully survey ${fromSys.name} (${surveyedInCurrent}/${totalInCurrent} planets) to unlock outgoing hyperlanes.`
    };
  }

  return {
    connected: true,
    unlocked: true,
    canTravel: true,
    surveyedInCurrent,
    totalInCurrent
  };
}

export function findShortestHyperlanePath(
  systems: StarSystem[],
  fromId: string,
  toId: string
): string[] {
  if (fromId === toId) return [fromId];
  const byId = new Map<string, StarSystem>(systems.map(s => [s.id, s]));
  const queue: string[] = [fromId];
  const parent = new Map<string, string | null>([[fromId, null]]);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === toId) {
      const path: string[] = [];
      let node: string | null = toId;
      while (node) {
        path.unshift(node);
        node = parent.get(node) ?? null;
      }
      return path;
    }

    const sys = byId.get(cur);
    if (!sys?.neighbors) continue;
    for (const nextId of sys.neighbors) {
      if (!parent.has(nextId)) {
        parent.set(nextId, cur);
        queue.push(nextId);
      }
    }
  }

  return [];
}
