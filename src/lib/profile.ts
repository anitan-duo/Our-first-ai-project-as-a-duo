import type { UserProfile, Location } from './extended-types';
import { DEFAULT_LOCATION } from './dainik-data';

const KEY = 'pulsofeed_user_profile_v1';

const DEFAULT_PROFILE: UserProfile = {
  id: 'local-user',
  preferredLocation: DEFAULT_LOCATION,
  preferredCategories: [],
  dwellHistory: {},
  clickHistory: [],
  rewardPoints: 0,
  streaks: 0,
  voiceURI: null,
  lowDataMode: false,
  installedAt: new Date().toISOString(),
};

function isClient(): boolean {
  return typeof window !== 'undefined';
}

export function loadProfile(): UserProfile {
  if (!isClient()) return DEFAULT_PROFILE;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) } as UserProfile;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): UserProfile {
  if (!isClient()) return profile;
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
  return profile;
}

export function recordDwell(articleId: string, seconds: number, profile: UserProfile = loadProfile()): UserProfile {
  const dwellHistory = { ...profile.dwellHistory, [articleId]: (profile.dwellHistory[articleId] ?? 0) + seconds };
  return saveProfile({ ...profile, dwellHistory });
}

export function recordClick(articleId: string, profile: UserProfile = loadProfile()): UserProfile {
  const clickHistory = [articleId, ...profile.clickHistory.filter((id) => id !== articleId)].slice(0, 50);
  return saveProfile({ ...profile, clickHistory });
}

export function setLocation(location: Location, profile: UserProfile = loadProfile()): UserProfile {
  return saveProfile({ ...profile, preferredLocation: location });
}

export function toggleCategory(category: string, profile: UserProfile = loadProfile()): UserProfile {
  const exists = profile.preferredCategories.includes(category);
  const preferredCategories = exists
    ? profile.preferredCategories.filter((c) => c !== category)
    : [...profile.preferredCategories, category];
  return saveProfile({ ...profile, preferredCategories });
}

export function awardPoints(points: number, profile: UserProfile = loadProfile()): UserProfile {
  return saveProfile({ ...profile, rewardPoints: profile.rewardPoints + points });
}

export function setLowDataMode(enabled: boolean, profile: UserProfile = loadProfile()): UserProfile {
  return saveProfile({ ...profile, lowDataMode: enabled });
}

export function setVoice(voiceURI: string | null, profile: UserProfile = loadProfile()): UserProfile {
  return saveProfile({ ...profile, voiceURI });
}

export function incrementStreak(profile: UserProfile = loadProfile()): UserProfile {
  return saveProfile({ ...profile, streaks: profile.streaks + 1 });
}
