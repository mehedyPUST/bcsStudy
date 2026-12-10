'use client';

import React from 'react';
import { useOnlineStatus } from '@/src/hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-20 lg:bottom-4 left-3 right-3 sm:left-4 sm:right-auto z-50 flex items-center gap-2 rounded-xl bg-amber-600 dark:bg-amber-950/95 dark:border dark:border-amber-500/40 px-3.5 py-2 text-xs font-medium text-white dark:text-amber-100 shadow-lg dark:shadow-black/40"
    >
      <span className="h-2 w-2 rounded-full bg-white dark:bg-amber-400 animate-pulse shrink-0" />
      <span>Offline Mode — Cached question archive and local views remain available.</span>
    </div>
  );
}
