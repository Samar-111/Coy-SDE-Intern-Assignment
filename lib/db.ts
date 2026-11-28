import fs from 'fs';
import path from 'path';

export interface Profile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  college: string;
  city: string;
  interests: string[];
  hasLikedUser: boolean;
}

export interface SwipeRecord {
  profileId: string;
  action: 'like' | 'pass';
  timestamp: string;
}

export interface UserState {
  swipes: Record<string, SwipeRecord>;
  matches: string[]; // profileIds of mutual matches
}

const DATA_DIR = path.join(process.cwd(), 'data');
const PROFILES_FILE = path.join(DATA_DIR, 'profiles.json');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const initialState: UserState = {
      swipes: {},
      matches: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialState, null, 2), 'utf-8');
  }
}

export function getAllProfiles(): Profile[] {
  ensureDataFiles();
  if (!fs.existsSync(PROFILES_FILE)) {
    return [];
  }
  const content = fs.readFileSync(PROFILES_FILE, 'utf-8');
  return JSON.parse(content) as Profile[];
}

export function getUserState(): UserState {
  ensureDataFiles();
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content) as UserState;
  } catch (err) {
    const defaultState: UserState = { swipes: {}, matches: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultState, null, 2), 'utf-8');
    return defaultState;
  }
}

export function saveUserState(state: UserState): void {
  ensureDataFiles();
  fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

/**
 * Returns profiles that the user has NOT swiped on yet.
 * Never reveals who has liked the user (hasLikedUser is stripped out for safety).
 */
export function getFeedProfiles(): Omit<Profile, 'hasLikedUser'>[] {
  const all = getAllProfiles();
  const state = getUserState();
  const swipedIds = new Set(Object.keys(state.swipes));

  return all
    .filter((profile) => !swipedIds.has(profile.id))
    .map(({ hasLikedUser, ...safeProfile }) => safeProfile);
}

/**
 * Records a swipe (like or pass).
 * If action is 'like' and the profile has already liked the user,
 * it creates a mutual match!
 */
export function recordSwipe(profileId: string, action: 'like' | 'pass'): {
  match: boolean;
  profile?: Omit<Profile, 'hasLikedUser'>;
} {
  const all = getAllProfiles();
  const target = all.find((p) => p.id === profileId);

  if (!target) {
    throw new Error(`Profile with id ${profileId} not found`);
  }

  const state = getUserState();
  state.swipes[profileId] = {
    profileId,
    action,
    timestamp: new Date().toISOString()
  };

  let isMatch = false;
  if (action === 'like' && target.hasLikedUser) {
    isMatch = true;
    if (!state.matches.includes(profileId)) {
      state.matches.push(profileId);
    }
  }

  saveUserState(state);

  const { hasLikedUser, ...safeTarget } = target;

  return {
    match: isMatch,
    profile: isMatch ? safeTarget : undefined
  };
}

/**
 * Returns all mutual matches.
 * Note: Only profiles where action is 'like' and hasLikedUser is true will ever be returned.
 */
export function getMutualMatches(): Omit<Profile, 'hasLikedUser'>[] {
  const all = getAllProfiles();
  const state = getUserState();
  const matchSet = new Set(state.matches);

  return all
    .filter((p) => matchSet.has(p.id))
    .map(({ hasLikedUser, ...safeProfile }) => safeProfile);
}

/**
 * Resets swipes and matches for testing/demoing.
 */
export function resetDemo(): void {
  const initialState: UserState = {
    swipes: {},
    matches: []
  };
  saveUserState(initialState);
}
