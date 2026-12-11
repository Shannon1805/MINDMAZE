import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Sparkles, ArrowRight } from 'lucide-react';
import { GameEngineState } from '../game/gameEngine';

interface VictoryModalProps {
  state: GameEngineState;
  onRestart: () => void;
  onOpenMLInspector: () => void;
  onContinueEndless?: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  state,
  onRestart,
  onOpenMLInspector,
  onContinueEndless,
}) => {
  useEffect(() => {
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.55 },
      });
    } catch {
      // Confetti fallback
    }
  }, []);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/85 backdrop-blur-md p-6 select-none animate-in fade-in duration-300">
      <div className="max-w-md w-full bg-slate-900 border border-emerald-500/50 rounded-2xl p-6 text-center space-y-6 shadow-[0_0_40px_rgba(16,185,129,0.3)]">
        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-950 border border-emerald-500/60 flex items-center justify-center">
          <Trophy className="w-8 h-8 text-emerald-400" />
        </div>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-mono uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            GRAND LABYRINTH CONQUERED
          </div>
          <h2 className="text-2xl font-bold font-mono tracking-tight text-white">
            MINDMAZE MASTER!
          </h2>
          <p className="text-xs text-slate-300">
            You survived all 3 progressive difficulty sectors and claimed the Eye of Eternity!
          </p>
        </div>

        {/* Detailed Stats Card */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono space-y-2.5">
          <div className="flex justify-between items-center text-slate-400">
            <span>Total Campaign Score:</span>
            <span className="text-xl font-bold text-emerald-400 tabular-nums">
              {state.player.score.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-slate-400 border-t border-slate-800/80 pt-2">
            <span>Levels Mastered:</span>
            <span className="text-slate-200 font-bold tabular-nums">
              {state.currentLevel} / 3 Levels
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Remaining Vitality:</span>
            <span className="text-slate-200 font-bold tabular-nums">
              {Math.round(state.player.health)} / 100 HP
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Exploration Rating:</span>
            <span className="text-cyan-400 font-bold tabular-nums">
              {state.explorationPercent}%
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={onRestart}
            className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            PLAY FROM LEVEL 1
          </button>
          {onContinueEndless && (
            <button
              onClick={onContinueEndless}
              className="py-3 px-4 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>LEVEL {state.currentLevel + 1}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onOpenMLInspector}
            className="py-3 px-3 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-800/60 font-semibold text-xs rounded-xl transition-all cursor-pointer"
          >
            ML STATS
          </button>
        </div>
      </div>
    </div>
  );
};
