import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  addMovieToWatchlist,
  fetchCurrentUser,
  fetchWatchlist,
  getMovieById,
  loginUser,
  removeMovieFromWatchlist,
  signupUser,
  updateUserLanguage,
} from '../services/api';
import { useLanguage } from './LanguageContext';

const TOKEN_STORAGE_KEY = 'cinematch_auth_token';
const GUEST_WATCHLIST_KEY = 'cinematch_guest_watchlist_ids';

const AuthWatchlistContext = createContext(null);

function readGuestIds() {
  try {
    const raw = localStorage.getItem(GUEST_WATCHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((id) => Number(id)).filter((id) => Number.isFinite(id));
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

function writeGuestIds(ids) {
  try {
    localStorage.setItem(GUEST_WATCHLIST_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function AuthWatchlistProvider({ children }) {
  const { lang, setLang } = useLanguage();
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [watchlistItems, setWatchlistItems] = useState([]);
  const [watchlistIds, setWatchlistIds] = useState(() =>
    token ? [] : readGuestIds()
  );
  const [watchlistLoading, setWatchlistLoading] = useState(false);

  const loadGuestMovies = useCallback(async (ids, currentLang, signal) => {
    if (!ids.length) {
      setWatchlistItems([]);
      return;
    }
    setWatchlistLoading(true);
    try {
      const results = await Promise.all(
        ids.map((id) =>
          getMovieById(id, { lang: currentLang, signal }).catch(() => null)
        )
      );
      if (!signal?.aborted) {
        setWatchlistItems(results.filter(Boolean));
      }
    } finally {
      if (!signal?.aborted) {
        setWatchlistLoading(false);
      }
    }
  }, []);

  const loadServerWatchlist = useCallback(
    async (authToken, currentLang, signal) => {
      setWatchlistLoading(true);
      try {
        const res = await fetchWatchlist(authToken, {
          lang: currentLang,
          signal,
        });
        if (!signal?.aborted) {
          const items = res.items || [];
          setWatchlistItems(items);
          setWatchlistIds(items.map((m) => m.id));
        }
      } catch {
        // Keep current list on transient errors
      } finally {
        if (!signal?.aborted) {
          setWatchlistLoading(false);
        }
      }
    },
    []
  );

  // Hydrate auth session and watchlist on mount, token change, or language change
  useEffect(() => {
    const controller = new AbortController();

    async function hydrate() {
      if (!token) {
        setUser(null);
        setAuthReady(true);
        const ids = readGuestIds();
        setWatchlistIds(ids);
        await loadGuestMovies(ids, lang, controller.signal);
        return;
      }

      try {
        const me = await fetchCurrentUser(token, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setUser(me);
        setAuthReady(true);
        await loadServerWatchlist(token, lang, controller.signal);
      } catch (err) {
        if (err.name === 'AbortError') return;
        try {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch {
          // Ignore
        }
        setToken('');
        setUser(null);
        setAuthReady(true);
      }
    }

    hydrate();
    return () => controller.abort();
  }, [token, lang, loadGuestMovies, loadServerWatchlist]);

  const switchLanguage = useCallback(
    (nextLang) => {
      setLang(nextLang);
      if (token) {
        updateUserLanguage(token, nextLang).catch(() => {});
      }
    },
    [setLang, token]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const res = await loginUser({ email, password });
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, res.access_token);
      } catch {
        // Ignore
      }
      setUser(res.user);
      setToken(res.access_token);
      // Keep user's current UI language synced to server
      if (res.user?.preferred_language !== lang) {
        updateUserLanguage(res.access_token, lang).catch(() => {});
      }
      return res.user;
    },
    [lang]
  );

  const signup = useCallback(
    async ({ full_name, email, password }) => {
      const res = await signupUser({
        full_name,
        email,
        password,
        preferred_language: lang,
      });
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, res.access_token);
      } catch {
        // Ignore
      }
      setUser(res.user);
      setToken(res.access_token);
      return res.user;
    },
    [lang]
  );

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setToken('');
    setUser(null);
  }, []);

  const isInWatchlist = useCallback(
    (movieId) => watchlistIds.includes(Number(movieId)),
    [watchlistIds]
  );

  const toggleWatchlist = useCallback(
    async (movie) => {
      const movieId = Number(typeof movie === 'object' ? movie.id : movie);
      if (!Number.isFinite(movieId)) return;

      const exists = watchlistIds.includes(movieId);

      if (token) {
        if (exists) {
          setWatchlistIds((prev) => prev.filter((id) => id !== movieId));
          setWatchlistItems((prev) => prev.filter((m) => m.id !== movieId));
          try {
            await removeMovieFromWatchlist(token, movieId);
          } catch {
            await loadServerWatchlist(token, lang);
          }
        } else {
          setWatchlistIds((prev) => [movieId, ...prev.filter((id) => id !== movieId)]);
          if (typeof movie === 'object' && movie?.title) {
            setWatchlistItems((prev) => [
              movie,
              ...prev.filter((m) => m.id !== movieId),
            ]);
          }
          try {
            await addMovieToWatchlist(token, movieId);
            await loadServerWatchlist(token, lang);
          } catch {
            await loadServerWatchlist(token, lang);
          }
        }
        return;
      }

      // Guest localStorage mode
      let nextIds;
      if (exists) {
        nextIds = watchlistIds.filter((id) => id !== movieId);
        setWatchlistIds(nextIds);
        setWatchlistItems((prev) => prev.filter((m) => m.id !== movieId));
      } else {
        nextIds = [movieId, ...watchlistIds.filter((id) => id !== movieId)];
        setWatchlistIds(nextIds);
        if (typeof movie === 'object' && movie?.title) {
          setWatchlistItems((prev) => [
            movie,
            ...prev.filter((m) => m.id !== movieId),
          ]);
        } else {
          const detail = await getMovieById(movieId, { lang }).catch(() => null);
          if (detail) {
            setWatchlistItems((prev) => [
              detail,
              ...prev.filter((m) => m.id !== movieId),
            ]);
          }
        }
      }
      writeGuestIds(nextIds);
    },
    [token, lang, watchlistIds, loadServerWatchlist]
  );

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      authReady,
      login,
      signup,
      logout,
      switchLanguage,
      watchlistItems,
      watchlistIds,
      watchlistCount: watchlistIds.length,
      watchlistLoading,
      isInWatchlist,
      toggleWatchlist,
    }),
    [
      token,
      user,
      authReady,
      login,
      signup,
      logout,
      switchLanguage,
      watchlistItems,
      watchlistIds,
      watchlistLoading,
      isInWatchlist,
      toggleWatchlist,
    ]
  );

  return (
    <AuthWatchlistContext.Provider value={value}>
      {children}
    </AuthWatchlistContext.Provider>
  );
}

export function useAuthWatchlist() {
  const ctx = useContext(AuthWatchlistContext);
  if (!ctx) {
    throw new Error(
      'useAuthWatchlist must be used within an AuthWatchlistProvider'
    );
  }
  return ctx;
}
