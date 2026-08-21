'use client';

import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { X, ExternalLink, MessageCircle, TrendingUp, TrendingDown, Minus, ArrowRight, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Article, DrawerState } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { useState, useMemo, useRef } from 'react';
import { hapticTap, hapticHeavy } from '@/lib/haptics';
import { SummaryToggle } from './SummaryToggle';
import { FactCheckerBadge } from './FactCheckerBadge';
import { aiSummary, factCheck } from '@/lib/ai';

interface DeepDiveDrawerProps {
  article: Article | null;
  articleBody: string;
  isOpen: boolean;
  drawerState: DrawerState;
  relatedArticles: Article[];
  onClose: () => void;
  onStateChange: (state: DrawerState) => void;
  onAddComment: (author: string, content: string) => void;
  onUpvoteComment: (commentId: string) => void;
  onReadRelated: (articleId: string) => void;
}

const SENTIMENT_CONFIG = {
  positive: {
    icon: TrendingUp,
    label: 'Positive',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/20',
    fill: 'bg-emerald-500',
  },
  negative: {
    icon: TrendingDown,
    label: 'Negative',
    color: 'text-rose-400',
    bg: 'bg-rose-500/20',
    fill: 'bg-rose-500',
  },
  neutral: {
    icon: Minus,
    label: 'Neutral',
    color: 'text-slate-400',
    bg: 'bg-slate-500/20',
    fill: 'bg-slate-500',
  },
};

export function DeepDiveDrawer({
  article,
  articleBody,
  isOpen,
  drawerState,
  relatedArticles,
  onClose,
  onStateChange,
  onAddComment,
  onUpvoteComment,
  onReadRelated,
}: DeepDiveDrawerProps) {
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentContent, setCommentContent] = useState('');
  const drawerRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentAuthor.trim() && commentContent.trim()) {
      hapticTap();
      onAddComment(commentAuthor.trim(), commentContent.trim());
      setCommentContent('');
    }
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: { point: { y: number } }) => {
    const threshold = 100;
    if (info.point.y > threshold) {
      if (drawerState === 'open') {
        onStateChange('peek');
      } else if (drawerState === 'peek') {
        onStateChange('closed');
        onClose();
      }
    } else if (info.point.y < -threshold && drawerState === 'peek') {
      onStateChange('open');
    }
  };

  const drawerHeight = drawerState === 'open' ? '90vh' : drawerState === 'peek' ? '50vh' : '0vh';

  const summary = useMemo(()=> article ? aiSummary(article.title, article.summary, article.bullets) : null, [article]);
  const fact = useMemo(()=> article ? factCheck(article.title, articleBody) : null, [article, articleBody]);
  if (!article) return null;

  const sentimentConfig = SENTIMENT_CONFIG[article.sentiment];
  const SentimentIcon = sentimentConfig.icon;
  const sentimentPercent = article.sentiment === 'positive' ? 75 : article.sentiment === 'negative' ? 25 : 50;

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
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Drawer */}
          <motion.div
            ref={drawerRef}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragControls={dragControls}
            onDragEnd={handleDragEnd}
            className={cn(
              'fixed bottom-0 left-0 right-0 z-50',
              'bg-slate-900/98 backdrop-blur-xl',
              'rounded-t-3xl border-t border-slate-800/60',
              'shadow-2xl shadow-black/50',
              'overflow-hidden'
            )}
            style={{ height: drawerHeight }}
          >
            {/* Drag Handle */}
            <div
              className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <div className="w-12 h-1.5 rounded-full bg-slate-700" />
            </div>

            {/* Content */}
            <div className="h-full overflow-y-auto overscroll-contain pb-8">
              {/* Header */}
              <div className="sticky top-0 bg-slate-900/95 backdrop-blur-xl z-10 px-5 py-4 border-b border-slate-800/60">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-medium text-purple-400 mb-2 block">
                      {article.source}
                    </span>
                    <h2 className="text-lg font-bold text-white leading-tight">
                      {article.title}
                    </h2>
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
              </div>

              {/* Article Body */}
              <div className="px-5 py-6 space-y-6">
                {summary && <SummaryToggle summary={summary} />}
                {fact && <FactCheckerBadge result={fact} />}
                <div className="prose prose-invert prose-sm max-w-none">
                  {articleBody.split('\n\n').map((paragraph, idx) => (
                    <p key={idx} className="text-slate-300 leading-relaxed mb-4">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Source Link */}
                <a
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 font-medium transition-colors"
                >
                  <span>Read original article</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                {/* Sentiment Analysis */}
                <div className="bg-slate-800/40 rounded-2xl p-5 border border-slate-700/50">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                    <SentimentIcon className={cn('w-4 h-4', sentimentConfig.color)} />
                    Sentiment Analysis
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Overall Tone</span>
                      <span className={cn('font-medium', sentimentConfig.color)}>
                        {sentimentConfig.label}
                      </span>
                    </div>
                    <div className="relative h-2 rounded-full bg-slate-700/50 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${sentimentPercent}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={cn('absolute inset-y-0 left-0 rounded-full', sentimentConfig.fill)}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Negative</span>
                      <span>Neutral</span>
                      <span>Positive</span>
                    </div>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="bg-slate-800/40 rounded-2xl p-5 border border-slate-700/50">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" />
                    Comments ({article.comments.length})
                  </h3>

                  {/* Comment Form */}
                  <form onSubmit={handleSubmitComment} className="mb-5 space-y-3">
                    <input
                      type="text"
                      placeholder="Your name"
                      value={commentAuthor}
                      onChange={(e) => setCommentAuthor(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-700/50 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
                    />
                    <textarea
                      placeholder="Share your thoughts..."
                      value={commentContent}
                      onChange={(e) => setCommentContent(e.target.value)}
                      rows={2}
                      className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-700/50 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 resize-none"
                    />
                    <button
                      type="submit"
                      disabled={!commentAuthor.trim() || !commentContent.trim()}
                      className="w-full py-2.5 bg-purple-500 hover:bg-purple-600 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg text-sm font-semibold text-white transition-colors"
                    >
                      Post Comment
                    </button>
                  </form>

                  {/* Comments List */}
                  <div className="space-y-4">
                    {article.comments.length === 0 ? (
                      <p className="text-sm text-slate-500 text-center py-4">
                        No comments yet. Be the first to share your thoughts!
                      </p>
                    ) : (
                      article.comments.map((comment) => (
                        <div key={comment.id} className="bg-slate-900/40 rounded-lg p-4 border border-slate-700/30">
                          <div className="flex items-start justify-between mb-2">
                            <span className="text-sm font-medium text-white">
                              {comment.author}
                            </span>
                            <span className="text-xs text-slate-500">
                              {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-sm text-slate-300 mb-3">{comment.content}</p>
                          <button
                            onClick={() => {
                              hapticTap();
                              onUpvoteComment(comment.id);
                            }}
                            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-purple-400 transition-colors"
                          >
                            <ArrowRight className="w-3 h-3 rotate-[-90deg]" />
                            <span>{comment.upvotes} upvotes</span>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Related Stories */}
                {relatedArticles.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                      <ChevronRight className="w-4 h-4" />
                      Related Stories
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5 scrollbar-hide">
                      {relatedArticles.map((related) => (
                        <motion.button
                          key={related.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            hapticHeavy();
                            onReadRelated(related.id);
                          }}
                          className="flex-shrink-0 w-56 bg-slate-800/60 rounded-xl p-4 border border-slate-700/50 text-left hover:border-purple-500/30 transition-colors"
                        >
                          <span className="text-xs font-medium text-purple-400 mb-2 block">
                            {related.category}
                          </span>
                          <h4 className="text-sm font-semibold text-white line-clamp-2 leading-snug">
                            {related.title}
                          </h4>
                          <span className="text-xs text-slate-500 mt-2 block">
                            {related.readTime} min read
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
