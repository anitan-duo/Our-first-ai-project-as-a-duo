'use client';

import { motion } from 'framer-motion';
import { Newspaper, Film, MapPin, Vote, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FeedTab } from '@/lib/extended-types';
import { hapticTap } from '@/lib/haptics';

const TABS: { id: FeedTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'briefs', label: 'Briefs', icon: Newspaper },
  { id: 'shorts', label: 'Shorts', icon: Film },
  { id: 'local', label: 'Local', icon: MapPin },
  { id: 'engage', label: 'Engage', icon: Vote },
  { id: 'rashifal', label: 'Rashifal', icon: Sparkles },
];

interface TabBarProps {
  active: FeedTab;
  onChange: (tab: FeedTab) => void;
}

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <nav className="shrink-0 backdrop-blur-xl border-b bg-[var(--card)]/98 border-[var(--border)]" role="tablist" aria-label="Main navigation">
      <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide px-2">
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              onClick={() => { hapticTap(); onChange(tab.id); }}
              aria-selected={isActive}
              aria-controls={`${tab.id}-panel`}
              id={`${tab.id}-tab`}
              className={cn(
                'relative cursor-pointer flex items-center gap-1.5 px-4 py-3.5 text-xs font-bold whitespace-nowrap transition-all rounded-lg active:scale-95',
                isActive ? 'text-purple-600 dark:text-white bg-purple-500/10 dark:bg-white/10' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-black/[0.04] dark:hover:bg-white/5'
              )}
            >
              <tab.icon className={cn("w-4 h-4 transition-colors", isActive && "text-purple-600 dark:text-purple-400")} />
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId="tab-underline"
                  className="absolute left-2 right-2 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
