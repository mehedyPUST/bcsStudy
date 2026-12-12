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

  const shouldAnimate = !inView && delay > 0;

  return (
    <Component
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      initial={shouldAnimate ? { opacity: 0.94, y: 2 } : false}
      animate={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
      transition={shouldAnimate ? { duration: 0.14, delay: Math.min(delay, 0.08), ease: EASE_OUT_EXPO } : undefined}
      whileTap={interactive ? { scale: 0.994 } : undefined}
      className={`relative shadow-[var(--shadow-card)] transition-[border-color,background-color,box-shadow,transform] duration-150 ${
        interactive ? 'hover:shadow-[var(--shadow-elevated)] hover:-translate-y-[1px]' : ''
      } ${HUE_SURFACE_CLASS[hue]} ${className}`}
    >
      {children}
    </Component>
  );
}
