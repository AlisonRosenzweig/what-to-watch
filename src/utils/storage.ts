import { ALL_SERVICE_IDS } from '../data/constants';
import type { ServiceId, SortMetric } from '../types/catalog';

const KEYS = {
  services: 'wtw:v1:services',
  watched: 'wtw:v1:watched',
  watchlist: 'wtw:v1:watchlist',
  sortBy: 'wtw:v1:sortBy',
  includeUnrated: 'wtw:v1:includeUnrated',
} as const;

const VALID_SERVICES = new Set<string>(ALL_SERVICE_IDS);

function safeReadJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

/**
 * Returns null if the user has never saved their services (triggers first-visit onboarding).
 */
export function loadSavedServices(): ServiceId[] | null {
  const parsed = safeReadJson<unknown>(KEYS.services);
  if (!Array.isArray(parsed)) return null;
  return parsed.filter((id): id is ServiceId => typeof id === 'string' && VALID_SERVICES.has(id));
}

export function saveServices(services: ServiceId[]): void {
  safeWriteJson(KEYS.services, services);
}

export function loadIdList(kind: 'watched' | 'watchlist'): string[] {
  const parsed = safeReadJson<unknown>(KEYS[kind]);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((id): id is string => typeof id === 'string');
}

export function saveIdList(kind: 'watched' | 'watchlist', ids: string[]): void {
  safeWriteJson(KEYS[kind], ids);
}

export function loadSortMetric(): SortMetric {
  const raw = safeReadJson<unknown>(KEYS.sortBy);
  return raw === 'audience' ? 'audience' : 'critic';
}

export function saveSortMetric(sortBy: SortMetric): void {
  safeWriteJson(KEYS.sortBy, sortBy);
}

export function loadIncludeUnrated(): boolean {
  const raw = safeReadJson<unknown>(KEYS.includeUnrated);
  return raw === true;
}

export function saveIncludeUnrated(value: boolean): void {
  safeWriteJson(KEYS.includeUnrated, value);
}
