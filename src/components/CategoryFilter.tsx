'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Category } from '@/lib/types';
import { hapticTap } from '@/lib/haptics';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: Category;
  categoryCounts: Record<Category, number>;
  onSelect: (category: Category) => void;
}

const CATEGORY_STYLES: Record<string, { active: string; dot: string }> = {
  All: { active: 'from-purple-500 to-indigo-500', dot: 'bg-white' },
  Weekly: { active: 'from-blue-500 to-cyan-500', dot: 'bg-blue-300' },
  Monthly: { active: 'from-violet-500 to-fuchsia-500', dot: 'bg-fuchsia-300' },
  India: { active: 'from-orange-500 to-green-500', dot: 'bg-orange-400' },
  Tech: { active: 'from-violet-500 to-purple-500', dot: 'bg-violet-400' },
  AI: { active: 'from-cyan-500 to-blue-500', dot: 'bg-cyan-400' },
  Finance: { active: 'from-emerald-500 to-green-500', dot: 'bg-emerald-400' },
  Business: { active: 'from-emerald-500 to-green-500', dot: 'bg-emerald-400' },
  Science: { active: 'from-amber-500 to-orange-500', dot: 'bg-amber-400' },
  World: { active: 'from-slate-500 to-zinc-500', dot: 'bg-slate-400' },
  National: { active: 'from-orange-500 to-red-500', dot: 'bg-orange-400' },
  International: { active: 'from-slate-500 to-zinc-500', dot: 'bg-slate-400' },
  Crime: { active: 'from-red-600 to-rose-700', dot: 'bg-red-400' },
  Politics: { active: 'from-indigo-500 to-purple-600', dot: 'bg-indigo-400' },
  Sports: { active: 'from-emerald-600 to-teal-600', dot: 'bg-emerald-400' },
  Entertainment: { active: 'from-pink-500 to-rose-500', dot: 'bg-pink-400' },
  Lifestyle: { active: 'from-fuchsia-500 to-violet-500', dot: 'bg-fuchsia-400' },
  Local: { active: 'from-orange-500 to-amber-500', dot: 'bg-amber-400' },
  Rashifal: { active: 'from-amber-500 to-yellow-500', dot: 'bg-amber-400' },
};

export function CategoryFilter({
  categories,
  selectedCategory,
  categoryCounts,
  onSelect,
}: CategoryFilterProps) {
  return (
    <div className="shrink-0 bg-white dark:bg-slate-950/98 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800/60 px-4 py-3" role="tablist" aria-label="News categories">
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
        {categories.map((category, idx) => {
          const styles = CATEGORY_STYLES[category] ?? CATEGORY_STYLES['All'];
          const isSelected = selectedCategory === category;
          const count = categoryCounts[category] || 0;

          return (
            <motion.button
              key={category}
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${category}-panel`}
              id={`${category}-tab`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => {
                hapticTap();
                onSelect(category);
              }}
              className={cn(
                'relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap',
                'border',
                isSelected
                  ? `bg-gradient-to-r ${styles.active} text-white border-transparent shadow-lg`
                  : 'bg-slate-900/70 text-slate-400 border-slate-800/80 hover:text-white hover:bg-slate-800/70'
              )}
            >
              {isSelected && (
                <motion.div
                  layoutId="category-dot"
                  className={cn('w-1.5 h-1.5 rounded-full', styles.dot)}
                />
              )}
              <span>{category}</span>
              {count > 0 && (
                <span
                  className={cn(
                    'px-1.5 py-0.5 rounded text-xs',
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-800 text-slate-500'
                  )}
                >
                  {count}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
