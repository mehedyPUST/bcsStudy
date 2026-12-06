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
import { SiteFooter } from '@/src/components/SiteFooter';
import { ThemeToggle } from '@/src/components/ThemeToggle';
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
    accentClass: 'text-emerald-700 dark:text-[#00ED64]',
  },
  {
    key: 'syllabus',
    kicker: 'Official Blueprint',
    meta: '10 Subjects',
    value: '200 Marks',
    sublabel: 'Every PSC-prescribed subject mapped by official mark weight.',
    accentClass: 'text-sky-700 dark:text-[#38BDF8]',
  },
  {
    key: 'scoring',
    kicker: 'Exam Scoring',
    meta: 'PSC Standard',
    value: '+1 / -0.50',
    sublabel: 'Real countdown pressure with negative-mark deduction and OMR grid.',
    accentClass: 'text-amber-700 dark:text-[#FFC010]',
  },
  {
    key: 'cloud',
    kicker: 'Private Sync',
    meta: 'Firestore & MongoDB',
    value: 'Dual Cloud',
    sublabel: 'Mistake vault, custom MCQs, study notes, and daily focus logs.',
    accentClass: 'text-violet-700 dark:text-[#C4B5FD]',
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
      'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]',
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
      'bg-sky-50 border-sky-200 text-sky-700 dark:bg-[#0A273B] dark:border-[#1E40AF]/60 dark:text-[#38BDF8]',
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
      'bg-violet-50 border-violet-200 text-violet-700 dark:bg-[#22193B] dark:border-[#5B21B6]/60 dark:text-[#C4B5FD]',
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
          'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]',
        hintClass: 'text-emerald-800 dark:text-[#00ED64]',
        title: 'Set Target & Daily Checklist',
        summary:
          'Configure your target BCS cycle, exam date countdown, and daily study minute goal with subject-tagged tasks.',
        actionHint: 'Overview · Daily Checklist',
      },
      {
        number: '02',
        Icon: BookOpen,
        iconBoxClass:
          'bg-sky-50 border-sky-200 text-sky-700 dark:bg-[#0A273B] dark:border-[#1E40AF]/60 dark:text-[#38BDF8]',
        hintClass: 'text-sky-800 dark:text-[#38BDF8]',
        title: 'Drill MCQs or Flashcards',
        summary:
          'Switch between classic MCQ mode with keyboard shortcuts (1–4) and Flashcard rapid recall across filtered batches.',
        actionHint: 'Practice · MCQ & Flashcards',
      },
      {
        number: '03',
        Icon: FileText,
        iconBoxClass:
          'bg-violet-50 border-violet-200 text-violet-700 dark:bg-[#22193B] dark:border-[#5B21B6]/60 dark:text-[#C4B5FD]',
        hintClass: 'text-violet-800 dark:text-[#C4B5FD]',
        title: 'Capture Mistakes & Notes',
        summary:
          'Save tricky questions directly to personal revision notes, search past wrong answers, and export clean Markdown.',
        actionHint: 'Notes & Mistakes Vault',
      },
      {
        number: '04',
        Icon: Clock,
        iconBoxClass:
          'bg-amber-50 border-amber-200 text-amber-700 dark:bg-[#29200A] dark:border-[#78350F] dark:text-[#FFC010]',
        hintClass: 'text-amber-800 dark:text-[#FFC010]',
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
          'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]',
        hintClass: 'text-emerald-800 dark:text-[#00ED64]',
        title: 'Choose Paper or Preset',
        summary:
          'Select an exact 10th–50th BCS past paper, filtered archive subset, or a balanced 200-question full preliminary set.',
        actionHint: 'Model Test · Setup',
      },
      {
        number: '02',
        Icon: Timer,
        iconBoxClass:
          'bg-sky-50 border-sky-200 text-sky-700 dark:bg-[#0A273B] dark:border-[#1E40AF]/60 dark:text-[#38BDF8]',
        hintClass: 'text-sky-800 dark:text-[#38BDF8]',
        title: 'Solve Under Countdown & OMR',
        summary:
          'Navigate questions cleanly with the live OMR grid, flag uncertain items for review, and manage your 120-minute clock.',
        actionHint: 'Live Exam Session',
      },
      {
        number: '03',
        Icon: ShieldCheck,
        iconBoxClass:
          'bg-violet-50 border-violet-200 text-violet-700 dark:bg-[#22193B] dark:border-[#5B21B6]/60 dark:text-[#C4B5FD]',
        hintClass: 'text-violet-800 dark:text-[#C4B5FD]',
        title: 'Inspect +1 / -0.50 Breakdown',
        summary:
          'Review exact negative-mark losses, subject-by-subject net marks, and filter wrong, skipped, or flagged answers.',
        actionHint: 'Post-Exam Analytics',
      },
      {
        number: '04',
        Icon: CheckCircle2,
        iconBoxClass:
          'bg-amber-50 border-amber-200 text-amber-700 dark:bg-[#29200A] dark:border-[#78350F] dark:text-[#FFC010]',
        hintClass: 'text-amber-800 dark:text-[#FFC010]',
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
    <div className="min-h-screen bcs-ambient-canvas text-slate-900 dark:text-[#E8EDEB] p-2 sm:p-4 lg:p-6 flex flex-col">
      <div className="max-w-[1320px] mx-auto w-full flex-1 flex flex-col gap-6 sm:gap-8">
        {/* Top Navbar: Single-line Brand + 4 Nav Links + 1 Action Cluster */}
        <header className="sticky top-2 sm:top-3 z-40 w-full bg-[#EFF3EE]/95 dark:bg-[#0B2230]/95 backdrop-blur-md rounded-xl border border-[#CBD4CC] dark:border-[#1C3442]">
          <div className="px-3.5 sm:px-5 h-[56px] flex items-center justify-between gap-3">
            <a
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('overview');
              }}
              className="flex items-center gap-2.5 min-w-0 shrink-0"
            >
              <span className="w-8 h-8 rounded-lg bg-emerald-700 dark:bg-[#00ED64] text-white dark:text-[#001E2B] flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-[#E8EDEB] whitespace-nowrap">
                BCS Prep Desk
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
                Modules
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
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-slate-700 dark:text-[#E8EDEB] bg-[#E2E8E3] dark:bg-[#112733] hover:bg-[#DFE6E0] dark:hover:bg-[#18384A] border border-[#CBD4CC] dark:border-[#244252] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Up</span>
              </Link>

              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={signingIn}
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden w-10 h-10 rounded-lg border border-[#CBD4CC] dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] flex items-center justify-center cursor-pointer"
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
                className="lg:hidden overflow-hidden border-t border-[#CBD4CC] dark:border-[#1C3442] px-4 py-3 space-y-2.5"
              >
                <div className="grid grid-cols-2 gap-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB]">
                  <button
                    type="button"
                    onClick={() => scrollToSection('overview')}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[#E2E8E3] dark:bg-[#112733] border border-[#CBD4CC] dark:border-[#244252] text-left cursor-pointer"
                  >
                    Overview
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('highlights')}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[#E2E8E3] dark:bg-[#112733] border border-[#CBD4CC] dark:border-[#244252] text-left cursor-pointer"
                  >
                    Modules
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('workflow')}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[#E2E8E3] dark:bg-[#112733] border border-[#CBD4CC] dark:border-[#244252] text-left cursor-pointer"
                  >
                    Exam Engine
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('marks')}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[#E2E8E3] dark:bg-[#112733] border border-[#CBD4CC] dark:border-[#244252] text-left cursor-pointer"
                  >
                    200-Mark Grid
                  </button>
                </div>
                <ThemeToggle variant="sidebar" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Link
                    href="/signup"
                    className="min-h-[44px] w-full py-2.5 px-4 rounded-lg border border-emerald-200 dark:border-[#00684A] bg-emerald-50 dark:bg-[#023430] text-emerald-800 dark:text-[#00ED64] text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Up (Gmail)</span>
                  </Link>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    disabled={signingIn}
                    className="min-h-[44px] w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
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
            <div className="rounded-xl border border-[#CBD4CC] dark:border-[#1C3442] bg-[#EFF3EE] dark:bg-[#0B2230] p-5 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">
                      <span>Bangladesh Civil Service</span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-[#3A5A6A]">
                        ·
                      </span>
                      <span>10th–50th BCS &amp; PSC Archive</span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-[#3A5A6A]">
                        ·
                      </span>
                      <span>Personal Study Desk</span>
                    </div>

                    <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-950 dark:text-[#E8EDEB] leading-[1.12] tracking-[-0.02em] text-balance">
                      Structured preparation for all 200 BCS marks.
                    </h1>

                    <p className="text-sm sm:text-base text-slate-600 dark:text-[#B8C7CC] leading-relaxed max-w-2xl">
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
                        className="group min-h-[44px] px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-60 text-white dark:text-[#001E2B] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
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
                        className="min-h-[44px] px-4 py-2.5 rounded-lg border border-emerald-200 dark:border-[#00684A] bg-emerald-50 dark:bg-[#023430] hover:bg-emerald-100 dark:hover:bg-[#034740] text-sm font-semibold text-emerald-800 dark:text-[#00ED64] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <UserPlus className="w-4 h-4" aria-hidden="true" />
                        <span>Sign Up (Gmail)</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => scrollToSection('marks')}
                        className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#CBD4CC] dark:border-[#244252] bg-[#E2E8E3] dark:bg-[#112733] hover:bg-[#DFE6E0] dark:hover:bg-[#18384A] text-sm font-medium text-slate-700 dark:text-[#E8EDEB] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        200-Mark Curriculum
                      </button>
                    </div>

                    {authError && (
                      <p
                        className="text-sm text-rose-700 dark:text-[#FFE4E6] dark:border dark:border-[#FB7185]/60 dark:bg-[#2D1419] dark:px-3 dark:py-2 dark:rounded-lg font-medium"
                        role="alert"
                      >
                        {authError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-5 flex">
                  <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full min-h-[240px] rounded-xl overflow-hidden border border-[#CBD4CC] dark:border-[#1C3442] bg-[#DFE6E0] dark:bg-[#081A24]">
                    {!imgError ? (
                      <>
                        <img
                          src="/images/bcs_study_desk.jpg"
                          alt="BCS preparation study desk with books, notebook, and pen"
                          referrerPolicy="no-referrer"
                          onError={() => setImgError(true)}
                          className="w-full h-full object-cover object-center dark:brightness-90"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent dark:from-[#001E2B] dark:via-[#001E2B]/75 dark:to-transparent">
                          <div className="text-xs font-medium text-white/95 leading-snug">
                            Complete BCS &amp; PSC archive synced with your private syllabus and
                            mistake vault.
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full p-8 bg-[#E2E8E3] dark:bg-[#0B2230] flex flex-col items-center justify-center text-center gap-3">
                        <BookOpen className="w-10 h-10 text-emerald-700 dark:text-[#00ED64]" aria-hidden="true" />
                        <div className="font-display text-base font-semibold text-slate-900 dark:text-[#E8EDEB]">
                          BCS Preliminary &amp; Revision Desk
                        </div>
                        <div className="text-xs text-slate-500 dark:text-[#B8C7CC] max-w-xs">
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
            <div className="grid grid-cols-2 xl:grid-cols-4 rounded-xl border border-[#CBD4CC] dark:border-[#1C3442] bg-[#EFF3EE] dark:bg-[#0B2230] overflow-hidden divide-y xl:divide-y-0 divide-x divide-slate-200 dark:divide-[#1C3442]">
              {HERO_METRICS.map((metric) => (
                <div
                  key={metric.key}
                  className="p-4 sm:p-5 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                    <span className={`font-semibold truncate ${metric.accentClass}`}>
                      {metric.kicker}
                    </span>
                    <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-[#8899A0] whitespace-nowrap shrink-0">
                      {metric.meta}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="font-display font-mono-tabular text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-[#E8EDEB] leading-tight">
                      {metric.value}
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-600 dark:text-[#B8C7CC] leading-relaxed">
                      {metric.sublabel}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Platform Modules (Open Canvas Section Header + 3 Crisp Cards — No Card-in-Card) */}
          <section id="highlights" className="scroll-mt-24 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-3 border-b border-[#CBD4CC] dark:border-[#1C3442]">
              <div className="max-w-2xl space-y-1">
                <div className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">
                  Integrated Study Architecture
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-[#E8EDEB] text-balance">
                  Built around a serious BCS aspirant&apos;s daily execution
                </h2>
              </div>
              <span className="font-mono-tabular text-xs text-slate-500 dark:text-[#8899A0] shrink-0">
                10 Subjects · 41+ Exam Cycles · Cloud Synced
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PLATFORM_HIGHLIGHTS.map((item) => {
                const Icon = item.Icon;
                return (
                  <div
                    key={item.key}
                    className="rounded-xl border border-[#CBD4CC] dark:border-[#1C3442] bg-[#EFF3EE] dark:bg-[#0B2230] hover:border-emerald-300 dark:hover:border-[#00684A] transition-colors p-5 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center ${item.iconBoxClass}`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <span className="font-mono-tabular text-xs font-semibold text-slate-400 dark:text-[#8899A0]">
                          {item.index}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-semibold text-slate-950 dark:text-[#E8EDEB]">
                          {item.title}
                        </h3>
                        <p className="text-xs font-medium text-emerald-700 dark:text-[#00ED64] mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>

                      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-[#B8C7CC] leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-[#1C3442]">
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
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4-Stage Preparation Workflow */}
          <section id="workflow" className="scroll-mt-24 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-3 border-b border-[#CBD4CC] dark:border-[#1C3442]">
              <div className="max-w-2xl space-y-1">
                <div className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">
                  Preparation Lifecycle
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-[#E8EDEB] text-balance">
                  Two coordinated tracks from syllabus unit to final exam readiness
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#B8C7CC] leading-relaxed">
                  {currentGuide.headline}
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Workflow track"
                className="bcs-slide-bar gap-1 p-1 rounded-lg border border-[#CBD4CC] dark:border-[#1C3442] bg-[#DFE6E0] dark:bg-[#0B2230] self-start lg:self-auto shrink-0"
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
                          ? 'bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B]'
                          : 'text-slate-600 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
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
                      className="rounded-xl border border-[#CBD4CC] dark:border-[#1C3442] bg-[#EFF3EE] dark:bg-[#0B2230] p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className={`w-9 h-9 rounded-lg border flex items-center justify-center ${step.iconBoxClass}`}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <span className="font-mono-tabular text-xs font-semibold text-slate-400 dark:text-[#8899A0]">
                            {step.number}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-semibold text-slate-950 dark:text-[#E8EDEB]">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-[#B8C7CC] leading-relaxed">
                          {step.summary}
                        </p>
                      </div>
                      <div
                        className={`pt-3 border-t border-slate-100 dark:border-[#1C3442] text-[11px] font-medium ${step.hintClass}`}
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
            className="scroll-mt-24 bg-[#EFF3EE] dark:bg-[#0B2230] border border-[#CBD4CC] dark:border-[#1C3442] rounded-xl overflow-hidden"
          >
            <div className="px-5 sm:px-7 py-5 border-b border-[#CBD4CC] dark:border-[#1C3442] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">
                  PSC Curriculum Map
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-[#E8EDEB] mt-1">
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

            <div className="divide-y divide-slate-200 dark:divide-[#1C3442]">
              {BCS_SUBJECTS.map((subject, idx) => (
                <div
                  key={subject.id}
                  className="px-5 sm:px-7 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#E2E8E3] dark:hover:bg-[#112733]/70 transition-colors"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono-tabular text-xs text-slate-400 dark:text-[#8899A0] w-6 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-slate-950 dark:text-[#E8EDEB]">
                        {subject.nameBn}
                      </span>
                      <span className="text-slate-300 dark:text-[#244252] mx-2" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-sm text-slate-600 dark:text-[#B8C7CC]">
                        {subject.nameEn}
                      </span>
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
