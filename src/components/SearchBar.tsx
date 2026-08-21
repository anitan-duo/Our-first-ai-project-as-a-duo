'use client';

import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useRef, useEffect } from 'react';
import { hapticTap } from '@/lib/haptics';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = 'Search news...' }: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    hapticTap();
    onChange('');
    inputRef.current?.focus();
  };

  useEffect(() => {
    const handleKeyboard = (e: KeyboardEvent) => {
      if (e.key === '/' && !isFocused) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape' && isFocused) {
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, [isFocused]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'relative transition-all',
        isFocused && 'ring-2 ring-purple-500/30'
      )}
    >
      <div
        className={cn(
          'flex items-center gap-3 px-4 py-3 rounded-2xl',
          'bg-slate-900/70 backdrop-blur-xl border border-slate-800/80',
          'transition-all'
        )}
      >
        <Search className="w-5 h-5 text-slate-500 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-white placeholder-slate-500 focus:outline-none text-sm"
        />
        {value && (
          <button
            onClick={handleClear}
            className="p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {!isFocused && !value && (
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 rounded bg-slate-800 text-slate-500 text-xs font-mono">
              /
            </kbd>
          </div>
        )}
      </div>
    </motion.div>
  );
}
