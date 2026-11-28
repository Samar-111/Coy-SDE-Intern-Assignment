import fs from 'fs';
import path from 'path';

export interface Prompt {
  question: string;
  answer: string;
}

export interface Profile {
  id: string;
  name: string;
  age: number;
  photo: string;
  photos?: string[];
  bio: string;
  college: string;
  city: string;
  major?: string;
  prompts?: Prompt[];
  interests: string[];
  hasLikedUser: boolean;
}

export interface SwipeRecord {
  profileId: string;
  action: 'like' | 'pass';
  timestamp: string;
}

export interface Crush {
  id: string;
  name: string;
  contact: string;
  type: 'phone' | 'email';
  createdAt: string;
}

export interface UserState {
  swipes: Record<string, SwipeRecord>;
  matches: string[];
  crushes: Crush[];
  history: string[];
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
      matches: [],
      crushes: [],
      history: []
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
    const state = JSON.parse(content) as UserState;
    if (!state.crushes) state.crushes = [];
    if (!state.history) state.history = [];
    return state;
  } catch (err) {
    const defaultState: UserState = { swipes: {}, matches: [], crushes: [], history: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultState, null, 2), 'utf-8');
    return defaultState;
  }
}

export function saveUserState(state: UserState): void {
  ensureDataFiles();
  fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

export function getFeedProfiles(): Omit<Profile, 'hasLikedUser'>[] {
  const all = getAllProfiles();
  const state = getUserState();
  const swipedIds = new Set(Object.keys(state.swipes));

  return all
    .filter((profile) => !swipedIds.has(profile.id))
    .map(({ hasLikedUser, ...safeProfile }) => ({
      ...safeProfile,
      photos: safeProfile.photos && safeProfile.photos.length > 0 ? safeProfile.photos : [safeProfile.photo]
    }));
}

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

  if (!state.history) state.history = [];
  state.history.push(profileId);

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
    profile: isMatch ? {
      ...safeTarget,
      photos: safeTarget.photos && safeTarget.photos.length > 0 ? safeTarget.photos : [safeTarget.photo]
    } : undefined
  };
}

export function undoLastSwipe(): {
  success: boolean;
  profileId?: string;
  profile?: Omit<Profile, 'hasLikedUser'>;
} {
  const state = getUserState();
  if (!state.history || state.history.length === 0) {
    return { success: false };
  }

  const lastId = state.history.pop()!;
  delete state.swipes[lastId];
  state.matches = state.matches.filter((m) => m !== lastId);
  saveUserState(state);

  const all = getAllProfiles();
  const profile = all.find((p) => p.id === lastId);
  if (!profile) return { success: true, profileId: lastId };

  const { hasLikedUser, ...safeProfile } = profile;
  return {
    success: true,
    profileId: lastId,
    profile: {
      ...safeProfile,
      photos: safeProfile.photos && safeProfile.photos.length > 0 ? safeProfile.photos : [safeProfile.photo]
    }
  };
}

export function getMutualMatches(): Omit<Profile, 'hasLikedUser'>[] {
  const all = getAllProfiles();
  const state = getUserState();
  const matchSet = new Set(state.matches);

  return all
    .filter((p) => matchSet.has(p.id))
    .map(({ hasLikedUser, ...safeProfile }) => ({
      ...safeProfile,
      photos: safeProfile.photos && safeProfile.photos.length > 0 ? safeProfile.photos : [safeProfile.photo]
    }));
}

export function getCrushes(): Crush[] {
  const state = getUserState();
  return state.crushes || [];
}

export function addCrush(name: string, contact: string, type: 'phone' | 'email'): {
  success: boolean;
  crush: Crush;
} {
  const state = getUserState();
  if (!state.crushes) state.crushes = [];

  const newCrush: Crush = {
    id: `crush-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    name: name.trim() || 'Secret Crush',
    contact: contact.trim(),
    type,
    createdAt: new Date().toISOString()
  };

  state.crushes.push(newCrush);
  saveUserState(state);
  return { success: true, crush: newCrush };
}

export function removeCrush(id: string): { success: boolean } {
  const state = getUserState();
  if (!state.crushes) return { success: false };
  state.crushes = state.crushes.filter((c) => c.id !== id);
  saveUserState(state);
  return { success: true };
}

export function resetDemo(): void {
  const initialState: UserState = {
    swipes: {},
    matches: [],
    crushes: [],
    history: []
  };
  saveUserState(initialState);
}
