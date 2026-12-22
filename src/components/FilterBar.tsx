import { Dices, Search, X } from 'lucide-react';
import { GENRES } from '../data/constants';
import type { GenreId, MediaFilter, RecencyFilter, SortMetric } from '../types/catalog';
import { getRecencyCutoffYear } from '../utils/catalogEngine';
import { ScoreIcon } from './ScoreBadge';

interface FilterBarProps {
  mediaType: MediaFilter;
  recency: RecencyFilter;
  sortBy: SortMetric;
  selectedGenres: GenreId[];
  searchQuery: string;
  canPickForMe: boolean;
  onMediaTypeChange: (value: MediaFilter) => void;
  onRecencyChange: (value: RecencyFilter) => void;
  onSortByChange: (value: SortMetric) => void;
  onToggleGenre: (genre: GenreId) => void;
  onClearGenres: () => void;
  onSearchChange: (value: string) => void;
  onPickForMe: () => void;
}

export function FilterBar({
  mediaType,
  recency,
  sortBy,
  selectedGenres,
  searchQuery,
  canPickForMe,
  onMediaTypeChange,
  onRecencyChange,
  onSortByChange,
  onToggleGenre,
  onClearGenres,
  onSearchChange,
  onPickForMe,
}: FilterBarProps) {
  const cutoff5y = getRecencyCutoffYear('5y');
  const cutoff2y = getRecencyCutoffYear('2y');

  return (
    <section className="controls-panel" aria-label="Filter and sort controls">
      <div className="controls-top-row">
        {/* Media Type Filter */}
        <div className="segmented-control" role="group" aria-label="Filter by media type">
          {(
            [
              ['all', 'Both'],
              ['movie', 'Movies'],
              ['series', 'Series'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              id={`media-filter-${value}`}
              className="segmented-btn"
              aria-pressed={mediaType === value}
              onClick={() => onMediaTypeChange(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Critic vs Audience Ranking */}
        <div className="segmented-control" role="group" aria-label="Rank by Rotten Tomatoes score">
          <button
            type="button"
            id="sort-critic-btn"
            className="segmented-btn is-critic"
            aria-pressed={sortBy === 'critic'}
            onClick={() => onSortByChange('critic')}
          >
            <ScoreIcon kind="critic" score={90} size={14} />
            <span>Critics</span>
          </button>
          <button
            type="button"
            id="sort-audience-btn"
            className="segmented-btn is-audience"
            aria-pressed={sortBy === 'audience'}
            onClick={() => onSortByChange('audience')}
          >
            <ScoreIcon kind="audience" score={90} size={14} />
            <span>Audience</span>
          </button>
        </div>

        {/* Release Window Filter */}
        <div className="segmented-control" role="group" aria-label="Filter by release window">
          {(
            [
              ['all', 'All Time', 'Show releases from any year'],
              ['5y', 'Last 5 Yrs', `Released or new season in ${cutoff5y}+`],
              ['2y', 'Last 2 Yrs', `Released or new season in ${cutoff2y}+`],
            ] as const
          ).map(([value, label, tooltip]) => (
            <button
              key={value}
              type="button"
              id={`recency-filter-${value}`}
              className="segmented-btn"
              aria-pressed={recency === value}
              title={tooltip}
              onClick={() => onRecencyChange(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Quick Title Search */}
        <div className="search-box">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <input
            id="title-search-input"
            type="search"
            className="search-input"
            placeholder="Search title, year, or keyword..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search titles"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              id="clear-search-btn"
              className="search-clear-btn"
              aria-label="Clear search"
              onClick={() => onSearchChange('')}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Random Top Pick */}
        <button
          type="button"
          id="pick-for-me-btn"
          className="pick-for-me-btn"
          disabled={!canPickForMe}
          onClick={onPickForMe}
        >
          <Dices size={16} />
          <span>Pick for me</span>
        </button>
      </div>

      {/* Multi-Select Genres (AND logic) */}
      <div className="genre-section">
        <div className="genre-header">
          <span className="genre-label">
            Genres{selectedGenres.length > 0 ? ` (${selectedGenres.length} active)` : ''}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {selectedGenres.length > 1 && (
              <span className="genre-hint">Matching all selected genres</span>
            )}
            {selectedGenres.length > 0 && (
              <button
                type="button"
                id="clear-genres-btn"
                className="genre-clear-link"
                onClick={onClearGenres}
              >
                Clear genres
              </button>
            )}
          </div>
        </div>

        <div className="genre-pills" role="group" aria-label="Filter by genres">
          <button
            type="button"
            id="genre-pill-all"
            className="genre-pill"
            aria-pressed={selectedGenres.length === 0}
            onClick={onClearGenres}
          >
            All Genres
          </button>
          {GENRES.map((genre) => {
            const active = selectedGenres.includes(genre.id);
            return (
              <button
                key={genre.id}
                type="button"
                id={`genre-pill-${genre.id}`}
                className="genre-pill"
                aria-pressed={active}
                onClick={() => onToggleGenre(genre.id)}
              >
                {genre.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
