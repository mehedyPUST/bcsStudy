'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlignLeft,
  BookOpen,
  Eye,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
  Type,
  X,
} from 'lucide-react';
import {
  useTheme,
  type ColorProfile,
  type ReadingMeasure,
  type ReadingScale,
} from '@/src/contexts/ThemeContext';

interface ReaderComfortControlProps {
  variant?: 'header' | 'icon';
}

export function ReaderComfortControl({ variant = 'header' }: ReaderComfortControlProps) {
  const {
    theme,
    setTheme,
    colorProfile,
    setColorProfile,
    eyeShield,
    readingScale,
    setReadingScale,
    readingMeasure,
    setReadingMeasure,
    focusMode,
    toggleFocusMode,
  } = useTheme();

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const hasCustomComfort =
    eyeShield ||
    colorProfile !== 'standard' ||
    readingScale !== 'default' ||
    readingMeasure !== 'focused' ||
    focusMode;
  const lightLabel = colorProfile === 'eye-comfort' ? 'Warm Paper' : 'Light Mode';
  const darkLabel = colorProfile === 'eye-comfort' ? 'Pine Night' : 'Dark Mode';

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Reader comfort & eye-shield settings"
        title="Reader Comfort & Eye-Shield"
        className={`relative inline-flex items-center justify-center gap-1.5 rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          variant === 'icon'
            ? 'w-9 h-9'
            : 'h-9 px-2.5 sm:px-3 text-xs font-medium'
        } ${
          open || hasCustomComfort
            ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
            : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)]'
        }`}
      >
        <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
        {variant === 'header' && <span className="hidden xl:inline">Read Comfort</span>}
        {hasCustomComfort && variant === 'icon' && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]"
          />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Reader comfort settings"
          className="fixed sm:absolute right-3 sm:right-0 top-14 sm:top-11 z-[80] w-[min(92vw,310px)] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[var(--shadow-elevated)] p-4 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span className="font-display text-sm font-bold text-[var(--ink-primary)]">
                Reading Comfort
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close reader comfort settings"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* 1. Light / Dark + Warm Eye-Shield */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--ink-muted)]">
              Paper &amp; Light
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                aria-pressed={theme === 'light'}
                onClick={() => setTheme('light')}
                className={`h-9 px-2.5 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                    : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lightLabel}</span>
              </button>
              <button
                type="button"
                aria-pressed={theme === 'dark'}
                onClick={() => setTheme('dark')}
                className={`h-9 px-2.5 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                    : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{darkLabel}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]">
              {(
                [
                  { id: 'standard', label: 'Standard' },
                  { id: 'eye-comfort', label: 'Comfort' },
                  { id: 'daraz', label: 'Daraz' },
                ] as Array<{ id: ColorProfile; label: string }>
              ).map((item) => {
                const active = colorProfile === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setColorProfile(item.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium border border-transparent'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Text Comfort Scale */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)]">
              <Type className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Question &amp; Option Size</span>
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]">
              {(
                [
                  { id: 'default', label: 'A', desc: 'Std' },
                  { id: 'comfort', label: 'A+', desc: 'Comfy' },
                  { id: 'large', label: 'A++', desc: 'Large' },
                ] as Array<{ id: ReadingScale; label: string; desc: string }>
              ).map((item) => {
                const active = readingScale === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setReadingScale(item.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                      active
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium border border-transparent'
                    }`}
                  >
                    <span className="font-mono-tabular">{item.label}</span>
                    <span className="text-[10.5px] opacity-80">{item.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Line Width & Zen Focus */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)]">
              <AlignLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reading Column</span>
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]">
              {(
                [
                  { id: 'focused', label: 'Focused (70ch)' },
                  { id: 'wide', label: 'Full Width' },
                ] as Array<{ id: ReadingMeasure; label: string }>
              ).map((item) => {
                const active = readingMeasure === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setReadingMeasure(item.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium border border-transparent'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-1 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              aria-pressed={focusMode}
              onClick={() => {
                toggleFocusMode();
                setOpen(false);
              }}
              className={`w-full h-9 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                focusMode
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--accent-border)]'
              }`}
            >
              <span className="flex items-center gap-2">
                {focusMode ? (
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{focusMode ? 'Exit Zen Focus Mode' : 'Zen Focus Reading Mode'}</span>
              </span>
              <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                {focusMode ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
