export type CARTEventClass =
  | 'SAFE'
  | 'ENEMY'
  | 'TRAP'
  | 'CLUE'
  | 'TREASURE'
  | 'LOCKED_DOOR';

export type LDAZoneClass = 'SAFE_ZONE' | 'DANGER_ZONE' | 'TREASURE_ZONE';

export interface GameFeatures {
  health: number; // 0 - 100
  enemy_distance: number; // Euclidean distance in tiles
  trap_distance: number; // Euclidean distance in tiles
  treasure_distance: number; // Euclidean distance in tiles
  exit_distance: number; // Euclidean distance in tiles
  keys: number; // integer count
  clues: number; // integer count
  nearby_enemies: number; // enemies within 4.5 tiles
  nearby_traps: number; // traps within 3.5 tiles
  nearby_obstacles: number; // walls in 1-tile orthogonal/diagonal
  has_key: number; // 0 or 1
  door_locked: number; // 0 or 1
  zone_type: number; // 0: Corridor, 1: Hazard Chamber, 2: Sanctuary/Vault
  player_moving: number; // 0 or 1
}

export const FEATURE_NAMES: (keyof GameFeatures)[] = [
  'health',
  'enemy_distance',
  'trap_distance',
  'treasure_distance',
  'exit_distance',
  'keys',
  'clues',
  'nearby_enemies',
  'nearby_traps',
  'nearby_obstacles',
  'has_key',
  'door_locked',
  'zone_type',
  'player_moving',
];

export interface DataSample {
  id: number;
  features: GameFeatures;
  cart_label: CARTEventClass;
  lda_label: LDAZoneClass;
}

export interface CARTNode {
  id: number;
  featureIndex?: number;
  featureName?: keyof GameFeatures;
  threshold?: number;
  left?: CARTNode;
  right?: CARTNode;
  isLeaf: boolean;
  prediction?: CARTEventClass;
  classProbabilities?: Record<CARTEventClass, number>;
  samplesCount: number;
  gini: number;
}

export interface LDAModel {
  classes: LDAZoneClass[];
  featureIndices: number[]; // Subset or all features used
  featureNames: (keyof GameFeatures)[];
  classMeans: Record<LDAZoneClass, number[]>;
  overallMean: number[];
  priors: Record<LDAZoneClass, number>;
  projectionMatrix: number[][]; // [numFeatures x 2] eigenvectors for LD1 and LD2
  discriminantCoefficients: Record<LDAZoneClass, { weights: number[]; intercept: number }>;
}

export interface MLPredictionResult {
  cartEvent: CARTEventClass;
  cartProbabilities: Record<CARTEventClass, number>;
  cartActiveNodeId: number;
  cartPath: number[]; // Path of node IDs taken down the tree
  ldaZone: LDAZoneClass;
  ldaScores: Record<LDAZoneClass, number>;
  ldaCoordinates: [number, number]; // [LD1, LD2] projected 2D coordinates
  controllerAction: ControllerDecision;
}

export interface ControllerDecision {
  title: string;
  description: string;
  enemyModifier: {
    speedMultiplier: number;
    aggroRange: number;
    mode: 'PATROL' | 'AMBUSH' | 'TRACKING' | 'PASSIVE';
  };
  trapModifier: {
    armed: boolean;
    lethalMultiplier: number;
    defusable: boolean;
  };
  playerModifier: {
    speedMultiplier: number;
    passiveHealthRegen: number; // HP per sec
    damageReduction: number; // 0 to 1
  };
  interactionAvailable: {
    canUnlockDoor: boolean;
    canLootTreasure: boolean;
    canInspectClue: boolean;
    canExit: boolean;
  };
  audioCue: 'calm' | 'tension' | 'danger' | 'discovery' | 'victory';
  statusColor: string; // Tailwind color or hex
}

export interface ModelMetrics {
  accuracy: number;
  precision: Record<string, number>;
  recall: Record<string, number>;
  f1Score: Record<string, number>;
  macroF1: number;
  confusionMatrix: {
    labels: string[];
    matrix: number[][];
  };
}
