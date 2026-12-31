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
import { BrandLogoMark } from '@/src/components/BrandLogo';
import { SiteFooter } from '@/src/components/SiteFooter';
import { StatusBanner } from '@/src/components/ui/WorkspacePrimitives';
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
    meta: '10th–51st BCS',
    value: '48,800+',
    sublabel: 'BCS, PSC Non-Cadre, Bank, Primary & topical MCQs.',
    accentClass: 'text-[var(--accent-ink)]',
  },
  {
    key: 'syllabus',
    kicker: 'Official Blueprint',
    meta: '10 Subjects',
    value: '200 Marks',
    sublabel: 'PSC-prescribed subjects mapped by mark weight.',
    accentClass: 'text-[var(--accent-ink)]',
  },
  {
    key: 'scoring',
    kicker: 'Exam Scoring',
    meta: 'PSC Standard',
    value: '+1 / -0.50',
    sublabel: 'Timed simulations with negative-mark deduction and OMR grid.',
    accentClass: 'text-[var(--accent-ink)]',
  },
  {
    key: 'cloud',
    kicker: 'Study Records',
    meta: 'Auto Sync',
    value: 'Synced',
    sublabel: 'Mistake vault, custom MCQs, revision notes & logs.',
    accentClass: 'text-[var(--accent-ink)]',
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
      'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
    title: 'Multi-Stream Question Bank',
    subtitle: 'BCS, PSC Non-Cadre & Competitive Exams',
    description:
      'Filter across 10th–51st BCS, PSC Non-Cadre papers, Bank & Primary sets, and subject blogs with updated statutory keys.',
    actionLabel: 'Browse in Workspace',
  },
  {
    key: 'simulator',
    index: '02',
    Icon: Timer,
    iconBoxClass:
      'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
    title: 'Negative-Marked Exam Engine',
    subtitle: 'Full 200-Mark & Past Paper Mocks',
    description:
      'Take quick sprints, subject drills, 120-minute 200-question simulations, or past BCS papers with an interactive OMR grid.',
    actionLabel: 'Launch Exam Desk',
  },
  {
    key: 'vault',
    index: '03',
    Icon: CheckSquare,
    iconBoxClass:
      'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
    title: 'Syllabus & Mistake Vault',
    subtitle: 'Targeted Weak-Area Conversion',
    description:
      'Track mastery across official syllabus units while automatically capturing missed MCQs into your searchable mistake vault.',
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
      'Syllabus planning, rapid recall, mistake isolation, and focused time logging.',
    steps: [
      {
        number: '01',
        Icon: Target,
        iconBoxClass:
          'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
        hintClass: 'text-[var(--accent-ink)]',
        title: 'Target & Daily Checklist',
        summary:
          'Set your target BCS cycle, exam countdown, and subject-tagged daily study tasks.',
        actionHint: 'Overview · Checklist',
      },
      {
        number: '02',
        Icon: BookOpen,
        iconBoxClass:
          'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
        hintClass: 'text-[var(--accent-ink)]',
        title: 'MCQs & Flashcards',
        summary:
          'Switch between keyboard-driven MCQ mode (1–4) and Flashcard rapid recall.',
        actionHint: 'Practice · Drills',
      },
      {
        number: '03',
        Icon: FileText,
        iconBoxClass:
          'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
        hintClass: 'text-[var(--accent-ink)]',
        title: 'Mistakes & Notes',
        summary:
          'Save tricky questions to personal revision notes and review missed items.',
        actionHint: 'Notes & Mistakes Vault',
      },
      {
        number: '04',
        Icon: Clock,
        iconBoxClass:
          'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
        hintClass: 'text-[var(--accent-ink)]',
        title: 'Focus Study Blocks',
        summary:
          'Log focused minutes per subject with a built-in Pomodoro timer.',
        actionHint: 'Focus & Study Log',
      },
    ],
  },
  exam: {
    headline:
      'Authentic PSC preliminary scoring and timing before exam day.',
    steps: [
      {
        number: '01',
        Icon: Layers,
        iconBoxClass:
          'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
        hintClass: 'text-[var(--accent-ink)]',
        title: 'Select Paper or Preset',
        summary:
          'Run a past 10th–51st BCS paper, filtered subset, or balanced 200-question mock.',
        actionHint: 'Model Test · Setup',
      },
      {
        number: '02',
        Icon: Timer,
        iconBoxClass:
          'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
        hintClass: 'text-[var(--accent-ink)]',
        title: 'Countdown & OMR Grid',
        summary:
          'Flag uncertain items and manage pacing across your 120-minute exam window.',
        actionHint: 'Live Exam Session',
      },
      {
        number: '03',
        Icon: ShieldCheck,
        iconBoxClass:
          'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
        hintClass: 'text-[var(--accent-ink)]',
        title: '+1 / -0.50 Analytics',
        summary:
          'Inspect negative-mark losses, subject net marks, and flagged items.',
        actionHint: 'Post-Exam Breakdown',
      },
      {
        number: '04',
        Icon: CheckCircle2,
        iconBoxClass:
          'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)]',
        hintClass: 'text-[var(--accent-ink)]',
        title: '200-Mark Readiness',
        summary:
          'Completed mocks update your weighted score projection and priority gaps.',
        actionHint: 'Readiness Score',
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
              <BrandLogoMark size={34} className="rounded-lg shrink-0" />
              <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap">
                Job Assistant
              </span>
            </a>

            <nav
              aria-label="Primary sections"
              className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[var(--ink-secondary)]"
            >
              <button
                type="button"
                onClick={() => scrollToSection('overview')}
                className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('highlights')}
                className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Modules
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('workflow')}
                className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Exam Engine
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('marks')}
                className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                200-Mark Grid
              </button>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <AppSettingsButton variant="compact" />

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
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] p-5 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[var(--accent-ink)]">
                      <span>Bangladesh Civil Service</span>
                      <span aria-hidden="true" className="text-[var(--border-strong)]">
                        ·
                      </span>
                      <span className="text-[var(--ink-secondary)]">10th–51st BCS &amp; PSC Archive</span>
                    </p>

                    <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[var(--ink-primary)] leading-[1.12] tracking-[-0.02em] text-balance">
                      Structured preparation for all 200 BCS marks.
                    </h1>

                    <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
                      48,800+ BCS &amp; PSC MCQs, updated statutory keys, negative-scored mocks, and private revision notes in one calm reading workspace.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={signInWithGoogle}
                        disabled={signingIn}
                        className="group min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-[var(--accent-on-primary)] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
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
                        className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] hover:opacity-90 text-sm font-semibold text-[var(--accent-ink)] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <UserPlus className="w-4 h-4" aria-hidden="true" />
                        <span>Sign Up (Gmail)</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => scrollToSection('marks')}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-surface-elevated)] text-sm font-medium text-[var(--ink-primary)] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        200-Mark Curriculum
                      </button>
                    </div>

                    {authError ? <StatusBanner tone="danger" message={authError} /> : null}

                    <div className="pt-3 border-t border-[var(--border-hairline)] text-xs leading-relaxed">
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
                  </div>
                </div>

                <div className="lg:col-span-5 flex">
                  <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full min-h-[240px] rounded-xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]">
                    {!imgError ? (
                      <img
                        src="/images/bcs_study_desk.jpg"
                        alt="BCS preparation study desk with books, notebook, and pen"
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover object-center dark:brightness-90"
                      />
                    ) : (
                      <div className="w-full h-full p-8 bg-[var(--bg-surface-soft)] flex flex-col items-center justify-center text-center gap-3">
                        <BookOpen className="w-10 h-10 text-[var(--accent-primary)]" aria-hidden="true" />
                        <div className="font-display text-base font-semibold text-[var(--ink-primary)]">
                          BCS Preliminary &amp; Revision Desk
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] max-w-xs">
                          10 subjects, 48,800+ MCQs, timed mocks &amp; study logs.
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Unified 4-Column Hairline Telemetry Strip (Single Elevation) */}
            <div className="grid grid-cols-2 xl:grid-cols-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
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
                    <div className="font-mono-tabular text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)] leading-tight">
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
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] hover:border-[var(--accent-border)] hover:shadow-[var(--shadow-elevated)] transition-all p-5 flex flex-col justify-between gap-5"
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
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)]">
                  Official BCS Preliminary Mark Distribution
                </h2>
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
                  <div className="flex items-center gap-4 text-sm pl-9 sm:pl-0 shrink-0">
                    <span className="text-xs text-[var(--ink-muted)] hidden lg:inline max-w-md truncate">
                      {subject.focusSummary}
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden sm:block w-20 h-1.5 rounded-full bg-[var(--bg-surface-soft)] overflow-hidden shrink-0"
                    >
                      <span
                        className="block h-full rounded-full bg-[var(--accent-primary)]/75"
                        style={{ width: `${Math.round((subject.marks / 35) * 100)}%` }}
                      />
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--accent-ink)] whitespace-nowrap w-[72px] text-right">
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
