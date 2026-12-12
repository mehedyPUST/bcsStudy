'use client';

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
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
import { useTheme } from '@/src/contexts/ThemeContext';
import { hapticCorrect, hapticToggle, hapticWrong } from '@/src/lib/haptics';
import {
  getQuestionSearchText,
  sortByKeyDesc,
} from '@/src/lib/mcqAlgorithms';
import {
  getQuestionReadOrderMs,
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
import {
  appendMcqVerificationExplanation,
  applyMcqVerificationToBank,
  requestMcqAiVerification,
} from '@/src/lib/mcqAiVerification';
import { BANGLA_OPTION_LABELS, formatMcqAsStudyNote } from '@/src/lib/noteFormatters';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';
import { scheduleScrollToElementStart } from '@/src/lib/scrollNavigation';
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
  const { focusMode } = useTheme();
  const defaultTopicId = TOPIC_MODULES[0]?.id ?? 'bd-constitution';

  const [topicId, setTopicId] = useState<string>(routeState?.topicId || defaultTopicId);
  const [subtopicId, setSubtopicId] = useState<string>(routeState?.subtopicId || 'all');
  const [readFilter, setReadFilter] = useState<TopicReadFilter>(
    routeState?.readFilter ?? 'all'
  );
  const [searchQuery, setSearchQuery] = useState<string>(routeState?.query ?? '');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [explanationOpenIds, setExplanationOpenIds] = useState<Record<string, boolean>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [page, setPage] = useState<number>(0);

  const [chapterSearch, setChapterSearch] = useState<string>('');
  const [chapterSort, setChapterSort] = useState<ChapterSortMode>('order');
  const [questionSort, setQuestionSort] = useState<'default' | 'unread-first' | 'mistakes-first'>('default');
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
  const firstQuestionRef = useRef<HTMLElement | null>(null);
  const pendingPageScrollRef = useRef(false);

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

  useEffect(() => {
    if (focusMode) {
      setMobileChapterDrawerOpen(false);
    }
  }, [focusMode]);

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

  // Single-pass read counts across all 12 topic modules
  const { readCountByModuleId, totalTopicReadCount } = useMemo(() => {
    const byMod: Record<string, number> = {};
    let totalRead = 0;
    const values = Object.values(questionProgress);
    for (let i = 0; i < values.length; i++) {
      const p = values[i];
      if (!p.isRead || p.purged || p.trashed) continue;
      for (let m = 0; m < TOPIC_MODULES.length; m++) {
        const mod = TOPIC_MODULES[m];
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
    let hasOverride = false;
    for (const _k in questionOverrides) {
      hasOverride = true;
      break;
    }
    if (!hasOverride) return loadedQuestions;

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

  const {
    activeTopicQuestions,
    trashedTopicQuestions,
    subtopicCounts,
    subtopicReadCounts,
  } = useMemo(() => {
    const active: TopicMcqItem[] = [];
    const trashed: TopicMcqItem[] = [];
    const counts: Record<string, number> = {};
    const reads: Record<string, number> = {};

    for (let i = 0; i < topicQuestions.length; i++) {
      const q = topicQuestions[i];
      const prog = questionProgress[q.id];
      if (prog?.purged) continue;
      if (prog?.trashed) {
        trashed.push(q);
        continue;
      }
      active.push(q);
      counts[q.subtopicId] = (counts[q.subtopicId] ?? 0) + 1;
      if (prog?.isRead) {
        reads[q.subtopicId] = (reads[q.subtopicId] ?? 0) + 1;
      }
    }

    if (active.length === 0) {
      const subs = activeModule?.subtopics ?? [];
      for (let i = 0; i < subs.length; i++) {
        const sub = subs[i];
        const parsed = Number.parseInt(sub.articleRange ?? '', 10);
        if (Number.isFinite(parsed) && parsed > 0) {
          counts[sub.id] = parsed;
        }
      }
    }

    return {
      activeTopicQuestions: active,
      trashedTopicQuestions: trashed,
      subtopicCounts: counts,
      subtopicReadCounts: reads,
    };
  }, [topicQuestions, activeModule, questionProgress]);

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
    const needle = deferredSearchQuery.trim().toLowerCase();
    const pool = readFilter === 'trash' ? scopedTrashedQuestions : scopedPoolQuestions;
    const list: TopicMcqItem[] = [];

    for (let i = 0; i < pool.length; i++) {
      const q = pool[i];
      const prog = questionProgress[q.id];
      if (readFilter === 'unread' && prog?.isRead) continue;
      if (readFilter === 'read' && !prog?.isRead) continue;
      if (readFilter === 'bookmarked' && !prog?.bookmarked) continue;
      if (readFilter === 'mistakes' && !prog?.lastWrong) continue;

      if (needle && !getQuestionSearchText(q).includes(needle)) {
        continue;
      }
      list.push(q);
    }

    if (readFilter === 'read' && questionSort === 'default') {
      return sortByKeyDesc(list, (q) => getQuestionReadOrderMs(questionProgress[q.id]));
    }
    if (questionSort === 'unread-first') {
      return sortByKeyDesc(list, (q) => (questionProgress[q.id]?.isRead ? 0 : 1));
    }
    if (questionSort === 'mistakes-first') {
      return sortByKeyDesc(list, (q) =>
        questionProgress[q.id]?.lastWrong ? 2 : questionProgress[q.id]?.isRead ? 0 : 1
      );
    }
    return list;
  }, [
    scopedPoolQuestions,
    scopedTrashedQuestions,
    readFilter,
    questionSort,
    deferredSearchQuery,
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
    (questionSort !== 'default' ? 1 : 0) +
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
    if (clamped === safePage) return;
    pendingPageScrollRef.current = true;
    setPage(clamped);
  };

  useEffect(() => {
    if (!pendingPageScrollRef.current) return;
    pendingPageScrollRef.current = false;
    return scheduleScrollToElementStart(() => firstQuestionRef.current ?? questionStreamTopRef.current);
  }, [safePage]);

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
    setQuestionSort('default');
    setSearchQuery('');
    setPage(0);
    emitTopicUrlSync({ subtopicId: 'all', readFilter: 'all', query: '' });
  };

  const handleToggleShowAllAnswers = () => {
    setShowAllAnswers((prev) => !prev);
    setRevealedIds({});
    setExplanationOpenIds({});
  };

  const handleSelectOption = async (q: TopicMcqItem, optIdx: number) => {
    if (selectedOptions[q.id] !== undefined) return;
    if (optIdx === q.correctIndex) {
      hapticCorrect();
    } else {
      hapticWrong();
    }
    setSelectedOptions((prev) => ({ ...prev, [q.id]: optIdx }));
    if (user) {
      try {
        await recordQuestionAttempt(
          user.uid,
          q.id,
          q.subjectId,
          optIdx === q.correctIndex,
          questionProgress[q.id]
        );
      } catch (err) {
        setFloatingToast({
          type: 'err',
          text: err instanceof Error ? err.message : 'উত্তর সংরক্ষণ করা যায়নি।',
        });
      }
    }
  };

  const handleToggleRead = async (q: TopicMcqItem) => {
    if (!user) return;
    hapticToggle();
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
    hapticToggle();
    try {
      await toggleQuestionBookmark(
        user.uid,
        q.id,
        q.subjectId,
        !(questionProgress[q.id]?.bookmarked ?? false),
        questionProgress[q.id]
      );
    } catch (err) {
      setFloatingToast({
        type: 'err',
        text: err instanceof Error ? err.message : 'বুকমার্ক আপডেট করা যায়নি।',
      });
    }
  };

  const handleSaveToNotes = async (q: TopicMcqItem) => {
    if (!user || savingNoteId === q.id) return;
    setSavingNoteId(q.id);
    try {
      const baseMcq = toMcqQuestion(q);
      const batchContext = q.articleRef
        ? `${q.subtopicLabel} · ${q.articleRef}`
        : q.subtopicLabel;
      const notePayload = formatMcqAsStudyNote(
        {
          ...baseMcq,
          bcsBatch: baseMcq.bcsBatch || batchContext,
        },
        batchContext
      );
      await saveStudyNote(user.uid, {
        ...notePayload,
        title: `${q.articleRef ? `[${q.articleRef}] ` : ''}${q.question}`.slice(0, 90),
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

  const getTopicBatchLabel = (q: TopicMcqItem) =>
    (q.bcsBatch ?? q.articleRef ?? activeModule?.titleEn ?? 'Topic Bank').slice(0, 80);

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
      const data = await requestMcqAiVerification({
        user,
        question: {
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          bcsBatch: q.bcsBatch ?? q.articleRef ?? q.subtopicLabel,
          source: q.source,
          updatedNote: q.updatedNote,
          subjectId: q.subjectId,
        },
        mode,
      });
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

  const handleApplyVerification = async (q: TopicMcqItem) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict) return;
    setApplyingVerifyId(q.id);
    try {
      const baseMcq = toMcqQuestion(q);
      await applyMcqVerificationToBank(
        user.uid,
        {
          ...baseMcq,
          bcsBatch: getTopicBatchLabel(q),
          isCustom: false,
          inDatabase: Boolean(questionOverrides[q.id]?.inDatabase),
        },
        verdict,
        { fallbackBatchGroup: 'custom' }
      );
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
      const baseMcq = toMcqQuestion(q);
      await appendMcqVerificationExplanation(
        user.uid,
        {
          ...baseMcq,
          bcsBatch: getTopicBatchLabel(q),
          isCustom: false,
          inDatabase: Boolean(questionOverrides[q.id]?.inDatabase),
        },
        verdict,
        { fallbackBatchGroup: 'custom' }
      );
      setAddedExplanationIds((prev) => ({ ...prev, [q.id]: true }));
      setRevealedIds((prev) => ({ ...prev, [q.id]: true }));
      setExplanationOpenIds((prev) => ({ ...prev, [q.id]: true }));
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
      <div className="p-3.5 border-b border-[var(--border-hairline)] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FolderTree
              className="w-4 h-4 text-[var(--accent-ink)] shrink-0"
              aria-hidden="true"
            />
            <span className="font-display text-sm font-bold text-[var(--ink-primary)] truncate">
              অধ্যায় তালিকা
            </span>
            <span className="font-mono-tabular text-xs text-[var(--ink-muted)] shrink-0">
              ({activeModule?.subtopics.length ?? 0})
            </span>
          </div>

          <div
            role="group"
            aria-label="Sort chapters"
            className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] shrink-0"
          >
            <button
              type="button"
              onClick={() => setChapterSort('order')}
              className={`px-2 py-1 text-[11px] rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                chapterSort === 'order'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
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
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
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
              className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={chapterSearch}
              onChange={(e) => setChapterSearch(e.target.value)}
              placeholder="অধ্যায় বা টপিক খুঁজুন…"
              aria-label="Filter chapters by name"
              className="w-full min-h-[38px] pl-8 pr-7 py-1.5 text-xs bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:bg-[var(--bg-surface-elevated)] focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
            />
            {chapterSearch && (
              <button
                type="button"
                onClick={() => setChapterSearch('')}
                aria-label="Clear chapter search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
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
          inDrawer ? 'flex-1 min-h-0' : 'max-h-[calc(100dvh-17rem)]'
        }`}
      >
        <button
          type="button"
          onClick={() => selectSubtopic('all')}
          aria-current={subtopicId === 'all' ? 'true' : undefined}
          className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
            subtopicId === 'all'
              ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
              : 'border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <span className="text-xs font-semibold truncate">
            সব অধ্যায় (সমন্বিত)
          </span>
          <span className="font-mono-tabular text-[11px] font-semibold shrink-0">
            {moduleDisplayTotal.toLocaleString()}
          </span>
        </button>

        <div className="my-1.5 border-t border-[var(--border-hairline)]" />

        {organizedSubtopics.length === 0 ? (
          <div className="px-3 py-6 text-center space-y-2">
            <p className="text-xs text-[var(--ink-muted)]">
              “{chapterSearch}” নামে কোনো অধ্যায় পাওয়া যায়নি
            </p>
            <button
              type="button"
              onClick={() => setChapterSearch('')}
              className="text-xs font-semibold text-[var(--accent-ink)] underline cursor-pointer"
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
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                    : 'border-transparent hover:bg-[var(--bg-surface-soft)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <span
                      className={`font-mono-tabular text-[11px] pt-0.5 shrink-0 ${
                        active
                          ? 'text-[var(--accent-ink)] font-semibold'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {String(orderIndex).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-xs leading-snug ${
                          active
                            ? 'font-semibold text-[var(--accent-ink)]'
                            : 'font-medium text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {sub.titleBn}
                      </div>
                      {subtitle && (
                        <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 truncate">
                          {subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`font-mono-tabular text-[11px] shrink-0 pt-0.5 ${
                      active
                        ? 'font-semibold text-[var(--accent-ink)]'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {readCount > 0 ? `${readCount}/${count}` : count}
                  </span>
                </div>

                {pct > 0 && (
                  <div className="mt-1.5 h-1 rounded-full bg-[var(--bg-canvas)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent-primary)] transition-all"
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
      {!focusMode && (
      <header className="no-print space-y-3">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)] [text-wrap:balance]">
              Topic-Based Question Bank · টপিক ভিত্তিক প্রশ্ন ব্যাংক
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5">
              বিসিএস সিলেবাসের ৫টি প্রধান বিভাগ · {TOPIC_MODULES.length}টি বিষয় ·{' '}
              <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                {TOPIC_TOTAL_COUNT.toLocaleString()}+
              </span>{' '}
              অধ্যায়ভিত্তিক প্রশ্ন
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-3 text-xs font-mono-tabular text-[var(--ink-muted)] shrink-0">
            <span>
              মোট পঠিত:{' '}
              <strong className="text-[var(--accent-ink)]">
                {totalTopicReadCount.toLocaleString()}
              </strong>{' '}
              / {TOPIC_TOTAL_COUNT.toLocaleString()}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setAllModulesOpen((v) => !v)}
              aria-expanded={allModulesOpen}
              className="inline-flex items-center gap-1.5 font-sans font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer whitespace-nowrap"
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
          <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            {TOPIC_DOMAIN_GROUPS.map((group) => (
              <div key={group.id} className="space-y-2">
                <div className="text-xs font-semibold text-[var(--ink-muted)] border-b border-[var(--border-hairline)] pb-1">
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
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)]'
                            : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] hover:border-[var(--accent-border)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 min-w-0">
                            <Icon
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected
                                  ? 'text-[var(--accent-ink)]'
                                  : 'text-[var(--ink-muted)]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                              {mod.titleBn}
                            </span>
                          </span>
                          <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent-ink)] shrink-0">
                            {mod.totalCount.toLocaleString()}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] font-mono-tabular text-[var(--ink-muted)]">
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
          className="bcs-slide-bar md:flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]"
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
                    ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                    : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent'
                }`}
              >
                <span>{group.shortBn}</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    isActiveDomain
                      ? 'text-[var(--accent-ink)]'
                      : 'text-[var(--ink-muted)]'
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
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--accent-border)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                          : 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
                      }`}
                    >
                      <TopicIcon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-[var(--ink-primary)] truncate">
                        {mod.titleBn}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] font-mono-tabular truncate">
                        {mod.subtopics.length} অধ্যায় · পঠিত {modReadCount}/
                        {mod.totalCount.toLocaleString()} ({pct}%)
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-[var(--accent-ink)] shrink-0">
                    {mod.totalCount.toLocaleString()}
                  </span>
                </div>

                <div className="mt-2.5 h-1 rounded-full bg-[var(--bg-canvas)] overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      isSelected
                        ? 'bg-[var(--accent-primary)]'
                        : 'bg-[var(--accent-primary)]/60'
                    }`}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </header>
      )}

      {/* Level 2 + 3: Two-Column Workspace (Sticky Chapter Directory + Focused Study Stream) */}
      <div
        className={`grid grid-cols-1 gap-4 items-start ${
          focusMode ? '' : 'lg:grid-cols-[296px_minmax(0,1fr)] xl:grid-cols-[312px_minmax(0,1fr)]'
        }`}
      >
        {/* Desktop Sticky Chapter Directory */}
        {!focusMode && (
          <aside className="no-print hidden lg:flex lg:flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] lg:sticky lg:top-4 overflow-hidden">
            {renderChapterDirectoryBody(false)}
          </aside>
        )}

        {/* Main Study & Question Workspace */}
        <section
          ref={questionStreamTopRef}
          aria-labelledby="topic-bank-heading"
          className="space-y-3.5 sm:space-y-4 touch-pan-y overscroll-x-contain min-w-0"
        >
          {/* Context Header & Study Actions */}
          {!focusMode && (
          <div className="no-print px-4 py-3.5 sm:px-6 sm:py-4 border border-[var(--border-hairline)] rounded-2xl bg-[var(--bg-surface-soft)] space-y-3">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--ink-muted)]">
                  <span className="font-semibold text-[var(--accent-ink)]">
                    {activeDomain.shortBn}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeModule?.titleEn}</span>
                  {statsSummary.accuracy !== null && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular font-semibold text-[var(--accent-ink)]">
                        সঠিকতা {statsSummary.accuracy}%
                      </span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <h3
                    id="topic-bank-heading"
                    className="font-display text-lg sm:text-xl font-bold text-[var(--ink-primary)]"
                  >
                    {activeSubtopicObj ? activeSubtopicObj.titleBn : activeModule?.titleBn}
                  </h3>
                  <span className="text-xs font-mono-tabular text-[var(--ink-secondary)] whitespace-nowrap">
                    {filteredQuestions.length.toLocaleString()} /{' '}
                    {moduleDisplayTotal.toLocaleString()} প্রশ্ন
                  </span>
                </div>

                {!activeSubtopicObj && activeModule?.description && (
                  <p className="text-xs text-[var(--ink-secondary)] line-clamp-2 max-w-3xl">
                    {activeModule.description}
                  </p>
                )}
              </div>

              {/* Primary Study Mode & Launch Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleShowAllAnswers}
                  aria-pressed={showAllAnswers}
                  className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showAllAnswers
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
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
                        className="w-3.5 h-3.5 text-[var(--accent-ink)]"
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
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  aria-label="Print filtered question sheet"
                  title="Print Sheet"
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FolderTree
                    className="w-4 h-4 text-[var(--accent-ink)]"
                    aria-hidden="true"
                  />
                  <span>অধ্যায় ({activeModule.subtopics.length})</span>
                </button>

                <select
                  value={subtopicId}
                  onChange={(e) => selectSubtopic(e.target.value)}
                  aria-label="Select chapter or subtopic"
                  className="flex-1 min-w-0 min-h-[42px] px-3 py-2 text-xs bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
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
                  className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                  className="w-full min-h-[40px] pl-9 pr-8 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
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
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div
                role="tablist"
                aria-label="Filter topic questions by progress"
                className="bcs-slide-bar md:flex-wrap gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg shrink-0"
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
                    role="tab"
                    aria-selected={readFilter === item.id}
                    onClick={() => {
                      setReadFilter(item.id);
                      setPage(0);
                      emitTopicUrlSync({ readFilter: item.id });
                    }}
                    className={`min-h-[34px] md:min-h-[30px] px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap font-mono-tabular cursor-pointer ${
                      readFilter === item.id
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                        : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-1.5 min-h-[38px] md:min-h-[40px] px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] shrink-0">
                <ArrowDownUp className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
                <select
                  value={questionSort}
                  onChange={(e) => {
                    setQuestionSort(
                      e.target.value as 'default' | 'unread-first' | 'mistakes-first'
                    );
                    setPage(0);
                  }}
                  aria-label="Sort topic questions"
                  className="bg-transparent text-xs font-medium text-[var(--ink-primary)] focus:outline-none cursor-pointer"
                >
                  <option value="default">মূল ক্রম (Default)</option>
                  <option value="unread-first">অপঠিত আগে (Unread First)</option>
                  <option value="mistakes-first">ভুল উত্তর আগে (Mistakes)</option>
                </select>
              </div>
            </div>

            {/* Active Filter Context Bar & Trash Management */}
            {(activeFilterCount > 0 || (readFilter === 'trash' && statsSummary.trashed > 0)) && (
              <div className="pt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[var(--ink-secondary)] truncate">
                    সক্রিয় ফিল্টার: <strong className="text-[var(--ink-primary)]">{buildFilterLabel()}</strong>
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
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 rounded-md hover:bg-rose-100 dark:hover:bg-rose-500/25 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Empty Trash</span>
                    </button>
                  )}

                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
          )}

          {/* Question Feed */}
          {loadingTopic ? (
            <div className="space-y-3.5" aria-busy="true" aria-label="Loading topic questions">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="px-4 py-6 sm:px-8 sm:py-7 space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-3.5 w-10 rounded ja-skeleton" />
                    <div className="h-3.5 w-40 rounded ja-skeleton" />
                  </div>
                  <div className="space-y-2 reading-measure">
                    <div className="h-5 w-11/12 rounded-md ja-skeleton" />
                    <div className="h-5 w-3/4 rounded-md ja-skeleton" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 reading-measure">
                    {[0, 1, 2, 3].map((opt) => (
                      <div
                        key={opt}
                        className="h-[54px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]/55 px-4 flex items-center gap-3"
                      >
                        <div className="w-7 h-7 rounded-lg ja-skeleton shrink-0" />
                        <div className="h-4 w-1/2 rounded ja-skeleton" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-xs font-medium text-[var(--ink-muted)] text-center pt-1">
                {activeModule?.titleBn} ({activeModule?.totalCount.toLocaleString()} প্রশ্ন) লোড হচ্ছে...
              </p>
            </div>
          ) : topicLoadError ? (
            <div role="alert" className="p-10 text-center space-y-2.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl">
              <p className="text-sm font-medium text-rose-700 dark:text-rose-400">
                {topicLoadError}
              </p>
              <button
                type="button"
                onClick={() => setReloadToken((n) => n + 1)}
                className="px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg cursor-pointer"
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : pageItems.length === 0 ? (
            <div className="p-10 text-center space-y-2.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl">
              <p className="text-sm font-semibold text-[var(--ink-primary)]">
                {readFilter === 'trash'
                  ? 'ট্র্যাশে কোনো প্রশ্ন নেই'
                  : 'আপনার ফিল্টারের সাথে কোনো প্রশ্ন মেলেনি'}
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                {readFilter === 'trash'
                  ? 'ডিলিট করা প্রশ্নগুলো পুনরুদ্ধারের জন্য এখানে সংরক্ষিত থাকে।'
                  : 'সার্চ শব্দ, পঠিত অবস্থা বা অধ্যায় ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।'}
              </p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-1 px-3.5 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-3.5">
              {filteredQuestions.length > pageSize && (
                <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--ink-muted)]">
                  <span className="font-mono-tabular">
                    Questions{' '}
                    <strong className="text-[var(--ink-primary)]">
                      {safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, filteredQuestions.length)}
                    </strong>{' '}
                    of {filteredQuestions.length.toLocaleString()} · Page {safePage + 1} / {totalPages}
                  </span>
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => goToPage(safePage - 1)}
                      disabled={safePage === 0}
                      aria-label="Previous question page"
                      className="min-h-[34px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPage(safePage + 1)}
                      disabled={safePage >= totalPages - 1}
                      aria-label="Next question page"
                      className="min-h-[34px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {pageItems.map((q, idx) => {
                const globalNumber = safePage * pageSize + idx + 1;
                const progress = questionProgress[q.id];
                const isRead = Boolean(progress?.isRead);
                const picked = selectedOptions[q.id];
                const isAnswerRevealed =
                  picked !== undefined ||
                  (revealedIds[q.id] !== undefined ? revealedIds[q.id] : showAllAnswers);
                const isExplanationOpen =
                  explanationOpenIds[q.id] !== undefined
                    ? explanationOpenIds[q.id]
                    : showAllAnswers;
                const mcqForPanel = toMcqQuestion(q);

                return (
                  <article
                    key={q.id}
                    ref={idx === 0 ? firstQuestionRef : undefined}
                    className={`group/mcq px-4 py-6 sm:px-8 sm:py-7 flex flex-col gap-4 sm:gap-4.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors ${
                      idx === 0 ? 'scroll-mt-3 sm:scroll-mt-4' : ''
                    }`}
                  >
                    {/* Unboxed Metadata Line */}
                    <div className="text-xs text-[var(--ink-muted)] flex flex-wrap items-center gap-y-1">
                      <span className="font-mono-tabular font-semibold text-[var(--ink-secondary)]">
                        #{String(globalNumber).padStart(2, '0')}
                      </span>
                      {q.articleRef && (
                        <>
                          <span className="mx-2 opacity-60" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-[var(--accent-ink)]">
                            {q.articleRef}
                          </span>
                        </>
                      )}
                      <span className="mx-2 opacity-60" aria-hidden="true">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() => selectSubtopic(q.subtopicId)}
                        className="text-[var(--ink-secondary)] hover:text-[var(--accent-ink)] hover:underline text-left cursor-pointer"
                      >
                        {q.subtopicLabel}
                      </button>
                      {q.updatedNote && (
                        <>
                          <span className="mx-2 opacity-60" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-[var(--accent-ink)]">
                            Updated Note
                          </span>
                        </>
                      )}
                      {isRead && (
                        <>
                          <span className="mx-2 opacity-60" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-[var(--accent-ink)]">
                            Read
                          </span>
                        </>
                      )}
                    </div>

                    {/* Question Prompt */}
                    <h4 className="reading-question reading-measure font-semibold text-[var(--ink-primary)]">
                      <ShonarBanglaText text={q.question} />
                    </h4>

                    {/* 4 Options Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full reading-measure">
                      {q.options.map((opt, optIdx) => {
                        const isCorrect = q.correctIndex === optIdx;
                        const isPicked = picked === optIdx;

                        let optClass =
                          'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]/45 hover:shadow-xs';
                        let badgeClass =
                          'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] group-hover/opt:border-[var(--accent-border)] group-hover/opt:bg-[var(--accent-soft)] group-hover/opt:text-[var(--accent-ink)]';
                        if (isAnswerRevealed) {
                          if (isCorrect) {
                            optClass =
                              'bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--ink-primary)] font-medium shadow-2xs';
                            badgeClass =
                              'bg-[var(--success-solid)] border-[var(--success-solid)] text-white dark:text-[var(--accent-on-primary)]';
                          } else if (isPicked && !isCorrect) {
                            optClass =
                              'bg-[var(--danger-bg)] border-[var(--danger-border)] text-[var(--ink-primary)] font-medium shadow-2xs';
                            badgeClass =
                              'bg-[var(--danger-border)] border-[var(--danger-border)] text-white';
                          } else {
                            optClass =
                              'bg-[var(--bg-surface-soft)]/65 border-[var(--border-hairline)] text-[var(--ink-muted)] opacity-80';
                            badgeClass =
                              'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-muted)]';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            data-haptic="custom"
                            onClick={() => void handleSelectOption(q, optIdx)}
                            className={`group/opt min-h-[54px] px-3.5 py-2.5 sm:px-4 sm:py-3 text-left border rounded-xl transition-all active:scale-[0.99] flex items-center justify-between gap-3 cursor-pointer ${optClass}`}
                          >
                            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                              <span
                                className={`font-baloo-da w-7 h-7 rounded-lg border text-[14px] font-semibold inline-flex items-center justify-center shrink-0 transition-colors ${badgeClass}`}
                              >
                                {BANGLA_OPTION_LABELS[optIdx]}
                              </span>
                              <span className="reading-option">
                                <ShonarBanglaText text={opt} />
                              </span>
                            </div>
                            {isAnswerRevealed && isCorrect && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--success-ink)] shrink-0">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Correct</span>
                              </span>
                            )}
                            {isAnswerRevealed && isPicked && !isCorrect && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--danger-ink)] shrink-0">
                                <XCircle className="w-4 h-4" />
                                <span>Wrong</span>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Calm Quiet Action Controls Row (Below MCQ, aligned with options panel) */}
                    <div className="no-print bcs-slide-bar sm:flex-wrap sm:items-center sm:justify-between gap-1.5 w-full reading-measure pt-2.5 border-t border-[var(--border-hairline)]/80">
                      {readFilter === 'trash' ? (
                        <div className="flex items-center gap-2 ml-auto">
                          <button
                            type="button"
                            onClick={() => void handleRestoreItem(q)}
                            className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDialog({ mode: 'purge', item: q })}
                            className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-semibold text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/40 hover:bg-rose-100 dark:hover:bg-rose-500/25 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete Forever</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleToggleRead(q)}
                            aria-pressed={isRead}
                            aria-label={isRead ? 'Mark question as unread' : 'Mark question as read'}
                            className={`min-h-[38px] sm:min-h-[30px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-2 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                              isRead ? MCQ_ACTION_THEME.activeEmerald : MCQ_ACTION_THEME.neutral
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
                            aria-expanded={isExplanationOpen}
                            onClick={() => {
                              const nextOpen = !isExplanationOpen;
                              setExplanationOpenIds((prev) => ({ ...prev, [q.id]: nextOpen }));
                              if (picked === undefined) {
                                setRevealedIds((prev) => ({ ...prev, [q.id]: nextOpen }));
                              }
                            }}
                            className={`min-h-[38px] sm:min-h-[30px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-2 py-1 text-xs font-semibold border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                              isExplanationOpen ? MCQ_ACTION_THEME.activeEmerald : MCQ_ACTION_THEME.neutral
                            }`}
                          >
                            {isExplanationOpen ? 'Hide' : picked !== undefined ? 'Explanation' : 'Answer'}
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleCheckLatest(q, 'verify')}
                            disabled={Boolean(verifyLoading[q.id])}
                            title="Verify latest accuracy against web sources"
                            className={`min-h-[38px] sm:min-h-[30px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-2 py-1 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.verify}`}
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
                            className={`min-h-[38px] sm:min-h-[30px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-2 py-1 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.emeraldHover}`}
                          >
                            <BookOpen className="w-3 h-3 text-[var(--accent-ink)]" />
                            <span>
                              {verifyLoading[q.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleSaveToNotes(q)}
                            disabled={savingNoteId === q.id}
                            aria-label="Save question to Revision Notes"
                            className={`min-h-[38px] sm:min-h-[30px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-2 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                              savedNoteIds[q.id]
                                ? MCQ_ACTION_THEME.activeEmerald
                                : MCQ_ACTION_THEME.emeraldHover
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
                            className={`min-h-[38px] sm:min-h-[30px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-2 py-1 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.neutral}`}
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleBookmark(q)}
                            aria-pressed={Boolean(progress?.bookmarked)}
                            aria-label={progress?.bookmarked ? 'Remove bookmark' : 'Bookmark question'}
                            className={`min-h-[38px] sm:min-h-[30px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-2 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                              progress?.bookmarked
                                ? MCQ_ACTION_THEME.activeAmber
                                : MCQ_ACTION_THEME.neutral
                            }`}
                          >
                            <Bookmark className="w-3 h-3" />
                            <span>{progress?.bookmarked ? 'Saved' : 'Save'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setConfirmDialog({ mode: 'trash', item: q })}
                            aria-label="Move question to Trash"
                            className={`min-h-[38px] sm:min-h-[30px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-2 py-1 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.dangerHover}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </>
                      )}
                    </div>

                    {/* Explanation & Updated Note + Freshness */}
                    <div className="space-y-3.5 sm:space-y-4 empty:hidden w-full reading-measure">
                      {isExplanationOpen && (
                        <div className="p-4 sm:p-5 bg-[var(--bg-surface-elevated)] border border-[var(--accent-border)]/75 rounded-2xl shadow-2xs space-y-2.5 reading-explanation text-[var(--ink-secondary)]">
                          <div>
                            <span className="font-semibold text-[var(--accent-ink)]">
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
                            <div className="pt-2.5 border-t border-[var(--accent-border)]/60 text-xs sm:text-[14px]">
                              <span className="font-semibold text-[var(--accent-ink)]">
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
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination Footer */}
          {filteredQuestions.length > pageSize && (
            <div className="no-print px-4 py-3.5 sm:px-6 sm:py-4 bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                Showing {safePage * pageSize + 1}–
                {Math.min((safePage + 1) * pageSize, filteredQuestions.length)} of{' '}
                {filteredQuestions.length.toLocaleString()}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage === 0}
                  className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>

                {totalPages > 2 ? (
                  <select
                    value={safePage}
                    onChange={(e) => goToPage(Number(e.target.value))}
                    aria-label="Jump to page"
                    className="min-h-[40px] sm:min-h-[34px] px-2.5 py-1 text-xs font-mono-tabular bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                  >
                    {Array.from({ length: totalPages }, (_, i) => (
                      <option key={i} value={i}>
                        Page {i + 1} / {totalPages}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs font-mono-tabular text-[var(--ink-secondary)] px-1">
                    {safePage + 1} / {totalPages}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage >= totalPages - 1}
                  className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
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
        className={`no-print lg:hidden fixed inset-0 z-[55] bg-black/50 dark:bg-black/70 backdrop-blur-[2px] transition-opacity duration-200 ${
          mobileChapterDrawerOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />
      <aside
        id="topic-bank-chapter-drawer"
        aria-label="Chapter directory"
        className={`no-print lg:hidden fixed inset-y-0 left-0 z-[60] w-[86vw] max-w-[340px] bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] shadow-[var(--shadow-elevated)] flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-transform duration-200 ease-out ${
          mobileChapterDrawerOpen
            ? 'translate-x-0 pointer-events-auto'
            : '-translate-x-full pointer-events-none'
        }`}
      >
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="font-display text-sm font-bold text-[var(--ink-primary)] truncate">
              {activeModule?.titleBn}
            </div>
            <div className="text-[11px] text-[var(--ink-muted)] truncate">
              অধ্যায় ও পরিচ্ছেদ নির্বাচন করুন
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileChapterDrawerOpen(false)}
            aria-label="Close chapter drawer"
            className="w-9 h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {renderChapterDirectoryBody(true)}
      </aside>

      {floatingToast && (
        <div
          role="status"
          className={`no-print fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-[var(--shadow-elevated)] flex items-center gap-2 ${
            floatingToast.type === 'ok'
              ? 'bg-[var(--bg-surface-elevated)] border-[var(--accent-border)] text-[var(--ink-primary)]'
              : 'bg-[var(--danger-bg)] border-[var(--danger-border)] text-[var(--danger-ink)]'
          }`}
        >
          {floatingToast.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--success-ink)]" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 text-[var(--danger-ink)]" aria-hidden="true" />
          )}
          <span>{floatingToast.text}</span>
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
