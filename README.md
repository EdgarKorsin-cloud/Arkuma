# Arkuma — Space Mission Strategy Odyssey

> A multi-platform space mission strategy and exploration game featuring galaxy navigation, ship and crew management, tactical combat, dynamic space events, and multi-style visual themes.

[![Repository](https://img.shields.io/badge/GitHub-EdgarKorsin--cloud%2FArkuma-blue)](https://github.com/EdgarKorsin-cloud/Arkuma)
<!-- Optional: Add badges for License, Live Demo, or Release version -->

---

## Overview

**Arkuma** is a space exploration and mission strategy experience built with TypeScript and React, structured to support web, Progressive Web App (PWA), desktop (Electron), and mobile (Capacitor) targets. Players command a ship and crew across sectors/quadrants and hyperlanes, managing resources, morale, ship upgrades, anomalies, crew/civilization events, and tactical encounters from launch to journey completion.

> *Note for reviewers:* This repository was exported from Google AI Studio and organized for multi-target deployment across web, PWA, desktop, and mobile environments.

---

## Key Features & Gameplay Systems

* **Galaxy & Route Navigation:** Explore sectors/quadrants and hyperlanes via `GalaxyMap.tsx`, `hyperlanes.ts`, and `quadrants.ts`, supported by `fuel.ts` and `ResourceMonitor.tsx`.
* **Ship & Crew Management:** Select and customize ships and crews (`ShipSelection.tsx`, `CrewSelection.tsx`, `CrewRoster.tsx`, `ShipStatus.tsx`, `ShipUpgrades.tsx`, `shipUpgrades.ts`, `crewTraits.ts`, `mia.ts`, `morale.ts`, and `ranks.ts` / `NavyRankBadge.tsx`).
* **Missions, Encounters & Tactical Combat:** Run missions (`MissionRunner.tsx`) and resolve tactical encounters (`TacticalCombatOverlay.tsx`, `tacticalCombat.ts`) alongside dynamic narratives and hazards (`DangerousEventModal.tsx`, `SpaceAnomalyModal.tsx`, `ShipboardCrewEventModal.tsx`, `CivilizationEventToast.tsx`, and their corresponding `src/data/*` modules).
* **Command, Lore & Journey Tracking:** Interact with Earth Command (`EarthCommandModal.tsx`), track progress in `JournalModal.tsx`, `EventLog.tsx`, and `CodexModal.tsx`, and review outcomes on `EndJourneyScreen.tsx`.
* **Art Styles & Audio:** Includes curated artwork sets (`lowerdecks`, `fusion`, and `retro` assets plus `LowerDecksArt.tsx`) alongside sound effects, ambient audio, and soundtrack controls (`sound.ts`, `ambientAudio.ts`, `SoundtrackControl.tsx`).
* **Multi-Platform Targets:** Configured for web/PWA (`public/manifest.webmanifest`, `public/sw.js`), desktop (`electron/` and `electron-builder.yml`), and mobile (`capacitor.config.ts`), coordinated via `src/utils/platform.ts`.

---

## Tech Stack & Project Structure

* **Frontend & State:** React, TypeScript (`tsconfig.json`), Vite (`vite.config.ts`), CSS (`src/index.css`), and centralized state in `src/context/GameContext.tsx` with types in `src/types/game.ts`.
* **Package & Runtime Tooling:** `package.json` and `bun.lock` (plus `server.ts` for server/build handling).
* **Platforms & Packaging:** PWA (`public/`), Electron (`electron/main.cjs`, `electron/preload.cjs`, `electron-builder.yml`), and Capacitor (`capacitor.config.ts`).

```text
Arkuma/
├── index.html
├── package.json
├── bun.lock
├── tsconfig.json
├── vite.config.ts
├── server.ts
├── capacitor.config.ts
├── electron-builder.yml
├── RELEASE_GUIDE.md
├── electron/
│   ├── main.cjs
│   ├── preload.cjs
│   └── steam_appid.txt
├── public/
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── ... (icons & PWA assets)
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── components/     # UI screens, modals, overlays, and navigation
    ├── context/        # GameContext.tsx global game state
    ├── data/           # Defaults, ship upgrades, anomalies, outposts, events
    ├── types/          # game.ts domain types
    ├── utils/          # Combat, audio, fuel, hyperlanes, morale, ranks, platform
    └── assets/images/  # Artwork & icons
