import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  getGenres,
  getMovieById,
  getMovies,
  getRecommendations,
  getTrendingMovies,
  searchMovies,
} from '../services/api';
import { fetchMovieArtwork, hasTmdbApiKey } from '../services/tmdb';
import { useDebounce } from './useDebounce';

export function useGenres() {
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    getGenres({ signal: controller.signal })
      .then((res) => setGenres(res.items || []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return genres;
}

export function useTrendingMovies(limit = 20) {
  const { lang } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await getTrendingMovies({ limit, lang, signal });
        setItems(res.items || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err);
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [limit, lang]
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { items, loading, error, refetch: () => load() };
}

export function useCatalogMovies(page = 1, limit = 20, genre = '') {
  const { lang } = useLanguage();
  const [data, setData] = useState({
    total: 0,
    page,
    limit,
    total_pages: 0,
    items: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await getMovies({
          page,
          limit,
          genre: genre || undefined,
          lang,
          signal,
        });
        setData(res);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err);
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [page, limit, genre, lang]
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { ...data, loading, error, refetch: () => load() };
}

export function useMovieSearch(query, { limit = 10, delayMs = 260 } = {}) {
  const { lang } = useLanguage();
  const debouncedQuery = useDebounce(query, delayMs);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cleaned = String(debouncedQuery || '').trim();
    if (!cleaned) {
      setItems([]);
      setLoading(false);
      setError(null);
      return undefined;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    searchMovies(cleaned, { limit, lang, signal: controller.signal })
      .then((res) => {
        setItems(res.items || []);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery, limit, lang]);

  return { query: debouncedQuery, items, loading, error };
}

export function useMovieDetailWithRecommendations(movieId, topN = 6, token = '') {
  const { lang } = useLanguage();
  const [movie, setMovie] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(
    async (signal) => {
      if (!movieId) return;
      setLoading(true);
      setError(null);
      try {
        const [detailRes, recRes] = await Promise.all([
          getMovieById(movieId, { lang, signal }),
          getRecommendations(movieId, { topN, lang, token, signal }),
        ]);
        setMovie(detailRes);
        setRecommendations(recRes.items || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err);
          setMovie(null);
          setRecommendations([]);
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [movieId, topN, lang, token]
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { movie, recommendations, loading, error, refetch: () => load() };
}

export function useMovieArtwork(movieId, options = {}) {
  const [artwork, setArtwork] = useState(null);

  useEffect(() => {
    if (!hasTmdbApiKey() || !movieId) {
      setArtwork(null);
      return undefined;
    }

    const controller = new AbortController();
    fetchMovieArtwork(movieId, { ...options, signal: controller.signal })
      .then((res) => setArtwork(res))
      .catch(() => {});

    return () => controller.abort();
  }, [movieId, options.posterSize, options.backdropSize]);

  return artwork;
}
