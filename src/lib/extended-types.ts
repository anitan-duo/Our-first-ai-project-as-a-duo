// Extended type definitions layered on top of PulseFeed core types.

export interface Location {
  state: string;
  district: string;
  city: string;
}

export interface LocationOption {
  state: string;
  districts: { name: string; cities: string[] }[];
}

export type FeedTab = 'briefs' | 'shorts' | 'local' | 'engage' | 'rashifal';

export interface ShortVideo {
  id: string;
  title: string;
  caption: string;
  posterColor: string;
  posterGradient: string;
  durationSeconds: number;
  category: string;
  source: string;
  link: string;
  publishedAt: string;
  hashtags: string[];
  likes: number;
  shares: number;
  views: number;
  music: string;
}

export interface EPaperPage {
  page: number;
  date: string;
  edition: string;
  imageUrl: string;
  hotspots: { id: string; x: number; y: number; w: number; h: number; articleId: string }[];
}

export interface Poll {
  id: string;
  question: string;
  options: { id: string; label: string; votes: number }[];
  closesAt: string;
  category: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
}

export interface RashifalEntry {
  sign: string;
  emoji: string;
  prediction: string;
  luckyNumber: number;
  luckyColor: string;
  love: 'high' | 'medium' | 'low';
  career: 'high' | 'medium' | 'low';
  health: 'high' | 'medium' | 'low';
}

export interface FactCheckResult {
  verified: boolean;
  confidence: number;
  sources: string[];
  perspectives: { label: string; tone: 'positive' | 'negative' | 'neutral'; snippet: string }[];
  biasScore: number;
}

export interface AISummary {
  short: string;
  bullets: string[];
  deepDive: string;
  readTimeSeconds: number;
}

export interface RecommendationScore {
  articleId: string;
  score: number;
  reasons: string[];
}

export interface UserProfile {
  id: string;
  preferredLocation: Location | null;
  preferredCategories: string[];
  dwellHistory: Record<string, number>;
  clickHistory: string[];
  rewardPoints: number;
  streaks: number;
  voiceURI: string | null;
  lowDataMode: boolean;
  installedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  articleId?: string;
  createdAt: string;
}

export interface OfflineCacheEntry {
  key: string;
  payload: unknown;
  cachedAt: string;
  expiresAt: string;
}

export interface NetworkStatus {
  online: boolean;
  effectiveType: 'slow-2g' | '2g' | '3g' | '4g' | 'unknown';
  downlinkMbps: number;
}
