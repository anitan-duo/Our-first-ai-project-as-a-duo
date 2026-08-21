// LocalStorage persistence layer with fallbacks

import type { Bookmark, UserPreferences, ReadHistory } from './types';

const STORAGE_KEYS = {
  BOOKMARKS: 'pulsofeed_bookmarks',
  PREFERENCES: 'pulsofeed_preferences',
  READ_HISTORY: 'pulsofeed_read_history',
  THEME: 'pulsofeed_theme',
} as const;

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'dark',
  categoryFilters: ['All'],
  playbackSpeed: 1,
  autoPlay: false,
};

function isClient(): boolean {
  return typeof window !== 'undefined';
}

export function getBookmarks(): Bookmark[] {
  if (!isClient()) return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveBookmarks(bookmarks: Bookmark[]): void {
  if (!isClient()) return;
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
  } catch (error) {
    console.error('Failed to save bookmarks:', error);
  }
}

export function addBookmark(articleId: string): Bookmark[] {
  const bookmarks = getBookmarks();
  const exists = bookmarks.some(b => b.articleId === articleId);
  if (!exists) {
    const newBookmark: Bookmark = {
      articleId,
      savedAt: new Date().toISOString(),
    };
    bookmarks.push(newBookmark);
    saveBookmarks(bookmarks);
  }
  return bookmarks;
}

export function removeBookmark(articleId: string): Bookmark[] {
  const bookmarks = getBookmarks().filter(b => b.articleId !== articleId);
  saveBookmarks(bookmarks);
  return bookmarks;
}

export function isBookmarked(articleId: string): boolean {
  return getBookmarks().some(b => b.articleId === articleId);
}

export function getPreferences(): UserPreferences {
  if (!isClient()) return DEFAULT_PREFERENCES;
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    return stored ? { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) } : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(preferences: Partial<UserPreferences>): UserPreferences {
  const current = getPreferences();
  const updated = { ...current, ...preferences };
  if (isClient()) {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save preferences:', error);
    }
  }
  return updated;
}

export function getReadHistory(): ReadHistory[] {
  if (!isClient()) return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.READ_HISTORY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addToReadHistory(articleId: string, progress: number = 100): ReadHistory[] {
  const history = getReadHistory().filter(h => h.articleId !== articleId);
  const newEntry: ReadHistory = {
    articleId,
    readAt: new Date().toISOString(),
    readProgress: progress,
  };
  const updated = [newEntry, ...history].slice(0, 100); // Keep last 100
  if (isClient()) {
    try {
      localStorage.setItem(STORAGE_KEYS.READ_HISTORY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save read history:', error);
    }
  }
  return updated;
}

export function getTheme(): 'light' | 'dark' {
  if (!isClient()) return 'dark';
  const stored = localStorage.getItem(STORAGE_KEYS.THEME);
  return (stored as 'light' | 'dark') || 'dark';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  if (!isClient()) return;
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

export function clearAllData(): void {
  if (!isClient()) return;
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}
