'use client';

import React, { useState } from 'react';
import { Heart, Flame, MapPin, GraduationCap, X, Send, Check } from 'lucide-react';
import { Profile } from '@/lib/db';

interface MatchesTabProps {
  matches: Omit<Profile, 'hasLikedUser'>[];
  onGoToDiscover: () => void;
}

export const MatchesTab: React.FC<MatchesTabProps> = ({ matches, onGoToDiscover }) => {
  const [selectedMatch, setSelectedMatch] = useState<Omit<Profile, 'hasLikedUser'> | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [sentMessages, setSentMessages] = useState<Record<string, string[]>>({});

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatch || !chatMessage.trim()) return;
    const text = chatMessage.trim();
    setSentMessages((prev) => ({
      ...prev,
      [selectedMatch.id]: [...(prev[selectedMatch.id] || []), text],
    }));
    setChatMessage('');
  };

  return (
    <div className="w-full flex-1 flex flex-col px-5 py-2 overflow-y-auto">
      <div className="mb-4">
        <h1 className="text-[22px] font-bold text-[#181615] tracking-tight">
          Matches
        </h1>
        <p className="text-xs text-[#78726b] mt-0.5">
          {matches.length === 0
            ? 'People who liked you back will appear here.'
            : `${matches.length} mutual ${matches.length === 1 ? 'match' : 'matches'}`}
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-white rounded-[28px] border border-[#eae3db] shadow-sm my-2 animate-pop-in">
          <div className="w-14 h-14 rounded-full bg-[#fff1f3] flex items-center justify-center text-[#ff385c] mb-4">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-[#181615] mb-1">No matches yet</h2>
          <p className="text-xs text-[#78726b] max-w-[230px] mb-5 leading-relaxed">
            When you and someone else both swipe right, you will match here.
          </p>
          <button
            type="button"
            onClick={onGoToDiscover}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-semibold bg-[#ff385c] hover:bg-[#f0284c] text-white shadow-[0_8px_20px_-6px_rgba(255,56,92,0.45)] active:scale-95 transition-all cursor-pointer"
          >
            <Flame className="w-4 h-4 fill-white" />
            <span>Go to Discover</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 pb-2">
          {matches.map((profile) => (
            <button
              key={profile.id}
              type="button"
              onClick={() => setSelectedMatch(profile)}
              className="group relative rounded-[22px] overflow-hidden bg-white border border-[#eae3db] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer text-left animate-pop-in"
            >
              <div className="aspect-[4/4.8] w-full relative overflow-hidden bg-[#ebe4dc]">
                <img
                  src={profile.photo}
                  alt={profile.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 text-white">
                  <div className="font-bold text-sm truncate">
                    {profile.name}, {profile.age}
                  </div>
                  <div className="text-[11px] text-white/80 truncate">
                    {profile.city}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedMatch && (
        <div
          onClick={() => setSelectedMatch(null)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-sm animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[420px] bg-[#faf7f5] border border-[#eae3db] rounded-t-[30px] sm:rounded-[30px] max-h-[88dvh] overflow-y-auto p-5 text-left shadow-2xl animate-sheet-up"
          >
            <button
              type="button"
              onClick={() => setSelectedMatch(null)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative h-56 -mx-5 -mt-5 mb-4 overflow-hidden rounded-t-[30px]">
              <img
                src={selectedMatch.photo}
                alt={selectedMatch.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
              <div className="absolute bottom-3.5 left-5 right-5 text-white">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-2xl font-bold">{selectedMatch.name}</h2>
                  <span className="text-xl text-white/85">{selectedMatch.age}</span>
                </div>
                <div className="text-xs text-white/85 flex items-center gap-2 mt-0.5">
                  <span className="flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5" />
                    {selectedMatch.college}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {selectedMatch.city}
                  </span>
                </div>
              </div>
            </div>

            <div className="mb-4 p-3.5 rounded-2xl bg-white border border-[#ebe4dc]">
              <p className="text-[13px] text-[#2d2926] leading-relaxed">
                {selectedMatch.bio}
              </p>
            </div>

            <div className="mb-4 flex flex-wrap gap-1.5">
              {selectedMatch.interests.map((interest, i) => (
                <span
                  key={i}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-white text-[#2d2926] border border-[#e7e0d7] font-medium"
                >
                  {interest}
                </span>
              ))}
            </div>

            {(sentMessages[selectedMatch.id] || []).length > 0 && (
              <div className="mb-3 flex flex-col gap-1.5">
                {sentMessages[selectedMatch.id].map((msg, idx) => (
                  <div
                    key={idx}
                    className="self-end max-w-[85%] px-3.5 py-2 rounded-2xl rounded-br-sm bg-[#ff385c] text-white text-xs font-medium flex items-center gap-1.5 shadow-sm animate-pop-in"
                  >
                    <span>{msg}</span>
                    <Check className="w-3 h-3 opacity-80 shrink-0" />
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-[#e8e1d9]">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder={`Message ${selectedMatch.name}...`}
                className="flex-1 bg-white border border-[#e4ddd4] rounded-2xl px-3.5 py-2.5 text-xs text-[#181615] placeholder-[#9c958d] focus:outline-none focus:border-[#ff385c]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#ff385c] hover:bg-[#f0284c] text-white rounded-2xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
