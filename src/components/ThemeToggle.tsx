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
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] dark:hover:border-[var(--accent-border)] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
      >
        {isDark ? (
          <Sun className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
        ) : (
          <Moon className="w-4 h-4" aria-hidden="true" />
        )}
      </button>
    );
  }

  if (variant === 'sidebar') {
    if (collapsed) {
      return (
        <button
          type="button"
          role="switch"
          aria-checked={isDark}
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="w-full h-10 px-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] dark:hover:border-[var(--accent-border)] flex items-center justify-center overflow-hidden transition-colors cursor-pointer"
        >
          {isDark ? (
            <Sun className="w-4 h-4 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
          )}
        </button>
      );
    }

    return (
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        onClick={toggleTheme}
        aria-label="Toggle Dark Mode"
        className="w-full h-10 px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] dark:hover:border-[var(--accent-border)] flex items-center justify-between gap-2.5 overflow-hidden transition-colors cursor-pointer whitespace-nowrap"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {isDark ? (
            <Sun className="w-4 h-4 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
          )}
          <span className="truncate">Dark Mode</span>
        </span>
        <span
          aria-hidden="true"
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200 ${
            isDark
              ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]'
              : 'bg-[var(--border-strong)] border-[var(--border-strong)]'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 rounded-full bg-[var(--bg-surface)] dark:bg-[var(--accent-on-primary)] shadow-xs transition-transform duration-200 ${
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
      className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
    >
      {isDark ? (
        <Sun className="w-3.5 h-3.5 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
      ) : (
        <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{shortLabel}</span>
    </button>
  );
}
