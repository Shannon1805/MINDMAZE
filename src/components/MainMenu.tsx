import React, { useState } from 'react';
import { Play, BookOpen, Cpu, Sparkles, Flame, Shield } from 'lucide-react';
import { getLevelConfig } from '../game/mapData';

interface MainMenuProps {
  onStartGame: (level?: number) => void;
  onOpenMLInspector: () => void;
  onOpenPythonProject: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartGame,
  onOpenMLInspector,
  onOpenPythonProject,
}) => {
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);

  const level1 = getLevelConfig(1);
  const level2 = getLevelConfig(2);
  const level3 = getLevelConfig(3);

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-6 select-none overflow-y-auto">
      <div className="max-w-2xl w-full text-center space-y-6 my-auto">
        {/* Title Lockup */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-950/60 border border-cyan-800/60 rounded-full text-xs text-cyan-300 font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            Machine Learning Powered 2D Adventure
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white font-mono">
            MINDMAZE
          </h1>

          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400 font-mono">
            Think. Explore. Survive.
          </p>

          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
            A top-down mystery labyrinth driven by real-time{' '}
            <strong className="text-slate-200">Classification &amp; Regression Trees (CART)</strong>{' '}
            and{' '}
            <strong className="text-slate-200">Linear Discriminant Analysis (LDA)</strong>.
          </p>
        </div>

        {/* Level / Difficulty Selector */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 max-w-lg mx-auto text-left space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400 flex items-center gap-1.5 font-bold uppercase">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              Select Starting Sector &amp; Difficulty
            </span>
            <span className="text-slate-500 text-[11px]">3 Progressive Levels</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { lvl: 1, cfg: level1 },
              { lvl: 2, cfg: level2 },
              { lvl: 3, cfg: level3 },
            ].map(({ lvl, cfg }) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedLevel === lvl
                    ? 'bg-slate-800 border-cyan-400 text-white shadow-md shadow-cyan-950/50'
                    : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div>
                  <div className="text-[10px] font-mono text-slate-400">
                    LEVEL {lvl}
                  </div>
                  <div className="text-xs font-bold truncate mt-0.5">
                    {cfg.name}
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <span
                    className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded"
                    style={{
                      backgroundColor: `${cfg.difficultyColor}22`,
                      color: cfg.difficultyColor,
                    }}
                  >
                    {cfg.difficultyTitle}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-400 font-mono italic">
            {selectedLevel === 1 && level1.description}
            {selectedLevel === 2 && level2.description}
            {selectedLevel === 3 && level3.description}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            onClick={() => onStartGame(selectedLevel)}
            className="w-full sm:w-auto px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.35)] transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            START LEVEL {selectedLevel}
          </button>

          <button
            onClick={() => setShowHowToPlay(!showHowToPlay)}
            className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm rounded-xl border border-slate-700 transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <BookOpen className="w-4 h-4 text-slate-400" />
            {showHowToPlay ? 'HIDE GUIDE' : 'HOW TO PLAY'}
          </button>

          <button
            onClick={onOpenMLInspector}
            className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold text-sm rounded-xl border border-cyan-800/60 transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Cpu className="w-4 h-4 text-cyan-400" />
            ML TELEMETRY
          </button>
        </div>

        {/* How to Play Collapse */}
        {showHowToPlay && (
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl text-left text-xs text-slate-300 space-y-4 animate-in fade-in slide-in-from-top-4 duration-200 max-w-lg mx-auto">
            <div>
              <h4 className="font-bold text-white text-sm mb-1">🎮 Objective &amp; Mechanics</h4>
              <p className="text-slate-400 leading-relaxed">
                Explore the labyrinth &rarr; collect keys &amp; clues &rarr; avoid or defuse traps &rarr; evade stalker enemies &rarr; unlock sealed portcullis doors &rarr; secure the Relic &rarr; escape through the active Exit Portal to advance to the next level.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
              <div>
                <span className="font-semibold text-cyan-300 block mb-1">Controls</span>
                <ul className="space-y-1 text-slate-400 list-disc list-inside">
                  <li><strong className="text-slate-200">W / A / S / D</strong>: Move Adventurer</li>
                  <li><strong className="text-slate-200">SPACE</strong>: Defuse / Unlock</li>
                  <li><strong className="text-slate-200">M</strong>: ML Telemetry HUD</li>
                </ul>
              </div>

              <div>
                <span className="font-semibold text-emerald-300 block mb-1">Progressive Difficulty</span>
                <ul className="space-y-1 text-slate-400 list-disc list-inside">
                  <li><strong className="text-slate-200">Level 1</strong>: Normal Stalkers, 4 Traps</li>
                  <li><strong className="text-slate-200">Level 2</strong>: +25% Speed, 6 Traps</li>
                  <li><strong className="text-slate-200">Level 3</strong>: 5 Hunters, 8 Traps</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Quick Footer Links */}
        <div className="pt-2 flex items-center justify-center gap-6 text-xs text-slate-500 font-mono">
          <span>1,200 Sample Dataset</span>
          <span>&middot;</span>
          <button
            onClick={onOpenPythonProject}
            className="text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
          >
            Export Python Source Code (.ZIP)
          </button>
        </div>
      </div>
    </div>
  );
};
