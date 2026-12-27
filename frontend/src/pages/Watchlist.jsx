import { Link } from 'react-router-dom';
import catalogAurora from '../assets/figma/discover-catalog-aurora.svg';
import iconStar from '../assets/figma/icon-star.svg';
import { CardsSkeleton } from '../components/MovieCards';
import { SpotlightCard, TextReveal } from '../components/MotionPrimitives';
import MoviePoster from '../components/MoviePoster';
import { useAuthWatchlist } from '../context/AuthWatchlistContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeGenre } from '../i18n/translations';
import { extractReleaseYear } from '../utils/posterResolver';

export default function Watchlist() {
  const { lang, t } = useLanguage();
  const {
    isAuthenticated,
    watchlistItems,
    watchlistLoading,
    toggleWatchlist,
  } = useAuthWatchlist();

  return (
    <main className="relative min-h-[calc(100vh-150px)] w-full overflow-x-clip bg-[#0a0a10]">
      <img
        alt=""
        src={catalogAurora}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[220px] h-[424px] w-[1280px] max-w-none -translate-x-1/2 opacity-80"
      />

      <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-[28px] px-4 py-[48px] sm:px-6 lg:px-[48px]">
        {/* Header Panel */}
        <section className="flex flex-col justify-between gap-4 rounded-[20px] border border-[#2a283b] bg-[#141420] p-6 sm:flex-row sm:items-center sm:p-[32px]">
          <div className="flex flex-col gap-1.5">
            <p className="text-[12px] font-semibold tracking-[0.5px] text-[#d7c3ff]">
              {t.watchlist.eyebrow}
            </p>
            <TextReveal
              as="h1"
              text={t.watchlist.title}
              className="font-display text-[32px] font-bold leading-[1.15] text-[#f6f5fc] sm:text-[38px]"
            />
            <p className="text-[14px] text-[#b9b7c8]">
              {t.watchlist.subtitle}
              {!isAuthenticated && (
                <span className="ml-1 text-[#d7c3ff]">
                  {t.watchlist.guestHint}
                </span>
              )}
            </p>
          </div>

          {!isAuthenticated && (
            <Link
              to="/login"
              className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-[12px] bg-[#9e75ff] px-5 text-[14px] font-semibold text-[#10091d] transition-colors hover:bg-[#b190ff]"
            >
              {t.watchlist.loginPromptCta}
            </Link>
          )}
        </section>

        {/* Watchlist Items */}
        {watchlistLoading ? (
          <CardsSkeleton count={6} variant="recommendation" />
        ) : watchlistItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[20px] border border-[#2a283b] bg-[#141420] px-6 py-16 text-center">
            <h2 className="font-display text-[22px] font-bold text-[#f6f5fc]">
              {t.watchlist.emptyTitle}
            </h2>
            <p className="max-w-[440px] text-[14px] text-[#b9b7c8]">
              {t.watchlist.emptyDesc}
            </p>
            <Link
              to="/discover"
              className="mt-2 inline-flex h-[44px] items-center justify-center rounded-[12px] bg-[#9e75ff] px-5 text-[14px] font-semibold text-[#10091d] transition-colors hover:bg-[#b190ff]"
            >
              {t.watchlist.browseBtn}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-[20px] md:grid-cols-2 lg:grid-cols-3">
            {watchlistItems.map((movie) => {
              const year = extractReleaseYear(
                movie.release_date,
                t.common.unknownYear
              );
              const genreText = (movie.genres || [])
                .slice(0, 2)
                .map((g) => localizeGenre(g, lang))
                .join(', ');

              return (
                <SpotlightCard
                  as="article"
                  key={movie.id}
                  spotlightSize={320}
                  className="flex flex-col justify-between rounded-[16px] border border-[#292938] bg-[#1a1a27] transition-all hover:border-[#8b5cf6]/50"
                >
                  <div className="flex gap-[16px] p-[16px]">
                    <Link
                      to={`/movie/${movie.id}`}
                      className="h-[138px] w-[92px] shrink-0 overflow-hidden rounded-[12px] border border-[#292938] bg-[#222232]"
                    >
                      <MoviePoster movie={movie} className="size-full object-cover" />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
                      <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#f59e0b]">
                        <img alt="" src={iconStar} className="size-[14px]" />
                        <span>{Number(movie.vote_average || 0).toFixed(1)}</span>
                      </div>

                      <Link
                        to={`/movie/${movie.id}`}
                        className="font-display line-clamp-1 text-[17px] font-semibold text-white hover:text-[#e9ddff]"
                      >
                        {movie.title}
                      </Link>

                      <p className="line-clamp-1 text-[12px] text-[#a1a1aa]">
                        {year}
                        {genreText ? ` • ${genreText}` : ''}
                      </p>

                      <p className="line-clamp-3 text-[13px] leading-[19px] text-[#a1a1aa]">
                        {movie.overview || '—'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#292938] bg-[#12121c] px-[16px] py-[12px]">
                    <Link
                      to={`/ai-match?movieId=${movie.id}`}
                      className="text-[13px] font-semibold text-[#e9ddff] hover:text-white"
                    >
                      {t.watchlist.findSimilar} →
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWatchlist(movie)}
                      className="cursor-pointer text-[12px] font-medium text-[#a1a1aa] transition-colors hover:text-red-300"
                    >
                      {t.watchlist.remove}
                    </button>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
