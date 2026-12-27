import { useCallback, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const REVEAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Staggered word-by-word Text Reveal with subtle blur-to-crisp motion.
 * Respects `prefers-reduced-motion`.
 */
export function TextReveal({
  text,
  as = 'span',
  className = '',
  delay = 0,
  stagger = 0.045,
  inView = false,
}) {
  const prefersReduced = useReducedMotion();
  const content = String(text || '');
  const words = content.split(' ');
  const MotionTag = motion[as] || motion.span;

  if (prefersReduced || !content) {
    const PlainTag = as;
    return <PlainTag className={className}>{content}</PlainTag>;
  }

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };

  const wordVariants = {
    hidden: {
      opacity: 0,
      y: 12,
      filter: 'blur(5px)',
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 0.45,
        ease: REVEAL_EASE,
      },
    },
  };

  return (
    <MotionTag
      className={className}
      variants={containerVariants}
      initial="hidden"
      {...(inView
        ? { whileInView: 'visible', viewport: { once: true, amount: 0.25 } }
        : { animate: 'visible' })}
    >
      {words.map((word, idx) => (
        <motion.span
          key={`${idx}-${word}`}
          variants={wordVariants}
          className="inline-block will-change-transform"
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </MotionTag>
  );
}

/**
 * Cursor-tracking Violet/Indigo Spotlight Card wrapper.
 * Updates CSS variables directly on the DOM node for 60fps zero-re-render tracking.
 */
export function SpotlightCard({
  as = 'div',
  className = '',
  spotlightColor = 'rgba(139, 92, 246, 0.16)',
  spotlightSize = 360,
  children,
  ...rest
}) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef(null);
  const Tag = as;

  const handleMouseMove = useCallback(
    (e) => {
      if (prefersReduced || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      cardRef.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      cardRef.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    },
    [prefersReduced]
  );

  return (
    <Tag
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`group/spot relative overflow-hidden ${className}`}
      {...rest}
    >
      {!prefersReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px z-20 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
          style={{
            background: `radial-gradient(${spotlightSize}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, transparent 72%)`,
          }}
        />
      )}
      {children}
    </Tag>
  );
}
