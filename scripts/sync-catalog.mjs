#!/usr/bin/env node
/**
 * Syncs a US streaming catalog from TMDB (powered by JustWatch) and enriches
 * Rotten Tomatoes Critic (Tomatometer) & Audience (Popcornmeter) scores via
 * MDBList's batch API (up to 200 IDs per request).
 *
 * Usage:
 *   TMDB_API_KEY=... MDBLIST_API_KEY=... node scripts/sync-catalog.mjs
 *   node scripts/sync-catalog.mjs --full   # Force refresh all ratings
 *
 * Also reads .env in project root if present.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'public', 'catalog.json');
const ENV_PATH = path.join(ROOT_DIR, '.env');

const SERVICES = [
  { id: 'netflix', tmdbProviderIds: [8] },
  { id: 'prime', tmdbProviderIds: [9, 119] },
  { id: 'max', tmdbProviderIds: [1899, 384] },
  { id: 'disney', tmdbProviderIds: [337] },
  { id: 'hulu', tmdbProviderIds: [15] },
  { id: 'apple', tmdbProviderIds: [350] },
  { id: 'peacock', tmdbProviderIds: [386, 387] },
  { id: 'paramount', tmdbProviderIds: [531, 2303] },
];

const MOVIE_GENRE_MAP = {
  28: ['action'],
  12: ['adventure'],
  16: ['animation'],
  35: ['comedy'],
  80: ['crime'],
  99: ['documentary'],
  18: ['drama'],
  10751: ['family'],
  14: ['fantasy'],
  36: ['history'],
  27: ['horror'],
  9648: ['mystery'],
  10749: ['romance'],
  878: ['sci-fi'],
  53: ['thriller'],
  10752: ['war'],
};

const TV_GENRE_MAP = {
  10759: ['action', 'adventure'],
  16: ['animation'],
  35: ['comedy'],
  80: ['crime'],
  99: ['documentary'],
  18: ['drama'],
  10751: ['family'],
  10765: ['sci-fi', 'fantasy'],
  9648: ['mystery'],
  10768: ['war', 'history'],
};

async function loadDotEnv() {
  try {
    const content = await fs.readFile(ENV_PATH, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // No .env file — rely on environment variables
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function mapGenres(genreIds, type) {
  const table = type === 'movie' ? MOVIE_GENRE_MAP : TV_GENRE_MAP;
  const out = new Set();
  for (const gid of genreIds || []) {
    const mapped = table[gid];
    if (mapped) {
      for (const g of mapped) out.add(g);
    }
  }
  return Array.from(out);
}

async function fetchJsonWithRetry(url, options = {}, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const res = await fetch(url, options);
    if (res.status === 429) {
      const retryAfter = Number(res.headers.get('retry-after') || 2);
      const waitMs = Math.min(Math.max(retryAfter, 1) * 1000, 15000);
      console.warn(`Rate limited (429) on ${url.split('?')[0]}, waiting ${waitMs}ms...`);
      await sleep(waitMs);
      continue;
    }
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      if (attempt === retries) {
        throw new Error(`HTTP ${res.status} for ${url.split('?')[0]}: ${body.slice(0, 200)}`);
      }
      await sleep(600 * attempt);
      continue;
    }
    return { data: await res.json(), headers: res.headers };
  }
  throw new Error(`Exhausted retries for ${url.split('?')[0]}`);
}

async function fetchTmdbDiscover({ type, providerIds, sortBy, minVotes, pages, tmdbKey, tmdbToken }) {
  const endpoint = type === 'movie' ? 'discover/movie' : 'discover/tv';
  const collected = [];

  for (let page = 1; page <= pages; page++) {
    const params = new URLSearchParams({
      language: 'en-US',
      watch_region: 'US',
      with_watch_monetization_types: 'flatrate',
      with_watch_providers: providerIds.join('|'),
      sort_by: sortBy,
      include_adult: 'false',
      'vote_count.gte': String(minVotes),
      page: String(page),
    });

    const headers = { Accept: 'application/json' };
    if (tmdbToken) {
      headers.Authorization = `Bearer ${tmdbToken}`;
    } else {
      params.set('api_key', tmdbKey);
    }

    const url = `https://api.themoviedb.org/3/${endpoint}?${params.toString()}`;
    const { data } = await fetchJsonWithRetry(url, { headers });
    const results = Array.isArray(data.results) ? data.results : [];
    collected.push(...results);

    if (page >= (data.total_pages || 1)) break;
    await sleep(60);
  }

  return collected;
}

function parseMdblistItem(entry) {
  if (!entry || typeof entry !== 'object') return null;

  const tmdbId = Number(entry?.ids?.tmdb ?? entry?.tmdb_id ?? entry?.tmdbid);
  if (!Number.isFinite(tmdbId)) return null;

  const ratings = Array.isArray(entry.ratings) ? entry.ratings : [];
  const findRating = (sources) => {
    for (const r of ratings) {
      const src = String(r?.source || '').toLowerCase();
      if (sources.includes(src) && typeof r?.value === 'number' && Number.isFinite(r.value)) {
        return r.value;
      }
    }
    return null;
  };

  const criticScore = findRating(['tomatoes', 'rotten_tomatoes', 'rt']);
  const audienceScore = findRating(['popcorn', 'tomatoesaudience', 'rt_audience']);
  const imdbScore = findRating(['imdb']);

  const certifiedFresh = Boolean(
    entry?.certified ||
      (criticScore !== null && criticScore >= 75 && ratings.some((r) => String(r?.source).toLowerCase() === 'tomatoes' && (r?.votes ?? 0) >= 40))
  );

  const seasonsCount =
    typeof entry?.seasons === 'number'
      ? entry.seasons
      : Array.isArray(entry?.seasons)
        ? entry.seasons.filter((s) => (s?.season_number ?? 1) > 0).length
        : null;

  let latestYear = null;
  const parseYear = (val) => {
    if (typeof val !== 'string' || val.length < 4) return null;
    const y = Number(val.slice(0, 4));
    return Number.isFinite(y) && y >= 1900 && y <= 2100 ? y : null;
  };
  const lastAirYear = parseYear(entry?.last_air_date);
  if (lastAirYear) latestYear = lastAirYear;
  if (Array.isArray(entry?.seasons)) {
    for (const season of entry.seasons) {
      if ((season?.season_number ?? 1) <= 0) continue;
      const y = parseYear(season?.air_date);
      if (y && (!latestYear || y > latestYear)) {
        latestYear = y;
      }
    }
  }

  return {
    tmdbId,
    imdbId: entry?.ids?.imdb || entry?.imdbid || null,
    criticScore: criticScore !== null ? Math.round(criticScore) : null,
    audienceScore: audienceScore !== null ? Math.round(audienceScore) : null,
    certifiedFresh,
    imdbScore: imdbScore !== null ? Number(imdbScore.toFixed(1)) : null,
    runtimeMinutes: typeof entry?.runtime === 'number' && entry.runtime > 0 ? entry.runtime : null,
    seasons: seasonsCount && seasonsCount > 0 ? seasonsCount : null,
    latestYear,
  };
}

async function enrichWithMdblist(items, mediaType, mdblistKey) {
  const mdbType = mediaType === 'movie' ? 'movie' : 'show';
  const enrichedMap = new Map();
  const BATCH_SIZE = 200;

  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const chunk = items.slice(i, i + BATCH_SIZE);
    const ids = chunk.map((item) => String(item.tmdbId));
    const url = `https://api.mdblist.com/tmdb/${mdbType}?apikey=${encodeURIComponent(mdblistKey)}`;

    const { data, headers } = await fetchJsonWithRetry(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ ids }),
    });

    const remaining = headers.get('x-ratelimit-remaining');
    const limit = headers.get('x-ratelimit-limit');
    if (remaining !== null) {
      console.log(`  MDBList batch (${mdbType} ${i + 1}-${i + chunk.length}): quota remaining ${remaining}/${limit ?? '?'}`);
    }

    const records = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
    for (const raw of records) {
      const parsed = parseMdblistItem(raw);
      if (parsed) {
        enrichedMap.set(parsed.tmdbId, parsed);
      }
    }

    await sleep(150);
  }

  return enrichedMap;
}

async function loadExistingLiveCache() {
  try {
    const raw = await fs.readFile(OUTPUT_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed?.source !== 'live' || !Array.isArray(parsed.titles)) return new Map();
    return new Map(parsed.titles.map((t) => [t.id, t]));
  } catch {
    return new Map();
  }
}

async function main() {
  await loadDotEnv();

  let tmdbKey = (process.env.TMDB_API_KEY || '').trim();
  let tmdbToken = (process.env.TMDB_READ_ACCESS_TOKEN || '').trim();
  if (!tmdbToken && (tmdbKey.startsWith('eyJ') || tmdbKey.length > 64)) {
    tmdbToken = tmdbKey;
    tmdbKey = '';
  }
  const mdblistKey = (process.env.MDBLIST_API_KEY || '').trim();
  const forceFull = process.argv.includes('--full');

  if (!tmdbKey && !tmdbToken) {
    console.error('Missing TMDB_API_KEY (or TMDB_READ_ACCESS_TOKEN). Set it in .env or environment variables.');
    process.exit(1);
  }
  if (!mdblistKey) {
    console.error('Missing MDBLIST_API_KEY. Generate a free API key at https://mdblist.com/preferences/');
    process.exit(1);
  }

  const popularPages = Number(process.env.SYNC_POPULAR_PAGES || 3);
  const topRatedPages = Number(process.env.SYNC_TOPRATED_PAGES || 2);

  console.log(`Starting US catalog sync (${popularPages} popular + ${topRatedPages} top-rated pages per service/type)...`);

  const titleMap = new Map();

  for (const service of SERVICES) {
    for (const type of ['movie', 'series']) {
      const minVotesPop = type === 'movie' ? 80 : 40;
      const minVotesTop = type === 'movie' ? 250 : 120;

      const [popResults, topResults] = await Promise.all([
        fetchTmdbDiscover({
          type,
          providerIds: service.tmdbProviderIds,
          sortBy: 'popularity.desc',
          minVotes: minVotesPop,
          pages: popularPages,
          tmdbKey,
          tmdbToken,
        }),
        fetchTmdbDiscover({
          type,
          providerIds: service.tmdbProviderIds,
          sortBy: 'vote_average.desc',
          minVotes: minVotesTop,
          pages: topRatedPages,
          tmdbKey,
          tmdbToken,
        }),
      ]);

      for (const row of [...popResults, ...topResults]) {
        const tmdbId = Number(row.id);
        const titleText = (type === 'movie' ? row.title : row.name)?.trim();
        const dateStr = type === 'movie' ? row.release_date : row.first_air_date;
        const year = dateStr ? Number(dateStr.slice(0, 4)) : 0;
        if (!tmdbId || !titleText || !year) continue;

        const key = `${type}-${tmdbId}`;
        const existing = titleMap.get(key);
        if (existing) {
          if (!existing.services.includes(service.id)) {
            existing.services.push(service.id);
          }
          continue;
        }

        const genres = mapGenres(row.genre_ids, type);
        if (genres.length === 0) continue;

        titleMap.set(key, {
          id: key,
          tmdbId,
          imdbId: null,
          type,
          title: titleText,
          year,
          latestYear: null,
          runtimeMinutes: null,
          seasons: null,
          overview: (row.overview || '').trim() || 'Synopsis unavailable.',
          genres,
          services: [service.id],
          posterPath: row.poster_path || null,
          criticScore: null,
          audienceScore: null,
          certifiedFresh: false,
          imdbScore: null,
          tmdbScore: typeof row.vote_average === 'number' ? Number(row.vote_average.toFixed(1)) : null,
          popularity: typeof row.popularity === 'number' ? Math.round(row.popularity * 10) / 10 : 0,
          firstSeenAt: null,
        });
      }

      console.log(`  Fetched ${service.id} (${type}): ${titleMap.size} unique titles so far`);
    }
  }

  const todayIsoDate = new Date().toISOString().slice(0, 10);
  const allTitles = Array.from(titleMap.values());
  const cachedMap = await loadExistingLiveCache();

  const moviesToEnrich = [];
  const seriesToEnrich = [];

  for (const item of allTitles) {
    const cached = cachedMap.get(item.id);
    item.firstSeenAt = cached?.firstSeenAt || todayIsoDate;

    if (!forceFull && cached && (cached.criticScore !== null || cached.audienceScore !== null)) {
      item.criticScore = cached.criticScore;
      item.audienceScore = cached.audienceScore;
      item.certifiedFresh = cached.certifiedFresh;
      item.imdbScore = cached.imdbScore;
      item.imdbId = cached.imdbId;
      item.runtimeMinutes = cached.runtimeMinutes;
      item.seasons = cached.seasons;
      item.latestYear = cached.latestYear ?? null;
    } else if (item.type === 'movie') {
      moviesToEnrich.push(item);
    } else {
      seriesToEnrich.push(item);
    }
  }

  console.log(
    `Enriching via MDBList batch API: ${moviesToEnrich.length} movies, ${seriesToEnrich.length} series (${allTitles.length - moviesToEnrich.length - seriesToEnrich.length} reused from cache)...`
  );

  const [movieRatings, seriesRatings] = await Promise.all([
    moviesToEnrich.length > 0 ? enrichWithMdblist(moviesToEnrich, 'movie', mdblistKey) : new Map(),
    seriesToEnrich.length > 0 ? enrichWithMdblist(seriesToEnrich, 'series', mdblistKey) : new Map(),
  ]);

  for (const item of allTitles) {
    const lookup = item.type === 'movie' ? movieRatings : seriesRatings;
    const enriched = lookup.get(item.tmdbId);
    if (!enriched) continue;
    item.imdbId = enriched.imdbId ?? item.imdbId;
    item.criticScore = enriched.criticScore;
    item.audienceScore = enriched.audienceScore;
    item.certifiedFresh = enriched.certifiedFresh;
    item.imdbScore = enriched.imdbScore ?? item.imdbScore;
    item.runtimeMinutes = enriched.runtimeMinutes ?? item.runtimeMinutes;
    item.seasons = enriched.seasons ?? item.seasons;
    item.latestYear =
      item.type === 'series' && enriched.latestYear && enriched.latestYear > item.year
        ? enriched.latestYear
        : item.latestYear;
  }

  // Sort deterministically by critic score desc, then audience desc, then popularity desc
  allTitles.sort((a, b) => {
    const ac = a.criticScore ?? -1;
    const bc = b.criticScore ?? -1;
    if (ac !== bc) return bc - ac;
    const aa = a.audienceScore ?? -1;
    const ba = b.audienceScore ?? -1;
    if (aa !== ba) return ba - aa;
    return b.popularity - a.popularity;
  });

  const payload = {
    version: 1,
    region: 'US',
    source: 'live',
    generatedAt: new Date().toISOString(),
    services: SERVICES.map((s) => s.id),
    titles: allTitles,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(payload), 'utf8');

  const ratedCritics = allTitles.filter((t) => t.criticScore !== null).length;
  const ratedAudience = allTitles.filter((t) => t.audienceScore !== null).length;
  console.log(
    `Done! Wrote ${allTitles.length} titles to public/catalog.json (${ratedCritics} with Critic score, ${ratedAudience} with Audience score).`
  );
}

main().catch((err) => {
  console.error('Sync failed:', err);
  process.exit(1);
});
