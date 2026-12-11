'use client';

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowDownUp,
  ArrowUp,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FilePlus2,
  FileSpreadsheet,
  FolderTree,
  Layers,
  LayoutGrid,
  PanelLeftOpen,
  Play,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Timer,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { AnswerFreshnessPanel } from '@/src/components/AnswerFreshnessPanel';
import type { BankStreamCounts } from '@/src/components/BankStreamSwitcher';
import { LearningSchoolDirectoryPanel } from '@/src/components/LearningSchoolDirectoryPanel';
import { RichTextWithLinks } from '@/src/components/RichTextWithLinks';
import { ShonarBanglaText } from '@/src/components/ShonarBanglaText';
import { BCS_SUBJECTS, CURATED_MCQ_BANK, SUBJECT_MAP } from '@/src/data/bcsData';
import { LEARNING_SCHOOL_META } from '@/src/data/learningSchoolCatalog';
import {
  getQuestionReadOrderMs,
  importQuestionsToFirestore,
  mergeVerificationResult,
  moveQuestionToTrash,
  permanentlyDeleteTrashedQuestion,
  recordQuestionAttempt,
  restoreQuestionFromTrash,
  saveBankQuestion,
  saveStudyNote,
  seedQuestionBankToFirestore,
  toggleQuestionBookmark,
  toggleQuestionRead,
} from '@/src/lib/bcsStore';
import {
  appendMcqVerificationExplanation,
  applyMcqVerificationToBank,
  requestMcqAiVerification,
} from '@/src/lib/mcqAiVerification';
import { BANGLA_OPTION_LABELS, formatMcqAsStudyNote } from '@/src/lib/noteFormatters';
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import { hapticCorrect, hapticToggle, hapticWrong } from '@/src/lib/haptics';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';
import {
  getQuestionSearchText,
  sortByDualKey,
  sortByKeyDesc,
} from '@/src/lib/mcqAlgorithms';
import {
  isBcsQuestion,
  isRecentAffairsQuestion,
} from '@/src/lib/questionClassification';
import {
  getBatchSortKey,
  getQuestionSeriesInfo,
  matchesOtherTrack,
  matchesPscTrack,
} from '@/src/lib/questionOrganization';
import { scheduleScrollToElementStart } from '@/src/lib/scrollNavigation';
import type { BankRouteState } from '@/src/lib/workspaceRoutes';
import type {
  AnswerVerificationResult,
  AppView,
  BcsBatchGroup,
  McqQuestion,
  QuestionProgressRecord,
  SubjectId,
  VerificationMode,
} from '@/src/types/bcs';

interface QuestionBankPanelProps {
  allQuestions: McqQuestion[];
  trashedQuestions?: McqQuestion[];
  questionProgress: Record<string, QuestionProgressRecord>;
  dbSyncedCount: number;
  bankScope?: 'all' | 'bcs' | 'psc' | 'other' | 'live-mcq';
  streamCounts?: BankStreamCounts;
  compact?: boolean;
  controlsExpanded?: boolean;
  isLoadingArchives?: boolean;
  archiveProgress?: { loaded: number; total: number };
  archiveError?: string | null;
  onRetryArchives?: () => void;
  routeState?: BankRouteState;
  onUrlSync?: (next: BankRouteState, options?: { replace?: boolean }) => void;
  onNavigate?: (
    view: AppView,
    subjectFilter?: SubjectId | 'all',
    mode?: 'all' | 'bookmarked' | 'mistakes' | 'custom'
  ) => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest?: (questions: McqQuestion[], label: string) => void;
}

type BankTab =
  | 'all'
  | '45th-50th'
  | '35th-44th'
  | '10th-34th'
  | 'psc-non-cadre'
  | 'psc-combined'
  | 'psc-teacher'
  | 'psc-officer'
  | 'psc-medical'
  | 'psc-technical'
  | 'other-exams'
  | 'other-bank'
  | 'other-primary'
  | 'other-ntrca'
  | 'other-judicial'
  | 'other-ministry'
  | 'other-gk'
  | 'live-mcq'
  | 'updated'
  | 'bookmarked'
  | 'custom'
  | 'trash';

const VALID_SUBJECTS = new Set<string>(BCS_SUBJECTS.map((s) => s.id));
const SUBJECT_ORDER_MAP = new Map<string, number>(
  BCS_SUBJECTS.map((s, idx) => [s.id, idx])
);
type QuestionSortOrder = 'default' | 'newest' | 'subject' | 'unread-first';
type OrganizerPanelMode = 'none' | 'subjects' | 'series';

export function QuestionBankPanel({
  allQuestions,
  trashedQuestions = [],
  questionProgress,
  dbSyncedCount,
  bankScope = 'all',
  streamCounts,
  compact = false,
  controlsExpanded = true,
  isLoadingArchives = false,
  archiveProgress,
  archiveError = null,
  onRetryArchives,
  routeState,
  onUrlSync,
  onNavigate,
  onLaunchPracticeSet,
  onLaunchModelTest,
}: QuestionBankPanelProps) {
  const { user } = useAuth();
  const { focusMode } = useTheme();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const initialRoute = !compact ? routeState : undefined;
  const [searchQuery, setSearchQuery] = useState(initialRoute?.query ?? '');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [activeTab, setActiveTab] = useState<BankTab>(initialRoute?.tab ?? 'all');
  const [readFilter, setReadFilter] = useState<'all' | 'unread' | 'read'>(
    initialRoute?.readFilter ?? 'all'
  );
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(
    initialRoute?.subject ?? 'all'
  );
  const [specificBatch, setSpecificBatch] = useState<string>(initialRoute?.batch ?? 'all');
  const [seriesFilter, setSeriesFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<QuestionSortOrder>('default');
  const [organizerTab, setOrganizerTab] = useState<OrganizerPanelMode>('subjects');
  const [explorerSeriesId, setExplorerSeriesId] = useState<string | null>(null);
  const [explorerSearch, setExplorerSearch] = useState('');
  const [customPoolFilter, setCustomPoolFilter] = useState<{
    label: string;
    ids: Set<string>;
  } | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [explanationOpenIds, setExplanationOpenIds] = useState<Record<string, boolean>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [page, setPage] = useState(0);
  const firstQuestionRef = useRef<HTMLElement | null>(null);
  const pendingPageScrollRef = useRef(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopFilterModalOpen, setDesktopFilterModalOpen] = useState(false);
  const sidebarAsideRef = useRef<HTMLDivElement | null>(null);
  const sidebarBackdropRef = useRef<HTMLDivElement | null>(null);
  const modalOpenRef = useRef(false);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  const [isToolbarScrolledOut, setIsToolbarScrolledOut] = useState(false);
  const [stickyPanelOpen, setStickyPanelOpen] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState<
    | { mode: 'trash'; question: McqQuestion }
    | { mode: 'purge'; question: McqQuestion }
    | { mode: 'empty-trash'; count: number }
    | null
  >(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const activeFilterCount =
    (subjectFilter !== 'all' ? 1 : 0) +
    (specificBatch !== 'all' ? 1 : 0) +
    (seriesFilter !== 'all' ? 1 : 0) +
    (customPoolFilter ? 1 : 0) +
    (activeTab !== 'all' ? 1 : 0) +
    (readFilter !== 'all' ? 1 : 0) +
    (sortOrder !== 'default' ? 1 : 0);

  // Sync / Import feedback
  const [syncBusy, setSyncBusy] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});
  const [floatingToast, setFloatingToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Groq AI answer freshness verification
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

  // Add / Edit Question Form state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<McqQuestion | null>(null);
  const [fSubject, setFSubject] = useState<SubjectId>('bangladesh');
  const [fBatch, setFBatch] = useState('47th–50th Updated');
  const [fGroup, setFGroup] = useState<BcsBatchGroup>('45th-50th');
  const [fQuestion, setFQuestion] = useState('');
  const [fOpt0, setFOpt0] = useState('');
  const [fOpt1, setFOpt1] = useState('');
  const [fOpt2, setFOpt2] = useState('');
  const [fOpt3, setFOpt3] = useState('');
  const [fCorrect, setFCorrect] = useState(0);
  const [fExplanation, setFExplanation] = useState('');
  const [fSource, setFSource] = useState('Personal BCS Digest');
  const [fUpdatedNote, setFUpdatedNote] = useState('');
  const [savingForm, setSavingForm] = useState(false);

  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteSubject, setPasteSubject] = useState<SubjectId>('bangladesh');
  const [pasteBatch, setPasteBatch] = useState(
    bankScope === 'psc'
      ? 'PSC Non-Cadre Prep'
      : bankScope === 'other'
        ? 'Other Exams Prep'
        : bankScope === 'live-mcq'
          ? 'Live MCQ Bank'
          : '51st BCS Prep'
  );
  const [pasteRaw, setPasteRaw] = useState('');

  useEffect(() => {
    setPasteBatch(
      bankScope === 'psc'
        ? 'PSC Non-Cadre Prep'
        : bankScope === 'other'
          ? 'Other Exams Prep'
          : bankScope === 'live-mcq'
            ? 'Live MCQ Bank'
            : '51st BCS Prep'
    );
    setMobileSidebarOpen(false);
    setDesktopFilterModalOpen(false);
    setDirectoryOpen(false);
    setCustomPoolFilter(null);
    setSeriesFilter('all');
    setExplorerSeriesId(null);
    setExplorerSearch('');
    setSortOrder('default');
    if (compact || !routeState) {
      setActiveTab('all');
      setReadFilter('all');
      setSpecificBatch('all');
      setSubjectFilter('all');
      setSearchQuery('');
      setPage(0);
    }
  }, [bankScope, compact]);

  useEffect(() => {
    if (focusMode) {
      setMobileSidebarOpen(false);
      setDesktopFilterModalOpen(false);
      setStickyPanelOpen(false);
    }
  }, [focusMode]);

  const routeTab = routeState?.tab;
  const routeReadFilter = routeState?.readFilter;
  const routeBatch = routeState?.batch;
  const routeSubject = routeState?.subject;
  const routeQuery = routeState?.query;

  useEffect(() => {
    if (
      compact ||
      routeTab === undefined ||
      routeReadFilter === undefined ||
      routeBatch === undefined ||
      routeSubject === undefined ||
      routeQuery === undefined
    ) {
      return;
    }
    setActiveTab(routeTab);
    setReadFilter(routeReadFilter);
    setSpecificBatch(routeBatch);
    setSubjectFilter(routeSubject);
    setSearchQuery(routeQuery);
    setPage(0);
  }, [compact, routeTab, routeReadFilter, routeBatch, routeSubject, routeQuery]);

  const emitBankUrlSync = (
    partial: Partial<BankRouteState>,
    options?: { replace?: boolean }
  ) => {
    if (compact || !onUrlSync) return;
    onUrlSync(
      {
        subject: partial.subject ?? subjectFilter,
        tab: partial.tab ?? activeTab,
        readFilter: partial.readFilter ?? readFilter,
        batch: partial.batch ?? specificBatch,
        query: partial.query ?? searchQuery,
      },
      options
    );
  };

  useEffect(() => {
    if (!floatingToast) return;
    const timer = window.setTimeout(() => setFloatingToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [floatingToast]);

  useEffect(() => {
    if (!editorOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !savingForm) {
        setEditorOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editorOpen, savingForm]);

  useEffect(() => {
    if (!confirmDialog) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmBusy) {
        setConfirmDialog(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmDialog, confirmBusy]);

  useEffect(() => {
    if (!mobileSidebarOpen && !desktopFilterModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !editorOpen && !confirmDialog) {
        setMobileSidebarOpen(false);
        setDesktopFilterModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileSidebarOpen, desktopFilterModalOpen, editorOpen, confirmDialog]);

  useEffect(() => {
    modalOpenRef.current = Boolean(editorOpen || confirmDialog || desktopFilterModalOpen);
  }, [editorOpen, confirmDialog, desktopFilterModalOpen]);

  useEffect(() => {
    if (compact || !mobileSidebarOpen || typeof document === 'undefined') return;

    let swipe: {
      startX: number;
      startY: number;
      lastX: number;
      startTime: number;
      dragging: boolean;
      lockedOut: boolean;
      drawerWidth: number;
    } | null = null;

    const clearInlineStyles = () => {
      if (sidebarAsideRef.current) {
        sidebarAsideRef.current.style.transition = '';
        sidebarAsideRef.current.style.transform = '';
      }
      if (sidebarBackdropRef.current) {
        sidebarBackdropRef.current.style.transition = '';
        sidebarBackdropRef.current.style.opacity = '';
        sidebarBackdropRef.current.style.pointerEvents = '';
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (window.innerWidth >= 768 || modalOpenRef.current || e.touches.length !== 1) {
        swipe = null;
        return;
      }
      const target = e.target as HTMLElement | null;
      if (!target) {
        swipe = null;
        return;
      }
      if (
        target.closest(
          '[role="dialog"], [role="alertdialog"], [data-no-question-swipe="true"]'
        )
      ) {
        swipe = null;
        return;
      }
      if (
        !target.closest('#question-list-mobile-sidebar, #question-list-mobile-backdrop')
      ) {
        swipe = null;
        return;
      }

      const scroller = target.closest('.overflow-x-auto, .bcs-slide-bar') as HTMLElement | null;
      const isScrollableHorizontal = Boolean(
        scroller && scroller.scrollWidth > scroller.clientWidth + 4
      );
      if (
        target.closest('input, textarea, select, [data-no-swipe="true"]') ||
        isScrollableHorizontal
      ) {
        swipe = null;
        return;
      }

      const touch = e.touches[0];
      swipe = {
        startX: touch.clientX,
        startY: touch.clientY,
        lastX: touch.clientX,
        startTime: Date.now(),
        dragging: false,
        lockedOut: false,
        drawerWidth: sidebarAsideRef.current?.offsetWidth || 320,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!swipe || swipe.lockedOut || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = touch.clientX - swipe.startX;
      const dy = touch.clientY - swipe.startY;
      swipe.lastX = touch.clientX;

      if (!swipe.dragging) {
        if (Math.hypot(dx, dy) < 8) return;

        if (Math.abs(dy) >= Math.abs(dx) * 0.95) {
          swipe.lockedOut = true;
          return;
        }
        if (dx < -10 && Math.abs(dx) > Math.abs(dy) * 1.05) {
          swipe.dragging = true;
        } else {
          swipe.lockedOut = true;
          return;
        }
      }

      const w = swipe.drawerWidth;
      const progress = Math.max(0, Math.min(1, 1 + dx / w));
      const tx = -(1 - progress) * w;

      if (sidebarAsideRef.current) {
        sidebarAsideRef.current.style.transition = 'none';
        sidebarAsideRef.current.style.transform = `translate3d(${Math.round(tx)}px, 0, 0)`;
      }
      if (sidebarBackdropRef.current) {
        sidebarBackdropRef.current.style.transition = 'none';
        sidebarBackdropRef.current.style.opacity = String(progress);
        sidebarBackdropRef.current.style.pointerEvents = progress > 0.04 ? 'auto' : 'none';
      }
    };

    const finishSwipe = (e: TouchEvent) => {
      if (!swipe) return;
      const current = swipe;
      swipe = null;
      clearInlineStyles();

      if (current.lockedOut) return;

      const touch = e.changedTouches[0];
      const dx = (touch ? touch.clientX : current.lastX) - current.startX;
      const dy = (touch ? touch.clientY : current.startY) - current.startY;
      const dt = Math.max(1, Date.now() - current.startTime);
      const vx = dx / dt;

      if (
        (current.dragging && (dx < -40 || (dx < -20 && vx < -0.3))) ||
        (!current.dragging && dx < -36 && Math.abs(dx) > Math.abs(dy) * 1.1)
      ) {
        setMobileSidebarOpen(false);
      }
    };

    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('touchend', finishSwipe, { passive: true });
    document.addEventListener('touchcancel', finishSwipe, { passive: true });

    return () => {
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', finishSwipe);
      document.removeEventListener('touchcancel', finishSwipe);
      clearInlineStyles();
    };
  }, [compact, mobileSidebarOpen]);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    if (compact) return;
    const el = toolbarRef.current;
    if (!el) return;

    const scrollHost = el.closest('[data-scroll-container]') as HTMLElement | null;

    const evaluateScroll = () => {
      const target = toolbarRef.current;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const containerTop = scrollHost ? scrollHost.getBoundingClientRect().top : 0;
      const past = rect.bottom <= containerTop + 8;
      setIsToolbarScrolledOut(past);
      if (!past) {
        setStickyPanelOpen(false);
      }
    };

    evaluateScroll();

    const targetScroller: HTMLElement | Window = scrollHost ?? window;
    targetScroller.addEventListener('scroll', evaluateScroll, { passive: true });
    window.addEventListener('resize', evaluateScroll, { passive: true });

    return () => {
      targetScroller.removeEventListener('scroll', evaluateScroll);
      window.removeEventListener('resize', evaluateScroll);
    };
  }, [compact, bankScope, controlsExpanded]);

  useEffect(() => {
    if (!stickyPanelOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStickyPanelOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stickyPanelOpen]);

  const scrollToTopOfBank = () => {
    setStickyPanelOpen(false);
    const scrollHost = toolbarRef.current?.closest('[data-scroll-container]') as HTMLElement | null;
    if (scrollHost) {
      scrollHost.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const pageSize = compact ? 6 : 15;

  const scopedQuestions = useMemo(() => {
    if (bankScope === 'bcs') {
      return allQuestions.filter(isBcsQuestion);
    }
    if (bankScope === 'psc') {
      return allQuestions.filter((q) => q.batchGroup === 'psc-non-cadre');
    }
    if (bankScope === 'other') {
      return allQuestions.filter((q) => q.batchGroup === 'other-exams');
    }
    if (bankScope === 'live-mcq') {
      return allQuestions.filter((q) => q.batchGroup === 'live-mcq');
    }
    return allQuestions.filter((q) => !isRecentAffairsQuestion(q));
  }, [allQuestions, bankScope]);

  const scopedTrashedQuestions = useMemo(() => {
    if (bankScope === 'bcs') {
      return trashedQuestions.filter(isBcsQuestion);
    }
    if (bankScope === 'psc') {
      return trashedQuestions.filter((q) => q.batchGroup === 'psc-non-cadre');
    }
    if (bankScope === 'other') {
      return trashedQuestions.filter((q) => q.batchGroup === 'other-exams');
    }
    if (bankScope === 'live-mcq') {
      return trashedQuestions.filter((q) => q.batchGroup === 'live-mcq');
    }
    return trashedQuestions.filter((q) => !isRecentAffairsQuestion(q));
  }, [trashedQuestions, bankScope]);

  const {
    totalPaperCount,
    pscNonCadreCount,
    otherExamsCount,
    liveMcqCount,
    updatedCount,
  } = useMemo(() => {
    const allPaperSet = new Set<string>();
    let pscCount = 0;
    let otherCount = 0;
    let liveCount = 0;
    let updCount = 0;

    for (let i = 0; i < scopedQuestions.length; i++) {
      const q = scopedQuestions[i];
      if (q.bcsBatch) allPaperSet.add(q.bcsBatch);
      if (q.batchGroup === 'psc-non-cadre') pscCount += 1;
      else if (q.batchGroup === 'other-exams') otherCount += 1;
      else if (q.batchGroup === 'live-mcq') liveCount += 1;
      if (q.updatedNote) updCount += 1;
    }

    return {
      totalPaperCount: allPaperSet.size,
      pscNonCadreCount: pscCount,
      otherExamsCount: otherCount,
      liveMcqCount: liveCount,
      updatedCount: updCount,
    };
  }, [scopedQuestions]);

  const { uniqueBatches, groupedSeries } = useMemo(() => {
    const counts: Record<string, number> = {};
    const readCounts: Record<string, number> = {};
    const sampleByBatch = new Map<string, McqQuestion>();
    const batchPool = activeTab === 'trash' ? scopedTrashedQuestions : scopedQuestions;

    const isGroupTab =
      activeTab === '45th-50th' ||
      activeTab === '35th-44th' ||
      activeTab === '10th-34th' ||
      activeTab === 'psc-non-cadre' ||
      activeTab === 'other-exams' ||
      activeTab === 'live-mcq';
    const isPscSub = activeTab.startsWith('psc-');
    const isOtherSub = activeTab.startsWith('other-');
    const isCustomTab = activeTab === 'custom';

    for (let i = 0; i < batchPool.length; i++) {
      const q = batchPool[i];
      if (!q.bcsBatch) continue;
      if (activeTab !== 'trash') {
        if (isGroupTab) {
          if (q.batchGroup !== activeTab) continue;
        } else if (isPscSub) {
          if (!matchesPscTrack(q, activeTab)) continue;
        } else if (isOtherSub) {
          if (!matchesOtherTrack(q, activeTab)) continue;
        } else if (isCustomTab) {
          if (!q.isCustom) continue;
        }
      }
      counts[q.bcsBatch] = (counts[q.bcsBatch] ?? 0) + 1;
      if (questionProgress[q.id]?.isRead) {
        readCounts[q.bcsBatch] = (readCounts[q.bcsBatch] ?? 0) + 1;
      }
      if (!sampleByBatch.has(q.bcsBatch)) {
        sampleByBatch.set(q.bcsBatch, q);
      }
    }

    const keys = Object.keys(counts).sort();
    const list = sortByKeyDesc(keys, getBatchSortKey);

    const seriesMap = new Map<
      string,
      {
        id: string;
        label: string;
        groupOrder: number;
        totalQuestions: number;
        totalRead: number;
        batches: Array<{ batch: string; count: number; readCount: number }>;
      }
    >();

    for (let i = 0; i < list.length; i++) {
      const batch = list[i];
      const sampleQ = sampleByBatch.get(batch);
      if (!sampleQ) continue;
      const info = getQuestionSeriesInfo(sampleQ, bankScope);
      let entry = seriesMap.get(info.id);
      if (!entry) {
        entry = {
          id: info.id,
          label: info.label,
          groupOrder: info.groupOrder,
          totalQuestions: 0,
          totalRead: 0,
          batches: [],
        };
        seriesMap.set(info.id, entry);
      }
      const c = counts[batch] ?? 0;
      const r = readCounts[batch] ?? 0;
      entry.totalQuestions += c;
      entry.totalRead += r;
      entry.batches.push({ batch, count: c, readCount: r });
    }

    const groups = Array.from(seriesMap.values()).sort((a, b) =>
      a.groupOrder !== b.groupOrder
        ? a.groupOrder - b.groupOrder
        : b.totalQuestions - a.totalQuestions
    );

    return {
      uniqueBatches: list,
      groupedSeries: groups,
    };
  }, [scopedQuestions, scopedTrashedQuestions, activeTab, bankScope, questionProgress]);

  const activeSeriesEntry = useMemo(
    () => (seriesFilter !== 'all' ? groupedSeries.find((s) => s.id === seriesFilter) ?? null : null),
    [groupedSeries, seriesFilter]
  );

  // Pool filtered by track, batch, series, custom collection & search (BEFORE subject/read filters) so Subject Matrix reflects real counts
  const preSubjectFilteredQuestions = useMemo(() => {
    const needle = deferredSearchQuery.trim().toLowerCase();
    const sourcePool = activeTab === 'trash' ? scopedTrashedQuestions : scopedQuestions;
    const isGroupTab =
      activeTab === '45th-50th' ||
      activeTab === '35th-44th' ||
      activeTab === '10th-34th' ||
      activeTab === 'psc-non-cadre' ||
      activeTab === 'other-exams' ||
      activeTab === 'live-mcq';
    const isPscSub = activeTab !== 'trash' && activeTab.startsWith('psc-');
    const isOtherSub = activeTab !== 'trash' && activeTab.startsWith('other-');

    const out: McqQuestion[] = [];
    for (let i = 0; i < sourcePool.length; i++) {
      const q = sourcePool[i];
      if (specificBatch !== 'all' && q.bcsBatch !== specificBatch) continue;
      if (
        seriesFilter !== 'all' &&
        getQuestionSeriesInfo(q, bankScope).id !== seriesFilter
      ) {
        continue;
      }
      if (activeTab !== 'trash' && customPoolFilter && !customPoolFilter.ids.has(q.id)) {
        continue;
      }

      if (activeTab !== 'trash') {
        if (isGroupTab) {
          if (q.batchGroup !== activeTab) continue;
        } else if (isPscSub) {
          if (!matchesPscTrack(q, activeTab)) continue;
        } else if (isOtherSub) {
          if (!matchesOtherTrack(q, activeTab)) continue;
        } else if (activeTab === 'updated') {
          if (!q.updatedNote) continue;
        } else if (activeTab === 'bookmarked') {
          if (!questionProgress[q.id]?.bookmarked) continue;
        } else if (activeTab === 'custom') {
          if (!q.isCustom) continue;
        }
      }

      if (needle && !getQuestionSearchText(q).includes(needle)) {
        continue;
      }

      out.push(q);
    }
    return out;
  }, [
    activeTab,
    scopedTrashedQuestions,
    scopedQuestions,
    specificBatch,
    seriesFilter,
    bankScope,
    customPoolFilter,
    deferredSearchQuery,
    questionProgress,
  ]);

  const subjectBreakdown = useMemo(() => {
    const totals: Record<string, number> = {};
    const reads: Record<string, number> = {};
    for (let i = 0; i < preSubjectFilteredQuestions.length; i++) {
      const q = preSubjectFilteredQuestions[i];
      totals[q.subjectId] = (totals[q.subjectId] ?? 0) + 1;
      if (questionProgress[q.id]?.isRead) {
        reads[q.subjectId] = (reads[q.subjectId] ?? 0) + 1;
      }
    }
    return BCS_SUBJECTS.map((sub) => {
      const total = totals[sub.id] ?? 0;
      const read = reads[sub.id] ?? 0;
      return {
        subject: sub,
        total,
        read,
        unread: Math.max(0, total - read),
      };
    });
  }, [preSubjectFilteredQuestions, questionProgress]);

  // Filter by subject before read/unread split so Read/Unread counts match the active tab, series, subject, batch & search
  const preReadFilteredQuestions = useMemo(() => {
    if (subjectFilter === 'all') return preSubjectFilteredQuestions;
    return preSubjectFilteredQuestions.filter((q) => q.subjectId === subjectFilter);
  }, [preSubjectFilteredQuestions, subjectFilter]);

  const { readCount, unreadCount } = useMemo(() => {
    if (activeTab === 'trash') {
      return { readCount: 0, unreadCount: 0 };
    }
    let r = 0;
    for (let i = 0; i < preReadFilteredQuestions.length; i++) {
      if (questionProgress[preReadFilteredQuestions[i].id]?.isRead) r += 1;
    }
    return {
      readCount: r,
      unreadCount: preReadFilteredQuestions.length - r,
    };
  }, [activeTab, preReadFilteredQuestions, questionProgress]);

  const filteredQuestions = useMemo(() => {
    let base: McqQuestion[];
    if (activeTab === 'trash' || readFilter === 'all') {
      base = preReadFilteredQuestions;
    } else if (readFilter === 'unread') {
      base = preReadFilteredQuestions.filter((q) => !questionProgress[q.id]?.isRead);
    } else {
      const readItems = preReadFilteredQuestions.filter((q) =>
        Boolean(questionProgress[q.id]?.isRead)
      );
      if (sortOrder === 'default') {
        return sortByKeyDesc(readItems, (q) => getQuestionReadOrderMs(questionProgress[q.id]));
      }
      base = readItems;
    }

    if (sortOrder === 'newest') {
      return sortByKeyDesc(base, (q) => getBatchSortKey(q.bcsBatch));
    }
    if (sortOrder === 'subject') {
      return sortByDualKey(base, (q) => [
        -(SUBJECT_ORDER_MAP.get(q.subjectId) ?? 99),
        -getBatchSortKey(q.bcsBatch),
      ]);
    }
    if (sortOrder === 'unread-first') {
      return sortByDualKey(base, (q) => [
        questionProgress[q.id]?.isRead ? 0 : 1,
        -getBatchSortKey(q.bcsBatch),
      ]);
    }
    return base;
  }, [activeTab, readFilter, sortOrder, preReadFilteredQuestions, questionProgress]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filteredQuestions.slice(safePage * pageSize, (safePage + 1) * pageSize);

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(0, Math.min(totalPages - 1, nextPage));
    if (clamped === safePage) return;
    pendingPageScrollRef.current = true;
    setPage(clamped);
  };

  useEffect(() => {
    if (!pendingPageScrollRef.current) return;
    pendingPageScrollRef.current = false;
    return scheduleScrollToElementStart(() => firstQuestionRef.current);
  }, [safePage]);

  const openCreateForm = () => {
    setEditingQuestion(null);
    setFSubject(subjectFilter === 'all' ? 'bangladesh' : subjectFilter);
    if (bankScope === 'psc') {
      setFBatch('PSC Combined Non-Cadre');
      setFGroup('psc-non-cadre');
      setFSource('PSC Non-Cadre Digest');
    } else if (bankScope === 'other') {
      setFBatch('Other Competitive Exams');
      setFGroup('other-exams');
      setFSource('Other Exams Digest');
    } else if (bankScope === 'live-mcq') {
      setFBatch('Live MCQ Bank');
      setFGroup('live-mcq');
      setFSource('Live MCQ / CrackTech');
    } else {
      setFBatch(bankScope === 'bcs' ? '51st BCS Prep' : 'Personal Bank');
      setFGroup('custom');
      setFSource('Personal Digest / Textbook');
    }
    setFQuestion('');
    setFOpt0('');
    setFOpt1('');
    setFOpt2('');
    setFOpt3('');
    setFCorrect(0);
    setFExplanation('');
    setFUpdatedNote('');
    setActionError(null);
    setEditorOpen(true);
  };

  const openEditForm = (q: McqQuestion) => {
    setEditingQuestion(q);
    setFSubject(q.subjectId);
    setFBatch(q.bcsBatch || 'BCS Archive');
    setFGroup(q.batchGroup || '45th-50th');
    setFQuestion(q.question);
    setFOpt0(q.options[0]);
    setFOpt1(q.options[1]);
    setFOpt2(q.options[2]);
    setFOpt3(q.options[3]);
    setFCorrect(q.correctIndex);
    setFExplanation(q.explanation);
    setFSource(q.source);
    setFUpdatedNote(q.updatedNote || '');
    setActionError(null);
    setEditorOpen(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingForm(true);
    setActionError(null);
    setActionMessage(null);
    try {
      await saveBankQuestion(user.uid, {
        id: editingQuestion?.id,
        subjectId: fSubject,
        bcsBatch: fBatch,
        batchGroup: fGroup,
        question: fQuestion,
        options: [fOpt0, fOpt1, fOpt2, fOpt3],
        correctIndex: fCorrect,
        explanation: fExplanation,
        source: fSource,
        updatedNote: fUpdatedNote,
        isCustom: editingQuestion ? Boolean(editingQuestion.isCustom) : true,
        existsInDb: Boolean(editingQuestion?.inDatabase),
      });
      const msg = editingQuestion
        ? 'Question updated successfully.'
        : 'New question saved to your bank.';
      setEditorOpen(false);
      setEditingQuestion(null);
      setActionMessage(msg);
      setFloatingToast({ type: 'ok', text: msg });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save question.';
      setActionError(msg);
      setFloatingToast({ type: 'err', text: msg });
    } finally {
      setSavingForm(false);
    }
  };

  const handleToggleRead = async (q: McqQuestion) => {
    if (!user) return;
    setActionError(null);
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
      setActionError(err instanceof Error ? err.message : 'Could not update read status.');
    }
  };

  const handleRestoreQuestion = async (q: McqQuestion) => {
    if (!user) return;
    setActionError(null);
    try {
      await restoreQuestionFromTrash(
        user.uid,
        q.id,
        q.subjectId,
        questionProgress[q.id]
      );
      setActionMessage('Question restored to your active Question Bank.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to restore question.');
    }
  };

  const handleConfirmDialogAction = async () => {
    if (!user || !confirmDialog || confirmBusy) return;
    setConfirmBusy(true);
    setActionError(null);
    setActionMessage(null);
    try {
      if (confirmDialog.mode === 'trash') {
        const target = confirmDialog.question;
        await moveQuestionToTrash(
          user.uid,
          target.id,
          target.subjectId,
          questionProgress[target.id]
        );
        setActionMessage('Question moved to Trash. You can restore it anytime from Trash.');
      } else if (confirmDialog.mode === 'purge') {
        const target = confirmDialog.question;
        await permanentlyDeleteTrashedQuestion(
          user.uid,
          target,
          questionProgress[target.id]
        );
        setActionMessage('Question permanently deleted from Trash.');
      } else if (confirmDialog.mode === 'empty-trash') {
        const list = [...scopedTrashedQuestions];
        for (const item of list) {
          await permanentlyDeleteTrashedQuestion(
            user.uid,
            item,
            questionProgress[item.id]
          );
        }
        setActionMessage(`Permanently deleted ${list.length} question(s) from Trash.`);
      }
      setConfirmDialog(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not complete delete action.');
    } finally {
      setConfirmBusy(false);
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
    setActionError(null);
    try {
      await applyMcqVerificationToBank(user.uid, q, verdict);
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: true }));
      setActionMessage('হালনাগাদ উত্তর ও যাচাইকৃত তথ্য আপনার প্রশ্ন ব্যাংকে সংরক্ষিত হয়েছে।');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update question in bank.');
    } finally {
      setApplyingVerifyId(null);
    }
  };

  const handleAddVerificationToExplanation = async (q: McqQuestion) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict || addingExplanationId === q.id) return;
    setAddingExplanationId(q.id);
    setActionError(null);
    try {
      await appendMcqVerificationExplanation(user.uid, q, verdict);
      setAddedExplanationIds((prev) => ({ ...prev, [q.id]: true }));
      setRevealedIds((prev) => ({ ...prev, [q.id]: true }));
      setExplanationOpenIds((prev) => ({ ...prev, [q.id]: true }));
      setFloatingToast({
        type: 'ok',
        text: 'যাচাইকৃত সর্বশেষ তথ্য প্রশ্নের ব্যাখ্যায় যুক্ত হয়েছে।',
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

  const handleSyncOfficialBank = async () => {
    if (!user || syncBusy) return;
    setSyncBusy(true);
    setActionError(null);
    setActionMessage(null);
    try {
      const existingIds = new Set(allQuestions.filter((q) => q.inDatabase).map((q) => q.id));
      const added = await seedQuestionBankToFirestore(user.uid, CURATED_MCQ_BANK, existingIds);
      setActionMessage(
        added > 0
          ? `Synced ${added} official BCS questions to your database.`
          : 'All official 10th–51st BCS questions are already synced in your database.'
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not sync official bank.');
    } finally {
      setSyncBusy(false);
    }
  };

  const handleExportJson = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      totalQuestions: filteredQuestions.length,
      questions: filteredQuestions.map((q) => ({
        id: q.id,
        subjectId: q.subjectId,
        bcsBatch: q.bcsBatch,
        batchGroup: q.batchGroup,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        source: q.source,
        updatedNote: q.updatedNote ?? '',
      })),
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${bankScope === 'psc' ? 'psc' : bankScope === 'other' ? 'other-exams' : bankScope === 'live-mcq' ? 'live-mcq' : 'bcs'}-question-bank-${getDhakaDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setActionMessage(`Exported ${filteredQuestions.length} questions to JSON.`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;
    setSyncBusy(true);
    setActionError(null);
    setActionMessage(null);
    try {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText) as unknown;
      const list = Array.isArray(parsed)
        ? parsed
        : (parsed as { questions?: unknown[] })?.questions;
      if (!Array.isArray(list)) {
        throw new Error('JSON must be an array or an object with a "questions" array.');
      }

      const normalized = list
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => {
          const rawSub = String(item.subjectId || 'bangladesh');
          const subjectId: SubjectId = VALID_SUBJECTS.has(rawSub)
            ? (rawSub as SubjectId)
            : 'bangladesh';
          const rawOpts = Array.isArray(item.options) ? item.options.map(String) : [];
          if (rawOpts.length !== 4) return null;
          return {
            subjectId,
            bcsBatch: item.bcsBatch
              ? String(item.bcsBatch)
              : bankScope === 'psc'
                ? 'PSC Imported Bank'
                : bankScope === 'other'
                  ? 'Other Exams Imported Bank'
                  : bankScope === 'live-mcq'
                    ? 'Live MCQ Imported Bank'
                    : 'Imported Bank',
            batchGroup: (bankScope === 'psc'
              ? 'psc-non-cadre'
              : bankScope === 'other'
                ? 'other-exams'
                : bankScope === 'live-mcq'
                  ? 'live-mcq'
                  : 'custom') as BcsBatchGroup,
            question: String(item.question || ''),
            options: [rawOpts[0], rawOpts[1], rawOpts[2], rawOpts[3]] as [
              string,
              string,
              string,
              string,
            ],
            correctIndex: Number(item.correctIndex ?? 0),
            explanation: item.explanation ? String(item.explanation) : '',
            source: item.source ? String(item.source) : 'JSON Import',
            updatedNote: item.updatedNote ? String(item.updatedNote) : '',
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      const imported = await importQuestionsToFirestore(user.uid, normalized);
      if (imported === 0) {
        throw new Error('No valid 4-option MCQ records found in that JSON file.');
      }
      setActionMessage(`Imported ${imported} questions into your Cloud database.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Invalid JSON import file.');
    } finally {
      setSyncBusy(false);
    }
  };

  const handleBulkTextImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !pasteRaw.trim()) return;
    setSyncBusy(true);
    setActionError(null);
    setActionMessage(null);
    try {
      const blocks = pasteRaw
        .trim()
        .split(/\n\s*\n+/)
        .map((b) => b.trim())
        .filter(Boolean);

      const ansMap: Record<string, number> = {
        a: 0, 'ক': 0, '1': 0,
        b: 1, 'খ': 1, '2': 1,
        c: 2, 'গ': 2, '3': 2,
        d: 3, 'ঘ': 3, '4': 3,
      };

      const parsedItems: Array<{
        subjectId: SubjectId;
        bcsBatch: string;
        batchGroup: BcsBatchGroup;
        question: string;
        options: [string, string, string, string];
        correctIndex: number;
        explanation: string;
        source: string;
      }> = [];

      for (const block of blocks) {
        const lines = block
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length < 5) continue;

        const qLine = lines[0].replace(/^[\d০-৯]+[.)\]]\s*/, '').trim();
        const opts: string[] = [];
        let correctIdx = 0;
        const expLines: string[] = [];

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i];
          const optMatch = line.match(/^(?:[A-Da-dক-ঘ][.)\]:]|[(\[]?[A-Da-dক-ঘ][)\]])\s*(.+)$/);
          const ansMatch = line.match(/^(?:ans|answer|উত্তর|সঠিক উত্তর)\s*[:\-–]?\s*\(?([A-Da-dক-ঘ1-4])\)?/i);
          if (ansMatch) {
            const key = ansMatch[1].toLowerCase();
            if (ansMap[key] !== undefined) correctIdx = ansMap[key];
          } else if (optMatch && opts.length < 4) {
            opts.push(optMatch[1].trim());
          } else if (opts.length === 4) {
            expLines.push(line.replace(/^(?:ব্যাখ্যা|explanation)\s*[:\-–]?\s*/i, '').trim());
          }
        }

        if (qLine.length >= 3 && opts.length === 4) {
          parsedItems.push({
            subjectId: pasteSubject,
            bcsBatch:
              pasteBatch ||
              (bankScope === 'psc'
                ? 'PSC Non-Cadre Paste'
                : bankScope === 'other'
                  ? 'Other Exams Paste'
                  : bankScope === 'live-mcq'
                    ? 'Live MCQ Paste'
                    : 'Custom Paste'),
            batchGroup:
              bankScope === 'psc'
                ? 'psc-non-cadre'
                : bankScope === 'other'
                  ? 'other-exams'
                  : bankScope === 'live-mcq'
                    ? 'live-mcq'
                    : 'custom',
            question: qLine,
            options: [opts[0], opts[1], opts[2], opts[3]],
            correctIndex: correctIdx,
            explanation: expLines.join(' '),
            source: pasteBatch || 'Bulk Text Import',
          });
        }
      }

      const imported = await importQuestionsToFirestore(user.uid, parsedItems);
      if (imported === 0) {
        throw new Error(
          'Could not detect valid 4-option MCQs. Separate each question block with a blank line.'
        );
      }
      setPasteRaw('');
      setPasteOpen(false);
      setActionMessage(`Imported ${imported} pasted MCQs into your Cloud database.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to parse pasted MCQs.');
    } finally {
      setSyncBusy(false);
    }
  };

  const handleToggleShowAllAnswers = () => {
    setShowAllAnswers((prev) => !prev);
    setRevealedIds({});
    setExplanationOpenIds({});
  };

  const handleSelectOption = async (q: McqQuestion, optIdx: number) => {
    if (selectedOptions[q.id] !== undefined) return;
    if (optIdx === q.correctIndex) {
      hapticCorrect();
    } else {
      hapticWrong();
    }
    setSelectedOptions((prev) => ({ ...prev, [q.id]: optIdx }));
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

  const handleBookmark = async (q: McqQuestion) => {
    if (!user) return;
    hapticToggle();
    await toggleQuestionBookmark(
      user.uid,
      q.id,
      q.subjectId,
      !(questionProgress[q.id]?.bookmarked ?? false),
      questionProgress[q.id]
    );
  };

  const handleSaveToNotes = async (q: McqQuestion) => {
    if (!user || savingNoteId === q.id) return;
    setSavingNoteId(q.id);
    setActionError(null);
    setActionMessage(null);
    try {
      const notePayload = formatMcqAsStudyNote(q, q.source || 'Question Bank');
      await saveStudyNote(user.uid, {
        ...notePayload,
        pinned: false,
      });
      setSavedNoteIds((prev) => ({ ...prev, [q.id]: true }));
      const msg = 'Saved question & answer to Revision Notes.';
      setActionMessage(msg);
      setFloatingToast({ type: 'ok', text: msg });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save to Revision Notes.';
      setActionError(msg);
      setFloatingToast({ type: 'err', text: msg });
    } finally {
      setSavingNoteId(null);
    }
  };

  const buildFilterLabel = () => {
    const parts: string[] = [];
    if (customPoolFilter) {
      parts.push(customPoolFilter.label);
    }
    if (subjectFilter !== 'all') {
      parts.push(SUBJECT_MAP[subjectFilter]?.nameEn ?? subjectFilter);
    }
    if (specificBatch !== 'all') {
      parts.push(specificBatch);
    } else if (activeSeriesEntry) {
      parts.push(activeSeriesEntry.label);
    } else if (!customPoolFilter && (activeTab === 'psc-non-cadre' || bankScope === 'psc')) {
      parts.push(activeTab !== 'all' ? activeTab.replace('psc-', 'PSC ') : 'PSC Non-BCS');
    } else if (!customPoolFilter && (activeTab === 'other-exams' || bankScope === 'other')) {
      parts.push(activeTab !== 'all' ? activeTab.replace('other-', 'Other ') : 'Other Exams');
    } else if (activeTab === 'live-mcq' || bankScope === 'live-mcq') {
      parts.push('Live MCQ Bank');
    } else if (activeTab !== 'all') {
      parts.push(activeTab);
    }
    if (readFilter !== 'all') {
      parts.push(readFilter === 'read' ? 'Read Only' : 'Unread Only');
    }
    if (searchQuery.trim()) {
      parts.push(`"${searchQuery.trim()}"`);
    }
    return parts.length > 0
      ? parts.join(' · ')
      : bankScope === 'psc'
        ? 'Filtered PSC Non-BCS Set'
        : bankScope === 'other'
          ? 'Filtered Other Exams Set'
          : bankScope === 'live-mcq'
            ? 'Filtered Live MCQ Set'
            : 'Filtered BCS Set';
  };

  const bankHeadingTitle =
    bankScope === 'bcs'
      ? 'BCS Preliminary Question Bank'
      : bankScope === 'psc'
        ? 'PSC Non-Cadre Question Bank'
        : bankScope === 'other'
          ? 'Other Competitive Exams Question Bank'
          : bankScope === 'live-mcq'
            ? 'Live MCQ Weekly Model Test Bank'
            : 'BCS, PSC, Other Exams & Live MCQ Bank';

  const trashCountLabel = `Trash (${scopedTrashedQuestions.length})`;

  const bankTabs: { id: BankTab; label: string }[] =
    bankScope === 'bcs'
      ? [
          { id: 'all', label: `All BCS (${scopedQuestions.length.toLocaleString()})` },
          { id: '45th-50th', label: '45th–51st BCS' },
          { id: '35th-44th', label: '35th–44th BCS' },
          { id: '10th-34th', label: '10th–34th BCS' },
          { id: 'updated', label: 'Updated Answers' },
          { id: 'bookmarked', label: 'Saved' },
          { id: 'custom', label: 'Custom' },
          { id: 'trash', label: trashCountLabel },
        ]
      : bankScope === 'psc'
        ? [
            { id: 'all', label: `All PSC (${scopedQuestions.length.toLocaleString()})` },
            { id: 'psc-combined', label: 'Combined Non-Cadre' },
            { id: 'psc-teacher', label: 'Teacher & Lecturer' },
            { id: 'psc-officer', label: 'Officer & Admin' },
            { id: 'psc-medical', label: 'Nurse & Medical' },
            { id: 'psc-technical', label: 'SAE & Tech' },
            { id: 'bookmarked', label: 'Saved' },
            { id: 'custom', label: 'Custom PSC' },
            { id: 'trash', label: trashCountLabel },
          ]
        : bankScope === 'other'
          ? [
              { id: 'all', label: `All Other (${scopedQuestions.length.toLocaleString()})` },
              { id: 'other-bank', label: 'Bank & Bima' },
              { id: 'other-primary', label: 'Primary (DPE)' },
              { id: 'other-ntrca', label: 'NTRCA' },
              { id: 'other-judicial', label: 'BJS, Bar & Law' },
              { id: 'other-ministry', label: 'Ministry & Agencies' },
              { id: 'other-gk', label: 'GK & Topical' },
              { id: 'bookmarked', label: 'Saved' },
              { id: 'custom', label: 'Custom Other' },
              { id: 'trash', label: trashCountLabel },
            ]
          : bankScope === 'live-mcq'
            ? [
                { id: 'all', label: `All Live MCQ (${scopedQuestions.length.toLocaleString()})` },
                { id: 'updated', label: 'Updated Answers' },
                { id: 'bookmarked', label: 'Saved' },
                { id: 'custom', label: 'Custom Live MCQ' },
                { id: 'trash', label: trashCountLabel },
              ]
            : [
                { id: 'all', label: 'All Bank' },
                { id: 'psc-non-cadre', label: `PSC Non-BCS (${pscNonCadreCount.toLocaleString()})` },
                { id: 'other-exams', label: `Other Exams (${otherExamsCount.toLocaleString()})` },
                { id: 'live-mcq', label: `Live MCQ (${liveMcqCount.toLocaleString()})` },
                { id: '45th-50th', label: '45th–51st BCS' },
                { id: '35th-44th', label: '35th–44th BCS' },
                { id: '10th-34th', label: '10th–34th BCS' },
                { id: 'updated', label: 'Updated Answers' },
                { id: 'bookmarked', label: 'Saved' },
                { id: 'custom', label: 'Custom' },
                { id: 'trash', label: trashCountLabel },
              ];

  const mobileFilterBadgeCount = activeFilterCount + (searchQuery.trim() ? 1 : 0);

  const resetBankFilters = () => {
    setSearchQuery('');
    setSubjectFilter('all');
    setSpecificBatch('all');
    setSeriesFilter('all');
    setSortOrder('default');
    setExplorerSeriesId(null);
    setActiveTab('all');
    setReadFilter('all');
    setPage(0);
    emitBankUrlSync({
      query: '',
      subject: 'all',
      batch: 'all',
      tab: 'all',
      readFilter: 'all',
    });
  };

  const inlineSearchPlaceholder =
    bankScope === 'psc'
      ? 'Search PSC Non-Cadre MCQs (ATEO, Nurse, SAE, Officer)...'
      : bankScope === 'other'
        ? 'Search Bank, Primary (DPE), NTRCA, BJS, Ministry & GK...'
        : bankScope === 'live-mcq'
          ? 'Search Live MCQ sets, topical GK & explanations...'
          : bankScope === 'bcs'
            ? 'Search 10th–51st BCS MCQs, subjects & explanations...'
            : 'Search BCS, PSC, Other Exams & Live MCQ...';

  const inlineBatchAllLabel =
    bankScope === 'psc' || activeTab === 'psc-non-cadre'
      ? `All PSC Papers (${pscNonCadreCount.toLocaleString()})`
      : bankScope === 'other' || activeTab === 'other-exams'
        ? `All Other Papers (${otherExamsCount.toLocaleString()})`
        : bankScope === 'live-mcq' || activeTab === 'live-mcq'
          ? `All Live MCQ Sets (${liveMcqCount.toLocaleString()})`
          : bankScope === 'bcs'
            ? `All BCS Cycles (${scopedQuestions.length.toLocaleString()})`
            : `All Exam Papers (${scopedQuestions.length.toLocaleString()})`;

  return (
    <section
      aria-labelledby="question-bank-heading"
      className={`space-y-3.5 sm:space-y-4 ${
        !compact ? 'touch-pan-y overscroll-x-contain' : ''
      }`}
    >
      {!compact && (
        <h3 id="question-bank-heading" className="sr-only">
          {bankHeadingTitle}
        </h3>
      )}

      {/* Unified Streamlined Header & Inline Filters for All Question Bank Streams (!compact) */}
      {!compact && !focusMode && (
        <div
          ref={toolbarRef}
          className={
            controlsExpanded
              ? 'no-print rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden'
              : 'no-print h-0 overflow-hidden'
          }
          aria-hidden={!controlsExpanded || undefined}
        >
          {controlsExpanded && (
            <>
          {/* Primary Toolbar Row */}
          <div className="px-3.5 py-3 sm:px-6 sm:py-3.5 flex items-center justify-between gap-2.5">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-expanded={mobileSidebarOpen}
              aria-controls="question-list-mobile-sidebar"
              className="md:hidden min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Filters &amp; Tools</span>
              {mobileFilterBadgeCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-[var(--accent-primary)] text-[var(--accent-on-primary)] font-semibold text-[11px] font-mono-tabular">
                  {mobileFilterBadgeCount}
                </span>
              )}
            </button>

            {/* Desktop Inline Search, Subject & Paper Selectors */}
            <div className="hidden md:flex items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchQuery(next);
                    setPage(0);
                    emitBankUrlSync({ query: next }, { replace: true });
                  }}
                  placeholder={inlineSearchPlaceholder}
                  aria-label={`Search ${bankHeadingTitle}`}
                  className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-xl focus:outline-none focus:bg-[var(--bg-surface-elevated)] focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setPage(0);
                      emitBankUrlSync({ query: '' }, { replace: true });
                    }}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={subjectFilter}
                onChange={(e) => {
                  const next = e.target.value as SubjectId | 'all';
                  setSubjectFilter(next);
                  setPage(0);
                  emitBankUrlSync({ subject: next });
                }}
                aria-label="Filter by subject"
                className="h-9 w-[155px] lg:w-[170px] shrink-0 px-2.5 text-xs font-medium bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 cursor-pointer"
              >
                <option value="all">All Subjects</option>
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn}
                  </option>
                ))}
              </select>

              <select
                value={specificBatch}
                onChange={(e) => {
                  const next = e.target.value;
                  setSpecificBatch(next);
                  if (next !== 'all') {
                    setSeriesFilter('all');
                  }
                  setPage(0);
                  emitBankUrlSync({ batch: next });
                }}
                aria-label="Filter by exam cycle or paper"
                className="hidden xl:block h-9 w-[210px] shrink-0 px-2.5 text-xs font-medium bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 cursor-pointer"
              >
                <option value="all">{inlineBatchAllLabel}</option>
                {groupedSeries.map((grp) => (
                  <optgroup key={grp.id} label={`${grp.label} (${grp.batches.length})`}>
                    {grp.batches.map((item) => (
                      <option key={item.batch} value={item.batch}>
                        {item.batch} ({item.count})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              <span className="md:hidden text-xs font-mono-tabular font-medium text-[var(--ink-muted)] whitespace-nowrap">
                {isLoadingArchives && scopedQuestions.length === 0
                  ? 'Loading…'
                  : `${filteredQuestions.length.toLocaleString()} Qs`}
              </span>

              <button
                type="button"
                onClick={handleToggleShowAllAnswers}
                aria-pressed={showAllAnswers}
                className={`min-h-[40px] md:min-h-0 md:h-9 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showAllAnswers
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                    : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {showAllAnswers ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span className="md:hidden">Quiz</span>
                    <span className="hidden md:inline">Quiz Mode</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span className="md:hidden">Answers</span>
                    <span className="hidden md:inline">Show Answers</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setDesktopFilterModalOpen(true)}
                aria-expanded={desktopFilterModalOpen}
                aria-controls="question-list-mobile-sidebar"
                className={`hidden md:inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  desktopFilterModalOpen || specificBatch !== 'all'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                    : 'text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Tools</span>
                {activeFilterCount > 0 && (
                  <span className="xl:hidden inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-[var(--accent-primary)] text-[var(--accent-on-primary)] font-semibold text-[11px] font-mono-tabular">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Quick Search Input */}
          <div className="md:hidden px-3.5 pb-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  const next = e.target.value;
                  setSearchQuery(next);
                  setPage(0);
                  emitBankUrlSync({ query: next }, { replace: true });
                }}
                placeholder={inlineSearchPlaceholder}
                aria-label={`Search ${bankHeadingTitle}`}
                className="w-full h-10 pl-9 pr-8 text-sm bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-xl focus:outline-none focus:bg-[var(--bg-surface-elevated)] focus:ring-2 focus:ring-[var(--accent-primary)]/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPage(0);
                    emitBankUrlSync({ query: '' }, { replace: true });
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Track Tabs & Read Filter Row */}
          <div className="px-3.5 py-2.5 sm:px-6 border-t border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]/75 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
            <div className="bcs-slide-bar md:flex-wrap gap-1.5 min-w-0">
              {bankTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSpecificBatch('all');
                      setSeriesFilter('all');
                      setExplorerSeriesId(null);
                      setPage(0);
                      emitBankUrlSync({ tab: tab.id, batch: 'all' });
                    }}
                    className={`min-h-[34px] md:h-8 inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] sm:text-xs rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                        : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {tab.id === 'trash' && <Trash2 className="w-3 h-3" aria-hidden="true" />}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2.5 min-w-0 shrink-0">
              {activeTab !== 'trash' && (
                <div
                  role="group"
                  aria-label="Filter questions by read status"
                  className="bcs-slide-bar max-w-full items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 text-[11.5px]"
                >
                  {(['all', 'unread', 'read'] as const).map((status) => {
                    const active = readFilter === status;
                    const label =
                      status === 'all'
                        ? 'All'
                        : status === 'unread'
                          ? `Unread (${unreadCount.toLocaleString()})`
                          : `Read (${readCount.toLocaleString()})`;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => {
                          setReadFilter(status);
                          setPage(0);
                          emitBankUrlSync({ readFilter: status });
                        }}
                        className={`min-h-[30px] md:min-h-0 px-2.5 py-1 rounded-md font-mono-tabular transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center gap-2 text-xs font-mono-tabular text-[var(--ink-muted)] whitespace-nowrap ml-auto xl:ml-0">
                <span className="hidden md:inline">
                  {isLoadingArchives && scopedQuestions.length === 0
                    ? 'Loading…'
                    : `${filteredQuestions.length.toLocaleString()} / ${scopedQuestions.length.toLocaleString()} Qs`}
                </span>
                {mobileFilterBadgeCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomPoolFilter(null);
                      resetBankFilters();
                    }}
                    className="font-sans font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
            </>
          )}
        </div>
      )}

      {/* Mobile Sidebar & Desktop Tools Modal Backdrop */}
      {!compact && (
        <div
          id="question-list-mobile-backdrop"
          ref={sidebarBackdropRef}
          onClick={() => {
            setMobileSidebarOpen(false);
            setDesktopFilterModalOpen(false);
          }}
          className={`no-print fixed inset-0 z-[55] bg-black/50 dark:bg-black/70 backdrop-blur-[2px] transition-opacity duration-200 ${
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
      )}

      {/* Tools, Filters & Bank Actions: Slide-over Sidebar on Mobile (!compact), Centered Modal on Desktop (!compact), Inline when compact */}
      <div
        id={!compact ? 'question-list-mobile-sidebar' : undefined}
        ref={!compact ? sidebarAsideRef : undefined}
        role={!compact && desktopFilterModalOpen ? 'dialog' : undefined}
        aria-modal={!compact && desktopFilterModalOpen ? true : undefined}
        aria-labelledby={!compact ? 'question-bank-modal-title' : undefined}
        className={
          !compact
            ? `no-print fixed inset-y-0 left-0 z-[60] w-[86vw] max-w-[360px] bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] shadow-[var(--shadow-elevated)] flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-transform duration-200 ease-out ${
                mobileSidebarOpen
                  ? 'translate-x-0 pointer-events-auto'
                  : '-translate-x-full pointer-events-none'
              } ${
                desktopFilterModalOpen
                  ? 'md:flex md:inset-0 md:m-auto md:w-[min(94vw,980px)] md:max-w-none md:h-fit md:max-h-[88dvh] md:rounded-2xl md:border md:border-[var(--border-strong)] md:pt-0 md:pb-0 md:translate-x-0 md:pointer-events-auto md:overflow-hidden'
                  : 'md:hidden'
              }`
              : 'no-print bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl overflow-hidden'
        }
      >
        {!compact && (
          <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div
                id="question-bank-modal-title"
                className="font-display text-sm sm:text-base font-bold text-[var(--ink-primary)] truncate"
              >
                <span className="md:hidden">Filters &amp; Bank Tools</span>
                <span className="hidden md:inline">Bank Tools &amp; Advanced Filters</span>
              </div>
              <div className="text-[11px] sm:text-xs text-[var(--ink-muted)] truncate">
                <span className="md:hidden">Swipe left or close to return to questions</span>
                <span className="hidden md:inline">Launch drills, import/export sets, print, or filter by paper</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileSidebarOpen(false);
                setDesktopFilterModalOpen(false);
              }}
              aria-label="Close question bank tools"
              className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className={!compact ? 'flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-subtle' : ''}>
          {/* Header & Actions */}
          <div
            className={`px-4 py-4 sm:px-6 sm:py-5 border-b border-[var(--border-hairline)] flex flex-col gap-3.5 sm:gap-4 ${
              compact ? 'xl:flex-row xl:items-center justify-between' : ''
            }`}
          >
            <div>
              <h3
                id={compact ? 'question-bank-heading' : undefined}
                className="font-display text-base font-bold text-[var(--ink-primary)]"
              >
                {bankHeadingTitle}
              </h3>
              <p className="text-xs text-[var(--ink-muted)] mt-1 font-mono-tabular">
                {scopedQuestions.length.toLocaleString()} verified questions ({totalPaperCount} exam papers)
                {bankScope === 'all' && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {pscNonCadreCount.toLocaleString()} PSC Non-BCS
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {otherExamsCount.toLocaleString()} Other Exams
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {liveMcqCount.toLocaleString()} Live MCQ
                  </>
                )}
                <span className="mx-2" aria-hidden="true">·</span>
                {dbSyncedCount} synced to Cloud DB
                <span className="mx-2" aria-hidden="true">·</span>
                {updatedCount} with updated answers
              </p>
            </div>

            <div
              className={
                !compact
                  ? 'no-print grid grid-cols-2 gap-2 md:flex md:items-center md:flex-wrap md:overflow-visible'
                  : 'no-print bcs-slide-bar gap-2 pb-0.5 sm:flex-wrap sm:overflow-visible'
              }
            >
              {compact && (
                <button
                  type="button"
                  onClick={handleToggleShowAllAnswers}
                  aria-pressed={showAllAnswers}
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showAllAnswers ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                      <span>Quiz Mode</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                      <span>Show Answers</span>
                    </>
                  )}
                </button>
              )}

              {onLaunchPracticeSet && activeTab !== 'trash' && filteredQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (!compact) {
                      setMobileSidebarOpen(false);
                      setDesktopFilterModalOpen(false);
                    }
                    onLaunchPracticeSet(filteredQuestions, buildFilterLabel());
                  }}
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Drill Filtered ({filteredQuestions.length})</span>
                </button>
              )}

              {onLaunchModelTest && activeTab !== 'trash' && filteredQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (!compact) {
                      setMobileSidebarOpen(false);
                      setDesktopFilterModalOpen(false);
                    }
                    onLaunchModelTest(filteredQuestions, buildFilterLabel());
                  }}
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                  <span>Test Filtered</span>
                </button>
              )}

              {!compact && bankScope === 'other' && activeTab !== 'trash' && (
                <button
                  type="button"
                  onClick={() => {
                    setDirectoryOpen((prev) => !prev);
                    setMobileSidebarOpen(false);
                    setDesktopFilterModalOpen(false);
                  }}
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                  <span>
                    {directoryOpen
                      ? 'Hide Papers Directory'
                      : `Browse Papers (${LEARNING_SCHOOL_META.stats.totalPapers})`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (!compact) {
                    setMobileSidebarOpen(false);
                    setDesktopFilterModalOpen(false);
                  }
                  openCreateForm();
                }}
                className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                <span>Add Question</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                <span>Export JSON</span>
              </button>

              {!compact && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={syncBusy}
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                    <span>Import JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPasteOpen((p) => !p);
                      setMobileSidebarOpen(false);
                      setDesktopFilterModalOpen(false);
                    }}
                    className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                    <span>Paste MCQs</span>
                  </button>

                  {(bankScope === 'bcs' || bankScope === 'all') && (
                    <button
                      type="button"
                      disabled={syncBusy}
                      onClick={handleSyncOfficialBank}
                      className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-[var(--ink-muted)] ${syncBusy ? 'animate-spin' : ''}`} />
                      <span>Sync Core DB</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMobileSidebarOpen(false);
                      setDesktopFilterModalOpen(false);
                      window.print();
                    }}
                    className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                    <span>Print Sheet</span>
                  </button>
                </>
              )}

              {compact && onNavigate && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('question-bank')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>BCS Question Bank</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('psc-question-bank')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-900 dark:text-teal-300 bg-teal-50 hover:bg-teal-100 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/35 dark:hover:bg-teal-500/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>PSC Bank ({pscNonCadreCount.toLocaleString()})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('other-question-bank')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-violet-900 dark:text-violet-300 bg-violet-50 hover:bg-violet-100 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-500/35 dark:hover:bg-violet-500/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Other Bank ({otherExamsCount.toLocaleString()})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('live-mcq-bank')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-900 dark:text-rose-300 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 dark:hover:bg-rose-500/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Live MCQ ({liveMcqCount.toLocaleString()})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-[var(--bg-surface-soft)] space-y-3">
            <div className="flex flex-col md:flex-row gap-2.5 sm:gap-3 min-w-0">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      const next = e.target.value;
                      setSearchQuery(next);
                      setPage(0);
                      emitBankUrlSync({ query: next }, { replace: true });
                    }}
                    placeholder={
                      bankScope === 'psc'
                        ? 'Search PSC Non-Cadre MCQs (ATEO, Nurse, SAE, Officer)...'
                        : bankScope === 'other'
                          ? 'Search Bank, Primary (DPE), NTRCA, BJS, Bar Council & GK MCQs...'
                          : bankScope === 'live-mcq'
                            ? 'Search Live MCQ sets, topical GK & explanations...'
                            : bankScope === 'bcs'
                              ? 'Search 10th–51st BCS MCQs...'
                              : 'Search BCS, PSC, Other Exams & Live MCQ...'
                    }
                    aria-label="Search question bank"
                    className="w-full min-h-[42px] md:min-h-[38px] md:h-[38px] pl-9 pr-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                  />
                </div>

                {compact && (
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen((prev) => !prev)}
                    aria-label="Toggle bank filters"
                    className={`md:hidden inline-flex items-center gap-1.5 h-[42px] px-3 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                      mobileFiltersOpen || activeFilterCount > 0
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
                        : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>Filter</span>
                    {activeFilterCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-[var(--accent-primary)] text-[var(--accent-on-primary)] text-[11px] font-mono-tabular font-bold">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                )}
              </div>

              <div
                className={`${
                  !compact
                    ? 'grid grid-cols-1 md:flex'
                    : mobileFiltersOpen
                      ? 'grid grid-cols-1 sm:grid-cols-2'
                      : 'hidden md:flex'
                } gap-2.5 sm:gap-3 min-w-0`}
              >
                <select
                  value={subjectFilter}
                  onChange={(e) => {
                    const next = e.target.value as SubjectId | 'all';
                    setSubjectFilter(next);
                    setPage(0);
                    emitBankUrlSync({ subject: next });
                  }}
                  aria-label="Filter question bank by subject"
                  className="w-full md:w-auto max-w-full min-w-0 min-h-[42px] md:min-h-[38px] md:h-[38px] px-3 py-1.5 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                >
                  <option value="all">All 10 Subjects</option>
                  {BCS_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameBn} ({s.marks})
                    </option>
                  ))}
                </select>

                <select
                  value={specificBatch}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSpecificBatch(next);
                    if (next !== 'all') {
                      setSeriesFilter('all');
                    }
                    setPage(0);
                    emitBankUrlSync({ batch: next });
                  }}
                  aria-label="Filter question bank by exam batch"
                  className="w-full md:w-auto max-w-full min-w-0 min-h-[42px] md:min-h-[38px] md:h-[38px] px-3 py-1.5 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                >
                  <option value="all">
                    {bankScope === 'psc' || activeTab === 'psc-non-cadre'
                      ? `All PSC Recruitment Papers (${pscNonCadreCount.toLocaleString()})`
                      : bankScope === 'other' || activeTab === 'other-exams'
                        ? `All Non-BCS/Non-PSC Papers & Topics (${otherExamsCount.toLocaleString()})`
                        : bankScope === 'live-mcq' || activeTab === 'live-mcq'
                          ? `All Live MCQ Sets (${liveMcqCount.toLocaleString()})`
                          : bankScope === 'bcs'
                            ? `All BCS Cycles (${scopedQuestions.length.toLocaleString()})`
                            : `All Exam Papers (${scopedQuestions.length.toLocaleString()})`}
                  </option>
                  {groupedSeries.map((grp) => (
                    <optgroup key={grp.id} label={`${grp.label} (${grp.batches.length})`}>
                      {grp.batches.map((item) => (
                        <option key={item.batch} value={item.batch}>
                          {item.batch} ({item.count})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>

                <select
                  value={sortOrder}
                  onChange={(e) => {
                    setSortOrder(e.target.value as QuestionSortOrder);
                    setPage(0);
                  }}
                  aria-label="Sort questions"
                  className="w-full md:w-auto max-w-full min-w-0 min-h-[42px] md:min-h-[38px] md:h-[38px] px-3 py-1.5 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                >
                  <option value="default">Sort: Default Order</option>
                  <option value="newest">Sort: Newest Exam / Year</option>
                  <option value="subject">Sort: 10 BCS Subjects</option>
                  <option value="unread-first">Sort: Unread First</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3 min-w-0">
              <div
                className={`${
                  !compact
                    ? 'bcs-slide-bar md:flex-wrap'
                    : mobileFiltersOpen
                      ? 'bcs-slide-bar md:flex-wrap'
                      : 'hidden md:flex md:flex-wrap'
                } gap-1 p-1 w-full lg:w-auto bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg`}
              >
                {bankTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSpecificBatch('all');
                      setSeriesFilter('all');
                      setExplorerSeriesId(null);
                      setPage(0);
                      emitBankUrlSync({ tab: tab.id, batch: 'all' });
                    }}
                    className={`min-h-[38px] md:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                        : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent'
                    }`}
                  >
                    {tab.id === 'trash' && <Trash2 className="w-3 h-3" aria-hidden="true" />}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 w-full lg:w-auto min-w-0 shrink-0">
                {activeTab !== 'trash' && (
                  <div
                    role="group"
                    aria-label="Filter questions by read status"
                    className="bcs-slide-bar w-full sm:w-auto gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setReadFilter('all');
                        setPage(0);
                        emitBankUrlSync({ readFilter: 'all' });
                      }}
                      className={`min-h-[36px] md:min-h-0 px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        readFilter === 'all'
                          ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                          : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent'
                      }`}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReadFilter('unread');
                        setPage(0);
                        emitBankUrlSync({ readFilter: 'unread' });
                      }}
                      className={`min-h-[36px] md:min-h-0 px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap font-mono-tabular cursor-pointer ${
                        readFilter === 'unread'
                          ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                          : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent'
                      }`}
                    >
                      Unread ({unreadCount.toLocaleString()})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReadFilter('read');
                        setPage(0);
                        emitBankUrlSync({ readFilter: 'read' });
                      }}
                      className={`min-h-[36px] md:min-h-0 px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap font-mono-tabular cursor-pointer ${
                        readFilter === 'read'
                          ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                          : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent'
                      }`}
                    >
                      Read ({readCount.toLocaleString()})
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs font-mono-tabular text-[var(--ink-muted)] whitespace-nowrap">
                  <span>{filteredQuestions.length} matching questions</span>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomPoolFilter(null);
                        resetBankFilters();
                      }}
                      className="md:hidden text-[var(--accent-ink)] font-semibold underline cursor-pointer"
                    >
                      Clear ({activeFilterCount})
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {!compact && (
          <div className="px-4 py-3 sm:px-6 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2">
            {mobileFilterBadgeCount > 0 && (
              <button
                type="button"
                onClick={resetBankFilters}
                className="min-h-[42px] sm:min-h-[38px] px-4 py-2 text-xs font-semibold text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-xl transition-colors cursor-pointer"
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
              className="w-full sm:w-auto min-h-[44px] sm:min-h-[38px] px-5 py-2.5 sm:py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-xl transition-colors cursor-pointer"
            >
              Show {filteredQuestions.length.toLocaleString()} Questions
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Question Form moved to centered Modal Dialog at bottom so it always opens in-viewport */}

      {/* Bulk Text / Web-Copy Importer */}
      {pasteOpen && (
        <form
          onSubmit={handleBulkTextImport}
          className="no-print px-6 py-5 bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-[var(--ink-primary)]">
                Bulk Paste MCQs from Web or Notes
              </h4>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                Separate each question block with a blank line (Question, 4 options ক–ঘ or A–D, and Answer: ক or Ans: A).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPasteOpen(false)}
              className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">Target Subject</span>
              <select
                value={pasteSubject}
                onChange={(e) => setPasteSubject(e.target.value as SubjectId)}
                className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
              >
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.nameEn})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">Batch Label</span>
              <input
                type="text"
                value={pasteBatch}
                onChange={(e) => setPasteBatch(e.target.value)}
                placeholder="e.g. 51st BCS Prep / Digest"
                className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
              />
            </label>
          </div>

          <textarea
            rows={6}
            required
            value={pasteRaw}
            onChange={(e) => setPasteRaw(e.target.value)}
            placeholder={`১. বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে শিক্ষার কথা বলা হয়েছে?\nক) ১৫ অনুচ্ছেদ\nখ) ১৭ অনুচ্ছেদ\nগ) ১৯ অনুচ্ছেদ\nঘ) ২১ অনুচ্ছেদ\nউত্তর: খ\nব্যাখ্যা: সংবিধানের ১৭ নং অনুচ্ছেদে অবৈতনিক ও বাধ্যতামূলক শিক্ষার কথা বলা হয়েছে।`}
            className="w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 leading-relaxed"
          />

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={syncBusy || !pasteRaw.trim()}
              className="px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
            >
              {syncBusy ? 'Importing...' : 'Parse & Save to Cloud DB'}
            </button>
          </div>
        </form>
      )}

      {(actionMessage || actionError) && (
        <div
          role={actionError ? 'alert' : 'status'}
          className={`px-4 sm:px-6 py-2.5 text-xs border rounded-xl flex items-center justify-between ${
            actionError
              ? 'border-rose-200 dark:border-rose-500/35 bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-100'
              : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          }`}
        >
          <span>{actionError ?? actionMessage}</span>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setActionMessage(null);
            }}
            className="text-xs underline ml-4 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Trash Banner */}
      {activeTab === 'trash' && !focusMode && (
        <div className="no-print px-4 py-3 sm:px-6 bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
            <Trash2 className="w-4 h-4 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
            <span>
              Questions moved to Trash are hidden from your active Question Bank, Practice, and Model Tests. Restore any question or delete it permanently.
            </span>
          </div>
          {scopedTrashedQuestions.length > 0 && (
            <button
              type="button"
              onClick={() =>
                setConfirmDialog({
                  mode: 'empty-trash',
                  count: scopedTrashedQuestions.length,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-white bg-[var(--bg-surface-elevated)] dark:bg-rose-600 border border-rose-200 dark:border-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Empty Trash ({scopedTrashedQuestions.length})</span>
            </button>
          )}
        </div>
      )}

      {/* Controlled Exam Papers, Subjects & Chapters Directory */}
      {!compact && !focusMode && bankScope === 'other' && activeTab !== 'trash' && (
        <LearningSchoolDirectoryPanel
          allQuestions={allQuestions}
          activeBatchFilter={specificBatch}
          activeCustomLabel={customPoolFilter?.label ?? null}
          controlledOpen={directoryOpen}
          onClose={() => setDirectoryOpen(false)}
          onFilterByBatch={(batch) => {
            setCustomPoolFilter(null);
            setActiveTab('all');
            setSpecificBatch(batch);
            setPage(0);
            emitBankUrlSync({ tab: 'all', batch });
          }}
          onFilterByIds={(ids, label) => {
            setActiveTab('all');
            setSpecificBatch('all');
            setSubjectFilter('all');
            setCustomPoolFilter({ label, ids: new Set(ids) });
            setPage(0);
            emitBankUrlSync({ tab: 'all', batch: 'all', subject: 'all' });
          }}
          onClearCustomFilter={() => {
            setCustomPoolFilter(null);
            setPage(0);
          }}
          onOpenBcsBatch={(batch) => {
            if (onNavigate) {
              onNavigate('question-bank', 'all', 'all');
            } else {
              setSearchQuery(batch);
              setPage(0);
            }
          }}
          onLaunchPracticeSet={onLaunchPracticeSet}
          onLaunchModelTest={onLaunchModelTest}
        />
      )}

      {/* Subject Matrix & Hierarchical Exam Series Explorer */}
      {!compact && !focusMode && activeTab !== 'trash' && scopedQuestions.length > 0 && (() => {
        const needle = explorerSearch.trim().toLowerCase();
        const visibleSeries = needle
          ? groupedSeries.filter(
              (grp) =>
                grp.label.toLowerCase().includes(needle) ||
                grp.batches.some((b) => b.batch.toLowerCase().includes(needle))
            )
          : groupedSeries;
        const resolvedSeries =
          visibleSeries.find((g) => g.id === explorerSeriesId) ??
          visibleSeries.find((g) => g.id === seriesFilter) ??
          visibleSeries[0] ??
          null;
        const visiblePapers = resolvedSeries
          ? needle && !resolvedSeries.label.toLowerCase().includes(needle)
            ? resolvedSeries.batches.filter((b) => b.batch.toLowerCase().includes(needle))
            : resolvedSeries.batches
          : [];

        return (
          <div className="no-print rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
            {/* Compact Organizer Header Bar */}
            <div className="px-3.5 py-2 sm:px-5 bg-[var(--bg-surface-soft)]/70 flex flex-wrap items-center justify-between gap-2">
              <div className="bcs-slide-bar gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    setOrganizerTab((prev) => (prev === 'subjects' ? 'none' : 'subjects'))
                  }
                  aria-expanded={organizerTab === 'subjects'}
                  className={`min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11.5px] sm:text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    organizerTab === 'subjects'
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>By 10 Subjects</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOrganizerTab((prev) => (prev === 'series' ? 'none' : 'series'))
                  }
                  aria-expanded={organizerTab === 'series'}
                  className={`min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11.5px] sm:text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    organizerTab === 'series'
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <FolderTree className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Exam Series &amp; Papers ({groupedSeries.length})
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2 shrink-0 ml-auto">
                <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]">
                  <ArrowDownUp className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
                  <select
                    value={sortOrder}
                    onChange={(e) => {
                      setSortOrder(e.target.value as QuestionSortOrder);
                      setPage(0);
                    }}
                    aria-label="Sort filtered questions"
                    className="bg-transparent text-[11.5px] sm:text-xs font-medium text-[var(--ink-primary)] focus:outline-none cursor-pointer"
                  >
                    <option value="default">Default Order</option>
                    <option value="newest">Newest Year</option>
                    <option value="subject">Subject (10 BCS)</option>
                    <option value="unread-first">Unread First</option>
                  </select>
                </div>

                {organizerTab !== 'none' && (
                  <button
                    type="button"
                    onClick={() => setOrganizerTab('none')}
                    className="text-[11.5px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] px-2 py-1 cursor-pointer"
                  >
                    Hide
                  </button>
                )}
              </div>
            </div>

            {/* 10 BCS Subject Matrix */}
            {organizerTab === 'subjects' && (
              <div className="p-3 sm:px-5 sm:py-3.5 border-t border-[var(--border-hairline)]">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {subjectBreakdown.map(({ subject, total, read }) => {
                    const isActive = subjectFilter === subject.id;
                    const pct = total > 0 ? Math.min(100, Math.round((read / total) * 100)) : 0;
                    return (
                      <button
                        key={subject.id}
                        type="button"
                        onClick={() => {
                          const next = isActive ? 'all' : subject.id;
                          setSubjectFilter(next);
                          setPage(0);
                          emitBankUrlSync({ subject: next });
                        }}
                        className={`relative overflow-hidden text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
                            : total === 0
                              ? 'bg-[var(--bg-surface-soft)]/50 border-[var(--border-hairline)] text-[var(--ink-muted)] opacity-60'
                              : 'bg-[var(--bg-surface-soft)]/70 border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)]'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-1.5 min-w-0">
                          <span className="text-[11.5px] sm:text-xs font-semibold truncate">
                            {subject.nameBn}
                          </span>
                          <span className="text-[11px] font-mono-tabular font-semibold shrink-0 opacity-85">
                            {total.toLocaleString()}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[10.5px] font-mono-tabular text-[var(--ink-muted)] truncate">
                          {read > 0 ? `${read.toLocaleString()} read` : `${subject.marks} marks`}
                        </div>
                        {pct > 0 && (
                          <div
                            className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent-primary)]/75"
                            style={{ width: `${pct}%` }}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Hierarchical 2-Pane Exam Series & Chronological Papers Browser */}
            {organizerTab === 'series' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 border-t border-[var(--border-hairline)]">
                {/* Left Pane: Series Authorities */}
                <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]/45 flex flex-col">
                  <div className="p-2.5 border-b border-[var(--border-hairline)]">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        type="search"
                        value={explorerSearch}
                        onChange={(e) => setExplorerSearch(e.target.value)}
                        placeholder={`Search ${uniqueBatches.length.toLocaleString()} exam papers or series…`}
                        aria-label="Search exam series and papers"
                        className="w-full h-8 pl-8 pr-7 text-xs bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                      />
                      {explorerSearch && (
                        <button
                          type="button"
                          onClick={() => setExplorerSearch('')}
                          aria-label="Clear paper search"
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="max-h-[250px] lg:max-h-[300px] overflow-y-auto scrollbar-subtle p-2 space-y-1">
                    {visibleSeries.length === 0 ? (
                      <div className="py-6 text-center text-xs text-[var(--ink-muted)]">
                        No matching series or exam papers found.
                      </div>
                    ) : (
                      visibleSeries.map((grp) => {
                        const isSelected = resolvedSeries?.id === grp.id;
                        const isFilteringSeries = seriesFilter === grp.id;
                        return (
                          <button
                            key={grp.id}
                            type="button"
                            onClick={() => setExplorerSeriesId(grp.id)}
                            className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
                                : 'bg-transparent border-transparent hover:bg-[var(--bg-surface-elevated)] hover:border-[var(--border-hairline)] text-[var(--ink-primary)]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 min-w-0">
                              <span className="text-xs font-semibold truncate">{grp.label}</span>
                              <span className="text-[11px] font-mono-tabular font-semibold shrink-0 opacity-85">
                                {grp.totalQuestions.toLocaleString()}
                              </span>
                            </div>
                            <div className="mt-0.5 flex items-center justify-between gap-2 text-[10.5px] font-mono-tabular text-[var(--ink-muted)]">
                              <span>
                                {grp.batches.length} {grp.batches.length === 1 ? 'paper' : 'papers'}
                                {grp.totalRead > 0 ? ` · ${grp.totalRead.toLocaleString()} read` : ''}
                              </span>
                              {isFilteringSeries && (
                                <span className="font-sans font-semibold text-[var(--accent-ink)]">
                                  Active Filter
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Right Pane: Chronologically Sorted Exam Papers inside Selected Series */}
                <div className="lg:col-span-7 flex flex-col">
                  {resolvedSeries ? (
                    <>
                      <div className="px-3.5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)] truncate">
                            <Layers className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                            <span className="truncate">{resolvedSeries.label}</span>
                          </div>
                          <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                            {visiblePapers.length} papers · {resolvedSeries.totalQuestions.toLocaleString()} MCQs
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const next = seriesFilter === resolvedSeries.id ? 'all' : resolvedSeries.id;
                              setSeriesFilter(next);
                              setSpecificBatch('all');
                              setPage(0);
                              emitBankUrlSync({ batch: 'all' });
                            }}
                            className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              seriesFilter === resolvedSeries.id
                                ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                                : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--accent-ink)] hover:border-[var(--accent-border)]'
                            }`}
                          >
                            {seriesFilter === resolvedSeries.id
                              ? 'Showing Series'
                              : 'Filter Whole Series'}
                          </button>
                        </div>
                      </div>

                      <div className="max-h-[250px] lg:max-h-[300px] overflow-y-auto scrollbar-subtle divide-y divide-[var(--border-hairline)]">
                        {visiblePapers.map((item) => {
                          const isPaperActive = specificBatch === item.batch;
                          const readBadge =
                            item.readCount > 0
                              ? `${item.readCount}/${item.count} read`
                              : `${item.count.toLocaleString()} MCQs`;
                          return (
                            <div
                              key={item.batch}
                              className={`px-3.5 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 transition-colors ${
                                isPaperActive
                                  ? 'bg-[var(--accent-soft)]/55'
                                  : 'hover:bg-[var(--bg-surface-soft)]/70'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-medium text-[var(--ink-primary)] truncate">
                                  {item.batch}
                                </div>
                                <div className="text-[10.5px] font-mono-tabular text-[var(--ink-muted)]">
                                  {readBadge}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = isPaperActive ? 'all' : item.batch;
                                    setSpecificBatch(next);
                                    setSeriesFilter('all');
                                    setCustomPoolFilter(null);
                                    setPage(0);
                                    emitBankUrlSync({ batch: next });
                                  }}
                                  className={`px-2 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
                                    isPaperActive
                                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                                  }`}
                                >
                                  {isPaperActive ? 'Active' : 'Filter'}
                                </button>

                                {onLaunchPracticeSet && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const pool = scopedQuestions.filter(
                                        (q) => q.bcsBatch === item.batch
                                      );
                                      if (pool.length > 0) {
                                        onLaunchPracticeSet(pool, item.batch);
                                      }
                                    }}
                                    className="px-2 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[11px] font-medium text-[var(--accent-ink)] hover:border-[var(--accent-border)] cursor-pointer"
                                  >
                                    Practice
                                  </button>
                                )}

                                {onLaunchModelTest && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const pool = scopedQuestions.filter(
                                        (q) => q.bcsBatch === item.batch
                                      );
                                      if (pool.length > 0) {
                                        onLaunchModelTest(pool, item.batch);
                                      }
                                    }}
                                    className="px-2 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                                  >
                                    Test
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
                      Select an exam series from the left to browse papers.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Active Paper / Series / Collection Context Bar */}
      {!compact && !focusMode && (specificBatch !== 'all' || seriesFilter !== 'all' || customPoolFilter) && activeTab !== 'trash' && (
        <div className="no-print px-4 py-2.5 sm:px-6 bg-[var(--accent-soft)]/70 border border-[var(--accent-border)] rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="min-w-0 font-medium text-[var(--ink-primary)] truncate">
            <span className="opacity-75">
              {customPoolFilter
                ? 'Collection: '
                : specificBatch !== 'all'
                  ? 'Paper: '
                  : 'Series: '}
            </span>
            <span className="font-semibold">
              {customPoolFilter
                ? customPoolFilter.label
                : specificBatch !== 'all'
                  ? specificBatch
                  : activeSeriesEntry?.label ?? seriesFilter}
            </span>{' '}
            <span className="font-mono-tabular opacity-80">
              ({filteredQuestions.length.toLocaleString()} MCQs)
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onLaunchPracticeSet && filteredQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => onLaunchPracticeSet(filteredQuestions, buildFilterLabel())}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] font-semibold cursor-pointer"
              >
                <Play className="w-3 h-3" aria-hidden="true" />
                <span>Practice</span>
              </button>
            )}
            {onLaunchModelTest && filteredQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => onLaunchModelTest(filteredQuestions, buildFilterLabel())}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold cursor-pointer"
              >
                <Timer className="w-3 h-3" aria-hidden="true" />
                <span>Model Test</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setCustomPoolFilter(null);
                setSpecificBatch('all');
                setSeriesFilter('all');
                setPage(0);
                emitBankUrlSync({ batch: 'all' });
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium cursor-pointer"
            >
              <X className="w-3 h-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      )}

      {/* Subtle Streaming Archive Progress & Error Retry Strip */}
      {!compact && !focusMode && isLoadingArchives && scopedQuestions.length > 0 && (
        <div className="no-print px-4 py-2 sm:px-6 bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-2 font-mono-tabular">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
            <span>
              Loading remaining archive parts
              {archiveProgress ? ` (${archiveProgress.loaded}/${archiveProgress.total})` : ''} ·{' '}
              {scopedQuestions.length.toLocaleString()} loaded
            </span>
          </span>
        </div>
      )}

      {!compact && !focusMode && archiveError && (
        <div className="no-print px-4 py-2.5 sm:px-6 bg-amber-50/90 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/35 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 dark:text-amber-100">
          <span>{archiveError}</span>
          {onRetryArchives && (
            <button
              type="button"
              onClick={onRetryArchives}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold bg-[var(--bg-surface-elevated)] border border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-300 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      {/* Question List */}
      {pageItems.length === 0 ? (
        isLoadingArchives && activeTab !== 'trash' && scopedQuestions.length === 0 ? (
          <div className="space-y-3 sm:space-y-3.5" aria-busy="true" aria-label="Loading questions">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="px-3.5 py-5 sm:px-6 sm:py-6 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
              >
                <div className="flex items-center gap-2">
                  <div className="h-3.5 w-8 rounded bg-[var(--bg-surface-soft)]" />
                  <div className="h-3.5 w-44 rounded bg-[var(--bg-surface-soft)]" />
                  <div className="h-3.5 w-24 rounded bg-[var(--bg-surface-soft)]" />
                </div>
                <div className="space-y-2 reading-measure">
                  <div className="h-5 w-11/12 rounded bg-[var(--bg-surface-soft)]" />
                  <div className="h-5 w-2/3 rounded bg-[var(--bg-surface-soft)]" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="h-[54px] rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]" />
                  <div className="h-[54px] rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]" />
                  <div className="h-[54px] rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]" />
                  <div className="h-[54px] rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
        <div className="p-10 text-center space-y-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl">
          <p className="text-sm font-medium text-[var(--ink-primary)]">
            {activeTab === 'trash'
              ? 'Trash is empty'
              : 'No questions match your current filters'}
          </p>
          <p className="text-xs text-[var(--ink-muted)]">
            {activeTab === 'trash'
              ? 'Deleted questions appear here so you can restore them anytime.'
              : isLoadingArchives
                ? 'Remaining exam archive parts are still loading. You can wait a moment or reset your filters.'
                : 'Try clearing the search query, read filter, or switching back to All Bank.'}
          </p>
          {activeTab !== 'trash' ? (
            <button
              type="button"
              onClick={() => {
                setCustomPoolFilter(null);
                resetBankFilters();
              }}
              className="mt-2 px-3.5 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setActiveTab('all');
                setPage(0);
                emitBankUrlSync({ tab: 'all' });
              }}
              className="mt-2 px-3.5 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors cursor-pointer"
            >
              Back to Question Bank
            </button>
          )}
        </div>
        )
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
                  className="min-h-[36px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage >= totalPages - 1}
                  aria-label="Next question page"
                  className="min-h-[36px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {pageItems.map((q, idx) => {
            const globalNumber = safePage * pageSize + idx + 1;
            const subject = SUBJECT_MAP[q.subjectId];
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

            return (
              <article
                key={q.id}
                ref={idx === 0 ? firstQuestionRef : undefined}
                className={`group/mcq px-3.5 py-5 sm:px-6 sm:py-6 flex flex-col gap-3.5 sm:gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-colors ${
                  idx === 0 ? 'scroll-mt-3 sm:scroll-mt-4' : ''
                }`}
              >
                {/* Unboxed Metadata Line */}
                <div className="text-xs text-[var(--ink-muted)] flex flex-wrap items-center gap-y-1 min-w-0 w-full">
                  <span className="font-mono-tabular font-semibold text-[var(--ink-secondary)]">
                    #{String(globalNumber).padStart(2, '0')}
                  </span>
                  {q.bcsBatch && (
                    <>
                      <span className="mx-2 opacity-60" aria-hidden="true">·</span>
                      <button
                        type="button"
                        title={`Filter by ${q.bcsBatch}`}
                        onClick={() => {
                          const next = specificBatch === q.bcsBatch ? 'all' : q.bcsBatch;
                          setSpecificBatch(next);
                          setSeriesFilter('all');
                          setCustomPoolFilter(null);
                          setPage(0);
                          emitBankUrlSync({ batch: next });
                        }}
                        className="font-semibold text-[var(--ink-secondary)] hover:text-[var(--accent-ink)] hover:underline max-w-[230px] sm:max-w-[380px] truncate text-left cursor-pointer"
                      >
                        {q.bcsBatch}
                      </button>
                    </>
                  )}
                  <span className="mx-2 opacity-60" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = subjectFilter === q.subjectId ? 'all' : q.subjectId;
                      setSubjectFilter(next);
                      setPage(0);
                      emitBankUrlSync({ subject: next });
                    }}
                    className="hover:text-[var(--accent-ink)] hover:underline cursor-pointer"
                  >
                    {subject?.nameBn ?? q.subjectId}
                  </button>
                  <span className="mx-2 opacity-60" aria-hidden="true">·</span>
                  <RichTextWithLinks text={q.source} kind="source" />
                  {q.updatedNote && (
                    <>
                      <span className="mx-2 opacity-60" aria-hidden="true">·</span>
                      <span className="font-semibold text-[var(--accent-ink)]">Updated Answer</span>
                    </>
                  )}
                  {isRead && activeTab !== 'trash' && (
                    <>
                      <span className="mx-2 opacity-60" aria-hidden="true">·</span>
                      <span className="font-semibold text-[var(--accent-ink)]">Read</span>
                    </>
                  )}
                </div>

                {/* Question Prompt */}
                <h4 className="reading-question reading-measure font-semibold text-[var(--ink-primary)] break-words">
                  <ShonarBanglaText text={q.question} />
                </h4>

                {/* 4 Options Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3 w-full">
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = q.correctIndex === optIdx;
                    const isPicked = picked === optIdx;

                    let optClass =
                      'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]/45';
                    let badgeClass =
                      'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] group-hover/opt:border-[var(--accent-border)] group-hover/opt:bg-[var(--accent-soft)] group-hover/opt:text-[var(--accent-ink)]';
                    if (isAnswerRevealed) {
                      if (isCorrect) {
                        optClass =
                          'bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--ink-primary)] font-medium';
                        badgeClass =
                          'bg-[var(--success-solid)] border-[var(--success-solid)] text-white dark:text-[var(--accent-on-primary)]';
                      } else if (isPicked && !isCorrect) {
                        optClass =
                          'bg-[var(--danger-bg)] border-[var(--danger-border)] text-[var(--ink-primary)] font-medium';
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
                        onClick={() => handleSelectOption(q, optIdx)}
                        className={`group/opt h-full min-h-[52px] px-3.5 py-2.5 sm:px-4 sm:py-3 text-left border rounded-xl transition-all active:scale-[0.99] flex items-center justify-between gap-3 cursor-pointer ${optClass}`}
                      >
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                          <span
                            className={`font-baloo-da w-7 h-7 rounded-lg border text-[14px] font-semibold inline-flex items-center justify-center shrink-0 transition-colors ${badgeClass}`}
                          >
                            {BANGLA_OPTION_LABELS[optIdx]}
                          </span>
                          <span className="reading-option min-w-0 break-words">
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

                {/* Calm Quiet Action Controls Row (Below MCQ, uniformly aligned) */}
                <div className="no-print bcs-slide-bar sm:flex-wrap sm:items-center sm:justify-start gap-1.5 sm:gap-2 w-full pt-3 border-t border-[var(--border-hairline)]/80">
                  {activeTab === 'trash' ? (
                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        type="button"
                        onClick={() => void handleRestoreQuestion(q)}
                        className="min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Restore</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDialog({ mode: 'purge', question: q })}
                        className="min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-200 bg-[var(--bg-surface-elevated)] dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/40 hover:bg-rose-50 dark:hover:bg-rose-500/25 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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
                        className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                          isRead ? MCQ_ACTION_THEME.activeEmerald : MCQ_ACTION_THEME.neutral
                        }`}
                      >
                        {isRead ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <BookOpenCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
                        className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-semibold border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                          isExplanationOpen ? MCQ_ACTION_THEME.activeEmerald : MCQ_ACTION_THEME.neutral
                        }`}
                      >
                        {isExplanationOpen ? 'Hide' : picked !== undefined ? 'Explanation' : 'Answer'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBookmark(q)}
                        aria-pressed={Boolean(progress?.bookmarked)}
                        aria-label={progress?.bookmarked ? 'Remove bookmark' : 'Bookmark question'}
                        className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                          progress?.bookmarked
                            ? MCQ_ACTION_THEME.activeAmber
                            : MCQ_ACTION_THEME.neutral
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{progress?.bookmarked ? 'Saved' : 'Save'}</span>
                      </button>

                      <span
                        aria-hidden="true"
                        className="hidden sm:inline-block w-px h-4 bg-[var(--border-hairline)] mx-0.5 shrink-0"
                      />

                      <button
                        type="button"
                        onClick={() => void handleCheckLatest(q, 'verify')}
                        disabled={Boolean(verifyLoading[q.id])}
                        title="Verify latest accuracy against web sources"
                        className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.verify}`}
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{verifyLoading[q.id] === 'verify' ? 'যাচাই...' : 'Verify'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCheckLatest(q, 'short_note')}
                        disabled={Boolean(verifyLoading[q.id])}
                        title="Generate job-exam short note and related topics"
                        className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-medium border disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.emeraldHover}`}
                      >
                        <BookOpen className="w-3.5 h-3.5 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
                        <span>
                          {verifyLoading[q.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleSaveToNotes(q)}
                        disabled={savingNoteId === q.id}
                        aria-label="Save question to Revision Notes"
                        className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                          savedNoteIds[q.id]
                            ? MCQ_ACTION_THEME.activeEmerald
                            : MCQ_ACTION_THEME.emeraldHover
                        }`}
                      >
                        {savedNoteIds[q.id] ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <FilePlus2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
                        onClick={() => openEditForm(q)}
                        aria-label="Edit question in database"
                        className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.neutral}`}
                      >
                        <Edit3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDialog({ mode: 'trash', question: q })}
                        aria-label="Delete question and move to Trash"
                        title="Move to Trash"
                        className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${MCQ_ACTION_THEME.dangerHover}`}
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </>
                  )}
                </div>

                {/* Explanation & Updated Note + Freshness */}
                <div className="space-y-3.5 sm:space-y-4 empty:hidden w-full">
                  {isExplanationOpen && (
                    <div className="p-4 sm:p-5 bg-[var(--accent-soft)]/55 border border-[var(--accent-border)]/70 rounded-xl space-y-2.5 reading-explanation text-[var(--ink-secondary)]">
                      <div>
                        <span className="font-semibold text-[var(--accent-ink)]">Explanation: </span>
                        <span className="whitespace-pre-line">
                          {q.explanation ? (
                            <RichTextWithLinks text={q.explanation} kind="link" />
                          ) : (
                            'No explanation provided.'
                          )}
                        </span>
                      </div>
                      {q.updatedNote && (
                        <div className="pt-2.5 border-t border-[var(--accent-border)]/60 text-xs sm:text-[14px]">
                          <span className="font-semibold text-[var(--accent-ink)]">Updated Answer Note: </span>
                          <RichTextWithLinks text={q.updatedNote} kind="link" className="whitespace-pre-line" />
                        </div>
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
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {filteredQuestions.length > pageSize && (
        <div className="no-print px-3.5 py-3.5 sm:px-6 sm:py-4 bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl flex flex-wrap items-center justify-between gap-3 sm:gap-4">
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
              className="min-h-[42px] sm:min-h-[34px] inline-flex items-center gap-1 px-4 py-2 sm:px-3 sm:py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface)] disabled:opacity-40 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Prev</span>
            </button>

            {totalPages > 2 ? (
              <select
                value={safePage}
                onChange={(e) => goToPage(Number(e.target.value))}
                aria-label="Jump to question page"
                className="min-h-[42px] sm:min-h-[34px] px-2.5 py-1 text-xs font-mono-tabular bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] text-[var(--ink-primary)] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 cursor-pointer"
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
              className="min-h-[42px] sm:min-h-[34px] inline-flex items-center gap-1 px-4 py-2 sm:px-3 sm:py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface)] disabled:opacity-40 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Delete / Purge / Empty Trash Alert Confirmation Modal */}
      {confirmDialog && (
        <div
          className="no-print fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/55 dark:bg-black/75 backdrop-blur-[2px]"
          onClick={() => {
            if (!confirmBusy) setConfirmDialog(null);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="bank-confirm-title"
            aria-describedby="bank-confirm-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 sm:p-6 shadow-[var(--shadow-elevated)] space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                </span>
                <h4
                  id="bank-confirm-title"
                  className="font-display text-base font-bold text-[var(--ink-primary)]"
                >
                  {confirmDialog.mode === 'trash'
                    ? 'Move Question to Trash?'
                    : confirmDialog.mode === 'purge'
                      ? 'Permanently Delete Question?'
                      : `Empty Trash (${confirmDialog.count})?`}
                </h4>
              </div>
              <button
                type="button"
                disabled={confirmBusy}
                aria-label="Close confirmation dialog"
                onClick={() => setConfirmDialog(null)}
                className="w-8 h-8 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p
              id="bank-confirm-desc"
              className="text-sm text-[var(--ink-secondary)] leading-relaxed"
            >
              {confirmDialog.mode === 'trash'
                ? 'This question will be moved to Trash and hidden from your Question Bank, Practice, and Model Tests. You can restore it anytime from the Trash tab.'
                : confirmDialog.mode === 'purge'
                  ? 'This will permanently remove the question from Trash. This action cannot be undone.'
                  : `This will permanently delete all ${confirmDialog.count} question(s) in Trash. This action cannot be undone.`}
            </p>

            {confirmDialog.mode !== 'empty-trash' && (
              <div className="p-3 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] space-y-1">
                {confirmDialog.question.bcsBatch && (
                  <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                    {confirmDialog.question.bcsBatch} · {SUBJECT_MAP[confirmDialog.question.subjectId]?.nameBn}
                  </div>
                )}
                <p className="text-xs font-medium text-[var(--ink-primary)] line-clamp-3 leading-relaxed">
                  <ShonarBanglaText text={confirmDialog.question.question} />
                </p>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmDialog(null)}
                className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => void handleConfirmDialogAction()}
                className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 dark:text-white rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                {confirmBusy
                  ? 'Processing...'
                  : confirmDialog.mode === 'trash'
                    ? 'Move to Trash'
                    : confirmDialog.mode === 'purge'
                      ? 'Delete Forever'
                      : 'Empty Trash'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Centered Add / Edit Question Modal Dialog */}
      {editorOpen && (
        <div
          className="no-print fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/55 dark:bg-black/75 backdrop-blur-[2px]"
          onClick={() => {
            if (!savingForm) setEditorOpen(false);
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="bank-editor-title"
            onSubmit={handleSaveQuestion}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90dvh] overflow-y-auto bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-4 sm:p-6 shadow-[var(--shadow-elevated)] space-y-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
              <h4
                id="bank-editor-title"
                className="font-display text-base font-bold text-[var(--ink-primary)]"
              >
                {editingQuestion
                  ? `Edit Question (${editingQuestion.bcsBatch ?? 'Archive'})`
                  : 'Add New Question to Bank'}
              </h4>
              <button
                type="button"
                disabled={savingForm}
                aria-label="Close editor"
                onClick={() => setEditorOpen(false)}
                className="w-8 h-8 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {actionError && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-xl text-xs font-medium bg-rose-50 text-rose-900 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-100 dark:border-rose-500/35"
              >
                {actionError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">Subject</span>
                <select
                  value={fSubject}
                  onChange={(e) => setFSubject(e.target.value as SubjectId)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                >
                  {BCS_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameBn} ({s.nameEn})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">Batch / Paper Label</span>
                <input
                  type="text"
                  required
                  value={fBatch}
                  onChange={(e) => setFBatch(e.target.value)}
                  placeholder="e.g. 46th BCS / PSC Non-Cadre"
                  className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">Cycle Group</span>
                <select
                  value={fGroup}
                  onChange={(e) => setFGroup(e.target.value as BcsBatchGroup)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                >
                  <option value="45th-50th">45th–51st BCS</option>
                  <option value="35th-44th">35th–44th BCS</option>
                  <option value="10th-34th">10th–34th BCS</option>
                  <option value="psc-non-cadre">PSC Non-BCS (Non-Cadre)</option>
                  <option value="other-exams">Other Exams (Bank, Primary, NTRCA, Judicial &amp; GK)</option>
                  <option value="live-mcq">Live MCQ Bank</option>
                  <option value="custom">Personal Bank</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">Source Reference</span>
                <input
                  type="text"
                  value={fSource}
                  onChange={(e) => setFSource(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-[var(--ink-secondary)]">Question Text</span>
              <textarea
                required
                rows={3}
                value={fQuestion}
                onChange={(e) => setFQuestion(e.target.value)}
                placeholder="Write question prompt in Bangla or English..."
                className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)] leading-relaxed"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Option ক (A)', val: fOpt0, set: setFOpt0 },
                { label: 'Option খ (B)', val: fOpt1, set: setFOpt1 },
                { label: 'Option গ (C)', val: fOpt2, set: setFOpt2 },
                { label: 'Option ঘ (D)', val: fOpt3, set: setFOpt3 },
              ].map((item) => (
                <label key={item.label} className="block">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">{item.label}</span>
                  <input
                    type="text"
                    required
                    value={item.val}
                    onChange={(e) => item.set(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                  />
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">Correct Answer</span>
                <select
                  value={fCorrect}
                  onChange={(e) => setFCorrect(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                >
                  <option value={0}>Option (ক) A</option>
                  <option value={1}>Option (খ) B</option>
                  <option value={2}>Option (গ) C</option>
                  <option value={3}>Option (ঘ) D</option>
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Updated Answer Note (Optional)
                </span>
                <input
                  type="text"
                  value={fUpdatedNote}
                  onChange={(e) => setFUpdatedNote(e.target.value)}
                  placeholder="Updated fact if previous BCS/PSC answer changed..."
                  className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-[var(--ink-secondary)]">Explanation</span>
              <textarea
                rows={3}
                value={fExplanation}
                onChange={(e) => setFExplanation(e.target.value)}
                placeholder="Core rule or historical explanation..."
                className="mt-1 w-full px-3 py-2 text-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)] leading-relaxed"
              />
            </label>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                disabled={savingForm}
                onClick={() => setEditorOpen(false)}
                className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-semibold text-[var(--ink-secondary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingForm}
                className="min-h-[40px] sm:min-h-0 px-5 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                {savingForm ? 'Saving...' : editingQuestion ? 'Save Changes' : 'Save Question'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sticky Floating Bank Controls Dock (appears when top toolbar scrolls out of view) */}
      {portalReady &&
        !compact &&
        !focusMode &&
        isToolbarScrolledOut &&
        createPortal(
          <div className="no-print fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-6 right-3.5 sm:right-6 z-[45] flex flex-col items-end gap-2.5 pointer-events-none">
            {stickyPanelOpen && (
              <div
                role="dialog"
                aria-label={`${bankHeadingTitle} quick controls`}
                className="pointer-events-auto w-[min(92vw,460px)] max-h-[60dvh] overflow-y-auto overscroll-contain scrollbar-subtle rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/98 backdrop-blur-md shadow-[var(--shadow-elevated)] p-4 space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--ink-primary)] truncate">
                      {bankHeadingTitle}
                    </div>
                    <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                      {filteredQuestions.length.toLocaleString()} / {scopedQuestions.length.toLocaleString()} Qs
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStickyPanelOpen(false)}
                    aria-label="Close sticky controls"
                    className="w-8 h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Quick Stream Switcher */}
                {onNavigate && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                      Streams
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'question-bank', label: 'BCS', scope: 'bcs', count: streamCounts?.bcs },
                          { id: 'psc-question-bank', label: 'PSC', scope: 'psc', count: streamCounts?.psc },
                          { id: 'other-question-bank', label: 'Other', scope: 'other', count: streamCounts?.other },
                          { id: 'live-mcq-bank', label: 'Live MCQ', scope: 'live-mcq', count: streamCounts?.liveMcq },
                          { id: 'topic-bank', label: 'Topics', scope: 'topic', count: streamCounts?.topic },
                        ] as const
                      ).map((stream) => {
                        const isActive = bankScope === stream.scope;
                        return (
                          <button
                            key={stream.id}
                            type="button"
                            onClick={() => {
                              setStickyPanelOpen(false);
                              onNavigate(stream.id);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] border transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                                : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            <span>{stream.label}</span>
                            {typeof stream.count === 'number' && stream.count > 0 && (
                              <span className="font-mono-tabular text-[10.5px] opacity-80">
                                {stream.count.toLocaleString()}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Search Input */}
                <div className="relative">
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
                      emitBankUrlSync({ query: next }, { replace: true });
                    }}
                    placeholder={inlineSearchPlaceholder}
                    aria-label={`Search ${bankHeadingTitle}`}
                    className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setPage(0);
                        emitBankUrlSync({ query: '' }, { replace: true });
                      }}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Subject & Paper Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={subjectFilter}
                    onChange={(e) => {
                      const next = e.target.value as SubjectId | 'all';
                      setSubjectFilter(next);
                      setPage(0);
                      emitBankUrlSync({ subject: next });
                    }}
                    aria-label="Filter by subject"
                    className="w-full h-9 px-2.5 text-xs font-medium bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 cursor-pointer"
                  >
                    <option value="all">All Subjects</option>
                    {BCS_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameBn}
                      </option>
                    ))}
                  </select>

                  <select
                    value={specificBatch}
                    onChange={(e) => {
                      const next = e.target.value;
                      setSpecificBatch(next);
                      if (next !== 'all') {
                        setSeriesFilter('all');
                      }
                      setPage(0);
                      emitBankUrlSync({ batch: next });
                    }}
                    aria-label="Filter by exam cycle or paper"
                    className="w-full h-9 px-2.5 text-xs font-medium bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-primary)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 cursor-pointer"
                  >
                    <option value="all">{inlineBatchAllLabel}</option>
                    {groupedSeries.map((grp) => (
                      <optgroup key={grp.id} label={`${grp.label} (${grp.batches.length})`}>
                        {grp.batches.map((item) => (
                          <option key={item.batch} value={item.batch}>
                            {item.batch} ({item.count})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                {/* Track Tabs */}
                <div className="flex flex-wrap gap-1.5">
                  {bankTabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id);
                          setSpecificBatch('all');
                          setSeriesFilter('all');
                          setExplorerSeriesId(null);
                          setPage(0);
                          emitBankUrlSync({ tab: tab.id, batch: 'all' });
                        }}
                        className={`px-2.5 py-1 text-[11.5px] rounded-lg border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                            : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Read Filter & Show Answers */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
                  {activeTab !== 'trash' && (
                    <div
                      role="group"
                      aria-label="Filter questions by read status"
                      className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] p-0.5 text-[11px]"
                    >
                      {(['all', 'unread', 'read'] as const).map((status) => {
                        const active = readFilter === status;
                        const label =
                          status === 'all'
                            ? 'All'
                            : status === 'unread'
                              ? `Unread (${unreadCount.toLocaleString()})`
                              : `Read (${readCount.toLocaleString()})`;
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => {
                              setReadFilter(status);
                              setPage(0);
                              emitBankUrlSync({ readFilter: status });
                            }}
                            className={`px-2 py-1 rounded-md font-mono-tabular transition-colors cursor-pointer ${
                              active
                                ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] font-semibold'
                                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleToggleShowAllAnswers}
                    aria-pressed={showAllAnswers}
                    className={`h-8 inline-flex items-center gap-1.5 px-2.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      showAllAnswers
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                        : 'bg-[var(--bg-surface-elevated)] border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {showAllAnswers ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Quiz Mode</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                        <span>Show Answers</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStickyPanelOpen(false);
                        if (window.innerWidth < 768) {
                          setMobileSidebarOpen(true);
                        } else {
                          setDesktopFilterModalOpen(true);
                        }
                      }}
                      className="text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      All Tools…
                    </button>
                    {mobileFilterBadgeCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomPoolFilter(null);
                          resetBankFilters();
                        }}
                        className="text-xs font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
                      >
                        Clear ({mobileFilterBadgeCount})
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={scrollToTopOfBank}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back to Top</span>
                  </button>
                </div>
              </div>
            )}

            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStickyPanelOpen((prev) => !prev)}
                aria-expanded={stickyPanelOpen}
                className={`min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold shadow-[var(--shadow-elevated)] backdrop-blur-md transition-colors cursor-pointer ${
                  stickyPanelOpen
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                    : 'bg-[var(--bg-surface)]/95 border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)]'
                }`}
              >
                <SlidersHorizontal
                  className={`w-4 h-4 shrink-0 ${
                    stickyPanelOpen
                      ? 'text-[var(--accent-on-primary)]'
                      : 'text-[var(--accent-ink)]'
                  }`}
                  aria-hidden="true"
                />
                <span>{stickyPanelOpen ? 'Close Controls' : 'Filters & Search'}</span>
                <span
                  aria-hidden="true"
                  className={stickyPanelOpen ? 'opacity-65' : 'text-[var(--border-strong)]'}
                >
                  ·
                </span>
                <span className="font-mono-tabular">
                  {filteredQuestions.length.toLocaleString()} Qs
                </span>
                {mobileFilterBadgeCount > 0 && (
                  <span
                    className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded text-[11px] font-mono-tabular font-bold ${
                      stickyPanelOpen
                        ? 'bg-white/20 text-white dark:bg-black/15 dark:text-[var(--accent-on-primary)]'
                        : 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                    }`}
                  >
                    {mobileFilterBadgeCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={scrollToTopOfBank}
                aria-label="Scroll to top of question bank"
                title="Back to top"
                className="min-h-[44px] w-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-[var(--shadow-elevated)] text-[var(--ink-secondary)] hover:text-[var(--accent-ink)] hover:border-[var(--accent-primary)] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* Floating Feedback Toast */}
      {floatingToast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed ${
            isToolbarScrolledOut
              ? 'bottom-[calc(8.25rem+env(safe-area-inset-bottom))] lg:bottom-20'
              : 'bottom-20 lg:bottom-6'
          } right-4 sm:right-6 z-[65] max-w-sm px-4 py-3 rounded-xl border shadow-[var(--shadow-elevated)] flex items-center justify-between gap-3 text-xs font-semibold ${
            floatingToast.type === 'err'
              ? 'bg-[var(--danger-bg)] border-[var(--danger-border)] text-[var(--ink-primary)]'
              : 'bg-[var(--bg-surface-elevated)] border-[var(--accent-border)] text-[var(--ink-primary)]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {floatingToast.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--success-ink)]" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 text-[var(--danger-ink)]" />
            )}
            <span className="truncate">{floatingToast.text}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setFloatingToast(null)}
            className="opacity-80 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}
