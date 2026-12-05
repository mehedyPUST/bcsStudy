'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  FilePlus2,
  Flag,
  LayoutGrid,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { AnswerFreshnessPanel } from '@/src/components/AnswerFreshnessPanel';
import { McqEditorModal, type McqEditorSavePayload } from '@/src/components/McqEditorModal';
import { McqTrashConfirmModal } from '@/src/components/McqTrashConfirmModal';
import { RichTextWithLinks } from '@/src/components/RichTextWithLinks';
import { ShonarBanglaText } from '@/src/components/ShonarBanglaText';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import {
  deleteModelTestResult,
  mergeVerificationIntoExplanation,
  mergeVerificationResult,
  moveQuestionToTrash,
  recordQuestionAttempt,
  saveBankQuestion,
  saveModelTestResult,
  saveStudyNote,
} from '@/src/lib/bcsStore';
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';
import type { ModelTestRouteState } from '@/src/lib/workspaceRoutes';
import type {
  AnswerVerificationResult,
  BcsBatchGroup,
  McqQuestion,
  ModelTestMode,
  ModelTestResultRecord,
  QuestionProgressRecord,
  SubjectId,
  VerificationMode,
} from '@/src/types/bcs';

interface ModelTestViewProps {
  allQuestions: McqQuestion[];
  questionProgress: Record<string, QuestionProgressRecord>;
  modelTests: ModelTestResultRecord[];
  initialMode?: ModelTestMode;
  initialSubject?: SubjectId | 'all';
  initialBatchGroup?: 'all' | BcsBatchGroup;
  initialBatch?: string;
  onUrlSync?: (next: ModelTestRouteState, options?: { replace?: boolean }) => void;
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
  initialMode = 'full_mock',
  initialSubject = 'all',
  initialBatchGroup = 'all',
  initialBatch = 'all',
  onUrlSync,
  launchQuestions = null,
  launchLabel = null,
  onClearLaunch,
}: ModelTestViewProps) {
  const { user } = useAuth();
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [mode, setMode] = useState<ModelTestMode>(initialMode);
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [batchFilter, setBatchFilter] = useState<'all' | BcsBatchGroup>(initialBatchGroup);
  const [specificBatch, setSpecificBatch] = useState<string>(initialBatch);
  const [questionCount, setQuestionCount] = useState<number>(25);
  const [durationMinutes, setDurationMinutes] = useState<number>(20);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setSubjectFilter(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    setBatchFilter(initialBatchGroup);
  }, [initialBatchGroup]);

  useEffect(() => {
    setSpecificBatch(initialBatch);
  }, [initialBatch]);

  const emitModelTestUrlSync = (partial: Partial<ModelTestRouteState>) => {
    if (usingCustomLaunch || !onUrlSync) return;
    onUrlSync({
      mode: partial.mode ?? mode,
      subject: partial.subject ?? subjectFilter,
      batchGroup: partial.batchGroup ?? batchFilter,
      batch: partial.batch ?? specificBatch,
    });
  };

  const [examQuestions, setExamQuestions] = useState<McqQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [mobileOmrOpen, setMobileOmrOpen] = useState(false);

  const [hiddenExplanationIds, setHiddenExplanationIds] = useState<Record<string, boolean>>({});
  const [verifyResults, setVerifyResults] = useState<Record<string, AnswerVerificationResult>>({});
  const [verifyLoading, setVerifyLoading] = useState<Record<string, VerificationMode | undefined>>(
    {}
  );
  const [verifyLastMode, setVerifyLastMode] = useState<Record<string, VerificationMode>>({});
  const [verifyErrors, setVerifyErrors] = useState<Record<string, string | null>>({});
  const [applyingVerifyId, setApplyingVerifyId] = useState<string | null>(null);
  const [appliedVerifyIds, setAppliedVerifyIds] = useState<Record<string, boolean>>({});
  const [addingExplanationId, setAddingExplanationId] = useState<string | null>(null);
  const [addedExplanationIds, setAddedExplanationIds] = useState<Record<string, boolean>>({});

  const [editingQuestion, setEditingQuestion] = useState<McqQuestion | null>(null);
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingTrashQuestion, setPendingTrashQuestion] = useState<McqQuestion | null>(null);
  const [trashBusy, setTrashBusy] = useState(false);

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
    setActionNotice(null);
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

      const attemptResults = await Promise.allSettled(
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

      const failedAttempts = attemptResults.filter((r) => r.status === 'rejected').length;
      if (failedAttempts > 0) {
        setActionNotice({
          kind: 'error',
          text: `Test result saved, but ${failedAttempts} question progress record(s) failed to sync.`,
        });
      }

      setPhase('summary');
    } catch (err) {
      setActionNotice({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not submit your model test. Please try again.',
      });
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

  useEffect(() => {
    if (!actionNotice || actionNotice.kind === 'error') return;
    const timer = window.setTimeout(() => setActionNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionNotice]);

  useEffect(() => {
    if (phase !== 'running' || examQuestions.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const currentQ = examQuestions[activeIdx];
      if (!currentQ) return;
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentQ.options.length) {
          setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }));
        }
      } else if (e.key === 'ArrowRight') {
        setActiveIdx((i) => Math.min(examQuestions.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'f' || e.key === 'F') {
        setFlaggedIds((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, examQuestions, activeIdx]);

  const handleSaveQuestionNote = async (q: McqQuestion) => {
    if (!user || savedNoteIds[q.id] || savingNoteId === q.id) return;
    setSavingNoteId(q.id);
    try {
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
      setActionNotice({
        kind: 'success',
        text: 'Saved question & explanation to Revision Notes.',
      });
    } catch (err) {
      setActionNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not save question to Revision Notes.',
      });
    } finally {
      setSavingNoteId(null);
    }
  };

  const handleDeleteModelTest = async (testId: string) => {
    if (!user) return;
    try {
      await deleteModelTestResult(user.uid, testId);
    } catch (err) {
      setActionNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not delete model test record.',
      });
    }
  };

  const handleCheckLatest = async (q: McqQuestion, mode: VerificationMode = 'verify') => {
    if (!user || verifyLoading[q.id]) return;
    setVerifyLoading((prev) => ({ ...prev, [q.id]: mode }));
    setVerifyLastMode((prev) => ({ ...prev, [q.id]: mode }));
    setVerifyErrors((prev) => ({ ...prev, [q.id]: null }));
    if (mode !== 'short_note') {
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: false }));
    }
    setAddedExplanationIds((prev) => ({ ...prev, [q.id]: false }));
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/groq/verify-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode,
          question: q.question,
          options: q.options,
          currentCorrectIndex: q.correctIndex,
          explanation: q.explanation,
          bcsBatch: q.bcsBatch,
          source: q.source,
          updatedNote: q.updatedNote,
          subjectId: q.subjectId,
        }),
      });
      const data = (await res.json()) as AnswerVerificationResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Verification failed (HTTP ${res.status}).`);
      }
      setVerifyResults((prev) => ({
        ...prev,
        [q.id]: mergeVerificationResult(prev[q.id], data),
      }));
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'Could not verify answer.',
      }));
    } finally {
      setVerifyLoading((prev) => ({ ...prev, [q.id]: undefined }));
    }
  };

  const handleApplyVerification = async (q: McqQuestion) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict) return;
    setApplyingVerifyId(q.id);
    try {
      const updatedNote = `[সর্বশেষ যাচাইকৃত ${getDhakaDateKey()}] ${verdict.latestFacts}`;
      await saveBankQuestion(user.uid, {
        id: q.id,
        subjectId: q.subjectId,
        bcsBatch: (q.bcsBatch || 'BCS Archive').slice(0, 80),
        batchGroup: q.batchGroup ?? 'custom',
        question: q.question,
        options: q.options,
        correctIndex: verdict.suggestedCorrectIndex,
        explanation: q.explanation,
        source: q.source,
        updatedNote,
        isCustom: Boolean(q.isCustom),
        existsInDb: Boolean(q.inDatabase),
      });
      setExamQuestions((prev) =>
        prev.map((item) =>
          item.id === q.id
            ? { ...item, correctIndex: verdict.suggestedCorrectIndex, updatedNote, inDatabase: true }
            : item
        )
      );
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: true }));
      setActionNotice({
        kind: 'success',
        text: 'হালনাগাদ উত্তর ও তথ্য প্রশ্ন ব্যাংকে সংরক্ষিত হয়েছে।',
      });
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'Failed to save updated answer.',
      }));
    } finally {
      setApplyingVerifyId(null);
    }
  };

  const handleAddVerificationToExplanation = async (q: McqQuestion) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict || addingExplanationId === q.id) return;
    setAddingExplanationId(q.id);
    try {
      const mergedExplanation = mergeVerificationIntoExplanation(
        q.explanation,
        verdict,
        getDhakaDateKey()
      );
      await saveBankQuestion(user.uid, {
        id: q.id,
        subjectId: q.subjectId,
        bcsBatch: (q.bcsBatch || 'BCS Archive').slice(0, 80),
        batchGroup: q.batchGroup ?? 'custom',
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: mergedExplanation,
        source: q.source,
        updatedNote: q.updatedNote ?? '',
        isCustom: Boolean(q.isCustom),
        existsInDb: Boolean(q.inDatabase),
      });
      setExamQuestions((prev) =>
        prev.map((item) =>
          item.id === q.id ? { ...item, explanation: mergedExplanation, inDatabase: true } : item
        )
      );
      setHiddenExplanationIds((prev) => ({ ...prev, [q.id]: false }));
      setAddedExplanationIds((prev) => ({ ...prev, [q.id]: true }));
      setActionNotice({
        kind: 'success',
        text: 'যাচাইকৃত তথ্য প্রশ্নের ব্যাখ্যায় যুক্ত হয়েছে।',
      });
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'ব্যাখ্যায় যুক্ত করা যায়নি।',
      }));
    } finally {
      setAddingExplanationId(null);
    }
  };

  const handleSaveEditQuestion = async (payload: McqEditorSavePayload) => {
    if (!user || !editingQuestion || editBusy) return;
    setEditBusy(true);
    setEditError(null);
    try {
      await saveBankQuestion(user.uid, {
        id: editingQuestion.id,
        subjectId: payload.subjectId,
        bcsBatch: payload.bcsBatch.slice(0, 80),
        batchGroup: payload.batchGroup,
        question: payload.question,
        options: payload.options,
        correctIndex: payload.correctIndex,
        explanation: payload.explanation,
        source: payload.source,
        updatedNote: payload.updatedNote,
        isCustom: Boolean(editingQuestion.isCustom),
        existsInDb: Boolean(editingQuestion.inDatabase),
      });
      setExamQuestions((prev) =>
        prev.map((item) =>
          item.id === editingQuestion.id
            ? {
                ...item,
                subjectId: payload.subjectId,
                bcsBatch: payload.bcsBatch,
                batchGroup: payload.batchGroup,
                question: payload.question,
                options: payload.options,
                correctIndex: payload.correctIndex,
                explanation: payload.explanation,
                source: payload.source,
                updatedNote: payload.updatedNote || undefined,
                inDatabase: true,
              }
            : item
        )
      );
      setEditingQuestion(null);
      setActionNotice({
        kind: 'success',
        text: 'Question edits saved to your bank.',
      });
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Could not save question edits.');
    } finally {
      setEditBusy(false);
    }
  };

  const handleConfirmTrashQuestion = async () => {
    if (!user || !pendingTrashQuestion || trashBusy) return;
    setTrashBusy(true);
    try {
      await moveQuestionToTrash(
        user.uid,
        pendingTrashQuestion.id,
        pendingTrashQuestion.subjectId,
        questionProgress[pendingTrashQuestion.id]
      );
      setExamQuestions((prev) => prev.filter((item) => item.id !== pendingTrashQuestion.id));
      setPendingTrashQuestion(null);
      setActionNotice({
        kind: 'success',
        text: 'Moved question to Trash. You can restore it anytime from Trash.',
      });
    } catch (err) {
      setActionNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not move question to Trash.',
      });
    } finally {
      setTrashBusy(false);
    }
  };

  if (phase === 'running' && examQuestions.length > 0) {
    const activeQ = examQuestions[activeIdx];
    const answeredTotal = Object.keys(answers).length;
    const flaggedTotal = Object.values(flaggedIds).filter(Boolean).length;
    const isFlagged = Boolean(flaggedIds[activeQ.id]);
    const completionPct = Math.round((answeredTotal / examQuestions.length) * 100);

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Live Exam Header */}
        <div className="sticky top-0 z-20 bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl px-3.5 py-2.5 sm:px-6 sm:py-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
            <div className="min-w-0">
              <div className="hidden sm:block text-xs text-slate-600 dark:text-[#8899A0] font-medium">
                BCS Negative Marking: +1.00 right · -0.50 wrong
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-950 dark:text-[#E8EDEB] leading-tight">
                Q{activeIdx + 1}{' '}
                <span className="text-slate-500 dark:text-[#8899A0] font-normal">/ {examQuestions.length}</span>
              </h2>
              <div className="sm:hidden text-[11px] font-mono-tabular text-slate-600 dark:text-[#B8C7CC]">
                +1 / -0.50 · {answeredTotal} done
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileOmrOpen((prev) => !prev)}
                aria-label="Toggle OMR Question Palette"
                aria-expanded={mobileOmrOpen}
                className={`lg:hidden inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-lg border text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                  mobileOmrOpen
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                    : 'bg-slate-100 border-slate-300 text-slate-800 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB]'
                }`}
              >
                {mobileOmrOpen ? <X className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
                <span>OMR</span>
              </button>

              <div
                className={`inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg border font-mono-tabular text-xs sm:text-sm font-semibold ${
                  secondsLeft < 60
                    ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-[#2D1419] dark:border-[#FB7185] dark:text-[#FFE4E6]'
                    : secondsLeft < 300
                    ? 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-[#29200A] dark:border-[#FFC010] dark:text-[#FEF3C7]'
                    : 'bg-slate-100 border-slate-300 text-slate-950 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB]'
                }`}
              >
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitExam}
                className="min-h-[40px] px-3 sm:px-4 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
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
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#112733] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-700 dark:bg-[#00ED64] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {actionNotice && (
          <div
            role={actionNotice.kind === 'error' ? 'alert' : 'status'}
            className={`px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
              actionNotice.kind === 'error'
                ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-[#2D1419] dark:border-[#FB7185]/70 dark:text-[#FFE4E6]'
                : 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#E3FCF7]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {actionNotice.kind === 'error' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#FB7185]" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 dark:text-[#00ED64]" />
              )}
              <span>{actionNotice.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-[#112733] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Mobile Quick OMR Drawer */}
        {mobileOmrOpen && (
          <div className="lg:hidden bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-slate-800 dark:text-[#E8EDEB]">
                Jump to Question (OMR Palette)
              </h4>
              <span className="text-[11px] font-mono-tabular text-slate-600 dark:text-[#B8C7CC]">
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
                    className={`h-10 text-xs font-mono-tabular font-semibold rounded-xl border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-[#00ED64] dark:bg-[#00ED64] dark:text-[#001E2B]'
                        : isQFlagged
                        ? 'border-amber-400 bg-amber-50 text-amber-950 dark:border-[#FFC010] dark:bg-[#29200A] dark:text-[#FEF3C7]'
                        : isAnswered
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-[#00684A] dark:bg-[#023430] dark:text-[#E3FCF7]'
                        : 'border-slate-300 bg-white text-slate-700 dark:border-[#244252] dark:bg-[#112733] dark:text-[#B8C7CC]'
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
            className="lg:col-span-8 bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-4 sm:p-8 space-y-5 sm:space-y-6"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs text-slate-600 dark:text-[#B8C7CC] font-medium">
                <span className="text-emerald-800 dark:text-[#00ED64] font-semibold">
                  {SUBJECT_MAP[activeQ.subjectId]?.nameBn}
                </span>
                {activeQ.bcsBatch && (
                  <>
                    <span className="mx-2 text-slate-400 dark:text-[#8899A0]" aria-hidden="true">·</span>
                    <span className="dark:text-[#E8EDEB]">{activeQ.bcsBatch}</span>
                  </>
                )}
                <span className="mx-2 text-slate-400 dark:text-[#8899A0]" aria-hidden="true">·</span>
                <span>{activeQ.source}</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setFlaggedIds((prev) => ({ ...prev, [activeQ.id]: !prev[activeQ.id] }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  isFlagged
                    ? 'bg-amber-50 border-amber-400 text-amber-950 font-semibold dark:bg-[#29200A] dark:border-[#FFC010] dark:text-[#FEF3C7]'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-[#112733] dark:border-[#244252] dark:text-[#B8C7CC] dark:hover:bg-[#18384A]'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{isFlagged ? 'Flagged' : 'Flag for Review'}</span>
              </button>
            </div>

            <h3 className="text-[18px] sm:text-[21px] font-semibold text-slate-950 dark:text-[#E8EDEB] leading-[1.65]">
              <ShonarBanglaText text={activeQ.question} />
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
                        ? 'bg-emerald-50 border-emerald-700 text-emerald-950 font-semibold dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#E3FCF7]'
                        : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:border-[#00684A] dark:hover:bg-[#132E3D]'
                    }`}
                  >
                    <span
                      className={`font-shonar-bangla text-[16px] sm:text-[17px] font-semibold shrink-0 ${
                        selected
                          ? 'text-emerald-800 dark:text-[#00ED64]'
                          : 'text-slate-600 dark:text-[#8899A0]'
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

            <div className="pt-4 border-t border-slate-200 dark:border-[#1C3442] flex items-center justify-between gap-2.5 sm:gap-3">
              <button
                type="button"
                disabled={activeIdx === 0}
                onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                className="flex-1 sm:flex-initial min-h-[48px] sm:min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.98] cursor-pointer"
              >
                Previous
              </button>

              {answers[activeQ.id] !== undefined ? (
                <button
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => {
                      const next = { ...prev };
                      delete next[activeQ.id];
                      return next;
                    })
                  }
                  className="min-h-[48px] sm:min-h-[44px] px-3 py-2 text-xs font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB] cursor-pointer shrink-0"
                >
                  Clear
                </button>
              ) : (
                <span className="hidden md:inline text-xs text-slate-500 dark:text-[#8899A0] font-medium">
                  Shortcuts: 1–4 Answer · ←/→ Navigate · F Flag
                </span>
              )}

              <button
                type="button"
                disabled={activeIdx >= examQuestions.length - 1}
                onClick={() =>
                  setActiveIdx((i) => Math.min(examQuestions.length - 1, i + 1))
                }
                className="flex-1 sm:flex-initial min-h-[48px] sm:min-h-[44px] px-4 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.98] cursor-pointer"
              >
                Next
              </button>
            </div>
            <p className="sm:hidden text-center text-[11px] text-slate-600 dark:text-[#8899A0]">
              Tip: Swipe left or right to switch questions
            </p>
          </div>

          {/* Question Navigator Grid */}
          <div className="lg:col-span-4 bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-4 sm:p-6 self-start">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-[#E8EDEB] mb-3">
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
                    className={`h-9 text-xs font-mono-tabular font-semibold rounded-lg border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-[#00ED64] dark:bg-[#00ED64] dark:text-[#001E2B]'
                        : isQFlagged
                        ? 'border-amber-400 bg-amber-50 text-amber-950 dark:border-[#FFC010] dark:bg-[#29200A] dark:text-[#FEF3C7]'
                        : isAnswered
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-[#00684A] dark:bg-[#023430] dark:text-[#E3FCF7]'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-[#244252] dark:bg-[#112733] dark:text-[#B8C7CC] dark:hover:bg-[#18384A]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-[#1C3442] flex items-center justify-between text-xs text-slate-600 dark:text-[#B8C7CC] font-mono-tabular">
              <span>Answered: {answeredTotal}</span>
              <span className="dark:text-[#FFC010]">Flagged: {flaggedTotal}</span>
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
        {actionNotice && (
          <div
            role={actionNotice.kind === 'error' ? 'alert' : 'status'}
            className={`px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
              actionNotice.kind === 'error'
                ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-[#2D1419] dark:border-[#FB7185]/70 dark:text-[#FFE4E6]'
                : 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#E3FCF7]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {actionNotice.kind === 'error' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#FB7185]" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 dark:text-[#00ED64]" />
              )}
              <span>{actionNotice.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-[#112733] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-[#1C3442]">
            <div>
              <p className="text-xs text-emerald-800 dark:text-[#00ED64] font-semibold">
                Model Test Submitted · Time {formatTimer(elapsedSeconds)}
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-[#E8EDEB] mt-1">
                Exam Scorecard &amp; Subject Breakdown
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-lg transition-colors self-start sm:self-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New Model Test
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-6">
            <div className="col-span-2 sm:col-span-1">
              <div className="text-xs text-slate-600 dark:text-[#8899A0] font-medium">Net BCS Score</div>
              <div className="font-mono-tabular text-2xl font-bold text-emerald-800 dark:text-[#00ED64] mt-1">
                {score} / {examQuestions.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-[#8899A0] font-medium">Correct (+1)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-slate-950 dark:text-[#E8EDEB] mt-1">
                {correctCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-[#8899A0] font-medium">Penalty Lost (-0.50)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-rose-700 dark:text-[#FB7185] mt-1">
                -{penalty} ({wrongCount})
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-[#8899A0] font-medium">Skipped (0)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-slate-700 dark:text-[#B8C7CC] mt-1">
                {skippedCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-[#8899A0] font-medium">Accuracy</div>
              <div className="font-mono-tabular text-2xl font-semibold text-slate-950 dark:text-[#E8EDEB] mt-1">
                {accuracy}%
              </div>
            </div>
          </div>
        </div>

        {/* Subject-Wise Breakdown Table */}
        {subjectStats.length > 1 && (
          <div className="bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-[#1C3442]">
              <h3 className="text-sm font-semibold text-slate-950 dark:text-[#E8EDEB]">
                Subject-Wise Score Breakdown
              </h3>
            </div>
            <div className="sm:hidden divide-y divide-slate-200 dark:divide-[#1C3442]">
              {subjectStats.map((row) => (
                <div key={row.sub.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-slate-950 dark:text-[#E8EDEB] truncate">
                      {row.sub.nameBn}
                    </div>
                    <div className="text-xs font-mono-tabular text-slate-600 dark:text-[#B8C7CC] mt-0.5">
                      +{row.right} · -{row.wrong} · {row.skipped} skip
                    </div>
                  </div>
                  <div className="font-mono-tabular text-sm font-semibold text-slate-950 dark:text-[#00ED64] shrink-0">
                    {row.net} / {row.total}
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1C3442] text-xs text-slate-600 dark:text-[#8899A0] bg-slate-100/70 dark:bg-[#112733]">
                    <th className="py-2.5 px-6 font-semibold">Subject</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Right</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Wrong</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Skipped</th>
                    <th className="py-2.5 px-6 font-semibold text-right">Net Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#1C3442] text-sm">
                  {subjectStats.map((row) => (
                    <tr key={row.sub.id}>
                      <td className="py-3 px-6 font-medium text-slate-950 dark:text-[#E8EDEB]">{row.sub.nameBn}</td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-emerald-800 dark:text-[#00ED64]">
                        {row.right}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-rose-700 dark:text-[#FB7185]">
                        {row.wrong}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-600 dark:text-[#8899A0]">
                        {row.skipped}
                      </td>
                      <td className="py-3 px-6 text-right font-mono-tabular font-semibold text-slate-950 dark:text-[#E8EDEB]">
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
        <div className="bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl overflow-hidden">
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-100/70 dark:bg-[#112733] border-b border-slate-200 dark:border-[#1C3442] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <h3 className="text-sm font-semibold text-slate-950 dark:text-[#E8EDEB]">Solution Review</h3>
            <div className="bcs-slide-bar w-full sm:w-auto gap-1 p-1 bg-slate-200/85 dark:bg-[#001E2B] border border-slate-300/70 dark:border-[#1C3442] rounded-lg">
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
                  className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    reviewFilter === tab.id
                      ? 'bg-white text-slate-950 font-semibold shadow-sm dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] dark:shadow-none'
                      : 'text-slate-700 font-medium dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {reviewedItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-600 dark:text-[#8899A0]">
              No questions in this review category.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-[#1C3442]">
              {reviewedItems.map(({ q, idx }) => {
                const chosen = answers[q.id];
                const isCorrect = chosen === q.correctIndex;
                const isSkipped = chosen === undefined;
                const isSavingNote = savingNoteId === q.id;
                const isNoted = Boolean(savedNoteIds[q.id]);
                const showExplanation = !hiddenExplanationIds[q.id];
                return (
                  <div key={q.id} className="p-4 sm:p-6 flex flex-col gap-3">
                    <div className="contents sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                      <div className="order-1 sm:order-none text-xs text-slate-600 dark:text-[#B8C7CC] font-medium">
                        <span className="font-mono-tabular text-slate-800 dark:text-[#E8EDEB] font-semibold">Q{idx + 1}</span>
                        <span className="mx-2 text-slate-400 dark:text-[#8899A0]" aria-hidden="true">·</span>
                        <span className="text-emerald-800 dark:text-[#00ED64] font-semibold">{SUBJECT_MAP[q.subjectId]?.nameBn}</span>
                        {flaggedIds[q.id] && (
                          <>
                            <span className="mx-2 text-slate-400 dark:text-[#8899A0]" aria-hidden="true">·</span>
                            <span className="text-amber-800 dark:text-[#FFC010] font-semibold">Flagged</span>
                          </>
                        )}
                      </div>

                      <div className="order-3 sm:order-none bcs-slide-bar sm:flex-wrap gap-1.5 sm:gap-2 w-full sm:w-auto shrink-0 pt-0.5 sm:pt-0">
                        <button
                          type="button"
                          onClick={() => void handleCheckLatest(q, 'verify')}
                          disabled={Boolean(verifyLoading[q.id])}
                          title="Verify latest accuracy against web sources"
                          className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.verify}`}
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>{verifyLoading[q.id] === 'verify' ? 'যাচাই...' : 'Verify'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleCheckLatest(q, 'short_note')}
                          disabled={Boolean(verifyLoading[q.id])}
                          title="Generate job-exam short note and related topics"
                          className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.emeraldHover}`}
                        >
                          <BookOpen className="w-3 h-3 text-emerald-700 dark:text-[#00ED64]" />
                          <span>
                            {verifyLoading[q.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setHiddenExplanationIds((prev) => ({
                              ...prev,
                              [q.id]: !prev[q.id],
                            }))
                          }
                          className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.neutral}`}
                        >
                          {showExplanation ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span>{showExplanation ? 'Hide ব্যাখ্যা' : 'ব্যাখ্যা'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isSavingNote || isNoted}
                          onClick={() => void handleSaveQuestionNote(q)}
                          className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer disabled:cursor-default whitespace-nowrap ${
                            isNoted
                              ? MCQ_ACTION_THEME.activeEmerald
                              : MCQ_ACTION_THEME.emeraldHover
                          }`}
                        >
                          <FilePlus2 className="w-3 h-3" />
                          <span>
                            {isSavingNote
                              ? 'Saving...'
                              : isNoted
                                ? 'Saved to Notes'
                                : 'Save to Notes'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditError(null);
                            setEditingQuestion(q);
                          }}
                          className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.neutral}`}
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPendingTrashQuestion(q)}
                          className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.dangerHover}`}
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>

                        {isSkipped ? (
                          <span className="text-xs font-semibold text-slate-600 dark:text-[#8899A0] whitespace-nowrap">Skipped (0.00)</span>
                        ) : isCorrect ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-[#00ED64] whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Correct (+1.00)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-[#FB7185] whitespace-nowrap">
                            <XCircle className="w-3.5 h-3.5" />
                            Wrong (-0.50)
                          </span>
                        )}
                      </div>
                    </div>

                    <h4 className="order-2 sm:order-none text-base sm:text-[17px] font-semibold text-slate-950 dark:text-[#E8EDEB] leading-[1.65]">
                      <ShonarBanglaText text={q.question} />
                    </h4>

                    <div className="order-4 sm:order-none space-y-3 empty:hidden">
                      {showExplanation && (
                        <div className="p-3.5 rounded-xl bg-emerald-50/55 dark:bg-[#023430]/60 border border-emerald-200/90 dark:border-[#00684A] text-[13.5px] sm:text-sm space-y-1.5">
                          <p className="text-emerald-950 dark:text-[#E3FCF7]">
                            <span className="font-semibold dark:text-[#00ED64]">Correct Answer:</span>{' '}
                            <span className="font-shonar-bangla text-[16px] sm:text-[17px] font-semibold">
                              ({OPTION_LABELS[q.correctIndex]}) {q.options[q.correctIndex]}
                            </span>
                          </p>
                          {!isSkipped && !isCorrect && (
                            <p className="text-rose-800 dark:text-[#FFE4E6]">
                              <span className="font-semibold dark:text-[#FB7185]">Your Answer:</span>{' '}
                              <span className="font-shonar-bangla text-[16px] sm:text-[17px] font-medium">
                                ({OPTION_LABELS[chosen]}) {q.options[chosen]}
                              </span>
                            </p>
                          )}
                          <p className="text-slate-800 dark:text-[#E8EDEB] pt-1 leading-[1.7] whitespace-pre-line">
                            {q.explanation ? (
                              <RichTextWithLinks text={q.explanation} kind="link" />
                            ) : (
                              'কোনো ব্যাখ্যা যুক্ত করা হয়নি।'
                            )}
                          </p>
                          {q.updatedNote && (
                            <p className="text-emerald-950 dark:text-[#B8C7CC] pt-1 leading-relaxed text-xs sm:text-[13.5px]">
                              <span className="font-semibold dark:text-[#00ED64]">Updated Answer Note:</span>{' '}
                              <RichTextWithLinks text={q.updatedNote} kind="link" />
                            </p>
                          )}
                        </div>
                      )}

                      <AnswerFreshnessPanel
                        question={q}
                        result={verifyResults[q.id]}
                        loading={Boolean(verifyLoading[q.id])}
                        loadingMode={verifyLoading[q.id] ?? null}
                        error={verifyErrors[q.id] ?? null}
                        applying={applyingVerifyId === q.id}
                        applied={Boolean(appliedVerifyIds[q.id])}
                        addingToExplanation={addingExplanationId === q.id}
                        addedToExplanation={Boolean(addedExplanationIds[q.id])}
                        onRetry={() => void handleCheckLatest(q, verifyLastMode[q.id] ?? 'verify')}
                        onApplyUpdate={() => void handleApplyVerification(q)}
                        onAddToExplanation={() => void handleAddVerificationToExplanation(q)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <McqEditorModal
          open={Boolean(editingQuestion)}
          initialValues={
            editingQuestion
              ? {
                  id: editingQuestion.id,
                  subjectId: editingQuestion.subjectId,
                  bcsBatch: editingQuestion.bcsBatch ?? 'BCS Archive',
                  batchGroup: editingQuestion.batchGroup ?? 'custom',
                  question: editingQuestion.question,
                  options: editingQuestion.options,
                  correctIndex: editingQuestion.correctIndex,
                  explanation: editingQuestion.explanation,
                  source: editingQuestion.source,
                  updatedNote: editingQuestion.updatedNote,
                }
              : null
          }
          title="Edit Model Test Question"
          busy={editBusy}
          error={editError}
          onClose={() => !editBusy && setEditingQuestion(null)}
          onSave={handleSaveEditQuestion}
        />

        <McqTrashConfirmModal
          open={Boolean(pendingTrashQuestion)}
          mode="trash"
          questionText={pendingTrashQuestion?.question}
          busy={trashBusy}
          onClose={() => !trashBusy && setPendingTrashQuestion(null)}
          onConfirm={handleConfirmTrashQuestion}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-8">
      <div className="hidden lg:block">
        <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-[#E8EDEB]">
          Timed BCS &amp; PSC Model Test Simulator
        </h2>
        <p className="text-sm text-slate-700 dark:text-[#B8C7CC] mt-1">
          Configure a timed exam across BCS and PSC Non-BCS papers with authentic PSC negative
          marking (+1.00 / -0.50), OMR flagging, and subject-wise scoring.
        </p>
      </div>

      {actionNotice && (
        <div
          role={actionNotice.kind === 'error' ? 'alert' : 'status'}
          className={`px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            actionNotice.kind === 'error'
              ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-[#2D1419] dark:border-[#FB7185]/70 dark:text-[#FFE4E6]'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#E3FCF7]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {actionNotice.kind === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#FB7185]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 dark:text-[#00ED64]" />
            )}
            <span>{actionNotice.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-[#112733] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Custom Filtered Pool Banner */}
      {usingCustomLaunch && launchQuestions && (
        <div className="bg-emerald-50 dark:bg-[#023430]/75 border border-emerald-300 dark:border-[#00684A] rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-emerald-950 dark:text-[#E3FCF7]">
            <span className="font-semibold text-emerald-900 dark:text-[#00ED64]">Question Bank Test Pool Ready:</span>{' '}
            <span>{launchLabel ?? 'Filtered Question Set'}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono-tabular">{launchQuestions.length} questions</span>
          </div>
          {onClearLaunch && (
            <button
              type="button"
              onClick={onClearLaunch}
              className="text-xs font-semibold text-emerald-900 dark:text-[#00ED64] hover:underline whitespace-nowrap cursor-pointer"
            >
              Switch to Standard Configurator
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Test Configurator */}
      <div className="xl:col-span-7 bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-4 sm:p-6 space-y-5 sm:space-y-6">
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
                onClick={() => {
                  setMode(item.id);
                  const nextSubject = item.id === 'subject_test' ? subjectFilter : 'all';
                  if (item.id !== 'subject_test') setSubjectFilter('all');
                  emitModelTestUrlSync({ mode: item.id, subject: nextSubject });
                }}
                className={`p-4 text-left border rounded-xl transition-colors cursor-pointer ${
                  mode === item.id
                    ? 'border-emerald-700 bg-emerald-50/65 text-slate-950 dark:border-[#00ED64] dark:bg-[#023430] dark:text-[#E8EDEB]'
                    : 'border-slate-300 bg-white hover:bg-slate-100/70 text-slate-950 dark:border-[#244252] dark:bg-[#112733] dark:hover:bg-[#132E3D] dark:text-[#E8EDEB]'
                }`}
              >
                <div className={`text-sm font-semibold ${mode === item.id ? 'dark:text-[#00ED64]' : ''}`}>
                  {item.title}
                </div>
                <div
                  className={`text-xs mt-1 ${
                    mode === item.id
                      ? 'text-slate-700 dark:text-[#B8C7CC]'
                      : 'text-slate-600 dark:text-[#8899A0]'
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
          <div className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Quick Presets</div>
          <div className="bcs-slide-bar sm:flex-wrap gap-2 w-full">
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
                className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-slate-100/80 dark:bg-[#112733] hover:bg-slate-200/80 dark:hover:bg-[#18384A] border border-slate-300 dark:border-[#244252] hover:dark:border-[#00684A] rounded-xl sm:rounded-lg transition-colors text-center whitespace-nowrap shrink-0 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {!usingCustomLaunch && (
            <label className="block min-w-0">
              <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Exam Cycle / Stream</span>
              <select
                value={batchFilter}
                onChange={(e) => {
                  const next = e.target.value as 'all' | BcsBatchGroup;
                  setBatchFilter(next);
                  setSpecificBatch('all');
                  emitModelTestUrlSync({ batchGroup: next, batch: 'all' });
                }}
                className="mt-1 w-full max-w-full min-w-0 px-3 py-2 text-sm border border-slate-300 dark:border-[#244252] rounded-lg bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              >
                <option value="all">All Streams (BCS, PSC &amp; Other Exams)</option>
                <option value="psc-non-cadre">PSC Non-BCS Exams (Out of BCS)</option>
                <option value="other-exams">Other Exams (Bank, Primary, NTRCA, Judicial &amp; GK)</option>
                <option value="live-mcq">Live MCQ Bank (07 Oct &amp; 18 Nov 2022)</option>
                <option value="45th-50th">45th–50th BCS (Latest &amp; Updated)</option>
                <option value="35th-44th">35th–44th BCS</option>
                <option value="10th-34th">10th–34th BCS</option>
              </select>
            </label>
          )}

          {!usingCustomLaunch && (
            <label className="block min-w-0">
              <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Exact Past Paper</span>
              <select
                value={specificBatch}
                onChange={(e) => {
                  const val = e.target.value;
                  setSpecificBatch(val);
                  emitModelTestUrlSync({ batch: val });
                  if (val !== 'all') {
                    const found = uniqueBatches.find((b) => b.batch === val);
                    if (found) {
                      setQuestionCount(Math.min(200, found.count));
                      setDurationMinutes(found.count >= 150 ? 120 : 60);
                    }
                  }
                }}
                className="mt-1 w-full max-w-full min-w-0 px-3 py-2 text-sm border border-slate-300 dark:border-[#244252] rounded-lg bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              >
                <option value="all">
                  {batchFilter === 'psc-non-cadre'
                    ? 'All PSC Non-BCS Papers Combined'
                    : batchFilter === 'other-exams'
                      ? 'All Other Competitive Exams & Topics Combined'
                      : batchFilter === 'live-mcq'
                        ? 'All Live MCQ Sets Combined'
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
            <label className="block min-w-0">
              <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Select Subject</span>
              <select
                value={subjectFilter}
                onChange={(e) => {
                  const next = e.target.value as SubjectId | 'all';
                  setSubjectFilter(next);
                  emitModelTestUrlSync({ subject: next });
                }}
                className="mt-1 w-full max-w-full min-w-0 px-3 py-2 text-sm border border-slate-300 dark:border-[#244252] rounded-lg bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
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
            <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">
              Questions (Available: {availablePool.length})
            </span>
            <input
              type="number"
              min={1}
              max={Math.max(1, availablePool.length)}
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value) || 10)}
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Time Limit (Minutes)</span>
            <input
              type="number"
              min={1}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value) || 10)}
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
            />
          </label>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pt-3 border-t border-slate-200 dark:border-[#1C3442]">
          <div className="text-xs text-slate-600 dark:text-[#B8C7CC] font-medium">
            {availablePool.length === 0
              ? 'No questions in this selection yet. Practice questions or switch mode.'
              : `Ready with ${Math.min(questionCount, availablePool.length)} questions · ${durationMinutes} min timer`}
          </div>
          <button
            type="button"
            disabled={availablePool.length === 0}
            onClick={handleStartTest}
            className="w-full sm:w-auto min-h-[48px] sm:min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.99] whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Start Model Test
          </button>
        </div>
      </div>

      {/* Model Test History Table */}
      <div className="xl:col-span-5 bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-[#1C3442] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-[#E8EDEB]">Past Model Test History</h3>
          <span className="text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0]">
            {modelTests.length} attempts
          </span>
        </div>

        {modelTests.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-600 dark:text-[#8899A0]">
            Completed model test scores and accuracy logs will appear here.
          </div>
        ) : (
          <>
            {/* Mobile History Cards */}
            <div className="sm:hidden divide-y divide-slate-200 dark:divide-[#1C3442]">
              {modelTests.map((mt) => (
                <div key={mt.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-medium text-sm text-slate-950 dark:text-[#E8EDEB] truncate">
                      {mt.title}
                    </div>
                    <div className="text-[11px] font-mono-tabular text-slate-600 dark:text-[#B8C7CC] flex flex-wrap items-center gap-x-2">
                      <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">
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
                    onClick={() => void handleDeleteModelTest(mt.id)}
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 dark:text-[#8899A0] hover:text-rose-700 dark:hover:text-[#FB7185] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1C3442] text-xs text-slate-600 dark:text-[#8899A0] bg-slate-100/70 dark:bg-[#112733]">
                    <th className="py-2.5 px-6 font-semibold">Test Session</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Right / Wrong</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Net Score</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Time</th>
                    <th className="py-2.5 px-6 font-semibold text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#1C3442] text-sm">
                  {modelTests.map((mt) => (
                    <tr key={mt.id} className="hover:bg-slate-50 dark:hover:bg-[#112733]/70">
                      <td className="py-3 px-6">
                        <div className="font-medium text-slate-950 dark:text-[#E8EDEB]">{mt.title}</div>
                        <div className="text-xs text-slate-600 dark:text-[#8899A0]">
                          {mt.createdAt
                            ? mt.createdAt.toDate().toLocaleDateString()
                            : 'Just now'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-800 dark:text-[#B8C7CC]">
                        {mt.correctCount} / {mt.wrongCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-emerald-800 dark:text-[#00ED64]">
                        {mt.score} / {mt.totalQuestions}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-600 dark:text-[#8899A0]">
                        {formatTimer(mt.durationSeconds)}
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          type="button"
                          aria-label="Delete model test record"
                          onClick={() => void handleDeleteModelTest(mt.id)}
                          className="text-slate-600 dark:text-[#8899A0] hover:text-rose-700 dark:hover:text-[#FB7185] p-1 cursor-pointer"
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
    </div>
  );
}
