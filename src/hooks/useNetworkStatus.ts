'use client';

import { useEffect, useState } from 'react';
import type { NetworkStatus } from '@/lib/extended-types';
import { getNetworkStatus, onNetworkChange } from '@/lib/offline';

export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>({ online: true, effectiveType: 'unknown', downlinkMbps: 0 });

  useEffect(() => {
    setStatus(getNetworkStatus());
    return onNetworkChange(setStatus);
  }, []);

  return status;
}
