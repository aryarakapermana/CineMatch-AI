import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import catalogAurora from '../assets/figma/discover-catalog-aurora.svg';
import iconSearch from '../assets/figma/icon-search.svg';
import {
  BackendErrorBanner,
  CardsSkeleton,
  PosterMovieCard,
} from '../components/MovieCards';
import { SpotlightCard, TextReveal } from '../components/MotionPrimitives';
import MoviePoster from '../components/MoviePoster';
import { useLanguage } from '../context/LanguageContext';
import {
  useCatalogMovies,
  useGenres,
  useMovieSearch,
  useTrendingMovies,
} from '../hooks/useMovies';
import { localizeGenre } from '../i18n/translations';

const PAGE_LIMIT = 18;

export default function Discover() {
  const { lang, t } = useLanguage();
  const [page, setPage] = useState(1);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const genres = useGenres();
  const { items: trending } = useTrendingMovies(3);
  const spotlightMovie = trending[1] || trending[0] || null; // Interstellar is #2 in trending

  const catalog = useCatalogMovies(page, PAGE_LIMIT, selectedGenre);
  const search = useMovieSearch(searchQuery, { limit: 18, delayMs: 260 });

  const isSearching = searchQuery.trim().length > 0;
  const displayedMovies = isSearching ? search.items : catalog.items;
  const displayedTotal = isSearching ? search.items.length : catalog.total;
  const isLoading = isSearching ? search.loading : catalog.loading;
  const activeError = isSearching ? search.error : catalog.error;

  useEffect(() => {
    setPage(1);
  }, [selectedGenre]);

  return (
    <main className="relative min-h-[calc(100vh-150px)] w-full overflow-x-clip bg-[#0a0a10]">
      <img
        alt=""
        src={catalogAurora}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[300px] h-[424px] w-[1280px] max-w-none -translate-x-1/2 opacity-90"
      />

      <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-[28px] px-4 py-[38px] sm:px-6 lg:px-[48px]">
        {/* In The Spotlight Hero Card */}
        {spotlightMovie && (
          <SpotlightCard
            as="section"
            spotlightSize={480}
            className="flex min-h-[255px] flex-col justify-center gap-[11px] rounded-[20px] border border-[#2a283b] bg-[#141420] px-6 py-7 sm:px-[32px] sm:py-[24px]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-[665px]"
            >
              <MoviePoster
                movie={spotlightMovie}
                useBackdrop
                className="size-full object-cover opacity-55 sm:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#141420] via-[#141420]/75 via-40% to-transparent" />
            </div>

            <div className="relative z-10 flex max-w-[460px] flex-col items-start gap-[11px]">
              <span className="inline-flex rounded-full border border-[#493168] bg-[#2b1d45] px-[10px] py-[5px] text-[11px] font-semibold leading-[15px] tracking-[0.4px] text-[#d7c3ff]">
                {t.discover.spotlightLabel}
              </span>

              <TextReveal
                as="h1"
                text={spotlightMovie.title}
                className="font-display text-[34px] font-bold leading-[1.1] text-[#f6f5fc] sm:text-[46px] sm:leading-[50px]"
              />

              <p className="line-clamp-2 text-[15px] leading-[20px] text-[#b9b7c8]">
                {spotlightMovie.overview}
              </p>

              <Link
                to={`/ai-match?movieId=${spotlightMovie.id}`}
                className="mt-1 inline-flex h-[46px] items-center justify-center rounded-[12px] bg-[#9e75ff] px-[18px] text-[14px] font-semibold text-[#10091d] shadow-[0px_3px_18px_0px_rgba(139,92,246,0.3)] transition-colors hover:bg-[#b190ff]"
              >
                {t.discover.spotlightCta}
              </Link>
            </div>
          </SpotlightCard>
        )}

        {/* Catalog Heading + Search & Genre Controls */}
        <section className="flex flex-col gap-[18px]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-[4px]">
              <TextReveal
                as="h2"
                inView
                text={t.discover.catalogTitle}
                className="font-display text-[28px] font-bold leading-[37px] text-[#f6f5fc]"
              />
              <p className="text-[14px] leading-[19px] text-[#b9b7c8]">
                {t.discover.catalogSubtitle}
              </p>
            </div>
            <p className="text-[13px] font-semibold leading-[17px] text-[#d7c3ff]">
              {t.discover.filmsCount(displayedTotal)}
            </p>
          </div>

          {/* Compact Search + Genre Filter Bar */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-[380px]">
              <img
                alt=""
                src={iconSearch}
                className="pointer-events-none absolute left-[14px] top-1/2 size-[20px] -translate-y-1/2"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.discover.searchPlaceholder}
                className="h-[42px] w-full rounded-[12px] border border-[#2a283b] bg-[#1a1a28] pl-[42px] pr-4 text-[14px] text-white placeholder:text-[#b9b7c8]/75 focus:border-[#8b5cf6] focus:outline-none"
              />
            </div>

            {!isSearching && genres.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedGenre('')}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    selectedGenre === ''
                      ? 'border-[#8b5cf6] bg-[#3c0091] text-[#e9ddff]'
                      : 'border-[#2a283b] bg-[#1a1a28] text-[#b9b7c8] hover:border-[#8b5cf6]/50 hover:text-white'
                  }`}
                >
                  {t.discover.allGenres}
                </button>
                {genres.slice(0, 7).map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(genre)}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                      selectedGenre === genre
                        ? 'border-[#8b5cf6] bg-[#3c0091] text-[#e9ddff]'
                        : 'border-[#2a283b] bg-[#1a1a28] text-[#b9b7c8] hover:border-[#8b5cf6]/50 hover:text-white'
                    }`}
                  >
                    {localizeGenre(genre, lang)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 6-Column Film Cards Grid */}
          {activeError ? (
            <BackendErrorBanner onRetry={catalog.refetch} />
          ) : isLoading ? (
            <CardsSkeleton count={12} variant="poster" />
          ) : displayedMovies.length === 0 ? (
            <div className="rounded-[16px] border border-[#2a283b] bg-[#141420] p-10 text-center">
              <p className="text-[14px] text-[#b9b7c8]">{t.home.noResults}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-[16px] sm:grid-cols-3 lg:grid-cols-6">
              {displayedMovies.map((movie) => (
                <PosterMovieCard
                  key={movie.id}
                  movie={movie}
                  variant="discover"
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!isSearching && catalog.total_pages > 1 && (
            <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#2a283b] pt-6">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="h-[40px] cursor-pointer rounded-[12px] border border-[#2a283b] bg-[#1a1a28] px-4 text-[13px] font-semibold text-white transition-colors hover:border-[#8b5cf6]/60 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.discover.previous}
              </button>

              <span className="text-[13px] font-medium text-[#b9b7c8]">
                {t.discover.pageOf(page, catalog.total_pages)}
              </span>

              <button
                type="button"
                disabled={page >= catalog.total_pages}
                onClick={() => {
                  setPage((p) => Math.min(catalog.total_pages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="h-[40px] cursor-pointer rounded-[12px] border border-[#2a283b] bg-[#1a1a28] px-4 text-[13px] font-semibold text-white transition-colors hover:border-[#8b5cf6]/60 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.discover.next}
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
