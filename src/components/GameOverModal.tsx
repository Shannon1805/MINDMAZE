import React from 'react';
import { RotateCcw, Skull, RefreshCw } from 'lucide-react';
import { GameEngineState } from '../game/gameEngine';

interface GameOverModalProps {
  state: GameEngineState;
  onRestartCurrentLevel: () => void;
  onRestartFromBeginning: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  state,
  onRestartCurrentLevel,
  onRestartFromBeginning,
}) => {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/85 backdrop-blur-md p-6 select-none animate-in fade-in duration-300">
      <div className="max-w-md w-full bg-slate-900 border border-rose-900/60 rounded-2xl p-6 text-center space-y-6 shadow-[0_0_30px_rgba(225,29,72,0.25)]">
        <div className="w-14 h-14 mx-auto rounded-full bg-rose-950/80 border border-rose-600/40 flex items-center justify-center">
          <Skull className="w-7 h-7 text-rose-500" />
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl font-bold font-mono tracking-tight text-white">
            YOU PERISHED
          </h2>
          <p className="text-xs text-rose-300/80">
            Fell in Level {state.currentLevel}: {state.levelConfig.name} ({state.levelConfig.difficultyTitle})
          </p>
        </div>

        {/* Stats card */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono space-y-2">
          <div className="flex justify-between text-slate-400">
            <span>Score Achieved:</span>
            <span className="text-white font-bold tabular-nums">
              {state.player.score.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Exploration Progress:</span>
            <span className="text-cyan-400 font-bold tabular-nums">
              {state.explorationPercent}%
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Keys Obtained:</span>
            <span className="text-yellow-400 font-bold tabular-nums">
              {state.player.keysCollected.length}
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Last Known LDA Zone:</span>
            <span className="text-rose-400 font-bold">
              {state.mlResult?.ldaZone || 'DANGER_ZONE'}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={onRestartCurrentLevel}
            className="flex-1 py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            RETRY LEVEL {state.currentLevel}
          </button>
          <button
            onClick={onRestartFromBeginning}
            className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
            FROM LEVEL 1
          </button>
        </div>
      </div>
    </div>
  );
};
