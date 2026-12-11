'use client';

import React from 'react';
import { BrandLogoMark } from '@/src/components/BrandLogo';

interface AppLaunchScreenProps {
  message?: string;
}

export function AppLaunchScreen({
  message = 'Preparing your study workspace...',
}: AppLaunchScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Job Assistant"
      className="min-h-dvh w-full bcs-ambient-canvas text-[var(--ink-primary)] flex flex-col justify-between items-center px-6 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(1.75rem+env(safe-area-inset-bottom))] select-none"
    >
      <div className="h-6 sm:h-10 shrink-0" aria-hidden="true" />

      <div className="w-full max-w-xs flex flex-col items-center text-center">
        {/* Centered Brand Emblem */}
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute -inset-2 rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          />
          <BrandLogoMark
            size={72}
            className="relative z-10 rounded-[18px] shadow-[var(--shadow-elevated)]"
          />
        </div>

        <h1 className="font-display text-[26px] sm:text-[28px] font-bold tracking-tight text-[var(--ink-primary)] leading-tight mt-6">
          Job Assistant
        </h1>
        <p className="text-xs sm:text-[13px] font-medium text-[var(--ink-secondary)] mt-1">
          BCS &amp; PSC Study Workspace
        </p>

        {/* Crisp Indeterminate Sweep Progress Bar */}
        <div
          aria-hidden="true"
          className="mt-7 w-44 h-1 rounded-full bg-[var(--border-hairline)] overflow-hidden"
        >
          <div className="ja-launch-bar h-full w-1/2 rounded-full bg-[var(--accent-primary)]" />
        </div>

        <p className="mt-3 text-[11px] font-medium text-[var(--ink-muted)] tracking-tight">
          {message}
        </p>
      </div>

      {/* Bottom Safe-Area Brand Reassurance */}
      <div className="flex items-center gap-2 text-[11px] font-medium text-[var(--ink-muted)]">
        <span>200-Mark Exam Engine</span>
        <span aria-hidden="true" className="text-[var(--border-strong)]">
          ·
        </span>
        <span>Offline Archive Ready</span>
      </div>
    </div>
  );
}
