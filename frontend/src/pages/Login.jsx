import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import accountLoginAurora from '../assets/figma/account-login-aurora.svg';
import posterNeonHorizon from '../assets/figma/poster-neon-horizon.png';
import AuthShell from '../components/AuthShell';
import { useAuthWatchlist } from '../context/AuthWatchlistContext';
import { useLanguage } from '../context/LanguageContext';

export default function Login() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { login } = useAuthWatchlist();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate('/watchlist');
    } catch (err) {
      if (err.status === 401) {
        setErrorMsg(t.authErrors.invalidCredentials);
      } else if (err.status === 422) {
        setErrorMsg(t.authErrors.invalidInput);
      } else {
        setErrorMsg(t.authErrors.unavailable);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      posterSrc={posterNeonHorizon}
      posterAlt="Neon Horizon"
      auroraSrc={accountLoginAurora}
      credit={t.login.credit}
      panelTitle={t.login.panelTitle}
      panelSubtitle={t.login.panelSubtitle}
      title={t.login.title}
      subtitle={t.login.subtitle}
      errorMsg={errorMsg}
      onSubmit={handleSubmit}
      panelHeightClass="lg:h-[562px]"
      auroraTopOffsetClass="top-[558px]"
    >
      <div className="flex flex-col gap-[7px]">
        <label
          htmlFor="login-email"
          className="text-[13px] font-semibold leading-[17px] text-[#f6f5fc]"
        >
          {t.login.emailLabel}
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.login.emailPlaceholder}
          className="h-[46px] w-full rounded-[10px] border border-[#2a283b] bg-[#1a1a28] px-[13px] text-[14px] text-white placeholder:text-[#b9b7c8]/75 focus:border-[#9e75ff] focus:outline-none focus:ring-2 focus:ring-[#9e75ff]/25"
        />
      </div>

      <div className="flex flex-col gap-[7px]">
        <label
          htmlFor="login-password"
          className="text-[13px] font-semibold leading-[17px] text-[#f6f5fc]"
        >
          {t.login.passwordLabel}
        </label>
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.login.passwordPlaceholder}
          className="h-[46px] w-full rounded-[10px] border border-[#2a283b] bg-[#1a1a28] px-[13px] text-[14px] text-white placeholder:text-[#b9b7c8]/75 focus:border-[#9e75ff] focus:outline-none focus:ring-2 focus:ring-[#9e75ff]/25"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 flex h-[46px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#9e75ff] px-[18px] text-[14px] font-semibold text-[#10091d] transition-colors hover:bg-[#b190ff] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? t.login.submitting : t.login.submit}
      </button>

      <div className="flex items-center justify-center gap-[6px] pt-1 text-[13px]">
        <span className="text-[#b9b7c8]">{t.login.switchPrompt}</span>
        <Link
          to="/signup"
          className="px-[4px] py-[5px] font-semibold text-[#d7c3ff] transition-colors hover:text-white"
        >
          {t.login.switchLink}
        </Link>
      </div>
    </AuthShell>
  );
}
