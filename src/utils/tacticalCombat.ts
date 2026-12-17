import {
  CrewMember,
  CrewStats,
  EnemyTacticalStatus,
  Mission,
  MissionStepTacticalFeedback,
  MissionType
} from '../types/game';

export interface EnemyTacticalProfile {
  name: string;
  classification: string;
  maxArmor: number;
  maxShield: number;
}

export interface LiveTacticalCombatSnapshot {
  enemyProfile: EnemyTacticalProfile;
  enemyArmor: number;
  enemyMaxArmor: number;
  enemyShield: number;
  enemyMaxShield: number;
  enemyStatus: EnemyTacticalStatus;
  activeStatusEffects: string[];
  totalDamageDealt: number;
  totalHullDamageTaken: number;
  totalShieldMitigated: number;
  stagesPassed: number;
  stagesFailed: number;
  exchanges: MissionStepTacticalFeedback[];
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const OPPOSITION_BY_MISSION_TYPE: Record<
  MissionType,
  Array<{ name: string; classification: string }>
> = {
  'Military Ops': [
    { name: 'Corsair Ironclad Squadron', classification: 'Raider Strike Wing' },
    { name: 'Dreadnought Escort Flotilla', classification: 'Heavy Armed Patrol' }
  ],
  Conquest: [
    { name: 'Planetary Bastion Garrison', classification: 'Fortified Defense Grid' },
    { name: 'Vanguard Interceptor Line', classification: 'Orbital Blockade' }
  ],
  'Search and Rescue': [
    { name: 'Automated Sentry Drones', classification: 'Hazard Perimeter' },
    { name: 'Debris-Field Stalkers', classification: 'Hostile Salvage Crew' }
  ],
  'First Contact': [
    { name: 'Sentinel Relay Construct', classification: 'Autonomous Guard Matrix' },
    { name: 'Unknown Frigate Escort', classification: 'Alien Reconnaissance' }
  ],
  Diplomatic: [
    { name: 'Hardliner Security Detail', classification: 'Factional Enforcers' },
    { name: 'Orbital Customs Corvette', classification: 'Armed Escort' }
  ],
  'Undercover Operation': [
    { name: 'Syndicate Counter-Ops Unit', classification: 'Covert Security Grid' },
    { name: 'Black-Site Turret Network', classification: 'Automated Defense' }
  ],
  Investigation: [
    { name: 'Precursor Guardian Node', classification: 'Ancient Defense Core' },
    { name: 'Void-Anomaly Wardens', classification: 'Resonance Sentinels' }
  ],
  Mining: [
    { name: 'Rogue Quarry Mechs', classification: 'Heavy Industrial Drones' },
    { name: 'Subterranean Bio-Swarm', classification: 'Hostile Crust Fauna' }
  ],
  Building: [
    { name: 'Solar-Storm Interference & Raiders', classification: 'Frontier Hostiles' },
    { name: 'Vagrant Skiff Pack', classification: 'Opportunist Marauders' }
  ]
};

export function getMissionEnemyProfile(mission: Mission): EnemyTacticalProfile {
  const pool = OPPOSITION_BY_MISSION_TYPE[mission.type] || OPPOSITION_BY_MISSION_TYPE['Military Ops'];
  const pick = pool[hashString(mission.id + mission.title) % pool.length];
  const stageCount = Math.max(2, mission.columns.length);
  const diffScale =
    mission.difficulty === 'Hard' ? 1.25 : mission.difficulty === 'Easy' ? 0.85 : 1.0;

  return {
    name: pick.name,
    classification: pick.classification,
    maxArmor: Math.round(stageCount * 95 * diffScale),
    maxShield: Math.round(stageCount * 45 * diffScale)
  };
}

export function getSkillStatusEffectName(skill: keyof CrewStats, isSuccess: boolean, isCrit: boolean): string {
  if (!isSuccess) {
    switch (skill) {
      case 'security':
        return 'Enemy Counter-Fire';
      case 'engineering':
        return 'Enemy Firewall Surge';
      case 'science':
        return 'Sensor Jammed';
      case 'diplomacy':
        return 'Talks Breakdown';
      case 'medicine':
        return 'Bio-Hazard Escalation';
    }
  }

  switch (skill) {
    case 'security':
      return isCrit ? 'Armor Shattered' : 'Flank Suppressed';
    case 'engineering':
      return isCrit ? 'Core Overloaded' : 'Shields Breached';
    case 'science':
      return isCrit ? 'Targeting Blinded' : 'Systems Disrupted';
    case 'diplomacy':
      return isCrit ? 'Command Fractured' : 'Morale Sapped';
    case 'medicine':
      return isCrit ? 'Bio-Threat Neutralized' : 'Containment Locked';
  }
}

export function computeStepEnemyCombatOutcome(params: {
  mission: Mission;
  stageIndex: number;
  specialist: CrewMember;
  skillUsed: keyof CrewStats;
  isSuccess: boolean;
  roll: number;
  effectiveSkill: number;
  shipPower: number;
  hullDamageTaken: number;
  shieldMitigated: number;
  stressDelta: number;
  isCriticalBreach: boolean;
}): MissionStepTacticalFeedback {
  const {
    mission,
    stageIndex,
    specialist,
    skillUsed,
    isSuccess,
    roll,
    effectiveSkill,
    shipPower,
    hullDamageTaken,
    shieldMitigated,
    stressDelta,
    isCriticalBreach
  } = params;

  const isCriticalStrike =
    isSuccess && roll <= Math.max(12, Math.round(effectiveSkill * 0.28));

  const roleBonus =
    specialist.role === 'Soldier' || specialist.role === 'Command'
      ? 14
      : specialist.role === 'Engineer'
      ? 8
      : 4;
  const miaBonus = mission.miaEncounter ? 15 : 0;
  const baseDamage = 52 + Math.round(shipPower * 0.42) + Math.round(effectiveSkill * 0.38) + roleBonus + miaBonus;

  let damageDealt = 0;
  if (isSuccess) {
    damageDealt = isCriticalStrike ? Math.round(baseDamage * 1.45) : baseDamage;
  } else if (!isCriticalBreach) {
    damageDealt = Math.max(12, Math.round(baseDamage * 0.28));
  }

  const totalStages = mission.columns.length;
  const isFinalStage = stageIndex >= totalStages - 1;

  let enemyStatusTransition: EnemyTacticalStatus = 'Engaged';
  if (isSuccess) {
    if (isFinalStage) {
      enemyStatusTransition = 'Neutralized';
    } else if (skillUsed === 'engineering' || isCriticalStrike) {
      enemyStatusTransition = 'Shields Breached';
    } else if (skillUsed === 'science' || skillUsed === 'diplomacy') {
      enemyStatusTransition = 'Disrupted';
    } else {
      enemyStatusTransition = 'Critical';
    }
  } else {
    enemyStatusTransition = 'Counter-Attacking';
  }

  return {
    stageIndex,
    specialistName: specialist.name,
    skillUsed,
    damageDealt,
    hullDamageTaken,
    shieldMitigated,
    stressDelta,
    isCriticalStrike,
    isCriticalBreach,
    enemyStatusTransition,
    statusEffectApplied: getSkillStatusEffectName(skillUsed, isSuccess, isCriticalStrike)
  };
}

export function computeLiveTacticalSnapshot(
  mission: Mission,
  liveExchanges: MissionStepTacticalFeedback[]
): LiveTacticalCombatSnapshot {
  const enemyProfile = getMissionEnemyProfile(mission);
  let remainingShield = enemyProfile.maxShield;
  let remainingArmor = enemyProfile.maxArmor;
  let totalDamageDealt = 0;
  let totalHullDamageTaken = 0;
  let totalShieldMitigated = 0;
  let stagesPassed = 0;
  let stagesFailed = 0;

  const statusTags = new Set<string>();
  let currentStatus: EnemyTacticalStatus =
    remainingShield > 0 ? 'Shielded' : 'Engaged';

  // Reconstruct from resolved columns if liveExchanges lacks earlier steps (e.g., resumed save)
  const resolvedNodes = mission.columns.flatMap((col) =>
    col.nodes
      .filter((n) => n.status === 'passed' || n.status === 'failed')
      .map((n) => ({ colIndex: col.index, node: n }))
  );

  const syntheticExchanges: MissionStepTacticalFeedback[] = [];

  resolvedNodes.forEach(({ colIndex, node }) => {
    const matching = liveExchanges.find((ex) => ex.stageIndex === colIndex);
    if (matching) {
      syntheticExchanges.push(matching);
      return;
    }

    const passed = node.status === 'passed';
    const roll = node.rollResult ?? (passed ? 25 : 75);
    const eff = node.effectiveSkill ?? 60;
    const isCrit = passed && roll <= Math.max(12, Math.round(eff * 0.28));
    const isBreach = !passed && roll >= 85;
    const dmg = passed ? (isCrit ? 118 : 84) : isBreach ? 0 : 24;
    const hullTaken = passed ? 0 : isBreach ? 18 : 9;

    syntheticExchanges.push({
      stageIndex: colIndex,
      specialistName: 'Away Specialist',
      skillUsed: node.skillToCheck,
      damageDealt: dmg,
      hullDamageTaken: hullTaken,
      shieldMitigated: passed ? 0 : 2,
      stressDelta: passed ? 4 : 10,
      isCriticalStrike: isCrit,
      isCriticalBreach: isBreach,
      enemyStatusTransition: passed
        ? colIndex >= mission.columns.length - 1
          ? 'Neutralized'
          : 'Shields Breached'
        : 'Counter-Attacking',
      statusEffectApplied: getSkillStatusEffectName(node.skillToCheck, passed, isCrit)
    });
  });

  for (const ex of syntheticExchanges) {
    totalDamageDealt += ex.damageDealt;
    totalHullDamageTaken += ex.hullDamageTaken;
    totalShieldMitigated += ex.shieldMitigated;

    if (ex.hullDamageTaken === 0 && !ex.isCriticalBreach) {
      stagesPassed += 1;
    } else if (ex.hullDamageTaken > 0 || ex.isCriticalBreach) {
      stagesFailed += 1;
    }

    let dmgLeft = ex.damageDealt;
    if (remainingShield > 0) {
      const absorbed = Math.min(remainingShield, dmgLeft);
      remainingShield -= absorbed;
      dmgLeft -= absorbed;
    }
    if (dmgLeft > 0) {
      remainingArmor = Math.max(0, remainingArmor - dmgLeft);
    }

    currentStatus = ex.enemyStatusTransition;
    statusTags.add(ex.statusEffectApplied);
  }

  // Ensure victory / completion visually drops enemy armor if all stages passed
  const allColumnsResolved = mission.columns.every((col) =>
    col.nodes.some((n) => n.status === 'passed' || n.status === 'failed')
  );
  if (allColumnsResolved && stagesPassed >= stagesFailed) {
    remainingShield = 0;
    remainingArmor = 0;
    currentStatus = 'Neutralized';
  } else if (remainingArmor > 0 && remainingArmor <= enemyProfile.maxArmor * 0.25 && currentStatus !== 'Counter-Attacking') {
    currentStatus = 'Critical';
  } else if (remainingShield === 0 && currentStatus === 'Shielded') {
    currentStatus = 'Shields Breached';
  }

  return {
    enemyProfile,
    enemyArmor: remainingArmor,
    enemyMaxArmor: enemyProfile.maxArmor,
    enemyShield: remainingShield,
    enemyMaxShield: enemyProfile.maxShield,
    enemyStatus: currentStatus,
    activeStatusEffects: Array.from(statusTags).slice(-4),
    totalDamageDealt,
    totalHullDamageTaken,
    totalShieldMitigated,
    stagesPassed,
    stagesFailed,
    exchanges: syntheticExchanges
  };
}
