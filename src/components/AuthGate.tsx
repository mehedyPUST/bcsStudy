'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Clock,
  Database,
  FileText,
  GraduationCap,
  Layers,
  Menu,
  ShieldCheck,
  Target,
  Timer,
  UserPlus,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AppSettingsButton } from '@/src/components/AppSettingsButton';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { SiteFooter } from '@/src/components/SiteFooter';
import { useAuth } from '@/src/contexts/AuthContext';
import { BCS_SUBJECTS } from '@/src/data/bcsData';

type WorkflowMode = 'daily' | 'exam';

const HERO_METRICS: Array<{
  key: string;
  kicker: string;
  meta: string;
  value: string;
  sublabel: string;
  accentClass: string;
}> = [
  {
    key: 'archive',
    kicker: 'Question Archive',
    meta: '10th–50th BCS',
    value: '48,800+',
    sublabel: 'BCS, PSC Non-Cadre, Bank, Primary & topic-wise verified MCQs.',
    accentClass: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    key: 'syllabus',
    kicker: 'Official Blueprint',
    meta: '10 Subjects',
    value: '200 Marks',
    sublabel: 'Every PSC-prescribed subject mapped by official mark weight.',
    accentClass: 'text-sky-600 dark:text-sky-400',
  },
  {
    key: 'scoring',
    kicker: 'Exam Scoring',
    meta: 'PSC Standard',
    value: '+1 / -0.50',
    sublabel: 'Real countdown pressure with negative-mark deduction and OMR grid.',
    accentClass: 'text-amber-600 dark:text-amber-400',
  },
  {
    key: 'cloud',
    kicker: 'Private Sync',
    meta: 'Firestore & MongoDB',
    value: 'Dual Cloud',
    sublabel: 'Mistake vault, custom MCQs, study notes, and daily focus logs.',
    accentClass: 'text-violet-600 dark:text-violet-400',
  },
];

const PLATFORM_HIGHLIGHTS: Array<{
  key: string;
  index: string;
  Icon: typeof Database;
  iconBoxClass: string;
  title: string;
  subtitle: string;
  description: string;
  actionLabel: string;
}> = [
  {
    key: 'bank',
    index: '01',
    Icon: Database,
    iconBoxClass:
      'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-400',
    title: 'Multi-Stream Question Bank',
    subtitle: 'BCS, PSC Non-Cadre & Competitive Exams',
    description:
      'Filter across 10th–50th BCS, PSC Non-Cadre papers, Bank & Primary sets, and subject blogs. Inspect updated statutory keys, add personal MCQs, or export offline sheets.',
    actionLabel: 'Browse in Workspace',
  },
  {
    key: 'simulator',
    index: '02',
    Icon: Timer,
    iconBoxClass:
      'bg-sky-50 border-sky-200 text-sky-700 dark:bg-sky-500/15 dark:border-sky-500/30 dark:text-sky-400',
    title: 'Negative-Marked Exam Engine',
    subtitle: 'Full 200-Mark & Past Paper Mocks',
    description:
      'Take 15-question sprints, subject drills, full 200-question 120-minute simulations, or exact past BCS papers with an interactive OMR flag palette and post-exam analytics.',
    actionLabel: 'Launch Exam Desk',
  },
  {
    key: 'vault',
    index: '03',
    Icon: CheckSquare,
    iconBoxClass:
      'bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-500/15 dark:border-violet-500/30 dark:text-violet-400',
    title: 'Syllabus & Mistake Vault',
    subtitle: 'Targeted Weak-Area Conversion',
    description:
      'Track mastery and confidence scores across every official syllabus unit while automatically capturing wrong MCQ attempts into a searchable mistake vault and revision notes.',
    actionLabel: 'Open Mastery Tracker',
  },
];

const WORKFLOW_GUIDES: Record<
  WorkflowMode,
  {
    headline: string;
    steps: Array<{
      number: string;
      Icon: typeof Target;
      iconBoxClass: string;
      hintClass: string;
      title: string;
      summary: string;
      actionHint: string;
    }>;
  }
> = {
  daily: {
    headline:
      'A disciplined four-step daily cycle connecting syllabus planning, rapid recall, mistake isolation, and focused time logging.',
    steps: [
      {
        number: '01',
        Icon: Target,
        iconBoxClass:
          'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-400',
        hintClass: 'text-emerald-700 dark:text-emerald-400',
        title: 'Set Target & Daily Checklist',
        summary:
          'Configure your target BCS cycle, exam date countdown, and daily study minute goal with subject-tagged tasks.',
        actionHint: 'Overview · Daily Checklist',
      },
      {
        number: '02',
        Icon: BookOpen,
        iconBoxClass:
          'bg-sky-50 border-sky-200 text-sky-700 dark:bg-sky-500/15 dark:border-sky-500/30 dark:text-sky-400',
        hintClass: 'text-sky-700 dark:text-sky-400',
        title: 'Drill MCQs or Flashcards',
        summary:
          'Switch between classic MCQ mode with keyboard shortcuts (1–4) and Flashcard rapid recall across filtered batches.',
        actionHint: 'Practice · MCQ & Flashcards',
      },
      {
        number: '03',
        Icon: FileText,
        iconBoxClass:
          'bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-500/15 dark:border-violet-500/30 dark:text-violet-400',
        hintClass: 'text-violet-700 dark:text-violet-400',
        title: 'Capture Mistakes & Notes',
        summary:
          'Save tricky questions directly to personal revision notes, search past wrong answers, and export clean Markdown.',
        actionHint: 'Notes & Mistakes Vault',
      },
      {
        number: '04',
        Icon: Clock,
        iconBoxClass:
          'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-400',
        hintClass: 'text-amber-700 dark:text-amber-400',
        title: 'Log Focus Study Blocks',
        summary:
          'Record focused minutes per subject with a built-in Pomodoro timer to maintain 7-day consistency against your goal.',
        actionHint: 'Focus & Study Log',
      },
    ],
  },
  exam: {
    headline:
      'Replicate authentic Bangladesh Public Service Commission preliminary conditions before exam day.',
    steps: [
      {
        number: '01',
        Icon: Layers,
        iconBoxClass:
          'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-400',
        hintClass: 'text-emerald-700 dark:text-emerald-400',
        title: 'Choose Paper or Preset',
        summary:
          'Select an exact 10th–50th BCS past paper, filtered archive subset, or a balanced 200-question full preliminary set.',
        actionHint: 'Model Test · Setup',
      },
      {
        number: '02',
        Icon: Timer,
        iconBoxClass:
          'bg-sky-50 border-sky-200 text-sky-700 dark:bg-sky-500/15 dark:border-sky-500/30 dark:text-sky-400',
        hintClass: 'text-sky-700 dark:text-sky-400',
        title: 'Solve Under Countdown & OMR',
        summary:
          'Navigate questions cleanly with the live OMR grid, flag uncertain items for review, and manage your 120-minute clock.',
        actionHint: 'Live Exam Session',
      },
      {
        number: '03',
        Icon: ShieldCheck,
        iconBoxClass:
          'bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-500/15 dark:border-violet-500/30 dark:text-violet-400',
        hintClass: 'text-violet-700 dark:text-violet-400',
        title: 'Inspect +1 / -0.50 Breakdown',
        summary:
          'Review exact negative-mark losses, subject-by-subject net marks, and filter wrong, skipped, or flagged answers.',
        actionHint: 'Post-Exam Analytics',
      },
      {
        number: '04',
        Icon: CheckCircle2,
        iconBoxClass:
          'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-400',
        hintClass: 'text-amber-700 dark:text-amber-400',
        title: 'Update 200-Mark Readiness',
        summary:
          'Every submitted simulation feeds your weighted 200-mark readiness score and identifies the highest-value subject gap.',
        actionHint: 'Export Readiness JSON',
      },
    ],
  },
};

export function AuthGate() {
  const { signInWithGoogle, signingIn, authError } = useAuth();
  const [imgError, setImgError] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workflowMode, setWorkflowMode] = useState<WorkflowMode>('daily');

  const currentGuide = WORKFLOW_GUIDES[workflowMode];

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bcs-ambient-canvas text-[var(--ink-primary)] p-2 sm:p-4 lg:p-6 flex flex-col">
      <div className="max-w-[1320px] mx-auto w-full flex-1 flex flex-col gap-6 sm:gap-8">
        {/* Top Navbar: Single-line Brand + 4 Nav Links + 1 Action Cluster */}
        <header className="sticky top-2 sm:top-3 z-40 w-full bg-[var(--bg-shell)]/95 backdrop-blur-md rounded-xl border border-[var(--border-hairline)]">
          <div className="px-3.5 sm:px-5 h-[56px] flex items-center justify-between gap-3">
            <a
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('overview');
              }}
              className="flex items-center gap-2.5 min-w-0 shrink-0"
            >
              <span className="w-8 h-8 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-on-primary)] flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap">
                BCS Prep Desk
              </span>
            </a>

            <nav
              aria-label="Primary sections"
              className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[var(--ink-secondary)]"
            >
              <button
                type="button"
                onClick={() => scrollToSection('overview')}
                className="hover:text-[var(--accent-ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('highlights')}
                className="hover:text-[var(--accent-ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Modules
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('workflow')}
                className="hover:text-[var(--accent-ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Exam Engine
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('marks')}
                className="hover:text-[var(--accent-ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                200-Mark Grid
              </button>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <AppSettingsButton variant="compact" />
              <PWAInstallButton variant="compact" />

              <Link
                href="/signup"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Up</span>
              </Link>

              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={signingIn}
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden w-10 h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] flex items-center justify-center cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden overflow-hidden border-t border-[var(--border-hairline)] px-4 py-3 space-y-2.5"
              >
                <div className="grid grid-cols-2 gap-2 text-xs font-medium text-[var(--ink-primary)]">
                  <button
                    type="button"
                    onClick={() => scrollToSection('overview')}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-left cursor-pointer"
                  >
                    Overview
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('highlights')}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-left cursor-pointer"
                  >
                    Modules
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('workflow')}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-left cursor-pointer"
                  >
                    Exam Engine
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('marks')}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-left cursor-pointer"
                  >
                    200-Mark Grid
                  </button>
                </div>
                <AppSettingsButton variant="menu" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Link
                    href="/signup"
                    className="min-h-[44px] w-full py-2.5 px-4 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)] text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Up (Gmail)</span>
                  </Link>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    disabled={signingIn}
                    className="min-h-[44px] w-full py-2.5 px-4 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Main Public Canvas */}
        <main className="flex-1 space-y-10 sm:space-y-12">
          {/* Split Hero + Unified 4-Cell Telemetry Strip */}
          <section id="overview" className="scroll-mt-24 space-y-4">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[var(--accent-ink)]">
                      <span>Bangladesh Civil Service</span>
                      <span aria-hidden="true" className="text-[var(--border-strong)]">
                        ·
                      </span>
                      <span>10th–50th BCS &amp; PSC Archive</span>
                      <span aria-hidden="true" className="text-[var(--border-strong)]">
                        ·
                      </span>
                      <span>Personal Study Desk</span>
                    </div>

                    <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[var(--ink-primary)] leading-[1.12] tracking-[-0.02em] text-balance">
                      Structured preparation for all 200 BCS marks.
                    </h1>

                    <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
                      An integrated preparation workspace combining 48,800+ verified MCQs across
                      BCS, PSC Non-Cadre, and competitive job exams with updated statutory keys,
                      negative-scored simulations, and private cloud revision notes.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={signInWithGoogle}
                        disabled={signingIn}
                        className="group min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-[var(--accent-on-primary)] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>
                          {signingIn ? 'Connecting Workspace...' : 'Sign in with Google'}
                        </span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>

                      <Link
                        href="/signup"
                        className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] hover:opacity-90 text-sm font-semibold text-[var(--accent-ink)] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <UserPlus className="w-4 h-4" aria-hidden="true" />
                        <span>Sign Up (Gmail)</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => scrollToSection('marks')}
                        className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-surface-elevated)] text-sm font-medium text-[var(--ink-primary)] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        200-Mark Curriculum
                      </button>
                    </div>

                    {authError && (
                      <p
                        className="text-sm text-rose-700 dark:text-rose-200 dark:border dark:border-rose-500/40 dark:bg-rose-500/15 dark:px-3 dark:py-2 dark:rounded-lg font-medium"
                        role="alert"
                      >
                        {authError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-5 flex">
                  <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full min-h-[240px] rounded-xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]">
                    {!imgError ? (
                      <>
                        <img
                          src="/images/bcs_study_desk.jpg"
                          alt="BCS preparation study desk with books, notebook, and pen"
                          referrerPolicy="no-referrer"
                          onError={() => setImgError(true)}
                          className="w-full h-full object-cover object-center dark:brightness-90"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
                          <div className="text-xs font-medium text-white/95 leading-snug">
                            Complete BCS &amp; PSC archive synced with your private syllabus and
                            mistake vault.
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full p-8 bg-[var(--bg-surface-soft)] flex flex-col items-center justify-center text-center gap-3">
                        <BookOpen className="w-10 h-10 text-[var(--accent-primary)]" aria-hidden="true" />
                        <div className="font-display text-base font-semibold text-[var(--ink-primary)]">
                          BCS Preliminary &amp; Revision Desk
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] max-w-xs">
                          10 official subjects, 48,800+ MCQs, negative-marked timed tests, and cloud
                          study logs.
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Unified 4-Column Hairline Telemetry Strip (Single Elevation) */}
            <div className="grid grid-cols-2 xl:grid-cols-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
              {HERO_METRICS.map((metric, idx) => (
                <div
                  key={metric.key}
                  className={`p-4 sm:p-5 flex flex-col justify-between gap-2 border-[var(--border-hairline)] ${
                    idx < 2 ? 'border-b xl:border-b-0' : ''
                  } ${
                    idx % 2 === 0 ? 'border-r' : idx === 1 ? 'xl:border-r' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                    <span className={`font-semibold truncate ${metric.accentClass}`}>
                      {metric.kicker}
                    </span>
                    <span className="font-mono text-[11px] font-medium text-[var(--ink-muted)] whitespace-nowrap shrink-0">
                      {metric.meta}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="font-display font-mono-tabular text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)] leading-tight">
                      {metric.value}
                    </div>
                    <p className="text-[11px] sm:text-xs text-[var(--ink-secondary)] leading-relaxed">
                      {metric.sublabel}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Platform Modules (Open Canvas Section Header + 3 Crisp Cards — No Card-in-Card) */}
          <section id="highlights" className="scroll-mt-24 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
              <div className="max-w-2xl space-y-1">
                <div className="text-xs font-semibold text-[var(--accent-ink)]">
                  Integrated Study Architecture
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)] text-balance">
                  Built around a serious BCS aspirant&apos;s daily execution
                </h2>
              </div>
              <span className="font-mono-tabular text-xs text-[var(--ink-muted)] shrink-0">
                10 Subjects · 41+ Exam Cycles · Cloud Synced
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PLATFORM_HIGHLIGHTS.map((item) => {
                const Icon = item.Icon;
                return (
                  <div
                    key={item.key}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-border)] transition-colors p-5 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center ${item.iconBoxClass}`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <span className="font-mono-tabular text-xs font-semibold text-[var(--ink-muted)]">
                          {item.index}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                          {item.title}
                        </h3>
                        <p className="text-xs font-medium text-[var(--accent-ink)] mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>

                      <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-hairline)]">
                      <button
                        type="button"
                        onClick={signInWithGoogle}
                        disabled={signingIn}
                        className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-80 cursor-pointer"
                      >
                        <span>{item.actionLabel}</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4-Stage Preparation Workflow */}
          <section id="workflow" className="scroll-mt-24 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-3 border-b border-[var(--border-hairline)]">
              <div className="max-w-2xl space-y-1">
                <div className="text-xs font-semibold text-[var(--accent-ink)]">
                  Preparation Lifecycle
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)] text-balance">
                  Two coordinated tracks from syllabus unit to final exam readiness
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {currentGuide.headline}
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Workflow track"
                className="bcs-slide-bar gap-1 p-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] self-start lg:self-auto shrink-0"
              >
                {(
                  [
                    { id: 'daily', label: 'Daily Study Loop' },
                    { id: 'exam', label: 'Model Exam Cycle' },
                  ] as const
                ).map((tab) => {
                  const selected = workflowMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setWorkflowMode(tab.id)}
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={workflowMode}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {currentGuide.steps.map((step) => {
                  const Icon = step.Icon;
                  return (
                    <div
                      key={step.number}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className={`w-9 h-9 rounded-lg border flex items-center justify-center ${step.iconBoxClass}`}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <span className="font-mono-tabular text-xs font-semibold text-[var(--ink-muted)]">
                            {step.number}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-semibold text-[var(--ink-primary)]">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                          {step.summary}
                        </p>
                      </div>
                      <div
                        className={`pt-3 border-t border-[var(--border-hairline)] text-[11px] font-medium ${step.hintClass}`}
                      >
                        {step.actionHint}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </section>

          {/* Official 200-Mark Preliminary Distribution Grid */}
          <section
            id="marks"
            className="scroll-mt-24 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl overflow-hidden"
          >
            <div className="px-5 sm:px-7 py-5 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[var(--accent-ink)]">
                  PSC Curriculum Map
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)] mt-1">
                  Official BCS Preliminary Mark Distribution
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1">
                  All 10 official subjects weighted across 200 marks inside the workspace tracker.
                </p>
              </div>
              <div className="font-mono-tabular text-sm font-semibold text-[var(--accent-ink)] whitespace-nowrap">
                Total: 200 Marks
              </div>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {BCS_SUBJECTS.map((subject, idx) => (
                <div
                  key={subject.id}
                  className="px-5 sm:px-7 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[var(--bg-surface-soft)] transition-colors"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono-tabular text-xs text-[var(--ink-muted)] w-6 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {subject.nameBn}
                      </span>
                      <span className="text-[var(--border-strong)] mx-2" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-sm text-[var(--ink-secondary)]">
                        {subject.nameEn}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-5 text-sm pl-9 sm:pl-0 shrink-0">
                    <span className="text-xs text-[var(--ink-muted)] hidden lg:inline max-w-md truncate">
                      {subject.focusSummary}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--accent-ink)] whitespace-nowrap">
                      {subject.marks} Marks
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>

        <SiteFooter
          variant="public"
          onScrollToSection={scrollToSection}
          onSignIn={signInWithGoogle}
          signingIn={signingIn}
        />
      </div>
    </div>
  );
}
