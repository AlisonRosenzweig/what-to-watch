import { useEffect, useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Film, SlidersHorizontal } from 'lucide-react';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { PickForMeModal } from './components/PickForMeModal';
import { ServicePickerModal } from './components/ServicePickerModal';
import { TitleCard } from './components/TitleCard';
import { TitleDetailModal } from './components/TitleDetailModal';
import { ALL_SERVICE_IDS, GENRE_MAP, SERVICE_MAP } from './data/constants';
import type {
  CatalogFile,
  CatalogTitle,
  GenreId,
  MediaFilter,
  RecencyFilter,
  ServiceId,
  SortMetric,
  ViewTab,
} from './types/catalog';
import {
  filterAndRankCatalog,
  getRecencyCutoffYear,
  pickRandomTopTitle,
} from './utils/catalogEngine';
import {
  loadIdList,
  loadIncludeUnrated,
  loadSavedServices,
  loadSortMetric,
  saveIdList,
  saveIncludeUnrated,
  saveServices,
  saveSortMetric,
} from './utils/storage';

export function App() {
  const [catalog, setCatalog] = useState<CatalogFile | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Persisted user state (localStorage)
  const initialSaved = useMemo(() => loadSavedServices(), []);
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean>(initialSaved === null);
  const [selectedServices, setSelectedServices] = useState<ServiceId[]>(
    () => initialSaved ?? [...ALL_SERVICE_IDS]
  );
  const [watchedIds, setWatchedIds] = useState<string[]>(() => loadIdList('watched'));
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() => loadIdList('watchlist'));
  const [sortBy, setSortBy] = useState<SortMetric>(() => loadSortMetric());
  const [includeUnrated, setIncludeUnrated] = useState<boolean>(() => loadIncludeUnrated());

  // Session filter state
  const [activeTab, setActiveTab] = useState<ViewTab>('discover');
  const [mediaType, setMediaType] = useState<MediaFilter>('all');
  const [recency, setRecency] = useState<RecencyFilter>('all');
  const [selectedGenres, setSelectedGenres] = useState<GenreId[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [serviceModalOpen, setServiceModalOpen] = useState<boolean>(false);
  const [activeDetail, setActiveDetail] = useState<CatalogTitle | null>(null);
  const [randomPick, setRandomPick] = useState<CatalogTitle | null>(null);
  const [seenRandomIds, setSeenRandomIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}catalog.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load catalog (${res.status})`);
        return res.json() as Promise<CatalogFile>;
      })
      .then((data) => {
        if (!cancelled) setCatalog(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load catalog.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeServiceSet = useMemo(() => new Set<ServiceId>(selectedServices), [selectedServices]);
  const watchedSet = useMemo(() => new Set<string>(watchedIds), [watchedIds]);
  const watchlistSet = useMemo(() => new Set<string>(watchlistIds), [watchlistIds]);

  const filtered = useMemo(() => {
    if (!catalog) {
      return { items: [], hiddenUnratedCount: 0, totalBeforeUnratedFilter: 0 };
    }
    return filterAndRankCatalog(
      catalog.titles,
      selectedServices,
      watchedSet,
      watchlistSet,
      {
        tab: activeTab,
        mediaType,
        recency,
        genres: selectedGenres,
        sortBy,
        includeUnrated,
        searchQuery,
      }
    );
  }, [
    catalog,
    selectedServices,
    watchedSet,
    watchlistSet,
    activeTab,
    mediaType,
    recency,
    selectedGenres,
    sortBy,
    includeUnrated,
    searchQuery,
  ]);

  const rankById = useMemo(() => {
    const map = new Map<string, number>();
    filtered.items.forEach((item, index) => {
      map.set(item.id, index + 1);
    });
    return map;
  }, [filtered.items]);

  const handleSaveServices = (services: ServiceId[]) => {
    setSelectedServices(services);
    saveServices(services);
    setNeedsOnboarding(false);
    setServiceModalOpen(false);
  };

  const handleSortByChange = (next: SortMetric) => {
    setSortBy(next);
    saveSortMetric(next);
  };

  const handleToggleIncludeUnrated = () => {
    setIncludeUnrated((prev) => {
      const next = !prev;
      saveIncludeUnrated(next);
      return next;
    });
  };

  const handleToggleGenre = (genre: GenreId) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleToggleWatched = (id: string) => {
    setWatchedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveIdList('watched', next);
      return next;
    });
  };

  const handleToggleWatchlist = (id: string) => {
    setWatchlistIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveIdList('watchlist', next);
      return next;
    });
  };

  const handleOpenPickForMe = () => {
    const next = pickRandomTopTitle(filtered.items, new Set());
    if (next) {
      setRandomPick(next);
      setSeenRandomIds([next.id]);
    }
  };

  const handleRerollPick = () => {
    const exclude = new Set(seenRandomIds);
    const next = pickRandomTopTitle(filtered.items, exclude);
    if (next) {
      setRandomPick(next);
      setSeenRandomIds((prev) => (prev.length >= 14 ? [next.id] : [...prev, next.id]));
    }
  };

  const handleMarkWatchedAndReroll = (id: string) => {
    if (!watchedSet.has(id)) {
      handleToggleWatched(id);
    }
    const remaining = filtered.items.filter((item) => item.id !== id);
    const next = pickRandomTopTitle(remaining, new Set([...seenRandomIds, id]));
    setRandomPick(next);
    if (next) {
      setSeenRandomIds((prev) => [...prev, id, next.id]);
    }
  };

  const handleResetFilters = () => {
    setMediaType('all');
    setRecency('all');
    setSelectedGenres([]);
    setSearchQuery('');
  };

  const formattedUpdatedDate = useMemo(() => {
    if (!catalog?.generatedAt) return '';
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(catalog.generatedAt));
    } catch {
      return '';
    }
  }, [catalog]);

  const activeServiceSummary = useMemo(() => {
    if (selectedServices.length === ALL_SERVICE_IDS.length) return 'All 8 US services';
    if (selectedServices.length === 0) return 'No services selected';
    if (selectedServices.length <= 3) {
      return selectedServices.map((id) => SERVICE_MAP[id].shortName).join(', ');
    }
    return `${selectedServices.slice(0, 2).map((id) => SERVICE_MAP[id].shortName).join(', ')} + ${selectedServices.length - 2} more`;
  }, [selectedServices]);

  const sortLabel = sortBy === 'critic' ? 'Critics (Tomatometer)' : 'Audience (Popcornmeter)';
  const recencyCutoffYear = getRecencyCutoffYear(recency);

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        selectedServices={selectedServices}
        watchlistCount={watchlistIds.length}
        watchedCount={watchedIds.length}
        onTabChange={setActiveTab}
        onOpenServices={() => setServiceModalOpen(true)}
      />

      <main className="main-container">
        <FilterBar
          mediaType={mediaType}
          recency={recency}
          sortBy={sortBy}
          selectedGenres={selectedGenres}
          searchQuery={searchQuery}
          canPickForMe={filtered.items.length > 0}
          onMediaTypeChange={setMediaType}
          onRecencyChange={setRecency}
          onSortByChange={handleSortByChange}
          onToggleGenre={handleToggleGenre}
          onClearGenres={() => setSelectedGenres([])}
          onSearchChange={setSearchQuery}
          onPickForMe={handleOpenPickForMe}
        />

        {/* Results Meta Bar */}
        <div className="results-meta-bar">
          <div className="results-summary">
            <span className="results-count" id="results-count-label">
              {filtered.items.length} {filtered.items.length === 1 ? 'title' : 'titles'}
            </span>
            <span className="results-context">
              {activeTab === 'discover' && `on ${activeServiceSummary} · `}
              {activeTab === 'watchlist' && 'in your Watchlist · '}
              {activeTab === 'watched' && 'marked as Watched · '}
              Ranked by {sortLabel}
              {recencyCutoffYear !== null && ` · ${recencyCutoffYear}+`}
              {selectedGenres.length > 0 &&
                ` · ${selectedGenres.map((g) => GENRE_MAP[g].label).join(' + ')}`}
            </span>
          </div>

          {(filtered.hiddenUnratedCount > 0 || includeUnrated) && (
            <button
              type="button"
              id="toggle-unrated-btn"
              className="unrated-toggle"
              aria-pressed={includeUnrated}
              onClick={handleToggleIncludeUnrated}
            >
              <span>
                Include unrated
                {filtered.hiddenUnratedCount > 0 ? ` (${filtered.hiddenUnratedCount})` : ''}
              </span>
              <span className="toggle-track" aria-hidden="true">
                <span className="toggle-thumb" />
              </span>
            </button>
          )}
        </div>

        {/* Main Listing Area */}
        {loadError ? (
          <div className="empty-state" role="alert">
            <div className="empty-state-icon">
              <Film size={24} />
            </div>
            <h2>Could not load catalog</h2>
            <p>{loadError}</p>
          </div>
        ) : !catalog ? (
          <div className="empty-state" aria-live="polite">
            <div className="empty-state-icon">
              <Film size={24} />
            </div>
            <h2>Loading US streaming catalog…</h2>
            <p>Fetching titles and Rotten Tomatoes scores.</p>
          </div>
        ) : filtered.items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              {activeTab === 'watchlist' ? (
                <Bookmark size={24} />
              ) : activeTab === 'watched' ? (
                <CheckCircle2 size={24} />
              ) : (
                <SlidersHorizontal size={24} />
              )}
            </div>

            {activeTab === 'watchlist' && watchlistIds.length === 0 ? (
              <>
                <h2>Your Watchlist is empty</h2>
                <p>
                  Tap the bookmark icon on any movie or series to save it here for later. Everything
                  is stored locally in your browser.
                </p>
                <div className="empty-state-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setActiveTab('discover')}
                  >
                    Browse Ranked Suggestions
                  </button>
                </div>
              </>
            ) : activeTab === 'watched' && watchedIds.length === 0 ? (
              <>
                <h2>Nothing marked as watched yet</h2>
                <p>
                  Mark titles you&apos;ve already seen to keep them out of your Discover list. You
                  can always undo them here.
                </p>
                <div className="empty-state-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setActiveTab('discover')}
                  >
                    Back to Discover
                  </button>
                </div>
              </>
            ) : selectedServices.length === 0 && activeTab === 'discover' ? (
              <>
                <h2>No streaming services selected</h2>
                <p>Pick at least one US streaming service to see ranked suggestions.</p>
                <div className="empty-state-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setServiceModalOpen(true)}
                  >
                    Choose Streaming Services
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2>No exact matches for these filters</h2>
                <p>
                  {selectedGenres.length > 1
                    ? 'Multi-genre filters match titles belonging to ALL selected genres. Try removing a genre or widening your release window.'
                    : filtered.hiddenUnratedCount > 0 && !includeUnrated
                      ? `${filtered.hiddenUnratedCount} matching title(s) don't have a ${sortBy === 'critic' ? 'Critic' : 'Audience'} score yet.`
                      : 'Try widening the release window, clearing a filter, or adding more streaming services.'}
                </p>
                <div className="empty-state-actions">
                  {(selectedGenres.length > 0 ||
                    searchQuery ||
                    mediaType !== 'all' ||
                    recency !== 'all') && (
                    <button
                      type="button"
                      id="empty-reset-filters-btn"
                      className="btn-primary"
                      onClick={handleResetFilters}
                    >
                      Reset Filters
                    </button>
                  )}
                  {filtered.hiddenUnratedCount > 0 && !includeUnrated && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleToggleIncludeUnrated}
                    >
                      Show {filtered.hiddenUnratedCount} Unrated
                    </button>
                  )}
                  {activeTab === 'discover' && selectedServices.length < ALL_SERVICE_IDS.length && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setServiceModalOpen(true)}
                    >
                      Edit Services
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <section className="catalog-grid" aria-label="Ranked suggestions">
            {filtered.items.map((item, idx) => (
              <TitleCard
                key={item.id}
                title={item}
                rank={idx + 1}
                activeSort={sortBy}
                activeServices={activeServiceSet}
                isWatched={watchedSet.has(item.id)}
                isWatchlisted={watchlistSet.has(item.id)}
                onSelect={setActiveDetail}
                onToggleWatched={handleToggleWatched}
                onToggleWatchlist={handleToggleWatchlist}
              />
            ))}
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div>
            Streaming availability data powered by{' '}
            <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">
              TMDB
            </a>{' '}
            &amp;{' '}
            <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">
              JustWatch
            </a>
            . Ratings aggregated via{' '}
            <a href="https://mdblist.com/" target="_blank" rel="noopener noreferrer">
              MDBList
            </a>
            . Preferences saved locally on this device.
          </div>
          {catalog && (
            <span className="footer-badge">
              {catalog.source === 'starter' ? 'Starter Catalog' : 'Live Sync'} ·{' '}
              {catalog.titles.length} US titles
              {formattedUpdatedDate ? ` · ${formattedUpdatedDate}` : ''}
            </span>
          )}
        </div>
      </footer>

      {/* First-visit onboarding OR My Services modal */}
      {Boolean(catalog) && (needsOnboarding || serviceModalOpen) && (
        <ServicePickerModal
          isOnboarding={needsOnboarding}
          initialServices={needsOnboarding ? [] : selectedServices}
          titles={catalog?.titles ?? []}
          onSave={handleSaveServices}
          onClose={needsOnboarding ? undefined : () => setServiceModalOpen(false)}
        />
      )}

      {/* Detail Modal */}
      <TitleDetailModal
        title={activeDetail}
        rank={activeDetail ? (rankById.get(activeDetail.id) ?? null) : null}
        activeServices={activeServiceSet}
        isWatched={activeDetail ? watchedSet.has(activeDetail.id) : false}
        isWatchlisted={activeDetail ? watchlistSet.has(activeDetail.id) : false}
        onClose={() => setActiveDetail(null)}
        onToggleWatched={handleToggleWatched}
        onToggleWatchlist={handleToggleWatchlist}
      />

      {/* Pick For Me Modal */}
      <PickForMeModal
        pick={randomPick}
        pickRank={randomPick ? (rankById.get(randomPick.id) ?? null) : null}
        activeSort={sortBy}
        activeServices={activeServiceSet}
        isWatchlisted={randomPick ? watchlistSet.has(randomPick.id) : false}
        canReroll={filtered.items.length > 1}
        onClose={() => setRandomPick(null)}
        onReroll={handleRerollPick}
        onViewDetails={(title) => {
          setRandomPick(null);
          setActiveDetail(title);
        }}
        onMarkWatchedAndReroll={handleMarkWatchedAndReroll}
        onToggleWatchlist={handleToggleWatchlist}
      />
    </div>
  );
}

export default App;
