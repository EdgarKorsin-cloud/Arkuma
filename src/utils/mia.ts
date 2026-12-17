import { CrewMember, CrewRole, CrewSpecialtyTrait, MiaExpeditionRecord } from '../types/game';
import { INITIAL_CREW_CANDIDATES } from '../data/defaults';
import { SPECIALTY_TRAITS_CATALOG, enrichCrewMember } from './crewTraits';

export const MIA_DISCOVERY_CHANCE = 0.30;

export function getUnfoundMiaRecords(miaMissions?: MiaExpeditionRecord[]): MiaExpeditionRecord[] {
  return (miaMissions || []).filter(m => !m.found);
}

export function getMiaLockedCrewIds(miaMissions?: MiaExpeditionRecord[]): Set<string> {
  const locked = new Set<string>();
  getUnfoundMiaRecords(miaMissions).forEach(record => {
    record.crew.forEach(c => locked.add(c.id));
  });
  return locked;
}

export function getMiaLockedShipNames(miaMissions?: MiaExpeditionRecord[]): Set<string> {
  const locked = new Set<string>();
  getUnfoundMiaRecords(miaMissions).forEach(record => {
    locked.add(record.shipName.trim().toLowerCase());
  });
  return locked;
}

export function getDefaultAvailableShipName(miaMissions?: MiaExpeditionRecord[]): string {
  const lockedNames = getMiaLockedShipNames(miaMissions);
  const baseCandidates = [
    'USS Arkuma',
    'USS Arkuma-II',
    'USS Vanguard',
    'USS Horizon',
    'USS Valiant',
    'USS Meridian',
    'USS Pathfinder',
    'USS Odyssey'
  ];

  for (const name of baseCandidates) {
    if (!lockedNames.has(name.toLowerCase())) {
      return name;
    }
  }

  let idx = 9;
  while (lockedNames.has(`uss arkuma-${idx}`)) {
    idx++;
  }
  return `USS Arkuma-${idx}`;
}

const RESERVE_ROSTER_TEMPLATES: {
  name: string;
  role: CrewRole;
  background: string;
  biography: string;
  stats: CrewMember['stats'];
  traits: string[];
  specialtyTraits: CrewSpecialtyTrait[];
  equipment: string[];
  budgetCost: number;
}[] = [
  {
    name: 'Ensign Tala Vey',
    role: 'Scientist',
    background: 'Freshly graduated Sol Academy astrophysicist assigned from deep-space reserve.',
    biography:
      'Graduated near the top of Sol Academy’s Deep Telemetry cohort after charting micro-wormhole wakes beyond Kuiper Station. Eager to prove herself outside simulation domes.',
    stats: { science: 86, diplomacy: 48, engineering: 70, security: 32, medicine: 54 },
    traits: ['Deep-Void Theorist (Boosts Science, Bonus XP)', 'Linguistic Cryptographer (Boosts SCI/ENG, Extra Salvage)'],
    specialtyTraits: [SPECIALTY_TRAITS_CATALOG['deep-void-theorist'], SPECIALTY_TRAITS_CATALOG['signal-cryptographer']],
    equipment: ['Science recorder', 'Cyber deck', 'EV suit'],
    budgetCost: 9.0
  },
  {
    name: 'Lt. Marcus Kael',
    role: 'Command',
    background: 'Tactical fleet reserve coordinator trained in long-range frontier relief.',
    biography:
      'Former escort shuttle flight-lead along the Belt patrol corridor who volunteered for Alpha Quadrant relief drafts after two ships went missing.',
    stats: { science: 46, diplomacy: 78, engineering: 54, security: 74, medicine: 38 },
    traits: ['Bridge & Away Tactician (Squad Aura, Boosts Diplomacy)', 'Cool Under Pressure (Fatigue Immune, Stress Relief)'],
    specialtyTraits: [SPECIALTY_TRAITS_CATALOG['fleet-tactician'], SPECIALTY_TRAITS_CATALOG['calm-under-fire']],
    equipment: ['Stun gun', 'Cyber deck', 'Survival rations'],
    budgetCost: 9.5
  },
  {
    name: 'Chief Mira Solis',
    role: 'Engineer',
    background: 'Orbital dockyard warp specialist volunteered for relief exploration duty.',
    biography:
      'Spent six years dry-dock welding ion manifolds above Ganymede before passing frontier engineering boards. Keeps reserve crews flying on shoestring parts.',
    stats: { science: 66, diplomacy: 36, engineering: 89, security: 52, medicine: 30 },
    traits: ['Sub-Warp Optimizer (Boosts Engineering, Faster Steps)', 'Quartermaster Routing (Extra Yield, Faster Steps)'],
    specialtyTraits: [SPECIALTY_TRAITS_CATALOG['warp-overclock'], SPECIALTY_TRAITS_CATALOG['supply-quartermaster']],
    equipment: ['Engineering tool', 'Hacking stick', 'EV suit'],
    budgetCost: 9.0
  },
  {
    name: 'Envoy Corin Vale',
    role: 'Diplomat',
    background: 'United Earth cultural attache certified for uncharted first-contact protocols.',
    biography:
      'Trained in comparative linguistics on Geneva Orbital, Corin specializes in rapid cultural de-escalation when pioneer vessels cross unmapped space.',
    stats: { science: 44, diplomacy: 88, engineering: 34, security: 48, medicine: 52 },
    traits: ['High-Court Envoy (Boosts Diplomacy, Morale Shield)', 'Street Polymath (Versatile Checks, Faster Steps)'],
    specialtyTraits: [SPECIALTY_TRAITS_CATALOG['silver-tongue'], SPECIALTY_TRAITS_CATALOG['street-polymath']],
    equipment: ['Disguise', 'Literature collection', 'Science recorder'],
    budgetCost: 8.5
  },
  {
    name: 'Sgt. Rian Thorne',
    role: 'Soldier',
    background: 'Solar perimeter security veteran redeployed to deep-void escort duty.',
    biography:
      'Twelve-year veteran of orbital customs boarding squads with zero tolerance for ambush terrain or faulty shield discipline.',
    stats: { science: 28, diplomacy: 38, engineering: 58, security: 87, medicine: 46 },
    traits: ['Close-Quarters Breacher (Boosts Security, Hazard Mitigation)', 'Reactive Deflectors (Strong Hazard Mitigation, Boosts ENG)'],
    specialtyTraits: [SPECIALTY_TRAITS_CATALOG['shock-trooper'], SPECIALTY_TRAITS_CATALOG['deflector-specialist']],
    equipment: ['Heavy gun', 'Armor', 'Survival rations'],
    budgetCost: 8.0
  },
  {
    name: 'Dr. Elara Quinn',
    role: 'Medic',
    background: 'Xenobiology field surgeon reassigned from Lunar Medical Ring.',
    biography:
      'Researched atmospheric spore immunities at Lunar Medical Ring before requesting deep-space surgical posting to protect far-flung away teams.',
    stats: { science: 72, diplomacy: 58, engineering: 40, security: 34, medicine: 91 },
    traits: ['Clinical Field Mentor (Boosts Medicine, Mentor XP)', 'Triage Stabilizer (Stress Relief, Morale Shield)'],
    specialtyTraits: [SPECIALTY_TRAITS_CATALOG['field-mentor'], SPECIALTY_TRAITS_CATALOG['combat-triage']],
    equipment: ['Medical recorder', 'EV suit', 'Survival rations'],
    budgetCost: 9.0
  }
];

export function buildCommissionRosterCandidates(miaMissions?: MiaExpeditionRecord[]): CrewMember[] {
  const lockedIds = getMiaLockedCrewIds(miaMissions);
  const availableInitial = INITIAL_CREW_CANDIDATES.filter(c => !lockedIds.has(c.id));
  const reservesNeeded = Math.max(0, 6 - availableInitial.length);

  const reserves: CrewMember[] = [];
  let templateCursor = 0;
  let batch = 1;
  while (reserves.length < reservesNeeded) {
    const tpl = RESERVE_ROSTER_TEMPLATES[templateCursor % RESERVE_ROSTER_TEMPLATES.length];
    const suffix = batch > 1 ? ` ${batch}` : '';
    const id = `reserve-${templateCursor}-${batch}`;
    if (!lockedIds.has(id)) {
      reserves.push({
        id,
        name: `${tpl.name}${suffix}`,
        role: tpl.role,
        background: tpl.background,
        biography: tpl.biography,
        stats: { ...tpl.stats },
        traits: [...tpl.traits],
        specialtyTraits: tpl.specialtyTraits,
        equipment: [...tpl.equipment],
        budgetCost: tpl.budgetCost,
        xp: 0,
        level: 1,
        fatiguedSteps: 0,
        avatarSeed: `reserve-${templateCursor}-${batch}`
      });
    }
    templateCursor++;
    if (templateCursor % RESERVE_ROSTER_TEMPLATES.length === 0) {
      batch++;
    }
  }

  return [...INITIAL_CREW_CANDIDATES.map(enrichCrewMember), ...reserves];
}
