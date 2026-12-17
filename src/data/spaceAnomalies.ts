import {
  ActiveSpaceAnomaly,
  GameState,
  SpaceAnomalyChoice,
  SpaceAnomalyVisualType
} from '../types/game';

interface SpaceAnomalyTemplate {
  templateId: string;
  title: string;
  classification: string;
  visualType: SpaceAnomalyVisualType;
  narrative: (location: string) => string;
  choices: SpaceAnomalyChoice[];
}

export const JUMP_ANOMALY_CHANCE = 0.22; // rare anomaly encounter during deep-space hyperlane jumps
export const ORBITAL_ANOMALY_CHANCE = 0.10; // rare anomaly encounter during planetary transit

const SPACE_ANOMALY_TEMPLATES: SpaceAnomalyTemplate[] = [
  {
    templateId: 'chroniton-slipstream',
    title: 'Chroniton Slipstream Conduit',
    classification: 'Temporal Subspace Rift',
    visualType: 'rift',
    narrative: (location) =>
      `Along the approach to ${location}, astrometrics detected a shimmering ribbon of folded chroniton particles warping local spacetime.`,
    choices: [
      {
        id: 'harvest-quantum',
        label: 'Vent Deuterium to Harvest Quantum Core',
        description: 'Discharge deuterium plasma into the rift mouth to precipitate a stable Quantum Core and telemetry.',
        costSummary: '-14 Fuel, -6 Hull',
        rewardSummary: '+1 Quantum Core, +25 Data Disks, +4 Morale',
        outcomeText: 'Controlled deuterium venting condensed a radiant Quantum Core into the tractor grid despite hull shear.',
        effects: {
          fuel: -14,
          hull: -6,
          quantumCores: 1,
          dataDisks: 25,
          morale: 4
        }
      },
      {
        id: 'ride-reverse-wake',
        label: 'Surf Reverse Chroniton Wake',
        description: 'Thread the inner temporal eddy to shave weeks off the 5-year expedition clock at the cost of hull stress.',
        costSummary: '-10 Hull, -5 Morale',
        rewardSummary: '-45 Expedition Days, +12 Dilithium',
        outcomeText: 'The crew endured eerie temporal vertigo as the ship exited weeks ahead of schedule with crystallized dilithium.',
        effects: {
          hull: -10,
          morale: -5,
          days: -45,
          dilithium: 12
        }
      },
      {
        id: 'safe-perimeter-scan',
        label: 'Chart Safe Perimeter & Bypass',
        description: 'Hold standard sub-warp distance and log passive rift telemetry without risking hull or fuel.',
        costSummary: 'No resource cost',
        rewardSummary: '+8 Data Disks',
        outcomeText: 'Sensors recorded clean spectral baselines from a safe vector before resuming normal cruise.',
        effects: {
          dataDisks: 8
        }
      }
    ]
  },
  {
    templateId: 'adrift-antimatter-tanker',
    title: 'Adrift Antimatter Fuel Barge',
    classification: 'Uncharted Derelict',
    visualType: 'tanker',
    narrative: (location) =>
      `A silent, pre-federation cryo-tanker tumbled out of a dark dust lane near ${location}, its containment cells still faintly pressurized.`,
    choices: [
      {
        id: 'syphon-fuel',
        label: 'Weld Umbilical & Syphon Deuterium',
        description: 'Cut into unstable containment manifolds using ship Alloy and risk feedback burns to replenish fuel.',
        costSummary: '-12 Hull, -15 Alloy',
        rewardSummary: '+35 Fuel, +18 Dilithium',
        outcomeText: 'Engineering patched a volatile umbilical transfer, filling main tanks with +35 Fuel and raw Dilithium.',
        effects: {
          hull: -12,
          alloy: -15,
          fuel: 35,
          dilithium: 18
        }
      },
      {
        id: 'strip-cargo-bays',
        label: 'Strip Hull Plating & Cryo Cargo',
        description: 'Burn auxiliary thrusters to dismantle outer hull armor and cryo-samples without sparing salvage beacons.',
        costSummary: '-8 Fuel, -4 Morale',
        rewardSummary: '+45 Alloy, +20 Bio-Samples, -3 Paragon',
        outcomeText: 'Salvage drones stripped heavy hull plates and preserved specimens, though some officers disliked scuttling the wreck.',
        effects: {
          fuel: -8,
          morale: -4,
          alloy: 45,
          bioSamples: 20,
          paragon: -3
        }
      },
      {
        id: 'log-salvage-beacon',
        label: 'Transmit Automated Memorial Buoy',
        description: 'Broadcast standard distress coordinates to United Earth Command and continue cleanly.',
        costSummary: 'No resource cost',
        rewardSummary: '+4 Paragon, +15 Credits',
        outcomeText: 'Command logged the tanker registry for historical archives and credited the crew for maritime protocol.',
        effects: {
          paragon: 4,
          credits: 15
        }
      }
    ]
  },
  {
    templateId: 'bioluminescent-spore-nebula',
    title: 'Bioluminescent Spore Nebula',
    classification: 'Xeno-Organic Cloud',
    visualType: 'nebula',
    narrative: (location) =>
      `Near ${location}, the void blooms with kilometers-wide ribbons of luminous extremophile spores reactive to deflector harmonics.`,
    choices: [
      {
        id: 'purge-shields-collect',
        label: 'Drop Deflectors to Scoop Living Spores',
        description: 'Allow energized organic filaments to coat exterior collectors while micro-abrasions pit the hull.',
        costSummary: '-10 Hull, -6 Fuel',
        rewardSummary: '+35 Bio-Samples, +20 Data Disks, +5 Morale',
        outcomeText: 'Science labs overflowed with luminescent samples; the breathtaking spectacle energized the entire crew.',
        effects: {
          hull: -10,
          fuel: -6,
          bioSamples: 35,
          dataDisks: 20,
          morale: 5
        }
      },
      {
        id: 'synthesize-bio-methane',
        label: 'Crack Bio-Samples into Bio-Fuel',
        description: 'Catalyze banked expedition Bio-Samples inside the nebula plasma wake to produce refined fuel and slag alloy.',
        costSummary: '-18 Bio-Samples',
        rewardSummary: '+26 Fuel, +18 Alloy',
        outcomeText: 'Reaction chambers converted cryo-samples into clean deuterium fuel blends and condensed metallic residue.',
        effects: {
          bioSamples: -18,
          fuel: 26,
          alloy: 18
        }
      },
      {
        id: 'seal-vents-cruise',
        label: 'Polarize Hull & Glide Clear',
        description: 'Keep all exterior scoops sealed and admire the light show from the observation deck.',
        costSummary: 'No resource cost',
        rewardSummary: '+3 Morale',
        outcomeText: 'Crew gathered by the forward viewports as emerald filaments rippled harmlessly past the shields.',
        effects: {
          morale: 3
        }
      }
    ]
  },
  {
    templateId: 'magnetar-ore-horizon',
    title: 'Magnetar Ore Horizon',
    classification: 'High-Flux Stellar Eddy',
    visualType: 'magnetar',
    narrative: (location) =>
      `Gravitational shears off ${location} have spun super-dense metallic asteroids into a glowing electromagnetic ring.`,
    choices: [
      {
        id: 'magnetic-trawl',
        label: 'Deploy Heavy Tractor Trawl',
        description: 'Push shields and thrusters hard against magnetic shear to drag super-dense alloy slabs aboard.',
        costSummary: '-14 Hull, -8 Fuel',
        rewardSummary: '+65 Alloy, +25 Credits',
        outcomeText: 'Heavy ore barges hauled aboard +65 high-grade Alloy plates despite severe hull torque.',
        effects: {
          hull: -14,
          fuel: -8,
          alloy: 65,
          credits: 25
        }
      },
      {
        id: 'tectonic-telemetry',
        label: 'Run Extended Pulsar Telemetry',
        description: 'Hold station for an extra week calibrating deep-field sensors to extract dilithium dust and survey ciphers.',
        costSummary: '-4 Morale, +8 Expedition Days',
        rewardSummary: '+30 Data Disks, +18 Dilithium',
        outcomeText: 'Prolonged electromagnetic interference strained nerves, yet yielded rich Dilithium dust and sensor tables.',
        effects: {
          morale: -4,
          days: 8,
          dataDisks: 30,
          dilithium: 18
        }
      },
      {
        id: 'skim-outer-ring',
        label: 'Skim Safe Outer Ring',
        description: 'Grab loose micromineral fragments along the outer edge without risking shield stress.',
        costSummary: 'No resource cost',
        rewardSummary: '+8 Alloy',
        outcomeText: 'Navigators stayed clear of the magnetic shear and collected loose metallic dust.',
        effects: {
          alloy: 8
        }
      }
    ]
  },
  {
    templateId: 'wormhole-ghost-signal',
    title: 'Echoing Wormhole Ghost Signal',
    classification: 'Subspace Singularity',
    visualType: 'wormhole',
    narrative: (location) =>
      `A microscopic subspace aperture pulsed twice outside ${location}, echoing fragmented data streams from an unknown sector.`,
    choices: [
      {
        id: 'stabilize-singularity',
        label: 'Inject Dilithium to Extract Core',
        description: 'Spend banked Dilithium and thruster fuel to widen the aperture briefly and snare an exotic core.',
        costSummary: '-35 Dilithium, -8 Fuel',
        rewardSummary: '+2 Quantum Cores, +40 Credits, +6 Morale',
        outcomeText: 'A high-energy dilithium pulse held the throat open long enough to capture +2 Quantum Cores!',
        effects: {
          dilithium: -35,
          fuel: -8,
          quantumCores: 2,
          credits: 40,
          morale: 6
        }
      },
      {
        id: 'probe-telemetry-burst',
        label: 'Launch Alloy Probe & Decode Stream',
        description: 'Sacrifice hull Alloy to fabricate an armored probe and push crew shifts to decode the telemetry.',
        costSummary: '-12 Alloy, -5 Morale',
        rewardSummary: '+28 Data Disks, +16 Dilithium',
        outcomeText: 'The probe transmitted dense subspace cipher disks and located an ionized dilithium pocket before imploding.',
        effects: {
          alloy: -12,
          morale: -5,
          dataDisks: 28,
          dilithium: 16
        }
      },
      {
        id: 'passive-echo-log',
        label: 'Record Echoes & Maintain Vector',
        description: 'Archive the harmonic signature passively and keep fuel and materials untouched.',
        costSummary: 'No resource cost',
        rewardSummary: '+6 Data Disks',
        outcomeText: 'Comms logged two clean subspace echoes into the science database before the aperture vanished.',
        effects: {
          dataDisks: 6
        }
      }
    ]
  },
  {
    templateId: 'ancient-ark-fragment',
    title: 'Ancient Ark Relay Fragment',
    classification: 'Precursor Artifact',
    visualType: 'relic',
    narrative: (location) =>
      `Drifting in silent orbit beyond ${location} lies an intact crystalline hull segment etched with precursor engineering glyphs.`,
    choices: [
      {
        id: 'retrofit-deflectors',
        label: 'Trade Data Ciphers for Hull Retrofit',
        description: 'Feed encrypted star-charts from Data Disks to wake the relic fabricator and mend your ship hull.',
        costSummary: '-20 Data Disks, -10 Fuel',
        rewardSummary: '+28 Hull Repair, +30 Alloy',
        outcomeText: 'Precursor nanites bonded fresh Alloy armor across breached hull bulkheads.',
        effects: {
          dataDisks: -20,
          fuel: -10,
          hull: 28,
          alloy: 30
        }
      },
      {
        id: 'dismantle-relay-core',
        label: 'Strip Precursor Power Cell',
        description: 'Disassemble the monument for raw reactor fuel and high-value credits despite historical value.',
        costSummary: '-6 Morale, -4 Paragon',
        rewardSummary: '+25 Fuel, +22 Dilithium, +45 Credits',
        outcomeText: 'The dismantled cell refilled propellant tanks and yielded rare precursor isotopes.',
        effects: {
          morale: -6,
          paragon: -4,
          fuel: 25,
          dilithium: 22,
          credits: 45
        }
      },
      {
        id: 'preserve-monument',
        label: 'Leave Artifact Undisturbed',
        description: 'Perform a non-invasive cultural scan and honor precursor preservation protocols.',
        costSummary: 'No resource cost',
        rewardSummary: '+6 Paragon, +6 Morale',
        outcomeText: 'Science and diplomacy teams celebrated preserving an untouched piece of galactic history.',
        effects: {
          paragon: 6,
          morale: 6
        }
      }
    ]
  },
  {
    templateId: 'odyssey-siren-shoals',
    title: 'The Siren Chorus Shoals',
    classification: 'Harmonic Resonance Trap',
    visualType: 'sirens',
    narrative: (location) =>
      `Across ${location}, crystalline reef spires broadcast an irresistibly sweet subspace chorus—a haunting melody promising secret charts home to Sol while razor-sharp gravity shoals lurk beneath the song.`,
    choices: [
      {
        id: 'bind-captain-listen',
        label: 'Bind the Captain to the Mast & Decode the Song',
        description:
          'Lock helm overrides and restrain the command chair while recording the mesmerizing harmonic resonance across the reef edge.',
        costSummary: '-10 Hull, -5 Morale',
        rewardSummary: '+1 Quantum Core, +32 Data Disks',
        outcomeText:
          'Strapped tight against the haunting melody, the bridge captured razor-sharp star-ciphers and condensed a shimmering Quantum Core!',
        effects: {
          hull: -10,
          morale: -5,
          quantumCores: 1,
          dataDisks: 32
        }
      },
      {
        id: 'plug-ears-harvest',
        label: 'Seal Crew Comms & Harvest Shoal Crystals',
        description:
          'Mute all internal speakers so no hand hears the song, then skim outer mineral spires with tractor beams.',
        costSummary: '-8 Fuel',
        rewardSummary: '+34 Alloy, +16 Dilithium',
        outcomeText:
          'Working in eerie silence behind muted comms, tractor drones sheared rich Alloy and Dilithium from the outer reef.',
        effects: {
          fuel: -8,
          alloy: 34,
          dilithium: 16
        }
      },
      {
        id: 'mute-receivers',
        label: 'Power Down Arrays & Drift Past',
        description:
          'Silence subspace receivers completely and coast safely beyond the Siren chorus.',
        costSummary: 'No resource cost',
        rewardSummary: '+4 Morale',
        outcomeText:
          'With acoustic dampeners locked, the crew sailed serenely clear of the treacherous crystalline shoals.',
        effects: {
          morale: 4
        }
      }
    ]
  },
  {
    templateId: 'odyssey-lotus-sanctuary',
    title: 'Sanctuary of the Lotus-Spores',
    classification: 'Euphoric Bio-Cloud',
    visualType: 'lotus',
    narrative: (location) =>
      `Drifting outside ${location}, warm golden pollen spirals from an unmapped garden asteroid. Long-range scents lull stressed watch officers toward a tranquil trance that makes them forget their 5-year quest home.`,
    choices: [
      {
        id: 'force-recall-harvest',
        label: 'Sound Recall Klaxons & Extract Spore Pods',
        description:
          'Pull entranced survey teams back into sealed quarantine bays while harvesting nutrient-dense botanical pods.',
        costSummary: '-6 Morale',
        rewardSummary: '+36 Bio-Samples, +18 Food',
        outcomeText:
          'Determined bridge discipline snapped reluctant officers out of the sweet haze with overflowing medical & galley stores.',
        effects: {
          morale: -6,
          bioSamples: 36,
          food: 18
        }
      },
      {
        id: 'distill-lotus-vapor',
        label: 'Catalyze Cryo-Samples with Lotus Vapor',
        description:
          'Blend banked Bio-Samples into the golden pollen wake to synthesize high-yield propellant and trade isolates.',
        costSummary: '-14 Bio-Samples',
        rewardSummary: '+24 Fuel, +20 Credits',
        outcomeText:
          'Refineries condensed the luminous nectar into smooth deuterium fuel and prized botanical essences.',
        effects: {
          bioSamples: -14,
          fuel: 24,
          credits: 20
        }
      },
      {
        id: 'seal-airlocks',
        label: 'Lock Ventilation & Hold the Homeward Heading',
        description:
          'Keep every viewport and vent hermetically sealed so the crew never forgets the road back to Earth.',
        costSummary: 'No resource cost',
        rewardSummary: '+5 Paragon, +6 Morale',
        outcomeText:
          'A shared toast on the bridge reaffirmed the crew’s vow to bring every officer safely home to Sol.',
        effects: {
          paragon: 5,
          morale: 6
        }
      }
    ]
  },
  {
    templateId: 'odyssey-aeolus-windbag',
    title: "Aeolus's Contained Solar Gale",
    classification: 'Bottled Stellar Gust',
    visualType: 'rift',
    narrative: (location) =>
      `Orbiting ${location} tumbles a bronze-ribbed precursor stasis sphere humming with trapped solar winds—bound by delicate magnetic cords like the legendary storm-sack gifted by King Aeolus.`,
    choices: [
      {
        id: 'unleash-west-wind',
        label: 'Unbind the West Wind for Homeward Acceleration',
        description:
          'Direct the escaping stellar gale directly against Arkuma’s sails to vault weeks ahead on the 5-year clock.',
        costSummary: '-8 Alloy, -6 Hull',
        rewardSummary: '-42 Expedition Days, +18 Fuel, +4 Morale',
        outcomeText:
          'A thunderous golden tailwind hurled Arkuma across light-days in minutes, shaving weeks off the return deadline!',
        effects: {
          alloy: -8,
          hull: -6,
          days: -42,
          fuel: 18,
          morale: 4
        }
      },
      {
        id: 'siphon-gale-plasma',
        label: 'Tap the Wind-Sphere into Reactor Tanks',
        description:
          'Bleed the bottled solar storm gradually into deuterium collectors and crystal capacitors.',
        costSummary: '-5 Morale',
        rewardSummary: '+30 Fuel, +18 Dilithium',
        outcomeText:
          'Exhausted engineers bled the howling sphere safely dry, topping off tanks and crystallizing Dilithium.',
        effects: {
          morale: -5,
          fuel: 30,
          dilithium: 18
        }
      },
      {
        id: 'stow-sphere-telemetry',
        label: 'Chart Containment Seals & Leave Unopened',
        description:
          'Respect the ancient magnetic cords and record clean precursor field readings without tampering.',
        costSummary: 'No resource cost',
        rewardSummary: '+12 Data Disks, +3 Paragon',
        outcomeText:
          'Wise restraint preserved the volatile artifact and yielded clean harmonic telemetry for Earth Command.',
        effects: {
          dataDisks: 12,
          paragon: 3
        }
      }
    ]
  }
];

export function generateSpaceAnomalyEvent(
  location: string,
  dayEncountered: number
): ActiveSpaceAnomaly {
  const tpl =
    SPACE_ANOMALY_TEMPLATES[Math.floor(Math.random() * SPACE_ANOMALY_TEMPLATES.length)];
  return {
    id: `anom-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    templateId: tpl.templateId,
    title: tpl.title,
    classification: tpl.classification,
    visualType: tpl.visualType,
    location,
    dayEncountered,
    narrative: tpl.narrative(location),
    choices: tpl.choices.map(c => ({ ...c, effects: { ...c.effects } }))
  };
}

export function getAnomalyChoiceBlockReason(
  state: GameState,
  choice: SpaceAnomalyChoice
): string | null {
  const e = choice.effects;
  if ((e.fuel || 0) < 0 && state.ship.fuelCurrent + (e.fuel || 0) <= 1) {
    return `Requires > ${Math.abs(e.fuel || 0)} Fuel to stay operational`;
  }
  if ((e.hull || 0) < 0 && state.ship.hullCurrent + (e.hull || 0) <= 1) {
    return `Requires > ${Math.abs(e.hull || 0)} Hull to prevent breach`;
  }
  if ((e.alloy || 0) < 0 && state.earthInventory.alloy < Math.abs(e.alloy || 0)) {
    return `Need ${Math.abs(e.alloy || 0)} Alloy`;
  }
  if ((e.dilithium || 0) < 0 && state.earthInventory.dilithium < Math.abs(e.dilithium || 0)) {
    return `Need ${Math.abs(e.dilithium || 0)} Dilithium`;
  }
  if ((e.bioSamples || 0) < 0 && state.earthInventory.bioSamples < Math.abs(e.bioSamples || 0)) {
    return `Need ${Math.abs(e.bioSamples || 0)} Bio-Samples`;
  }
  if ((e.dataDisks || 0) < 0 && state.earthInventory.dataDisks < Math.abs(e.dataDisks || 0)) {
    return `Need ${Math.abs(e.dataDisks || 0)} Data Disks`;
  }
  if ((e.quantumCores || 0) < 0 && state.earthInventory.quantumCores < Math.abs(e.quantumCores || 0)) {
    return `Need ${Math.abs(e.quantumCores || 0)} Quantum Cores`;
  }
  if ((e.days || 0) > 0 && state.currentDay + (e.days || 0) >= state.maxJourneyDays) {
    return 'Would exceed 5-Year Mandate limit';
  }
  return null;
}
