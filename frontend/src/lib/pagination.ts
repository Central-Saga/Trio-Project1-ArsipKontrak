/**
 * Pagination utilities to prevent duplicate items across pages
 * Ensures unique keys and prevents race conditions in pagination
 */

export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

/**
 * Deduplicate items by ID across paginated results
 * Prevents duplicate keys when loading multiple pages
 */
export function deduplicateByKey<T extends Record<string, any>>(
  items: T[],
  key: keyof T = "id" as keyof T,
): T[] {
  const seen = new Set<string | number>();
  return items.filter((item) => {
    const id = item[key];
    if (seen.has(id)) {
      return false;
    }
    seen.add(id);
    return true;
  });
}

/**
 * Merge paginated results while preventing duplicates
 */
export function mergePaginatedResults<T extends Record<string, any>>(
  current: T[],
  newItems: T[],
  key: keyof T = "id" as keyof T,
): T[] {
  const combined = [...current, ...newItems];
  return deduplicateByKey(combined, key);
}

/**
 * Validate pagination meta
 */
export function isPaginationValid(meta: Partial<PaginationMeta>): boolean {
  return !!(
    typeof meta.current_page === "number" &&
    typeof meta.per_page === "number" &&
    typeof meta.total === "number" &&
    meta.current_page >= 1 &&
    meta.per_page > 0 &&
    meta.total >= 0
  );
}
