import { spawn } from 'child_process';
import path from 'path';

const PORT = 3088;
const BASE_URL = `http://127.0.0.1:${PORT}`;

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function testServer() {
  console.log('Starting Next.js server on port ' + PORT);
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

    const feedRes = await fetch(`${BASE_URL}/feed`);
    const feedData = await feedRes.json();
    if (feedData.count < 30) throw new Error('Expected >= 30 profiles in feed');
    const firstProfile = feedData.profiles[0];

    const swipePassRes = await fetch(`${BASE_URL}/swipe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId: firstProfile.id, action: 'pass' }),
    });
    const passData = await swipePassRes.json();

    const feedAfterPass = await (await fetch(`${BASE_URL}/feed`)).json();
    if (feedAfterPass.profiles.some((p) => p.id === firstProfile.id)) {
      throw new Error('Swiped profile is still present in feed!');
    }

    const candidate = feedAfterPass.profiles.find((p) => p.id === 'coy-3');
    const swipeLikeRes = await fetch(`${BASE_URL}/swipe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId: candidate.id, action: 'like' }),
    });
    const likeData = await swipeLikeRes.json();
    if (!likeData.match) throw new Error('Expected mutual match to be true!');

    const matchesRes = await fetch(`${BASE_URL}/matches`);
    const matchesData = await matchesRes.json();
    if (!matchesData.matches.some((m) => m.id === 'coy-3')) {
      throw new Error('Candidate not in matches response!');
    }

    const resetRes = await fetch(`${BASE_URL}/api/reset`, { method: 'POST' });
    const resetData = await resetRes.json();

    const restoredFeed = await (await fetch(`${BASE_URL}/feed`)).json();
    console.log(`All endpoints verified. Restored feed: ${restoredFeed.count}`);
  } finally {
    server.kill();
  }
}

testServer().catch((e) => {
  console.error('HTTP Server test error:', e);
  process.exit(1);
});
