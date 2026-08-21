'use client';
import { motion } from 'framer-motion';
import { Heart, Bookmark, Share2, ChevronDown, Clock, Sparkles, TrendingUp, TrendingDown, Minus, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Article } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { hapticTap, hapticSuccess, hapticHeavy } from '@/lib/haptics';
import { ArticleImage } from './ArticleImage';
import confetti from 'canvas-confetti';

interface Props {
  article: Article;
  variant?: 'hero' | 'standard' | 'compact' | 'feature';
  isActive?: boolean;
  isBookmarked: boolean;
  isRead: boolean;
  onLike: () => void;
  onBookmark: () => void;
  onShare: () => void;
  onDeepDive: () => void;
  onInteraction?: () => void;
  priority?: boolean;
}

const SENTIMENT_ICONS = {
  positive: { icon: TrendingUp, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  negative: { icon: TrendingDown, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' },
  neutral: { icon: Minus, color: 'text-slate-500', bg: 'bg-slate-500/10 border-slate-500/20' },
};

export function FeedCard({ article, variant = 'standard', isActive, isBookmarked, isRead, onLike, onBookmark, onShare, onDeepDive, priority }: Props) {
  const SentimentIcon = SENTIMENT_ICONS[article.sentiment].icon;

  const handleLike = () => {
    hapticSuccess();
    confetti({ particleCount: 30, spread: 60, origin: { x: 0.9, y: 0.7 }, colors: ['#a855f7', '#6366f1', '#ec4899'] });
    onLike();
  };

  if (variant === 'compact') {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="group flex gap-3 p-3 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-violet-300 dark:hover:border-slate-700 hover:shadow-md transition-all">
        <div className="w-24 h-20 shrink-0 rounded-xl overflow-hidden"><ArticleImage article={article} aspect="square" overlay={false} className="w-full h-full" /></div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-1"><span className="text-[10px] font-bold tracking-widest uppercase text-violet-600 dark:text-violet-400">{article.category}</span><span className="text-[10px] text-slate-400">• {article.readTime} min</span></div>
          <h3 className="text-sm font-bold leading-tight line-clamp-2 text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">{article.title}</h3>
          <p className="text-xs text-slate-500 line-clamp-1 mt-1">{article.source} • {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}</p>
        </div>
      </motion.div>
    );
  }

  if (variant === 'hero') {
    return (
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="group relative w-full overflow-hidden rounded-[1.75rem] border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all">
        <div className="relative">
          <ArticleImage article={article} aspect="hero" priority={priority} className="h-[320px] lg:h-[420px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-slate-900 shadow">{article.category}</span>
              {article.location && <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-black/30 backdrop-blur text-white border border-white/15"><MapPin className="w-3 h-3" />{article.location.city}</span>}
              {isRead && <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-black/30 backdrop-blur text-white border border-white/10">✓ Read</span>}
            </div>
            <span className="px-3 py-1.5 rounded-full bg-black/30 backdrop-blur border border-white/10 text-white text-xs font-bold flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{article.readTime} min</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8">
            <h2 className="text-2xl lg:text-3xl font-black text-white leading-tight line-clamp-3 drop-shadow-[0_2px_16px_rgba(0,0,0,0.6)]">{article.title}</h2>
            <p className="hidden lg:block text-sm text-white/80 mt-2 line-clamp-2 max-w-3xl">{article.summary}</p>
            <div className="flex items-center gap-2 mt-3 text-xs text-white/70"><span className="font-semibold text-white">{article.source}</span><span>•</span><span>{formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}</span></div>
          </div>
        </div>
        <div className="p-5 lg:p-6 flex flex-col gap-4 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-violet-500/10 border border-violet-500/15"><Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" /></span>
            <span className="text-xs font-extrabold tracking-widest uppercase text-slate-500">AI Brief • 30s read</span>
            <span className={cn('ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border', SENTIMENT_ICONS[article.sentiment].bg, SENTIMENT_ICONS[article.sentiment].color)}><SentimentIcon className="w-3 h-3" />{article.sentiment}</span>
          </div>
          <div className="grid gap-2">{article.bullets.slice(0, 2).map((b, i) => (<div key={i} className="flex gap-3"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" /><p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{b}</p></div>))}</div>
          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button onClick={handleLike} className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 text-sm font-bold"><Heart className="w-4 h-4" />{article.likes}</button>
              <button onClick={() => { hapticTap(); onBookmark(); }} className={cn('p-2.5 rounded-full border', isBookmarked ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-600' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500')}><Bookmark className={cn('w-4 h-4', isBookmarked && 'fill-current')} /></button>
              <button onClick={() => { hapticTap(); onShare(); }} className="p-2.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500"><Share2 className="w-4 h-4" /></button>
            </div>
            <button onClick={() => { hapticHeavy(); onDeepDive(); }} className="px-6 py-3 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-extrabold shadow-lg">Deep Dive <ChevronDown className="w-4 h-4 inline ml-1" /></button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className={cn('group relative flex flex-col overflow-hidden rounded-[1.5rem] border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all', isActive && 'ring-2 ring-violet-500/20')}>
      <div className="relative">
        <ArticleImage article={article} aspect="video" priority={priority} className="h-[200px] lg:h-[220px]" />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 backdrop-blur text-slate-900 shadow border border-black/5">{article.category}</span>
          {isRead && <span className="px-2 py-1 rounded-full text-[11px] font-semibold bg-black/30 backdrop-blur text-white border border-white/10">✓ Read</span>}
        </div>
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur border border-white/10 text-white text-xs font-bold flex items-center gap-1"><Clock className="w-3 h-3" />{article.readTime} min</span>
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/55 to-transparent">
          <h3 className="text-[17px] font-extrabold text-white leading-tight line-clamp-2 drop-shadow">{article.title}</h3>
          <p className="text-xs text-white/75 mt-1 hidden lg:block">{article.source} • {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}</p>
        </div>
      </div>
      <div className="p-4 lg:p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-widest uppercase text-slate-500"><Sparkles className="w-3.5 h-3.5 text-violet-500" />AI Brief • 30s read<span className={cn('ml-auto inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold border', SENTIMENT_ICONS[article.sentiment].bg, SENTIMENT_ICONS[article.sentiment].color)}><SentimentIcon className="w-3 h-3" />{article.sentiment}</span></div>
        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">{article.summary}</p>
        <div className="space-y-2">{article.bullets.slice(0, 2).map((b, i) => (<div key={i} className="flex gap-2"><span className="mt-2 w-1 h-1.5 rounded-full bg-violet-500 shrink-0" /><p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{b}</p></div>))}</div>
        <div className="flex items-center justify-between pt-3 mt-auto border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            <button onClick={handleLike} className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"><Heart className="w-3.5 h-3.5" />{article.likes}</button>
            <button onClick={() => { hapticTap(); onBookmark(); }} className={cn('p-2 rounded-full border', isBookmarked ? 'bg-amber-50 border-amber-200 text-amber-600' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500')}><Bookmark className={cn('w-3.5 h-3.5', isBookmarked && 'fill-current')} /></button>
            <button onClick={() => { hapticTap(); onShare(); }} className="p-2 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500"><Share2 className="w-3.5 h-3.5" /></button>
          </div>
          <button onClick={() => { hapticHeavy(); onDeepDive(); }} className="px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold">Deep Dive</button>
        </div>
      </div>
    </motion.div>
  );
}
