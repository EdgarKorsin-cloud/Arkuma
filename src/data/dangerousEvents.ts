import {
  ActiveDangerousEvent,
  Civilization,
  CrewMember,
  CrewStats,
  DangerousEventCategory,
  DangerousEventChoice,
  GameState
} from '../types/game';
import { getShipUpgradeBonuses } from './shipUpgrades';
import { getMissionReadinessModifier } from '../utils/morale';
import { calculateCrewSkillTraitBonus } from '../utils/crewTraits';

export const DANGEROUS_EVENT_CHANCE = 0.15;

export function getLivingCrew(crew: CrewMember[]): CrewMember[] {
  return crew.filter(c => !c.isDead);
}

export function getBestLivingSpecialist(
  crew: CrewMember[],
  skill: keyof CrewStats
): CrewMember | null {
  const living = getLivingCrew(crew);
  if (living.length === 0) return null;
  return [...living].sort((a, b) => b.stats[skill] - a.stats[skill])[0];
}

export function calculateDangerousChoiceSuccessChance(
  state: GameState,
  choice: DangerousEventChoice
): { chancePct: number; specialist: CrewMember | null } {
  const living = getLivingCrew(state.crew);
  const specialist = getBestLivingSpecialist(living, choice.primarySkill);
  if (choice.guaranteedEscape) {
    return { chancePct: 100, specialist };
  }
  if (!specialist) {
    return { chancePct: 10, specialist: null };
  }

  const baseStat = specialist.stats[choice.primarySkill];
  const awayTeam = living.filter(c => state.activeAwayTeamIds.includes(c.id));
  const traitBonus = calculateCrewSkillTraitBonus(
    specialist,
    choice.primarySkill,
    awayTeam.length > 0 ? awayTeam : living.slice(0, 4)
  ).totalBonus;

  const upgradeBonuses = getShipUpgradeBonuses(state.ship.upgrades);
  const readinessBonus = getMissionReadinessModifier(
    state.ship.morale,
    state.ship.stress ?? 10
  ).bonusPct;

  let shipEdge = 0;
  if (choice.approach === 'combat') {
    shipEdge += Math.round((state.ship.power - 100) * 0.2) + state.ship.defensesCount * 3 + state.ship.barracksCount * 2;
    shipEdge += upgradeBonuses.shieldLevel * 3;
  } else if (choice.approach === 'tactical') {
    shipEdge += upgradeBonuses.sensorSkillCheckBonus;
    if (choice.primarySkill === 'engineering') {
      shipEdge += Math.round((state.ship.energy - 100) * 0.2) + state.ship.enginesCount * 2;
    }
  }

  const difficultyAdjust = 55 - choice.difficulty;
  const rawChance = baseStat + traitBonus + shipEdge + readinessBonus + difficultyAdjust;
  return {
    chancePct: Math.min(94, Math.max(18, Math.round(rawChance))),
    specialist
  };
}

export function getDangerousChoiceBlockReason(
  state: GameState,
  choice: DangerousEventChoice
): string | null {
  if (choice.effects.creditsCost && state.earthInventory.credits < choice.effects.creditsCost) {
    return `Need ${choice.effects.creditsCost} Credits (have ${state.earthInventory.credits})`;
  }
  if (choice.effects.alloyCost && state.earthInventory.alloy < choice.effects.alloyCost) {
    return `Need ${choice.effects.alloyCost} Alloy (have ${state.earthInventory.alloy})`;
  }
  if (choice.effects.fuelCost && state.ship.fuelCurrent <= choice.effects.fuelCost) {
    return `Need more than ${choice.effects.fuelCost} Fuel`;
  }
  return null;
}

function getEffectiveStandingLabel(score: number): Civilization['relationship'] {
  if (score >= 40) return 'Allied';
  if (score >= 10) return 'Friendly';
  if (score >= -10) return 'Neutral';
  if (score >= -35) return 'Cautious';
  return 'Hostile';
}

function pickContestedCivilization(state: GameState): {
  civ: Civilization;
  standingLabel: Civilization['relationship'];
} | null {
  const candidates = (state.civilizations || [])
    .map(civ => {
      const effective = state.paragonGlobal + civ.paragonScore;
      const standingLabel = getEffectiveStandingLabel(effective);
      return { civ, effective, standingLabel };
    })
    .filter(item => item.standingLabel !== 'Allied');

  if (candidates.length === 0) return null;

  // Weight toward Hostile and Cautious relationships
  const weighted: typeof candidates = [];
  candidates.forEach(item => {
    const weight =
      item.standingLabel === 'Hostile'
        ? 4
        : item.standingLabel === 'Cautious'
        ? 3
        : item.standingLabel === 'Neutral'
        ? 2
        : 1;
    for (let i = 0; i < weight; i++) weighted.push(item);
  });

  const picked = weighted[Math.floor(Math.random() * weighted.length)];
  return { civ: picked.civ, standingLabel: picked.standingLabel };
}

export function generateDangerousEvent(params: {
  state: GameState;
  source: 'hyperlane' | 'system';
  location: string;
  day: number;
}): ActiveDangerousEvent {
  const { state, source, location, day } = params;
  const contestedCiv = pickContestedCivilization(state);

  const pool: DangerousEventCategory[] = contestedCiv
    ? ['pirates', 'civilization', 'fauna', 'flora', 'odyssey']
    : ['pirates', 'fauna', 'flora', 'odyssey'];

  const category = pool[Math.floor(Math.random() * pool.length)];

  if (category === 'odyssey') {
    const isScylla = Math.random() < 0.6;
    if (isScylla) {
      return {
        id: `danger-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        templateId: 'odyssey-scylla-charybdis',
        category: 'odyssey',
        source,
        title: 'Between Scylla & Charybdis',
        enemyName: 'Scylla Cliff-Hydra & Charybdis Maw',
        threatLevel: 'Lethal',
        location,
        dayEncountered: day,
        narrative: `Hyperlane coordinates pinch through a twin-hazard strait near ${location}. To port clings Scylla—a six-headed armor-plated void leviathan striking from black basalt spires; to starboard roars Charybdis—a devouring gravimetric maelstrom swallowing drifting hulls whole.`,
        choices: [
          {
            id: 'odyssey-skirt-scylla',
            label: "Skirt Scylla's Precipice (Weapons Free)",
            description:
              'Hold away from the singularity vortex and dare the six-headed hydra’s reach with full deck security and turret fire.',
            approach: 'combat',
            primarySkill: 'security',
            difficulty: 56,
            riskSummary: 'Fail: -24 Hull, Morale drop, Crew KIA risk',
            rewardSummary: 'Win: +28 Alloy, +18 Dilithium, +20 Naval XP',
            winNarrative:
              'Coordinated phaser barrages seared Scylla’s jagged heads back into the basalt cliff while Arkuma cleared the strait!',
            failNarrative:
              'Twin bio-mandibles tore across the forward hull as Scylla struck through failing shields before thrusters broke free!',
            effects: {
              hullPenaltyOnFail: 24,
              stressDelta: 10,
              moraleDeltaOnWin: 7,
              moraleDeltaOnFail: -12,
              crewDeathRiskOnFail: 0.36,
              paragonDelta: 2,
              rewardsOnWin: { alloy: 28, dilithium: 18, playerXp: 20 }
            }
          },
          {
            id: 'odyssey-thread-charybdis',
            label: "Thread Charybdis's Event-Horizon Rim",
            description:
              'Redline warp injectors and ride the screaming gravitational whirlpool rim to slingshot clear of both horrors.',
            approach: 'tactical',
            primarySkill: 'engineering',
            difficulty: 58,
            riskSummary: 'Cost: -6 Fuel · Fail: -26 Hull, Crew KIA risk',
            rewardSummary: 'Win: +20 Dilithium, +22 Data Disks, +21 Naval XP',
            winNarrative:
              'Engineering rode the maelstrom’s razor crest with millimeter precision, capturing dense gravimetric telemetry on exit!',
            failNarrative:
              'Shear tides twisted the nacelle pylons during the slingshot pull, venting atmosphere across lower engineering.',
            effects: {
              hullPenaltyOnFail: 26,
              fuelCost: 6,
              stressDelta: 9,
              moraleDeltaOnWin: 6,
              moraleDeltaOnFail: -10,
              crewDeathRiskOnFail: 0.22,
              rewardsOnWin: { dilithium: 20, dataDisks: 22, playerXp: 21 }
            }
          },
          {
            id: 'odyssey-outer-detour',
            label: 'Cut Transponders & Take the Outer Drift Detour',
            description:
              'Go dark and crawl around the shoals via unlit sub-warp currents, sparing every hand from the twin beasts.',
            approach: 'evade',
            primarySkill: 'diplomacy',
            difficulty: 20,
            guaranteedEscape: true,
            riskSummary: 'Cost: -10 Fuel, minor Morale drop (Zero KIA risk)',
            rewardSummary: 'Guaranteed safe passage with crew intact',
            winNarrative:
              'Arkuma crept through pitch-black drift lanes untouched, emerging weary but with every soul accounted for.',
            failNarrative: 'Bypassed the strait safely.',
            effects: {
              hullPenaltyOnFail: 0,
              fuelCost: 10,
              stressDelta: 5,
              moraleDeltaOnWin: -4,
              moraleDeltaOnFail: -4,
              crewDeathRiskOnFail: 0,
              rewardsOnWin: {}
            }
          }
        ]
      };
    }

    return {
      id: `danger-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      templateId: 'odyssey-polyphemus',
      category: 'odyssey',
      source,
      title: 'Cavern of the One-Eyed Cyclops',
      enemyName: 'Polyphemus Monolith Dreadnought',
      threatLevel: 'Severe',
      location,
      dayEncountered: day,
      narrative: `Drawn into an eclipsed hollowed moon at ${location}, Arkuma’s exit trench seals shut behind a colossal derelict gun-monolith bearing one blazing amber sensor-eye: the ancient hunter Polyphemus.`,
      choices: [
        {
          id: 'odyssey-blind-optic',
          label: 'Lance the Central Optic & Blast the Gate',
          description:
            'Overcharge forward phasers to blind Polyphemus’s towering single eye and punch through the boulder-choked exit.',
          approach: 'combat',
          primarySkill: 'security',
          difficulty: 55,
          riskSummary: 'Fail: -22 Hull, Morale drop, Crew KIA risk',
          rewardSummary: 'Win: +26 Alloy, +35 Credits, +18 Naval XP',
          winNarrative:
            'A blinding plasma lance shattered the monolith’s main optic, blowing open the asteroid seal as Arkuma roared clear!',
          failNarrative:
            'Graviton slams from the blind dreadnought battered Arkuma’s starboard flank before thrusters cleared the cavern!',
          effects: {
            hullPenaltyOnFail: 22,
            stressDelta: 9,
            moraleDeltaOnWin: 6,
            moraleDeltaOnFail: -10,
            crewDeathRiskOnFail: 0.30,
            rewardsOnWin: { alloy: 26, credits: 35, playerXp: 18 }
          }
        },
        {
          id: 'odyssey-nobody-ruse',
          label: 'Broadcast the "Nobody" Transponder Ruse',
          description:
            'Mask Arkuma’s IFF signature under the cipher "Outis" and drift silently beneath ore barges as the monolith opens its bay.',
          approach: 'tactical',
          primarySkill: 'diplomacy',
          difficulty: 50,
          riskSummary: 'Fail: -14 Hull, low KIA risk',
          rewardSummary: 'Win: +16 Data Disks, +25 Credits, +15 Naval XP',
          winNarrative:
            'The ancient hunter-AI logged zero valid targets—"Nobody" slipped past its unsealed stone lock unscathed!',
          failNarrative:
            'Polyphemus detected hull harmonics at the last moment, clipping the stern shield arc as the gate slammed.',
          effects: {
            hullPenaltyOnFail: 14,
            stressDelta: 5,
            moraleDeltaOnWin: 6,
            moraleDeltaOnFail: -6,
            crewDeathRiskOnFail: 0.12,
            paragonDelta: 4,
            rewardsOnWin: { dataDisks: 16, credits: 25, playerXp: 15 }
          }
        },
        {
          id: 'odyssey-ram-tribute',
          label: 'Jettison Alloy Decoy & Slip Out',
          description:
            'Dump Hull Alloy barges to draw the dreadnought’s tractor jaws while Arkuma backs safely clear of the trench.',
          approach: 'evade',
          primarySkill: 'engineering',
          difficulty: 20,
          guaranteedEscape: true,
          riskSummary: 'Cost: -12 Alloy, minor Morale drop (Zero KIA risk)',
          rewardSummary: 'Guaranteed safe extraction with zero casualties',
          winNarrative:
            'Polyphemus clamped onto the drifting alloy crates while Arkuma slipped quietly out of the cavern.',
          failNarrative: 'Escaped safely.',
          effects: {
            hullPenaltyOnFail: 0,
            alloyCost: 12,
            stressDelta: 4,
            moraleDeltaOnWin: -3,
            moraleDeltaOnFail: -3,
            crewDeathRiskOnFail: 0,
            rewardsOnWin: {}
          }
        }
      ]
    };
  }

  if (category === 'pirates') {
    const isWolfpack = Math.random() < 0.55;
    return {
      id: `danger-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      templateId: isWolfpack ? 'pirates-wolfpack' : 'pirates-syndicate',
      category: 'pirates',
      source,
      title: isWolfpack ? 'Red-Nebula Corsair Ambush' : 'Syndicate Raider Interdiction',
      enemyName: isWolfpack ? 'Red-Nebula Corsair Wolfpack' : 'Syndicate Boarding Frigate',
      threatLevel: isWolfpack ? 'Lethal' : 'Severe',
      location,
      dayEncountered: day,
      narrative: isWolfpack
        ? `Three cloaked pirate corvettes drop out of ambush along ${location}, locking torpedo tubes onto your drive core while boarding pods launch toward the airlocks!`
        : `A heavily armed Syndicate privateer throws an interdiction net across ${location}. Their captain hails on wide-band: dump cargo and credits, or brace for kinetic broadsides.`,
      choices: [
        {
          id: 'pirates-engage',
          label: 'All Weapons Free: Counter-Board & Broadside',
          description: 'Have Security lead deck repelling teams while tactical gunners focus fire on the lead raider.',
          approach: 'combat',
          primarySkill: 'security',
          difficulty: 56,
          riskSummary: 'Fail: -22 Hull, Morale drop, Crew KIA risk',
          rewardSummary: 'Win: +22 Alloy, +15 Dilithium, +30 Credits, +18 Naval XP',
          winNarrative: 'Precision phaser salvos crippled the pirate flagship while Security repelled every boarding grapple!',
          failNarrative: 'A salvo punched through deck plating during close-quarters fire, forcing an emergency disengagement!',
          effects: {
            hullPenaltyOnFail: 22,
            stressDelta: 9,
            moraleDeltaOnWin: 6,
            moraleDeltaOnFail: -10,
            crewDeathRiskOnFail: 0.34,
            paragonDelta: 2,
            rewardsOnWin: { alloy: 22, dilithium: 15, credits: 30, playerXp: 18 }
          }
        },
        {
          id: 'pirates-outmaneuver',
          label: 'Redline Sub-Warp & Jam Targeting Sensors',
          description: 'Use Engineering & sensor ECM to slip through the pirate crossfire.',
          approach: 'tactical',
          primarySkill: 'engineering',
          difficulty: 52,
          riskSummary: 'Cost: -5 Fuel · Fail: -14 Hull, low KIA risk',
          rewardSummary: 'Win: +12 Data Disks, +10 Naval XP, evade ambush',
          winNarrative: 'Reactor over-boost blinded pirate targeting sweeps and cleared the interdiction envelope.',
          failNarrative: 'Thruster flare exposed the aft section to parting cannon bursts before breaking lock.',
          effects: {
            hullPenaltyOnFail: 14,
            fuelCost: 5,
            stressDelta: 6,
            moraleDeltaOnWin: 3,
            moraleDeltaOnFail: -6,
            crewDeathRiskOnFail: 0.14,
            rewardsOnWin: { dataDisks: 12, playerXp: 10 }
          }
        },
        {
          id: 'pirates-tribute',
          label: 'Pay Corsair Tribute & Withdraw',
          description: 'Transfer banked credits to buy immediate safe passage without risking crew lives.',
          approach: 'evade',
          primarySkill: 'diplomacy',
          difficulty: 30,
          guaranteedEscape: true,
          riskSummary: 'Cost: -35 Credits, minor Morale drop (Zero KIA risk)',
          rewardSummary: 'Safe disengagement with hull & crew intact',
          winNarrative: 'Corsairs pocketed the credit transfer and powered down weapons long enough to clear the lane.',
          failNarrative: 'Corsairs pocketed the tribute and stood down.',
          effects: {
            hullPenaltyOnFail: 0,
            creditsCost: 35,
            stressDelta: 4,
            moraleDeltaOnWin: -5,
            moraleDeltaOnFail: -5,
            crewDeathRiskOnFail: 0,
            paragonDelta: -2,
            rewardsOnWin: {}
          }
        }
      ]
    };
  }

  if (category === 'civilization' && contestedCiv) {
    const { civ, standingLabel } = contestedCiv;
    const isKorrak = civ.id === 'civ-korrak';
    const isXylar = civ.id === 'civ-orion';

    return {
      id: `danger-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      templateId: `civ-${civ.id}`,
      category: 'civilization',
      source,
      title: `${civ.name} Patrol Skirmish`,
      enemyName: isKorrak
        ? 'Korrak Iron-Vanguard Skiff'
        : isXylar
        ? 'Xylar Crystalline Interdictor'
        : 'Telarian Guardian Drone Wing',
      threatLevel: standingLabel === 'Hostile' ? 'Lethal' : 'Severe',
      location,
      dayEncountered: day,
      civilizationId: civ.id,
      civilizationStanding: standingLabel,
      narrative: isKorrak
        ? `Because diplomatic standing with ${civ.name} sits at ${standingLabel}, a Korrak war-skiff intercepts your vessel near ${location} and challenges your crew to an armed boarding duel!`
        : isXylar
        ? `Patrol cruisers of ${civ.name} (${standingLabel} standing) lock tractor beams onto your hull at ${location}, accusing Earth Command of violating contested subspace lanes.`
        : `Autonomous defense platforms linked to ${civ.name} (${standingLabel} standing) classify your transponder near ${location} as an intrusion and open fire with pulse lances.`,
      choices: [
        {
          id: 'civ-fight',
          label: 'Return Fire & Break the Blockade',
          description: 'Overpower the patrol craft in direct tactical combat. Worsens diplomatic standing.',
          approach: 'combat',
          primarySkill: 'security',
          difficulty: 58,
          riskSummary: 'Fail: -24 Hull, Crew KIA risk · Standing -10',
          rewardSummary: 'Win: +20 Alloy, +18 Data Disks, +19 Naval XP',
          winNarrative: `Disabled the ${civ.name} patrol emitters and punched clear of the blockade.`,
          failNarrative: `Enemy lances breached outer bulkheads before Arkuma warped clear of the patrol wing.`,
          effects: {
            hullPenaltyOnFail: 24,
            stressDelta: 9,
            moraleDeltaOnWin: 5,
            moraleDeltaOnFail: -11,
            crewDeathRiskOnFail: 0.32,
            paragonDelta: -4,
            civParagonDelta: -10,
            rewardsOnWin: { alloy: 20, dataDisks: 18, playerXp: 19 }
          }
        },
        {
          id: 'civ-parley',
          label: 'Broadcast Emergency Diplomatic Parley',
          description: 'Invoke interstellar transit accords and share sensor telemetry to de-escalate hostilities.',
          approach: 'tactical',
          primarySkill: 'diplomacy',
          difficulty: standingLabel === 'Hostile' ? 62 : 48,
          riskSummary: 'Fail: -15 Hull, low KIA risk · Win: Standing +8',
          rewardSummary: 'Win: +13 Naval XP, +10 Data Disks, Standing +8',
          winNarrative: `Your envoy calmed the ${civ.name} flight commander, turning a live firefight into a tense standoff resolution.`,
          failNarrative: `Diplomacy failed under jamming fire; stray shots scarred the dorsal hull during withdrawal.`,
          effects: {
            hullPenaltyOnFail: 15,
            stressDelta: 5,
            moraleDeltaOnWin: 6,
            moraleDeltaOnFail: -7,
            crewDeathRiskOnFail: 0.12,
            paragonDelta: 5,
            civParagonDelta: 8,
            rewardsOnWin: { dataDisks: 10, playerXp: 13 }
          }
        },
        {
          id: 'civ-reparations',
          label: 'Transfer Transit Alloy & Stand Down',
          description: 'Offer hull alloy reparations to satisfy patrol demands and preserve all hands.',
          approach: 'evade',
          primarySkill: 'diplomacy',
          difficulty: 25,
          guaranteedEscape: true,
          riskSummary: 'Cost: -15 Alloy, minor Morale drop (Zero KIA risk)',
          rewardSummary: 'Guaranteed safe passage & +4 Standing',
          winNarrative: `${civ.name} accepted the alloy shipment and cleared your transponder corridor.`,
          failNarrative: `${civ.name} accepted the alloy shipment.`,
          effects: {
            hullPenaltyOnFail: 0,
            alloyCost: 15,
            stressDelta: 3,
            moraleDeltaOnWin: -4,
            moraleDeltaOnFail: -4,
            crewDeathRiskOnFail: 0,
            paragonDelta: 2,
            civParagonDelta: 4,
            rewardsOnWin: {}
          }
        }
      ]
    };
  }

  if (category === 'fauna') {
    const isLeviathan = Math.random() < 0.5;
    return {
      id: `danger-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      templateId: isLeviathan ? 'fauna-leviathan' : 'fauna-mites',
      category: 'fauna',
      source,
      title: isLeviathan ? 'Abyssal Void-Leviathan Attack' : 'Plasma-Leech Swarm Infestation',
      enemyName: isLeviathan ? 'Void-Leviathan Bull' : 'Magneto-Mite Brood Swarm',
      threatLevel: isLeviathan ? 'Lethal' : 'Severe',
      location,
      dayEncountered: day,
      narrative: isLeviathan
        ? `A colossal bio-electric Void-Leviathan mistakes your warp core emissions at ${location} for a rival predator, slamming armored mandibles into the hull!`
        : `Hundreds of chitinous plasma-leeches latch onto the hull at ${location}, chewing through power relays and breaching an outer maintenance crawlway!`,
      choices: [
        {
          id: 'fauna-repel',
          label: 'Deploy Security & Point-Defense Purge',
          description: 'Blast the hostile Space Fauna off the hull with focused security teams and turret fire.',
          approach: 'combat',
          primarySkill: 'security',
          difficulty: 54,
          riskSummary: 'Fail: -23 Hull, Crew KIA risk',
          rewardSummary: 'Win: +26 Bio-Samples, +12 Food, +16 Naval XP',
          winNarrative: 'Coordinated point-defense bursts drove the creature into the void, leaving rich xenobiological tissue samples.',
          failNarrative: 'Bio-plasma discharge tore through an external bulkhead before the creature broke off!',
          effects: {
            hullPenaltyOnFail: 23,
            stressDelta: 8,
            moraleDeltaOnWin: 5,
            moraleDeltaOnFail: -9,
            crewDeathRiskOnFail: 0.30,
            rewardsOnWin: { bioSamples: 26, food: 12, playerXp: 16 }
          }
        },
        {
          id: 'fauna-sonic',
          label: 'Modulate Harmonic Deterrent Pulse',
          description: 'Have Science & Medical officers emit a bio-acoustic resonance to scatter the fauna harmlessly.',
          approach: 'tactical',
          primarySkill: 'science',
          difficulty: 50,
          riskSummary: 'Fail: -14 Hull, low KIA risk',
          rewardSummary: 'Win: +20 Bio-Samples, +14 Data Disks, +13 Naval XP',
          winNarrative: 'Subspace acoustic sweeps disoriented the fauna without collateral damage, yielding pristine telemetry.',
          failNarrative: 'The resonance frequency initially agitated the swarm, causing hull scoring before they scattered.',
          effects: {
            hullPenaltyOnFail: 14,
            stressDelta: 5,
            moraleDeltaOnWin: 6,
            moraleDeltaOnFail: -6,
            crewDeathRiskOnFail: 0.12,
            paragonDelta: 4,
            rewardsOnWin: { bioSamples: 20, dataDisks: 14, playerXp: 13 }
          }
        },
        {
          id: 'fauna-burn',
          label: 'Emergency Thruster Burn Away',
          description: 'Dump reserve deuterium into lateral thrusters to outrun the Space Fauna.',
          approach: 'evade',
          primarySkill: 'engineering',
          difficulty: 20,
          guaranteedEscape: true,
          riskSummary: 'Cost: -8 Fuel, minor Morale drop (Zero KIA risk)',
          rewardSummary: 'Clean escape with zero crew casualties',
          winNarrative: 'Full lateral burn broke contact cleanly, sparing the crew from close-range hull repairs.',
          failNarrative: 'Emergency burn broke contact.',
          effects: {
            hullPenaltyOnFail: 0,
            fuelCost: 8,
            stressDelta: 4,
            moraleDeltaOnWin: -3,
            moraleDeltaOnFail: -3,
            crewDeathRiskOnFail: 0,
            rewardsOnWin: {}
          }
        }
      ]
    };
  }

  // Space Flora
  const isKelp = Math.random() < 0.5;
  return {
    id: `danger-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    templateId: isKelp ? 'flora-kelp' : 'flora-briar',
    category: 'flora',
    source,
    title: isKelp ? 'Carnivorous Void-Kelp Snare' : 'Graviton Thorn-Bloom Reef',
    enemyName: isKelp ? 'Acid-Secreting Void-Kelp Drift' : 'Predatory Crystal-Spore Flora',
    threatLevel: 'Severe',
    location,
    dayEncountered: day,
    narrative: isKelp
      ? `Bioluminescent Space Flora drifts across ${location}, wrapping corrosive tendrils around Arkuma’s nacelles and leaking toxic spores into forward vents!`
      : `A predatory Graviton Thorn-Bloom reef detonates crystalline seed-barbs across ${location}, piercing exterior armor and threatening deck crews with neuro-spores!`,
    choices: [
      {
        id: 'flora-incinerate',
        label: 'Thermal Deflector Purge & Cut Free',
        description: 'Overload plasma vents and engineering cutters to incinerate the hostile Space Flora.',
        approach: 'combat',
        primarySkill: 'engineering',
        difficulty: 52,
        riskSummary: 'Fail: -20 Hull, Crew KIA risk',
        rewardSummary: 'Win: +24 Bio-Samples, +14 Food, +15 Naval XP',
        winNarrative: 'Superheated plasma vents sheared the tendrils cleanly while cargo scoops harvested nutrient pods.',
        failNarrative: 'Corrosive sap flared across ruptured conduits during the burn, injuring deck personnel!',
        effects: {
          hullPenaltyOnFail: 20,
          stressDelta: 8,
          moraleDeltaOnWin: 4,
          moraleDeltaOnFail: -8,
          crewDeathRiskOnFail: 0.28,
          rewardsOnWin: { bioSamples: 24, food: 14, playerXp: 15 }
        }
      },
      {
        id: 'flora-botanical',
        label: 'Synthesize Spore Antitoxin & Harvest Safely',
        description: 'Medical & xenobiology officers neutralize the neuro-spores and extract rare botanical compounds.',
        approach: 'tactical',
        primarySkill: 'medicine',
        difficulty: 49,
        riskSummary: 'Fail: -13 Hull, low KIA risk',
        rewardSummary: 'Win: +28 Bio-Samples, +16 Food, +13 Naval XP',
        winNarrative: 'Neutralized the airborne toxins in seconds and harvested rare regenerative flora.',
        failNarrative: 'Spore exposure forced hasty bulkhead quarantines and bruised outer shields.',
        effects: {
          hullPenaltyOnFail: 13,
          stressDelta: 5,
          moraleDeltaOnWin: 5,
          moraleDeltaOnFail: -6,
          crewDeathRiskOnFail: 0.14,
          paragonDelta: 3,
          rewardsOnWin: { bioSamples: 28, food: 16, playerXp: 13 }
        }
      },
      {
        id: 'flora-vent',
        label: 'Seal Compartments & Vent Fuel Wash',
        description: 'Sacrifice reserve fuel to flash-clear the hull and pull back out of the flora drift.',
        approach: 'evade',
        primarySkill: 'engineering',
        difficulty: 20,
        guaranteedEscape: true,
        riskSummary: 'Cost: -7 Fuel, minor Morale drop (Zero KIA risk)',
        rewardSummary: 'Safe extraction with zero crew casualties',
        winNarrative: 'Deuterium wash cleared the clinging tendrils and sealed internal ventilation before spores spread.',
        failNarrative: 'Hull cleared safely.',
        effects: {
          hullPenaltyOnFail: 0,
          fuelCost: 7,
          stressDelta: 4,
          moraleDeltaOnWin: -3,
          moraleDeltaOnFail: -3,
          crewDeathRiskOnFail: 0,
          rewardsOnWin: {}
        }
      }
    ]
  };
}
