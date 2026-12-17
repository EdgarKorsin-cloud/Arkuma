import {
  ActiveShipboardCrewEvent,
  CrewMember,
  GameState,
  ShipboardEventChoice,
  ShipboardEventKind
} from '../types/game';
import { INITIAL_FOOD_RATIONS } from '../utils/morale';

interface ShipboardTemplateContext {
  a: CrewMember;
  b: CrewMember;
  shipName: string;
}

interface ShipboardCrewEventTemplate {
  templateId: string;
  kind: ShipboardEventKind;
  title: string;
  locationDeck: string;
  narrative: (ctx: ShipboardTemplateContext) => string;
  dialogueA: (ctx: ShipboardTemplateContext) => string;
  dialogueB: (ctx: ShipboardTemplateContext) => string;
  choices: (ctx: ShipboardTemplateContext) => ShipboardEventChoice[];
}

export const SHIPBOARD_TAB_ENTRY_CHANCE = 0.65;
export const SHIPBOARD_ACTION_EVENT_CHANCE = 0.35;
export const SHIPBOARD_WATCH_TICK_CHANCE = 0.4;

const first = (m: CrewMember) => m.name.split(' ')[0];

const SHIPBOARD_CREW_EVENT_TEMPLATES: ShipboardCrewEventTemplate[] = [
  // ======================== INTERPERSONAL CONFLICTS ========================
  {
    templateId: 'galley-espresso-feud',
    kind: 'conflict',
    title: 'Galley Thermostat & Espresso Ration Feud',
    locationDeck: 'Deck 4 · Mess Hall & Galley',
    narrative: ({ a, b, shipName }) =>
      `Night-watch tensions boiled over in ${shipName}'s galley when ${a.name} reprogrammed the espresso synthesizer for double-strength dark roast while ${b.name} had already locked the dispenser to calm herbal tea for post-shift recovery.`,
    dialogueA: () =>
      '"If we are charting dark sectors at zero-two-hundred, the crew needs jet fuel in a mug, not boiled leaves!"',
    dialogueB: ({ a }) =>
      `"${first(a)}'s 'jet fuel' melted two mug gaskets yesterday. People cannot sleep with reactor-grade caffeine humming in their ribs!"`,
    choices: ({ a, b }) => [
      {
        id: 'split-presets',
        label: 'Program Dual Shift Presets on the Synthesizer',
        tone: 'diplomatic',
        description: 'Establish separate day-watch and night-watch brew profiles plus a shared climate band.',
        outcomeSummary: '+6 Morale · -6 Stress · +2 Paragon · +12 Crew XP',
        resolutionText: `${first(a)} and ${first(b)} calibrated the dual-tap manifold together, turning a petty galley standoff into smoother shift handovers.`,
        effects: {
          morale: 6,
          stress: -6,
          paragon: 2,
          xpTarget: 'both',
          xpAmount: 12
        }
      },
      {
        id: 'issue-rations-peace',
        label: 'Host an Impromptu Midnight Pancake Truce',
        tone: 'empathetic',
        description: 'Break out extra galley rations and ask both officers to swap favorite Earth recipes.',
        outcomeSummary: '-4 Food · +10 Morale · -9 Stress · Clears Fatigue',
        resolutionText: `Warm griddle cakes quickly defused the glare between ${first(a)} and ${first(b)}; both walked off-shift laughing.`,
        effects: {
          food: -4,
          morale: 10,
          stress: -9,
          clearFatigue: 'both'
        }
      },
      {
        id: 'enforce-watch-order',
        label: 'Enforce Strict Galley Protocol by Rank',
        tone: 'firm',
        description: 'Order both officers back to stations and lock synthesizer presets to Admiralty standard.',
        outcomeSummary: '-3 Morale · +3 Stress · +15 Data Disks · +18 Crew XP',
        resolutionText: `The mess hall went pin-drop quiet. ${first(a)} and ${first(b)} returned to consoles promptly, channeling their remaining grit into telemetry logs.`,
        effects: {
          morale: -3,
          stress: 3,
          dataDisks: 15,
          xpTarget: 'both',
          xpAmount: 18,
          paragon: -2
        }
      }
    ]
  },
  {
    templateId: 'reactor-tolerance-clash',
    kind: 'conflict',
    title: 'Reactor Margin & Thruster Timing Dispute',
    locationDeck: 'Deck 6 · Main Engineering Bay',
    narrative: ({ a, b }) =>
      `A sharp argument echoed across the warp catwalk as ${a.name} pushed to run the plasma coils hotter for faster jump readiness, while ${b.name} slammed the manual safety interlock down mid-diagnostic.`,
    dialogueA: ({ b }) =>
      `"We lose half a day every jump because ${first(b)} treats amber warnings like hull breaches!"`,
    dialogueB: ({ a }) =>
      `"And ${first(a)} treats containment cracks like minor paint scratches. One bad surge cooks this entire deck!"`,
    choices: ({ a, b }) => [
      {
        id: 'joint-bench-test',
        label: 'Run a Joint Containment Benchmark Together',
        tone: 'diplomatic',
        description: 'Have both officers co-sign a calibrated ceiling using spare Alloy shielding.',
        outcomeSummary: '-8 Alloy · +5 Morale · -4 Stress · +2 Engineering (Both)',
        resolutionText: `${first(a)} respected ${first(b)}'s safety margins once the test graph held steady, earning mutual technical respect.`,
        effects: {
          alloy: -8,
          morale: 5,
          stress: -4,
          statBoost: { target: 'both', skill: 'engineering', amount: 2 },
          xpTarget: 'both',
          xpAmount: 15
        }
      },
      {
        id: 'back-caution',
        label: 'Uphold Safety Interlocks & Schedule Off-Duty Rest',
        tone: 'empathetic',
        description: 'Validate the safety stop and rotate exhausted hands off the catwalk.',
        outcomeSummary: '+7 Morale · -8 Stress · +3 Paragon · Clears Fatigue',
        resolutionText: `${first(b)} exhaled in relief while ${first(a)} admitted the late watch had frayed everyone's patience.`,
        effects: {
          morale: 7,
          stress: -8,
          paragon: 3,
          clearFatigue: 'both'
        }
      },
      {
        id: 'push-overdrive',
        label: 'Authorize the Hot-Coil Burn Profile',
        tone: 'firm',
        description: 'Back aggressive engine output to shave travel strain at the cost of deck heat.',
        outcomeSummary: '+6 Fuel · -4 Hull · +4 Stress · +20 Crew XP',
        resolutionText: `The coils hummed fiercely as ${first(a)} reclaimed lost fuel efficiency, leaving ${first(b)} grumbling over scorched conduit paint.`,
        effects: {
          fuel: 6,
          hull: -4,
          stress: 4,
          xpTarget: 'both',
          xpAmount: 20,
          paragon: -2
        }
      }
    ]
  },
  {
    templateId: 'bridge-watch-protocol',
    kind: 'conflict',
    title: 'Bridge Sensor Sweep vs. Quiet Running Standoff',
    locationDeck: 'Main Command Bridge',
    narrative: ({ a, b }) =>
      `Mid-watch on the bridge stalled into stony silence when ${a.name} insisted on active wide-band transponder pings while ${b.name} cut emissions to bare hull-noise to avoid drawing corsairs.`,
    dialogueA: () =>
      '"Flying blind across uncharted hyperlanes is how ships miss distress beacons and smash into dark reefs!"',
    dialogueB: () =>
      '"Broadcasting like a carnival lighthouse announces our cargo hold to every raider within three sectors!"',
    choices: ({ a, b }) => [
      {
        id: 'staggered-pulse',
        label: 'Adopt Staggered Directional Micro-Pings',
        tone: 'diplomatic',
        description: 'Combine directional sensor sweeps with burst encryption to satisfy both watch styles.',
        outcomeSummary: '+5 Morale · -4 Stress · +12 Data Disks · +2 Science (Both)',
        resolutionText: `${first(a)} and ${first(b)} sketched the interleaved sweep pattern right onto the helm glass, sharpening bridge teamwork.`,
        effects: {
          morale: 5,
          stress: -4,
          dataDisks: 12,
          statBoost: { target: 'both', skill: 'science', amount: 2 },
          xpTarget: 'both',
          xpAmount: 14
        }
      },
      {
        id: 'mediated-debrief',
        label: 'Hold a Five-Minute Bridge Empathy Debrief',
        tone: 'empathetic',
        description: 'Acknowledge the shared fear of losing shipmates and reset watch trust.',
        outcomeSummary: '+8 Morale · -7 Stress · +3 Paragon',
        resolutionText: `Both officers lowered their shoulders, realizing they were fighting over different ways to keep the same crew alive.`,
        effects: {
          morale: 8,
          stress: -7,
          paragon: 3
        }
      },
      {
        id: 'stealth-lock',
        label: 'Order Tactical Dark-Hull Running Condition',
        tone: 'firm',
        description: 'Mandate passive sensors only and drill security readiness across decks.',
        outcomeSummary: '-2 Morale · +2 Security (Both) · +16 Crew XP',
        resolutionText: `The bridge dimmed to amber alert lighting as ${first(b)}'s stealth doctrine took over; ${first(a)} logged the objection dutifully.`,
        effects: {
          morale: -2,
          statBoost: { target: 'both', skill: 'security', amount: 2 },
          xpTarget: 'both',
          xpAmount: 16
        }
      }
    ]
  },
  {
    templateId: 'lab-quarantine-turf',
    kind: 'conflict',
    title: 'Cryo-Lab Locker & Boot Sanitation Clash',
    locationDeck: 'Deck 2 · Science & Triage Wing',
    narrative: ({ a, b }) =>
      `Voices carried into the corridor outside Deck 2 after ${a.name} tracked asteroid dust past the sterile yellow line where ${b.name} had just sealed delicate planetary bio-cultures.`,
    dialogueA: () =>
      '"I had thirty seconds to haul a live power junction through before cargo pressure dropped—take it up with gravity!"',
    dialogueB: ({ a }) =>
      `"And I spent four hours scrubbing ${first(a)}'s silicate grit out of an irreplaceable sterile tray!"`,
    choices: ({ a, b }) => [
      {
        id: 'swap-duties-briefly',
        label: 'Pair Them on a Joint Decontamination Walkthrough',
        tone: 'playful',
        description: 'Have them trade lab and tool-belt duties for one light watch so each sees the bottleneck.',
        outcomeSummary: '+7 Morale · -6 Stress · +2 Medicine (Crew B) · +15 XP',
        resolutionText: `Watching ${first(a)} carefully balance petri slides while ${first(b)} wrestled a plasma coupler ended the argument in genuine laughter.`,
        effects: {
          morale: 7,
          stress: -6,
          statBoost: { target: 'b', skill: 'medicine', amount: 2 },
          xpTarget: 'both',
          xpAmount: 15
        }
      },
      {
        id: 'fabricate-airlock-mat',
        label: 'Allocate Alloy for an Electrostatic Airlock Vestibule',
        tone: 'diplomatic',
        description: 'Fabricate a clean-seal drop zone so repair crews never cross sterile lab tiles.',
        outcomeSummary: '-6 Alloy · +6 Morale · -5 Stress · +2 Paragon',
        resolutionText: `With a dedicated boot-scrubbing vestibule bolted down, both departments shook hands over a spotless bulkhead.`,
        effects: {
          alloy: -6,
          morale: 6,
          stress: -5,
          paragon: 2
        }
      },
      {
        id: 'reprimand-sloppiness',
        label: 'Assign Extra Scrub-Watch Cleaning Rotation',
        tone: 'firm',
        description: 'Enforce decontamination fines and strict corridor discipline.',
        outcomeSummary: '-3 Morale · +10 Credits · +12 Crew XP',
        resolutionText: `The corridor floor gleamed by dawn, though ${first(a)} muttered through every swab stroke.`,
        effects: {
          morale: -3,
          credits: 10,
          xpTarget: 'both',
          xpAmount: 12,
          paragon: -1
        }
      }
    ]
  },
  {
    templateId: 'missing-wrench-standoff',
    kind: 'conflict',
    title: 'Missing Torque-Spanner & Locker Raid',
    locationDeck: 'Cargo Bay 2 · Tool Crib',
    narrative: ({ a, b }) =>
      `${a.name} confronted ${b.name} beside an open bulkhead panel over a custom-weighted zero-G torque spanner that vanished from Locker 7 hours before inspection.`,
    dialogueA: () =>
      '"That spanner is balanced to my grip! Nobody walks off with personal deck gear without signing the slate!"',
    dialogueB: () =>
      '"A coolant seam was hissing behind Deck 5! I grabbed the nearest iron bar before your locker even crossed my mind!"',
    choices: ({ a, b }) => [
      {
        id: 'engrave-shared-kit',
        label: 'Bless an Emergency Shared-Tool Covenant',
        tone: 'diplomatic',
        description: 'Thank the fast patch, return the spanner, and fund a duplicate spare kit.',
        outcomeSummary: '-8 Credits · +7 Morale · -5 Stress · +3 Hull',
        resolutionText: `${first(a)} polished the spanner and admitted the coolant save mattered more, while ${first(b)} picked up the duplicate spare tab.`,
        effects: {
          credits: -8,
          morale: 7,
          stress: -5,
          hull: 3,
          paragon: 2
        }
      },
      {
        id: 'commend-quick-save',
        label: 'Praise the Quick Patch & Calm Tempers in Mess',
        tone: 'empathetic',
        description: 'Remind both officers that shared urgency saved hull integrity.',
        outcomeSummary: '+6 Morale · -6 Stress · +14 Crew XP',
        resolutionText: `A quiet nod from the captain cooled the locker bay, turning bruised pride into relief.`,
        effects: {
          morale: 6,
          stress: -6,
          xpTarget: 'both',
          xpAmount: 14
        }
      },
      {
        id: 'log-quartermaster-audit',
        label: 'Mandate Formal Quartermaster Sign-Out Audits',
        tone: 'firm',
        description: 'Lock every tool locker behind dual badge swipes.',
        outcomeSummary: '-2 Morale · +3 Stress · +10 Alloy Salvaged',
        resolutionText: `Inventory counts balanced to the bolt—even if both officers stayed icy for the rest of the watch.`,
        effects: {
          morale: -2,
          stress: 3,
          alloy: 10
        }
      }
    ]
  },

  // ======================== BONDING MOMENTS ========================
  {
    templateId: 'jazz-vinyl-jam',
    kind: 'bonding',
    title: 'Zero-G 1950s Jazz & Harmonica Jam',
    locationDeck: 'Deck 3 · Forward Observation Lounge',
    narrative: ({ a, b, shipName }) =>
      `Off-duty crew gathered outside the observation dome where ${a.name} and ${b.name} had rigged a scratched Earth jazz reel through magnetic speakers and started trading live harmonica riffs.`,
    dialogueA: ({ b }) =>
      `"Wait till you hear ${first(b)} nail this brass bridge in half-gravity—the whole deck is tapping boots!"`,
    dialogueB: ({ a }) =>
      `"${first(a)} only dragged me out here to tune the amp, Captain—now half the night shift wants an encore!"`,
    choices: ({ a, b }) => [
      {
        id: 'fund-shipwide-social',
        label: 'Declare a Deck-Wide Rec Hour with Mess Snacks',
        tone: 'playful',
        description: 'Break out extra rations and turn their jam into an uplifting crew tradition.',
        outcomeSummary: '-3 Food · +11 Morale · -10 Stress · Clears Fatigue',
        resolutionText: `Laughter and warm brass melodies echoed down every corridor, lifting fatigue from ${first(a)}, ${first(b)}, and half the shift.`,
        effects: {
          food: -3,
          morale: 11,
          stress: -10,
          clearFatigue: 'both',
          paragon: 2
        }
      },
      {
        id: 'join-quietly',
        label: 'Sit In & Share Stories of Home with Both Officers',
        tone: 'empathetic',
        description: 'Drop captain formality for twenty minutes and nurture their morale leadership.',
        outcomeSummary: '+8 Morale · -7 Stress · +2 Diplomacy (Both) · +14 XP',
        resolutionText: `Seeing their captain listen in without rank barriers forged an unshakable bond across ${first(a)} and ${first(b)}'s squads.`,
        effects: {
          morale: 8,
          stress: -7,
          statBoost: { target: 'both', skill: 'diplomacy', amount: 2 },
          xpTarget: 'both',
          xpAmount: 14,
          paragon: 3
        }
      },
      {
        id: 'record-diplomatic-gift',
        label: 'Archive the Recording for Cultural First-Contact Packs',
        tone: 'diplomatic',
        description: 'Save their acoustic session onto Earth telemetry disks for alien envoy exchanges.',
        outcomeSummary: '+6 Morale · +16 Data Disks · +12 Crew XP',
        resolutionText: `${first(a)} and ${first(b)} beamed with pride polishing a genuine human cultural dispatch for future diplomacy.`,
        effects: {
          morale: 6,
          dataDisks: 16,
          xpTarget: 'both',
          xpAmount: 12
        }
      }
    ]
  },
  {
    templateId: 'star-chart-chess-rivalry',
    kind: 'bonding',
    title: 'Three-Tier Star-Chart Chess Rematch',
    locationDeck: 'Officers Wardroom · Aft Alcove',
    narrative: ({ a, b }) =>
      `A holographic three-tier chess board sat glowing between ${a.name} and ${b.name}, surrounded by sketched orbital flank vectors from six straight deadlocked rematches.`,
    dialogueA: () =>
      '"Sacrificing my left flank cruiser only works if someone is stubborn enough to chase the decoy—which you almost were!"',
    dialogueB: () =>
      '"Almost doesn’t clear the board, partner. Watch what happens when we invert the Z-axis patrol ring!"',
    choices: ({ a, b }) => [
      {
        id: 'turn-into-wargame',
        label: 'Convert Their Endgame into a Bridge Tactical Drill',
        tone: 'diplomatic',
        description: 'Let them test their flanking theory in fleet simulations.',
        outcomeSummary: '+6 Morale · +2 Security (Both) · +20 Crew XP',
        resolutionText: `${first(a)} and ${first(b)}'s playful rivalry evolved into the sharpest ambush-counter playbook aboard ship.`,
        effects: {
          morale: 6,
          statBoost: { target: 'both', skill: 'security', amount: 2 },
          xpTarget: 'both',
          xpAmount: 20
        }
      },
      {
        id: 'friendly-credit-purse',
        label: 'Sponsor a Small Friendly Winner-Buys-Coffee Purse',
        tone: 'playful',
        description: 'Put up a modest ship morale prize on condition the winner treats the watch.',
        outcomeSummary: '-5 Credits · +9 Morale · -8 Stress · Clears Fatigue',
        resolutionText: `A thrilling draw saw both officers split the coffee tab and head to bunks energized.`,
        effects: {
          credits: -5,
          morale: 9,
          stress: -8,
          clearFatigue: 'both'
        }
      },
      {
        id: 'commend-composure',
        label: 'Compliment Their Calm Camaraderie Under Pressure',
        tone: 'empathetic',
        description: 'Note how steady camaraderie anchors junior crew during long starlight crossings.',
        outcomeSummary: '+7 Morale · -6 Stress · +2 Paragon',
        resolutionText: `Quiet pride settled between ${first(a)} and ${first(b)}, steadying morale across the wardroom.`,
        effects: {
          morale: 7,
          stress: -6,
          paragon: 2
        }
      }
    ]
  },
  {
    templateId: 'cupola-stargazing-pact',
    kind: 'bonding',
    title: 'Midnight Stargazing Over Ration Biscuits',
    locationDeck: 'Upper Cupola Observation Dome',
    narrative: ({ a, b }) =>
      `High above the silent hull plating, ${a.name} and ${b.name} sat shoulder-to-shoulder beneath swirling nebula light, trading childhood constellation stories over emergency biscuit packs.`,
    dialogueA: () =>
      '"Funny how every star looks colder on long-range sensors, yet up here behind real glass it still feels like magic."',
    dialogueB: () =>
      '"Whatever waits across the next hyperlane, I’m glad you’re on the same hull manifest as me."',
    choices: ({ a, b }) => [
      {
        id: 'gift-warm-rations',
        label: 'Send Up Fresh Galley Cocoa & Grant Late Reveille',
        tone: 'empathetic',
        description: 'Let both officers enjoy an unhurried recovery hour under the stars.',
        outcomeSummary: '-2 Food · +10 Morale · -10 Stress · Clears Fatigue',
        resolutionText: `${first(a)} and ${first(b)} toasted the captain with steaming cocoa mugs, returning to duty clear-eyed and devoted.`,
        effects: {
          food: -2,
          morale: 10,
          stress: -10,
          clearFatigue: 'both',
          paragon: 3
        }
      },
      {
        id: 'sketch-constellations',
        label: 'Have Them Log New Horizon Sightlines for the Codex',
        tone: 'diplomatic',
        description: 'Pair scenic quietude with gentle astrometric horizon checks.',
        outcomeSummary: '+6 Morale · -4 Stress · +14 Data Disks · +14 XP',
        resolutionText: `Their hand-annotated sightlines enriched the ship's deep-space almanac without breaking the spell.`,
        effects: {
          morale: 6,
          stress: -4,
          dataDisks: 14,
          xpTarget: 'both',
          xpAmount: 14
        }
      },
      {
        id: 'patrol-promise',
        label: 'Invite Them to Mentor Rookie Watch Shifts Together',
        tone: 'playful',
        description: 'Channel their easy rapport into welcoming stressed specialists.',
        outcomeSummary: '+8 Morale · -7 Stress · +2 Diplomacy (Crew A)',
        resolutionText: `Word spread fast that ${first(a)} and ${first(b)} were hosting open dome chats, visibly calming tense watches.`,
        effects: {
          morale: 8,
          stress: -7,
          statBoost: { target: 'a', skill: 'diplomacy', amount: 2 }
        }
      }
    ]
  },
  {
    templateId: 'dockyard-heritage-memory',
    kind: 'bonding',
    title: 'Shared Orbital Heritage Discovery',
    locationDeck: 'Deck 5 · Crew Quarters Atrium',
    narrative: ({ a, b }) =>
      `While swapping weathered family patches in the corridor, ${a.name} and ${b.name} realized both of their parents helped weld gantry rings at the same orbital yard twenty years ago.`,
    dialogueA: () =>
      '"Wait—my father swore nobody else survived the Sector 9 cold-weld strike! Your mother pulled half his squad out!"',
    dialogueB: () =>
      '"Small galaxy, shipmate. Looks like our families have been watching each other’s backs longer than we knew."',
    choices: ({ a, b }) => [
      {
        id: 'heritage-toast',
        label: 'Dedicate a Plaque in the Mess Hall & Share a Toast',
        tone: 'empathetic',
        description: 'Honor the shared yard history in front of the entire ship complement.',
        outcomeSummary: '+11 Morale · -8 Stress · +3 Paragon · +12 XP',
        resolutionText: `Officers clinked tin cups across the mess as ${first(a)} and ${first(b)} pinned both yard patches side by side.`,
        effects: {
          morale: 11,
          stress: -8,
          paragon: 3,
          xpTarget: 'both',
          xpAmount: 12
        }
      },
      {
        id: 'gantry-maintenance-trick',
        label: 'Ask Them to Share Old Dockyard Seam-Sealing Tricks',
        tone: 'diplomatic',
        description: 'Put their generational shipwright know-how to work reinforcing bulkheads.',
        outcomeSummary: '+6 Morale · +6 Hull Integrity · +2 Engineering (Crew B)',
        resolutionText: `Using an old orbital dockyard bracing trick, ${first(a)} and ${first(b)} tightened bulkhead seams cleanly.`,
        effects: {
          morale: 6,
          hull: 6,
          statBoost: { target: 'b', skill: 'engineering', amount: 2 }
        }
      },
      {
        id: 'offduty-rest',
        label: 'Grant Both Shipmates Joined Shore-Leave Recreation',
        tone: 'playful',
        description: 'Give them uninterrupted off-duty hours to trade family albums and rest.',
        outcomeSummary: '+8 Morale · -9 Stress · Clears Fatigue',
        resolutionText: `Reconnecting over family memories lifted weeks of accumulated void fatigue off both officers.`,
        effects: {
          morale: 8,
          stress: -9,
          clearFatigue: 'both'
        }
      }
    ]
  },
  {
    templateId: 'offhours-tricorder-hack',
    kind: 'bonding',
    title: 'Cross-Department Sensor Workshop Spark',
    locationDeck: 'Deck 2 · Auxiliary Electronics Bench',
    narrative: ({ a, b }) =>
      `Curious sparks and proud chuckles drew your attention to Deck 2, where ${a.name} and ${b.name} had spent their break braiding salvaged copper relays into a pocket bio-scanner prototype.`,
    dialogueA: ({ b }) =>
      `"Turns out ${first(b)}'s field instincts solved a wave-filter problem our lab manual couldn't crack in six months!"`,
    dialogueB: () =>
      '"Hey, I just bridged two spare clips with foil—you’re the one who got it singing in harmonic range!"',
    choices: ({ a, b }) => [
      {
        id: 'fund-prototype',
        label: 'Greenlight Spare Credits to Finish the Prototype',
        tone: 'diplomatic',
        description: 'Sponsor their cross-department invention for away-team deployment.',
        outcomeSummary: '-10 Credits · +7 Morale · +2 Science (Crew A) · +20 XP',
        resolutionText: `${first(a)} and ${first(b)} high-fived over soldering fumes as the sleek pocket rig locked onto micro-traces instantly.`,
        effects: {
          credits: -10,
          morale: 7,
          statBoost: { target: 'a', skill: 'science', amount: 2 },
          xpTarget: 'both',
          xpAmount: 20
        }
      },
      {
        id: 'celebrate-teamwork',
        label: 'Spotlight Their Partnership at Daily Bridge Muster',
        tone: 'empathetic',
        description: 'Praise cross-discipline friendship so other departments collaborate more openly.',
        outcomeSummary: '+9 Morale · -7 Stress · +2 Paragon',
        resolutionText: `Morale soared across both science and deck teams once they saw curiosity rewarded over rigid silos.`,
        effects: {
          morale: 9,
          stress: -7,
          paragon: 2
        }
      },
      {
        id: 'salvage-patent-notes',
        label: 'Compile Their Schematics into Telemetry Data Disks',
        tone: 'playful',
        description: 'Log every quirky sketch into United Earth archives for fleet credit.',
        outcomeSummary: '+5 Morale · +18 Data Disks · +10 Credits',
        resolutionText: `Admiralty archives logged their midnight doodle schematic with an immediate engineering stipend.`,
        effects: {
          morale: 5,
          dataDisks: 18,
          credits: 10
        }
      }
    ]
  }
];

export function pickLivingCrewPair(crew: CrewMember[]): [CrewMember, CrewMember] | null {
  const living = crew.filter(c => !c.isDead);
  if (living.length < 2) return null;

  const firstIdx = Math.floor(Math.random() * living.length);
  const firstMember = living[firstIdx];
  const remaining = living.filter((_, idx) => idx !== firstIdx);
  const secondMember = remaining[Math.floor(Math.random() * remaining.length)];

  return [firstMember, secondMember];
}

export function generateShipboardCrewEvent(params: {
  crew: CrewMember[];
  shipName: string;
  day: number;
  stress?: number;
  morale?: number;
  preferredKind?: ShipboardEventKind;
}): ActiveShipboardCrewEvent | null {
  const pair = pickLivingCrewPair(params.crew);
  if (!pair) return null;

  const [a, b] = pair;
  const ctx: ShipboardTemplateContext = {
    a,
    b,
    shipName: params.shipName || 'USS Arkuma'
  };

  // Bias slightly toward conflict when ship stress is elevated or morale is strained,
  // and slightly toward bonding when crew morale is steady/high, while keeping both surprising.
  const stressVal = params.stress ?? 10;
  const moraleVal = params.morale ?? 88;
  let targetKind: ShipboardEventKind;
  if (params.preferredKind) {
    targetKind = params.preferredKind;
  } else {
    const conflictWeight =
      stressVal >= 55 || moraleVal < 55 ? 0.65 : stressVal >= 30 ? 0.5 : 0.42;
    targetKind = Math.random() < conflictWeight ? 'conflict' : 'bonding';
  }

  const pool = SHIPBOARD_CREW_EVENT_TEMPLATES.filter(t => t.kind === targetKind);
  const tpl = pool[Math.floor(Math.random() * pool.length)] || SHIPBOARD_CREW_EVENT_TEMPLATES[0];

  return {
    id: `ship-event-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    templateId: tpl.templateId,
    kind: tpl.kind,
    title: tpl.title,
    locationDeck: tpl.locationDeck,
    day: params.day,
    crewAId: a.id,
    crewBId: b.id,
    crewAName: a.name,
    crewBName: b.name,
    crewARole: a.role,
    crewBRole: b.role,
    narrative: tpl.narrative(ctx),
    dialogueA: tpl.dialogueA(ctx),
    dialogueB: tpl.dialogueB(ctx),
    choices: tpl.choices(ctx)
  };
}

export function getShipboardChoiceBlockReason(
  state: GameState,
  choice: ShipboardEventChoice
): string | null {
  const e = choice.effects;
  if (e.alloy && e.alloy < 0 && state.earthInventory.alloy < Math.abs(e.alloy)) {
    return `Requires ${Math.abs(e.alloy)} Alloy`;
  }
  if (e.credits && e.credits < 0 && state.earthInventory.credits < Math.abs(e.credits)) {
    return `Requires ${Math.abs(e.credits)} Credits`;
  }
  const food = state.earthInventory.food ?? INITIAL_FOOD_RATIONS;
  if (e.food && e.food < 0 && food < Math.abs(e.food)) {
    return `Requires ${Math.abs(e.food)} Food Rations`;
  }
  return null;
}

