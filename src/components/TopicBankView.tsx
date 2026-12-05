'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  BookOpen,
  Bookmark,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Feather,
  FilePlus2,
  Globe,
  HeartHandshake,
  Landmark,
  Languages,
  Loader2,
  Mountain,
  PanelLeftOpen,
  Play,
  Printer,
  RotateCcw,
  Scale,
  Search,
  SlidersHorizontal,
  Sparkles,
  Timer,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { AnswerFreshnessPanel } from '@/src/components/AnswerFreshnessPanel';
import { McqEditorModal, type McqEditorSavePayload } from '@/src/components/McqEditorModal';
import { McqTrashConfirmModal, type McqTrashConfirmMode } from '@/src/components/McqTrashConfirmModal';
import { RichTextWithLinks } from '@/src/components/RichTextWithLinks';
import { ShonarBanglaText } from '@/src/components/ShonarBanglaText';
import {
  TOPIC_MODULE_MAP,
  TOPIC_MODULES,
  TOPIC_TOTAL_COUNT,
  getCachedTopicQuestions,
  loadTopicQuestions,
  toMcqQuestion,
  type TopicMcqItem,
  type TopicModule,
} from '@/src/data/topicQuestions';
import { useAuth } from '@/src/contexts/AuthContext';
import {
  mergeVerificationIntoExplanation,
  moveQuestionToTrash,
  permanentlyDeleteTrashedQuestion,
  recordQuestionAttempt,
  restoreQuestionFromTrash,
  saveBankQuestion,
  saveStudyNote,
  toggleQuestionBookmark,
  toggleQuestionRead,
} from '@/src/lib/bcsStore';
import { getDhakaDateKey } from '@/src/lib/validation';
import type { TopicBankRouteState, TopicReadFilter } from '@/src/lib/workspaceRoutes';
import type {
  AnswerVerificationResult,
  McqQuestion,
  QuestionProgressRecord,
} from '@/src/types/bcs';

interface TopicBankViewProps {
  questionProgress: Record<string, QuestionProgressRecord>;
  questionOverrides?: Record<string, McqQuestion>;
  routeState?: TopicBankRouteState;
  onUrlSync?: (next: TopicBankRouteState, options?: { replace?: boolean }) => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest?: (questions: McqQuestion[], label: string) => void;
}

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function getTopicIcon(mod: TopicModule) {
  switch (mod.id) {
    case 'bd-constitution':
      return Scale;
    case 'bangla-grammar':
      return Languages;
    case 'bangla-literature':
      return Feather;
    case 'english-grammar':
      return BookOpen;
    case 'english-literature':
      return Feather;
    case 'bangladesh-affairs':
      return Landmark;
    case 'international-affairs':
      return Globe;
    case 'daily-science':
      return Atom;
    case 'mathematics':
      return Calculator;
    case 'computer-ict':
      return Cpu;
    case 'geography-environment':
      return Mountain;
    case 'ethics-governance':
      return HeartHandshake;
    default:
      return BookOpen;
  }
}

export function TopicBankView({
  questionProgress,
  questionOverrides = {},
  routeState,
  onUrlSync,
  onLaunchPracticeSet,
  onLaunchModelTest,
}: TopicBankViewProps) {
  const { user } = useAuth();
  const defaultTopicId = TOPIC_MODULES[0]?.id ?? 'bd-constitution';

  const [topicId, setTopicId] = useState<string>(routeState?.topicId || defaultTopicId);
  const [subtopicId, setSubtopicId] = useState<string>(routeState?.subtopicId || 'all');
  const [readFilter, setReadFilter] = useState<TopicReadFilter>(
    routeState?.readFilter ?? 'all'
  );
  const [searchQuery, setSearchQuery] = useState<string>(routeState?.query ?? '');
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [page, setPage] = useState<number>(0);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopFilterModalOpen, setDesktopFilterModalOpen] = useState(false);

  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});
  const [floatingToast, setFloatingToast] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const [verifyResults, setVerifyResults] = useState<
    Record<string, AnswerVerificationResult>
  >({});
  const [verifyLoading, setVerifyLoading] = useState<Record<string, boolean>>({});
  const [verifyErrors, setVerifyErrors] = useState<Record<string, string | null>>({});
  const [applyingVerifyId, setApplyingVerifyId] = useState<string | null>(null);
  const [appliedVerifyIds, setAppliedVerifyIds] = useState<Record<string, boolean>>({});
  const [addingExplanationId, setAddingExplanationId] = useState<string | null>(null);
  const [addedExplanationIds, setAddedExplanationIds] = useState<Record<string, boolean>>({});

  const [editingItem, setEditingItem] = useState<TopicMcqItem | null>(null);
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<{
    mode: McqTrashConfirmMode;
    item?: TopicMcqItem;
    count?: number;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const modalOpenRef = useRef(false);
  useEffect(() => {
    modalOpenRef.current =
      mobileSidebarOpen || desktopFilterModalOpen || Boolean(editingItem) || Boolean(confirmDialog);
  }, [mobileSidebarOpen, desktopFilterModalOpen, editingItem, confirmDialog]);

  useEffect(() => {
    if (!floatingToast) return;
    const timer = window.setTimeout(() => setFloatingToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [floatingToast]);

  // Sync from URL route changes (back/forward navigation)
  useEffect(() => {
    if (!routeState) return;
    setTopicId(routeState.topicId || defaultTopicId);
    setSubtopicId(routeState.subtopicId || 'all');
    setReadFilter(routeState.readFilter ?? 'all');
    setSearchQuery(routeState.query ?? '');
    setPage(0);
  }, [
    routeState?.topicId,
    routeState?.subtopicId,
    routeState?.readFilter,
    routeState?.query,
    defaultTopicId,
  ]);

  useEffect(() => {
    if (!desktopFilterModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDesktopFilterModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [desktopFilterModalOpen]);

  const emitTopicUrlSync = (
    partial: Partial<TopicBankRouteState>,
    options?: { replace?: boolean }
  ) => {
    if (!onUrlSync) return;
    onUrlSync(
      {
        topicId: partial.topicId ?? topicId,
        subtopicId: partial.subtopicId ?? subtopicId,
        readFilter: partial.readFilter ?? readFilter,
        query: partial.query ?? searchQuery,
      },
      options
    );
  };

  const activeModule = useMemo(
    () => TOPIC_MODULE_MAP[topicId] ?? TOPIC_MODULES[0],
    [topicId]
  );

  const [loadedQuestions, setLoadedQuestions] = useState<TopicMcqItem[]>(() =>
    activeModule ? getCachedTopicQuestions(activeModule) : []
  );
  const [loadingTopic, setLoadingTopic] = useState<boolean>(false);
  const [topicLoadError, setTopicLoadError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  useEffect(() => {
    if (!activeModule) {
      setLoadedQuestions([]);
      setLoadingTopic(false);
      setTopicLoadError(null);
      return;
    }
    const immediate = getCachedTopicQuestions(activeModule);
    if (immediate.length > 0 || !activeModule.dataUrl) {
      setLoadedQuestions(immediate);
      setLoadingTopic(false);
      setTopicLoadError(null);
      return;
    }

    let cancelled = false;
    setLoadingTopic(true);
    setTopicLoadError(null);
    loadTopicQuestions(activeModule)
      .then((items) => {
        if (!cancelled) {
          setLoadedQuestions(items);
          setLoadingTopic(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadedQuestions([]);
          setTopicLoadError(
            err instanceof Error ? err.message : 'টপিক প্রশ্ন লোড করা যায়নি।'
          );
          setLoadingTopic(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeModule, reloadToken]);

  const topicQuestions = useMemo(() => {
    return loadedQuestions.map((q) => {
      const ov = questionOverrides[q.id];
      if (!ov) return q;
      return {
        ...q,
        subjectId: ov.subjectId,
        question: ov.question,
        options: ov.options,
        correctIndex: ov.correctIndex,
        explanation: ov.explanation,
        source: ov.source,
        bcsBatch: ov.bcsBatch ?? q.bcsBatch,
        updatedNote: ov.updatedNote ?? q.updatedNote,
      };
    });
  }, [loadedQuestions, questionOverrides]);

  const activeTopicQuestions = useMemo(
    () =>
      topicQuestions.filter((q) => {
        const prog = questionProgress[q.id];
        return !prog?.purged && !prog?.trashed;
      }),
    [topicQuestions, questionProgress]
  );

  const trashedTopicQuestions = useMemo(
    () =>
      topicQuestions.filter((q) => {
        const prog = questionProgress[q.id];
        return Boolean(prog?.trashed) && !prog?.purged;
      }),
    [topicQuestions, questionProgress]
  );

  const subtopicCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (activeTopicQuestions.length > 0) {
      for (const q of activeTopicQuestions) {
        counts[q.subtopicId] = (counts[q.subtopicId] ?? 0) + 1;
      }
      return counts;
    }
    for (const sub of activeModule?.subtopics ?? []) {
      const parsed = Number.parseInt(sub.articleRange ?? '', 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        counts[sub.id] = parsed;
      }
    }
    return counts;
  }, [activeTopicQuestions, activeModule]);

  const moduleDisplayTotal =
    activeTopicQuestions.length > 0
      ? activeTopicQuestions.length
      : (activeModule?.totalCount ?? 0);

  const statsSummary = useMemo(() => {
    let read = 0;
    let bookmarked = 0;
    let mistakes = 0;
    let attempted = 0;
    let correct = 0;
    for (const q of activeTopicQuestions) {
      const prog = questionProgress[q.id];
      if (!prog) continue;
      if (prog.isRead) read += 1;
      if (prog.bookmarked) bookmarked += 1;
      if (prog.lastWrong) mistakes += 1;
      if (prog.attempts > 0) {
        attempted += prog.attempts;
        correct += prog.correctCount;
      }
    }
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : null;
    return {
      total: activeTopicQuestions.length,
      read,
      unread: Math.max(0, activeTopicQuestions.length - read),
      bookmarked,
      mistakes,
      trashed: trashedTopicQuestions.length,
      accuracy,
    };
  }, [activeTopicQuestions, trashedTopicQuestions.length, questionProgress]);

  const filteredQuestions = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    const pool = readFilter === 'trash' ? trashedTopicQuestions : activeTopicQuestions;
    return pool.filter((q) => {
      if (subtopicId !== 'all' && q.subtopicId !== subtopicId) {
        return false;
      }
      const prog = questionProgress[q.id];
      if (readFilter === 'unread' && prog?.isRead) return false;
      if (readFilter === 'read' && !prog?.isRead) return false;
      if (readFilter === 'bookmarked' && !prog?.bookmarked) return false;
      if (readFilter === 'mistakes' && !prog?.lastWrong) return false;

      if (needle) {
        const hay = [
          q.question,
          q.explanation,
          q.subtopicLabel,
          q.articleRef ?? '',
          q.bcsBatch ?? '',
          q.updatedNote ?? '',
          ...q.options,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [
    activeTopicQuestions,
    trashedTopicQuestions,
    subtopicId,
    readFilter,
    searchQuery,
    questionProgress,
  ]);

  const pageSize = 15;
  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filteredQuestions.slice(
    safePage * pageSize,
    (safePage + 1) * pageSize
  );

  const activeFilterCount =
    (subtopicId !== 'all' ? 1 : 0) +
    (readFilter !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const buildFilterLabel = () => {
    const parts: string[] = [activeModule?.titleBn ?? 'টপিক ব্যাংক'];
    if (subtopicId !== 'all') {
      const sub = activeModule?.subtopics.find((s) => s.id === subtopicId);
      if (sub) parts.push(sub.titleBn);
    }
    if (readFilter !== 'all') {
      parts.push(
        readFilter === 'read'
          ? 'পঠিত (Read)'
          : readFilter === 'unread'
            ? 'অপঠিত (Unread)'
            : readFilter === 'bookmarked'
              ? 'সংরক্ষিত (Saved)'
              : readFilter === 'trash'
                ? 'ট্র্যাশ (Trash)'
                : 'ভুল উত্তর (Mistakes)'
      );
    }
    if (searchQuery.trim()) {
      parts.push(`"${searchQuery.trim()}"`);
    }
    return parts.join(' · ');
  };

  const resetFilters = () => {
    setSubtopicId('all');
    setReadFilter('all');
    setSearchQuery('');
    setPage(0);
    emitTopicUrlSync({ subtopicId: 'all', readFilter: 'all', query: '' });
  };

  const handleToggleShowAllAnswers = () => {
    setShowAllAnswers((prev) => !prev);
    setRevealedIds({});
  };

  const handleSelectOption = async (q: TopicMcqItem, optIdx: number) => {
    if (selectedOptions[q.id] !== undefined) return;
    setSelectedOptions((prev) => ({ ...prev, [q.id]: optIdx }));
    setRevealedIds((prev) => ({ ...prev, [q.id]: true }));
    if (user) {
      await recordQuestionAttempt(
        user.uid,
        q.id,
        q.subjectId,
        optIdx === q.correctIndex,
        questionProgress[q.id]
      );
    }
  };

  const handleToggleRead = async (q: TopicMcqItem) => {
    if (!user) return;
    try {
      const nextRead = !(questionProgress[q.id]?.isRead ?? false);
      await toggleQuestionRead(
        user.uid,
        q.id,
        q.subjectId,
        nextRead,
        questionProgress[q.id]
      );
    } catch (err) {
      setFloatingToast({
        type: 'err',
        text: err instanceof Error ? err.message : 'Read status আপডেট করা যায়নি।',
      });
    }
  };

  const handleBookmark = async (q: TopicMcqItem) => {
    if (!user) return;
    await toggleQuestionBookmark(
      user.uid,
      q.id,
      q.subjectId,
      !(questionProgress[q.id]?.bookmarked ?? false),
      questionProgress[q.id]
    );
  };

  const handleSaveToNotes = async (q: TopicMcqItem) => {
    if (!user || savingNoteId === q.id) return;
    setSavingNoteId(q.id);
    try {
      const answerLabel = OPTION_LABELS[q.correctIndex] ?? 'ক';
      const contentLines = [
        `টপিক (${q.subtopicLabel}${q.articleRef ? ` · ${q.articleRef}` : ''}): ${q.question}`,
        `সঠিক উত্তর: (${answerLabel}) ${q.options[q.correctIndex]}`,
        q.explanation ? `ব্যাখ্যা: ${q.explanation}` : '',
        q.updatedNote ? `হালনাগাদ তথ্য: ${q.updatedNote}` : '',
      ].filter(Boolean);
      await saveStudyNote(user.uid, {
        subjectId: q.subjectId,
        title: `${q.articleRef ? `[${q.articleRef}] ` : ''}${q.question}`.slice(0, 90),
        content: contentLines.join('\n\n'),
        pinned: false,
      });
      setSavedNoteIds((prev) => ({ ...prev, [q.id]: true }));
      setFloatingToast({
        type: 'ok',
        text: 'প্রশ্ন ও ব্যাখ্যা Revision Notes-এ সংরক্ষিত হয়েছে।',
      });
    } catch (err) {
      setFloatingToast({
        type: 'err',
        text: err instanceof Error ? err.message : 'Revision Notes-এ সেভ করা যায়নি।',
      });
    } finally {
      setSavingNoteId(null);
    }
  };

  const handleCheckLatest = async (q: TopicMcqItem) => {
    if (!user || verifyLoading[q.id]) return;
    setVerifyLoading((prev) => ({ ...prev, [q.id]: true }));
    setVerifyErrors((prev) => ({ ...prev, [q.id]: null }));
    setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: false }));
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
          question: q.question,
          options: q.options,
          currentCorrectIndex: q.correctIndex,
          explanation: q.explanation,
          bcsBatch: q.bcsBatch ?? q.articleRef ?? q.subtopicLabel,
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
        [q.id]: err instanceof Error ? err.message : 'তথ্য যাচাই করা যায়নি।',
      }));
    } finally {
      setVerifyLoading((prev) => ({ ...prev, [q.id]: false }));
    }
  };

  const getTopicBatchLabel = (q: TopicMcqItem) =>
    (q.bcsBatch ?? q.articleRef ?? activeModule?.titleEn ?? 'Topic Bank').slice(0, 80);

  const handleApplyVerification = async (q: TopicMcqItem) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict) return;
    setApplyingVerifyId(q.id);
    try {
      await saveBankQuestion(user.uid, {
        id: q.id,
        subjectId: q.subjectId,
        bcsBatch: getTopicBatchLabel(q),
        batchGroup: 'custom',
        question: q.question,
        options: q.options,
        correctIndex: verdict.suggestedCorrectIndex,
        explanation: q.explanation,
        source: q.source,
        updatedNote: `[সর্বশেষ যাচাইকৃত ${getDhakaDateKey()}] ${verdict.latestFacts}`,
        isCustom: false,
        existsInDb: Boolean(questionOverrides[q.id]?.inDatabase),
      });
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: true }));
      setFloatingToast({
        type: 'ok',
        text: 'হালনাগাদ উত্তর ও যাচাইকৃত তথ্য সংরক্ষিত হয়েছে।',
      });
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'হালনাগাদ সংরক্ষণ করা যায়নি।',
      }));
    } finally {
      setApplyingVerifyId(null);
    }
  };

  const handleAddVerificationToExplanation = async (q: TopicMcqItem) => {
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
        bcsBatch: getTopicBatchLabel(q),
        batchGroup: 'custom',
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: mergedExplanation,
        source: q.source,
        updatedNote: q.updatedNote ?? '',
        isCustom: false,
        existsInDb: Boolean(questionOverrides[q.id]?.inDatabase),
      });
      setAddedExplanationIds((prev) => ({ ...prev, [q.id]: true }));
      setRevealedIds((prev) => ({ ...prev, [q.id]: true }));
      setFloatingToast({
        type: 'ok',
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

  const handleSaveEdit = async (payload: McqEditorSavePayload) => {
    if (!user || !editingItem || editBusy) return;
    setEditBusy(true);
    setEditError(null);
    try {
      await saveBankQuestion(user.uid, {
        id: editingItem.id,
        subjectId: payload.subjectId,
        bcsBatch: payload.bcsBatch || getTopicBatchLabel(editingItem),
        batchGroup: payload.batchGroup,
        question: payload.question,
        options: payload.options,
        correctIndex: payload.correctIndex,
        explanation: payload.explanation,
        source: payload.source,
        updatedNote: payload.updatedNote,
        isCustom: Boolean(questionOverrides[editingItem.id]?.isCustom),
        existsInDb: Boolean(questionOverrides[editingItem.id]?.inDatabase),
      });
      setEditingItem(null);
      setFloatingToast({
        type: 'ok',
        text: 'প্রশ্ন ও ব্যাখ্যা সফলভাবে আপডেট হয়েছে।',
      });
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'প্রশ্ন সেভ করা যায়নি।');
    } finally {
      setEditBusy(false);
    }
  };

  const handleRestoreItem = async (q: TopicMcqItem) => {
    if (!user) return;
    try {
      await restoreQuestionFromTrash(user.uid, q.id, q.subjectId, questionProgress[q.id]);
      setFloatingToast({
        type: 'ok',
        text: 'প্রশ্নটি ট্র্যাশ থেকে পুনরুদ্ধার করা হয়েছে।',
      });
    } catch (err) {
      setFloatingToast({
        type: 'err',
        text: err instanceof Error ? err.message : 'পুনরুদ্ধার করা যায়নি।',
      });
    }
  };

  const handleConfirmTrashAction = async () => {
    if (!user || !confirmDialog || confirmBusy) return;
    setConfirmBusy(true);
    try {
      if (confirmDialog.mode === 'trash' && confirmDialog.item) {
        const q = confirmDialog.item;
        await moveQuestionToTrash(user.uid, q.id, q.subjectId, questionProgress[q.id]);
        setFloatingToast({
          type: 'ok',
          text: 'প্রশ্নটি Trash-এ সরানো হয়েছে।',
        });
      } else if (confirmDialog.mode === 'purge' && confirmDialog.item) {
        const q = confirmDialog.item;
        const mcqObj = questionOverrides[q.id] ?? toMcqQuestion(q);
        await permanentlyDeleteTrashedQuestion(user.uid, mcqObj, questionProgress[q.id]);
        setFloatingToast({
          type: 'ok',
          text: 'প্রশ্নটি স্থায়ীভাবে মুছে ফেলা হয়েছে।',
        });
      } else if (confirmDialog.mode === 'empty-trash') {
        for (const q of trashedTopicQuestions) {
          const mcqObj = questionOverrides[q.id] ?? toMcqQuestion(q);
          await permanentlyDeleteTrashedQuestion(user.uid, mcqObj, questionProgress[q.id]);
        }
        setFloatingToast({
          type: 'ok',
          text: `${trashedTopicQuestions.length}টি প্রশ্ন ট্র্যাশ থেকে স্থায়ীভাবে মুছে ফেলা হয়েছে।`,
        });
      }
      setConfirmDialog(null);
    } catch (err) {
      setFloatingToast({
        type: 'err',
        text: err instanceof Error ? err.message : 'ডিলিট সম্পন্ন করা যায়নি।',
      });
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleExportJson = () => {
    const payload = {
      topicId: activeModule?.id,
      titleBn: activeModule?.titleBn,
      exportedAt: new Date().toISOString(),
      total: filteredQuestions.length,
      questions: filteredQuestions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bcs-topic-${activeModule?.id ?? 'bank'}-${filteredQuestions.length}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Page Heading (Desktop) */}
      <div className="no-print hidden lg:flex lg:items-end lg:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#E8EDEB]">
            Topic-Based Question Bank (টপিক ভিত্তিক প্রশ্ন ব্যাংক)
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#B8C7CC] mt-1">
            সংবিধান, বাংলা, ইংরেজি, বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলি, বিজ্ঞান, গণিত, আইসিটি, ভূগোল ও নৈতিকতাসহ মোট {TOPIC_MODULES.length}টি বিষয় ({TOPIC_TOTAL_COUNT.toLocaleString()}+ অধ্যায়ভিত্তিক প্রশ্ন) ব্যাখ্যাসহ অনুশীলন করুন।
          </p>
        </div>
      </div>

      {/* Topic Selector Cards */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {TOPIC_MODULES.map((mod) => {
          const isSelected = mod.id === activeModule?.id;
          const TopicIcon = getTopicIcon(mod);
          const modTotal = mod.totalCount;
          const modReadCount = Object.values(questionProgress).filter(
            (p) => p.isRead && p.questionId.startsWith(mod.idPrefix)
          ).length;
          const pct = modTotal > 0 ? Math.round((modReadCount / modTotal) * 100) : 0;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => {
                setTopicId(mod.id);
                setSubtopicId('all');
                setReadFilter('all');
                setSearchQuery('');
                setPage(0);
                emitTopicUrlSync({
                  topicId: mod.id,
                  subtopicId: 'all',
                  readFilter: 'all',
                  query: '',
                });
              }}
              className={`text-left p-3.5 sm:p-4 rounded-xl border transition-colors cursor-pointer ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50/45 dark:bg-[#023430] dark:border-[#00ED64]'
                  : 'bg-white dark:bg-[#0B2230] border-slate-200 dark:border-[#1C3442] hover:border-emerald-300 dark:hover:border-[#00684A]'
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-[#00ED64] dark:border-[#00ED64] dark:text-[#001E2B]'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-[#112733] dark:border-[#244252] dark:text-[#00ED64]'
                    }`}
                  >
                    <TopicIcon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-slate-900 dark:text-[#E8EDEB] truncate">
                      {mod.titleBn}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-[#8899A0] truncate">
                      {mod.subtopics.length} অধ্যায়
                    </div>
                  </div>
                </div>
                <span className="font-mono-tabular text-xs font-bold text-emerald-800 dark:text-[#00ED64] shrink-0 pt-0.5">
                  {modTotal.toLocaleString()}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-600 dark:text-[#B8C7CC] leading-relaxed line-clamp-2">
                {mod.description}
              </p>
              <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-slate-600 dark:text-[#8899A0]">
                <span>
                  Read: {modReadCount}/{modTotal.toLocaleString()} ({pct}%)
                </span>
                {statsSummary.accuracy !== null && isSelected && (
                  <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">
                    {statsSummary.accuracy}%
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Topic Question Bank Card */}
      <section
        aria-labelledby="topic-bank-heading"
        className="bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl overflow-hidden touch-pan-y overscroll-x-contain"
      >
        {/* Compact Top Strip (Desktop Filter Modal + Mobile Drawer + Show Answers Toggle) */}
        <div className="no-print border-b border-slate-200 dark:border-[#1C3442] bg-slate-50/85 dark:bg-[#112733]">
          <div className="min-h-[54px] px-3.5 py-2 sm:px-6 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-expanded={mobileSidebarOpen}
                aria-controls="topic-bank-filter-panel"
                className="md:hidden min-h-[44px] inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-900 dark:text-[#E8EDEB] bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PanelLeftOpen
                  className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0"
                  aria-hidden="true"
                />
                <span>Filters &amp; Tools</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B] text-[10px] font-mono-tabular font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="hidden md:flex items-center gap-3 min-w-0">
                <h3
                  id="topic-bank-heading"
                  className="font-display text-base font-bold text-slate-900 dark:text-[#E8EDEB] truncate"
                >
                  {activeModule?.titleBn ?? 'টপিক ভিত্তিক প্রশ্ন'}
                </h3>
                <span className="text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0] whitespace-nowrap shrink-0">
                  {filteredQuestions.length.toLocaleString()} /{' '}
                  {moduleDisplayTotal.toLocaleString()} questions
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 min-w-0 shrink-0">
              <span className="md:hidden text-xs font-mono-tabular font-semibold text-slate-700 dark:text-[#B8C7CC] whitespace-nowrap">
                {filteredQuestions.length.toLocaleString()} Qs
              </span>

              <button
                type="button"
                onClick={() => setDesktopFilterModalOpen(true)}
                aria-expanded={desktopFilterModalOpen}
                aria-controls="topic-bank-filter-panel"
                className={`hidden md:inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  desktopFilterModalOpen || activeFilterCount > 0
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950 hover:bg-emerald-100 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64] dark:hover:bg-[#03473F]'
                    : 'bg-white border-slate-300/90 text-slate-900 hover:bg-slate-100 dark:bg-[#0B2230] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B] text-[10px] font-mono-tabular font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleShowAllAnswers}
                className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showAllAnswers ? (
                  <>
                    <EyeOff
                      className="w-3.5 h-3.5 text-slate-600 dark:text-[#00ED64]"
                      aria-hidden="true"
                    />
                    <span className="md:hidden">Quiz</span>
                    <span className="hidden md:inline">Quiz Mode</span>
                  </>
                ) : (
                  <>
                    <Eye
                      className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]"
                      aria-hidden="true"
                    />
                    <span className="md:hidden">Answers</span>
                    <span className="hidden md:inline">Show Answers</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Subtopic Chapter Quick Pills Bar */}
          {activeModule && activeModule.subtopics.length > 0 && (
            <div className="px-3.5 py-2 sm:px-6 border-t border-slate-200/80 dark:border-[#1C3442] bcs-slide-bar gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSubtopicId('all');
                  setPage(0);
                  emitTopicUrlSync({ subtopicId: 'all' });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  subtopicId === 'all'
                    ? 'bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B] font-semibold'
                    : 'bg-white dark:bg-[#0B2230] border border-slate-300/80 dark:border-[#244252] text-slate-700 dark:text-[#B8C7CC] hover:bg-slate-100 dark:hover:bg-[#18384A]'
                }`}
              >
                সব ভাগ ({moduleDisplayTotal.toLocaleString()})
              </button>
              {activeModule.subtopics.map((sub) => {
                const count = subtopicCounts[sub.id] ?? 0;
                const active = subtopicId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setSubtopicId(sub.id);
                      setPage(0);
                      emitTopicUrlSync({ subtopicId: sub.id });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B] font-semibold'
                        : 'bg-white dark:bg-[#0B2230] border border-slate-300/80 dark:border-[#244252] text-slate-700 dark:text-[#B8C7CC] hover:bg-slate-100 dark:hover:bg-[#18384A]'
                    }`}
                  >
                    {sub.titleBn} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {activeFilterCount > 0 && (
            <div className="px-3.5 py-2 sm:px-6 border-t border-slate-200/80 dark:border-[#1C3442] bg-emerald-50/45 dark:bg-[#023430]/50 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-700 dark:text-[#B8C7CC] truncate">
                {buildFilterLabel()}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-emerald-800 dark:text-[#00ED64] underline shrink-0 cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Backdrop for Mobile Drawer & Desktop Filter Modal */}
        <div
          onClick={() => {
            setMobileSidebarOpen(false);
            setDesktopFilterModalOpen(false);
          }}
          className={`no-print fixed inset-0 z-[55] bg-slate-950/55 dark:bg-[#001E2B]/80 backdrop-blur-[2px] transition-opacity duration-200 ${
            mobileSidebarOpen
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          } ${
            desktopFilterModalOpen
              ? 'md:opacity-100 md:pointer-events-auto'
              : 'md:opacity-0 md:pointer-events-none'
          }`}
          aria-hidden="true"
        />

        {/* Slide-over Sidebar on Mobile / Centered Filter Modal on Desktop */}
        <div
          id="topic-bank-filter-panel"
          role={desktopFilterModalOpen ? 'dialog' : undefined}
          aria-modal={desktopFilterModalOpen ? true : undefined}
          aria-labelledby="topic-bank-modal-title"
          className={`no-print fixed inset-y-0 left-0 z-[60] w-[86vw] max-w-[360px] bg-white dark:bg-[#0B2230] border-r border-slate-200 dark:border-[#1C3442] shadow-2xl dark:shadow-none flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-transform duration-200 ease-out ${
            mobileSidebarOpen
              ? 'translate-x-0 pointer-events-auto'
              : '-translate-x-full pointer-events-none'
          } ${
            desktopFilterModalOpen
              ? 'md:flex md:inset-0 md:m-auto md:w-[min(94vw,1040px)] md:max-w-none md:h-fit md:max-h-[88dvh] md:rounded-2xl md:border md:border-slate-300 dark:md:border-[#244252] md:pt-0 md:pb-0 md:translate-x-0 md:pointer-events-auto md:overflow-hidden'
              : 'md:hidden'
          }`}
        >
          <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-b border-slate-200 dark:border-[#1C3442] bg-slate-50/90 dark:bg-[#112733] flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div
                id="topic-bank-modal-title"
                className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-[#E8EDEB] truncate"
              >
                Topic Bank Filters &amp; Tools
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-[#8899A0] truncate">
                অধ্যায় বা অনুচ্ছেদ অনুযায়ী খুঁজুন, পঠিত অবস্থা বাছাই করুন বা প্র্যাকটিস চালু করুন
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileSidebarOpen(false);
                setDesktopFilterModalOpen(false);
              }}
              aria-label="Close topic bank filters"
              className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-[#244252] bg-white dark:bg-[#0B2230] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-subtle">
            {/* Header & Actions */}
            <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-slate-200 dark:border-[#1C3442] flex flex-col gap-3.5 sm:gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-[#E8EDEB]">
                  {activeModule?.titleBn} ({activeModule?.titleEn})
                </h3>
                <p className="text-xs text-slate-600 dark:text-[#B8C7CC] mt-1 font-mono-tabular">
                  {statsSummary.total} verified BCS MCQs · {statsSummary.read} read ·{' '}
                  {statsSummary.bookmarked} saved · {statsSummary.mistakes} mistakes
                </p>
              </div>

              <div className="no-print grid grid-cols-2 gap-2 md:flex md:items-center md:flex-wrap">
                <button
                  type="button"
                  onClick={handleToggleShowAllAnswers}
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showAllAnswers ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-slate-600 dark:text-[#00ED64]" />
                      <span>Quiz Mode</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]" />
                      <span>Show Answers</span>
                    </>
                  )}
                </button>

                {onLaunchPracticeSet && filteredQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSidebarOpen(false);
                      setDesktopFilterModalOpen(false);
                      onLaunchPracticeSet(
                        filteredQuestions.map(toMcqQuestion),
                        buildFilterLabel()
                      );
                    }}
                    className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-900 dark:text-[#001E2B] bg-emerald-50 dark:bg-[#00ED64] border border-emerald-200 dark:border-[#00ED64] hover:bg-emerald-100 dark:hover:bg-[#19F576] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Drill Filtered ({filteredQuestions.length})</span>
                  </button>
                )}

                {onLaunchModelTest && filteredQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSidebarOpen(false);
                      setDesktopFilterModalOpen(false);
                      onLaunchModelTest(
                        filteredQuestions.map(toMcqQuestion),
                        buildFilterLabel()
                      );
                    }}
                    className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Timer className="w-3.5 h-3.5" />
                    <span>Test Filtered</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleExportJson}
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileSidebarOpen(false);
                    setDesktopFilterModalOpen(false);
                    window.print();
                  }}
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Sheet</span>
                </button>
              </div>
            </div>

            {/* Search & Filter Controls */}
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-slate-50/90 dark:bg-[#112733]/70 space-y-3">
              <div className="flex flex-col md:flex-row gap-2.5 sm:gap-3 min-w-0">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-500 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      const next = e.target.value;
                      setSearchQuery(next);
                      setPage(0);
                      emitTopicUrlSync({ query: next }, { replace: true });
                    }}
                    placeholder="প্রশ্ন, অধ্যায় বা ব্যাখ্যা দিয়ে খুঁজুন..."
                    aria-label="Search topic question bank"
                    className="w-full min-h-[44px] md:min-h-0 pl-9 pr-3 py-2.5 sm:py-2 text-sm bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-500 dark:placeholder:text-[#8899A0] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64]"
                  />
                </div>

                <select
                  value={subtopicId}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSubtopicId(next);
                    setPage(0);
                    emitTopicUrlSync({ subtopicId: next });
                  }}
                  aria-label="Filter by constitution chapter or subtopic"
                  className="w-full md:w-auto max-w-full min-w-0 min-h-[44px] md:min-h-0 px-3 py-2.5 sm:py-2 text-sm bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64]"
                >
                  <option value="all">
                    সব ভাগ ও অধ্যায় ({moduleDisplayTotal.toLocaleString()})
                  </option>
                  {activeModule?.subtopics.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.titleBn} ({subtopicCounts[sub.id] ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 min-w-0">
                <div
                  role="group"
                  aria-label="Filter topic questions by progress"
                  className="bcs-slide-bar md:flex-wrap w-full md:w-auto gap-1 p-1 bg-slate-200/85 border border-slate-300/60 dark:bg-[#001E2B] dark:border-[#1C3442] rounded-lg"
                >
                  {(
                    [
                      { id: 'all', label: `All (${statsSummary.total})` },
                      { id: 'unread', label: `Unread (${statsSummary.unread})` },
                      { id: 'read', label: `Read (${statsSummary.read})` },
                      { id: 'bookmarked', label: `Saved (${statsSummary.bookmarked})` },
                      { id: 'mistakes', label: `Mistakes (${statsSummary.mistakes})` },
                      { id: 'trash', label: `Trash (${statsSummary.trashed})` },
                    ] as Array<{ id: TopicReadFilter; label: string }>
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setReadFilter(item.id);
                        setPage(0);
                        emitTopicUrlSync({ readFilter: item.id });
                      }}
                      className={`min-h-[36px] md:min-h-0 px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap font-mono-tabular cursor-pointer ${
                        readFilter === item.id
                          ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] shadow-sm dark:shadow-none'
                          : 'font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {readFilter === 'trash' && statsSummary.trashed > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDialog({
                          mode: 'empty-trash',
                          count: trashedTopicQuestions.length,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-[#FB7185] bg-rose-50 dark:bg-[#2D1419] border border-rose-200 dark:border-[#FB7185]/50 rounded-md hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Empty Trash</span>
                    </button>
                  )}
                  <span className="text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0]">
                    {filteredQuestions.length} matching questions
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-4 py-3 sm:px-6 border-t border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[42px] sm:min-h-[38px] px-4 py-2 text-xs font-semibold text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-xl transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileSidebarOpen(false);
                setDesktopFilterModalOpen(false);
              }}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-[38px] px-5 py-2.5 sm:py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-xl transition-colors cursor-pointer"
            >
              Show {filteredQuestions.length.toLocaleString()} Questions
            </button>
          </div>
        </div>

        {/* Question List */}
        {loadingTopic ? (
          <div className="p-12 text-center space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-700 dark:text-[#00ED64] mx-auto" />
            <p className="text-sm font-medium text-slate-800 dark:text-[#E8EDEB]">
              {activeModule?.titleBn} ({activeModule?.totalCount.toLocaleString()} প্রশ্ন) লোড হচ্ছে...
            </p>
          </div>
        ) : topicLoadError ? (
          <div className="p-10 text-center space-y-2.5">
            <p className="text-sm font-medium text-rose-700 dark:text-[#FB7185]">
              {topicLoadError}
            </p>
            <button
              type="button"
              onClick={() => setReloadToken((n) => n + 1)}
              className="px-4 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-700 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-lg cursor-pointer"
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : pageItems.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900 dark:text-[#E8EDEB]">
              আপনার ফিল্টারের সাথে কোনো প্রশ্ন মেলেনি
            </p>
            <p className="text-xs text-slate-500 dark:text-[#8899A0]">
              সার্চ শব্দ বা অধ্যায় ফিল্টার রিসেট করে আবার চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-[#001E2B] bg-emerald-50 dark:bg-[#00ED64] hover:bg-emerald-100 dark:hover:bg-[#19F576] rounded-lg transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-[#1C3442]">
            {pageItems.map((q, idx) => {
              const globalNumber = safePage * pageSize + idx + 1;
              const isEvenRow = globalNumber % 2 === 0;
              const progress = questionProgress[q.id];
              const isRead = Boolean(progress?.isRead);
              const picked = selectedOptions[q.id];
              const isRevealed =
                revealedIds[q.id] !== undefined
                  ? revealedIds[q.id]
                  : showAllAnswers || picked !== undefined;
              const rowSurfaceClass = isEvenRow
                ? 'bg-slate-50 dark:bg-[#112733]/70'
                : 'bg-white dark:bg-[#0B2230]';
              const mcqForPanel = toMcqQuestion(q);

              return (
                <article
                  key={q.id}
                  className={`p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4 transition-colors ${rowSurfaceClass}`}
                >
                  {/* Metadata Line + Actions (top-right on sm+, actions move below question on mobile) */}
                  <div className="contents sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
                    <div className="order-1 sm:order-none text-xs text-slate-600 dark:text-[#8899A0] flex flex-wrap items-center gap-y-1">
                      <span className="font-mono-tabular font-semibold text-slate-800 dark:text-[#E8EDEB]">
                        #{String(globalNumber).padStart(2, '0')}
                      </span>
                      {q.articleRef && (
                        <>
                          <span className="mx-2" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">
                            {q.articleRef}
                          </span>
                        </>
                      )}
                      <span className="mx-2" aria-hidden="true">
                        ·
                      </span>
                      <span className="dark:text-[#B8C7CC]">{q.subtopicLabel}</span>
                      {q.updatedNote && (
                        <>
                          <span className="mx-2" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">
                            Updated Note
                          </span>
                        </>
                      )}
                      {isRead && (
                        <>
                          <span className="mx-2" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">
                            Read
                          </span>
                        </>
                      )}
                    </div>

                    <div className="no-print order-4 sm:order-none bcs-slide-bar sm:flex-wrap gap-1.5 w-full sm:w-auto shrink-0 pt-0.5 sm:pt-0">
                      {readFilter === 'trash' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleRestoreItem(q)}
                            className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-semibold text-emerald-900 dark:text-[#00ED64] bg-emerald-50 dark:bg-[#023430] border border-emerald-300 dark:border-[#00684A] hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDialog({ mode: 'purge', item: q })}
                            className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-semibold text-rose-800 dark:text-[#FB7185] bg-rose-50 dark:bg-[#2D1419] border border-rose-300 dark:border-[#FB7185]/60 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete Forever</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleCheckLatest(q)}
                            disabled={Boolean(verifyLoading[q.id])}
                            className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-emerald-900 dark:text-[#00ED64] bg-emerald-50/90 dark:bg-[#023430] hover:bg-emerald-100 dark:hover:bg-[#00684A]/50 border border-emerald-300/80 dark:border-[#00684A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>
                              {verifyLoading[q.id] ? 'যাচাই চলছে...' : 'Check Latest'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const nextRevealed = !isRevealed;
                              setRevealedIds((prev) => ({ ...prev, [q.id]: nextRevealed }));
                              if (!nextRevealed && picked !== undefined) {
                                setSelectedOptions((prev) => {
                                  const next = { ...prev };
                                  delete next[q.id];
                                  return next;
                                });
                              }
                            }}
                            className="min-h-[40px] sm:min-h-[32px] px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {isRevealed ? 'Hide' : 'Answer'}
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleToggleRead(q)}
                            aria-pressed={isRead}
                            aria-label={isRead ? 'Mark question as unread' : 'Mark question as read'}
                            className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                              isRead
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64] font-semibold'
                                : 'bg-white border-slate-300/90 text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
                            }`}
                          >
                            {isRead ? (
                              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            ) : (
                              <BookOpenCheck className="w-3 h-3" aria-hidden="true" />
                            )}
                            <span>{isRead ? 'Read' : 'Mark as Read'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleSaveToNotes(q)}
                            disabled={savingNoteId === q.id}
                            aria-label="Save question to Revision Notes"
                            className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                              savedNoteIds[q.id]
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64] font-semibold'
                                : 'bg-white border-slate-300/90 text-slate-700 hover:text-emerald-950 hover:bg-emerald-50/70 hover:border-emerald-300 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
                            }`}
                          >
                            {savedNoteIds[q.id] ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <FilePlus2 className="w-3 h-3" />
                            )}
                            <span>
                              {savingNoteId === q.id
                                ? 'Saving...'
                                : savedNoteIds[q.id]
                                  ? 'Noted'
                                  : 'Note'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleBookmark(q)}
                            aria-label="Bookmark question"
                            className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                              progress?.bookmarked
                                ? 'bg-amber-50 border-amber-300 text-amber-950 dark:bg-[#29200A] dark:border-[#FFC010] dark:text-[#FEF3C7] font-semibold'
                                : 'bg-white border-slate-300/90 text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
                            }`}
                          >
                            <Bookmark className="w-3 h-3" />
                            <span>{progress?.bookmarked ? 'Saved' : 'Save'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditError(null);
                              setEditingItem(q);
                            }}
                            aria-label="Edit question"
                            className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setConfirmDialog({ mode: 'trash', item: q })}
                            aria-label="Move question to Trash"
                            className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-rose-700 dark:hover:text-[#FB7185] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:border-rose-300 dark:hover:bg-[#2D1419] dark:hover:border-[#FB7185]/60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Question Prompt */}
                  <h4 className="order-2 sm:order-none text-[17px] sm:text-[18.5px] font-semibold text-slate-950 dark:text-[#E8EDEB] leading-[1.68]">
                    <ShonarBanglaText text={q.question} />
                  </h4>

                  {/* 4 Options Grid */}
                  <div className="order-3 sm:order-none grid grid-cols-1 md:grid-cols-2 gap-3">
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = q.correctIndex === optIdx;
                      const isPicked = picked === optIdx;

                      let optClass =
                        'bg-white border-slate-300/90 text-slate-900 hover:border-emerald-600 hover:bg-emerald-50/45 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:border-[#00ED64]/60 dark:hover:bg-[#18384A]';
                      if (isRevealed) {
                        if (isCorrect) {
                          optClass =
                            'bg-emerald-50 border-emerald-600 text-emerald-950 font-medium dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#E3FCF7]';
                        } else if (isPicked && !isCorrect) {
                          optClass =
                            'bg-rose-50 border-rose-600 text-rose-950 dark:bg-[#2D1419] dark:border-2 dark:border-[#FB7185] dark:text-[#FFE4E6]';
                        } else {
                          optClass =
                            'bg-slate-100/80 border-slate-300/80 text-slate-700 dark:bg-[#0B2230] dark:border-[#1C3442] dark:text-[#8899A0]';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => void handleSelectOption(q, optIdx)}
                          className={`min-h-[54px] px-4 py-3 text-left border rounded-xl transition-all active:scale-[0.99] flex items-center justify-between gap-3 cursor-pointer ${optClass}`}
                        >
                          <div className="flex items-baseline gap-3 min-w-0">
                            <span
                              className={`font-shonar-bangla text-[16px] sm:text-[17px] font-semibold shrink-0 ${
                                isRevealed && isCorrect
                                  ? 'text-emerald-800 dark:text-[#00ED64]'
                                  : isRevealed && isPicked && !isCorrect
                                    ? 'text-rose-700 dark:text-[#FB7185]'
                                    : 'text-slate-600 dark:text-[#8899A0]'
                              }`}
                            >
                              ({OPTION_LABELS[optIdx]})
                            </span>
                            <span className="font-shonar-bangla text-[17px] sm:text-[18px] leading-[1.65]">
                              {opt}
                            </span>
                          </div>
                          {isRevealed && isCorrect && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-[#00ED64] shrink-0">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Correct</span>
                            </span>
                          )}
                          {isRevealed && isPicked && !isCorrect && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-[#FB7185] shrink-0">
                              <XCircle className="w-4 h-4" />
                              <span>Wrong</span>
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation & Updated Note + Freshness */}
                  <div className="order-5 sm:order-none space-y-3.5 sm:space-y-4 empty:hidden">
                    {isRevealed && (
                      <div className="p-4 bg-emerald-50/55 dark:bg-[#023430]/75 border border-emerald-200/90 dark:border-[#00684A] rounded-xl space-y-2 text-[13.5px] sm:text-sm text-slate-800 dark:text-[#E8EDEB] leading-[1.72]">
                        <div>
                          <span className="font-semibold text-slate-950 dark:text-[#00ED64]">
                            ব্যাখ্যা:{' '}
                          </span>
                          <span className="whitespace-pre-line">
                            {q.explanation ? (
                              <RichTextWithLinks text={q.explanation} kind="link" />
                            ) : (
                              'কোনো ব্যাখ্যা যুক্ত করা হয়নি।'
                            )}
                          </span>
                        </div>
                        {q.updatedNote && (
                          <div className="pt-2 border-t border-emerald-200/80 dark:border-[#00684A] text-xs sm:text-[13.5px]">
                            <span className="font-semibold text-emerald-900 dark:text-[#00ED64]">
                              হালনাগাদ তথ্য:{' '}
                            </span>
                            <RichTextWithLinks
                              text={q.updatedNote}
                              kind="link"
                              className="whitespace-pre-line"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <AnswerFreshnessPanel
                      question={mcqForPanel}
                      result={verifyResults[q.id]}
                      loading={Boolean(verifyLoading[q.id])}
                      error={verifyErrors[q.id] ?? null}
                      applying={applyingVerifyId === q.id}
                      applied={Boolean(appliedVerifyIds[q.id])}
                      addingToExplanation={addingExplanationId === q.id}
                      addedToExplanation={Boolean(addedExplanationIds[q.id])}
                      onRetry={() => void handleCheckLatest(q)}
                      onApplyUpdate={() => void handleApplyVerification(q)}
                      onAddToExplanation={() => void handleAddVerificationToExplanation(q)}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination Footer */}
        {filteredQuestions.length > pageSize && (
          <div className="no-print px-4 py-3.5 sm:px-6 sm:py-4 bg-slate-50/90 dark:bg-[#112733]/70 border-t border-slate-200 dark:border-[#1C3442] flex items-center justify-between gap-3 sm:gap-4">
            <span className="text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0]">
              Showing {safePage * pageSize + 1}–
              {Math.min((safePage + 1) * pageSize, filteredQuestions.length)} of{' '}
              {filteredQuestions.length}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={safePage === 0}
                className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1 px-4 py-2 sm:px-3 sm:py-1.5 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] disabled:opacity-40 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <span className="text-xs font-mono-tabular text-slate-700 dark:text-[#B8C7CC] px-1">
                {safePage + 1} / {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={safePage >= totalPages - 1}
                className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1 px-4 py-2 sm:px-3 sm:py-1.5 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] disabled:opacity-40 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {floatingToast && (
        <div
          role="status"
          className={`no-print fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-lg ${
            floatingToast.type === 'ok'
              ? 'bg-emerald-800 border-emerald-700 text-white dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#E3FCF7]'
              : 'bg-rose-700 border-rose-600 text-white dark:bg-[#2D1419] dark:border-[#FB7185] dark:text-[#FFE4E6]'
          }`}
        >
          {floatingToast.text}
        </div>
      )}

      <McqEditorModal
        open={Boolean(editingItem)}
        initialValues={
          editingItem
            ? {
                id: editingItem.id,
                subjectId: editingItem.subjectId,
                bcsBatch: getTopicBatchLabel(editingItem),
                batchGroup: 'custom',
                question: editingItem.question,
                options: editingItem.options,
                correctIndex: editingItem.correctIndex,
                explanation: editingItem.explanation,
                source: editingItem.source,
                updatedNote: editingItem.updatedNote,
              }
            : null
        }
        title="Edit Topic Question"
        busy={editBusy}
        error={editError}
        onClose={() => !editBusy && setEditingItem(null)}
        onSave={handleSaveEdit}
      />

      <McqTrashConfirmModal
        open={Boolean(confirmDialog)}
        mode={confirmDialog?.mode ?? 'trash'}
        questionText={confirmDialog?.item?.question}
        count={confirmDialog?.count}
        busy={confirmBusy}
        onClose={() => !confirmBusy && setConfirmDialog(null)}
        onConfirm={handleConfirmTrashAction}
      />
    </div>
  );
}
