import accountFooterHorizon from '../assets/figma/account-footer-horizon.svg';
import CineMatchLogo from './CineMatchLogo';

/**
 * Shared two-column cosmic auth shell used by Login and Sign Up pages.
 */
export default function AuthShell({
  posterSrc,
  posterAlt,
  auroraSrc,
  credit,
  panelTitle,
  panelSubtitle,
  title,
  subtitle,
  errorMsg,
  onSubmit,
  panelHeightClass = 'lg:h-[562px]',
  auroraTopOffsetClass = 'top-[558px]',
  children,
}) {
  return (
    <main className="relative min-h-[calc(100vh-150px)] w-full overflow-x-clip bg-[#0a0a10]">
      <img
        alt=""
        src={accountFooterHorizon}
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 ${auroraTopOffsetClass} h-[102px] w-[1280px] max-w-none -translate-x-1/2`}
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-[48px] sm:px-6 lg:px-[48px]">
        <div className="relative flex flex-col overflow-hidden rounded-[20px] border border-[#2a283b] bg-[#141420] lg:flex-row">
          {/* Left Cinematic Welcome Panel */}
          <div
            className={`relative flex min-h-[280px] w-full flex-col justify-end gap-[12px] overflow-hidden p-[33px] ${panelHeightClass} lg:w-[500px] lg:shrink-0`}
          >
            <img
              alt={posterAlt}
              src={posterSrc}
              className="pointer-events-none absolute inset-0 size-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(180deg, rgba(11, 11, 18, 0.04) 0%, rgba(11, 11, 18, 0.18) 37%, rgba(11, 11, 18, 0.78) 70%, rgba(11, 11, 18, 0.99) 100%)',
              }}
            />

            <span className="relative z-10 inline-flex w-fit rounded-[8px] border border-[#4a3269] bg-[#201633] px-[9px] py-[5px] text-[11px] font-semibold leading-[15px] text-[#d7c3ff]">
              {credit}
            </span>
            <h2 className="font-display relative z-10 text-[30px] font-bold leading-[36px] text-[#f6f5fc] sm:text-[36px] sm:leading-[40px]">
              {panelTitle}
            </h2>
            <p className="relative z-10 text-[14px] leading-[22px] text-[#e0dcec]">
              {panelSubtitle}
            </p>
          </div>

          {/* Right Form Area */}
          <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-10 sm:px-[40px] sm:py-[30px]">
            <img
              alt=""
              src={auroraSrc}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 h-full w-[682px] max-w-none"
            />

            <form
              onSubmit={onSubmit}
              className="relative z-10 flex w-full max-w-[408px] flex-col gap-[16px]"
            >
              <div className="flex flex-col gap-[5px]">
                <CineMatchLogo size="auth" />
                <h1 className="font-display pt-1 text-[34px] font-bold leading-[41px] text-[#f6f5fc]">
                  {title}
                </h1>
                <p className="text-[14px] leading-[21px] text-[#b9b7c8]">
                  {subtitle}
                </p>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-[10px] border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-[13px] text-red-200"
                >
                  {errorMsg}
                </div>
              )}

              {children}
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
