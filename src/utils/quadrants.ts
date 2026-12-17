import { EarthInventory, QuadrantId, StarSystem } from '../types/game';
import { isSystemFullySurveyed } from './hyperlanes';

export const GALAXY_NAME = 'Arkuma';

export const QUADRANT_ORDER: QuadrantId[] = ['alpha', 'beta', 'charlie', 'delta'];

export interface QuadrantMeta {
  id: QuadrantId;
  label: string;
  fullName: string;
  entrySystemId: string;
  requiresGatewayBuild: boolean;
  description: string;
}

export const QUADRANT_META: Record<QuadrantId, QuadrantMeta> = {
  alpha: {
    id: 'alpha',
    label: 'Alpha',
    fullName: 'Arkuma — Alpha Quadrant',
    entrySystemId: 'sys-0',
    requiresGatewayBuild: true,
    description: 'United Earth core expanse anchored by Sol Orbital Base.'
  },
  beta: {
    id: 'beta',
    label: 'Beta',
    fullName: 'Arkuma — Beta Quadrant',
    entrySystemId: 'beta-sys-0',
    requiresGatewayBuild: true,
    description: 'Turbulent nebula reaches beyond the Alpha Quadrant Gateway.'
  },
  charlie: {
    id: 'charlie',
    label: 'Charlie',
    fullName: 'Arkuma — Charlie Quadrant',
    entrySystemId: 'charlie-sys-0',
    requiresGatewayBuild: true,
    description: 'Deep outer spiral accessible only after uniting Alpha and Beta.'
  },
  delta: {
    id: 'delta',
    label: 'Delta',
    fullName: 'Arkuma — Delta Quadrant',
    entrySystemId: 'delta-sys-0',
    requiresGatewayBuild: false,
    description: 'Farthest core of the Arkuma Galaxy requiring all three prior quadrants and gateways.'
  }
};

export interface QuadrantGatewayCost {
  alloy: number;
  dilithium: number;
  quantumCores: number;
  dataDisks: number;
}

// Calibrated so an average commander must complete at least 7 away-team missions
// alongside system surveys and salvage before affording a Quadrant Gateway.
export const QUADRANT_GATEWAY_COST: QuadrantGatewayCost = {
  alloy: 720,
  dilithium: 450,
  quantumCores: 5,
  dataDisks: 150
};

export const DEFAULT_QUADRANT_GATEWAYS: Record<QuadrantId, boolean> = {
  alpha: false,
  beta: false,
  charlie: false,
  delta: false
};

export function normalizeQuadrantGateways(
  gateways?: Partial<Record<QuadrantId, boolean>>
): Record<QuadrantId, boolean> {
  return {
    alpha: Boolean(gateways?.alpha),
    beta: Boolean(gateways?.beta),
    charlie: Boolean(gateways?.charlie),
    delta: Boolean(gateways?.delta)
  };
}

export function canAffordQuadrantGateway(inventory: EarthInventory): boolean {
  return (
    inventory.alloy >= QUADRANT_GATEWAY_COST.alloy &&
    inventory.dilithium >= QUADRANT_GATEWAY_COST.dilithium &&
    inventory.quantumCores >= QUADRANT_GATEWAY_COST.quantumCores &&
    inventory.dataDisks >= QUADRANT_GATEWAY_COST.dataDisks
  );
}

export function getSystemQuadrant(systemOrId: StarSystem | string): QuadrantId {
  if (typeof systemOrId !== 'string') {
    if (systemOrId.quadrant) return systemOrId.quadrant;
    if (systemOrId.id.startsWith('beta-')) return 'beta';
    if (systemOrId.id.startsWith('charlie-')) return 'charlie';
    if (systemOrId.id.startsWith('delta-')) return 'delta';
    return 'alpha';
  }
  if (systemOrId.startsWith('beta-')) return 'beta';
  if (systemOrId.startsWith('charlie-')) return 'charlie';
  if (systemOrId.startsWith('delta-')) return 'delta';
  return 'alpha';
}

export function getQuadrantSystems(
  systems: StarSystem[],
  quadrant: QuadrantId
): StarSystem[] {
  return systems.filter(s => getSystemQuadrant(s) === quadrant);
}

export interface QuadrantSurveyProgress {
  quadrant: QuadrantId;
  totalSystems: number;
  surveyedSystems: number;
  totalPlanets: number;
  surveyedPlanets: number;
  isComplete: boolean;
}

export function getQuadrantSurveyProgress(
  systems: StarSystem[],
  quadrant: QuadrantId
): QuadrantSurveyProgress {
  const qSystems = getQuadrantSystems(systems, quadrant);
  const totalSystems = qSystems.length;
  const surveyedSystems = qSystems.filter(s => isSystemFullySurveyed(s)).length;
  const totalPlanets = qSystems.reduce((sum, s) => sum + s.planets.length, 0);
  const surveyedPlanets = qSystems.reduce(
    (sum, s) => sum + s.planets.filter(p => p.visited).length,
    0
  );

  return {
    quadrant,
    totalSystems,
    surveyedSystems,
    totalPlanets,
    surveyedPlanets,
    isComplete: totalSystems > 0 && surveyedSystems === totalSystems
  };
}

export interface QuadrantUnlockStatus {
  quadrant: QuadrantId;
  unlocked: boolean;
  missingRequirements: string[];
}

export function getQuadrantUnlockStatus(
  systems: StarSystem[],
  gatewaysInput: Partial<Record<QuadrantId, boolean>> | undefined,
  quadrant: QuadrantId
): QuadrantUnlockStatus {
  const gateways = normalizeQuadrantGateways(gatewaysInput);
  const alphaProg = getQuadrantSurveyProgress(systems, 'alpha');
  const betaProg = getQuadrantSurveyProgress(systems, 'beta');
  const charlieProg = getQuadrantSurveyProgress(systems, 'charlie');

  if (quadrant === 'alpha') {
    return {
      quadrant: 'alpha',
      unlocked: true,
      missingRequirements: []
    };
  }

  const missing: string[] = [];

  if (quadrant === 'beta') {
    if (!alphaProg.isComplete) {
      missing.push(
        `Survey all systems in Alpha Quadrant (${alphaProg.surveyedSystems}/${alphaProg.totalSystems} systems)`
      );
    }
    if (!gateways.alpha) {
      missing.push('Build the Alpha Quadrant Gateway');
    }
    return {
      quadrant: 'beta',
      unlocked: missing.length === 0,
      missingRequirements: missing
    };
  }

  if (quadrant === 'charlie') {
    if (!alphaProg.isComplete) {
      missing.push(
        `Survey all systems in Alpha Quadrant (${alphaProg.surveyedSystems}/${alphaProg.totalSystems} systems)`
      );
    }
    if (!betaProg.isComplete) {
      missing.push(
        `Survey all systems in Beta Quadrant (${betaProg.surveyedSystems}/${betaProg.totalSystems} systems)`
      );
    }
    if (!gateways.alpha) {
      missing.push('Build the Alpha Quadrant Gateway');
    }
    if (!gateways.beta) {
      missing.push('Build the Beta Quadrant Gateway');
    }
    return {
      quadrant: 'charlie',
      unlocked: missing.length === 0,
      missingRequirements: missing
    };
  }

  // Delta requires Alpha, Beta, and Charlie all completely surveyed AND all 3 gateways built
  if (!alphaProg.isComplete) {
    missing.push(
      `Survey all systems in Alpha Quadrant (${alphaProg.surveyedSystems}/${alphaProg.totalSystems} systems)`
    );
  }
  if (!betaProg.isComplete) {
    missing.push(
      `Survey all systems in Beta Quadrant (${betaProg.surveyedSystems}/${betaProg.totalSystems} systems)`
    );
  }
  if (!charlieProg.isComplete) {
    missing.push(
      `Survey all systems in Charlie Quadrant (${charlieProg.surveyedSystems}/${charlieProg.totalSystems} systems)`
    );
  }
  const builtCount = [gateways.alpha, gateways.beta, gateways.charlie].filter(Boolean).length;
  if (builtCount < 3) {
    const missingGateways = (['alpha', 'beta', 'charlie'] as QuadrantId[])
      .filter(q => !gateways[q])
      .map(q => QUADRANT_META[q].label);
    missing.push(
      `Build all three Quadrant Gateways (${builtCount}/3 built; missing: ${missingGateways.join(', ')})`
    );
  }

  return {
    quadrant: 'delta',
    unlocked: missing.length === 0,
    missingRequirements: missing
  };
}
