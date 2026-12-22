import type {
  CatalogTitle,
  FilterState,
  FilteredCatalogResult,
  RecencyFilter,
  ServiceId,
  SortMetric,
} from '../types/catalog';

export function getRecencyCutoffYear(
  recency: RecencyFilter,
  nowYear: number = new Date().getFullYear()
): number | null {
  if (recency === '2y') return nowYear - 2;
  if (recency === '5y') return nowYear - 5;
  return null;
}

export function getEffectiveReleaseYear(title: CatalogTitle): number {
  return title.latestYear && title.latestYear > title.year ? title.latestYear : title.year;
}

export function formatYearSpan(title: CatalogTitle): string {
  if (title.type === 'series' && title.latestYear && title.latestYear > title.year) {
    return `${title.year}–${title.latestYear}`;
  }
  return String(title.year);
}

export function getPrimaryScore(title: CatalogTitle, sortBy: SortMetric): number | null {
  return sortBy === 'critic' ? title.criticScore : title.audienceScore;
}

export function getSecondaryScore(title: CatalogTitle, sortBy: SortMetric): number | null {
  return sortBy === 'critic' ? title.audienceScore : title.criticScore;
}

export function compareTitles(a: CatalogTitle, b: CatalogTitle, sortBy: SortMetric): number {
  const aPrimary = getPrimaryScore(a, sortBy);
  const bPrimary = getPrimaryScore(b, sortBy);

  // Rated titles always appear ahead of unrated titles
  if (aPrimary !== null && bPrimary === null) return -1;
  if (aPrimary === null && bPrimary !== null) return 1;

  if (aPrimary !== null && bPrimary !== null && aPrimary !== bPrimary) {
    return bPrimary - aPrimary;
  }

  // Tie-break #1: the other Rotten Tomatoes score
  const aSecondary = getSecondaryScore(a, sortBy);
  const bSecondary = getSecondaryScore(b, sortBy);
  if (aSecondary !== null && bSecondary === null) return -1;
  if (aSecondary === null && bSecondary !== null) return 1;
  if (aSecondary !== null && bSecondary !== null && aSecondary !== bSecondary) {
    return bSecondary - aSecondary;
  }

  // Tie-break #2: IMDb/TMDB score (for unrated titles or double ties)
  const aFallback = a.imdbScore ?? a.tmdbScore ?? 0;
  const bFallback = b.imdbScore ?? b.tmdbScore ?? 0;
  if (aFallback !== bFallback) {
    return bFallback - aFallback;
  }

  // Tie-break #3: popularity, then newer release/season year
  if (a.popularity !== b.popularity) {
    return b.popularity - a.popularity;
  }
  return getEffectiveReleaseYear(b) - getEffectiveReleaseYear(a);
}

export function filterAndRankCatalog(
  titles: CatalogTitle[],
  selectedServices: ServiceId[],
  watchedSet: Set<string>,
  watchlistSet: Set<string>,
  filters: FilterState
): FilteredCatalogResult {
  const activeServiceSet = new Set<ServiceId>(selectedServices);
  const query = filters.searchQuery.trim().toLowerCase();
  const minYear = getRecencyCutoffYear(filters.recency);

  const matchingCore = titles.filter((item) => {
    // Tab scoping
    if (filters.tab === 'discover') {
      if (watchedSet.has(item.id)) return false;
      if (activeServiceSet.size === 0) return false;
      if (!item.services.some((svc) => activeServiceSet.has(svc))) return false;
    } else if (filters.tab === 'watchlist') {
      if (!watchlistSet.has(item.id)) return false;
    } else if (filters.tab === 'watched') {
      if (!watchedSet.has(item.id)) return false;
    }

    // Media type filter
    if (filters.mediaType !== 'all' && item.type !== filters.mediaType) {
      return false;
    }

    // Release window filter (accounts for returning TV series seasons via latestYear)
    if (minYear !== null && getEffectiveReleaseYear(item) < minYear) {
      return false;
    }

    // Multi-genre filter: ALL selected genres must match (AND logic)
    if (filters.genres.length > 0) {
      for (const genre of filters.genres) {
        if (!item.genres.includes(genre)) return false;
      }
    }

    // Quick search
    if (query.length > 0) {
      const matchesTitle = item.title.toLowerCase().includes(query);
      const matchesYear =
        String(item.year).includes(query) ||
        (item.latestYear ? String(item.latestYear).includes(query) : false);
      const matchesOverview = item.overview.toLowerCase().includes(query);
      if (!matchesTitle && !matchesYear && !matchesOverview) return false;
    }

    return true;
  });

  const ratedItems: CatalogTitle[] = [];
  const unratedItems: CatalogTitle[] = [];

  for (const item of matchingCore) {
    if (getPrimaryScore(item, filters.sortBy) !== null) {
      ratedItems.push(item);
    } else {
      unratedItems.push(item);
    }
  }

  const finalList = filters.includeUnrated
    ? [...ratedItems, ...unratedItems]
    : ratedItems;

  finalList.sort((a, b) => compareTitles(a, b, filters.sortBy));

  return {
    items: finalList,
    hiddenUnratedCount: unratedItems.length,
    totalBeforeUnratedFilter: matchingCore.length,
  };
}

/**
 * Picks a random title from the top slice of currently filtered results,
 * avoiding repeating the previous pick when more than one option exists.
 */
export function pickRandomTopTitle(
  rankedItems: CatalogTitle[],
  excludeIds: Set<string>,
  topPoolSize = 15
): CatalogTitle | null {
  if (rankedItems.length === 0) return null;
  const pool = rankedItems.slice(0, Math.min(topPoolSize, rankedItems.length));
  const candidates = pool.filter((item) => !excludeIds.has(item.id));
  const source = candidates.length > 0 ? candidates : pool;
  const idx = Math.floor(Math.random() * source.length);
  return source[idx] ?? null;
}

export function buildExternalLinks(item: CatalogTitle): {
  rottenTomatoes: string;
  tmdbWatch: string;
  youtubeTrailer: string;
} {
  const encodedTitle = encodeURIComponent(`${item.title} ${item.year}`);
  const rtSearch = `https://www.rottentomatoes.com/search?search=${encodeURIComponent(item.title)}`;
  const tmdbPath = item.type === 'movie' ? 'movie' : 'tv';
  return {
    rottenTomatoes: item.rtUrl || rtSearch,
    tmdbWatch: `https://www.themoviedb.org/${tmdbPath}/${item.tmdbId}/watch?locale=US`,
    youtubeTrailer: `https://www.youtube.com/results?search_query=${encodedTitle}+official+trailer`,
  };
}

export function formatMetaDuration(item: CatalogTitle): string {
  if (item.type === 'movie' && item.runtimeMinutes) {
    const hrs = Math.floor(item.runtimeMinutes / 60);
    const mins = item.runtimeMinutes % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  }
  if (item.type === 'series' && item.seasons) {
    return item.seasons === 1 ? '1 Season' : `${item.seasons} Seasons`;
  }
  return item.type === 'movie' ? 'Feature Film' : 'TV Series';
}
