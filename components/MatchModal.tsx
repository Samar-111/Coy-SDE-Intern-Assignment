'use client';

import React from 'react';
import { Heart, Sparkles, MessageCircle, ArrowRight, X } from 'lucide-react';
import { Profile } from '@/lib/db';

interface MatchModalProps {
  matchedProfile: Omit<Profile, 'hasLikedUser'> | null;
  onClose: () => void;
  onViewMatches: () => void;
}

export const MatchModal: React.FC<MatchModalProps> = ({
  matchedProfile,
  onClose,
  onViewMatches,
}) => {
  if (!matchedProfile) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-sm rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-700/80 p-6 text-center shadow-2xl overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-rose-500/25 rounded-full blur-3xl pointer-events-none" />

        {/* Close icon */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Sparkle Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Double-Blind Match</span>
        </div>

        {/* Title */}
        <h2 className="text-3xl font-extrabold tracking-tight text-white mb-1">
          It's a Match!
        </h2>
        <p className="text-xs text-slate-400 mb-6">
          Both you and <span className="text-white font-medium">{matchedProfile.name}</span> liked each other. Neither knew until right now!
        </p>

        {/* Dual Avatars */}
        <div className="flex items-center justify-center gap-3 mb-6 relative">
          {/* User Placeholder */}
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-3 border-rose-400 overflow-hidden shadow-lg bg-slate-800 flex items-center justify-center">
              <span className="text-xl font-bold text-slate-200">You</span>
            </div>
          </div>

          {/* Floating Connecting Heart */}
          <div className="z-10 -mx-3 w-10 h-10 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center shadow-lg shadow-rose-500/40 animate-bounce">
            <Heart className="w-5 h-5 text-white fill-white" />
          </div>

          {/* Matched Profile Photo */}
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-3 border-pink-400 overflow-hidden shadow-lg bg-slate-800">
              <img
                src={matchedProfile.photo}
                alt={matchedProfile.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Match details preview */}
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-3 mb-6 text-left">
          <div className="font-semibold text-white text-sm">
            {matchedProfile.name}, {matchedProfile.age}
          </div>
          <div className="text-xs text-rose-300 mb-1">
            {matchedProfile.college} • {matchedProfile.city}
          </div>
          <p className="text-xs text-slate-300 line-clamp-2 italic">
            "{matchedProfile.bio}"
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            onClick={() => {
              onClose();
              onViewMatches();
            }}
            className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-lg shadow-rose-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <MessageCircle className="w-4 h-4" />
            <span>View in Matches</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>

          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl font-medium text-xs text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
          >
            Keep Swiping
          </button>
        </div>
      </div>
    </div>
  );
};
