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
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { SurfaceCard, type CardHue } from '@/src/components/SurfaceCard';
import { ThemeToggle } from '@/src/components/ThemeToggle';
import { useAuth } from '@/src/contexts/AuthContext';
import { BCS_SUBJECTS } from '@/src/data/bcsData';

type WorkflowMode = 'daily' | 'exam';

const HERO_METRICS: Array<{
  key: string;
  hue: CardHue;
  kicker: string;
  meta: string;
  value: string;
  sublabel: string;
}> = [
  {
    key: 'archive',
    hue: 'emerald',
    kicker: 'Question Archive',
    meta: '10th–50th BCS',
    value: '5,422',
    sublabel: 'Verified preliminary MCQs with updated statutory answers.',
  },
  {
    key: 'syllabus',
    hue: 'sky',
    kicker: 'Official Blueprint',
    meta: '10 Subjects',
    value: '200 Marks',
    sublabel: 'Every PSC-prescribed subject mapped by mark weight.',
  },
  {
    key: 'scoring',
    hue: 'amber',
    kicker: 'Exam Scoring',
    meta: 'PSC Standard',
    value: '+1 / -0.50',
    sublabel: 'Real countdown pressure with negative-mark deduction.',
  },
  {
    key: 'cloud',
    hue: 'violet',
    kicker: 'Private Sync',
    meta: 'Cloud Desk',
    value: 'Firestore',
    sublabel: 'Mistake vault, custom MCQs, study notes, and daily logs.',
  },
];

const PLATFORM_HIGHLIGHTS: Array<{
  key: string;
  index: string;
  hue: CardHue;
  Icon: typeof Database;
  iconBoxClass: string;
  title: string;
  subtitle: string;
  description: string;
  actionLabel: string;
}> = [
  {
    key: 'bank',
    index: '01.',
    hue: 'emerald',
    Icon: Database,
    iconBoxClass:
      'bg-gradient-to-br from-emerald-500 to-emerald-600 dark:bg-none dark:bg-[#023430] dark:border dark:border-[#00684A] text-white dark:text-[#00ED64] shadow-md shadow-emerald-500/20 dark:shadow-none',
    title: '10th–50th BCS Question Bank',
    subtitle: 'Full Archive & Statutory Keys',
    description:
      'Filter across 41 past BCS preliminary cycles, inspect updated legal and constitutional answers, add custom MCQs, bulk-import study sets, or print clean offline practice sheets.',
    actionLabel: 'Browse in Workspace',
  },
  {
    key: 'simulator',
    index: '02.',
    hue: 'sky',
    Icon: Timer,
    iconBoxClass:
      'bg-gradient-to-br from-blue-500 to-blue-600 dark:bg-none dark:bg-[#0B2C3D] dark:border dark:border-[#38BDF8]/40 text-white dark:text-[#38BDF8] shadow-md shadow-blue-500/20 dark:shadow-none',
    title: 'Negative-Marked Exam Engine',
    subtitle: 'Full 200-Mark & Past Paper Mocks',
    description:
      'Take 15-question quick sprints, subject drills, full 200-question 120-minute simulations, or exact past BCS papers with an interactive OMR flag palette and post-exam analysis.',
    actionLabel: 'Launch Exam Desk',
  },
  {
    key: 'vault',
    index: '03.',
    hue: 'violet',
    Icon: CheckSquare,
    iconBoxClass:
      'bg-gradient-to-br from-purple-500 to-purple-600 dark:bg-none dark:bg-[#231B3D] dark:border dark:border-[#A78BFA]/40 text-white dark:text-[#C4B5FD] shadow-md shadow-purple-500/20 dark:shadow-none',
    title: 'Syllabus & Mistake Vault',
    subtitle: 'Targeted Weak-Area Conversion',
    description:
      'Track mastery and confidence scores across every official syllabus unit while automatically capturing wrong MCQ attempts into a searchable mistake vault and Markdown revision notes.',
    actionLabel: 'Open Mastery Tracker',
  },
];

const WORKFLOW_GUIDES: Record<
  WorkflowMode,
  {
    headline: string;
    steps: Array<{
      number: string;
      hue: CardHue;
      Icon: typeof Target;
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
        number: '01.',
        hue: 'emerald',
        Icon: Target,
        title: 'Set Target & Daily Checklist',
        summary:
          'Configure your target BCS cycle, exam date countdown, and daily study minute goal with subject-tagged tasks.',
        actionHint: 'Overview -> Daily Checklist',
      },
      {
        number: '02.',
        hue: 'sky',
        Icon: BookOpen,
        title: 'Drill MCQs or Flashcards',
        summary:
          'Switch between classic MCQ mode with keyboard shortcuts (1–4) and Flashcard rapid recall across filtered batches.',
        actionHint: 'Practice -> MCQ & Flashcards',
      },
      {
        number: '03.',
        hue: 'violet',
        Icon: FileText,
        title: 'Capture Mistakes & Notes',
        summary:
          'Save tricky questions directly to personal revision notes, search past wrong answers, and export clean Markdown.',
        actionHint: 'Notes & Mistakes Vault',
      },
      {
        number: '04.',
        hue: 'amber',
        Icon: Clock,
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
        number: '01.',
        hue: 'emerald',
        Icon: Layers,
        title: 'Choose Paper or Preset',
        summary:
          'Select an exact 10th–50th BCS past paper, filtered archive subset, or a balanced 200-question full preliminary set.',
        actionHint: 'Model Test -> Setup',
      },
      {
        number: '02.',
        hue: 'sky',
        Icon: Timer,
        title: 'Solve Under Countdown & OMR',
        summary:
          'Navigate questions cleanly with the live OMR grid, flag uncertain items for review, and manage your 120-minute clock.',
        actionHint: 'Live Exam Session',
      },
      {
        number: '03.',
        hue: 'violet',
        Icon: ShieldCheck,
        title: 'Inspect +1 / -0.50 Breakdown',
        summary:
          'Review exact negative-mark losses, subject-by-subject net marks, and filter wrong, skipped, or flagged answers.',
        actionHint: 'Post-Exam Analytics',
      },
      {
        number: '04.',
        hue: 'amber',
        Icon: CheckCircle2,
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
    <div className="min-h-screen bcs-ambient-canvas text-slate-900 dark:text-[#E8EDEB] p-2 sm:p-3.5 lg:p-5 flex flex-col">
      <div className="max-w-[1380px] mx-auto w-full flex-1 flex flex-col gap-5 sm:gap-7">
        {/* Top Floating Rounded Navbar (3-Zone Contract) */}
        <header className="sticky top-2 sm:top-3 z-40 w-full bg-white/95 dark:bg-[#0B2230]/95 backdrop-blur-xl rounded-2xl border border-slate-200/85 dark:border-[#1C3442] ring-1 ring-inset ring-white/75 dark:ring-0 shadow-[0_4px_20px_-12px_rgba(15,23,42,0.08)] dark:shadow-none">
          <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <a
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('overview');
              }}
              className="flex items-center gap-2.5 shrink-0"
            >
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-[#00ED64] dark:to-[#00684A] text-white dark:text-[#001E2B] flex items-center justify-center shadow-sm shadow-emerald-600/20 dark:shadow-none shrink-0">
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-base font-bold tracking-tight text-slate-900 dark:text-[#E8EDEB] leading-tight whitespace-nowrap">
                  BCS Prep Desk
                </span>
                <span className="block text-[11px] font-medium text-emerald-700 dark:text-[#00ED64] leading-tight whitespace-nowrap">
                  200-Mark Study Workspace
                </span>
              </span>
            </a>

            <nav
              aria-label="Primary sections"
              className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-slate-600 dark:text-[#B8C7CC]"
            >
              <button
                type="button"
                onClick={() => scrollToSection('overview')}
                className="hover:text-emerald-700 dark:hover:text-[#00ED64] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('highlights')}
                className="hover:text-emerald-700 dark:hover:text-[#00ED64] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Platform Modules
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('workflow')}
                className="hover:text-emerald-700 dark:hover:text-[#00ED64] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Exam Engine
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('marks')}
                className="hover:text-emerald-700 dark:hover:text-[#00ED64] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                200-Mark Grid
              </button>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <ThemeToggle variant="compact" />
              <PWAInstallButton variant="compact" />

              <Link
                href="/signup"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-[#00ED64] bg-emerald-50 dark:bg-[#023430] hover:bg-emerald-100 dark:hover:bg-[#00684A]/50 border border-emerald-200/80 dark:border-[#00684A] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Up</span>
              </Link>

              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={signingIn}
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:bg-none dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-60 rounded-xl shadow-sm shadow-emerald-600/20 dark:shadow-none transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden w-9 h-9 rounded-xl border border-slate-200/85 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] flex items-center justify-center cursor-pointer"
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
                className="lg:hidden overflow-hidden border-t border-slate-200/75 dark:border-[#1C3442] px-4 py-3 space-y-2"
              >
                <div className="grid grid-cols-2 gap-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB]">
                  <button
                    type="button"
                    onClick={() => scrollToSection('overview')}
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#112733] dark:border dark:border-[#244252] text-left cursor-pointer"
                  >
                    Overview
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('highlights')}
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#112733] dark:border dark:border-[#244252] text-left cursor-pointer"
                  >
                    Platform Modules
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('workflow')}
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#112733] dark:border dark:border-[#244252] text-left cursor-pointer"
                  >
                    Exam Engine
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('marks')}
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#112733] dark:border dark:border-[#244252] text-left cursor-pointer"
                  >
                    200-Mark Grid
                  </button>
                </div>
                <ThemeToggle variant="sidebar" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Link
                    href="/signup"
                    className="w-full py-2.5 px-4 rounded-xl border border-emerald-200 dark:border-[#00684A] bg-emerald-50 dark:bg-[#023430] text-emerald-800 dark:text-[#00ED64] text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Up (Gmail Only)</span>
                  </Link>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    disabled={signingIn}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 dark:bg-none dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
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
        <main className="flex-1 space-y-6 sm:space-y-8">
          {/* Architectural Split Hero + 4-Card Metrics Strip */}
          <section id="overview" className="scroll-mt-24 space-y-3.5 sm:space-y-4">
            <SurfaceCard
              hue="emerald"
              className="rounded-2xl border ring-1 ring-inset ring-white/75 dark:ring-0 p-5 sm:p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">
                      <span>Bangladesh Civil Service</span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-[#3A5A6A]">
                        ·
                      </span>
                      <span>10th–50th BCS Archive</span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-[#3A5A6A]">
                        ·
                      </span>
                      <span>Personal Study Desk</span>
                    </div>

                    <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold text-slate-900 dark:text-[#E8EDEB] leading-[1.12] tracking-[-0.02em] text-balance">
                      Structured preparation for all 200 BCS marks.
                    </h1>

                    <p className="text-sm sm:text-base text-slate-600 dark:text-[#B8C7CC] leading-relaxed max-w-2xl">
                      An integrated preparation workspace combining 5,422 verified MCQs across
                      10th–50th BCS with updated statutory keys, full 200-mark negative-scored
                      simulations, syllabus mastery tracking, and private cloud revision notes.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={signInWithGoogle}
                        disabled={signingIn}
                        className="group min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:bg-none dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-60 text-white dark:text-[#001E2B] text-sm font-semibold shadow-sm shadow-emerald-600/20 dark:shadow-none inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer"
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
                        className="min-h-[44px] px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-[#00684A] bg-emerald-50/90 dark:bg-[#023430] hover:bg-emerald-100 dark:hover:bg-[#00684A]/50 text-sm font-semibold text-emerald-800 dark:text-[#00ED64] shadow-2xs dark:shadow-none transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <UserPlus className="w-4 h-4" aria-hidden="true" />
                        <span>Sign Up (Gmail)</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => scrollToSection('marks')}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200/90 dark:border-[#244252] bg-white/90 dark:bg-[#112733] hover:bg-slate-50 dark:hover:bg-[#18384A] text-sm font-medium text-slate-700 dark:text-[#E8EDEB] shadow-2xs dark:shadow-none transition-colors whitespace-nowrap cursor-pointer"
                      >
                        200-Mark Curriculum
                      </button>
                    </div>

                    {authError && (
                      <p className="text-sm text-rose-700 dark:text-[#FFE4E6] dark:border dark:border-[#FB7185]/60 dark:bg-[#2D1419] dark:px-3 dark:py-2 dark:rounded-xl font-medium" role="alert">
                        {authError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-5 flex">
                  <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full min-h-[260px] rounded-2xl overflow-hidden border border-slate-200/85 dark:border-[#1C3442] ring-1 ring-inset ring-white/25 dark:ring-0 bg-slate-100 dark:bg-[#0B2230] shadow-[0_12px_32px_-16px_rgba(15,23,42,0.22)] dark:shadow-none">
                    {!imgError ? (
                      <>
                        <img
                          src="/images/bcs_study_desk.jpg"
                          alt="BCS preparation study desk with books, notebook, and pen"
                          referrerPolicy="no-referrer"
                          onError={() => setImgError(true)}
                          className="w-full h-full object-cover object-center dark:brightness-90"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-emerald-950/90 via-emerald-950/45 to-transparent dark:from-[#001E2B] dark:via-[#001E2B]/75 dark:to-transparent">
                          <div className="text-xs font-medium text-white/95 leading-snug">
                            Complete 10th–50th BCS archive synced with your private syllabus and
                            mistake vault.
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full p-8 bg-gradient-to-br from-emerald-950/10 via-slate-100 to-teal-950/10 dark:bg-none dark:bg-[#0B2230] flex flex-col items-center justify-center text-center gap-3">
                        <BookOpen className="w-10 h-10 text-emerald-700 dark:text-[#00ED64]" aria-hidden="true" />
                        <div className="font-display text-base font-semibold text-slate-900 dark:text-[#E8EDEB]">
                          BCS Preliminary &amp; Revision Desk
                        </div>
                        <div className="text-xs text-slate-500 dark:text-[#B8C7CC] max-w-xs">
                          10 official subjects, 5,422 MCQs, negative-marked timed tests, and cloud
                          study logs.
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </SurfaceCard>

            {/* 4-Column Charter Metrics Strip */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-3.5">
              {HERO_METRICS.map((metric, idx) => {
                const kickerColorClass =
                  metric.hue === 'sky'
                    ? 'text-blue-700 dark:text-[#38BDF8]'
                    : metric.hue === 'violet'
                      ? 'text-purple-700 dark:text-[#A78BFA]'
                      : metric.hue === 'amber'
                        ? 'text-amber-700 dark:text-[#FFC010]'
                        : 'text-emerald-700 dark:text-[#00ED64]';

                return (
                  <SurfaceCard
                    key={metric.key}
                    hue={metric.hue}
                    delay={0.03 * idx}
                    className="backdrop-blur-xl border ring-1 ring-inset ring-white/70 dark:ring-0 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-[#8899A0]">
                      <span className={`font-semibold truncate ${kickerColorClass}`}>
                        {metric.kicker}
                      </span>
                      <span className="font-mono text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-[#8899A0] whitespace-nowrap shrink-0">
                        {metric.meta}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="font-display font-mono-tabular text-xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-[#E8EDEB] leading-tight">
                        {metric.value}
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-[#B8C7CC] leading-relaxed">
                        {metric.sublabel}
                      </p>
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          </section>

          {/* Enterprise Platform Modules (3 Numbered Cards) */}
          <section
            id="highlights"
            className="scroll-mt-24 bg-gradient-to-b from-white/98 to-slate-50/50 dark:bg-none dark:bg-[#0B2230]/95 backdrop-blur-xl border border-slate-200/85 dark:border-[#1C3442] ring-1 ring-inset ring-white/75 dark:ring-0 rounded-2xl shadow-[0_6px_28px_-14px_rgba(15,23,42,0.09)] dark:shadow-none p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200/75 dark:border-[#1C3442]">
              <div className="max-w-2xl space-y-1.5">
                <div className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">
                  Integrated Study Architecture
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-[#E8EDEB] text-balance">
                  Built around a serious BCS aspirant&apos;s daily execution
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-[#8899A0] shrink-0">
                10 Subjects · 41 Exam Cycles · Cloud Synced
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PLATFORM_HIGHLIGHTS.map((item, idx) => {
                const Icon = item.Icon;
                return (
                  <SurfaceCard
                    key={item.key}
                    hue={item.hue}
                    delay={idx * 0.04}
                    inView
                    className="rounded-2xl border ring-1 ring-inset ring-white/70 dark:ring-0 p-5 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${item.iconBoxClass}`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-400 dark:text-[#8899A0]">
                          {item.index}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-[#E8EDEB]">{item.title}</h3>
                        <p className="font-mono text-[11px] font-medium text-emerald-700 dark:text-[#00ED64] mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>

                      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-[#B8C7CC] leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/75 dark:border-[#1C3442] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={signInWithGoogle}
                        disabled={signingIn}
                        className="group inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-[#00ED64] hover:text-emerald-950 dark:hover:text-[#19F576] cursor-pointer"
                      >
                        <span>{item.actionLabel}</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          </section>

          {/* 4-Stage Preparation Workflow */}
          <section
            id="workflow"
            className="scroll-mt-24 bg-gradient-to-b from-white/98 to-slate-50/50 dark:bg-none dark:bg-[#0B2230]/95 backdrop-blur-xl border border-slate-200/85 dark:border-[#1C3442] ring-1 ring-inset ring-white/75 dark:ring-0 rounded-2xl shadow-[0_6px_28px_-14px_rgba(15,23,42,0.09)] dark:shadow-none p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200/75 dark:border-[#1C3442]">
              <div className="max-w-2xl space-y-1.5">
                <div className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">Preparation Lifecycle</div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-[#E8EDEB] text-balance">
                  Two coordinated tracks from syllabus unit to final exam readiness
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#B8C7CC] leading-relaxed">
                  {currentGuide.headline}
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Workflow track"
                className="inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200/80 dark:border-[#1C3442] bg-slate-100/80 dark:bg-[#001E2B] self-start lg:self-auto shrink-0"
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
                      className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selected
                          ? 'text-white dark:text-[#001E2B]'
                          : 'text-slate-600 dark:text-[#B8C7CC] hover:text-emerald-700 dark:hover:text-[#00ED64]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="public-workflow-tab"
                          transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-emerald-700 dark:bg-[#00ED64] shadow-xs dark:shadow-none border border-emerald-600/80 dark:border-[#00ED64]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={workflowMode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute top-1/2 left-[12.5%] right-[12.5%] h-0.5 -translate-y-1/2 bg-gradient-to-r from-emerald-200 via-blue-200 to-purple-200 dark:from-[#00ED64]/40 dark:via-[#38BDF8]/40 dark:to-[#A78BFA]/40"
                />
                {currentGuide.steps.map((step, idx) => {
                  const Icon = step.Icon;
                  const iconBoxClass =
                    step.hue === 'sky'
                      ? 'bg-gradient-to-br from-blue-500 to-blue-600 dark:bg-none dark:bg-[#0B2C3D] dark:border dark:border-[#38BDF8]/40 text-white dark:text-[#38BDF8] shadow-md shadow-blue-500/20 dark:shadow-none'
                      : step.hue === 'violet'
                        ? 'bg-gradient-to-br from-purple-500 to-purple-600 dark:bg-none dark:bg-[#231B3D] dark:border dark:border-[#A78BFA]/40 text-white dark:text-[#C4B5FD] shadow-md shadow-purple-500/20 dark:shadow-none'
                        : step.hue === 'amber'
                          ? 'bg-gradient-to-br from-amber-500 to-orange-600 dark:bg-none dark:bg-[#29200A] dark:border dark:border-[#FFC010]/40 text-white dark:text-[#FFC010] shadow-md shadow-amber-500/20 dark:shadow-none'
                          : 'bg-gradient-to-br from-emerald-500 to-emerald-600 dark:bg-none dark:bg-[#023430] dark:border dark:border-[#00684A] text-white dark:text-[#00ED64] shadow-md shadow-emerald-500/20 dark:shadow-none';

                  const hintClass =
                    step.hue === 'sky'
                      ? 'text-blue-700 dark:text-[#38BDF8]'
                      : step.hue === 'violet'
                        ? 'text-purple-700 dark:text-[#C4B5FD]'
                        : step.hue === 'amber'
                          ? 'text-amber-700 dark:text-[#FFC010]'
                          : 'text-emerald-700 dark:text-[#00ED64]';

                  return (
                    <SurfaceCard
                      key={step.number}
                      hue={step.hue}
                      delay={idx * 0.03}
                      className="rounded-2xl border ring-1 ring-inset ring-white/70 dark:ring-0 p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconBoxClass}`}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <span className="font-mono text-xs font-semibold text-slate-400 dark:text-[#8899A0]">
                            {step.number}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-[#E8EDEB]">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-[#B8C7CC] leading-relaxed">
                          {step.summary}
                        </p>
                      </div>
                      <div
                        className={`pt-3 border-t border-slate-200/75 dark:border-[#1C3442] text-[11px] font-medium ${hintClass}`}
                      >
                        {step.actionHint}
                      </div>
                    </SurfaceCard>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </section>

          {/* Official 200-Mark Preliminary Distribution Grid */}
          <section
            id="marks"
            className="scroll-mt-24 bg-white/95 dark:bg-[#0B2230]/95 backdrop-blur-xl border border-slate-200/85 dark:border-[#1C3442] ring-1 ring-inset ring-white/75 dark:ring-0 rounded-2xl shadow-[0_6px_28px_-14px_rgba(15,23,42,0.08)] dark:shadow-none overflow-hidden"
          >
            <div className="px-5 sm:px-7 py-5 border-b border-slate-200/75 dark:border-[#1C3442] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">PSC Curriculum Map</div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#E8EDEB] mt-1">
                  Official BCS Preliminary Mark Distribution
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#B8C7CC] mt-1">
                  All 10 official subjects weighted across 200 marks inside the workspace tracker.
                </p>
              </div>
              <div className="font-mono-tabular text-sm font-semibold text-emerald-800 dark:text-[#00ED64] whitespace-nowrap">
                Total: 200 Marks
              </div>
            </div>

            <div className="divide-y divide-slate-200/75 dark:divide-[#1C3442]">
              {BCS_SUBJECTS.map((subject, idx) => (
                <div
                  key={subject.id}
                  className="px-5 sm:px-7 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/75 dark:hover:bg-[#112733]/80 transition-colors"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono-tabular text-xs text-slate-400 dark:text-[#8899A0] w-6 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
                        {subject.nameBn}
                      </span>
                      <span className="text-slate-300 dark:text-[#244252] mx-2" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-sm text-slate-600 dark:text-[#B8C7CC]">{subject.nameEn}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-5 text-sm pl-9 sm:pl-0 shrink-0">
                    <span className="text-xs text-slate-500 dark:text-[#8899A0] hidden lg:inline max-w-md truncate">
                      {subject.focusSummary}
                    </span>
                    <span className="font-mono-tabular font-semibold text-emerald-800 dark:text-[#00ED64] whitespace-nowrap">
                      {subject.marks} Marks
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>

        {/* Enterprise Rounded-2xl Footer */}
        <footer className="w-full bg-white/95 dark:bg-[#0B2230]/95 backdrop-blur-xl border border-slate-200/85 dark:border-[#1C3442] rounded-2xl shadow-[0_4px_20px_-12px_rgba(15,23,42,0.08)] dark:shadow-none overflow-hidden">
          <div
            className="h-[2px] w-full bg-gradient-to-r from-emerald-600/80 via-teal-500/55 to-transparent dark:from-[#00ED64]/70 dark:via-[#00684A]/50 dark:to-transparent"
            aria-hidden="true"
          />
          <div className="px-5 sm:px-8 lg:px-10 py-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-y-8 sm:gap-x-8 lg:gap-x-10 items-start">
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
                  A structured preparation platform pairing 10th–50th BCS past question archives
                  with timed negative-marked tests and private Firestore study tracking.
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-[#8899A0]">
                  <span>5,422 Verified MCQs</span>
                  <span aria-hidden="true">·</span>
                  <span>200 Preliminary Marks</span>
                  <span aria-hidden="true">·</span>
                  <span>-0.50 Penalty</span>
                </div>
              </div>

              <div className="sm:col-span-1 lg:col-span-2 min-w-0">
                <h3 className="text-[13px] font-semibold tracking-tight text-slate-900 dark:text-[#E8EDEB] mb-3">
                  Sections
                </h3>
                <ul className="flex flex-col items-start gap-2 text-[13px] text-slate-600 dark:text-[#B8C7CC]">
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('overview')}
                      className="hover:text-emerald-700 dark:hover:text-[#00ED64] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Overview
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('highlights')}
                      className="hover:text-emerald-700 dark:hover:text-[#00ED64] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Platform Modules
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('workflow')}
                      className="hover:text-emerald-700 dark:hover:text-[#00ED64] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Exam Engine
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('marks')}
                      className="hover:text-emerald-700 dark:hover:text-[#00ED64] hover:underline underline-offset-4 cursor-pointer"
                    >
                      200-Mark Grid
                    </button>
                  </li>
                </ul>
              </div>

              <div className="sm:col-span-1 lg:col-span-3 min-w-0">
                <h3 className="text-[13px] font-semibold tracking-tight text-slate-900 dark:text-[#E8EDEB] mb-3">
                  Workspace Capabilities
                </h3>
                <ul className="flex flex-col gap-2 text-[13px] text-slate-600 dark:text-[#B8C7CC] leading-snug">
                  <li className="pb-1.5 border-b border-slate-100 dark:border-[#1C3442]">
                    10th–50th BCS archive &amp; statutory keys
                  </li>
                  <li className="pb-1.5 border-b border-slate-100 dark:border-[#1C3442]">
                    OMR flag palette &amp; 120-min timer
                  </li>
                  <li className="pb-1.5 border-b border-slate-100 dark:border-[#1C3442]">
                    Flashcards, bulk paste &amp; print sheets
                  </li>
                  <li>Private Firestore backup &amp; Markdown notes</li>
                </ul>
              </div>

              <div className="sm:col-span-2 lg:col-span-3 min-w-0">
                <h3 className="text-[13px] font-semibold tracking-tight text-slate-900 dark:text-[#E8EDEB] mb-3">
                  Study Workspace
                </h3>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    disabled={signingIn}
                    className="min-h-[42px] w-full inline-flex items-center justify-between gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:bg-none dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold shadow-sm shadow-emerald-600/20 dark:shadow-none transition-all whitespace-nowrap cursor-pointer"
                  >
                    <span>{signingIn ? 'Signing in...' : 'Enter Workspace with Google'}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                  <Link
                    href="/signup"
                    className="min-h-[38px] w-full inline-flex items-center justify-between gap-2 px-4 py-2 rounded-xl border border-emerald-200 dark:border-[#00684A] bg-emerald-50 dark:bg-[#023430] hover:bg-emerald-100 dark:hover:bg-[#034740] text-emerald-800 dark:text-[#00ED64] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>New user? Request Gmail Access</span>
                    <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                  <PWAInstallButton variant="banner" />
                </div>
                <p className="mt-2.5 text-xs text-slate-500 dark:text-[#8899A0] leading-relaxed">
                  New aspirants submit a Gmail sign-up request for admin approval before connecting
                  their Google account.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200/80 dark:border-[#1C3442] bg-slate-50/75 dark:bg-[#071923] px-5 sm:px-8 lg:px-10 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-[#8899A0]">
            <span>BCS Prep Desk · Personal Bangladesh Civil Service Study Workspace</span>
            <span>Private Cloud Persistence via Firebase Authentication &amp; Firestore</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
