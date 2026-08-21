'use client';

import { useEffect, useCallback } from 'react';
import { recordClick, recordDwell, loadProfile } from '@/lib/profile';
import type { UserProfile } from '@/lib/extended-types';

export function useEngagementTracker(articleId?: string, profile?: UserProfile | null, setProfile?: (p: UserProfile) => void): { trackDwell: (id: string, s: number)=>void; trackClick: (id: string)=>void } {
  const trackDwell = useCallback((id: string, s: number) => { try { recordDwell(id, s, loadProfile()); } catch {} }, []);
  const trackClick = useCallback((id: string) => { try { recordClick(id, loadProfile()); } catch {} }, []);

  useEffect(() => {
    if (!articleId || !profile || !setProfile) return;
    const updated = recordClick(articleId, profile);
    setProfile(updated);
    const startedAt = Date.now();
    const flush = () => {
      const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const latest = recordDwell(articleId, seconds, profile);
      setProfile(latest);
    };
    const interval = window.setInterval(() => {
      const latest = recordDwell(articleId, 5, profile);
      setProfile(latest);
    }, 5000);
    return () => {
      window.clearInterval(interval);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId]);

  return { trackDwell, trackClick };
}
