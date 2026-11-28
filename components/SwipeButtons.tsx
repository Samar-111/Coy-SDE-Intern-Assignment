'use client';

import React from 'react';
import { X, Heart, Info, RotateCcw } from 'lucide-react';

interface SwipeButtonsProps {
  onPass: () => void;
  onLike: () => void;
  onInfo: () => void;
  onRewind: () => void;
  canRewind?: boolean;
  disabled?: boolean;
}

export const SwipeButtons: React.FC<SwipeButtonsProps> = ({
  onPass,
  onLike,
  onInfo,
  onRewind,
  canRewind = true,
  disabled = false,
}) => {
  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center gap-1.5 pt-2 pb-0.5 select-none">
      <div className="flex items-center justify-center gap-4 sm:gap-5">
        <button
          type="button"
          onClick={onRewind}
          disabled={disabled || !canRewind}
          className="group relative w-11 h-11 rounded-full bg-slate-900 border border-slate-700/80 hover:border-amber-500/80 text-amber-400 flex items-center justify-center shadow-md active:scale-90 transition-all duration-150 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          title="Rewind / Undo Last Swipe (Z)"
        >
          <RotateCcw className="w-5 h-5 group-hover:-rotate-45 transition-transform" />
          <span className="sr-only">Rewind</span>
        </button>

        <button
          type="button"
          onClick={onPass}
          disabled={disabled}
          className="group relative w-14 h-14 rounded-full bg-slate-900 border-2 border-slate-700/90 hover:border-rose-500 text-rose-500 flex items-center justify-center shadow-lg hover:shadow-rose-500/20 active:scale-90 transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          title="Pass (Left Arrow or Swipe Left)"
        >
          <X className="w-7 h-7 stroke-[2.5] group-hover:scale-110 transition-transform" />
          <span className="sr-only">Pass</span>
        </button>

        <button
          type="button"
          onClick={onInfo}
          disabled={disabled}
          className="group relative w-11 h-11 rounded-full bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-300 flex items-center justify-center shadow-md active:scale-90 transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          title="View Full Profile to Judge (Up Arrow)"
        >
          <Info className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="sr-only">Info</span>
        </button>

        <button
          type="button"
          onClick={onLike}
          disabled={disabled}
          className="group relative w-14 h-14 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 text-white flex items-center justify-center shadow-xl shadow-rose-500/35 hover:shadow-rose-500/50 hover:scale-105 active:scale-90 transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          title="Like (Right Arrow or Swipe Right)"
        >
          <Heart className="w-7 h-7 fill-white stroke-[1.5] group-hover:scale-110 transition-transform" />
          <span className="sr-only">Like</span>
        </button>
      </div>

      <div className="hidden sm:flex items-center gap-3 text-[10px] text-slate-400 pt-0.5">
        <span className="flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[9px] text-slate-300">Z</kbd> Undo
        </span>
        <span className="text-slate-600">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[9px] text-slate-300">←</kbd> Pass
        </span>
        <span className="text-slate-600">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[9px] text-slate-300">→</kbd> Like
        </span>
        <span className="text-slate-600">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[9px] text-slate-300">↑</kbd> Details
        </span>
      </div>
    </div>
  );
};
