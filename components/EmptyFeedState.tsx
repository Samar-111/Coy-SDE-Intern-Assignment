'use client';

import React from 'react';
import { Compass, RotateCcw, Heart, CheckCircle2 } from 'lucide-react';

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
    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-900/60 rounded-3xl border border-slate-800/80 my-auto shadow-xl">
      {/* Icon */}
      <div className="w-16 h-16 rounded-full bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-rose-400 mb-4 shadow-inner">
        <CheckCircle2 className="w-8 h-8 stroke-[1.5]" />
      </div>

      <h2 className="text-xl font-bold text-white mb-1">
        You're All Caught Up!
      </h2>
      <p className="text-xs text-slate-400 max-w-xs mb-5 leading-relaxed">
        You have swiped through all available discovery profiles. In true Coy fashion, swiped profiles never appear again.
      </p>

      {/* Match stat chip */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-semibold mb-6">
        <Heart className="w-3.5 h-3.5 fill-rose-400" />
        <span>You made {matchCount} mutual match{matchCount === 1 ? '' : 'es'}!</span>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2.5 w-full max-w-xs">
        {matchCount > 0 && (
          <button
            onClick={onGoToMatches}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 text-white shadow-lg shadow-rose-500/25 transition-all cursor-pointer"
          >
            View Your {matchCount} Match{matchCount === 1 ? '' : 'es'}
          </button>
        )}

        <button
          onClick={onReset}
          disabled={isResetting}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin text-rose-400' : ''}`} />
          <span>{isResetting ? 'Resetting...' : 'Reset Demo Profiles'}</span>
        </button>
      </div>
    </div>
  );
};
