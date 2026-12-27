import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import iconSearch from '../assets/figma/icon-search.svg';
import { useLanguage } from '../context/LanguageContext';
import { localizeGenre } from '../i18n/translations';
import { extractReleaseYear } from '../utils/posterResolver';

/**
 * Reusable live-search combobox + glowing violet submit CTA shared by Home and AI Match.
 */
export default function MovieSearchCombobox({
  query,
  onQueryChange,
  results,
  searching,
  dropdownOpen,
  onDropdownOpenChange,
  onSelectMovie,
  onSubmit,
  placeholder,
  submitLabel,
  showGenreInDropdown = false,
  inputPaddingLeft = 'pl-[48px]',
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const { lang, t } = useLanguage();
  const containerRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onDropdownOpenChange(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [onDropdownOpenChange]);

  return (
    <form
      onSubmit={onSubmit}
      ref={containerRef}
      className={`relative flex flex-col gap-[12px] sm:flex-row sm:items-center ${className}`}
    >
      <div className="relative flex-1">
        <img
          alt=""
          src={iconSearch}
          className="pointer-events-none absolute left-[16px] top-1/2 size-[20px] -translate-y-1/2"
        />
        <input
          type="text"
          value={query}
          onFocus={() => onDropdownOpenChange(true)}
          onChange={(e) => {
            onQueryChange(e.target.value);
            onDropdownOpenChange(true);
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className={`h-[54px] w-full rounded-[16px] border border-[#292938] bg-[#1a1a27] ${inputPaddingLeft} pr-4 text-[16px] text-white placeholder:text-[#a1a1aa] focus:border-[#8b5cf6] focus:outline-none focus:ring-2 focus:ring-[#8b5cf6]/30`}
        />

        {dropdownOpen && query.trim().length > 0 && (
          <div className="absolute inset-x-0 top-[60px] z-30 overflow-hidden rounded-[16px] border border-[#292938] bg-[#141420] shadow-2xl">
            {searching ? (
              <p className="px-4 py-3 text-[13px] text-[#a1a1aa]">
                {t.home.searching}
              </p>
            ) : results.length === 0 ? (
              <p className="px-4 py-3 text-[13px] text-[#a1a1aa]">
                {t.home.noResults}
              </p>
            ) : (
              <ul className="divide-y divide-[#292938]">
                {results.map((movie) => {
                  const year = extractReleaseYear(
                    movie.release_date,
                    t.common.unknownYear
                  );
                  const genre =
                    showGenreInDropdown && movie.genres?.[0]
                      ? localizeGenre(movie.genres[0], lang)
                      : '';
                  return (
                    <li key={movie.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onDropdownOpenChange(false);
                          onSelectMovie(movie);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#1a1a27]"
                      >
                        <div className="min-w-0">
                          <p className="font-display truncate text-[14px] font-semibold text-white">
                            {movie.title}
                          </p>
                          <p className="truncate text-[12px] text-[#a1a1aa]">
                            {year}
                            {genre ? ` • ${genre}` : ''}
                            {movie.director ? ` • ${movie.director}` : ''}
                          </p>
                        </div>
                        <span className="shrink-0 text-[12px] font-medium text-[#f59e0b]">
                          ★ {Number(movie.vote_average || 0).toFixed(1)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      <motion.button
        type="submit"
        initial={{
          boxShadow: '0px 0px 24px 0px rgba(139, 92, 246, 0.28)',
        }}
        animate={
          prefersReduced
            ? { boxShadow: '0px 0px 24px 0px rgba(139, 92, 246, 0.28)' }
            : {
                boxShadow: [
                  '0px 0px 24px 0px rgba(139, 92, 246, 0.28)',
                  '0px 0px 32px 0px rgba(139, 92, 246, 0.28)',
                  '0px 0px 24px 0px rgba(139, 92, 246, 0.28)',
                ],
              }
        }
        transition={{
          boxShadow: {
            duration: 4.8,
            times: [0, 0.5, 1],
            ease: 'easeInOut',
            repeat: Infinity,
          },
        }}
        className="flex h-[54px] shrink-0 cursor-pointer items-center justify-center rounded-[16px] bg-[#8b5cf6] px-[24px] text-[14px] font-semibold tracking-[0.1px] text-[#09090f] transition-colors hover:bg-[#9e75ff]"
      >
        {submitLabel}
      </motion.button>
    </form>
  );
}
