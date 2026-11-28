'use client';

import React from 'react';
import { Sparkles, Heart, Compass, MessageCircle, Home, RotateCcw } from 'lucide-react';

interface NavbarProps {
  activeTab: 'home' | 'discover' | 'matches';
  setActiveTab: (tab: 'home' | 'discover' | 'matches') => void;
  matchCount: number;
  onReset: () => void;
  isResetting: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  matchCount,
  onReset,
  isResetting,
}) => {
  return (
    <header className="w-full max-w-md mx-auto px-4 pt-3 pb-2 flex items-center justify-between z-30">
      {/* Brand */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-500 to-pink-400 flex items-center justify-center shadow-lg shadow-rose-500/30">
          <Heart className="w-4 h-4 text-white fill-white animate-pulse" />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-xl tracking-tight text-white flex items-center gap-1">
            coy<span className="text-rose-500 text-2xl leading-none">.</span>
          </span>
        </div>
      </div>

      {/* Pill Segmented Controls */}
      <div className="flex items-center bg-slate-900/90 border border-slate-800/80 p-1 rounded-full shadow-inner backdrop-blur-md">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
            activeTab === 'home'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Placeholder Home Tab"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => setActiveTab('discover')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
            activeTab === 'discover'
              ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md shadow-rose-500/25'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Discover</span>
        </button>

        <button
          onClick={() => setActiveTab('matches')}
          className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
            activeTab === 'matches'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Matches</span>
          {matchCount > 0 && (
            <span className="min-w-4 h-4 px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center animate-bounce">
              {matchCount}
            </span>
          )}
        </button>
      </div>

      {/* Reset button */}
      <button
        onClick={onReset}
        disabled={isResetting}
        className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors border border-transparent hover:border-slate-700/60"
        title="Reset Demo & Profiles"
      >
        <RotateCcw className={`w-4 h-4 ${isResetting ? 'animate-spin text-rose-400' : ''}`} />
      </button>
    </header>
  );
};
