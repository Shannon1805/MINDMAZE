import {
  CARTEventClass,
  DataSample,
  GameFeatures,
  LDAZoneClass,
} from './types';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randNormal(mean: number, std: number): number {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  const num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return mean + num * std;
}

/**
 * Generates a realistic dataset of 1,200 game-states
 * designed according to true MINDMAZE game environment dynamics.
 */
export function generateGameDataset(count: number = 1200): DataSample[] {
  const samples: DataSample[] = [];
  const archetypes: CARTEventClass[] = [
    'SAFE',
    'ENEMY',
    'TRAP',
    'CLUE',
    'TREASURE',
    'LOCKED_DOOR',
  ];

  const samplesPerClass = Math.floor(count / archetypes.length);

  let idCounter = 1;

  for (const eventClass of archetypes) {
    for (let i = 0; i < samplesPerClass; i++) {
      let health = 100;
      let enemy_distance = 15;
      let trap_distance = 15;
      let treasure_distance = 20;
      let exit_distance = 25;
      let keys = Math.floor(Math.random() * 3);
      let clues = Math.floor(Math.random() * 4);
      let nearby_enemies = 0;
      let nearby_traps = 0;
      let nearby_obstacles = Math.floor(Math.random() * 3);
      let has_key = keys > 0 ? 1 : 0;
      let door_locked = 0;
      let zone_type = 0;
      let player_moving = Math.random() > 0.3 ? 1 : 0;

      let lda_label: LDAZoneClass = 'SAFE_ZONE';

      switch (eventClass) {
        case 'SAFE':
          health = clamp(randNormal(85, 12), 40, 100);
          enemy_distance = clamp(randNormal(11.5, 3.0), 5.5, 25.0);
          trap_distance = clamp(randNormal(9.0, 2.5), 4.5, 20.0);
          treasure_distance = clamp(randNormal(16.0, 4.0), 7.0, 30.0);
          exit_distance = clamp(randNormal(18.0, 5.0), 8.0, 32.0);
          nearby_enemies = 0;
          nearby_traps = 0;
          door_locked = 0;
          zone_type = Math.random() > 0.2 ? 0 : 1;
          lda_label = 'SAFE_ZONE';
          break;

        case 'ENEMY':
          health = clamp(randNormal(58, 20), 15, 95);
          enemy_distance = clamp(randNormal(2.4, 0.9), 0.5, 4.4);
          trap_distance = clamp(randNormal(7.5, 3.0), 2.5, 18.0);
          treasure_distance = clamp(randNormal(14.0, 4.5), 4.0, 28.0);
          exit_distance = clamp(randNormal(16.0, 5.0), 5.0, 30.0);
          nearby_enemies = Math.floor(randRange(1, 3.5));
          nearby_traps = Math.random() > 0.65 ? 1 : 0;
          door_locked = Math.random() > 0.8 ? 1 : 0;
          zone_type = Math.random() > 0.4 ? 1 : 0;
          lda_label = 'DANGER_ZONE';
          break;

        case 'TRAP':
          health = clamp(randNormal(62, 18), 10, 90);
          enemy_distance = clamp(randNormal(8.0, 3.0), 3.5, 18.0);
          trap_distance = clamp(randNormal(1.8, 0.7), 0.3, 3.4);
          treasure_distance = clamp(randNormal(12.0, 4.0), 3.0, 25.0);
          exit_distance = clamp(randNormal(15.0, 4.5), 4.0, 28.0);
          nearby_enemies = Math.random() > 0.7 ? 1 : 0;
          nearby_traps = Math.floor(randRange(1, 3.2));
          door_locked = 0;
          zone_type = 1; // Hazard area
          lda_label = 'DANGER_ZONE';
          break;

        case 'CLUE':
          health = clamp(randNormal(78, 14), 45, 100);
          enemy_distance = clamp(randNormal(9.5, 2.8), 4.8, 20.0);
          trap_distance = clamp(randNormal(7.0, 2.5), 3.8, 16.0);
          treasure_distance = clamp(randNormal(8.5, 3.0), 3.0, 16.0);
          exit_distance = clamp(randNormal(12.0, 3.5), 5.0, 22.0);
          nearby_enemies = 0;
          nearby_traps = 0;
          clues = Math.floor(randRange(0, 3));
          door_locked = 0;
          zone_type = Math.random() > 0.5 ? 0 : 2;
          lda_label = zone_type === 2 ? 'TREASURE_ZONE' : 'SAFE_ZONE';
          break;

        case 'TREASURE':
          health = clamp(randNormal(82, 15), 40, 100);
          enemy_distance = clamp(randNormal(12.0, 3.5), 6.0, 25.0);
          trap_distance = clamp(randNormal(8.0, 2.5), 4.0, 18.0);
          treasure_distance = clamp(randNormal(1.2, 0.6), 0.2, 2.2);
          exit_distance = clamp(randNormal(6.0, 2.0), 2.0, 12.0);
          keys = Math.floor(randRange(1, 3));
          has_key = 1;
          nearby_enemies = 0;
          nearby_traps = 0;
          zone_type = 2; // Sanctuary/Vault
          lda_label = 'TREASURE_ZONE';
          break;

        case 'LOCKED_DOOR':
          health = clamp(randNormal(75, 16), 35, 100);
          enemy_distance = clamp(randNormal(7.0, 3.0), 2.8, 16.0);
          trap_distance = clamp(randNormal(6.5, 2.5), 2.5, 15.0);
          treasure_distance = clamp(randNormal(9.0, 3.5), 3.0, 20.0);
          exit_distance = clamp(randNormal(10.0, 3.5), 3.0, 22.0);
          door_locked = 1;
          nearby_obstacles = Math.floor(randRange(2, 4));
          // If enemies are nearby while facing door, danger is elevated
          if (enemy_distance < 4.5 || Math.random() > 0.6) {
            lda_label = 'DANGER_ZONE';
          } else {
            lda_label = 'SAFE_ZONE';
          }
          break;
      }

      const features: GameFeatures = {
        health: Math.round(health * 10) / 10,
        enemy_distance: Math.round(enemy_distance * 10) / 10,
        trap_distance: Math.round(trap_distance * 10) / 10,
        treasure_distance: Math.round(treasure_distance * 10) / 10,
        exit_distance: Math.round(exit_distance * 10) / 10,
        keys,
        clues,
        nearby_enemies,
        nearby_traps,
        nearby_obstacles,
        has_key,
        door_locked,
        zone_type,
        player_moving,
      };

      samples.push({
        id: idCounter++,
        features,
        cart_label: eventClass,
        lda_label,
      });
    }
  }

  // Shuffle dataset randomly
  for (let i = samples.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [samples[i], samples[j]] = [samples[j], samples[i]];
  }

  return samples;
}

/**
 * Converts dataset to CSV format for export or Python analysis
 */
export function datasetToCSV(samples: DataSample[]): string {
  const headers = [
    'id',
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
    'cart_label',
    'lda_label',
  ];

  const rows = samples.map((s) => [
    s.id,
    s.features.health,
    s.features.enemy_distance,
    s.features.trap_distance,
    s.features.treasure_distance,
    s.features.exit_distance,
    s.features.keys,
    s.features.clues,
    s.features.nearby_enemies,
    s.features.nearby_traps,
    s.features.nearby_obstacles,
    s.features.has_key,
    s.features.door_locked,
    s.features.zone_type,
    s.features.player_moving,
    s.cart_label,
    s.lda_label,
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
