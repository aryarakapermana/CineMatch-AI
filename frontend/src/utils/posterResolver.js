/**
 * Maps any TMDB movie to one of the 6 atmospheric Figma posters as a fallback
 * when VITE_TMDB_API_KEY is not configured.
 */

import posterEclipse from '../assets/figma/poster-eclipse-protocol.png';
import posterNeon from '../assets/figma/poster-neon-horizon.png';
import posterObsidian from '../assets/figma/poster-obsidian-crown.png';
import posterEchoes from '../assets/figma/poster-echoes-of-glass.png';
import posterOrbital from '../assets/figma/poster-orbital-silence.png';
import posterMidnight from '../assets/figma/poster-midnight-sonata.png';

export const FIGMA_POSTERS = {
  eclipse: posterEclipse,
  neon: posterNeon,
  obsidian: posterObsidian,
  echoes: posterEchoes,
  orbital: posterOrbital,
  midnight: posterMidnight,
};

const POSTER_RING = [
  posterEclipse,
  posterNeon,
  posterObsidian,
  posterEchoes,
  posterOrbital,
  posterMidnight,
];

export function getFallbackPoster(movie) {
  if (!movie) return posterEclipse;
  const genres = Array.isArray(movie.genres)
    ? movie.genres.map((g) => g.toLowerCase())
    : [];
  const id = Number(movie.id) || 0;

  if (genres.includes('science fiction')) {
    return id % 2 === 0 ? posterEclipse : posterOrbital;
  }
  if (genres.includes('fantasy') || genres.includes('adventure')) {
    return id % 3 === 0 ? posterEclipse : posterObsidian;
  }
  if (genres.includes('crime') || genres.includes('action')) {
    return id % 2 === 0 ? posterNeon : posterObsidian;
  }
  if (genres.includes('mystery') || genres.includes('thriller') || genres.includes('horror')) {
    return id % 2 === 0 ? posterEchoes : posterNeon;
  }
  if (genres.includes('drama') || genres.includes('romance') || genres.includes('music')) {
    return posterMidnight;
  }

  return POSTER_RING[Math.abs(id) % POSTER_RING.length];
}

export function extractReleaseYear(releaseDate, fallback = 'TBA') {
  if (!releaseDate || typeof releaseDate !== 'string') return fallback;
  const year = releaseDate.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : fallback;
}
