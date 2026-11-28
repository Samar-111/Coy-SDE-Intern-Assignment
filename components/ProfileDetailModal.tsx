'use client';

import React, { useState } from 'react';
import { X, MapPin, GraduationCap, Sparkles, BookOpen, Heart, Check, ArrowLeft } from 'lucide-react';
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

  if (!profile) return null;

  const photos = profile.photos && profile.photos.length > 0 ? profile.photos : [profile.photo];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto text-left shadow-2xl flex flex-col">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-30 p-2 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white shadow-lg transition-colors border border-slate-700/60"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative w-full aspect-[4/4.5] bg-slate-950 overflow-hidden">
          <img
            src={photos[activePhoto]}
            alt={profile.name}
            className="w-full h-full object-cover"
          />

          <div className="absolute top-3 inset-x-4 z-20 flex gap-1.5">
            {photos.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActivePhoto(idx)}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  idx === activePhoto ? 'bg-white shadow' : 'bg-white/40'
                }`}
              />
            ))}
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-black/20 pointer-events-none" />

          <div className="absolute bottom-3 left-4 right-4 text-white">
            <div className="flex items-baseline gap-2">
              <h2 className="text-3xl font-black">{profile.name}</h2>
              <span className="text-2xl font-bold text-slate-300">{profile.age}</span>
            </div>
            <div className="text-xs text-rose-300 flex items-center gap-1.5 mt-1 font-medium">
              <GraduationCap className="w-4 h-4" />
              <span>{profile.college}</span>
              <span>•</span>
              <MapPin className="w-4 h-4" />
              <span>{profile.city}</span>
            </div>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {profile.major && (
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-200">
              <BookOpen className="w-4 h-4 text-rose-400 shrink-0" />
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Course / Major</span>
                <span className="font-semibold text-white">{profile.major}</span>
              </div>
            </div>
          )}

          <div>
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              About Me
            </h4>
            <p className="text-sm text-slate-200 leading-relaxed bg-slate-800/40 p-3.5 rounded-2xl border border-slate-800">
              {profile.bio}
            </p>
          </div>

          {profile.prompts && profile.prompts.map((prompt, i) => (
            <div key={i} className="p-4 rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-800/40 border border-slate-700/70">
              <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block mb-1">
                {prompt.question}
              </span>
              <p className="text-sm font-medium text-white italic">
                "{prompt.answer}"
              </p>
            </div>
          ))}

          {photos.length > 1 && (
            <div>
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Gallery
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {photos.map((url, idx) => (
                  <div
                    key={idx}
                    onClick={() => setActivePhoto(idx)}
                    className={`aspect-square rounded-2xl overflow-hidden cursor-pointer border-2 transition-all ${
                      idx === activePhoto ? 'border-rose-500 scale-[0.98]' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="Profile photo" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Passions & Interests
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {profile.interests.map((interest, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1 rounded-full bg-slate-800 text-slate-200 border border-slate-700 font-medium"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 inset-x-0 p-4 bg-slate-900/95 border-t border-slate-800/90 backdrop-blur-md flex items-center justify-center gap-6 z-20">
          <button
            type="button"
            onClick={() => {
              onClose();
              onPass();
            }}
            className="flex-1 py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-rose-400 font-bold text-sm flex items-center justify-center gap-2 border border-slate-700 transition-all cursor-pointer active:scale-95"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
            <span>Pass</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLike();
            }}
            className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-500/25 transition-all cursor-pointer active:scale-95"
          >
            <Heart className="w-5 h-5 fill-white" />
            <span>Like</span>
          </button>
        </div>
      </div>
    </div>
  );
};
