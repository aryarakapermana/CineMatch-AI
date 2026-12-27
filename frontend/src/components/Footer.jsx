import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import CineMatchLogo from './CineMatchLogo';

export default function Footer() {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <div className="w-full pt-[48px]">
      <footer className="w-full border-t border-[#292938] bg-[#12121c]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-5 px-6 py-[28px] sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="CineMatch AI" className="shrink-0">
              <CineMatchLogo size="nav" />
            </Link>
            <div className="flex flex-col">
              <p className="font-display text-[14px] font-semibold leading-[20px] text-white">
                CineMatch AI © {currentYear} Arya Raka Permana All rights reserved.
              </p>
              <p className="text-[12px] font-medium leading-[18px] tracking-[0.2px] text-[#a1a1aa]">
                {t.footer.tagline.replace(/^•\s*/, '')}
              </p>
            </div>
          </div>

          <nav
            aria-label={t.footer.navAria}
            className="flex flex-wrap items-center gap-[24px]"
          >
            <Link
              to="/discover"
              className="text-[12px] font-medium leading-[16px] tracking-[0.25px] text-[#a1a1aa] transition-colors hover:text-white"
            >
              {t.footer.discover}
            </Link>
            <Link
              to="/ai-match"
              className="text-[12px] font-medium leading-[16px] tracking-[0.25px] text-[#a1a1aa] transition-colors hover:text-white"
            >
              {t.footer.aiMatch}
            </Link>
            <Link
              to="/watchlist"
              className="text-[12px] font-medium leading-[16px] tracking-[0.25px] text-[#a1a1aa] transition-colors hover:text-white"
            >
              {t.footer.watchlist}
            </Link>
            <Link
              to="/about"
              className="text-[12px] font-medium leading-[16px] tracking-[0.25px] text-[#a1a1aa] transition-colors hover:text-white"
            >
              {t.footer.about}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
