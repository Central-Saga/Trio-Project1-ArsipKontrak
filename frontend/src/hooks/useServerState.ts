import { useCallback, useEffect, useState } from "react";
import { AxiosError } from "axios";

/**
 * Custom hook untuk memisahkan server state (data dari API) dari client state (UI state).
 * Mengelola fetching, caching, error handling, dan refetching.
 *
 * Server state: Data yang bersumber dari server/API
 * Client state: State UI yang local (filters, tabs, modal visibility, dll)
 */
export function useServerState<T>(
  fetchFn: () => Promise<T>,
  options?: {
    enabled?: boolean;
    staleTime?: number; // ms cache ttl
  },
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);

  const staleTime = options?.staleTime ?? 5 * 60 * 1000; // 5 min default
  const enabled = options?.enabled ?? true;

  // Fetch data from server
  const fetch = useCallback(async () => {
    if (!enabled) return;

    try {
      setLoading(true);
      const result = await fetchFn();
      setData(result);
      setError(null);
      setLastFetchTime(Date.now());
    } catch (err: unknown) {
      const message =
        err instanceof AxiosError
          ? err.response?.data?.message || err.message
          : err instanceof Error
            ? err.message
            : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, enabled]);

  // Initial fetch on mount
  useEffect(() => {
    if (enabled) {
      void fetch();
    }
  }, [enabled, fetch]);

  // Refetch if data is stale
  const refetch = useCallback(async () => {
    const now = Date.now();
    if (now - lastFetchTime > staleTime) {
      await fetch();
    }
  }, [fetch, lastFetchTime, staleTime]);

  return {
    data,
    loading,
    error,
    refetch,
    isStale: Date.now() - lastFetchTime > staleTime,
  };
}
