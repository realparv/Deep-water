export type GameMode = 'runner' | 'monster';
export type GraphicsQuality = 'LOW' | 'MEDIUM' | 'HIGH';

export interface GameSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  mouseSensitivity: number;
  graphicsQuality: GraphicsQuality;
  motionEffects: boolean;
}

export interface SaveData {
  unlockedLevel: number;
  completedLevels: number[];
  bestTimes: Record<number, number>;
  collectibles: string[];
  dailyStreak?: number;
  lastDailyDate?: string;
  settings: GameSettings;
}

export type PlatformType =
  | 'static'
  | 'moving'
  | 'sinking'
  | 'rotating'
  | 'floating'
  | 'breaking'
  | 'safe'
  | 'checkpoint'
  | 'exit';

export interface PlatformDef {
  id: string;
  type: PlatformType;
  position: [number, number, number];
  size: [number, number, number];
  moveOffset?: [number, number, number];
  moveSpeed?: number;
  sinkDelay?: number;
  rotateSpeed?: number;
  color?: number;
}

export interface PillarDef {
  position: [number, number, number];
  radius: number;
  height: number;
}

export interface CollectibleDef {
  id: string;
  position: [number, number, number];
  name: string;
}

export interface WaterslideDef {
  entryPosition: [number, number, number];
  points: [number, number, number][];
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  poolSize: [number, number];
  waterLevel: number;
  ambientColor: number;
  fogDensity: number;
  blackoutInterval?: number;
  monsterSpeed: number;
  monsterDetectionRange: number;
  spawnPosition: [number, number, number];
  monsterSpawn: [number, number, number];
  exitPosition: [number, number, number];
  platforms: PlatformDef[];
  pillars: PillarDef[];
  collectibles: CollectibleDef[];
  waterslide?: WaterslideDef;
}

export interface SoundEvent {
  position: [number, number, number];
  strength: number; // 0.1 (very low) to 1.0 (very high)
  source: 'runner' | 'environment';
  timestamp: number;
}
