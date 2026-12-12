'use client';

import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/src/hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-4 left-3 right-3 sm:left-4 sm:right-auto z-50 flex items-center gap-2 rounded-xl border border-[var(--warning-border)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] shadow-[var(--shadow-elevated)]"
    >
      <WifiOff className="h-3.5 w-3.5 text-[var(--warning-ink)] shrink-0" aria-hidden="true" />
      <span>Offline Mode — Cached question archive and local views remain available.</span>
    </div>
  );
}
