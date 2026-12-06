'use client';

import React from 'react';
import { Cpu, Sparkles } from 'lucide-react';
import { useAiProvider } from '@/src/contexts/AiProviderContext';
import type { AiProvider } from '@/src/lib/aiProvider';

interface AiProviderSwitcherProps {
  variant?: 'compact' | 'segmented' | 'inline';
  disabled?: boolean;
  className?: string;
}

const ENGINE_OPTIONS: Array<{ id: AiProvider; label: string; title: string }> = [
  {
    id: 'groq',
    label: 'Groq',
    title: 'Use Groq AI engine',
  },
  {
    id: 'gemini',
    label: 'Gemini',
    title: 'Use Gemini AI engine',
  },
];

export function AiProviderSwitcher({
  variant = 'segmented',
  disabled = false,
  className = '',
}: AiProviderSwitcherProps) {
  const { provider, setProvider } = useAiProvider();

  if (variant === 'inline') {
    return (
      <div
        role="group"
        aria-label="AI engine selector"
        className={`inline-flex items-center rounded-lg border border-slate-300/90 dark:border-[#244252] bg-white dark:bg-[#0B2230] p-0.5 shrink-0 ${className}`}
      >
        {ENGINE_OPTIONS.map((opt) => {
          const active = provider === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              title={opt.title}
              aria-pressed={active}
              onClick={() => setProvider(opt.id)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                active
                  ? 'bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B]'
                  : 'text-slate-600 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
              }`}
            >
              {opt.id === 'gemini' ? (
                <Sparkles className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
              ) : (
                <Cpu className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
              )}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div
        role="group"
        aria-label="Switch AI engine between Groq and Gemini"
        className={`inline-flex items-center h-9 rounded-xl border border-slate-200/85 dark:border-[#244252] bg-slate-50/90 dark:bg-[#112733] p-0.5 shrink-0 ${className}`}
      >
        <span className="hidden xl:inline-flex items-center px-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#8899A0] select-none">
          AI
        </span>
        {ENGINE_OPTIONS.map((opt) => {
          const active = provider === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              title={opt.title}
              aria-pressed={active}
              onClick={() => setProvider(opt.id)}
              className={`h-full inline-flex items-center gap-1 px-2.5 rounded-[10px] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                active
                  ? 'bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B] shadow-xs'
                  : 'text-slate-600 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
              }`}
            >
              {opt.id === 'gemini' ? (
                <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
              ) : (
                <Cpu className="w-3 h-3 shrink-0" aria-hidden="true" />
              )}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Switch AI engine between Groq and Gemini"
      className={`inline-flex items-center h-10 sm:h-9 rounded-xl border border-slate-300 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] p-0.5 shrink-0 ${className}`}
    >
      <span className="px-2 text-[11px] font-semibold text-slate-500 dark:text-[#8899A0] select-none whitespace-nowrap">
        AI:
      </span>
      {ENGINE_OPTIONS.map((opt) => {
        const active = provider === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            disabled={disabled}
            title={opt.title}
            aria-pressed={active}
            onClick={() => setProvider(opt.id)}
            className={`h-full inline-flex items-center gap-1.5 px-2.5 rounded-[10px] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
              active
                ? 'bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B]'
                : 'text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
            }`}
          >
            {opt.id === 'gemini' ? (
              <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
            ) : (
              <Cpu className="w-3 h-3 shrink-0" aria-hidden="true" />
            )}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
