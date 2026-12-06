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
    'bg-[#F2F3ED] dark:bg-[#18252B] border-[#CFD4C9] hover:border-[#BFC6B8] dark:border-[#2A3E48] dark:hover:border-[#364F5B]',
  emerald:
    'bcs-card-emerald border-[#C5D4C8] hover:border-[#AEC5B3] dark:border-[#294A41] dark:hover:border-[#68BC95]/50',
  'deep-emerald':
    'bcs-card-emerald border-[#BDD0C1] hover:border-[#9EBCA5] dark:border-[#2D5B4E] dark:hover:border-[#68BC95]/55',
  teal: 'bcs-card-teal border-[#C4D3CF] hover:border-[#ABC1BC] dark:border-[#2A3E48] dark:hover:border-[#67B8AE]/45',
  violet:
    'bcs-card-violet border-[#CFCAD8] hover:border-[#BBB4C8] dark:border-[#323B4B] dark:hover:border-[#AA94C8]/45',
  amber:
    'bcs-card-amber border-[#D7D0BE] hover:border-[#C5BC9F] dark:border-[#383B33] dark:hover:border-[#D6AA5E]/45',
  sky: 'bcs-card-sky border-[#C6D2D8] hover:border-[#B0C2CB] dark:border-[#2A414E] dark:hover:border-[#74AFCB]/45',
  rose: 'bcs-card-rose border-[#D8C6C8] hover:border-[#C5ADB0] dark:border-[#3F343B] dark:hover:border-[#D2838E]/45',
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
