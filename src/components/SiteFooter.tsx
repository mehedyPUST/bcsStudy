'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUp,
  UserPlus,
} from 'lucide-react';
import { BrandLogoMark } from '@/src/components/BrandLogo';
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

export function SiteFooter(props: SiteFooterProps) {
  const handleScrollTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (props.variant === 'workspace') {
    const {
      targetBcs,
      totalQuestions,
      onScrollTop,
    } = props;

    return (
      <footer className="no-print mt-5 pt-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-[var(--ink-muted)]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-tabular">
          <span className="font-sans font-semibold text-[var(--ink-secondary)]">
            Job Assistant
          </span>
          <span aria-hidden="true">·</span>
          <span>{targetBcs}</span>
          <span aria-hidden="true">·</span>
          <span>{totalQuestions.toLocaleString()} MCQs</span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">200 Marks (+1.00 / -0.50)</span>
        </div>

        <button
          type="button"
          onClick={onScrollTop}
          className="self-start sm:self-auto min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to top</span>
        </button>
      </footer>
    );
  }

  if (props.variant === 'compact') {
    const { showHomeLink = true, showSignUpLink = false } = props;

    return (
      <footer className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
        <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogoMark size={32} className="rounded-lg shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-[var(--ink-primary)] truncate">
                Job Assistant
              </div>
              <div className="text-[11px] text-[var(--ink-muted)] truncate">
                10th–51st BCS &amp; PSC Study Workspace
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[var(--ink-secondary)]">
            {showHomeLink && (
              <Link
                href="/"
                className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 whitespace-nowrap"
              >
                Overview
              </Link>
            )}
            {showSignUpLink && (
              <Link
                href="/signup"
                className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 whitespace-nowrap"
              >
                Request Access
              </Link>
            )}
            <span className="text-[var(--border-strong)]" aria-hidden="true">
              ·
            </span>
            <span className="text-[var(--ink-muted)] font-mono-tabular whitespace-nowrap">
              200-Mark Standard
            </span>
          </div>
        </div>
      </footer>
    );
  }

  const { onScrollToSection, onSignIn, signingIn } = props;

  return (
    <footer className="w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] overflow-hidden">
      <div className="px-4 sm:px-7 lg:px-10 py-7 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-y-7 sm:gap-x-8 items-start">
          {/* Column 1: Identity & Scope */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-3 min-w-0">
            <div className="flex items-center gap-2.5">
              <BrandLogoMark size={34} className="rounded-lg shrink-0" />
              <span className="font-display font-bold text-base tracking-tight text-[var(--ink-primary)] truncate">
                Job Assistant
              </span>
            </div>

            <p className="text-[13px] text-[var(--ink-secondary)] leading-relaxed max-w-sm">
              Structured preliminary preparation combining 10th–51st BCS and PSC Non-Cadre archives,
              topic blogs, syllabus tracking, and negative-marked 200-mark simulations.
            </p>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--ink-muted)] font-mono-tabular">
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
              <h3 className="text-[13px] font-semibold tracking-tight text-[var(--ink-primary)]">
                PSC Preliminary Marks (200)
              </h3>
              <button
                type="button"
                onClick={() => onScrollToSection('marks')}
                className="text-xs font-medium text-[var(--accent-ink)] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Full grid
              </button>
            </div>
            <dl className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-x-5 gap-y-1.5 text-xs">
              {PRELIMINARY_WEIGHTS.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-2 py-1 border-b border-[var(--border-hairline)]"
                >
                  <dt className="text-[var(--ink-secondary)] truncate">
                    {item.label}
                  </dt>
                  <dd className="font-mono-tabular font-semibold text-[var(--ink-primary)] shrink-0">
                    {item.marks}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Column 3: Page Sections */}
          <div className="sm:col-span-1 lg:col-span-2 min-w-0">
            <h3 className="text-[13px] font-semibold tracking-tight text-[var(--ink-primary)] mb-3">
              Navigation
            </h3>
            <ul className="flex flex-col items-start gap-2 text-[13px] text-[var(--ink-secondary)]">
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('overview')}
                  className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 cursor-pointer"
                >
                  Overview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('highlights')}
                  className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 cursor-pointer"
                >
                  Modules
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('workflow')}
                  className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 cursor-pointer"
                >
                  Exam Engine
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('marks')}
                  className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 cursor-pointer"
                >
                  200-Mark Grid
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Workspace Access */}
          <div className="sm:col-span-2 lg:col-span-2 min-w-0 space-y-2.5">
            <h3 className="text-[13px] font-semibold tracking-tight text-[var(--ink-primary)]">
              Access Desk
            </h3>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="min-h-[40px] w-full inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-[var(--accent-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{signingIn ? 'Signing in...' : 'Google Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
              <Link
                href="/signup"
                className="min-h-[40px] w-full inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] hover:brightness-95 text-[var(--accent-ink)] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>Gmail Sign-Up</span>
                <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
              <PWAInstallButton variant="banner" />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] px-4 sm:px-7 lg:px-10 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-[var(--ink-muted)]">
        <div className="text-center sm:text-left leading-relaxed">
          <p className="font-medium text-[var(--ink-secondary)]">
            Developed by Mehedy Hasan
          </p>
          <p className="font-mono-tabular text-[var(--ink-muted)]">
            <a
              href="mailto:mehedy.pust@gmail.com"
              className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 transition-colors"
            >
              mehedy.pust@gmail.com
            </a>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleScrollTop}
            className="inline-flex items-center gap-1 font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-ink)] whitespace-nowrap cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
