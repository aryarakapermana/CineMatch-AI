import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import iconArrowRight from '../assets/figma/icon-arrow-right.svg';
import featuredAurora from '../assets/figma/featured-aurora-ambience.svg';
import trendingAurora from '../assets/figma/trending-aurora-ambience.svg';
import {
  AmbientAuraWash,
  AmbientSignalEmblem,
} from '../components/AmbientSignal';
import {
  BackendErrorBanner,
  CardsSkeleton,
  FeaturedMovieCard,
  PosterMovieCard,
} from '../components/MovieCards';
import MovieSearchCombobox from '../components/MovieSearchCombobox';
import { TextReveal } from '../components/MotionPrimitives';
import { useLanguage } from '../context/LanguageContext';
import { useMovieSearch, useTrendingMovies } from '../hooks/useMovies';
import { FIGMA_POSTERS } from '../utils/posterResolver';

const COLLAGE_POSTERS = [
  {
    src: FIGMA_POSTERS.midnight,
    alt: 'Midnight Sonata',
    className: 'left-0 right-[69.7%] top-[16px] border-[#292938]',
    dy: -5,
    peakTime: 0.3333,
  },
  {
    src: FIGMA_POSTERS.eclipse,
    alt: 'Eclipse Protocol',
    className:
      'left-[34.8%] right-[34.8%] top-[-12px] z-10 border-[#8b5cf6]/50 shadow-[0px_0px_32px_0px_rgba(139,92,246,0.22)]',
    dy: -7,
    peakTime: 0.425,
  },
  {
    src: FIGMA_POSTERS.neon,
    alt: 'Neon Horizon',
    className: 'left-[69.7%] right-0 top-[24px] border-[#292938]',
    dy: -5,
    peakTime: 0.5167,
  },
];

export default function Home() {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const { t } = useLanguage();
  const { items: trending, loading, error, refetch } = useTrendingMovies(12);

  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const { items: searchResults, loading: searching } = useMovieSearch(query, {
    limit: 6,
    delayMs: 220,
  });

  function handleHeroSubmit(e) {
    e.preventDefault();
    if (searchResults.length > 0) {
      navigate(`/ai-match?movieId=${searchResults[0].id}`);
      return;
    }
    if (query.trim()) {
      navigate(`/ai-match?q=${encodeURIComponent(query.trim())}`);
      return;
    }
    navigate('/ai-match');
  }

  const featuredMovies = trending.slice(0, 3);
  const trendingRow = trending.slice(3, 8);

  return (
    <main className="w-full bg-[#09090f]">
      {/* Hero Section */}
      <section className="relative w-full overflow-x-clip border-b border-[#292938]">
        <div className="relative mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:min-h-[446px] lg:py-[80px]">
          <AmbientAuraWash variant="hero" />

          <div className="pointer-events-none absolute right-[40px] top-0 hidden lg:block">
            <AmbientSignalEmblem variant="hero" />
          </div>

          <div className="relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy + Search CTA */}
            <div className="flex flex-col gap-[24px] lg:col-span-7">
              <h1 className="font-display text-[38px] font-bold leading-[1.14] tracking-[-1.5px] text-white sm:text-[48px] lg:text-[56px] lg:leading-[64px]">
                <TextReveal text={t.home.heroTitleLine1} className="block" />
                <TextReveal
                  text={t.home.heroTitleLine2}
                  delay={0.14}
                  className="block"
                />
              </h1>

              <p className="max-w-[656px] text-[16px] leading-[24px] text-[#a1a1aa]">
                {t.home.heroSubtitle}
              </p>

              <MovieSearchCombobox
                query={query}
                onQueryChange={setQuery}
                results={searchResults}
                searching={searching}
                dropdownOpen={dropdownOpen}
                onDropdownOpenChange={setDropdownOpen}
                onSelectMovie={(movie) => navigate(`/movie/${movie.id}`)}
                onSubmit={handleHeroSubmit}
                placeholder={t.home.searchPlaceholder}
                submitLabel={t.home.heroCta}
                showGenreInDropdown
                className="max-w-[672px] pt-[8px]"
              />
            </div>

            {/* Right Decorative Cinematic Poster Collage */}
            <div className="relative hidden h-[230px] lg:col-span-5 lg:block">
              {COLLAGE_POSTERS.map((poster) => (
                <motion.div
                  key={poster.alt}
                  style={{ transformOrigin: '50% 50%' }}
                  initial={{ y: 0 }}
                  animate={
                    prefersReduced ? { y: 0 } : { y: [0, poster.dy, 0] }
                  }
                  transition={{
                    duration: 4.8,
                    times: [0, poster.peakTime, 1],
                    ease: 'easeInOut',
                    repeat: Infinity,
                  }}
                  className={`absolute aspect-[2/3] overflow-hidden rounded-[16px] border bg-[#1a1a27] ${poster.className}`}
                >
                  <img
                    src={poster.src}
                    alt={poster.alt}
                    className="size-full object-cover"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Cinema Section */}
      <section className="relative mx-auto max-w-[1280px] overflow-x-clip px-4 py-[48px] sm:px-6">
        <img
          alt=""
          src={featuredAurora}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-[699.556px] w-[1280px] max-w-none opacity-95"
        />

        <div className="relative z-10 flex flex-col gap-[24px]">
          <div className="flex items-end justify-between gap-4">
            <div>
              <TextReveal
                as="h2"
                inView
                text={t.home.featuredTitle}
                className="font-display text-[24px] font-semibold leading-[32px] tracking-[-0.25px] text-white"
              />
              <p className="text-[14px] leading-[22px] text-[#a1a1aa]">
                {t.home.featuredSubtitle}
              </p>
            </div>

            <Link
              to="/discover"
              className="flex shrink-0 items-center gap-[4px] text-[14px] font-semibold leading-[20px] tracking-[0.1px] text-[#e9ddff] transition-colors hover:text-white"
            >
              <span>{t.home.exploreAll}</span>
              <img alt="" src={iconArrowRight} className="size-[18px]" />
            </Link>
          </div>

          {error ? (
            <BackendErrorBanner onRetry={refetch} />
          ) : loading ? (
            <CardsSkeleton count={3} variant="featured" />
          ) : (
            <div className="grid grid-cols-1 gap-[24px] md:grid-cols-3">
              {featuredMovies.map((movie) => (
                <FeaturedMovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trending Now Section */}
      <section className="relative mx-auto max-w-[1280px] overflow-x-clip px-4 py-[40px] sm:px-6">
        <img
          alt=""
          src={trendingAurora}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-[565.8px] w-[1280px] max-w-none opacity-95"
        />

        <div className="relative z-10 flex flex-col gap-[24px]">
          <div>
            <TextReveal
              as="h2"
              inView
              text={t.home.trendingTitle}
              className="font-display text-[24px] font-semibold leading-[32px] tracking-[-0.25px] text-white"
            />
            <p className="text-[14px] leading-[22px] text-[#a1a1aa]">
              {t.home.trendingSubtitle}
            </p>
          </div>

          {!error &&
            (loading ? (
              <CardsSkeleton count={5} variant="poster" />
            ) : (
              <div className="grid grid-cols-2 gap-[16px] sm:grid-cols-3 lg:grid-cols-5 lg:gap-[24px]">
                {trendingRow.map((movie) => (
                  <PosterMovieCard
                    key={movie.id}
                    movie={movie}
                    variant="trending"
                  />
                ))}
              </div>
            ))}
        </div>
      </section>
    </main>
  );
}
