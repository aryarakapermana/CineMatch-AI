import { motion, useReducedMotion } from 'motion/react';
import CineMatchLogo from './CineMatchLogo';

import heroAuraViolet from '../assets/figma/hero-aura-violet.svg';
import heroAuraIndigo from '../assets/figma/hero-aura-indigo.svg';
import heroRing1 from '../assets/figma/hero-signal-ring-1.svg';
import heroRing2 from '../assets/figma/hero-signal-ring-2.svg';
import heroP1 from '../assets/figma/hero-particle-1.svg';
import heroP2 from '../assets/figma/hero-particle-2.svg';
import heroP3 from '../assets/figma/hero-particle-3.svg';
import heroP4 from '../assets/figma/hero-particle-4.svg';
import heroP5 from '../assets/figma/hero-particle-5.svg';
import heroP6 from '../assets/figma/hero-particle-6.svg';

import aiAuraViolet from '../assets/figma/ai-aura-violet.svg';
import aiAuraIndigo from '../assets/figma/ai-aura-indigo.svg';
import aiRing1 from '../assets/figma/ai-signal-ring-1.svg';
import aiRing2 from '../assets/figma/ai-signal-ring-2.svg';
import aiP1 from '../assets/figma/ai-particle-1.svg';
import aiP2 from '../assets/figma/ai-particle-2.svg';
import aiP3 from '../assets/figma/ai-particle-3.svg';
import aiP4 from '../assets/figma/ai-particle-4.svg';
import aiP5 from '../assets/figma/ai-particle-5.svg';
import aiP6 from '../assets/figma/ai-particle-6.svg';

const DURATION = 4.8;

const HERO_PARTICLES = [
  { src: heroP1, pos: 'left-[69px] top-[67px] size-[4px]', inset: 'inset-[-175%]', dy: -2, times: [0, 0.1146, 0.1667, 0.3167, 1] },
  { src: heroP2, pos: 'left-[120px] top-[29px] size-[3px]', inset: 'inset-[-233.33%]', dy: -3, times: [0, 0.225, 0.2771, 0.4271, 1] },
  { src: heroP3, pos: 'left-[306px] top-[44px] size-[4px]', inset: 'inset-[-175%]', dy: -4, times: [0, 0.3354, 0.3875, 0.5375, 1] },
  { src: heroP4, pos: 'left-[361px] top-[77px] size-[3px]', inset: 'inset-[-233.33%]', dy: -2, times: [0, 0.4458, 0.4979, 0.6479, 1] },
  { src: heroP5, pos: 'left-[16px] top-[83px] size-[2px]', inset: 'inset-[-350%]', dy: -3, times: [0, 0.5563, 0.6083, 0.7583, 1] },
  { src: heroP6, pos: 'left-[424px] top-[98px] size-[3px]', inset: 'inset-[-233.33%]', dy: -4, times: [0, 0.6667, 0.7188, 0.8688, 1] },
];

const AI_PARTICLES = [
  { src: aiP1, pos: 'left-[62px] top-[49px] size-[3px]', inset: 'inset-[-233.33%]', dy: -2, times: [0, 0.1146, 0.1667, 0.3167, 1] },
  { src: aiP2, pos: 'left-[97px] top-[117px] size-[4px]', inset: 'inset-[-175%]', dy: -3, times: [0, 0.225, 0.2771, 0.4271, 1] },
  { src: aiP3, pos: 'left-[253px] top-[38px] size-[4px]', inset: 'inset-[-175%]', dy: -4, times: [0, 0.3354, 0.3875, 0.5375, 1] },
  { src: aiP4, pos: 'left-[280px] top-[98px] size-[3px]', inset: 'inset-[-233.33%]', dy: -2, times: [0, 0.4458, 0.4979, 0.6479, 1] },
  { src: aiP5, pos: 'left-[28px] top-[93px] size-[2px]', inset: 'inset-[-350%]', dy: -3, times: [0, 0.5563, 0.6083, 0.7583, 1] },
  { src: aiP6, pos: 'left-[311px] top-[57px] size-[2px]', inset: 'inset-[-350%]', dy: -4, times: [0, 0.6667, 0.7188, 0.8688, 1] },
];

/**
 * Ambient violet/indigo aura wash from Figma motion context (4.8s synced loop).
 */
export function AmbientAuraWash({ variant = 'hero' }) {
  const prefersReduced = useReducedMotion();
  const isAi = variant === 'ai';

  return (
    <div
      aria-hidden="true"
      className={
        isAi
          ? 'pointer-events-none absolute right-0 top-[-1px] h-[304px] w-[402px] overflow-hidden'
          : 'pointer-events-none absolute right-0 top-0 h-[446px] w-[540px] overflow-hidden'
      }
    >
      <motion.div
        style={{ transformOrigin: '50% 50%' }}
        className={
          isAi
            ? 'absolute left-[77px] top-[15px] h-[155px] w-[281px]'
            : 'absolute left-[76px] top-[48px] h-[230px] w-[396px]'
        }
        initial={{ opacity: 0.79, scale: 0.98 }}
        animate={
          prefersReduced
            ? { opacity: 0.85, scale: 1 }
            : { opacity: [0.79, 1, 0.79], scale: [0.98, 1.075, 0.98] }
        }
        transition={{
          duration: DURATION,
          times: [0, 0.5, 1],
          ease: 'easeInOut',
          repeat: Infinity,
        }}
      >
        <div
          className={
            isAi
              ? 'absolute inset-[-41.94%_-23.13%]'
              : 'absolute inset-[-36.52%_-21.21%]'
          }
        >
          <img
            alt=""
            src={isAi ? aiAuraViolet : heroAuraViolet}
            className="block max-w-none"
          />
        </div>
      </motion.div>

      <motion.div
        style={{ transformOrigin: '50% 50%' }}
        className={
          isAi
            ? 'absolute left-[151px] top-[52px] h-[111px] w-[155px]'
            : 'absolute left-[204px] top-[96px] h-[157px] w-[227px]'
        }
        initial={{ opacity: 0.84, x: 0, y: 0 }}
        animate={
          prefersReduced
            ? { opacity: 0.84, x: 0, y: 0 }
            : { opacity: [0.84, 0.69, 1, 0.84], x: [0, -14, 0], y: [0, 8, 0] }
        }
        transition={{
          opacity: {
            duration: DURATION,
            times: [0, 0.2292, 0.7292, 1],
            ease: 'easeInOut',
            repeat: Infinity,
          },
          x: {
            duration: DURATION,
            times: [0, 0.5, 1],
            ease: 'easeInOut',
            repeat: Infinity,
          },
          y: {
            duration: DURATION,
            times: [0, 0.5, 1],
            ease: 'easeInOut',
            repeat: Infinity,
          },
        }}
      >
        <div
          className={
            isAi
              ? 'absolute inset-[-46.85%_-33.55%]'
              : 'absolute inset-[-38.22%_-26.43%]'
          }
        >
          <img
            alt=""
            src={isAi ? aiAuraIndigo : heroAuraIndigo}
            className="block max-w-none"
          />
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Animated CineMatch signal rings, star particles, and pulsing C emblem.
 */
export function AmbientSignalEmblem({ variant = 'hero', className = '' }) {
  const prefersReduced = useReducedMotion();
  const isAi = variant === 'ai';
  const particles = isAi ? AI_PARTICLES : HERO_PARTICLES;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative ${
        isAi ? 'h-[150px] w-[320px]' : 'h-[132px] w-[450px]'
      } ${className}`}
    >
      <motion.div
        style={{ transformOrigin: '50% 50%' }}
        className={
          isAi
            ? 'absolute left-[136px] top-[34px] size-[96px]'
            : 'absolute left-[182px] top-[18px] size-[82px]'
        }
        initial={{ opacity: 0.85, scale: 1 }}
        animate={
          prefersReduced
            ? { opacity: 0.85, scale: 1 }
            : { opacity: [0.85, 0.48, 0.85], scale: [1, 1.11, 1] }
        }
        transition={{
          duration: DURATION,
          times: [0, 0.4479, 1],
          ease: 'easeInOut',
          repeat: Infinity,
        }}
      >
        <img alt="" src={isAi ? aiRing1 : heroRing1} className="block max-w-none" />
      </motion.div>

      <motion.div
        style={{ transformOrigin: '50% 50%' }}
        className={
          isAi
            ? 'absolute left-[124.5px] top-[22.5px] size-[119px]'
            : 'absolute left-[170.5px] top-[6.5px] size-[105px]'
        }
        initial={{ opacity: 0.85, scale: 1 }}
        animate={
          prefersReduced
            ? { opacity: 0.85, scale: 1 }
            : { opacity: [0.85, 0.48, 0.85], scale: [1, 1.11, 1] }
        }
        transition={{
          duration: DURATION,
          times: [0, 0.5833, 1],
          ease: 'easeInOut',
          repeat: Infinity,
        }}
      >
        <img alt="" src={isAi ? aiRing2 : heroRing2} className="block max-w-none" />
      </motion.div>

      {particles.map((p, idx) => (
        <motion.div
          key={idx}
          style={{ transformOrigin: '50% 50%' }}
          className={`absolute ${p.pos}`}
          initial={{ opacity: 0.55, y: 0 }}
          animate={
            prefersReduced
              ? { opacity: 0.55, y: 0 }
              : { opacity: [0.55, 0.36, 0.95, 0.38, 0.55], y: [0, p.dy, 0] }
          }
          transition={{
            opacity: {
              duration: DURATION,
              times: p.times,
              ease: 'easeInOut',
              repeat: Infinity,
            },
            y: {
              duration: DURATION,
              times: [0, 0.5, 1],
              ease: 'easeInOut',
              repeat: Infinity,
            },
          }}
        >
          <div className={`absolute ${p.inset}`}>
            <img alt="" src={p.src} className="block max-w-none" />
          </div>
        </motion.div>
      ))}

      <motion.div
        style={{ transformOrigin: '50% 50%' }}
        className={
          isAi
            ? 'absolute left-[146px] top-[44px] rounded-[24px]'
            : 'absolute left-[192px] top-[28px] rounded-[19px]'
        }
        initial={{
          scale: 1,
          y: 0,
          boxShadow: '0px 0px 22px 0px rgba(143, 79, 255, 0.5)',
        }}
        animate={
          prefersReduced
            ? { scale: 1, y: 0 }
            : {
                scale: [1, 1.045, 1],
                y: [0, -4, 0],
                boxShadow: [
                  '0px 0px 22px 0px rgba(143, 79, 255, 0.5)',
                  '0px 0px 31px 0px rgba(143, 79, 255, 0.5)',
                  '0px 0px 22px 0px rgba(143, 79, 255, 0.5)',
                ],
              }
        }
        transition={{
          duration: DURATION,
          times: [0, 0.5, 1],
          ease: 'easeInOut',
          repeat: Infinity,
        }}
      >
        <CineMatchLogo size={isAi ? 'ai' : 'hero'} />
      </motion.div>
    </div>
  );
}
