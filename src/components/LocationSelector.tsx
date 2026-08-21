'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ChevronDown, Search, X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LOCATION_OPTIONS } from '@/lib/dainik-data';
import type { Location } from '@/lib/extended-types';
import { hapticTap } from '@/lib/haptics';

interface LocationSelectorProps {
  location: Location | null;
  onChange: (location: Location) => void;
}

export function LocationSelector({ location, onChange }: LocationSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LOCATION_OPTIONS;
    return LOCATION_OPTIONS.map((s) => ({
      state: s.state,
      districts: s.districts
        .map((d) => ({
          name: d.name,
          cities: d.cities.filter((c) => c.toLowerCase().includes(q) || d.name.toLowerCase().includes(q) || s.state.toLowerCase().includes(q)),
        }))
        .filter((d) => d.cities.length > 0),
    })).filter((s) => s.districts.length > 0);
  }, [query]);

  const handleSelect = (state: string, district: string, city: string) => {
    hapticTap();
    onChange({ state, district, city });
    setOpen(false);
  };

  return (
    <>
      <button
        onClick={() => {
          hapticTap();
          setOpen(true);
        }}
        className="flex items-center gap-2 px-3 py-2 rounded-full bg-slate-900/80 border border-slate-800/80 text-sm text-white hover:bg-slate-800 transition-colors"
      >
        <MapPin className="w-4 h-4 text-purple-400" />
        <span className="font-medium">
          {location ? `${location.city}, ${location.state}` : 'Select city'}
        </span>
        <ChevronDown className="w-3 h-3 text-slate-500" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              ref={sheetRef}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/98 backdrop-blur-xl rounded-t-3xl border-t border-slate-800/60 max-h-[80vh] flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-slate-800/60">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-purple-400" />
                  <h2 className="text-base font-semibold">Choose your city</h2>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-full bg-slate-800/60 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 border-b border-slate-800/60">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <Search className="w-4 h-4 text-slate-500" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search state, district, city..."
                    aria-label="Search for city, district, or state"
                    className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                {filtered.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-8">No matches. Try a different search.</p>
                ) : (
                  filtered.map((state) => (
                    <div key={state.state}>
                      <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-2">
                        {state.state}
                      </h3>
                      <div className="space-y-3">
                        {state.districts.map((district) => (
                          <div key={district.name} className="rounded-xl bg-slate-950/40 border border-slate-800/60 p-3">
                            <p className="text-sm font-medium text-slate-200 mb-2">{district.name}</p>
                            <div className="grid grid-cols-2 gap-2">
                              {district.cities.map((city) => {
                                const active =
                                  location?.state === state.state &&
                                  location?.district === district.name &&
                                  location?.city === city;
                                return (
                                  <button
                                    key={city}
                                    onClick={() => handleSelect(state.state, district.name, city)}
                                    className={cn(
                                      'flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors',
                                      active
                                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                                        : 'bg-slate-900/60 text-slate-300 border border-slate-800/80 hover:border-purple-500/40 hover:text-white'
                                    )}
                                  >
                                    <span>{city}</span>
                                    {active && <Check className="w-4 h-4" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
