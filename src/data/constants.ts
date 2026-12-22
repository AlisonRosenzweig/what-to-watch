import type { GenreId, ServiceId } from '../types/catalog';

export interface ServiceMeta {
  id: ServiceId;
  name: string;
  shortName: string;
  badgeBg: string;
  badgeText: string;
  accent: string;
  tmdbProviderIds: number[];
  homeUrl: string;
}

export interface GenreMeta {
  id: GenreId;
  label: string;
  posterPalette: {
    bgTop: string;
    bgBottom: string;
    accent: string;
  };
}

export const STREAMING_SERVICES: ServiceMeta[] = [
  {
    id: 'netflix',
    name: 'Netflix',
    shortName: 'Netflix',
    badgeBg: 'rgba(229, 9, 20, 0.16)',
    badgeText: '#ff6b72',
    accent: '#e50914',
    tmdbProviderIds: [8],
    homeUrl: 'https://www.netflix.com',
  },
  {
    id: 'prime',
    name: 'Prime Video',
    shortName: 'Prime',
    badgeBg: 'rgba(0, 168, 225, 0.16)',
    badgeText: '#4dc9f6',
    accent: '#00a8e1',
    tmdbProviderIds: [9, 119],
    homeUrl: 'https://www.amazon.com/gp/video/storefront',
  },
  {
    id: 'max',
    name: 'Max',
    shortName: 'Max',
    badgeBg: 'rgba(46, 116, 255, 0.18)',
    badgeText: '#7ba7ff',
    accent: '#2e74ff',
    tmdbProviderIds: [1899, 384],
    homeUrl: 'https://www.max.com',
  },
  {
    id: 'disney',
    name: 'Disney+',
    shortName: 'Disney+',
    badgeBg: 'rgba(17, 157, 164, 0.18)',
    badgeText: '#5cd6dc',
    accent: '#119da4',
    tmdbProviderIds: [337],
    homeUrl: 'https://www.disneyplus.com',
  },
  {
    id: 'hulu',
    name: 'Hulu',
    shortName: 'Hulu',
    badgeBg: 'rgba(28, 231, 131, 0.14)',
    badgeText: '#4ceea0',
    accent: '#1ce783',
    tmdbProviderIds: [15],
    homeUrl: 'https://www.hulu.com',
  },
  {
    id: 'apple',
    name: 'Apple TV+',
    shortName: 'Apple TV+',
    badgeBg: 'rgba(245, 242, 235, 0.13)',
    badgeText: '#ebe7de',
    accent: '#d8d4cc',
    tmdbProviderIds: [350],
    homeUrl: 'https://tv.apple.com',
  },
  {
    id: 'peacock',
    name: 'Peacock',
    shortName: 'Peacock',
    badgeBg: 'rgba(240, 180, 41, 0.16)',
    badgeText: '#f5c85c',
    accent: '#f0b429',
    tmdbProviderIds: [386, 387],
    homeUrl: 'https://www.peacocktv.com',
  },
  {
    id: 'paramount',
    name: 'Paramount+',
    shortName: 'Paramount+',
    badgeBg: 'rgba(56, 139, 253, 0.16)',
    badgeText: '#7bb5ff',
    accent: '#0064ff',
    tmdbProviderIds: [531, 2303],
    homeUrl: 'https://www.paramountplus.com',
  },
];

export const ALL_SERVICE_IDS: ServiceId[] = STREAMING_SERVICES.map((s) => s.id);

export const SERVICE_MAP: Record<ServiceId, ServiceMeta> = Object.fromEntries(
  STREAMING_SERVICES.map((s) => [s.id, s])
) as Record<ServiceId, ServiceMeta>;

export const GENRES: GenreMeta[] = [
  { id: 'action', label: 'Action', posterPalette: { bgTop: '#331715', bgBottom: '#140c0b', accent: '#e05a47' } },
  { id: 'adventure', label: 'Adventure', posterPalette: { bgTop: '#2d2113', bgBottom: '#12100b', accent: '#d99b43' } },
  { id: 'animation', label: 'Animation', posterPalette: { bgTop: '#162c2b', bgBottom: '#0b1414', accent: '#48b8a8' } },
  { id: 'comedy', label: 'Comedy', posterPalette: { bgTop: '#302512', bgBottom: '#14110a', accent: '#eab338' } },
  { id: 'crime', label: 'Crime', posterPalette: { bgTop: '#251a18', bgBottom: '#110d0c', accent: '#c96858' } },
  { id: 'documentary', label: 'Documentary', posterPalette: { bgTop: '#1a2623', bgBottom: '#0d1211', accent: '#75a898' } },
  { id: 'drama', label: 'Drama', posterPalette: { bgTop: '#261c1a', bgBottom: '#120e0d', accent: '#c9886b' } },
  { id: 'family', label: 'Family', posterPalette: { bgTop: '#172924', bgBottom: '#0c1412', accent: '#5db890' } },
  { id: 'fantasy', label: 'Fantasy', posterPalette: { bgTop: '#19242e', bgBottom: '#0c1116', accent: '#629cc9' } },
  { id: 'history', label: 'History', posterPalette: { bgTop: '#2a2219', bgBottom: '#13100c', accent: '#bfa074' } },
  { id: 'horror', label: 'Horror', posterPalette: { bgTop: '#2a1314', bgBottom: '#0e0808', accent: '#c43e3e' } },
  { id: 'mystery', label: 'Mystery', posterPalette: { bgTop: '#182128', bgBottom: '#0b0f13', accent: '#7294ad' } },
  { id: 'romance', label: 'Romance', posterPalette: { bgTop: '#2e1a1e', bgBottom: '#140c0e', accent: '#d97589' } },
  { id: 'sci-fi', label: 'Sci-Fi', posterPalette: { bgTop: '#13252c', bgBottom: '#091114', accent: '#4ca6c4' } },
  { id: 'thriller', label: 'Thriller', posterPalette: { bgTop: '#221c19', bgBottom: '#0f0d0c', accent: '#b87654' } },
  { id: 'war', label: 'War', posterPalette: { bgTop: '#24231b', bgBottom: '#10100c', accent: '#9e976e' } },
];

export const GENRE_MAP: Record<GenreId, GenreMeta> = Object.fromEntries(
  GENRES.map((g) => [g.id, g])
) as Record<GenreId, GenreMeta>;
