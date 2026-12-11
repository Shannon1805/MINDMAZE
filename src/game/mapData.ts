export const TILE_SIZE = 32;

export enum TileType {
  FLOOR = 0,
  WALL = 1,
  DOOR = 2,
  KEY = 3,
  CLUE = 4,
  TRAP = 5,
  TREASURE = 6,
  EXIT = 7,
  POTION = 8,
}

export interface MapEntity {
  id: string;
  x: number; // grid x
  y: number; // grid y
  type: TileType;
  collected?: boolean;
  active?: boolean;
  locked?: boolean;
  label?: string;
  hintText?: string;
}

export interface EnemyEntity {
  id: string;
  x: number; // world x (float)
  y: number; // world y (float)
  patrolPoints: [number, number][];
  currentPatrolIdx: number;
  speed: number;
  baseSpeed: number;
  aggro: boolean;
  facing: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  alertTimer: number;
}

export interface TrapEntity {
  id: string;
  x: number;
  y: number;
  armed: boolean;
  disarmed: boolean;
  damage: number;
  triggerRadius: number;
  cooldown: number;
  pulsePhase: number;
}

export interface LevelConfig {
  levelNumber: number;
  name: string;
  difficultyTitle: string;
  difficultyColor: string;
  map: number[][];
  playerSpawn: { x: number; y: number };
  doors: MapEntity[];
  keys: MapEntity[];
  clues: MapEntity[];
  traps: TrapEntity[];
  potions: MapEntity[];
  treasure: MapEntity;
  exit: MapEntity;
  enemies: EnemyEntity[];
  torchRadius: number;
  speedMultiplier: number;
  description: string;
}

// -------------------------------------------------------------
// LEVEL 1: The Catacombs of Origin (Difficulty: Normal)
// -------------------------------------------------------------
export const LEVEL_1_MAP: number[][] = [
  // 0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 0
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], // 1
  [1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1], // 2
  [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1], // 3
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1], // 4
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1], // 5
  [1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1], // 6
  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1], // 7
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1], // 8
  [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1], // 9
  [1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1], // 10
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1], // 11
  [1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1], // 12
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1], // 13
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 2, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1], // 14
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1], // 15
  [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1], // 16
  [1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1], // 17
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1], // 18
  [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1], // 19
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1], // 20
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1], // 21
  [1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 22
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 23
];

// -------------------------------------------------------------
// LEVEL 2: The Shadow Crypt (Difficulty: Veteran / Hard)
// -------------------------------------------------------------
export const LEVEL_2_MAP: number[][] = [
  // 0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 0
  [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1], // 1
  [1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1], // 2
  [1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1], // 3
  [1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1], // 4
  [1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1], // 5
  [1, 0, 0, 1, 0, 1, 1, 1, 1, 0, 2, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1], // 6
  [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1], // 7
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1], // 8
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1], // 9
  [1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1], // 10
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1], // 11
  [1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1], // 12
  [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1], // 13
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1], // 14
  [1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1], // 15
  [1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1], // 16
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1], // 17
  [1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1], // 18
  [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1], // 19
  [1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1], // 20
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1], // 21
  [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 22
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 23
];

// -------------------------------------------------------------
// LEVEL 3: The Obsidian Sanctum (Difficulty: Nightmare / Master)
// -------------------------------------------------------------
export const LEVEL_3_MAP: number[][] = [
  // 0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 0
  [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1], // 1
  [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1], // 2
  [1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1], // 3
  [1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1], // 4
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], // 5
  [1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 2, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1], // 6
  [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1], // 7
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1], // 8
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1], // 9
  [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1], // 10
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1], // 11
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1], // 12
  [1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], // 13
  [1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 2, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1], // 14
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1], // 15
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1], // 16
  [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1], // 17
  [1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1], // 18
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1], // 19
  [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1], // 20
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1], // 21
  [1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 22
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 23
];

// Helper to construct level configs
export function getLevelConfig(level: number): LevelConfig {
  if (level === 1) {
    return {
      levelNumber: 1,
      name: 'Catacombs of Origin',
      difficultyTitle: 'NORMAL',
      difficultyColor: '#38bdf8',
      map: LEVEL_1_MAP.map((r) => [...r]),
      playerSpawn: { x: 1.5, y: 1.5 },
      torchRadius: 240,
      speedMultiplier: 1.0,
      description: 'Ancient entrance catacombs. Moderate stalker presence.',
      doors: [
        {
          id: 'door_1_1',
          x: 10,
          y: 6,
          type: TileType.DOOR,
          locked: true,
          label: 'Iron Gate Alpha',
          hintText: 'A heavy portcullis. Requires Bronze Key.',
        },
        {
          id: 'door_1_2',
          x: 21,
          y: 14,
          type: TileType.DOOR,
          locked: true,
          label: 'Vault Sanctuary Portal',
          hintText: 'Ancient stone arch sealed tight. Requires Gold Key.',
        },
      ],
      keys: [
        {
          id: 'key_1_1',
          x: 14,
          y: 3,
          type: TileType.KEY,
          collected: false,
          label: 'Bronze Key',
          hintText: 'Unlocks Iron Gate Alpha.',
        },
        {
          id: 'key_1_2',
          x: 28,
          y: 17,
          type: TileType.KEY,
          collected: false,
          label: 'Gold Key',
          hintText: 'Unlocks Vault Sanctuary.',
        },
      ],
      clues: [
        {
          id: 'clue_1_1',
          x: 23,
          y: 1,
          type: TileType.CLUE,
          collected: false,
          label: 'Runic Inscription I',
          hintText: 'The Bronze Key rests where three stone arches converge.',
        },
        {
          id: 'clue_1_2',
          x: 3,
          y: 9,
          type: TileType.CLUE,
          collected: false,
          label: 'Runic Inscription II',
          hintText: 'CART detects enemies before they strike. Watch heartbeat tempo.',
        },
        {
          id: 'clue_1_3',
          x: 18,
          y: 11,
          type: TileType.CLUE,
          collected: false,
          label: 'Runic Inscription III',
          hintText: 'The LDA Danger Zone amplifies trap lethality. Defuse in Safe Zone.',
        },
        {
          id: 'clue_1_4',
          x: 9,
          y: 19,
          type: TileType.CLUE,
          collected: false,
          label: 'Runic Inscription IV',
          hintText: 'The Golden Relic unlocks the Exit Gateway.',
        },
      ],
      traps: [
        { id: 'trap_1_1', x: 7, y: 5, armed: true, disarmed: false, damage: 18, triggerRadius: 1.1, cooldown: 0, pulsePhase: 0 },
        { id: 'trap_1_2', x: 17, y: 7, armed: true, disarmed: false, damage: 20, triggerRadius: 1.1, cooldown: 0, pulsePhase: 1.5 },
        { id: 'trap_1_3', x: 11, y: 15, armed: true, disarmed: false, damage: 20, triggerRadius: 1.1, cooldown: 0, pulsePhase: 3.0 },
        { id: 'trap_1_4', x: 23, y: 17, armed: true, disarmed: false, damage: 22, triggerRadius: 1.1, cooldown: 0, pulsePhase: 4.5 },
      ],
      potions: [
        { id: 'pot_1_1', x: 1, y: 7, type: TileType.POTION, collected: false, label: 'Health Elixir', hintText: 'Restores +35 HP.' },
        { id: 'pot_1_2', x: 19, y: 9, type: TileType.POTION, collected: false, label: 'Health Elixir', hintText: 'Restores +35 HP.' },
      ],
      treasure: {
        id: 'treasure_1',
        x: 26,
        y: 15,
        type: TileType.TREASURE,
        collected: false,
        label: 'Golden Relic of Sphynx',
        hintText: 'The sacred artifact! Unlocks Exit Portal.',
      },
      exit: {
        id: 'exit_1',
        x: 29,
        y: 21,
        type: TileType.EXIT,
        active: false,
        label: 'Portal to Level 2',
      },
      enemies: [
        { id: 'e_1_1', x: 14, y: 9, patrolPoints: [[14, 9], [18, 9], [18, 7], [14, 7]], currentPatrolIdx: 0, speed: 0.035, baseSpeed: 0.035, aggro: false, facing: 'RIGHT', alertTimer: 0 },
        { id: 'e_1_2', x: 5, y: 13, patrolPoints: [[5, 13], [5, 17], [9, 17], [9, 13]], currentPatrolIdx: 0, speed: 0.038, baseSpeed: 0.038, aggro: false, facing: 'DOWN', alertTimer: 0 },
        { id: 'e_1_3', x: 24, y: 11, patrolPoints: [[24, 11], [24, 5], [28, 5], [28, 11]], currentPatrolIdx: 0, speed: 0.038, baseSpeed: 0.038, aggro: false, facing: 'UP', alertTimer: 0 },
      ],
    };
  }

  if (level === 2) {
    return {
      levelNumber: 2,
      name: 'The Shadow Crypt',
      difficultyTitle: 'VETERAN',
      difficultyColor: '#f59e0b',
      map: LEVEL_2_MAP.map((r) => [...r]),
      playerSpawn: { x: 1.5, y: 1.5 },
      torchRadius: 195,
      speedMultiplier: 1.25,
      description: 'Labyrinth cloaked in shadows. Faster stalkers (+25% speed) and denser traps.',
      doors: [
        {
          id: 'door_2_1',
          x: 10,
          y: 6,
          type: TileType.DOOR,
          locked: true,
          label: 'Crypt Portcullis',
          hintText: 'Heavy iron barrier. Requires Obsidian Key.',
        },
        {
          id: 'door_2_2',
          x: 21,
          y: 14,
          type: TileType.DOOR,
          locked: true,
          label: 'Sanctum Crypt Gate',
          hintText: 'Sealed door. Requires Amber Key.',
        },
      ],
      keys: [
        {
          id: 'key_2_1',
          x: 18,
          y: 3,
          type: TileType.KEY,
          collected: false,
          label: 'Obsidian Key',
          hintText: 'Unlocks Crypt Portcullis.',
        },
        {
          id: 'key_2_2',
          x: 27,
          y: 9,
          type: TileType.KEY,
          collected: false,
          label: 'Amber Key',
          hintText: 'Unlocks Sanctum Crypt Gate.',
        },
      ],
      clues: [
        { id: 'clue_2_1', x: 29, y: 3, type: TileType.CLUE, collected: false, label: 'Shadow Tablet I', hintText: 'Stalkers in Level 2 coordinate faster pursuit angles.' },
        { id: 'clue_2_2', x: 4, y: 11, type: TileType.CLUE, collected: false, label: 'Shadow Tablet II', hintText: 'Spike traps now trigger with +30% damage.' },
        { id: 'clue_2_3', x: 13, y: 13, type: TileType.CLUE, collected: false, label: 'Shadow Tablet III', hintText: 'The Amber Key rests in the eastern corridors.' },
        { id: 'clue_2_4', x: 23, y: 19, type: TileType.CLUE, collected: false, label: 'Shadow Tablet IV', hintText: 'Treasure chamber lies protected behind double choke points.' },
      ],
      traps: [
        { id: 'trap_2_1', x: 7, y: 3, armed: true, disarmed: false, damage: 24, triggerRadius: 1.15, cooldown: 0, pulsePhase: 0 },
        { id: 'trap_2_2', x: 14, y: 5, armed: true, disarmed: false, damage: 26, triggerRadius: 1.15, cooldown: 0, pulsePhase: 1.2 },
        { id: 'trap_2_3', x: 8, y: 11, armed: true, disarmed: false, damage: 26, triggerRadius: 1.15, cooldown: 0, pulsePhase: 2.4 },
        { id: 'trap_2_4', x: 19, y: 13, armed: true, disarmed: false, damage: 28, triggerRadius: 1.15, cooldown: 0, pulsePhase: 3.6 },
        { id: 'trap_2_5', x: 11, y: 17, armed: true, disarmed: false, damage: 25, triggerRadius: 1.15, cooldown: 0, pulsePhase: 4.8 },
        { id: 'trap_2_6', x: 25, y: 17, armed: true, disarmed: false, damage: 30, triggerRadius: 1.15, cooldown: 0, pulsePhase: 0.5 },
      ],
      potions: [
        { id: 'pot_2_1', x: 2, y: 9, type: TileType.POTION, collected: false, label: 'Health Elixir', hintText: 'Restores +35 HP.' },
        { id: 'pot_2_2', x: 20, y: 7, type: TileType.POTION, collected: false, label: 'Health Elixir', hintText: 'Restores +35 HP.' },
      ],
      treasure: {
        id: 'treasure_2',
        x: 27,
        y: 15,
        type: TileType.TREASURE,
        collected: false,
        label: 'Heart of the Pharaoh',
        hintText: 'Crypt artifact of immense power!',
      },
      exit: {
        id: 'exit_2',
        x: 29,
        y: 21,
        type: TileType.EXIT,
        active: false,
        label: 'Portal to Level 3',
      },
      enemies: [
        { id: 'e_2_1', x: 14, y: 8, patrolPoints: [[14, 8], [19, 8], [19, 11], [14, 11]], currentPatrolIdx: 0, speed: 0.044, baseSpeed: 0.044, aggro: false, facing: 'RIGHT', alertTimer: 0 },
        { id: 'e_2_2', x: 6, y: 13, patrolPoints: [[6, 13], [6, 17], [10, 17], [10, 13]], currentPatrolIdx: 0, speed: 0.045, baseSpeed: 0.045, aggro: false, facing: 'DOWN', alertTimer: 0 },
        { id: 'e_2_3', x: 24, y: 9, patrolPoints: [[24, 9], [28, 9], [28, 5], [24, 5]], currentPatrolIdx: 0, speed: 0.045, baseSpeed: 0.045, aggro: false, facing: 'UP', alertTimer: 0 },
        { id: 'e_2_4', x: 17, y: 17, patrolPoints: [[17, 17], [22, 17], [22, 19], [17, 19]], currentPatrolIdx: 0, speed: 0.046, baseSpeed: 0.046, aggro: false, facing: 'LEFT', alertTimer: 0 },
      ],
    };
  }

  // LEVEL 3+ : The Obsidian Sanctum (Master / Nightmare Difficulty)
  const speedScaling = 1.45 + (level - 3) * 0.12;
  const trapDmgScaling = 32 + (level - 3) * 4;

  return {
    levelNumber: level,
    name: level === 3 ? 'The Obsidian Sanctum' : `Abyssal Realm ${level}`,
    difficultyTitle: level === 3 ? 'NIGHTMARE' : `EXTREME+${level - 3}`,
    difficultyColor: '#ef4444',
    map: LEVEL_3_MAP.map((r) => [...r]),
    playerSpawn: { x: 1.5, y: 1.5 },
    torchRadius: Math.max(140, 165 - (level - 3) * 8),
    speedMultiplier: speedScaling,
    description: 'The ultimate trial. 5 lethal hunter stalkers (+45% speed), 8 high-damage traps.',
    doors: [
      {
        id: `door_${level}_1`,
        x: 10,
        y: 6,
        type: TileType.DOOR,
        locked: true,
        label: 'Outer Obsidian Gate',
        hintText: 'Barred by dark sorcery. Requires Silver Rune Key.',
      },
      {
        id: `door_${level}_2`,
        x: 21,
        y: 14,
        type: TileType.DOOR,
        locked: true,
        label: 'Sanctum Vault Portal',
        hintText: 'The inner sanctum door. Requires Sunfire Key.',
      },
    ],
    keys: [
      {
        id: `key_${level}_1`,
        x: 13,
        y: 3,
        type: TileType.KEY,
        collected: false,
        label: 'Silver Rune Key',
        hintText: 'Unlocks Outer Obsidian Gate.',
      },
      {
        id: `key_${level}_2`,
        x: 28,
        y: 7,
        type: TileType.KEY,
        collected: false,
        label: 'Sunfire Key',
        hintText: 'Unlocks Sanctum Vault Portal.',
      },
    ],
    clues: [
      { id: `clue_${level}_1`, x: 23, y: 1, type: TileType.CLUE, collected: false, label: 'Obsidian Rune I', hintText: 'Nightmare stalkers have increased sensory reach.' },
      { id: `clue_${level}_2`, x: 3, y: 11, type: TileType.CLUE, collected: false, label: 'Obsidian Rune II', hintText: 'Traps in Nightmare mode deal up to 35+ damage.' },
      { id: `clue_${level}_3`, x: 17, y: 11, type: TileType.CLUE, collected: false, label: 'Obsidian Rune III', hintText: 'Lure stalkers into open halls to outrun them.' },
      { id: `clue_${level}_4`, x: 9, y: 19, type: TileType.CLUE, collected: false, label: 'Obsidian Rune IV', hintText: 'The Eye of Eternity crowns the labyrinth.' },
    ],
    traps: [
      { id: `trap_${level}_1`, x: 6, y: 3, armed: true, disarmed: false, damage: trapDmgScaling, triggerRadius: 1.2, cooldown: 0, pulsePhase: 0 },
      { id: `trap_${level}_2`, x: 15, y: 5, armed: true, disarmed: false, damage: trapDmgScaling, triggerRadius: 1.2, cooldown: 0, pulsePhase: 1.0 },
      { id: `trap_${level}_3`, x: 7, y: 9, armed: true, disarmed: false, damage: trapDmgScaling + 2, triggerRadius: 1.2, cooldown: 0, pulsePhase: 2.0 },
      { id: `trap_${level}_4`, x: 18, y: 9, armed: true, disarmed: false, damage: trapDmgScaling + 2, triggerRadius: 1.2, cooldown: 0, pulsePhase: 3.0 },
      { id: `trap_${level}_5`, x: 9, y: 15, armed: true, disarmed: false, damage: trapDmgScaling + 4, triggerRadius: 1.2, cooldown: 0, pulsePhase: 4.0 },
      { id: `trap_${level}_6`, x: 17, y: 15, armed: true, disarmed: false, damage: trapDmgScaling + 4, triggerRadius: 1.2, cooldown: 0, pulsePhase: 5.0 },
      { id: `trap_${level}_7`, x: 13, y: 19, armed: true, disarmed: false, damage: trapDmgScaling + 5, triggerRadius: 1.2, cooldown: 0, pulsePhase: 1.5 },
      { id: `trap_${level}_8`, x: 25, y: 17, armed: true, disarmed: false, damage: trapDmgScaling + 5, triggerRadius: 1.2, cooldown: 0, pulsePhase: 3.5 },
    ],
    potions: [
      { id: `pot_${level}_1`, x: 1, y: 9, type: TileType.POTION, collected: false, label: 'Health Elixir', hintText: 'Restores +35 HP.' },
      { id: `pot_${level}_2`, x: 20, y: 7, type: TileType.POTION, collected: false, label: 'Health Elixir', hintText: 'Restores +35 HP.' },
    ],
    treasure: {
      id: `treasure_${level}`,
      x: 26,
      y: 15,
      type: TileType.TREASURE,
      collected: false,
      label: 'The Eye of Eternity',
      hintText: 'The primordial crown jewel of MindMaze!',
    },
    exit: {
      id: `exit_${level}`,
      x: 29,
      y: 21,
      type: TileType.EXIT,
      active: false,
      label: level === 3 ? 'Final Escape Gateway' : `Portal to Level ${level + 1}`,
    },
    enemies: [
      { id: `e_${level}_1`, x: 13, y: 7, patrolPoints: [[13, 7], [18, 7], [18, 9], [13, 9]], currentPatrolIdx: 0, speed: 0.051, baseSpeed: 0.051, aggro: false, facing: 'RIGHT', alertTimer: 0 },
      { id: `e_${level}_2`, x: 5, y: 13, patrolPoints: [[5, 13], [5, 17], [8, 17], [8, 13]], currentPatrolIdx: 0, speed: 0.052, baseSpeed: 0.052, aggro: false, facing: 'DOWN', alertTimer: 0 },
      { id: `e_${level}_3`, x: 24, y: 7, patrolPoints: [[24, 7], [28, 7], [28, 11], [24, 11]], currentPatrolIdx: 0, speed: 0.052, baseSpeed: 0.052, aggro: false, facing: 'UP', alertTimer: 0 },
      { id: `e_${level}_4`, x: 18, y: 17, patrolPoints: [[18, 17], [22, 17], [22, 19], [18, 19]], currentPatrolIdx: 0, speed: 0.053, baseSpeed: 0.053, aggro: false, facing: 'LEFT', alertTimer: 0 },
      { id: `e_${level}_5`, x: 10, y: 13, patrolPoints: [[10, 13], [14, 13], [14, 17], [10, 17]], currentPatrolIdx: 0, speed: 0.054, baseSpeed: 0.054, aggro: false, facing: 'DOWN', alertTimer: 0 },
    ],
  };
}

// Initial default configuration for backward compatibility
export const INITIAL_MAP = LEVEL_1_MAP;
export const INITIAL_DOORS = getLevelConfig(1).doors;
export const INITIAL_KEYS = getLevelConfig(1).keys;
export const INITIAL_CLUES = getLevelConfig(1).clues;
export const INITIAL_TRAPS = getLevelConfig(1).traps;
export const INITIAL_POTIONS = getLevelConfig(1).potions;
export const INITIAL_TREASURE = getLevelConfig(1).treasure;
export const INITIAL_EXIT = getLevelConfig(1).exit;
export const INITIAL_ENEMIES = getLevelConfig(1).enemies;
