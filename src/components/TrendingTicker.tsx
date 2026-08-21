'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Article } from '@/lib/types';

interface TrendingTickerProps {
  articles: Article[];
}

export function TrendingTicker({ articles }: TrendingTickerProps) {
  const top = articles
    .slice()
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 8);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (top.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % top.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [top.length]);

  if (top.length === 0) return null;
  const current = top[index];

  return (
    <div className="shrink-0 overflow-hidden bg-gradient-to-r from-rose-600/20 via-purple-600/20 to-indigo-600/20 border-y border-slate-200 dark:border-slate-800/60">
      <div className="flex items-center gap-3 px-4 py-2">
        <span className="flex-shrink-0 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold uppercase tracking-wider">
          Trending
        </span>
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="flex-1 min-w-0"
          >
            <p className="text-xs sm:text-sm font-medium text-white truncate">{current.title}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
