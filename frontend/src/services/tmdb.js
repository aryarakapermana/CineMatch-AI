/**
 * Optional TMDB Poster Service
 *
 * The TMDB 5000 CSV dataset does not include poster_path.
 * When VITE_TMDB_API_KEY is configured, this service fetches poster & backdrop URLs
 * by TMDB movie_id and caches results in memory. Otherwise it returns null safely.
 */

const TMDB_API_KEY = (import.meta.env?.VITE_TMDB_API_KEY || '').trim();
const TMDB_API_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

const posterCache = new Map();

export function hasTmdbApiKey() {
  return TMDB_API_KEY.length > 0;
}

/**
 * Fetch poster and backdrop URLs for a movie_id if VITE_TMDB_API_KEY is set.
 * @param {number|string} movieId
 * @param {{ posterSize?: string, backdropSize?: string, signal?: AbortSignal }} options
 * @returns {Promise<{ posterUrl: string|null, backdropUrl: string|null } | null>}
 */
export async function fetchMovieArtwork(
  movieId,
  { posterSize = 'w500', backdropSize = 'w1280', signal } = {}
) {
  if (!TMDB_API_KEY || movieId === undefined || movieId === null) {
    return null;
  }

  const cacheKey = `${movieId}:${posterSize}:${backdropSize}`;
  if (posterCache.has(cacheKey)) {
    return posterCache.get(cacheKey);
  }

  try {
    const url = `${TMDB_API_BASE}/movie/${encodeURIComponent(movieId)}?api_key=${encodeURIComponent(TMDB_API_KEY)}`;
    const response = await fetch(url, { signal });
    if (!response.ok) {
      posterCache.set(cacheKey, null);
      return null;
    }

    const data = await response.json();
    const artwork = {
      posterUrl: data.poster_path
        ? `${TMDB_IMAGE_BASE}/${posterSize}${data.poster_path}`
        : null,
      backdropUrl: data.backdrop_path
        ? `${TMDB_IMAGE_BASE}/${backdropSize}${data.backdrop_path}`
        : null,
    };

    posterCache.set(cacheKey, artwork);
    return artwork;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    return null;
  }
}
