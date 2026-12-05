'use client';

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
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
  importQuestionsToFirestore,
  mergeVerificationIntoExplanation,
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
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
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

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function extractBatchNumber(batch?: string): number {
  if (!batch) return -1;
  const match = batch.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function matchesPscTrack(q: McqQuestion, tab: BankTab): boolean {
  const batch = q.bcsBatch ?? '';
  if (tab === 'psc-teacher') return /teacher|ateo|instructor|lecturer|ntrca|pti|প্রধান শিক্ষক|সহকারী শিক্ষক/i.test(batch);
  if (tab === 'psc-officer') {
    return /officer|director|passport|sub-registrar|auditor|inspector|narcotics|supt|admin|staff|manager|editor|economist|custodian|roshayanbid|afo|analyst|statistician/i.test(batch);
  }
  if (tab === 'psc-medical') return /nurse|নার্স|medical|health/i.test(batch);
  if (tab === 'psc-technical') return /sae|engineer|estimator|draftsman|supervisor|tech|operator|প্রকৌশলী/i.test(batch);
  if (tab === 'psc-combined') return /combined/i.test(batch);
  return true;
}

const OTHER_BANK_REGEX =
  /ব্যাংক|বীমা|সমন্বিত.*ব্যাংক|ক্রেডিট|আর্থিক|bank|bima|\b(?:ab|al-arafah|agrani|basic|bb|bcbl|bdbl|bhbfc|bkb|brac|city|combined|dbbl|dhakabank|exim|fsibl|global islami|grameen|ibbl|icb|ific|jamuna|janata|jbc|karmasangsthan|meghna|mercantile|midland|modhumoti|nbl|ncc|nrbb|nrb|obl|one|pkb|premier|prime|pubali|rakub|rupali|sbac|sbc|sibl|sjibl|sonali|southeast|standard|trust|ucb|union|uttara)\b/i;
const OTHER_PRIMARY_REGEX = /প্রাইমারি|প্রাথমিক|primary|dpe|pre-primary|nesco plc.*teacher/i;
const OTHER_NTRCA_REGEX = /ntrca|নিবন্ধন|secondary teacher/i;
const OTHER_JUDICIAL_REGEX =
  /জুডিসিয়াল|জুডিশিয়াল|জজ|বার কাউন্সিল|সুপ্রিম কোর্ট|সুপ্রীম কোর্ট|bar council|bjsc|bjs|judge|judicial|supreme court|competitive law|sub-registrar|law ministry|dlrs|acc court/i;
const OTHER_GK_REGEX =
  /সাধারণ জ্ঞান|সাম্প্রতিক|learning school job bank|^(?:daily gk|current gk|global |world |international |science &|society,|competitive (?!law))/i;
const OTHER_AGENCY_REGEX =
  /মন্ত্রণালয়|মন্ত্রণালয়|অধিদপ্তর|গণপূর্ত|বেজা|বোর্ড|কমিশন|কর্পোরেশন|করপোরেশন|লিমিটেড|কারখানা|ফাউন্ডেশন|কর্তৃপক্ষ|সার্ভিস|রেলওয়ে|রেলওয়ে|ডাক বিভাগ|বিদ্যুতায়ন|সমরাস্ত্র|বিসিক|ডেসকো|নেসকো|এলজিইডি|এনএসআই|দুদক|বিসিআইসি|ডিজিএফআই|নৌবাহিনী|আনসার|সিভিল সার্জন|সরকারি কর্ম কমিশন|ঢাকা ম্যাস|পাওয়ার|পাওয়ার গ্রিড|পল্লী বিদ্যুৎ|পিজিসিবি|পেট্রোবাংলা|বিমান|পুলিশ|কারা|বন|মৎস্য|প্রাণিসম্পদ|স্বাস্থ্য|খাদ্য|ভূমি|পরিবেশ|যুব উন্নয়ন|যুব উন্নয়ন|সমাজসেবা|পরিসংখ্যান|টেলিযোগাযোগ|অভ্যন্তরীণ|নির্বাচন|প্রকৌশল|ইঞ্জিনিয়ার|সিকিউরিটি প্রিন্টিং|পোস্ট|ব্যুরো|একাডেমি|ইনস্টিটিউট|কার্যালয়|কার্যালয়|হিসাব মহানিয়ন্ত্রক|হিসাব মহানিয়ন্ত্রক|মন্ত্রিপরিষদ বিভাগ|বেসামরিক কর্মচারী|nesco|dpdc|bard|statistics\s*&?\s*informatics|\b(?:acc|ansar|apscl|baec|bac|badc|bbs|bcsaa|bcsir|bd post|bec|bepza|beza|bfd|bfidc|bgdcl|bgfcl|bida|biman|biwtc|bjmc|blpa|bmda|bmet|bncc|bnmc|bof|bpdb|bpc|bpo|br|brdb|breb|brta|brtc|bsec|bscic|bsmmu|btcl|btrc|btv|bwdb|caab|cag|cci&e|cga|cpgcbl|cs|dae|desco|dg|dgfi|dgfp|dghs|dgnm|dip|dlrs|dls|dmtcl|dnc|doc|doe|dof|doict|dol|dot|dpdc|dpp|dshe|dss|dte|dwa|directorate|ebek|ecs|eed|egcb|fd|fscd|forest|gda|gtcl|hed|kgdcl|lged|mhpw|ministry|mocat|mod|moewoe|mof|mofa|moib|mole|mopa|mor|mpa|nbr|nsi|nwpgcl|ocag|pbs|pdbf|petrobangla|pgcl|pmg|post office|posts office|prisons|pwd|rdcd|reb|rpcl|sfdf|sgfl|titas|tmed|tgtdcl|various ministries|wasa)\b/i;

function matchesOtherTrack(q: McqQuestion, tab: BankTab): boolean {
  const batch = q.bcsBatch ?? '';
  if (tab === 'other-bank') return OTHER_BANK_REGEX.test(batch);
  if (tab === 'other-primary') return OTHER_PRIMARY_REGEX.test(batch);
  if (tab === 'other-ntrca') return OTHER_NTRCA_REGEX.test(batch);
  if (tab === 'other-judicial') return OTHER_JUDICIAL_REGEX.test(batch);
  if (tab === 'other-ministry') {
    return (
      OTHER_AGENCY_REGEX.test(batch) &&
      !OTHER_BANK_REGEX.test(batch) &&
      !OTHER_PRIMARY_REGEX.test(batch) &&
      !OTHER_NTRCA_REGEX.test(batch) &&
      !OTHER_JUDICIAL_REGEX.test(batch)
    );
  }
  if (tab === 'other-gk') {
    return (
      OTHER_GK_REGEX.test(batch) ||
      (!OTHER_BANK_REGEX.test(batch) &&
        !OTHER_PRIMARY_REGEX.test(batch) &&
        !OTHER_NTRCA_REGEX.test(batch) &&
        !OTHER_JUDICIAL_REGEX.test(batch) &&
        !OTHER_AGENCY_REGEX.test(batch))
    );
  }
  return true;
}

const VALID_SUBJECTS = new Set<string>(BCS_SUBJECTS.map((s) => s.id));

export function QuestionBankPanel({
  allQuestions,
  trashedQuestions = [],
  questionProgress,
  dbSyncedCount,
  bankScope = 'all',
  streamCounts,
  compact = false,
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
  const [customPoolFilter, setCustomPoolFilter] = useState<{
    label: string;
    ids: Set<string>;
  } | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [page, setPage] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopFilterModalOpen, setDesktopFilterModalOpen] = useState(false);
  const sidebarAsideRef = useRef<HTMLDivElement | null>(null);
  const sidebarBackdropRef = useRef<HTMLDivElement | null>(null);
  const mobileSidebarOpenRef = useRef(false);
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
    (customPoolFilter ? 1 : 0) +
    (activeTab !== 'all' ? 1 : 0) +
    (readFilter !== 'all' ? 1 : 0);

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
    if (compact || !routeState) return;
    setActiveTab(routeState.tab);
    setReadFilter(routeState.readFilter);
    setSpecificBatch(routeState.batch);
    setSubjectFilter(routeState.subject);
    setSearchQuery(routeState.query);
    setPage(0);
  }, [compact, routeState]);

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
    mobileSidebarOpenRef.current = mobileSidebarOpen;
  }, [mobileSidebarOpen]);

  useEffect(() => {
    modalOpenRef.current = Boolean(editorOpen || confirmDialog || desktopFilterModalOpen);
  }, [editorOpen, confirmDialog, desktopFilterModalOpen]);

  useEffect(() => {
    if (compact || typeof document === 'undefined') return;

    let swipe: {
      startX: number;
      startY: number;
      lastX: number;
      startTime: number;
      isOpenAtStart: boolean;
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
        !target.closest(
          '[data-surface="app"], #question-list-mobile-sidebar, #question-list-mobile-backdrop'
        )
      ) {
        swipe = null;
        return;
      }

      const scroller = target.closest('.overflow-x-auto') as HTMLElement | null;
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
        isOpenAtStart: mobileSidebarOpenRef.current,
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
        if (!swipe.isOpenAtStart && dx > 10 && Math.abs(dx) > Math.abs(dy) * 1.05) {
          swipe.dragging = true;
        } else if (swipe.isOpenAtStart && dx < -10 && Math.abs(dx) > Math.abs(dy) * 1.05) {
          swipe.dragging = true;
        } else {
          swipe.lockedOut = true;
          return;
        }
      }

      const w = swipe.drawerWidth;
      const progress = swipe.isOpenAtStart
        ? Math.max(0, Math.min(1, 1 + dx / w))
        : Math.max(0, Math.min(1, dx / w));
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

      if (!current.isOpenAtStart) {
        if (
          (current.dragging && (dx > 40 || (dx > 20 && vx > 0.3))) ||
          (!current.dragging && dx > 36 && Math.abs(dx) > Math.abs(dy) * 1.1)
        ) {
          setMobileSidebarOpen(true);
        }
      } else {
        if (
          (current.dragging && (dx < -40 || (dx < -20 && vx < -0.3))) ||
          (!current.dragging && dx < -36 && Math.abs(dx) > Math.abs(dy) * 1.1)
        ) {
          setMobileSidebarOpen(false);
        }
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
  }, [compact]);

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
  }, [compact, bankScope]);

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
      return allQuestions.filter(
        (q) =>
          q.batchGroup !== 'psc-non-cadre' &&
          q.batchGroup !== 'other-exams' &&
          q.batchGroup !== 'live-mcq'
      );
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
    return allQuestions;
  }, [allQuestions, bankScope]);

  const scopedTrashedQuestions = useMemo(() => {
    if (bankScope === 'bcs') {
      return trashedQuestions.filter(
        (q) =>
          q.batchGroup !== 'psc-non-cadre' &&
          q.batchGroup !== 'other-exams' &&
          q.batchGroup !== 'live-mcq'
      );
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
    return trashedQuestions;
  }, [trashedQuestions, bankScope]);

  const {
    uniqueBatches,
    batchCounts,
    totalPaperCount,
    pscNonCadreCount,
    otherExamsCount,
    liveMcqCount,
  } = useMemo(() => {
    const allPaperSet = new Set<string>();
    const counts: Record<string, number> = {};
    let pscCount = 0;
    let otherCount = 0;
    let liveCount = 0;

    const batchPool = activeTab === 'trash' ? scopedTrashedQuestions : scopedQuestions;

    scopedQuestions.forEach((q) => {
      if (q.bcsBatch) allPaperSet.add(q.bcsBatch);
      if (q.batchGroup === 'psc-non-cadre') pscCount += 1;
      if (q.batchGroup === 'other-exams') otherCount += 1;
      if (q.batchGroup === 'live-mcq') liveCount += 1;
    });

    batchPool.forEach((q) => {
      const matchesTab =
        activeTab === 'trash'
          ? true
          : activeTab === '45th-50th' ||
              activeTab === '35th-44th' ||
              activeTab === '10th-34th' ||
              activeTab === 'psc-non-cadre' ||
              activeTab === 'other-exams' ||
              activeTab === 'live-mcq'
            ? q.batchGroup === activeTab
            : activeTab.startsWith('psc-')
              ? matchesPscTrack(q, activeTab)
              : activeTab.startsWith('other-')
                ? matchesOtherTrack(q, activeTab)
                : activeTab === 'custom'
                  ? Boolean(q.isCustom)
                  : true;

      if (matchesTab && q.bcsBatch) {
        counts[q.bcsBatch] = (counts[q.bcsBatch] ?? 0) + 1;
      }
    });

    const list = Object.keys(counts).sort(
      (a, b) => extractBatchNumber(b) - extractBatchNumber(a) || a.localeCompare(b)
    );
    return {
      uniqueBatches: list,
      batchCounts: counts,
      totalPaperCount: allPaperSet.size,
      pscNonCadreCount: pscCount,
      otherExamsCount: otherCount,
      liveMcqCount: liveCount,
    };
  }, [scopedQuestions, scopedTrashedQuestions, activeTab]);

  const updatedCount = useMemo(
    () => scopedQuestions.filter((q) => Boolean(q.updatedNote)).length,
    [scopedQuestions]
  );

  // Filter before read/unread split so Read/Unread counts match the active tab, subject, batch & search
  const preReadFilteredQuestions = useMemo(() => {
    const needle = deferredSearchQuery.trim().toLowerCase();
    const sourcePool = activeTab === 'trash' ? scopedTrashedQuestions : scopedQuestions;

    return sourcePool.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (specificBatch !== 'all' && q.bcsBatch !== specificBatch) return false;
      if (activeTab !== 'trash' && customPoolFilter && !customPoolFilter.ids.has(q.id)) {
        return false;
      }

      if (activeTab !== 'trash') {
        if (
          activeTab === '45th-50th' ||
          activeTab === '35th-44th' ||
          activeTab === '10th-34th' ||
          activeTab === 'psc-non-cadre' ||
          activeTab === 'other-exams' ||
          activeTab === 'live-mcq'
        ) {
          if (q.batchGroup !== activeTab) return false;
        } else if (activeTab.startsWith('psc-')) {
          if (!matchesPscTrack(q, activeTab)) return false;
        } else if (activeTab.startsWith('other-')) {
          if (!matchesOtherTrack(q, activeTab)) return false;
        } else if (activeTab === 'updated') {
          if (!q.updatedNote) return false;
        } else if (activeTab === 'bookmarked') {
          if (!questionProgress[q.id]?.bookmarked) return false;
        } else if (activeTab === 'custom') {
          if (!q.isCustom) return false;
        }
      }

      if (needle) {
        const subject = SUBJECT_MAP[q.subjectId];
        const matchesNeedle =
          q.question.toLowerCase().includes(needle) ||
          (q.bcsBatch ? q.bcsBatch.toLowerCase().includes(needle) : false) ||
          q.options[0].toLowerCase().includes(needle) ||
          q.options[1].toLowerCase().includes(needle) ||
          q.options[2].toLowerCase().includes(needle) ||
          q.options[3].toLowerCase().includes(needle) ||
          q.explanation.toLowerCase().includes(needle) ||
          (q.updatedNote ? q.updatedNote.toLowerCase().includes(needle) : false) ||
          q.source.toLowerCase().includes(needle) ||
          (subject ? subject.nameBn.toLowerCase().includes(needle) || subject.nameEn.toLowerCase().includes(needle) : false);
        if (!matchesNeedle) return false;
      }

      return true;
    });
  }, [
    activeTab,
    scopedTrashedQuestions,
    scopedQuestions,
    subjectFilter,
    specificBatch,
    customPoolFilter,
    deferredSearchQuery,
    questionProgress,
  ]);

  const { readCount, unreadCount } = useMemo(() => {
    if (activeTab === 'trash') {
      return { readCount: 0, unreadCount: 0 };
    }
    let r = 0;
    preReadFilteredQuestions.forEach((q) => {
      if (questionProgress[q.id]?.isRead) r += 1;
    });
    return {
      readCount: r,
      unreadCount: preReadFilteredQuestions.length - r,
    };
  }, [activeTab, preReadFilteredQuestions, questionProgress]);

  const filteredQuestions = useMemo(() => {
    if (activeTab === 'trash' || readFilter === 'all') {
      return preReadFilteredQuestions;
    }
    return preReadFilteredQuestions.filter((q) => {
      const isRead = Boolean(questionProgress[q.id]?.isRead);
      return readFilter === 'read' ? isRead : !isRead;
    });
  }, [activeTab, readFilter, preReadFilteredQuestions, questionProgress]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filteredQuestions.slice(safePage * pageSize, (safePage + 1) * pageSize);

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
    setActionError(null);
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
      setRevealedIds((prev) => ({ ...prev, [q.id]: true }));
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
          : 'All official 10th–50th BCS questions are already synced in your database.'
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
    link.download = `${bankScope === 'psc' ? 'psc' : bankScope === 'other' ? 'other-exams' : bankScope === 'live-mcq' ? 'live-mcq' : 'bcs'}-question-bank-${new Date().toISOString().slice(0, 10)}.json`;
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
  };

  const handleSelectOption = async (q: McqQuestion, optIdx: number) => {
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

  const handleBookmark = async (q: McqQuestion) => {
    if (!user) return;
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
      const answerLabel = OPTION_LABELS[q.correctIndex] ?? 'A';
      const contentLines = [
        `Question (${q.bcsBatch ?? q.source}): ${q.question}`,
        `Correct Answer: (${answerLabel}) ${q.options[q.correctIndex]}`,
        q.explanation ? `Explanation: ${q.explanation}` : '',
        q.updatedNote ? `Updated Note: ${q.updatedNote}` : '',
      ].filter(Boolean);
      await saveStudyNote(user.uid, {
        subjectId: q.subjectId,
        title: q.question.slice(0, 90),
        content: contentLines.join('\n\n'),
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
          { id: '45th-50th', label: '45th–50th BCS' },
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
                { id: '45th-50th', label: '45th–50th BCS' },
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
            ? 'Search 10th–50th BCS MCQs, subjects & explanations...'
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
      className={`bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl overflow-hidden ${
        !compact ? 'touch-pan-y overscroll-x-contain' : ''
      }`}
    >
      {!compact && (
        <h3 id="question-bank-heading" className="sr-only">
          {bankHeadingTitle}
        </h3>
      )}

      {/* Unified Streamlined Header & Inline Filters for All Question Bank Streams (!compact) */}
      {!compact && (
        <div
          ref={toolbarRef}
          className="no-print border-b border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230]"
        >
          {/* Primary Toolbar Row */}
          <div className="px-3.5 py-2.5 sm:px-6 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-2.5">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-expanded={mobileSidebarOpen}
              aria-controls="question-list-mobile-sidebar"
              className="md:hidden min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-[#E8EDEB] bg-slate-50 dark:bg-[#112733] border border-slate-300/80 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0" aria-hidden="true" />
              <span>Filters &amp; Tools</span>
              {mobileFilterBadgeCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B] font-semibold text-[10px] font-mono-tabular">
                  {mobileFilterBadgeCount}
                </span>
              )}
            </button>

            {/* Desktop Inline Search, Subject & Paper Selectors */}
            <div className="hidden md:flex items-center gap-2 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[180px] max-w-xl">
                <Search className="w-4 h-4 text-slate-400 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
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
                  className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-slate-50/80 dark:bg-[#112733] border border-slate-200 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-xl focus:outline-none focus:bg-white dark:focus:bg-[#0B2230] focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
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
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-[#E8EDEB] cursor-pointer"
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
                className="h-9 max-w-[165px] px-2.5 text-xs font-medium bg-slate-50/80 dark:bg-[#112733] border border-slate-200 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] cursor-pointer"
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
                  setPage(0);
                  emitBankUrlSync({ batch: next });
                }}
                aria-label="Filter by exam cycle or paper"
                className="hidden xl:block h-9 max-w-[220px] px-2.5 text-xs font-medium bg-slate-50/80 dark:bg-[#112733] border border-slate-200 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] cursor-pointer"
              >
                <option value="all">{inlineBatchAllLabel}</option>
                {uniqueBatches.map((batch) => (
                  <option key={batch} value={batch}>
                    {batch} ({batchCounts[batch] ?? 0})
                  </option>
                ))}
              </select>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              <span className="md:hidden text-xs font-mono-tabular font-medium text-slate-600 dark:text-[#8899A0] whitespace-nowrap">
                {isLoadingArchives && scopedQuestions.length === 0
                  ? 'Loading…'
                  : `${filteredQuestions.length.toLocaleString()} Qs`}
              </span>

              <button
                type="button"
                onClick={handleToggleShowAllAnswers}
                className={`min-h-[40px] md:min-h-0 md:h-9 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showAllAnswers
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                    : 'bg-white border-slate-300/80 text-slate-800 hover:bg-slate-50 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
                }`}
              >
                {showAllAnswers ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-slate-600 dark:text-[#00ED64]" aria-hidden="true" />
                    <span className="md:hidden">Quiz</span>
                    <span className="hidden md:inline">Quiz Mode</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]" aria-hidden="true" />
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
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                    : 'text-slate-700 dark:text-[#B8C7CC] bg-white dark:bg-[#112733] border-slate-300/80 dark:border-[#244252] hover:bg-slate-50 dark:hover:bg-[#18384A]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Tools</span>
                {activeFilterCount > 0 && (
                  <span className="xl:hidden inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B] font-semibold text-[10px] font-mono-tabular">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Quick Search Input */}
          <div className="md:hidden px-3.5 pb-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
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
                className="w-full h-10 pl-9 pr-8 text-sm bg-slate-50 dark:bg-[#112733] border border-slate-200 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-xl focus:outline-none focus:bg-white dark:focus:bg-[#0B2230] focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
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
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-[#E8EDEB] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Track Tabs & Read Filter Row */}
          <div className="px-3.5 py-2.5 sm:px-6 border-t border-slate-100 dark:border-[#1C3442] bg-slate-50/60 dark:bg-[#0E2634] flex flex-col lg:flex-row lg:items-center justify-between gap-2">
            <div className="bcs-slide-bar lg:flex-wrap gap-1 min-w-0">
              {bankTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSpecificBatch('all');
                      setPage(0);
                      emitBankUrlSync({ tab: tab.id, batch: 'all' });
                    }}
                    className={`min-h-[34px] md:min-h-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] sm:text-xs rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                        : 'bg-white border-slate-200/90 text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:bg-[#0B2230] dark:border-[#1C3442] dark:text-[#B8C7CC] dark:hover:bg-[#132E3D]'
                    }`}
                  >
                    {tab.id === 'trash' && <Trash2 className="w-3 h-3" aria-hidden="true" />}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 sm:gap-3 min-w-0 shrink-0">
              {activeTab !== 'trash' && (
                <div
                  role="group"
                  aria-label="Filter questions by read status"
                  className="bcs-slide-bar max-w-full items-center rounded-lg border border-slate-200 dark:border-[#244252] bg-white dark:bg-[#0B2230] p-0.5 text-[11.5px]"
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
                        className={`px-2.5 py-1 rounded-md font-mono-tabular transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-emerald-700 text-white font-semibold dark:bg-[#023430] dark:text-[#00ED64]'
                            : 'text-slate-600 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center gap-2 text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0] whitespace-nowrap ml-auto">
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
                    className="font-sans font-semibold text-emerald-800 dark:text-[#00ED64] hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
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
            ? `no-print fixed inset-y-0 left-0 z-[60] w-[86vw] max-w-[360px] bg-white dark:bg-[#0B2230] border-r border-slate-200 dark:border-[#1C3442] shadow-2xl dark:shadow-none flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-transform duration-200 ease-out ${
                mobileSidebarOpen
                  ? 'translate-x-0 pointer-events-auto'
                  : '-translate-x-full pointer-events-none'
              } ${
                desktopFilterModalOpen
                  ? 'md:flex md:inset-0 md:m-auto md:w-[min(94vw,980px)] md:max-w-none md:h-fit md:max-h-[88dvh] md:rounded-2xl md:border md:border-slate-300 dark:md:border-[#244252] md:pt-0 md:pb-0 md:translate-x-0 md:pointer-events-auto md:overflow-hidden'
                  : 'md:hidden'
              }`
            : 'no-print'
        }
      >
        {!compact && (
          <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-b border-slate-200 dark:border-[#1C3442] bg-slate-50/90 dark:bg-[#112733] flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div
                id="question-bank-modal-title"
                className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-[#E8EDEB] truncate"
              >
                <span className="md:hidden">Filters &amp; Bank Tools</span>
                <span className="hidden md:inline">Bank Tools &amp; Advanced Filters</span>
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-[#8899A0] truncate">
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
              className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-[#244252] bg-white dark:bg-[#0B2230] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className={!compact ? 'flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-subtle' : ''}>
          {/* Header & Actions */}
          <div
            className={`px-4 py-4 sm:px-6 sm:py-5 border-b border-slate-200 dark:border-[#1C3442] flex flex-col gap-3.5 sm:gap-4 ${
              compact ? 'xl:flex-row xl:items-center justify-between' : ''
            }`}
          >
            <div>
              <h3
                id={compact ? 'question-bank-heading' : undefined}
                className="font-display text-base font-bold text-slate-900 dark:text-[#E8EDEB]"
              >
                {bankHeadingTitle}
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-1 font-mono-tabular">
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
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showAllAnswers ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-slate-600 dark:text-[#B8C7CC]" />
                      <span>Quiz Mode</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]" />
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
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-900 dark:text-[#001E2B] bg-emerald-50 dark:bg-[#00ED64] border border-emerald-200 dark:border-[#00ED64] hover:bg-emerald-100 dark:hover:bg-[#19F576] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-50 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-800 dark:text-[#00ED64]" />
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
                  className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-50 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-800 dark:text-[#00ED64]" aria-hidden="true" />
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
                className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-50 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-800 dark:text-[#00ED64]" />
                <span>Add Question</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-50 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500 dark:text-[#8899A0]" />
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
                    className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-50 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-slate-500 dark:text-[#8899A0]" />
                    <span>Import JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPasteOpen((p) => !p);
                      setMobileSidebarOpen(false);
                      setDesktopFilterModalOpen(false);
                    }}
                    className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-50 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-slate-500 dark:text-[#8899A0]" />
                    <span>Paste MCQs</span>
                  </button>

                  {(bankScope === 'bcs' || bankScope === 'all') && (
                    <button
                      type="button"
                      disabled={syncBusy}
                      onClick={handleSyncOfficialBank}
                      className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-50 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-slate-500 dark:text-[#8899A0] ${syncBusy ? 'animate-spin' : ''}`} />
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
                    className="min-h-[42px] md:min-h-0 inline-flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-50 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-[#8899A0]" />
                    <span>Print Sheet</span>
                  </button>
                </>
              )}

              {compact && onNavigate && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('question-bank')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>BCS Question Bank</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('psc-question-bank')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-900 dark:text-[#2DD4BF] bg-teal-50 hover:bg-teal-100 dark:bg-[#072D32] border border-teal-200 dark:border-[#134E4A] dark:hover:bg-[#0B3B42] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>PSC Bank ({pscNonCadreCount.toLocaleString()})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('other-question-bank')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-violet-900 dark:text-[#C084FC] bg-violet-50 hover:bg-violet-100 dark:bg-[#22193B] border border-violet-200 dark:border-[#5B21B6]/60 dark:hover:bg-[#2E2150] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Other Bank ({otherExamsCount.toLocaleString()})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('live-mcq-bank')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-900 dark:text-[#FDA4AF] bg-rose-50 hover:bg-rose-100 dark:bg-[#2D1419] border border-rose-200 dark:border-[#9F1239] dark:hover:bg-[#3F1921] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Live MCQ ({liveMcqCount.toLocaleString()})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-slate-50/90 dark:bg-[#112733] border-b border-slate-200 dark:border-[#1C3442] space-y-3">
            <div className="flex flex-col md:flex-row gap-2.5 sm:gap-3 min-w-0">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-500 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                              ? 'Search 10th–50th BCS MCQs...'
                              : 'Search BCS, PSC, Other Exams & Live MCQ...'
                    }
                    aria-label="Search question bank"
                    className="w-full min-h-[44px] md:min-h-0 pl-9 pr-3 py-2.5 sm:py-2 text-sm bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-500 dark:placeholder:text-[#8899A0] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
                  />
                </div>

                {compact && (
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen((prev) => !prev)}
                    aria-label="Toggle bank filters"
                    className={`md:hidden inline-flex items-center gap-1.5 h-[42px] px-3 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                      mobileFiltersOpen || activeFilterCount > 0
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                        : 'bg-white border-slate-300/90 text-slate-800 dark:bg-[#0B2230] dark:border-[#244252] dark:text-[#E8EDEB]'
                    }`}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>Filter</span>
                    {activeFilterCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-emerald-800 text-white dark:bg-[#00ED64] dark:text-[#001E2B] text-[10px] font-mono-tabular font-bold">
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
                  className="w-full md:w-auto max-w-full min-w-0 min-h-[44px] md:min-h-0 px-3 py-2.5 sm:py-2 text-sm bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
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
                    setPage(0);
                    emitBankUrlSync({ batch: next });
                  }}
                  aria-label="Filter question bank by exam batch"
                  className="w-full md:w-auto max-w-full min-w-0 min-h-[44px] md:min-h-0 px-3 py-2.5 sm:py-2 text-sm bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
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
                  {uniqueBatches.map((batch) => (
                    <option key={batch} value={batch}>
                      {batch} ({batchCounts[batch] ?? 0})
                    </option>
                  ))}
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
                } gap-1 p-1 w-full lg:w-auto bg-slate-200/85 border border-slate-300/60 dark:bg-[#001E2B] dark:border-[#1C3442] rounded-lg`}
              >
                {bankTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSpecificBatch('all');
                      setPage(0);
                      emitBankUrlSync({ tab: tab.id, batch: 'all' });
                    }}
                    className={`min-h-[38px] md:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] shadow-sm dark:shadow-none'
                        : 'font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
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
                    className="bcs-slide-bar w-full sm:w-auto gap-1 p-1 bg-slate-200/85 border border-slate-300/60 dark:bg-[#001E2B] dark:border-[#1C3442] rounded-lg"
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
                          ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] shadow-sm dark:shadow-none'
                          : 'font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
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
                          ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] shadow-sm dark:shadow-none'
                          : 'font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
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
                          ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] shadow-sm dark:shadow-none'
                          : 'font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
                      }`}
                    >
                      Read ({readCount.toLocaleString()})
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0] whitespace-nowrap">
                  <span>{filteredQuestions.length} matching questions</span>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSubjectFilter('all');
                        setSpecificBatch('all');
                        setActiveTab('all');
                        setReadFilter('all');
                        setPage(0);
                        emitBankUrlSync({
                          subject: 'all',
                          batch: 'all',
                          tab: 'all',
                          readFilter: 'all',
                        });
                      }}
                      className="md:hidden text-emerald-800 dark:text-[#00ED64] font-semibold underline cursor-pointer"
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
          <div className="px-4 py-3 sm:px-6 border-t border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2">
            {mobileFilterBadgeCount > 0 && (
              <button
                type="button"
                onClick={resetBankFilters}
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
        )}
      </div>

      {/* Add / Edit Question Form moved to centered Modal Dialog at bottom so it always opens in-viewport */}

      {/* Bulk Text / Web-Copy Importer */}
      {pasteOpen && (
        <form
          onSubmit={handleBulkTextImport}
          className="no-print px-6 py-5 bg-slate-50 dark:bg-[#112733] border-b border-slate-200 dark:border-[#1C3442] space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
                Bulk Paste MCQs from Web or Notes
              </h4>
              <p className="text-xs text-slate-500 dark:text-[#8899A0] mt-0.5">
                Separate each question block with a blank line (Question, 4 options ক–ঘ or A–D, and Answer: ক or Ans: A).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPasteOpen(false)}
              className="text-xs text-slate-500 dark:text-[#8899A0] hover:text-slate-800 dark:hover:text-[#E8EDEB] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">Target Subject</span>
              <select
                value={pasteSubject}
                onChange={(e) => setPasteSubject(e.target.value as SubjectId)}
                className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#244252] dark:text-[#E8EDEB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              >
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.nameEn})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">Batch Label</span>
              <input
                type="text"
                value={pasteBatch}
                onChange={(e) => setPasteBatch(e.target.value)}
                placeholder="e.g. 51st BCS Prep / Digest"
                className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#244252] dark:text-[#E8EDEB] dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              />
            </label>
          </div>

          <textarea
            rows={6}
            required
            value={pasteRaw}
            onChange={(e) => setPasteRaw(e.target.value)}
            placeholder={`১. বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে শিক্ষার কথা বলা হয়েছে?\nক) ১৫ অনুচ্ছেদ\nখ) ১৭ অনুচ্ছেদ\nগ) ১৯ অনুচ্ছেদ\nঘ) ২১ অনুচ্ছেদ\nউত্তর: খ\nব্যাখ্যা: সংবিধানের ১৭ নং অনুচ্ছেদে অবৈতনিক ও বাধ্যতামূলক শিক্ষার কথা বলা হয়েছে।`}
            className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#244252] dark:text-[#E8EDEB] dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] leading-relaxed"
          />

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={syncBusy || !pasteRaw.trim()}
              className="px-4 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
            >
              {syncBusy ? 'Importing...' : 'Parse & Save to Cloud DB'}
            </button>
          </div>
        </form>
      )}

      {(actionMessage || actionError) && (
        <div
          className={`px-4 sm:px-6 py-2.5 text-xs border-b border-slate-200 dark:border-[#1C3442] flex items-center justify-between ${
            actionError
              ? 'bg-rose-50 text-rose-800 dark:bg-[#2D1419] dark:text-[#FFE4E6]'
              : 'bg-emerald-50 text-emerald-900 dark:bg-[#023430] dark:text-[#E3FCF7]'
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
      {activeTab === 'trash' && (
        <div className="no-print px-4 py-3 sm:px-6 bg-slate-100/80 dark:bg-[#112733] border-b border-slate-200 dark:border-[#1C3442] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-[#B8C7CC]">
            <Trash2 className="w-4 h-4 text-slate-500 dark:text-[#8899A0] shrink-0" aria-hidden="true" />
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-white bg-white dark:bg-[#E11D48] border border-rose-200 dark:border-[#E11D48] hover:bg-rose-50 dark:hover:bg-[#F43F5E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Empty Trash ({scopedTrashedQuestions.length})</span>
            </button>
          )}
        </div>
      )}

      {/* Controlled Exam Papers, Subjects & Chapters Directory */}
      {!compact && bankScope === 'other' && activeTab !== 'trash' && (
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

      {/* Active Paper / Collection Context Bar */}
      {!compact && (specificBatch !== 'all' || customPoolFilter) && activeTab !== 'trash' && (
        <div className="no-print px-4 py-2.5 sm:px-6 bg-emerald-50/70 dark:bg-[#023430]/65 border-b border-emerald-200/80 dark:border-[#00684A] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="min-w-0 font-medium text-emerald-950 dark:text-[#E3FCF7] truncate">
            <span className="opacity-75">
              {customPoolFilter ? 'Collection: ' : 'Paper: '}
            </span>
            <span className="font-semibold">
              {customPoolFilter ? customPoolFilter.label : specificBatch}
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
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B] font-semibold cursor-pointer"
              >
                <Play className="w-3 h-3" aria-hidden="true" />
                <span>Practice</span>
              </button>
            )}
            {onLaunchModelTest && filteredQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => onLaunchModelTest(filteredQuestions, buildFilterLabel())}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-[#00684A] bg-white dark:bg-[#0B2230] text-emerald-900 dark:text-[#00ED64] font-semibold cursor-pointer"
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
                setPage(0);
                emitBankUrlSync({ batch: 'all' });
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300/80 dark:border-[#00684A] bg-white dark:bg-[#0B2230] text-slate-700 dark:text-[#B8C7CC] font-medium cursor-pointer"
            >
              <X className="w-3 h-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      )}

      {/* Subtle Streaming Archive Progress & Error Retry Strip */}
      {!compact && isLoadingArchives && scopedQuestions.length > 0 && (
        <div className="no-print px-4 py-2 sm:px-6 bg-slate-50 dark:bg-[#0E2634] border-b border-slate-200/80 dark:border-[#1C3442] flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-[#8899A0]">
          <span className="inline-flex items-center gap-2 font-mono-tabular">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-700 dark:text-[#00ED64] shrink-0" aria-hidden="true" />
            <span>
              Loading remaining archive parts
              {archiveProgress ? ` (${archiveProgress.loaded}/${archiveProgress.total})` : ''} ·{' '}
              {scopedQuestions.length.toLocaleString()} loaded
            </span>
          </span>
        </div>
      )}

      {!compact && archiveError && (
        <div className="no-print px-4 py-2.5 sm:px-6 bg-amber-50/90 dark:bg-[#29200A] border-b border-amber-200 dark:border-[#78350F] flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 dark:text-[#FEF3C7]">
          <span>{archiveError}</span>
          {onRetryArchives && (
            <button
              type="button"
              onClick={onRetryArchives}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold bg-white dark:bg-[#0B2230] border border-amber-300 dark:border-[#FFC010]/60 text-amber-900 dark:text-[#FFC010] cursor-pointer"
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
          <div className="divide-y divide-slate-200 dark:divide-[#1C3442]" aria-busy="true" aria-label="Loading questions">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className={`p-4 sm:p-6 space-y-4 animate-pulse ${
                  idx % 2 === 1 ? 'bg-slate-50/70 dark:bg-[#112733]/50' : 'bg-white dark:bg-[#0B2230]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="h-3.5 w-8 rounded bg-slate-200 dark:bg-[#1C3442]" />
                  <div className="h-3.5 w-44 rounded bg-slate-200 dark:bg-[#1C3442]" />
                  <div className="h-3.5 w-24 rounded bg-slate-100 dark:bg-[#112733]" />
                </div>
                <div className="space-y-2">
                  <div className="h-5 w-11/12 rounded bg-slate-200 dark:bg-[#1C3442]" />
                  <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-[#1C3442]" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="h-[54px] rounded-xl bg-slate-100 dark:bg-[#112733] border border-slate-200/70 dark:border-[#1C3442]" />
                  <div className="h-[54px] rounded-xl bg-slate-100 dark:bg-[#112733] border border-slate-200/70 dark:border-[#1C3442]" />
                  <div className="h-[54px] rounded-xl bg-slate-100 dark:bg-[#112733] border border-slate-200/70 dark:border-[#1C3442]" />
                  <div className="h-[54px] rounded-xl bg-slate-100 dark:bg-[#112733] border border-slate-200/70 dark:border-[#1C3442]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
        <div className="p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900 dark:text-[#E8EDEB]">
            {activeTab === 'trash'
              ? 'Trash is empty'
              : 'No questions match your current filters'}
          </p>
          <p className="text-xs text-slate-500 dark:text-[#8899A0]">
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
                setSearchQuery('');
                setSubjectFilter('all');
                setSpecificBatch('all');
                setCustomPoolFilter(null);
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
              }}
              className="mt-2 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-[#001E2B] bg-emerald-50 dark:bg-[#00ED64] hover:bg-emerald-100 dark:hover:bg-[#19F576] rounded-lg transition-colors cursor-pointer"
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
              className="mt-2 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-[#001E2B] bg-emerald-50 dark:bg-[#00ED64] hover:bg-emerald-100 dark:hover:bg-[#19F576] rounded-lg transition-colors cursor-pointer"
            >
              Back to Question Bank
            </button>
          )}
        </div>
        )
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-[#1C3442]">
          {pageItems.map((q, idx) => {
            const globalNumber = safePage * pageSize + idx + 1;
            const isEvenRow = globalNumber % 2 === 0;
            const subject = SUBJECT_MAP[q.subjectId];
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

            return (
              <article
                key={q.id}
                className={`p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4 transition-colors ${rowSurfaceClass}`}
              >
                {/* Unboxed Metadata Line */}
                <div className="text-xs text-slate-600 dark:text-[#B8C7CC] flex flex-wrap items-center gap-y-1 min-w-0">
                  <span className="font-mono-tabular font-semibold text-slate-800 dark:text-[#E8EDEB]">
                    #{String(globalNumber).padStart(2, '0')}
                  </span>
                  {q.bcsBatch && (
                    <>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span
                        title={q.bcsBatch}
                        className="font-semibold text-slate-800 dark:text-[#E8EDEB] max-w-[230px] sm:max-w-[380px] truncate"
                      >
                        {q.bcsBatch}
                      </span>
                    </>
                  )}
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{subject?.nameBn ?? q.subjectId}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <RichTextWithLinks text={q.source} kind="source" />
                  {q.updatedNote && (
                    <>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">Updated Answer</span>
                    </>
                  )}
                  {isRead && activeTab !== 'trash' && (
                    <>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">Read</span>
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
                      'bg-white border-slate-300/90 text-slate-900 hover:border-emerald-600 hover:bg-emerald-50/45 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:border-[#00ED64] dark:hover:bg-[#18384A]';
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
                        onClick={() => handleSelectOption(q, optIdx)}
                        className={`min-h-[54px] px-4 py-3 text-left border rounded-xl transition-all active:scale-[0.99] flex items-center justify-between gap-3 cursor-pointer ${optClass}`}
                      >
                        <div className="flex items-baseline gap-3 min-w-0">
                          <span
                            className={`font-shonar-bangla text-[16px] sm:text-[17px] font-semibold shrink-0 ${
                              isRevealed && isCorrect
                                ? 'text-emerald-800 dark:text-[#00ED64]'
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

                {/* Action Controls Row (Below MCQ) */}
                <div className="no-print bcs-slide-bar sm:flex-wrap sm:justify-end gap-1.5 w-full pt-1 border-t border-slate-200/70 dark:border-[#1C3442]/80">
                  {activeTab === 'trash' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleRestoreQuestion(q)}
                        className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Restore</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDialog({ mode: 'purge', question: q })}
                        className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-[#FFE4E6] bg-white dark:bg-[#2D1419] border border-rose-300 dark:border-[#FB7185]/60 hover:bg-rose-50 dark:hover:bg-[#3F1921] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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
                        className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-emerald-900 dark:text-[#00ED64] bg-emerald-50/90 dark:bg-[#023430] hover:bg-emerald-100 dark:hover:bg-[#03473F] border border-emerald-300/80 dark:border-[#00684A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{verifyLoading[q.id] === 'verify' ? 'যাচাই...' : 'Verify'}</span>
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
                        onClick={() => openEditForm(q)}
                        aria-label="Edit question in database"
                        className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBookmark(q)}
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
                        onClick={() => setConfirmDialog({ mode: 'trash', question: q })}
                        aria-label="Delete question and move to Trash"
                        title="Move to Trash"
                        className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 text-xs font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-rose-700 dark:hover:text-[#FB7185] bg-white dark:bg-[#112733] border border-slate-300/90 dark:border-[#244252] hover:border-rose-300 dark:hover:bg-[#2D1419] dark:hover:border-[#FB7185]/60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </>
                  )}
                </div>

                {/* Explanation & Updated Note + Freshness */}
                <div className="space-y-3.5 sm:space-y-4 empty:hidden">
                  {isRevealed && (
                    <div className="p-4 bg-emerald-50/55 dark:bg-[#023430]/75 border border-emerald-200/90 dark:border-[#00684A] rounded-xl space-y-2 text-[13.5px] sm:text-sm text-slate-800 dark:text-[#E3FCF7] leading-[1.72]">
                      <div>
                        <span className="font-semibold text-slate-950 dark:text-[#00ED64]">Explanation: </span>
                        <span className="whitespace-pre-line">
                          {q.explanation ? (
                            <RichTextWithLinks text={q.explanation} kind="link" />
                          ) : (
                            'No explanation provided.'
                          )}
                        </span>
                      </div>
                      {q.updatedNote && (
                        <div className="pt-2 border-t border-emerald-200/80 dark:border-[#00684A] text-xs sm:text-[13.5px]">
                          <span className="font-semibold text-emerald-900 dark:text-[#00ED64]">Updated Answer Note: </span>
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

      {/* Delete / Purge / Empty Trash Alert Confirmation Modal */}
      {confirmDialog && (
        <div
          className="no-print fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/55 dark:bg-[#001E2B]/80 backdrop-blur-[2px]"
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
            className="w-full max-w-md bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-2xl p-5 sm:p-6 shadow-2xl dark:shadow-none space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-[#2D1419] border border-rose-200 dark:border-[#FB7185]/50 text-rose-700 dark:text-[#FB7185] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                </span>
                <h4
                  id="bank-confirm-title"
                  className="font-display text-base font-bold text-slate-900 dark:text-[#E8EDEB]"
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
                className="w-8 h-8 rounded-lg text-slate-400 dark:text-[#8899A0] hover:text-slate-700 dark:hover:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#112733] flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p
              id="bank-confirm-desc"
              className="text-sm text-slate-600 dark:text-[#B8C7CC] leading-relaxed"
            >
              {confirmDialog.mode === 'trash'
                ? 'This question will be moved to Trash and hidden from your Question Bank, Practice, and Model Tests. You can restore it anytime from the Trash tab.'
                : confirmDialog.mode === 'purge'
                  ? 'This will permanently remove the question from Trash. This action cannot be undone.'
                  : `This will permanently delete all ${confirmDialog.count} question(s) in Trash. This action cannot be undone.`}
            </p>

            {confirmDialog.mode !== 'empty-trash' && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#112733] border border-slate-200 dark:border-[#244252] space-y-1">
                {confirmDialog.question.bcsBatch && (
                  <div className="text-[11px] font-medium text-slate-500 dark:text-[#8899A0]">
                    {confirmDialog.question.bcsBatch} · {SUBJECT_MAP[confirmDialog.question.subjectId]?.nameBn}
                  </div>
                )}
                <p className="text-xs font-medium text-slate-800 dark:text-[#E8EDEB] line-clamp-3 leading-relaxed">
                  <ShonarBanglaText text={confirmDialog.question.question} />
                </p>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmDialog(null)}
                className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-50 dark:hover:bg-[#18384A] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => void handleConfirmDialogAction()}
                className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 dark:bg-[#E11D48] dark:hover:bg-[#F43F5E] dark:text-white rounded-lg transition-colors cursor-pointer disabled:opacity-50"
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
          className="no-print fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 dark:bg-[#001E2B]/80 backdrop-blur-[2px]"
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
            className="w-full max-w-3xl max-h-[90dvh] overflow-y-auto bg-white dark:bg-[#0B2230] border border-slate-300 dark:border-[#1C3442] rounded-2xl p-4 sm:p-6 shadow-2xl dark:shadow-none space-y-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-[#1C3442]">
              <h4
                id="bank-editor-title"
                className="font-display text-base font-bold text-slate-950 dark:text-[#E8EDEB]"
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
                className="w-8 h-8 rounded-lg text-slate-500 dark:text-[#8899A0] hover:text-slate-950 dark:hover:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#112733] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {actionError && (
              <div className="px-3.5 py-2.5 rounded-xl text-xs font-medium bg-rose-50 text-rose-900 border border-rose-200 dark:bg-[#2D1419] dark:text-[#FFE4E6] dark:border-[#FB7185]/60">
                {actionError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Subject</span>
                <select
                  value={fSubject}
                  onChange={(e) => setFSubject(e.target.value as SubjectId)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-950 dark:text-[#E8EDEB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64]"
                >
                  {BCS_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameBn} ({s.nameEn})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Batch / Paper Label</span>
                <input
                  type="text"
                  required
                  value={fBatch}
                  onChange={(e) => setFBatch(e.target.value)}
                  placeholder="e.g. 46th BCS / PSC Non-Cadre"
                  className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-950 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Cycle Group</span>
                <select
                  value={fGroup}
                  onChange={(e) => setFGroup(e.target.value as BcsBatchGroup)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-950 dark:text-[#E8EDEB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64]"
                >
                  <option value="45th-50th">45th–50th BCS</option>
                  <option value="35th-44th">35th–44th BCS</option>
                  <option value="10th-34th">10th–34th BCS</option>
                  <option value="psc-non-cadre">PSC Non-BCS (Non-Cadre)</option>
                  <option value="other-exams">Other Exams (Bank, Primary, NTRCA, Judicial &amp; GK)</option>
                  <option value="live-mcq">Live MCQ Bank</option>
                  <option value="custom">Personal Bank</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Source Reference</span>
                <input
                  type="text"
                  value={fSource}
                  onChange={(e) => setFSource(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-950 dark:text-[#E8EDEB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64]"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Question Text</span>
              <textarea
                required
                rows={3}
                value={fQuestion}
                onChange={(e) => setFQuestion(e.target.value)}
                placeholder="Write question prompt in Bangla or English..."
                className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-950 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64] leading-relaxed"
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
                  <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">{item.label}</span>
                  <input
                    type="text"
                    required
                    value={item.val}
                    onChange={(e) => item.set(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-950 dark:text-[#E8EDEB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64]"
                  />
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Correct Answer</span>
                <select
                  value={fCorrect}
                  onChange={(e) => setFCorrect(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 text-sm font-shonar-bangla bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-950 dark:text-[#E8EDEB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64]"
                >
                  <option value={0}>Option (ক) A</option>
                  <option value={1}>Option (খ) B</option>
                  <option value={2}>Option (গ) C</option>
                  <option value={3}>Option (ঘ) D</option>
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">
                  Updated Answer Note (Optional)
                </span>
                <input
                  type="text"
                  value={fUpdatedNote}
                  onChange={(e) => setFUpdatedNote(e.target.value)}
                  placeholder="Updated fact if previous BCS/PSC answer changed..."
                  className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-950 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64]"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Explanation</span>
              <textarea
                rows={3}
                value={fExplanation}
                onChange={(e) => setFExplanation(e.target.value)}
                placeholder="Core rule or historical explanation..."
                className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-950 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] dark:focus:border-[#00ED64] leading-relaxed"
              />
            </label>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-slate-200 dark:border-[#1C3442]">
              <button
                type="button"
                disabled={savingForm}
                onClick={() => setEditorOpen(false)}
                className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingForm}
                className="min-h-[40px] sm:min-h-0 px-5 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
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
        isToolbarScrolledOut &&
        createPortal(
          <div className="no-print fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-6 right-3.5 sm:right-6 z-[45] flex flex-col items-end gap-2.5 pointer-events-none">
            {stickyPanelOpen && (
              <div
                role="dialog"
                aria-label={`${bankHeadingTitle} quick controls`}
                className="pointer-events-auto w-[min(92vw,460px)] max-h-[72dvh] overflow-y-auto overscroll-contain scrollbar-subtle rounded-2xl border border-slate-300 dark:border-[#244252] bg-white/98 dark:bg-[#0B2230]/98 backdrop-blur-md shadow-2xl dark:shadow-none p-4 space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-[#1C3442]">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-950 dark:text-[#E8EDEB] truncate">
                      {bankHeadingTitle}
                    </div>
                    <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#8899A0]">
                      {filteredQuestions.length.toLocaleString()} / {scopedQuestions.length.toLocaleString()} Qs
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStickyPanelOpen(false)}
                    aria-label="Close sticky controls"
                    className="w-8 h-8 rounded-lg border border-slate-200 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Quick Stream Switcher */}
                {onNavigate && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-[#8899A0]">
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
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#112733] dark:border-[#244252] dark:text-[#B8C7CC]'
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
                    className="w-4 h-4 text-slate-400 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                    className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-slate-50 dark:bg-[#112733] border border-slate-200 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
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
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-[#E8EDEB] cursor-pointer"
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
                    className="w-full h-9 px-2.5 text-xs font-medium bg-slate-50 dark:bg-[#112733] border border-slate-200 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] cursor-pointer"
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
                      setPage(0);
                      emitBankUrlSync({ batch: next });
                    }}
                    aria-label="Filter by exam cycle or paper"
                    className="w-full h-9 px-2.5 text-xs font-medium bg-slate-50 dark:bg-[#112733] border border-slate-200 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] cursor-pointer"
                  >
                    <option value="all">{inlineBatchAllLabel}</option>
                    {uniqueBatches.map((batch) => (
                      <option key={batch} value={batch}>
                        {batch} ({batchCounts[batch] ?? 0})
                      </option>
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
                          setPage(0);
                          emitBankUrlSync({ tab: tab.id, batch: 'all' });
                        }}
                        className={`px-2.5 py-1 text-[11.5px] rounded-lg border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#112733] dark:border-[#244252] dark:text-[#B8C7CC]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Read Filter & Show Answers */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-[#1C3442]">
                  {activeTab !== 'trash' && (
                    <div
                      role="group"
                      aria-label="Filter questions by read status"
                      className="inline-flex items-center rounded-lg border border-slate-200 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] p-0.5 text-[11px]"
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
                                ? 'bg-emerald-700 text-white font-semibold dark:bg-[#023430] dark:text-[#00ED64]'
                                : 'text-slate-600 dark:text-[#B8C7CC]'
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
                    className={`h-8 inline-flex items-center gap-1.5 px-2.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      showAllAnswers
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                        : 'bg-white border-slate-300/80 text-slate-800 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB]'
                    }`}
                  >
                    {showAllAnswers ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Quiz Mode</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]" aria-hidden="true" />
                        <span>Show Answers</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-[#1C3442]">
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
                      className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB] cursor-pointer"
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
                        className="text-xs font-semibold text-emerald-800 dark:text-[#00ED64] hover:underline cursor-pointer"
                      >
                        Clear ({mobileFilterBadgeCount})
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={scrollToTopOfBank}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-[#00ED64] hover:underline cursor-pointer"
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
                className={`min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold shadow-lg dark:shadow-none backdrop-blur-md transition-colors cursor-pointer ${
                  stickyPanelOpen
                    ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-[#00ED64] dark:border-[#00ED64] dark:text-[#001E2B]'
                    : 'bg-white/95 border-slate-300 text-slate-900 hover:border-emerald-600 dark:bg-[#0B2230]/95 dark:border-[#00684A] dark:text-[#E8EDEB] dark:hover:border-[#00ED64]'
                }`}
              >
                <SlidersHorizontal
                  className={`w-4 h-4 shrink-0 ${
                    stickyPanelOpen
                      ? 'text-white dark:text-[#001E2B]'
                      : 'text-emerald-700 dark:text-[#00ED64]'
                  }`}
                  aria-hidden="true"
                />
                <span>{stickyPanelOpen ? 'Close Controls' : 'Filters & Search'}</span>
                <span
                  aria-hidden="true"
                  className={stickyPanelOpen ? 'opacity-65' : 'text-slate-300 dark:text-[#244252]'}
                >
                  ·
                </span>
                <span className="font-mono-tabular">
                  {filteredQuestions.length.toLocaleString()} Qs
                </span>
                {mobileFilterBadgeCount > 0 && (
                  <span
                    className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded text-[10px] font-mono-tabular font-bold ${
                      stickyPanelOpen
                        ? 'bg-white/20 text-white dark:bg-[#001E2B]/15 dark:text-[#001E2B]'
                        : 'bg-emerald-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B]'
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
                className="min-h-[44px] w-11 rounded-xl border border-slate-300 dark:border-[#244252] bg-white/95 dark:bg-[#0B2230]/95 backdrop-blur-md shadow-lg dark:shadow-none text-slate-700 dark:text-[#B8C7CC] hover:text-emerald-800 dark:hover:text-[#00ED64] hover:border-emerald-600 dark:hover:border-[#00684A] inline-flex items-center justify-center transition-colors cursor-pointer"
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
          } right-4 sm:right-6 z-[65] max-w-sm px-4 py-3 rounded-xl border shadow-xl dark:shadow-none flex items-center justify-between gap-3 text-xs font-semibold ${
            floatingToast.type === 'err'
              ? 'bg-rose-50 border-rose-300 text-rose-950 dark:bg-[#2D1419] dark:border-[#FB7185] dark:text-[#FFE4E6]'
              : 'bg-emerald-950 border-emerald-700 text-white dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#E3FCF7]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {floatingToast.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 dark:text-[#00ED64]" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#FB7185]" />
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
