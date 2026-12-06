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
      className="no-print fixed bottom-20 lg:bottom-4 left-3 right-3 sm:left-4 sm:right-auto z-50 flex items-center gap-2 rounded-xl bg-amber-600 dark:bg-[#2F2A1D] dark:border dark:border-[#D6AA5E]/60 px-3.5 py-2 text-xs font-medium text-white dark:text-[#FEF3C7] shadow-lg dark:shadow-none"
    >
      <span className="h-2 w-2 rounded-full bg-white dark:bg-[#D6AA5E] animate-pulse shrink-0" />
      <span>Offline Mode — Cached question archive and local views remain available.</span>
    </div>
  );
}
