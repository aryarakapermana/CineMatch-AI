import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useMovieArtwork } from '../hooks/useMovies';
import { getFallbackPoster } from '../utils/posterResolver';

/**
 * Renders a movie's real TMDB poster/backdrop from the backend API (`poster_url` / `backdrop_url`),
 * optionally augmented by `VITE_TMDB_API_KEY`, and gracefully falls back to the genre-matched
 * cinematic Figma artwork if missing or if the image fails to load.
 */
export default function MoviePoster({
  movie,
  useBackdrop = false,
  className = 'size-full object-cover',
}) {
  const { t } = useLanguage();
  const apiPrimary = useBackdrop
    ? movie?.backdrop_url || movie?.poster_url || ''
    : movie?.poster_url || movie?.backdrop_url || '';

  const needsDynamicLookup = !apiPrimary;
  const dynamicArtwork = useMovieArtwork(needsDynamicLookup ? movie?.id : null);

  const preferredSrc =
    apiPrimary ||
    (useBackdrop
      ? dynamicArtwork?.backdropUrl || dynamicArtwork?.posterUrl
      : dynamicArtwork?.posterUrl) ||
    getFallbackPoster(movie);

  const [imgSrc, setImgSrc] = useState(preferredSrc);

  useEffect(() => {
    setImgSrc(preferredSrc);
  }, [preferredSrc]);

  return (
    <img
      src={imgSrc}
      alt={t.common.posterAlt(movie?.title)}
      loading="lazy"
      onError={() => {
        const fallback = getFallbackPoster(movie);
        if (imgSrc !== fallback) {
          setImgSrc(fallback);
        }
      }}
      className={className}
    />
  );
}
