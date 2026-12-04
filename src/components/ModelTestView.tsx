'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FilePlus2,
  Flag,
  LayoutGrid,
  Play,
  RotateCcw,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import {
  deleteModelTestResult,
  recordQuestionAttempt,
  saveModelTestResult,
  saveStudyNote,
} from '@/src/lib/bcsStore';
import { useAuth } from '@/src/contexts/AuthContext';
import type {
  BcsBatchGroup,
  McqQuestion,
  ModelTestMode,
  ModelTestResultRecord,
  QuestionProgressRecord,
  SubjectId,
} from '@/src/types/bcs';

interface ModelTestViewProps {
  allQuestions: McqQuestion[];
  questionProgress: Record<string, QuestionProgressRecord>;
  modelTests: ModelTestResultRecord[];
  launchQuestions?: McqQuestion[] | null;
  launchLabel?: string | null;
  onClearLaunch?: () => void;
}

type ExamPhase = 'setup' | 'running' | 'summary';
type ReviewFilter = 'all' | 'wrong' | 'skipped' | 'flagged';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ModelTestView({
  allQuestions,
  questionProgress,
  modelTests,
  launchQuestions = null,
  launchLabel = null,
  onClearLaunch,
}: ModelTestViewProps) {
  const { user } = useAuth();
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [mode, setMode] = useState<ModelTestMode>('full_mock');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [batchFilter, setBatchFilter] = useState<'all' | BcsBatchGroup>('all');
  const [specificBatch, setSpecificBatch] = useState<string>('all');
  const [questionCount, setQuestionCount] = useState<number>(25);
  const [durationMinutes, setDurationMinutes] = useState<number>(20);

  const [examQuestions, setExamQuestions] = useState<McqQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [mobileOmrOpen, setMobileOmrOpen] = useState(false);

  const submitRef = useRef<() => Promise<void>>(async () => {});
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const usingCustomLaunch = Boolean(launchQuestions && launchQuestions.length > 0);

  const uniqueBatches = useMemo(() => {
    const counts: Record<string, number> = {};
    allQuestions.forEach((q) => {
      if (batchFilter !== 'all' && q.batchGroup !== batchFilter) return;
      if (q.bcsBatch) counts[q.bcsBatch] = (counts[q.bcsBatch] ?? 0) + 1;
    });
    return Object.keys(counts)
      .sort((a, b) => {
        const na = Number(a.match(/\d+/)?.[0] ?? 0);
        const nb = Number(b.match(/\d+/)?.[0] ?? 0);
        return nb - na || a.localeCompare(b);
      })
      .map((batch) => ({ batch, count: counts[batch] }));
  }, [allQuestions, batchFilter]);

  const availablePool = useMemo(() => {
    if (usingCustomLaunch && launchQuestions) {
      return launchQuestions;
    }
    let base =
      batchFilter === 'all'
        ? allQuestions
        : allQuestions.filter((q) => q.batchGroup === batchFilter);

    if (specificBatch !== 'all') {
      base = base.filter((q) => q.bcsBatch === specificBatch);
    }

    if (mode === 'mistake_drill') {
      return base.filter((q) => {
        const prog = questionProgress[q.id];
        return prog?.lastWrong || prog?.bookmarked;
      });
    }
    if (mode === 'subject_test' && subjectFilter !== 'all') {
      return base.filter((q) => q.subjectId === subjectFilter);
    }
    return base;
  }, [
    usingCustomLaunch,
    launchQuestions,
    allQuestions,
    batchFilter,
    specificBatch,
    mode,
    subjectFilter,
    questionProgress,
  ]);

  useEffect(() => {
    if (usingCustomLaunch && launchQuestions) {
      setQuestionCount(launchQuestions.length);
      setDurationMinutes(Math.max(5, Math.ceil(launchQuestions.length * 0.75)));
      setPhase('setup');
    }
  }, [usingCustomLaunch, launchQuestions]);

  const applyPreset = (qCount: number, mins: number) => {
    setQuestionCount(Math.min(qCount, Math.max(1, availablePool.length)));
    setDurationMinutes(mins);
  };

  const handleStartTest = () => {
    if (availablePool.length === 0) return;
    const count = Math.min(questionCount, availablePool.length);
    const picked = shuffleArray(availablePool).slice(0, count);
    setExamQuestions(picked);
    setAnswers({});
    setFlaggedIds({});
    setSavedNoteIds({});
    setReviewFilter('all');
    setActiveIdx(0);
    const totalSecs = Math.max(60, durationMinutes * 60);
    setSecondsLeft(totalSecs);
    setElapsedSeconds(0);
    setPhase('running');
  };

  const computeScore = () => {
    let answeredCount = 0;
    let correctCount = 0;
    let wrongCount = 0;
    examQuestions.forEach((q) => {
      const chosen = answers[q.id];
      if (chosen !== undefined) {
        answeredCount += 1;
        if (chosen === q.correctIndex) {
          correctCount += 1;
        } else {
          wrongCount += 1;
        }
      }
    });
    const penalty = Number((wrongCount * 0.5).toFixed(2));
    const score = Number((correctCount - penalty).toFixed(2));
    return { answeredCount, correctCount, wrongCount, penalty, score };
  };

  const handleSubmitExam = async () => {
    if (!user || submitting || phase !== 'running') return;
    setSubmitting(true);
    try {
      const { answeredCount, correctCount, wrongCount, score } = computeScore();
      const title = usingCustomLaunch
        ? `${launchLabel ?? 'Filtered Bank'} Test (${examQuestions.length} Qs)`
        : mode === 'full_mock'
        ? `Mixed BCS Mock (${examQuestions.length} Qs)`
        : mode === 'mistake_drill'
        ? `Mistake & Saved Drill (${examQuestions.length} Qs)`
        : `${SUBJECT_MAP[subjectFilter as SubjectId]?.nameEn ?? 'Subject'} Test`;

      await saveModelTestResult(user.uid, {
        title,
        mode,
        subjectFilter: mode === 'subject_test' ? subjectFilter : 'all',
        totalQuestions: examQuestions.length,
        answeredCount,
        correctCount,
        wrongCount,
        score,
        durationSeconds: elapsedSeconds,
      });

      await Promise.all(
        examQuestions.map((q) => {
          const chosen = answers[q.id];
          if (chosen === undefined) return Promise.resolve();
          return recordQuestionAttempt(
            user.uid,
            q.id,
            q.subjectId,
            chosen === q.correctIndex,
            questionProgress[q.id]
          );
        })
      );

      setPhase('summary');
    } finally {
      setSubmitting(false);
    }
  };

  submitRef.current = handleSubmitExam;

  useEffect(() => {
    if (phase !== 'running') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          void submitRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  const handleSaveQuestionNote = async (q: McqQuestion) => {
    if (!user || savedNoteIds[q.id]) return;
    const label = OPTION_LABELS[q.correctIndex] ?? 'A';
    const content = [
      `Question (${q.bcsBatch ?? q.source}): ${q.question}`,
      `Correct Answer: (${label}) ${q.options[q.correctIndex]}`,
      q.explanation ? `Explanation: ${q.explanation}` : '',
      q.updatedNote ? `Updated Note: ${q.updatedNote}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    await saveStudyNote(user.uid, {
      subjectId: q.subjectId,
      title: q.question.slice(0, 90),
      content,
      pinned: false,
    });
    setSavedNoteIds((prev) => ({ ...prev, [q.id]: true }));
  };

  if (phase === 'running' && examQuestions.length > 0) {
    const activeQ = examQuestions[activeIdx];
    const answeredTotal = Object.keys(answers).length;
    const flaggedTotal = Object.values(flaggedIds).filter(Boolean).length;
    const isFlagged = Boolean(flaggedIds[activeQ.id]);

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Live Exam Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-black/95 backdrop-blur-md border border-slate-200 dark:border-white/25 rounded-2xl sm:rounded-xl px-3.5 py-2.5 sm:px-6 sm:py-4 shadow-xs dark:shadow-none flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          <div className="min-w-0">
            <div className="hidden sm:block text-xs text-slate-500 dark:text-white/65">
              BCS Negative Marking: +1.00 right · -0.50 wrong
            </div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
              Q{activeIdx + 1} <span className="text-slate-400 dark:text-white/50 font-normal">/ {examQuestions.length}</span>
            </h2>
            <div className="sm:hidden text-[11px] font-mono-tabular text-slate-500 dark:text-white/60">
              +1 / -0.50 · {answeredTotal} done
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOmrOpen((prev) => !prev)}
              aria-label="Toggle OMR Question Palette"
              aria-expanded={mobileOmrOpen}
              className={`lg:hidden inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl border text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                mobileOmrOpen
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-white dark:border-white dark:text-black'
                  : 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-black dark:border-white/25 dark:text-white'
              }`}
            >
              {mobileOmrOpen ? <X className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
              <span>OMR</span>
            </button>

            <div
              className={`inline-flex items-center gap-1.5 sm:gap-2 h-9 px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-lg border font-mono-tabular text-xs sm:text-sm font-semibold ${
                secondsLeft < 60
                  ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-white dark:border-white dark:text-black'
                  : 'bg-slate-50 border-slate-200 text-slate-900 dark:bg-black dark:border-white/25 dark:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitExam}
              className="h-9 px-3 sm:px-4 text-xs font-semibold text-white dark:text-black bg-emerald-800 hover:bg-emerald-900 dark:bg-white dark:hover:bg-white/90 disabled:opacity-60 rounded-xl sm:rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {submitting ? 'Saving...' : (
                <>
                  <span className="sm:hidden">Submit</span>
                  <span className="hidden sm:inline">{`Submit Test (${answeredTotal}/${examQuestions.length})`}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Quick OMR Drawer */}
        {mobileOmrOpen && (
          <div className="lg:hidden bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-2xl p-4 shadow-lg dark:shadow-none space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-slate-700 dark:text-white/80">
                Jump to Question (OMR Palette)
              </h4>
              <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-white/60">
                {answeredTotal} answered · {flaggedTotal} flagged
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2 max-h-[240px] overflow-y-auto pr-1">
              {examQuestions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isQFlagged = Boolean(flaggedIds[q.id]);
                const isCurrent = idx === activeIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx);
                      setMobileOmrOpen(false);
                    }}
                    className={`h-10 text-xs font-mono-tabular font-medium rounded-xl border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-black'
                        : isQFlagged
                        ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-2 dark:border-white dark:bg-black dark:text-white'
                        : isAnswered
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-white/50 dark:bg-white/20 dark:text-white'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-white/20 dark:bg-black dark:text-white/70'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
          {/* Question Stage */}
          <div
            onTouchStart={(e) => {
              const touch = e.changedTouches[0];
              if (touch) {
                touchStartRef.current = { x: touch.clientX, y: touch.clientY };
              }
            }}
            onTouchEnd={(e) => {
              const start = touchStartRef.current;
              touchStartRef.current = null;
              const touch = e.changedTouches[0];
              if (!start || !touch) return;
              const dx = touch.clientX - start.x;
              const dy = touch.clientY - start.y;
              if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                if (dx < 0) {
                  setActiveIdx((i) => Math.min(examQuestions.length - 1, i + 1));
                } else {
                  setActiveIdx((i) => Math.max(0, i - 1));
                }
              }
            }}
            className="lg:col-span-8 bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-2xl sm:rounded-xl p-4 sm:p-8 space-y-5 sm:space-y-6"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs text-slate-500 dark:text-white/60">
                <span>{SUBJECT_MAP[activeQ.subjectId]?.nameBn}</span>
                {activeQ.bcsBatch && (
                  <>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{activeQ.bcsBatch}</span>
                  </>
                )}
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{activeQ.source}</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setFlaggedIds((prev) => ({ ...prev, [activeQ.id]: !prev[activeQ.id] }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  isFlagged
                    ? 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-white dark:border-white dark:text-black'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-black dark:border-white/25 dark:text-white/80 dark:hover:bg-white/[0.06]'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{isFlagged ? 'Flagged' : 'Flag for Review'}</span>
              </button>
            </div>

            <h3 className="text-[18px] sm:text-[21px] font-semibold text-slate-900 dark:text-white leading-[1.65]">
              {activeQ.question}
            </h3>

            <div className="space-y-3">
              {activeQ.options.map((opt, idx) => {
                const selected = answers[activeQ.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({
                        ...prev,
                        [activeQ.id]: idx,
                      }))
                    }
                    className={`min-h-[56px] w-full px-4 py-3.5 sm:px-5 sm:py-4 text-left border rounded-xl transition-all active:scale-[0.99] flex items-baseline gap-3.5 cursor-pointer ${
                      selected
                        ? 'bg-emerald-50 border-emerald-700 text-emerald-950 font-medium dark:bg-white dark:border-white dark:text-black'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 dark:bg-black dark:border-white/25 dark:text-white dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <span
                      className={`font-mono-tabular text-sm font-semibold shrink-0 ${
                        selected
                          ? 'text-slate-500 dark:text-black/75'
                          : 'text-slate-500 dark:text-white/60'
                      }`}
                    >
                      ({OPTION_LABELS[idx]})
                    </span>
                    <span className="font-shonar-bangla text-[17px] sm:text-[19px] leading-[1.65]">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/15 flex items-center justify-between gap-2.5 sm:gap-3">
              <button
                type="button"
                disabled={activeIdx === 0}
                onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                className="flex-1 sm:flex-initial min-h-[48px] sm:min-h-[44px] px-4 py-2 text-xs font-medium text-slate-700 dark:text-white border border-slate-200 dark:border-white/25 rounded-xl sm:rounded-lg hover:bg-slate-50 dark:hover:bg-white/[0.06] disabled:opacity-40 transition-all active:scale-[0.98] cursor-pointer"
              >
                Previous
              </button>

              {answers[activeQ.id] !== undefined && (
                <button
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => {
                      const next = { ...prev };
                      delete next[activeQ.id];
                      return next;
                    })
                  }
                  className="min-h-[48px] sm:min-h-[44px] px-3 py-2 text-xs font-medium text-slate-500 dark:text-white/65 hover:text-slate-800 dark:hover:text-white cursor-pointer shrink-0"
                >
                  Clear
                </button>
              )}

              <button
                type="button"
                disabled={activeIdx >= examQuestions.length - 1}
                onClick={() =>
                  setActiveIdx((i) => Math.min(examQuestions.length - 1, i + 1))
                }
                className="flex-1 sm:flex-initial min-h-[48px] sm:min-h-[44px] px-4 py-2 text-xs font-semibold text-white dark:text-black bg-emerald-800 hover:bg-emerald-900 dark:bg-white dark:hover:bg-white/90 disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.98] cursor-pointer"
              >
                Next
              </button>
            </div>
            <p className="sm:hidden text-center text-[11px] text-slate-400 dark:text-white/45">
              Tip: Swipe left or right to switch questions
            </p>
          </div>

          {/* Question Navigator Grid */}
          <div className="lg:col-span-4 bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-2xl sm:rounded-xl p-4 sm:p-6 self-start">
            <h4 className="text-xs font-semibold text-slate-700 dark:text-white/80 mb-3">
              OMR Question Palette
            </h4>
            <div className="grid grid-cols-5 gap-2 max-h-[380px] overflow-y-auto pr-1">
              {examQuestions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isQFlagged = Boolean(flaggedIds[q.id]);
                const isCurrent = idx === activeIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`h-9 text-xs font-mono-tabular font-medium rounded-lg border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-black'
                        : isQFlagged
                        ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-2 dark:border-white dark:bg-black dark:text-white'
                        : isAnswered
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-white/50 dark:bg-white/20 dark:text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/20 dark:bg-black dark:text-white/70 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/15 flex items-center justify-between text-xs text-slate-500 dark:text-white/65 font-mono-tabular">
              <span>Answered: {answeredTotal}</span>
              <span>Flagged: {flaggedTotal}</span>
              <span>Skipped: {examQuestions.length - answeredTotal}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const { answeredCount, correctCount, wrongCount, penalty, score } = computeScore();
    const skippedCount = examQuestions.length - answeredCount;
    const accuracy =
      answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    // Compute per-subject performance breakdown
    const subjectStats = BCS_SUBJECTS.map((sub) => {
      const qs = examQuestions.filter((q) => q.subjectId === sub.id);
      if (qs.length === 0) return null;
      let right = 0;
      let wrong = 0;
      let skipped = 0;
      qs.forEach((q) => {
        const chosen = answers[q.id];
        if (chosen === undefined) skipped += 1;
        else if (chosen === q.correctIndex) right += 1;
        else wrong += 1;
      });
      const net = Number((right - wrong * 0.5).toFixed(2));
      return { sub, total: qs.length, right, wrong, skipped, net };
    }).filter((row): row is NonNullable<typeof row> => row !== null);

    const reviewedItems = examQuestions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        const chosen = answers[q.id];
        if (reviewFilter === 'wrong') return chosen !== undefined && chosen !== q.correctIndex;
        if (reviewFilter === 'skipped') return chosen === undefined;
        if (reviewFilter === 'flagged') return Boolean(flaggedIds[q.id]);
        return true;
      });

    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/15">
            <div>
              <p className="text-xs text-emerald-800 dark:text-white/75 font-medium">
                Model Test Submitted · Time {formatTimer(elapsedSeconds)}
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                Exam Scorecard &amp; Subject Breakdown
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white dark:text-black bg-emerald-800 hover:bg-emerald-900 dark:bg-white dark:hover:bg-white/90 rounded-lg transition-colors self-start sm:self-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New Model Test
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-6">
            <div className="col-span-2 sm:col-span-1">
              <div className="text-xs text-slate-500 dark:text-white/60">Net BCS Score</div>
              <div className="font-mono-tabular text-2xl font-bold text-emerald-800 dark:text-white mt-1">
                {score} / {examQuestions.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-white/60">Correct (+1)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-slate-900 dark:text-white mt-1">
                {correctCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-white/60">Penalty Lost (-0.50)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-rose-700 dark:text-white/90 mt-1">
                -{penalty} ({wrongCount})
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-white/60">Skipped (0)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-slate-600 dark:text-white/75 mt-1">
                {skippedCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-white/60">Accuracy</div>
              <div className="font-mono-tabular text-2xl font-semibold text-slate-900 dark:text-white mt-1">
                {accuracy}%
              </div>
            </div>
          </div>
        </div>

        {/* Subject-Wise Breakdown Table */}
        {subjectStats.length > 1 && (
          <div className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-xl overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-white/15">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Subject-Wise Score Breakdown
              </h3>
            </div>
            <div className="sm:hidden divide-y divide-slate-200 dark:divide-white/15">
              {subjectStats.map((row) => (
                <div key={row.sub.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-slate-900 dark:text-white truncate">
                      {row.sub.nameBn}
                    </div>
                    <div className="text-xs font-mono-tabular text-slate-500 dark:text-white/65 mt-0.5">
                      +{row.right} · -{row.wrong} · {row.skipped} skip
                    </div>
                  </div>
                  <div className="font-mono-tabular text-sm font-semibold text-slate-900 dark:text-white shrink-0">
                    {row.net} / {row.total}
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/15 text-xs text-slate-500 dark:text-white/60 bg-slate-50 dark:bg-black">
                    <th className="py-2.5 px-6 font-medium">Subject</th>
                    <th className="py-2.5 px-4 font-medium text-right">Right</th>
                    <th className="py-2.5 px-4 font-medium text-right">Wrong</th>
                    <th className="py-2.5 px-4 font-medium text-right">Skipped</th>
                    <th className="py-2.5 px-6 font-medium text-right">Net Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/15 text-sm">
                  {subjectStats.map((row) => (
                    <tr key={row.sub.id}>
                      <td className="py-3 px-6 font-medium text-slate-900 dark:text-white">{row.sub.nameBn}</td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-emerald-800 dark:text-white">
                        {row.right}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-rose-700 dark:text-white/85">
                        {row.wrong}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-500 dark:text-white/60">
                        {row.skipped}
                      </td>
                      <td className="py-3 px-6 text-right font-mono-tabular font-semibold text-slate-900 dark:text-white">
                        {row.net} / {row.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Answer Review Filters & List */}
        <div className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 dark:bg-black border-b border-slate-200 dark:border-white/15 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Solution Review</h3>
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-black dark:border dark:border-white/25 rounded-lg overflow-x-auto">
              {(
                [
                  { id: 'all', label: `All (${examQuestions.length})` },
                  { id: 'wrong', label: `Wrong (${wrongCount})` },
                  { id: 'skipped', label: `Skipped (${skippedCount})` },
                  {
                    id: 'flagged',
                    label: `Flagged (${Object.values(flaggedIds).filter(Boolean).length})`,
                  },
                ] as { id: ReviewFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    reviewFilter === tab.id
                      ? 'bg-white text-slate-900 dark:text-black shadow-sm dark:shadow-none'
                      : 'text-slate-600 dark:text-white/75 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {reviewedItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-white/60">
              No questions in this review category.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/15">
              {reviewedItems.map(({ q, idx }) => {
                const chosen = answers[q.id];
                const isCorrect = chosen === q.correctIndex;
                const isSkipped = chosen === undefined;
                return (
                  <div key={q.id} className="p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-slate-500 dark:text-white/60">
                        <span className="font-mono-tabular">Q{idx + 1}</span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{SUBJECT_MAP[q.subjectId]?.nameBn}</span>
                        {flaggedIds[q.id] && (
                          <>
                            <span className="mx-2" aria-hidden="true">·</span>
                            <span className="text-amber-800 dark:text-white font-medium">Flagged</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleSaveQuestionNote(q)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-white/80 hover:text-emerald-900 dark:hover:text-white border border-slate-200 dark:border-white/25 rounded-md cursor-pointer"
                        >
                          <FilePlus2 className="w-3 h-3" />
                          <span>{savedNoteIds[q.id] ? 'Saved to Notes' : 'Save to Notes'}</span>
                        </button>

                        {isSkipped ? (
                          <span className="text-xs font-medium text-slate-500 dark:text-white/60">Skipped (0.00)</span>
                        ) : isCorrect ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-white">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Correct (+1.00)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-white/85">
                            <XCircle className="w-3.5 h-3.5" />
                            Wrong (-0.50)
                          </span>
                        )}
                      </div>
                    </div>

                    <h4 className="text-base sm:text-[17px] font-semibold text-slate-900 dark:text-white leading-[1.6]">
                      {q.question}
                    </h4>

                    <div className="text-[13.5px] sm:text-sm space-y-1.5">
                      <p className="text-emerald-900 dark:text-white">
                        <span className="font-semibold">Correct Answer:</span> ({OPTION_LABELS[q.correctIndex]}){' '}
                        <span className="font-shonar-bangla text-[16px] sm:text-[17px] font-medium">
                          {q.options[q.correctIndex]}
                        </span>
                      </p>
                      {!isSkipped && !isCorrect && (
                        <p className="text-rose-800 dark:text-white/80">
                          <span className="font-semibold">Your Answer:</span> ({OPTION_LABELS[chosen]}){' '}
                          <span className="font-shonar-bangla text-[16px] sm:text-[17px] font-medium">
                            {q.options[chosen]}
                          </span>
                        </p>
                      )}
                      <p className="text-slate-600 dark:text-white/75 pt-1 leading-[1.7]">{q.explanation}</p>
                      {q.updatedNote && (
                        <p className="text-emerald-900 dark:text-white/85 pt-1 leading-relaxed text-xs sm:text-[13.5px]">
                          <span className="font-semibold">Updated Answer Note:</span>{' '}
                          {q.updatedNote}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-8">
      <div className="hidden lg:block">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Timed BCS &amp; PSC Model Test Simulator
        </h2>
        <p className="text-sm text-slate-600 dark:text-white/75 mt-1">
          Configure a timed exam across BCS and PSC Non-BCS papers with authentic PSC negative
          marking (+1.00 / -0.50), OMR flagging, and subject-wise scoring.
        </p>
      </div>

      {/* Custom Filtered Pool Banner */}
      {usingCustomLaunch && launchQuestions && (
        <div className="bg-emerald-50 dark:bg-black border border-emerald-200 dark:border-white/30 rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-emerald-950 dark:text-white">
            <span className="font-semibold">Question Bank Test Pool Ready:</span>{' '}
            <span>{launchLabel ?? 'Filtered Question Set'}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono-tabular">{launchQuestions.length} questions</span>
          </div>
          {onClearLaunch && (
            <button
              type="button"
              onClick={onClearLaunch}
              className="text-xs font-medium text-emerald-900 dark:text-white hover:underline whitespace-nowrap cursor-pointer"
            >
              Switch to Standard Configurator
            </button>
          )}
        </div>
      )}

      {/* Test Configurator */}
      <div className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-xl p-6 space-y-6">
        {!usingCustomLaunch && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                {
                  id: 'full_mock',
                  title: 'Mixed PSC Mock',
                  desc: 'Randomized across all 10 BCS & PSC subjects',
                },
                {
                  id: 'subject_test',
                  title: 'Subject-Wise Test',
                  desc: 'Focused assessment on a single subject',
                },
                {
                  id: 'mistake_drill',
                  title: 'Mistake & Saved Drill',
                  desc: 'Re-test your previously wrong & bookmarked Qs',
                },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`p-4 text-left border rounded-xl transition-colors cursor-pointer ${
                  mode === item.id
                    ? 'border-emerald-700 bg-emerald-50/50 text-slate-900 dark:border-white dark:bg-white dark:text-black'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900 dark:border-white/25 dark:bg-black dark:hover:bg-white/[0.06] dark:text-white'
                }`}
              >
                <div className="text-sm font-semibold">{item.title}</div>
                <div
                  className={`text-xs mt-1 ${
                    mode === item.id
                      ? 'text-slate-500 dark:text-black/75'
                      : 'text-slate-500 dark:text-white/65'
                  }`}
                >
                  {item.desc}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Quick Duration & Size Presets */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-white/65">Quick Presets</div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
            {[
              { label: 'Sprint 15 Qs · 12m', q: 15, m: 12 },
              { label: 'Standard 30 Qs · 22m', q: 30, m: 22 },
              { label: 'Half 100 Qs · 60m', q: 100, m: 60 },
              { label: 'Full 200 Qs · 120m', q: 200, m: 120 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.q, preset.m)}
                className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-white/85 bg-slate-50 dark:bg-black hover:bg-slate-100 dark:hover:bg-white/[0.06] border border-slate-200 dark:border-white/25 rounded-xl sm:rounded-lg transition-colors text-center whitespace-nowrap cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {!usingCustomLaunch && (
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-white/75">Exam Cycle / Stream</span>
              <select
                value={batchFilter}
                onChange={(e) => {
                  setBatchFilter(e.target.value as 'all' | BcsBatchGroup);
                  setSpecificBatch('all');
                }}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 rounded-lg bg-white dark:bg-black dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
              >
                <option value="all">All Streams (BCS, PSC &amp; Other Exams)</option>
                <option value="psc-non-cadre">PSC Non-BCS Exams (Out of BCS)</option>
                <option value="other-exams">Other Exams (Bank, Primary, NTRCA, Judicial &amp; GK)</option>
                <option value="45th-50th">45th–50th BCS (Latest &amp; Updated)</option>
                <option value="35th-44th">35th–44th BCS</option>
                <option value="10th-34th">10th–34th BCS</option>
              </select>
            </label>
          )}

          {!usingCustomLaunch && (
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-white/75">Exact Past Paper</span>
              <select
                value={specificBatch}
                onChange={(e) => {
                  const val = e.target.value;
                  setSpecificBatch(val);
                  if (val !== 'all') {
                    const found = uniqueBatches.find((b) => b.batch === val);
                    if (found) {
                      setQuestionCount(Math.min(200, found.count));
                      setDurationMinutes(found.count >= 150 ? 120 : 60);
                    }
                  }
                }}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 rounded-lg bg-white dark:bg-black dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
              >
                <option value="all">
                  {batchFilter === 'psc-non-cadre'
                    ? 'All PSC Non-BCS Papers Combined'
                    : batchFilter === 'other-exams'
                      ? 'All Other Competitive Exams & Topics Combined'
                      : 'All Papers Combined'}
                </option>
                {uniqueBatches.map(({ batch, count }) => (
                  <option key={batch} value={batch}>
                    {batch} ({count} Qs)
                  </option>
                ))}
              </select>
            </label>
          )}

          {!usingCustomLaunch && mode === 'subject_test' && (
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-white/75">Select Subject</span>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value as SubjectId | 'all')}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 rounded-lg bg-white dark:bg-black dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
              >
                <option value="all">All Subjects</option>
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.nameEn})
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="block">
            <span className="text-xs font-medium text-slate-600 dark:text-white/75">
              Questions (Available: {availablePool.length})
            </span>
            <input
              type="number"
              min={1}
              max={Math.max(1, availablePool.length)}
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value) || 10)}
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 dark:bg-black dark:text-white rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-600 dark:text-white/75">Time Limit (Minutes)</span>
            <input
              type="number"
              min={1}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value) || 10)}
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 dark:bg-black dark:text-white rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
            />
          </label>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pt-3 border-t border-slate-200 dark:border-white/15">
          <div className="text-xs text-slate-500 dark:text-white/65">
            {availablePool.length === 0
              ? 'No questions in this selection yet. Practice questions or switch mode.'
              : `Ready with ${Math.min(questionCount, availablePool.length)} questions · ${durationMinutes} min timer`}
          </div>
          <button
            type="button"
            disabled={availablePool.length === 0}
            onClick={handleStartTest}
            className="w-full sm:w-auto min-h-[48px] sm:min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white dark:text-black bg-emerald-800 hover:bg-emerald-900 dark:bg-white dark:hover:bg-white/90 disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.99] whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Start Model Test
          </button>
        </div>
      </div>

      {/* Model Test History Table */}
      <div className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-2xl sm:rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-white/15 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Past Model Test History</h3>
          <span className="text-xs font-mono-tabular text-slate-500 dark:text-white/60">
            {modelTests.length} attempts
          </span>
        </div>

        {modelTests.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-white/60">
            Completed model test scores and accuracy logs will appear here.
          </div>
        ) : (
          <>
            {/* Mobile History Cards */}
            <div className="sm:hidden divide-y divide-slate-200 dark:divide-white/15">
              {modelTests.map((mt) => (
                <div key={mt.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-medium text-sm text-slate-900 dark:text-white truncate">
                      {mt.title}
                    </div>
                    <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-white/65 flex flex-wrap items-center gap-x-2">
                      <span className="font-semibold text-emerald-800 dark:text-white">
                        {mt.score}/{mt.totalQuestions}
                      </span>
                      <span>·</span>
                      <span>+{mt.correctCount} / -{mt.wrongCount}</span>
                      <span>·</span>
                      <span>{formatTimer(mt.durationSeconds)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete model test record"
                    onClick={() => user && deleteModelTestResult(user.uid, mt.id)}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 dark:text-white/50 hover:text-rose-600 dark:hover:text-white cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/15 text-xs text-slate-500 dark:text-white/60 bg-slate-50 dark:bg-black">
                    <th className="py-2.5 px-6 font-medium">Test Session</th>
                    <th className="py-2.5 px-4 font-medium text-right">Right / Wrong</th>
                    <th className="py-2.5 px-4 font-medium text-right">Net Score</th>
                    <th className="py-2.5 px-4 font-medium text-right">Time</th>
                    <th className="py-2.5 px-6 font-medium text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/15 text-sm">
                  {modelTests.map((mt) => (
                    <tr key={mt.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.05]">
                      <td className="py-3 px-6">
                        <div className="font-medium text-slate-900 dark:text-white">{mt.title}</div>
                        <div className="text-xs text-slate-500 dark:text-white/60">
                          {mt.createdAt
                            ? mt.createdAt.toDate().toLocaleDateString()
                            : 'Just now'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-700 dark:text-white/80">
                        {mt.correctCount} / {mt.wrongCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-emerald-800 dark:text-white">
                        {mt.score} / {mt.totalQuestions}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-500 dark:text-white/60">
                        {formatTimer(mt.durationSeconds)}
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          type="button"
                          aria-label="Delete model test record"
                          onClick={() => user && deleteModelTestResult(user.uid, mt.id)}
                          className="text-slate-400 dark:text-white/50 hover:text-rose-600 dark:hover:text-white p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
