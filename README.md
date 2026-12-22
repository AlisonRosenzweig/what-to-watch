# What to Watch

A fast, zero-account web app (and mobile-first PWA) that helps you decide what to watch next across your US streaming subscriptions, ranked by Rotten Tomatoes **Critics (Tomatometer)** or **Audience (Popcornmeter)** scores.

## Features

- **Local Streaming Profile (`localStorage`)**: Pick from the 8 major US subscription services (Netflix, Prime Video, Max, Disney+, Hulu, Apple TV+, Peacock, Paramount+) on first visit and edit anytime — no accounts or database required.
- **Instant Client-Side Filtering & Ranking**:
  - **Movies / Series / Both** segmented toggle.
  - **Release Window Filter (`All Time` / `Last 5 Yrs` / `Last 2 Yrs`)** that keeps Rotten Tomatoes ranking pure while also recognizing returning TV series with new seasons (`latestYear`).
  - **Multi-Genre Filtering (ALL / AND logic)** across 16 genres.
  - **Critics vs. Audience Ranking** with both Tomatometer and Popcornmeter scores displayed on every card.
  - **Missing-Score Control**: Titles without the selected RT score are hidden by default, with a toggle to include unrated titles at the bottom.
  - **Quick Search** + **"Pick for me"** random top-pick modal (with *Roll Again* and *Seen it — Next*).
- **Local Watch Tracking**: Mark titles as **Already Watched** (hides them from Discover; undo anytime in the *Watched* tab) or save them to your **Watchlist**.
- **Rich Detail View**: Synopsis, runtime/seasons, genres, US streaming badges, and external links to Rotten Tomatoes, TMDB/JustWatch, and YouTube trailers.
- **iPhone-Ready**: Configured as a mobile-first PWA (`manifest.webmanifest` + iOS meta tags), and structured around a clean static `public/catalog.json` contract so a future iOS app (Capacitor, React Native, or Swift) can consume the exact same catalog.

## Running Locally

```bash
npm install
npm run dev
```

A curated starter catalog (`public/catalog.json`, 142 US movies & series) is bundled so the app works immediately out of the box.

## Syncing Live US Data (TMDB + MDBList)

To replace the starter catalog with a live snapshot of thousands of US streaming titles + TMDB posters + live Rotten Tomatoes scores:

1. Copy `.env.example` to `.env` and add free API keys:
   - **TMDB**: https://www.themoviedb.org/settings/api
   - **MDBList**: https://mdblist.com/preferences/
2. Run the sync script:
   ```bash
   npm run sync
   # Or force-refresh all cached ratings:
   node scripts/sync-catalog.mjs --full
   ```

### Automated Daily Sync (GitHub Actions)

Add `TMDB_API_KEY` (or `TMDB_READ_ACCESS_TOKEN`) and `MDBLIST_API_KEY` as GitHub Repository Secrets. The workflow in `.github/workflows/sync-catalog.yml` runs daily at 08:00 UTC (and supports manual triggers) to refresh `public/catalog.json`.

## Attribution

Streaming availability data powered by [TMDB](https://www.themoviedb.org/) and [JustWatch](https://www.justwatch.com/). Ratings aggregated via [MDBList](https://mdblist.com/).
