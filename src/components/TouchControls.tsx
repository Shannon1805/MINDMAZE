import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Hand } from 'lucide-react';

interface TouchControlsProps {
  onDirection: (dx: number, dy: number, isSprinting?: boolean) => void;
  onInteract: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onDirection,
  onInteract,
}) => {
  const [sprinting, setSprinting] = React.useState(false);
  const currentDir = React.useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  const setDir = (dx: number, dy: number) => {
    currentDir.current = { dx, dy };
    onDirection(dx, dy, sprinting);
  };

  const toggleSprint = (active: boolean) => {
    setSprinting(active);
    onDirection(currentDir.current.dx, currentDir.current.dy, active);
  };

  return (
    <div className="md:hidden absolute bottom-3 left-0 right-0 px-4 flex items-end justify-between pointer-events-none z-20 select-none">
      {/* D-Pad */}
      <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-900/80 backdrop-blur-md rounded-2xl border border-slate-800 shadow-xl pointer-events-auto">
        <div />
        <button
          onTouchStart={() => setDir(0, -1)}
          onTouchEnd={() => setDir(0, 0)}
          onMouseDown={() => setDir(0, -1)}
          onMouseUp={() => setDir(0, 0)}
          className="w-11 h-11 bg-slate-800 active:bg-slate-700 text-slate-200 rounded-xl flex items-center justify-center border border-slate-700"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />

        <button
          onTouchStart={() => setDir(-1, 0)}
          onTouchEnd={() => setDir(0, 0)}
          onMouseDown={() => setDir(-1, 0)}
          onMouseUp={() => setDir(0, 0)}
          className="w-11 h-11 bg-slate-800 active:bg-slate-700 text-slate-200 rounded-xl flex items-center justify-center border border-slate-700"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-11 h-11 flex items-center justify-center text-slate-600 font-mono text-[10px]">
          MOVE
        </div>
        <button
          onTouchStart={() => setDir(1, 0)}
          onTouchEnd={() => setDir(0, 0)}
          onMouseDown={() => setDir(1, 0)}
          onMouseUp={() => setDir(0, 0)}
          className="w-11 h-11 bg-slate-800 active:bg-slate-700 text-slate-200 rounded-xl flex items-center justify-center border border-slate-700"
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        <div />
        <button
          onTouchStart={() => setDir(0, 1)}
          onTouchEnd={() => setDir(0, 0)}
          onMouseDown={() => setDir(0, 1)}
          onMouseUp={() => setDir(0, 0)}
          className="w-11 h-11 bg-slate-800 active:bg-slate-700 text-slate-200 rounded-xl flex items-center justify-center border border-slate-700"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <div />
      </div>

      {/* Action & Sprint Buttons */}
      <div className="flex items-center gap-2 pointer-events-auto">
        <button
          onTouchStart={() => toggleSprint(true)}
          onTouchEnd={() => toggleSprint(false)}
          onMouseDown={() => toggleSprint(true)}
          onMouseUp={() => toggleSprint(false)}
          className={`w-12 h-14 rounded-2xl flex flex-col items-center justify-center shadow-lg border text-[10px] font-mono font-bold transition-all ${
            sprinting
              ? 'bg-cyan-500 text-slate-950 border-cyan-300'
              : 'bg-slate-800/90 text-cyan-300 border-cyan-700/60'
          }`}
        >
          <span>FAST</span>
          <span>RUN</span>
        </button>

        <button
          onClick={onInteract}
          className="w-16 h-16 bg-amber-500 active:bg-amber-400 text-slate-950 rounded-2xl flex flex-col items-center justify-center shadow-lg border-2 border-amber-300 font-bold text-xs cursor-pointer"
        >
          <Hand className="w-6 h-6 mb-0.5" />
          <span>ACTION</span>
        </button>
      </div>
    </div>
  );
};
