'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, WifiOff, Database, Battery } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NetworkStatus } from '@/lib/extended-types';

interface OfflineIndicatorProps {
  status: NetworkStatus;
  lowDataMode: boolean;
  cachedArticles: number;
}

export function OfflineIndicator({ status, lowDataMode, cachedArticles }: OfflineIndicatorProps) {
  const weak = ['slow-2g', '2g'].includes(status.effectiveType) || status.downlinkMbps < 1;

  return (
    <AnimatePresence>
      {(!status.online || weak || lowDataMode) && (
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-semibold uppercase tracking-wider',
            status.online
              ? weak
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                : 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
              : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
          )}
        >
          {status.online ? (weak ? <Battery className="w-3 h-3" /> : <Wifi className="w-3 h-3" />) : <WifiOff className="w-3 h-3" />}
          <span>
            {!status.online
              ? 'Offline — showing cached news'
              : weak
                ? `Slow network (${status.effectiveType}) — Low data mode ${lowDataMode ? 'on' : 'recommended'}`
                : 'Low data mode active'}
          </span>
          {cachedArticles > 0 && (
            <span className="flex items-center gap-1 ml-1 text-slate-200">
              <Database className="w-3 h-3" />
              {cachedArticles}
            </span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
