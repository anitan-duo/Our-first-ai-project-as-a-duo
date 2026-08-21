import Parser from 'rss-parser';
import { formatDistanceToNow, parseISO } from 'date-fns';

export interface Article {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
  category: 'Tech' | 'AI' | 'Finance' | 'Science' | 'World' | 'India' | 'Business' | 'Sports' | 'Entertainment' | 'National' | 'Politics' | 'Crime' | 'Lifestyle' | 'International' | 'Local' | 'Rashifal' | 'Weekly' | 'Monthly';
  source: string;
  link: string;
  publishedAt: string;
  readTime: number;
  image?: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  likes: number;
  comments: Comment[];
  relatedIds: string[];
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  upvotes: number;
}

const parser = new Parser({
  timeout: 15000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; NewsAggregator/1.0)',
  },
});

const FEEDS = [
  { url: 'https://indianexpress.com/section/india/feed/', source: 'Indian Express', category: 'India' as const },
  { url: 'https://feeds.feedburner.com/ndtvnews-india-news', source: 'NDTV India', category: 'India' as const },
  { url: 'https://economictimes.indiatimes.com/rssfeedstopstories.cms', source: 'Economic Times', category: 'Finance' as const },
  { url: 'https://www.livemint.com/rss/news', source: 'LiveMint', category: 'Finance' as const },
  { url: 'https://www.espncricinfo.com/rss/content/story/feeds/6.xml', source: 'ESPN Cricinfo', category: 'Sports' as const },
  { url: 'https://feeds.feedburner.com/ndtvsports-latest', source: 'NDTV Sports', category: 'Sports' as const },
  { url: 'https://techcrunch.com/feed/', source: 'TechCrunch', category: 'Tech' as const },
  { url: 'https://news.ycombinator.com/rss', source: 'Hacker News', category: 'Tech' as const },
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', source: 'BBC World', category: 'World' as const },
  { url: 'https://www.reutersagency.com/feed/?best-topics=world-news&post_type=best', source: 'Reuters World', category: 'World' as const },
  { url: 'https://www.hindustantimes.com/feeds/rss/entertainment/rssfeed.xml', source: 'Hindustan Times', category: 'Entertainment' as const },
];

let articleIdCounter = 0;

function generateId(link: string, title: string): string {
  const counter = articleIdCounter++;
  const raw = `${counter}-${link}-${title}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  return `${hash.toString(36)}-${counter.toString(36)}-${Date.now().toString(36)}`.slice(0, 32);
}

function mapRssCategory(rssCat: string): Article['category'] {
  const map: Record<string, Article['category']> = {
    India: 'India',
    Economy: 'Finance',
    Sports: 'Sports',
    Tech: 'Tech',
    World: 'World',
    Entertainment: 'Entertainment',
    Finance: 'Finance',
    Business: 'Business',
    Science: 'Science',
    Politics: 'Politics',
    Crime: 'Crime',
    Lifestyle: 'Lifestyle',
    National: 'National',
    International: 'International',
  };
  return map[rssCat] || 'World';
}

function generateSentiment(snippet: string): Article['sentiment'] {
  const positiveWords = ['growth', 'rise', 'surge', 'gain', 'success', 'win', 'boost', 'record', 'surge', 'breakthrough', 'achieve', 'revolutionary'];
  const negativeWords = ['fall', 'drop', 'decline', 'loss', 'crash', 'crisis', 'threat', 'risk', 'crisis', 'plummet', 'warn', 'decline'];
  const lowerSnippet = snippet.toLowerCase();
  const positiveCount = positiveWords.filter(w => lowerSnippet.includes(w)).length;
  const negativeCount = negativeWords.filter(w => lowerSnippet.includes(w)).length;
  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
}

function generateBullets(snippet: string, _category: Article['category']): string[] {
  void _category;
  const sentences = snippet.split(/[.!?]+/).filter(s => s.trim().length > 15).slice(0, 5);
  return sentences.map(s => s.trim());
}

function generateReadTime(snippet: string): number {
  const wordCount = snippet.split(/\s+/).length;
  return Math.max(2, Math.ceil(wordCount / 220));
}

function generateRelatedIds(): string[] {
  return [];
}

function extractImage(item: Record<string, unknown>): string | undefined {
  const candidates: unknown[] = [
    item.enclosure,
    (item as Record<string, unknown>)['media:content'],
    (item as Record<string, unknown>)['media:thumbnail'],
    (item as Record<string, unknown>)['enclosure'],
    (item as Record<string, unknown>).image,
    (item as Record<string, unknown>).thumbnail,
  ];
  for (const c of candidates) {
    if (!c) continue;
    if (typeof c === 'string' && c.startsWith('http')) return c;
    if (typeof c === 'object' && c !== null) {
      const o = c as Record<string, unknown>;
      if (typeof o.url === 'string' && o.url.startsWith('http')) return o.url;
      if (typeof o.$ === 'object' && o.$ !== null && typeof (o.$ as Record<string, unknown>).url === 'string') return (o.$ as Record<string, unknown>).url as string;
    }
    if (Array.isArray(c)) {
      for (const e of c) {
        if (typeof e === 'string' && e.startsWith('http')) return e;
        if (e && typeof e === 'object' && typeof (e as Record<string, unknown>).url === 'string' && ((e as Record<string, unknown>).url as string).startsWith('http')) return (e as Record<string, unknown>).url as string;
        if (e && typeof e === 'object' && (e as Record<string, unknown>).$ && typeof ((e as Record<string, unknown>).$ as Record<string, unknown>).url === 'string') return (((e as Record<string, unknown>).$ as Record<string, unknown>).url as string);
      }
    }
  }
  const content: string = (item.content as string) || (item['content:encoded'] as string) || '';
  const m = content.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  if (m) return m[1];
  return undefined;
}

async function fetchFeed({ url, source, category }: { url: string; source: string; category: string }): Promise<Article[]> {
  try {
    const feed = await parser.parseURL(url);
    return feed.items.slice(0, 20).map((item) => {
      const snippet = item.contentSnippet || item.summary || item.content || '';
      const mappedCategory = mapRssCategory(category);
      const img = extractImage(item as unknown as Record<string, unknown>);
      return {
        id: generateId(item.link || '', item.title || ''),
        title: item.title || 'Untitled',
        summary: snippet.slice(0, 500),
        bullets: generateBullets(snippet, mappedCategory),
        category: mappedCategory,
        source,
        link: item.link || '#',
        publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
        readTime: generateReadTime(snippet),
        image: img,
        sentiment: generateSentiment(snippet),
        likes: Math.floor(Math.random() * 500),
        comments: [],
        relatedIds: generateRelatedIds(),
      } as Article;
    });
  } catch (error) {
    console.error(`Error fetching ${source}:`, error);
    return [];
  }
}

export async function fetchAllFeeds(): Promise<Article[]> {
  const feedPromises = FEEDS.map(fetchFeed);
  const results = await Promise.allSettled(feedPromises);
  const articles = results
    .filter((r): r is PromiseFulfilledResult<Article[]> => r.status === 'fulfilled')
    .flatMap((r) => r.value);
  return articles;
}

export function formatPublishedDate(dateString: string): string {
  try {
    const date = parseISO(dateString);
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return 'Unknown date';
  }
}