import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Maximize2,
  Minimize2,
  Eye,
} from 'lucide-react';
import { GameEngineState } from '../game/gameEngine';
import { TileType } from '../game/mapData';

interface MinimapProps {
  state: GameEngineState;
}

export const Minimap: React.FC<MinimapProps> = ({ state }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const {
    player,
    map,
    explored,
    explorationPercent,
    keys,
    doors,
    clues,
    treasure,
    exit,
    enemies,
    mlResult,
  } = state;

  const mapW = map[0].length;
  const mapH = map.length;

  // Scale: Compact (192 x 144) vs Expanded (260 x 195)
  const scale = isExpanded ? 7.5 : 5.5;
  const canvasWidth = Math.round(mapW * scale);
  const canvasHeight = Math.round(mapH * scale);

  // Sector identification
  let sectorName = 'Northwest Passages';
  if (player.x >= 20 && player.y >= 12) {
    sectorName = 'Sanctuary Vault';
  } else if (player.y >= 5 && player.y <= 18 && player.x >= 4 && player.x <= 19) {
    sectorName = 'Hazard Labyrinth';
  } else if (player.x >= 18 && player.y <= 6) {
    sectorName = 'Northeast Alcove';
  } else if (player.y >= 18) {
    sectorName = 'Southeast Gate Path';
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !explored) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear background: Unexplored pitch-black mystery
    ctx.fillStyle = '#060913';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 1. Draw Explored Floor and Walls
    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const isTileExplored = explored[y] && explored[y][x];

        if (!isTileExplored) {
          // Unexplored grid texture: subtle micro dots for boundary reference
          if (x % 4 === 0 && y % 4 === 0) {
            ctx.fillStyle = 'rgba(30, 41, 59, 0.4)';
            ctx.fillRect(x * scale + scale / 2 - 0.5, y * scale + scale / 2 - 0.5, 1, 1);
          }
          continue;
        }

        const tile = map[y][x];
        const px = x * scale;
        const py = y * scale;

        if (tile === TileType.WALL) {
          // Explored wall
          ctx.fillStyle = '#334155';
          ctx.fillRect(px, py, scale, scale);

          // Subtle frontier highlight on wall top
          ctx.fillStyle = '#475569';
          ctx.fillRect(px, py, scale, 1);
        } else {
          // Explored open corridor/room
          const isVault = x >= 20 && y >= 12;
          const isHazard = x >= 4 && x <= 19 && y >= 5 && y <= 18;

          if (isVault) {
            ctx.fillStyle = '#0e231b';
          } else if (isHazard) {
            ctx.fillStyle = '#22151d';
          } else {
            ctx.fillStyle = '#0f172a';
          }

          ctx.fillRect(px, py, scale, scale);

          // Tile boundary hairline
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
          ctx.lineWidth = 0.5;
          ctx.strokeRect(px, py, scale, scale);
        }
      }
    }

    // 2. Draw Discovered Entities (only if their tile has been explored)
    // Doors
    for (const d of doors) {
      if (explored[d.y] && explored[d.y][d.x]) {
        ctx.fillStyle = d.locked ? '#f59e0b' : '#10b981';
        ctx.fillRect(d.x * scale + 1, d.y * scale + 1, scale - 2, scale - 2);
      }
    }

    // Keys
    for (const k of keys) {
      if (!k.collected && explored[k.y] && explored[k.y][k.x]) {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(k.x * scale + scale / 2, k.y * scale + scale / 2, scale * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Clues
    for (const c of clues) {
      if (!c.collected && explored[c.y] && explored[c.y][c.x]) {
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(
          c.x * scale + scale * 0.2,
          c.y * scale + scale * 0.2,
          scale * 0.6,
          scale * 0.6
        );
      }
    }

    // Treasure
    if (!treasure.collected && explored[treasure.y] && explored[treasure.y][treasure.x]) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(
        treasure.x * scale + scale / 2,
        treasure.y * scale + scale / 2,
        scale * 0.45,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Exit portal
    if (explored[exit.y] && explored[exit.y][exit.x]) {
      ctx.fillStyle = exit.active ? '#34d399' : '#64748b';
      ctx.beginPath();
      ctx.arc(exit.x * scale + scale / 2, exit.y * scale + scale / 2, scale * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stalker Enemies (radar blip if explored tile OR if detected by CART: ENEMY)
    const isEnemyAlert = mlResult?.cartEvent === 'ENEMY';
    for (const e of enemies) {
      const eTileX = Math.floor(e.x);
      const eTileY = Math.floor(e.y);
      const isVisibleOnRadar =
        (explored[eTileY] && explored[eTileY][eTileX]) || isEnemyAlert;

      if (isVisibleOnRadar) {
        ctx.fillStyle = e.aggro ? '#ef4444' : '#818cf8';
        ctx.beginPath();
        ctx.arc(e.x * scale, e.y * scale, scale * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Draw Player Current Position & Direction
    const playerScreenX = player.x * scale;
    const playerScreenY = player.y * scale;

    // Pulsing radar sweep around player
    const now = performance.now() * 0.003;
    const pulseRad = (scale * 1.2) + (Math.sin(now * 3) * 0.5 + 0.5) * (scale * 0.8);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(playerScreenX, playerScreenY, pulseRad, 0, Math.PI * 2);
    ctx.stroke();

    // Directional sight cone / arrow
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(playerScreenX, playerScreenY, scale * 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Heading pointer
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(playerScreenX, playerScreenY);
    let headX = playerScreenX;
    let headY = playerScreenY;
    const headLen = scale * 0.75;

    if (player.facing === 'UP') headY -= headLen;
    else if (player.facing === 'DOWN') headY += headLen;
    else if (player.facing === 'LEFT') headX -= headLen;
    else if (player.facing === 'RIGHT') headX += headLen;

    ctx.lineTo(headX, headY);
    ctx.stroke();
  }, [
    scale,
    canvasWidth,
    canvasHeight,
    mapW,
    mapH,
    map,
    explored,
    player.x,
    player.y,
    player.facing,
    keys,
    doors,
    clues,
    treasure,
    exit,
    enemies,
    mlResult?.cartEvent,
  ]);

  if (isCollapsed) {
    return (
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 pointer-events-auto select-none">
        <button
          onClick={() => setIsCollapsed(false)}
          className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700/80 rounded-xl text-xs font-mono backdrop-blur-md shadow-lg transition-colors cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5 text-cyan-400" />
          <span>MAP ({explorationPercent}%)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 pointer-events-auto select-none">
      <div className="bg-slate-950/85 backdrop-blur-md border border-slate-800/90 rounded-2xl p-2.5 shadow-2xl transition-all duration-200 text-slate-200 max-w-[320px]">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/80 text-[11px] font-mono">
          <div className="flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-bold tracking-wider text-slate-100 uppercase">
              Tactical Radar
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="tabular-nums text-cyan-300 font-semibold">
              {explorationPercent}%
            </span>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              title={isExpanded ? 'Compact View' : 'Expand View'}
              className="p-1 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
            >
              {isExpanded ? (
                <Minimize2 className="w-3 h-3" />
              ) : (
                <Maximize2 className="w-3 h-3" />
              )}
            </button>
            <button
              onClick={() => setIsCollapsed(true)}
              title="Collapse Mini-map"
              className="p-1 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
            >
              <Eye className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Sector Name & Exploration Progress Bar */}
        <div className="mb-2">
          <div className="flex justify-between items-center text-[10px] text-slate-400 mb-1">
            <span className="truncate max-w-[150px] font-medium text-slate-300">
              L{state.currentLevel}: {sectorName}
            </span>
            <span className="font-mono tabular-nums text-slate-400">
              X:{Math.floor(player.x)} Y:{Math.floor(player.y)}
            </span>
          </div>
          <div className="w-full bg-slate-800/90 h-1 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-400 transition-all duration-300"
              style={{ width: `${explorationPercent}%` }}
            />
          </div>
        </div>

        {/* Radar Canvas with Explored Boundaries */}
        <div className="relative rounded-lg overflow-hidden border border-slate-800/80 bg-slate-950 flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            className="block"
          />

          {/* Subtle grid corner reticle styling */}
          <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-cyan-500/40 pointer-events-none" />
          <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-cyan-500/40 pointer-events-none" />
        </div>

        {/* Mini Legend */}
        <div className="mt-2 pt-1.5 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-400 px-0.5">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" />
            <span>YOU</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
            <span>KEY</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
            <span>RELIC</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            <span>EXIT</span>
          </div>
        </div>
      </div>
    </div>
  );
};
