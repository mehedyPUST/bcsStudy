'use client';

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/src/contexts/ThemeContext';

interface ThemeToggleProps {
  variant?: 'compact' | 'icon' | 'sidebar';
  collapsed?: boolean;
}

export function ThemeToggle({ variant = 'compact', collapsed = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Light Mode' : 'Dark Mode';
  const shortLabel = isDark ? 'Light' : 'Dark';

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${label}`}
        title={`Switch to ${label}`}
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-slate-200/85 bg-white hover:bg-slate-100 text-slate-700 dark:border-[#244252] dark:bg-[#112733] dark:text-[#E8EDEB] dark:hover:bg-[#18384A] dark:hover:border-[#00ED64]/50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
      >
        {isDark ? <Sun className="w-4 h-4 text-[#00ED64]" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
      </button>
    );
  }

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        title={collapsed ? label : undefined}
        aria-label={collapsed ? label : undefined}
        className="w-full h-9 px-3 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 dark:border-[#244252] dark:bg-[#112733] dark:text-[#E8EDEB] dark:hover:bg-[#18384A] dark:hover:border-[#00ED64]/45 flex items-center justify-start gap-2.5 overflow-hidden transition-colors cursor-pointer whitespace-nowrap"
      >
        {isDark ? (
          <Sun className="w-3.5 h-3.5 shrink-0 text-[#00ED64]" aria-hidden="true" />
        ) : (
          <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        )}
        <span
          aria-hidden={collapsed || undefined}
          className={`truncate transition-[opacity,transform] duration-200 ${
            collapsed ? 'opacity-0 -translate-x-2 pointer-events-none' : 'opacity-100 translate-x-0'
          }`}
        >
          {label}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${label}`}
      title={`Switch to ${label}`}
      className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl border border-slate-200/85 bg-white/90 hover:bg-slate-100 text-xs font-medium text-slate-700 dark:border-[#244252] dark:bg-[#112733] dark:text-[#E8EDEB] dark:hover:bg-[#18384A] dark:hover:border-[#00ED64]/50 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
    >
      {isDark ? (
        <Sun className="w-3.5 h-3.5 shrink-0 text-[#00ED64]" aria-hidden="true" />
      ) : (
        <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{shortLabel}</span>
    </button>
  );
}
