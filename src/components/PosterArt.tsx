import { useState } from 'react';
import { GENRE_MAP } from '../data/constants';
import type { CatalogTitle } from '../types/catalog';

interface PosterArtProps {
  title: CatalogTitle;
  size?: 'card' | 'large';
}

export function PosterArt({ title, size = 'card' }: PosterArtProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const posterUrl =
    title.posterPath && !imgFailed
      ? `https://image.tmdb.org/t/p/${size === 'large' ? 'w500' : 'w342'}${title.posterPath}`
      : null;

  if (posterUrl) {
    return (
      <img
        src={posterUrl}
        alt={`${title.title} poster`}
        className="poster-img"
        loading="lazy"
        onError={() => setImgFailed(true)}
      />
    );
  }

  const primaryGenre = title.genres[0];
  const palette = (primaryGenre && GENRE_MAP[primaryGenre]?.posterPalette) || {
    bgTop: '#26201c',
    bgBottom: '#111010',
    accent: '#d96b52',
  };

  return (
    <div
      className={`poster-editorial${size === 'large' ? ' is-large' : ''}`}
      style={{
        background: `linear-gradient(160deg, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
      }}
      aria-hidden="true"
    >
      <span className="poster-editorial-accent" style={{ backgroundColor: palette.accent }} />
      <div className="poster-editorial-content">
        <span className="poster-editorial-title">{title.title}</span>
        <span className="poster-editorial-year">
          {title.year} · {title.type === 'movie' ? 'FILM' : 'SERIES'}
        </span>
      </div>
    </div>
  );
}
