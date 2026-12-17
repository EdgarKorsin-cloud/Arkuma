// Cross-platform bridge for Steam (Electron + Steamworks) and Android (Capacitor / PWA)

export type ArkumaAchievementId =
  | 'ACH_FIRST_VOYAGE'
  | 'ACH_FIRST_MISSION'
  | 'ACH_ODYSSEY_SURVIVOR'
  | 'ACH_ALPHA_GATEWAY'
  | 'ACH_BETA_GATEWAY'
  | 'ACH_CHARLIE_GATEWAY'
  | 'ACH_DELTA_UNLOCKED'
  | 'ACH_ADMIRAL_RANK'
  | 'ACH_FIVE_YEAR_RETURN';

interface ArkumaDesktopBridge {
  isSteamDesktop: boolean;
  platform: string;
  toggleFullscreen: () => Promise<boolean>;
  quit: () => Promise<void>;
  unlockAchievement: (achievementId: string) => Promise<boolean>;
  saveGameToDisk: (jsonStr: string) => Promise<boolean>;
  loadGameFromDisk: () => Promise<string | null>;
}

declare global {
  interface Window {
    arkumaDesktop?: ArkumaDesktopBridge;
    Capacitor?: {
      isNativePlatform?: () => boolean;
      getPlatform?: () => string;
    };
  }
}

const ACHIEVEMENTS_KEY = 'ARKUMA_ACHIEVEMENTS_V1';

export function isSteamDesktopRuntime(): boolean {
  return typeof window !== 'undefined' && Boolean(window.arkumaDesktop?.isSteamDesktop);
}

export function isAndroidNativeRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.Capacitor?.isNativePlatform?.() && window.Capacitor.getPlatform?.() === 'android') {
    return true;
  }
  return /android/i.test(navigator.userAgent || '');
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function unlockAchievement(id: ArkumaAchievementId): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
    const unlocked: string[] = raw ? JSON.parse(raw) : [];
    if (!unlocked.includes(id)) {
      unlocked.push(id);
      localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(unlocked));
    }
  } catch {
    // Ignore storage quota restrictions
  }

  if (window.arkumaDesktop?.unlockAchievement) {
    window.arkumaDesktop.unlockAchievement(id).catch(() => {});
  }
}

export function persistDesktopSaveSnapshot(jsonStr: string): void {
  if (typeof window === 'undefined') return;
  if (window.arkumaDesktop?.saveGameToDisk) {
    window.arkumaDesktop.saveGameToDisk(jsonStr).catch(() => {});
  }
}

export async function loadDesktopSaveSnapshot(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  if (window.arkumaDesktop?.loadGameFromDisk) {
    try {
      return await window.arkumaDesktop.loadGameFromDisk();
    } catch {
      return null;
    }
  }
  return null;
}

export function triggerHaptic(pattern: number | number[] = 12): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore if vibration permission/hardware unavailable
    }
  }
}

export async function toggleAppFullscreen(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (window.arkumaDesktop?.toggleFullscreen) {
    return window.arkumaDesktop.toggleFullscreen();
  }
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen?.();
    return true;
  }
  await document.exitFullscreen?.();
  return false;
}

export async function quitDesktopApp(): Promise<void> {
  if (typeof window !== 'undefined' && window.arkumaDesktop?.quit) {
    await window.arkumaDesktop.quit();
  }
}
