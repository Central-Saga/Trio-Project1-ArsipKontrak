/**
 * Cache invalidation strategy for data layer
 * Ensures mutations invalidate related cached data
 */

type CacheKey = string;
const queryCache = new Map<CacheKey, { data: unknown; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Get cached data if valid
 */
export function getCachedData<T>(key: CacheKey): T | null {
  const cached = queryCache.get(key);
  if (!cached) return null;

  const isExpired = Date.now() - cached.timestamp > CACHE_TTL;
  if (isExpired) {
    queryCache.delete(key);
    return null;
  }

  return cached.data as T;
}

/**
 * Set cache data
 */
export function setCacheData<T>(key: CacheKey, data: T): void {
  queryCache.set(key, {
    data,
    timestamp: Date.now(),
  });
}

/**
 * Invalidate cache by key pattern (e.g., "documents_*")
 */
export function invalidateCache(pattern: string | CacheKey): void {
  if (pattern.includes("*")) {
    const regex = new RegExp(`^${pattern.replace(/\*/g, ".*")}`);
    for (const key of queryCache.keys()) {
      if (regex.test(key)) {
        queryCache.delete(key);
      }
    }
  } else {
    queryCache.delete(pattern);
  }
}

/**
 * Clear all cache
 */
export function clearAllCache(): void {
  queryCache.clear();
}
