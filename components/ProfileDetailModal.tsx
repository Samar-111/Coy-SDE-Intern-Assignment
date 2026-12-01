'use client';

import React, { useState, useEffect } from 'react';
import { X, MapPin, GraduationCap, BookOpen, Heart } from 'lucide-react';
import { Profile } from '@/lib/db';

interface ProfileDetailModalProps {
  profile: Omit<Profile, 'hasLikedUser'> | null;
  onClose: () => void;
  onLike: () => void;
  onPass: () => void;
}

export const ProfileDetailModal: React.FC<ProfileDetailModalProps> = ({
  profile,
  onClose,
  onLike,
  onPass,
}) => {
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    setActivePhoto(0);
  }, [profile?.id]);

  if (!profile) return null;

  const photos = profile.photos && profile.photos.length > 0 ? profile.photos : [profile.photo];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[420px] bg-[#faf7f5] rounded-t-[30px] sm:rounded-[30px] max-h-[90dvh] overflow-y-auto text-left shadow-2xl flex flex-col animate-sheet-up"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative w-full aspect-[4/4.4] bg-[#ebe5dd] overflow-hidden shrink-0">
          <img
            src={photos[activePhoto]}
            alt={profile.name}
            className="w-full h-full object-cover"
          />

          {photos.length > 1 && (
            <div className="absolute top-3.5 inset-x-4 z-20 flex gap-1.5">
              {photos.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhoto(idx)}
                  className={`h-[3px] flex-1 rounded-full transition-all cursor-pointer ${
                    idx === activePhoto ? 'bg-white shadow-sm' : 'bg-white/40'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />

          <div className="absolute bottom-4 left-5 right-5 text-white">
            <div className="flex items-baseline gap-2">
              <h2 className="text-[28px] leading-tight font-bold tracking-tight">{profile.name}</h2>
              <span className="text-[24px] font-normal text-white/85">{profile.age}</span>
            </div>
            <div className="text-[13px] text-white/90 flex items-center gap-3 mt-1 font-medium">
              <span className="flex items-center gap-1">
                <GraduationCap className="w-4 h-4" />
                {profile.college}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {profile.city}
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {profile.major && (
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#ebe4dc] text-xs">
              <BookOpen className="w-4 h-4 text-[#ff385c] shrink-0" />
              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-[#8c857d] block">
                  Studying
                </span>
                <span className="font-semibold text-[#181615] text-[13px]">{profile.major}</span>
              </div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-white border border-[#ebe4dc]">
            <h4 className="text-[11px] font-semibold text-[#8c857d] uppercase tracking-wider mb-1.5">
              About
            </h4>
            <p className="text-[14px] text-[#2d2926] leading-relaxed">
              {profile.bio}
            </p>
          </div>

          {profile.prompts &&
            profile.prompts.map((prompt, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-white border border-[#ebe4dc]"
              >
                <span className="text-[11px] font-semibold text-[#ff385c] block mb-1">
                  {prompt.question}
                </span>
                <p className="text-[15px] font-medium text-[#181615] leading-snug">
                  {prompt.answer}
                </p>
              </div>
            ))}

          {photos.length > 1 && (
            <div className="grid grid-cols-3 gap-2">
              {photos.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhoto(idx)}
                  className={`aspect-square rounded-2xl overflow-hidden cursor-pointer border-2 transition-all ${
                    idx === activePhoto
                      ? 'border-[#ff385c] scale-[0.97]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt={profile.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="pb-2">
            <h4 className="text-[11px] font-semibold text-[#8c857d] uppercase tracking-wider mb-2">
              Interests
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {profile.interests.map((interest, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1.5 rounded-full bg-white text-[#2d2926] border border-[#e7e0d7] font-medium"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 inset-x-0 px-5 py-4 bg-[#faf7f5]/95 border-t border-[#eae3db] backdrop-blur-md flex items-center justify-center gap-3 z-20">
          <button
            type="button"
            onClick={() => {
              onClose();
              onPass();
            }}
            className="flex-1 py-3 rounded-2xl bg-white hover:bg-[#f5f0ea] text-[#ff385c] font-semibold text-sm flex items-center justify-center gap-2 border border-[#e6dfd7] shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
            <span>Pass</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLike();
            }}
            className="flex-1 py-3 rounded-2xl bg-[#ff385c] hover:bg-[#f0284c] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_-4px_rgba(255,56,92,0.45)] transition-all cursor-pointer active:scale-95"
          >
            <Heart className="w-4 h-4 fill-white" />
            <span>Like</span>
          </button>
        </div>
      </div>
    </div>
  );
};
