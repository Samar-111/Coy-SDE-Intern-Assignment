'use client';

import React from 'react';
import { RotateCcw, Heart, Flame } from 'lucide-react';

interface EmptyFeedStateProps {
  onReset: () => void;
  onGoToMatches: () => void;
  matchCount: number;
  isResetting: boolean;
}

export const EmptyFeedState: React.FC<EmptyFeedStateProps> = ({
  onReset,
  onGoToMatches,
  matchCount,
  isResetting,
}) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-7 text-center bg-white rounded-[28px] border border-[#eae3db] shadow-[0_14px_34px_-12px_rgba(24,22,21,0.1)] animate-pop-in">
      <div className="w-16 h-16 rounded-full bg-[#fff1f3] text-[#ff385c] flex items-center justify-center mb-4">
        <Flame className="w-8 h-8" />
      </div>

      <h2 className="text-xl font-bold text-[#181615] mb-1.5">
        You're all caught up
      </h2>
      <p className="text-[13px] text-[#6f6a64] max-w-[240px] mb-6 leading-relaxed">
        No new profiles right now. Check your matches or reset the feed to browse again.
      </p>

      <div className="flex flex-col gap-2.5 w-full max-w-[230px]">
        {matchCount > 0 && (
          <button
            type="button"
            onClick={onGoToMatches}
            className="w-full py-3 px-4 rounded-2xl text-xs font-semibold bg-[#ff385c] hover:bg-[#f0284c] text-white shadow-[0_8px_20px_-6px_rgba(255,56,92,0.45)] flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5 fill-white" />
            <span>View {matchCount} match{matchCount === 1 ? '' : 'es'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReset}
          disabled={isResetting}
          className="w-full py-3 px-4 rounded-2xl text-xs font-semibold bg-[#faf7f5] hover:bg-[#f0ebe4] text-[#181615] border border-[#e6dfd7] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-95"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin text-[#ff385c]' : ''}`} />
          <span>{isResetting ? 'Resetting...' : 'Start over'}</span>
        </button>
      </div>
    </div>
  );
};
