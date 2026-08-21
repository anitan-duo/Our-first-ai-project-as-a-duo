'use client';

import { motion } from 'framer-motion';
import { Newspaper, RefreshCw } from 'lucide-react';
import { hapticTap } from '@/lib/haptics';

interface EmptyStateProps {
  message?: string;
  description?: string;
  onRefresh?: () => void;
}

export function EmptyState({
  message = 'No articles found',
  description = 'Try adjusting your filters or search query',
  onRefresh,
}: EmptyStateProps) {
  return (
    <div className="flex items-center justify-center h-[70vh]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center px-8"
      >
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-800/50 flex items-center justify-center">
          <Newspaper className="w-8 h-8 text-slate-600" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">{message}</h3>
        <p className="text-sm text-slate-500 mb-6">{description}</p>
        {onRefresh && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              hapticTap();
              onRefresh();
            }}
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-600 rounded-xl text-sm font-semibold text-white transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Feed
          </motion.button>
        )}
      </motion.div>
    </div>
  );
}

export function ErrorState({
  message = 'Something went wrong',
  description = 'Failed to load articles. Please try again.',
  onRetry,
}: EmptyStateProps & { onRetry?: () => void }) {
  return (
    <div className="flex items-center justify-center h-[70vh]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center px-8"
      >
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
          <Newspaper className="w-8 h-8 text-rose-400" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">{message}</h3>
        <p className="text-sm text-slate-500 mb-6">{description}</p>
        {onRetry && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              hapticTap();
              onRetry();
            }}
            className="inline-flex items-center gap-2 px-6 py-3 bg-rose-500 hover:bg-rose-600 rounded-xl text-sm font-semibold text-white transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </motion.button>
        )}
      </motion.div>
    </div>
  );
}
