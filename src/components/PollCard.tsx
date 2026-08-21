'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Vote } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Poll } from '@/lib/extended-types';
import { hapticTap, hapticSuccess } from '@/lib/haptics';

interface PollCardProps {
  poll: Poll;
  onVoted?: (pollId: string, optionId: string) => void;
}

export function PollCard({ poll, onVoted }: PollCardProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [votes, setVotes] = useState(poll.options.map((o) => o.votes));
  const total = votes.reduce((a, b) => a + b, 0);

  const handleSelect = (idx: number) => {
    if (selected) return;
    hapticTap();
    const next = votes.map((v, i) => (i === idx ? v + 1 : v));
    setVotes(next);
    setSelected(poll.options[idx].id);
    hapticSuccess();
    onVoted?.(poll.id, poll.options[idx].id);
  };

  return (
    <div className="rounded-2xl border border-slate-800/60 bg-slate-900/70 backdrop-blur-md p-5">
      <div className="flex items-center gap-2 mb-3">
        <Vote className="w-4 h-4 text-purple-400" />
        <p className="text-xs font-semibold uppercase tracking-wider text-purple-400">Daily Poll</p>
      </div>
      <h3 className="text-base font-semibold text-white leading-tight mb-4">{poll.question}</h3>
      <div className="space-y-2">
        {poll.options.map((option, idx) => {
          const percent = total > 0 ? Math.round((votes[idx] / total) * 100) : 0;
          const isSelected = selected === option.id;
          return (
            <button
              key={option.id}
              onClick={() => handleSelect(idx)}
              disabled={!!selected}
              className={cn(
                'relative w-full overflow-hidden rounded-xl border transition-all text-left',
                isSelected
                  ? 'border-purple-500/60 bg-purple-500/15'
                  : 'border-slate-800/80 bg-slate-950/60 hover:border-purple-500/40'
              )}
            >
              <AnimatePresence>
                {selected && (
                  <motion.span
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-500/30 to-indigo-500/30"
                  />
                )}
              </AnimatePresence>
              <span className="relative flex items-center justify-between px-3 py-2.5 text-sm">
                <span className="flex items-center gap-2 font-medium text-white">
                  {isSelected ? (
                    <Check className="w-4 h-4 text-purple-300" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-slate-600" />
                  )}
                  {option.label}
                </span>
                <span className="text-xs text-slate-400 tabular-nums">
                  {selected ? `${percent}%` : ''}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[10px] text-slate-500">
        {total.toLocaleString('en-IN')} votes • Closes{' '}
        {new Date(poll.closesAt).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
      </p>
    </div>
  );
}
