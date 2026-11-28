'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MapPin, GraduationCap, Info, Heart, X, Sparkles, CheckCircle2 } from 'lucide-react';
import { Profile } from '@/lib/db';

interface SwipeCardProps {
  profile: Omit<Profile, 'hasLikedUser'>;
  onSwipe: (action: 'like' | 'pass') => void;
  isFront: boolean;
  nextProfile?: Omit<Profile, 'hasLikedUser'>;
  triggerSwipe?: 'like' | 'pass' | null;
  onSwipeAnimationEnd?: () => void;
}

export const SwipeCard: React.FC<SwipeCardProps> = ({
  profile,
  onSwipe,
  isFront,
  nextProfile,
  triggerSwipe,
  onSwipeAnimationEnd,
}) => {
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [swipeExit, setSwipeExit] = useState<'like' | 'pass' | null>(null);
  const [showFullBio, setShowFullBio] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const startPos = useRef({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  // External trigger (from desktop button clicks or keyboard shortcuts)
  useEffect(() => {
    if (triggerSwipe && isFront && !swipeExit) {
      setSwipeExit(triggerSwipe);
      const timer = setTimeout(() => {
        onSwipe(triggerSwipe);
        if (onSwipeAnimationEnd) onSwipeAnimationEnd();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [triggerSwipe, isFront, swipeExit, onSwipe, onSwipeAnimationEnd]);

  // Pointer Down (Mouse or Touch)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isFront || swipeExit) return;
    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    if (cardRef.current) {
      cardRef.current.setPointerCapture(e.pointerId);
    }
  };

  // Pointer Move
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !isFront || swipeExit) return;
    const dx = e.clientX - startPos.current.x;
    const dy = (e.clientY - startPos.current.y) * 0.4; // Dampened vertical movement
    setDragOffset({ x: dx, y: dy });
  };

  // Pointer Up / Cancel
  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging || !isFront || swipeExit) return;
    setIsDragging(false);

    try {
      if (cardRef.current && cardRef.current.hasPointerCapture(e.pointerId)) {
        cardRef.current.releasePointerCapture(e.pointerId);
      }
    } catch (err) {}

    const SWIPE_THRESHOLD = 90;
    if (dragOffset.x > SWIPE_THRESHOLD) {
      // Swiped Right -> Like
      setSwipeExit('like');
      setTimeout(() => {
        onSwipe('like');
        if (onSwipeAnimationEnd) onSwipeAnimationEnd();
      }, 250);
    } else if (dragOffset.x < -SWIPE_THRESHOLD) {
      // Swiped Left -> Pass
      setSwipeExit('pass');
      setTimeout(() => {
        onSwipe('pass');
        if (onSwipeAnimationEnd) onSwipeAnimationEnd();
      }, 250);
    } else {
      // Snap back smoothly
      setDragOffset({ x: 0, y: 0 });
    }
  };

  // Card dynamics calculations
  const rotation = (dragOffset.x / 250) * 14;
  const likeOpacity = Math.min(Math.max((dragOffset.x - 15) / 80, 0), 1);
  const nopeOpacity = Math.min(Math.max((-dragOffset.x - 15) / 80, 0), 1);

  let transformStyle = '';
  let transitionStyle = isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease';

  if (swipeExit === 'like') {
    transformStyle = 'translateX(130%) translateY(20px) rotate(22deg)';
    transitionStyle = 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease';
  } else if (swipeExit === 'pass') {
    transformStyle = 'translateX(-130%) translateY(20px) rotate(-22deg)';
    transitionStyle = 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease';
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
      style={{
        transform: transformStyle,
        transition: transitionStyle,
        touchAction: 'none',
      }}
      className={`absolute inset-0 w-full h-full rounded-3xl overflow-hidden shadow-2xl bg-slate-900 border border-slate-800/80 cursor-grab active:cursor-grabbing select-none ${
        isFront ? 'z-20' : 'z-10 pointer-events-none'
      }`}
    >
      {/* Background Image with shimmer loading placeholder */}
      <div className="absolute inset-0 bg-slate-800">
        <img
          src={profile.photo}
          alt={profile.name}
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover pointer-events-none transition-opacity duration-300 ${
            imageLoaded ? 'opacity-100' : 'opacity-30'
          }`}
          loading="eager"
        />
      </div>

      {/* Cinematic Vignette Gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-slate-950/60 to-transparent pointer-events-none" />

      {/* LIKE BADGE STAMP */}
      <div
        style={{ opacity: swipeExit === 'like' ? 1 : likeOpacity }}
        className="absolute top-8 left-7 border-4 border-emerald-400 bg-emerald-500/20 backdrop-blur-sm text-emerald-300 font-black text-2xl tracking-widest px-4 py-1.5 rounded-xl uppercase rotate-[-16deg] pointer-events-none shadow-lg z-30 transition-opacity"
      >
        LIKE
      </div>

      {/* NOPE BADGE STAMP */}
      <div
        style={{ opacity: swipeExit === 'pass' ? 1 : nopeOpacity }}
        className="absolute top-8 right-7 border-4 border-rose-500 bg-rose-500/20 backdrop-blur-sm text-rose-400 font-black text-2xl tracking-widest px-4 py-1.5 rounded-xl uppercase rotate-[16deg] pointer-events-none shadow-lg z-30 transition-opacity"
      >
        PASS
      </div>

      {/* Bottom Profile Details */}
      <div className="absolute bottom-0 inset-x-0 p-5 text-white z-20 flex flex-col justify-end">
        {/* Name and Age */}
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-white">{profile.name}</h2>
            <span className="text-xl font-medium text-slate-300">{profile.age}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowFullBio(!showFullBio);
            }}
            className="p-2 rounded-full bg-slate-900/70 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 transition-colors shadow-md backdrop-blur-md"
            title="Toggle bio and interests"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>

        {/* College & Location tags */}
        <div className="flex flex-wrap items-center gap-2 mb-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-1 bg-slate-900/80 border border-slate-700/70 px-2.5 py-1 rounded-full backdrop-blur-md shadow-sm">
            <GraduationCap className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="font-medium truncate max-w-[170px]">{profile.college}</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-900/80 border border-slate-700/70 px-2.5 py-1 rounded-full backdrop-blur-md shadow-sm">
            <MapPin className="w-3.5 h-3.5 text-pink-400 shrink-0" />
            <span className="font-medium">{profile.city}</span>
          </div>
        </div>

        {/* Bio */}
        <p className={`text-sm text-slate-200 leading-snug mb-3 drop-shadow ${showFullBio ? '' : 'line-clamp-2'}`}>
          {profile.bio}
        </p>

        {/* Interests Pills */}
        <div className="flex flex-wrap gap-1.5">
          {profile.interests.map((interest, idx) => (
            <span
              key={idx}
              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700/50 backdrop-blur-md"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
