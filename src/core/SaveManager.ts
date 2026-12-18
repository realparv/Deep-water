import { GameSettings, SaveData } from '../types';

const STORAGE_KEY = 'deep_water_save_v1';

const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.8,
  musicVolume: 0.55,
  sfxVolume: 0.85,
  mouseSensitivity: 1.0,
  graphicsQuality: 'HIGH',
  motionEffects: true
};

const DEFAULT_SAVE: SaveData = {
  unlockedLevel: 1,
  completedLevels: [],
  bestTimes: {},
  collectibles: [],
  settings: { ...DEFAULT_SETTINGS }
};

export class SaveManager {
  private data: SaveData;

  constructor() {
    this.data = this.load();
  }

  private load(): SaveData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      return {
        unlockedLevel: typeof parsed.unlockedLevel === 'number' ? Math.max(1, parsed.unlockedLevel) : 1,
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
        bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
        collectibles: Array.isArray(parsed.collectibles) ? parsed.collectibles : [],
        settings: {
          ...DEFAULT_SETTINGS,
          ...(parsed.settings || {})
        }
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota errors
    }
  }

  getData(): SaveData {
    return this.data;
  }

  getSettings(): GameSettings {
    return this.data.settings;
  }

  updateSettings(partial: Partial<GameSettings>): void {
    this.data.settings = { ...this.data.settings, ...partial };
    this.save();
  }

  completeLevel(levelId: number, timeSec: number): void {
    if (!this.data.completedLevels.includes(levelId)) {
      this.data.completedLevels.push(levelId);
    }
    if (levelId >= this.data.unlockedLevel && levelId < 10) {
      this.data.unlockedLevel = levelId + 1;
    }
    const prev = this.data.bestTimes[levelId];
    if (prev === undefined || timeSec < prev) {
      this.data.bestTimes[levelId] = timeSec;
    }
    this.save();
  }

  addCollectible(id: string): boolean {
    if (this.data.collectibles.includes(id)) return false;
    this.data.collectibles.push(id);
    this.save();
    return true;
  }
}
