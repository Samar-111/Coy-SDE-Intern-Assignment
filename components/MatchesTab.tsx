'use client';

import React, { useState } from 'react';
import { Heart, Compass, MessageCircle, MapPin, GraduationCap, X, Send, Sparkles } from 'lucide-react';
import { Profile } from '@/lib/db';

interface MatchesTabProps {
  matches: Omit<Profile, 'hasLikedUser'>[];
  onGoToDiscover: () => void;
}

export const MatchesTab: React.FC<MatchesTabProps> = ({ matches, onGoToDiscover }) => {
  const [selectedMatch, setSelectedMatch] = useState<Omit<Profile, 'hasLikedUser'> | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [chatSent, setChatSent] = useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    setChatSent(true);
    setTimeout(() => {
      setChatMessage('');
      setChatSent(false);
    }, 2000);
  };

  return (
    <div className="w-full max-w-md mx-auto flex-1 flex flex-col px-4 py-2 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            Mutual Matches
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
              {matches.length}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Profiles where you both secretly liked each other.
          </p>
        </div>
      </div>

      {/* Empty State */}
      {matches.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-900/60 rounded-3xl border border-slate-800/80 my-auto">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-rose-400 mb-4 shadow-inner">
            <Heart className="w-8 h-8 stroke-[1.5]" />
          </div>
          <h2 className="text-lg font-bold text-white mb-1">No Matches Yet</h2>
          <p className="text-xs text-slate-400 max-w-xs mb-5 leading-relaxed">
            When you like someone on Discover who has also liked you back, your mutual match will show up here privately!
          </p>
          <button
            onClick={onGoToDiscover}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 text-white shadow-lg shadow-rose-500/25 active:scale-95 transition-all cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Start Swiping on Discover</span>
          </button>
        </div>
      ) : (
        /* Matches Grid */
        <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-0.5">
          {matches.map((profile) => (
            <div
              key={profile.id}
              onClick={() => setSelectedMatch(profile)}
              className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-rose-500/50 shadow-md hover:shadow-xl hover:shadow-rose-500/10 transition-all duration-200 cursor-pointer text-left"
            >
              {/* Photo */}
              <div className="aspect-[4/5] w-full relative overflow-hidden bg-slate-800">
                <img
                  src={profile.photo}
                  alt={profile.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                {/* Match indicator badge */}
                <div className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-rose-500 text-white shadow-md">
                  <Heart className="w-3 h-3 fill-white" />
                </div>
              </div>

              {/* Card Meta */}
              <div className="p-3">
                <div className="flex items-baseline gap-1.5">
                  <h3 className="font-bold text-sm text-white truncate">{profile.name}</h3>
                  <span className="text-xs text-slate-400">{profile.age}</span>
                </div>
                <div className="text-[11px] text-rose-400 font-medium truncate mt-0.5">
                  {profile.college}
                </div>
                <div className="text-[10px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {profile.city}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Match Detail / Chat Drawer Modal */}
      {selectedMatch && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto p-5 text-left shadow-2xl">
            {/* Close button */}
            <button
              onClick={() => setSelectedMatch(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Profile Header Image */}
            <div className="relative h-48 -mx-5 -mt-5 mb-4 overflow-hidden rounded-t-3xl">
              <img
                src={selectedMatch.photo}
                alt={selectedMatch.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-black/30" />
              <div className="absolute bottom-3 left-5 right-5 text-white">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-2xl font-bold">{selectedMatch.name}</h2>
                  <span className="text-lg text-slate-300">{selectedMatch.age}</span>
                </div>
                <div className="text-xs text-rose-300 flex items-center gap-1.5 mt-0.5">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{selectedMatch.college}</span>
                  <span>•</span>
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{selectedMatch.city}</span>
                </div>
              </div>
            </div>

            {/* Bio */}
            <div className="mb-4">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">About</h4>
              <p className="text-sm text-slate-200 leading-relaxed bg-slate-800/50 p-3 rounded-xl border border-slate-800">
                {selectedMatch.bio}
              </p>
            </div>

            {/* Interests */}
            <div className="mb-5">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Interests</h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedMatch.interests.map((interest, i) => (
                  <span
                    key={i}
                    className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            {/* Say Hi Mock Message */}
            <div className="border-t border-slate-800 pt-4">
              <h4 className="text-xs font-semibold text-rose-400 flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Break the ice</span>
              </h4>

              {chatSent ? (
                <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs text-center font-medium">
                  Message sent! The ice has been broken 🎉
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder={`Say hello to ${selectedMatch.name}...`}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-rose-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
