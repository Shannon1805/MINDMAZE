import React, { useEffect, useRef } from 'react';
import { GameEngine } from '../game/gameEngine';
import { TileType, TILE_SIZE } from '../game/mapData';

interface GameCanvasProps {
  engine: GameEngine;
  onInteract: () => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ engine, onInteract }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    const render = (time: number) => {
      const dt = Math.min(0.1, (time - lastTime) / 1000);
      lastTime = time;

      // Update engine
      engine.tick(dt);

      // Render frame
      drawScene(ctx, canvas.width, canvas.height, engine);

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [engine]);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-slate-950 overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        width={960}
        height={600}
        className="w-full h-full max-w-[1100px] max-h-[720px] object-contain rounded-xl shadow-2xl border border-slate-800"
        tabIndex={0}
      />

      {/* Interactive prompt overlay for keys/clues/doors */}
      {engine.state.status === 'PLAYING' && engine.state.mlResult && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none flex items-center gap-3">
          {engine.state.mlResult.controllerAction.interactionAvailable.canUnlockDoor && (
            <div className="bg-amber-950/90 border border-amber-500/50 text-amber-200 px-4 py-1.5 rounded-lg text-xs font-semibold shadow-lg backdrop-blur-sm animate-pulse flex items-center gap-2 pointer-events-auto">
              <span>Press [SPACE] or Click:</span>
              <button
                onClick={onInteract}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded cursor-pointer transition-colors"
              >
                Unlock Door
              </button>
            </div>
          )}

          {engine.state.mlResult.controllerAction.trapModifier.defusable && (
            <div className="bg-emerald-950/90 border border-emerald-500/50 text-emerald-200 px-4 py-1.5 rounded-lg text-xs font-semibold shadow-lg backdrop-blur-sm flex items-center gap-2 pointer-events-auto">
              <span>Safe Zone Defusal:</span>
              <button
                onClick={onInteract}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-2 py-0.5 rounded cursor-pointer transition-colors"
              >
                Disarm Trap
              </button>
            </div>
          )}
        </div>
      )}

      {/* Floating active game notification */}
      {engine.state.activeNotification && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none transition-all duration-300">
          <div
            className={`px-4 py-2 rounded-lg border backdrop-blur-md shadow-xl text-center max-w-md ${
              engine.state.activeNotification.type === 'warn'
                ? 'bg-rose-950/90 border-rose-500/50 text-rose-200'
                : engine.state.activeNotification.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
                : 'bg-slate-900/90 border-slate-700 text-slate-200'
            }`}
          >
            <div className="text-sm font-semibold tracking-wide">
              {engine.state.activeNotification.text}
            </div>
            {engine.state.activeNotification.subtext && (
              <div className="text-xs text-slate-400 mt-0.5">
                {engine.state.activeNotification.subtext}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Canvas Drawing Pipeline
function drawScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  engine: GameEngine
) {
  const { player, map, doors, keys, clues, traps, potions, treasure, exit, enemies, particles, floatingTexts, mlResult } =
    engine.state;

  // Clear background
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, width, height);

  // Smooth camera following player
  const cameraX = player.x * TILE_SIZE - width / 2;
  const cameraY = player.y * TILE_SIZE - height / 2;

  ctx.save();
  ctx.translate(-cameraX, -cameraY);

  const startTileX = Math.max(0, Math.floor(cameraX / TILE_SIZE) - 1);
  const endTileX = Math.min(map[0].length, Math.ceil((cameraX + width) / TILE_SIZE) + 1);
  const startTileY = Math.max(0, Math.floor(cameraY / TILE_SIZE) - 1);
  const endTileY = Math.min(map.length, Math.ceil((cameraY + height) / TILE_SIZE) + 1);

  // 1. Draw Maze Tiles (Floor & Walls)
  for (let y = startTileY; y < endTileY; y++) {
    for (let x = startTileX; x < endTileX; x++) {
      const tile = map[y][x];
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      if (tile === TileType.WALL) {
        // Wall block
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // Brick mortar pattern
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);

        // 3D Wall top highlight
        ctx.fillStyle = '#334155';
        ctx.fillRect(px, py, TILE_SIZE, 3);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px, py + TILE_SIZE - 3, TILE_SIZE, 3);
      } else {
        // Floor tile
        const isHazardChamber = x >= 4 && x <= 19 && y >= 5 && y <= 18;
        const isVaultChamber = x >= 20 && y >= 12;

        if (isVaultChamber) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#142820' : '#0e1e17';
        } else if (isHazardChamber) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#22161b' : '#1a1014';
        } else {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#111827' : '#0d131f';
        }

        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // Subtle tile boundary
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  // 2. Draw Traps
  const time = performance.now() * 0.003;
  for (const trap of traps) {
    const tx = trap.x * TILE_SIZE;
    const ty = trap.y * TILE_SIZE;

    if (trap.disarmed) {
      // Disarmed plate
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx + 4, ty + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.strokeRect(tx + 4, ty + 4, TILE_SIZE - 8, TILE_SIZE - 8);

      // Green check
      ctx.fillStyle = '#10b981';
      ctx.font = '10px monospace';
      ctx.fillText('✓', tx + 12, ty + 20);
    } else {
      // Armed spike trap
      const pulse = Math.sin(trap.pulsePhase) * 0.5 + 0.5;
      ctx.fillStyle = trap.armed ? '#451a1a' : '#2d1b1b';
      ctx.fillRect(tx + 4, ty + 4, TILE_SIZE - 8, TILE_SIZE - 8);

      ctx.strokeStyle = trap.armed
        ? `rgba(239, 68, 68, ${0.5 + pulse * 0.5})`
        : '#b45309';
      ctx.lineWidth = 2;
      ctx.strokeRect(tx + 4, ty + 4, TILE_SIZE - 8, TILE_SIZE - 8);

      // Spikes
      ctx.fillStyle = trap.armed ? '#ef4444' : '#f59e0b';
      for (let sx = 8; sx <= 24; sx += 8) {
        for (let sy = 8; sy <= 24; sy += 8) {
          ctx.beginPath();
          ctx.arc(tx + sx, ty + sy, 2 + pulse, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // 3. Draw Doors
  for (const door of doors) {
    const dx = door.x * TILE_SIZE;
    const dy = door.y * TILE_SIZE;

    if (door.locked) {
      // Heavy iron gate
      ctx.fillStyle = '#475569';
      ctx.fillRect(dx, dy, TILE_SIZE, TILE_SIZE);

      // Vertical iron bars
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      for (let bx = 6; bx <= 26; bx += 7) {
        ctx.beginPath();
        ctx.moveTo(dx + bx, dy);
        ctx.lineTo(dx + bx, dy + TILE_SIZE);
        ctx.stroke();
      }

      // Padlock
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(dx + 16, dy + 16, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Open archway with portal glow
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(dx + 4, dy + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(dx + 4, dy + 4, TILE_SIZE - 8, TILE_SIZE - 8);
    }
  }

  // 4. Draw Collectibles (Keys, Potions, Clues, Treasure, Exit)
  for (const key of keys) {
    if (key.collected) continue;
    const kx = key.x * TILE_SIZE + 16;
    const ky = key.y * TILE_SIZE + 16 + Math.sin(time * 2 + key.x) * 3;

    // Glowing key
    ctx.save();
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(kx, ky - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(kx - 1.5, ky - 4, 3, 10);
    ctx.fillRect(kx - 1.5, ky + 2, 5, 2.5);
    ctx.restore();
  }

  for (const potion of potions) {
    if (potion.collected) continue;
    const px = potion.x * TILE_SIZE + 16;
    const py = potion.y * TILE_SIZE + 16 + Math.sin(time * 2 + potion.x) * 2;

    ctx.save();
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(px, py + 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#34d399';
    ctx.fillRect(px - 2, py - 6, 4, 5);
    ctx.restore();
  }

  for (const clue of clues) {
    if (clue.collected) continue;
    const cx = clue.x * TILE_SIZE + 16;
    const cy = clue.y * TILE_SIZE + 16 + Math.sin(time * 1.5 + clue.x) * 2;

    // Ancient stone tablet with glowing glyph
    ctx.save();
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#3b0764';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx - 8, cy - 9, 16, 18);
    ctx.strokeRect(cx - 8, cy - 9, 16, 18);

    // Glowing rune
    ctx.fillStyle = '#e9d5ff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ᚱ', cx, cy);
    ctx.restore();
  }

  // Draw Treasure
  if (!treasure.collected) {
    const rx = treasure.x * TILE_SIZE + 16;
    const ry = treasure.y * TILE_SIZE + 16 + Math.sin(time * 3) * 3;

    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 20;

    // Radiant halo
    const grad = ctx.createRadialGradient(rx, ry, 2, rx, ry, 24);
    grad.addColorStop(0, 'rgba(251, 191, 36, 0.4)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(rx, ry, 24, 0, Math.PI * 2);
    ctx.fill();

    // Golden chest
    ctx.fillStyle = '#b45309';
    ctx.fillRect(rx - 10, ry - 7, 20, 14);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(rx - 11, ry - 9, 22, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(rx - 2, ry - 3, 4, 4);
    ctx.restore();
  }

  // Draw Exit Portal
  const ex = exit.x * TILE_SIZE + 16;
  const ey = exit.y * TILE_SIZE + 16;

  ctx.save();
  if (exit.active) {
    ctx.shadowColor = '#34d399';
    ctx.shadowBlur = 25;
    const rot = time * 3;
    ctx.translate(ex, ey);
    ctx.rotate(rot);

    // Swirling portal
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = i % 2 === 0 ? '#10b981' : '#6ee7b7';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Inactive sealed portal
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ex, ey, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', ex, ey);
  }
  ctx.restore();

  // 5. Draw Enemies
  for (const enemy of enemies) {
    const exWorld = enemy.x * TILE_SIZE;
    const eyWorld = enemy.y * TILE_SIZE;

    ctx.save();
    ctx.shadowColor = enemy.aggro ? '#ef4444' : '#818cf8';
    ctx.shadowBlur = enemy.aggro ? 15 : 6;

    // Body shadow aura
    ctx.fillStyle = enemy.aggro ? 'rgba(239, 68, 68, 0.25)' : 'rgba(99, 102, 241, 0.15)';
    ctx.beginPath();
    ctx.arc(exWorld, eyWorld, 14, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = enemy.aggro ? '#991b1b' : '#312e81';
    ctx.beginPath();
    ctx.arc(exWorld, eyWorld, 9, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Eyes
    const eyeOffset = enemy.facing === 'RIGHT' ? 3 : enemy.facing === 'LEFT' ? -3 : 0;
    const eyeOffsetY = enemy.facing === 'DOWN' ? 2 : enemy.facing === 'UP' ? -2 : 0;
    ctx.fillStyle = enemy.aggro ? '#fef08a' : '#c7d2fe';
    ctx.beginPath();
    ctx.arc(exWorld - 3 + eyeOffset, eyWorld - 2 + eyeOffsetY, 1.8, 0, Math.PI * 2);
    ctx.arc(exWorld + 3 + eyeOffset, eyWorld - 2 + eyeOffsetY, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Aggro Exclamation Alert
    if (enemy.aggro) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', exWorld, eyWorld - 14);
    }
    ctx.restore();
  }

  // 6. Draw Player
  const pxWorld = player.x * TILE_SIZE;
  const pyWorld = player.y * TILE_SIZE;

  // Flash when invulnerable
  if (player.invulnerableTimer <= 0 || Math.floor(performance.now() / 80) % 2 === 0) {
    ctx.save();
    // Adventurer Cloak
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;

    // Cape / body
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(pxWorld, pyWorld, 9, 0, Math.PI * 2);
    ctx.fill();

    // Head / Hood
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(pxWorld, pyWorld - 2, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Gaze direction
    let gx = 0, gy = 0;
    if (player.facing === 'RIGHT') gx = 3;
    if (player.facing === 'LEFT') gx = -3;
    if (player.facing === 'DOWN') gy = 3;
    if (player.facing === 'UP') gy = -3;

    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.arc(pxWorld + gx, pyWorld + gy - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Torch lantern held by player
    const torchX = pxWorld + (player.facing === 'LEFT' ? -8 : 8);
    const torchY = pyWorld + 4;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(torchX, torchY, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. Draw Particles
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x * TILE_SIZE, p.y * TILE_SIZE, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 8. Draw Floating Damage / Score Texts
  for (const ft of floatingTexts) {
    ctx.save();
    ctx.globalAlpha = ft.alpha;
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x * TILE_SIZE, ft.y * TILE_SIZE);
    ctx.restore();
  }

  // Restore camera transform before fog/lighting overlay
  ctx.restore();

  // 9. Fog of War & Torch Lighting Shader
  // Screen center corresponds to player position
  const screenPlayerX = width / 2;
  const screenPlayerY = height / 2;

  const fogRadius = engine.state.levelConfig?.torchRadius || 240;
  const torchGrad = ctx.createRadialGradient(
    screenPlayerX,
    screenPlayerY,
    30,
    screenPlayerX,
    screenPlayerY,
    fogRadius
  );

  torchGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  torchGrad.addColorStop(0.65, 'rgba(6, 11, 22, 0.45)');
  torchGrad.addColorStop(1, 'rgba(4, 7, 15, 0.94)');

  ctx.fillStyle = torchGrad;
  ctx.fillRect(0, 0, width, height);

  // 10. Ambient Zone Vignette Shift (influenced by LDA prediction)
  if (mlResult?.ldaZone === 'DANGER_ZONE') {
    const dangerVignette = ctx.createRadialGradient(
      screenPlayerX,
      screenPlayerY,
      120,
      screenPlayerX,
      screenPlayerY,
      width / 1.5
    );
    dangerVignette.addColorStop(0, 'rgba(239, 68, 68, 0)');
    dangerVignette.addColorStop(1, 'rgba(153, 27, 27, 0.35)');
    ctx.fillStyle = dangerVignette;
    ctx.fillRect(0, 0, width, height);
  } else if (mlResult?.ldaZone === 'TREASURE_ZONE') {
    const treasureVignette = ctx.createRadialGradient(
      screenPlayerX,
      screenPlayerY,
      120,
      screenPlayerX,
      screenPlayerY,
      width / 1.5
    );
    treasureVignette.addColorStop(0, 'rgba(251, 191, 36, 0)');
    treasureVignette.addColorStop(1, 'rgba(217, 119, 6, 0.2)');
    ctx.fillStyle = treasureVignette;
    ctx.fillRect(0, 0, width, height);
  }
}
