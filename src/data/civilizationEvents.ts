import {
  Civilization,
  CivilizationContextKind,
  CivilizationInvolvementEffects,
  CivilizationInvolvementEvent,
  CivilizationTone,
  GameState,
  HudEventEntry,
  JournalEntry
} from '../types/game';
import { INITIAL_FOOD_RATIONS } from '../utils/morale';

export const CIVILIZATION_INVOLVEMENT_CHANCE = 0.15;

interface CivilizationScenarioTemplate {
  civilizationId: 'civ-orion' | 'civ-telaria' | 'civ-korrak';
  contexts: CivilizationContextKind[];
  tone: CivilizationTone;
  headline: (ctxTitle: string) => string;
  narrative: (ctxTitle: string) => string;
  outcomeSummary: string;
  effects: CivilizationInvolvementEffects;
}

const SCENARIO_TEMPLATES: CivilizationScenarioTemplate[] = [
  // ======================== THE XYLAR CONCORDAT ========================
  {
    civilizationId: 'civ-orion',
    contexts: ['mission'],
    tone: 'dramatic',
    headline: () => 'Xylar Concordat Black-Ops Blockade',
    narrative: (ctxTitle) =>
      `Midway through ${ctxTitle}, crystalline ring frigates of The Xylar Concordat dropped out of cloaked orbit and locked tractor beams across the landing zone, demanding joint custody of the recovered telemetry.`,
    outcomeSummary: '+18 Data Disks, +10 Credits, +6 Stress, +4 Xylar Standing',
    effects: { dataDisks: 18, credits: 10, stress: 6, civParagonDelta: 4, paragonDelta: 2 }
  },
  {
    civilizationId: 'civ-orion',
    contexts: ['mission', 'activity'],
    tone: 'funny',
    headline: () => 'Mandatory Warp-Exhaust Emissions Audit',
    narrative: (ctxTitle) =>
      `During ${ctxTitle}, a punctilious Xylar Concordat inspector boarded via shuttle carrying a glowing clipboard, cited your port nacelle for "unlicensed stellar glitter," and accepted two boxes of freeze-dried cinnamon rolls as an administrative settlement.`,
    outcomeSummary: '-4 Food, +14 Credits, +7 Morale, -5 Stress, +5 Xylar Standing',
    effects: { food: -4, credits: 14, morale: 7, stress: -5, civParagonDelta: 5 }
  },
  {
    civilizationId: 'civ-orion',
    contexts: ['encounter'],
    tone: 'intense',
    headline: () => 'Concordat Quarantine Corvette Intercept',
    narrative: (ctxTitle) =>
      `As sensors lit up near ${ctxTitle}, a Xylar Concordat quarantine cruiser cut across your bow, charging shield harmonics until your helm officer transmitted ancient Earth navigational treaties word for word.`,
    outcomeSummary: '+12 Dilithium, -5 Fuel, +5 Stress, +4 Xylar Standing',
    effects: { dilithium: 12, fuel: -5, stress: 5, civParagonDelta: 4, paragonDelta: 2 }
  },
  {
    civilizationId: 'civ-orion',
    contexts: ['encounter', 'activity'],
    tone: 'entertaining',
    headline: () => 'Sub-Space Karaoke Diplomacy Accident',
    narrative: (ctxTitle) =>
      `While executing ${ctxTitle}, an open-mic comms relay accidentally blasted your engineering crew's off-key 20th-century karaoke night to a passing Xylar flagship—who hailed back tearfully calling it "the boldest avant-garde opera in three centuries."`,
    outcomeSummary: '+10 Morale, -8 Stress, +12 Data Disks, +7 Xylar Standing',
    effects: { morale: 10, stress: -8, dataDisks: 12, civParagonDelta: 7, paragonDelta: 3 }
  },
  {
    civilizationId: 'civ-orion',
    contexts: ['activity'],
    tone: 'dramatic',
    headline: () => 'Xylar Diplomatic Courier Escort Request',
    narrative: (ctxTitle) =>
      `In the middle of ${ctxTitle}, a damaged Xylar Concordat envoy skiff limped onto short-range sensors, whispering encrypted codes while pursued by shadowy raiders.`,
    outcomeSummary: '+20 Alloy, +15 Dilithium, -4 Hull, +8 Xylar Standing',
    effects: { alloy: 20, dilithium: 15, hull: -4, civParagonDelta: 8, paragonDelta: 4 }
  },

  // ======================== TELARIAN SYNTH-COLLECTIVE ========================
  {
    civilizationId: 'civ-telaria',
    contexts: ['mission'],
    tone: 'intense',
    headline: () => 'Telarian Sub-Neural Logic Intrusion',
    narrative: (ctxTitle) =>
      `During ${ctxTitle}, a subterranean Telarian Synth-Collective node hijacked your away team's tricorders, running a high-stakes tactical riddle across every visor before releasing your extraction coordinates.`,
    outcomeSummary: '+24 Data Disks, +10 Dilithium, +5 Stress, +4 Telarian Standing',
    effects: { dataDisks: 24, dilithium: 10, stress: 5, civParagonDelta: 4 }
  },
  {
    civilizationId: 'civ-telaria',
    contexts: ['mission', 'activity'],
    tone: 'funny',
    headline: () => 'Galley Espresso Machine Declared Sentient',
    narrative: (ctxTitle) =>
      `A wandering Telarian Synth-Collective probe scanned your vessel during ${ctxTitle}, bypassed all security bulkheads just to bow respectfully before the mess hall espresso brewer, and left twenty bars of refined Alloy "for its royal maintenance."`,
    outcomeSummary: '+22 Alloy, +8 Morale, -6 Stress, +5 Telarian Standing',
    effects: { alloy: 22, morale: 8, stress: -6, civParagonDelta: 5 }
  },
  {
    civilizationId: 'civ-telaria',
    contexts: ['encounter'],
    tone: 'dramatic',
    headline: () => 'Synth-Collective Temporal Firewall Breach',
    narrative: (ctxTitle) =>
      `Just as ${ctxTitle} unfolded, a silent relay spire linked to the Telarian Synth-Collective projected a stark holographic warning: one wrong thruster burn here could awaken buried planetary defense vaults.`,
    outcomeSummary: '+16 Data Disks, +14 Alloy, -3 Hull, +6 Telarian Standing',
    effects: { dataDisks: 16, alloy: 14, hull: -3, civParagonDelta: 6, paragonDelta: 2 }
  },
  {
    civilizationId: 'civ-telaria',
    contexts: ['encounter', 'activity'],
    tone: 'entertaining',
    headline: () => 'Unsolicited Synth-Collective Mixtape Broadcast',
    narrative: (ctxTitle) =>
      `During ${ctxTitle}, the Telarian Synth-Collective compressed four centuries of subterranean crystalline lo-fi beats into your ship's speaker grid—and wired 18 Credits in "listener appreciation royalties" when your helm officer tapped along.`,
    outcomeSummary: '+18 Credits, +8 Morale, -7 Stress, +4 Telarian Standing',
    effects: { credits: 18, morale: 8, stress: -7, civParagonDelta: 4 }
  },
  {
    civilizationId: 'civ-telaria',
    contexts: ['activity'],
    tone: 'funny',
    headline: () => 'Autonomous Drone Philosophical Deadlock',
    narrative: (ctxTitle) =>
      `While conducting ${ctxTitle}, a Telarian logic crawler disputed whether a spare hull bolt was technically "a bolt" or "a cylinder with commitment." Your chief engineer settled the debate in ten seconds and got paid in rare bio-samples.`,
    outcomeSummary: '+14 Bio-Samples, +12 Data Disks, +5 Morale, +5 Telarian Standing',
    effects: { bioSamples: 14, dataDisks: 12, morale: 5, civParagonDelta: 5 }
  },

  // ======================== CLAN KORRAK PRIME ========================
  {
    civilizationId: 'civ-korrak',
    contexts: ['mission'],
    tone: 'intense',
    headline: () => 'Clan Korrak Honor Trial at the Objective',
    narrative: (ctxTitle) =>
      `An armored war-band from Clan Korrak Prime encircled your away team during ${ctxTitle}, banging plasma spears against basalt shields until your point officer answered their ritual challenge with fearless nerve.`,
    outcomeSummary: '+22 Alloy, +12 Dilithium, -5 Hull, +6 Stress, +5 Korrak Standing',
    effects: { alloy: 22, dilithium: 12, hull: -5, stress: 6, civParagonDelta: 5, paragonDelta: -1 }
  },
  {
    civilizationId: 'civ-korrak',
    contexts: ['mission', 'activity'],
    tone: 'funny',
    headline: () => 'Volcanic Pepper Ration Trade Accident',
    narrative: (ctxTitle) =>
      `Clan Korrak Prime scouts wandered into camp during ${ctxTitle}, mistook your ship's bland ration packs for "coward bricks," and swapped them for barrels of volcanic-ash chili stew that cleared every sinus on Deck 3.`,
    outcomeSummary: '+10 Food, +9 Morale, -7 Stress, +6 Korrak Standing',
    effects: { food: 10, morale: 9, stress: -7, civParagonDelta: 6 }
  },
  {
    civilizationId: 'civ-korrak',
    contexts: ['encounter'],
    tone: 'dramatic',
    headline: () => 'Korrak War-Barge Blood-Oath Stand-Off',
    narrative: (ctxTitle) =>
      `Weapons hot inside ${ctxTitle}, a battered Clan Korrak Prime boarding cutter roared across the sensor grid, daring your captain to prove whether Earth officers bleed iron or hide behind shields.`,
    outcomeSummary: '+18 Dilithium, +14 Credits, -6 Hull, +7 Stress, +4 Korrak Standing',
    effects: { dilithium: 18, credits: 14, hull: -6, stress: 7, civParagonDelta: 4 }
  },
  {
    civilizationId: 'civ-korrak',
    contexts: ['encounter', 'activity'],
    tone: 'entertaining',
    headline: () => 'Ceremonial Helmet Welding Incident',
    narrative: (ctxTitle) =>
      `A stranded Clan Korrak Prime champion observed ${ctxTitle}, fell hopelessly in love with a scorched thruster bell, and insisted your crew rivet eye-slits into it as his new royal battle-helm in exchange for raw dilithium.`,
    outcomeSummary: '+16 Dilithium, +7 Morale, -4 Stress, +7 Korrak Standing',
    effects: { dilithium: 16, morale: 7, stress: -4, civParagonDelta: 7 }
  },
  {
    civilizationId: 'civ-korrak',
    contexts: ['activity'],
    tone: 'funny',
    headline: () => 'Korrak Staring-Contest Salvage Pact',
    narrative: (ctxTitle) =>
      `When a Clan Korrak Prime raiding skiff contested ${ctxTitle}, both sides agreed to settle the claim via an unblinking staring contest across viewscreens. Your science officer didn't blink for four minutes straight.`,
    outcomeSummary: '+20 Alloy, +10 Credits, +6 Morale, +5 Korrak Standing',
    effects: { alloy: 20, credits: 10, morale: 6, civParagonDelta: 5 }
  }
];

function computeRelationshipLabel(score: number): Civilization['relationship'] {
  if (score >= 40) return 'Allied';
  if (score >= 10) return 'Friendly';
  if (score >= -10) return 'Neutral';
  if (score >= -35) return 'Cautious';
  return 'Hostile';
}

export function rollCivilizationInvolvement(params: {
  civilizations: Civilization[];
  paragonGlobal: number;
  contextKind: CivilizationContextKind;
  contextTitle: string;
  day: number;
  preferredCivilizationId?: string;
  forceTrigger?: boolean;
}): CivilizationInvolvementEvent | null {
  const {
    civilizations,
    paragonGlobal,
    contextKind,
    contextTitle,
    day,
    preferredCivilizationId,
    forceTrigger
  } = params;

  if (!civilizations || civilizations.length === 0) return null;
  if (!forceTrigger && Math.random() >= CIVILIZATION_INVOLVEMENT_CHANCE) {
    return null;
  }

  const chosenCiv =
    (preferredCivilizationId && civilizations.find(c => c.id === preferredCivilizationId)) ||
    civilizations[Math.floor(Math.random() * civilizations.length)];

  const matchingTemplates = SCENARIO_TEMPLATES.filter(
    t => t.civilizationId === chosenCiv.id && t.contexts.includes(contextKind)
  );
  const fallbackTemplates = SCENARIO_TEMPLATES.filter(t => t.contexts.includes(contextKind));
  const pool = matchingTemplates.length > 0 ? matchingTemplates : fallbackTemplates;
  const tpl = pool[Math.floor(Math.random() * pool.length)];

  const effectiveScore = paragonGlobal + chosenCiv.paragonScore;
  const standing = computeRelationshipLabel(effectiveScore);

  return {
    id: `civ-event-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    civilizationId: chosenCiv.id,
    civilizationName: chosenCiv.name,
    civilizationIcon: chosenCiv.icon,
    relationship: standing,
    contextKind,
    contextTitle,
    tone: tpl.tone,
    headline: tpl.headline(contextTitle),
    narrative: tpl.narrative(contextTitle),
    outcomeSummary: tpl.outcomeSummary,
    effects: { ...tpl.effects },
    day
  };
}

export function applyCivilizationInvolvementToState(
  prev: GameState,
  event: CivilizationInvolvementEvent
): {
  ship: GameState['ship'];
  earthInventory: GameState['earthInventory'];
  civilizations: GameState['civilizations'];
  paragonGlobal: number;
  hudEvent: HudEventEntry;
  journalEntry: JournalEntry;
} {
  const e = event.effects;

  const nextFuel = Math.min(
    prev.ship.fuelMax,
    Math.max(1, prev.ship.fuelCurrent + (e.fuel || 0))
  );
  const nextHull = Math.min(
    prev.ship.hullMax,
    Math.max(1, prev.ship.hullCurrent + (e.hull || 0))
  );
  const nextMorale = Math.min(
    100,
    Math.max(10, prev.ship.morale + (e.morale || 0))
  );
  const nextStress = Math.min(
    100,
    Math.max(0, (prev.ship.stress ?? 10) + (e.stress || 0))
  );

  const nextParagon = Math.min(
    100,
    Math.max(-100, prev.paragonGlobal + (e.paragonDelta || 0))
  );

  const updatedCivilizations = (prev.civilizations || []).map(civ => {
    if (civ.id !== event.civilizationId) return civ;
    const nextScore = Math.min(
      100,
      Math.max(-100, civ.paragonScore + (e.civParagonDelta || 0))
    );
    const effective = nextParagon + nextScore;
    return {
      ...civ,
      paragonScore: nextScore,
      relationship: computeRelationshipLabel(effective)
    };
  });

  const nextInventory = {
    ...prev.earthInventory,
    alloy: Math.max(0, prev.earthInventory.alloy + (e.alloy || 0)),
    dilithium: Math.max(0, prev.earthInventory.dilithium + (e.dilithium || 0)),
    bioSamples: Math.max(0, prev.earthInventory.bioSamples + (e.bioSamples || 0)),
    dataDisks: Math.max(0, prev.earthInventory.dataDisks + (e.dataDisks || 0)),
    credits: Math.max(0, prev.earthInventory.credits + (e.credits || 0)),
    food: Math.max(0, (prev.earthInventory.food ?? INITIAL_FOOD_RATIONS) + (e.food || 0))
  };

  const toneBadge =
    event.tone === 'funny' || event.tone === 'entertaining'
      ? event.tone.toUpperCase()
      : event.tone.toUpperCase();

  const hudEvent: HudEventEntry = {
    id: `hud-civ-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    day: event.day,
    category: (e.hull || 0) < 0 ? 'hazard' : 'morale',
    title: `${event.civilizationName} · ${event.headline}`,
    detail: `${event.narrative} Outcome: ${event.outcomeSummary}.`
  };

  const journalEntry: JournalEntry = {
    id: `entry-civ-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    day: event.day,
    title: `[${toneBadge}] ${event.civilizationName}: ${event.headline}`,
    location: event.contextTitle,
    category: 'Diplomacy',
    text: `${event.narrative} Outcome: ${event.outcomeSummary}.`,
    success: (e.hull || 0) >= 0 || (e.morale || 0) >= 0
  };

  return {
    ship: {
      ...prev.ship,
      fuelCurrent: nextFuel,
      hullCurrent: nextHull,
      morale: nextMorale,
      stress: nextStress
    },
    earthInventory: nextInventory,
    civilizations: updatedCivilizations,
    paragonGlobal: nextParagon,
    hudEvent,
    journalEntry
  };
}
