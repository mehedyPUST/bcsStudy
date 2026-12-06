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
  { id: 'job-prep', label: 'Job Prep Hub' },
  { id: 'question-bank', label: 'BCS Bank' },
  { id: 'psc-question-bank', label: 'PSC Bank' },
  { id: 'topic-bank', label: 'Topic Bank' },
  { id: 'subject-blogs', label: 'Subject Blogs' },
  { id: 'recent', label: 'Daily Recent' },
  { id: 'misc-info', label: 'Miscellaneous Info' },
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
      <footer className="no-print mt-4 sm:mt-5 rounded-2xl border border-[#CFD4C9] dark:border-[#2A3E48] bg-[#F2F3ED] dark:bg-[#18252B] overflow-hidden">
        <div className="px-4 sm:px-6 py-4 sm:py-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-[#2C684C] dark:bg-[#1B3731] dark:border dark:border-[#2D5B4E] text-[#F6F7F3] dark:text-[#68BC95] flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-[#242B26] dark:text-[#D5DFDA] truncate">
                  BCS Prep Desk
                </div>
                <div className="text-[11px] text-[#525D56] dark:text-[#83948E] font-mono-tabular truncate">
                  200 Marks · 120 Min · +1.00 / -0.50 PSC Standard
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onScrollTop}
              className="self-start sm:self-auto min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C7CDC1] dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#18252B] hover:bg-[#E2E5DC] dark:hover:bg-[#1E2E36] text-xs font-medium text-[#3E4841] dark:text-[#D5DFDA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to top</span>
            </button>
          </div>

          <nav
            aria-label="Workspace footer quick navigation"
            className="bcs-slide-bar md:flex-wrap gap-1 py-1.5 border-y border-[#D6DBD0] dark:border-[#2A3E48]"
          >
            {WORKSPACE_LINKS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'font-semibold text-[#22503A] dark:text-[#68BC95] bg-[#DCE7DE] dark:bg-[#1B3731]'
                      : 'font-medium text-[#525D56] dark:text-[#AABAB3] hover:text-[#285E43] dark:hover:text-[#68BC95] hover:bg-[#E2E5DC] dark:hover:bg-[#1E2E36]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] sm:text-xs text-[#68736C] dark:text-[#83948E]">
            <span className="font-mono-tabular">
              {targetBcs} Target · {totalQuestions.toLocaleString()} Archive MCQs
            </span>
            <span>Synced to Firestore &amp; MongoDB Atlas</span>
          </div>
        </div>
      </footer>
    );
  }

  if (props.variant === 'compact') {
    const { showHomeLink = true, showSignUpLink = false } = props;

    return (
      <footer className="w-full rounded-xl border border-[#CFD4C9] dark:border-[#2A3E48] bg-[#F2F3ED] dark:bg-[#18252B] overflow-hidden">
        <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#2C684C] dark:bg-[#4FA67F] text-[#F6F7F3] dark:text-[#0F191C] flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-[#242B26] dark:text-[#D5DFDA] truncate">
                BCS Prep Desk
              </div>
              <div className="text-[11px] text-[#68736C] dark:text-[#83948E] truncate">
                10th–50th BCS &amp; PSC Study Workspace · +1.00 / -0.50 Standard
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#525D56] dark:text-[#AABAB3]">
            {showHomeLink && (
              <Link
                href="/"
                className="hover:text-[#285E43] dark:hover:text-[#68BC95] hover:underline underline-offset-4 whitespace-nowrap"
              >
                Overview
              </Link>
            )}
            {showSignUpLink && (
              <Link
                href="/signup"
                className="hover:text-[#285E43] dark:hover:text-[#68BC95] hover:underline underline-offset-4 whitespace-nowrap"
              >
                Request Gmail Access
              </Link>
            )}
            <span className="text-[#C7CDC1] dark:text-[#324753]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#68736C] dark:text-[#83948E] whitespace-nowrap">
              Firestore &amp; MongoDB Atlas
            </span>
          </div>
        </div>
      </footer>
    );
  }

  const { onScrollToSection, onSignIn, signingIn } = props;

  return (
    <footer className="w-full bg-[#F2F3ED] dark:bg-[#18252B] border border-[#CFD4C9] dark:border-[#2A3E48] rounded-xl overflow-hidden">
      <div className="px-4 sm:px-7 lg:px-10 py-7 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-y-7 sm:gap-x-8 items-start">
          {/* Column 1: Identity & Scope */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-3 min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#2C684C] dark:bg-[#4FA67F] text-[#F6F7F3] dark:text-[#0F191C] flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-display font-bold text-base tracking-tight text-[#242B26] dark:text-[#D5DFDA] truncate">
                BCS Prep Desk
              </span>
            </div>

            <p className="text-[13px] text-[#525D56] dark:text-[#AABAB3] leading-relaxed max-w-sm">
              Structured preliminary preparation combining 10th–50th BCS and PSC Non-Cadre archives,
              topic blogs, syllabus tracking, and negative-marked 200-mark simulations.
            </p>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#68736C] dark:text-[#83948E] font-mono-tabular">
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
              <h3 className="text-[13px] font-semibold tracking-tight text-[#242B26] dark:text-[#D5DFDA]">
                PSC Preliminary Marks (200)
              </h3>
              <button
                type="button"
                onClick={() => onScrollToSection('marks')}
                className="text-xs font-medium text-[#285E43] dark:text-[#68BC95] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Full grid
              </button>
            </div>
            <dl className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-x-5 gap-y-1.5 text-xs">
              {PRELIMINARY_WEIGHTS.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-2 py-1 border-b border-[#DCE0D6] dark:border-[#2A3E48]"
                >
                  <dt className="text-[#525D56] dark:text-[#AABAB3] truncate">
                    {item.label}
                  </dt>
                  <dd className="font-mono-tabular font-semibold text-[#242B26] dark:text-[#D5DFDA] shrink-0">
                    {item.marks}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Column 3: Page Sections */}
          <div className="sm:col-span-1 lg:col-span-2 min-w-0">
            <h3 className="text-[13px] font-semibold tracking-tight text-[#242B26] dark:text-[#D5DFDA] mb-3">
              Navigation
            </h3>
            <ul className="flex flex-col items-start gap-2 text-[13px] text-[#525D56] dark:text-[#AABAB3]">
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('overview')}
                  className="hover:text-[#285E43] dark:hover:text-[#68BC95] hover:underline underline-offset-4 cursor-pointer"
                >
                  Overview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('highlights')}
                  className="hover:text-[#285E43] dark:hover:text-[#68BC95] hover:underline underline-offset-4 cursor-pointer"
                >
                  Modules
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('workflow')}
                  className="hover:text-[#285E43] dark:hover:text-[#68BC95] hover:underline underline-offset-4 cursor-pointer"
                >
                  Exam Engine
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('marks')}
                  className="hover:text-[#285E43] dark:hover:text-[#68BC95] hover:underline underline-offset-4 cursor-pointer"
                >
                  200-Mark Grid
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Workspace Access */}
          <div className="sm:col-span-2 lg:col-span-2 min-w-0 space-y-2.5">
            <h3 className="text-[13px] font-semibold tracking-tight text-[#242B26] dark:text-[#D5DFDA]">
              Access Desk
            </h3>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="min-h-[40px] w-full inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] disabled:opacity-60 text-[#F6F7F3] dark:text-[#0F191C] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{signingIn ? 'Signing in...' : 'Google Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
              <Link
                href="/signup"
                className="min-h-[40px] w-full inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg border border-[#A5C4AD] dark:border-[#2D5B4E] bg-[#DCE9DF] dark:bg-[#1B3731] hover:bg-[#CEE0D2] dark:hover:bg-[#22463E] text-[#22503A] dark:text-[#68BC95] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>Gmail Sign-Up</span>
                <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
              <PWAInstallButton variant="banner" />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#CFD4C9] dark:border-[#2A3E48] bg-[#E2E5DC] dark:bg-[#142026] px-4 sm:px-7 lg:px-10 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-[#525D56] dark:text-[#83948E]">
        <span className="text-center sm:text-left">
          BCS Prep Desk · Bangladesh Civil Service Preparation Workspace
        </span>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline">
            Firestore &amp; MongoDB Atlas Sync
          </span>
          <button
            type="button"
            onClick={handleScrollTop}
            className="inline-flex items-center gap-1 font-medium text-[#3E4841] dark:text-[#D5DFDA] hover:text-[#285E43] dark:hover:text-[#68BC95] whitespace-nowrap cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
