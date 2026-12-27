import { Link } from 'react-router-dom';
import aboutAuraRing1 from '../assets/figma/about-aura-ring-1.svg';
import aboutAuraRing2 from '../assets/figma/about-aura-ring-2.svg';
import aboutStarlight from '../assets/figma/about-starlight-centerpiece.svg';
import aboutStepsAurora from '../assets/figma/about-steps-aurora.svg';
import aboutVioletAtmosphere from '../assets/figma/about-violet-atmosphere.svg';
import CineMatchLogo from '../components/CineMatchLogo';
import { SpotlightCard, TextReveal } from '../components/MotionPrimitives';
import { useLanguage } from '../context/LanguageContext';

export default function About() {
  const { t } = useLanguage();

  return (
    <main className="relative min-h-[calc(100vh-150px)] w-full overflow-x-clip bg-[#0a0a10]">
      <img
        alt=""
        src={aboutStepsAurora}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[338px] h-[325px] w-[1280px] max-w-none -translate-x-1/2"
      />

      <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-[26px] px-4 py-[48px] sm:px-6 lg:px-[48px]">
        {/* About CineMatch Hero Card */}
        <SpotlightCard
          as="section"
          spotlightSize={460}
          className="flex flex-col items-center gap-[32px] rounded-[20px] border border-[#2a283b] bg-[#141420] p-6 sm:p-[36px] lg:flex-row lg:gap-[48px]"
        >
          <div className="flex flex-1 flex-col gap-[12px]">
            <p className="text-[12px] font-semibold leading-[16px] tracking-[0.5px] text-[#d7c3ff]">
              {t.about.eyebrow}
            </p>
            <TextReveal
              as="h1"
              text={t.about.title}
              className="font-display text-[34px] font-bold leading-[1.14] text-[#f6f5fc] sm:text-[44px] sm:leading-[50px]"
            />
            <p className="text-[16px] leading-[24px] text-[#b9b7c8]">
              {t.about.description}
            </p>
          </div>

          {/* CineMatch Signal Display */}
          <div
            aria-hidden="true"
            className="relative flex h-[200px] w-[310px] shrink-0 items-center justify-center overflow-hidden"
          >
            <div className="absolute left-[43px] top-[44px] h-[112px] w-[225px]">
              <div className="absolute inset-[-53.57%_-26.67%]">
                <img alt="" src={aboutVioletAtmosphere} className="block max-w-none" />
              </div>
            </div>
            <img
              alt=""
              src={aboutAuraRing1}
              className="absolute left-[77px] top-[22px] size-[156px] max-w-none"
            />
            <img
              alt=""
              src={aboutAuraRing2}
              className="absolute left-[92px] top-[37px] size-[126px] max-w-none"
            />
            <img
              alt=""
              src={aboutStarlight}
              className="absolute left-0 top-0 h-[200px] w-[310px] max-w-none"
            />
            <CineMatchLogo size="about" className="relative z-10" />
          </div>
        </SpotlightCard>

        {/* How It Works */}
        <section className="flex flex-col gap-[14px]">
          <TextReveal
            as="h2"
            inView
            text={t.about.howItWorks}
            className="font-display text-[28px] font-bold leading-[37px] text-[#f6f5fc]"
          />

          <div className="grid grid-cols-1 gap-[16px] md:grid-cols-3">
            {t.about.steps.map((step) => (
              <SpotlightCard
                key={step.number}
                spotlightSize={280}
                className="flex min-h-[144px] flex-col gap-[9px] rounded-[14px] border border-[#2a283b] bg-[#1a1a28] p-[18px] transition-colors hover:border-[#8b5cf6]/50"
              >
                <p className="text-[13px] font-semibold leading-[17px] text-[#d7c3ff]">
                  {step.number}
                </p>
                <h3 className="font-display text-[21px] font-bold leading-[28px] text-[#f6f5fc]">
                  {step.title}
                </h3>
                <p className="text-[14px] leading-[21px] text-[#b9b7c8]">
                  {step.description}
                </p>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-[10px]">
          <Link
            to="/ai-match"
            className="inline-flex h-[46px] items-center justify-center rounded-[12px] bg-[#9e75ff] px-[18px] text-[14px] font-semibold text-[#10091d] shadow-[0px_3px_18px_0px_rgba(139,92,246,0.3)] transition-colors hover:bg-[#b190ff]"
          >
            {t.about.tryAiMatch}
          </Link>
          <Link
            to="/discover"
            className="inline-flex h-[46px] items-center justify-center rounded-[12px] border border-[#2a283b] bg-[#1a1a28] px-[18px] text-[14px] font-semibold text-[#f6f5fc] transition-colors hover:border-[#8b5cf6]/60 hover:bg-[#222232]"
          >
            {t.about.exploreFilms}
          </Link>
        </div>
      </div>
    </main>
  );
}
