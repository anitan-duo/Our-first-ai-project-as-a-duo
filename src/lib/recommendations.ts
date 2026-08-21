import type { Article } from './types';
import type { RecommendationScore } from './extended-types';

const VECTOR_DIM = 24;

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

export function buildArticleVector(article: Article): number[] {
  const tokens = tokenize(`${article.title} ${article.summary} ${article.bullets.join(' ')}`);
  const vec = new Array(VECTOR_DIM).fill(0);
  tokens.forEach((t) => {
    let h = 0;
    for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    const idx = Math.abs(h) % VECTOR_DIM;
    vec[idx] += 1;
  });
  const norm = Math.sqrt(vec.reduce((a, b) => a + b * b, 0)) || 1;
  return vec.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) dot += a[i] * b[i];
  return dot;
}

export function rankArticles(
  articles: Article[],
  profile: { preferredCategories: string[]; dwellHistory: Record<string, number>; clickHistory: string[] }
): RecommendationScore[] {
  const vectors = new Map<string, number[]>();
  articles.forEach((a) => vectors.set(a.id, buildArticleVector(a)));

  const recentClicks = profile.clickHistory.slice(0, 5).map((id) => vectors.get(id)).filter(Boolean) as number[][];
  const profileVector = recentClicks.length
    ? recentClicks.reduce((acc, v) => acc.map((x, i) => x + v[i]), new Array(VECTOR_DIM).fill(0)).map((v) => v / recentClicks.length)
    : new Array(VECTOR_DIM).fill(0);

  const now = Date.now();
  const maxDwell = Math.max(1, ...Object.values(profile.dwellHistory));

  return articles
    .map<RecommendationScore>((article) => {
      const reasons: string[] = [];
      let score = 0;

      if (profile.preferredCategories.includes(article.category)) {
        score += 0.4;
        reasons.push(`Matches your ${article.category} interest`);
      }

      const v = vectors.get(article.id) ?? [];
      const similarity = cosineSimilarity(profileVector, v);
      if (similarity > 0) {
        score += similarity * 0.6;
        if (similarity > 0.3) reasons.push('Similar to articles you read recently');
      }

      const dwell = profile.dwellHistory[article.id] ?? 0;
      if (dwell > 0) {
        score += (dwell / maxDwell) * 0.2;
        reasons.push('You spent time on this earlier');
      }

      const ageHours = (now - new Date(article.publishedAt).getTime()) / 3600000;
      const freshness = Math.max(0, 1 - Math.min(ageHours, 72) / 72);
      score += freshness * 0.15;
      if (freshness > 0.8) reasons.push('Just published');

      if (article.sentiment === 'positive') {
        score += 0.05;
        reasons.push('Positive community signal');
      }

      return { articleId: article.id, score: Number(score.toFixed(4)), reasons };
    })
    .sort((a, b) => b.score - a.score);
}
