'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Bookmark, Clock } from 'lucide-react';
import type { Article, Bookmark as BookmarkType } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { hapticTap } from '@/lib/haptics';

interface BookmarksSheetProps {
  isOpen: boolean;
  bookmarks: BookmarkType[];
  articles: Article[];
  onClose: () => void;
  onRemoveBookmark: (articleId: string) => void;
  onSelectArticle: (articleId: string) => void;
}

export function BookmarksSheet({
  isOpen,
  bookmarks,
  articles,
  onClose,
  onRemoveBookmark,
  onSelectArticle,
}: BookmarksSheetProps) {
  const bookmarkedArticles = bookmarks
    .map(b => articles.find(a => a.id === b.articleId))
    .filter((a): a is Article => a !== undefined)
    .sort((a, b) => {
      const bookmarkA = bookmarks.find(bk => bk.articleId === a.id);
      const bookmarkB = bookmarks.find(bk => bk.articleId === b.id);
      return new Date(bookmarkB?.savedAt || 0).getTime() - new Date(bookmarkA?.savedAt || 0).getTime();
    });

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              hapticTap();
              onClose();
            }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Sheet */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-sm bg-slate-900/98 backdrop-blur-xl border-l border-slate-800/60 z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-800/60">
              <div className="flex items-center gap-3">
                <Bookmark className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg font-bold text-white">Bookmarks</h2>
              </div>
              <button
                onClick={() => {
                  hapticTap();
                  onClose();
                }}
                className="p-2 rounded-full bg-slate-800/50 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {bookmarkedArticles.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <Bookmark className="w-12 h-12 text-slate-700 mb-4" />
                  <p className="text-slate-500 text-sm">No bookmarks yet</p>
                  <p className="text-slate-600 text-xs mt-2">
                    Articles you save will appear here
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookmarkedArticles.map((article) => {
                    const bookmark = bookmarks.find(b => b.articleId === article.id);
                    return (
                      <motion.button
                        key={article.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => {
                          hapticTap();
                          onSelectArticle(article.id);
                          onClose();
                        }}
                        className="w-full text-left bg-slate-800/40 rounded-xl p-4 border border-slate-700/50 hover:border-purple-500/30 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <span className="text-xs font-medium text-purple-400 mb-1 block">
                              {article.category}
                            </span>
                            <h3 className="text-sm font-semibold text-white line-clamp-2 leading-snug mb-2">
                              {article.title}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <span>{article.source}</span>
                              <span>•</span>
                              <span>{article.readTime} min</span>
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              hapticTap();
                              onRemoveBookmark(article.id);
                            }}
                            className="p-2 rounded-lg bg-slate-700/30 text-slate-400 hover:text-rose-400 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        {bookmark && (
                          <div className="flex items-center gap-1 mt-2 text-xs text-slate-600">
                            <Clock className="w-3 h-3" />
                            <span>
                              Saved {formatDistanceToNow(new Date(bookmark.savedAt), { addSuffix: true })}
                            </span>
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
