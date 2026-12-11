import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, ShieldCheck, Flame, Compass } from 'lucide-react';
import { GameEngineState } from '../game/gameEngine';
import { getLevelConfig } from '../game/mapData';

interface LevelClearedModalProps {
  state: GameEngineState;
  onAdvanceLevel: () => void;
}

export const LevelClearedModal: React.FC<LevelClearedModalProps> = ({
  state,
  onAdvanceLevel,
}) => {
  const currentLvl = state.currentLevel;
  const nextConfig = getLevelConfig(currentLvl + 1);

  useEffect(() => {
    try {
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.55 },
      });
    } catch {
      // Fallback
    }
  }, []);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/85 backdrop-blur-md p-6 select-none animate-in fade-in duration-300">
      <div className="max-w-md w-full bg-slate-900 border border-cyan-500/50 rounded-2xl p-6 text-center space-y-5 shadow-[0_0_40px_rgba(6,182,212,0.25)]">
        <div className="w-14 h-14 mx-auto rounded-full bg-cyan-950 border border-cyan-500/60 flex items-center justify-center">
          <ShieldCheck className="w-7 h-7 text-cyan-400" />
        </div>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs text-cyan-400 font-mono uppercase tracking-wider">
            Sector Cleared
          </div>
          <h2 className="text-2xl font-bold font-mono tracking-tight text-white">
            LEVEL {currentLvl} CONQUERED!
          </h2>
          <p className="text-xs text-slate-300">
            {state.levelConfig.name} secured. The portal to the deeper depths awaits.
          </p>
        </div>

        {/* Current Run Metrics */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono space-y-2">
          <div className="flex justify-between items-center text-slate-400">
            <span>Accumulated Score:</span>
            <span className="text-base font-bold text-amber-400 tabular-nums">
              {state.player.score.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Vitality Carryover:</span>
            <span className="text-emerald-400 font-bold tabular-nums">
              {Math.round(state.player.health)} HP (+25 Restored)
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Map Explored:</span>
            <span className="text-cyan-400 font-bold tabular-nums">
              {state.explorationPercent}%
            </span>
          </div>
        </div>

        {/* Next Level Difficulty Escalation Card */}
        <div className="bg-slate-950/80 p-3.5 rounded-xl border border-amber-900/40 text-left space-y-1.5 text-xs font-mono">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-amber-400 font-bold uppercase flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              Incoming Escalation &middot; Level {currentLvl + 1}
            </span>
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded"
              style={{
                backgroundColor: `${nextConfig.difficultyColor}22`,
                color: nextConfig.difficultyColor,
              }}
            >
              {nextConfig.difficultyTitle}
            </span>
          </div>
          <div className="text-sm font-bold text-white font-mono">
            {nextConfig.name}
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {nextConfig.description}
          </p>
        </div>

        <button
          onClick={onAdvanceLevel}
          className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
        >
          <span>PROCEED TO LEVEL {currentLvl + 1}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
