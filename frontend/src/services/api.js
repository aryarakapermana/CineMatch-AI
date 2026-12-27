/**
 * CineMatch AI FastAPI Client (Movies, Recommendations, Auth, and Watchlist)
 */

export const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, data = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request(
  path,
  { method = 'GET', params, body, token, signal } = {}
) {
  const url = new URL(`${API_BASE_URL}${path}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url.toString(), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      'Unable to reach CineMatch AI right now. Please try again in a moment.',
      { status: 0 }
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`;
    if (typeof payload?.detail === 'string') {
      detail = payload.detail;
    } else if (Array.isArray(payload?.detail) && payload.detail[0]?.msg) {
      detail = payload.detail[0].msg;
    }
    throw new ApiError(detail, { status: response.status, data: payload });
  }

  return payload;
}

// --- System & Movies ---

export function checkHealth({ signal } = {}) {
  return request('/health', { signal });
}

export function getGenres({ signal } = {}) {
  return request('/genres', { signal });
}

export function getMovies({ page = 1, limit = 20, genre, lang = 'en', signal } = {}) {
  return request('/movies', { params: { page, limit, genre, lang }, signal });
}

export function searchMovies(query, { limit = 10, lang = 'en', signal } = {}) {
  const cleaned = String(query || '').trim();
  if (!cleaned) {
    return Promise.resolve({ query: '', total: 0, items: [] });
  }
  return request('/movies/search', {
    params: { q: cleaned, limit, lang },
    signal,
  });
}

export function getMovieById(movieId, { lang = 'en', signal } = {}) {
  return request(`/movies/${encodeURIComponent(movieId)}`, {
    params: { lang },
    signal,
  });
}

export function getRecommendations(
  movieId,
  { topN = 10, lang = 'en', token, signal } = {}
) {
  return request(`/recommend/${encodeURIComponent(movieId)}`, {
    params: { top_n: topN, lang },
    token,
    signal,
  });
}

export function getTrendingMovies({ limit = 20, lang = 'en', signal } = {}) {
  return request('/trending', { params: { limit, lang }, signal });
}

// --- Authentication ---

export function signupUser({
  full_name,
  email,
  password,
  preferred_language = 'en',
}) {
  return request('/auth/signup', {
    method: 'POST',
    body: { full_name, email, password, preferred_language },
  });
}

export function loginUser({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function fetchCurrentUser(token, { signal } = {}) {
  return request('/auth/me', { token, signal });
}

export function updateUserLanguage(token, preferred_language) {
  return request('/auth/me/language', {
    method: 'PATCH',
    token,
    body: { preferred_language },
  });
}

// --- Watchlist ---

export function fetchWatchlist(token, { lang = 'en', signal } = {}) {
  return request('/watchlist', { params: { lang }, token, signal });
}

export function addMovieToWatchlist(token, movieId) {
  return request(`/watchlist/${encodeURIComponent(movieId)}`, {
    method: 'POST',
    token,
  });
}

export function removeMovieFromWatchlist(token, movieId) {
  return request(`/watchlist/${encodeURIComponent(movieId)}`, {
    method: 'DELETE',
    token,
  });
}

export function formatSimilarityPercent(score, decimals = 1) {
  const safe = Number.isFinite(score) ? Math.min(1, Math.max(0, score)) : 0;
  return `${(safe * 100).toFixed(decimals)}%`;
}
