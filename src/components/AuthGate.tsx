'use client';

import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { BCS_SUBJECTS } from '@/src/data/bcsData';

export function AuthGate() {
  const { signInWithGoogle, signingIn, authError } = useAuth();
  const [imgError, setImgError] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            BCS Prep Desk
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#curriculum"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Curriculum
            </a>
            <a
              href="#workflow"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Exam Engine
            </a>
            <a
              href="#marks"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              200-Mark Grid
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={signingIn}
              className="px-4 py-2 text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Balanced 2-Column Hero */}
        <section className="max-w-6xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-sm font-medium text-emerald-800 mb-3">
                  Bangladesh Civil Service · Personal Study Desk
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-[1.15] tracking-tight text-wrap-balance mb-5">
                  Structured preparation for all 200 BCS marks.
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
                  Track every syllabus topic across 10 official subjects, drill authentic MCQs with
                  instant Bangla and English explanations, take negative-marked model tests, and
                  keep your personal mistake vault and revision notes synced to your private account.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    disabled={signingIn}
                    className="inline-flex items-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>{signingIn ? 'Connecting account...' : 'Open My Study Workspace'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {authError && (
                  <p className="mt-4 text-sm text-rose-700" role="alert">
                    {authError}
                  </p>
                )}
              </div>

              <div className="mt-10 pt-6 border-t border-slate-200 grid grid-cols-3 gap-6">
                <div>
                  <div className="font-mono-tabular text-2xl font-semibold text-slate-900">5,400+</div>
                  <div className="text-xs text-slate-500 mt-1">10th–50th BCS MCQs</div>
                </div>
                <div>
                  <div className="font-mono-tabular text-2xl font-semibold text-slate-900">200</div>
                  <div className="text-xs text-slate-500 mt-1">Preliminary Marks</div>
                </div>
                <div>
                  <div className="font-mono-tabular text-2xl font-semibold text-slate-900">-0.50</div>
                  <div className="text-xs text-slate-500 mt-1">Negative Marking</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                {!imgError ? (
                  <img
                    src="/images/bcs_study_desk.jpg"
                    alt="Quiet BCS preparation study desk with hardcover books, fountain pen, and handwritten notes in morning light"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-100 to-emerald-50 text-center">
                    <BookOpen className="w-10 h-10 text-emerald-800 mb-3" />
                    <p className="font-display text-lg font-semibold text-slate-900">
                      BCS Preliminary & Written Desk
                    </p>
                    <p className="text-sm text-slate-600 mt-1 max-w-xs">
                      Personal syllabus tracker, timed model tests, and cloud-synced study logs.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Workflow Highlights */}
        <section id="workflow" className="border-t border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-6 py-14">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Built around a serious aspirant&apos;s daily routine
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Every view connects directly to your private cloud database so your progress stays
                intact across sessions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="border border-slate-200 rounded-xl p-6 bg-[#F8FAFC]">
                <CheckCircle2 className="w-5 h-5 text-emerald-800 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 mb-2">
                  01. Syllabus & Mistake Mastery
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Mark topics from Not Started to Mastered with confidence scores, and automatically
                  collect wrong MCQ answers for targeted revision.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-6 bg-[#F8FAFC]">
                <Clock className="w-5 h-5 text-emerald-800 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 mb-2">
                  02. Timed Negative-Marked Tests
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Simulate real BCS exam pressure with countdown timers, question palettes, and
                  automatic +1 / -0.50 net score computation.
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-6 bg-[#F8FAFC]">
                <ShieldCheck className="w-5 h-5 text-emerald-800 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 mb-2">
                  03. Private Cloud Notes & Bank
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Save personal mnemonics, add custom MCQs from your books or digests, and log daily
                  focused study hours securely under your account.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Official 200-Mark Grid */}
        <section id="marks" className="border-t border-slate-200 bg-[#F8FAFC]">
          <div id="curriculum" className="max-w-6xl mx-auto px-6 py-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Official BCS Preliminary Distribution
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  All 10 PSC-prescribed subjects organized by mark weight.
                </p>
              </div>
              <div className="text-sm font-mono-tabular text-slate-600">Total: 200 Marks</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="divide-y divide-slate-200">
                {BCS_SUBJECTS.map((subject, idx) => (
                  <div
                    key={subject.id}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono-tabular text-xs text-slate-400 w-6">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <span className="text-sm font-semibold text-slate-900">
                          {subject.nameBn}
                        </span>
                        <span className="text-slate-400 mx-2" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-sm text-slate-600">{subject.nameEn}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm pl-9 sm:pl-0">
                      <span className="text-xs text-slate-500 hidden md:inline">
                        {subject.focusSummary}
                      </span>
                      <span className="font-mono-tabular font-semibold text-emerald-800 whitespace-nowrap">
                        {subject.marks} Marks
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>BCS Prep Desk · Personal Study Workspace</span>
          <span>Authenticated private storage via Firebase Firestore</span>
        </div>
      </footer>
    </div>
  );
}
