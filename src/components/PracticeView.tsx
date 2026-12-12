'use client';

import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  FilePlus2,
  Layers,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { AnswerFreshnessPanel } from '@/src/components/AnswerFreshnessPanel';
import { RichTextWithLinks } from '@/src/components/RichTextWithLinks';
import { ShonarBanglaText } from '@/src/components/ShonarBanglaText';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import {
  getQuestionReadOrderMs,
  mergeVerificationResult,
  moveQuestionToTrash,
  recordQuestionAttempt,
  saveBankQuestion,
  saveStudyNote,
  toggleQuestionBookmark,
  toggleQuestionRead,
} from '@/src/lib/bcsStore';
import {
  appendMcqVerificationExplanation,
  applyMcqVerificationToBank,
  requestMcqAiVerification,
} from '@/src/lib/mcqAiVerification';
import { BANGLA_OPTION_LABELS, formatMcqAsStudyNote } from '@/src/lib/noteFormatters';
import { useAuth } from '@/src/contexts/AuthContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import {
  hapticCorrect,
  hapticSwipe,
  hapticToggle,
  hapticWrong,
} from '@/src/lib/haptics';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';
import {
  getQuestionSearchText,
  sortByDualKey,
  sortByKeyDesc,
} from '@/src/lib/mcqAlgorithms';
import {
  isRecentAffairsQuestion,
  resolveBatchGroup,
} from '@/src/lib/questionClassification';
import {
  computeQuestionSchedule,
  isQuestionDueForReview,
  sortQuestionsBySpacedReview,
} from '@/src/lib/spacedRepetition';
import type { PracticeFilterMode, PracticeRouteState } from '@/src/lib/workspaceRoutes';
import type {
  AnswerVerificationResult,
  BcsBatchGroup,
  McqQuestion,
  QuestionProgressRecord,
  SubjectId,
  VerificationMode,
} from '@/src/types/bcs';

interface PracticeViewProps {
  allQuestions: McqQuestion[];
  questionOverrides?: Record<string, McqQuestion>;
  questionProgress: Record<string, QuestionProgressRecord>;
  isLoadingData?: boolean;
  initialSubject?: SubjectId | 'all';
  initialMode?: PracticeFilterMode;
  initialStyle?: 'mcq' | 'flashcard';
  initialBatchGroup?: 'all' | BcsBatchGroup;
  initialQuery?: string;
  onUrlSync?: (next: PracticeRouteState, options?: { replace?: boolean }) => void;
  launchQuestions?: McqQuestion[] | null;
  launchLabel?: string | null;
  onClearLaunch?: () => void;
  onLaunchModelTest?: (questions: McqQuestion[], label: string) => void;
}

const OPTION_LABELS = BANGLA_OPTION_LABELS;

export function PracticeView({
  allQuestions,
  questionOverrides = {},
  questionProgress,
  isLoadingData = false,
  initialSubject = 'all',
  initialMode = 'all',
  initialStyle = 'mcq',
  initialBatchGroup = 'all',
  initialQuery = '',
  onUrlSync,
  launchQuestions = null,
  launchLabel = null,
  onClearLaunch,
  onLaunchModelTest,
}: PracticeViewProps) {
  const { user } = useAuth();
  const { focusMode } = useTheme();
  const [studyStyle, setStudyStyle] = useState<'mcq' | 'flashcard'>(initialStyle);
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [batchFilter, setBatchFilter] = useState<'all' | BcsBatchGroup>(initialBatchGroup);
  const [bankFilter, setBankFilter] = useState<PracticeFilterMode>(initialMode);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortOrder, setSortOrder] = useState<'unattempted' | 'spaced-due' | 'weakest' | 'default'>('unattempted');
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [autoAdvancePendingId, setAutoAdvancePendingId] = useState<string | null>(null);
  const [shuffledSeed, setShuffledSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [jumpInput, setJumpInput] = useState('1');
  const [sessionAnswersById, setSessionAnswersById] = useState<Record<string, number>>({});
  const [sessionRetainedIds, setSessionRetainedIds] = useState<Record<string, true>>({});
  const [preAttemptProgress, setPreAttemptProgress] = useState<
    Record<string, QuestionProgressRecord | null>
  >({});
  const [sessionWrongIds, setSessionWrongIds] = useState<string[]>([]);
  const [flashcardRevealed, setFlashcardRevealed] = useState(false);
  const [savingAttempt, setSavingAttempt] = useState(false);
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});
  const [noteStatus, setNoteStatus] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [pendingTrashQuestion, setPendingTrashQuestion] = useState<McqQuestion | null>(null);
  const [trashBusy, setTrashBusy] = useState(false);
  const [readBusyId, setReadBusyId] = useState<string | null>(null);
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
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sessionStats, setSessionStats] = useState({ answered: 0, correct: 0 });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const shuffleRankRef = useRef<{ seed: number; ranks: Map<string, number> }>({
    seed: 0,
    ranks: new Map(),
  });

  // Add Custom Question Modal state
  const [showAddForm, setShowAddForm] = useState(false);
  const [cSubject, setCSubject] = useState<SubjectId>('bangla');
  const [cQuestion, setCQuestion] = useState('');
  const [cOpt0, setCOpt0] = useState('');
  const [cOpt1, setCOpt1] = useState('');
  const [cOpt2, setCOpt2] = useState('');
  const [cOpt3, setCOpt3] = useState('');
  const [cCorrect, setCCorrect] = useState(0);
  const [cExplanation, setCExplanation] = useState('');
  const [cSource, setCSource] = useState('Personal Digest Note');
  const [formBusy, setFormBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Edit Question Modal state
  const [editingQuestion, setEditingQuestion] = useState<McqQuestion | null>(null);
  const [editSubject, setEditSubject] = useState<SubjectId>('bangla');
  const [editBatch, setEditBatch] = useState('');
  const [editBatchGroup, setEditBatchGroup] = useState<BcsBatchGroup>('custom');
  const [editQuestionText, setEditQuestionText] = useState('');
  const [editOpt0, setEditOpt0] = useState('');
  const [editOpt1, setEditOpt1] = useState('');
  const [editOpt2, setEditOpt2] = useState('');
  const [editOpt3, setEditOpt3] = useState('');
  const [editCorrect, setEditCorrect] = useState(0);
  const [editExplanation, setEditExplanation] = useState('');
  const [editSource, setEditSource] = useState('');
  const [editUpdatedNote, setEditUpdatedNote] = useState('');
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    setSubjectFilter(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    setBankFilter(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setStudyStyle(initialStyle);
  }, [initialStyle]);

  useEffect(() => {
    setBatchFilter(initialBatchGroup);
  }, [initialBatchGroup]);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    try {
      if (window.localStorage.getItem('ja_practice_auto_next') === '1') {
        setAutoAdvance(true);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const emitPracticeUrlSync = (
    partial: Partial<PracticeRouteState>,
    options?: { replace?: boolean }
  ) => {
    if ((launchQuestions && launchQuestions.length > 0) || !onUrlSync) return;
    onUrlSync(
      {
        subject: partial.subject ?? subjectFilter,
        mode: partial.mode ?? bankFilter,
        style: partial.style ?? studyStyle,
        batchGroup: partial.batchGroup ?? batchFilter,
        query: partial.query ?? searchQuery,
      },
      options
    );
  };

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const dueReviewCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < allQuestions.length; i++) {
      const q = allQuestions[i];
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) continue;
      if (batchFilter === 'recent-affairs') {
        if (!isRecentAffairsQuestion(q)) continue;
      } else if (batchFilter === 'all') {
        if (isRecentAffairsQuestion(q)) continue;
      } else if (q.batchGroup !== batchFilter) {
        continue;
      }
      if (isQuestionDueForReview(questionProgress[q.id])) {
        count += 1;
      }
    }
    return count;
  }, [allQuestions, subjectFilter, batchFilter, questionProgress]);

  const baseQuestions = useMemo(() => {
    if (launchQuestions && launchQuestions.length > 0) {
      const out: McqQuestion[] = [];
      for (let i = 0; i < launchQuestions.length; i++) {
        const q = launchQuestions[i];
        const prog = questionProgress[q.id];
        if (!prog?.trashed && !prog?.purged) {
          out.push(questionOverrides[q.id] ?? q);
        }
      }
      return out;
    }

    const needle = deferredSearchQuery.trim().toLowerCase();
    const list: McqQuestion[] = [];
    for (let i = 0; i < allQuestions.length; i++) {
      const q = allQuestions[i];
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) continue;
      if (batchFilter === 'recent-affairs') {
        if (!isRecentAffairsQuestion(q)) continue;
      } else if (batchFilter === 'all') {
        if (
          bankFilter !== 'mistakes' &&
          bankFilter !== 'bookmarked' &&
          bankFilter !== 'due' &&
          isRecentAffairsQuestion(q)
        ) {
          continue;
        }
      } else if (q.batchGroup !== batchFilter) {
        continue;
      }

      const prog = questionProgress[q.id];
      const isRetained = Boolean(sessionRetainedIds[q.id]);
      if (!isRetained) {
        if (bankFilter === 'due' && !isQuestionDueForReview(prog)) continue;
        if (bankFilter === 'unread' && prog?.isRead) continue;
        if (bankFilter === 'read' && !prog?.isRead) continue;
        if (bankFilter === 'bookmarked' && !prog?.bookmarked) continue;
        if (bankFilter === 'mistakes' && !prog?.lastWrong) continue;
      }
      if (bankFilter === 'custom' && !q.isCustom) continue;
      if (needle && !getQuestionSearchText(q).includes(needle)) continue;
      list.push(q);
    }

    if (bankFilter === 'read') {
      return sortByKeyDesc(list, (q) => getQuestionReadOrderMs(questionProgress[q.id]));
    }
    return list;
  }, [
    launchQuestions,
    allQuestions,
    questionOverrides,
    subjectFilter,
    batchFilter,
    bankFilter,
    deferredSearchQuery,
    questionProgress,
    sessionRetainedIds,
  ]);

  const filteredQuestions = useMemo(() => {
    if (shuffledSeed > 0) {
      if (shuffleRankRef.current.seed !== shuffledSeed) {
        shuffleRankRef.current = { seed: shuffledSeed, ranks: new Map() };
      }
      const ranks = shuffleRankRef.current.ranks;
      const getRank = (id: string) => {
        let rank = ranks.get(id);
        if (rank === undefined) {
          rank = Math.random();
          ranks.set(id, rank);
        }
        return rank;
      };
      return [...baseQuestions].sort((a, b) => getRank(a.id) - getRank(b.id));
    }

    if (launchQuestions && launchQuestions.length > 0) {
      return baseQuestions;
    }

    if (bankFilter === 'due' || sortOrder === 'spaced-due') {
      const hasAnchored = Object.keys(preAttemptProgress).length > 0;
      if (!hasAnchored) {
        return sortQuestionsBySpacedReview(baseQuestions, questionProgress);
      }
      const anchoredProgress: Record<string, QuestionProgressRecord> = { ...questionProgress };
      for (const [id, snap] of Object.entries(preAttemptProgress)) {
        if (snap === null) {
          delete anchoredProgress[id];
        } else {
          anchoredProgress[id] = snap;
        }
      }
      return sortQuestionsBySpacedReview(baseQuestions, anchoredProgress);
    }

    const getSortProgress = (id: string): QuestionProgressRecord | undefined =>
      id in preAttemptProgress ? (preAttemptProgress[id] ?? undefined) : questionProgress[id];

    if (sortOrder === 'unattempted') {
      const unseen: McqQuestion[] = [];
      const seen: McqQuestion[] = [];
      for (let i = 0; i < baseQuestions.length; i++) {
        const q = baseQuestions[i];
        const prog = getSortProgress(q.id);
        if (!prog || prog.attempts === 0) {
          unseen.push(q);
        } else {
          seen.push(q);
        }
      }
      return unseen.concat(seen);
    }

    if (sortOrder === 'weakest') {
      return sortByDualKey(baseQuestions, (q) => {
        const p = getSortProgress(q.id);
        const tier = p?.lastWrong ? 2 : p && p.attempts > 0 && p.correctCount < p.attempts ? 1 : 0;
        const ratio = p && p.attempts > 0 ? p.correctCount / p.attempts : 0.5;
        return [tier, ratio];
      });
    }

    return baseQuestions;
  }, [
    baseQuestions,
    shuffledSeed,
    bankFilter,
    sortOrder,
    questionProgress,
    preAttemptProgress,
    launchQuestions,
  ]);

  const cancelAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setAutoAdvancePendingId(null);
  }, []);

  useEffect(() => {
    cancelAutoAdvance();
    setCurrentIndex(0);
    setSessionAnswersById({});
    setSessionRetainedIds({});
    setPreAttemptProgress({});
    setFlashcardRevealed(false);
    setNoteStatus(null);
    setNoteError(null);
  }, [subjectFilter, batchFilter, bankFilter, searchQuery, launchQuestions, cancelAutoAdvance]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
    };
  }, []);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));
  const activeQuestion = filteredQuestions[safeIndex];

  useEffect(() => {
    setJumpInput(String(safeIndex + 1));
  }, [safeIndex]);
  const activeProgress = activeQuestion ? questionProgress[activeQuestion.id] : undefined;
  const selectedOption = activeQuestion ? (sessionAnswersById[activeQuestion.id] ?? null) : null;

  // Retain the currently visible question during mutable progress filters (mistakes/unread/read/bookmarked)
  // so toggling Read/Bookmark or answering a mistake right never vanishes the card mid-review.
  useEffect(() => {
    if (!activeQuestion) return;
    if (
      bankFilter !== 'due' &&
      bankFilter !== 'mistakes' &&
      bankFilter !== 'unread' &&
      bankFilter !== 'read' &&
      bankFilter !== 'bookmarked'
    ) {
      return;
    }
    setSessionRetainedIds((prev) =>
      prev[activeQuestion.id] ? prev : { ...prev, [activeQuestion.id]: true }
    );
  }, [activeQuestion, bankFilter]);

  const retainQuestionId = useCallback(
    (questionId: string) => {
      if (
        bankFilter !== 'due' &&
        bankFilter !== 'mistakes' &&
        bankFilter !== 'unread' &&
        bankFilter !== 'read' &&
        bankFilter !== 'bookmarked'
      ) {
        return;
      }
      setSessionRetainedIds((prev) => (prev[questionId] ? prev : { ...prev, [questionId]: true }));
    },
    [bankFilter]
  );

  const staleRetainedCount = useMemo(() => {
    if (
      bankFilter !== 'due' &&
      bankFilter !== 'mistakes' &&
      bankFilter !== 'unread' &&
      bankFilter !== 'read' &&
      bankFilter !== 'bookmarked'
    ) {
      return 0;
    }
    let count = 0;
    for (const id of Object.keys(sessionRetainedIds)) {
      if (id === activeQuestion?.id) continue;
      const prog = questionProgress[id];
      if (
        (bankFilter === 'due' && !isQuestionDueForReview(prog)) ||
        (bankFilter === 'mistakes' && !prog?.lastWrong) ||
        (bankFilter === 'unread' && Boolean(prog?.isRead)) ||
        (bankFilter === 'read' && !prog?.isRead) ||
        (bankFilter === 'bookmarked' && !prog?.bookmarked)
      ) {
        count += 1;
      }
    }
    return count;
  }, [bankFilter, sessionRetainedIds, activeQuestion?.id, questionProgress]);

  const handleRefreshQueue = useCallback(() => {
    cancelAutoAdvance();
    setSessionRetainedIds({});
    setSessionAnswersById({});
    setPreAttemptProgress({});
    setCurrentIndex(0);
    setFlashcardRevealed(false);
    setNoteStatus(null);
    setNoteError(null);
  }, [cancelAutoAdvance]);

  const handleToggleAutoAdvance = useCallback(() => {
    setAutoAdvance((prev) => {
      const next = !prev;
      if (!next) {
        if (autoAdvanceTimerRef.current !== null) {
          window.clearTimeout(autoAdvanceTimerRef.current);
          autoAdvanceTimerRef.current = null;
        }
        setAutoAdvancePendingId(null);
      }
      try {
        window.localStorage.setItem('ja_practice_auto_next', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleSelectOption = useCallback(
    async (optionIdx: number) => {
      if (!user || !activeQuestion || selectedOption !== null || savingAttempt) return;
      cancelAutoAdvance();
      const qId = activeQuestion.id;
      const isCorrect = optionIdx === activeQuestion.correctIndex;
      if (isCorrect) {
        hapticCorrect();
      } else {
        hapticWrong();
      }
      setPreAttemptProgress((prev) =>
        qId in prev ? prev : { ...prev, [qId]: activeProgress ?? null }
      );
      retainQuestionId(qId);
      setSessionAnswersById((prev) => ({ ...prev, [qId]: optionIdx }));
      if (!isCorrect) {
        setSessionWrongIds((prev) => (prev.includes(qId) ? prev : [...prev, qId]));
      }
      setNoteError(null);
      setSessionStats((prev) => ({
        answered: prev.answered + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
      }));
      if (autoAdvance && isCorrect && safeIndex < filteredQuestions.length - 1) {
        const targetNextIndex = safeIndex + 1;
        setAutoAdvancePendingId(qId);
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          autoAdvanceTimerRef.current = null;
          setAutoAdvancePendingId(null);
          setCurrentIndex(Math.min(filteredQuestions.length - 1, targetNextIndex));
          setFlashcardRevealed(false);
          setNoteStatus(null);
          setNoteError(null);
        }, 1000);
      }
      setSavingAttempt(true);
      try {
        await recordQuestionAttempt(
          user.uid,
          qId,
          activeQuestion.subjectId,
          isCorrect,
          activeProgress
        );
      } catch (err) {
        setNoteError(
          err instanceof Error ? err.message : 'Could not save your answer attempt.'
        );
      } finally {
        setSavingAttempt(false);
      }
    },
    [
      user,
      activeQuestion,
      selectedOption,
      savingAttempt,
      activeProgress,
      cancelAutoAdvance,
      retainQuestionId,
      autoAdvance,
      safeIndex,
      filteredQuestions.length,
    ]
  );

  const handleBookmark = useCallback(async () => {
    if (!user || !activeQuestion) return;
    cancelAutoAdvance();
    hapticToggle();
    retainQuestionId(activeQuestion.id);
    setNoteError(null);
    try {
      await toggleQuestionBookmark(
        user.uid,
        activeQuestion.id,
        activeQuestion.subjectId,
        !(activeProgress?.bookmarked ?? false),
        activeProgress
      );
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not update bookmark.');
    }
  }, [user, activeQuestion, activeProgress, cancelAutoAdvance, retainQuestionId]);

  const handleToggleRead = useCallback(async () => {
    if (!user || !activeQuestion || readBusyId === activeQuestion.id) return;
    cancelAutoAdvance();
    hapticToggle();
    retainQuestionId(activeQuestion.id);
    setReadBusyId(activeQuestion.id);
    setNoteError(null);
    try {
      await toggleQuestionRead(
        user.uid,
        activeQuestion.id,
        activeQuestion.subjectId,
        !(activeProgress?.isRead ?? false),
        activeProgress
      );
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not update read marker.');
    } finally {
      setReadBusyId(null);
    }
  }, [user, activeQuestion, activeProgress, readBusyId, cancelAutoAdvance, retainQuestionId]);

  const handleNext = useCallback(() => {
    cancelAutoAdvance();
    if (safeIndex < filteredQuestions.length - 1) {
      hapticSwipe();
      setCurrentIndex(safeIndex + 1);
      setFlashcardRevealed(false);
      setNoteStatus(null);
      setNoteError(null);
    }
  }, [safeIndex, filteredQuestions.length, cancelAutoAdvance]);

  const handlePrev = useCallback(() => {
    cancelAutoAdvance();
    if (safeIndex > 0) {
      hapticSwipe();
      setCurrentIndex(safeIndex - 1);
      setFlashcardRevealed(false);
      setNoteStatus(null);
      setNoteError(null);
    }
  }, [safeIndex, cancelAutoAdvance]);

  const handleFlashcardGrade = async (known: boolean) => {
    if (!user || !activeQuestion || savingAttempt) return;
    cancelAutoAdvance();
    if (known) {
      hapticCorrect();
    } else {
      hapticWrong();
    }
    const qId = activeQuestion.id;
    setPreAttemptProgress((prev) =>
      qId in prev ? prev : { ...prev, [qId]: activeProgress ?? null }
    );
    retainQuestionId(qId);
    setNoteError(null);
    setSessionStats((prev) => ({
      answered: prev.answered + 1,
      correct: prev.correct + (known ? 1 : 0),
    }));
    setSavingAttempt(true);
    try {
      await recordQuestionAttempt(
        user.uid,
        qId,
        activeQuestion.subjectId,
        known,
        activeProgress
      );
      if (safeIndex < filteredQuestions.length - 1) {
        setCurrentIndex(safeIndex + 1);
        setFlashcardRevealed(false);
        setNoteStatus(null);
        setNoteError(null);
      } else {
        setNoteStatus(
          known
            ? 'Marked as known — cleared from Mistakes queue.'
            : 'Saved to Mistake Vault for focused review.'
        );
      }
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not record flashcard grade.');
    } finally {
      setSavingAttempt(false);
    }
  };

  const handleSaveToNotes = async () => {
    if (!user || !activeQuestion || savingNoteId === activeQuestion.id) return;
    cancelAutoAdvance();
    setSavingNoteId(activeQuestion.id);
    setNoteError(null);
    setNoteStatus(null);
    try {
      const formatted = formatMcqAsStudyNote(activeQuestion, activeQuestion.source);
      await saveStudyNote(user.uid, {
        ...formatted,
        pinned: false,
      });
      setSavedNoteIds((prev) => ({ ...prev, [activeQuestion.id]: true }));
      setNoteStatus('Saved question & explanation to Revision Notes.');
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not save question to Revision Notes.');
    } finally {
      setSavingNoteId(null);
    }
  };

  const openEditModal = (q: McqQuestion) => {
    cancelAutoAdvance();
    setEditingQuestion(q);
    setEditSubject(q.subjectId);
    setEditBatch(q.bcsBatch ?? (q.isCustom ? 'My Bank' : 'BCS Archive'));
    setEditBatchGroup(resolveBatchGroup(q, 'custom'));
    setEditQuestionText(q.question);
    setEditOpt0(q.options[0] ?? '');
    setEditOpt1(q.options[1] ?? '');
    setEditOpt2(q.options[2] ?? '');
    setEditOpt3(q.options[3] ?? '');
    setEditCorrect(q.correctIndex);
    setEditExplanation(q.explanation ?? '');
    setEditSource(q.source ?? '');
    setEditUpdatedNote(q.updatedNote ?? '');
    setEditError(null);
  };

  const handleSaveEditQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !editingQuestion || editBusy) return;
    setEditBusy(true);
    setEditError(null);
    try {
      await saveBankQuestion(user.uid, {
        id: editingQuestion.id,
        subjectId: editSubject,
        bcsBatch: editBatch,
        batchGroup: resolveBatchGroup(
          { id: editingQuestion.id, bcsBatch: editBatch, batchGroup: editBatchGroup },
          'custom'
        ),
        question: editQuestionText,
        options: [editOpt0, editOpt1, editOpt2, editOpt3],
        correctIndex: editCorrect,
        explanation: editExplanation,
        source: editSource,
        updatedNote: editUpdatedNote,
        isCustom: Boolean(editingQuestion.isCustom),
        existsInDb: Boolean(editingQuestion.inDatabase),
      });
      setEditingQuestion(null);
      setNoteStatus('Question edits saved cleanly.');
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Could not save question edits.');
    } finally {
      setEditBusy(false);
    }
  };

  useEffect(() => {
    if (!showAddForm && !editingQuestion) return;
    const onEsc = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      if (editingQuestion && !editBusy) {
        setEditingQuestion(null);
      } else if (showAddForm && !formBusy) {
        setShowAddForm(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [showAddForm, editingQuestion, editBusy, formBusy]);

  // Keyboard shortcuts for rapid practice
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showAddForm || editingQuestion || pendingTrashQuestion) return;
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
      if (!activeQuestion) return;

      if (studyStyle === 'mcq' && selectedOption === null) {
        if (e.key === '1') void handleSelectOption(0);
        if (e.key === '2') void handleSelectOption(1);
        if (e.key === '3') void handleSelectOption(2);
        if (e.key === '4') void handleSelectOption(3);
      } else if (studyStyle === 'flashcard' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        setFlashcardRevealed((v) => !v);
      }

      if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') {
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'p' || e.key === 'P') {
        handlePrev();
      } else if (e.key === 's' || e.key === 'S') {
        void handleBookmark();
      } else if (e.key === 'r' || e.key === 'R') {
        void handleToggleRead();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showAddForm,
    editingQuestion,
    pendingTrashQuestion,
    activeQuestion,
    studyStyle,
    selectedOption,
    handleSelectOption,
    handleNext,
    handlePrev,
    handleBookmark,
    handleToggleRead,
  ]);

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormBusy(true);
    setFormError(null);
    try {
      await saveBankQuestion(user.uid, {
        subjectId: cSubject,
        bcsBatch: 'My Bank',
        batchGroup: 'custom',
        question: cQuestion,
        options: [cOpt0, cOpt1, cOpt2, cOpt3],
        correctIndex: cCorrect,
        explanation: cExplanation,
        source: cSource,
        updatedNote: '',
        isCustom: true,
      });
      setCQuestion('');
      setCOpt0('');
      setCOpt1('');
      setCOpt2('');
      setCOpt3('');
      setCExplanation('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save custom MCQ.');
    } finally {
      setFormBusy(false);
    }
  };

  useEffect(() => {
    if (!pendingTrashQuestion) return;
    const onEsc = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !trashBusy) {
        setPendingTrashQuestion(null);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [pendingTrashQuestion, trashBusy]);

  const handleConfirmMoveToTrash = async () => {
    if (!user || !pendingTrashQuestion || trashBusy) return;
    setTrashBusy(true);
    try {
      const qId = pendingTrashQuestion.id;
      const prog = questionProgress[qId];
      await moveQuestionToTrash(
        user.uid,
        qId,
        pendingTrashQuestion.subjectId,
        prog
      );
      setSessionRetainedIds((prev) => {
        if (!prev[qId]) return prev;
        const next = { ...prev };
        delete next[qId];
        return next;
      });
      setPendingTrashQuestion(null);
      setFlashcardRevealed(false);
      setNoteStatus('Moved question to Trash. You can restore it anytime from Question Bank → Trash.');
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not move question to Trash.');
    } finally {
      setTrashBusy(false);
    }
  };

  const handleCheckLatest = async (q: McqQuestion, mode: VerificationMode = 'verify') => {
    if (!user || verifyLoading[q.id]) return;
    cancelAutoAdvance();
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
      await applyMcqVerificationToBank(user.uid, q, verdict);
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: true }));
      setNoteStatus('হালনাগাদ উত্তর ও যাচাইকৃত তথ্য আপনার প্রশ্ন ব্যাংকে সংরক্ষিত হয়েছে।');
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
      await appendMcqVerificationExplanation(user.uid, q, verdict);
      setAddedExplanationIds((prev) => ({ ...prev, [q.id]: true }));
      if (studyStyle === 'flashcard') {
        setFlashcardRevealed(true);
      }
      setNoteStatus('যাচাইকৃত সর্বশেষ তথ্য প্রশ্নের ব্যাখ্যায় যুক্ত হয়েছে।');
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'ব্যাখ্যায় যুক্ত করা যায়নি।',
      }));
    } finally {
      setAddingExplanationId(null);
    }
  };

  const activeFilterCount =
    (subjectFilter !== 'all' ? 1 : 0) +
    (batchFilter !== 'all' ? 1 : 0) +
    (bankFilter !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  return (
    <div className="space-y-4 sm:space-y-6">
      {!focusMode && (
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
        <div className="hidden lg:block">
          <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
            BCS MCQ Practice &amp; Rapid Flashcards
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-start gap-2 w-full lg:w-auto min-w-0">
          <div
            role="tablist"
            aria-label="Practice mode"
            className="flex items-center gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-xl sm:rounded-lg shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studyStyle === 'mcq'}
              onClick={() => {
                setStudyStyle('mcq');
                emitPracticeUrlSync({ style: 'mcq' });
              }}
              className={`min-h-[40px] sm:min-h-[34px] px-2.5 sm:px-3 py-1.5 text-xs rounded-lg sm:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyStyle === 'mcq'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                  : 'text-[var(--ink-secondary)] font-medium hover:text-[var(--ink-primary)] border border-transparent'
              }`}
            >
              MCQ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studyStyle === 'flashcard'}
              onClick={() => {
                setStudyStyle('flashcard');
                emitPracticeUrlSync({ style: 'flashcard' });
              }}
              className={`min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs rounded-lg sm:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyStyle === 'flashcard'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                  : 'text-[var(--ink-secondary)] font-medium hover:text-[var(--ink-primary)] border border-transparent'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {!(launchQuestions && launchQuestions.length > 0) && (
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                aria-expanded={mobileFiltersOpen}
                className={`lg:hidden relative inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mobileFiltersOpen || activeFilterCount > 0
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                    : 'bg-[var(--bg-surface-elevated)] border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-[var(--accent-primary)] text-[var(--accent-on-primary)] text-[11px] font-mono-tabular font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                cancelAutoAdvance();
                setPreAttemptProgress({});
                setShuffledSeed((s) => s + 1);
                setCurrentIndex(0);
                setFlashcardRevealed(false);
              }}
              aria-label="Shuffle questions"
              title="Shuffle questions"
              className="lg:hidden min-h-[40px] w-10 inline-flex items-center justify-center text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] rounded-xl active:scale-95 transition-all shrink-0 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setShowAddForm(true);
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="sm:hidden">Add</span>
              <span className="hidden sm:inline">Add Custom MCQ</span>
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Launched Filtered Banner */}
      {!focusMode && launchQuestions && launchQuestions.length > 0 && (
        <div className="bg-[var(--accent-soft)]/70 border border-[var(--accent-border)] rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[var(--ink-primary)]">
            <span className="font-semibold text-[var(--accent-ink)]">Focused Question Set:</span>{' '}
            <span>{launchLabel ?? 'Filtered Question Bank'}</span>
            <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[var(--ink-secondary)]">{launchQuestions.length} questions loaded</span>
          </div>
          {onClearLaunch && (
            <button
              type="button"
              onClick={onClearLaunch}
              className="text-xs font-semibold text-[var(--accent-ink)] hover:underline whitespace-nowrap cursor-pointer"
            >
              Return to Full Bank
            </button>
          )}
        </div>
      )}

      {/* Filter Bar (Collapsible on Mobile) */}
      {!focusMode && !(launchQuestions && launchQuestions.length > 0) && (
        <div
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          } bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-3.5 sm:p-4 space-y-3`}
        >
          <div className="space-y-3 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 min-w-0 items-center">
              <select
                value={subjectFilter}
                onChange={(e) => {
                  const next = e.target.value as SubjectId | 'all';
                  setSubjectFilter(next);
                  emitPracticeUrlSync({ subject: next });
                }}
                aria-label="Filter questions by subject"
                className="lg:col-span-3 w-full min-w-0 h-10 sm:h-9 px-3 py-1.5 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              >
                <option value="all">All Subjects</option>
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.marks})
                  </option>
                ))}
              </select>

              <select
                value={batchFilter}
                onChange={(e) => {
                  const next = e.target.value as 'all' | BcsBatchGroup;
                  setBatchFilter(next);
                  emitPracticeUrlSync({ batchGroup: next });
                }}
                aria-label="Filter questions by BCS cycle"
                className="lg:col-span-4 w-full min-w-0 h-10 sm:h-9 px-3 py-1.5 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              >
                <option value="all">All Streams (BCS, PSC &amp; Other Exams)</option>
                <option value="psc-non-cadre">PSC Non-BCS Exams (Out of BCS)</option>
                <option value="other-exams">Other Exams (Bank, Primary, NTRCA, Judicial &amp; GK)</option>
                <option value="live-mcq">Live MCQ Bank (Weekly, Topical &amp; Uttoron Demo)</option>
                <option value="recent-affairs">Recent Affairs (সাম্প্রতিক — Separate Archive)</option>
                <option value="45th-50th">45th–51st BCS (Latest &amp; Updated)</option>
                <option value="35th-44th">35th–44th BCS (New Syllabus)</option>
                <option value="10th-34th">10th–34th BCS (Classic Archive)</option>
              </select>

              <select
                value={sortOrder}
                onChange={(e) => {
                  cancelAutoAdvance();
                  setPreAttemptProgress({});
                  setSortOrder(
                    e.target.value as 'unattempted' | 'spaced-due' | 'weakest' | 'default'
                  );
                  setShuffledSeed(0);
                  setCurrentIndex(0);
                }}
                aria-label="Queue priority order"
                className="lg:col-span-2 w-full min-w-0 h-10 sm:h-9 px-2.5 py-1.5 text-xs border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              >
                <option value="unattempted">Unattempted First</option>
                <option value="spaced-due">Due Review First</option>
                <option value="weakest">Weakest First</option>
                <option value="default">Archive Order</option>
              </select>

              <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 min-w-0">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      const next = e.target.value;
                      setSearchQuery(next);
                      emitPracticeUrlSync({ query: next }, { replace: true });
                    }}
                    placeholder="Search question..."
                    aria-label="Search practice questions"
                    className={`w-full h-10 sm:h-9 pl-9 ${
                      searchQuery ? 'pr-8' : 'pr-3'
                    } py-1.5 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]`}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        emitPracticeUrlSync({ query: '' }, { replace: true });
                      }}
                      aria-label="Clear search query"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    cancelAutoAdvance();
                    setPreAttemptProgress({});
                    setShuffledSeed((s) => s + 1);
                    setCurrentIndex(0);
                    setFlashcardRevealed(false);
                  }}
                  title="Shuffle question order"
                  className="hidden lg:inline-flex h-9 items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Shuffle</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div
                role="tablist"
                aria-label="Practice question queue filter"
                className="bcs-slide-bar md:flex-wrap w-full md:w-auto gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg"
              >
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'due', label: dueReviewCount > 0 ? `Due (${dueReviewCount})` : 'Due' },
                    { id: 'unread', label: 'Unread' },
                    { id: 'read', label: 'Read' },
                    { id: 'bookmarked', label: 'Bookmarked' },
                    { id: 'mistakes', label: 'Mistakes' },
                    { id: 'custom', label: 'My Bank' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={bankFilter === tab.id}
                    onClick={() => {
                      setBankFilter(tab.id);
                      emitPracticeUrlSync({ mode: tab.id });
                    }}
                    className={`min-h-[38px] sm:min-h-[32px] px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      bankFilter === tab.id
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                        : 'text-[var(--ink-secondary)] font-medium hover:text-[var(--ink-primary)] border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSubjectFilter('all');
                    setBatchFilter('all');
                    setBankFilter('all');
                    setSearchQuery('');
                    emitPracticeUrlSync({
                      subject: 'all',
                      batchGroup: 'all',
                      mode: 'all',
                      query: '',
                    });
                  }}
                  className="min-h-[36px] sm:min-h-0 px-2.5 py-1 text-xs font-semibold text-[var(--accent-ink)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Reset filters ({activeFilterCount})
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Counter, Progress Bar & Quick Jump Bar */}
      {!focusMode && filteredQuestions.length > 0 && (
        <div className="space-y-2 px-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-tabular text-[var(--ink-secondary)] font-medium">
              <span>
                Question {safeIndex + 1} of {filteredQuestions.length}
              </span>
              {sessionStats.answered > 0 && (() => {
                const sessionWrong = sessionStats.answered - sessionStats.correct;
                const netScore = Number((sessionStats.correct - sessionWrong * 0.5).toFixed(2));
                const wrongPool = sessionWrongIds
                  .map((id) => allQuestions.find((q) => q.id === id))
                  .filter((q): q is McqQuestion => Boolean(q));
                return (
                  <>
                    <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
                    <span className="font-semibold text-[var(--accent-ink)]">
                      Session: {sessionStats.correct}/{sessionStats.answered} (
                      {Math.round((sessionStats.correct / sessionStats.answered) * 100)}%) · Net{' '}
                      {netScore >= 0 ? `+${netScore}` : netScore}
                    </span>
                    {onLaunchModelTest && wrongPool.length > 0 && (
                      <>
                        <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() =>
                            onLaunchModelTest(
                              wrongPool,
                              `Practice Session Mistakes (${wrongPool.length} Qs)`
                            )
                          }
                          className="text-amber-700 dark:text-amber-400 font-semibold hover:underline cursor-pointer"
                        >
                          Retest {wrongPool.length} Wrong
                        </button>
                      </>
                    )}
                  </>
                );
              })()}
              {staleRetainedCount > 0 && (
                <>
                  <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={handleRefreshQueue}
                    className="inline-flex items-center gap-1 text-[var(--accent-ink)] font-semibold hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Refresh queue ({staleRetainedCount} updated)</span>
                  </button>
                </>
              )}
              {shuffledSeed > 0 && (
                <>
                  <span className="mx-1 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setShuffledSeed(0)}
                    className="text-[var(--accent-ink)] font-semibold hover:underline cursor-pointer"
                  >
                    Restore ordered list
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3 w-full sm:w-auto text-xs text-[var(--ink-secondary)] font-medium">
              {studyStyle === 'mcq' && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoAdvance}
                  onClick={handleToggleAutoAdvance}
                  title="Automatically advance to the next question 1 second after a correct answer"
                  className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer select-none ${
                    autoAdvance
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold shadow-2xs'
                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-strong)] text-[var(--ink-secondary)] hover:border-[var(--accent-border)] hover:text-[var(--ink-primary)] font-medium'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                      autoAdvance ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-strong)]'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 rounded-full transition-transform ${
                        autoAdvance
                          ? 'translate-x-3.5 bg-[var(--accent-on-primary)]'
                          : 'translate-x-0.5 bg-[var(--bg-surface)]'
                      }`}
                    />
                  </span>
                  <span>Auto-next</span>
                </button>
              )}
              <span className="hidden xl:inline text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                1–4 Answer · ←/→ Next/Prev · S Save · R Read
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span>Jump to #</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={filteredQuestions.length}
                  value={jumpInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setJumpInput(raw);
                    if (!raw.trim()) return;
                    const next = Number(raw);
                    if (
                      Number.isInteger(next) &&
                      next >= 1 &&
                      next <= filteredQuestions.length
                    ) {
                      cancelAutoAdvance();
                      setCurrentIndex(next - 1);
                      setFlashcardRevealed(false);
                    }
                  }}
                  onBlur={() => setJumpInput(String(safeIndex + 1))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  aria-label="Jump to question number"
                  className="w-16 h-10 sm:h-8 px-2 py-1 text-xs font-mono-tabular border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </div>
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${Math.round(((safeIndex + 1) / filteredQuestions.length) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Question Card */}
      {!activeQuestion ? (
        isLoadingData ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] p-5 sm:p-8 space-y-6" aria-busy="true" aria-label="Loading question bank">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="h-4 w-56 rounded-md ja-skeleton" />
              <div className="flex items-center gap-2">
                <div className="h-8 w-24 rounded-lg ja-skeleton" />
                <div className="h-8 w-20 rounded-lg ja-skeleton" />
                <div className="h-8 w-24 rounded-lg ja-skeleton" />
              </div>
            </div>
            <div className="space-y-2.5 reading-measure">
              <div className="h-6 w-11/12 rounded-lg ja-skeleton" />
              <div className="h-6 w-2/3 rounded-lg ja-skeleton" />
            </div>
            <div className="grid grid-cols-1 gap-3 reading-measure">
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-14 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]/55 px-4 flex items-center gap-3"
                >
                  <div className="w-7 h-7 rounded-lg ja-skeleton shrink-0" />
                  <div className="h-4 w-1/2 rounded-md ja-skeleton" />
                </div>
              ))}
            </div>
            <p className="text-xs text-[var(--ink-muted)] text-center pt-1">
              Loading your question bank &amp; progress...
            </p>
          </div>
        ) : (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-6 sm:p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              {bankFilter === 'due'
                ? 'No questions due for spaced review right now'
                : bankFilter === 'mistakes'
                  ? 'No missed questions in this filter'
                  : 'No questions found in this filter'}
            </p>
            <p className="text-xs text-[var(--ink-secondary)] max-w-md mx-auto">
              {bankFilter === 'due'
                ? 'All previously practiced questions are within their retention window. Practice unread MCQs to build your queue.'
                : bankFilter === 'mistakes'
                  ? 'Great job—every question you missed in this view has been cleared, or try switching subject/stream to All.'
                  : 'Switch to All Questions, clear your search, or add your own custom MCQ above.'}
            </p>
            {activeFilterCount > 0 && !(launchQuestions && launchQuestions.length > 0) && (
              <button
                type="button"
                onClick={() => {
                  setSubjectFilter('all');
                  setBatchFilter('all');
                  setBankFilter('all');
                  setSearchQuery('');
                  emitPracticeUrlSync({
                    subject: 'all',
                    batchGroup: 'all',
                    mode: 'all',
                    query: '',
                  });
                }}
                className="min-h-[40px] inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] hover:bg-[var(--bg-surface-soft)] transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>
        )
      ) : (
        <div
          onTouchStart={(e) => {
            if (e.touches.length !== 1) {
              touchStartRef.current = null;
              return;
            }
            const rawTarget = e.target as Node | null;
            const targetEl =
              rawTarget instanceof HTMLElement ? rawTarget : rawTarget?.parentElement ?? null;
            if (
              targetEl?.closest(
                '[data-no-question-swipe="true"], .bcs-slide-bar, .overflow-x-auto, input, textarea, select, [role="dialog"], [role="alertdialog"]'
              )
            ) {
              touchStartRef.current = null;
              return;
            }
            let node: HTMLElement | null = targetEl;
            while (node && node !== e.currentTarget) {
              const style = window.getComputedStyle(node);
              if (
                (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
                node.scrollWidth > node.clientWidth + 2
              ) {
                touchStartRef.current = null;
                return;
              }
              node = node.parentElement;
            }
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
                handleNext();
              } else {
                handlePrev();
              }
            }
          }}
          onTouchCancel={() => {
            touchStartRef.current = null;
          }}
          className="group/mcq bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] p-4 sm:p-8 flex flex-col gap-5 sm:gap-6"
        >
          {/* Metadata & Action Bar (top on sm+, actions move below options on mobile) */}
          <div className="contents sm:flex sm:flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
            <div className="order-1 sm:order-none min-w-0 flex-1 text-xs text-[var(--ink-secondary)] font-medium leading-relaxed">
              <span className="text-[var(--accent-ink)] font-semibold">
                {SUBJECT_MAP[activeQuestion.subjectId]?.nameBn}
              </span>
              {activeQuestion.bcsBatch && (
                <>
                  <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                  <span className="font-semibold text-[var(--ink-primary)]">{activeQuestion.bcsBatch}</span>
                </>
              )}
              <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
              <RichTextWithLinks text={activeQuestion.source} kind="source" />
              {activeProgress && activeProgress.attempts > 0 && (() => {
                const sched = computeQuestionSchedule(activeProgress);
                return (
                  <>
                    <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {activeProgress.correctCount}/{activeProgress.attempts} right
                    </span>
                    <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                    <span
                      className={`font-mono-tabular font-semibold ${
                        sched.stage === 'relearn' || sched.isDue
                          ? 'text-[var(--warning-ink)]'
                          : sched.stage === 'mastered'
                            ? 'text-[var(--success-ink)]'
                            : 'text-[var(--ink-secondary)]'
                      }`}
                    >
                      {sched.badgeLabel}
                    </span>
                  </>
                );
              })()}
              {activeProgress?.isRead && (
                <>
                  <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                  <span className="font-semibold text-[var(--accent-ink)]">Read</span>
                </>
              )}
              {bankFilter === 'mistakes' && activeProgress && !activeProgress.lastWrong && (
                <>
                  <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                  <span className="font-semibold text-[var(--accent-ink)]">
                    Cleared from Mistakes
                  </span>
                </>
              )}
            </div>

            <div
              data-no-question-swipe="true"
              className="order-5 sm:order-none flex flex-wrap items-center lg:justify-end gap-1.5 sm:gap-2 w-full lg:w-auto lg:max-w-[56%] shrink-0"
            >
              <button
                type="button"
                onClick={() => void handleToggleRead()}
                disabled={readBusyId === activeQuestion.id}
                aria-pressed={Boolean(activeProgress?.isRead)}
                aria-label={activeProgress?.isRead ? 'Mark question as unread' : 'Mark question as read'}
                className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  activeProgress?.isRead ? MCQ_ACTION_THEME.activeEmerald : MCQ_ACTION_THEME.neutral
                }`}
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                <span>{activeProgress?.isRead ? 'Read' : 'Mark as Read'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCheckLatest(activeQuestion, 'verify')}
                disabled={Boolean(verifyLoading[activeQuestion.id])}
                title="Verify latest accuracy against web sources"
                className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.verify}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{verifyLoading[activeQuestion.id] === 'verify' ? 'যাচাই...' : 'Verify'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCheckLatest(activeQuestion, 'short_note')}
                disabled={Boolean(verifyLoading[activeQuestion.id])}
                title="Generate job-exam short note and related topics"
                className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.emeraldHover}`}
              >
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                <span>
                  {verifyLoading[activeQuestion.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
                </span>
              </button>

              <button
                type="button"
                disabled={savingNoteId === activeQuestion.id}
                onClick={() => void handleSaveToNotes()}
                className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                  savedNoteIds[activeQuestion.id]
                    ? MCQ_ACTION_THEME.activeEmerald
                    : MCQ_ACTION_THEME.emeraldHover
                }`}
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>
                  {savingNoteId === activeQuestion.id
                    ? 'Saving...'
                    : savedNoteIds[activeQuestion.id]
                      ? 'Saved to Notes'
                      : 'Save to Notes'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => openEditModal(activeQuestion)}
                aria-label="Edit question"
                className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.neutral}`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                data-haptic="custom"
                onClick={handleBookmark}
                aria-pressed={Boolean(activeProgress?.bookmarked)}
                aria-label={activeProgress?.bookmarked ? 'Remove bookmark' : 'Bookmark question'}
                className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  activeProgress?.bookmarked
                    ? MCQ_ACTION_THEME.activeAmber
                    : MCQ_ACTION_THEME.neutral
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{activeProgress?.bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>

              <button
                type="button"
                onClick={() => setPendingTrashQuestion(activeQuestion)}
                aria-label="Delete question to trash"
                className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg cursor-pointer transition-colors whitespace-nowrap ${MCQ_ACTION_THEME.dangerHover}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {noteStatus && (
            <div
              role="status"
              className="order-2 sm:order-none px-3.5 py-2.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-lg flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--accent-ink)]" />
              <span>{noteStatus}</span>
            </div>
          )}

          {noteError && (
            <div
              role="alert"
              className="order-2 sm:order-none px-3.5 py-2.5 text-xs font-medium text-rose-900 dark:text-rose-100 bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/40 rounded-lg flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700 dark:text-rose-400" />
              <span>{noteError}</span>
            </div>
          )}

          {/* Prompt */}
          <h3 className="order-3 sm:order-none reading-question reading-measure font-semibold text-[var(--ink-primary)]">
            <ShonarBanglaText text={activeQuestion.question} />
          </h3>

          {studyStyle === 'flashcard' ? (
            <div className="order-4 sm:order-none space-y-4">
              {!flashcardRevealed ? (
                <button
                  type="button"
                  data-haptic="custom"
                  onClick={() => {
                    hapticToggle();
                    setFlashcardRevealed(true);
                  }}
                  className="w-full py-8 px-4 sm:py-10 sm:px-6 border border-dashed border-[var(--border-strong)] rounded-xl bg-[var(--bg-surface-soft)]/70 hover:bg-[var(--bg-surface-soft)] hover:border-[var(--accent-border)] text-center transition-colors cursor-pointer"
                >
                  <span className="block text-sm font-semibold text-[var(--ink-primary)]">
                    Recall answer mentally, then click or press Space to reveal
                  </span>
                  <span className="block text-xs text-[var(--ink-muted)] mt-1">
                    Active recall strengthens retention for BCS factual MCQs
                  </span>
                </button>
              ) : (
                <div className="p-4 sm:p-5 bg-[var(--success-bg)]/65 border border-[var(--success-border)]/45 rounded-xl space-y-4">
                  <div className="reading-measure">
                    <div className="text-xs font-semibold text-[var(--success-ink)]">Correct Answer</div>
                    <div className="font-bangla-ui text-lg sm:text-2xl font-semibold text-[var(--ink-primary)] leading-[1.6] mt-1.5 break-words">
                      <ShonarBanglaText
                        text={`(${OPTION_LABELS[activeQuestion.correctIndex]}) ${activeQuestion.options[activeQuestion.correctIndex] ?? ''}`}
                      />
                    </div>
                  </div>
                  <div className="reading-explanation reading-measure text-[var(--ink-primary)] border-t border-[var(--border-hairline)] pt-3 whitespace-pre-line">
                    {activeQuestion.explanation ? (
                      <RichTextWithLinks text={activeQuestion.explanation} kind="link" />
                    ) : (
                      'No explanation provided.'
                    )}
                  </div>
                  {activeQuestion.updatedNote && (
                    <div className="reading-explanation reading-measure text-xs sm:text-sm text-[var(--ink-secondary)] border-t border-[var(--border-hairline)] pt-3">
                      <span className="font-semibold text-[var(--accent-ink)]">Updated Answer Note: </span>
                      <RichTextWithLinks text={activeQuestion.updatedNote} kind="link" />
                    </div>
                  )}
                  <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2">
                    <button
                      type="button"
                      data-haptic="custom"
                      disabled={savingAttempt}
                      onClick={() => handleFlashcardGrade(false)}
                      className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--danger-ink)] bg-[var(--danger-bg)] border border-[var(--danger-border)]/50 hover:brightness-95 rounded-lg cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Needs Review (Mistake Vault)
                    </button>
                    <button
                      type="button"
                      data-haptic="custom"
                      disabled={savingAttempt}
                      onClick={() => handleFlashcardGrade(true)}
                      className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Got It (+1)
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Options */}
              <div className="order-4 sm:order-none grid grid-cols-1 gap-3 reading-measure">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = activeQuestion.correctIndex === idx;
                  const revealed = selectedOption !== null;

                  let styleClass =
                    'bg-[var(--bg-surface-elevated)] border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]/45 hover:shadow-xs';
                  let badgeClass =
                    'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] group-hover/opt:border-[var(--accent-border)] group-hover/opt:bg-[var(--accent-soft)] group-hover/opt:text-[var(--accent-ink)]';
                  if (revealed) {
                    if (isCorrect) {
                      styleClass =
                        'bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--ink-primary)] font-semibold shadow-2xs';
                      badgeClass =
                        'bg-[var(--success-ink)] border-[var(--success-ink)] text-white dark:bg-[var(--success-solid)] dark:border-[var(--success-solid)] dark:text-slate-950';
                    } else if (isSelected && !isCorrect) {
                      styleClass =
                        'bg-[var(--danger-bg)] border-[var(--danger-border)] text-[var(--ink-primary)] font-medium shadow-2xs';
                      badgeClass =
                        'bg-rose-700 border-rose-700 text-white dark:bg-rose-400 dark:border-rose-400 dark:text-slate-950';
                    } else {
                      styleClass =
                        'bg-[var(--bg-surface-soft)]/65 border-[var(--border-hairline)] text-[var(--ink-muted)] opacity-80';
                      badgeClass =
                        'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-muted)]';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      data-haptic="custom"
                      disabled={revealed}
                      onClick={() => handleSelectOption(idx)}
                      className={`group/opt min-h-[56px] w-full px-4 py-3 sm:px-5 sm:py-3.5 text-left border rounded-xl transition-all active:scale-[0.99] flex items-center justify-between gap-2.5 sm:gap-4 cursor-pointer disabled:cursor-default ${styleClass}`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span
                          className={`font-baloo-da w-7 h-7 rounded-lg border text-[14px] font-semibold inline-flex items-center justify-center shrink-0 transition-colors ${badgeClass}`}
                        >
                          {OPTION_LABELS[idx]}
                        </span>
                        <span className="reading-option min-w-0 break-words">
                          <ShonarBanglaText text={opt} />
                        </span>
                      </div>
                      {!revealed && (
                        <kbd
                          aria-hidden="true"
                          className="hidden lg:inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 text-[10px] font-mono-tabular font-semibold rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] text-[var(--ink-muted)] opacity-0 group-hover/opt:opacity-100 transition-opacity shrink-0"
                        >
                          {idx + 1}
                        </kbd>
                      )}
                      {revealed && isCorrect && (
                        <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[var(--success-ink)] whitespace-nowrap shrink-0">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Correct (+1)</span>
                        </span>
                      )}
                      {revealed && isSelected && !isCorrect && (
                        <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[var(--danger-ink)] whitespace-nowrap shrink-0">
                          <XCircle className="w-4 h-4 shrink-0" />
                          <span>Wrong (-0.50)</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {selectedOption !== null && (
                <div className="order-6 sm:order-none p-4 sm:p-6 bg-[var(--bg-surface-elevated)] border border-[var(--accent-border)]/75 rounded-2xl shadow-2xs space-y-3">
                  <div className="reading-measure">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)] mb-1.5">
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Explanation &amp; Context</span>
                    </div>
                    <div className="reading-explanation text-[var(--ink-primary)] whitespace-pre-line">
                      {activeQuestion.explanation ? (
                        <RichTextWithLinks text={activeQuestion.explanation} kind="link" />
                      ) : (
                        'No explanation provided for this custom question.'
                      )}
                    </div>
                  </div>
                  {activeQuestion.updatedNote && (
                    <div className="reading-measure pt-3 border-t border-[var(--border-hairline)]">
                      <div className="text-xs font-semibold text-[var(--accent-ink)] mb-1">
                        Updated Answer Note
                      </div>
                      <div className="reading-explanation text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed whitespace-pre-line">
                        <RichTextWithLinks text={activeQuestion.updatedNote} kind="link" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          <div data-no-question-swipe="true" className="order-7 sm:order-none empty:hidden">
            <AnswerFreshnessPanel
              question={activeQuestion}
              result={verifyResults[activeQuestion.id]}
              loading={Boolean(verifyLoading[activeQuestion.id])}
              loadingMode={verifyLoading[activeQuestion.id] ?? null}
              error={verifyErrors[activeQuestion.id] ?? null}
              applying={applyingVerifyId === activeQuestion.id}
              applied={Boolean(appliedVerifyIds[activeQuestion.id])}
              addingToExplanation={addingExplanationId === activeQuestion.id}
              addedToExplanation={Boolean(addedExplanationIds[activeQuestion.id])}
              onRetry={() =>
                void handleCheckLatest(activeQuestion, verifyLastMode[activeQuestion.id] ?? 'verify')
              }
              onApplyUpdate={() => void handleApplyVerification(activeQuestion)}
              onAddToExplanation={() => void handleAddVerificationToExplanation(activeQuestion)}
              onResultUpdated={(updated) => {
                setVerifyResults((prev) => ({
                  ...prev,
                  [activeQuestion.id]: mergeVerificationResult(prev[activeQuestion.id], updated),
                }));
                setAppliedVerifyIds((prev) => ({ ...prev, [activeQuestion.id]: false }));
                setAddedExplanationIds((prev) => ({ ...prev, [activeQuestion.id]: false }));
              }}
            />
          </div>

          {studyStyle === 'mcq' && autoAdvancePendingId === activeQuestion.id && (
            <div
              data-no-question-swipe="true"
              role="status"
              aria-live="polite"
              className="order-7 sm:order-none rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/70 overflow-hidden"
            >
              <div className="px-3.5 py-2 flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-[var(--accent-ink)]">
                  Correct — advancing to next question…
                </span>
                <button
                  type="button"
                  onClick={cancelAutoAdvance}
                  className="px-2.5 py-1 rounded-md border border-[var(--accent-border)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] font-semibold text-[11px] transition-colors shrink-0 cursor-pointer"
                >
                  Stay here
                </button>
              </div>
              <div className="h-[2.5px] w-full bg-[var(--accent-border)]/35 overflow-hidden">
                <div
                  key={activeQuestion.id}
                  className="h-full w-full bg-[var(--accent-primary)] ja-auto-next-bar"
                />
              </div>
            </div>
          )}

          {/* Navigation Controls & Keyboard/Swipe Hints */}
          <div
            data-no-question-swipe="true"
            className="order-8 sm:order-none pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2.5 sm:gap-3"
          >
            <button
              type="button"
              data-haptic="custom"
              onClick={handlePrev}
              disabled={safeIndex === 0}
              className="flex-1 sm:flex-initial min-h-[48px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.98] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <span className="hidden xl:inline text-xs text-[var(--ink-muted)] font-medium text-center">
              {studyStyle === 'mcq'
                ? 'Shortcuts: 1–4 Answer · ←/→ Navigate · S Save · R Read'
                : 'Shortcuts: Space Reveal · ←/→ Navigate · S Save · R Read'}
            </span>

            <button
              type="button"
              data-haptic="custom"
              onClick={handleNext}
              disabled={safeIndex >= filteredQuestions.length - 1}
              className="flex-1 sm:flex-initial min-h-[48px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.98] cursor-pointer"
            >
              Next Question
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <p className="order-9 sm:hidden text-center text-[11px] text-[var(--ink-muted)]">
            Tip: Swipe left or right to switch questions
          </p>
        </div>
      )}

      {/* Add Custom MCQ Modal */}
      {showAddForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4 bg-black/55 dark:bg-black/75 backdrop-blur-[2px]"
          onClick={() => !formBusy && setShowAddForm(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="practice-add-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-elevated)]"
          >
            <form onSubmit={handleCreateQuestion} className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
                <h3
                  id="practice-add-title"
                  className="text-base sm:text-lg font-bold text-[var(--ink-primary)]"
                >
                  Save Personal MCQ to Your Bank
                </h3>
                <button
                  type="button"
                  disabled={formBusy}
                  onClick={() => setShowAddForm(false)}
                  aria-label="Close modal"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer shrink-0 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">Subject</span>
                  <select
                    value={cSubject}
                    onChange={(e) => setCSubject(e.target.value as SubjectId)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  >
                    {BCS_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameBn} ({s.nameEn})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">Source Reference</span>
                  <input
                    type="text"
                    value={cSource}
                    onChange={(e) => setCSource(e.target.value)}
                    placeholder="e.g. 44th BCS / MP3 Digest"
                    className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">Question Text</span>
                <textarea
                  required
                  rows={2}
                  value={cQuestion}
                  onChange={(e) => setCQuestion(e.target.value)}
                  placeholder="Write the MCQ question in Bangla or English..."
                  className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { val: cOpt0, set: setCOpt0, label: 'Option ক (A)' },
                  { val: cOpt1, set: setCOpt1, label: 'Option খ (B)' },
                  { val: cOpt2, set: setCOpt2, label: 'Option গ (C)' },
                  { val: cOpt3, set: setCOpt3, label: 'Option ঘ (D)' },
                ].map((opt, idx) => (
                  <label key={opt.label} className="block">
                    <span className="text-xs font-semibold text-[var(--ink-secondary)]">{opt.label}</span>
                    <input
                      type="text"
                      required
                      value={opt.val}
                      onChange={(e) => opt.set(e.target.value)}
                      className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                    />
                    <span className="sr-only">Index {idx}</span>
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">Correct Answer</span>
                  <select
                    value={cCorrect}
                    onChange={(e) => setCCorrect(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  >
                    <option value={0}>Option (ক) A</option>
                    <option value={1}>Option (খ) B</option>
                    <option value={2}>Option (গ) C</option>
                    <option value={3}>Option (ঘ) D</option>
                  </select>
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                    Explanation / Short Note
                  </span>
                  <input
                    type="text"
                    value={cExplanation}
                    onChange={(e) => setCExplanation(e.target.value)}
                    placeholder="Key fact or mnemonic to remember..."
                    className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                </label>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/40 text-xs text-rose-900 dark:text-rose-100 flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700 dark:text-rose-400" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  disabled={formBusy}
                  onClick={() => setShowAddForm(false)}
                  className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] rounded-lg cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formBusy}
                  className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {formBusy ? 'Saving...' : 'Save Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Question Modal */}
      {editingQuestion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4 bg-black/55 dark:bg-black/75 backdrop-blur-[2px]"
          onClick={() => !editBusy && setEditingQuestion(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="practice-edit-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-elevated)]"
          >
            <form onSubmit={handleSaveEditQuestion} className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
                <h3
                  id="practice-edit-title"
                  className="text-base sm:text-lg font-bold text-[var(--ink-primary)]"
                >
                  Edit Question &amp; Answer
                </h3>
                <button
                  type="button"
                  disabled={editBusy}
                  onClick={() => setEditingQuestion(null)}
                  aria-label="Close edit modal"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer shrink-0 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">Subject</span>
                  <select
                    value={editSubject}
                    onChange={(e) => setEditSubject(e.target.value as SubjectId)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  >
                    {BCS_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameBn} ({s.nameEn})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">Cycle / Exam</span>
                  <input
                    type="text"
                    value={editBatch}
                    onChange={(e) => setEditBatch(e.target.value)}
                    placeholder="e.g. 46th BCS"
                    className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">Source</span>
                  <input
                    type="text"
                    value={editSource}
                    onChange={(e) => setEditSource(e.target.value)}
                    placeholder="e.g. PSC Official / Digest"
                    className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">Question Text</span>
                <textarea
                  required
                  rows={2}
                  value={editQuestionText}
                  onChange={(e) => setEditQuestionText(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { val: editOpt0, set: setEditOpt0, label: 'Option ক (A)' },
                  { val: editOpt1, set: setEditOpt1, label: 'Option খ (B)' },
                  { val: editOpt2, set: setEditOpt2, label: 'Option গ (C)' },
                  { val: editOpt3, set: setEditOpt3, label: 'Option ঘ (D)' },
                ].map((opt) => (
                  <label key={opt.label} className="block">
                    <span className="text-xs font-semibold text-[var(--ink-secondary)]">{opt.label}</span>
                    <input
                      type="text"
                      required
                      value={opt.val}
                      onChange={(e) => opt.set(e.target.value)}
                      className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">Correct Answer</span>
                  <select
                    value={editCorrect}
                    onChange={(e) => setEditCorrect(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  >
                    <option value={0}>Option (ক) A</option>
                    <option value={1}>Option (খ) B</option>
                    <option value={2}>Option (গ) C</option>
                    <option value={3}>Option (ঘ) D</option>
                  </select>
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                    Updated Fact / Amendment Note
                  </span>
                  <input
                    type="text"
                    value={editUpdatedNote}
                    onChange={(e) => setEditUpdatedNote(e.target.value)}
                    placeholder="Optional statutory or current-affairs update..."
                    className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Explanation &amp; Memory Hook
                </span>
                <textarea
                  rows={2}
                  value={editExplanation}
                  onChange={(e) => setEditExplanation(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </label>

              {editError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/40 text-xs text-rose-900 dark:text-rose-100 flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700 dark:text-rose-400" />
                  <span>{editError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  disabled={editBusy}
                  onClick={() => setEditingQuestion(null)}
                  className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] rounded-lg cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editBusy}
                  className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {editBusy ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Alert Modal */}
      {pendingTrashQuestion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-black/55 dark:bg-black/75 backdrop-blur-[2px]"
          onClick={() => !trashBusy && setPendingTrashQuestion(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="practice-delete-title"
            aria-describedby="practice-delete-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-elevated)] p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl border border-rose-300 dark:border-rose-500/35 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h3
                    id="practice-delete-title"
                    className="text-base font-bold text-[var(--ink-primary)]"
                  >
                    Move Question to Trash?
                  </h3>
                  <p
                    id="practice-delete-desc"
                    className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed"
                  >
                    This removes the question from active Practice, Model Tests, and Question Bank.
                    You can restore it anytime from Question Bank → Trash.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={trashBusy}
                aria-label="Close confirmation dialog"
                onClick={() => setPendingTrashQuestion(null)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-xs sm:text-sm text-[var(--ink-primary)] line-clamp-3">
              <ShonarBanglaText text={pendingTrashQuestion.question} />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={trashBusy}
                onClick={() => setPendingTrashQuestion(null)}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] rounded-xl cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={trashBusy}
                onClick={() => void handleConfirmMoveToTrash()}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 disabled:opacity-50 rounded-xl cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{trashBusy ? 'Moving...' : 'Move to Trash'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
