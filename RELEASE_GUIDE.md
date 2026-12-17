# Arkuma: Space Strategy Odyssey — Steam & Android Release Guide

This codebase is configured for cross-platform distribution on **Steam (Windows / Linux / macOS)** and **Android (Google Play / APK / PWA)**.

---

## 1. Build Web Bundle (Shared Base)

```bash
npm install
npm run build
```

All assets use relative paths (`base: './'`) so `dist/` runs identically inside Electron (`file://`), Capacitor Android (`https://localhost`), and standard web hosting.

---

## 2. Steam Desktop Release (Electron + Steamworks)

### Install Desktop Packaging Tools (Local / CI)
```bash
npm install -D electron electron-builder
npm install steamworks.js
```

### Set Your Steam AppID
1. Replace the placeholder `480` inside `electron/steam_appid.txt` with your assigned Steamworks AppID.
2. Register the following Achievement API names in Steamworks Partner Portal (matching `src/utils/platform.ts`):
   - `ACH_FIRST_VOYAGE` — Launch a 5-year expedition
   - `ACH_FIRST_MISSION` — Complete your first away-team mission
   - `ACH_ODYSSEY_SURVIVOR` — Survive an Odyssey epic encounter
   - `ACH_ALPHA_GATEWAY` — Construct the Alpha Quadrant Gateway
   - `ACH_BETA_GATEWAY` — Construct the Beta Quadrant Gateway
   - `ACH_CHARLIE_GATEWAY` — Construct the Charlie Quadrant Gateway
   - `ACH_DELTA_UNLOCKED` — Unlock Delta Quadrant
   - `ACH_ADMIRAL_RANK` — Reach Flag / Admiral Navy rank
   - `ACH_FIVE_YEAR_RETURN` — Complete a 5-year journey

### Test Desktop Build Locally
```bash
npm run steam:preview
```

### Package Binaries for SteamPipe Upload
```bash
npm run steam:dist
```
Artifacts are generated in `release/steam/` for Windows (`win-unpacked`), Linux (`linux-unpacked` / `AppImage`), and macOS. Upload the unpacked build folder via `steamcmd +run_app_build`.

---

## 3. Android Release (Capacitor & Google Play)

### Option A: Native Android APK / Play Store `.aab` via Capacitor
```bash
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
Inside Android Studio:
1. Copy `public/pwa-512x512.png` and `public/pwa-maskable-512x512.png` using **Image Asset Studio** (`res/mipmap-*`) for adaptive launcher icons.
2. In `AndroidManifest.xml`, keep hardware acceleration enabled and set `android:screenOrientation="sensorLandscape"` or `"unspecified"` (both portrait and landscape layouts are supported, with touch pan & pinch-zoom enabled on the Galaxy Map).
3. Choose **Build -> Generate Signed Bundle / APK -> Android App Bundle (.aab)** for Google Play Console.

### Option B: Installable PWA / Trusted Web Activity (TWA)
- Web manifest (`public/manifest.webmanifest`), offline Service Worker (`public/sw.js`), and compliant `192x192`, `512x512`, `maskable 512x512`, and `apple-touch-icon` PNGs are included in `public/`.
- Wrap the deployed HTTPS URL using `@bubblewrap/cli` (`bubblewrap init --manifest=https://<your-domain>/manifest.webmanifest`) for Play Store TWA packaging.
