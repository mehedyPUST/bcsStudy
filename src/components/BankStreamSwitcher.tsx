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
      className="no-print bcs-slide-bar w-fit max-w-full md:flex-wrap gap-1.5 p-1 rounded-xl bg-[#DFE6E0] dark:bg-[#0B2230] border border-[#CBD4CC] dark:border-[#1C3442]"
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
                ? 'bg-[#EFF3EE] text-slate-950 font-semibold border border-[#C2CDC4] shadow-xs dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64] dark:shadow-none'
                : 'font-medium text-slate-600 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB] border border-transparent hover:bg-[#EFF3EE]/70 dark:hover:bg-[#112733]'
            }`}
          >
            <Icon
              className={`w-3.5 h-3.5 shrink-0 ${
                active
                  ? 'text-emerald-700 dark:text-[#00ED64]'
                  : 'text-slate-500 dark:text-[#8899A0]'
              }`}
              aria-hidden="true"
            />
            <span className="sm:hidden">{tab.shortLabel}</span>
            <span className="hidden sm:inline">{tab.label}</span>
            {typeof count === 'number' && count > 0 && (
              <span
                className={`font-mono-tabular text-[11px] ${
                  active
                    ? 'text-emerald-800 dark:text-[#00ED64]'
                    : 'text-slate-500 dark:text-[#8899A0]'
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
