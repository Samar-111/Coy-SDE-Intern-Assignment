'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from '@/components/Navbar';
import { SwipeCard } from '@/components/SwipeCard';
import { SwipeButtons } from '@/components/SwipeButtons';
import { MatchModal } from '@/components/MatchModal';
import { MatchesTab } from '@/components/MatchesTab';
import { HomeTab } from '@/components/HomeTab';
import { EmptyFeedState } from '@/components/EmptyFeedState';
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

  // Fetch feed and matches from backend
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

  // Handle Swipe (Like or Pass)
  const handleSwipe = async (action: 'like' | 'pass') => {
    if (feed.length === 0) return;

    const currentProfile = feed[0];

    // Optimistically remove card from front of feed
    setFeed((prev) => prev.slice(1));
    setButtonTrigger(null);

    try {
      const res = await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: currentProfile.id,
          action,
        }),
      });

      const data = await res.json();

      if (data.success && data.match && data.profile) {
        // Mutual match occurred!
        setMatchedProfile(data.profile);
        setMatches((prev) => [data.profile, ...prev]);
      }
    } catch (err) {
      console.error('Error recording swipe:', err);
    }
  };

  // Keyboard shortcut controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'discover' || feed.length === 0 || matchedProfile) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setButtonTrigger('pass');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setButtonTrigger('like');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, feed, matchedProfile]);

  // Reset Demo
  const handleReset = async () => {
    try {
      setIsResetting(true);
      await fetch('/api/reset', { method: 'POST' });
      await loadData();
    } catch (err) {
      console.error('Failed to reset demo:', err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <main className="w-full min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        matchCount={matches.length}
        onReset={handleReset}
        isResetting={isResetting}
      />

      {/* Main View Area */}
      <div className="w-full flex-1 flex flex-col items-center justify-center relative overflow-hidden py-2 px-3">
        {loading ? (
          /* Loading State */
          <div className="flex flex-col items-center gap-3 text-slate-400">
            <div className="w-10 h-10 border-3 border-rose-500/20 border-t-rose-500 rounded-full animate-spin" />
            <span className="text-xs font-medium">Loading discovery feed...</span>
          </div>
        ) : activeTab === 'home' ? (
          /* HOME TAB (Placeholder) */
          <HomeTab onGoToDiscover={() => setActiveTab('discover')} />
        ) : activeTab === 'matches' ? (
          /* MATCHES TAB */
          <MatchesTab
            matches={matches}
            onGoToDiscover={() => setActiveTab('discover')}
          />
        ) : (
          /* DISCOVER TAB (Swipe Experience) */
          <div className="w-full max-w-sm flex-1 flex flex-col justify-between items-center h-full max-h-[640px]">
            {/* Feed Counter & Campus Tag */}
            <div className="w-full flex items-center justify-between px-2 mb-2 text-xs text-slate-300">
              <div className="flex items-center gap-1.5 font-medium">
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

            {/* Card Deck Container */}
            <div className="relative w-full aspect-[3/4.2] max-h-[500px]">
              {feed.length === 0 ? (
                <EmptyFeedState
                  onReset={handleReset}
                  onGoToMatches={() => setActiveTab('matches')}
                  matchCount={matches.length}
                  isResetting={isResetting}
                />
              ) : (
                <>
                  {/* Background Card (Index 1) for realistic depth */}
                  {feed.length > 1 && (
                    <div className="absolute inset-0 scale-[0.95] translate-y-2 opacity-60 rounded-3xl overflow-hidden pointer-events-none transition-all duration-200">
                      <SwipeCard
                        profile={feed[1]}
                        onSwipe={() => {}}
                        isFront={false}
                      />
                    </div>
                  )}

                  {/* Active Foreground Card (Index 0) */}
                  <SwipeCard
                    key={feed[0].id}
                    profile={feed[0]}
                    onSwipe={handleSwipe}
                    isFront={true}
                    triggerSwipe={buttonTrigger}
                    onSwipeAnimationEnd={() => setButtonTrigger(null)}
                  />
                </>
              )}
            </div>

            {/* Action Buttons (Pass / Info / Like) */}
            {feed.length > 0 && (
              <SwipeButtons
                onPass={() => setButtonTrigger('pass')}
                onLike={() => setButtonTrigger('like')}
                onInfo={() => {
                  // Toggle active card info
                }}
                disabled={Boolean(buttonTrigger)}
              />
            )}
          </div>
        )}
      </div>

      {/* Mutual Match Celebration Modal */}
      <MatchModal
        matchedProfile={matchedProfile}
        onClose={() => setMatchedProfile(null)}
        onViewMatches={() => {
          setMatchedProfile(null);
          setActiveTab('matches');
        }}
      />

      {/* Footer Branding */}
      <footer className="w-full text-center py-2 text-[10px] text-slate-400 border-t border-slate-900">
        Coy Discover • Double-Blind Secret Crush Guarantee
      </footer>
    </main>
  );
}
