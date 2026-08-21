'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AISummary } from '@/lib/extended-types';

interface SummaryToggleProps {
  summary: AISummary;
}

type Mode = 'quick' | 'bullets' | 'deep';

const MODES: { id: Mode; label: string; icon: React.ComponentType<{ className?: string }>; description: string }[] = [
  { id: 'quick', label: '30s', icon: Clock, description: 'Quick scan' },
  { id: 'bullets', label: 'AI Briefs', icon: Sparkles, description: 'Key takeaways' },
  { id: 'deep', label: '2 min', icon: Sparkles, description: 'Deep dive' },
];

export function SummaryToggle({ summary }: SummaryToggleProps) {
  const [mode, setMode] = useState<Mode>('bullets');

  return (
    <div className="rounded-2xl border border-slate-800/60 bg-slate-900/60 p-4 backdrop-blur-md">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-purple-400" />
        <p className="text-xs font-semibold uppercase tracking-wider text-purple-300">AI Executive Summary</p>
        <span className="ml-auto text-[10px] text-slate-400">~{summary.readTimeSeconds}s read</span>
      </div>
      <div className="flex items-center gap-1.5 mb-3 bg-slate-950/60 rounded-xl p-1 border border-slate-800/60">
        {MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-all',
                active
                  ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              <m.icon className="w-3.5 h-3.5" />
              {m.label}
            </button>
          );
        })}
      </div>

      <motion.div
        key={mode}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        {mode === 'quick' && (
          <p className="text-sm text-slate-200 leading-relaxed">{summary.short}</p>
        )}
        {mode === 'bullets' && (
          <ul className="space-y-2">
            {summary.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-200">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-purple-400 flex-shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}
        {mode === 'deep' && (
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{summary.deepDive}</p>
        )}
      </motion.div>
    </div>
  );
}
