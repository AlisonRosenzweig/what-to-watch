import { Bookmark, CheckCircle2, Compass, SlidersHorizontal } from 'lucide-react';
import { SERVICE_MAP } from '../data/constants';
import type { ServiceId, ViewTab } from '../types/catalog';

interface HeaderProps {
  activeTab: ViewTab;
  selectedServices: ServiceId[];
  watchlistCount: number;
  watchedCount: number;
  onTabChange: (tab: ViewTab) => void;
  onOpenServices: () => void;
}

export function Header({
  activeTab,
  selectedServices,
  watchlistCount,
  watchedCount,
  onTabChange,
  onOpenServices,
}: HeaderProps) {
  const renderTabs = (idPrefix: string) => (
    <div className="header-nav" role="tablist" aria-label="Main views">
      <button
        type="button"
        role="tab"
        id={`${idPrefix}-tab-discover`}
        className="nav-tab"
        aria-selected={activeTab === 'discover'}
        onClick={() => onTabChange('discover')}
      >
        <Compass size={15} />
        <span>Discover</span>
      </button>

      <button
        type="button"
        role="tab"
        id={`${idPrefix}-tab-watchlist`}
        className="nav-tab"
        aria-selected={activeTab === 'watchlist'}
        onClick={() => onTabChange('watchlist')}
      >
        <Bookmark size={15} />
        <span>Watchlist</span>
        {watchlistCount > 0 && <span className="nav-count">{watchlistCount}</span>}
      </button>

      <button
        type="button"
        role="tab"
        id={`${idPrefix}-tab-watched`}
        className="nav-tab"
        aria-selected={activeTab === 'watched'}
        onClick={() => onTabChange('watched')}
      >
        <CheckCircle2 size={15} />
        <span>Watched</span>
        {watchedCount > 0 && <span className="nav-count">{watchedCount}</span>}
      </button>
    </div>
  );

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand-lockup">
          <img
            src={`${import.meta.env.BASE_URL}icon.svg`}
            alt=""
            className="brand-mark"
            aria-hidden="true"
          />
          <div className="brand-text">
            <h1 className="brand-title">What to Watch</h1>
            <span className="brand-subtitle">US Streaming · Ranked by Rotten Tomatoes</span>
          </div>
        </div>

        <nav className="header-nav is-desktop" aria-label="Primary navigation">
          <button
            type="button"
            role="tab"
            id="desktop-tab-discover"
            className="nav-tab"
            aria-selected={activeTab === 'discover'}
            onClick={() => onTabChange('discover')}
          >
            <Compass size={15} />
            <span>Discover</span>
          </button>

          <button
            type="button"
            role="tab"
            id="desktop-tab-watchlist"
            className="nav-tab"
            aria-selected={activeTab === 'watchlist'}
            onClick={() => onTabChange('watchlist')}
          >
            <Bookmark size={15} />
            <span>Watchlist</span>
            {watchlistCount > 0 && <span className="nav-count">{watchlistCount}</span>}
          </button>

          <button
            type="button"
            role="tab"
            id="desktop-tab-watched"
            className="nav-tab"
            aria-selected={activeTab === 'watched'}
            onClick={() => onTabChange('watched')}
          >
            <CheckCircle2 size={15} />
            <span>Watched</span>
            {watchedCount > 0 && <span className="nav-count">{watchedCount}</span>}
          </button>
        </nav>

        <button
          type="button"
          id="open-services-btn"
          className="services-trigger-btn"
          onClick={onOpenServices}
          aria-label={`Edit your streaming services (${selectedServices.length} selected)`}
        >
          {selectedServices.length > 0 && (
            <span className="services-dot-strip" aria-hidden="true">
              {selectedServices.slice(0, 5).map((id) => (
                <span
                  key={id}
                  className="service-mini-dot"
                  style={{ backgroundColor: SERVICE_MAP[id].accent }}
                />
              ))}
            </span>
          )}
          <SlidersHorizontal size={14} />
          <span>My Services ({selectedServices.length})</span>
        </button>
      </div>

      <div className="mobile-nav-bar">{renderTabs('mobile')}</div>
    </header>
  );
}
