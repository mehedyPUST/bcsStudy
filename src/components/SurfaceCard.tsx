'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';

export type CardHue =
  | 'neutral'
  | 'emerald'
  | 'teal'
  | 'amber'
  | 'sky'
  | 'rose'
  | 'violet'
  | 'deep-emerald';

const HUE_SURFACE_CLASS: Record<CardHue, string> = {
  neutral:
    'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]',
  emerald: 'bcs-card-emerald',
  'deep-emerald': 'bcs-card-emerald',
  teal: 'bcs-card-teal',
  violet: 'bcs-card-violet',
  amber: 'bcs-card-amber',
  sky: 'bcs-card-sky',
  rose: 'bcs-card-rose',
};

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface SurfaceCardProps {
  as?: 'div' | 'section' | 'article';
  id?: string;
  hue?: CardHue;
  delay?: number;
  inView?: boolean;
  interactive?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  children: ReactNode;
}

export function SurfaceCard({
  as = 'div',
  id,
  hue = 'neutral',
  delay = 0,
  inView = false,
  interactive = false,
  className = '',
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  children,
}: SurfaceCardProps) {
  const Component =
    as === 'section'
      ? motion.section
      : as === 'article'
        ? motion.article
        : motion.div;

  const containerVariants = {
    hidden: { opacity: 0, y: 4 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.18, delay, ease: EASE_OUT_EXPO },
    },
  };

  return (
    <Component
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      initial="hidden"
      {...(inView
        ? { whileInView: 'visible', viewport: { once: true, amount: 0.1 } }
        : { animate: 'visible' })}
      whileTap={interactive ? { scale: 0.994 } : undefined}
      variants={containerVariants}
      className={`relative shadow-[var(--shadow-card)] transition-all duration-150 ${
        interactive ? 'hover:shadow-[var(--shadow-elevated)] hover:-translate-y-[1px]' : ''
      } ${HUE_SURFACE_CLASS[hue]} ${className}`}
    >
      {children}
    </Component>
  );
}
