'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import { Profile } from '@/lib/db';

interface SwipeCardProps {
  profile: Omit<Profile, 'hasLikedUser'>;
  onSwipe: (profileId: string, action: 'like' | 'pass') => void;
  isFront: boolean;
  triggerSwipe?: 'like' | 'pass' | null;
  onSwipeAnimationEnd?: () => void;
  onOpenDetails: (profile: Omit<Profile, 'hasLikedUser'>) => void;
  onDragProgress?: (progress: number) => void;
}

export const SwipeCard: React.FC<SwipeCardProps> = ({
  profile,
  onSwipe,
  isFront,
  triggerSwipe,
  onSwipeAnimationEnd,
  onOpenDetails,
  onDragProgress,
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
  const onDragProgressRef = useRef(onDragProgress);

  useEffect(() => {
    onSwipeRef.current = onSwipe;
    onSwipeAnimationEndRef.current = onSwipeAnimationEnd;
    onDragProgressRef.current = onDragProgress;
  });

  const photos = profile.photos && profile.photos.length > 0 ? profile.photos : [profile.photo];

  useEffect(() => {
    if (!triggerSwipe || !isFront || isExitingRef.current) return;

    isExitingRef.current = true;
    setSwipeExit(triggerSwipe);
    onDragProgressRef.current?.(1);

    const timer = setTimeout(() => {
      onSwipeRef.current(profile.id, triggerSwipe);
      onDragProgressRef.current?.(0);
      if (onSwipeAnimationEndRef.current) {
        onSwipeAnimationEndRef.current();
      }
    }, 280);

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
    const dy = (e.clientY - startPos.current.y) * 0.28;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      hasMoved.current = true;
    }
    setDragOffset({ x: dx, y: dy });
    onDragProgressRef.current?.(Math.min(Math.abs(dx) / 120, 1));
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
      onDragProgressRef.current?.(1);
      setTimeout(() => {
        onSwipeRef.current(profile.id, 'like');
        onDragProgressRef.current?.(0);
        if (onSwipeAnimationEndRef.current) onSwipeAnimationEndRef.current();
      }, 250);
    } else if (dragOffset.x < -SWIPE_THRESHOLD) {
      isExitingRef.current = true;
      setSwipeExit('pass');
      onDragProgressRef.current?.(1);
      setTimeout(() => {
        onSwipeRef.current(profile.id, 'pass');
        onDragProgressRef.current?.(0);
        if (onSwipeAnimationEndRef.current) onSwipeAnimationEndRef.current();
      }, 250);
    } else {
      setDragOffset({ x: 0, y: 0 });
      onDragProgressRef.current?.(0);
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
  const likeOpacity = Math.min(Math.max((dragOffset.x - 14) / 70, 0), 1);
  const nopeOpacity = Math.min(Math.max((-dragOffset.x - 14) / 70, 0), 1);

  let transformStyle = '';
  let transitionStyle = isDragging
    ? 'none'
    : 'transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.24s ease';

  if (swipeExit === 'like') {
    transformStyle = 'translateX(138%) translateY(24px) rotate(22deg)';
    transitionStyle = 'transform 0.28s cubic-bezier(0.32, 0, 0.67, 0), opacity 0.24s ease';
  } else if (swipeExit === 'pass') {
    transformStyle = 'translateX(-138%) translateY(24px) rotate(-22deg)';
    transitionStyle = 'transform 0.28s cubic-bezier(0.32, 0, 0.67, 0), opacity 0.24s ease';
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
      className={`absolute inset-0 w-full h-full rounded-[28px] overflow-hidden shadow-[0_20px_44px_-14px_rgba(24,22,21,0.28)] bg-[#1f1c1a] select-none ${
        isFront ? 'z-20 cursor-grab active:cursor-grabbing' : 'z-10 pointer-events-none'
      }`}
    >
      <div className="absolute inset-0 bg-[#2a2521]">
        <img
          src={photos[activePhotoIndex]}
          alt={profile.name}
          className="w-full h-full object-cover pointer-events-none transition-transform duration-500"
          loading="eager"
        />
      </div>

      {photos.length > 1 && (
        <div className="absolute top-3 inset-x-3.5 z-30 flex gap-1.5 pointer-events-none">
          {photos.map((_, idx) => (
            <div
              key={idx}
              className={`h-[3px] flex-1 rounded-full transition-all duration-300 ${
                idx === activePhotoIndex
                  ? 'bg-white shadow-sm'
                  : 'bg-white/35 backdrop-blur-sm'
              }`}
            />
          ))}
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-black/35 to-transparent pointer-events-none" />

      <div
        style={{
          opacity: swipeExit === 'like' ? 1 : likeOpacity,
          transform: `rotate(-12deg) scale(${swipeExit === 'like' ? 1.05 : 0.85 + likeOpacity * 0.2})`,
        }}
        className="absolute top-9 left-6 border-[3px] border-emerald-400 bg-emerald-500/20 backdrop-blur-md text-emerald-300 font-black text-xl tracking-widest px-4 py-1 rounded-xl uppercase pointer-events-none shadow-lg z-30"
      >
        LIKE
      </div>

      <div
        style={{
          opacity: swipeExit === 'pass' ? 1 : nopeOpacity,
          transform: `rotate(12deg) scale(${swipeExit === 'pass' ? 1.05 : 0.85 + nopeOpacity * 0.2})`,
        }}
        className="absolute top-9 right-6 border-[3px] border-[#ff385c] bg-[#ff385c]/20 backdrop-blur-md text-[#ff6b85] font-black text-xl tracking-widest px-4 py-1 rounded-xl uppercase pointer-events-none shadow-lg z-30"
      >
        PASS
      </div>

      <div className="absolute bottom-0 inset-x-0 p-5 text-white z-20 flex flex-col justify-end pointer-events-auto">
        <div className="flex items-end justify-between gap-2 mb-1">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <h2 className="text-[26px] leading-tight font-bold tracking-tight text-white truncate">
                {profile.name}
              </h2>
              <span className="text-[22px] font-normal text-white/85 shrink-0">
                {profile.age}
              </span>
            </div>
            <p className="text-[13px] font-medium text-white/80 truncate mt-0.5">
              {profile.college} · {profile.city}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(profile);
            }}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white flex items-center justify-center transition-all duration-200 active:scale-90 shrink-0 cursor-pointer"
            title="View full profile"
            aria-label="View full profile"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[13px] text-white/90 leading-snug line-clamp-2 mt-1.5 mb-2.5">
          {profile.bio}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {profile.interests.slice(0, 3).map((interest, idx) => (
            <span
              key={idx}
              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/15 text-white/95 backdrop-blur-md"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
