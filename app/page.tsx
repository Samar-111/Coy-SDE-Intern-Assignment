'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from '@/components/Navbar';
import { SwipeCard } from '@/components/SwipeCard';
import { SwipeButtons } from '@/components/SwipeButtons';
import { MatchModal } from '@/components/MatchModal';
import { MatchesTab } from '@/components/MatchesTab';
import { HomeTab } from '@/components/HomeTab';
import { EmptyFeedState } from '@/components/EmptyFeedState';
import { ProfileDetailModal } from '@/components/ProfileDetailModal';
import { Profile } from '@/lib/db';
import { Sparkles, Layers } from 'lucide-react';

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
      await loadData();
    } catch (err) {
      console.error('Failed to reset demo:', err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <main className="w-full min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        matchCount={matches.length}
        onReset={handleReset}
        isResetting={isResetting}
      />

      <div className="w-full flex-1 flex flex-col items-center justify-center relative overflow-hidden py-1 px-3">
        {loading ? (
          <div className="flex flex-col items-center gap-3 text-slate-400">
            <div className="w-10 h-10 border-[3px] border-rose-500/20 border-t-rose-500 rounded-full animate-spin" />
            <span className="text-xs font-medium">Loading discovery feed...</span>
          </div>
        ) : activeTab === 'home' ? (
          <HomeTab onGoToDiscover={() => setActiveTab('discover')} />
        ) : activeTab === 'matches' ? (
          <MatchesTab
            matches={matches}
            onGoToDiscover={() => setActiveTab('discover')}
          />
        ) : (
          <div className="w-full max-w-sm flex-1 flex flex-col justify-between items-center h-full max-h-[660px]">
            <div className="w-full flex items-center justify-between px-2 mb-1.5 text-xs text-slate-300">
              <div className="flex items-center gap-1.5 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                <span>Campus Discovery</span>
              </div>
              {feed.length > 0 && (
                <div className="flex items-center gap-1 font-mono text-[11px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full text-slate-300">
                  <Layers className="w-3 h-3 text-slate-400" />
                  <span>{feed.length} remaining</span>
                </div>
              )}
            </div>

            <div className="relative w-full aspect-[3/4.4] max-h-[510px]">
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
                    <div className="absolute inset-0 scale-[0.98] translate-y-1 rounded-3xl overflow-hidden pointer-events-none transition-all duration-200">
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
                  />
                </>
              )}
            </div>

            {feed.length > 0 && (
              <SwipeButtons
                onPass={() => setButtonTrigger('pass')}
                onLike={() => setButtonTrigger('like')}
                onInfo={() => setSelectedProfileForDetails(feed[0])}
                onRewind={handleRewind}
                canRewind={historyCount > 0}
                disabled={Boolean(buttonTrigger)}
              />
            )}
          </div>
        )}
      </div>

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

      <footer className="w-full text-center py-2 text-[10px] text-slate-400 border-t border-slate-900">
        Coy Discover • Double-Blind Secret Crush Guarantee
      </footer>
    </main>
  );
}
