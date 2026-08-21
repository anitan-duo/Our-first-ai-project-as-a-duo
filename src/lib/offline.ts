import type { OfflineCacheEntry, NetworkStatus } from './extended-types';

const NAMESPACE = 'pulsofeed_offline_v1';

function isClient(): boolean {
  return typeof window !== 'undefined';
}

export function readCache<T>(key: string): T | null {
  if (!isClient()) return null;
  try {
    const raw = localStorage.getItem(`${NAMESPACE}:${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OfflineCacheEntry;
    if (new Date(parsed.expiresAt).getTime() < Date.now()) {
      localStorage.removeItem(`${NAMESPACE}:${key}`);
      return null;
    }
    return parsed.payload as T;
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, payload: T, ttlMinutes = 60): void {
  if (!isClient()) return;
  try {
    const entry: OfflineCacheEntry = {
      key,
      payload,
      cachedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString(),
    };
    localStorage.setItem(`${NAMESPACE}:${key}`, JSON.stringify(entry));
  } catch {
    // ignore quota
  }
}

export function clearCache(): void {
  if (!isClient()) return;
  const remove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(NAMESPACE)) remove.push(k);
  }
  remove.forEach((k) => localStorage.removeItem(k));
}

export function getNetworkStatus(): NetworkStatus {
  const online = isClient() ? navigator.onLine : true;
  const conn = (navigator as Navigator & { connection?: { effectiveType?: string; downlink?: number } }).connection;
  const effectiveType = (conn?.effectiveType as NetworkStatus['effectiveType']) ?? 'unknown';
  const downlinkMbps = conn?.downlink ?? 0;
  return { online, effectiveType, downlinkMbps };
}

export function onNetworkChange(handler: (status: NetworkStatus) => void): () => void {
  if (!isClient()) return () => undefined;
  const update = () => handler(getNetworkStatus());
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  return () => {
    window.removeEventListener('online', update);
    window.removeEventListener('offline', update);
  };
}
