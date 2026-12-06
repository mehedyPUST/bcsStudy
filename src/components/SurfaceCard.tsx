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
    'bg-[#EEF2EC] dark:bg-[#0B2230] border-[#CBD4CC] hover:border-[#B6C3B8] dark:border-[#1C3442] dark:hover:border-[#244252]',
  emerald:
    'bcs-card-emerald border-emerald-200/90 hover:border-emerald-400/80 dark:border-[#0D4B3E] dark:hover:border-[#00ED64]/60',
  'deep-emerald':
    'bcs-card-emerald border-emerald-300/85 hover:border-emerald-500/75 dark:border-[#00684A] dark:hover:border-[#00ED64]/70',
  teal: 'bcs-card-teal border-teal-200/90 hover:border-teal-400/80 dark:border-[#1C3442] dark:hover:border-teal-400/50',
  violet:
    'bcs-card-violet border-purple-200/90 hover:border-purple-400/80 dark:border-[#1C3442] dark:hover:border-violet-400/50',
  amber:
    'bcs-card-amber border-amber-200/90 hover:border-amber-400/80 dark:border-[#1C3442] dark:hover:border-amber-400/50',
  sky: 'bcs-card-sky border-blue-200/90 hover:border-blue-400/80 dark:border-[#1C3442] dark:hover:border-sky-400/50',
  rose: 'bcs-card-rose border-rose-200/90 hover:border-rose-400/80 dark:border-[#1C3442] dark:hover:border-rose-400/50',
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
  hue = 'emerald',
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
      whileTap={interactive ? { scale: 0.995 } : undefined}
      variants={containerVariants}
      className={`relative transition-colors duration-150 ${className} ${HUE_SURFACE_CLASS[hue]}`}
    >
      {children}
    </Component>
  );
}
