import type { CarPaintId } from '../game/vehicleBuilder';
import type { UpgradeKey, VehicleId } from '../data/vehicles';
import type { TimeOfDay } from '../game/cityTextures';

/**
 * Unified cross-platform save schema (YouTube Playables `ytgame.game.saveData` <-> Android PGS v2 `SnapshotsClient`).
 * Note: No personal information (names, locations, usernames) stored in the Playables edition.
 */
export interface YTGameSave {
  schemaVersion: number;
  xp: number;
  level: number;
  totalOdometerKm: number;
  totalNearMisses: number;
  runsCompleted: number;
  bestRunKm: number;
  bestScore: number;
  bestCleanDrivePct: number;
  credits: number;
  selectedVehicleId: VehicleId;
  unlockedVehicles: VehicleId[];
  carPaint: CarPaintId;
  upgrades: Record<UpgradeKey, number>;
  selectedCityId: string;
  claimedMissions: string[];
  settings: GameSettings;
}

interface YTGameSDK {
  SDK_VERSION?: string;
  IN_PLAYABLES_ENV?: boolean;
  firstFrameReady?: () => void;
  gameReady?: () => void;
  system?: {
    getLanguage?: () => Promise<string>;
    isAudioEnabled?: () => boolean;
    onAudioEnabledChange?: (cb: (isAudioEnabled: boolean) => void) => () => void;
    onPause?: (cb: () => void) => () => void;
    onResume?: (cb: () => void) => () => void;
  };
  engagement?: {
    sendScore?: (score: { value: number }) => Promise<void>;
  };
  game?: {
    firstFrameReady?: () => void;
    gameReady?: () => void;
    saveData?: (data: string) => Promise<void>;
    loadData?: () => Promise<string>;
  };
  ads?: {
    requestInterstitialAd?: () => Promise<void>;
    requestRewardedAd?: (placementId: string) => Promise<{ rewarded?: boolean } | void>;
  };
}

declare global {
  interface Window {
    ytgame?: YTGameSDK;
  }
}

const LOCAL_SAVE_KEY = 'horizon_2094_save_v3';

export type ControlMode = 'both' | 'tap' | 'swipe';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export type TimeOfDayMode = 'auto' | TimeOfDay;

export interface GameSettings {
  controlMode: ControlMode;
  quality: GraphicsQuality;
  timeOfDay: TimeOfDayMode;
  reducedMotion: boolean;
  masterVolume: number;
  sfxVolume: number;
}

export const DEFAULT_SAVE: YTGameSave = {
  schemaVersion: 4,
  xp: 0,
  level: 1,
  totalOdometerKm: 0,
  totalNearMisses: 0,
  runsCompleted: 0,
  bestRunKm: 0,
  bestScore: 0,
  bestCleanDrivePct: 95.0,
  credits: 450,
  selectedVehicleId: 'shuto-gt',
  unlockedVehicles: ['shuto-gt'],
  carPaint: 'pearl',
  upgrades: {
    engine: 1,
    turbo: 1,
    handling: 1,
    aero: 1,
    magnet: 1,
    chassis: 1
  },
  selectedCityId: 'mumbai-2094',
  claimedMissions: [],
  settings: {
    controlMode: 'both',
    quality: 'high',
    timeOfDay: 'auto',
    reducedMotion: false,
    masterVolume: 85,
    sfxVolume: 80
  }
};

export function computeLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(1 + Math.sqrt(Math.max(0, xp) / 140)));
}

export function xpForLevel(level: number): number {
  const n = Math.max(0, level - 1);
  return n * n * 140;
}

export class YTPlayablesAdapter {
  private firstFrameSent = false;
  private gameReadySent = false;

  private get sdk(): YTGameSDK | undefined {
    return typeof window !== 'undefined' ? window.ytgame : undefined;
  }

  public get isYouTubeEnv(): boolean {
    return Boolean(this.sdk?.IN_PLAYABLES_ENV);
  }

  public notifyFirstFrameReady(): void {
    if (this.firstFrameSent) return;
    this.firstFrameSent = true;
    this.sdk?.game?.firstFrameReady?.();
    this.sdk?.firstFrameReady?.();
  }

  public notifyGameReady(): void {
    if (this.gameReadySent) return;
    this.gameReadySent = true;
    this.sdk?.game?.gameReady?.();
    this.sdk?.gameReady?.();
  }

  public isAudioEnabled(): boolean {
    return this.sdk?.system?.isAudioEnabled?.() ?? true;
  }

  public subscribeLifecycle(handlers: {
    onPause: () => void;
    onResume: () => void;
    onAudioChange: (enabled: boolean) => void;
  }): () => void {
    const unsubs: Array<() => void> = [];
    const sys = this.sdk?.system;
    if (sys?.onPause) unsubs.push(sys.onPause(handlers.onPause));
    if (sys?.onResume) unsubs.push(sys.onResume(handlers.onResume));
    if (sys?.onAudioEnabledChange) unsubs.push(sys.onAudioEnabledChange(handlers.onAudioChange));

    const handleVisibility = () => {
      if (document.hidden) handlers.onPause();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    unsubs.push(() => document.removeEventListener('visibilitychange', handleVisibility));

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }

  public async submitScore(score: number): Promise<void> {
    try {
      await this.sdk?.engagement?.sendScore?.({ value: Math.max(0, Math.floor(score)) });
    } catch {
      // Safe no-op outside YouTube container
    }
  }

  public async loadSave(): Promise<YTGameSave> {
    const mergeSave = (parsed: Partial<YTGameSave>): YTGameSave => ({
      ...DEFAULT_SAVE,
      ...parsed,
      upgrades: { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades ?? {}) },
      settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings ?? {}) },
      unlockedVehicles:
        parsed.unlockedVehicles && parsed.unlockedVehicles.length > 0
          ? parsed.unlockedVehicles
          : [...DEFAULT_SAVE.unlockedVehicles]
    });

    try {
      const raw = await this.sdk?.game?.loadData?.();
      if (raw) {
        return mergeSave(JSON.parse(raw) as Partial<YTGameSave>);
      }
    } catch {
      // Fallback to localStorage
    }
    try {
      const localRaw = localStorage.getItem(LOCAL_SAVE_KEY);
      if (localRaw) {
        return mergeSave(JSON.parse(localRaw) as Partial<YTGameSave>);
      }
    } catch {
      // Ignore storage restrictions
    }
    return { ...DEFAULT_SAVE };
  }

  public async save(data: YTGameSave): Promise<void> {
    const serialized = JSON.stringify(data);
    try {
      localStorage.setItem(LOCAL_SAVE_KEY, serialized);
    } catch {
      // Ignore storage restrictions
    }
    try {
      await this.sdk?.game?.saveData?.(serialized);
    } catch {
      // Safe no-op outside YouTube container
    }
  }

  public async showInterstitial(): Promise<void> {
    if (this.sdk?.ads?.requestInterstitialAd) {
      try {
        await this.sdk.ads.requestInterstitialAd();
      } catch {
        // Never block game loop
      }
    }
  }

  public async showRewarded(placementId: string): Promise<boolean> {
    if (this.sdk?.ads?.requestRewardedAd) {
      try {
        const res = await this.sdk.ads.requestRewardedAd(placementId);
        if (res && typeof res.rewarded === 'boolean') return res.rewarded;
        return true;
      } catch {
        return false;
      }
    }
    return true;
  }
}
