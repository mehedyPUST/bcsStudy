'use client';

import React, { useId } from 'react';

interface BrandLogoMarkProps {
  size?: number;
  className?: string;
}

export function BrandLogoMark({ size = 32, className = '' }: BrandLogoMarkProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `ja-bg-${uid}`;
  const glowId = `ja-glow-${uid}`;
  const checkId = `ja-chk-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 select-none ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="40" y1="20" x2="472" y2="492" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="50%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <radialGradient id={glowId} cx="0.28" cy="0.2" r="0.65">
          <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={checkId} x1="184" y1="302" x2="338" y2="242" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>

      <rect width="512" height="512" rx="116" fill={`url(#${bgId})`} />
      <rect width="512" height="512" rx="116" fill={`url(#${glowId})`} />
      <rect
        x="14"
        y="14"
        width="484"
        height="484"
        rx="104"
        stroke="#FFFFFF"
        strokeOpacity="0.2"
        strokeWidth="4"
      />

      <path
        d="M196 180 V148 C196 128.118 212.118 112 232 112 H280 C299.882 112 316 128.118 316 148 V180"
        stroke="#FFFFFF"
        strokeWidth="24"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <rect
        x="104"
        y="180"
        width="304"
        height="216"
        rx="44"
        fill="#FFFFFF"
        fillOpacity="0.14"
        stroke="#FFFFFF"
        strokeWidth="24"
        strokeLinejoin="round"
      />

      <path
        d="M108 244 Q256 280 404 244"
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="14"
        strokeLinecap="round"
      />

      <path
        d="M188 302 L236 350 L334 248"
        stroke={`url(#${checkId})`}
        strokeWidth="28"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M396 88 C399 107 407 115 426 118 C407 121 399 129 396 148 C393 129 385 121 366 118 C385 115 393 107 396 88 Z"
        fill="#6EE7B7"
      />
    </svg>
  );
}

interface BrandLogoProps {
  size?: number;
  subtitle?: string;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

export function BrandLogo({
  size = 32,
  subtitle,
  showWordmark = true,
  className = '',
  wordmarkClassName = '',
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <BrandLogoMark
        size={size}
        className="shadow-xs shadow-blue-950/20 dark:shadow-black/40 rounded-[22%]"
      />
      {showWordmark && (
        <span className="min-w-0 flex flex-col">
          <span
            className={`font-display font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap truncate leading-tight ${wordmarkClassName || 'text-sm sm:text-base'}`}
          >
            Job Assistant
          </span>
          {subtitle && (
            <span className="text-[11px] font-medium text-[var(--accent-ink)] whitespace-nowrap truncate leading-tight mt-0.5">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
