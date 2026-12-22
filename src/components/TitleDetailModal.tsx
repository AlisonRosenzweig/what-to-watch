import { useEffect } from 'react';
import { Bookmark, Check, ExternalLink, EyeOff, Film, Tv, X } from 'lucide-react';
import { GENRE_MAP, SERVICE_MAP } from '../data/constants';
import type { CatalogTitle, ServiceId } from '../types/catalog';
import { buildExternalLinks, formatMetaDuration, formatYearSpan } from '../utils/catalogEngine';
import { PosterArt } from './PosterArt';
import { ScoreIcon } from './ScoreBadge';

interface TitleDetailModalProps {
  title: CatalogTitle | null;
  rank: number | null;
  activeServices: Set<ServiceId>;
  isWatched: boolean;
  isWatchlisted: boolean;
  onClose: () => void;
  onToggleWatched: (id: string) => void;
  onToggleWatchlist: (id: string) => void;
}

export function TitleDetailModal({
  title,
  rank,
  activeServices,
  isWatched,
  isWatchlisted,
  onClose,
  onToggleWatched,
  onToggleWatchlist,
}: TitleDetailModalProps) {
  useEffect(() => {
    if (!title) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [title, onClose]);

  if (!title) return null;

  const links = buildExternalLinks(title);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            {rank !== null && (
              <div className="pick-banner">Ranked #{rank} in your current view</div>
            )}
            <h2 id="detail-modal-title" className="modal-title">
              {title.title}
            </h2>
          </div>
          <button
            type="button"
            id="close-detail-modal-btn"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close title details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-hero">
            <div className="detail-poster-wrap">
              <PosterArt title={title} size="large" />
            </div>

            <div className="detail-info">
              <div className="detail-meta-line">
                <span className="type-tag">
                  {title.type === 'movie' ? (
                    <>
                      <Film size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      Movie
                    </>
                  ) : (
                    <>
                      <Tv size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      Series
                    </>
                  )}
                </span>
                <span>{formatYearSpan(title)}</span>
                <span>·</span>
                <span>{formatMetaDuration(title)}</span>
                {title.imdbScore != null && (
                  <>
                    <span>·</span>
                    <span>IMDb {title.imdbScore.toFixed(1)}</span>
                  </>
                )}
              </div>

              <div className="detail-scores-grid">
                <div className="detail-score-box">
                  <span className="detail-score-caption">Tomatometer · Critics</span>
                  <span
                    className="detail-score-value"
                    style={{
                      color:
                        title.criticScore === null
                          ? 'var(--text-muted)'
                          : title.criticScore >= 60
                            ? '#ff7c70'
                            : '#8fd474',
                    }}
                  >
                    <ScoreIcon kind="critic" score={title.criticScore} size={18} />
                    {title.criticScore !== null ? `${title.criticScore}%` : 'N/A'}
                  </span>
                </div>

                <div className="detail-score-box">
                  <span className="detail-score-caption">Popcornmeter · Audience</span>
                  <span
                    className="detail-score-value"
                    style={{
                      color:
                        title.audienceScore === null
                          ? 'var(--text-muted)'
                          : title.audienceScore >= 60
                            ? '#f6c963'
                            : '#a6afb9',
                    }}
                  >
                    <ScoreIcon kind="audience" score={title.audienceScore} size={18} />
                    {title.audienceScore !== null ? `${title.audienceScore}%` : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="detail-genres">
                {title.genres.map((genreId) => (
                  <span key={genreId} className="detail-genre-chip">
                    {GENRE_MAP[genreId]?.label ?? genreId}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <p className="detail-overview">{title.overview}</p>

          <div className="detail-section-label">Available to stream (US)</div>
          <div className="detail-services-list">
            {title.services.map((svcId) => {
              const svc = SERVICE_MAP[svcId];
              const isSubscribed = activeServices.has(svcId);
              return (
                <a
                  key={svcId}
                  href={svc.homeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="detail-service-pill"
                  style={{
                    backgroundColor: svc.badgeBg,
                    color: svc.badgeText,
                    opacity: isSubscribed ? 1 : 0.55,
                  }}
                >
                  <span
                    className="service-swatch"
                    style={{ backgroundColor: svc.accent, width: 8, height: 8 }}
                  />
                  {svc.name}
                  {isSubscribed && <Check size={13} />}
                </a>
              );
            })}
          </div>

          <div className="detail-actions-row">
            <button
              type="button"
              id="detail-watchlist-toggle-btn"
              className={isWatchlisted ? 'btn-primary' : 'btn-secondary'}
              onClick={() => onToggleWatchlist(title.id)}
            >
              <Bookmark size={16} fill={isWatchlisted ? 'currentColor' : 'none'} />
              {isWatchlisted ? 'Saved in Watchlist' : 'Save to Watchlist'}
            </button>

            <button
              type="button"
              id="detail-watched-toggle-btn"
              className="btn-secondary"
              onClick={() => onToggleWatched(title.id)}
            >
              {isWatched ? <Check size={16} /> : <EyeOff size={16} />}
              {isWatched ? 'Marked as Watched' : 'Mark as Watched'}
            </button>
          </div>

          <div className="detail-links-row">
            <a
              id="detail-rt-link"
              href={links.rottenTomatoes}
              target="_blank"
              rel="noopener noreferrer"
              className="external-link-btn"
            >
              Rotten Tomatoes
              <ExternalLink size={13} />
            </a>
            <a
              id="detail-watch-link"
              href={links.tmdbWatch}
              target="_blank"
              rel="noopener noreferrer"
              className="external-link-btn"
            >
              Where to Watch (TMDB / JustWatch)
              <ExternalLink size={13} />
            </a>
            <a
              id="detail-trailer-link"
              href={links.youtubeTrailer}
              target="_blank"
              rel="noopener noreferrer"
              className="external-link-btn"
            >
              Watch Trailer
              <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
