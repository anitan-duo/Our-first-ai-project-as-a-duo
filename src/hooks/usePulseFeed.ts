// Global state management using React hooks

import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Article, Bookmark, UserPreferences, AudioState, Category } from '@/lib/types';
import { generateMockArticles, getArticleBody } from '@/lib/mock-news';
import { getBookmarks, saveBookmarks, getPreferences, savePreferences, addToReadHistory, getReadHistory } from '@/lib/storage';
import { audioEngine } from '@/lib/audio';

export function useArticles(initialCount: number = 30) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadArticles = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));
        const mockArticles = generateMockArticles(initialCount);
        setArticles(mockArticles);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load articles'));
      } finally {
        setIsLoading(false);
      }
    };

    loadArticles();
  }, [initialCount]);

  const refreshArticles = useCallback(async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const mockArticles = generateMockArticles(initialCount);
      setArticles(mockArticles);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to refresh'));
    } finally {
      setIsLoading(false);
    }
  }, [initialCount]);

  const getArticleById = useCallback((id: string) => {
    return articles.find(a => a.id === id);
  }, [articles]);

  const getArticleBodyById = useCallback((id: string) => {
    const article = getArticleById(id);
    if (!article) return '';
    return getArticleBody(article);
  }, [getArticleById]);

  const getRelatedArticles = useCallback((id: string) => {
    const article = getArticleById(id);
    if (!article) return [];
    return article.relatedIds
      .map(rid => articles.find(a => a.id === rid))
      .filter((a): a is Article => a !== undefined);
  }, [articles, getArticleById]);

  const addComment = useCallback((articleId: string, author: string, content: string) => {
    setArticles(prev => prev.map(article => {
      if (article.id === articleId) {
        return {
          ...article,
          comments: [
            ...article.comments,
            {
              id: `comment-${Date.now()}`,
              author,
              content,
              timestamp: new Date().toISOString(),
              upvotes: 0,
            },
          ],
        };
      }
      return article;
    }));
  }, []);

  const upvoteComment = useCallback((articleId: string, commentId: string) => {
    setArticles(prev => prev.map(article => {
      if (article.id === articleId) {
        return {
          ...article,
          comments: article.comments.map(comment =>
            comment.id === commentId
              ? { ...comment, upvotes: comment.upvotes + 1 }
              : comment
          ),
        };
      }
      return article;
    }));
  }, []);

  const likeArticle = useCallback((articleId: string) => {
    setArticles(prev => prev.map(article =>
      article.id === articleId
        ? { ...article, likes: article.likes + 1 }
        : article
    ));
  }, []);

  return {
    articles,
    isLoading,
    error,
    refreshArticles,
    getArticleById,
    getArticleBodyById,
    getRelatedArticles,
    addComment,
    upvoteComment,
    likeArticle,
  };
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  useEffect(() => {
    setBookmarks(getBookmarks());
  }, []);

  const toggleBookmark = useCallback((articleId: string) => {
    let result = false;
    setBookmarks(prev => {
      const isCurrentlyBookmarked = prev.some(b => b.articleId === articleId);
      const updated = isCurrentlyBookmarked ? prev.filter(b => b.articleId !== articleId) : [...prev, { articleId, savedAt: new Date().toISOString() }];
      saveBookmarks(updated);
      result = !isCurrentlyBookmarked;
      return updated;
    });
    return result;
  }, []);

  const isBookmarked = useCallback((articleId: string) => {
    return bookmarks.some(b => b.articleId === articleId);
  }, [bookmarks]);

  return { bookmarks, toggleBookmark, isBookmarked };
}

export function usePreferences() {
  const [preferences, setPreferences] = useState<UserPreferences>(getPreferences);

  const updatePreferences = useCallback((updates: Partial<UserPreferences>) => {
    const updated = savePreferences(updates);
    setPreferences(updated);
  }, []);

  return { preferences, updatePreferences };
}

export function useAudio() {
  const [audioState, setAudioState] = useState<AudioState>(audioEngine.getState());

  useEffect(() => {
    return audioEngine.subscribe(setAudioState);
  }, []);

  const playArticle = useCallback((articleId: string, text: string, speed?: 0.75 | 1 | 1.25 | 1.5) => {
    audioEngine.play(articleId, text, speed || audioState.speed);
  }, [audioState.speed]);

  const pauseAudio = useCallback(() => {
    audioEngine.pause();
  }, []);

  const resumeAudio = useCallback(() => {
    audioEngine.resume();
  }, []);

  const stopAudio = useCallback(() => {
    audioEngine.stop();
  }, []);

  const setSpeed = useCallback((speed: 0.75 | 1 | 1.25 | 1.5) => {
    audioEngine.setSpeed(speed);
  }, []);

  const setVoice = useCallback((voiceURI: string) => {
    audioEngine.setVoice(voiceURI);
  }, []);

  const skipForward = useCallback((seconds?: number) => {
    audioEngine.skipForward(seconds);
  }, []);

  const skipBackward = useCallback((seconds?: number) => {
    audioEngine.skipBackward(seconds);
  }, []);

  const seekTo = useCallback((position: number) => {
    audioEngine.seekTo(position);
  }, []);

  return {
    audioState,
    playArticle,
    pauseAudio,
    resumeAudio,
    stopAudio,
    setSpeed,
    setVoice,
    skipForward,
    skipBackward,
    seekTo,
    isAvailable: audioEngine.isAvailable(),
  };
}

export function useReadHistory() {
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    const stored = getReadHistory();
    setHistory(stored.map(h => h.articleId));
  }, []);

  const markAsRead = useCallback((articleId: string) => {
    addToReadHistory(articleId);
    setHistory(prev => {
      if (prev.includes(articleId)) return prev;
      return [articleId, ...prev];
    });
  }, []);

  const isRead = useCallback((articleId: string) => {
    return history.includes(articleId);
  }, [history]);

  return { history, markAsRead, isRead };
}

export function useKeyboardNavigation(
  currentIndex: number,
  maxIndex: number,
  onNavigate: (index: number) => void
) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        const next = Math.min(currentIndex + 1, maxIndex);
        if (next !== currentIndex) onNavigate(next);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        const prev = Math.max(currentIndex - 1, 0);
        if (prev !== currentIndex) onNavigate(prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, maxIndex, onNavigate]);
}

export function useFilteredArticles(articles: Article[], category: Category, searchQuery: string) {
  return useMemo(() => {
    let filtered = articles;

    if (category !== 'All') {
      if (category === 'Weekly') {
        const weekAgo = Date.now() - 7*86400000;
        filtered = filtered.filter(a => new Date(a.publishedAt).getTime() >= weekAgo);
      } else if (category === 'Monthly') {
        const monthAgo = Date.now() - 30*86400000;
        filtered = filtered.filter(a => new Date(a.publishedAt).getTime() >= monthAgo);
      } else {
        filtered = filtered.filter(a => a.category === category);
      }
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(a =>
        a.title.toLowerCase().includes(query) ||
        a.summary.toLowerCase().includes(query) ||
        a.bullets.some(b => b.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [articles, category, searchQuery]);
}
