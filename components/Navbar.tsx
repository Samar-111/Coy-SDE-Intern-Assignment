'use client';

import React from 'react';
import { Heart, Flame, MessageCircle, RotateCcw } from 'lucide-react';

interface TopBarProps {
  onReset: () => void;
  isResetting: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({ onReset, isResetting }) => {
  return (
    <header className="w-full px-5 pt-4 pb-2 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-1.5">
        <span className="font-black text-[26px] leading-none tracking-[-0.04em] text-[#181615]">
          coy<span className="text-[#ff385c]">.</span>
        </span>
      </div>

      <button
        type="button"
        onClick={onReset}
        disabled={isResetting}
        className="w-9 h-9 rounded-full bg-white/80 hover:bg-white border border-[#e8e1d9] text-[#6f6a64] hover:text-[#181615] flex items-center justify-center transition-all duration-200 shadow-sm active:scale-90 cursor-pointer"
        title="Reset Demo"
        aria-label="Reset Demo"
      >
        <RotateCcw className={`w-4 h-4 ${isResetting ? 'animate-spin text-[#ff385c]' : ''}`} />
      </button>
    </header>
  );
};

interface BottomNavProps {
  activeTab: 'home' | 'discover' | 'matches';
  setActiveTab: (tab: 'home' | 'discover' | 'matches') => void;
  matchCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  matchCount,
}) => {
  return (
    <nav className="w-full px-4 pb-4 pt-2 shrink-0">
      <div className="w-full bg-white/95 backdrop-blur-md border border-[#eae3db] rounded-[22px] p-1.5 flex items-center justify-around shadow-[0_8px_24px_-8px_rgba(24,22,21,0.1)]">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 active:scale-95 cursor-pointer ${
            activeTab === 'home'
              ? 'bg-[#181615] text-white shadow-sm'
              : 'text-[#78726b] hover:text-[#181615]'
          }`}
        >
          <Heart className={`w-4 h-4 ${activeTab === 'home' ? 'fill-white' : ''}`} />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('discover')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 active:scale-95 cursor-pointer ${
            activeTab === 'discover'
              ? 'bg-[#ff385c] text-white shadow-[0_4px_14px_-2px_rgba(255,56,92,0.45)]'
              : 'text-[#78726b] hover:text-[#181615]'
          }`}
        >
          <Flame className={`w-4 h-4 ${activeTab === 'discover' ? 'fill-white' : ''}`} />
          <span>Discover</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('matches')}
          className={`relative flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 active:scale-95 cursor-pointer ${
            activeTab === 'matches'
              ? 'bg-[#181615] text-white shadow-sm'
              : 'text-[#78726b] hover:text-[#181615]'
          }`}
        >
          <MessageCircle className={`w-4 h-4 ${activeTab === 'matches' ? 'fill-white' : ''}`} />
          <span>Matches</span>
          {matchCount > 0 && (
            <span
              className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center transition-transform ${
                activeTab === 'matches'
                  ? 'bg-[#ff385c] text-white'
                  : 'bg-[#ff385c] text-white'
              }`}
            >
              {matchCount}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
};
