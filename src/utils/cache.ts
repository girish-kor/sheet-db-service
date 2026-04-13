import { LRUCache } from 'lru-cache';

const CACHE_MAX = 1000;
const CACHE_TTL = 30_000; // 30 s
type CacheEntry = object;

// Keyed by "<sheet>:<id>" or "<sheet>:*" for full-list entries.
const cache = new LRUCache<string, CacheEntry>({
  max: CACHE_MAX,
  ttl: CACHE_TTL,
});

export function cacheGet<T extends object>(key: string): T | undefined {
  return cache.get(key) as T | undefined;
}

export function cacheSet<T extends object>(key: string, value: T): void {
  cache.set(key, value as CacheEntry);
}

export function cacheDelete(key: string): void {
  cache.delete(key);
}

export function cacheInvalidateSheet(sheet: string): void {
  for (const k of cache.keys()) {
    if (k.startsWith(`${sheet}:`)) cache.delete(k);
  }
}
