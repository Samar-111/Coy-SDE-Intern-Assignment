'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { TopBar, BottomNav } from '@/components/Navbar';
import { SwipeCard } from '@/components/SwipeCard';
import { SwipeButtons } from '@/components/SwipeButtons';
import { MatchModal } from '@/components/MatchModal';
import { MatchesTab } from '@/components/MatchesTab';
import { HomeTab } from '@/components/HomeTab';
import { EmptyFeedState } from '@/components/EmptyFeedState';
import { ProfileDetailModal } from '@/components/ProfileDetailModal';
import { Profile } from '@/lib/db';

export default function CoyDiscoverApp() {
  const [activeTab, setActiveTab] = useState<'home' | 'discover' | 'matches'>('discover');
  const [feed, setFeed] = useState<Omit<Profile, 'hasLikedUser'>[]>([]);
  const [matches, setMatches] = useState<Omit<Profile, 'hasLikedUser'>[]>([]);
  const [loading, setLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState<Omit<Profile, 'hasLikedUser'> | null>(null);
  const [buttonTrigger, setButtonTrigger] = useState<'like' | 'pass' | null>(null);
  const [selectedProfileForDetails, setSelectedProfileForDetails] = useState<Omit<Profile, 'hasLikedUser'> | null>(null);
  const [historyCount, setHistoryCount] = useState(0);
  const [dragProgress, setDragProgress] = useState(0);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [feedRes, matchesRes] = await Promise.all([
        fetch('/api/feed', { cache: 'no-store' }),
        fetch('/api/matches', { cache: 'no-store' }),
      ]);

      const feedData = await feedRes.json();
      const matchesData = await matchesRes.json();

      if (feedData.success) {
        setFeed(feedData.profiles || []);
      }
      if (matchesData.success) {
        setMatches(matchesData.matches || []);
      }
    } catch (err) {
      console.error('Failed to load Coy data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSwipe = useCallback(async (profileId: string, action: 'like' | 'pass') => {
    setFeed((prev) => prev.filter((p) => p.id !== profileId));
    setHistoryCount((prev) => prev + 1);
    setButtonTrigger(null);
    setDragProgress(0);

    try {
      const res = await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId,
          action,
        }),
      });

      const data = await res.json();

      if (data.success && data.match && data.profile) {
        setMatchedProfile(data.profile);
        setMatches((prev) => [data.profile, ...prev.filter((m) => m.id !== data.profile.id)]);
      }
    } catch (err) {
      console.error('Error recording swipe:', err);
    }
  }, []);

  const handleRewind = useCallback(async () => {
    try {
      const res = await fetch('/api/undo', { method: 'POST' });
      const data = await res.json();
      if (data.success && data.profile) {
        setFeed((prev) => [data.profile, ...prev.filter((p) => p.id !== data.profile.id)]);
        setMatches((prev) => prev.filter((m) => m.id !== data.profile.id));
        setHistoryCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Failed to rewind swipe:', err);
    }
  }, []);

  const handleSwipeAnimationEnd = useCallback(() => {
    setButtonTrigger(null);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'discover' || feed.length === 0 || matchedProfile || selectedProfileForDetails || buttonTrigger) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setButtonTrigger('pass');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setButtonTrigger('like');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedProfileForDetails(feed[0]);
      } else if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleRewind();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, feed, matchedProfile, selectedProfileForDetails, buttonTrigger, handleRewind]);

  const handleReset = async () => {
    try {
      setIsResetting(true);
      await fetch('/api/reset', { method: 'POST' });
      setHistoryCount(0);
      setButtonTrigger(null);
      setDragProgress(0);
      await loadData();
    } catch (err) {
      console.error('Failed to reset demo:', err);
    } finally {
      setIsResetting(false);
    }
  };

  const bgScale = 0.94 + dragProgress * 0.06;
  const bgTranslateY = 12 - dragProgress * 12;
  const bgOpacity = 0.72 + dragProgress * 0.28;

  return (
    <main className="w-full max-w-[430px] h-[100dvh] sm:h-[90dvh] sm:max-h-[820px] sm:rounded-[38px] bg-[#faf7f5] text-[#181615] sm:border sm:border-[#e6dfd7] sm:shadow-[0_28px_70px_-18px_rgba(24,22,21,0.18)] flex flex-col overflow-hidden relative">
      <TopBar onReset={handleReset} isResetting={isResetting} />

      <div className="w-full flex-1 flex flex-col items-center justify-center relative overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center gap-3 text-[#78726b]">
            <div className="w-8 h-8 border-[3px] border-[#ff385c]/20 border-t-[#ff385c] rounded-full animate-spin" />
          </div>
        ) : activeTab === 'home' ? (
          <HomeTab onGoToDiscover={() => setActiveTab('discover')} />
        ) : activeTab === 'matches' ? (
          <MatchesTab
            matches={matches}
            onGoToDiscover={() => setActiveTab('discover')}
          />
        ) : (
          <div className="w-full flex-1 flex flex-col justify-between items-center px-4 pt-1 pb-2 overflow-hidden">
            <div className="relative w-full flex-1 min-h-0">
              {feed.length === 0 ? (
                <EmptyFeedState
                  onReset={handleReset}
                  onGoToMatches={() => setActiveTab('matches')}
                  matchCount={matches.length}
                  isResetting={isResetting}
                />
              ) : (
                <>
                  {feed.length > 1 && (
                    <div
                      style={{
                        transform: `scale(${bgScale}) translateY(${bgTranslateY}px)`,
                        opacity: bgOpacity,
                        transition: dragProgress === 0 ? 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease' : 'none',
                      }}
                      className="absolute inset-0 rounded-[28px] overflow-hidden pointer-events-none"
                    >
                      <SwipeCard
                        key={feed[1].id}
                        profile={feed[1]}
                        onSwipe={() => {}}
                        isFront={false}
                        onOpenDetails={() => {}}
                      />
                    </div>
                  )}

                  <SwipeCard
                    key={feed[0].id}
                    profile={feed[0]}
                    onSwipe={handleSwipe}
                    isFront={true}
                    triggerSwipe={buttonTrigger}
                    onSwipeAnimationEnd={handleSwipeAnimationEnd}
                    onOpenDetails={(p) => setSelectedProfileForDetails(p)}
                    onDragProgress={setDragProgress}
                  />
                </>
              )}
            </div>

            {feed.length > 0 && (
              <SwipeButtons
                onPass={() => setButtonTrigger('pass')}
                onLike={() => setButtonTrigger('like')}
                onRewind={handleRewind}
                canRewind={historyCount > 0}
                disabled={Boolean(buttonTrigger)}
              />
            )}
          </div>
        )}
      </div>

      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        matchCount={matches.length}
      />

      <ProfileDetailModal
        profile={selectedProfileForDetails}
        onClose={() => setSelectedProfileForDetails(null)}
        onPass={() => {
          setSelectedProfileForDetails(null);
          setButtonTrigger('pass');
        }}
        onLike={() => {
          setSelectedProfileForDetails(null);
          setButtonTrigger('like');
        }}
      />

      <MatchModal
        matchedProfile={matchedProfile}
        onClose={() => setMatchedProfile(null)}
        onViewMatches={() => {
          setMatchedProfile(null);
          setActiveTab('matches');
        }}
      />
    </main>
  );
}
