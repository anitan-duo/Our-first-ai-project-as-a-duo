// Core type definitions for PulseFeed

export const DAINIK_CATEGORIES = ['National','International','Crime','Politics','Business','Sports','Entertainment','Lifestyle','Rashifal'] as const;
export type DainikCategory = typeof DAINIK_CATEGORIES[number];
export type Category = 'All' | 'Tech' | 'AI' | 'Finance' | 'Science' | 'World' | 'India' | DainikCategory | 'Local' | 'Weekly' | 'Monthly';

export interface Article {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
  category: Exclude<Category, 'All'>;
  source: string;
  link: string;
  publishedAt: string;
  readTime: number;
  image?: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  likes: number;
  comments: Comment[];
  relatedIds: string[];
  location?: { state: string; district: string; city: string };
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  upvotes: number;
}

export interface Bookmark {
  articleId: string;
  savedAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  categoryFilters: Category[];
  playbackSpeed: 0.75 | 1 | 1.25 | 1.5;
  autoPlay: boolean;
}

export interface AudioState {
  isPlaying: boolean;
  currentArticleId: string | null;
  currentPosition: number;
  duration: number;
  speed: 0.75 | 1 | 1.25 | 1.5;
  voices: SpeechSynthesisVoice[];
  selectedVoice: string | null;
}

export interface ReadHistory {
  articleId: string;
  readAt: string;
  readProgress: number;
}

export type DrawerState = 'closed' | 'peek' | 'open';
