/**
 * Licensed catalog data sources.
 *
 * Streaming services expose no third-party account APIs.
 * Catalog data per service comes from TMDB (licensed metadata, free key).
 * TMDB maps each title to its US streaming provider via JustWatch data.
 */

import { PROVIDER_BY_ID } from '../data/providerDirectory.js';

export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/';
export const TMDB_BASE = 'https://api.themoviedb.org/3';

// TMDB watch-provider IDs for US flatrate streaming
export const TMDB_PROVIDER_IDS = {
  netflix: 8,
  prime: 9,
  max: 1899,
  disney: 337,
  hulu: 15,
  peacock: 386,
  paramount: 2303, // Paramount Plus Premium
  apple: 350,
};

export const TMDB_GENRE_MAP = {
  28: 'Action',
  12: 'Action',      // Adventure → Action
  16: 'Animation',
  35: 'Comedy',
  80: 'Drama',       // Crime → Drama
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Science Fiction', // Fantasy → Sci-Fi
  36: 'Drama',       // History → Drama
  27: 'Horror',
  10402: 'Comedy',   // Music → Comedy
  9648: 'Thriller',  // Mystery → Thriller
  10749: 'Romance',
  878: 'Science Fiction',
  10770: 'Drama',    // TV Movie → Drama
  53: 'Thriller',
  10752: 'Action',   // War → Action
  37: 'Action',      // Western → Action
};

export function tmdbGenresToOurs(genreIds = []) {
  return [...new Set((genreIds || []).map((id) => TMDB_GENRE_MAP[id]).filter(Boolean))];
}

export function posterUrl(path, size = 'w342') {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${TMDB_IMAGE_BASE}${size}${path}`;
}

export function backdropUrl(path, size = 'w780') {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${TMDB_IMAGE_BASE}${size}${path}`;
}

export function isTmdbEnabled() {
  return Boolean(import.meta.env?.VITE_TMDB_READ_ACCESS_TOKEN);
}

export async function tmdbFetch(path, params = {}) {
  const token = import.meta.env.VITE_TMDB_READ_ACCESS_TOKEN;
  if (!token) throw new Error('TMDB token not configured');
  const url = new URL(`${TMDB_BASE}${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`TMDB ${path} → ${res.status}`);
  return res.json();
}

/** Map a raw TMDB movie or TV entry → Streamlify catalog item shape */
export function tmdbEntryToItem(entry, mediaType, providerId) {
  const provider = PROVIDER_BY_ID[providerId];
  const isTV = mediaType === 'tv';
  const title = entry.title || entry.name || 'Untitled';
  const releaseDate = entry.release_date || entry.first_air_date || '';
  const releaseYear = Number(releaseDate.slice(0, 4)) || 0;
  const genres = tmdbGenresToOurs(entry.genre_ids);
  // Build art colors from provider accent
  const accent = provider?.accent || '#1D4ED8';
  return {
    id: `tmdb:${mediaType}:${entry.id}`,
    tmdbId: entry.id,
    source: 'tmdb_live',
    type: isTV ? 'series' : 'movie',
    title,
    tagline: '',
    synopsis: entry.overview || 'No synopsis available.',
    releaseYear,
    runtimeMinutes: isTV ? 45 : 100,
    durationLabel: isTV ? 'TV Series' : 'Feature Film',
    genres: genres.length ? genres : ['Drama'],
    rating: Number((entry.vote_average || 0).toFixed(1)),
    imdbRating: null,
    contentRating: null,
    originalLanguage: entry.original_language || 'en',
    popularity: Number(entry.popularity || 0),
    trending: Number(entry.popularity || 0) > 50,
    newRelease: releaseYear >= new Date().getFullYear() - 1,
    featured: false,
    castAndCrew: [],
    art: { c1: '#0D1326', c2: accent, c3: '#38BDF8' },
    posterPath: entry.poster_path || null,
    backdropPath: entry.backdrop_path || null,
    _tmdbProvider: providerId,
    _mediaType: mediaType,
  };
}

/** Map a tmdb entry to a US availability offer for Streamlify */
export function tmdbEntryToAvailability(item, providerId) {
  const provider = PROVIDER_BY_ID[providerId];
  return {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      {
        provider_id: providerId,
        access_type: 'subscription',
        authorized_outbound_url: provider?.approved_domains?.[0]
          ? `https://${provider.approved_domains[0]}/`
          : '',
      },
    ],
  };
}

/**
 * Fetch one page of a provider's US catalog from TMDB Discover.
 * mediaType: 'movie' | 'tv'
 */
export async function fetchProviderCatalogPage(providerId, mediaType = 'movie', page = 1) {
  const tmdbId = TMDB_PROVIDER_IDS[providerId];
  if (!tmdbId) return { items: [], availability: {}, totalPages: 0, totalResults: 0 };

  const data = await tmdbFetch(`/discover/${mediaType}`, {
    watch_region: 'US',
    with_watch_providers: tmdbId,
    with_watch_monetization_type: 'flatrate',
    sort_by: 'popularity.desc',
    'vote_count.gte': 10,
    include_adult: false,
    language: 'en-US',
    page,
  });

  const items = (data.results || []).map((e) => tmdbEntryToItem(e, mediaType, providerId));
  const availability = {};
  items.forEach((item) => {
    availability[item.id] = tmdbEntryToAvailability(item, providerId);
  });

  return {
    items,
    availability,
    totalPages: Math.min(data.total_pages || 1, 500), // TMDB caps at 500
    totalResults: data.total_results || 0,
    page,
  };
}

/**
 * Fetch YouTube trailers for a TMDB title.
 * Returns the best trailer key (official first, then any trailer/teaser).
 */
export async function fetchTmdbVideos(tmdbId, mediaType) {
  const data = await tmdbFetch(`/${mediaType}/${tmdbId}/videos`, { language: 'en-US' });
  const videos = data.results || [];
  const ytVideos = videos.filter((v) => v.site === 'YouTube');
  const official = ytVideos.filter((v) => v.official && v.type === 'Trailer');
  const anyTrailer = ytVideos.filter((v) => v.type === 'Trailer');
  const anyTeaser = ytVideos.filter((v) => v.type === 'Teaser');
  const best = official[0] || anyTrailer[0] || anyTeaser[0] || ytVideos[0] || null;
  return best ? { key: best.key, name: best.name, type: best.type } : null;
}

/**
 * Build deep-link / web URL for a title on a given provider.
 * Uses TMDB external IDs to construct the most direct URL possible.
 */
export async function fetchTmdbExternalIds(tmdbId, mediaType) {
  const data = await tmdbFetch(`/${mediaType}/${tmdbId}/external_ids`);
  return {
    imdbId: data.imdb_id || null,
    tvdbId: data.tvdb_id || null,
  };
}

/**
 * Fetch title detail (runtime, tagline, cast, content rating) for one item.
 */
export async function fetchTmdbTitleDetail(tmdbId, mediaType) {
  const isTV = mediaType === 'tv';
  const data = await tmdbFetch(`/${mediaType}/${tmdbId}`, {
    append_to_response: 'credits,content_ratings,release_dates',
    language: 'en-US',
  });

  const cast = (data.credits?.cast || []).slice(0, 6).map((p) => ({
    name: p.name,
    role: p.character || p.job || '',
  }));
  const crew = (data.credits?.crew || [])
    .filter((p) => ['Director', 'Creator', 'Executive Producer'].includes(p.job))
    .slice(0, 2)
    .map((p) => ({ name: p.name, role: p.job }));

  let contentRating = null;
  if (!isTV) {
    const usRelease = data.release_dates?.results?.find((r) => r.iso_3166_1 === 'US');
    contentRating = usRelease?.release_dates?.[0]?.certification || null;
  } else {
    const usRating = data.content_ratings?.results?.find((r) => r.iso_3166_1 === 'US');
    contentRating = usRating?.rating || null;
  }

  const runtimeMinutes = isTV
    ? (data.episode_run_time?.[0] || 45)
    : (data.runtime || 100);

  const seasons = isTV ? data.number_of_seasons : null;
  const episodes = isTV ? data.number_of_episodes : null;
  const durationLabel = isTV
    ? `${seasons} Season${seasons !== 1 ? 's' : ''} · ${episodes} Episodes`
    : runtimeMinutes >= 60
    ? `${Math.floor(runtimeMinutes / 60)}h ${runtimeMinutes % 60}m`
    : `${runtimeMinutes}m`;

  return {
    tagline: data.tagline || '',
    synopsis: data.overview || '',
    runtimeMinutes,
    durationLabel,
    contentRating,
    imdbRating: data.external_ids?.imdb_id || null,
    castAndCrew: [...crew, ...cast],
    backdropPath: data.backdrop_path || null,
    posterPath: data.poster_path || null,
    genres: tmdbGenresToOurs((data.genres || []).map((g) => g.id)),
  };
}

/**
 * Search TMDB (multi-search across movies + TV).
 */
export async function searchTmdb(query, page = 1) {
  if (!query?.trim()) return { items: [], availability: {}, totalPages: 0 };
  const data = await tmdbFetch('/search/multi', {
    query: query.trim(),
    language: 'en-US',
    include_adult: false,
    page,
  });

  const items = (data.results || [])
    .filter((e) => e.media_type === 'movie' || e.media_type === 'tv')
    .map((e) => tmdbEntryToItem(e, e.media_type, null));

  return {
    items,
    availability: {},
    totalPages: Math.min(data.total_pages || 1, 500),
    totalResults: data.total_results || 0,
  };
}

/**
 * Fetch trending titles (week) from TMDB.
 */
export async function fetchTmdbTrending(mediaType = 'all', page = 1) {
  const data = await tmdbFetch(`/trending/${mediaType}/week`, {
    language: 'en-US',
    page,
  });
  const items = (data.results || [])
    .filter((e) => e.media_type === 'movie' || e.media_type === 'tv')
    .map((e) => tmdbEntryToItem(e, e.media_type || mediaType, null));
  return { items, totalPages: data.total_pages || 1 };
}
