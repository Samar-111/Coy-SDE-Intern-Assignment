'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MapPin, GraduationCap, ChevronUp } from 'lucide-react';
import { Profile } from '@/lib/db';

interface SwipeCardProps {
  profile: Omit<Profile, 'hasLikedUser'>;
  onSwipe: (profileId: string, action: 'like' | 'pass') => void;
  isFront: boolean;
  triggerSwipe?: 'like' | 'pass' | null;
  onSwipeAnimationEnd?: () => void;
  onOpenDetails: (profile: Omit<Profile, 'hasLikedUser'>) => void;
}

export const SwipeCard: React.FC<SwipeCardProps> = ({
  profile,
  onSwipe,
  isFront,
  triggerSwipe,
  onSwipeAnimationEnd,
  onOpenDetails,
}) => {
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [swipeExit, setSwipeExit] = useState<'like' | 'pass' | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const startPos = useRef({ x: 0, y: 0 });
  const hasMoved = useRef(false);
  const isExitingRef = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const onSwipeRef = useRef(onSwipe);
  const onSwipeAnimationEndRef = useRef(onSwipeAnimationEnd);

  useEffect(() => {
    onSwipeRef.current = onSwipe;
    onSwipeAnimationEndRef.current = onSwipeAnimationEnd;
  });

  const photos = profile.photos && profile.photos.length > 0 ? profile.photos : [profile.photo];

  useEffect(() => {
    if (!triggerSwipe || !isFront || isExitingRef.current) return;

    isExitingRef.current = true;
    setSwipeExit(triggerSwipe);

    const timer = setTimeout(() => {
      onSwipeRef.current(profile.id, triggerSwipe);
      if (onSwipeAnimationEndRef.current) {
        onSwipeAnimationEndRef.current();
      }
    }, 260);

    return () => {
      clearTimeout(timer);
    };
  }, [triggerSwipe, isFront, profile.id]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isFront || isExitingRef.current) return;
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    hasMoved.current = false;
    startPos.current = { x: e.clientX, y: e.clientY };
    if (cardRef.current) {
      cardRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !isFront || isExitingRef.current) return;
    const dx = e.clientX - startPos.current.x;
    const dy = (e.clientY - startPos.current.y) * 0.35;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      hasMoved.current = true;
    }
    setDragOffset({ x: dx, y: dy });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging || !isFront || isExitingRef.current) return;
    setIsDragging(false);

    try {
      if (cardRef.current && cardRef.current.hasPointerCapture(e.pointerId)) {
        cardRef.current.releasePointerCapture(e.pointerId);
      }
    } catch (err) {}

    const SWIPE_THRESHOLD = 85;
    if (dragOffset.x > SWIPE_THRESHOLD) {
      isExitingRef.current = true;
      setSwipeExit('like');
      setTimeout(() => {
        onSwipeRef.current(profile.id, 'like');
        if (onSwipeAnimationEndRef.current) onSwipeAnimationEndRef.current();
      }, 240);
    } else if (dragOffset.x < -SWIPE_THRESHOLD) {
      isExitingRef.current = true;
      setSwipeExit('pass');
      setTimeout(() => {
        onSwipeRef.current(profile.id, 'pass');
        if (onSwipeAnimationEndRef.current) onSwipeAnimationEndRef.current();
      }, 240);
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  const handlePhotoTap = (e: React.MouseEvent) => {
    if (hasMoved.current || isExitingRef.current) return;
    if ((e.target as HTMLElement).closest('button')) return;
    if (!cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const tapX = e.clientX - rect.left;
    const width = rect.width;

    if (tapX < width * 0.4) {
      setActivePhotoIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else {
      setActivePhotoIndex((prev) => (prev < photos.length - 1 ? prev + 1 : prev));
    }
  };

  const rotation = (dragOffset.x / 240) * 14;
  const likeOpacity = Math.min(Math.max((dragOffset.x - 12) / 70, 0), 1);
  const nopeOpacity = Math.min(Math.max((-dragOffset.x - 12) / 70, 0), 1);

  let transformStyle = '';
  let transitionStyle = isDragging ? 'none' : 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease';

  if (swipeExit === 'like') {
    transformStyle = 'translateX(135%) translateY(15px) rotate(20deg)';
    transitionStyle = 'transform 0.26s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease';
  } else if (swipeExit === 'pass') {
    transformStyle = 'translateX(-135%) translateY(15px) rotate(-20deg)';
    transitionStyle = 'transform 0.26s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease';
  } else if (isDragging) {
    transformStyle = `translateX(${dragOffset.x}px) translateY(${dragOffset.y}px) rotate(${rotation}deg)`;
  } else {
    transformStyle = 'translateX(0px) translateY(0px) rotate(0deg)';
  }

  return (
    <div
      ref={cardRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={handlePhotoTap}
      style={{
        transform: transformStyle,
        transition: transitionStyle,
        touchAction: 'none',
      }}
      className={`absolute inset-0 w-full h-full rounded-3xl overflow-hidden shadow-2xl bg-slate-900 border border-slate-800/90 select-none ${
        isFront ? 'z-20 cursor-grab active:cursor-grabbing' : 'z-10 pointer-events-none'
      }`}
    >
      <div className="absolute inset-0 bg-slate-950">
        <img
          src={photos[activePhotoIndex]}
          alt={profile.name}
          className="w-full h-full object-cover pointer-events-none"
          loading="eager"
        />
      </div>

      <div className="absolute top-2.5 inset-x-3 z-30 flex gap-1 pointer-events-none">
        {photos.map((_, idx) => (
          <div
            key={idx}
            className={`h-1 flex-1 rounded-full transition-all duration-200 ${
              idx === activePhotoIndex
                ? 'bg-white shadow-sm'
                : 'bg-white/30 backdrop-blur-sm'
            }`}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-slate-950/50 to-transparent pointer-events-none" />

      <div
        style={{ opacity: swipeExit === 'like' ? 1 : likeOpacity }}
        className="absolute top-7 left-6 border-[3px] border-emerald-400 bg-emerald-500/25 backdrop-blur-md text-emerald-300 font-black text-xl tracking-wider px-3.5 py-1 rounded-xl uppercase rotate-[-14deg] pointer-events-none shadow-lg z-30 transition-opacity"
      >
        LIKE
      </div>

      <div
        style={{ opacity: swipeExit === 'pass' ? 1 : nopeOpacity }}
        className="absolute top-7 right-6 border-[3px] border-rose-500 bg-rose-500/25 backdrop-blur-md text-rose-400 font-black text-xl tracking-wider px-3.5 py-1 rounded-xl uppercase rotate-[14deg] pointer-events-none shadow-lg z-30 transition-opacity"
      >
        PASS
      </div>

      <div className="absolute bottom-0 inset-x-0 p-4 pb-3.5 text-white z-20 flex flex-col justify-end pointer-events-auto">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-black tracking-tight text-white">{profile.name}</h2>
            <span className="text-xl font-bold text-slate-300">{profile.age}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(profile);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-900/85 hover:bg-slate-800 text-rose-300 hover:text-white border border-rose-500/30 transition-all text-xs font-semibold shadow-md backdrop-blur-md cursor-pointer"
          >
            <span>Full Profile</span>
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 mb-2 text-xs text-slate-300">
          <div className="flex items-center gap-1 bg-slate-900/80 border border-slate-700/70 px-2.5 py-1 rounded-full backdrop-blur-md">
            <GraduationCap className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="font-medium truncate max-w-[160px]">{profile.college}</span>
          </div>

          <div className="flex items-center gap-1 bg-slate-900/80 border border-slate-700/70 px-2.5 py-1 rounded-full backdrop-blur-md">
            <MapPin className="w-3.5 h-3.5 text-pink-400 shrink-0" />
            <span className="font-medium">{profile.city}</span>
          </div>
        </div>

        {profile.prompts && profile.prompts.length > 0 && (
          <div className="mb-2 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md">
            <div className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
              {profile.prompts[0].question}
            </div>
            <div className="text-xs text-slate-200 mt-0.5 line-clamp-1 italic">
              "{profile.prompts[0].answer}"
            </div>
          </div>
        )}

        <p className="text-xs text-slate-300 leading-snug line-clamp-2 mb-2">
          {profile.bio}
        </p>

        <div className="flex flex-wrap gap-1">
          {profile.interests.slice(0, 3).map((interest, idx) => (
            <span
              key={idx}
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700/60 backdrop-blur-md"
            >
              {interest}
            </span>
          ))}
          {profile.interests.length > 3 && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-400">
              +{profile.interests.length - 3}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
