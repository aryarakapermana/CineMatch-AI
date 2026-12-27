import { Link } from 'react-router-dom';
import iconStar from '../assets/figma/icon-star.svg';
import iconWatchlistAdd from '../assets/figma/icon-watchlist-add.svg';
import iconWatchlistCard from '../assets/figma/icon-watchlist-card.svg';
import { useAuthWatchlist } from '../context/AuthWatchlistContext';
import { useLanguage } from '../context/LanguageContext';
import { formatSimilarityPercent } from '../services/api';
import { localizeGenre } from '../i18n/translations';
import { extractReleaseYear } from '../utils/posterResolver';
import { SpotlightCard } from './MotionPrimitives';
import MoviePoster from './MoviePoster';

/**
 * Large 3:4 Editorial Featured Card (Homepage — Featured Cinema).
 */
export function FeaturedMovieCard({ movie }) {
  const { lang, t } = useLanguage();
  const { isInWatchlist, toggleWatchlist } = useAuthWatchlist();
  const saved = isInWatchlist(movie.id);
  const year = extractReleaseYear(movie.release_date, t.common.unknownYear);
  const primaryGenre = movie.genres?.[0]
    ? localizeGenre(movie.genres[0], lang)
    : t.common.defaultGenre;

  return (
    <SpotlightCard
      as="article"
      className="group flex flex-col rounded-[16px] border border-[#292938] bg-[#1a1a27] transition-all duration-300 hover:-translate-y-1 hover:border-[#8b5cf6]/50 hover:shadow-[0_12px_36px_rgba(139,92,246,0.16)]"
    >
      <Link to={`/movie/${movie.id}`} className="relative block aspect-[3/4] w-full overflow-hidden">
        <MoviePoster
          movie={movie}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090f] via-[#09090f]/45 via-50% to-transparent" />

        {/* Top-left rating badge */}
        <div className="absolute left-[12px] top-[12px] flex items-center gap-[4px] rounded-[6px] border border-[#292938] bg-[#12121c]/80 px-[10px] py-[5px] backdrop-blur-[12px]">
          <img alt="" src={iconStar} className="size-[14px] shrink-0" />
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.4px] text-white">
            {Number(movie.vote_average || 0).toFixed(1)}
          </span>
        </div>

        {/* Bottom metadata */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-[6px] p-[20px]">
          <p className="text-[12px] font-medium leading-[16px] tracking-[0.25px] text-[#e9ddff]">
            {primaryGenre} • {year}
          </p>
          <h3 className="font-display line-clamp-1 text-[20px] font-semibold leading-[28px] text-white">
            {movie.title}
          </h3>
          <p className="line-clamp-2 text-[14px] leading-[22px] text-[#a1a1aa]">
            {movie.overview || '—'}
          </p>
        </div>
      </Link>

      {/* Top-right Watchlist toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWatchlist(movie);
        }}
        aria-label={saved ? t.detail.inWatchlist : t.detail.addWatchlist}
        title={saved ? t.detail.inWatchlist : t.detail.addWatchlist}
        className={`absolute right-[12px] top-[12px] z-30 flex size-[36px] cursor-pointer items-center justify-center rounded-full border backdrop-blur-[12px] transition-colors ${
          saved
            ? 'border-[#8b5cf6] bg-[#3c0091]/90 text-white'
            : 'border-[#292938] bg-[#12121c]/80 text-white hover:border-[#8b5cf6]/70 hover:bg-[#3c0091]/60'
        }`}
      >
        <img alt="" src={iconWatchlistAdd} className="size-[18px]" />
      </button>
    </SpotlightCard>
  );
}

/**
 * Compact 2:3 Poster Card (Homepage Trending Now & Discover Catalog).
 */
export function PosterMovieCard({ movie, variant = 'trending' }) {
  const { lang, t } = useLanguage();
  const year = extractReleaseYear(movie.release_date, t.common.unknownYear);
  const primaryGenre = movie.genres?.[0]
    ? localizeGenre(movie.genres[0], lang)
    : t.common.defaultGenre;
  const isDiscover = variant === 'discover';

  return (
    <SpotlightCard
      spotlightSize={280}
      className={`group flex flex-col border transition-all duration-300 hover:-translate-y-1 hover:border-[#8b5cf6]/55 ${
        isDiscover
          ? 'rounded-[13px] border-[#2a283b] bg-[#1a1a28]'
          : 'rounded-[16px] border-[#292938] bg-[#1a1a27]'
      }`}
    >
      <Link to={`/movie/${movie.id}`} className="flex flex-1 flex-col">
      <div
        className={`relative w-full overflow-hidden bg-[#222232] ${
          isDiscover ? 'aspect-[182/225]' : 'aspect-[2/3]'
        }`}
      >
        <MoviePoster
          movie={movie}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {isDiscover ? (
          <div className="absolute left-[10px] top-[10px] rounded-[7px] border border-[#343044] bg-[#171420]/90 px-[8px] py-[4px] backdrop-blur-sm">
            <span className="text-[11px] font-semibold leading-[15px] text-[#ffd286]">
              ★ {Number(movie.vote_average || 0).toFixed(1)}
            </span>
          </div>
        ) : (
          <div className="absolute left-[10px] top-[10px] flex items-center gap-[4px] rounded-[6px] border border-[#292938] bg-[#12121c]/80 px-[9px] py-[3px] backdrop-blur-[12px]">
            <img alt="" src={iconStar} className="size-[14px] shrink-0" />
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.4px] text-white">
              {Number(movie.vote_average || 0).toFixed(1)}
            </span>
          </div>
        )}
      </div>

      <div
        className={
          isDiscover
            ? 'flex flex-col gap-[5px] px-[11px] py-[12px]'
            : 'flex flex-col gap-[4px] p-[12px]'
        }
      >
        <h3
          className={`font-display line-clamp-1 ${
            isDiscover
              ? 'text-[15px] font-bold leading-[20px] text-[#f6f5fc]'
              : 'text-[16px] font-semibold leading-[24px] text-white'
          }`}
        >
          {movie.title}
        </h3>
        <p
          className={
            isDiscover
              ? 'line-clamp-1 text-[11px] leading-[15px] text-[#b9b7c8]'
              : 'line-clamp-1 text-[12px] font-medium leading-[16px] tracking-[0.25px] text-[#a1a1aa]'
          }
        >
          {year} {isDiscover ? '·' : '•'} {primaryGenre}
        </p>
      </div>
      </Link>
    </SpotlightCard>
  );
}

/**
 * Horizontal Split AI Recommendation Card (AI Match & Movie Detail Similar Movies).
 */
export function RecommendationCard({ movie }) {
  const { lang, t } = useLanguage();
  const { isInWatchlist, toggleWatchlist } = useAuthWatchlist();
  const saved = isInWatchlist(movie.id);
  const year = extractReleaseYear(movie.release_date, t.common.unknownYear);
  const genreText = (movie.genres || [])
    .slice(0, 2)
    .map((g) => localizeGenre(g, lang))
    .join(', ');
  const pct = formatSimilarityPercent(movie.similarity_score, 1);

  return (
    <SpotlightCard
      as="article"
      spotlightSize={320}
      className="flex flex-col justify-between rounded-[16px] border border-[#292938] bg-[#1a1a27] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8b5cf6]/55 hover:shadow-[0_10px_30px_rgba(139,92,246,0.14)]"
    >
      <div className="flex gap-[16px] p-[16px]">
        <Link
          to={`/movie/${movie.id}`}
          className="relative h-[144px] w-[96px] shrink-0 overflow-hidden rounded-[12px] border border-[#292938] bg-[#222232]"
        >
          <MoviePoster
            movie={movie}
            className="size-full object-cover transition-transform duration-500 hover:scale-105"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-[#3c0091] px-[10px] py-[2px] text-[12px] font-medium leading-[16px] tracking-[0.4px] text-[#e9ddff]">
              {t.aiMatch.matchBadge(pct)}
            </span>
            <span className="shrink-0 text-[12px] font-medium leading-[16px] tracking-[0.4px] text-[#f59e0b]">
              ★ {Number(movie.vote_average || 0).toFixed(1)}
            </span>
          </div>

          <Link
            to={`/movie/${movie.id}`}
            className="font-display line-clamp-1 text-[16px] font-semibold leading-[22px] text-white transition-colors hover:text-[#e9ddff]"
          >
            {movie.title}
          </Link>

          <p className="line-clamp-1 text-[12px] font-medium leading-[16px] tracking-[0.25px] text-[#a1a1aa]">
            {year}
            {genreText ? ` • ${genreText}` : ''}
          </p>

          <p className="line-clamp-3 text-[13px] leading-[20px] text-[#a1a1aa]">
            {movie.overview || '—'}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#292938] bg-[#12121c] px-[16px] py-[12px]">
        <Link
          to={`/movie/${movie.id}`}
          className="text-[14px] font-semibold leading-[20px] tracking-[0.1px] text-[#e9ddff] transition-colors hover:text-white"
        >
          {t.aiMatch.viewDetails}
        </Link>

        <button
          type="button"
          onClick={() => toggleWatchlist(movie)}
          className={`flex cursor-pointer items-center gap-[6px] text-[12px] font-medium leading-[16px] tracking-[0.25px] transition-colors ${
            saved ? 'text-[#e9ddff]' : 'text-[#a1a1aa] hover:text-white'
          }`}
        >
          <img alt="" src={iconWatchlistCard} className="size-[18px]" />
          <span>{saved ? t.aiMatch.inWatchlist : t.aiMatch.watchlist}</span>
        </button>
      </div>
    </SpotlightCard>
  );
}

/**
 * Reusable loading skeletons matching dark cosmic surfaces.
 */
export function CardsSkeleton({ count = 6, variant = 'poster' }) {
  if (variant === 'featured') {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="aspect-[3/4] animate-pulse rounded-[16px] border border-[#292938] bg-[#1a1a27]"
          />
        ))}
      </div>
    );
  }

  if (variant === 'recommendation') {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="h-[227px] animate-pulse rounded-[16px] border border-[#292938] bg-[#1a1a27]"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="aspect-[2/3] animate-pulse rounded-[16px] border border-[#292938] bg-[#1a1a27]"
        />
      ))}
    </div>
  );
}

export function BackendErrorBanner({ message, onRetry }) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-start justify-between gap-4 rounded-[16px] border border-[#493168] bg-[#1a1428] p-5 sm:flex-row sm:items-center">
      <div>
        <p className="text-[14px] font-medium text-[#f6f5fc]">
          {message || t.common.backendError}
        </p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 cursor-pointer rounded-[10px] bg-[#8b5cf6] px-4 py-2 text-[13px] font-semibold text-[#09090f] transition-colors hover:bg-[#9e75ff]"
        >
          {t.common.retry}
        </button>
      )}
    </div>
  );
}
