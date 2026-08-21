'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, ChevronDown, Gauge } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FactCheckResult } from '@/lib/extended-types';

interface FactCheckerBadgeProps {
  result: FactCheckResult;
}

export function FactCheckerBadge({ result }: FactCheckerBadgeProps) {
  const [open, setOpen] = useState(false);

  const tone = result.biasScore > 0.15 ? 'positive' : result.biasScore < -0.15 ? 'negative' : 'neutral';
  const toneLabel = tone === 'positive' ? 'Leans positive' : tone === 'negative' ? 'Leans critical' : 'Balanced';
  const toneColor =
    tone === 'positive'
      ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30'
      : tone === 'negative'
        ? 'text-rose-300 bg-rose-500/15 border-rose-500/30'
        : 'text-slate-200 bg-slate-700/30 border-slate-500/30';

  return (
    <div className="rounded-2xl border border-slate-800/60 bg-slate-900/60 backdrop-blur-md">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="p-1.5 rounded-lg bg-emerald-500/15">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">
              AI Fact-Check{' '}
              <span className="text-xs font-medium text-emerald-300 ml-1">
                {(result.confidence * 100).toFixed(0)}% confidence
              </span>
            </p>
            <p className="text-[11px] text-slate-400">Verified across {result.sources.length} sources</p>
          </div>
        </div>
        <motion.span animate={{ rotate: open ? 180 : 0 }}>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-slate-400" />
                <div className="flex-1 h-2 rounded-full bg-slate-800 relative overflow-hidden">
                  <span
                    className={cn(
                      'absolute inset-y-0 left-1/2 rounded-full',
                      tone === 'positive' ? 'bg-emerald-500' : tone === 'negative' ? 'bg-rose-500' : 'bg-slate-400'
                    )}
                    style={{
                      width: `${Math.abs(result.biasScore) * 50}%`,
                      transform: result.biasScore < 0 ? 'translateX(-100%)' : 'none',
                    }}
                  />
                  <span className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-500" />
                </div>
                <span className={cn('text-[11px] font-semibold px-2 py-0.5 rounded-full border', toneColor)}>
                  {toneLabel}
                </span>
              </div>

              <div className="space-y-2">
                {result.perspectives.map((p) => (
                  <div key={p.label} className="rounded-xl border border-slate-800/60 bg-slate-950/60 p-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-semibold text-slate-200">{p.label}</p>
                      <span
                        className={cn(
                          'text-[10px] font-medium px-2 py-0.5 rounded-full border',
                          p.tone === 'positive'
                            ? 'border-emerald-500/30 text-emerald-300 bg-emerald-500/10'
                            : p.tone === 'negative'
                              ? 'border-rose-500/30 text-rose-300 bg-rose-500/10'
                              : 'border-slate-500/30 text-slate-300 bg-slate-700/20'
                        )}
                      >
                        {p.tone}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{p.snippet}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {result.sources.map((s) => (
                  <span key={s} className="text-[10px] font-medium px-2 py-1 rounded-md bg-slate-800 text-slate-300">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
