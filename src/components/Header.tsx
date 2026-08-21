'use client';

import { motion } from 'framer-motion';
import { Newspaper, Sun, Moon, RefreshCw, Bookmark } from 'lucide-react';
import { hapticTap } from '@/lib/haptics';

interface HeaderProps {
  theme: 'light' | 'dark';
  bookmarkCount: number;
  onToggleTheme: () => void;
  onRefresh: () => void;
  onShowBookmarks: () => void;
}

export function Header({
  theme,
  bookmarkCount,
  onToggleTheme,
  onRefresh,
  onShowBookmarks,
}: HeaderProps) {
  const isDark = theme === 'dark';
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="shrink-0 backdrop-blur-xl border-b px-4 py-3 bg-[var(--card)]/95 border-[var(--border)]"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl blur-lg opacity-60" />
            <div className="relative p-2 backdrop-blur-xl border rounded-xl bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800/80">
              <Newspaper className="w-5 h-5 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
              PulseFeed
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-500">Short News • 100/10</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { hapticTap(); onShowBookmarks(); }}
            aria-label="Bookmarks"
            className="relative cursor-pointer p-2.5 backdrop-blur-xl border rounded-xl transition-all hover:scale-105 active:scale-95 bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/70"
          >
            <Bookmark className="w-5 h-5 text-slate-400" />
            {bookmarkCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-purple-500 rounded-full text-xs font-bold text-white ring-2 ring-white dark:ring-slate-950">
                {bookmarkCount > 9 ? '9+' : bookmarkCount}
              </span>
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { hapticTap(); onRefresh(); }}
            aria-label="Refresh news"
            className="cursor-pointer p-2.5 backdrop-blur-xl border rounded-xl transition-all hover:scale-105 active:scale-95 bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/70"
          >
            <RefreshCw className="w-5 h-5 text-slate-400" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { hapticTap(); onToggleTheme(); }}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            title={`${isDark ? 'Light' : 'Dark'} mode`}
            className="cursor-pointer flex items-center gap-2 px-3 py-2.5 backdrop-blur-xl border rounded-xl transition-all hover:scale-105 active:scale-95 font-medium text-sm bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border-purple-500/30 hover:from-purple-500/30 hover:to-indigo-500/30"
          >
            {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
            <span className="hidden sm:inline text-xs font-bold tracking-wide dark:text-amber-300 text-indigo-700">{isDark ? 'Light' : 'Dark'}</span>
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}
