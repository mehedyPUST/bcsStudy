'use client';

import React from 'react';
import {
  BookMarked,
  Briefcase,
  Database,
  Landmark,
  Layers,
} from 'lucide-react';
import type { AppView } from '@/src/types/bcs';

export interface BankStreamCounts {
  bcs?: number;
  psc?: number;
  other?: number;
  liveMcq?: number;
  topic?: number;
}

interface BankStreamSwitcherProps {
  activeView:
    | 'question-bank'
    | 'psc-question-bank'
    | 'other-question-bank'
    | 'live-mcq-bank'
    | 'topic-bank';
  counts?: BankStreamCounts;
  onNavigate: (view: AppView) => void;
}

const STREAM_TABS: Array<{
  id: BankStreamSwitcherProps['activeView'];
  label: string;
  shortLabel: string;
  countKey: keyof BankStreamCounts;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'question-bank',
    label: 'BCS 10th–50th',
    shortLabel: 'BCS',
    countKey: 'bcs',
    icon: Database,
  },
  {
    id: 'psc-question-bank',
    label: 'PSC Non-Cadre',
    shortLabel: 'PSC',
    countKey: 'psc',
    icon: Briefcase,
  },
  {
    id: 'other-question-bank',
    label: 'Other Exams',
    shortLabel: 'Other',
    countKey: 'other',
    icon: Landmark,
  },
  {
    id: 'live-mcq-bank',
    label: 'Live MCQ',
    shortLabel: 'Live MCQ',
    countKey: 'liveMcq',
    icon: Layers,
  },
  {
    id: 'topic-bank',
    label: 'Topic Chapters',
    shortLabel: 'Topics',
    countKey: 'topic',
    icon: BookMarked,
  },
];

export function BankStreamSwitcher({
  activeView,
  counts,
  onNavigate,
}: BankStreamSwitcherProps) {
  return (
    <nav
      aria-label="Question library streams"
      className="no-print bcs-slide-bar w-fit max-w-full md:flex-wrap gap-1.5 p-1 rounded-xl bg-[#E2E5DC] dark:bg-[#18252B] border border-[#CFD4C9] dark:border-[#2A3E48]"
    >
      {STREAM_TABS.map((tab) => {
        const Icon = tab.icon;
        const active = activeView === tab.id;
        const count = counts?.[tab.countKey];
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            aria-current={active ? 'page' : undefined}
            className={`min-h-[38px] md:min-h-[34px] inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-[#F2F3ED] text-[#242B26] font-semibold border border-[#C7CDC1] shadow-xs dark:bg-[#1B3731] dark:border-[#2D5B4E] dark:text-[#68BC95] dark:shadow-none'
                : 'font-medium text-[#525D56] dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#D5DFDA] border border-transparent hover:bg-[#F2F3ED]/70 dark:hover:bg-[#1E2E36]'
            }`}
          >
            <Icon
              className={`w-3.5 h-3.5 shrink-0 ${
                active
                  ? 'text-[#285E43] dark:text-[#68BC95]'
                  : 'text-[#68736C] dark:text-[#83948E]'
              }`}
              aria-hidden="true"
            />
            <span className="sm:hidden">{tab.shortLabel}</span>
            <span className="hidden sm:inline">{tab.label}</span>
            {typeof count === 'number' && count > 0 && (
              <span
                className={`font-mono-tabular text-[11px] ${
                  active
                    ? 'text-[#285E43] dark:text-[#68BC95]'
                    : 'text-[#68736C] dark:text-[#83948E]'
                }`}
              >
                {count.toLocaleString()}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
