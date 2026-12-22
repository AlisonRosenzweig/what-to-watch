import { Bookmark, Check, EyeOff } from 'lucide-react';
import { SERVICE_MAP } from '../data/constants';
import type { CatalogTitle, ServiceId, SortMetric } from '../types/catalog';
import { formatMetaDuration, formatYearSpan } from '../utils/catalogEngine';
import { PosterArt } from './PosterArt';
import { ScorePair } from './ScoreBadge';

interface TitleCardProps {
  title: CatalogTitle;
  rank: number;
  activeSort: SortMetric;
  activeServices: Set<ServiceId>;
  isWatched: boolean;
  isWatchlisted: boolean;
  onSelect: (title: CatalogTitle) => void;
  onToggleWatched: (id: string) => void;
  onToggleWatchlist: (id: string) => void;
}

export function TitleCard({
  title,
  rank,
  activeSort,
  activeServices,
  isWatched,
  isWatchlisted,
  onSelect,
  onToggleWatched,
  onToggleWatchlist,
}: TitleCardProps) {
  // Show user's subscribed services first
  const orderedServices = [...title.services].sort((a, b) => {
    const aActive = activeServices.has(a) ? 0 : 1;
    const bActive = activeServices.has(b) ? 0 : 1;
    return aActive - bActive;
  });

  return (
    <article
      id={`title-card-${title.id}`}
      className="title-card"
      tabIndex={0}
      role="button"
      aria-label={`#${rank} ${title.title} (${formatYearSpan(title)}) — view details`}
      onClick={() => onSelect(title)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(title);
        }
      }}
    >
      <div className="card-poster-wrap">
        <span className={`rank-tag${rank <= 3 ? ' is-top-three' : ''}`}>#{rank}</span>
        <PosterArt title={title} size="card" />
      </div>

      <div className="card-body">
        <div className="card-head">
          <div className="card-title-row">
            <h3 className="card-title">{title.title}</h3>
          </div>
          <div className="card-submeta">
            <span className="type-tag">{title.type === 'movie' ? 'Movie' : 'Series'}</span>
            <span>{formatYearSpan(title)}</span>
            <span>·</span>
            <span>{formatMetaDuration(title)}</span>
          </div>
        </div>

        <ScorePair
          criticScore={title.criticScore}
          audienceScore={title.audienceScore}
          activeSort={activeSort}
        />

        <div className="card-footer">
          <div className="service-badges">
            {orderedServices.map((svcId) => {
              const svc = SERVICE_MAP[svcId];
              const isSubscribed = activeServices.has(svcId);
              return (
                <span
                  key={svcId}
                  className={`service-chip${!isSubscribed ? ' is-inactive' : ''}`}
                  style={{
                    backgroundColor: svc.badgeBg,
                    color: svc.badgeText,
                  }}
                  title={isSubscribed ? `Included on your ${svc.name}` : `On ${svc.name}`}
                >
                  {svc.shortName}
                </span>
              );
            })}
          </div>

          <div className="card-actions">
            <button
              type="button"
              id={`watchlist-btn-${title.id}`}
              className={`icon-action-btn${isWatchlisted ? ' is-active-watchlist' : ''}`}
              aria-label={isWatchlisted ? `Remove ${title.title} from Watchlist` : `Save ${title.title} to Watchlist`}
              title={isWatchlisted ? 'Saved in Watchlist' : 'Save to Watchlist'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleWatchlist(title.id);
              }}
            >
              <Bookmark size={16} fill={isWatchlisted ? 'currentColor' : 'none'} />
            </button>

            <button
              type="button"
              id={`watched-btn-${title.id}`}
              className={`icon-action-btn${isWatched ? ' is-active-watched' : ''}`}
              aria-label={isWatched ? `Mark ${title.title} as unwatched` : `Mark ${title.title} as already watched`}
              title={isWatched ? 'Marked as watched (click to undo)' : 'Already watched (hide from Discover)'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleWatched(title.id);
              }}
            >
              {isWatched ? <Check size={16} /> : <EyeOff size={16} />}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
