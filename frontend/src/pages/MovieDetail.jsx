import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import iconStar from '../assets/figma/icon-star.svg';
import iconWatchlistAdd from '../assets/figma/icon-watchlist-add.svg';
import aiResultsStarlight from '../assets/figma/ai-results-starlight.svg';
import {
  BackendErrorBanner,
  CardsSkeleton,
  RecommendationCard,
} from '../components/MovieCards';
import { SpotlightCard, TextReveal } from '../components/MotionPrimitives';
import MoviePoster from '../components/MoviePoster';
import { useAuthWatchlist } from '../context/AuthWatchlistContext';
import { useLanguage } from '../context/LanguageContext';
import { useMovieDetailWithRecommendations } from '../hooks/useMovies';
import { localizeGenre } from '../i18n/translations';
import { extractReleaseYear } from '../utils/posterResolver';

export default function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const { token, isInWatchlist, toggleWatchlist } = useAuthWatchlist();

  const { movie, recommendations, loading, error, refetch } =
    useMovieDetailWithRecommendations(id, 6, token);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <div className="h-[360px] animate-pulse rounded-[20px] border border-[#2a283b] bg-[#141420]" />
        <div className="mt-10">
          <CardsSkeleton count={6} variant="recommendation" />
        </div>
      </main>
    );
  }

  if (error?.status === 404 || (!loading && !error && !movie)) {
    return (
      <main className="mx-auto flex max-w-[1280px] flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <h1 className="font-display text-[32px] font-bold text-white">
          {t.detail.notFoundTitle}
        </h1>
        <p className="text-[15px] text-[#b9b7c8]">{t.detail.notFoundDesc}</p>
        <Link
          to="/"
          className="mt-2 rounded-[12px] bg-[#9e75ff] px-5 py-3 text-[14px] font-semibold text-[#10091d]"
        >
          {t.detail.backHome}
        </Link>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <BackendErrorBanner onRetry={refetch} />
      </main>
    );
  }

  const saved = isInWatchlist(movie.id);
  const year = extractReleaseYear(movie.release_date, t.common.unknownYear);

  return (
    <main className="min-h-[calc(100vh-150px)] w-full bg-[#09090f]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-[40px] px-4 py-[36px] sm:px-6">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#292938] bg-[#141420] px-3.5 py-2 text-[13px] font-semibold text-[#b9b7c8] transition-colors hover:border-[#8b5cf6]/50 hover:text-white"
          >
            <span>←</span>
            <span>{t.detail.back}</span>
          </button>
        </div>

        {/* Hero Detail Card */}
        <SpotlightCard
          as="section"
          spotlightSize={480}
          className="rounded-[20px] border border-[#2a283b] bg-[#141420] p-6 sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[270px_1fr]">
            {/* Poster */}
            <div className="mx-auto aspect-[2/3] w-full max-w-[270px] overflow-hidden rounded-[16px] border border-[#292938] bg-[#1a1a27] shadow-[0_0_32px_rgba(139,92,246,0.16)]">
              <MoviePoster movie={movie} className="size-full object-cover" />
            </div>

            {/* Metadata */}
            <div className="flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                {/* Genres */}
                <div className="flex flex-wrap items-center gap-2">
                  {(movie.genres || []).map((g) => (
                    <span
                      key={g}
                      className="rounded-full border border-[#493168] bg-[#2b1d45] px-3 py-1 text-[12px] font-medium text-[#d7c3ff]"
                    >
                      {localizeGenre(g, lang)}
                    </span>
                  ))}
                </div>

                <TextReveal
                  as="h1"
                  text={movie.title}
                  className="font-display text-[32px] font-bold leading-[1.15] tracking-[-0.5px] text-white sm:text-[42px]"
                />

                {/* Meta Stats Row */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-[#b9b7c8]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <img alt="" src={iconStar} className="size-[14px]" />
                    {Number(movie.vote_average || 0).toFixed(1)}
                    <span className="font-normal text-[#a1a1aa]">
                      ({Number(movie.vote_count || 0).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')} {t.detail.votes})
                    </span>
                  </span>

                  <span>
                    <strong className="font-semibold text-[#e9ddff]">
                      {t.detail.releaseDate}:
                    </strong>{' '}
                    {movie.release_date || year}
                  </span>

                  {movie.director && (
                    <span>
                      <strong className="font-semibold text-[#e9ddff]">
                        {t.detail.director}:
                      </strong>{' '}
                      {movie.director}
                    </span>
                  )}
                </div>

                {/* Overview */}
                <div className="flex flex-col gap-1.5 pt-1">
                  <h2 className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#d7c3ff]">
                    {t.detail.synopsis}
                  </h2>
                  <p className="max-w-[760px] text-[15px] leading-[25px] text-[#b9b7c8]">
                    {movie.overview || '—'}
                  </p>
                </div>

                {/* Cast */}
                {movie.cast && movie.cast.length > 0 && (
                  <div className="flex flex-col gap-2 pt-1">
                    <h2 className="text-[12px] font-semibold uppercase tracking-[0.8px] text-[#d7c3ff]">
                      {t.detail.cast}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {movie.cast.slice(0, 5).map((actor) => (
                        <span
                          key={actor}
                          className="rounded-[10px] border border-[#292938] bg-[#1a1a27] px-3 py-1.5 text-[13px] font-medium text-[#f6f5fc]"
                        >
                          {actor}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={`/ai-match?movieId=${movie.id}`}
                  className="inline-flex h-[46px] items-center justify-center rounded-[12px] bg-[#9e75ff] px-5 text-[14px] font-semibold text-[#10091d] shadow-[0px_3px_18px_0px_rgba(139,92,246,0.3)] transition-colors hover:bg-[#b190ff]"
                >
                  {t.detail.findSimilar}
                </Link>

                <button
                  type="button"
                  onClick={() => toggleWatchlist(movie)}
                  className={`inline-flex h-[46px] cursor-pointer items-center gap-2 rounded-[12px] border px-5 text-[14px] font-semibold transition-colors ${
                    saved
                      ? 'border-[#8b5cf6] bg-[#3c0091] text-[#e9ddff]'
                      : 'border-[#2a283b] bg-[#1a1a28] text-white hover:border-[#8b5cf6]/60'
                  }`}
                >
                  <img alt="" src={iconWatchlistAdd} className="size-[18px]" />
                  <span>
                    {saved ? t.detail.inWatchlist : t.detail.addWatchlist}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* AI Similar Movies Section */}
        <section className="relative flex flex-col gap-[24px]">
          <img
            alt=""
            src={aiResultsStarlight}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 hidden h-[80px] w-[462px] max-w-none lg:block"
          />

          <div className="relative z-10">
            <TextReveal
              as="h2"
              inView
              text={t.detail.similarTitle}
              className="font-display text-[24px] font-semibold leading-[32px] tracking-[-0.25px] text-white"
            />
            <p className="text-[14px] leading-[22px] text-[#a1a1aa]">
              {t.detail.similarSubtitle(movie.title)}
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-[24px] md:grid-cols-2 lg:grid-cols-3">
            {recommendations.map((rec) => (
              <RecommendationCard key={rec.id} movie={rec} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
