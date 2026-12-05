'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUp,
  GraduationCap,
  UserPlus,
} from 'lucide-react';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import type { AppView } from '@/src/types/bcs';

interface PublicFooterProps {
  variant: 'public';
  onScrollToSection: (id: string) => void;
  onSignIn: () => void;
  signingIn?: boolean;
}

interface CompactFooterProps {
  variant: 'compact';
  showHomeLink?: boolean;
  showSignUpLink?: boolean;
}

interface WorkspaceFooterProps {
  variant: 'workspace';
  activeView: AppView;
  targetBcs: string;
  totalQuestions: number;
  onNavigate: (view: AppView) => void;
  onScrollTop: () => void;
}

export type SiteFooterProps =
  | PublicFooterProps
  | CompactFooterProps
  | WorkspaceFooterProps;

const PRELIMINARY_WEIGHTS: Array<{ label: string; marks: string }> = [
  { label: 'Bangla Language & Lit.', marks: '35' },
  { label: 'English Language & Lit.', marks: '35' },
  { label: 'Bangladesh Affairs', marks: '30' },
  { label: 'International Affairs', marks: '20' },
  { label: 'Math & Mental Ability', marks: '30' },
  { label: 'Science & ICT', marks: '30' },
  { label: 'Geography & Disaster', marks: '10' },
  { label: 'Ethics & Good Gov.', marks: '10' },
];

const WORKSPACE_LINKS: Array<{ id: AppView; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'question-bank', label: 'BCS Bank' },
  { id: 'psc-question-bank', label: 'PSC Bank' },
  { id: 'topic-bank', label: 'Topic Bank' },
  { id: 'subject-blogs', label: 'Subject Blogs' },
  { id: 'recent', label: 'Daily Recent' },
  { id: 'model-test', label: 'Model Test' },
  { id: 'notes', label: 'Notes & Mistakes' },
  { id: 'study-log', label: 'Study Log' },
];

export function SiteFooter(props: SiteFooterProps) {
  const handleScrollTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (props.variant === 'workspace') {
    const {
      activeView,
      targetBcs,
      totalQuestions,
      onNavigate,
      onScrollTop,
    } = props;

    return (
      <footer className="no-print mt-8 sm:mt-10 rounded-2xl border border-slate-200/85 dark:border-[#1C3442] bg-slate-50/85 dark:bg-[#071923]/95 overflow-hidden">
        <div
          className="h-[2px] w-full bg-gradient-to-r from-emerald-600/70 via-teal-500/45 to-transparent dark:from-[#00ED64]/60 dark:via-[#00684A]/40 dark:to-transparent"
          aria-hidden="true"
        />

        <div className="px-4 sm:px-6 py-4 sm:py-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:bg-none dark:bg-[#023430] dark:border dark:border-[#00684A] text-white dark:text-[#00ED64] flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-slate-900 dark:text-[#E8EDEB] truncate">
                  BCS Prep Desk
                </div>
                <div className="text-[11px] text-slate-600 dark:text-[#8899A0] font-mono-tabular truncate">
                  200 Marks · 120 Min · +1.00 / -0.50 PSC Standard
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onScrollTop}
              className="self-start sm:self-auto min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/90 dark:border-[#244252] bg-white dark:bg-[#112733] hover:bg-slate-100 dark:hover:bg-[#18384A] text-xs font-medium text-slate-700 dark:text-[#E8EDEB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to top</span>
            </button>
          </div>

          <nav
            aria-label="Workspace footer quick navigation"
            className="bcs-slide-bar md:flex-wrap gap-1.5 py-1 border-y border-slate-200/75 dark:border-[#1C3442]"
          >
            {WORKSPACE_LINKS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'font-semibold text-emerald-800 dark:text-[#00ED64] bg-emerald-50/90 dark:bg-[#023430]'
                      : 'font-medium text-slate-600 dark:text-[#B8C7CC] hover:text-emerald-700 dark:hover:text-[#00ED64] hover:bg-white dark:hover:bg-[#112733]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-[#8899A0]">
            <span className="font-mono-tabular">
              {targetBcs} Target · {totalQuestions.toLocaleString()} Archive MCQs
            </span>
            <span>Private Firestore Sync &amp; Offline Study Archive</span>
          </div>
        </div>
      </footer>
    );
  }

  if (props.variant === 'compact') {
    const { showHomeLink = true, showSignUpLink = false } = props;

    return (
      <footer className="w-full rounded-2xl border border-slate-200/85 dark:border-[#1C3442] bg-white/95 dark:bg-[#0B2230]/95 backdrop-blur-xl overflow-hidden">
        <div
          className="h-[2px] w-full bg-gradient-to-r from-emerald-600/75 via-teal-500/50 to-transparent dark:from-[#00ED64]/65 dark:via-[#00684A]/45 dark:to-transparent"
          aria-hidden="true"
        />
        <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:bg-none dark:bg-[#00ED64] text-white dark:text-[#001E2B] flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-slate-900 dark:text-[#E8EDEB] truncate">
                BCS Prep Desk
              </div>
              <div className="text-[11px] text-slate-500 dark:text-[#8899A0] truncate">
                10th–50th BCS &amp; PSC Study Workspace · +1.00 / -0.50 Standard
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
            {showHomeLink && (
              <Link
                href="/"
                className="hover:text-emerald-700 dark:hover:text-[#00ED64] hover:underline underline-offset-4 whitespace-nowrap"
              >
                Overview
              </Link>
            )}
            {showSignUpLink && (
              <Link
                href="/signup"
                className="hover:text-emerald-700 dark:hover:text-[#00ED64] hover:underline underline-offset-4 whitespace-nowrap"
              >
                Request Gmail Access
              </Link>
            )}
            <span className="text-slate-300 dark:text-[#244252]" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-500 dark:text-[#8899A0] whitespace-nowrap">
              Firestore &amp; Google Auth
            </span>
          </div>
        </div>
      </footer>
    );
  }

  const { onScrollToSection, onSignIn, signingIn } = props;

  return (
    <footer className="w-full bg-white/95 dark:bg-[#0B2230]/95 backdrop-blur-xl border border-slate-200/85 dark:border-[#1C3442] rounded-2xl shadow-[0_4px_20px_-12px_rgba(15,23,42,0.08)] dark:shadow-none overflow-hidden">
      <div
        className="h-[2px] w-full bg-gradient-to-r from-emerald-600/80 via-teal-500/55 to-transparent dark:from-[#00ED64]/70 dark:via-[#00684A]/50 dark:to-transparent"
        aria-hidden="true"
      />

      <div className="px-4 sm:px-7 lg:px-10 py-7 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-y-7 sm:gap-x-8 lg:gap-x-8 items-start">
          {/* Column 1: Identity & Scope */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-3 min-w-0">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:bg-none dark:bg-[#00ED64] text-white dark:text-[#001E2B] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block font-display font-bold text-base tracking-tight text-slate-900 dark:text-[#E8EDEB] truncate">
                  BCS Prep Desk
                </span>
                <span className="block text-[11px] font-medium text-emerald-700 dark:text-[#00ED64] truncate">
                  Bangladesh Civil Service Study Workspace
                </span>
              </div>
            </div>

            <p className="text-[13px] text-slate-600 dark:text-[#B8C7CC] leading-relaxed max-w-sm">
              Structured preliminary preparation combining 10th–50th BCS and PSC Non-Cadre archives,
              topic blogs, daily recent affairs, and negative-marked 200-mark simulations.
            </p>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-[#8899A0] font-mono-tabular">
              <span>10 Subjects</span>
              <span aria-hidden="true">·</span>
              <span>200 Marks</span>
              <span aria-hidden="true">·</span>
              <span>+1.00 / -0.50 Scoring</span>
            </div>
          </div>

          {/* Column 2: PSC Preliminary Blueprint */}
          <div className="sm:col-span-1 lg:col-span-4 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-[13px] font-semibold tracking-tight text-slate-900 dark:text-[#E8EDEB]">
                PSC Preliminary Marks (200)
              </h3>
              <button
                type="button"
                onClick={() => onScrollToSection('marks')}
                className="text-xs font-medium text-emerald-700 dark:text-[#00ED64] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Full grid
              </button>
            </div>
            <dl className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-x-5 gap-y-1.5 text-xs">
              {PRELIMINARY_WEIGHTS.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-[#1C3442]"
                >
                  <dt className="text-slate-600 dark:text-[#B8C7CC] truncate">
                    {item.label}
                  </dt>
                  <dd className="font-mono-tabular font-semibold text-slate-900 dark:text-[#E8EDEB] shrink-0">
                    {item.marks}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Column 3: Page Sections */}
          <div className="sm:col-span-1 lg:col-span-2 min-w-0">
            <h3 className="text-[13px] font-semibold tracking-tight text-slate-900 dark:text-[#E8EDEB] mb-3">
              Navigation
            </h3>
            <ul className="flex flex-col items-start gap-2 text-[13px] text-slate-600 dark:text-[#B8C7CC]">
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('overview')}
                  className="hover:text-emerald-700 dark:hover:text-[#00ED64] hover:underline underline-offset-4 cursor-pointer"
                >
                  Overview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('highlights')}
                  className="hover:text-emerald-700 dark:hover:text-[#00ED64] hover:underline underline-offset-4 cursor-pointer"
                >
                  Platform Modules
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('workflow')}
                  className="hover:text-emerald-700 dark:hover:text-[#00ED64] hover:underline underline-offset-4 cursor-pointer"
                >
                  Exam Engine
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('marks')}
                  className="hover:text-emerald-700 dark:hover:text-[#00ED64] hover:underline underline-offset-4 cursor-pointer"
                >
                  200-Mark Grid
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Workspace Access */}
          <div className="sm:col-span-2 lg:col-span-2 min-w-0 space-y-2.5">
            <h3 className="text-[13px] font-semibold tracking-tight text-slate-900 dark:text-[#E8EDEB]">
              Access Desk
            </h3>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="min-h-[40px] w-full inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:bg-none dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-60 text-white dark:text-[#001E2B] text-xs font-semibold transition-all whitespace-nowrap cursor-pointer"
              >
                <span>{signingIn ? 'Signing in...' : 'Google Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
              <Link
                href="/signup"
                className="min-h-[40px] w-full inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-[#00684A] bg-emerald-50/90 dark:bg-[#023430] hover:bg-emerald-100 dark:hover:bg-[#034740] text-emerald-800 dark:text-[#00ED64] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>Gmail Sign-Up</span>
                <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
              <PWAInstallButton variant="banner" />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200/80 dark:border-[#1C3442] bg-slate-50/75 dark:bg-[#071923] px-4 sm:px-7 lg:px-10 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-slate-500 dark:text-[#8899A0]">
        <span className="text-center sm:text-left">
          BCS Prep Desk · Bangladesh Civil Service Preparation Workspace
        </span>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline">
            Firebase Auth &amp; Firestore Persistence
          </span>
          <button
            type="button"
            onClick={handleScrollTop}
            className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-[#E8EDEB] hover:text-emerald-700 dark:hover:text-[#00ED64] whitespace-nowrap cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
