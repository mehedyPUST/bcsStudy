'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  Atom,
  BookOpen,
  BookOpenCheck,
  Bookmark,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Feather,
  FilePlus2,
  FolderTree,
  Globe,
  HeartHandshake,
  Landmark,
  Languages,
  LayoutGrid,
  Loader2,
  Mountain,
  Play,
  Printer,
  RotateCcw,
  Scale,
  Search,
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
  type TopicSubtopic,
} from '@/src/data/topicQuestions';
import { useAuth } from '@/src/contexts/AuthContext';
import {
  mergeVerificationIntoExplanation,
  mergeVerificationResult,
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
  VerificationMode,
} from '@/src/types/bcs';

interface TopicBankViewProps {
  questionProgress: Record<string, QuestionProgressRecord>;
  questionOverrides?: Record<string, McqQuestion>;
  routeState?: TopicBankRouteState;
  onUrlSync?: (next: TopicBankRouteState, options?: { replace?: boolean }) => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest?: (questions: McqQuestion[], label: string) => void;
}

interface TopicDomainGroup {
  id: 'bangla' | 'english' | 'bangladesh' | 'world' | 'stem';
  titleBn: string;
  shortBn: string;
  subtitleEn: string;
  moduleIds: string[];
}

type ChapterSortMode = 'order' | 'count';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

const TOPIC_DOMAIN_GROUPS: TopicDomainGroup[] = [
  {
    id: 'bangladesh',
    titleBn: 'বাংলাদেশ ও সংবিধান',
    shortBn: 'বাংলাদেশ ও সংবিধান',
    subtitleEn: 'Constitution & Bangladesh Affairs',
    moduleIds: ['bd-constitution', 'bangladesh-affairs'],
  },
  {
    id: 'bangla',
    titleBn: 'বাংলা ভাষা ও সাহিত্য',
    shortBn: 'বাংলা',
    subtitleEn: 'Grammar & Literature',
    moduleIds: ['bangla-grammar', 'bangla-literature'],
  },
  {
    id: 'english',
    titleBn: 'English ভাষা ও সাহিত্য',
    shortBn: 'English',
    subtitleEn: 'Grammar & Literature',
    moduleIds: ['english-grammar', 'english-literature'],
  },
  {
    id: 'world',
    titleBn: 'আন্তর্জাতিক, ভূগোল ও নৈতিকতা',
    shortBn: 'আন্তর্জাতিক ও ভূগোল',
    subtitleEn: 'World, Geography & Ethics',
    moduleIds: ['international-affairs', 'geography-environment', 'ethics-governance'],
  },
  {
    id: 'stem',
    titleBn: 'বিজ্ঞান, গণিত ও আইসিটি',
    shortBn: 'বিজ্ঞান, গণিত ও ICT',
    subtitleEn: 'Science, Math & Computing',
    moduleIds: ['daily-science', 'mathematics', 'computer-ict'],
  },
];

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

function getSubtopicSubtitle(sub: TopicSubtopic): string | null {
  const range = sub.articleRange?.trim();
  if (range && !range.endsWith('প্রশ্ন') && !/^\d+\s*MCQs?$/i.test(range)) {
    return range;
  }
  const en = sub.titleEn?.trim();
  if (en && !/^\d+\s*MCQs?$/i.test(en)) {
    return en;
  }
  return null;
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

  const [chapterSearch, setChapterSearch] = useState<string>('');
  const [chapterSort, setChapterSort] = useState<ChapterSortMode>('order');
  const [allModulesOpen, setAllModulesOpen] = useState<boolean>(false);
  const [mobileChapterDrawerOpen, setMobileChapterDrawerOpen] = useState<boolean>(false);

  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});
  const [floatingToast, setFloatingToast] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const [verifyResults, setVerifyResults] = useState<
    Record<string, AnswerVerificationResult>
  >({});
  const [verifyLoading, setVerifyLoading] = useState<Record<string, VerificationMode | undefined>>(
    {}
  );
  const [verifyLastMode, setVerifyLastMode] = useState<Record<string, VerificationMode>>({});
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

  const questionStreamTopRef = useRef<HTMLDivElement | null>(null);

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
    setChapterSearch('');
    setPage(0);
  }, [
    routeState?.topicId,
    routeState?.subtopicId,
    routeState?.readFilter,
    routeState?.query,
    defaultTopicId,
  ]);

  useEffect(() => {
    if (!mobileChapterDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileChapterDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileChapterDrawerOpen]);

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

  const activeDomain = useMemo(
    () =>
      TOPIC_DOMAIN_GROUPS.find((g) => g.moduleIds.includes(activeModule?.id ?? '')) ??
      TOPIC_DOMAIN_GROUPS[0],
    [activeModule]
  );

  const activeDomainModules = useMemo(
    () =>
      activeDomain.moduleIds
        .map((id) => TOPIC_MODULE_MAP[id])
        .filter((m): m is TopicModule => Boolean(m)),
    [activeDomain]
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

  // Single-pass read counts across all 12 topic modules for crisp progress display
  const { readCountByModuleId, totalTopicReadCount } = useMemo(() => {
    const byMod: Record<string, number> = {};
    let totalRead = 0;
    for (const p of Object.values(questionProgress)) {
      if (!p.isRead || p.purged || p.trashed) continue;
      for (const mod of TOPIC_MODULES) {
        if (p.questionId.startsWith(mod.idPrefix)) {
          byMod[mod.id] = (byMod[mod.id] ?? 0) + 1;
          totalRead += 1;
          break;
        }
      }
    }
    return { readCountByModuleId: byMod, totalTopicReadCount: totalRead };
  }, [questionProgress]);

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

  const { subtopicCounts, subtopicReadCounts } = useMemo(() => {
    const counts: Record<string, number> = {};
    const reads: Record<string, number> = {};
    if (activeTopicQuestions.length > 0) {
      for (const q of activeTopicQuestions) {
        counts[q.subtopicId] = (counts[q.subtopicId] ?? 0) + 1;
        if (questionProgress[q.id]?.isRead) {
          reads[q.subtopicId] = (reads[q.subtopicId] ?? 0) + 1;
        }
      }
      return { subtopicCounts: counts, subtopicReadCounts: reads };
    }
    for (const sub of activeModule?.subtopics ?? []) {
      const parsed = Number.parseInt(sub.articleRange ?? '', 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        counts[sub.id] = parsed;
      }
    }
    return { subtopicCounts: counts, subtopicReadCounts: reads };
  }, [activeTopicQuestions, activeModule, questionProgress]);

  const moduleDisplayTotal =
    activeTopicQuestions.length > 0
      ? activeTopicQuestions.length
      : (activeModule?.totalCount ?? 0);

  const organizedSubtopics = useMemo(() => {
    const raw = (activeModule?.subtopics ?? []).map((sub, idx) => ({
      sub,
      orderIndex: idx + 1,
      count: subtopicCounts[sub.id] ?? 0,
      readCount: subtopicReadCounts[sub.id] ?? 0,
      subtitle: getSubtopicSubtitle(sub),
    }));

    const needle = chapterSearch.trim().toLowerCase();
    const filtered = needle
      ? raw.filter(
          (entry) =>
            entry.sub.titleBn.toLowerCase().includes(needle) ||
            entry.sub.titleEn.toLowerCase().includes(needle) ||
            (entry.sub.articleRange ?? '').toLowerCase().includes(needle)
        )
      : raw;

    if (chapterSort === 'count') {
      return [...filtered].sort((a, b) => b.count - a.count || a.orderIndex - b.orderIndex);
    }
    return filtered;
  }, [activeModule, subtopicCounts, subtopicReadCounts, chapterSearch, chapterSort]);

  const activeSubtopicObj = useMemo(
    () =>
      subtopicId !== 'all'
        ? activeModule?.subtopics.find((s) => s.id === subtopicId) ?? null
        : null,
    [activeModule, subtopicId]
  );

  // Scoped question pool (for accurate Unread/Read/Saved/Mistakes counts within the chosen chapter or whole module)
  const scopedPoolQuestions = useMemo(() => {
    if (subtopicId === 'all') return activeTopicQuestions;
    return activeTopicQuestions.filter((q) => q.subtopicId === subtopicId);
  }, [activeTopicQuestions, subtopicId]);

  const scopedTrashedQuestions = useMemo(() => {
    if (subtopicId === 'all') return trashedTopicQuestions;
    return trashedTopicQuestions.filter((q) => q.subtopicId === subtopicId);
  }, [trashedTopicQuestions, subtopicId]);

  const statsSummary = useMemo(() => {
    let read = 0;
    let bookmarked = 0;
    let mistakes = 0;
    let attempted = 0;
    let correct = 0;
    for (const q of scopedPoolQuestions) {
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
      total: scopedPoolQuestions.length,
      read,
      unread: Math.max(0, scopedPoolQuestions.length - read),
      bookmarked,
      mistakes,
      trashed: scopedTrashedQuestions.length,
      accuracy,
    };
  }, [scopedPoolQuestions, scopedTrashedQuestions.length, questionProgress]);

  const filteredQuestions = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    const pool = readFilter === 'trash' ? scopedTrashedQuestions : scopedPoolQuestions;
    return pool.filter((q) => {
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
    scopedPoolQuestions,
    scopedTrashedQuestions,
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

  const selectModule = (modId: string) => {
    if (modId === activeModule?.id) {
      setAllModulesOpen(false);
      return;
    }
    setTopicId(modId);
    setSubtopicId('all');
    setReadFilter('all');
    setSearchQuery('');
    setChapterSearch('');
    setPage(0);
    setAllModulesOpen(false);
    emitTopicUrlSync({
      topicId: modId,
      subtopicId: 'all',
      readFilter: 'all',
      query: '',
    });
  };

  const selectSubtopic = (nextSubtopicId: string) => {
    setSubtopicId(nextSubtopicId);
    setPage(0);
    setMobileChapterDrawerOpen(false);
    emitTopicUrlSync({ subtopicId: nextSubtopicId });
  };

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(0, Math.min(totalPages - 1, nextPage));
    setPage(clamped);
    questionStreamTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const buildFilterLabel = () => {
    const parts: string[] = [activeModule?.titleBn ?? 'টপিক ব্যাংক'];
    if (activeSubtopicObj) {
      parts.push(activeSubtopicObj.titleBn);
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

  const handleCheckLatest = async (q: TopicMcqItem, mode: VerificationMode = 'verify') => {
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
          bcsBatch: q.bcsBatch ?? q.articleRef ?? q.subtopicLabel,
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
        [q.id]: err instanceof Error ? err.message : 'তথ্য যাচাই করা যায়নি।',
      }));
    } finally {
      setVerifyLoading((prev) => ({ ...prev, [q.id]: undefined }));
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
        for (const q of scopedTrashedQuestions) {
          const mcqObj = questionOverrides[q.id] ?? toMcqQuestion(q);
          await permanentlyDeleteTrashedQuestion(user.uid, mcqObj, questionProgress[q.id]);
        }
        setFloatingToast({
          type: 'ok',
          text: `${scopedTrashedQuestions.length}টি প্রশ্ন ট্র্যাশ থেকে স্থায়ীভাবে মুছে ফেলা হয়েছে।`,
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
      subtopicId,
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

  const renderChapterDirectoryBody = (inDrawer: boolean) => (
    <>
      <div className="p-3.5 border-b border-slate-200 dark:border-[#1C3442] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FolderTree
              className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0"
              aria-hidden="true"
            />
            <span className="font-display text-sm font-bold text-slate-900 dark:text-[#E8EDEB] truncate">
              অধ্যায় তালিকা
            </span>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-[#8899A0] shrink-0">
              ({activeModule?.subtopics.length ?? 0})
            </span>
          </div>

          <div
            role="group"
            aria-label="Sort chapters"
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#001E2B] border border-slate-200/80 dark:border-[#1C3442] shrink-0"
          >
            <button
              type="button"
              onClick={() => setChapterSort('order')}
              className={`px-2 py-1 text-[11px] rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                chapterSort === 'order'
                  ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:text-[#00ED64] shadow-xs'
                  : 'text-slate-600 dark:text-[#B8C7CC] hover:text-slate-900 dark:hover:text-[#E8EDEB]'
              }`}
            >
              ক্রম
            </button>
            <button
              type="button"
              onClick={() => setChapterSort('count')}
              title="বেশি প্রশ্নের অধ্যায় আগে দেখুন"
              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                chapterSort === 'count'
                  ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:text-[#00ED64] shadow-xs'
                  : 'text-slate-600 dark:text-[#B8C7CC] hover:text-slate-900 dark:hover:text-[#E8EDEB]'
              }`}
            >
              <ArrowDownUp className="w-2.5 h-2.5" aria-hidden="true" />
              <span>বেশি প্রশ্ন</span>
            </button>
          </div>
        </div>

        {(activeModule?.subtopics.length ?? 0) > 6 && (
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 dark:text-[#8899A0] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={chapterSearch}
              onChange={(e) => setChapterSearch(e.target.value)}
              placeholder="অধ্যায় বা টপিক খুঁজুন…"
              aria-label="Filter chapters by name"
              className="w-full min-h-[38px] pl-8 pr-7 py-1.5 text-xs bg-slate-50/80 dark:bg-[#112733] border border-slate-300/80 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-500 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
            />
            {chapterSearch && (
              <button
                type="button"
                onClick={() => setChapterSearch('')}
                aria-label="Clear chapter search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-[#8899A0] dark:hover:text-[#E8EDEB] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <nav
        aria-label="Topic chapters"
        className={`p-2 space-y-1 overflow-y-auto overscroll-contain scrollbar-subtle ${
          inDrawer ? 'flex-1 min-h-0' : 'max-h-[calc(100vh-17rem)]'
        }`}
      >
        <button
          type="button"
          onClick={() => selectSubtopic('all')}
          aria-current={subtopicId === 'all' ? 'true' : undefined}
          className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
            subtopicId === 'all'
              ? 'bg-emerald-50/90 border-emerald-500 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
              : 'border-transparent text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-100/80 dark:hover:bg-[#112733]'
          }`}
        >
          <span className="text-xs font-semibold truncate">
            সব অধ্যায় (সমন্বিত)
          </span>
          <span className="font-mono-tabular text-[11px] font-semibold shrink-0">
            {moduleDisplayTotal.toLocaleString()}
          </span>
        </button>

        <div className="my-1.5 border-t border-slate-200/80 dark:border-[#1C3442]" />

        {organizedSubtopics.length === 0 ? (
          <div className="px-3 py-6 text-center space-y-2">
            <p className="text-xs text-slate-500 dark:text-[#8899A0]">
              “{chapterSearch}” নামে কোনো অধ্যায় পাওয়া যায়নি
            </p>
            <button
              type="button"
              onClick={() => setChapterSearch('')}
              className="text-xs font-semibold text-emerald-800 dark:text-[#00ED64] underline cursor-pointer"
            >
              সব অধ্যায় দেখান
            </button>
          </div>
        ) : (
          organizedSubtopics.map(({ sub, orderIndex, count, readCount, subtitle }) => {
            const active = subtopicId === sub.id;
            const pct = count > 0 ? Math.round((readCount / count) * 100) : 0;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => selectSubtopic(sub.id)}
                aria-current={active ? 'true' : undefined}
                className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer group ${
                  active
                    ? 'bg-emerald-50/90 border-emerald-500 dark:bg-[#023430] dark:border-[#00684A]'
                    : 'border-transparent hover:bg-slate-100/80 dark:hover:bg-[#112733]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <span
                      className={`font-mono-tabular text-[11px] pt-0.5 shrink-0 ${
                        active
                          ? 'text-emerald-800 dark:text-[#00ED64] font-semibold'
                          : 'text-slate-400 dark:text-[#8899A0]'
                      }`}
                    >
                      {String(orderIndex).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-xs leading-snug ${
                          active
                            ? 'font-semibold text-emerald-950 dark:text-[#00ED64]'
                            : 'font-medium text-slate-800 dark:text-[#E8EDEB] group-hover:text-slate-950 dark:group-hover:text-white'
                        }`}
                      >
                        {sub.titleBn}
                      </div>
                      {subtitle && (
                        <div className="text-[11px] text-slate-500 dark:text-[#8899A0] mt-0.5 truncate">
                          {subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`font-mono-tabular text-[11px] shrink-0 pt-0.5 ${
                      active
                        ? 'font-semibold text-emerald-900 dark:text-[#00ED64]'
                        : 'text-slate-600 dark:text-[#8899A0]'
                    }`}
                  >
                    {readCount > 0 ? `${readCount}/${count}` : count}
                  </span>
                </div>

                {pct > 0 && (
                  <div className="mt-1.5 h-1 rounded-full bg-slate-200/90 dark:bg-[#001E2B] overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 dark:bg-[#00ED64] transition-all"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                )}
              </button>
            );
          })
        )}
      </nav>
    </>
  );

  return (
    <div className="space-y-4">
      {/* Level 1: Masthead + Structured BCS Domain & Module Navigator */}
      <header className="no-print space-y-3">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 pb-3 border-b border-slate-200/90 dark:border-[#1C3442]">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-[#E8EDEB] [text-wrap:balance]">
              Topic-Based Question Bank · টপিক ভিত্তিক প্রশ্ন ব্যাংক
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#B8C7CC] mt-0.5">
              বিসিএস সিলেবাসের ৫টি প্রধান বিভাগ · {TOPIC_MODULES.length}টি বিষয় ·{' '}
              <span className="font-mono-tabular font-semibold text-slate-900 dark:text-[#E8EDEB]">
                {TOPIC_TOTAL_COUNT.toLocaleString()}+
              </span>{' '}
              অধ্যায়ভিত্তিক প্রশ্ন
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-3 text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0] shrink-0">
            <span>
              মোট পঠিত:{' '}
              <strong className="text-slate-950 dark:text-[#00ED64]">
                {totalTopicReadCount.toLocaleString()}
              </strong>{' '}
              / {TOPIC_TOTAL_COUNT.toLocaleString()}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setAllModulesOpen((v) => !v)}
              aria-expanded={allModulesOpen}
              className="inline-flex items-center gap-1.5 font-sans font-semibold text-emerald-800 dark:text-[#00ED64] hover:underline cursor-pointer whitespace-nowrap"
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{allModulesOpen ? 'সব বিষয় বন্ধ করুন' : 'সব ১২টি বিষয় একসাথে দেখুন'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  allModulesOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Optional Expanded 5-Track Full Catalog */}
        {allModulesOpen && (
          <div className="p-4 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            {TOPIC_DOMAIN_GROUPS.map((group) => (
              <div key={group.id} className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-[#8899A0] border-b border-slate-200/80 dark:border-[#1C3442] pb-1">
                  {group.shortBn}
                </div>
                <div className="space-y-1.5">
                  {group.moduleIds.map((id) => {
                    const mod = TOPIC_MODULE_MAP[id];
                    if (!mod) return null;
                    const Icon = getTopicIcon(mod);
                    const isSelected = mod.id === activeModule?.id;
                    const readCount = readCountByModuleId[mod.id] ?? 0;
                    const pct = mod.totalCount > 0 ? Math.round((readCount / mod.totalCount) * 100) : 0;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => selectModule(mod.id)}
                        className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50/90 border-emerald-600 dark:bg-[#023430] dark:border-[#00ED64]'
                            : 'bg-slate-50/70 dark:bg-[#112733]/70 border-slate-200 dark:border-[#244252] hover:border-emerald-400 dark:hover:border-[#00684A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 min-w-0">
                            <Icon
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected
                                  ? 'text-emerald-700 dark:text-[#00ED64]'
                                  : 'text-slate-500 dark:text-[#8899A0]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="text-xs font-semibold text-slate-900 dark:text-[#E8EDEB] truncate">
                              {mod.titleBn}
                            </span>
                          </span>
                          <span className="font-mono-tabular text-[11px] font-semibold text-emerald-800 dark:text-[#00ED64] shrink-0">
                            {mod.totalCount.toLocaleString()}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] font-mono-tabular text-slate-500 dark:text-[#8899A0]">
                          <span>{mod.subtopics.length} অধ্যায়</span>
                          <span>{pct}% পঠিত</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Domain Track Selector Tabs */}
        <div
          role="tablist"
          aria-label="BCS Subject Domains"
          className="bcs-slide-bar md:flex-wrap gap-1.5 p-1 rounded-xl bg-slate-200/75 dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442]"
        >
          {TOPIC_DOMAIN_GROUPS.map((group) => {
            const isActiveDomain = group.id === activeDomain.id;
            const groupTotal = group.moduleIds.reduce(
              (sum, id) => sum + (TOPIC_MODULE_MAP[id]?.totalCount ?? 0),
              0
            );
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isActiveDomain}
                onClick={() => {
                  if (!isActiveDomain) {
                    const firstModId = group.moduleIds[0];
                    if (firstModId) selectModule(firstModId);
                  }
                }}
                className={`min-h-[38px] md:min-h-[34px] px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActiveDomain
                    ? 'bg-white text-slate-950 font-semibold border border-slate-300/80 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64] shadow-xs dark:shadow-none'
                    : 'font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB] border border-transparent'
                }`}
              >
                <span>{group.shortBn}</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    isActiveDomain
                      ? 'text-emerald-800 dark:text-[#00ED64]'
                      : 'text-slate-500 dark:text-[#8899A0]'
                  }`}
                >
                  {groupTotal.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Domain's 2–3 Modules Strip */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${
            activeDomainModules.length >= 3 ? 'lg:grid-cols-3' : ''
          }`}
        >
          {activeDomainModules.map((mod) => {
            const isSelected = mod.id === activeModule?.id;
            const TopicIcon = getTopicIcon(mod);
            const modReadCount = readCountByModuleId[mod.id] ?? 0;
            const pct =
              mod.totalCount > 0 ? Math.round((modReadCount / mod.totalCount) * 100) : 0;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => selectModule(mod.id)}
                className={`text-left px-3.5 py-3 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/55 dark:bg-[#023430] dark:border-[#00ED64]'
                    : 'bg-white dark:bg-[#0B2230] border-slate-200 dark:border-[#1C3442] hover:border-emerald-400 dark:hover:border-[#00684A]'
                }`}
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-[#00ED64] dark:border-[#00ED64] dark:text-[#001E2B]'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-[#112733] dark:border-[#244252] dark:text-[#00ED64]'
                      }`}
                    >
                      <TopicIcon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-slate-950 dark:text-[#E8EDEB] truncate">
                        {mod.titleBn}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-[#8899A0] font-mono-tabular truncate">
                        {mod.subtopics.length} অধ্যায় · পঠিত {modReadCount}/
                        {mod.totalCount.toLocaleString()} ({pct}%)
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-emerald-800 dark:text-[#00ED64] shrink-0">
                    {mod.totalCount.toLocaleString()}
                  </span>
                </div>

                <div className="mt-2.5 h-1 rounded-full bg-slate-200/80 dark:bg-[#001E2B] overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      isSelected
                        ? 'bg-emerald-700 dark:bg-[#00ED64]'
                        : 'bg-emerald-600/65 dark:bg-[#00684A]'
                    }`}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </header>

      {/* Level 2 + 3: Two-Column Workspace (Sticky Chapter Directory + Focused Study Stream) */}
      <div className="grid grid-cols-1 lg:grid-cols-[296px_minmax(0,1fr)] xl:grid-cols-[312px_minmax(0,1fr)] gap-4 items-start">
        {/* Desktop Sticky Chapter Directory */}
        <aside className="no-print hidden lg:flex lg:flex-col rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] lg:sticky lg:top-4 overflow-hidden">
          {renderChapterDirectoryBody(false)}
        </aside>

        {/* Main Study & Question Workspace */}
        <section
          ref={questionStreamTopRef}
          aria-labelledby="topic-bank-heading"
          className="bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl overflow-hidden touch-pan-y overscroll-x-contain min-w-0"
        >
          {/* Context Header & Study Actions */}
          <div className="no-print px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200 dark:border-[#1C3442] bg-slate-50/90 dark:bg-[#112733] space-y-3">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-[#8899A0]">
                  <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">
                    {activeDomain.shortBn}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeModule?.titleEn}</span>
                  {statsSummary.accuracy !== null && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular font-semibold text-emerald-800 dark:text-[#00ED64]">
                        সঠিকতা {statsSummary.accuracy}%
                      </span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <h3
                    id="topic-bank-heading"
                    className="font-display text-lg sm:text-xl font-bold text-slate-950 dark:text-[#E8EDEB]"
                  >
                    {activeSubtopicObj ? activeSubtopicObj.titleBn : activeModule?.titleBn}
                  </h3>
                  <span className="text-xs font-mono-tabular text-slate-600 dark:text-[#B8C7CC] whitespace-nowrap">
                    {filteredQuestions.length.toLocaleString()} /{' '}
                    {moduleDisplayTotal.toLocaleString()} প্রশ্ন
                  </span>
                </div>

                {!activeSubtopicObj && activeModule?.description && (
                  <p className="text-xs text-slate-600 dark:text-[#B8C7CC] line-clamp-2 max-w-3xl">
                    {activeModule.description}
                  </p>
                )}
              </div>

              {/* Primary Study Mode & Launch Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleShowAllAnswers}
                  className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showAllAnswers
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                      : 'bg-white border-slate-300/90 text-slate-800 hover:bg-slate-100 dark:bg-[#0B2230] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
                  }`}
                >
                  {showAllAnswers ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Quiz Mode</span>
                    </>
                  ) : (
                    <>
                      <Eye
                        className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]"
                        aria-hidden="true"
                      />
                      <span>Show Answers</span>
                    </>
                  )}
                </button>

                {onLaunchPracticeSet && filteredQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchPracticeSet(
                        filteredQuestions.map(toMcqQuestion),
                        buildFilterLabel()
                      )
                    }
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Drill ({filteredQuestions.length})</span>
                  </button>
                )}

                {onLaunchModelTest && filteredQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchModelTest(
                        filteredQuestions.map(toMcqQuestion),
                        buildFilterLabel()
                      )
                    }
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Model Test</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleExportJson}
                  aria-label="Export filtered questions as JSON"
                  title="Export JSON"
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-[#B8C7CC] bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  aria-label="Print filtered question sheet"
                  title="Print Sheet"
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-[#B8C7CC] bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Print</span>
                </button>
              </div>
            </div>

            {/* Mobile Chapter Controls (Only shown below lg where sidebar is hidden) */}
            {activeModule && activeModule.subtopics.length > 0 && (
              <div className="lg:hidden flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileChapterDrawerOpen(true)}
                  aria-expanded={mobileChapterDrawerOpen}
                  aria-controls="topic-bank-chapter-drawer"
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-900 dark:text-[#E8EDEB] bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FolderTree
                    className="w-4 h-4 text-emerald-700 dark:text-[#00ED64]"
                    aria-hidden="true"
                  />
                  <span>অধ্যায় ({activeModule.subtopics.length})</span>
                </button>

                <select
                  value={subtopicId}
                  onChange={(e) => selectSubtopic(e.target.value)}
                  aria-label="Select chapter or subtopic"
                  className="flex-1 min-w-0 min-h-[42px] px-3 py-2 text-xs bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
                >
                  <option value="all">
                    সব অধ্যায় ({moduleDisplayTotal.toLocaleString()})
                  </option>
                  {activeModule.subtopics.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.titleBn} ({subtopicCounts[sub.id] ?? 0})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Inline Search & Read-Status Filter Row */}
            <div className="flex flex-col md:flex-row md:items-center gap-2.5 min-w-0">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-4 h-4 text-slate-500 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchQuery(next);
                    setPage(0);
                    emitTopicUrlSync({ query: next }, { replace: true });
                  }}
                  placeholder={
                    activeSubtopicObj
                      ? `“${activeSubtopicObj.titleBn}” অধ্যায়ে খুঁজুন…`
                      : `${activeModule?.titleBn ?? 'এই বিষয়ে'} প্রশ্ন, অপশন বা ব্যাখ্যা খুঁজুন…`
                  }
                  aria-label="Search topic questions"
                  className="w-full min-h-[40px] pl-9 pr-8 py-2 text-sm bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-500 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setPage(0);
                      emitTopicUrlSync({ query: '' }, { replace: true });
                    }}
                    aria-label="Clear question search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-[#8899A0] dark:hover:text-[#E8EDEB] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div
                role="group"
                aria-label="Filter topic questions by progress"
                className="bcs-slide-bar md:flex-wrap gap-1 p-1 bg-slate-200/85 border border-slate-300/60 dark:bg-[#001E2B] dark:border-[#1C3442] rounded-lg shrink-0"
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
                    className={`min-h-[34px] md:min-h-[30px] px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap font-mono-tabular cursor-pointer ${
                      readFilter === item.id
                        ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] shadow-xs dark:shadow-none'
                        : 'font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Filter Context Bar & Trash Management */}
            {(activeFilterCount > 0 || (readFilter === 'trash' && statsSummary.trashed > 0)) && (
              <div className="pt-2 border-t border-slate-200/80 dark:border-[#1C3442] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-slate-700 dark:text-[#B8C7CC] truncate">
                    সক্রিয় ফিল্টার: <strong className="text-slate-950 dark:text-[#E8EDEB]">{buildFilterLabel()}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {readFilter === 'trash' && statsSummary.trashed > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDialog({
                          mode: 'empty-trash',
                          count: scopedTrashedQuestions.length,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-[#FB7185] bg-rose-50 dark:bg-[#2D1419] border border-rose-200 dark:border-[#FB7185]/50 rounded-md hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Empty Trash</span>
                    </button>
                  )}

                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="font-semibold text-emerald-800 dark:text-[#00ED64] hover:underline cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Question Feed */}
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
            <div className="p-10 text-center space-y-2.5">
              <p className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
                {readFilter === 'trash'
                  ? 'ট্র্যাশে কোনো প্রশ্ন নেই'
                  : 'আপনার ফিল্টারের সাথে কোনো প্রশ্ন মেলেনি'}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8899A0]">
                {readFilter === 'trash'
                  ? 'ডিলিট করা প্রশ্নগুলো পুনরুদ্ধারের জন্য এখানে সংরক্ষিত থাকে।'
                  : 'সার্চ শব্দ, পঠিত অবস্থা বা অধ্যায় ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।'}
              </p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-1 px-3.5 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-700 dark:bg-[#00ED64] hover:bg-emerald-800 dark:hover:bg-[#19F576] rounded-lg transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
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
                    {/* Unboxed Metadata Line */}
                    <div className="text-xs text-slate-600 dark:text-[#8899A0] flex flex-wrap items-center gap-y-1">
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
                      <button
                        type="button"
                        onClick={() => selectSubtopic(q.subtopicId)}
                        className="dark:text-[#B8C7CC] hover:text-emerald-800 dark:hover:text-[#00ED64] hover:underline text-left cursor-pointer"
                      >
                        {q.subtopicLabel}
                      </button>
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

                    {/* Question Prompt */}
                    <h4 className="text-[17px] sm:text-[18.5px] font-semibold text-slate-950 dark:text-[#E8EDEB] leading-[1.68]">
                      <ShonarBanglaText text={q.question} />
                    </h4>

                    {/* 4 Options Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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

                    {/* Actions Row (Below MCQ) */}
                    <div className="no-print bcs-slide-bar sm:flex-wrap sm:justify-end gap-1.5 w-full pt-1 border-t border-slate-200/70 dark:border-[#1C3442]/80">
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
                            onClick={() => void handleCheckLatest(q, 'verify')}
                            disabled={Boolean(verifyLoading[q.id])}
                            title="Verify latest accuracy against web sources"
                            className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-emerald-900 dark:text-[#00ED64] bg-emerald-50/90 dark:bg-[#023430] hover:bg-emerald-100 dark:hover:bg-[#00684A]/50 border border-emerald-300/80 dark:border-[#00684A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>
                              {verifyLoading[q.id] === 'verify' ? 'যাচাই...' : 'Verify'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleCheckLatest(q, 'short_note')}
                            disabled={Boolean(verifyLoading[q.id])}
                            title="Generate job-exam short note and related topics"
                            className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] hover:bg-emerald-50/70 hover:text-emerald-950 hover:border-emerald-300 dark:hover:bg-[#18384A] border border-slate-300/90 dark:border-[#244252] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <BookOpen className="w-3 h-3 text-emerald-700 dark:text-[#00ED64]" />
                            <span>
                              {verifyLoading[q.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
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

                    {/* Explanation & Updated Note + Freshness */}
                    <div className="space-y-3.5 sm:space-y-4 empty:hidden">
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
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination Footer */}
          {filteredQuestions.length > pageSize && (
            <div className="no-print px-4 py-3.5 sm:px-6 sm:py-4 bg-slate-50/90 dark:bg-[#112733]/70 border-t border-slate-200 dark:border-[#1C3442] flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <span className="text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0]">
                Showing {safePage * pageSize + 1}–
                {Math.min((safePage + 1) * pageSize, filteredQuestions.length)} of{' '}
                {filteredQuestions.length.toLocaleString()}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage === 0}
                  className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>

                {totalPages > 2 ? (
                  <select
                    value={safePage}
                    onChange={(e) => goToPage(Number(e.target.value))}
                    aria-label="Jump to page"
                    className="min-h-[40px] sm:min-h-[34px] px-2.5 py-1 text-xs font-mono-tabular bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
                  >
                    {Array.from({ length: totalPages }, (_, i) => (
                      <option key={i} value={i}>
                        Page {i + 1} / {totalPages}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs font-mono-tabular text-slate-700 dark:text-[#B8C7CC] px-1">
                    {safePage + 1} / {totalPages}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage >= totalPages - 1}
                  className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Mobile Slide-Over Chapter Drawer (< lg) */}
      <div
        onClick={() => setMobileChapterDrawerOpen(false)}
        className={`no-print lg:hidden fixed inset-0 z-[55] bg-slate-950/55 dark:bg-[#001E2B]/80 backdrop-blur-[2px] transition-opacity duration-200 ${
          mobileChapterDrawerOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />
      <aside
        id="topic-bank-chapter-drawer"
        aria-label="Chapter directory"
        className={`no-print lg:hidden fixed inset-y-0 left-0 z-[60] w-[86vw] max-w-[340px] bg-white dark:bg-[#0B2230] border-r border-slate-200 dark:border-[#1C3442] shadow-2xl dark:shadow-none flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-transform duration-200 ease-out ${
          mobileChapterDrawerOpen
            ? 'translate-x-0 pointer-events-auto'
            : '-translate-x-full pointer-events-none'
        }`}
      >
        <div className="px-4 py-3 border-b border-slate-200 dark:border-[#1C3442] bg-slate-50/90 dark:bg-[#112733] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="font-display text-sm font-bold text-slate-900 dark:text-[#E8EDEB] truncate">
              {activeModule?.titleBn}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-[#8899A0] truncate">
              অধ্যায় ও পরিচ্ছেদ নির্বাচন করুন
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileChapterDrawerOpen(false)}
            aria-label="Close chapter drawer"
            className="w-9 h-9 rounded-lg border border-slate-200 dark:border-[#244252] bg-white dark:bg-[#0B2230] text-slate-700 dark:text-[#E8EDEB] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {renderChapterDirectoryBody(true)}
      </aside>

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
