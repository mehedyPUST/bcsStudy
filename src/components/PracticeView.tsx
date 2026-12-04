'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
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
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import {
  moveQuestionToTrash,
  recordQuestionAttempt,
  saveBankQuestion,
  saveStudyNote,
  toggleQuestionBookmark,
  toggleQuestionRead,
} from '@/src/lib/bcsStore';
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
import type {
  AnswerVerificationResult,
  BcsBatchGroup,
  McqQuestion,
  QuestionProgressRecord,
  SubjectId,
} from '@/src/types/bcs';

interface PracticeViewProps {
  allQuestions: McqQuestion[];
  questionProgress: Record<string, QuestionProgressRecord>;
  initialSubject?: SubjectId | 'all';
  initialMode?: 'all' | 'bookmarked' | 'mistakes' | 'custom';
  launchQuestions?: McqQuestion[] | null;
  launchLabel?: string | null;
  onClearLaunch?: () => void;
}

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function shuffleItems<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function PracticeView({
  allQuestions,
  questionProgress,
  initialSubject = 'all',
  initialMode = 'all',
  launchQuestions = null,
  launchLabel = null,
  onClearLaunch,
}: PracticeViewProps) {
  const { user } = useAuth();
  const [studyStyle, setStudyStyle] = useState<'mcq' | 'flashcard'>('mcq');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [batchFilter, setBatchFilter] = useState<'all' | BcsBatchGroup>('all');
  const [bankFilter, setBankFilter] = useState<
    'all' | 'unread' | 'read' | 'bookmarked' | 'mistakes' | 'custom'
  >(initialMode);
  const [searchQuery, setSearchQuery] = useState('');
  const [shuffledSeed, setShuffledSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [flashcardRevealed, setFlashcardRevealed] = useState(false);
  const [savingAttempt, setSavingAttempt] = useState(false);
  const [noteStatus, setNoteStatus] = useState<string | null>(null);
  const [pendingTrashQuestion, setPendingTrashQuestion] = useState<McqQuestion | null>(null);
  const [trashBusy, setTrashBusy] = useState(false);
  const [readBusyId, setReadBusyId] = useState<string | null>(null);
  const [verifyResults, setVerifyResults] = useState<Record<string, AnswerVerificationResult>>({});
  const [verifyLoading, setVerifyLoading] = useState<Record<string, boolean>>({});
  const [verifyErrors, setVerifyErrors] = useState<Record<string, string | null>>({});
  const [applyingVerifyId, setApplyingVerifyId] = useState<string | null>(null);
  const [appliedVerifyIds, setAppliedVerifyIds] = useState<Record<string, boolean>>({});
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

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

  useEffect(() => {
    setSubjectFilter(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    setBankFilter(initialMode);
  }, [initialMode]);

  const baseQuestions = useMemo(() => {
    if (launchQuestions && launchQuestions.length > 0) {
      return launchQuestions;
    }
    const needle = searchQuery.trim().toLowerCase();
    return allQuestions.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (batchFilter !== 'all' && q.batchGroup !== batchFilter) return false;
      const prog = questionProgress[q.id];
      if (bankFilter === 'unread' && prog?.isRead) return false;
      if (bankFilter === 'read' && !prog?.isRead) return false;
      if (bankFilter === 'bookmarked' && !prog?.bookmarked) return false;
      if (bankFilter === 'mistakes' && !prog?.lastWrong) return false;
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
    subjectFilter,
    batchFilter,
    bankFilter,
    searchQuery,
    questionProgress,
  ]);

  const filteredQuestions = useMemo(() => {
    if (shuffledSeed === 0) return baseQuestions;
    return shuffleItems(baseQuestions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseQuestions, shuffledSeed]);

  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setFlashcardRevealed(false);
    setNoteStatus(null);
  }, [subjectFilter, batchFilter, bankFilter, searchQuery, launchQuestions]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));
  const activeQuestion = filteredQuestions[safeIndex];
  const activeProgress = activeQuestion ? questionProgress[activeQuestion.id] : undefined;

  const handleSelectOption = useCallback(
    async (optionIdx: number) => {
      if (!user || !activeQuestion || selectedOption !== null || savingAttempt) return;
      setSelectedOption(optionIdx);
      setSavingAttempt(true);
      try {
        await recordQuestionAttempt(
          user.uid,
          activeQuestion.id,
          activeQuestion.subjectId,
          optionIdx === activeQuestion.correctIndex,
          activeProgress
        );
      } finally {
        setSavingAttempt(false);
      }
    },
    [user, activeQuestion, selectedOption, savingAttempt, activeProgress]
  );

  const handleBookmark = useCallback(async () => {
    if (!user || !activeQuestion) return;
    await toggleQuestionBookmark(
      user.uid,
      activeQuestion.id,
      activeQuestion.subjectId,
      !(activeProgress?.bookmarked ?? false),
      activeProgress
    );
  }, [user, activeQuestion, activeProgress]);

  const handleToggleRead = useCallback(async () => {
    if (!user || !activeQuestion || readBusyId === activeQuestion.id) return;
    setReadBusyId(activeQuestion.id);
    try {
      await toggleQuestionRead(
        user.uid,
        activeQuestion.id,
        activeQuestion.subjectId,
        !(activeProgress?.isRead ?? false),
        activeProgress
      );
    } finally {
      setReadBusyId(null);
    }
  }, [user, activeQuestion, activeProgress, readBusyId]);

  const handleNext = useCallback(() => {
    if (safeIndex < filteredQuestions.length - 1) {
      setCurrentIndex(safeIndex + 1);
      setSelectedOption(null);
      setFlashcardRevealed(false);
      setNoteStatus(null);
    }
  }, [safeIndex, filteredQuestions.length]);

  const handlePrev = useCallback(() => {
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
      setSelectedOption(null);
      setFlashcardRevealed(false);
      setNoteStatus(null);
    }
  }, [safeIndex]);

  const handleFlashcardGrade = async (known: boolean) => {
    if (!user || !activeQuestion || savingAttempt) return;
    setSavingAttempt(true);
    try {
      await recordQuestionAttempt(
        user.uid,
        activeQuestion.id,
        activeQuestion.subjectId,
        known,
        activeProgress
      );
      if (safeIndex < filteredQuestions.length - 1) {
        setCurrentIndex(safeIndex + 1);
        setFlashcardRevealed(false);
        setNoteStatus(null);
      }
    } finally {
      setSavingAttempt(false);
    }
  };

  const handleSaveToNotes = async () => {
    if (!user || !activeQuestion) return;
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
    setNoteStatus('Saved to Revision Notes.');
  };

  // Keyboard shortcuts for rapid practice
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeQuestion,
    studyStyle,
    selectedOption,
    handleSelectOption,
    handleNext,
    handlePrev,
    handleBookmark,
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
      const prog = questionProgress[pendingTrashQuestion.id];
      await moveQuestionToTrash(
        user.uid,
        pendingTrashQuestion.id,
        pendingTrashQuestion.subjectId,
        prog
      );
      setPendingTrashQuestion(null);
      setSelectedOption(null);
      setFlashcardRevealed(false);
      setNoteStatus('Moved question to Trash. You can restore it anytime from Question Bank → Trash.');
    } finally {
      setTrashBusy(false);
    }
  };

  const handleCheckLatest = async (q: McqQuestion) => {
    if (!user || verifyLoading[q.id]) return;
    setVerifyLoading((prev) => ({ ...prev, [q.id]: true }));
    setVerifyErrors((prev) => ({ ...prev, [q.id]: null }));
    setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: false }));
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/groq/verify-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          question: q.question,
          options: q.options,
          currentCorrectIndex: q.correctIndex,
          explanation: q.explanation,
          bcsBatch: q.bcsBatch,
          source: q.source,
          updatedNote: q.updatedNote,
        }),
      });
      const data = (await res.json()) as AnswerVerificationResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Verification failed (HTTP ${res.status}).`);
      }
      setVerifyResults((prev) => ({ ...prev, [q.id]: data }));
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'Could not verify answer.',
      }));
    } finally {
      setVerifyLoading((prev) => ({ ...prev, [q.id]: false }));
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
        updatedNote: `[AI Verified ${getDhakaDateKey()}] ${verdict.latestFacts}`,
        isCustom: Boolean(q.isCustom),
        existsInDb: Boolean(q.inDatabase),
      });
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: true }));
      setNoteStatus('Updated answer & verification note saved to your Question Bank.');
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'Failed to save updated answer.',
      }));
    } finally {
      setApplyingVerifyId(null);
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
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            BCS MCQ Practice &amp; Rapid Flashcards
          </h2>
          <p className="text-sm text-slate-600 dark:text-white/75 mt-1">
            Practice subject-wise questions, flip rapid recall flashcards, and save key explanations
            to your revision notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2 w-full lg:w-auto">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-black dark:border dark:border-white/25 rounded-xl sm:rounded-lg">
            <button
              type="button"
              onClick={() => setStudyStyle('mcq')}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg sm:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyStyle === 'mcq'
                  ? 'bg-white text-slate-900 dark:text-black shadow-sm dark:shadow-none'
                  : 'text-slate-600 dark:text-white/75 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              MCQ
            </button>
            <button
              type="button"
              onClick={() => setStudyStyle('flashcard')}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg sm:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studyStyle === 'flashcard'
                  ? 'bg-white text-slate-900 dark:text-black shadow-sm dark:shadow-none'
                  : 'text-slate-600 dark:text-white/75 hover:text-slate-900 dark:hover:text-white'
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
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-white dark:border-white dark:text-black'
                    : 'bg-white border-slate-200 text-slate-700 dark:bg-black dark:border-white/25 dark:text-white'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="font-mono-tabular text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-700 text-white dark:bg-black dark:text-white">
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
                setSelectedOption(null);
                setFlashcardRevealed(false);
              }}
              aria-label="Shuffle questions"
              title="Shuffle questions"
              className="lg:hidden min-h-[40px] w-10 inline-flex items-center justify-center text-slate-700 dark:text-white bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-xl active:scale-95 transition-transform shrink-0 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold text-white dark:text-black bg-emerald-800 hover:bg-emerald-900 dark:bg-white dark:hover:bg-white/90 rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="sm:hidden">{showAddForm ? 'Close' : 'Add'}</span>
              <span className="hidden sm:inline">{showAddForm ? 'Close Form' : 'Add Custom MCQ'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Launched Filtered Banner */}
      {launchQuestions && launchQuestions.length > 0 && (
        <div className="bg-emerald-50 dark:bg-black border border-emerald-200 dark:border-white/30 rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-emerald-950 dark:text-white">
            <span className="font-semibold">Focused Question Set:</span>{' '}
            <span>{launchLabel ?? 'Filtered Question Bank'}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono-tabular">{launchQuestions.length} questions loaded</span>
          </div>
          {onClearLaunch && (
            <button
              type="button"
              onClick={onClearLaunch}
              className="text-xs font-medium text-emerald-900 dark:text-white hover:underline whitespace-nowrap cursor-pointer"
            >
              Return to Full Bank
            </button>
          )}
        </div>
      )}

      {/* Add Custom MCQ Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateQuestion}
          className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-xl p-6 space-y-4"
        >
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Save Personal MCQ to Your Bank
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-white/75">Subject</span>
              <select
                value={cSubject}
                onChange={(e) => setCSubject(e.target.value as SubjectId)}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 rounded-lg bg-white dark:bg-black dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
              >
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.nameEn})
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-white/75">Source Reference</span>
              <input
                type="text"
                value={cSource}
                onChange={(e) => setCSource(e.target.value)}
                placeholder="e.g. 44th BCS / MP3 Digest"
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 dark:bg-black dark:text-white dark:placeholder:text-white/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-600 dark:text-white/75">Question Text</span>
            <textarea
              required
              rows={2}
              value={cQuestion}
              onChange={(e) => setCQuestion(e.target.value)}
              placeholder="Write the MCQ question in Bangla or English..."
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 dark:bg-black dark:text-white dark:placeholder:text-white/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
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
                <span className="text-xs font-medium text-slate-600 dark:text-white/75">{opt.label}</span>
                <input
                  type="text"
                  required
                  value={opt.val}
                  onChange={(e) => opt.set(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 dark:bg-black dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
                />
                <span className="sr-only">Index {idx}</span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-white/75">Correct Answer</span>
              <select
                value={cCorrect}
                onChange={(e) => setCCorrect(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 rounded-lg bg-white dark:bg-black dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
              >
                <option value={0}>Option ক (A)</option>
                <option value={1}>Option খ (B)</option>
                <option value={2}>Option গ (C)</option>
                <option value={3}>Option ঘ (D)</option>
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-slate-600 dark:text-white/75">
                Explanation / Short Note
              </span>
              <input
                type="text"
                value={cExplanation}
                onChange={(e) => setCExplanation(e.target.value)}
                placeholder="Key fact or mnemonic to remember..."
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 dark:border-white/25 dark:bg-black dark:text-white dark:placeholder:text-white/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
              />
            </label>
          </div>

          {formError && <p className="text-xs text-rose-700 dark:text-white">{formError}</p>}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-white/75 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formBusy}
              className="px-4 py-2 text-xs font-semibold text-white dark:text-black bg-emerald-800 hover:bg-emerald-900 dark:bg-white dark:hover:bg-white/90 rounded-lg transition-colors cursor-pointer"
            >
              {formBusy ? 'Saving...' : 'Save Question'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar (Collapsible on Mobile) */}
      {!(launchQuestions && launchQuestions.length > 0) && (
        <div
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          } bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-2xl sm:rounded-xl p-3.5 sm:p-4 space-y-3`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value as SubjectId | 'all')}
                aria-label="Filter questions by subject"
                className="px-3 py-2 text-sm border border-slate-200 dark:border-white/25 rounded-lg bg-white dark:bg-black dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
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
                onChange={(e) => setBatchFilter(e.target.value as 'all' | BcsBatchGroup)}
                aria-label="Filter questions by BCS cycle"
                className="px-3 py-2 text-sm border border-slate-200 dark:border-white/25 rounded-lg bg-white dark:bg-black dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
              >
                <option value="all">All Streams (BCS, PSC &amp; Other Exams)</option>
                <option value="psc-non-cadre">PSC Non-BCS Exams (Out of BCS)</option>
                <option value="other-exams">Other Exams (Bank, Primary, NTRCA, Judicial &amp; GK)</option>
                <option value="45th-50th">45th–50th BCS (Latest &amp; Updated)</option>
                <option value="35th-44th">35th–44th BCS (New Syllabus)</option>
                <option value="10th-34th">10th–34th BCS (Classic Archive)</option>
              </select>

              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-black dark:border dark:border-white/25 rounded-lg overflow-x-auto no-scrollbar">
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
                    onClick={() => setBankFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      bankFilter === tab.id
                        ? 'bg-white text-slate-900 dark:text-black shadow-sm dark:shadow-none'
                        : 'text-slate-600 dark:text-white/75 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-slate-400 dark:text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search question..."
                  aria-label="Search practice questions"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 dark:border-white/25 dark:bg-black dark:text-white dark:placeholder:text-white/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setShuffledSeed((s) => s + 1);
                  setCurrentIndex(0);
                  setSelectedOption(null);
                  setFlashcardRevealed(false);
                }}
                title="Shuffle question order"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-white bg-white dark:bg-black border border-slate-200 dark:border-white/25 hover:bg-slate-50 dark:hover:bg-white/[0.06] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Counter & Quick Jump Bar */}
      {filteredQuestions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="text-xs font-mono-tabular text-slate-500 dark:text-white/60">
            Question {safeIndex + 1} of {filteredQuestions.length}
            {shuffledSeed > 0 && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setShuffledSeed(0)}
                  className="text-emerald-800 dark:text-white hover:underline cursor-pointer"
                >
                  Restore ordered list
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-white/60">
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
                  setSelectedOption(null);
                  setFlashcardRevealed(false);
                }
              }}
              aria-label="Jump to question number"
              className="w-16 px-2 py-1 text-xs font-mono-tabular border border-slate-200 dark:border-white/25 rounded-md bg-white dark:bg-black dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
            />
          </div>
        </div>
      )}

      {/* Question Card */}
      {!activeQuestion ? (
        <div className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-white">
            No questions found in this filter
          </p>
          <p className="text-xs text-slate-500 dark:text-white/60 mt-1">
            Switch to All Questions, clear your search, or add your own custom MCQ above.
          </p>
        </div>
      ) : (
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
                handleNext();
              } else {
                handlePrev();
              }
            }
          }}
          className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-2xl sm:rounded-xl p-4 sm:p-8 space-y-5 sm:space-y-6"
        >
          {/* Unboxed Metadata Line */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="text-xs text-slate-500 dark:text-white/60">
              <span>{SUBJECT_MAP[activeQuestion.subjectId]?.nameBn}</span>
              {activeQuestion.bcsBatch && (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700 dark:text-white">{activeQuestion.bcsBatch}</span>
                </>
              )}
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{activeQuestion.source}</span>
              {activeProgress && activeProgress.attempts > 0 && (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {activeProgress.correctCount}/{activeProgress.attempts} right
                  </span>
                </>
              )}
              {activeProgress?.isRead && (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="font-semibold text-emerald-700 dark:text-white">Read</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleCheckLatest(activeQuestion)}
                disabled={Boolean(verifyLoading[activeQuestion.id])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:text-white bg-emerald-50/75 dark:bg-black border border-emerald-200 dark:border-white/35 hover:bg-emerald-100/80 dark:hover:bg-white/[0.08] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{verifyLoading[activeQuestion.id] ? 'Checking...' : 'Check Latest'}</span>
              </button>

              <button
                type="button"
                onClick={handleSaveToNotes}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-white/80 bg-white dark:bg-black border border-slate-200 dark:border-white/25 hover:bg-slate-50 dark:hover:bg-white/[0.06] hover:text-emerald-900 dark:hover:text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Save to Notes</span>
              </button>

              <button
                type="button"
                onClick={() => void handleToggleRead()}
                disabled={readBusyId === activeQuestion.id}
                aria-pressed={Boolean(activeProgress?.isRead)}
                aria-label={activeProgress?.isRead ? 'Mark question as unread' : 'Mark question as read'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  activeProgress?.isRead
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-white dark:border-white dark:text-black'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-black dark:border-white/25 dark:text-white/80 dark:hover:bg-white/[0.06]'
                }`}
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                <span>{activeProgress?.isRead ? 'Read' : 'Mark as Read'}</span>
              </button>

              <button
                type="button"
                onClick={handleBookmark}
                aria-label="Bookmark question"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  activeProgress?.bookmarked
                    ? 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-white dark:border-white dark:text-black'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-black dark:border-white/25 dark:text-white/80 dark:hover:bg-white/[0.06]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {activeProgress?.bookmarked ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={() => setPendingTrashQuestion(activeQuestion)}
                aria-label="Delete question to trash"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-500 dark:text-white/75 hover:text-rose-700 dark:hover:text-white border border-slate-200 dark:border-white/25 hover:border-rose-200 dark:hover:border-white/60 rounded-lg cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {noteStatus && (
            <div className="px-3.5 py-2 text-xs text-emerald-900 dark:text-white bg-emerald-50 dark:bg-black border border-emerald-200 dark:border-white/35 rounded-lg">
              {noteStatus}
            </div>
          )}

          {/* Prompt */}
          <h3 className="text-[18px] sm:text-[21px] font-semibold text-slate-900 dark:text-white leading-[1.65]">
            {activeQuestion.question}
          </h3>

          {studyStyle === 'flashcard' ? (
            <div className="space-y-4">
              {!flashcardRevealed ? (
                <button
                  type="button"
                  onClick={() => setFlashcardRevealed(true)}
                  className="w-full py-10 px-6 border border-dashed border-slate-300 dark:border-white/35 rounded-xl bg-slate-50 dark:bg-black hover:bg-slate-100/80 dark:hover:bg-white/[0.06] text-center transition-colors cursor-pointer"
                >
                  <span className="block text-sm font-semibold text-slate-800 dark:text-white">
                    Recall answer mentally, then click or press Space to reveal
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-white/65 mt-1">
                    Active recall strengthens retention for BCS factual MCQs
                  </span>
                </button>
              ) : (
                <div className="p-5 bg-emerald-50/60 dark:bg-black border border-emerald-200 dark:border-white/40 rounded-xl space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-emerald-800 dark:text-white/75">Correct Answer</div>
                    <div className="font-shonar-bangla text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white leading-[1.6] mt-1.5">
                      ({OPTION_LABELS[activeQuestion.correctIndex]}){' '}
                      {activeQuestion.options[activeQuestion.correctIndex]}
                    </div>
                  </div>
                  <div className="text-[14px] sm:text-[15px] text-slate-700 dark:text-white/85 leading-[1.7] border-t border-emerald-200/80 dark:border-white/15 pt-3">
                    {activeQuestion.explanation || 'No explanation provided.'}
                  </div>
                  {activeQuestion.updatedNote && (
                    <div className="text-xs text-emerald-950 dark:text-white/85 border-t border-emerald-200/80 dark:border-white/15 pt-3">
                      <span className="font-semibold">Updated Answer Note: </span>
                      {activeQuestion.updatedNote}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      disabled={savingAttempt}
                      onClick={() => handleFlashcardGrade(false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-800 dark:text-white bg-white dark:bg-black border border-rose-200 dark:border-white/30 hover:bg-rose-50 dark:hover:bg-white/[0.06] rounded-lg cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Needs Review (Mistake Vault)
                    </button>
                    <button
                      type="button"
                      disabled={savingAttempt}
                      onClick={() => handleFlashcardGrade(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white dark:text-black bg-emerald-800 hover:bg-emerald-900 dark:bg-white dark:hover:bg-white/90 rounded-lg cursor-pointer"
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
              <div className="grid grid-cols-1 gap-3">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = activeQuestion.correctIndex === idx;
                  const revealed = selectedOption !== null;

                  let styleClass =
                    'bg-white border-slate-200 text-slate-800 hover:border-emerald-600 hover:bg-emerald-50/40 dark:bg-black dark:border-white/25 dark:text-white dark:hover:border-white dark:hover:bg-white/[0.06]';
                  if (revealed) {
                    if (isCorrect) {
                      styleClass =
                        'bg-emerald-50 border-emerald-600 text-emerald-950 dark:bg-white dark:border-white dark:text-black';
                    } else if (isSelected && !isCorrect) {
                      styleClass =
                        'bg-rose-50 border-rose-500 text-rose-950 dark:bg-black dark:border-2 dark:border-white dark:text-white';
                    } else {
                      styleClass =
                        'bg-slate-50 border-slate-200 text-slate-500 dark:bg-black dark:border-white/15 dark:text-white/50';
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
                          className={`font-mono-tabular text-sm font-semibold shrink-0 ${
                            revealed && isCorrect
                              ? 'text-slate-500 dark:text-black/75'
                              : 'text-slate-500 dark:text-white/60'
                          }`}
                        >
                          ({OPTION_LABELS[idx]})
                        </span>
                        <span className="font-shonar-bangla text-[17px] sm:text-[19px] leading-[1.65]">
                          {opt}
                        </span>
                      </div>
                      {revealed && isCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-black shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                          Correct (+1)
                        </span>
                      )}
                      {revealed && isSelected && !isCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-white shrink-0">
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
                <div className="p-4 sm:p-5 bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/25 rounded-xl space-y-2.5">
                  <div>
                    <div className="text-xs font-semibold text-slate-700 dark:text-white mb-1">
                      Explanation &amp; Context
                    </div>
                    <p className="text-[14px] sm:text-[15px] text-slate-700 dark:text-white/80 leading-[1.7]">
                      {activeQuestion.explanation ||
                        'No explanation provided for this custom question.'}
                    </p>
                  </div>
                  {activeQuestion.updatedNote && (
                    <div className="pt-2.5 border-t border-slate-200 dark:border-white/15">
                      <div className="text-xs font-semibold text-emerald-800 dark:text-white mb-0.5">
                        Updated Answer Note
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-white/80 leading-relaxed">
                        {activeQuestion.updatedNote}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          <AnswerFreshnessPanel
            question={activeQuestion}
            result={verifyResults[activeQuestion.id]}
            loading={Boolean(verifyLoading[activeQuestion.id])}
            error={verifyErrors[activeQuestion.id] ?? null}
            applying={applyingVerifyId === activeQuestion.id}
            applied={Boolean(appliedVerifyIds[activeQuestion.id])}
            onRetry={() => void handleCheckLatest(activeQuestion)}
            onApplyUpdate={() => void handleApplyVerification(activeQuestion)}
          />

          {/* Navigation Controls & Keyboard/Swipe Hints */}
          <div className="pt-4 border-t border-slate-200 dark:border-white/15 flex items-center justify-between gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handlePrev}
              disabled={safeIndex === 0}
              className="flex-1 sm:flex-initial min-h-[48px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-white bg-white dark:bg-black border border-slate-200 dark:border-white/25 hover:bg-slate-50 dark:hover:bg-white/[0.06] disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.98] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <span className="hidden md:inline text-xs text-slate-400 dark:text-white/50">
              {studyStyle === 'mcq'
                ? 'Shortcuts: 1–4 Answer · ←/→ Navigate · S Save'
                : 'Shortcuts: Space Reveal · ←/→ Navigate · S Save'}
            </span>

            <button
              type="button"
              onClick={handleNext}
              disabled={safeIndex >= filteredQuestions.length - 1}
              className="flex-1 sm:flex-initial min-h-[48px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white dark:text-black bg-emerald-800 hover:bg-emerald-900 dark:bg-white dark:hover:bg-white/90 disabled:opacity-40 rounded-xl sm:rounded-lg transition-all active:scale-[0.98] cursor-pointer"
            >
              Next Question
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <p className="sm:hidden text-center text-[11px] text-slate-400 dark:text-white/45">
            Tip: Swipe left or right to switch questions
          </p>
        </div>
      )}

      {/* Delete Confirmation Alert Modal */}
      {pendingTrashQuestion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/80 backdrop-blur-[2px]"
          onClick={() => !trashBusy && setPendingTrashQuestion(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="practice-delete-title"
            aria-describedby="practice-delete-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-black border border-slate-200 dark:border-white/30 shadow-2xl dark:shadow-none p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl border border-rose-200 dark:border-white/30 bg-rose-50 dark:bg-white/10 text-rose-700 dark:text-white flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h3
                    id="practice-delete-title"
                    className="text-base font-bold text-slate-900 dark:text-white"
                  >
                    Move Question to Trash?
                  </h3>
                  <p
                    id="practice-delete-desc"
                    className="text-xs sm:text-sm text-slate-600 dark:text-white/75 leading-relaxed"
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
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 dark:text-white/60 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.06] border border-slate-200 dark:border-white/20 text-xs sm:text-sm text-slate-800 dark:text-white/90 line-clamp-3">
              {pendingTrashQuestion.question}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={trashBusy}
                onClick={() => setPendingTrashQuestion(null)}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-slate-700 dark:text-white bg-white dark:bg-black border border-slate-200 dark:border-white/25 hover:bg-slate-50 dark:hover:bg-white/10 rounded-xl cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={trashBusy}
                onClick={() => void handleConfirmMoveToTrash()}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white dark:text-black bg-rose-700 hover:bg-rose-800 dark:bg-white dark:hover:bg-white/90 disabled:opacity-50 rounded-xl cursor-pointer transition-colors"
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
