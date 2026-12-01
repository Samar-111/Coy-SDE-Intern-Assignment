'use client';

import React from 'react';
import { Heart, MessageCircle, X } from 'lucide-react';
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
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[360px] rounded-[32px] bg-[#faf7f5] border border-[#eae3db] p-7 text-center shadow-2xl overflow-hidden animate-pop-in"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full text-[#78726b] hover:text-[#181615] bg-white border border-[#eae3db] flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative flex items-center justify-center mt-2 mb-6">
          <Heart className="w-3.5 h-3.5 text-[#ff385c] fill-[#ff385c] absolute -top-2 left-16 animate-float-up-1 pointer-events-none" />
          <Heart className="w-4 h-4 text-[#ff6b85] fill-[#ff6b85] absolute top-1 right-16 animate-float-up-2 pointer-events-none" />
          <Heart className="w-3 h-3 text-[#ff385c] fill-[#ff385c] absolute -bottom-1 left-24 animate-float-up-3 pointer-events-none" />

          <div className="w-[88px] h-[88px] rounded-full border-4 border-white overflow-hidden shadow-lg bg-[#181615] flex items-center justify-center animate-avatar-left">
            <span className="text-base font-bold text-white">You</span>
          </div>

          <div className="z-10 -mx-3.5 w-11 h-11 rounded-full bg-[#ff385c] border-4 border-[#faf7f5] flex items-center justify-center shadow-md animate-heart-beat">
            <Heart className="w-5 h-5 text-white fill-white" />
          </div>

          <div className="w-[88px] h-[88px] rounded-full border-4 border-white overflow-hidden shadow-lg bg-[#ebe4dc] animate-avatar-right">
            <img
              src={matchedProfile.photo}
              alt={matchedProfile.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <h2 className="text-[28px] font-extrabold tracking-tight text-[#181615] mb-1">
          It's a match!
        </h2>
        <p className="text-[13px] text-[#6f6a64] mb-6 leading-relaxed">
          You and <span className="text-[#181615] font-semibold">{matchedProfile.name}</span> both liked each other.
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onViewMatches();
            }}
            className="w-full py-3.5 px-4 rounded-2xl font-semibold text-sm bg-[#ff385c] hover:bg-[#f0284c] text-white shadow-[0_10px_24px_-6px_rgba(255,56,92,0.5)] flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>Say hello</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-2xl font-semibold text-xs text-[#78726b] hover:text-[#181615] hover:bg-[#f0ebe4] transition-colors cursor-pointer"
          >
            Keep swiping
          </button>
        </div>
      </div>
    </div>
  );
};
