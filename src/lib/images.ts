

const CATEGORY_KEYWORDS: Record<string, string> = {
  Tech: 'technology,computer,chip,server',
  AI: 'artificial intelligence,robot,neural network,futuristic',
  Finance: 'finance,stock market,trading,business chart',
  Business: 'business,office,corporate,meeting',
  Science: 'science,laboratory,microscope,research',
  World: 'world,globe,international,diplomacy',
  India: 'india,delhi,mumbai,parliament',
  National: 'india national,government building,flag',
  International: 'international,globe,world map',
  Crime: 'police,justice,court,gavel',
  Politics: 'politics,government,election,parliament',
  Sports: 'sports,cricket,stadium,athlete',
  Entertainment: 'entertainment,movie,cinema,bollywood',
  Lifestyle: 'lifestyle,health,wellness,fashion',
  Local: 'city,street,local market,neighborhood',
  Rashifal: 'astrology,zodiac,horoscope,mystical',
  Weekly: 'newspaper,weekly digest,magazine',
  Monthly: 'monthly report,calendar,analytics',
};

const CATEGORY_GRADIENT: Record<string, string> = {
  Tech: 'from-violet-700 via-indigo-700 to-slate-900',
  AI: 'from-cyan-700 via-blue-700 to-violet-800',
  Finance: 'from-emerald-700 via-teal-700 to-slate-900',
  Business: 'from-emerald-700 via-green-700 to-slate-800',
  Science: 'from-amber-600 via-orange-700 to-red-800',
  World: 'from-slate-700 via-zinc-700 to-slate-900',
  India: 'from-orange-600 via-white to-green-700',
  National: 'from-orange-600 via-red-600 to-rose-700',
  International: 'from-slate-700 via-blue-700 to-slate-900',
  Crime: 'from-red-700 via-rose-800 to-slate-900',
  Politics: 'from-indigo-700 via-purple-700 to-slate-900',
  Sports: 'from-emerald-700 via-teal-700 to-cyan-800',
  Entertainment: 'from-pink-600 via-rose-600 to-orange-600',
  Lifestyle: 'from-fuchsia-600 via-purple-600 to-indigo-700',
  Local: 'from-amber-600 via-orange-600 to-red-700',
  Rashifal: 'from-amber-600 via-yellow-600 to-orange-700',
  Weekly: 'from-blue-700 via-cyan-700 to-teal-700',
  Monthly: 'from-violet-700 via-purple-700 to-fuchsia-700',
};

export function getCategoryKeywords(category: string): string {
  return CATEGORY_KEYWORDS[category] ?? 'news,editorial,journalism';
}

export function getCategoryGradient(category: string): string {
  return CATEGORY_GRADIENT[category] ?? 'from-slate-700 via-slate-800 to-slate-900';
}

export function getArticleImageUrl(article: { id: string; category: string; image?: string | null; title: string }): string {
  const raw = (article.image ?? '').trim();
  if (raw && isValidImageUrl(raw)) return raw;
  const seed = hashString(article.id + article.title).toString(36);
  return `https://picsum.photos/seed/pulse-${seed}-${article.category}/800/450`;
}

export function getFallbackImage(category: string, seed = 'pulse'): string {
  const s = hashString(seed + category).toString(36);
  return `https://picsum.photos/seed/fallback-${s}-${category}/800/450`;
}

export function normalizeImageField(data: Record<string, unknown>): string | undefined {
  const candidates = [
    data.image,
    data.imageUrl,
    data.image_url,
    data.urlToImage,
    data.thumbnail,
    data.thumbnailUrl,
    data.thumbnail_url,
    (data.media as Record<string, unknown> | undefined)?.['content'],
    (data.enclosure as Record<string, unknown> | undefined)?.url,
    data.ogImage,
    data.og_image,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().startsWith('http')) return c.trim();
    if (Array.isArray(c) && c.length && typeof c[0] === 'string' && (c[0] as string).startsWith('http')) return (c[0] as string).trim();
  }
  if (typeof data.enclosure === 'object' && data.enclosure !== null) {
    const e = data.enclosure as Record<string, unknown>;
    if (typeof e.url === 'string' && e.url.startsWith('http')) return e.url;
  }
  return undefined;
}

function isValidImageUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch { return false; }
}

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) >>> 0; }
  return h;
}
