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
        className={`inline-flex items-center rounded-lg border border-[#CFD4C9] dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#18252B] p-0.5 shrink-0 ${className}`}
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
                  ? 'bg-[#2C684C] text-[#F6F7F3] dark:bg-[#4FA67F] dark:text-[#0F191C]'
                  : 'text-[#525D56] dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#D5DFDA]'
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
        className={`inline-flex items-center h-9 rounded-xl border border-[#CFD4C9] dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] p-0.5 shrink-0 ${className}`}
      >
        <span className="hidden xl:inline-flex items-center px-2 text-[10.5px] font-semibold uppercase tracking-wider text-[#68736C] dark:text-[#83948E] select-none">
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
                  ? 'bg-[#2C684C] text-[#F6F7F3] dark:bg-[#4FA67F] dark:text-[#0F191C] shadow-xs'
                  : 'text-[#525D56] dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#D5DFDA]'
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
      className={`inline-flex items-center h-10 sm:h-9 rounded-xl border border-[#C7CDC1] dark:border-[#324753] bg-[#E2E5DC] dark:bg-[#1E2E36] p-0.5 shrink-0 ${className}`}
    >
      <span className="px-2 text-[11px] font-semibold text-[#68736C] dark:text-[#83948E] select-none whitespace-nowrap">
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
                ? 'bg-[#2C684C] text-[#F6F7F3] dark:bg-[#4FA67F] dark:text-[#0F191C]'
                : 'text-[#3E4841] dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#D5DFDA]'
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
