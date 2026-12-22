import { useEffect } from 'react';
import { Bookmark, EyeOff, RefreshCw, X } from 'lucide-react';
import { GENRE_MAP, SERVICE_MAP } from '../data/constants';
import type { CatalogTitle, ServiceId, SortMetric } from '../types/catalog';
import { formatMetaDuration, formatYearSpan } from '../utils/catalogEngine';
import { PosterArt } from './PosterArt';
import { ScorePair } from './ScoreBadge';

interface PickForMeModalProps {
  pick: CatalogTitle | null;
  pickRank: number | null;
  activeSort: SortMetric;
  activeServices: Set<ServiceId>;
  isWatchlisted: boolean;
  canReroll: boolean;
  onClose: () => void;
  onReroll: () => void;
  onViewDetails: (title: CatalogTitle) => void;
  onMarkWatchedAndReroll: (id: string) => void;
  onToggleWatchlist: (id: string) => void;
}

export function PickForMeModal({
  pick,
  pickRank,
  activeSort,
  activeServices,
  isWatchlisted,
  canReroll,
  onClose,
  onReroll,
  onViewDetails,
  onMarkWatchedAndReroll,
  onToggleWatchlist,
}: PickForMeModalProps) {
  useEffect(() => {
    if (!pick) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [pick, onClose]);

  if (!pick) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pick-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel is-narrow">
        <div className="modal-header">
          <div>
            <div className="pick-banner">
              Tonight&apos;s Pick · {pickRank ? `#${pickRank} Match` : 'Top Pick'}
            </div>
            <h2 id="pick-modal-title" className="modal-title">
              {pick.title}
            </h2>
          </div>
          <button
            type="button"
            id="close-pick-modal-btn"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close Tonight's Pick"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-hero">
            <div className="detail-poster-wrap">
              <PosterArt title={pick} size="large" />
            </div>

            <div className="detail-info">
              <div className="detail-meta-line">
                <span className="type-tag">{pick.type === 'movie' ? 'Movie' : 'Series'}</span>
                <span>{formatYearSpan(pick)}</span>
                <span>·</span>
                <span>{formatMetaDuration(pick)}</span>
              </div>

              <ScorePair
                criticScore={pick.criticScore}
                audienceScore={pick.audienceScore}
                activeSort={activeSort}
              />

              <div className="detail-genres">
                {pick.genres.map((g) => (
                  <span key={g} className="detail-genre-chip">
                    {GENRE_MAP[g]?.label ?? g}
                  </span>
                ))}
              </div>

              <div className="service-badges">
                {pick.services.map((svcId) => {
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
                    >
                      {svc.shortName}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="detail-overview">{pick.overview}</p>

          <div className="detail-actions-row">
            <button
              type="button"
              id="pick-view-details-btn"
              className="btn-primary"
              onClick={() => onViewDetails(pick)}
            >
              View Details & Links
            </button>

            <button
              type="button"
              id="pick-reroll-btn"
              className="btn-secondary"
              disabled={!canReroll}
              onClick={onReroll}
            >
              <RefreshCw size={15} />
              Roll Again
            </button>

            <button
              type="button"
              id="pick-watchlist-btn"
              className="btn-secondary"
              onClick={() => onToggleWatchlist(pick.id)}
            >
              <Bookmark size={15} fill={isWatchlisted ? 'currentColor' : 'none'} />
              {isWatchlisted ? 'Saved' : 'Save'}
            </button>

            <button
              type="button"
              id="pick-seen-it-btn"
              className="btn-secondary"
              onClick={() => onMarkWatchedAndReroll(pick.id)}
            >
              <EyeOff size={15} />
              Seen it — Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
