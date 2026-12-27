import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import iconCloseChip from '../assets/figma/icon-close-chip.svg';
import aiNebulaCoolRight from '../assets/figma/ai-nebula-cool-right.svg';
import aiNebulaIndigoReflection from '../assets/figma/ai-nebula-indigo-reflection.svg';
import aiNebulaVioletHorizon from '../assets/figma/ai-nebula-violet-horizon.svg';
import aiNebulaWarmLeft from '../assets/figma/ai-nebula-warm-left.svg';
import aiOrbitInner from '../assets/figma/ai-orbit-inner.svg';
import aiOrbitMiddle from '../assets/figma/ai-orbit-middle.svg';
import aiOrbitOuter from '../assets/figma/ai-orbit-outer.svg';
import aiResultsStarlight from '../assets/figma/ai-results-starlight.svg';
import {
  AmbientAuraWash,
  AmbientSignalEmblem,
} from '../components/AmbientSignal';
import {
  BackendErrorBanner,
  CardsSkeleton,
  RecommendationCard,
} from '../components/MovieCards';
import MovieSearchCombobox from '../components/MovieSearchCombobox';
import { SpotlightCard, TextReveal } from '../components/MotionPrimitives';
import { useAuthWatchlist } from '../context/AuthWatchlistContext';
import { useLanguage } from '../context/LanguageContext';
import { useMovieSearch } from '../hooks/useMovies';
import { getMovieById, getRecommendations } from '../services/api';
import { extractReleaseYear } from '../utils/posterResolver';

const QUICK_TRY_MOVIES = [
  { id: 157336, title: 'Interstellar' },
  { id: 27205, title: 'Inception' },
  { id: 155, title: 'The Dark Knight' },
  { id: 19995, title: 'Avatar' },
];

const LAST_MOVIE_STORAGE_KEY = 'cinematch_ai_last_movie_id';

function readSavedMovieState() {
  try {
    const raw = sessionStorage.getItem(LAST_MOVIE_STORAGE_KEY);
    if (raw === 'cleared') return 'cleared';
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeSavedMovieState(value) {
  try {
    if (value === null) {
      sessionStorage.removeItem(LAST_MOVIE_STORAGE_KEY);
    } else {
      sessionStorage.setItem(LAST_MOVIE_STORAGE_KEY, String(value));
    }
  } catch {
    // Ignore storage errors
  }
}

export default function AiMatch() {
  const { lang, t } = useLanguage();
  const { token } = useAuthWatchlist();
  const [searchParams, setSearchParams] = useSearchParams();
  const [savedState, setSavedState] = useState(() => readSavedMovieState());

  const rawMovieId = Number(searchParams.get('movieId'));
  const hasUrlMovieId = Number.isFinite(rawMovieId) && rawMovieId > 0;
  const paramQuery = (searchParams.get('q') || '').trim();

  const activeMovieId = hasUrlMovieId
    ? rawMovieId
    : paramQuery
      ? null
      : savedState === 'cleared'
        ? null
        : savedState || 157336;

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [inputText, setInputText] = useState(paramQuery);
  const [dropdownOpen, setDropdownOpen] = useState(Boolean(paramQuery));
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(Boolean(activeMovieId));
  const [error, setError] = useState(null);

  const { items: searchResults, loading: searching } = useMovieSearch(
    dropdownOpen ? inputText : '',
    { limit: 6, delayMs: 220 }
  );

  // Persist whenever an explicit movieId is active via URL or selection
  useEffect(() => {
    if (hasUrlMovieId) {
      writeSavedMovieState(rawMovieId);
      setSavedState(rawMovieId);
    }
  }, [hasUrlMovieId, rawMovieId]);

  const loadForMovieId = useCallback(
    async (movieId, currentLang, signal) => {
      if (!movieId) {
        setSelectedMovie(null);
        setRecommendations([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const [movie, recRes] = await Promise.all([
          getMovieById(movieId, { lang: currentLang, signal }),
          getRecommendations(movieId, {
            topN: 6,
            lang: currentLang,
            token,
            signal,
          }),
        ]);
        if (signal?.aborted) return;
        setSelectedMovie(movie);
        const yr = extractReleaseYear(movie.release_date, '');
        setInputText(yr ? `${movie.title} (${yr})` : movie.title);
        setRecommendations(recRes.items || []);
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
    [token]
  );

  useEffect(() => {
    const controller = new AbortController();
    if (activeMovieId) {
      loadForMovieId(activeMovieId, lang, controller.signal);
    } else {
      setSelectedMovie(null);
      setRecommendations([]);
      setLoading(false);
      if (paramQuery) {
        setInputText(paramQuery);
        setDropdownOpen(true);
      }
    }
    return () => controller.abort();
  }, [activeMovieId, paramQuery, lang, loadForMovieId]);

  function selectMovie(movie) {
    setDropdownOpen(false);
    writeSavedMovieState(movie.id);
    setSavedState(movie.id);
    setSearchParams({ movieId: String(movie.id) });
  }

  function clearSelected() {
    writeSavedMovieState('cleared');
    setSavedState('cleared');
    setSelectedMovie(null);
    setInputText('');
    setRecommendations([]);
    setDropdownOpen(true);
    setSearchParams({}, { replace: true });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (searchResults.length > 0) {
      selectMovie(searchResults[0]);
      return;
    }
    if (selectedMovie) {
      loadForMovieId(selectedMovie.id, lang);
    }
  }

  const selectedYear = selectedMovie
    ? extractReleaseYear(selectedMovie.release_date, '')
    : '';

  return (
    <main className="relative min-h-[calc(100vh-150px)] w-full overflow-x-clip bg-[#09090f]">
      {/* Cosmic Nebula & Orbit Backdrop from Figma */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[430px] h-[679px] overflow-hidden"
      >
        <div className="relative mx-auto h-full max-w-[1280px]">
          <div className="absolute left-[268px] top-[494px] h-[145px] w-[735px]">
            <div className="absolute inset-[-61.38%_-12.11%]">
              <img alt="" src={aiNebulaVioletHorizon} className="block max-w-none" />
            </div>
          </div>
          <div className="absolute left-[913px] top-[206px] h-[290px] w-[356px]">
            <div className="absolute inset-[-37.59%_-30.62%]">
              <img alt="" src={aiNebulaCoolRight} className="block max-w-none" />
            </div>
          </div>
          <div className="absolute left-[15px] top-[117px] h-[276px] w-[304px]">
            <div className="absolute inset-[-36.96%_-33.55%]">
              <img alt="" src={aiNebulaWarmLeft} className="block max-w-none" />
            </div>
          </div>
          <div className="absolute left-[587px] top-[529px] h-[100px] w-[369px]">
            <div className="absolute inset-[-58%_-15.72%]">
              <img alt="" src={aiNebulaIndigoReflection} className="block max-w-none" />
            </div>
          </div>
          <img
            alt=""
            src={aiOrbitOuter}
            className="absolute left-[198px] top-[507px] h-[143px] w-[886px] max-w-none"
          />
          <img
            alt=""
            src={aiOrbitMiddle}
            className="absolute left-[265px] top-[528px] h-[107px] w-[752px] max-w-none"
          />
          <img
            alt=""
            src={aiOrbitInner}
            className="absolute left-[339px] top-[548px] h-[73px] w-[604px] max-w-none"
          />
        </div>
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-[40px] px-4 py-[48px] sm:px-6">
        {/* AI Input Panel */}
        <SpotlightCard
          as="section"
          spotlightSize={460}
          className="rounded-[20px] border border-[#292938] bg-[#12121c] p-6 sm:p-[33px]"
        >
          <AmbientAuraWash variant="ai" />

          <div className="pointer-events-none absolute right-[12px] top-[-1px] hidden lg:block">
            <AmbientSignalEmblem variant="ai" />
          </div>

          <div className="relative z-10 flex flex-col gap-[24px]">
            <div className="flex max-w-[672px] flex-col gap-[8px]">
              <TextReveal
                as="h1"
                text={t.aiMatch.title}
                className="font-display text-[30px] font-bold leading-[1.2] tracking-[-0.5px] text-white sm:text-[36px] sm:leading-[44px]"
              />
              <p className="text-[16px] leading-[24px] text-[#a1a1aa]">
                {t.aiMatch.subtitle}
              </p>
            </div>

            <MovieSearchCombobox
              query={inputText}
              onQueryChange={setInputText}
              results={searchResults}
              searching={searching}
              dropdownOpen={dropdownOpen}
              onDropdownOpenChange={setDropdownOpen}
              onSelectMovie={selectMovie}
              onSubmit={handleSubmit}
              placeholder={t.aiMatch.searchPlaceholder}
              submitLabel={t.aiMatch.generateBtn}
              inputPaddingLeft="pl-[49px]"
              className="gap-[16px]"
            />

            {/* Selected Seed + Quick Suggestions */}
            <div className="flex flex-wrap items-center gap-[12px] pt-[4px]">
              {selectedMovie && (
                <>
                  <span className="text-[12px] font-medium tracking-[0.25px] text-[#a1a1aa]">
                    {t.aiMatch.selectedLabel}
                  </span>
                  <span className="inline-flex h-[32px] items-center gap-[8px] rounded-full border border-[#8b5cf6]/40 bg-[#3c0091] pl-[15px] pr-[9px] text-[12px] font-medium tracking-[0.25px] text-[#e9ddff]">
                    <span>
                      {selectedMovie.title}
                      {selectedYear ? ` (${selectedYear})` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={clearSelected}
                      aria-label={t.aiMatch.removeChipAria}
                      className="flex size-[20px] cursor-pointer items-center justify-center rounded-full hover:bg-white/10"
                    >
                      <img alt="" src={iconCloseChip} className="size-[14px]" />
                    </button>
                  </span>
                </>
              )}

              <span className="pl-1 text-[12px] font-medium tracking-[0.25px] text-[#a1a1aa]">
                {t.aiMatch.tryLabel}
              </span>

              {QUICK_TRY_MOVIES.filter((m) => m.id !== selectedMovie?.id).map(
                (chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => selectMovie(chip)}
                    className="h-[32px] cursor-pointer rounded-full border border-[#292938] bg-[#1a1a27] px-[15px] text-[12px] font-medium tracking-[0.25px] text-[#a1a1aa] transition-colors hover:border-[#8b5cf6]/50 hover:text-white"
                  >
                    {chip.title}
                  </button>
                )
              )}
            </div>
          </div>
        </SpotlightCard>

        {/* Recommendation Results */}
        <section className="relative flex flex-col gap-[24px]">
          <img
            alt=""
            src={aiResultsStarlight}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 hidden h-[80px] w-[462px] max-w-none lg:block"
          />

          {selectedMovie ? (
            <div className="relative z-10">
              <h2 className="font-display text-[24px] font-semibold leading-[32px] tracking-[-0.25px] text-white">
                {t.aiMatch.resultsPrefix}
                <span className="font-bold text-[#e9ddff]">
                  {selectedMovie.title}
                </span>
              </h2>
              <p className="text-[14px] leading-[22px] text-[#a1a1aa]">
                {t.aiMatch.resultsSubtitle(recommendations.length)}
              </p>
            </div>
          ) : (
            <div className="rounded-[16px] border border-[#292938] bg-[#141420] p-8 text-center">
              <p className="text-[15px] text-[#b9b7c8]">{t.aiMatch.emptyPrompt}</p>
            </div>
          )}

          {error ? (
            <BackendErrorBanner
              onRetry={() => loadForMovieId(activeMovieId, lang)}
            />
          ) : loading ? (
            <CardsSkeleton count={6} variant="recommendation" />
          ) : (
            selectedMovie && (
              <div className="relative z-10 grid grid-cols-1 gap-[24px] md:grid-cols-2 lg:grid-cols-3">
                {recommendations.map((movie) => (
                  <RecommendationCard key={movie.id} movie={movie} />
                ))}
              </div>
            )
          )}
        </section>
      </div>
    </main>
  );
}
