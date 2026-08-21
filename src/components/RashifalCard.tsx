'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Heart, Briefcase, Activity, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RASHIFAL } from '@/lib/dainik-data';
import { hapticTap } from '@/lib/haptics';

const META = {
  high: { color: 'text-emerald-400', bg: 'bg-emerald-500/15', label: 'Strong' },
  medium: { color: 'text-amber-300', bg: 'bg-amber-500/15', label: 'Steady' },
  low: { color: 'text-rose-300', bg: 'bg-rose-500/15', label: 'Take it slow' },
};

export function RashifalCard() {
  const [active, setActive] = useState(0);
  const entry = RASHIFAL[active];

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-rose-500/10 to-purple-700/10 backdrop-blur-md p-5">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-amber-300" />
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">Rashifal</p>
        <span className="ml-auto text-[10px] text-slate-400">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </span>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
        {RASHIFAL.map((r, i) => (
          <button
            key={r.sign}
            onClick={() => {
              hapticTap();
              setActive(i);
            }}
            className={cn(
              'flex-shrink-0 px-3 py-2 rounded-full border text-xs font-medium transition-colors',
              i === active
                ? 'bg-amber-500/30 border-amber-400/60 text-amber-200'
                : 'bg-slate-950/40 border-slate-800 text-slate-300 hover:border-amber-400/40'
            )}
          >
            <span className="mr-1">{r.emoji}</span>
            {r.sign.split(' ')[0]}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={entry.sign}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="mt-4"
        >
          <h3 className="text-lg font-bold text-white">
            {entry.emoji} {entry.sign}
          </h3>
          <p className="mt-2 text-sm text-slate-200 leading-relaxed">{entry.prediction}</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Meter icon={Heart} label="Love" level={entry.love} />
            <Meter icon={Briefcase} label="Career" level={entry.career} />
            <Meter icon={Activity} label="Health" level={entry.health} />
          </div>
          <div className="mt-3 flex items-center gap-3 text-xs text-slate-300">
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-300" /> Lucky No. {entry.luckyNumber}
            </span>
            <span>•</span>
            <span>Lucky Color: <span className="text-white font-medium">{entry.luckyColor}</span></span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Meter({
  icon: Icon,
  label,
  level,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  level: 'high' | 'medium' | 'low';
}) {
  const cfg = META[level];
  return (
    <div className={cn('rounded-xl border border-slate-800/60 px-3 py-2', cfg.bg)}>
      <div className="flex items-center gap-2">
        <Icon className={cn('w-3.5 h-3.5', cfg.color)} />
        <span className="text-[11px] font-medium text-slate-200">{label}</span>
      </div>
      <p className={cn('text-xs font-semibold mt-1', cfg.color)}>{cfg.label}</p>
    </div>
  );
}
