import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthWatchlist } from '../context/AuthWatchlistContext';
import { useLanguage } from '../context/LanguageContext';
import CineMatchLogo from './CineMatchLogo';

export default function Navbar() {
  const location = useLocation();
  const { lang, t } = useLanguage();
  const { user, isAuthenticated, logout, switchLanguage, watchlistCount } =
    useAuthWatchlist();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t.nav.home, match: (p) => p === '/' },
    { to: '/discover', label: t.nav.discover, match: (p) => p === '/discover' },
    {
      to: '/ai-match',
      label: t.nav.aiMatch,
      match: (p) => p === '/ai-match' || p.startsWith('/movie/'),
    },
    {
      to: '/watchlist',
      label: t.nav.watchlist,
      badge: watchlistCount,
      match: (p) => p === '/watchlist',
    },
    { to: '/about', label: t.nav.about, match: (p) => p === '/about' },
  ];

  const isLoginActive = location.pathname === '/login';
  const isSignupActive = location.pathname === '/signup';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#292938] bg-[#12121c]/80 backdrop-blur-[12px]">
      <div className="mx-auto flex h-[64px] max-w-[1280px] items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-[10px] rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6]"
        >
          <CineMatchLogo size="nav" />
          <span className="font-display text-[18px] font-semibold leading-[26px] tracking-[-0.45px] text-white">
            CineMatch AI
          </span>
        </Link>

        {/* Primary Desktop Navigation */}
        <nav
          aria-label={t.nav.primaryNavAria}
          className="hidden items-center gap-6 lg:flex xl:gap-[32px]"
        >
          {navItems.map((item) => {
            const active = item.match(location.pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex h-[64px] items-center gap-[6px] text-[14px] font-semibold tracking-[0.1px] transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-[#a1a1aa] hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="inline-flex min-w-[24px] items-center justify-center rounded-full bg-[#8b5cf6] px-[8px] py-[2px] text-[12px] font-medium leading-[16px] tracking-[0.4px] text-[#09090f]">
                    {item.badge}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#8b5cf6]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Language Selector + Auth */}
        <div className="hidden items-center gap-[12px] lg:flex">
          <div
            role="group"
            aria-label={t.nav.languageAria}
            className="flex items-center gap-[2px] rounded-[10px] border border-[#3c3354] bg-[#161422] p-[3px]"
          >
            <button
              type="button"
              onClick={() => switchLanguage('en')}
              className={`flex h-[30px] w-[37px] cursor-pointer items-center justify-center rounded-[7px] text-[12px] font-semibold transition-colors ${
                lang === 'en'
                  ? 'bg-[#482c7d] text-[#f7efff]'
                  : 'text-[#b9b3cc] hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => switchLanguage('id')}
              className={`flex h-[30px] w-[37px] cursor-pointer items-center justify-center rounded-[7px] text-[12px] font-semibold transition-colors ${
                lang === 'id'
                  ? 'bg-[#482c7d] text-[#f7efff]'
                  : 'text-[#b9b3cc] hover:text-white'
              }`}
            >
              ID
            </button>
          </div>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="max-w-[140px] truncate rounded-[10px] border border-[#3c3354] bg-[#1a1a27] px-3 py-[7px] text-[13px] font-medium text-[#e9ddff]">
                {user.full_name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="cursor-pointer rounded-[12px] border border-[#292938] bg-[#1a1a27] px-[14px] py-[8px] text-[13px] font-semibold text-[#a1a1aa] transition-colors hover:border-[#3c3354] hover:text-white"
              >
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className={`flex items-center justify-center px-[16px] py-[8px] text-[14px] font-semibold tracking-[0.1px] transition-colors ${
                  isLoginActive
                    ? 'rounded-[10px] bg-[#3e266c] text-[#f7edff]'
                    : 'rounded-[12px] text-[#a1a1aa] hover:text-white'
                }`}
              >
                {t.nav.login}
              </Link>
              <Link
                to="/signup"
                className={`flex items-center justify-center border border-[#292938] px-[17px] py-[8px] text-[14px] font-semibold tracking-[0.1px] transition-colors ${
                  isSignupActive
                    ? 'rounded-[10px] bg-[#3e266c] text-[#f7edff]'
                    : 'rounded-[12px] bg-[#1a1a27] text-white hover:border-[#3c3354] hover:bg-[#222232]'
                }`}
              >
                {t.nav.signUp}
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="flex items-center gap-[2px] rounded-[10px] border border-[#3c3354] bg-[#161422] p-[2px]">
            <button
              type="button"
              onClick={() => switchLanguage('en')}
              className={`h-[26px] w-[30px] rounded-[6px] text-[11px] font-semibold ${
                lang === 'en' ? 'bg-[#482c7d] text-[#f7efff]' : 'text-[#b9b3cc]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => switchLanguage('id')}
              className={`h-[26px] w-[30px] rounded-[6px] text-[11px] font-semibold ${
                lang === 'id' ? 'bg-[#482c7d] text-[#f7efff]' : 'text-[#b9b3cc]'
              }`}
            >
              ID
            </button>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={t.nav.toggleMenuAria}
            className="flex size-9 items-center justify-center rounded-[10px] border border-[#292938] bg-[#1a1a27] text-white"
          >
            <span className="text-lg leading-none">{mobileOpen ? '×' : '☰'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#292938] bg-[#12121c] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = item.match(location.pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-[10px] px-3 py-2.5 text-[14px] font-semibold ${
                    active
                      ? 'bg-[#3c0091]/40 text-white'
                      : 'text-[#a1a1aa] hover:bg-[#1a1a27] hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="rounded-full bg-[#8b5cf6] px-2 py-0.5 text-[12px] font-medium text-[#09090f]">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-[#292938] pt-4">
            {isAuthenticated ? (
              <>
                <span className="flex-1 truncate text-[13px] font-medium text-[#e9ddff]">
                  {user.full_name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="rounded-[10px] border border-[#292938] bg-[#1a1a27] px-3 py-2 text-[13px] font-semibold text-white"
                >
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-[10px] border border-[#292938] py-2 text-center text-[14px] font-semibold text-[#a1a1aa]"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-[10px] bg-[#8b5cf6] py-2 text-center text-[14px] font-semibold text-[#09090f]"
                >
                  {t.nav.signUp}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
