'use client';

import { useEffect, useState } from 'react';
import type { UserProfile } from '@/lib/extended-types';
import { loadProfile } from '@/lib/profile';

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  return { profile, setProfile };
}
