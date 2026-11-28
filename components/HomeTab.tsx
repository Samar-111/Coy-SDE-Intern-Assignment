'use client';

import React from 'react';
import { Heart, Lock, UserPlus, Sparkles, ArrowRight, ShieldCheck, Share2 } from 'lucide-react';

interface HomeTabProps {
  onGoToDiscover: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({ onGoToDiscover }) => {
  return (
    <div className="w-full max-w-md mx-auto flex-1 flex flex-col px-4 py-2 text-left pb-6">
      {/* Intro Header */}
      <div className="mb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-rose-400 text-xs font-semibold mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Double-Blind Encryption</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">
          Your Secret Crushes
        </h1>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Add up to 3 people you know in real life. No one ever knows unless they also add you back.
        </p>
      </div>

      {/* Secret Slots Mockup */}
      <div className="flex flex-col gap-2.5 mb-6">
        {/* Slot 1 */}
        <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
              <Lock className="w-4 h-4 text-rose-400" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">Crush Slot #1</div>
              <div className="text-[11px] text-slate-400">+91 98765 ••••• (Encrypted)</div>
            </div>
          </div>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Active
          </span>
        </div>

        {/* Slot 2 */}
        <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
              <Lock className="w-4 h-4 text-rose-400" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">Crush Slot #2</div>
              <div className="text-[11px] text-slate-400">tara.s••••@campus.edu</div>
            </div>
          </div>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Active
          </span>
        </div>

        {/* Slot 3: Empty */}
        <div className="p-3.5 rounded-2xl bg-slate-900/50 border border-dashed border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800/60 flex items-center justify-center text-slate-500">
              <UserPlus className="w-4 h-4 text-slate-400" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-300">Crush Slot #3</div>
              <div className="text-[11px] text-slate-500">Enter phone number or email</div>
            </div>
          </div>
          <button className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 cursor-pointer">
            + Add
          </button>
        </div>
      </div>

      {/* Banner pointing to the Discover Feature */}
      <div className="mt-auto p-4 rounded-2xl bg-gradient-to-br from-rose-950/40 via-slate-900 to-slate-900 border border-rose-500/30 shadow-lg">
        <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider mb-1">
          <Sparkles className="w-4 h-4" />
          <span>New Experience</span>
        </div>
        <h3 className="text-sm font-bold text-white mb-1">
          Meet people on Campus with Discover
        </h3>
        <p className="text-xs text-slate-300 mb-3 leading-relaxed">
          Browse students, swipe discreetly, and get matched double-blind!
        </p>
        <button
          onClick={onGoToDiscover}
          className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-rose-500/20 cursor-pointer"
        >
          <span>Open Discover Tab</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
