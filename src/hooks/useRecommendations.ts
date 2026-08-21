'use client';

import { useMemo } from 'react';
import type { Article } from '@/lib/types';
import type { RecommendationScore } from '@/lib/extended-types';
import { rankArticles } from '@/lib/recommendations';
import type { UserProfile } from '@/lib/extended-types';

export function useRecommendations(articles: Article[], profile: UserProfile | null): {
  scores: RecommendationScore[];
  ranked: Article[];
  orderedArticles: Article[];
} {
  return useMemo(() => {
    if (!profile || articles.length === 0) {
      return { scores: [], ranked: articles, orderedArticles: articles };
    }
    const scores = rankArticles(articles, profile);
    const idToArticle = new Map(articles.map((a) => [a.id, a]));
    const ranked = scores.map((s) => idToArticle.get(s.articleId)).filter(Boolean) as Article[];
    return { scores, ranked, orderedArticles: ranked };
  }, [articles, profile]);
}
