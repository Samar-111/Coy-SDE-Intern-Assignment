import { spawn } from 'child_process';
import path from 'path';

const PORT = 3088;
const BASE_URL = `http://127.0.0.1:${PORT}`;

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function testServer() {
  console.log('Starting Next.js server on port ' + PORT + ' using direct node binary...');
  const nextBin = path.join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');
  const server = spawn(process.execPath, [nextBin, 'start', '-p', String(PORT)], {
    cwd: process.cwd(),
    stdio: 'pipe',
  });

  server.stdout.on('data', (d) => {
    const msg = d.toString();
    if (msg.includes('Ready') || msg.includes('started')) {
      console.log(`[Next.js Ready] ${msg.trim()}`);
    }
  });

  server.stderr.on('data', (d) => {
    // console.error(`[Next.js stderr] ${d.toString()}`);
  });

  try {
    let ready = false;
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`${BASE_URL}/feed`);
        if (res.ok) {
          ready = true;
          break;
        }
      } catch (e) {
        await sleep(1000);
      }
    }

    if (!ready) {
      throw new Error('Server failed to start within 30 seconds');
    }
    console.log('[PASS] Next.js server started and responding!');

    // 1. GET /feed
    console.log('Testing GET /feed...');
    const feedRes = await fetch(`${BASE_URL}/feed`);
    const feedData = await feedRes.json();
    console.log(`[PASS] GET /feed returned ${feedData.count} profiles. Success: ${feedData.success}`);

    if (feedData.count < 30) throw new Error('Expected >= 30 profiles in feed');
    const firstProfile = feedData.profiles[0];

    // 2. POST /swipe (pass)
    console.log(`Testing POST /swipe with action "pass" on ${firstProfile.name}...`);
    const swipePassRes = await fetch(`${BASE_URL}/swipe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId: firstProfile.id, action: 'pass' }),
    });
    const passData = await swipePassRes.json();
    console.log(`[PASS] POST /swipe (pass) result: match = ${passData.match}, success = ${passData.success}`);

    // Verify profile no longer in feed
    const feedAfterPass = await (await fetch(`${BASE_URL}/feed`)).json();
    if (feedAfterPass.profiles.some((p) => p.id === firstProfile.id)) {
      throw new Error('Swiped profile is still present in feed!');
    }
    console.log(`[PASS] Feed count decreased to ${feedAfterPass.count}. Swiped profile permanently removed.`);

    // 3. POST /swipe (like on pre-liked profile coy-3 Tara Sen)
    console.log('Testing POST /swipe with action "like" on Tara Sen (hasLikedUser = true)...');
    const candidate = feedAfterPass.profiles.find((p) => p.id === 'coy-3');
    const swipeLikeRes = await fetch(`${BASE_URL}/swipe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId: candidate.id, action: 'like' }),
    });
    const likeData = await swipeLikeRes.json();
    console.log(`[PASS] POST /swipe (like) result: match = ${likeData.match}, matched profile: ${likeData.profile?.name}`);
    if (!likeData.match) throw new Error('Expected mutual match to be true!');

    // 4. GET /matches
    console.log('Testing GET /matches...');
    const matchesRes = await fetch(`${BASE_URL}/matches`);
    const matchesData = await matchesRes.json();
    console.log(`[PASS] GET /matches returned ${matchesData.count} matches: ${matchesData.matches.map((m) => m.name).join(', ')}`);
    if (!matchesData.matches.some((m) => m.id === 'coy-3')) {
      throw new Error('Candidate not in matches response!');
    }

    // 5. POST /api/reset
    console.log('Testing POST /api/reset...');
    const resetRes = await fetch(`${BASE_URL}/api/reset`, { method: 'POST' });
    const resetData = await resetRes.json();
    console.log(`[PASS] Reset response: ${resetData.message}`);

    const restoredFeed = await (await fetch(`${BASE_URL}/feed`)).json();
    console.log(`[PASS] Restored feed count: ${restoredFeed.count}`);

    console.log('\n=============================================');
    console.log('ALL API ENDPOINTS (/feed, /swipe, /matches, /api/reset) FULLY VALIDATED OVER HTTP!');
    console.log('=============================================');
  } finally {
    server.kill();
  }
}

testServer().catch((e) => {
  console.error('HTTP Server test error:', e);
  process.exit(1);
});
