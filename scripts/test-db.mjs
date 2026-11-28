import { getAllProfiles, getFeedProfiles, recordSwipe, getMutualMatches, resetDemo, getUserState } from '../lib/db.ts';

async function runTests() {
  resetDemo();
  const all = getAllProfiles();
  if (all.length < 30) throw new Error(`Expected at least 30 profiles, got ${all.length}`);

  const likedCount = all.filter(p => p.hasLikedUser).length;
  if (likedCount < 5) throw new Error(`Expected at least 5 seeded profiles who liked user`);

  const feed1 = getFeedProfiles();
  if (feed1.length !== all.length) throw new Error('Initial feed should equal total profiles');
  for (const p of feed1) {
    if ('hasLikedUser' in p) throw new Error(`CRITICAL: hasLikedUser leaked on profile ${p.id}!`);
  }

  const firstProfile = feed1[0];
  const passRes = recordSwipe(firstProfile.id, 'pass');
  if (passRes.match !== false) throw new Error('Pass should not create a match');

  const feedAfterPass = getFeedProfiles();
  if (feedAfterPass.some(p => p.id === firstProfile.id)) {
    throw new Error('Swiped profile must never appear in feed again');
  }

  const matchCandidate = all.find(p => p.hasLikedUser && p.id !== firstProfile.id);
  if (!matchCandidate) throw new Error('No candidate found who liked user');

  const likeRes = recordSwipe(matchCandidate.id, 'like');
  if (likeRes.match !== true) throw new Error('Expected mutual match to be true!');
  if (!likeRes.profile || likeRes.profile.id !== matchCandidate.id) {
    throw new Error('Expected matched profile details in response');
  }

  const matches = getMutualMatches();
  if (!matches.some(m => m.id === matchCandidate.id)) {
    throw new Error('Expected matched candidate in mutual matches list');
  }

  const state = getUserState();
  if (!state.swipes[firstProfile.id] || !state.swipes[matchCandidate.id]) {
    throw new Error('Swipes not persisted in state');
  }
  if (!state.matches.includes(matchCandidate.id)) {
    throw new Error('Match not persisted in state');
  }

  resetDemo();
  const resetFeed = getFeedProfiles();
  const resetMatches = getMutualMatches();
  if (resetFeed.length !== all.length || resetMatches.length !== 0) {
    throw new Error('Reset demo did not restore initial state');
  }

  console.log('All backend verification tests passed!');
}

runTests().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
