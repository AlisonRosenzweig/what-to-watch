export type MediaType = 'movie' | 'series';

export type MediaFilter = 'all' | MediaType;

export type RecencyFilter = 'all' | '5y' | '2y';

export type SortMetric = 'critic' | 'audience';

export type ViewTab = 'discover' | 'watchlist' | 'watched';

export type ServiceId =
  | 'netflix'
  | 'prime'
  | 'max'
  | 'disney'
  | 'hulu'
  | 'apple'
  | 'peacock'
  | 'paramount';

export type GenreId =
  | 'action'
  | 'adventure'
  | 'animation'
  | 'comedy'
  | 'crime'
  | 'documentary'
  | 'drama'
  | 'family'
  | 'fantasy'
  | 'history'
  | 'horror'
  | 'mystery'
  | 'romance'
  | 'sci-fi'
  | 'thriller'
  | 'war';

export interface CatalogTitle {
  id: string;
  tmdbId: number;
  imdbId?: string | null;
  type: MediaType;
  title: string;
  year: number;
  /** Latest aired season year for ongoing/returning TV series */
  latestYear?: number | null;
  runtimeMinutes?: number | null;
  seasons?: number | null;
  overview: string;
  genres: GenreId[];
  services: ServiceId[];
  posterPath?: string | null;
  criticScore: number | null;
  audienceScore: number | null;
  certifiedFresh?: boolean;
  imdbScore?: number | null;
  tmdbScore?: number | null;
  popularity: number;
  rtUrl?: string | null;
  /** ISO date (YYYY-MM-DD) when this title was first seen by live sync */
  firstSeenAt?: string | null;
}

export interface CatalogFile {
  version: 1;
  region: 'US';
  source: 'starter' | 'live';
  generatedAt: string;
  services: ServiceId[];
  titles: CatalogTitle[];
}

export interface FilterState {
  tab: ViewTab;
  mediaType: MediaFilter;
  recency: RecencyFilter;
  genres: GenreId[];
  sortBy: SortMetric;
  includeUnrated: boolean;
  searchQuery: string;
}

export interface FilteredCatalogResult {
  items: CatalogTitle[];
  hiddenUnratedCount: number;
  totalBeforeUnratedFilter: number;
}
