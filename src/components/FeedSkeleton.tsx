'use client';

import { motion } from 'framer-motion';

export function FeedSkeleton() {
  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <div className="relative w-full max-w-md h-[85vh] max-h-[700px] rounded-3xl overflow-hidden bg-slate-900/95 border border-slate-800/60">
        {/* Header Skeleton */}
        <div className="relative h-48 bg-gradient-to-br from-slate-800 to-slate-900 animate-pulse">
          <div className="absolute top-4 left-4 w-20 h-7 bg-slate-700/50 rounded-full" />
          <div className="absolute top-4 right-4 w-16 h-7 bg-slate-700/50 rounded-full" />
          <div className="absolute bottom-0 left-0 right-0 p-5 space-y-2">
            <div className="h-5 w-full bg-slate-700/50 rounded" />
            <div className="h-5 w-3/4 bg-slate-700/50 rounded" />
          </div>
        </div>

        {/* Content Skeleton */}
        <div className="p-5 space-y-4">
          <div className="flex justify-between">
            <div className="h-4 w-24 bg-slate-700/50 rounded animate-pulse" />
            <div className="h-4 w-16 bg-slate-700/50 rounded animate-pulse" />
          </div>

          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-3"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-slate-700 mt-2 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-full bg-slate-700/50 rounded animate-pulse" />
                  <div className="h-3 w-4/5 bg-slate-700/50 rounded animate-pulse" />
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex items-center gap-4 pt-4 border-t border-slate-800/60">
            <div className="h-5 w-12 bg-slate-700/50 rounded animate-pulse" />
            <div className="h-5 w-5 bg-slate-700/50 rounded animate-pulse" />
            <div className="h-5 w-5 bg-slate-700/50 rounded animate-pulse" />
            <div className="ml-auto h-9 w-24 bg-slate-700/50 rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-slate-900/70 backdrop-blur-xl border border-slate-800/80 rounded-xl p-5 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="flex gap-2">
          <div className="h-6 w-20 bg-slate-700/50 rounded" />
          <div className="h-6 w-16 bg-slate-700/50 rounded" />
        </div>
        <div className="h-4 w-12 bg-slate-700/50 rounded" />
      </div>
      <div className="space-y-2 mb-3">
        <div className="h-5 w-full bg-slate-700/50 rounded" />
        <div className="h-5 w-3/4 bg-slate-700/50 rounded" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-full bg-slate-700/50 rounded" />
        <div className="h-4 w-5/6 bg-slate-700/50 rounded" />
      </div>
    </div>
  );
}
