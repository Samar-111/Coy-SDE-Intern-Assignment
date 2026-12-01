'use client';

import React from 'react';
import { X, Heart, RotateCcw } from 'lucide-react';

interface SwipeButtonsProps {
  onPass: () => void;
  onLike: () => void;
  onRewind: () => void;
  canRewind?: boolean;
  disabled?: boolean;
}

export const SwipeButtons: React.FC<SwipeButtonsProps> = ({
  onPass,
  onLike,
  onRewind,
  canRewind = true,
  disabled = false,
}) => {
  return (
    <div className="w-full flex items-center justify-center gap-5 pt-3 pb-1 select-none">
      <button
        type="button"
        onClick={onRewind}
        disabled={disabled || !canRewind}
        className="group w-11 h-11 rounded-full bg-white border border-[#eae3db] text-amber-500 flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(24,22,21,0.1)] hover:shadow-md hover:-translate-y-0.5 active:scale-90 transition-all duration-200 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
        title="Undo last swipe"
        aria-label="Undo last swipe"
      >
        <RotateCcw className="w-4 h-4 group-hover:-rotate-45 transition-transform duration-200" />
      </button>

      <button
        type="button"
        onClick={onPass}
        disabled={disabled}
        className="group w-16 h-16 rounded-full bg-white border border-[#eae3db] text-[#ff385c] flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(24,22,21,0.14)] hover:shadow-[0_14px_28px_-6px_rgba(255,56,92,0.22)] hover:-translate-y-0.5 active:scale-90 transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        title="Pass"
        aria-label="Pass"
      >
        <X className="w-7 h-7 stroke-[2.5] group-hover:scale-110 transition-transform duration-200" />
      </button>

      <button
        type="button"
        onClick={onLike}
        disabled={disabled}
        className="group w-16 h-16 rounded-full bg-gradient-to-tr from-[#ff385c] to-[#ff5e7a] text-white flex items-center justify-center shadow-[0_12px_28px_-6px_rgba(255,56,92,0.5)] hover:shadow-[0_16px_32px_-6px_rgba(255,56,92,0.65)] hover:-translate-y-0.5 active:scale-90 transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        title="Like"
        aria-label="Like"
      >
        <Heart className="w-7 h-7 fill-white stroke-[1.5] group-hover:scale-110 transition-transform duration-200" />
      </button>
    </div>
  );
};
