// Store IDs only. Product details always come from the current API catalog.
export const RECENTLY_VIEWED_KEY = "themuzi_recently_viewed_api_v1";
export const RECENTLY_VIEWED_EVENT = "themuzi:recently-viewed";
const LIMIT = 8;
let memory: number[] = [];
let storageUnavailable = false;

export function normalizeRecentlyViewed(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is number => typeof id === "number" && Number.isSafeInteger(id) && id > 0))].slice(0, LIMIT);
}

export function getRecentlyViewed(): number[] {
  if (typeof window === "undefined" || storageUnavailable) return [...memory];
  try {
    const raw = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
    memory = normalizeRecentlyViewed(raw === null ? [] : JSON.parse(raw));
  } catch {
    // Storage can be disabled, full, or contain invalid JSON.
    storageUnavailable = true;
  }
  return [...memory];
}

function save(ids: number[]): void {
  memory = normalizeRecentlyViewed(ids);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(memory));
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
  window.dispatchEvent(new Event(RECENTLY_VIEWED_EVENT));
}

export function recordRecentlyViewed(id: number): void {
  if (!Number.isSafeInteger(id) || id <= 0) return;
  const previous = getRecentlyViewed();
  if (previous[0] === id) return;
  save([id, ...previous]);
}

export function clearRecentlyViewed(): void {
  save([]);
}

export function resolveRecentlyViewed<T extends { id: number }>(ids: number[], products: readonly T[]): T[] {
  const lookup = new Map(products.map(product => [product.id, product]));
  return normalizeRecentlyViewed(ids).flatMap(id => {
    const product = lookup.get(id);
    return product === undefined ? [] : [product];
  });
}
