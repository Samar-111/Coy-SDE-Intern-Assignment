import { getAllProfiles, getFeedProfiles, recordSwipe, getMutualMatches, resetDemo, getUserState } from '../lib/db.ts';

async function runTests() {
  console.log('--- 1. Testing Seed Data ---');
  resetDemo();
  const all = getAllProfiles();
  console.log(`Total seeded profiles: ${all.length}`);
  if (all.length < 30) throw new Error(`Expected at least 30 profiles, got ${all.length}`);

  const likedCount = all.filter(p => p.hasLikedUser).length;
  console.log(`Profiles who have already liked user: ${likedCount}`);
  if (likedCount < 5) throw new Error(`Expected at least 5 seeded profiles who liked user`);

  console.log('--- 2. Testing Feed API (Privacy Check) ---');
  const feed1 = getFeedProfiles();
  console.log(`Initial feed count: ${feed1.length}`);
  if (feed1.length !== all.length) throw new Error('Initial feed should equal total profiles');
  // Privacy check: ensure hasLikedUser is never leaked
  for (const p of feed1) {
    if ('hasLikedUser' in p) throw new Error(`CRITICAL: hasLikedUser leaked on profile ${p.id}!`);
  }
  console.log('Privacy check passed: hasLikedUser is strictly hidden from feed.');

  console.log('--- 3. Testing Passing a Profile ---');
  const firstProfile = feed1[0];
  const passRes = recordSwipe(firstProfile.id, 'pass');
  console.log('Pass result:', passRes);
  if (passRes.match !== false) throw new Error('Pass should not create a match');

  const feedAfterPass = getFeedProfiles();
  if (feedAfterPass.some(p => p.id === firstProfile.id)) {
    throw new Error('Swiped profile must never appear in feed again');
  }
  console.log(`Feed count after pass: ${feedAfterPass.length} (Profile removed permanently)`);

  console.log('--- 4. Testing Mutual Match on a Profile Who Liked User ---');
  const matchCandidate = all.find(p => p.hasLikedUser && p.id !== firstProfile.id);
  if (!matchCandidate) throw new Error('No candidate found who liked user');

  const likeRes = recordSwipe(matchCandidate.id, 'like');
  console.log('Like result (should match):', likeRes);
  if (likeRes.match !== true) throw new Error('Expected mutual match to be true!');
  if (!likeRes.profile || likeRes.profile.id !== matchCandidate.id) {
    throw new Error('Expected matched profile details in response');
  }
  console.log(`Mutual match created successfully with ${likeRes.profile.name}!`);

  console.log('--- 5. Testing Matches List API ---');
  const matches = getMutualMatches();
  console.log(`Mutual matches count: ${matches.length}`);
  if (!matches.some(m => m.id === matchCandidate.id)) {
    throw new Error('Expected matched candidate in mutual matches list');
  }

  console.log('--- 6. Testing Persistence ---');
  const state = getUserState();
  if (!state.swipes[firstProfile.id] || !state.swipes[matchCandidate.id]) {
    throw new Error('Swipes not persisted in state');
  }
  if (!state.matches.includes(matchCandidate.id)) {
    throw new Error('Match not persisted in state');
  }
  console.log('Persistence verified: swipes and matches saved in data/db.json.');

  console.log('--- 7. Testing Reset Demo ---');
  resetDemo();
  const resetFeed = getFeedProfiles();
  const resetMatches = getMutualMatches();
  if (resetFeed.length !== all.length || resetMatches.length !== 0) {
    throw new Error('Reset demo did not restore initial state');
  }
  console.log(`Reset successful: Feed restored to ${resetFeed.length}, matches reset to ${resetMatches.length}`);

  console.log('\n>>> ALL BACKEND API REQUIREMENTS & PRIVACY PROMISES VERIFIED 100%! <<<');
}

runTests().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
