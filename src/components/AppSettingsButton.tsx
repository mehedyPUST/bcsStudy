'use client';

import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { AppSettingsModal } from '@/src/components/AppSettingsModal';

interface AppSettingsButtonProps {
  variant?: 'compact' | 'menu' | 'icon';
  label?: string;
}

export function AppSettingsButton({
  variant = 'compact',
  label = 'App Settings',
}: AppSettingsButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {variant === 'icon' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open App Settings"
          title="Site / App Settings"
          className="w-9 h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
        </button>
      ) : variant === 'menu' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-surface-elevated)] text-xs font-semibold text-[var(--ink-primary)] flex items-center justify-between gap-2 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
            <span>{label}</span>
          </span>
          <span className="text-[11px] font-normal text-[var(--ink-muted)]">
            Theme &amp; Comfort
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Site and App Settings"
          title="Site / App Settings"
          className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      )}

      <AppSettingsModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
