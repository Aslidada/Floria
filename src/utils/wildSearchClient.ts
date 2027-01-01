import type { WildLookupApiResponse } from '../types/wildDiscovery';

// Lightweight in-memory browser session cache (no Firebase, no localStorage bloat)
const sessionLookupCache = new Map<string, WildLookupApiResponse>();

export function normalizeWildQueryKey(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ');
}

export async function searchWildAnimal(
  rawQuery: string,
  signal?: AbortSignal,
): Promise<WildLookupApiResponse> {
  const key = normalizeWildQueryKey(rawQuery);
  if (key.length < 2) {
    return {
      status: 'error',
      query: rawQuery,
      message: 'Please enter at least 2 letters to search wild databases.',
    };
  }

  const cached = sessionLookupCache.get(key);
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(`/api/animals/lookup?q=${encodeURIComponent(rawQuery.trim())}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    const data = (await response.json().catch(() => null)) as WildLookupApiResponse | null;
    if (!data || typeof data.status !== 'string') {
      return {
        status: 'error',
        query: rawQuery,
        message: 'Could not reach the wildlife databases right now. Please try again in a moment.',
      };
    }

    if (response.ok && (data.status === 'found' || data.status === 'not-found')) {
      sessionLookupCache.set(key, data);
    }

    return data;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return {
      status: 'error',
      query: rawQuery,
      message: 'Could not reach the wildlife databases right now. Please try again in a moment.',
    };
  }
}
