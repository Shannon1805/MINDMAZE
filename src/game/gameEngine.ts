import {
  EnemyEntity,
  INITIAL_MAP,
  LevelConfig,
  getLevelConfig,
  MapEntity,
  TileType,
  TrapEntity,
} from './mapData';
import { GameFeatures, MLPredictionResult } from '../ml/types';
import { MLGameController } from '../ml/gameController';
import { sounds } from './soundEffects';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  vy: number;
}

export interface GameEngineState {
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    speed: number;
    health: number;
    maxHealth: number;
    score: number;
    keysCollected: MapEntity[];
    cluesCollected: MapEntity[];
    hasTreasure: boolean;
    invulnerableTimer: number;
    facing: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  };
  doors: MapEntity[];
  keys: MapEntity[];
  clues: MapEntity[];
  traps: TrapEntity[];
  potions: MapEntity[];
  treasure: MapEntity;
  exit: MapEntity;
  enemies: EnemyEntity[];
  map: number[][];
  particles: Particle[];
  floatingTexts: FloatingText[];
  currentFeatures: GameFeatures;
  mlResult: MLPredictionResult | null;
  activeNotification: { text: string; subtext?: string; type: 'info' | 'warn' | 'success' } | null;
  notificationTimer: number;
  status: 'PLAYING' | 'LEVEL_CLEARED' | 'GAME_OVER' | 'VICTORY';
  currentLevel: number;
  levelConfig: LevelConfig;
  explored: boolean[][];
  explorationPercent: number;
}

function dist(x1: number, y1: number, x2: number, y2: number): number {
  return Math.hypot(x1 - x2, y1 - y2);
}

export class GameEngine {
  state: GameEngineState;
  mlController: MLGameController;
  private lastStepSoundTime = 0;
  private lastRegenTime = 0;

  constructor(mlController: MLGameController) {
    this.mlController = mlController;
    this.state = this.createInitialState(1);
    this.revealExploredArea();
  }

  createInitialState(
    level: number = 1,
    preserveScore: number = 0,
    preserveHealth: number = 100
  ): GameEngineState {
    const config = getLevelConfig(level);
    const initialFeatures: GameFeatures = {
      health: preserveHealth,
      enemy_distance: 12.0,
      trap_distance: 8.0,
      treasure_distance: 25.0,
      exit_distance: 28.0,
      keys: 0,
      clues: 0,
      nearby_enemies: 0,
      nearby_traps: 0,
      nearby_obstacles: 2,
      has_key: 0,
      door_locked: 0,
      zone_type: 0,
      player_moving: 0,
    };

    return {
      currentLevel: level,
      levelConfig: config,
      player: {
        x: config.playerSpawn.x,
        y: config.playerSpawn.y,
        vx: 0,
        vy: 0,
        speed: 0.085,
        health: preserveHealth,
        maxHealth: 100,
        score: preserveScore,
        keysCollected: [],
        cluesCollected: [],
        hasTreasure: false,
        invulnerableTimer: 0,
        facing: 'DOWN',
      },
      doors: JSON.parse(JSON.stringify(config.doors)),
      keys: JSON.parse(JSON.stringify(config.keys)),
      clues: JSON.parse(JSON.stringify(config.clues)),
      traps: JSON.parse(JSON.stringify(config.traps)),
      potions: JSON.parse(JSON.stringify(config.potions)),
      treasure: JSON.parse(JSON.stringify(config.treasure)),
      exit: JSON.parse(JSON.stringify(config.exit)),
      enemies: JSON.parse(JSON.stringify(config.enemies)),
      map: config.map.map((row) => [...row]),
      particles: [],
      floatingTexts: [],
      currentFeatures: initialFeatures,
      mlResult: this.mlController.evaluate(initialFeatures),
      activeNotification: {
        text: `Level ${level}: ${config.name}`,
        subtext: `Difficulty: ${config.difficultyTitle} · ${config.description}`,
        type: 'info',
      },
      notificationTimer: 4.0,
      status: 'PLAYING',
      explored: Array.from({ length: config.map.length }, () =>
        new Array(config.map[0].length).fill(false)
      ),
      explorationPercent: 0,
    };
  }

  revealExploredArea(sightRadius: number = 6.0) {
    const { player, map, explored } = this.state;
    if (!explored || !map) return;
    const px = player.x;
    const py = player.y;
    const mapH = map.length;
    const mapW = map[0].length;
    const minR = Math.max(0, Math.floor(py - sightRadius));
    const maxR = Math.min(mapH - 1, Math.ceil(py + sightRadius));
    const minC = Math.max(0, Math.floor(px - sightRadius));
    const maxC = Math.min(mapW - 1, Math.ceil(px + sightRadius));

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (Math.hypot(px - (c + 0.5), py - (r + 0.5)) <= sightRadius) {
          if (explored[r]) {
            explored[r][c] = true;
          }
        }
      }
    }

    let totalExplored = 0;
    for (let r = 0; r < mapH; r++) {
      for (let c = 0; c < mapW; c++) {
        if (explored[r] && explored[r][c]) totalExplored++;
      }
    }
    this.state.explorationPercent = Math.round(
      (totalExplored / (mapH * mapW)) * 100
    );
  }

  loadLevel(levelNumber: number, preserveStats = false) {
    const prevScore = preserveStats ? this.state.player.score : 0;
    const prevHealth = preserveStats
      ? Math.min(100, this.state.player.health + 25)
      : 100;
    this.state = this.createInitialState(levelNumber, prevScore, prevHealth);
    this.revealExploredArea(this.state.levelConfig.torchRadius / 35);
    sounds.startAmbient();
  }

  advanceNextLevel() {
    this.loadLevel(this.state.currentLevel + 1, true);
  }

  restart(level: number = 1) {
    this.loadLevel(level, false);
  }

  addFloatingText(x: number, y: number, text: string, color: string = '#ffffff') {
    this.state.floatingTexts.push({
      id: Math.random().toString(),
      x,
      y,
      text,
      color,
      alpha: 1.0,
      vy: -0.02,
    });
  }

  showNotification(text: string, subtext?: string, type: 'info' | 'warn' | 'success' = 'info') {
    this.state.activeNotification = { text, subtext, type };
    this.state.notificationTimer = 3.5;
  }

  spawnParticles(x: number, y: number, color: string, count: number = 8) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.02 + Math.random() * 0.04;
      this.state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 2 + Math.random() * 3,
        alpha: 1.0,
        decay: 0.03 + Math.random() * 0.04,
      });
    }
  }

  // Feature vector extractor from game state
  extractFeatures(): GameFeatures {
    const { player, enemies, traps, treasure, exit, doors } = this.state;

    // Euclidean distances
    let enemyDist = 999;
    let nearbyEnemies = 0;
    for (const e of enemies) {
      const d = dist(player.x, player.y, e.x, e.y);
      if (d < enemyDist) enemyDist = d;
      if (d <= 4.5) nearbyEnemies++;
    }

    let trapDist = 999;
    let nearbyTraps = 0;
    for (const t of traps) {
      if (t.disarmed) continue;
      const d = dist(player.x, player.y, t.x + 0.5, t.y + 0.5);
      if (d < trapDist) trapDist = d;
      if (d <= 3.5) nearbyTraps++;
    }

    const treasureDist = player.hasTreasure
      ? 0
      : dist(player.x, player.y, treasure.x + 0.5, treasure.y + 0.5);
    const exitDist = dist(player.x, player.y, exit.x + 0.5, exit.y + 0.5);

    // Obstacles check in 3x3 surrounding cells
    let obstacles = 0;
    const px = Math.floor(player.x);
    const py = Math.floor(player.y);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const checkX = px + dx;
        const checkY = py + dy;
        if (
          checkY < 0 ||
          checkY >= this.state.map.length ||
          checkX < 0 ||
          checkX >= this.state.map[0].length ||
          this.state.map[checkY][checkX] === TileType.WALL
        ) {
          obstacles++;
        }
      }
    }

    // Door check: Is nearest door locked within 2.5 tiles?
    let doorLocked = 0;
    for (const d of doors) {
      if (d.locked && dist(player.x, player.y, d.x + 0.5, d.y + 0.5) <= 2.5) {
        doorLocked = 1;
        break;
      }
    }

    // Zone type estimation:
    // 0 = Normal / Entrance corridors
    // 1 = Central Hazard labyrinth (y between 5 and 18, x between 4 and 19)
    // 2 = Treasure Vault Sanctuary (x >= 20 and y >= 12)
    let zoneType = 0;
    if (player.x >= 20 && player.y >= 12) {
      zoneType = 2; // Vault
    } else if (player.y >= 5 && player.y <= 18 && player.x >= 4 && player.x <= 19) {
      zoneType = 1; // Hazard labyrinth
    }

    const isMoving = Math.abs(player.vx) > 0.001 || Math.abs(player.vy) > 0.001 ? 1 : 0;

    return {
      health: Math.round(player.health * 10) / 10,
      enemy_distance: Math.round(Math.min(30, enemyDist) * 10) / 10,
      trap_distance: Math.round(Math.min(30, trapDist) * 10) / 10,
      treasure_distance: Math.round(Math.min(30, treasureDist) * 10) / 10,
      exit_distance: Math.round(Math.min(30, exitDist) * 10) / 10,
      keys: player.keysCollected.length,
      clues: player.cluesCollected.length,
      nearby_enemies: nearbyEnemies,
      nearby_traps: nearbyTraps,
      nearby_obstacles: obstacles,
      has_key: player.keysCollected.length > 0 ? 1 : 0,
      door_locked: doorLocked,
      zone_type: zoneType,
      player_moving: isMoving,
    };
  }

  // Check wall / door collision for a circular bounding box
  private isPassable(worldX: number, worldY: number, radius: number = 0.3): boolean {
    const minTileX = Math.floor(worldX - radius);
    const maxTileX = Math.floor(worldX + radius);
    const minTileY = Math.floor(worldY - radius);
    const maxTileY = Math.floor(worldY + radius);

    for (let ty = minTileY; ty <= maxTileY; ty++) {
      for (let tx = minTileX; tx <= maxTileX; tx++) {
        if (
          ty < 0 ||
          ty >= this.state.map.length ||
          tx < 0 ||
          tx >= this.state.map[0].length
        ) {
          return false;
        }

        const tile = this.state.map[ty][tx];
        if (tile === TileType.WALL) return false;

        // Check if locked door occupies this tile
        const door = this.state.doors.find((d) => d.x === tx && d.y === ty && d.locked);
        if (door) return false;
      }
    }
    return true;
  }

  // Handle player inputs (dx, dy from -1 to 1)
  updateInput(inputX: number, inputY: number, isSprinting: boolean = false) {
    if (this.state.status !== 'PLAYING') return;

    const modifier = this.state.mlResult?.controllerAction.playerModifier.speedMultiplier || 1.0;
    const sprintMod = isSprinting ? 1.4 : 1.0;
    const baseSpeed = this.state.player.speed * modifier * sprintMod;

    if (inputX !== 0 && inputY !== 0) {
      // Normalize diagonal
      const norm = Math.SQRT1_2;
      this.state.player.vx = inputX * baseSpeed * norm;
      this.state.player.vy = inputY * baseSpeed * norm;
    } else {
      this.state.player.vx = inputX * baseSpeed;
      this.state.player.vy = inputY * baseSpeed;
    }

    if (inputX > 0) this.state.player.facing = 'RIGHT';
    else if (inputX < 0) this.state.player.facing = 'LEFT';
    else if (inputY > 0) this.state.player.facing = 'DOWN';
    else if (inputY < 0) this.state.player.facing = 'UP';

    // Spawn subtle dust/dash particle when sprinting
    if (isSprinting && (inputX !== 0 || inputY !== 0) && Math.random() < 0.25) {
      this.spawnParticles(this.state.player.x, this.state.player.y + 0.3, '#38bdf8', 1);
    }
  }

  // Interactivity trigger (e.g. press 'E' or Spacebar or click Interact)
  interact() {
    if (this.state.status !== 'PLAYING') return;
    const { player, doors, clues, traps } = this.state;

    // 1. Check nearby doors to unlock
    for (const door of doors) {
      if (door.locked && dist(player.x, player.y, door.x + 0.5, door.y + 0.5) <= 1.4) {
        if (player.keysCollected.length > 0) {
          // Consume key and unlock
          const usedKey = player.keysCollected.pop()!;
          door.locked = false;
          player.score += 250;
          sounds.playUnlockDoor();
          this.spawnParticles(door.x + 0.5, door.y + 0.5, '#fbbf24', 16);
          this.addFloatingText(door.x + 0.5, door.y + 0.2, 'DOOR UNLOCKED! +250', '#fbbf24');
          this.showNotification(
            `Unlocked ${door.label}`,
            `Used ${usedKey.label} to release the mechanism.`,
            'success'
          );
          return;
        } else {
          sounds.playEnemyAttack();
          this.addFloatingText(door.x + 0.5, door.y + 0.2, 'LOCKED! KEY NEEDED', '#f87171');
          this.showNotification('Door is Locked', door.hintText || 'Find a key to open.', 'warn');
          return;
        }
      }
    }

    // 2. Check nearby clues to inspect
    for (const clue of clues) {
      if (!clue.collected && dist(player.x, player.y, clue.x + 0.5, clue.y + 0.5) <= 1.4) {
        clue.collected = true;
        player.cluesCollected.push(clue);
        player.score += 150;
        sounds.playPickupClue();
        this.spawnParticles(clue.x + 0.5, clue.y + 0.5, '#c084fc', 14);
        this.addFloatingText(clue.x + 0.5, clue.y + 0.2, '+150 CLUE DECIPHERED', '#c084fc');
        this.showNotification(clue.label || 'Ancient Rune', clue.hintText, 'success');
        return;
      }
    }

    // 3. Defuse nearby trap if defusable according to ML controller
    const canDefuse = this.state.mlResult?.controllerAction.trapModifier.defusable;
    if (canDefuse) {
      for (const trap of traps) {
        if (!trap.disarmed && dist(player.x, player.y, trap.x + 0.5, trap.y + 0.5) <= 1.5) {
          trap.disarmed = true;
          player.score += 100;
          sounds.playPickupKey();
          this.spawnParticles(trap.x + 0.5, trap.y + 0.5, '#34d399', 12);
          this.addFloatingText(trap.x + 0.5, trap.y + 0.2, 'TRAP DEFUSED! +100', '#34d399');
          this.showNotification(
            'Trap Disarmed',
            'Safe Zone ML detection enabled safe disarm.',
            'success'
          );
          return;
        }
      }
    }
  }

  // Main 60 FPS tick
  tick(dt: number) {
    if (this.state.status !== 'PLAYING') return;

    const { player, enemies, traps, keys, clues, potions, treasure, exit } = this.state;
    const now = performance.now();

    // 1. Player Movement with slide collision detection
    if (player.vx !== 0 || player.vy !== 0) {
      const nextX = player.x + player.vx;
      const nextY = player.y + player.vy;

      // Try full move
      if (this.isPassable(nextX, nextY)) {
        player.x = nextX;
        player.y = nextY;
      } else {
        // Horizontal slide
        if (this.isPassable(nextX, player.y)) {
          player.x = nextX;
        }
        // Vertical slide
        if (this.isPassable(player.x, nextY)) {
          player.y = nextY;
        }
      }

      // Footstep sound throttle
      if (now - this.lastStepSoundTime > 320) {
        sounds.playStep();
        this.lastStepSoundTime = now;
      }
    }

    // Decay player speed if no continuous input
    player.vx *= 0.7;
    player.vy *= 0.7;

    // Update discovered maze areas around player
    this.revealExploredArea();

    // Invulnerability timer decay
    if (player.invulnerableTimer > 0) {
      player.invulnerableTimer -= dt;
    }

    // Notification timer decay
    if (this.state.notificationTimer > 0) {
      this.state.notificationTimer -= dt;
      if (this.state.notificationTimer <= 0) {
        this.state.activeNotification = null;
      }
    }

    // 2. ML Real-Time Inference Cycle
    const newFeatures = this.extractFeatures();
    this.state.currentFeatures = newFeatures;
    const newMLResult = this.mlController.evaluate(newFeatures);
    this.state.mlResult = newMLResult;

    // Sync ambient sound to LDA Zone
    sounds.setAmbientZone(newMLResult.ldaZone);

    // Passive health regen in sanctuary / safe zone
    const regen = newMLResult.controllerAction.playerModifier.passiveHealthRegen;
    if (regen > 0 && now - this.lastRegenTime > 1000) {
      if (player.health < player.maxHealth) {
        player.health = Math.min(player.maxHealth, player.health + regen);
        this.spawnParticles(player.x, player.y, '#34d399', 2);
      }
      this.lastRegenTime = now;
    }

    // 3. Enemy AI and Movement
    const enemyMod = newMLResult.controllerAction.enemyModifier;
    for (const enemy of enemies) {
      const dToPlayer = dist(enemy.x, enemy.y, player.x, player.y);
      const isAggro = dToPlayer <= enemyMod.aggroRange;
      enemy.aggro = isAggro;

      let targetX = 0;
      let targetY = 0;

      if (isAggro && enemyMod.mode !== 'PASSIVE') {
        // Stalk player directly
        targetX = player.x;
        targetY = player.y;
      } else {
        // Patrol path
        const currentWaypoint = enemy.patrolPoints[enemy.currentPatrolIdx];
        targetX = currentWaypoint[0] + 0.5;
        targetY = currentWaypoint[1] + 0.5;

        if (dist(enemy.x, enemy.y, targetX, targetY) < 0.25) {
          enemy.currentPatrolIdx = (enemy.currentPatrolIdx + 1) % enemy.patrolPoints.length;
        }
      }

      // Move toward target
      const angle = Math.atan2(targetY - enemy.y, targetX - enemy.x);
      const currentSpeed = enemy.baseSpeed * enemyMod.speedMultiplier;
      const stepX = Math.cos(angle) * currentSpeed;
      const stepY = Math.sin(angle) * currentSpeed;

      const nextEnemyX = enemy.x + stepX;
      const nextEnemyY = enemy.y + stepY;

      if (this.isPassable(nextEnemyX, nextEnemyY, 0.25)) {
        enemy.x = nextEnemyX;
        enemy.y = nextEnemyY;
      } else if (this.isPassable(nextEnemyX, enemy.y, 0.25)) {
        enemy.x = nextEnemyX;
      } else if (this.isPassable(enemy.x, nextEnemyY, 0.25)) {
        enemy.y = nextEnemyY;
      }

      // Update facing
      if (Math.abs(stepX) > Math.abs(stepY)) {
        enemy.facing = stepX > 0 ? 'RIGHT' : 'LEFT';
      } else {
        enemy.facing = stepY > 0 ? 'DOWN' : 'UP';
      }

      // Check collision with player
      if (dToPlayer < 0.65 && player.invulnerableTimer <= 0) {
        // Damage player
        const damage = enemyMod.mode === 'AMBUSH' ? 24 : 16;
        player.health -= damage;
        player.invulnerableTimer = 1.0;
        sounds.playEnemyAttack();
        this.spawnParticles(player.x, player.y, '#ef4444', 16);
        this.addFloatingText(player.x, player.y - 0.2, `-${damage} HP`, '#ef4444');
        this.showNotification('Ambushed by Stalker!', `Received -${damage} damage.`, 'warn');

        if (player.health <= 0) {
          player.health = 0;
          this.state.status = 'GAME_OVER';
          sounds.playGameOver();
          return;
        }
      }
    }

    // 4. Trap Logic & Proximity
    const trapMod = newMLResult.controllerAction.trapModifier;
    for (const trap of traps) {
      if (trap.disarmed) continue;
      trap.pulsePhase += dt * 4;

      const d = dist(player.x, player.y, trap.x + 0.5, trap.y + 0.5);
      if (d <= trap.triggerRadius) {
        if (player.invulnerableTimer <= 0) {
          const rawDmg = trap.damage * trapMod.lethalMultiplier;
          const damage = Math.round(rawDmg);
          player.health -= damage;
          player.invulnerableTimer = 1.2;
          sounds.playTrapDamage();
          this.spawnParticles(trap.x + 0.5, trap.y + 0.5, '#f59e0b', 18);
          this.addFloatingText(player.x, player.y - 0.2, `-${damage} HP TRAP!`, '#f59e0b');
          this.showNotification(
            'Trap Triggered!',
            `CART detected TRAP in ${newMLResult.ldaZone}: -${damage} HP`,
            'warn'
          );

          if (player.health <= 0) {
            player.health = 0;
            this.state.status = 'GAME_OVER';
            sounds.playGameOver();
            return;
          }
        }
      }
    }

    // 5. Item pickups (Keys, Potions, Clues, Treasure)
    for (const key of keys) {
      if (!key.collected && dist(player.x, player.y, key.x + 0.5, key.y + 0.5) <= 0.7) {
        key.collected = true;
        player.keysCollected.push(key);
        player.score += 100;
        sounds.playPickupKey();
        this.spawnParticles(key.x + 0.5, key.y + 0.5, '#facc15', 14);
        this.addFloatingText(key.x + 0.5, key.y + 0.2, `KEY ACQUIRED! +100`, '#facc15');
        this.showNotification(`Found ${key.label}!`, key.hintText, 'success');
      }
    }

    for (const potion of potions) {
      if (!potion.collected && dist(player.x, player.y, potion.x + 0.5, potion.y + 0.5) <= 0.7) {
        potion.collected = true;
        player.health = Math.min(player.maxHealth, player.health + 35);
        sounds.playPickupKey();
        this.spawnParticles(potion.x + 0.5, potion.y + 0.5, '#10b981', 12);
        this.addFloatingText(potion.x + 0.5, potion.y + 0.2, '+35 HP HEALED', '#10b981');
        this.showNotification('Health Elixir Consumed', 'Vitality restored +35 HP', 'success');
      }
    }

    for (const clue of clues) {
      if (!clue.collected && dist(player.x, player.y, clue.x + 0.5, clue.y + 0.5) <= 0.7) {
        clue.collected = true;
        player.cluesCollected.push(clue);
        player.score += 150;
        sounds.playPickupClue();
        this.spawnParticles(clue.x + 0.5, clue.y + 0.5, '#a855f7', 14);
        this.addFloatingText(clue.x + 0.5, clue.y + 0.2, '+150 CLUE DECIPHERED', '#a855f7');
        this.showNotification(clue.label || 'Ancient Rune', clue.hintText, 'success');
      }
    }

    // 6. Treasure pickup
    if (!treasure.collected && dist(player.x, player.y, treasure.x + 0.5, treasure.y + 0.5) <= 0.8) {
      treasure.collected = true;
      player.hasTreasure = true;
      player.score += 1000;
      exit.active = true;
      sounds.playTreasure();
      this.spawnParticles(treasure.x + 0.5, treasure.y + 0.5, '#fbbf24', 30);
      this.addFloatingText(treasure.x + 0.5, treasure.y + 0.2, 'GOLDEN RELIC! +1000', '#fbbf24');
      this.showNotification(
        'MAJOR OBJECTIVE ACQUIRED!',
        'The Golden Relic has activated the Exit Portal. Escape now!',
        'success'
      );
    }

    // 7. Exit threshold check
    if (exit.active && dist(player.x, player.y, exit.x + 0.5, exit.y + 0.5) <= 0.85) {
      if (this.state.currentLevel < 3) {
        this.state.status = 'LEVEL_CLEARED';
        player.score += 1500;
        sounds.playVictory();
        this.addFloatingText(exit.x + 0.5, exit.y + 0.2, 'LEVEL CLEARED! +1500', '#34d399');
        this.showNotification(
          `Level ${this.state.currentLevel} Conquered!`,
          'Gateway to the next labyrinth open.',
          'success'
        );
      } else {
        this.state.status = 'VICTORY';
        player.score += 3000;
        sounds.playVictory();
        this.addFloatingText(exit.x + 0.5, exit.y + 0.2, 'GRAND VICTORY! +3000', '#34d399');
        this.showNotification('GRAND VICTORY ACHIEVED!', 'You conquered all levels of MindMaze!', 'success');
      }
      return;
    }

    // 8. Update Particles
    for (let i = this.state.particles.length - 1; i >= 0; i--) {
      const p = this.state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        this.state.particles.splice(i, 1);
      }
    }

    // 9. Update Floating Texts
    for (let i = this.state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.state.floatingTexts[i];
      ft.y += ft.vy;
      ft.alpha -= 0.015;
      if (ft.alpha <= 0) {
        this.state.floatingTexts.splice(i, 1);
      }
    }
  }
}
