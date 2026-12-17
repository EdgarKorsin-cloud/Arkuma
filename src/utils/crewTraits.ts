import {
  CrewMember,
  CrewRole,
  CrewSpecialtyTrait,
  CrewStats,
  ShipModelOption,
  ShipType
} from '../types/game';

/**
 * Shared Commission Transfer Budget inspired by Champions League Fantasy (100.0M Cr)
 * Spent across Phase 1 (Ship Hull Commissioning) + Phase 2 (6 Active Crew Contracts).
 */
export const FANTASY_COMMISSION_BUDGET = 100;

export function formatFantasyCredits(amount: number): string {
  const rounded = Math.round(amount * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(1) : rounded.toFixed(1)}M Cr`;
}

export function getShipBudgetCost(ship: ShipModelOption): number {
  if (typeof ship.budgetCost === 'number') return ship.budgetCost;
  if (ship.shipClass === 'Light') return ship.type === 'Science' ? 16 : 18;
  if (ship.shipClass === 'Medium') return ship.type === 'Diplomacy' ? 22 : 24;
  if (ship.type === 'Diplomacy') return 28;
  if (ship.type === 'Military') return 31;
  return 32;
}

export const SPECIALTY_TRAITS_CATALOG: Record<string, CrewSpecialtyTrait> = {
  'shock-trooper': {
    id: 'shock-trooper',
    name: 'Close-Quarters Breacher',
    category: 'tactical',
    summary: 'Trained in zero-G dockyard boarding actions and kinetic suppression.',
    bonusDescription: 'Boosts Security Checks · Mitigates Hazard Hull Damage',
    effects: {
      skillBonuses: { security: 5 },
      hullHazardReductionPct: 25
    }
  },
  'rapid-deployment': {
    id: 'rapid-deployment',
    name: 'Rapid Deployment',
    category: 'logistics',
    summary: 'Cuts away-team prep and breach turnaround to razor-thin margins.',
    bonusDescription: 'Shortens Step Duration · Boosts All Skill Checks',
    effects: {
      missionDurationReductionPct: 12,
      skillCheckBonusAll: 2
    }
  },
  'fleet-tactician': {
    id: 'fleet-tactician',
    name: 'Bridge & Away Tactician',
    category: 'leadership',
    summary: 'Coordinates overlapping fields of fire and crisis contingencies for the whole squad.',
    bonusDescription: 'Squad-Wide Skill Aura · Boosts Diplomacy Checks',
    effects: {
      teamAuraSkillBonus: 4,
      skillBonuses: { diplomacy: 3 }
    }
  },
  'iron-resolve': {
    id: 'iron-resolve',
    name: 'Unbreakable Cadence',
    category: 'leadership',
    summary: 'Leads from the front without losing operational edge under consecutive deployments.',
    bonusDescription: 'Immune to Step Fatigue · Reduces Post-Mission Stress',
    effects: {
      fatigueImmune: true,
      stressReductionOnComplete: 2
    }
  },
  'silver-tongue': {
    id: 'silver-tongue',
    name: 'High-Court Envoy',
    category: 'diplomacy',
    summary: 'Reads micro-expressions across twelve alien protocols to salvage tense parleys.',
    bonusDescription: 'Strong Diplomacy Boost · Shields Morale on Failure',
    effects: {
      skillBonuses: { diplomacy: 6 },
      moraleProtectOnFail: true
    }
  },
  'signal-cryptographer': {
    id: 'signal-cryptographer',
    name: 'Linguistic Cryptographer',
    category: 'science',
    summary: 'Extracts encrypted telemetry archives and hidden trade clauses mid-mission.',
    bonusDescription: 'Boosts Science & Engineering · Extra Data & Credit Yield',
    effects: {
      skillBonuses: { science: 4, engineering: 4 },
      rewardYieldBonusPct: 15
    }
  },
  'xenobiology-laureate': {
    id: 'xenobiology-laureate',
    name: 'Xenobiology Laureate',
    category: 'science',
    summary: 'Preserves fragile planetary specimens and accelerates orbital lab breakthroughs.',
    bonusDescription: 'Strong Science Boost · Higher Resource & Sample Yield',
    effects: {
      skillBonuses: { science: 6 },
      rewardYieldBonusPct: 20
    }
  },
  'field-improviser': {
    id: 'field-improviser',
    name: 'Field Improviser',
    category: 'engineering',
    summary: 'Repurposes spare tricorder relays and atmospheric sealants when gear fails.',
    bonusDescription: 'Boosts All Checks · Mitigates Hazard Hull Damage',
    effects: {
      skillCheckBonusAll: 4,
      hullHazardReductionPct: 15
    }
  },
  'field-mentor': {
    id: 'field-mentor',
    name: 'Clinical Field Mentor',
    category: 'medical',
    summary: 'Coaches junior specialists through high-pressure trauma and lab protocols.',
    bonusDescription: 'Strong Medicine Boost · Bonus Crew & Naval XP Gain',
    effects: {
      skillBonuses: { medicine: 6 },
      xpBonusPct: 20,
      teacherShareRatio: 0.25
    }
  },
  'combat-triage': {
    id: 'combat-triage',
    name: 'Triage Stabilizer',
    category: 'medical',
    summary: 'Administers neuro-calmants and recovery regimens that keep away teams steady.',
    bonusDescription: 'Relieves Post-Mission Stress · Shields Morale on Failure',
    effects: {
      stressReductionOnComplete: 3,
      moraleProtectOnFail: true
    }
  },
  'warp-overclock': {
    id: 'warp-overclock',
    name: 'Sub-Warp Optimizer',
    category: 'engineering',
    summary: 'Tunes shuttle plasma injectors and field generators for rapid turnaround.',
    bonusDescription: 'Boosts Engineering Checks · Shortens Step Duration',
    effects: {
      skillBonuses: { engineering: 5 },
      missionDurationReductionPct: 15
    }
  },
  'supply-quartermaster': {
    id: 'supply-quartermaster',
    name: 'Quartermaster Routing',
    category: 'logistics',
    summary: 'Eliminates dead freight cycles so salvage teams haul maximum ore and fuel.',
    bonusDescription: 'Extra Salvage & Resource Yield · Shortens Step Duration',
    effects: {
      rewardYieldBonusPct: 15,
      missionDurationReductionPct: 10
    }
  },
  'breach-sapper': {
    id: 'breach-sapper',
    name: 'Demolition Vanguard',
    category: 'tactical',
    summary: 'Cuts through blast doors with shaped charges while keeping structural scrap intact.',
    bonusDescription: 'Strong Security Boost · Extra Resource Yield',
    effects: {
      skillBonuses: { security: 6 },
      rewardYieldBonusPct: 12
    }
  },
  'deflector-specialist': {
    id: 'deflector-specialist',
    name: 'Reactive Deflectors',
    category: 'engineering',
    summary: 'Angles portable shield emitters against ambush fire and hull backlash.',
    bonusDescription: 'Major Hazard Damage Mitigation · Boosts Engineering',
    effects: {
      hullHazardReductionPct: 30,
      skillBonuses: { engineering: 3 }
    }
  },
  'derelict-scavenger': {
    id: 'derelict-scavenger',
    name: 'Derelict Scavenger',
    category: 'logistics',
    summary: 'Locates sealed reactor cores and alloy plating others overlook in wreckage.',
    bonusDescription: 'Major Resource Yield Boost · Boosts Engineering Checks',
    effects: {
      rewardYieldBonusPct: 25,
      skillBonuses: { engineering: 4 }
    }
  },
  'cyber-infiltrator': {
    id: 'cyber-infiltrator',
    name: 'Black-Market Slicer',
    category: 'engineering',
    summary: 'Bypasses alien telemetry locks and automated sentry turrets seamlessly.',
    bonusDescription: 'Boosts Security & Engineering · Bonus XP Gain',
    effects: {
      skillBonuses: { security: 4, engineering: 4 },
      xpBonusPct: 10
    }
  },
  'deep-void-theorist': {
    id: 'deep-void-theorist',
    name: 'Deep-Void Theorist',
    category: 'science',
    summary: 'Deciphers exotic subspace anomalies and catalogs breakthrough discoveries.',
    bonusDescription: 'Boosts Science Checks · Bonus Crew & Naval XP Gain',
    effects: {
      skillBonuses: { science: 5 },
      xpBonusPct: 18
    }
  },
  'street-polymath': {
    id: 'street-polymath',
    name: 'Street Polymath',
    category: 'logistics',
    summary: 'Adapts swiftly across science, engineering, and volatile frontier negotiations.',
    bonusDescription: 'Boosts All Checks · Shortens Step Duration',
    effects: {
      skillCheckBonusAll: 3,
      missionDurationReductionPct: 10
    }
  },
  'underworld-broker': {
    id: 'underworld-broker',
    name: 'Contraband Broker',
    category: 'diplomacy',
    summary: 'Turns tense standoffs into lucrative supply contracts and safe passage.',
    bonusDescription: 'Boosts Diplomacy & Security · High Resource Yield',
    effects: {
      skillBonuses: { diplomacy: 5, security: 3 },
      rewardYieldBonusPct: 20
    }
  },
  'calm-under-fire': {
    id: 'calm-under-fire',
    name: 'Cool Under Pressure',
    category: 'leadership',
    summary: 'Keeps negotiations steady when phasers are drawn, preventing exhaustion spirals.',
    bonusDescription: 'Immune to Step Fatigue · Reduces Post-Mission Stress',
    effects: {
      fatigueImmune: true,
      stressReductionOnComplete: 2
    }
  }
};

export interface CrewSeedEnrichment {
  biography: string;
  specialtyTraits: CrewSpecialtyTrait[];
  budgetCost: number;
}

const CREW_ENRICHMENT_BY_ID: Record<string, CrewSeedEnrichment> = {
  'crew-1': {
    biography:
      'Born in the lower hab-rings of Ceres Dock 9, Juan-Luis Dink spent his youth running perimeter security for independent ore haulers before Sol Fleet offered amnesty and a flight jacket. Gruff and fiercely protective of rookie ensigns, he never enters an uncharted cavern without checking atmospheric seals twice.',
    specialtyTraits: [
      SPECIALTY_TRAITS_CATALOG['shock-trooper'],
      SPECIALTY_TRAITS_CATALOG['rapid-deployment']
    ],
    budgetCost: 8.5
  },
  'crew-2': {
    biography:
      'Sole heir to the collapsed Weeli Orbital Syndicate, Arturo refused corporate patronage after his parents’ freighter vanished near Rigel. He trained as a tactical flight commander to chart the deep frontier personally—earning fierce loyalty from squads who trust his split-second battlefield calls.',
    specialtyTraits: [
      SPECIALTY_TRAITS_CATALOG['fleet-tactician'],
      SPECIALTY_TRAITS_CATALOG['iron-resolve']
    ],
    budgetCost: 16.0
  },
  'crew-3': {
    biography:
      'Once the youngest cultural attache on Earth’s Luna Concierge Council, Sonia was quietly rotated to deep-space duty after outmaneuvering a senior trade minister in public treaty talks. Her sharp wit and encyclopedic grasp of alien idioms turn hostile hails into allies.',
    specialtyTraits: [
      SPECIALTY_TRAITS_CATALOG['silver-tongue'],
      SPECIALTY_TRAITS_CATALOG['signal-cryptographer']
    ],
    budgetCost: 14.5
  },
  'crew-4': {
    biography:
      'Valedictorian of the Sol Exo-Terraforming Institute, Dr. Karen Berta pioneered closed-loop biosphere reactors for outer-rim colonies. Though soft-spoken around brass admirals, her field notebooks have saved three stranded survey teams from toxic atmospheric collapse.',
    specialtyTraits: [
      SPECIALTY_TRAITS_CATALOG['xenobiology-laureate'],
      SPECIALTY_TRAITS_CATALOG['field-improviser']
    ],
    budgetCost: 15.5
  },
  'crew-5': {
    biography:
      'A veteran of the Titan Station orbital triage wards, Dr. Lana Fonial volunteered for 5-year deep exploration after inventing portable cellular regenerators. Her dry bedside humor and uncompromising surgical calm keep crew morale intact through grueling crisis deployments.',
    specialtyTraits: [
      SPECIALTY_TRAITS_CATALOG['field-mentor'],
      SPECIALTY_TRAITS_CATALOG['combat-triage']
    ],
    budgetCost: 12.5
  },
  'crew-6': {
    biography:
      'Rog Fennan grew up tuning antique deuterium barges alongside his twin brother Lig before the Academy fast-tracked his warp-grid thesis. Capable of rewiring an antimatter manifold in zero-G darkness, he treats every ship engine like a living orchestra.',
    specialtyTraits: [
      SPECIALTY_TRAITS_CATALOG['warp-overclock'],
      SPECIALTY_TRAITS_CATALOG['supply-quartermaster']
    ],
    budgetCost: 13.5
  },
  'crew-7': {
    biography:
      'Unlike his engineer brother Rog, Lig Fennan gravitated toward heavy breach teams and hull defense batteries. After leading the relief assault on Station Europa-4, he carries custom shaped charges everywhere—and insists on walking point on every hazardous away drop.',
    specialtyTraits: [
      SPECIALTY_TRAITS_CATALOG['breach-sapper'],
      SPECIALTY_TRAITS_CATALOG['deflector-specialist']
    ],
    budgetCost: 11.5
  },
  'crew-8': {
    biography:
      'Raised in the asteroid scrapyards of the Belt, Akin Malo can strip an abandoned starship’s reactor core in twenty minutes using a cracked cyber deck and welding torch. Fleet brass overlooked his street record once they saw his salvage yields double fleet averages.',
    specialtyTraits: [
      SPECIALTY_TRAITS_CATALOG['derelict-scavenger'],
      SPECIALTY_TRAITS_CATALOG['cyber-infiltrator']
    ],
    budgetCost: 9.5
  },
  'crew-9': {
    biography:
      'An Arcturian-hybrid prodigy who learned orbital mechanics on salvaged library slates, Hermes Sabino speaks in rapid-fire equations and collects pulsar harmonics. What he lacks in quiet restraint he makes up for with uncannily accurate anomaly predictions.',
    specialtyTraits: [
      SPECIALTY_TRAITS_CATALOG['deep-void-theorist'],
      SPECIALTY_TRAITS_CATALOG['street-polymath']
    ],
    budgetCost: 10.5
  },
  'crew-10': {
    biography:
      'Former Belt trade mediator and Akin’s longtime confidante, Eacha Malo knows which docking clans accept credits, which respect steel, and when to walk away. Her unflappable composure makes her indispensable in murky frontier negotiations.',
    specialtyTraits: [
      SPECIALTY_TRAITS_CATALOG['underworld-broker'],
      SPECIALTY_TRAITS_CATALOG['calm-under-fire']
    ],
    budgetCost: 10.0
  }
};

const ROLE_DEFAULT_TRAITS: Record<CrewRole, CrewSpecialtyTrait[]> = {
  Scientist: [SPECIALTY_TRAITS_CATALOG['deep-void-theorist'], SPECIALTY_TRAITS_CATALOG['signal-cryptographer']],
  Command: [SPECIALTY_TRAITS_CATALOG['fleet-tactician'], SPECIALTY_TRAITS_CATALOG['iron-resolve']],
  Engineer: [SPECIALTY_TRAITS_CATALOG['warp-overclock'], SPECIALTY_TRAITS_CATALOG['derelict-scavenger']],
  Diplomat: [SPECIALTY_TRAITS_CATALOG['silver-tongue'], SPECIALTY_TRAITS_CATALOG['underworld-broker']],
  Soldier: [SPECIALTY_TRAITS_CATALOG['breach-sapper'], SPECIALTY_TRAITS_CATALOG['shock-trooper']],
  Medic: [SPECIALTY_TRAITS_CATALOG['field-mentor'], SPECIALTY_TRAITS_CATALOG['combat-triage']]
};

export function getCrewBudgetCost(member: Pick<CrewMember, 'id' | 'budgetCost' | 'stats' | 'role'>): number {
  if (typeof member.budgetCost === 'number') return member.budgetCost;
  const preset = CREW_ENRICHMENT_BY_ID[member.id];
  if (preset) return preset.budgetCost;
  // Deterministic pricing for reserves/recruits so 6 reserves are always comfortably affordable
  const avgTopTwo = Object.values(member.stats)
    .sort((a, b) => b - a)
    .slice(0, 2)
    .reduce((acc, v) => acc + v, 0) / 2;
  const raw = 6.5 + Math.max(0, (avgTopTwo - 70) * 0.14);
  return Math.round(Math.min(10.0, Math.max(8.0, raw)) * 2) / 2;
}

export function getCrewSpecialtyTraits(member: CrewMember): CrewSpecialtyTrait[] {
  if (member.specialtyTraits && member.specialtyTraits.length > 0) {
    return member.specialtyTraits;
  }
  const preset = CREW_ENRICHMENT_BY_ID[member.id];
  if (preset) return preset.specialtyTraits;
  return ROLE_DEFAULT_TRAITS[member.role] || ROLE_DEFAULT_TRAITS.Scientist;
}

export function getCrewBiography(member: CrewMember): string {
  if (member.biography && member.biography.trim().length > 0) {
    return member.biography;
  }
  const preset = CREW_ENRICHMENT_BY_ID[member.id];
  if (preset) return preset.biography;
  return `${member.background} Cleared by Sol Admiralty for 5-year Alpha Quadrant operations as a ${member.role} specialist.`;
}

export function enrichCrewMember(member: CrewMember): CrewMember {
  return {
    ...member,
    biography: getCrewBiography(member),
    specialtyTraits: getCrewSpecialtyTraits(member),
    budgetCost: getCrewBudgetCost(member)
  };
}

export function isCrewFatigueImmune(member: CrewMember): boolean {
  const traits = getCrewSpecialtyTraits(member);
  return (
    member.traits.some(t => t.includes('Leader')) ||
    traits.some(st => Boolean(st.effects.fatigueImmune))
  );
}

export function calculateCrewSkillTraitBonus(
  member: CrewMember,
  skill: keyof CrewStats,
  awayTeam: CrewMember[] = []
): {
  personalBonus: number;
  auraBonus: number;
  totalBonus: number;
  breakdown: string[];
} {
  const specialtyTraits = getCrewSpecialtyTraits(member);
  let personalBonus = 0;
  const breakdown: string[] = [];

  specialtyTraits.forEach(trait => {
    let contrib = 0;
    if (trait.effects.skillCheckBonusAll) {
      contrib += trait.effects.skillCheckBonusAll;
    }
    if (trait.effects.skillBonuses?.[skill]) {
      contrib += trait.effects.skillBonuses[skill] || 0;
    }
    if (contrib > 0) {
      personalBonus += contrib;
      breakdown.push(`${trait.name}`);
    }
  });

  // Squad-wide aura from OTHER away team officers (e.g., Fleet Tactician)
  let auraBonus = 0;
  awayTeam.forEach(teammate => {
    if (teammate.id === member.id) return;
    getCrewSpecialtyTraits(teammate).forEach(trait => {
      if (trait.effects.teamAuraSkillBonus) {
        auraBonus += trait.effects.teamAuraSkillBonus;
        breakdown.push(`${teammate.name.split(' ')[0]}'s ${trait.name}`);
      }
    });
  });

  return {
    personalBonus,
    auraBonus,
    totalBonus: personalBonus + auraBonus,
    breakdown
  };
}

export function getStepDurationAfterTraits(baseDays: number, member: CrewMember): number {
  const reductionPct = getCrewSpecialtyTraits(member).reduce(
    (sum, t) => sum + (t.effects.missionDurationReductionPct || 0),
    0
  );
  const clampedPct = Math.min(40, Math.max(0, reductionPct));
  return Math.max(1, Math.round(baseDays * (1 - clampedPct / 100)));
}

export function getHullMitigationAfterTraits(member: CrewMember): number {
  const mitigationPct = getCrewSpecialtyTraits(member).reduce(
    (sum, t) => sum + (t.effects.hullHazardReductionPct || 0),
    0
  );
  return Math.min(60, Math.max(0, mitigationPct)) / 100;
}

export interface AwayTeamPassiveSummary {
  rewardYieldBonusPct: number;
  xpBonusPct: number;
  stressReductionOnComplete: number;
  moraleProtectOnFail: boolean;
  teacherShareRatio: number;
  teamAuraSkillBonus: number;
  activeHighlightTraits: { officerName: string; traitName: string; bonusDescription: string }[];
}

export function calculateMissionOutcomePassives(awayTeam: CrewMember[]): AwayTeamPassiveSummary {
  let rewardYieldBonusPct = 0;
  let xpBonusPct = 0;
  let stressReductionOnComplete = 0;
  let moraleProtectOnFail = false;
  let teacherShareRatio = 0;
  let teamAuraSkillBonus = 0;
  const activeHighlightTraits: AwayTeamPassiveSummary['activeHighlightTraits'] = [];

  awayTeam.forEach(member => {
    getCrewSpecialtyTraits(member).forEach(trait => {
      const e = trait.effects;
      if (e.rewardYieldBonusPct) rewardYieldBonusPct += e.rewardYieldBonusPct;
      if (e.xpBonusPct) xpBonusPct += e.xpBonusPct;
      if (e.stressReductionOnComplete) stressReductionOnComplete += e.stressReductionOnComplete;
      if (e.moraleProtectOnFail) moraleProtectOnFail = true;
      if (e.teacherShareRatio) teacherShareRatio = Math.max(teacherShareRatio, e.teacherShareRatio);
      if (e.teamAuraSkillBonus) teamAuraSkillBonus += e.teamAuraSkillBonus;
      activeHighlightTraits.push({
        officerName: member.name,
        traitName: trait.name,
        bonusDescription: trait.bonusDescription
      });
    });
  });

  return {
    rewardYieldBonusPct: Math.min(75, rewardYieldBonusPct),
    xpBonusPct: Math.min(75, xpBonusPct),
    stressReductionOnComplete: Math.min(8, stressReductionOnComplete),
    moraleProtectOnFail,
    teacherShareRatio,
    teamAuraSkillBonus,
    activeHighlightTraits
  };
}

/**
 * Picks a valid, balanced 6-officer away/bridge squad within the remaining Fantasy Budget.
 */
export function autoDraftCrewWithinBudget(
  candidates: CrewMember[],
  lockedIds: Set<string>,
  remainingBudget: number,
  shipType?: ShipType
): string[] {
  const playable = candidates.filter(c => !lockedIds.has(c.id));
  if (playable.length <= 6) return playable.map(c => c.id);

  // Score each candidate slightly favoring ship synergy, high peak stats, and value per credit
  const scored = playable
    .map(c => {
      const cost = getCrewBudgetCost(c);
      const peak = Math.max(...Object.values(c.stats));
      let synergy = 0;
      if (shipType === 'Science' && (c.role === 'Scientist' || c.role === 'Engineer')) synergy += 6;
      if (shipType === 'Military' && (c.role === 'Soldier' || c.role === 'Command')) synergy += 6;
      if (shipType === 'Diplomacy' && (c.role === 'Diplomat' || c.role === 'Command')) synergy += 6;
      return {
        member: c,
        cost,
        score: peak + synergy
      };
    })
    .sort((a, b) => a.cost - b.cost);

  // Start with the 6 cheapest to guarantee budget feasibility, then greedily upgrade slots by value
  const selected = scored.slice(0, 6).map(s => s.member);
  const selectedSet = new Set(selected.map(m => m.id));
  let spend = selected.reduce((sum, m) => sum + getCrewBudgetCost(m), 0);

  // Sort remaining candidates by score descending to upgrade within budget while keeping role diversity
  const poolDesc = [...scored].sort((a, b) => b.score - a.score);
  for (const upgrade of poolDesc) {
    if (selectedSet.has(upgrade.member.id)) continue;
    // Find lowest-scoring member we can swap out while staying <= remainingBudget
    let bestSwapIdx = -1;
    let bestGain = 0;
    for (let i = 0; i < selected.length; i++) {
      const current = selected[i];
      const currentCost = getCrewBudgetCost(current);
      const nextSpend = spend - currentCost + upgrade.cost;
      if (nextSpend <= remainingBudget) {
        const currentScore = Math.max(...Object.values(current.stats));
        const gain = upgrade.score - currentScore;
        if (gain > bestGain) {
          bestGain = gain;
          bestSwapIdx = i;
        }
      }
    }
    if (bestSwapIdx !== -1) {
      const removed = selected[bestSwapIdx];
      selectedSet.delete(removed.id);
      selectedSet.add(upgrade.member.id);
      spend = spend - getCrewBudgetCost(removed) + upgrade.cost;
      selected[bestSwapIdx] = upgrade.member;
    }
  }

  return selected.map(m => m.id);
}
