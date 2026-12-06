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
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[#CFD4C9] bg-[#F2F3ED] hover:bg-[#E2E5DC] text-[#3E4841] dark:border-[#324753] dark:bg-[#1E2E36] dark:text-[#D5DFDA] dark:hover:bg-[#273C46] dark:hover:border-[#68BC95]/50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
      >
        {isDark ? <Sun className="w-4 h-4 text-[#68BC95]" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
      </button>
    );
  }

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        onClick={toggleTheme}
        title={collapsed ? (isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode') : undefined}
        aria-label={collapsed ? (isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode') : 'Toggle Dark Mode'}
        className="w-full h-10 px-3 rounded-xl border border-[#CFD4C9] bg-[#F2F3ED] hover:bg-[#E2E5DC] text-xs font-medium text-[#3E4841] dark:border-[#2A3E48] dark:bg-[#1E2E36] dark:text-[#D5DFDA] dark:hover:bg-[#273C46] dark:hover:border-[#68BC95]/45 flex items-center justify-between gap-2.5 overflow-hidden transition-colors cursor-pointer whitespace-nowrap"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {isDark ? (
            <Sun className="w-4 h-4 shrink-0 text-[#68BC95]" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4 shrink-0 text-[#525D56]" aria-hidden="true" />
          )}
          <span
            aria-hidden={collapsed || undefined}
            className={`truncate transition-[opacity,transform] duration-200 ${
              collapsed ? 'opacity-0 -translate-x-2 pointer-events-none w-0' : 'opacity-100 translate-x-0'
            }`}
          >
            Dark Mode
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200 ${
            collapsed ? 'hidden' : ''
          } ${
            isDark
              ? 'bg-[#4FA67F] border-[#4FA67F]'
              : 'bg-[#D0D5CA] border-[#BCC3B6]'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 rounded-full bg-[#F6F7F3] dark:bg-[#0F191C] shadow-xs transition-transform duration-200 ${
              isDark ? 'translate-x-[18px]' : 'translate-x-[2px]'
            }`}
          />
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
      className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl border border-[#CFD4C9] bg-[#F2F3ED]/90 hover:bg-[#E2E5DC] text-xs font-medium text-[#3E4841] dark:border-[#324753] dark:bg-[#1E2E36] dark:text-[#D5DFDA] dark:hover:bg-[#273C46] dark:hover:border-[#68BC95]/50 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
    >
      {isDark ? (
        <Sun className="w-3.5 h-3.5 shrink-0 text-[#68BC95]" aria-hidden="true" />
      ) : (
        <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{shortLabel}</span>
    </button>
  );
}
