import React from 'react';
import {
  Heart,
  Key,
  Search,
  Volume2,
  VolumeX,
  Cpu,
  FileCode,
  RotateCcw,
} from 'lucide-react';
import { GameEngineState } from '../game/gameEngine';
import { sounds } from '../game/soundEffects';

interface HUDProps {
  state: GameEngineState;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenMLInspector: () => void;
  onOpenPythonProject: () => void;
  onRestart: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  state,
  isMuted,
  onToggleMute,
  onOpenMLInspector,
  onOpenPythonProject,
  onRestart,
}) => {
  const { player, mlResult } = state;

  const healthPercent = Math.max(0, Math.min(100, (player.health / player.maxHealth) * 100));
  const healthColor =
    player.health > 50
      ? 'bg-emerald-500'
      : player.health > 25
      ? 'bg-amber-500'
      : 'bg-rose-500';

  const cartEvent = mlResult?.cartEvent || 'SAFE';
  const ldaZone = mlResult?.ldaZone || 'SAFE_ZONE';

  return (
    <header className="w-full bg-slate-900/90 border-b border-slate-800 backdrop-blur-md px-4 py-2.5 flex items-center justify-between text-slate-200 z-20 select-none">
      {/* Zone 1: Wordmark & Brand & Level */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          <span className="text-base font-bold tracking-tight text-white font-mono">
            MINDMAZE
          </span>
        </div>
        {state.levelConfig && (
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <span className="text-slate-600">&middot;</span>
            <span className="text-cyan-300 font-bold">LVL {state.currentLevel}</span>
            <span
              className="hidden sm:inline text-[10px] font-bold px-1.5 py-0.2 rounded"
              style={{
                backgroundColor: `${state.levelConfig.difficultyColor}22`,
                color: state.levelConfig.difficultyColor,
              }}
            >
              {state.levelConfig.difficultyTitle}
            </span>
          </div>
        )}
      </div>

      {/* Zone 2: Real-Time HUD Telemetry (Health, Score, Keys, Clues, ML State) */}
      <div className="flex items-center gap-4 md:gap-6 text-xs">
        {/* Health Meter */}
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-rose-400 shrink-0" />
          <div className="w-24 md:w-32 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/60">
            <div
              className={`h-full transition-all duration-300 ${healthColor}`}
              style={{ width: `${healthPercent}%` }}
            />
          </div>
          <span className="font-mono tabular-nums text-slate-300 text-[11px]">
            {Math.round(player.health)}/100
          </span>
        </div>

        {/* Score */}
        <div className="hidden lg:flex items-center gap-1.5 text-amber-300">
          <span className="text-slate-400">Score:</span>
          <span className="font-mono tabular-nums font-semibold">
            {player.score.toLocaleString()}
          </span>
        </div>

        {/* Keys & Clues */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-yellow-400">
            <Key className="w-3.5 h-3.5" />
            <span className="font-mono tabular-nums font-semibold">
              {player.keysCollected.length}
            </span>
          </div>
          <div className="flex items-center gap-1 text-purple-400">
            <Search className="w-3.5 h-3.5" />
            <span className="font-mono tabular-nums font-semibold">
              {player.cluesCollected.length}/4
            </span>
          </div>
        </div>

        {/* Live ML State Indicator */}
        <div className="hidden md:flex items-center gap-2 border-l border-slate-800 pl-4">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <span className="text-slate-500">EVENT:</span>
            <span
              className={`font-semibold ${
                cartEvent === 'ENEMY'
                  ? 'text-rose-400'
                  : cartEvent === 'TRAP'
                  ? 'text-amber-400'
                  : cartEvent === 'TREASURE'
                  ? 'text-emerald-400'
                  : cartEvent === 'CLUE'
                  ? 'text-purple-400'
                  : cartEvent === 'LOCKED_DOOR'
                  ? 'text-blue-400'
                  : 'text-slate-300'
              }`}
            >
              {cartEvent}
            </span>
          </div>
          <span className="text-slate-600">&middot;</span>
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <span className="text-slate-500">ZONE:</span>
            <span
              className={`font-semibold ${
                ldaZone === 'DANGER_ZONE'
                  ? 'text-rose-400'
                  : ldaZone === 'TREASURE_ZONE'
                  ? 'text-emerald-400'
                  : 'text-cyan-400'
              }`}
            >
              {ldaZone === 'DANGER_ZONE'
                ? 'DANGER'
                : ldaZone === 'TREASURE_ZONE'
                ? 'TREASURE'
                : 'SAFE'}
            </span>
          </div>
        </div>
      </div>

      {/* Zone 3: Actions (Sound, ML Inspector, Python Project, Restart) */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleMute}
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          onClick={onOpenMLInspector}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-sm"
        >
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">ML Inspector</span>
        </button>

        <button
          onClick={onOpenPythonProject}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-sm"
        >
          <FileCode className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">Python Files</span>
        </button>

        <button
          onClick={onRestart}
          title="Restart Game"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
