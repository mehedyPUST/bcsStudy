'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArchiveRestore,
  Bookmark,
  BookmarkPlus,
  BookOpen,
  Calendar,
  CheckCircle2,
  Database,
  Edit3,
  Eye,
  EyeOff,
  FilePlus2,
  FolderArchive,
  Globe,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Timer,
  Trash2,
  XCircle,
} from 'lucide-react';
import { AiProviderSwitcher } from '@/src/components/AiProviderSwitcher';
import { AnswerFreshnessPanel } from '@/src/components/AnswerFreshnessPanel';
import {
  McqEditorModal,
  type McqEditorSavePayload,
} from '@/src/components/McqEditorModal';
import { McqTrashConfirmModal } from '@/src/components/McqTrashConfirmModal';
import {
  formatShortUrlLabel,
  LinkButton,
  RichTextWithLinks,
} from '@/src/components/RichTextWithLinks';
import {
  OPTION_LABELS,
  ShonarBanglaText,
} from '@/src/components/ShonarBanglaText';
import { SUBJECT_MAP } from '@/src/data/bcsData';
import { useAiProvider } from '@/src/contexts/AiProviderContext';
import { useAuth } from '@/src/contexts/AuthContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import {
  listRecentDailyDigests,
  listUserDailyDigests,
  mergeVerificationIntoExplanation,
  mergeVerificationResult,
  moveQuestionToTrash,
  permanentlyDeleteTrashedQuestion,
  recordQuestionAttempt,
  restoreQuestionFromTrash,
  saveBankQuestion,
  saveStudyNote,
  toggleQuestionBookmark,
  type DailyDigestItemRecord,
  type DailyDigestRecord,
} from '@/src/lib/bcsStore';
import {
  deleteDigestForDate,
  ensureDailyDigestForDate,
  findAnyCachedDailyDigestForDate,
  getCachedDailyDigestSync,
  listSavedMongoDigestSummaries,
  readQuizAnswersForDate,
  saveExistingDigestForDate,
  writeQuizAnswersForDate,
  type RecentFocusArea,
} from '@/src/lib/dailyDigestSync';
import { getStoredAiProvider, type AiProvider } from '@/src/lib/aiProvider';
import {
  appendMcqVerificationExplanation,
  applyMcqVerificationToBank,
  requestMcqAiVerification,
} from '@/src/lib/mcqAiVerification';
import { getDhakaDateKey, isValidDateKey } from '@/src/lib/validation';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';
import type { RecentRouteState } from '@/src/lib/workspaceRoutes';
import type {
  AnswerVerificationResult,
  McqQuestion,
  QuestionProgressRecord,
  SubjectId,
  VerificationMode,
} from '@/src/types/bcs';

interface RecentViewProps {
  initialDate?: string | null;
  initialSubject?: SubjectId | 'all';
  savedRecentQuestions?: McqQuestion[];
  trashedRecentQuestions?: McqQuestion[];
  questionProgress?: Record<string, QuestionProgressRecord>;
  onUrlSync?: (next: RecentRouteState, options?: { replace?: boolean }) => void;
  onLaunchPracticeSet: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest: (questions: McqQuestion[], label: string) => void;
}

const FOCUS_AREA_OPTIONS: Array<{ id: RecentFocusArea; label: string }> = [
  { id: 'mixed', label: 'সমন্বিত (সব বিষয়)' },
  { id: 'bangladesh_economy', label: 'বাংলাদেশ ও অর্থনীতি' },
  { id: 'international_diplomacy', label: 'আন্তর্জাতিক ও কূটনীতি' },
  { id: 'science_environment', label: 'বিজ্ঞান, প্রযুক্তি ও জলবায়ু' },
];

function toMcqQuestion(item: DailyDigestItemRecord): McqQuestion {
  return {
    id: `recent_${item.digestDate}_${item.id}`,
    subjectId: item.subjectId,
    question: item.question,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.explanation,
    source: item.sourceTitle || 'সাম্প্রতিক সংবাদ বিশ্লেষণ',
    bcsBatch: `Recent (${item.digestDate})`,
    batchGroup: 'recent-affairs',
    updatedNote: item.topicTag ? `টপিক: ${item.topicTag}` : undefined,
    isCustom: false,
    inDatabase: false,
  };
}

type RecentSubTab = 'digest' | 'saved';
type SavedRecentFilterMode = 'active' | 'bookmarked' | 'mistakes' | 'trash';

export function RecentView({
  initialDate = null,
  initialSubject = 'all',
  savedRecentQuestions = [],
  trashedRecentQuestions = [],
  questionProgress = {},
  onUrlSync,
  onLaunchPracticeSet,
  onLaunchModelTest,
}: RecentViewProps) {
  const { user, isAdmin } = useAuth();
  const { focusMode } = useTheme();
  const { provider: aiProvider, setProvider: setAiProvider } = useAiProvider();
  const alternateAiProvider: AiProvider = aiProvider === 'gemini' ? 'groq' : 'gemini';
  const todayKey = getDhakaDateKey();
  const resolvedInitialDate =
    initialDate && isValidDateKey(initialDate) ? initialDate : todayKey;

  const initialCachedToday = useMemo(
    () =>
      resolvedInitialDate === todayKey
        ? getCachedDailyDigestSync(todayKey, 'mixed')
        : findAnyCachedDailyDigestForDate(resolvedInitialDate, 'mixed'),
    [resolvedInitialDate, todayKey]
  );

  const [selectedDate, setSelectedDate] = useState<string>(resolvedInitialDate);
  const [focusArea, setFocusArea] = useState<RecentFocusArea>(
    initialCachedToday?.resolvedFocusArea ?? 'mixed'
  );
  const [recentDigests, setRecentDigests] = useState<DailyDigestRecord[]>([]);
  const [userDigests, setUserDigests] = useState<DailyDigestRecord[]>([]);
  const [mongoDigests, setMongoDigests] = useState<DailyDigestRecord[]>([]);

  const [digest, setDigest] = useState<DailyDigestRecord | null>(
    initialCachedToday?.digest ?? null
  );
  const [items, setItems] = useState<DailyDigestItemRecord[]>(
    initialCachedToday?.items ?? []
  );
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);

  useEffect(() => {
    setSelectedDate(initialDate && isValidDateKey(initialDate) ? initialDate : todayKey);
  }, [initialDate, todayKey]);

  useEffect(() => {
    setSubjectFilter(initialSubject);
  }, [initialSubject]);

  const [loading, setLoading] = useState(!initialCachedToday);
  const [collecting, setCollecting] = useState(false);
  const [savingDateDigest, setSavingDateDigest] = useState(false);
  const [bulkSavingBank, setBulkSavingBank] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isFirestoreSynced, setIsFirestoreSynced] = useState<boolean>(
    Boolean(initialCachedToday?.firestoreSynced)
  );
  const [rulesNotice, setRulesNotice] = useState(
    Boolean(initialCachedToday?.rulesPendingDeploy)
  );

  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [explanationOpenIds, setExplanationOpenIds] = useState<Record<string, boolean>>({});
  const [savedBankIds, setSavedBankIds] = useState<Record<string, boolean>>({});
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);

  // Check Latest, Edit, and Delete state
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
  const [editingItem, setEditingItem] = useState<DailyDigestItemRecord | null>(null);
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<DailyDigestItemRecord | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Separate Saved Recent Affairs Bank state (isolated from BCS Question Bank)
  const [activeTab, setActiveTab] = useState<RecentSubTab>('digest');
  const [savedFilterMode, setSavedFilterMode] = useState<SavedRecentFilterMode>('active');
  const [savedSubjectFilter, setSavedSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [savedBatchFilter, setSavedBatchFilter] = useState<string>('all');
  const [savedSearchQuery, setSavedSearchQuery] = useState<string>('');
  const [savedShowAnswers, setSavedShowAnswers] = useState<boolean>(false);
  const [savedPickedOptions, setSavedPickedOptions] = useState<Record<string, number>>({});
  const [savedRevealedIds, setSavedRevealedIds] = useState<Record<string, boolean>>({});
  const [editingSavedQuestion, setEditingSavedQuestion] = useState<McqQuestion | null>(null);
  const [savedEditBusy, setSavedEditBusy] = useState(false);
  const [savedEditError, setSavedEditError] = useState<string | null>(null);
  const [trashTargetSaved, setTrashTargetSaved] = useState<{
    question: McqQuestion;
    mode: 'trash' | 'purge';
  } | null>(null);
  const [savedTrashBusy, setSavedTrashBusy] = useState(false);

  const persistedSavedIdSet = useMemo(
    () => new Set(savedRecentQuestions.map((q) => q.id)),
    [savedRecentQuestions]
  );

  const isDigestItemSaved = useCallback(
    (item: DailyDigestItemRecord) => {
      const bankId = `recent_${item.digestDate}_${item.id}`;
      return Boolean(savedBankIds[item.id] || persistedSavedIdSet.has(bankId));
    },
    [savedBankIds, persistedSavedIdSet]
  );

  const hydratedQuizKeyRef = useRef<string>('');
  const lastSavedQuizSigRef = useRef<string>('');
  const prevDateRef = useRef<string>(resolvedInitialDate);

  const buildQuizSignature = (
    quizKey: string,
    opts: Record<string, number>,
    revs: Record<string, boolean>
  ) => {
    const optPart = Object.entries(opts)
      .filter(([, v]) => Number.isInteger(v))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${v}`)
      .join(',');
    const revPart = Object.entries(revs)
      .filter(([, v]) => Boolean(v))
      .map(([k]) => k)
      .sort()
      .join(',');
    return `${quizKey}|${optPart}|${revPart}`;
  };

  // Restore saved quiz answers from Firestore & MongoDB whenever (user, selectedDate, focusArea) changes
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const quizKey = `${user.uid}:${selectedDate}:${focusArea}`;
    hydratedQuizKeyRef.current = '';

    void readQuizAnswersForDate(user.uid, selectedDate, focusArea)
      .then((saved) => {
        if (cancelled) return;
        lastSavedQuizSigRef.current = buildQuizSignature(
          quizKey,
          saved.selectedOptions,
          saved.revealedIds
        );
        hydratedQuizKeyRef.current = quizKey;
        setSelectedOptions(saved.selectedOptions);
        setRevealedIds(saved.revealedIds);
        setExplanationOpenIds({});
      })
      .catch(() => {
        if (cancelled) return;
        lastSavedQuizSigRef.current = buildQuizSignature(quizKey, {}, {});
        hydratedQuizKeyRef.current = quizKey;
        setSelectedOptions({});
        setRevealedIds({});
        setExplanationOpenIds({});
      });

    return () => {
      cancelled = true;
    };
  }, [user, selectedDate, focusArea]);

  // Persist quiz answers to Firestore & MongoDB for current (user, selectedDate, focusArea)
  useEffect(() => {
    if (!user) return;
    const quizKey = `${user.uid}:${selectedDate}:${focusArea}`;
    if (hydratedQuizKeyRef.current !== quizKey) return;
    const sig = buildQuizSignature(quizKey, selectedOptions, revealedIds);
    if (sig === lastSavedQuizSigRef.current) return;
    lastSavedQuizSigRef.current = sig;
    void writeQuizAnswersForDate(
      user.uid,
      selectedDate,
      focusArea,
      selectedOptions,
      revealedIds
    );
  }, [user, selectedDate, focusArea, selectedOptions, revealedIds]);

  const loadHistory = useCallback(async () => {
    if (!user) return;
    const [sharedRes, personalRes, mongoRes] = await Promise.allSettled([
      listRecentDailyDigests(60),
      listUserDailyDigests(user.uid, 60),
      listSavedMongoDigestSummaries(),
    ]);
    if (sharedRes.status === 'fulfilled') {
      setRecentDigests(sharedRes.value);
    }
    if (personalRes.status === 'fulfilled') {
      setUserDigests(personalRes.value);
    }
    if (mongoRes.status === 'fulfilled') {
      setMongoDigests(mongoRes.value);
    }
  }, [user]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const loadForDate = useCallback(
    async (
      dateKey: string,
      manualReload = false,
      targetFocus: RecentFocusArea = 'mixed',
      allowFocusFallback = false,
      overrideProvider?: AiProvider
    ) => {
      if (!user) return;
      setError(null);
      setStatusNotice(null);

      if (!manualReload) {
        const cachedSync = allowFocusFallback
          ? findAnyCachedDailyDigestForDate(dateKey, targetFocus)
          : getCachedDailyDigestSync(dateKey, targetFocus);

        if (cachedSync && cachedSync.items.length > 0) {
          const resolvedFocus = cachedSync.resolvedFocusArea ?? targetFocus;
          if (resolvedFocus !== targetFocus) {
            setFocusArea(resolvedFocus);
          }
          setDigest(cachedSync.digest);
          setItems(cachedSync.items);
          setIsFirestoreSynced(Boolean(cachedSync.firestoreSynced || cachedSync.mongoSynced));
          setRulesNotice(Boolean(cachedSync.rulesPendingDeploy));
          setLoading(false);
          setCollecting(false);
          return;
        }
      }

      if (!manualReload) {
        setLoading(true);
      }

      const willGenerate = manualReload || dateKey === todayKey;
      const activeProvider = overrideProvider ?? getStoredAiProvider();
      setCollecting(willGenerate);

      try {
        let result = await ensureDailyDigestForDate(user.uid, () => user.getIdToken(), {
          dateKey,
          forceReload: manualReload,
          isAdmin,
          focusArea: targetFocus,
          generateIfMissing: willGenerate,
          provider: activeProvider,
        });

        // When opening an archived date and the active focus mode wasn't saved for that date, fall back to mixed
        if (
          !manualReload &&
          allowFocusFallback &&
          result.items.length === 0 &&
          targetFocus !== 'mixed'
        ) {
          const mixedFallback = await ensureDailyDigestForDate(
            user.uid,
            () => user.getIdToken(),
            {
              dateKey,
              forceReload: false,
              isAdmin,
              focusArea: 'mixed',
              generateIfMissing: false,
            }
          );
          if (mixedFallback.items.length > 0) {
            result = mixedFallback;
            setFocusArea('mixed');
          }
        }

        setDigest(result.digest);
        setItems(result.items);
        setTopicFilter('all');
        setIsFirestoreSynced(Boolean(result.firestoreSynced || result.mongoSynced));
        setRulesNotice(Boolean(result.rulesPendingDeploy));

        if (manualReload) {
          const quizKey = `${user.uid}:${dateKey}:${targetFocus}`;
          lastSavedQuizSigRef.current = buildQuizSignature(quizKey, {}, {});
          hydratedQuizKeyRef.current = quizKey;
          setSelectedOptions({});
          setRevealedIds({});
          setExplanationOpenIds({});
          void writeQuizAnswersForDate(user.uid, dateKey, targetFocus, {}, {});
          setStatusNotice(
            `${dateKey} তারিখের জন্য নতুন বাংলা সাম্প্রতিক প্রশ্ন সংকলিত ও ডাটাবেসে সেভ হয়েছে।`
          );
        } else if (result.collectedNow) {
          setStatusNotice(
            `${dateKey} তারিখের বাংলা সাম্প্রতিক প্রশ্ন সংকলিত ও তারিখ অনুযায়ী ডাটাবেসে সেভ হয়েছে।`
          );
        }

        if (result.firestoreSynced || result.mongoSynced) {
          await loadHistory();
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'সাম্প্রতিক বিষয়াবলি লোড বা সংকলন করা যায়নি।'
        );
      } finally {
        setLoading(false);
        setCollecting(false);
      }
    },
    [user, todayKey, isAdmin, loadHistory]
  );

  useEffect(() => {
    const dateChanged = prevDateRef.current !== selectedDate;
    prevDateRef.current = selectedDate;
    void loadForDate(selectedDate, false, focusArea, dateChanged);
  }, [selectedDate, focusArea, loadForDate]);

  const availableSubjects = useMemo(() => {
    const ids = new Set<SubjectId>();
    items.forEach((item) => ids.add(item.subjectId));
    return Array.from(ids);
  }, [items]);

  const availableTopics = useMemo(() => {
    const tags = new Set<string>();
    items.forEach((item) => {
      if (item.topicTag?.trim()) tags.add(item.topicTag.trim());
    });
    return Array.from(tags);
  }, [items]);

  const filteredItems = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (subjectFilter !== 'all' && item.subjectId !== subjectFilter) return false;
      if (topicFilter !== 'all' && item.topicTag.trim() !== topicFilter) return false;
      if (needle) {
        const subj = SUBJECT_MAP[item.subjectId]?.nameBn ?? '';
        const hay = [
          item.question,
          item.explanation,
          item.topicTag,
          item.sourceTitle,
          subj,
          ...item.options,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [items, subjectFilter, topicFilter, searchQuery]);

  const mcqPool = useMemo(() => filteredItems.map(toMcqQuestion), [filteredItems]);

  const answeredCount = useMemo(
    () => items.filter((item) => selectedOptions[item.id] !== undefined).length,
    [items, selectedOptions]
  );
  const correctCount = useMemo(
    () =>
      items.filter(
        (item) =>
          selectedOptions[item.id] !== undefined && selectedOptions[item.id] === item.correctIndex
      ).length,
    [items, selectedOptions]
  );

  const handleSaveCurrentDateDigest = async () => {
    if (!user || !digest || items.length === 0 || savingDateDigest) return;
    setSavingDateDigest(true);
    setError(null);
    try {
      const saved = await saveExistingDigestForDate(
        user.uid,
        digest,
        items,
        focusArea,
        isAdmin
      );
      setIsFirestoreSynced(Boolean(saved.firestoreSynced || saved.mongoSynced));
      setRulesNotice(Boolean(saved.rulesPendingDeploy));
      await loadHistory();
      setStatusNotice(
        `${selectedDate} তারিখের ${items.length}টি প্রশ্ন Firestore ও MongoDB Atlas-এ সেভ হয়েছে।`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'এই তারিখের প্রশ্ন সেভ করা যায়নি।'
      );
    } finally {
      setSavingDateDigest(false);
    }
  };

  const handleSaveAllToBank = async () => {
    if (!user || filteredItems.length === 0 || bulkSavingBank) return;
    setBulkSavingBank(true);
    setError(null);
    try {
      let savedCount = 0;
      const nextSavedMap: Record<string, boolean> = {};
      for (const item of filteredItems) {
        const bankId = `recent_${item.digestDate}_${item.id}`;
        await saveBankQuestion(user.uid, {
          id: bankId,
          subjectId: item.subjectId,
          bcsBatch: `Recent (${item.digestDate})`,
          batchGroup: 'recent-affairs',
          question: item.question,
          options: item.options,
          correctIndex: item.correctIndex,
          explanation: item.explanation,
          source: item.sourceTitle || 'সাম্প্রতিক বিষয়াবলি',
          updatedNote: `সংগ্রহ তারিখ ${item.digestDate} · ${item.topicTag}`,
          isCustom: true,
          existsInDb: isDigestItemSaved(item),
        });
        nextSavedMap[item.id] = true;
        savedCount++;
      }
      setSavedBankIds((prev) => ({ ...prev, ...nextSavedMap }));
      setStatusNotice(
        `${selectedDate} তারিখের ${savedCount}টি প্রশ্ন আলাদাভাবে "সংরক্ষিত সাম্প্রতিক ভান্ডার"-এ সেভ হয়েছে (বিসিএস থেকে আলাদা)।`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'সব সাম্প্রতিক প্রশ্ন সংরক্ষণ করা যায়নি।'
      );
    } finally {
      setBulkSavingBank(false);
    }
  };

  const handleSaveToBank = async (item: DailyDigestItemRecord) => {
    if (!user) return;
    try {
      const bankId = `recent_${item.digestDate}_${item.id}`;
      await saveBankQuestion(user.uid, {
        id: bankId,
        subjectId: item.subjectId,
        bcsBatch: `Recent (${item.digestDate})`,
        batchGroup: 'recent-affairs',
        question: item.question,
        options: item.options,
        correctIndex: item.correctIndex,
        explanation: item.explanation,
        source: item.sourceTitle || 'সাম্প্রতিক বিষয়াবলি',
        updatedNote: `সংগ্রহ তারিখ ${item.digestDate} · ${item.topicTag}`,
        isCustom: true,
        existsInDb: isDigestItemSaved(item),
      });
      setSavedBankIds((prev) => ({ ...prev, [item.id]: true }));
      setStatusNotice('প্রশ্নটি আলাদা "সংরক্ষিত সাম্প্রতিক ভান্ডার"-এ সেভ হয়েছে (বিসিএস ব্যাংকে যুক্ত হয়নি)।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'সাম্প্রতিক প্রশ্ন সংরক্ষণ করা যায়নি।');
    }
  };

  const handleSaveToNote = async (item: DailyDigestItemRecord) => {
    if (!user || savingNoteId === item.id) return;
    setSavingNoteId(item.id);
    setError(null);
    try {
      await saveStudyNote(user.uid, {
        subjectId: item.subjectId,
        title: `[সাম্প্রতিক ${item.digestDate}] ${item.question.slice(0, 75)}`,
        content: [
          `প্রশ্ন: ${item.question}`,
          `সঠিক উত্তর: (${OPTION_LABELS[item.correctIndex]}) ${item.options[item.correctIndex]}`,
          `ব্যাখ্যা: ${item.explanation || 'প্রযোজ্য নয়'}`,
          `সূত্র: ${item.sourceTitle}${item.sourceUrl ? ` (${item.sourceUrl})` : ''}`,
        ].join('\n\n'),
        pinned: true,
      });
      setSavedNoteIds((prev) => ({ ...prev, [item.id]: true }));
      setStatusNotice('প্রশ্ন ও ব্যাখ্যা Revision Notes-এ সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Revision Notes-এ সংরক্ষণ করা যায়নি।');
    } finally {
      setSavingNoteId(null);
    }
  };

  const persistUpdatedItems = async (
    nextItems: DailyDigestItemRecord[],
    notice: string
  ) => {
    if (!user) return;
    if (nextItems.length === 0) {
      const deleted = await deleteDigestForDate(user.uid, selectedDate, focusArea, isAdmin);
      setItems([]);
      setDigest(null);
      setIsFirestoreSynced(Boolean(deleted.firestoreSynced || deleted.mongoSynced));
      setRulesNotice(Boolean(deleted.rulesPendingDeploy));
      await loadHistory();
      setStatusNotice(notice);
      return;
    }

    const baseDigest: DailyDigestRecord = digest ?? {
      id: `${selectedDate}__${focusArea}`,
      dateKey: selectedDate,
      focusArea,
      title: `বিসিএস সাম্প্রতিক বিষয়াবলি (${selectedDate})`,
      summary:
        'বাংলাদেশ ও আন্তর্জাতিক অঙ্গনের গুরুত্বপূর্ণ সাম্প্রতিক ঘটনাবলি বিসিএস প্রিলিমিনারি উপযোগী বাংলা MCQ ও ব্যাখ্যাসহ সংকলিত হয়েছে।',
      itemCount: nextItems.length,
      collectedByUid: user.uid,
      modelUsed:
        getStoredAiProvider() === 'gemini'
          ? 'gemini-4-hydrogen + Google Search'
          : 'groq/compound',
      createdAt: null,
      updatedAt: null,
    };
    const nextDigest: DailyDigestRecord = {
      ...baseDigest,
      itemCount: nextItems.length,
    };
    setItems(nextItems);
    setDigest(nextDigest);

    const saved = await saveExistingDigestForDate(
      user.uid,
      nextDigest,
      nextItems,
      focusArea,
      isAdmin
    );
    setIsFirestoreSynced(Boolean(saved.firestoreSynced || saved.mongoSynced));
    setRulesNotice(Boolean(saved.rulesPendingDeploy));
    await loadHistory();
    setStatusNotice(notice);
  };

  const handleCheckLatest = async (
    item: DailyDigestItemRecord,
    mode: VerificationMode = 'verify'
  ) => {
    if (!user || verifyLoading[item.id]) return;
    setVerifyLoading((prev) => ({ ...prev, [item.id]: mode }));
    setVerifyLastMode((prev) => ({ ...prev, [item.id]: mode }));
    setVerifyErrors((prev) => ({ ...prev, [item.id]: null }));
    if (mode !== 'short_note') {
      setAppliedVerifyIds((prev) => ({ ...prev, [item.id]: false }));
    }
    setAddedExplanationIds((prev) => ({ ...prev, [item.id]: false }));
    try {
      const q = toMcqQuestion(item);
      const data = await requestMcqAiVerification({
        user,
        question: q,
        mode,
      });
      setVerifyResults((prev) => ({
        ...prev,
        [item.id]: mergeVerificationResult(prev[item.id], data),
      }));
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [item.id]: err instanceof Error ? err.message : 'উত্তর যাচাই করা যায়নি।',
      }));
    } finally {
      setVerifyLoading((prev) => ({ ...prev, [item.id]: undefined }));
    }
  };

  const handleApplyVerification = async (item: DailyDigestItemRecord) => {
    const verdict = verifyResults[item.id];
    if (!user || !verdict) return;
    setApplyingVerifyId(item.id);
    setError(null);
    try {
      const mergedExplanation = mergeVerificationIntoExplanation(
        item.explanation,
        verdict,
        getDhakaDateKey()
      );
      const nextItem: DailyDigestItemRecord = {
        ...item,
        correctIndex: verdict.suggestedCorrectIndex,
        explanation: mergedExplanation,
      };
      const nextItems = items.map((entry) => (entry.id === item.id ? nextItem : entry));
      await persistUpdatedItems(
        nextItems,
        'সর্বশেষ যাচাইকৃত উত্তর ও ব্যাখ্যা এই তারিখের প্রশ্নে সংরক্ষিত হয়েছে।'
      );
      if (isDigestItemSaved(item)) {
        await saveBankQuestion(user.uid, {
          id: `recent_${item.digestDate}_${item.id}`,
          subjectId: nextItem.subjectId,
          bcsBatch: `Recent (${nextItem.digestDate})`,
          batchGroup: 'recent-affairs',
          question: nextItem.question,
          options: nextItem.options,
          correctIndex: nextItem.correctIndex,
          explanation: nextItem.explanation,
          source: nextItem.sourceTitle || 'সাম্প্রতিক বিষয়াবলি',
          updatedNote: `[সর্বশেষ যাচাইকৃত ${getDhakaDateKey()}] ${verdict.latestFacts}`,
          isCustom: true,
          existsInDb: true,
        });
      }
      setAppliedVerifyIds((prev) => ({ ...prev, [item.id]: true }));
      setRevealedIds((prev) => ({ ...prev, [item.id]: true }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'হালনাগাদ সংরক্ষণ করা যায়নি।');
    } finally {
      setApplyingVerifyId(null);
    }
  };

  const handleAddVerificationToExplanation = async (item: DailyDigestItemRecord) => {
    const verdict = verifyResults[item.id];
    if (!user || !verdict) return;
    setAddingExplanationId(item.id);
    setError(null);
    try {
      const mergedExplanation = mergeVerificationIntoExplanation(
        item.explanation,
        verdict,
        getDhakaDateKey()
      );
      const nextItem: DailyDigestItemRecord = {
        ...item,
        explanation: mergedExplanation,
      };
      const nextItems = items.map((entry) => (entry.id === item.id ? nextItem : entry));
      await persistUpdatedItems(nextItems, 'যাচাইকৃত তথ্য প্রশ্নের ব্যাখ্যায় যুক্ত হয়েছে।');
      if (isDigestItemSaved(item)) {
        await saveBankQuestion(user.uid, {
          id: `recent_${item.digestDate}_${item.id}`,
          subjectId: nextItem.subjectId,
          bcsBatch: `Recent (${nextItem.digestDate})`,
          batchGroup: 'recent-affairs',
          question: nextItem.question,
          options: nextItem.options,
          correctIndex: nextItem.correctIndex,
          explanation: nextItem.explanation,
          source: nextItem.sourceTitle || 'সাম্প্রতিক বিষয়াবলি',
          updatedNote: `সংগ্রহ তারিখ ${nextItem.digestDate} · ${nextItem.topicTag}`,
          isCustom: true,
          existsInDb: true,
        });
      }
      setAddedExplanationIds((prev) => ({ ...prev, [item.id]: true }));
      setRevealedIds((prev) => ({ ...prev, [item.id]: true }));
      setExplanationOpenIds((prev) => ({ ...prev, [item.id]: true }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ব্যাখ্যায় যুক্ত করা যায়নি।');
    } finally {
      setAddingExplanationId(null);
    }
  };

  const handleSaveEditItem = async (payload: McqEditorSavePayload) => {
    if (!user || !editingItem) return;
    setEditBusy(true);
    setEditError(null);
    try {
      const safeUrl =
        payload.sourceUrl && /^https?:\/\//i.test(payload.sourceUrl.trim())
          ? payload.sourceUrl.trim()
          : '';
      const nextItem: DailyDigestItemRecord = {
        ...editingItem,
        subjectId: payload.subjectId,
        topicTag: payload.topicTag || editingItem.topicTag || 'সাম্প্রতিক বিষয়াবলি',
        question: payload.question,
        options: payload.options,
        correctIndex: payload.correctIndex,
        explanation: payload.explanation,
        sourceTitle: payload.source || editingItem.sourceTitle || 'সাম্প্রতিক বিষয়াবলি',
        sourceUrl: safeUrl,
      };
      const nextItems = items.map((entry) => (entry.id === editingItem.id ? nextItem : entry));
      await persistUpdatedItems(nextItems, 'সাম্প্রতিক প্রশ্নটি আপডেট ও সেভ করা হয়েছে।');
      if (isDigestItemSaved(editingItem)) {
        await saveBankQuestion(user.uid, {
          id: `recent_${nextItem.digestDate}_${nextItem.id}`,
          subjectId: nextItem.subjectId,
          bcsBatch: `Recent (${nextItem.digestDate})`,
          batchGroup: 'recent-affairs',
          question: nextItem.question,
          options: nextItem.options,
          correctIndex: nextItem.correctIndex,
          explanation: nextItem.explanation,
          source: nextItem.sourceTitle || 'সাম্প্রতিক বিষয়াবলি',
          updatedNote: `সংগ্রহ তারিখ ${nextItem.digestDate} · ${nextItem.topicTag}`,
          isCustom: true,
          existsInDb: true,
        });
      }
      setEditingItem(null);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'প্রশ্ন আপডেট করা যায়নি।');
    } finally {
      setEditBusy(false);
    }
  };

  const handleConfirmDeleteItem = async () => {
    if (!user || !deletingItem) return;
    setDeleteBusy(true);
    setError(null);
    try {
      const target = deletingItem;
      const nextItems = items.filter((entry) => entry.id !== target.id);
      await persistUpdatedItems(
        nextItems,
        nextItems.length === 0
          ? 'এই তারিখের সব প্রশ্ন সরানো হয়েছে। প্রয়োজনে নতুন প্রশ্ন তৈরি করতে পারেন।'
          : 'প্রশ্নটি এই তারিখের তালিকা থেকে ডিলিট করা হয়েছে।'
      );
      if (isDigestItemSaved(target)) {
        await moveQuestionToTrash(
          user.uid,
          `recent_${target.digestDate}_${target.id}`,
          target.subjectId
        );
      }
      setDeletingItem(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'প্রশ্ন ডিলিট করা যায়নি।');
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleSelectDate = (nextDate: string) => {
    if (!isValidDateKey(nextDate) || nextDate > todayKey) return;
    setSelectedDate(nextDate);
    setSubjectFilter('all');
    setTopicFilter('all');
    onUrlSync?.({
      date: nextDate === todayKey ? null : nextDate,
      subject: 'all',
    });
  };

  const handleResetQuiz = () => {
    if (user) {
      const quizKey = `${user.uid}:${selectedDate}:${focusArea}`;
      lastSavedQuizSigRef.current = buildQuizSignature(quizKey, {}, {});
      hydratedQuizKeyRef.current = quizKey;
      void writeQuizAnswersForDate(user.uid, selectedDate, focusArea, {}, {});
    }
    setSelectedOptions({});
    setRevealedIds({});
    setExplanationOpenIds({});
  };

  const dateChoices = useMemo(() => {
    const keys = new Set<string>([
      todayKey,
      selectedDate,
      ...recentDigests.map((d) => d.dateKey),
      ...userDigests.map((d) => d.dateKey),
      ...mongoDigests.map((d) => d.dateKey),
    ]);
    return Array.from(keys)
      .filter((k) => isValidDateKey(k) && k <= todayKey)
      .sort((a, b) => b.localeCompare(a));
  }, [todayKey, selectedDate, recentDigests, userDigests, mongoDigests]);

  const summaryLines = useMemo(() => {
    const raw =
      digest?.summary ||
      'বাংলাদেশ ও আন্তর্জাতিক অঙ্গনের গুরুত্বপূর্ণ সাম্প্রতিক ঘটনাবলি বিসিএস প্রিলিমিনারি উপযোগী বাংলা MCQ ও ব্যাখ্যাসহ সংকলিত হয়েছে।';
    return raw
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
  }, [digest?.summary]);

  const hasActiveFilter =
    Boolean(searchQuery.trim()) || subjectFilter !== 'all' || topicFilter !== 'all';

  // Saved Recent Affairs Bank helpers & handlers
  const savedAvailableSubjects = useMemo(() => {
    const source = savedFilterMode === 'trash' ? trashedRecentQuestions : savedRecentQuestions;
    const ids = new Set<SubjectId>();
    source.forEach((q) => ids.add(q.subjectId));
    return Array.from(ids);
  }, [savedRecentQuestions, trashedRecentQuestions, savedFilterMode]);

  const savedAvailableBatches = useMemo(() => {
    const source = savedFilterMode === 'trash' ? trashedRecentQuestions : savedRecentQuestions;
    const batches = new Set<string>();
    source.forEach((q) => {
      if (q.bcsBatch?.trim()) batches.add(q.bcsBatch.trim());
    });
    return Array.from(batches).sort((a, b) => b.localeCompare(a));
  }, [savedRecentQuestions, trashedRecentQuestions, savedFilterMode]);

  const savedBookmarkedCount = useMemo(
    () =>
      savedRecentQuestions.filter((q) => Boolean(questionProgress[q.id]?.bookmarked)).length,
    [savedRecentQuestions, questionProgress]
  );

  const savedMistakeCount = useMemo(
    () => savedRecentQuestions.filter((q) => Boolean(questionProgress[q.id]?.lastWrong)).length,
    [savedRecentQuestions, questionProgress]
  );

  const filteredSavedQuestions = useMemo(() => {
    const pool = savedFilterMode === 'trash' ? trashedRecentQuestions : savedRecentQuestions;
    const needle = savedSearchQuery.trim().toLowerCase();
    return pool.filter((q) => {
      if (savedFilterMode === 'bookmarked' && !questionProgress[q.id]?.bookmarked) return false;
      if (savedFilterMode === 'mistakes' && !questionProgress[q.id]?.lastWrong) return false;
      if (savedSubjectFilter !== 'all' && q.subjectId !== savedSubjectFilter) return false;
      if (savedBatchFilter !== 'all' && (q.bcsBatch ?? '') !== savedBatchFilter) return false;
      if (needle) {
        const subj = SUBJECT_MAP[q.subjectId]?.nameBn ?? '';
        const hay = [
          q.question,
          q.explanation,
          q.bcsBatch ?? '',
          q.source,
          q.updatedNote ?? '',
          subj,
          ...q.options,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [
    savedRecentQuestions,
    trashedRecentQuestions,
    savedFilterMode,
    questionProgress,
    savedSubjectFilter,
    savedBatchFilter,
    savedSearchQuery,
  ]);

  const handleSavedVerify = async (q: McqQuestion, mode: VerificationMode = 'verify') => {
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
        question: q,
        mode,
      });
      setVerifyResults((prev) => ({
        ...prev,
        [q.id]: mergeVerificationResult(prev[q.id], data),
      }));
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'উত্তর যাচাই করা যায়নি।',
      }));
    } finally {
      setVerifyLoading((prev) => ({ ...prev, [q.id]: undefined }));
    }
  };

  const handleApplySavedVerification = async (q: McqQuestion) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict) return;
    setApplyingVerifyId(q.id);
    setError(null);
    try {
      const dateKey = getDhakaDateKey();
      const mergedExplanation = mergeVerificationIntoExplanation(q.explanation, verdict, dateKey);
      await applyMcqVerificationToBank(
        user.uid,
        {
          ...q,
          explanation: mergedExplanation,
          isCustom: true,
        },
        verdict,
        {
          fallbackBatch: 'Recent Affairs',
          fallbackBatchGroup: 'recent-affairs',
          fallbackSource: 'সাম্প্রতিক বিষয়াবলি',
        }
      );
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: true }));
      setSavedRevealedIds((prev) => ({ ...prev, [q.id]: true }));
      setStatusNotice('সংরক্ষিত সাম্প্রতিক প্রশ্নে সর্বশেষ যাচাইকৃত উত্তর আপডেট হয়েছে।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'হালনাগাদ সংরক্ষণ করা যায়নি।');
    } finally {
      setApplyingVerifyId(null);
    }
  };

  const handleAddSavedVerificationToExplanation = async (q: McqQuestion) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict) return;
    setAddingExplanationId(q.id);
    setError(null);
    try {
      await appendMcqVerificationExplanation(
        user.uid,
        {
          ...q,
          isCustom: true,
        },
        verdict,
        {
          fallbackBatch: 'Recent Affairs',
          fallbackBatchGroup: 'recent-affairs',
          fallbackSource: 'সাম্প্রতিক বিষয়াবলি',
        }
      );
      setAddedExplanationIds((prev) => ({ ...prev, [q.id]: true }));
      setSavedRevealedIds((prev) => ({ ...prev, [q.id]: true }));
      setStatusNotice('যাচাইকৃত তথ্য সংরক্ষিত সাম্প্রতিক প্রশ্নের ব্যাখ্যায় যুক্ত হয়েছে।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ব্যাখ্যায় যুক্ত করা যায়নি।');
    } finally {
      setAddingExplanationId(null);
    }
  };

  const handleSaveSavedQuestionToNote = async (q: McqQuestion) => {
    if (!user || savingNoteId === q.id) return;
    setSavingNoteId(q.id);
    setError(null);
    try {
      await saveStudyNote(user.uid, {
        subjectId: q.subjectId,
        title: `[সাম্প্রতিক ভান্ডার] ${q.question.slice(0, 75)}`,
        content: [
          `প্রশ্ন: ${q.question}`,
          `সঠিক উত্তর: (${OPTION_LABELS[q.correctIndex]}) ${q.options[q.correctIndex]}`,
          `ব্যাখ্যা: ${q.explanation || 'প্রযোজ্য নয়'}`,
          `সূত্র: ${q.source || q.bcsBatch || 'সাম্প্রতিক বিষয়াবলি'}`,
        ].join('\n\n'),
        pinned: true,
      });
      setSavedNoteIds((prev) => ({ ...prev, [q.id]: true }));
      setStatusNotice('প্রশ্ন ও ব্যাখ্যা Revision Notes-এ সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Revision Notes-এ সংরক্ষণ করা যায়নি।');
    } finally {
      setSavingNoteId(null);
    }
  };

  const handleSaveEditedSavedQuestion = async (payload: McqEditorSavePayload) => {
    if (!user || !editingSavedQuestion) return;
    setSavedEditBusy(true);
    setSavedEditError(null);
    try {
      await saveBankQuestion(user.uid, {
        id: editingSavedQuestion.id,
        subjectId: payload.subjectId,
        bcsBatch: payload.bcsBatch || editingSavedQuestion.bcsBatch || 'Recent Affairs',
        batchGroup: 'recent-affairs',
        question: payload.question,
        options: payload.options,
        correctIndex: payload.correctIndex,
        explanation: payload.explanation,
        source: payload.source || 'সাম্প্রতিক বিষয়াবলি',
        updatedNote: payload.updatedNote,
        isCustom: true,
        existsInDb: Boolean(editingSavedQuestion.inDatabase),
      });
      setEditingSavedQuestion(null);
      setStatusNotice('সংরক্ষিত সাম্প্রতিক প্রশ্ন আপডেট হয়েছে।');
    } catch (err) {
      setSavedEditError(err instanceof Error ? err.message : 'প্রশ্ন আপডেট করা যায়নি।');
    } finally {
      setSavedEditBusy(false);
    }
  };

  const handleConfirmSavedTrash = async () => {
    if (!user || !trashTargetSaved) return;
    setSavedTrashBusy(true);
    setError(null);
    try {
      const { question: target, mode } = trashTargetSaved;
      if (mode === 'trash') {
        await moveQuestionToTrash(user.uid, target.id, target.subjectId, questionProgress[target.id]);
        setStatusNotice('সাম্প্রতিক প্রশ্নটি ট্র্যাশে পাঠানো হয়েছে।');
      } else {
        await permanentlyDeleteTrashedQuestion(user.uid, target, questionProgress[target.id]);
        setStatusNotice('সাম্প্রতিক প্রশ্নটি স্থায়ীভাবে মুছে ফেলা হয়েছে।');
      }
      setTrashTargetSaved(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'অ্যাকশন সম্পন্ন করা যায়নি।');
    } finally {
      setSavedTrashBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Separate Recent Affairs Navigation Bar (Daily Digest vs Saved Recent Archive) */}
      {!focusMode && (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Recent affairs mode">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'digest'}
            onClick={() => setActiveTab('digest')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'digest'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                : 'bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>দৈনিক সাম্প্রতিক ডাইজেস্ট</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'saved'}
            onClick={() => setActiveTab('saved')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'saved'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                : 'bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <FolderArchive className="w-3.5 h-3.5" aria-hidden="true" />
            <span>সংরক্ষিত সাম্প্রতিক ভান্ডার ({savedRecentQuestions.length})</span>
          </button>
        </div>
        <span className="text-[11px] font-medium text-[var(--ink-muted)] px-2">
          বিসিএস প্রশ্ন ব্যাংক থেকে সম্পূর্ণ আলাদা সংরক্ষণাগার
        </span>
      </div>
      )}

      {activeTab === 'saved' ? (
        <div className="space-y-5">
          {!focusMode && (
          <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                  <FolderArchive className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>আলাদা সাম্প্রতিক আর্কাইভ (BCS-এর সাথে মার্জ করা নয়)</span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)]">
                  সংরক্ষিত সাম্প্রতিক প্রশ্ন ভান্ডার ({savedRecentQuestions.length})
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed max-w-3xl">
                  দৈনিক সাম্প্রতিক ডাইজেস্ট থেকে সেভ করা সব প্রশ্ন এখানে তারিখ ও বিষয় অনুযায়ী আলাদাভাবে সংরক্ষিত থাকে, যাতে বিসিএস প্রিলিমিনারি ব্যাংকের সাথে মিশে না যায়।
                </p>
              </div>

              {filteredSavedQuestions.length > 0 && savedFilterMode !== 'trash' && (
                <div className="bcs-slide-bar sm:flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchPracticeSet(
                        filteredSavedQuestions,
                        `সংরক্ষিত সাম্প্রতিক প্র্যাকটিস (${filteredSavedQuestions.length})`
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-semibold text-[var(--ink-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>প্র্যাকটিস সেট</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchModelTest(
                        filteredSavedQuestions,
                        `সংরক্ষিত সাম্প্রতিক মক টেস্ট (${filteredSavedQuestions.length})`
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-[var(--accent-on-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>মক টেস্ট</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sub-filter & Search */}
            <div className="pt-3 border-t border-[var(--border-hairline)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="bcs-slide-bar gap-1.5" role="group" aria-label="Filter saved recent questions">
                  {(
                    [
                      { id: 'active', label: `সংরক্ষিত (${savedRecentQuestions.length})` },
                      { id: 'bookmarked', label: `বুকমার্ক (${savedBookmarkedCount})` },
                      { id: 'mistakes', label: `ভুল উত্তর (${savedMistakeCount})` },
                      { id: 'trash', label: `ট্র্যাশ (${trashedRecentQuestions.length})` },
                    ] as Array<{ id: SavedRecentFilterMode; label: string }>
                  ).map((pill) => {
                    const active = savedFilterMode === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSavedFilterMode(pill.id);
                          setSavedSubjectFilter('all');
                          setSavedBatchFilter('all');
                        }}
                        className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                            : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>

                {filteredSavedQuestions.length > 0 && (
                  <button
                    type="button"
                    aria-pressed={savedShowAnswers}
                    onClick={() => {
                      setSavedShowAnswers((v) => !v);
                      setSavedRevealedIds({});
                    }}
                    className="min-h-[36px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer whitespace-nowrap"
                  >
                    {savedShowAnswers ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-[var(--ink-secondary)]" aria-hidden="true" />
                        <span>কুইজ মোড</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                        <span>সব উত্তর দেখুন</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    type="search"
                    value={savedSearchQuery}
                    onChange={(e) => setSavedSearchQuery(e.target.value)}
                    placeholder="সংরক্ষিত সাম্প্রতিক প্রশ্ন খুঁজুন…"
                    aria-label="Search saved recent affairs questions"
                    className="w-full h-9 pl-9 pr-3 text-xs sm:text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                  />
                </div>

                {savedAvailableSubjects.length > 0 && (
                  <select
                    value={savedSubjectFilter}
                    onChange={(e) => setSavedSubjectFilter(e.target.value as SubjectId | 'all')}
                    aria-label="Filter saved recent questions by subject"
                    className="w-full sm:w-auto h-9 px-3 text-xs sm:text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                  >
                    <option value="all">সব বিষয়</option>
                    {savedAvailableSubjects.map((subId) => (
                      <option key={subId} value={subId}>
                        {SUBJECT_MAP[subId]?.nameBn ?? subId}
                      </option>
                    ))}
                  </select>
                )}

                {savedAvailableBatches.length > 1 && (
                  <select
                    value={savedBatchFilter}
                    onChange={(e) => setSavedBatchFilter(e.target.value)}
                    aria-label="Filter saved recent questions by date"
                    className="w-full sm:w-auto h-9 px-3 text-xs sm:text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                  >
                    <option value="all">সব তারিখ</option>
                    {savedAvailableBatches.map((batch) => (
                      <option key={batch} value={batch}>
                        {batch}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </section>
          )}

          {statusNotice && (
            <div
              role="status"
              className="px-4 py-2.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs text-[var(--accent-ink)] flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{statusNotice}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 text-xs text-rose-900 dark:text-rose-100"
            >
              {error}
            </div>
          )}

          {filteredSavedQuestions.length === 0 ? (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-10 text-center space-y-3">
              <FolderArchive className="w-8 h-8 mx-auto text-[var(--ink-muted)]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[var(--ink-primary)]">
                {savedRecentQuestions.length === 0 && savedFilterMode !== 'trash'
                  ? 'এখনো কোনো সাম্প্রতিক প্রশ্ন আলাদাভাবে সংরক্ষণ করা হয়নি'
                  : 'এই ফিল্টারে কোনো সংরক্ষিত সাম্প্রতিক প্রশ্ন পাওয়া যায়নি'}
              </p>
              <p className="text-xs text-[var(--ink-muted)] max-w-md mx-auto">
                দৈনিক সাম্প্রতিক ডাইজেস্ট ট্যাব থেকে যেকোনো প্রশ্নে &ldquo;আলাদা সেভ&rdquo; অথবা &ldquo;সব আলাদা সেভ&rdquo; চাপলে তা এখানে যুক্ত হবে।
              </p>
              {savedRecentQuestions.length === 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('digest')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-[var(--accent-on-primary)] cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>দৈনিক ডাইজেস্টে যান</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSavedQuestions.map((q, idx) => {
                const picked = savedPickedOptions[q.id];
                const isRevealed =
                  savedRevealedIds[q.id] !== undefined
                    ? savedRevealedIds[q.id]
                    : savedShowAnswers || picked !== undefined;
                const subject = SUBJECT_MAP[q.subjectId];
                const prog = questionProgress[q.id];
                const isBookmarked = Boolean(prog?.bookmarked);

                return (
                  <article
                    key={q.id}
                    className={`${
                      idx % 2 === 0
                        ? 'bg-[var(--bg-surface)]'
                        : 'bg-[var(--bg-surface-soft)]/70'
                    } border border-[var(--border-hairline)] rounded-xl p-4 sm:p-6 flex flex-col gap-4`}
                  >
                    <div className="contents sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5">
                      <div className="order-1 sm:order-none text-xs text-[var(--ink-muted)] flex flex-wrap items-center gap-y-1">
                        <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span className="font-medium text-[var(--accent-ink)]">
                          {subject?.nameBn ?? q.subjectId}
                        </span>
                        {q.bcsBatch && (
                          <>
                            <span className="mx-2" aria-hidden="true">·</span>
                            <span className="font-mono-tabular font-medium text-amber-700 dark:text-amber-400">
                              {q.bcsBatch}
                            </span>
                          </>
                        )}
                        {q.updatedNote && (
                          <>
                            <span className="mx-2" aria-hidden="true">·</span>
                            <span className="text-[var(--ink-secondary)]">
                              {q.updatedNote}
                            </span>
                          </>
                        )}
                        {q.source && (
                          <>
                            <span className="mx-2" aria-hidden="true">·</span>
                            <RichTextWithLinks text={q.source} kind="source" />
                          </>
                        )}
                      </div>

                      <div className="order-4 sm:order-none bcs-slide-bar sm:flex-wrap gap-1.5 w-full sm:w-auto shrink-0 pt-0.5 sm:pt-0">
                        <button
                          type="button"
                          aria-expanded={isRevealed}
                          onClick={() => {
                            const nextRevealed = !isRevealed;
                            setSavedRevealedIds((prev) => ({ ...prev, [q.id]: nextRevealed }));
                            if (!nextRevealed && picked !== undefined) {
                              setSavedPickedOptions((prev) => {
                                const next = { ...prev };
                                delete next[q.id];
                                return next;
                              });
                            }
                          }}
                          className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.neutral}`}
                        >
                          {isRevealed ? <EyeOff className="w-3 h-3" aria-hidden="true" /> : <Eye className="w-3 h-3" aria-hidden="true" />}
                          <span>{isRevealed ? 'লুকান' : 'উত্তর ও ব্যাখ্যা'}</span>
                        </button>

                        {savedFilterMode === 'trash' ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                user &&
                                void restoreQuestionFromTrash(user.uid, q.id, q.subjectId).then(() =>
                                  setStatusNotice('প্রশ্নটি সংরক্ষিত সাম্প্রতিক ভান্ডারে ফিরিয়ে আনা হয়েছে।')
                                )
                              }
                              className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.emeraldHover}`}
                            >
                              <ArchiveRestore className="w-3 h-3" aria-hidden="true" />
                              <span>Restore</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setTrashTargetSaved({ question: q, mode: 'purge' })}
                              className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.dangerHover}`}
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                              <span>Delete Forever</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={Boolean(verifyLoading[q.id])}
                              onClick={() => void handleSavedVerify(q, 'verify')}
                              className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.verify}`}
                            >
                              <Sparkles className="w-3 h-3" aria-hidden="true" />
                              <span>{verifyLoading[q.id] === 'verify' ? 'যাচাই...' : 'Verify'}</span>
                            </button>

                            <button
                              type="button"
                              disabled={Boolean(verifyLoading[q.id])}
                              onClick={() => void handleSavedVerify(q, 'short_note')}
                              className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.emeraldHover}`}
                            >
                              <BookOpen className="w-3 h-3 text-[var(--accent-ink)]" aria-hidden="true" />
                              <span>
                                {verifyLoading[q.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
                              </span>
                            </button>

                            <button
                              type="button"
                              disabled={savingNoteId === q.id}
                              onClick={() => void handleSaveSavedQuestionToNote(q)}
                              className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                                savedNoteIds[q.id]
                                  ? MCQ_ACTION_THEME.activeEmerald
                                  : MCQ_ACTION_THEME.emeraldHover
                              }`}
                            >
                              <FilePlus2 className="w-3 h-3" aria-hidden="true" />
                              <span>{savedNoteIds[q.id] ? 'নোট হয়েছে' : 'নোট'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSavedEditError(null);
                                setEditingSavedQuestion(q);
                              }}
                              className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.neutral}`}
                            >
                              <Edit3 className="w-3 h-3" aria-hidden="true" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              aria-pressed={isBookmarked}
                              onClick={() =>
                                user &&
                                void toggleQuestionBookmark(user.uid, q.id, q.subjectId, !isBookmarked)
                              }
                              className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                                isBookmarked
                                  ? MCQ_ACTION_THEME.activeAmber
                                  : MCQ_ACTION_THEME.neutral
                              }`}
                            >
                              <Bookmark className="w-3 h-3" aria-hidden="true" />
                              <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setTrashTargetSaved({ question: q, mode: 'trash' })}
                              className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.dangerHover}`}
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                              <span>Trash</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <h3 className="order-2 sm:order-none text-[17px] sm:text-[18.5px] font-semibold text-[var(--ink-primary)] leading-[1.65]">
                      <ShonarBanglaText text={q.question} />
                    </h3>

                    <div className="order-3 sm:order-none grid grid-cols-1 md:grid-cols-2 gap-3">
                      {q.options.map((opt, optIdx) => {
                        const isCorrect = q.correctIndex === optIdx;
                        const isPicked = picked === optIdx;

                        let optClass =
                          'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]';
                        if (isRevealed) {
                          if (isCorrect) {
                            optClass =
                              'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-ink)] font-medium';
                          } else if (isPicked && !isCorrect) {
                            optClass =
                              'bg-rose-50 border-rose-500 text-rose-950 dark:bg-rose-500/15 dark:border-rose-400 dark:text-rose-100';
                          } else {
                            optClass =
                              'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-muted)]';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => {
                              setSavedPickedOptions((prev) => ({ ...prev, [q.id]: optIdx }));
                              setSavedRevealedIds((prev) => ({ ...prev, [q.id]: true }));
                              if (user) {
                                void recordQuestionAttempt(
                                  user.uid,
                                  q.id,
                                  q.subjectId,
                                  optIdx === q.correctIndex
                                );
                              }
                            }}
                            className={`min-h-[54px] px-4 py-3 text-left border rounded-xl transition-all active:scale-[0.99] flex items-center justify-between gap-3 cursor-pointer ${optClass}`}
                          >
                            <div className="flex items-baseline gap-3 min-w-0">
                              <span
                                className={`font-baloo-da text-[16px] sm:text-[17px] font-semibold shrink-0 ${
                                  isRevealed && isCorrect
                                    ? 'text-[var(--accent-ink)]'
                                    : isRevealed && isPicked && !isCorrect
                                      ? 'text-rose-700 dark:text-rose-400'
                                      : 'text-[var(--ink-muted)]'
                                }`}
                              >
                                ({OPTION_LABELS[optIdx]})
                              </span>
                              <span className="reading-option text-[17px] sm:text-[18px] leading-[1.6]">
                                <ShonarBanglaText text={opt} />
                              </span>
                            </div>
                            {isRevealed && isCorrect && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-ink)] shrink-0">
                                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                <span>সঠিক</span>
                              </span>
                            )}
                            {isRevealed && isPicked && !isCorrect && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400 shrink-0">
                                <XCircle className="w-4 h-4" aria-hidden="true" />
                                <span>ভুল</span>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="order-5 sm:order-none space-y-4 empty:hidden">
                      {isRevealed && q.explanation && (
                        <div className="p-4 bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-xl reading-explanation text-[13.5px] sm:text-sm text-[var(--ink-primary)] leading-[1.72]">
                          <span className="font-semibold text-[var(--accent-ink)]">
                            ব্যাখ্যা:{' '}
                          </span>
                          <RichTextWithLinks text={q.explanation} kind="link" />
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
                        onRetry={() =>
                          void handleSavedVerify(q, verifyLastMode[q.id] ?? 'verify')
                        }
                        onApplyUpdate={() => void handleApplySavedVerification(q)}
                        onAddToExplanation={() => void handleAddSavedVerificationToExplanation(q)}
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

          <McqEditorModal
            open={Boolean(editingSavedQuestion)}
            title="সংরক্ষিত সাম্প্রতিক প্রশ্ন সম্পাদনা করুন"
            initialValues={
              editingSavedQuestion
                ? {
                    id: editingSavedQuestion.id,
                    subjectId: editingSavedQuestion.subjectId,
                    bcsBatch: editingSavedQuestion.bcsBatch,
                    batchGroup: 'recent-affairs',
                    question: editingSavedQuestion.question,
                    options: editingSavedQuestion.options,
                    correctIndex: editingSavedQuestion.correctIndex,
                    explanation: editingSavedQuestion.explanation,
                    source: editingSavedQuestion.source,
                    updatedNote: editingSavedQuestion.updatedNote ?? '',
                  }
                : null
            }
            busy={savedEditBusy}
            error={savedEditError}
            onClose={() => !savedEditBusy && setEditingSavedQuestion(null)}
            onSave={handleSaveEditedSavedQuestion}
          />

          <McqTrashConfirmModal
            open={Boolean(trashTargetSaved)}
            mode={trashTargetSaved?.mode ?? 'trash'}
            questionText={trashTargetSaved?.question.question}
            busy={savedTrashBusy}
            onClose={() => !savedTrashBusy && setTrashTargetSaved(null)}
            onConfirm={handleConfirmSavedTrash}
          />
        </div>
      ) : (
        <div className="space-y-5">
      {/* Header Banner */}
      {!focusMode && (
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)] font-medium">
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400">
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>সাম্প্রতিক তথ্য ও বিশ্লেষণ (বাংলা)</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">ঢাকা তারিখ: {selectedDate}</span>
              {items.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{items.length}টি বিসিএস MCQ</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-ink)]">
                    <Database className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {isFirestoreSynced
                        ? 'তারিখ অনুযায়ী সেভড (Firestore ও MongoDB Atlas)'
                        : 'তারিখ অনুযায়ী সেভড (ডাটাবেস সিঙ্ক)'}
                    </span>
                  </span>
                  {digest?.modelUsed && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[var(--ink-secondary)]">
                        <Sparkles className="w-3 h-3 text-[var(--accent-ink)]" aria-hidden="true" />
                        <span>{digest.modelUsed}</span>
                      </span>
                    </>
                  )}
                </>
              )}
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)] [text-wrap:balance]">
              {digest?.title || `বিসিএস সাম্প্রতিক বিষয়াবলি (${selectedDate})`}
            </h2>

            <div className="space-y-1 text-sm text-[var(--ink-secondary)] leading-relaxed max-w-3xl">
              {summaryLines.map((line, idx) => (
                <p key={idx}>
                  <ShonarBanglaText text={line} />
                </p>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 w-full lg:w-auto shrink-0 min-w-0">
            <div className="bcs-slide-bar sm:flex-wrap gap-2 w-full">
              {mcqPool.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchPracticeSet(mcqPool, `সাম্প্রতিক বিষয়াবলি (${selectedDate})`)
                    }
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-semibold text-[var(--ink-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>প্র্যাকটিস সেট</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchModelTest(mcqPool, `সাম্প্রতিক মক টেস্ট (${selectedDate})`)
                    }
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-[var(--accent-on-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>মক টেস্ট</span>
                  </button>
                  <button
                    type="button"
                    disabled={savingDateDigest}
                    onClick={() => void handleSaveCurrentDateDigest()}
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] hover:opacity-90 disabled:opacity-50 text-xs font-semibold text-[var(--accent-ink)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{savingDateDigest ? 'সেভ হচ্ছে…' : 'এই তারিখে সেভ'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={bulkSavingBank}
                    onClick={() => void handleSaveAllToBank()}
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] disabled:opacity-50 text-xs font-semibold text-[var(--ink-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>{bulkSavingBank ? 'সেভ হচ্ছে…' : 'সব আলাদা সেভ'}</span>
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 min-w-0">
              <AiProviderSwitcher variant="segmented" disabled={collecting} />
              <select
                value={focusArea}
                onChange={(e) => {
                  const nextFocus = e.target.value as RecentFocusArea;
                  setFocusArea(nextFocus);
                }}
                aria-label="সাম্প্রতিক প্রশ্নের ফোকাস বিষয় নির্বাচন করুন"
                className="w-full sm:w-auto max-w-full min-w-0 h-10 sm:h-9 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-xs font-medium text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
              >
                {FOCUS_AREA_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={collecting}
                onClick={() => void loadForDate(selectedDate, true, focusArea)}
                className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 hover:bg-amber-100 dark:hover:bg-amber-500/25 disabled:opacity-50 text-xs font-semibold text-amber-900 dark:text-amber-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 dark:text-amber-400 ${collecting ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>
                  {collecting
                    ? 'সংগ্রহ হচ্ছে…'
                    : items.length > 0
                      ? 'নতুন বাংলা প্রশ্ন'
                      : 'প্রশ্ন তৈরি ও সেভ করুন'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Date Selector & Quick Score */}
        <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="bcs-slide-bar gap-1.5 pb-0.5 min-w-0">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] mr-1 shrink-0">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>তারিখ আর্কাইভ:</span>
            </span>
            <input
              type="date"
              max={todayKey}
              value={selectedDate}
              onChange={(e) => handleSelectDate(e.target.value)}
              aria-label="তারিখ নির্বাচন করুন"
              className="h-10 sm:h-8 px-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-xs font-mono-tabular text-[var(--ink-primary)] shrink-0 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
            />
            {dateChoices.map((dateKey) => {
              const active = selectedDate === dateKey;
              return (
                <button
                  key={dateKey}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectDate(dateKey)}
                  className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-mono-tabular font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-on-primary)] font-semibold'
                      : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {dateKey === todayKey ? `আজ (${dateKey})` : dateKey}
                </button>
              );
            })}
          </div>

          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <span className="text-xs font-mono-tabular text-[var(--ink-secondary)]">
                উত্তর দিয়েছেন: <strong className="text-[var(--ink-primary)]">{answeredCount}/{items.length}</strong> · সঠিক:{' '}
                <strong className="text-[var(--accent-ink)]">{correctCount}</strong>
              </span>
              {(answeredCount > 0 || Object.keys(revealedIds).length > 0) && (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>উত্তর রিসেট</span>
                </button>
              )}
              <button
                type="button"
                aria-pressed={showAllAnswers}
                onClick={() => {
                  setShowAllAnswers((v) => !v);
                  setRevealedIds({});
                  setExplanationOpenIds({});
                }}
                className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer whitespace-nowrap"
              >
                {showAllAnswers ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-[var(--ink-secondary)]" aria-hidden="true" />
                    <span>কুইজ মোড</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>সব উত্তর দেখুন</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Search, Subject Filter & Topic Filter */}
        {items.length > 0 && (
          <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="প্রশ্ন, টপিক বা ব্যাখ্যা খুঁজুন…"
                  aria-label="Search recent affairs MCQs"
                  className="w-full h-9 pl-9 pr-3 text-xs sm:text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                />
              </div>

              {availableTopics.length > 1 && (
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  aria-label="Filter by topic tag"
                  className="w-full sm:w-auto max-w-full min-w-0 h-9 px-3 text-xs sm:text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                >
                  <option value="all">সব টপিক ({items.length})</option>
                  {availableTopics.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {availableSubjects.length > 1 && (
              <div className="bcs-slide-bar gap-1.5" role="group" aria-label="Filter digest by subject">
                <button
                  type="button"
                  aria-pressed={subjectFilter === 'all'}
                  onClick={() => {
                    setSubjectFilter('all');
                    onUrlSync?.({
                      date: selectedDate === todayKey ? null : selectedDate,
                      subject: 'all',
                    });
                  }}
                  className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                    subjectFilter === 'all'
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                      : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  সব বিষয় ({items.length})
                </button>
                {availableSubjects.map((subId) => {
                  const count = items.filter((i) => i.subjectId === subId).length;
                  const active = subjectFilter === subId;
                  return (
                    <button
                      key={subId}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSubjectFilter(subId);
                        onUrlSync?.({
                          date: selectedDate === todayKey ? null : selectedDate,
                          subject: subId,
                        });
                      }}
                      className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                          : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {SUBJECT_MAP[subId]?.nameBn ?? subId} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
      )}

      {/* Notices & Errors */}
      {rulesNotice && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/35 text-xs text-amber-950 dark:text-amber-100 space-y-1"
        >
          <div className="font-semibold">
            তারিখ-ভিত্তিক বাংলা সাম্প্রতিক ডাইজেস্ট MongoDB Atlas-এ সংরক্ষিত হয়েছে
          </div>
          <p className="text-amber-900 dark:text-amber-200/90 leading-relaxed">
            {selectedDate} তারিখের প্রশ্ন ও উত্তর ডাটাবেসে সংরক্ষিত আছে; আর্কাইভ থেকে যেকোনো সময় দেখতে পারবেন।
          </p>
        </div>
      )}

      {statusNotice && (
        <div
          role="status"
          className="px-4 py-2.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs text-[var(--accent-ink)] flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusNotice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 text-xs text-rose-900 dark:text-rose-100 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="space-y-1 min-w-0 flex-1">
            <p className="font-semibold">সাম্প্রতিক বিষয়াবলি লোড করা যায়নি</p>
            <p className="text-rose-800 dark:text-rose-300 leading-relaxed">{error}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setAiProvider(alternateAiProvider);
                void loadForDate(selectedDate, false, focusArea, false, alternateAiProvider);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {alternateAiProvider === 'groq' ? 'Groq দিয়ে চেষ্টা করুন' : 'Gemini দিয়ে চেষ্টা করুন'}
            </button>
            <button
              type="button"
              onClick={() => void loadForDate(selectedDate, false, focusArea)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-500/40 font-semibold hover:bg-rose-100/60 dark:hover:bg-rose-500/20 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              আবার চেষ্টা করুন
            </button>
          </div>
        </div>
      )}

      {/* Loading / Collecting State */}
      {loading ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-10 text-center space-y-3">
          <Loader2 className="w-7 h-7 animate-spin text-[var(--accent-ink)] mx-auto" aria-hidden="true" />
          <div className="text-sm font-semibold text-[var(--ink-primary)]">
            {collecting
              ? `${selectedDate} তারিখের সাম্প্রতিক সংবাদ বিশ্লেষণ করে বাংলায় বিসিএস প্রশ্ন তৈরি হচ্ছে…`
              : 'সাম্প্রতিক বাংলা প্রশ্ন লোড হচ্ছে…'}
          </div>
          <p className="text-xs text-[var(--ink-muted)] max-w-md mx-auto">
            {collecting
              ? 'বাংলাদেশ, অর্থনীতি, আন্তর্জাতিক, বিজ্ঞান ও সূচক থেকে ১৫টি সমৃদ্ধ বাংলা MCQ প্রস্তুত করে তারিখ অনুযায়ী সেভ করা হচ্ছে।'
              : 'সংরক্ষিত ডাইজেস্ট আনা হচ্ছে।'}
          </p>
        </div>
      ) : filteredItems.length === 0 && !error ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-10 text-center space-y-3">
          {items.length > 0 && hasActiveFilter ? (
            <>
              <p className="text-sm font-semibold text-[var(--ink-primary)]">
                {selectedDate} তারিখের ফিল্টারকৃত কোনো প্রশ্ন পাওয়া যায়নি
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                সার্চ বা ফিল্টার রিসেট করে এই তারিখের সব প্রশ্ন দেখুন।
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSubjectFilter('all');
                  setTopicFilter('all');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer"
              >
                ফিল্টার রিসেট করুন
              </button>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-[var(--ink-primary)]">
                {selectedDate} তারিখের ({FOCUS_AREA_OPTIONS.find((f) => f.id === focusArea)?.label}) কোনো সেভ করা প্রশ্ন এখনো নেই
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                নিচের বাটনে ক্লিক করে এই তারিখের জন্য বাংলা বিসিএস প্রশ্ন তৈরি ও সেভ করতে পারেন।
              </p>
              <button
                type="button"
                disabled={collecting}
                onClick={() => void loadForDate(selectedDate, true, focusArea)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-[var(--accent-on-primary)] cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{selectedDate} তারিখের বাংলা প্রশ্ন তৈরি ও সেভ করুন</span>
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item, idx) => {
            const picked = selectedOptions[item.id];
            const isAnswerRevealed =
              picked !== undefined ||
              (revealedIds[item.id] !== undefined ? revealedIds[item.id] : showAllAnswers);
            const isExplanationOpen =
              explanationOpenIds[item.id] !== undefined
                ? explanationOpenIds[item.id]
                : showAllAnswers;
            const subject = SUBJECT_MAP[item.subjectId];
            const safeUrl =
              item.sourceUrl && /^https?:\/\//i.test(item.sourceUrl) ? item.sourceUrl : '';

            return (
              <article
                key={item.id}
                className={`${
                  idx % 2 === 0
                    ? 'bg-[var(--bg-surface)]'
                    : 'bg-[var(--bg-surface-soft)]/70'
                } border border-[var(--border-hairline)] rounded-xl p-4 sm:p-6 flex flex-col gap-4`}
              >
                {/* Metadata (top on mobile, top-left on desktop) & Actions (below options on mobile, top-right on desktop) */}
                <div className="contents sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5">
                  <div className="order-1 sm:order-none text-xs text-[var(--ink-muted)] flex flex-wrap items-center gap-y-1">
                    <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-medium text-[var(--accent-ink)]">
                      {subject?.nameBn ?? item.subjectId}
                    </span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-medium text-[var(--ink-secondary)]">
                      {item.topicTag}
                    </span>
                    {safeUrl ? (
                      <>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <LinkButton
                          href={safeUrl}
                          label={
                            item.sourceTitle && !/^https?:\/\//i.test(item.sourceTitle.trim())
                              ? item.sourceTitle
                              : formatShortUrlLabel(safeUrl, 'source')
                          }
                          kind="source"
                        />
                      </>
                    ) : (
                      item.sourceTitle && (
                        <>
                          <span className="mx-2" aria-hidden="true">·</span>
                          <RichTextWithLinks text={item.sourceTitle} kind="source" />
                        </>
                      )
                    )}
                  </div>

                  <div className="order-4 sm:order-none bcs-slide-bar sm:flex-wrap gap-1.5 w-full sm:w-auto shrink-0 pt-0.5 sm:pt-0">
                    <button
                      type="button"
                      aria-expanded={isExplanationOpen}
                      onClick={() => {
                        const nextOpen = !isExplanationOpen;
                        setExplanationOpenIds((prev) => ({ ...prev, [item.id]: nextOpen }));
                        if (picked === undefined) {
                          setRevealedIds((prev) => ({ ...prev, [item.id]: nextOpen }));
                        }
                      }}
                      className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        isExplanationOpen ? MCQ_ACTION_THEME.activeEmerald : MCQ_ACTION_THEME.neutral
                      }`}
                    >
                      {isExplanationOpen ? <EyeOff className="w-3 h-3" aria-hidden="true" /> : <Eye className="w-3 h-3" aria-hidden="true" />}
                      <span>
                        {isExplanationOpen
                          ? 'লুকান'
                          : picked !== undefined
                            ? 'ব্যাখ্যা দেখুন'
                            : 'উত্তর ও ব্যাখ্যা'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(verifyLoading[item.id])}
                      onClick={() => void handleCheckLatest(item, 'verify')}
                      title="Verify latest accuracy against web sources"
                      className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.verify}`}
                    >
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      <span>{verifyLoading[item.id] === 'verify' ? 'যাচাই...' : 'Verify'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(verifyLoading[item.id])}
                      onClick={() => void handleCheckLatest(item, 'short_note')}
                      title="Generate job-exam short note and related topics"
                      className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.emeraldHover}`}
                    >
                      <BookOpen className="w-3 h-3 text-[var(--accent-ink)]" aria-hidden="true" />
                      <span>
                        {verifyLoading[item.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={savingNoteId === item.id}
                      onClick={() => void handleSaveToNote(item)}
                      className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                        savedNoteIds[item.id]
                          ? MCQ_ACTION_THEME.activeEmerald
                          : MCQ_ACTION_THEME.emeraldHover
                      }`}
                    >
                      <FilePlus2 className="w-3 h-3" aria-hidden="true" />
                      <span>
                        {savingNoteId === item.id
                          ? 'সেভ হচ্ছে…'
                          : savedNoteIds[item.id]
                            ? 'নোট হয়েছে'
                            : 'নোট'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditError(null);
                        setEditingItem(item);
                      }}
                      className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.neutral}`}
                    >
                      <Edit3 className="w-3 h-3" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={isDigestItemSaved(item)}
                      onClick={() => void handleSaveToBank(item)}
                      className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        isDigestItemSaved(item)
                          ? MCQ_ACTION_THEME.activeEmerald
                          : MCQ_ACTION_THEME.emeraldHover
                      }`}
                    >
                      <BookmarkPlus className="w-3 h-3" aria-hidden="true" />
                      <span>{isDigestItemSaved(item) ? 'সংরক্ষিত আছে' : 'আলাদা সেভ'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
                      className={`min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.dangerHover}`}
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {/* Question */}
                <h3 className="order-2 sm:order-none text-[17px] sm:text-[18.5px] font-semibold text-[var(--ink-primary)] leading-[1.65]">
                  <ShonarBanglaText text={item.question} />
                </h3>

                {/* 4 Options with Shonar Bangla Font */}
                <div className="order-3 sm:order-none grid grid-cols-1 md:grid-cols-2 gap-3">
                  {item.options.map((opt, optIdx) => {
                    const isCorrect = item.correctIndex === optIdx;
                    const isPicked = picked === optIdx;

                    let optClass =
                      'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]/50';
                    if (isAnswerRevealed) {
                      if (isCorrect) {
                        optClass =
                          'bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--ink-primary)] font-medium';
                      } else if (isPicked && !isCorrect) {
                        optClass =
                          'bg-[var(--danger-bg)] border-[var(--danger-border)] text-[var(--ink-primary)] font-medium';
                      } else {
                        optClass =
                          'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-muted)] opacity-80';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => {
                          setSelectedOptions((prev) => ({ ...prev, [item.id]: optIdx }));
                        }}
                        className={`min-h-[54px] px-4 py-3 text-left border rounded-xl transition-all active:scale-[0.99] flex items-center justify-between gap-3 cursor-pointer ${optClass}`}
                      >
                        <div className="flex items-baseline gap-3 min-w-0">
                          <span
                            className={`font-baloo-da text-[16px] sm:text-[17px] font-semibold shrink-0 ${
                              isAnswerRevealed && isCorrect
                                ? 'text-[var(--success-ink)]'
                                : isAnswerRevealed && isPicked && !isCorrect
                                  ? 'text-[var(--danger-ink)]'
                                  : 'text-[var(--ink-muted)]'
                            }`}
                          >
                            ({OPTION_LABELS[optIdx]})
                          </span>
                          <span className="reading-option text-[17px] sm:text-[18px] leading-[1.6]">
                            <ShonarBanglaText text={opt} />
                          </span>
                        </div>
                        {isAnswerRevealed && isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--success-ink)] shrink-0">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>সঠিক</span>
                          </span>
                        )}
                        {isAnswerRevealed && isPicked && !isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--danger-ink)] shrink-0">
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                            <span>ভুল</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation & Freshness */}
                <div className="order-5 sm:order-none space-y-4 empty:hidden">
                  {isExplanationOpen && item.explanation && (
                    <div className="p-4 bg-[var(--bg-surface-soft)]/85 border border-[var(--border-strong)] rounded-xl reading-explanation text-[13.5px] sm:text-sm text-[var(--ink-primary)] leading-[1.72]">
                      <span className="font-semibold text-[var(--accent-ink)]">
                        বিসিএস প্রেক্ষাপট ও ব্যাখ্যা:{' '}
                      </span>
                      <RichTextWithLinks text={item.explanation} kind="link" />
                    </div>
                  )}

                  <AnswerFreshnessPanel
                    question={toMcqQuestion(item)}
                    result={verifyResults[item.id]}
                    loading={Boolean(verifyLoading[item.id])}
                    loadingMode={verifyLoading[item.id] ?? null}
                    error={verifyErrors[item.id] ?? null}
                    applying={applyingVerifyId === item.id}
                    applied={Boolean(appliedVerifyIds[item.id])}
                    addingToExplanation={addingExplanationId === item.id}
                    addedToExplanation={Boolean(addedExplanationIds[item.id])}
                    onRetry={() =>
                      void handleCheckLatest(item, verifyLastMode[item.id] ?? 'verify')
                    }
                    onApplyUpdate={() => void handleApplyVerification(item)}
                    onAddToExplanation={() => void handleAddVerificationToExplanation(item)}
                    onResultUpdated={(updated) => {
                      setVerifyResults((prev) => ({
                        ...prev,
                        [item.id]: mergeVerificationResult(prev[item.id], updated),
                      }));
                      setAppliedVerifyIds((prev) => ({ ...prev, [item.id]: false }));
                      setAddedExplanationIds((prev) => ({ ...prev, [item.id]: false }));
                    }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      <McqEditorModal
        open={Boolean(editingItem)}
        recentMode
        title="সাম্প্রতিক প্রশ্ন সম্পাদনা করুন"
        initialValues={
          editingItem
            ? {
                id: editingItem.id,
                subjectId: editingItem.subjectId,
                question: editingItem.question,
                options: editingItem.options,
                correctIndex: editingItem.correctIndex,
                explanation: editingItem.explanation,
                source: editingItem.sourceTitle,
                topicTag: editingItem.topicTag,
                sourceUrl: editingItem.sourceUrl,
              }
            : null
        }
        busy={editBusy}
        error={editError}
        onClose={() => !editBusy && setEditingItem(null)}
        onSave={handleSaveEditItem}
      />

      <McqTrashConfirmModal
        open={Boolean(deletingItem)}
        mode="digest-delete"
        questionText={deletingItem?.question}
        busy={deleteBusy}
        onClose={() => !deleteBusy && setDeletingItem(null)}
        onConfirm={handleConfirmDeleteItem}
      />
        </div>
      )}
    </div>
  );
}
