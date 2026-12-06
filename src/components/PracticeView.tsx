'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  mergeVerificationIntoExplanation,
  mergeVerificationResult,
  moveQuestionToTrash,
  recordQuestionAttempt,
  saveBankQuestion,
  saveStudyNote,
  toggleQuestionBookmark,
  toggleQuestionRead,
} from '@/src/lib/bcsStore';
import { getStoredAiProvider } from '@/src/lib/aiProvider';
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';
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

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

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
  const [studyStyle, setStudyStyle] = useState<'mcq' | 'flashcard'>(initialStyle);
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [batchFilter, setBatchFilter] = useState<'all' | BcsBatchGroup>(initialBatchGroup);
  const [bankFilter, setBankFilter] = useState<PracticeFilterMode>(initialMode);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortOrder, setSortOrder] = useState<'unattempted' | 'default' | 'weakest'>('unattempted');
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [shuffledSeed, setShuffledSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionAnswersById, setSessionAnswersById] = useState<Record<string, number>>({});
  const [sessionRetainedIds, setSessionRetainedIds] = useState<Record<string, true>>({});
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

  const baseQuestions = useMemo(() => {
    if (launchQuestions && launchQuestions.length > 0) {
      return launchQuestions
        .filter((q) => {
          const prog = questionProgress[q.id];
          return !prog?.trashed && !prog?.purged;
        })
        .map((q) => questionOverrides[q.id] ?? q);
    }
    const needle = searchQuery.trim().toLowerCase();
    return allQuestions.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (batchFilter !== 'all' && q.batchGroup !== batchFilter) return false;
      const prog = questionProgress[q.id];
      const isRetained = Boolean(sessionRetainedIds[q.id]);
      if (!isRetained) {
        if (bankFilter === 'unread' && prog?.isRead) return false;
        if (bankFilter === 'read' && !prog?.isRead) return false;
        if (bankFilter === 'bookmarked' && !prog?.bookmarked) return false;
        if (bankFilter === 'mistakes' && !prog?.lastWrong) return false;
      }
      if (bankFilter === 'custom' && !q.isCustom) return false;
      if (needle) {
        const hay = [
          q.question,
          ...q.options,
          q.explanation,
          q.updatedNote ?? '',
          q.bcsBatch ?? '',
          q.source,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [
    launchQuestions,
    allQuestions,
    questionOverrides,
    subjectFilter,
    batchFilter,
    bankFilter,
    searchQuery,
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

    if (sortOrder === 'unattempted') {
      const unseen: McqQuestion[] = [];
      const seen: McqQuestion[] = [];
      for (const q of baseQuestions) {
        const prog = questionProgress[q.id];
        if (!prog || prog.attempts === 0) {
          unseen.push(q);
        } else {
          seen.push(q);
        }
      }
      return [...unseen, ...seen];
    }

    if (sortOrder === 'weakest') {
      return [...baseQuestions].sort((a, b) => {
        const pa = questionProgress[a.id];
        const pb = questionProgress[b.id];
        const wa = pa?.lastWrong ? 2 : pa && pa.attempts > 0 && pa.correctCount < pa.attempts ? 1 : 0;
        const wb = pb?.lastWrong ? 2 : pb && pb.attempts > 0 && pb.correctCount < pb.attempts ? 1 : 0;
        if (wb !== wa) return wb - wa;
        const ra = pa && pa.attempts > 0 ? pa.correctCount / pa.attempts : 0.5;
        const rb = pb && pb.attempts > 0 ? pb.correctCount / pb.attempts : 0.5;
        return ra - rb;
      });
    }

    return baseQuestions;
  }, [baseQuestions, shuffledSeed, sortOrder, questionProgress, launchQuestions]);

  useEffect(() => {
    setCurrentIndex(0);
    setSessionAnswersById({});
    setSessionRetainedIds({});
    setFlashcardRevealed(false);
    setNoteStatus(null);
    setNoteError(null);
  }, [subjectFilter, batchFilter, bankFilter, searchQuery, launchQuestions]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));
  const activeQuestion = filteredQuestions[safeIndex];
  const activeProgress = activeQuestion ? questionProgress[activeQuestion.id] : undefined;
  const selectedOption = activeQuestion ? (sessionAnswersById[activeQuestion.id] ?? null) : null;

  // Retain the currently visible question during mutable progress filters (mistakes/unread/read/bookmarked)
  // so toggling Read/Bookmark or answering a mistake right never vanishes the card mid-review.
  useEffect(() => {
    if (!activeQuestion) return;
    if (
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
    setSessionRetainedIds({});
    setSessionAnswersById({});
    setCurrentIndex(0);
    setFlashcardRevealed(false);
    setNoteStatus(null);
    setNoteError(null);
  }, []);

  const handleSelectOption = useCallback(
    async (optionIdx: number) => {
      if (!user || !activeQuestion || selectedOption !== null || savingAttempt) return;
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
      const qId = activeQuestion.id;
      const isCorrect = optionIdx === activeQuestion.correctIndex;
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
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          autoAdvanceTimerRef.current = null;
          setCurrentIndex((idx) => Math.min(filteredQuestions.length - 1, idx + 1));
          setFlashcardRevealed(false);
          setNoteStatus(null);
          setNoteError(null);
        }, 900);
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
      retainQuestionId,
      autoAdvance,
      safeIndex,
      filteredQuestions.length,
    ]
  );

  const handleBookmark = useCallback(async () => {
    if (!user || !activeQuestion) return;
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
  }, [user, activeQuestion, activeProgress, retainQuestionId]);

  const handleToggleRead = useCallback(async () => {
    if (!user || !activeQuestion || readBusyId === activeQuestion.id) return;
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
  }, [user, activeQuestion, activeProgress, readBusyId, retainQuestionId]);

  const handleNext = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (safeIndex < filteredQuestions.length - 1) {
      setCurrentIndex(safeIndex + 1);
      setFlashcardRevealed(false);
      setNoteStatus(null);
      setNoteError(null);
    }
  }, [safeIndex, filteredQuestions.length]);

  const handlePrev = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
      setFlashcardRevealed(false);
      setNoteStatus(null);
      setNoteError(null);
    }
  }, [safeIndex]);

  const handleFlashcardGrade = async (known: boolean) => {
    if (!user || !activeQuestion || savingAttempt) return;
    const qId = activeQuestion.id;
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
    setSavingNoteId(activeQuestion.id);
    setNoteError(null);
    setNoteStatus(null);
    try {
      const label = OPTION_LABELS[activeQuestion.correctIndex] ?? 'A';
      const content = [
        `Question (${activeQuestion.bcsBatch ?? activeQuestion.source}): ${activeQuestion.question}`,
        `Correct Answer: (${label}) ${activeQuestion.options[activeQuestion.correctIndex]}`,
        activeQuestion.explanation ? `Explanation: ${activeQuestion.explanation}` : '',
        activeQuestion.updatedNote ? `Updated Note: ${activeQuestion.updatedNote}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      await saveStudyNote(user.uid, {
        subjectId: activeQuestion.subjectId,
        title: activeQuestion.question.slice(0, 90),
        content,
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
    setEditingQuestion(q);
    setEditSubject(q.subjectId);
    setEditBatch(q.bcsBatch ?? (q.isCustom ? 'My Bank' : 'BCS Archive'));
    setEditBatchGroup(q.batchGroup ?? 'custom');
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
        batchGroup: editBatchGroup,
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
          provider: getStoredAiProvider(),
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
      await saveBankQuestion(user.uid, {
        id: q.id,
        subjectId: q.subjectId,
        bcsBatch: q.bcsBatch || 'BCS Archive',
        batchGroup: q.batchGroup ?? '45th-50th',
        question: q.question,
        options: q.options,
        correctIndex: verdict.suggestedCorrectIndex,
        explanation: q.explanation,
        source: q.source,
        updatedNote: `[সর্বশেষ যাচাইকৃত ${getDhakaDateKey()}] ${verdict.latestFacts}`,
        isCustom: Boolean(q.isCustom),
        existsInDb: Boolean(q.inDatabase),
      });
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
      const mergedExplanation = mergeVerificationIntoExplanation(
        q.explanation,
        verdict,
        getDhakaDateKey()
      );
      await saveBankQuestion(user.uid, {
        id: q.id,
        subjectId: q.subjectId,
        bcsBatch: q.bcsBatch || 'BCS Archive',
        batchGroup: q.batchGroup ?? '45th-50th',
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: mergedExplanation,
        source: q.source,
        updatedNote: q.updatedNote ?? '',
        isCustom: Boolean(q.isCustom),
        existsInDb: Boolean(q.inDatabase),
      });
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
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
        <div className="hidden lg:block">
          <h2 className="font-display text-2xl font-bold text-[#242B26] dark:text-[#D5DFDA]">
            BCS MCQ Practice &amp; Rapid Flashcards
          </h2>
          <p className="text-sm text-[#3E4841] dark:text-[#AABAB3] mt-1">
            Practice subject-wise questions, flip rapid recall flashcards, and save key explanations
            to your revision notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2 w-full lg:w-auto min-w-0">
          <div className="flex items-center gap-1 p-1 bg-slate-200/85 dark:bg-[#1E2E36] border border-slate-300/70 dark:border-[#2A3E48] rounded-xl sm:rounded-lg">
            <button
              type="button"
              onClick={() => {
                setStudyStyle('mcq');
                emitPracticeUrlSync({ style: 'mcq' });
              }}
              className={`min-h-[36px] px-3 py-1.5 text-xs rounded-lg sm:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyStyle === 'mcq'
                  ? 'bg-[#F2F3ED] text-[#242B26] font-semibold shadow-sm dark:bg-[#1B3731] dark:border dark:border-[#2D5B4E] dark:text-[#68BC95] dark:shadow-none'
                  : 'text-[#3E4841] font-medium dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#D5DFDA]'
              }`}
            >
              MCQ
            </button>
            <button
              type="button"
              onClick={() => {
                setStudyStyle('flashcard');
                emitPracticeUrlSync({ style: 'flashcard' });
              }}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg sm:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyStyle === 'flashcard'
                  ? 'bg-[#F2F3ED] text-[#242B26] font-semibold shadow-sm dark:bg-[#1B3731] dark:border dark:border-[#2D5B4E] dark:text-[#68BC95] dark:shadow-none'
                  : 'text-[#3E4841] font-medium dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#D5DFDA]'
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
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950 dark:bg-[#1B3731] dark:border-[#2D5B4E] dark:text-[#68BC95]'
                    : 'bg-[#F2F3ED] border-slate-300 text-[#2F3832] dark:bg-[#1E2E36] dark:border-[#324753] dark:text-[#D5DFDA]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-[#2C684C] text-white dark:bg-[#4FA67F] dark:text-[#0F191C] text-[10px] font-mono-tabular font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setShuffledSeed((s) => s + 1);
                setCurrentIndex(0);
                setFlashcardRevealed(false);
              }}
              aria-label="Shuffle questions"
              title="Shuffle questions"
              className="lg:hidden min-h-[40px] w-10 inline-flex items-center justify-center text-[#2F3832] dark:text-[#D5DFDA] bg-[#F2F3ED] dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] hover:dark:bg-[#273C46] rounded-xl active:scale-95 transition-all shrink-0 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setShowAddForm(true);
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold text-white dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="sm:hidden">Add</span>
              <span className="hidden sm:inline">Add Custom MCQ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Launched Filtered Banner */}
      {launchQuestions && launchQuestions.length > 0 && (
        <div className="bg-emerald-50 dark:bg-[#1B3731]/75 border border-emerald-300 dark:border-[#2D5B4E] rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-emerald-950 dark:text-[#CBE0D7]">
            <span className="font-semibold text-emerald-900 dark:text-[#68BC95]">Focused Question Set:</span>{' '}
            <span>{launchLabel ?? 'Filtered Question Bank'}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono-tabular">{launchQuestions.length} questions loaded</span>
          </div>
          {onClearLaunch && (
            <button
              type="button"
              onClick={onClearLaunch}
              className="text-xs font-semibold text-emerald-900 dark:text-[#68BC95] hover:underline whitespace-nowrap cursor-pointer"
            >
              Return to Full Bank
            </button>
          )}
        </div>
      )}

      {/* Filter Bar (Collapsible on Mobile) */}
      {!(launchQuestions && launchQuestions.length > 0) && (
        <div
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          } bg-[#F2F3ED] dark:bg-[#18252B] border border-[#CFD4C9] dark:border-[#2A3E48] rounded-xl p-3.5 sm:p-4 space-y-3`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 min-w-0">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 min-w-0 w-full lg:w-auto">
              <select
                value={subjectFilter}
                onChange={(e) => {
                  const next = e.target.value as SubjectId | 'all';
                  setSubjectFilter(next);
                  emitPracticeUrlSync({ subject: next });
                }}
                aria-label="Filter questions by subject"
                className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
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
                className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
              >
                <option value="all">All Streams (BCS, PSC &amp; Other Exams)</option>
                <option value="psc-non-cadre">PSC Non-BCS Exams (Out of BCS)</option>
                <option value="other-exams">Other Exams (Bank, Primary, NTRCA, Judicial &amp; GK)</option>
                <option value="live-mcq">Live MCQ Bank (07 Oct &amp; 18 Nov 2022)</option>
                <option value="45th-50th">45th–50th BCS (Latest &amp; Updated)</option>
                <option value="35th-44th">35th–44th BCS (New Syllabus)</option>
                <option value="10th-34th">10th–34th BCS (Classic Archive)</option>
              </select>

              <div className="bcs-slide-bar w-full lg:w-auto gap-1 p-1 bg-slate-200/85 dark:bg-[#1E2E36] border border-slate-300/70 dark:border-[#2A3E48] rounded-lg">
                {(
                  [
                    { id: 'all', label: 'All' },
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
                    onClick={() => {
                      setBankFilter(tab.id);
                      emitPracticeUrlSync({ mode: tab.id });
                    }}
                    className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      bankFilter === tab.id
                        ? 'bg-[#F2F3ED] text-[#242B26] font-semibold shadow-sm dark:bg-[#1B3731] dark:border dark:border-[#2D5B4E] dark:text-[#68BC95] dark:shadow-none'
                        : 'text-[#3E4841] font-medium dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#D5DFDA]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value as 'unattempted' | 'default' | 'weakest');
                  setShuffledSeed(0);
                  setCurrentIndex(0);
                }}
                aria-label="Queue priority order"
                className="px-2.5 py-2 text-xs border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#2F3832] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
              >
                <option value="unattempted">Unattempted First</option>
                <option value="weakest">Weakest First</option>
                <option value="default">Archive Order</option>
              </select>

              <div className="relative flex-1 sm:w-48">
                <Search className="w-4 h-4 text-[#68736C] dark:text-[#83948E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-[#68736C] dark:placeholder:text-[#83948E] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setShuffledSeed((s) => s + 1);
                  setCurrentIndex(0);
                  setFlashcardRevealed(false);
                }}
                title="Shuffle question order"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#2F3832] dark:text-[#D5DFDA] bg-[#F2F3ED] dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Counter, Progress Bar & Quick Jump Bar */}
      {filteredQuestions.length > 0 && (
        <div className="space-y-2 px-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-tabular text-[#525D56] dark:text-[#AABAB3] font-medium">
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
                    <span className="text-slate-400 dark:text-[#83948E]" aria-hidden="true">·</span>
                    <span className="font-semibold text-emerald-800 dark:text-[#68BC95]">
                      Session: {sessionStats.correct}/{sessionStats.answered} (
                      {Math.round((sessionStats.correct / sessionStats.answered) * 100)}%) · Net{' '}
                      {netScore >= 0 ? `+${netScore}` : netScore}
                    </span>
                    {onLaunchModelTest && wrongPool.length > 0 && (
                      <>
                        <span className="text-slate-400 dark:text-[#83948E]" aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() =>
                            onLaunchModelTest(
                              wrongPool,
                              `Practice Session Mistakes (${wrongPool.length} Qs)`
                            )
                          }
                          className="text-amber-800 dark:text-[#D6AA5E] font-semibold hover:underline cursor-pointer"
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
                  <span className="text-slate-400 dark:text-[#83948E]" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={handleRefreshQueue}
                    className="inline-flex items-center gap-1 text-emerald-800 dark:text-[#68BC95] font-semibold hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Refresh queue ({staleRetainedCount} updated)</span>
                  </button>
                </>
              )}
              {shuffledSeed > 0 && (
                <>
                  <span className="mx-1" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setShuffledSeed(0)}
                    className="text-emerald-800 dark:text-[#68BC95] font-semibold hover:underline cursor-pointer"
                  >
                    Restore ordered list
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-[#525D56] dark:text-[#AABAB3] font-medium">
              {studyStyle === 'mcq' && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoAdvance}
                    onChange={(e) => setAutoAdvance(e.target.checked)}
                    className="rounded border-slate-300 dark:border-[#324753] text-emerald-700 focus:ring-emerald-700"
                  />
                  <span>Auto-next</span>
                </label>
              )}
              <span className="hidden xl:inline text-[11px] font-mono-tabular text-[#68736C] dark:text-[#83948E]">
                1–4 Answer · ←/→ Next/Prev · S Save · R Read
              </span>
              <div className="flex items-center gap-2">
                <span>Jump to #</span>
                <input
                  type="number"
                  min={1}
                  max={filteredQuestions.length}
                  value={safeIndex + 1}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    if (!Number.isNaN(next) && next >= 1 && next <= filteredQuestions.length) {
                      setCurrentIndex(next - 1);
                      setFlashcardRevealed(false);
                    }
                  }}
                  aria-label="Jump to question number"
                  className="w-16 px-2 py-1 text-xs font-mono-tabular border border-slate-300 dark:border-[#324753] rounded-md bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                />
              </div>
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#1E2E36] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2C684C] dark:bg-[#4FA67F] transition-all duration-300"
              style={{ width: `${Math.round(((safeIndex + 1) / filteredQuestions.length) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Question Card */}
      {!activeQuestion ? (
        isLoadingData ? (
          <div className="bg-[#F2F3ED] dark:bg-[#18252B] border border-slate-300/90 dark:border-[#2A3E48] rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA]">
              Loading your question bank &amp; progress...
            </p>
            <p className="text-xs text-[#525D56] dark:text-[#83948E] mt-1.5">
              Syncing archived MCQs and your mistake history.
            </p>
          </div>
        ) : (
          <div className="bg-[#F2F3ED] dark:bg-[#18252B] border border-slate-300/90 dark:border-[#2A3E48] rounded-xl p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA]">
              {bankFilter === 'mistakes'
                ? 'No missed questions in this filter'
                : 'No questions found in this filter'}
            </p>
            <p className="text-xs text-[#525D56] dark:text-[#83948E] max-w-md mx-auto">
              {bankFilter === 'mistakes'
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
                className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-[#324753] bg-[#E2E5DC] dark:bg-[#1E2E36] text-[#2F3832] dark:text-[#68BC95] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] transition-colors cursor-pointer"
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
          className="bg-[#F2F3ED] dark:bg-[#18252B] border border-[#CFD4C9] dark:border-[#2A3E48] rounded-xl p-4 sm:p-8 flex flex-col gap-5 sm:gap-6"
        >
          {/* Metadata & Action Bar (top-right on sm+, actions move below question on mobile) */}
          <div className="contents sm:flex sm:flex-wrap sm:items-start sm:justify-between sm:gap-4">
            <div className="order-1 sm:order-none text-xs text-[#525D56] dark:text-[#AABAB3] font-medium">
              <span className="text-emerald-800 dark:text-[#68BC95] font-semibold">
                {SUBJECT_MAP[activeQuestion.subjectId]?.nameBn}
              </span>
              {activeQuestion.bcsBatch && (
                <>
                  <span className="mx-2 text-slate-400 dark:text-[#83948E]" aria-hidden="true">·</span>
                  <span className="font-semibold text-[#2F3832] dark:text-[#D5DFDA]">{activeQuestion.bcsBatch}</span>
                </>
              )}
              <span className="mx-2 text-slate-400 dark:text-[#83948E]" aria-hidden="true">·</span>
              <RichTextWithLinks text={activeQuestion.source} kind="source" />
              {activeProgress && activeProgress.attempts > 0 && (
                <>
                  <span className="mx-2 text-slate-400 dark:text-[#83948E]" aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {activeProgress.correctCount}/{activeProgress.attempts} right
                  </span>
                </>
              )}
              {activeProgress?.isRead && (
                <>
                  <span className="mx-2 text-slate-400 dark:text-[#83948E]" aria-hidden="true">·</span>
                  <span className="font-semibold text-emerald-800 dark:text-[#68BC95]">Read</span>
                </>
              )}
              {bankFilter === 'mistakes' && activeProgress && !activeProgress.lastWrong && (
                <>
                  <span className="mx-2 text-slate-400 dark:text-[#83948E]" aria-hidden="true">·</span>
                  <span className="font-semibold text-emerald-800 dark:text-[#68BC95]">
                    Cleared from Mistakes
                  </span>
                </>
              )}
            </div>

            <div
              data-no-question-swipe="true"
              className="order-5 sm:order-none bcs-slide-bar sm:flex-wrap sm:justify-end gap-2 w-full sm:w-auto shrink-0"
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
                <BookOpen className="w-3.5 h-3.5 text-emerald-700 dark:text-[#68BC95]" />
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
                onClick={handleBookmark}
                aria-label="Bookmark question"
                className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  activeProgress?.bookmarked
                    ? MCQ_ACTION_THEME.activeAmber
                    : MCQ_ACTION_THEME.neutral
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {activeProgress?.bookmarked ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={() => setPendingTrashQuestion(activeQuestion)}
                aria-label="Delete question to trash"
                className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border rounded-lg cursor-pointer transition-colors whitespace-nowrap ${MCQ_ACTION_THEME.dangerHover}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {noteStatus && (
            <div className="order-2 sm:order-none px-3.5 py-2.5 text-xs font-medium text-emerald-950 dark:text-[#CBE0D7] bg-emerald-50 dark:bg-[#1B3731] border border-emerald-300 dark:border-[#2D5B4E] rounded-lg flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 dark:text-[#68BC95]" />
              <span>{noteStatus}</span>
            </div>
          )}

          {noteError && (
            <div className="order-2 sm:order-none px-3.5 py-2.5 text-xs font-medium text-rose-900 dark:text-[#FFE4E6] bg-rose-50 dark:bg-[#2E2024] border border-rose-300 dark:border-[#D2838E]/70 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#D2838E]" />
              <span>{noteError}</span>
            </div>
          )}

          {/* Prompt */}
          <h3 className="order-3 sm:order-none text-[18px] sm:text-[21px] font-semibold text-[#242B26] dark:text-[#D5DFDA] leading-[1.65]">
            <ShonarBanglaText text={activeQuestion.question} />
          </h3>

          {studyStyle === 'flashcard' ? (
            <div className="order-4 sm:order-none space-y-4">
              {!flashcardRevealed ? (
                <button
                  type="button"
                  onClick={() => setFlashcardRevealed(true)}
                  className="w-full py-10 px-6 border border-dashed border-slate-400 dark:border-[#324753] rounded-xl bg-[#E2E5DC]/70 dark:bg-[#1E2E36] hover:bg-[#E2E5DC] dark:hover:bg-[#22343D] hover:dark:border-[#68BC95]/60 text-center transition-colors cursor-pointer"
                >
                  <span className="block text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA]">
                    Recall answer mentally, then click or press Space to reveal
                  </span>
                  <span className="block text-xs text-[#525D56] dark:text-[#83948E] mt-1">
                    Active recall strengthens retention for BCS factual MCQs
                  </span>
                </button>
              ) : (
                <div className="p-5 bg-emerald-50/75 dark:bg-[#1B3731]/75 border border-emerald-300 dark:border-[#2D5B4E] rounded-xl space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-emerald-900 dark:text-[#68BC95]">Correct Answer</div>
                    <div className="font-shonar-bangla text-xl sm:text-2xl font-semibold text-[#242B26] dark:text-[#D5DFDA] leading-[1.6] mt-1.5">
                      ({OPTION_LABELS[activeQuestion.correctIndex]}){' '}
                      {activeQuestion.options[activeQuestion.correctIndex]}
                    </div>
                  </div>
                  <div className="text-[14px] sm:text-[15px] text-[#2F3832] dark:text-[#AABAB3] leading-[1.7] border-t border-emerald-200/90 dark:border-[#2A3E48] pt-3 whitespace-pre-line">
                    {activeQuestion.explanation ? (
                      <RichTextWithLinks text={activeQuestion.explanation} kind="link" />
                    ) : (
                      'No explanation provided.'
                    )}
                  </div>
                  {activeQuestion.updatedNote && (
                    <div className="text-xs text-emerald-950 dark:text-[#CBE0D7] border-t border-emerald-200/90 dark:border-[#2A3E48] pt-3">
                      <span className="font-semibold dark:text-[#68BC95]">Updated Answer Note: </span>
                      <RichTextWithLinks text={activeQuestion.updatedNote} kind="link" />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      disabled={savingAttempt}
                      onClick={() => handleFlashcardGrade(false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-800 dark:text-[#FFE4E6] bg-[#F2F3ED] dark:bg-[#2E2024] border border-rose-300 dark:border-[#D2838E]/70 hover:bg-rose-50 dark:hover:bg-[#352429] rounded-lg cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Needs Review (Mistake Vault)
                    </button>
                    <button
                      type="button"
                      disabled={savingAttempt}
                      onClick={() => handleFlashcardGrade(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] rounded-lg cursor-pointer"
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
              <div className="order-4 sm:order-none grid grid-cols-1 gap-3">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = activeQuestion.correctIndex === idx;
                  const revealed = selectedOption !== null;

                  let styleClass =
                    'bg-[#F2F3ED] border-slate-300 text-[#242B26] hover:border-emerald-600 hover:bg-emerald-50/50 dark:bg-[#1E2E36] dark:border-[#324753] dark:text-[#D5DFDA] dark:hover:border-[#68BC95]/70 dark:hover:bg-[#22343D]';
                  if (revealed) {
                    if (isCorrect) {
                      styleClass =
                        'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold dark:bg-[#1B3731] dark:border-[#68BC95] dark:text-[#CBE0D7]';
                    } else if (isSelected && !isCorrect) {
                      styleClass =
                        'bg-rose-50 border-rose-500 text-rose-950 font-medium dark:bg-[#2E2024] dark:border-2 dark:border-[#D2838E] dark:text-[#FFE4E6]';
                    } else {
                      styleClass =
                        'bg-[#E2E5DC]/80 border-slate-300/80 text-[#3E4841] dark:bg-[#18252B] dark:border-[#2A3E48] dark:text-[#83948E]';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleSelectOption(idx)}
                      className={`min-h-[56px] w-full px-4 py-3.5 sm:px-5 sm:py-4 text-left border rounded-xl transition-all active:scale-[0.99] flex items-center justify-between gap-3 sm:gap-4 cursor-pointer disabled:cursor-default ${styleClass}`}
                    >
                      <div className="flex items-baseline gap-3.5">
                        <span
                          className={`font-shonar-bangla text-[16px] sm:text-[17px] font-semibold shrink-0 ${
                            revealed && isCorrect
                              ? 'text-emerald-800 dark:text-[#68BC95]'
                              : revealed && isSelected && !isCorrect
                                ? 'text-rose-700 dark:text-[#D2838E]'
                                : 'text-[#525D56] dark:text-[#83948E]'
                          }`}
                        >
                          ({OPTION_LABELS[idx]})
                        </span>
                        <span className="font-shonar-bangla text-[17px] sm:text-[19px] leading-[1.65]">
                          {opt}
                        </span>
                      </div>
                      {revealed && isCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-[#68BC95] shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                          Correct (+1)
                        </span>
                      )}
                      {revealed && isSelected && !isCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-[#D2838E] shrink-0">
                          <XCircle className="w-4 h-4" />
                          Wrong (-0.50)
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {selectedOption !== null && (
                <div className="order-6 sm:order-none p-4 sm:p-5 bg-emerald-50/55 dark:bg-[#1B3731]/60 border border-emerald-200/90 dark:border-[#2D5B4E] rounded-xl space-y-2.5">
                  <div>
                    <div className="text-xs font-semibold text-emerald-950 dark:text-[#68BC95] mb-1">
                      Explanation &amp; Context
                    </div>
                    <p className="text-[14px] sm:text-[15px] text-[#2F3832] dark:text-[#D5DFDA] leading-[1.7] whitespace-pre-line">
                      {activeQuestion.explanation ? (
                        <RichTextWithLinks text={activeQuestion.explanation} kind="link" />
                      ) : (
                        'No explanation provided for this custom question.'
                      )}
                    </p>
                  </div>
                  {activeQuestion.updatedNote && (
                    <div className="pt-2.5 border-t border-emerald-200/80 dark:border-[#2D5B4E]/60">
                      <div className="text-xs font-semibold text-emerald-900 dark:text-[#68BC95] mb-0.5">
                        Updated Answer Note
                      </div>
                      <p className="text-xs sm:text-sm text-[#2F3832] dark:text-[#AABAB3] leading-relaxed whitespace-pre-line">
                        <RichTextWithLinks text={activeQuestion.updatedNote} kind="link" />
                      </p>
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

          {/* Navigation Controls & Keyboard/Swipe Hints */}
          <div
            data-no-question-swipe="true"
            className="order-8 sm:order-none pt-4 border-t border-[#CFD4C9] dark:border-[#2A3E48] flex items-center justify-between gap-2.5 sm:gap-3"
          >
            <button
              type="button"
              onClick={handlePrev}
              disabled={safeIndex === 0}
              className="flex-1 sm:flex-initial min-h-[48px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#2F3832] dark:text-[#D5DFDA] bg-[#F2F3ED] dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.98] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <span className="hidden md:inline text-xs text-[#525D56] dark:text-[#83948E] font-medium">
              {studyStyle === 'mcq'
                ? 'Shortcuts: 1–4 Answer · ←/→ Navigate · S Save · R Read'
                : 'Shortcuts: Space Reveal · ←/→ Navigate · S Save · R Read'}
            </span>

            <button
              type="button"
              onClick={handleNext}
              disabled={safeIndex >= filteredQuestions.length - 1}
              className="flex-1 sm:flex-initial min-h-[48px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.98] cursor-pointer"
            >
              Next Question
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <p className="order-9 sm:hidden text-center text-[11px] text-[#525D56] dark:text-[#83948E]">
            Tip: Swipe left or right to switch questions
          </p>
        </div>
      )}

      {/* Add Custom MCQ Modal */}
      {showAddForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 dark:bg-[#121C20]/80 backdrop-blur-[2px]"
          onClick={() => !formBusy && setShowAddForm(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="practice-add-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#F2F3ED] dark:bg-[#18252B] border border-slate-300 dark:border-[#2A3E48] shadow-2xl dark:shadow-none"
          >
            <form onSubmit={handleCreateQuestion} className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#CFD4C9] dark:border-[#2A3E48]">
                <h3
                  id="practice-add-title"
                  className="text-base sm:text-lg font-bold text-[#242B26] dark:text-[#D5DFDA]"
                >
                  Save Personal MCQ to Your Bank
                </h3>
                <button
                  type="button"
                  disabled={formBusy}
                  onClick={() => setShowAddForm(false)}
                  aria-label="Close modal"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#68736C] dark:text-[#83948E] hover:text-[#242B26] dark:hover:text-[#D5DFDA] hover:bg-[#E2E5DC] dark:hover:bg-[#1E2E36] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">Subject</span>
                  <select
                    value={cSubject}
                    onChange={(e) => setCSubject(e.target.value as SubjectId)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  >
                    {BCS_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameBn} ({s.nameEn})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">Source Reference</span>
                  <input
                    type="text"
                    value={cSource}
                    onChange={(e) => setCSource(e.target.value)}
                    placeholder="e.g. 44th BCS / MP3 Digest"
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-[#68736C] dark:placeholder:text-[#83948E] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">Question Text</span>
                <textarea
                  required
                  rows={2}
                  value={cQuestion}
                  onChange={(e) => setCQuestion(e.target.value)}
                  placeholder="Write the MCQ question in Bangla or English..."
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-[#68736C] dark:placeholder:text-[#83948E] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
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
                    <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">{opt.label}</span>
                    <input
                      type="text"
                      required
                      value={opt.val}
                      onChange={(e) => opt.set(e.target.value)}
                      className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                    />
                    <span className="sr-only">Index {idx}</span>
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">Correct Answer</span>
                  <select
                    value={cCorrect}
                    onChange={(e) => setCCorrect(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 text-sm font-shonar-bangla border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  >
                    <option value={0}>Option (ক) A</option>
                    <option value={1}>Option (খ) B</option>
                    <option value={2}>Option (গ) C</option>
                    <option value={3}>Option (ঘ) D</option>
                  </select>
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">
                    Explanation / Short Note
                  </span>
                  <input
                    type="text"
                    value={cExplanation}
                    onChange={(e) => setCExplanation(e.target.value)}
                    placeholder="Key fact or mnemonic to remember..."
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-[#68736C] dark:placeholder:text-[#83948E] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  />
                </label>
              </div>

              {formError && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-[#2E2024] border border-rose-300 dark:border-[#D2838E]/70 text-xs text-rose-900 dark:text-[#FFE4E6] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#D2838E]" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-[#CFD4C9] dark:border-[#2A3E48]">
                <button
                  type="button"
                  disabled={formBusy}
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#3E4841] dark:text-[#D5DFDA] bg-[#F2F3ED] dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formBusy}
                  className="px-4 py-2 text-xs font-semibold text-white dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 dark:bg-[#121C20]/80 backdrop-blur-[2px]"
          onClick={() => !editBusy && setEditingQuestion(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="practice-edit-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#F2F3ED] dark:bg-[#18252B] border border-slate-300 dark:border-[#2A3E48] shadow-2xl dark:shadow-none"
          >
            <form onSubmit={handleSaveEditQuestion} className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#CFD4C9] dark:border-[#2A3E48]">
                <div>
                  <h3
                    id="practice-edit-title"
                    className="text-base sm:text-lg font-bold text-[#242B26] dark:text-[#D5DFDA]"
                  >
                    Edit Question &amp; Answer
                  </h3>
                  <p className="text-xs text-[#525D56] dark:text-[#83948E] mt-0.5">
                    Update the question text, answer key, or explanation note in your bank.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={editBusy}
                  onClick={() => setEditingQuestion(null)}
                  aria-label="Close edit modal"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#68736C] dark:text-[#83948E] hover:text-[#242B26] dark:hover:text-[#D5DFDA] hover:bg-[#E2E5DC] dark:hover:bg-[#1E2E36] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">Subject</span>
                  <select
                    value={editSubject}
                    onChange={(e) => setEditSubject(e.target.value as SubjectId)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  >
                    {BCS_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameBn} ({s.nameEn})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">Cycle / Exam</span>
                  <input
                    type="text"
                    value={editBatch}
                    onChange={(e) => setEditBatch(e.target.value)}
                    placeholder="e.g. 46th BCS"
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-[#68736C] dark:placeholder:text-[#83948E] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">Source</span>
                  <input
                    type="text"
                    value={editSource}
                    onChange={(e) => setEditSource(e.target.value)}
                    placeholder="e.g. PSC Official / Digest"
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-[#68736C] dark:placeholder:text-[#83948E] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">Question Text</span>
                <textarea
                  required
                  rows={2}
                  value={editQuestionText}
                  onChange={(e) => setEditQuestionText(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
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
                    <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">{opt.label}</span>
                    <input
                      type="text"
                      required
                      value={opt.val}
                      onChange={(e) => opt.set(e.target.value)}
                      className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">Correct Answer</span>
                  <select
                    value={editCorrect}
                    onChange={(e) => setEditCorrect(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 text-sm font-shonar-bangla border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  >
                    <option value={0}>Option (ক) A</option>
                    <option value={1}>Option (খ) B</option>
                    <option value={2}>Option (গ) C</option>
                    <option value={3}>Option (ঘ) D</option>
                  </select>
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">
                    Updated Fact / Amendment Note
                  </span>
                  <input
                    type="text"
                    value={editUpdatedNote}
                    onChange={(e) => setEditUpdatedNote(e.target.value)}
                    placeholder="Optional statutory or current-affairs update..."
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-[#68736C] dark:placeholder:text-[#83948E] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3]">
                  Explanation &amp; Memory Hook
                </span>
                <textarea
                  rows={2}
                  value={editExplanation}
                  onChange={(e) => setEditExplanation(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                />
              </label>

              {editError && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-[#2E2024] border border-rose-300 dark:border-[#D2838E]/70 text-xs text-rose-900 dark:text-[#FFE4E6] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#D2838E]" />
                  <span>{editError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-[#CFD4C9] dark:border-[#2A3E48]">
                <button
                  type="button"
                  disabled={editBusy}
                  onClick={() => setEditingQuestion(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#3E4841] dark:text-[#D5DFDA] bg-[#F2F3ED] dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editBusy}
                  className="px-4 py-2 text-xs font-semibold text-white dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-[#121C20]/80 backdrop-blur-[2px]"
          onClick={() => !trashBusy && setPendingTrashQuestion(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="practice-delete-title"
            aria-describedby="practice-delete-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#F2F3ED] dark:bg-[#18252B] border border-slate-300 dark:border-[#2A3E48] shadow-2xl dark:shadow-none p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl border border-rose-300 dark:border-[#D2838E]/60 bg-rose-50 dark:bg-[#2E2024] text-rose-700 dark:text-[#D2838E] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h3
                    id="practice-delete-title"
                    className="text-base font-bold text-[#242B26] dark:text-[#D5DFDA]"
                  >
                    Move Question to Trash?
                  </h3>
                  <p
                    id="practice-delete-desc"
                    className="text-xs sm:text-sm text-[#3E4841] dark:text-[#AABAB3] leading-relaxed"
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
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#68736C] dark:text-[#83948E] hover:text-[#242B26] dark:hover:text-[#D5DFDA] hover:bg-[#E2E5DC] dark:hover:bg-[#1E2E36] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#E2E5DC]/80 dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] text-xs sm:text-sm text-[#242B26] dark:text-[#D5DFDA] line-clamp-3">
              <ShonarBanglaText text={pendingTrashQuestion.question} />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={trashBusy}
                onClick={() => setPendingTrashQuestion(null)}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#3E4841] dark:text-[#D5DFDA] bg-[#F2F3ED] dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] rounded-xl cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={trashBusy}
                onClick={() => void handleConfirmMoveToTrash()}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 dark:bg-[#E11D48] dark:hover:bg-[#F43F5E] disabled:opacity-50 rounded-xl cursor-pointer transition-colors"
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
