import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import accountSignupAurora from '../assets/figma/account-signup-aurora.svg';
import posterEclipseProtocol from '../assets/figma/poster-eclipse-protocol.png';
import AuthShell from '../components/AuthShell';
import { useAuthWatchlist } from '../context/AuthWatchlistContext';
import { useLanguage } from '../context/LanguageContext';

export default function SignUp() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { signup } = useAuthWatchlist();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    if (password.trim().length < 8) {
      setErrorMsg(t.signup.passwordHint);
      return;
    }
    setSubmitting(true);
    try {
      await signup({ full_name: fullName, email, password });
      navigate('/watchlist');
    } catch (err) {
      if (err.status === 409) {
        setErrorMsg(t.authErrors.emailExists);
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
      posterSrc={posterEclipseProtocol}
      posterAlt="Eclipse Protocol"
      auroraSrc={accountSignupAurora}
      credit={t.signup.credit}
      panelTitle={t.signup.panelTitle}
      panelSubtitle={t.signup.panelSubtitle}
      title={t.signup.title}
      subtitle={t.signup.subtitle}
      errorMsg={errorMsg}
      onSubmit={handleSubmit}
      panelHeightClass="lg:h-[602px]"
      auroraTopOffsetClass="top-[598px]"
    >
      <div className="flex flex-col gap-[7px]">
        <label
          htmlFor="signup-name"
          className="text-[13px] font-semibold leading-[17px] text-[#f6f5fc]"
        >
          {t.signup.nameLabel}
        </label>
        <input
          id="signup-name"
          type="text"
          required
          minLength={2}
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder={t.signup.namePlaceholder}
          className="h-[46px] w-full rounded-[10px] border border-[#2a283b] bg-[#1a1a28] px-[13px] text-[14px] text-white placeholder:text-[#b9b7c8]/75 focus:border-[#9e75ff] focus:outline-none focus:ring-2 focus:ring-[#9e75ff]/25"
        />
      </div>

      <div className="flex flex-col gap-[7px]">
        <label
          htmlFor="signup-email"
          className="text-[13px] font-semibold leading-[17px] text-[#f6f5fc]"
        >
          {t.signup.emailLabel}
        </label>
        <input
          id="signup-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.signup.emailPlaceholder}
          className="h-[46px] w-full rounded-[10px] border border-[#2a283b] bg-[#1a1a28] px-[13px] text-[14px] text-white placeholder:text-[#b9b7c8]/75 focus:border-[#9e75ff] focus:outline-none focus:ring-2 focus:ring-[#9e75ff]/25"
        />
      </div>

      <div className="flex flex-col gap-[7px]">
        <label
          htmlFor="signup-password"
          className="text-[13px] font-semibold leading-[17px] text-[#f6f5fc]"
        >
          {t.signup.passwordLabel}
        </label>
        <input
          id="signup-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.signup.passwordPlaceholder}
          className="h-[46px] w-full rounded-[10px] border border-[#2a283b] bg-[#1a1a28] px-[13px] text-[14px] text-white placeholder:text-[#b9b7c8]/75 focus:border-[#9e75ff] focus:outline-none focus:ring-2 focus:ring-[#9e75ff]/25"
        />
        <p className="text-[12px] leading-[17px] text-[#b9b7c8]">
          {t.signup.passwordHint}
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 flex h-[46px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#9e75ff] px-[18px] text-[14px] font-semibold text-[#10091d] transition-colors hover:bg-[#b190ff] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? t.signup.submitting : t.signup.submit}
      </button>

      <div className="flex items-center justify-center gap-[6px] pt-1 text-[13px]">
        <span className="text-[#b9b7c8]">{t.signup.switchPrompt}</span>
        <Link
          to="/login"
          className="px-[4px] py-[5px] font-semibold text-[#d7c3ff] transition-colors hover:text-white"
        >
          {t.signup.switchLink}
        </Link>
      </div>
    </AuthShell>
  );
}
