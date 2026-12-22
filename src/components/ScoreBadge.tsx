import type { SortMetric } from '../types/catalog';

interface ScoreIconProps {
  kind: 'critic' | 'audience';
  score: number | null;
  size?: number;
}

export function ScoreIcon({ kind, score, size = 14 }: ScoreIconProps) {
  const isFresh = score !== null && score >= 60;

  if (kind === 'critic') {
    if (score === null) {
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" opacity="0.6" />
          <path d="M10 4.5c-.6-1.5-2-2.2-3.2-1.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    }
    if (isFresh) {
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="11.5" r="6.8" fill="#e63b2e" />
          <path
            d="M10 4.8c-.6-1.8-2.2-2.5-3.4-2 1 1.1 1.6 2.1 1.8 3-1-.4-2.3-.2-3.1.6 1.3.3 2.4.2 3.3 0 .4.7 1 .9 1.4.9s1-.2 1.4-.9c.9.2 2 .3 3.3 0-.8-.8-2.1-1-3.1-.6.2-.9.8-1.9 1.8-3-1.2-.5-2.8.2-3.4 2z"
            fill="#52b765"
          />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M10 3l1.7 3.7 4-1.3-1.6 3.7 3.4 2.4-4 1.1.4 4.1-3.9-2-3.9 2 .4-4.1-4-1.1 3.4-2.4-1.6-3.7 4 1.3L10 3z"
          fill="#6dad52"
        />
      </svg>
    );
  }

  // Audience (Popcornmeter)
  if (score === null) {
    return (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="4.5" y="8" width="11" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.6" opacity="0.6" />
        <path d="M6.5 8c0-1.6 1.2-2.6 2.5-2.2.5-.8 1.6-.8 2.1 0 1.3-.4 2.4.6 2.4 2.2" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      </svg>
    );
  }

  if (isFresh) {
    return (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="7.2" cy="6.4" r="2.3" fill="#f7d572" />
        <circle cx="10.2" cy="5.4" r="2.5" fill="#f0b635" />
        <circle cx="13" cy="6.6" r="2.2" fill="#f7d572" />
        <path d="M4.6 8.2h10.8l-1.2 9a1.2 1.2 0 0 1-1.2 1H7a1.2 1.2 0 0 1-1.2-1l-1.2-9z" fill="#e63b2e" />
        <path d="M8.1 8.2l.4 10M11.9 8.2l-.4 10" stroke="#f5f2eb" strokeWidth="1.4" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5 9.5l9.5-3.2 1.8 7.8a1.2 1.2 0 0 1-.8 1.4l-6.6 2.2a1.2 1.2 0 0 1-1.5-.8L5 9.5z" fill="#8b949e" />
      <circle cx="4.5" cy="14.5" r="1.4" fill="#a6afb9" />
      <circle cx="6.8" cy="16.4" r="1.1" fill="#a6afb9" />
    </svg>
  );
}

interface ScorePairProps {
  criticScore: number | null;
  audienceScore: number | null;
  activeSort: SortMetric;
}

export function ScorePair({ criticScore, audienceScore, activeSort }: ScorePairProps) {
  const criticClass =
    criticScore === null
      ? 'score-missing'
      : criticScore >= 60
        ? 'critic-fresh'
        : 'critic-rotten';

  const audienceClass =
    audienceScore === null
      ? 'score-missing'
      : audienceScore >= 60
        ? 'audience-fresh'
        : 'audience-spilled';

  return (
    <div className="scores-row" aria-label="Rotten Tomatoes scores">
      <span
        className={`score-pill ${criticClass} ${activeSort === 'critic' ? 'is-primary' : 'is-secondary'}`}
        title="Rotten Tomatoes Tomatometer (Critics)"
      >
        <ScoreIcon kind="critic" score={criticScore} size={14} />
        <span>{criticScore !== null ? `${criticScore}%` : 'N/A'}</span>
        <span className="score-label-tiny">Critics</span>
      </span>

      <span
        className={`score-pill ${audienceClass} ${activeSort === 'audience' ? 'is-primary' : 'is-secondary'}`}
        title="Rotten Tomatoes Popcornmeter (Audience)"
      >
        <ScoreIcon kind="audience" score={audienceScore} size={14} />
        <span>{audienceScore !== null ? `${audienceScore}%` : 'N/A'}</span>
        <span className="score-label-tiny">Audience</span>
      </span>
    </div>
  );
}
