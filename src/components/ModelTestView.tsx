'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  FilePlus2,
  Flag,
  LayoutGrid,
  Lock,
  Maximize2,
  Minimize2,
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
import {
  BCS_PRELI_SAFE_CUTOFF_RATIO,
  EXAM_BLUEPRINTS,
  OFFICIAL_BCS_WEIGHTS,
  sampleQuestionsByWeights,
} from '@/src/lib/examBlueprints';
import { sampleArraySparse } from '@/src/lib/mcqAlgorithms';
import {
  appendMcqVerificationExplanation,
  applyMcqVerificationToBank,
  requestMcqAiVerification,
} from '@/src/lib/mcqAiVerification';
import { BANGLA_OPTION_LABELS, formatMcqAsStudyNote } from '@/src/lib/noteFormatters';
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import {
  hapticSelect,
  hapticSuccess,
  hapticToggle,
  hapticWarning,
} from '@/src/lib/haptics';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';
import { isRecentAffairsQuestion } from '@/src/lib/questionClassification';
import { scheduleScrollToElementStart } from '@/src/lib/scrollNavigation';
import { analyzeExamTimePerformance } from '@/src/lib/spacedRepetition';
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
  onDrillQuestions?: (questions: McqQuestion[], label: string) => void;
}

type ExamPhase = 'setup' | 'running' | 'summary';
type ReviewFilter = 'all' | 'wrong' | 'skipped' | 'flagged';

interface SavedExamSnapshot {
  questionIds: string[];
  answers: Record<string, number>;
  flaggedIds: Record<string, boolean>;
  timeSpentById: Record<string, number>;
  activeIdx: number;
  secondsLeft: number;
  elapsedSeconds: number;
  titleHint: string;
  savedAt: number;
}

const OPTION_LABELS = BANGLA_OPTION_LABELS;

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
  onDrillQuestions,
}: ModelTestViewProps) {
  const { user } = useAuth();
  const { focusMode, toggleFocusMode } = useTheme();
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [mode, setMode] = useState<ModelTestMode>(initialMode);
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [batchFilter, setBatchFilter] = useState<'all' | BcsBatchGroup>(initialBatchGroup);
  const [specificBatch, setSpecificBatch] = useState<string>(initialBatch);
  const [selectedBlueprintId, setSelectedBlueprintId] = useState<string>('bcs-official-200');
  const [preferUnseen, setPreferUnseen] = useState<boolean>(true);
  const [useWeightedDistribution, setUseWeightedDistribution] = useState<boolean>(true);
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

  const usingCustomLaunch = Boolean(launchQuestions && launchQuestions.length > 0);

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
  const [examTitleHint, setExamTitleHint] = useState<string>('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [timeSpentById, setTimeSpentById] = useState<Record<string, number>>({});
  const [savedSnapshot, setSavedSnapshot] = useState<SavedExamSnapshot | null>(null);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [examPage, setExamPage] = useState(0);
  const pendingExamPageScrollRef = useRef<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [submitToast, setSubmitToast] = useState<{
    reason: 'manual' | 'timeout';
    totalQuestions: number;
    answeredCount: number;
    skippedCount: number;
  } | null>(null);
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
  const [confirmDeleteTestId, setConfirmDeleteTestId] = useState<string | null>(null);

  const submitRef = useRef<(reason?: 'manual' | 'timeout') => Promise<void>>(async () => {});
  const timeoutTriggeredRef = useRef(false);
  const scoreboardRef = useRef<HTMLDivElement | null>(null);
  const EXAM_PAGE_SIZE = 25;

  const scrollToScoreboard = () => {
    setSubmitToast(null);
    window.setTimeout(() => {
      if (scoreboardRef.current) {
        scoreboardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        document
          .getElementById('exam-scoreboard')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  const snapshotStorageKey = user ? `bcs_active_exam_v1_${user.uid}` : null;
  const activeBlueprint = useMemo(
    () => EXAM_BLUEPRINTS.find((bp) => bp.id === selectedBlueprintId) ?? EXAM_BLUEPRINTS[0],
    [selectedBlueprintId]
  );

  // Restore unfinished exam snapshot from localStorage if available
  useEffect(() => {
    if (!snapshotStorageKey || typeof window === 'undefined' || phase !== 'setup') return;
    try {
      const raw = window.localStorage.getItem(snapshotStorageKey);
      if (!raw) {
        setSavedSnapshot(null);
        return;
      }
      const parsed = JSON.parse(raw) as SavedExamSnapshot;
      if (
        parsed &&
        Array.isArray(parsed.questionIds) &&
        parsed.questionIds.length > 0 &&
        typeof parsed.secondsLeft === 'number' &&
        parsed.secondsLeft > 0
      ) {
        setSavedSnapshot(parsed);
      } else {
        window.localStorage.removeItem(snapshotStorageKey);
        setSavedSnapshot(null);
      }
    } catch {
      setSavedSnapshot(null);
    }
  }, [snapshotStorageKey, phase]);

  const latestExamSnapshotRef = useRef<{
    questionIds: string[];
    answers: Record<string, number>;
    flaggedIds: Record<string, boolean>;
    timeSpentById: Record<string, number>;
    activeIdx: number;
    secondsLeft: number;
    elapsedSeconds: number;
    titleHint: string;
    phase: ExamPhase;
    key: string | null;
  } | null>(null);
  const lastSnapshotPersistMsRef = useRef<number>(0);

  const examQuestionIdList = useMemo(
    () => examQuestions.map((q) => q.id),
    [examQuestions]
  );

  latestExamSnapshotRef.current = {
    questionIds: examQuestionIdList,
    answers,
    flaggedIds,
    timeSpentById,
    activeIdx,
    secondsLeft,
    elapsedSeconds,
    titleHint: examTitleHint,
    phase,
    key: snapshotStorageKey,
  };

  // Persist immediately when exam structure, answers, flags, or active question change
  useEffect(() => {
    if (!snapshotStorageKey || typeof window === 'undefined' || phase !== 'running' || examQuestionIdList.length === 0) {
      return;
    }
    try {
      const snap = latestExamSnapshotRef.current;
      if (!snap) return;
      const payload: SavedExamSnapshot = {
        questionIds: snap.questionIds,
        answers: snap.answers,
        flaggedIds: snap.flaggedIds,
        timeSpentById: snap.timeSpentById,
        activeIdx: snap.activeIdx,
        secondsLeft: snap.secondsLeft,
        elapsedSeconds: snap.elapsedSeconds,
        titleHint: snap.titleHint,
        savedAt: Date.now(),
      };
      window.localStorage.setItem(snapshotStorageKey, JSON.stringify(payload));
      lastSnapshotPersistMsRef.current = Date.now();
    } catch {
      // Ignore storage quota errors
    }
  }, [snapshotStorageKey, phase, examQuestionIdList, answers, flaggedIds, activeIdx, examTitleHint]);

  // Throttle timer-only localStorage writes to once every 15s and flush on pagehide/unmount
  useEffect(() => {
    if (!snapshotStorageKey || typeof window === 'undefined' || phase !== 'running' || examQuestionIdList.length === 0) {
      return;
    }
    const now = Date.now();
    if (now - lastSnapshotPersistMsRef.current < 15_000) return;
    try {
      const snap = latestExamSnapshotRef.current;
      if (!snap) return;
      const payload: SavedExamSnapshot = {
        questionIds: snap.questionIds,
        answers: snap.answers,
        flaggedIds: snap.flaggedIds,
        timeSpentById: snap.timeSpentById,
        activeIdx: snap.activeIdx,
        secondsLeft: snap.secondsLeft,
        elapsedSeconds: snap.elapsedSeconds,
        titleHint: snap.titleHint,
        savedAt: now,
      };
      window.localStorage.setItem(snapshotStorageKey, JSON.stringify(payload));
      lastSnapshotPersistMsRef.current = now;
    } catch {
      // Ignore storage quota errors
    }
  }, [snapshotStorageKey, phase, examQuestionIdList.length, secondsLeft, elapsedSeconds]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const flushTimerSnapshot = () => {
      const snap = latestExamSnapshotRef.current;
      if (!snap || !snap.key || snap.phase !== 'running' || snap.questionIds.length === 0) return;
      try {
        const payload: SavedExamSnapshot = {
          questionIds: snap.questionIds,
          answers: snap.answers,
          flaggedIds: snap.flaggedIds,
          timeSpentById: snap.timeSpentById,
          activeIdx: snap.activeIdx,
          secondsLeft: snap.secondsLeft,
          elapsedSeconds: snap.elapsedSeconds,
          titleHint: snap.titleHint,
          savedAt: Date.now(),
        };
        window.localStorage.setItem(snap.key, JSON.stringify(payload));
      } catch {
        // Ignore storage quota errors
      }
    };
    window.addEventListener('pagehide', flushTimerSnapshot);
    return () => {
      window.removeEventListener('pagehide', flushTimerSnapshot);
      flushTimerSnapshot();
    };
  }, []);

  const uniqueBatches = useMemo(() => {
    const counts: Record<string, number> = {};
    for (let i = 0; i < allQuestions.length; i++) {
      const q = allQuestions[i];
      if (batchFilter === 'recent-affairs') {
        if (!isRecentAffairsQuestion(q)) continue;
      } else if (batchFilter === 'all') {
        if (isRecentAffairsQuestion(q)) continue;
      } else if (q.batchGroup !== batchFilter) {
        continue;
      }
      if (q.bcsBatch) counts[q.bcsBatch] = (counts[q.bcsBatch] ?? 0) + 1;
    }
    return Object.keys(counts)
      .map((batch) => ({
        batch,
        count: counts[batch],
        num: Number(batch.match(/\d+/)?.[0] ?? 0),
      }))
      .sort((a, b) => b.num - a.num || a.batch.localeCompare(b.batch))
      .map(({ batch, count }) => ({ batch, count }));
  }, [allQuestions, batchFilter]);

  const availablePool = useMemo(() => {
    if (usingCustomLaunch && launchQuestions) {
      return launchQuestions;
    }
    let base =
      batchFilter === 'recent-affairs'
        ? allQuestions.filter(isRecentAffairsQuestion)
        : batchFilter === 'all'
          ? mode === 'mistake_drill'
            ? allQuestions
            : allQuestions.filter((q) => !isRecentAffairsQuestion(q))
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

  const unattemptedIdSet = useMemo(() => {
    const ids = new Set<string>();
    for (const q of availablePool) {
      const prog = questionProgress[q.id];
      if (!prog || prog.attempts === 0) {
        ids.add(q.id);
      }
    }
    return ids;
  }, [availablePool, questionProgress]);

  const applyPreset = (qCount: number, mins: number) => {
    setQuestionCount(Math.min(qCount, Math.max(1, availablePool.length)));
    setDurationMinutes(mins);
  };

  const handleApplyBlueprint = (bpId: string) => {
    const bp = EXAM_BLUEPRINTS.find((item) => item.id === bpId);
    if (!bp) return;
    setSelectedBlueprintId(bp.id);
    setMode('full_mock');
    setUseWeightedDistribution(true);
    setBatchFilter(bp.recommendedStream);
    setSpecificBatch('all');
    setQuestionCount(bp.questionCount);
    setDurationMinutes(bp.durationMinutes);
    emitModelTestUrlSync({
      mode: 'full_mock',
      subject: 'all',
      batchGroup: bp.recommendedStream,
      batch: 'all',
    });
  };

  const clearSavedSnapshot = () => {
    if (snapshotStorageKey && typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(snapshotStorageKey);
      } catch {
        // Ignore storage errors
      }
    }
    setSavedSnapshot(null);
  };

  const handleResumeSavedExam = () => {
    if (!savedSnapshot) return;
    const byId = new Map(allQuestions.map((q) => [q.id, q]));
    const restored = savedSnapshot.questionIds
      .map((id) => byId.get(id))
      .filter((q): q is McqQuestion => Boolean(q));
    if (restored.length === 0) {
      clearSavedSnapshot();
      setActionNotice({
        kind: 'error',
        text: 'Saved exam questions are still loading or no longer available.',
      });
      return;
    }
    const resumedIdx = Math.max(0, Math.min(savedSnapshot.activeIdx ?? 0, restored.length - 1));
    setExamQuestions(restored);
    setExamTitleHint(savedSnapshot.titleHint || `Resumed Mock (${restored.length} Qs)`);
    setAnswers(savedSnapshot.answers ?? {});
    setFlaggedIds(savedSnapshot.flaggedIds ?? {});
    setTimeSpentById(savedSnapshot.timeSpentById ?? {});
    setActiveIdx(resumedIdx);
    setExamPage(Math.floor(resumedIdx / EXAM_PAGE_SIZE));
    setSecondsLeft(Math.max(10, savedSnapshot.secondsLeft));
    setElapsedSeconds(Math.max(0, savedSnapshot.elapsedSeconds ?? 0));
    setSavedNoteIds({});
    setReviewFilter('all');
    setSubmitConfirmOpen(false);
    setSubmitToast(null);
    timeoutTriggeredRef.current = false;
    setPhase('running');
  };

  const startExamWithQuestions = (questions: McqQuestion[], mins: number, titleHint: string) => {
    if (questions.length === 0) return;
    setExamQuestions(questions);
    setExamTitleHint(titleHint);
    setAnswers({});
    setFlaggedIds({});
    setTimeSpentById({});
    setSavedNoteIds({});
    setReviewFilter('all');
    setSubmitConfirmOpen(false);
    setSubmitToast(null);
    timeoutTriggeredRef.current = false;
    setActiveIdx(0);
    setExamPage(0);
    const totalSecs = Math.max(60, mins * 60);
    setSecondsLeft(totalSecs);
    setElapsedSeconds(0);
    setPhase('running');
  };

  const handleStartTest = () => {
    if (availablePool.length === 0) return;
    const count = Math.min(questionCount, availablePool.length);
    const unseenArg = preferUnseen && mode !== 'mistake_drill' ? unattemptedIdSet : undefined;

    let picked: McqQuestion[];
    let titleHint = '';

    if (usingCustomLaunch) {
      picked = sampleArraySparse(availablePool, count);
      titleHint = `${launchLabel ?? 'Filtered Bank'} Test (${picked.length} Qs)`;
    } else if (mode === 'full_mock' && useWeightedDistribution && specificBatch === 'all') {
      const weights = activeBlueprint?.weights ?? OFFICIAL_BCS_WEIGHTS;
      picked = sampleQuestionsByWeights(availablePool, count, weights, unseenArg);
      titleHint = `${activeBlueprint?.title ?? 'BCS Weighted Mock'} (${picked.length} Qs)`;
    } else {
      if (unseenArg && unseenArg.size > 0) {
        const unseen: McqQuestion[] = [];
        const seen: McqQuestion[] = [];
        for (let i = 0; i < availablePool.length; i++) {
          const q = availablePool[i];
          if (unseenArg.has(q.id)) unseen.push(q);
          else seen.push(q);
        }
        if (unseen.length >= count) {
          picked = sampleArraySparse(unseen, count);
        } else {
          picked = sampleArraySparse(unseen, unseen.length).concat(
            sampleArraySparse(seen, count - unseen.length)
          );
        }
      } else {
        picked = sampleArraySparse(availablePool, count);
      }
      titleHint =
        mode === 'mistake_drill'
          ? `Mistake & Saved Drill (${picked.length} Qs)`
          : mode === 'subject_test'
            ? `${SUBJECT_MAP[subjectFilter as SubjectId]?.nameEn ?? 'Subject'} Test`
            : specificBatch !== 'all'
              ? `${specificBatch} (${picked.length} Qs)`
              : `Mixed Mock (${picked.length} Qs)`;
    }

    startExamWithQuestions(picked, durationMinutes, titleHint);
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

  const handleSubmitExam = async (reason: 'manual' | 'timeout' = 'manual') => {
    if (!user || submitting || phase !== 'running') return;
    setSubmitting(true);
    setActionNotice(null);
    try {
      const { answeredCount, correctCount, wrongCount, score } = computeScore();
      const totalQuestions = examQuestions.length;
      const skippedCount = Math.max(0, totalQuestions - answeredCount);
      const title =
        examTitleHint ||
        (usingCustomLaunch
          ? `${launchLabel ?? 'Filtered Bank'} Test (${totalQuestions} Qs)`
          : mode === 'full_mock'
          ? `Mixed BCS Mock (${totalQuestions} Qs)`
          : mode === 'mistake_drill'
          ? `Mistake & Saved Drill (${totalQuestions} Qs)`
          : `${SUBJECT_MAP[subjectFilter as SubjectId]?.nameEn ?? 'Subject'} Test`);

      await saveModelTestResult(user.uid, {
        title,
        mode,
        subjectFilter: mode === 'subject_test' ? subjectFilter : 'all',
        totalQuestions,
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

      setSubmitConfirmOpen(false);
      clearSavedSnapshot();
      setSubmitToast({
        reason,
        totalQuestions,
        answeredCount,
        skippedCount,
      });
      hapticSuccess();
      setPhase('summary');
    } catch (err) {
      hapticWarning();
      setSubmitToast(null);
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

  const activeQuestionIdRef = useRef<string | null>(null);
  activeQuestionIdRef.current = phase === 'running' ? (examQuestions[activeIdx]?.id ?? null) : null;

  useEffect(() => {
    if (phase !== 'running') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      const qId = activeQuestionIdRef.current;
      if (qId) {
        setTimeSpentById((prev) => ({ ...prev, [qId]: (prev[qId] ?? 0) + 1 }));
      }
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (
      phase === 'running' &&
      secondsLeft === 0 &&
      examQuestions.length > 0 &&
      !timeoutTriggeredRef.current
    ) {
      timeoutTriggeredRef.current = true;
      setSubmitConfirmOpen(false);
      void submitRef.current('timeout');
    }
  }, [phase, secondsLeft, examQuestions.length]);

  useEffect(() => {
    if (!submitToast) return;
    const timer = window.setTimeout(() => setSubmitToast(null), 10000);
    return () => window.clearTimeout(timer);
  }, [submitToast]);

  useEffect(() => {
    if (!submitConfirmOpen) return;
    const onEscape = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !submitting) {
        setSubmitConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [submitConfirmOpen, submitting]);

  useEffect(() => {
    if (!actionNotice || actionNotice.kind === 'error') return;
    const timer = window.setTimeout(() => setActionNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionNotice]);

  const jumpToExamQuestion = (idx: number) => {
    const clamped = Math.max(0, Math.min(examQuestions.length - 1, idx));
    const targetPage = Math.floor(clamped / EXAM_PAGE_SIZE);
    setActiveIdx(clamped);
    setExamPage((prev) => (prev === targetPage ? prev : targetPage));
    window.setTimeout(() => {
      document
        .getElementById(`exam-q-${clamped}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 45);
  };

  useEffect(() => {
    if (phase !== 'running') {
      pendingExamPageScrollRef.current = null;
      return;
    }
    const targetIdx = pendingExamPageScrollRef.current;
    if (targetIdx === null) return;
    pendingExamPageScrollRef.current = null;
    return scheduleScrollToElementStart(
      () =>
        document.getElementById(`exam-q-${targetIdx}`) ??
        document.getElementById('exam-stage-top')
    );
  }, [examPage, phase]);

  const goToExamPage = (nextPage: number) => {
    const totalPages = Math.max(1, Math.ceil(examQuestions.length / EXAM_PAGE_SIZE));
    const clamped = Math.max(0, Math.min(totalPages - 1, nextPage));
    const firstQuestionIdx = clamped * EXAM_PAGE_SIZE;
    setActiveIdx(firstQuestionIdx);
    if (clamped === examPage) {
      scheduleScrollToElementStart(
        () =>
          document.getElementById(`exam-q-${firstQuestionIdx}`) ??
          document.getElementById('exam-stage-top')
      );
      return;
    }
    pendingExamPageScrollRef.current = firstQuestionIdx;
    setExamPage(clamped);
  };

  useEffect(() => {
    if (phase !== 'running' || submitConfirmOpen || examQuestions.length === 0) return;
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
          setAnswers((prev) => {
            if (prev[currentQ.id] !== undefined) return prev;
            return { ...prev, [currentQ.id]: idx };
          });
        }
      } else if (e.key === 'ArrowRight') {
        const nextIdx = Math.min(examQuestions.length - 1, activeIdx + 1);
        const targetPage = Math.floor(nextIdx / EXAM_PAGE_SIZE);
        setActiveIdx(nextIdx);
        setExamPage((prev) => (prev === targetPage ? prev : targetPage));
        window.setTimeout(() => {
          document
            .getElementById(`exam-q-${nextIdx}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 40);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx = Math.max(0, activeIdx - 1);
        const targetPage = Math.floor(prevIdx / EXAM_PAGE_SIZE);
        setActiveIdx(prevIdx);
        setExamPage((prev) => (prev === targetPage ? prev : targetPage));
        window.setTimeout(() => {
          document
            .getElementById(`exam-q-${prevIdx}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 40);
      } else if (e.key === 'f' || e.key === 'F') {
        setFlaggedIds((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, submitConfirmOpen, examQuestions, activeIdx]);

  const handleSaveQuestionNote = async (q: McqQuestion) => {
    if (!user || savedNoteIds[q.id] || savingNoteId === q.id) return;
    setSavingNoteId(q.id);
    try {
      const formatted = formatMcqAsStudyNote(q, q.source);
      await saveStudyNote(user.uid, {
        ...formatted,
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
      setConfirmDeleteTestId(null);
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
      const data = await requestMcqAiVerification({ user, question: q, mode });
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
      await applyMcqVerificationToBank(user.uid, q, verdict, { fallbackBatchGroup: 'custom' });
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
      await appendMcqVerificationExplanation(user.uid, q, verdict, { fallbackBatchGroup: 'custom' });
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

  const submitToastOverlay = submitToast ? (
    <div
      role="status"
      aria-live="assertive"
      className="no-print fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4"
    >
      <div
        className={`pointer-events-auto w-full max-w-sm rounded-2xl bg-[var(--bg-surface)] border-2 shadow-[var(--shadow-elevated)] px-5 py-4 space-y-3.5 ${
          submitToast.reason === 'timeout'
            ? 'border-amber-500/80 dark:border-amber-400'
            : 'border-[var(--accent-primary)]'
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              submitToast.reason === 'timeout'
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400'
                : 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
            }`}
          >
            {submitToast.reason === 'timeout' ? (
              <Clock className="w-5 h-5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-bold text-[var(--ink-primary)]">
              {submitToast.reason === 'timeout'
                ? 'Time’s up! Model test auto-submitted'
                : 'Model test submitted'}
            </h4>
            <p className="text-xs font-mono-tabular text-[var(--ink-secondary)] mt-1">
              Total: {submitToast.totalQuestions} · Answered: {submitToast.answeredCount} · Skipped:{' '}
              {submitToast.skippedCount}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSubmitToast(null)}
            aria-label="Dismiss submit toast"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => setSubmitToast(null)}
            className="px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] rounded-lg cursor-pointer transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={scrollToScoreboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg cursor-pointer transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Show Scoreboard</span>
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (phase === 'running' && examQuestions.length > 0) {
    const answeredTotal = Object.keys(answers).length;
    const skippedTotal = Math.max(0, examQuestions.length - answeredTotal);
    const flaggedTotal = Object.values(flaggedIds).filter(Boolean).length;
    const completionPct = Math.round((answeredTotal / examQuestions.length) * 100);
    const totalExamPages = Math.max(1, Math.ceil(examQuestions.length / EXAM_PAGE_SIZE));
    const safeExamPage = Math.min(examPage, totalExamPages - 1);
    const pageStartIdx = safeExamPage * EXAM_PAGE_SIZE;
    const pageItems = examQuestions.slice(pageStartIdx, pageStartIdx + EXAM_PAGE_SIZE);
    const pageEndIdx = pageStartIdx + pageItems.length;

    const renderExamPagination = (position: 'top' | 'bottom') => {
      if (totalExamPages <= 1) return null;
      return (
        <div
          className={`flex flex-wrap items-center justify-between gap-2.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl px-3.5 py-2.5 sm:px-5 ${
            position === 'top' ? '' : 'mt-1'
          }`}
        >
          <span className="text-xs font-mono-tabular text-[var(--ink-secondary)]">
            Questions {pageStartIdx + 1}–{pageEndIdx} of {examQuestions.length}
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={safeExamPage === 0}
              onClick={() => goToExamPage(safeExamPage - 1)}
              className="min-h-[38px] sm:min-h-[34px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Prev</span>
            </button>

            {totalExamPages <= 10 ? (
              <div className="hidden sm:flex items-center gap-1">
                {Array.from({ length: totalExamPages }, (_, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    onClick={() => goToExamPage(pIdx)}
                    aria-current={pIdx === safeExamPage ? 'page' : undefined}
                    className={`min-w-[32px] h-[34px] px-2 text-xs font-mono-tabular font-semibold rounded-lg border transition-colors cursor-pointer ${
                      pIdx === safeExamPage
                        ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                        : 'bg-[var(--bg-surface-elevated)] border-[var(--border-strong)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {pIdx + 1}
                  </button>
                ))}
              </div>
            ) : (
              <select
                value={safeExamPage}
                onChange={(e) => goToExamPage(Number(e.target.value))}
                aria-label="Jump to exam page"
                className="min-h-[38px] sm:min-h-[34px] px-2.5 py-1 text-xs font-mono-tabular bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 cursor-pointer"
              >
                {Array.from({ length: totalExamPages }, (_, pIdx) => (
                  <option key={pIdx} value={pIdx}>
                    Page {pIdx + 1} / {totalExamPages}
                  </option>
                ))}
              </select>
            )}

            <span className="sm:hidden text-xs font-mono-tabular text-[var(--ink-secondary)] px-1">
              {safeExamPage + 1} / {totalExamPages}
            </span>

            <button
              type="button"
              disabled={safeExamPage >= totalExamPages - 1}
              onClick={() => goToExamPage(safeExamPage + 1)}
              className="min-h-[38px] sm:min-h-[34px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      );
    };

    return (
      <div className="space-y-4 sm:space-y-5">
        {/* Live Exam Header */}
        <div className="sticky top-0 z-20 bg-[var(--bg-surface)]/95 backdrop-blur-md border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] px-3.5 py-2.5 sm:px-6 sm:py-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
            <div className="min-w-0">
              <div className="hidden sm:block text-xs text-[var(--ink-muted)] font-medium">
                BCS Negative Marking: +1.00 right · -0.50 wrong · Chosen answers lock immediately
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[var(--ink-primary)] leading-tight truncate">
                {totalExamPages > 1
                  ? `Questions ${pageStartIdx + 1}–${pageEndIdx}`
                  : `Exam Paper (${examQuestions.length} Qs)`}{' '}
                <span className="text-[var(--ink-muted)] font-normal">
                  / {examQuestions.length}
                </span>
              </h2>
              <div className="sm:hidden text-[11px] font-mono-tabular text-[var(--ink-secondary)]">
                +1 / -0.50 · {answeredTotal} locked
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleFocusMode}
                aria-pressed={focusMode}
                title={focusMode ? 'Exit Zen Focus' : 'Zen Focus Exam Mode'}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  focusMode
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                    : 'bg-[var(--bg-surface-elevated)] border-[var(--border-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {focusMode ? (
                  <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{focusMode ? 'Exit Focus' : 'Zen'}</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileOmrOpen((prev) => !prev)}
                aria-label="Toggle OMR Question Palette"
                aria-expanded={mobileOmrOpen}
                className={`lg:hidden inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-lg border text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                  mobileOmrOpen
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-surface-elevated)] border-[var(--border-strong)] text-[var(--ink-primary)]'
                }`}
              >
                {mobileOmrOpen ? <X className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
                <span>OMR</span>
              </button>

              <div
                className={`inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg border font-mono-tabular text-xs sm:text-sm font-semibold ${
                  secondsLeft < 60
                    ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-500/15 dark:border-rose-500/40 dark:text-rose-100'
                    : secondsLeft < 300
                    ? 'bg-amber-50/90 border-amber-400 text-amber-950 dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-100'
                    : 'bg-[var(--bg-surface-soft)] border-[var(--border-strong)] text-[var(--ink-primary)]'
                }`}
              >
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={() => setSubmitConfirmOpen(true)}
                className="min-h-[40px] px-3 sm:px-4 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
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
          <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {actionNotice && (
          <div
            role={actionNotice.kind === 'error' ? 'alert' : 'status'}
            className={`px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
              actionNotice.kind === 'error'
                ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-500/15 dark:border-rose-500/40 dark:text-rose-100'
                : 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--ink-primary)]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {actionNotice.kind === 'error' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700 dark:text-rose-300" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--accent-ink)]" />
              )}
              <span>{actionNotice.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-[var(--bg-surface-soft)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Mobile Quick OMR Drawer */}
        {mobileOmrOpen && (
          <div className="lg:hidden bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-[var(--ink-primary)]">
                Jump to Question (OMR Palette)
              </h4>
              <span className="text-[11px] font-mono-tabular text-[var(--ink-secondary)]">
                {answeredTotal} locked · {flaggedTotal} flagged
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
                      jumpToExamQuestion(idx);
                      setMobileOmrOpen(false);
                    }}
                    className={`h-10 text-xs font-mono-tabular font-semibold rounded-xl border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)] dark:border-[var(--accent-primary)] dark:bg-[var(--accent-primary)] dark:text-[var(--accent-on-primary)]'
                        : isQFlagged
                        ? 'border-amber-400 bg-amber-50/90 text-amber-950 dark:border-amber-500/50 dark:bg-amber-500/15 dark:text-amber-100'
                        : isAnswered
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Continuous Paginated Question Stage */}
          <div className="lg:col-span-8 space-y-4">
            <div id="exam-stage-top" className="scroll-mt-28" />
            {renderExamPagination('top')}

            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] divide-y divide-[var(--border-hairline)] overflow-hidden">
              {pageItems.map((q, localIdx) => {
                const globalIdx = pageStartIdx + localIdx;
                const chosenIdx = answers[q.id];
                const hasAnswered = chosenIdx !== undefined;
                const isQFlagged = Boolean(flaggedIds[q.id]);

                return (
                  <article
                    key={q.id}
                    id={`exam-q-${globalIdx}`}
                    onFocus={() => setActiveIdx(globalIdx)}
                    className="scroll-mt-32 p-4 sm:p-6 space-y-4 bg-[var(--bg-surface)] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-xs text-[var(--ink-secondary)] font-medium flex flex-wrap items-center gap-y-1">
                        <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                          #{String(globalIdx + 1).padStart(2, '0')}
                        </span>
                        <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                        <span className="text-[var(--accent-ink)] font-semibold">
                          {SUBJECT_MAP[q.subjectId]?.nameBn}
                        </span>
                        {q.bcsBatch && (
                          <>
                            <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                            <span className="text-[var(--ink-primary)]">{q.bcsBatch}</span>
                          </>
                        )}
                        <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                        <span>{q.source}</span>
                        {hasAnswered && (
                          <>
                            <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-ink)]">
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              <span>Locked</span>
                            </span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        data-haptic="custom"
                        aria-pressed={isQFlagged}
                        onClick={() => {
                          hapticToggle();
                          setActiveIdx(globalIdx);
                          setFlaggedIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isQFlagged
                            ? 'bg-amber-50/90 border-amber-400 text-amber-950 font-semibold dark:bg-amber-500/15 dark:border-amber-500/50 dark:text-amber-100'
                            : 'bg-[var(--bg-surface-elevated)] border-[var(--border-strong)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>{isQFlagged ? 'Flagged' : 'Flag'}</span>
                      </button>
                    </div>

                    <h3 className="reading-question reading-measure font-semibold text-[var(--ink-primary)]">
                      <ShonarBanglaText text={q.question} />
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3 reading-measure">
                      {q.options.map((opt, idx) => {
                        const selected = chosenIdx === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            data-haptic="custom"
                            disabled={hasAnswered}
                            onClick={() => {
                              setActiveIdx(globalIdx);
                              if (answers[q.id] === undefined) {
                                hapticSelect();
                              }
                              setAnswers((prev) => {
                                if (prev[q.id] !== undefined) return prev;
                                return { ...prev, [q.id]: idx };
                              });
                            }}
                            className={`group/opt min-h-[54px] w-full px-3.5 py-2.5 sm:px-4 sm:py-3 text-left border rounded-xl transition-all flex items-center justify-between gap-3 ${
                              selected
                                ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--ink-primary)] font-semibold shadow-2xs cursor-default'
                                : hasAnswered
                                ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-muted)] cursor-default'
                                : 'bg-[var(--bg-surface-elevated)] border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]/45 hover:shadow-xs active:scale-[0.99] cursor-pointer'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                              <span
                                className={`font-baloo-da w-7 h-7 rounded-lg border text-[14px] font-semibold inline-flex items-center justify-center shrink-0 transition-colors ${
                                  selected
                                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                                    : hasAnswered
                                    ? 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-muted)]'
                                    : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] group-hover/opt:border-[var(--accent-border)] group-hover/opt:bg-[var(--accent-soft)] group-hover/opt:text-[var(--accent-ink)]'
                                }`}
                              >
                                {OPTION_LABELS[idx]}
                              </span>
                              <span className="reading-option">
                                <ShonarBanglaText text={opt} />
                              </span>
                            </div>
                            {selected && (
                              <Lock
                                className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0"
                                aria-label="Answer locked"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>

            {renderExamPagination('bottom')}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                {answeredTotal} / {examQuestions.length} locked · {examQuestions.length - answeredTotal} remaining
              </span>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setSubmitConfirmOpen(true)}
                className="min-h-[44px] px-5 py-2.5 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                {submitting ? 'Submitting...' : `Submit Exam (${answeredTotal}/${examQuestions.length})`}
              </button>
            </div>
          </div>

          {/* Question Navigator Grid */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] p-4 sm:p-6 self-start">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h4 className="text-xs font-semibold text-[var(--ink-primary)]">
                OMR Question Palette
              </h4>
              <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                Q{activeIdx + 1}/{examQuestions.length}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2 max-h-[380px] overflow-y-auto pr-1">
              {examQuestions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isQFlagged = Boolean(flaggedIds[q.id]);
                const isCurrent = idx === activeIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => jumpToExamQuestion(idx)}
                    className={`h-9 text-xs font-mono-tabular font-semibold rounded-lg border transition-all cursor-pointer ${
                      isCurrent
                        ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)] shadow-2xs ring-2 ring-[var(--accent-border)]/50 dark:border-[var(--accent-primary)] dark:bg-[var(--accent-primary)] dark:text-[var(--accent-on-primary)]'
                        : isQFlagged
                        ? 'border-amber-400 bg-amber-50/90 text-amber-950 dark:border-amber-500/50 dark:bg-amber-500/15 dark:text-amber-100'
                        : isAnswered
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] grid grid-cols-3 gap-2 text-[11px] text-[var(--ink-secondary)] font-mono-tabular">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-xs bg-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                Locked: {answeredTotal}
              </span>
              <span className="inline-flex items-center justify-center gap-1.5 text-amber-700 dark:text-amber-400">
                <span className="w-2 h-2 rounded-xs bg-amber-500 shrink-0" aria-hidden="true" />
                Flagged: {flaggedTotal}
              </span>
              <span className="inline-flex items-center justify-end gap-1.5">
                <span className="w-2 h-2 rounded-xs border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] shrink-0" aria-hidden="true" />
                Open: {skippedTotal}
              </span>
            </div>
          </div>
        </div>

        {/* Submit Confirmation Modal */}
        {submitConfirmOpen && (
          <div
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 dark:bg-black/75 backdrop-blur-[2px]"
            onClick={() => !submitting && setSubmitConfirmOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="model-test-submit-confirm-title"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-elevated)] p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      skippedTotal > 0
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400'
                        : 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                    }`}
                  >
                    {skippedTotal > 0 ? (
                      <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <h3
                      id="model-test-submit-confirm-title"
                      className="text-base font-bold text-[var(--ink-primary)]"
                    >
                      Do you want to submit?
                    </h3>
                    <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                      {skippedTotal > 0
                        ? `You still have ${skippedTotal} skipped question${skippedTotal === 1 ? '' : 's'}. Review your summary before submitting.`
                        : 'All questions are answered. Ready to finalize your model test score.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setSubmitConfirmOpen(false)}
                  aria-label="Close submit confirmation"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer shrink-0 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]">
                <div className="text-center">
                  <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                    Total Questions
                  </div>
                  <div className="mt-0.5 text-lg font-bold font-mono-tabular text-[var(--ink-primary)]">
                    {examQuestions.length}
                  </div>
                </div>
                <div className="text-center border-x border-[var(--border-hairline)]">
                  <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                    Answered
                  </div>
                  <div className="mt-0.5 text-lg font-bold font-mono-tabular text-[var(--accent-ink)]">
                    {answeredTotal}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                    Skipped
                  </div>
                  <div
                    className={`mt-0.5 text-lg font-bold font-mono-tabular ${
                      skippedTotal > 0
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {skippedTotal}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setSubmitConfirmOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] rounded-lg cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  data-haptic="custom"
                  disabled={submitting}
                  onClick={() => void handleSubmitExam('manual')}
                  className="px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg disabled:opacity-60 cursor-pointer transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Yes, Submit'}
                </button>
              </div>
            </div>
          </div>
        )}

        {submitToastOverlay}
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

    const wrongOrSkippedQuestions = examQuestions.filter((q) => {
      const chosen = answers[q.id];
      return chosen === undefined || chosen !== q.correctIndex;
    });
    const wrongOnlyQuestions = examQuestions.filter((q) => {
      const chosen = answers[q.id];
      return chosen !== undefined && chosen !== q.correctIndex;
    });
    const cutOffTarget = Number(
      (examQuestions.length * (activeBlueprint?.cutOffRatio ?? BCS_PRELI_SAFE_CUTOFF_RATIO)).toFixed(1)
    );
    const inPassZone = score >= cutOffTarget;
    const avgPaceSec =
      examQuestions.length > 0 ? Math.round(elapsedSeconds / examQuestions.length) : 0;
    const timeDiagnostics = analyzeExamTimePerformance(examQuestions, answers, timeSpentById);
    const pacingTrapQuestions = [
      ...timeDiagnostics.rushedErrors,
      ...timeDiagnostics.timeSinkErrors,
    ];

    return (
      <div className="space-y-6">
        {actionNotice && (
          <div
            role={actionNotice.kind === 'error' ? 'alert' : 'status'}
            className={`px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
              actionNotice.kind === 'error'
                ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-500/15 dark:border-rose-500/40 dark:text-rose-100'
                : 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--ink-primary)]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {actionNotice.kind === 'error' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700 dark:text-rose-300" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--accent-ink)]" />
              )}
              <span>{actionNotice.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-[var(--bg-surface-soft)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div
          id="exam-scoreboard"
          ref={scoreboardRef}
          className="scroll-mt-24 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] p-6 sm:p-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
            <div>
              <p className="text-xs text-[var(--accent-ink)] font-semibold font-mono-tabular">
                {examTitleHint || 'Model Test Submitted'} · Time {formatTimer(elapsedSeconds)} · {avgPaceSec}s/Q
              </p>
              <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)] mt-1">
                Exam Scorecard &amp; Subject Breakdown
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
              {wrongOrSkippedQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const mins = Math.max(5, Math.ceil(wrongOrSkippedQuestions.length * 0.75));
                    startExamWithQuestions(
                      wrongOrSkippedQuestions,
                      mins,
                      `Retake Wrong & Skipped (${wrongOrSkippedQuestions.length} Qs)`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-950 dark:text-amber-100 bg-amber-50/90 dark:bg-amber-500/15 border border-amber-400 dark:border-amber-500/40 hover:bg-amber-100 dark:hover:bg-amber-500/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake {wrongOrSkippedQuestions.length} Weak Qs</span>
                </button>
              )}
              {onDrillQuestions && wrongOnlyQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onDrillQuestions(
                      wrongOnlyQuestions,
                      `Mock Wrong Answers (${wrongOnlyQuestions.length} Qs)`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                  <span>Drill Mistakes</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Model Test</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-6">
            <div className="col-span-2 sm:col-span-1 rounded-xl border bcs-card-emerald p-3.5">
              <div className="text-xs text-[var(--ink-secondary)] font-medium">Net BCS Score</div>
              <div className="font-mono-tabular text-2xl font-bold text-[var(--accent-ink)] mt-1">
                {score} <span className="text-sm font-medium text-[var(--ink-muted)]">/ {examQuestions.length}</span>
              </div>
              <div
                className={`text-[11px] font-mono-tabular font-semibold mt-1 ${
                  inPassZone
                    ? 'text-[var(--success-ink)]'
                    : 'text-[var(--warning-ink)]'
                }`}
              >
                {inPassZone
                  ? `Safe zone (>= ${cutOffTarget})`
                  : `${Number((cutOffTarget - score).toFixed(1))} below ${cutOffTarget} target`}
              </div>
            </div>
            <div className="rounded-xl border bcs-card-sky p-3.5">
              <div className="text-xs text-[var(--ink-secondary)] font-medium">Correct (+1)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-[var(--success-ink)] mt-1">
                {correctCount}
              </div>
              <div className="text-[11px] text-[var(--ink-muted)] mt-1">Verified hits</div>
            </div>
            <div className="rounded-xl border bcs-card-rose p-3.5">
              <div className="text-xs text-[var(--ink-secondary)] font-medium">Penalty (-0.50)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-[var(--danger-ink)] mt-1">
                -{penalty}
              </div>
              <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] mt-1">
                {wrongCount} wrong
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]/70 p-3.5">
              <div className="text-xs text-[var(--ink-secondary)] font-medium">Skipped (0)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-[var(--ink-primary)] mt-1">
                {skippedCount}
              </div>
              <div className="text-[11px] text-[var(--ink-muted)] mt-1">No negative loss</div>
            </div>
            <div className="rounded-xl border bcs-card-violet p-3.5">
              <div className="text-xs text-[var(--ink-secondary)] font-medium">Accuracy</div>
              <div className="font-mono-tabular text-2xl font-semibold text-[var(--ink-primary)] mt-1">
                {accuracy}%
              </div>
              <div className="text-[11px] text-[var(--ink-muted)] mt-1">On attempted Qs</div>
            </div>
          </div>

          {wrongCount > 0 && (
            <div className="mt-5 pt-4 border-t border-[var(--border-hairline)] text-xs text-[var(--ink-secondary)] font-mono-tabular flex flex-wrap items-center justify-between gap-2">
              <span>
                Negative-mark insight: Guessing {wrongCount} wrong option(s) deducted{' '}
                <span className="font-semibold text-[var(--danger-ink)]">-{penalty}</span> marks.
                Skipping uncertain Qs would have preserved{' '}
                <span className="font-semibold text-[var(--accent-ink)]">{correctCount}</span> net.
              </span>
            </div>
          )}

          {timeDiagnostics.trackedCount > 0 && (
            <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono-tabular text-[var(--ink-secondary)]">
                <span>
                  Avg Correct:{' '}
                  <strong className="text-[var(--success-ink)]">
                    {timeDiagnostics.avgCorrectSec !== null ? `${timeDiagnostics.avgCorrectSec}s` : '—'}
                  </strong>
                </span>
                <span>
                  Avg Wrong:{' '}
                  <strong className="text-[var(--danger-ink)]">
                    {timeDiagnostics.avgWrongSec !== null ? `${timeDiagnostics.avgWrongSec}s` : '—'}
                  </strong>
                </span>
                <span>
                  Rushed (&le;10s wrong):{' '}
                  <strong
                    className={
                      timeDiagnostics.rushedErrors.length > 0
                        ? 'text-[var(--warning-ink)]'
                        : 'text-[var(--ink-primary)]'
                    }
                  >
                    {timeDiagnostics.rushedErrors.length}
                  </strong>
                </span>
                <span>
                  Time-Sink (&ge;60s wrong):{' '}
                  <strong
                    className={
                      timeDiagnostics.timeSinkErrors.length > 0
                        ? 'text-[var(--danger-ink)]'
                        : 'text-[var(--ink-primary)]'
                    }
                  >
                    {timeDiagnostics.timeSinkErrors.length}
                  </strong>
                </span>
              </div>
              {onDrillQuestions && pacingTrapQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onDrillQuestions(
                      pacingTrapQuestions,
                      `Pacing Error Drill (${pacingTrapQuestions.length} Qs)`
                    )
                  }
                  className="self-start sm:self-auto text-xs font-semibold text-[var(--accent-ink)] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Drill {pacingTrapQuestions.length} Pacing Errors &rarr;
                </button>
              )}
            </div>
          )}
        </div>

        {/* Subject-Wise Breakdown Table */}
        {subjectStats.length > 1 && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[var(--border-hairline)]">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Subject-Wise Score Breakdown
              </h3>
            </div>
            <div className="sm:hidden divide-y divide-[var(--border-hairline)]">
              {subjectStats.map((row) => (
                <div key={row.sub.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-[var(--ink-primary)] truncate">
                      {row.sub.nameBn}
                    </div>
                    <div className="text-xs font-mono-tabular text-[var(--ink-secondary)] mt-0.5">
                      +{row.right} · -{row.wrong} · {row.skipped} skip
                    </div>
                  </div>
                  <div className="font-mono-tabular text-sm font-semibold text-[var(--accent-ink)] shrink-0">
                    {row.net} / {row.total}
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-xs text-[var(--ink-muted)] bg-[var(--bg-surface-soft)]">
                    <th className="py-2.5 px-6 font-semibold">Subject</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Right</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Wrong</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Skipped</th>
                    <th className="py-2.5 px-6 font-semibold text-right">Net Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
                  {subjectStats.map((row) => (
                    <tr key={row.sub.id} className="even:bg-[var(--bg-surface-soft)]/45">
                      <td className="py-3 px-6 font-medium text-[var(--ink-primary)]">{row.sub.nameBn}</td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-[var(--accent-ink)]">
                        {row.right}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-rose-700 dark:text-rose-400">
                        {row.wrong}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-[var(--ink-muted)]">
                        {row.skipped}
                      </td>
                      <td className="py-3 px-6 text-right font-mono-tabular font-semibold text-[var(--ink-primary)]">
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
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] overflow-hidden">
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[var(--bg-surface-soft)] border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center justify-between sm:justify-start gap-3">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">Solution Review</h3>
              <button
                type="button"
                onClick={scrollToScoreboard}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[var(--accent-ink)] bg-[var(--bg-surface-elevated)] border border-[var(--accent-border)] hover:bg-[var(--accent-soft)] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Show Scoreboard</span>
              </button>
            </div>
            <div
              role="tablist"
              aria-label="Filter model test solutions"
              className="bcs-slide-bar w-full sm:w-auto gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg"
            >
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
                  role="tab"
                  aria-selected={reviewFilter === tab.id}
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    reviewFilter === tab.id
                      ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                      : 'text-[var(--ink-secondary)] font-medium hover:text-[var(--ink-primary)] border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {reviewedItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
              No questions in this review category.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {reviewedItems.map(({ q, idx }) => {
                const chosen = answers[q.id];
                const isCorrect = chosen === q.correctIndex;
                const isSkipped = chosen === undefined;
                const isSavingNote = savingNoteId === q.id;
                const isNoted = Boolean(savedNoteIds[q.id]);
                const showExplanation = !hiddenExplanationIds[q.id];
                return (
                  <div key={q.id} className="group/mcq p-4 sm:p-6 flex flex-col gap-3 bg-[var(--bg-surface)]">
                    <div className="contents sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                      <div className="order-1 sm:order-none text-xs text-[var(--ink-secondary)] font-medium">
                        <span className="font-mono-tabular text-[var(--ink-primary)] font-semibold">Q{idx + 1}</span>
                        <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                        <span className="text-[var(--accent-ink)] font-semibold">{SUBJECT_MAP[q.subjectId]?.nameBn}</span>
                        {(timeSpentById[q.id] ?? 0) > 0 && (
                          <>
                            <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{timeSpentById[q.id]}s</span>
                          </>
                        )}
                        {flaggedIds[q.id] && (
                          <>
                            <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                            <span className="text-amber-700 dark:text-amber-400 font-semibold">Flagged</span>
                          </>
                        )}
                      </div>

                      <div className="order-3 sm:order-none bcs-slide-bar sm:flex-wrap gap-1.5 sm:gap-2 w-full sm:w-auto shrink-0 pt-0.5 sm:pt-0 sm:opacity-90 group-hover/mcq:opacity-100 focus-within:opacity-100 transition-opacity">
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
                          <BookOpen className="w-3 h-3 text-[var(--accent-ink)]" />
                          <span>
                            {verifyLoading[q.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
                          </span>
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
                          <span className="text-xs font-semibold text-[var(--ink-muted)] whitespace-nowrap">Skipped (0.00)</span>
                        ) : isCorrect ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--success-ink)] whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Correct (+1.00)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--danger-ink)] whitespace-nowrap">
                            <XCircle className="w-3.5 h-3.5" />
                            Wrong (-0.50)
                          </span>
                        )}
                      </div>
                    </div>

                    <h4 className="order-2 sm:order-none reading-question reading-measure font-semibold text-[var(--ink-primary)]">
                      <ShonarBanglaText text={q.question} />
                    </h4>

                    <div className="order-4 sm:order-none space-y-3 empty:hidden">
                      {showExplanation && (
                        <div className="p-3.5 sm:p-4 rounded-xl bg-[var(--accent-soft)]/45 border border-[var(--accent-border)]/70 text-[13.5px] sm:text-sm space-y-1.5">
                          <p className="text-[var(--ink-primary)] reading-measure">
                            <span className="font-semibold text-[var(--success-ink)]">Correct Answer:</span>{' '}
                            <span className="font-bangla-ui text-[15px] sm:text-[16px] font-semibold">
                              ({OPTION_LABELS[q.correctIndex]}) {q.options[q.correctIndex]}
                            </span>
                          </p>
                          {!isSkipped && !isCorrect && (
                            <p className="text-[var(--danger-ink)] reading-measure">
                              <span className="font-semibold">Your Answer:</span>{' '}
                              <span className="font-bangla-ui text-[15px] sm:text-[16px] font-medium">
                                ({OPTION_LABELS[chosen]}) {q.options[chosen]}
                              </span>
                            </p>
                          )}
                          <p className="reading-explanation reading-measure text-[var(--ink-primary)] pt-1 whitespace-pre-line">
                            {q.explanation ? (
                              <RichTextWithLinks text={q.explanation} kind="link" />
                            ) : (
                              'কোনো ব্যাখ্যা যুক্ত করা হয়নি।'
                            )}
                          </p>
                          {q.updatedNote && (
                            <p className="reading-explanation reading-measure text-[var(--ink-secondary)] pt-1 leading-relaxed text-xs sm:text-[13.5px]">
                              <span className="font-semibold text-[var(--accent-ink)]">Updated Answer Note:</span>{' '}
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
                        onResultUpdated={(updated) => {
                          setVerifyResults((prev) => ({
                            ...prev,
                            [q.id]: mergeVerificationResult(prev[q.id], updated),
                          }));
                          setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: false }));
                          setAddedExplanationIds((prev) => ({ ...prev, [q.id]: false }));
                        }}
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

        {submitToastOverlay}
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-8">
      <div className="hidden lg:block">
        <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
          Timed BCS &amp; PSC Model Test Simulator
        </h2>
        <p className="text-sm text-[var(--ink-secondary)] mt-1">
          Configure a timed exam across BCS and PSC Non-BCS papers with authentic PSC negative
          marking (+1.00 / -0.50), OMR flagging, and subject-wise scoring.
        </p>
      </div>

      {actionNotice && (
        <div
          role={actionNotice.kind === 'error' ? 'alert' : 'status'}
          className={`px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            actionNotice.kind === 'error'
              ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-500/15 dark:border-rose-500/40 dark:text-rose-100'
              : 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--ink-primary)]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {actionNotice.kind === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700 dark:text-rose-300" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--accent-ink)]" />
            )}
            <span>{actionNotice.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-[var(--bg-surface-soft)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Unfinished Exam Recovery Banner */}
      {savedSnapshot && !usingCustomLaunch && (
        <div className="bg-amber-50/90 dark:bg-amber-500/15 border border-amber-400 dark:border-amber-500/40 rounded-xl px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              Unfinished Exam Saved Locally
            </div>
            <div className="text-xs text-amber-950/85 dark:text-amber-100 mt-0.5 font-mono-tabular">
              {savedSnapshot.titleHint || 'Saved Model Test'} ·{' '}
              {Object.keys(savedSnapshot.answers ?? {}).length}/{savedSnapshot.questionIds.length} answered ·{' '}
              {formatTimer(savedSnapshot.secondsLeft)} remaining
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={clearSavedSnapshot}
              className="px-3 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-100 bg-[var(--bg-surface)] border border-amber-300 dark:border-amber-500/40 hover:bg-[var(--bg-surface-soft)] rounded-lg whitespace-nowrap cursor-pointer transition-colors"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleResumeSavedExam}
              className="px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg whitespace-nowrap cursor-pointer transition-colors"
            >
              Resume Exam
            </button>
          </div>
        </div>
      )}

      {/* Custom Filtered Pool Banner */}
      {usingCustomLaunch && launchQuestions && (
        <div className="bg-[var(--accent-soft)]/70 border border-[var(--accent-border)] rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[var(--ink-primary)]">
            <span className="font-semibold text-[var(--accent-ink)]">Question Bank Test Pool Ready:</span>{' '}
            <span>{launchLabel ?? 'Filtered Question Set'}</span>
            <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[var(--ink-secondary)]">{launchQuestions.length} questions</span>
          </div>
          {onClearLaunch && (
            <button
              type="button"
              onClick={onClearLaunch}
              className="text-xs font-semibold text-[var(--accent-ink)] hover:underline whitespace-nowrap cursor-pointer"
            >
              Switch to Standard Configurator
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Test Configurator */}
      <div className="xl:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] p-4 sm:p-6 space-y-5 sm:space-y-6">
        {!usingCustomLaunch && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                {
                  id: 'full_mock',
                  title: 'Weighted Exam Blueprint',
                  desc: 'Subject-proportioned BCS, PSC, Bank & DPE mocks',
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
                className={`p-4 text-left border rounded-xl transition-all cursor-pointer ${
                  mode === item.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--ink-primary)] shadow-2xs'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-surface-elevated)] hover:shadow-xs text-[var(--ink-primary)]'
                }`}
              >
                <div className={`text-sm font-semibold ${mode === item.id ? 'text-[var(--accent-ink)]' : ''}`}>
                  {item.title}
                </div>
                <div
                  className={`text-xs mt-1 ${
                    mode === item.id
                      ? 'text-[var(--ink-secondary)]'
                      : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {item.desc}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Job-Exam Blueprint Presets (Full Mock Mode) */}
        {!usingCustomLaunch && mode === 'full_mock' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                Official Job Exam Blueprints
              </span>
              <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                Weighted subject quota · {Math.round((activeBlueprint?.cutOffRatio ?? 0.6) * 100)}% safe cut-off
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EXAM_BLUEPRINTS.map((bp) => {
                const isSelected = selectedBlueprintId === bp.id;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => handleApplyBlueprint(bp.id)}
                    className={`p-2.5 text-left rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--ink-primary)] shadow-2xs'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-surface-elevated)] hover:shadow-xs text-[var(--ink-primary)]'
                    }`}
                  >
                    <div className={`text-xs font-semibold ${isSelected ? 'text-[var(--accent-ink)]' : ''}`}>
                      {bp.title}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 truncate">
                      {bp.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Duration & Size Presets */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[var(--ink-secondary)]">Quick Time &amp; Size Presets</div>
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
                className={`min-h-[40px] px-3 py-1.5 text-xs font-medium border rounded-xl sm:rounded-lg transition-all text-center whitespace-nowrap shrink-0 cursor-pointer ${
                  questionCount === preset.q && durationMinutes === preset.m
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-ink)] font-semibold shadow-2xs'
                    : 'text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-soft)] border-[var(--border-strong)] hover:border-[var(--accent-border)]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {!usingCustomLaunch && (
            <label className="block min-w-0">
              <span className="text-xs font-semibold text-[var(--ink-secondary)]">Exam Cycle / Stream</span>
              <select
                value={batchFilter}
                onChange={(e) => {
                  const next = e.target.value as 'all' | BcsBatchGroup;
                  setBatchFilter(next);
                  setSpecificBatch('all');
                  emitModelTestUrlSync({ batchGroup: next, batch: 'all' });
                }}
                className="mt-1 w-full max-w-full min-w-0 px-3 py-2 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              >
                <option value="all">All Streams (BCS, PSC &amp; Other Exams)</option>
                <option value="psc-non-cadre">PSC Non-BCS Exams (Out of BCS)</option>
                <option value="other-exams">Other Exams (Bank, Primary, NTRCA, Judicial &amp; GK)</option>
                <option value="live-mcq">Live MCQ Bank (Weekly, Topical &amp; Uttoron Demo)</option>
                <option value="recent-affairs">Recent Affairs (সাম্প্রতিক — Separate Archive)</option>
                <option value="45th-50th">45th–51st BCS (Latest &amp; Updated)</option>
                <option value="35th-44th">35th–44th BCS</option>
                <option value="10th-34th">10th–34th BCS</option>
              </select>
            </label>
          )}

          {!usingCustomLaunch && (
            <label className="block min-w-0">
              <span className="text-xs font-semibold text-[var(--ink-secondary)]">Exact Past Paper</span>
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
                className="mt-1 w-full max-w-full min-w-0 px-3 py-2 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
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
              <span className="text-xs font-semibold text-[var(--ink-secondary)]">Select Subject</span>
              <select
                value={subjectFilter}
                onChange={(e) => {
                  const next = e.target.value as SubjectId | 'all';
                  setSubjectFilter(next);
                  emitModelTestUrlSync({ subject: next });
                }}
                className="mt-1 w-full max-w-full min-w-0 px-3 py-2 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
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
            <span className="text-xs font-semibold text-[var(--ink-secondary)]">
              Questions (Available: {availablePool.length})
            </span>
            <input
              type="number"
              min={1}
              max={Math.max(1, availablePool.length)}
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value) || 10)}
              className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[var(--ink-secondary)]">Time Limit (Minutes)</span>
            <input
              type="number"
              min={1}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value) || 10)}
              className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </label>
        </div>

        {!usingCustomLaunch && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--ink-secondary)]">
            {mode !== 'mistake_drill' && (
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={preferUnseen}
                  onChange={(e) => setPreferUnseen(e.target.checked)}
                  className="rounded border-[var(--border-strong)] accent-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
                />
                <span>
                  Prioritize unseen Qs ({unattemptedIdSet.size.toLocaleString()} new)
                </span>
              </label>
            )}
            {mode === 'full_mock' && specificBatch === 'all' && (
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={useWeightedDistribution}
                  onChange={(e) => setUseWeightedDistribution(e.target.checked)}
                  className="rounded border-[var(--border-strong)] accent-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
                />
                <span>Match {activeBlueprint?.title ?? 'BCS'} subject marks weight</span>
              </label>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pt-3 border-t border-[var(--border-hairline)]">
          <div className="text-xs text-[var(--ink-secondary)] font-medium font-mono-tabular">
            {availablePool.length === 0
              ? 'No questions in this selection yet. Practice questions or switch mode.'
              : `Ready with ${Math.min(questionCount, availablePool.length)} questions · ${durationMinutes} min timer`}
          </div>
          <button
            type="button"
            disabled={availablePool.length === 0}
            onClick={handleStartTest}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-40 rounded-xl sm:rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Start Model Test
          </button>
        </div>
      </div>

      {/* Model Test History & Score Trend Panel */}
      <div className="xl:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">Past Model Test History</h3>
          <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
            {modelTests.length} attempts
          </span>
        </div>

        {modelTests.length >= 2 && (() => {
          const recentSeries = [...modelTests]
            .slice(0, 12)
            .reverse()
            .map((mt) => ({
              id: mt.id,
              title: mt.title,
              pct: mt.totalQuestions > 0 ? Math.max(0, Math.round((mt.score / mt.totalQuestions) * 100)) : 0,
            }));
          const avgPct = Math.round(
            recentSeries.reduce((sum, item) => sum + item.pct, 0) / recentSeries.length
          );
          const bestPct = recentSeries.reduce((max, item) => Math.max(max, item.pct), 0);
          const width = 320;
          const height = 74;
          const padX = 10;
          const padY = 10;
          const plotW = width - padX * 2;
          const plotH = height - padY * 2;
          const cutoffY = padY + plotH * (1 - 0.6);
          const points = recentSeries.map((pt, idx) => {
            const x =
              recentSeries.length === 1
                ? padX + plotW / 2
                : padX + (idx / (recentSeries.length - 1)) * plotW;
            const y = padY + plotH * (1 - Math.min(100, pt.pct) / 100);
            return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), pct: pt.pct, title: pt.title };
          });
          const polylinePts = points.map((p) => `${p.x},${p.y}`).join(' ');

          return (
            <div className="px-4 sm:px-6 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[var(--ink-secondary)]">
                <span>Score Trend (last {recentSeries.length})</span>
                <span>
                  Avg <strong className="text-[var(--ink-primary)]">{avgPct}%</strong> · Best{' '}
                  <strong className="text-[var(--accent-ink)]">{bestPct}%</strong>
                </span>
              </div>
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-[74px] overflow-visible"
                role="img"
                aria-label="Recent model test score percentage trend"
              >
                <line
                  x1={padX}
                  x2={width - padX}
                  y1={cutoffY}
                  y2={cutoffY}
                  stroke="currentColor"
                  strokeDasharray="3 3"
                  className="text-amber-600/70 dark:text-amber-400/60"
                  strokeWidth={1}
                />
                <polyline
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="text-[var(--accent-ink)]"
                  points={polylinePts}
                />
                {points.map((p, idx) => (
                  <circle
                    key={idx}
                    cx={p.x}
                    cy={p.y}
                    r={3}
                    className={
                      p.pct >= 60
                        ? 'fill-[var(--accent-primary)]'
                        : 'fill-amber-600 dark:fill-amber-400'
                    }
                  >
                    <title>{`${p.title}: ${p.pct}%`}</title>
                  </circle>
                ))}
              </svg>
              <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                Dashed line: 60% benchmark
              </div>
            </div>
          );
        })()}

        {modelTests.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
            Completed model test scores and accuracy logs will appear here.
          </div>
        ) : (
          <>
            {/* Mobile History Cards */}
            <div className="sm:hidden divide-y divide-[var(--border-hairline)]">
              {modelTests.map((mt) => (
                <div key={mt.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-medium text-sm text-[var(--ink-primary)] truncate">
                      {mt.title}
                    </div>
                    <div className="text-[11px] font-mono-tabular text-[var(--ink-secondary)] flex flex-wrap items-center gap-x-2">
                      <span className="font-semibold text-[var(--accent-ink)]">
                        {mt.score}/{mt.totalQuestions}
                      </span>
                      <span>·</span>
                      <span>+{mt.correctCount} / -{mt.wrongCount}</span>
                      <span>·</span>
                      <span>{formatTimer(mt.durationSeconds)}</span>
                    </div>
                  </div>
                  {confirmDeleteTestId === mt.id ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleDeleteModelTest(mt.id)}
                        className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 rounded-lg cursor-pointer transition-colors"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteTestId(null)}
                        className="min-h-[36px] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label="Delete model test record"
                      onClick={() => setConfirmDeleteTestId(mt.id)}
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer shrink-0 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-xs text-[var(--ink-muted)] bg-[var(--bg-surface-soft)]">
                    <th className="py-2.5 px-6 font-semibold">Test Session</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Right / Wrong</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Net Score</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Time</th>
                    <th className="py-2.5 px-6 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
                  {modelTests.map((mt) => (
                    <tr key={mt.id} className="hover:bg-[var(--bg-surface-soft)]/70 transition-colors">
                      <td className="py-3 px-6">
                        <div className="font-medium text-[var(--ink-primary)]">{mt.title}</div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          {typeof mt.createdAt?.toDate === 'function'
                            ? mt.createdAt.toDate().toLocaleDateString()
                            : 'Just now'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-[var(--ink-secondary)]">
                        {mt.correctCount} / {mt.wrongCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[var(--accent-ink)]">
                        {mt.score} / {mt.totalQuestions}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-[var(--ink-muted)]">
                        {formatTimer(mt.durationSeconds)}
                      </td>
                      <td className="py-3 px-6 text-right">
                        {confirmDeleteTestId === mt.id ? (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDeleteModelTest(mt.id)}
                              className="min-h-[32px] px-2.5 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 rounded-md cursor-pointer transition-colors"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTestId(null)}
                              className="min-h-[32px] px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label="Delete model test record"
                            onClick={() => setConfirmDeleteTestId(mt.id)}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[var(--ink-muted)] hover:text-rose-700 dark:hover:text-rose-300 hover:bg-[var(--bg-surface-soft)] cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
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
