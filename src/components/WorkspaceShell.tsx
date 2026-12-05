'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  BookOpen,
  Briefcase,
  CheckSquare,
  Clock,
  CornerDownLeft,
  Database,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Globe,
  GraduationCap,
  Landmark,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { AccessStatusGate } from '@/src/components/AccessStatusGate';
import { AdminPanelView } from '@/src/components/AdminPanelView';
import { AuthGate } from '@/src/components/AuthGate';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { ModelTestView } from '@/src/components/ModelTestView';
import { NotesView } from '@/src/components/NotesView';
import { OverviewView } from '@/src/components/OverviewView';
import { PracticeView } from '@/src/components/PracticeView';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { QuestionBankPanel } from '@/src/components/QuestionBankPanel';
import { RecentView } from '@/src/components/RecentView';
import { SiteFooter } from '@/src/components/SiteFooter';
import { StudyLogView } from '@/src/components/StudyLogView';
import { SubjectBlogsView } from '@/src/components/SubjectBlogsView';
import { SyllabusView } from '@/src/components/SyllabusView';
import { ThemeToggle } from '@/src/components/ThemeToggle';
import { TopicBankView } from '@/src/components/TopicBankView';
import { WeeklyTestsView } from '@/src/components/WeeklyTestsView';
import { AuthProvider, useAuth } from '@/src/contexts/AuthContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import { BCS_SUBJECTS, CURATED_MCQ_BANK } from '@/src/data/bcsData';
import { STUDY_INFOGRAPHICS } from '@/src/data/studyInfographics';
import { BLOG_TOTAL_COUNT } from '@/src/data/subjectBlogs';
import {
  ALL_TOPIC_QUESTIONS,
  TOPIC_MODULES,
  TOPIC_TOTAL_COUNT,
  inferTopicSubjectByQuestionId,
} from '@/src/data/topicQuestions';
import { WEEKLY_MODEL_TESTS } from '@/src/data/weeklyModelTests';
import { ensureDailyDigestForToday } from '@/src/lib/dailyDigestSync';
import {
  seedQuestionBankToFirestore,
  subscribeApprovedUsers,
  subscribeSignupRequests,
  subscribeUserCollection,
  type ApprovedUserRecord,
  type BankQuestionRecord,
  type CustomQuestionRecord,
  type ModelTestResultRecord,
  type SignupRequestRecord,
  type StudyNoteRecord,
  type StudySessionRecord,
  type StudyTaskRecord,
} from '@/src/lib/bcsStore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import {
  LIVE_MCQ_07_OCT_2022_JSON_PATH,
  LIVE_MCQ_07_OCT_2022_PDF_PATH,
  LIVE_MCQ_18_NOV_2022_JSON_PATH,
  LIVE_MCQ_18_NOV_2022_PDF_PATH,
  normalizeExtractedLiveMcqJson,
} from '@/src/lib/liveMcqAttachment';
import {
  readLocalWorkspaceFallback,
  subscribeLocalWorkspaceFallback,
  type LocalWorkspaceFallbackState,
} from '@/src/lib/localWorkspaceFallback';
import {
  readLocalQuestionFlags,
  subscribeLocalQuestionFlags,
  type LocalQuestionFlags,
} from '@/src/lib/questionFlags';
import {
  buildWorkspacePathAndTitle,
  createDefaultWorkspaceRoute,
  parseWorkspaceUrl,
  type BankRouteState,
  type BlogsRouteState,
  type ModelTestRouteState,
  type NotesRouteState,
  type ParsedWorkspaceRoute,
  type PracticeRouteState,
  type RecentRouteState,
  type SyllabusRouteState,
  type TopicBankRouteState,
  type WeeklyTestsRouteState,
} from '@/src/lib/workspaceRoutes';
import type {
  AppView,
  McqQuestion,
  QuestionProgressRecord,
  SubjectId,
  SyllabusProgressRecord,
} from '@/src/types/bcs';

type NavGroup = 'core' | 'exams' | 'revision' | 'admin';
type NavIconColor = 'emerald' | 'teal' | 'sky' | 'violet' | 'amber' | 'rose';

interface NavItemConfig {
  id: AppView;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  group: NavGroup;
  iconColor: NavIconColor;
}

const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Overview',
    icon: LayoutDashboard,
    group: 'core',
    iconColor: 'emerald',
  },
  {
    id: 'recent',
    label: 'Recent Affairs',
    shortLabel: 'Recent',
    icon: Globe,
    group: 'core',
    iconColor: 'amber',
  },
  {
    id: 'question-bank',
    label: 'BCS Question Bank',
    shortLabel: 'BCS Bank',
    icon: Database,
    group: 'core',
    iconColor: 'sky',
  },
  {
    id: 'psc-question-bank',
    label: 'PSC Question Bank',
    shortLabel: 'PSC Bank',
    icon: Briefcase,
    group: 'core',
    iconColor: 'teal',
  },
  {
    id: 'other-question-bank',
    label: 'Other Exams Bank',
    shortLabel: 'Other Bank',
    icon: Landmark,
    group: 'core',
    iconColor: 'violet',
  },
  {
    id: 'live-mcq-bank',
    label: 'Live MCQ Bank',
    shortLabel: 'Live MCQ',
    icon: Layers,
    group: 'core',
    iconColor: 'rose',
  },
  {
    id: 'topic-bank',
    label: 'Topic Question Bank',
    shortLabel: 'Topics',
    icon: BookMarked,
    group: 'core',
    iconColor: 'emerald',
  },
  {
    id: 'subject-blogs',
    label: 'বিষয়ভিত্তিক ব্লগ',
    shortLabel: 'Blogs',
    icon: Newspaper,
    group: 'core',
    iconColor: 'teal',
  },
  {
    id: 'syllabus',
    label: 'Syllabus Tracker',
    shortLabel: 'Syllabus',
    icon: CheckSquare,
    group: 'core',
    iconColor: 'teal',
  },
  {
    id: 'practice',
    label: 'MCQ Practice',
    shortLabel: 'Practice',
    icon: BookOpen,
    group: 'exams',
    iconColor: 'violet',
  },
  {
    id: 'model-test',
    label: 'Model Test',
    shortLabel: 'Test',
    icon: Timer,
    group: 'exams',
    iconColor: 'amber',
  },
  {
    id: 'weekly-tests',
    label: 'Weekly Model Tests',
    shortLabel: 'Weekly PDFs',
    icon: FileSpreadsheet,
    group: 'exams',
    iconColor: 'sky',
  },
  {
    id: 'notes',
    label: 'Notes & Mistakes',
    shortLabel: 'Notes',
    icon: FileText,
    group: 'revision',
    iconColor: 'rose',
  },
  {
    id: 'study-log',
    label: 'Focus & Study Log',
    shortLabel: 'Focus',
    icon: Clock,
    group: 'revision',
    iconColor: 'teal',
  },
  {
    id: 'admin',
    label: 'Admin Panel',
    shortLabel: 'Admin',
    icon: ShieldCheck,
    group: 'admin',
    iconColor: 'emerald',
  },
];

const NAV_ICON_CHIP_STYLES: Record<NavIconColor, { box: string; icon: string }> = {
  emerald: {
    box: 'bg-emerald-50/90 border-emerald-200/80 group-hover:bg-emerald-100/90 group-hover:border-emerald-300/90 dark:bg-[#023430] dark:border-[#00684A] dark:group-hover:bg-[#00684A]/45 dark:group-hover:border-[#00ED64]/60',
    icon: 'text-emerald-700 dark:text-[#00ED64]',
  },
  teal: {
    box: 'bg-teal-50/90 border-teal-200/80 group-hover:bg-teal-100/90 group-hover:border-teal-300/90 dark:bg-[#072D32] dark:border-[#134E4A] dark:group-hover:bg-[#115E59]/45 dark:group-hover:border-teal-400/60',
    icon: 'text-teal-700 dark:text-[#2DD4BF]',
  },
  amber: {
    box: 'bg-amber-50/95 border-amber-200/85 group-hover:bg-amber-100/90 group-hover:border-amber-300/90 dark:bg-[#29200A] dark:border-[#78350F] dark:group-hover:bg-[#78350F]/45 dark:group-hover:border-[#FFC010]/60',
    icon: 'text-amber-700 dark:text-[#FFC010]',
  },
  sky: {
    box: 'bg-sky-50/95 border-sky-200/85 group-hover:bg-sky-100/90 group-hover:border-sky-300/90 dark:bg-[#0A273B] dark:border-[#1E40AF]/60 dark:group-hover:bg-[#1E3A8A]/45 dark:group-hover:border-sky-400/60',
    icon: 'text-sky-700 dark:text-[#38BDF8]',
  },
  violet: {
    box: 'bg-violet-50/95 border-violet-200/85 group-hover:bg-violet-100/90 group-hover:border-violet-300/90 dark:bg-[#22193B] dark:border-[#5B21B6]/60 dark:group-hover:bg-[#4C1D95]/45 dark:group-hover:border-violet-400/60',
    icon: 'text-violet-700 dark:text-[#C084FC]',
  },
  rose: {
    box: 'bg-rose-50/95 border-rose-200/85 group-hover:bg-rose-100/90 group-hover:border-rose-300/90 dark:bg-[#2D1419] dark:border-[#881337]/60 dark:group-hover:bg-[#881337]/45 dark:group-hover:border-rose-400/60',
    icon: 'text-rose-700 dark:text-[#FB7185]',
  },
};

function WorkspaceContent({ initialRoute }: { initialRoute?: ParsedWorkspaceRoute }) {
  const {
    user,
    profile,
    isAdmin,
    accessStatus,
    authLoading,
    profileReady,
    signOutUser,
  } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const initialResolvedRoute = initialRoute ?? createDefaultWorkspaceRoute('overview');
  const [routeState, setRouteState] = useState<ParsedWorkspaceRoute>(initialResolvedRoute);
  const routeStateRef = useRef<ParsedWorkspaceRoute>(routeState);
  routeStateRef.current = routeState;

  const [activeView, setActiveView] = useState<AppView>(initialResolvedRoute.view);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [practiceLaunch, setPracticeLaunch] = useState<{
    questions: McqQuestion[];
    label: string;
  } | null>(null);
  const [modelTestLaunch, setModelTestLaunch] = useState<{
    questions: McqQuestion[];
    label: string;
  } | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [quickJumpQuery, setQuickJumpQuery] = useState('');
  const [quickJumpCursor, setQuickJumpCursor] = useState(0);
  const quickJumpInputRef = useRef<HTMLInputElement | null>(null);

  const [syllabusItems, setSyllabusItems] = useState<
    (SyllabusProgressRecord & { id: string })[]
  >([]);
  const [questionProgItems, setQuestionProgItems] = useState<
    (QuestionProgressRecord & { id: string })[]
  >([]);
  const [bankQuestions, setBankQuestions] = useState<BankQuestionRecord[]>([]);
  const [bankLoaded, setBankLoaded] = useState(false);
  const [archiveQuestions, setArchiveQuestions] = useState<McqQuestion[]>([]);
  const [archiveLoadingByScope, setArchiveLoadingByScope] = useState<
    Record<'bcs' | 'psc' | 'other' | 'live-mcq', boolean>
  >({
    bcs: true,
    psc: true,
    other: true,
    'live-mcq': true,
  });
  const [archiveProgressByScope, setArchiveProgressByScope] = useState<
    Record<'bcs' | 'psc' | 'other' | 'live-mcq', { loaded: number; total: number }>
  >({
    bcs: { loaded: 0, total: 1 },
    psc: { loaded: 0, total: 1 },
    other: { loaded: 0, total: 4 },
    'live-mcq': { loaded: 0, total: 2 },
  });
  const [archiveErrorsByScope, setArchiveErrorsByScope] = useState<
    Record<'bcs' | 'psc' | 'other' | 'live-mcq', string | null>
  >({
    bcs: null,
    psc: null,
    other: null,
    'live-mcq': null,
  });
  const [archiveRetryToken, setArchiveRetryToken] = useState(0);
  const [customQuestions, setCustomQuestions] = useState<CustomQuestionRecord[]>([]);
  const [modelTests, setModelTests] = useState<ModelTestResultRecord[]>([]);
  const [notes, setNotes] = useState<StudyNoteRecord[]>([]);
  const [tasks, setTasks] = useState<StudyTaskRecord[]>([]);
  const [sessions, setSessions] = useState<StudySessionRecord[]>([]);
  const [signupRequests, setSignupRequests] = useState<SignupRequestRecord[]>([]);
  const [approvedUsers, setApprovedUsers] = useState<ApprovedUserRecord[]>([]);
  const [localQuestionFlags, setLocalQuestionFlags] = useState<
    Record<string, LocalQuestionFlags>
  >({});
  const [localFallback, setLocalFallback] = useState<LocalWorkspaceFallbackState>({
    bankOverrides: {},
    studyNotes: [],
    deletedNoteIds: [],
  });

  const seededForUidRef = useRef<string | null>(null);
  const dailyCheckUidRef = useRef<string | null>(null);
  const mainScrollRef = useRef<HTMLDivElement | null>(null);
  const archiveMapRef = useRef<Map<string, McqQuestion>>(new Map());
  const loadedArchiveKeysRef = useRef<Set<string>>(new Set());
  const preferredArchiveScopeRef = useRef<'bcs' | 'psc' | 'other' | 'live-mcq'>(
    initialResolvedRoute.view === 'other-question-bank'
      ? 'other'
      : initialResolvedRoute.view === 'psc-question-bank'
        ? 'psc'
        : initialResolvedRoute.view === 'live-mcq-bank'
          ? 'live-mcq'
          : 'bcs'
  );
  preferredArchiveScopeRef.current =
    activeView === 'other-question-bank'
      ? 'other'
      : activeView === 'psc-question-bank'
        ? 'psc'
        : activeView === 'live-mcq-bank'
          ? 'live-mcq'
          : 'bcs';

  type PullRefreshStage = 'idle' | 'pulling' | 'ready' | 'refreshing';
  const [pullStage, setPullStage] = useState<PullRefreshStage>('idle');
  const pullStageRef = useRef<PullRefreshStage>('idle');
  const pullContentRef = useRef<HTMLDivElement | null>(null);
  const pullIndicatorRef = useRef<HTMLDivElement | null>(null);
  const pullIconRef = useRef<HTMLSpanElement | null>(null);
  const pullResetTimerRef = useRef<number | null>(null);
  const pullGestureRef = useRef<{
    startX: number;
    startY: number;
    active: boolean;
    blocked: boolean;
    currentPull: number;
  } | null>(null);

  const PULL_THRESHOLD = 68;
  const MAX_PULL = 104;

  const setPullStageSafe = React.useCallback((next: PullRefreshStage) => {
    if (pullStageRef.current === next) return;
    pullStageRef.current = next;
    setPullStage(next);
  }, []);

  const applyPullVisual = React.useCallback((dist: number, animate: boolean) => {
    if (pullResetTimerRef.current !== null) {
      window.clearTimeout(pullResetTimerRef.current);
      pullResetTimerRef.current = null;
    }

    const contentEl = pullContentRef.current;
    const indicatorEl = pullIndicatorRef.current;
    const iconEl = pullIconRef.current;
    const transitionVal = animate ? 'transform 180ms ease-out, opacity 180ms ease-out' : 'none';

    if (contentEl) {
      contentEl.style.transition = animate ? 'transform 180ms ease-out' : 'none';
      if (dist > 0) {
        contentEl.style.transform = `translate3d(0, ${Math.round(dist * 0.55)}px, 0)`;
      } else {
        contentEl.style.transform = animate ? 'translate3d(0, 0, 0)' : '';
        if (animate) {
          pullResetTimerRef.current = window.setTimeout(() => {
            if (pullContentRef.current && pullStageRef.current === 'idle') {
              pullContentRef.current.style.transform = '';
              pullContentRef.current.style.transition = '';
            }
          }, 190);
        } else {
          contentEl.style.transition = '';
        }
      }
    }

    if (indicatorEl) {
      indicatorEl.style.transition = transitionVal;
      indicatorEl.style.opacity = dist > 4 ? String(Math.min(1, dist / 36)) : '0';
      indicatorEl.style.transform = `translate3d(0, ${Math.round(dist - 48)}px, 0)`;
    }

    if (iconEl) {
      iconEl.style.transform = `rotate(${Math.round(dist * 3.2)}deg)`;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (pullResetTimerRef.current !== null) {
        window.clearTimeout(pullResetTimerRef.current);
      }
    };
  }, []);

  const handleMainTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (
      typeof window === 'undefined' ||
      window.innerWidth >= 1024 ||
      mobileNavOpen ||
      pullStageRef.current === 'refreshing' ||
      e.touches.length !== 1
    ) {
      pullGestureRef.current = null;
      return;
    }
    const scrollEl = mainScrollRef.current;
    if (!scrollEl || scrollEl.scrollTop > 2) {
      pullGestureRef.current = null;
      return;
    }

    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        '[role="dialog"], [role="alertdialog"], #question-list-mobile-sidebar, input, textarea, select, iframe, [data-no-pull-refresh="true"]'
      )
    ) {
      pullGestureRef.current = null;
      return;
    }

    let node: HTMLElement | null = target;
    while (node && node !== scrollEl) {
      if (node.scrollTop > 1) {
        pullGestureRef.current = null;
        return;
      }
      node = node.parentElement;
    }

    const touch = e.touches[0];
    pullGestureRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      active: false,
      blocked: false,
      currentPull: 0,
    };
  };

  const handleMainTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const g = pullGestureRef.current;
    if (!g || g.blocked || pullStageRef.current === 'refreshing' || e.touches.length !== 1) {
      return;
    }
    const touch = e.touches[0];
    const dx = touch.clientX - g.startX;
    const dy = touch.clientY - g.startY;

    if (!g.active) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        g.blocked = true;
        return;
      }
      if (dy < -6) {
        g.blocked = true;
        return;
      }
      if (dy > 12 && dy > Math.abs(dx) * 1.35 && (mainScrollRef.current?.scrollTop ?? 0) <= 2) {
        g.active = true;
      } else {
        return;
      }
    }

    if ((mainScrollRef.current?.scrollTop ?? 0) > 2) {
      g.blocked = true;
      g.currentPull = 0;
      applyPullVisual(0, true);
      setPullStageSafe('idle');
      return;
    }

    const pull = Math.min(MAX_PULL, Math.max(0, Math.round((dy - 12) * 0.48)));
    g.currentPull = pull;
    applyPullVisual(pull, false);
    setPullStageSafe(pull >= PULL_THRESHOLD ? 'ready' : 'pulling');
  };

  const handleMainTouchEnd = () => {
    const g = pullGestureRef.current;
    pullGestureRef.current = null;
    if (!g || !g.active || pullStageRef.current === 'refreshing') {
      return;
    }

    if (g.currentPull >= PULL_THRESHOLD) {
      setPullStageSafe('refreshing');
      applyPullVisual(56, true);
      window.setTimeout(() => {
        window.location.reload();
      }, 150);
      pullResetTimerRef.current = window.setTimeout(() => {
        setPullStageSafe('idle');
        applyPullVisual(0, true);
      }, 4500);
    } else {
      applyPullVisual(0, true);
      setPullStageSafe('idle');
    }
  };

  // Load BCS, PSC Non-BCS, Other Exams & Live MCQ archives incrementally, prioritizing the active view
  useEffect(() => {
    let cancelled = false;
    type ArchiveScopeKey = 'bcs' | 'psc' | 'other' | 'live-mcq';
    interface ArchiveTask {
      key: string;
      scope: ArchiveScopeKey;
      url: string;
      transform?: (payload: unknown) => McqQuestion[];
    }

    const fetchWithTimeout = async (url: string, timeoutMs = 25000): Promise<unknown> => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return await res.json();
      } finally {
        window.clearTimeout(timer);
      }
    };

    const allTasks: ArchiveTask[] = [
      { key: 'bcs_archive', scope: 'bcs', url: '/data/bcs_archive.json' },
      { key: 'psc_archive', scope: 'psc', url: '/data/psc_non_bcs_archive.json' },
      { key: 'other_1', scope: 'other', url: '/data/other_exams_part1.json' },
      { key: 'other_2', scope: 'other', url: '/data/other_exams_part2.json' },
      { key: 'other_3', scope: 'other', url: '/data/other_exams_part3.json' },
      { key: 'other_4', scope: 'other', url: '/data/other_exams_part4.json' },
      {
        key: 'live_oct07',
        scope: 'live-mcq',
        url: LIVE_MCQ_07_OCT_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_07oct2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (07 Oct 2022)',
          }),
      },
      {
        key: 'live_nov18',
        scope: 'live-mcq',
        url: LIVE_MCQ_18_NOV_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_18nov2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (18 Nov 2022)',
          }),
      },
    ];

    const pendingTasks = allTasks.filter((t) => !loadedArchiveKeysRef.current.has(t.key));
    if (pendingTasks.length === 0) {
      setArchiveLoadingByScope({ bcs: false, psc: false, other: false, 'live-mcq': false });
      return;
    }

    const totalByScope: Record<ArchiveScopeKey, number> = {
      bcs: 1,
      psc: 1,
      other: 4,
      'live-mcq': 2,
    };
    const loadedCountByScope: Record<ArchiveScopeKey, number> = {
      bcs: 0,
      psc: 0,
      other: 0,
      'live-mcq': 0,
    };
    const remainingByScope: Record<ArchiveScopeKey, number> = {
      bcs: 0,
      psc: 0,
      other: 0,
      'live-mcq': 0,
    };
    const failedCountByScope: Record<ArchiveScopeKey, number> = {
      bcs: 0,
      psc: 0,
      other: 0,
      'live-mcq': 0,
    };

    allTasks.forEach((t) => {
      if (loadedArchiveKeysRef.current.has(t.key)) {
        loadedCountByScope[t.scope] += 1;
      } else {
        remainingByScope[t.scope] += 1;
      }
    });

    setArchiveLoadingByScope({
      bcs: remainingByScope.bcs > 0,
      psc: remainingByScope.psc > 0,
      other: remainingByScope.other > 0,
      'live-mcq': remainingByScope['live-mcq'] > 0,
    });
    setArchiveErrorsByScope({
      bcs: null,
      psc: null,
      other: null,
      'live-mcq': null,
    });
    setArchiveProgressByScope({
      bcs: { loaded: loadedCountByScope.bcs, total: totalByScope.bcs },
      psc: { loaded: loadedCountByScope.psc, total: totalByScope.psc },
      other: { loaded: loadedCountByScope.other, total: totalByScope.other },
      'live-mcq': { loaded: loadedCountByScope['live-mcq'], total: totalByScope['live-mcq'] },
    });

    const queue = [...pendingTasks];
    const takeNextTask = (): ArchiveTask | undefined => {
      if (queue.length === 0) return undefined;
      const preferred = preferredArchiveScopeRef.current;
      const idx = queue.findIndex((t) => t.scope === preferred);
      if (idx >= 0) {
        return queue.splice(idx, 1)[0];
      }
      return queue.shift();
    };

    const runWorker = async () => {
      while (!cancelled) {
        const task = takeNextTask();
        if (!task) return;

        try {
          const payload = await fetchWithTimeout(task.url);
          if (cancelled) return;
          const items = task.transform
            ? task.transform(payload)
            : Array.isArray(payload)
              ? (payload as McqQuestion[])
              : [];

          let addedNew = false;
          for (let i = 0; i < items.length; i += 1) {
            const item = items[i];
            if (item?.id && !archiveMapRef.current.has(item.id)) {
              archiveMapRef.current.set(item.id, item);
              addedNew = true;
            }
          }

          loadedArchiveKeysRef.current.add(task.key);
          loadedCountByScope[task.scope] += 1;

          if (addedNew) {
            const nextSnapshot = Array.from(archiveMapRef.current.values());
            React.startTransition(() => {
              if (!cancelled) {
                setArchiveQuestions(nextSnapshot);
              }
            });
          }
        } catch {
          if (!cancelled) {
            failedCountByScope[task.scope] += 1;
          }
        } finally {
          if (!cancelled) {
            remainingByScope[task.scope] = Math.max(0, remainingByScope[task.scope] - 1);
            const scopeDone = remainingByScope[task.scope] === 0;
            const scopeFailures = failedCountByScope[task.scope];
            setArchiveProgressByScope((prev) => ({
              ...prev,
              [task.scope]: {
                loaded: loadedCountByScope[task.scope],
                total: totalByScope[task.scope],
              },
            }));
            if (scopeDone) {
              setArchiveLoadingByScope((prev) => ({
                ...prev,
                [task.scope]: false,
              }));
              if (scopeFailures > 0) {
                setArchiveErrorsByScope((prev) => ({
                  ...prev,
                  [task.scope]:
                    scopeFailures === totalByScope[task.scope]
                      ? 'Could not load question archive. Check your connection and retry.'
                      : `${scopeFailures} archive part(s) failed to load. Some questions may be missing.`,
                }));
              }
            }
          }
        }
      }
    };

    void Promise.all([runWorker(), runWorker()]);

    return () => {
      cancelled = true;
    };
  }, [archiveRetryToken]);

  useEffect(() => {
    if (!user || !profileReady || accessStatus !== 'approved') {
      setSyllabusItems([]);
      setQuestionProgItems([]);
      setBankQuestions([]);
      setBankLoaded(false);
      setCustomQuestions([]);
      setModelTests([]);
      setNotes([]);
      setTasks([]);
      setSessions([]);
      setLocalQuestionFlags({});
      setLocalFallback({ bankOverrides: {}, studyNotes: [], deletedNoteIds: [] });
      seededForUidRef.current = null;
      return;
    }

    setLocalQuestionFlags(readLocalQuestionFlags(user.uid));
    setLocalFallback(readLocalWorkspaceFallback(user.uid));

    const bankPath = `users/${user.uid}/questionBank`;
    const bankQuery = query(
      collection(db, 'users', user.uid, 'questionBank'),
      where('userId', '==', user.uid)
    );
    const unsubBank = onSnapshot(
      bankQuery,
      (snapshot) => {
        const rows = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<BankQuestionRecord, 'id'>),
        }));
        setBankQuestions(rows);
        setBankLoaded(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, bankPath);
      }
    );

    const unsubs = [
      unsubBank,
      subscribeUserCollection<SyllabusProgressRecord & { id: string }>(
        user.uid,
        'syllabusProgress',
        setSyllabusItems
      ),
      subscribeUserCollection<QuestionProgressRecord & { id: string }>(
        user.uid,
        'questionProgress',
        setQuestionProgItems
      ),
      subscribeUserCollection<CustomQuestionRecord>(
        user.uid,
        'customQuestions',
        setCustomQuestions,
        'createdAt'
      ),
      subscribeUserCollection<ModelTestResultRecord>(
        user.uid,
        'modelTestResults',
        setModelTests,
        'createdAt'
      ),
      subscribeUserCollection<StudyNoteRecord>(
        user.uid,
        'studyNotes',
        setNotes,
        'updatedAt'
      ),
      subscribeUserCollection<StudyTaskRecord>(
        user.uid,
        'studyTasks',
        setTasks,
        'createdAt'
      ),
      subscribeUserCollection<StudySessionRecord>(
        user.uid,
        'studySessions',
        setSessions,
        'createdAt'
      ),
      subscribeLocalQuestionFlags(user.uid, setLocalQuestionFlags),
      subscribeLocalWorkspaceFallback(user.uid, setLocalFallback),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [user, profileReady, accessStatus]);

  useEffect(() => {
    if (!user || !isAdmin || accessStatus !== 'approved') {
      setSignupRequests([]);
      setApprovedUsers([]);
      return;
    }

    const unsubReqs = subscribeSignupRequests(setSignupRequests);
    const unsubApproved = subscribeApprovedUsers(setApprovedUsers);

    return () => {
      unsubReqs();
      unsubApproved();
    };
  }, [user, isAdmin, accessStatus]);

  // Automatically hydrate the user's Firestore questionBank with curated updated MCQs once
  useEffect(() => {
    if (!user || !profileReady || accessStatus !== 'approved' || !bankLoaded) return;
    if (seededForUidRef.current === user.uid) return;
    seededForUidRef.current = user.uid;

    const existingIds = new Set(bankQuestions.map((q) => q.id));
    const missingCount = CURATED_MCQ_BANK.filter((q) => !existingIds.has(q.id)).length;
    if (missingCount > 0) {
      void seedQuestionBankToFirestore(user.uid, CURATED_MCQ_BANK, existingIds);
    }
  }, [user, profileReady, accessStatus, bankLoaded, bankQuestions]);

  // Trigger daily current affairs collection once per day on approved session load
  useEffect(() => {
    if (!user || !profileReady || accessStatus !== 'approved') {
      dailyCheckUidRef.current = null;
      return;
    }
    if (dailyCheckUidRef.current === user.uid) return;
    dailyCheckUidRef.current = user.uid;

    void ensureDailyDigestForToday(user.uid, () => user.getIdToken()).catch(() => {
      // Surfacing configuration/network errors inside RecentView if opened
    });
  }, [user, profileReady, accessStatus]);

  const syllabusMap = useMemo(() => {
    const map: Record<string, SyllabusProgressRecord> = {};
    syllabusItems.forEach((item) => {
      map[item.topicId] = item;
    });
    return map;
  }, [syllabusItems]);

  const questionOverrides: Record<string, McqQuestion> = useMemo(() => {
    const map: Record<string, McqQuestion> = {};
    bankQuestions.forEach((bq) => {
      map[bq.id] = {
        id: bq.id,
        subjectId: bq.subjectId,
        question: bq.question,
        options: bq.options,
        correctIndex: bq.correctIndex,
        explanation: bq.explanation,
        source: bq.source,
        bcsBatch: bq.bcsBatch,
        batchGroup: bq.batchGroup,
        updatedNote: bq.updatedNote || undefined,
        isCustom: bq.isCustom,
        inDatabase: true,
      };
    });

    Object.values(localFallback.bankOverrides).forEach((bq) => {
      map[bq.id] = {
        id: bq.id,
        subjectId: bq.subjectId,
        question: bq.question,
        options: bq.options,
        correctIndex: bq.correctIndex,
        explanation: bq.explanation,
        source: bq.source,
        bcsBatch: bq.bcsBatch,
        batchGroup: bq.batchGroup,
        updatedNote: bq.updatedNote || undefined,
        isCustom: bq.isCustom,
        inDatabase: Boolean(map[bq.id]?.inDatabase),
      };
    });
    return map;
  }, [bankQuestions, localFallback.bankOverrides]);

  const mergedQuestions: McqQuestion[] = useMemo(() => {
    const dbById = new Map<string, McqQuestion>();
    const customFromDb: McqQuestion[] = [];

    bankQuestions.forEach((bq) => {
      const mapped = questionOverrides[bq.id];
      if (mapped) {
        dbById.set(bq.id, mapped);
        if (bq.isCustom) {
          customFromDb.push(mapped);
        }
      }
    });

    const localOverrideExtra: McqQuestion[] = [];
    Object.values(localFallback.bankOverrides).forEach((bq) => {
      const mapped = questionOverrides[bq.id];
      if (!mapped) return;
      const wasExisting = dbById.has(bq.id);
      dbById.set(bq.id, mapped);
      if (!wasExisting && bq.isCustom) {
        localOverrideExtra.push(mapped);
      }
    });

    const legacyCustom: McqQuestion[] = customQuestions
      .filter((cq) => !dbById.has(cq.id))
      .map((cq) => ({
        id: cq.id,
        subjectId: cq.subjectId,
        question: cq.question,
        options: cq.options,
        correctIndex: cq.correctIndex,
        explanation: cq.explanation,
        source: cq.source,
        bcsBatch: 'My Bank',
        batchGroup: 'custom',
        isCustom: true,
        inDatabase: true,
      }));

    const curatedMerged: McqQuestion[] = CURATED_MCQ_BANK.map(
      (q) => dbById.get(q.id) ?? { ...q, inDatabase: false }
    );

    const curatedIds = new Set(CURATED_MCQ_BANK.map((q) => q.id));
    const customMap = new Map<string, McqQuestion>();
    [...localOverrideExtra, ...customFromDb].forEach((q) => {
      if (!curatedIds.has(q.id)) {
        customMap.set(q.id, dbById.get(q.id) ?? q);
      }
    });
    const extraCustomDb = Array.from(customMap.values());
    const archiveIds = new Set(archiveQuestions.map((q) => q.id));
    const filteredExtraCustom = extraCustomDb.filter((q) => !archiveIds.has(q.id));

    const customAndCuratedIds = new Set<string>([
      ...curatedIds,
      ...filteredExtraCustom.map((q) => q.id),
      ...legacyCustom.map((q) => q.id),
    ]);
    const archiveMerged: McqQuestion[] = archiveQuestions
      .filter((q) => !customAndCuratedIds.has(q.id))
      .map((q) => dbById.get(q.id) ?? { ...q, inDatabase: false });

    return [...filteredExtraCustom, ...legacyCustom, ...curatedMerged, ...archiveMerged];
  }, [bankQuestions, localFallback.bankOverrides, questionOverrides, customQuestions, archiveQuestions]);

  const mergedNotes: StudyNoteRecord[] = useMemo(() => {
    const deletedSet = new Set(localFallback.deletedNoteIds);
    const byId = new Map<string, StudyNoteRecord>();
    notes.forEach((n) => {
      if (!deletedSet.has(n.id)) {
        byId.set(n.id, n);
      }
    });
    localFallback.studyNotes.forEach((ln) => {
      if (!deletedSet.has(ln.id)) {
        byId.set(ln.id, ln);
      }
    });
    return Array.from(byId.values());
  }, [notes, localFallback.studyNotes, localFallback.deletedNoteIds]);

  const questionProgressMap = useMemo(() => {
    const subjectById = new Map<string, SubjectId>();
    mergedQuestions.forEach((q) => {
      subjectById.set(q.id, q.subjectId);
    });
    ALL_TOPIC_QUESTIONS.forEach((q) => {
      subjectById.set(q.id, q.subjectId);
    });

    const map: Record<string, QuestionProgressRecord> = {};
    questionProgItems.forEach((item) => {
      const local = localQuestionFlags[item.questionId];
      map[item.questionId] = {
        ...item,
        isRead: local?.isRead ?? item.isRead,
        trashed: local?.trashed ?? item.trashed,
        purged: local?.purged ?? item.purged,
      };
    });

    Object.entries(localQuestionFlags).forEach(([qId, flags]) => {
      if (!map[qId]) {
        map[qId] = {
          userId: user?.uid ?? '',
          questionId: qId,
          subjectId: subjectById.get(qId) ?? inferTopicSubjectByQuestionId(qId) ?? 'bangla',
          attempts: 0,
          correctCount: 0,
          lastWrong: false,
          bookmarked: false,
          isRead: Boolean(flags.isRead),
          trashed: Boolean(flags.trashed),
          purged: Boolean(flags.purged),
        };
      }
    });

    return map;
  }, [questionProgItems, localQuestionFlags, mergedQuestions, user?.uid]);

  // Stabilize allQuestions & trashedQuestions so toggling read/bookmark never forces 49k-item recalculations
  const { trashedSignature, trashedSet, purgedSet } = useMemo(() => {
    const tIds: string[] = [];
    const pIds: string[] = [];
    Object.values(questionProgressMap).forEach((prog) => {
      if (prog.purged) {
        pIds.push(prog.questionId);
      } else if (prog.trashed) {
        tIds.push(prog.questionId);
      }
    });
    tIds.sort();
    pIds.sort();
    return {
      trashedSignature: `T:${tIds.join(',')}|P:${pIds.join(',')}`,
      trashedSet: new Set(tIds),
      purgedSet: new Set(pIds),
    };
  }, [questionProgressMap]);

  const { allQuestions, trashedQuestions } = useMemo(() => {
    const active: McqQuestion[] = [];
    const trashed: McqQuestion[] = [];
    mergedQuestions.forEach((q) => {
      if (purgedSet.has(q.id)) return;
      if (trashedSet.has(q.id)) {
        trashed.push(q);
      } else {
        active.push(q);
      }
    });
    return { allQuestions: active, trashedQuestions: trashed };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mergedQuestions, trashedSignature]);

  const mistakeCount = useMemo(
    () =>
      allQuestions.filter((q) => Boolean(questionProgressMap[q.id]?.lastWrong)).length,
    [allQuestions, questionProgressMap]
  );

  const pendingRequestCount = useMemo(
    () => signupRequests.filter((r) => r.status === 'pending').length,
    [signupRequests]
  );

  const todayFocusMinutes = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return sessions.reduce((total, ses) => {
      if (!ses.createdAt) return total;
      return ses.createdAt.toDate().toISOString().slice(0, 10) === todayStr
        ? total + ses.minutes
        : total;
    }, 0);
  }, [sessions]);

  const commitRoute = React.useCallback(
    (next: ParsedWorkspaceRoute, historyMode: 'push' | 'replace' | 'none' = 'push') => {
      routeStateRef.current = next;
      setRouteState(next);
      setActiveView(next.view);

      if (typeof window !== 'undefined' && user && accessStatus === 'approved') {
        const { url, title } = buildWorkspacePathAndTitle(next);
        if (document.title !== title) {
          document.title = title;
        }
        const currentUrl = `${window.location.pathname}${window.location.search}`;
        if (url !== currentUrl) {
          if (historyMode === 'push') {
            window.history.pushState(null, '', url);
          } else if (historyMode === 'replace') {
            window.history.replaceState(null, '', url);
          }
        }
      }
    },
    [user, accessStatus]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !user || accessStatus !== 'approved') return;
    if (profileReady && routeState.view === 'admin' && !isAdmin) {
      commitRoute({ ...routeStateRef.current, view: 'overview', isRoot: false }, 'replace');
      return;
    }
    const { title } = buildWorkspacePathAndTitle(routeState);
    if (document.title !== title) {
      document.title = title;
    }
  }, [routeState, user, accessStatus, profileReady, isAdmin, commitRoute]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const parsed = parseWorkspaceUrl(window.location.pathname, window.location.search);
      const resolved: ParsedWorkspaceRoute =
        parsed.view === 'admin' && profileReady && !isAdmin
          ? { ...parsed, view: 'overview', isRoot: false }
          : parsed;
      setPracticeLaunch(null);
      setModelTestLaunch(null);
      setMobileNavOpen(false);
      routeStateRef.current = resolved;
      setRouteState(resolved);
      setActiveView(resolved.view);
      if (user && accessStatus === 'approved') {
        const { title } = buildWorkspacePathAndTitle(resolved);
        document.title = title;
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isAdmin, profileReady, user, accessStatus]);

  const syncBankRoute = React.useCallback(
    (
      bankView: 'question-bank' | 'psc-question-bank' | 'other-question-bank' | 'live-mcq-bank',
      nextBank: BankRouteState,
      options?: { replace?: boolean }
    ) => {
      const prev = routeStateRef.current;
      if (prev.view !== bankView) return;
      commitRoute(
        { ...prev, isRoot: false, bank: nextBank },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitRoute]
  );

  const syncTopicBankRoute = React.useCallback(
    (nextTopicBank: TopicBankRouteState, options?: { replace?: boolean }) => {
      const prev = routeStateRef.current;
      if (prev.view !== 'topic-bank') return;
      commitRoute(
        { ...prev, isRoot: false, topicBank: nextTopicBank },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitRoute]
  );

  const syncBlogsRoute = React.useCallback(
    (nextBlogs: BlogsRouteState, options?: { replace?: boolean }) => {
      const prev = routeStateRef.current;
      if (prev.view !== 'subject-blogs') return;
      commitRoute(
        { ...prev, isRoot: false, subjectBlogs: nextBlogs },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitRoute]
  );

  const syncPracticeRoute = React.useCallback(
    (nextPractice: PracticeRouteState, options?: { replace?: boolean }) => {
      const prev = routeStateRef.current;
      if (prev.view !== 'practice') return;
      commitRoute(
        { ...prev, isRoot: false, practice: nextPractice },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitRoute]
  );

  const syncSyllabusRoute = React.useCallback(
    (nextSyllabus: SyllabusRouteState, options?: { replace?: boolean }) => {
      const prev = routeStateRef.current;
      if (prev.view !== 'syllabus') return;
      commitRoute(
        { ...prev, isRoot: false, syllabus: nextSyllabus },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitRoute]
  );

  const syncNotesRoute = React.useCallback(
    (nextNotes: NotesRouteState, options?: { replace?: boolean }) => {
      const prev = routeStateRef.current;
      if (prev.view !== 'notes') return;
      commitRoute(
        { ...prev, isRoot: false, notes: nextNotes },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitRoute]
  );

  const syncRecentRoute = React.useCallback(
    (nextRecent: RecentRouteState, options?: { replace?: boolean }) => {
      const prev = routeStateRef.current;
      if (prev.view !== 'recent') return;
      commitRoute(
        { ...prev, isRoot: false, recent: nextRecent },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitRoute]
  );

  const syncModelTestRoute = React.useCallback(
    (nextModelTest: ModelTestRouteState, options?: { replace?: boolean }) => {
      const prev = routeStateRef.current;
      if (prev.view !== 'model-test') return;
      commitRoute(
        { ...prev, isRoot: false, modelTest: nextModelTest },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitRoute]
  );

  const syncWeeklyTestsRoute = React.useCallback(
    (nextWeeklyTests: WeeklyTestsRouteState, options?: { replace?: boolean }) => {
      const prev = routeStateRef.current;
      if (prev.view !== 'weekly-tests') return;
      commitRoute(
        { ...prev, isRoot: false, weeklyTests: nextWeeklyTests },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitRoute]
  );

  const handleNavigate = (
    view: AppView,
    subjectFilter: SubjectId | 'all' = 'all',
    mode: 'all' | 'bookmarked' | 'mistakes' | 'custom' = 'all'
  ) => {
    setPracticeLaunch(null);
    setModelTestLaunch(null);
    setMobileNavOpen(false);
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

    const prev = routeStateRef.current;
    const next: ParsedWorkspaceRoute = {
      ...prev,
      view,
      isRoot: false,
    };

    if (
      view === 'question-bank' ||
      view === 'psc-question-bank' ||
      view === 'other-question-bank' ||
      view === 'live-mcq-bank'
    ) {
      next.bank = {
        subject: subjectFilter,
        tab: mode === 'bookmarked' || mode === 'custom' ? mode : 'all',
        readFilter: 'all',
        batch: 'all',
        query: '',
      };
    } else if (view === 'topic-bank') {
      next.topicBank = {
        topicId: TOPIC_MODULES[0]?.id ?? 'bd-constitution',
        subtopicId: 'all',
        readFilter: 'all',
        query: '',
      };
    } else if (view === 'subject-blogs') {
      next.subjectBlogs = {
        subjectSlug: 'all',
        postId: null,
        statusFilter: 'all',
        onlyTables: false,
        query: '',
      };
    } else if (view === 'syllabus') {
      next.syllabus = {
        subject: subjectFilter,
        status: 'all',
        query: '',
      };
    } else if (view === 'practice') {
      next.practice = {
        subject: subjectFilter,
        mode,
        style: 'mcq',
        batchGroup: 'all',
        query: '',
      };
    } else if (view === 'model-test') {
      next.modelTest = {
        mode:
          mode === 'mistakes'
            ? 'mistake_drill'
            : subjectFilter !== 'all'
              ? 'subject_test'
              : 'full_mock',
        subject: subjectFilter,
        batchGroup: 'all',
        batch: 'all',
      };
    } else if (view === 'notes') {
      next.notes = {
        tab: mode === 'mistakes' ? 'mistakes' : 'notes',
        subject: subjectFilter,
        query: '',
        infographicId: null,
      };
    } else if (view === 'recent') {
      next.recent = {
        date: null,
        subject: subjectFilter,
      };
    } else if (view === 'weekly-tests') {
      next.weeklyTests = {
        paperId: WEEKLY_MODEL_TESTS[0].id,
        page: 1,
      };
    }

    commitRoute(next, 'push');
  };

  const handleOpenInfographics = () => {
    setPracticeLaunch(null);
    setModelTestLaunch(null);
    setMobileNavOpen(false);
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

    const prev = routeStateRef.current;
    commitRoute(
      {
        ...prev,
        view: 'notes',
        isRoot: false,
        notes: {
          tab: 'infographics',
          subject: 'all',
          query: '',
          infographicId: STUDY_INFOGRAPHICS[0]?.id ?? null,
        },
      },
      'push'
    );
  };

  const handleOpenTopicFromBlog = (topicId: string) => {
    setPracticeLaunch(null);
    setModelTestLaunch(null);
    setMobileNavOpen(false);
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

    const prev = routeStateRef.current;
    commitRoute(
      {
        ...prev,
        view: 'topic-bank',
        isRoot: false,
        topicBank: {
          topicId,
          subtopicId: 'all',
          readFilter: 'all',
          query: '',
        },
      },
      'push'
    );
  };

  const handleLaunchPracticeSet = (questions: McqQuestion[], label: string) => {
    setPracticeLaunch({ questions, label });
    setMobileNavOpen(false);
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

    const prev = routeStateRef.current;
    commitRoute(
      {
        ...prev,
        view: 'practice',
        isRoot: false,
        practice: {
          subject: 'all',
          mode: 'all',
          style: 'mcq',
          batchGroup: 'all',
          query: '',
        },
      },
      'push'
    );
  };

  const handleLaunchModelTest = (questions: McqQuestion[], label: string) => {
    setModelTestLaunch({ questions, label });
    setMobileNavOpen(false);
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

    const prev = routeStateRef.current;
    commitRoute(
      {
        ...prev,
        view: 'model-test',
        isRoot: false,
        modelTest: {
          mode: 'full_mock',
          subject: 'all',
          batchGroup: 'all',
          batch: 'all',
        },
      },
      'push'
    );
  };

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickJumpOpen((prev) => {
          const next = !prev;
          if (next) {
            setQuickJumpQuery('');
            setQuickJumpCursor(0);
          }
          return next;
        });
      } else if (e.key === 'Escape' && quickJumpOpen) {
        e.preventDefault();
        setQuickJumpOpen(false);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [quickJumpOpen]);

  useEffect(() => {
    if (!quickJumpOpen) return;
    const t = window.setTimeout(() => {
      quickJumpInputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(t);
  }, [quickJumpOpen]);

  if (authLoading) {
    return (
      <div className="min-h-screen bcs-ambient-canvas flex items-center justify-center p-6">
        <div
          role="status"
          aria-label="Loading your BCS study workspace"
          className="relative w-24 h-24 flex items-center justify-center"
        >
          <span
            className="absolute inset-0 rounded-full border-[3px] border-emerald-500/15 dark:border-[#00684A]/40"
            aria-hidden="true"
          />
          <span
            className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-emerald-600 border-r-teal-500 dark:border-t-[#00ED64] dark:border-r-[#00684A] animate-spin"
            aria-hidden="true"
          />
          <img
            src="/icon.svg"
            alt="BCS Prep Desk"
            className="w-14 h-14 rounded-2xl shadow-md shadow-emerald-600/20 dark:shadow-none select-none"
          />
          <span className="sr-only">Loading your BCS study workspace...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate />;
  }

  if (accessStatus !== 'approved') {
    return <AccessStatusGate />;
  }

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeView)?.label ?? 'Overview';
  const displayName = profile?.displayName ?? user.displayName ?? 'Aspirant';
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'BP';

  const bcsQuestionCount = allQuestions.filter(
    (q) =>
      q.batchGroup !== 'psc-non-cadre' &&
      q.batchGroup !== 'other-exams' &&
      q.batchGroup !== 'live-mcq'
  ).length;
  const pscQuestionCount = allQuestions.filter((q) => q.batchGroup === 'psc-non-cadre').length;
  const otherQuestionCount = allQuestions.filter((q) => q.batchGroup === 'other-exams').length;
  const liveMcqQuestionCount = allQuestions.filter((q) => q.batchGroup === 'live-mcq').length;

  const navBadgeCount = (id: AppView): number | null => {
    if (id === 'notes' && mistakeCount > 0) return mistakeCount;
    if (id === 'question-bank' && bcsQuestionCount > 0) return bcsQuestionCount;
    if (id === 'psc-question-bank' && pscQuestionCount > 0) return pscQuestionCount;
    if (id === 'other-question-bank' && otherQuestionCount > 0) return otherQuestionCount;
    if (id === 'live-mcq-bank' && liveMcqQuestionCount > 0) return liveMcqQuestionCount;
    if (id === 'topic-bank' && TOPIC_TOTAL_COUNT > 0) return TOPIC_TOTAL_COUNT;
    if (id === 'subject-blogs' && BLOG_TOTAL_COUNT > 0) return BLOG_TOTAL_COUNT;
    if (id === 'weekly-tests') return WEEKLY_MODEL_TESTS.length;
    if (id === 'admin' && pendingRequestCount > 0) return pendingRequestCount;
    return null;
  };

  const renderNavButton = (item: NavItemConfig, isMobile = false) => {
    const Icon = item.icon;
    const isActive = activeView === item.id;
    const chip = NAV_ICON_CHIP_STYLES[item.iconColor];
    const badge = navBadgeCount(item.id);
    const collapsed = !isMobile && sidebarCollapsed;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavigate(item.id)}
        aria-current={isActive ? 'page' : undefined}
        title={collapsed ? item.label : undefined}
        aria-label={collapsed ? item.label : undefined}
        className={`relative group w-full rounded-xl flex items-center justify-between gap-2.5 overflow-hidden transition-colors duration-150 cursor-pointer whitespace-nowrap text-left ${
          isMobile ? 'px-2.5 py-2 text-[14px]' : 'px-[11px] py-[7px] text-[13.5px]'
        } ${
          isActive
            ? 'text-emerald-950 dark:text-[#E3FCF7] font-semibold'
            : 'text-slate-700 dark:text-[#B8C7CC] font-medium hover:text-slate-950 dark:hover:text-[#E8EDEB] hover:bg-slate-100/85 dark:hover:bg-[#132E3D]'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId={isMobile ? 'bcs-sidebar-active-mobile' : 'bcs-sidebar-active-desktop'}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-xl bg-emerald-500/14 border border-emerald-500/35 dark:bg-[#023430] dark:border-[#00684A]"
            aria-hidden="true"
          />
        )}

        <span className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1">
          <span
            className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-all duration-150 ${
              isActive
                ? 'bg-emerald-500/15 border-emerald-500/35 dark:bg-[#00ED64] dark:border-[#00ED64]'
                : `${chip.box} shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-none`
            }`}
          >
            <Icon
              className={`w-4 h-4 shrink-0 ${
                isActive ? 'text-emerald-800 dark:text-[#001E2B]' : chip.icon
              }`}
              aria-hidden="true"
            />
          </span>

          {isMobile ? (
            <span className="truncate">{item.label}</span>
          ) : (
            <span
              aria-hidden={collapsed || undefined}
              className={`truncate transition-[opacity,transform] duration-200 ${
                collapsed ? 'opacity-0 -translate-x-2 pointer-events-none' : 'opacity-100 translate-x-0'
              }`}
            >
              {item.label}
            </span>
          )}
        </span>

        {badge !== null && !collapsed && (
          <span
            className={`relative z-10 font-mono-tabular text-[11px] font-semibold shrink-0 ${
              item.id === 'notes'
                ? 'text-amber-800 dark:text-[#FFC010]'
                : isActive
                  ? 'text-emerald-800 dark:text-[#00ED64]'
                  : 'text-slate-600 dark:text-[#8899A0]'
            }`}
          >
            {badge}
          </span>
        )}
      </button>
    );
  };

  const renderGroupedNav = (isMobile = false) => {
    const groups: Array<{ id: NavGroup; label: string }> = [
      { id: 'core', label: 'Study Core' },
      { id: 'exams', label: 'Practice & Exams' },
      { id: 'revision', label: 'Revision & Focus' },
      ...(isAdmin ? [{ id: 'admin' as const, label: 'Administration' }] : []),
    ];
    const collapsed = !isMobile && sidebarCollapsed;

    return (
      <div className="space-y-3">
        {groups.map((grp, idx) => {
          const items = NAV_ITEMS.filter((i) => i.group === grp.id);
          return (
            <div
              key={grp.id}
              className={idx > 0 ? 'pt-2.5 border-t border-slate-200/85 dark:border-[#1C3442]' : ''}
            >
              {isMobile ? (
                <div className="px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-slate-600 dark:text-[#8899A0] truncate">
                  {grp.label}
                </div>
              ) : (
                <div
                  aria-hidden={collapsed || undefined}
                  className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ${
                    collapsed
                      ? 'grid-rows-[0fr] opacity-0 mb-0 pointer-events-none'
                      : 'grid-rows-[1fr] opacity-100 mb-1'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-2.5 pb-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-600 dark:text-[#8899A0] truncate whitespace-nowrap">
                      {grp.label}
                    </div>
                  </div>
                </div>
              )}
              <div className="space-y-0.5">{items.map((item) => renderNavButton(item, isMobile))}</div>
            </div>
          );
        })}
      </div>
    );
  };

  interface QuickJumpEntry {
    id: string;
    title: string;
    subtitle: string;
    badge?: string;
    run: () => void;
  }

  const quickJumpEntries: QuickJumpEntry[] = (() => {
    const entries: QuickJumpEntry[] = [
      ...(mistakeCount > 0
        ? [
            {
              id: 'action-mistakes',
              title: `Drill ${mistakeCount} Missed Questions`,
              subtitle: 'Immediate active recall on questions you missed previously',
              badge: 'Quick Action',
              run: () => handleNavigate('practice', 'all', 'mistakes'),
            },
          ]
        : []),
      {
        id: 'action-recent',
        title: "Today's Recent Affairs (বাংলা)",
        subtitle: 'Read daily news digest and practice fresh Bengali MCQs',
        badge: 'Daily',
        run: () => handleNavigate('recent'),
      },
      {
        id: 'action-theme',
        title: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to MongoDB Dark Mode',
        subtitle: 'Toggle high-comfort reading theme',
        badge: 'Theme',
        run: () => toggleTheme(),
      },
      ...NAV_ITEMS.filter((n) => n.group !== 'admin' || isAdmin).map((item) => ({
        id: `nav-${item.id}`,
        title: item.label,
        subtitle:
          item.group === 'core'
            ? 'Study Core module'
            : item.group === 'exams'
              ? 'Practice & Exam desk'
              : item.group === 'revision'
                ? 'Revision & Focus tool'
                : 'Workspace Administration',
        badge: navBadgeCount(item.id)?.toLocaleString(),
        run: () => handleNavigate(item.id),
      })),
      ...BCS_SUBJECTS.map((sub) => ({
        id: `practice-sub-${sub.id}`,
        title: `Practice · ${sub.nameBn}`,
        subtitle: `${sub.nameEn} (${sub.marks} marks)`,
        badge: 'Practice',
        run: () => handleNavigate('practice', sub.id, 'all'),
      })),
      ...BCS_SUBJECTS.map((sub) => ({
        id: `syllabus-sub-${sub.id}`,
        title: `Syllabus · ${sub.nameBn}`,
        subtitle: `${sub.nameEn} syllabus checklist`,
        badge: 'Syllabus',
        run: () => handleNavigate('syllabus', sub.id),
      })),
    ];

    const needle = quickJumpQuery.trim().toLowerCase();
    if (!needle) return entries.slice(0, 14);
    return entries
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(needle) ||
          entry.subtitle.toLowerCase().includes(needle) ||
          (entry.badge?.toLowerCase().includes(needle) ?? false)
      )
      .slice(0, 14);
  })();

  const safeQuickCursor =
    quickJumpEntries.length > 0 ? Math.min(quickJumpCursor, quickJumpEntries.length - 1) : 0;

  return (
    <div
      className={`h-dvh overflow-hidden w-full bcs-ambient-canvas text-slate-900 dark:text-[#E8EDEB] p-0 lg:p-3 flex flex-col gap-0 lg:grid ${
        sidebarCollapsed
          ? 'lg:grid-cols-[80px_minmax(0,1fr)]'
          : 'lg:grid-cols-[252px_minmax(0,1fr)]'
      } lg:grid-rows-[60px_minmax(0,1fr)] lg:gap-3 lg:transition-[grid-template-columns] lg:duration-[240ms] print:block print:h-auto print:overflow-visible print:p-0 print:bg-white`}
    >
      {/* GRID 1: Top-Left Brand Tile (Desktop) */}
      <div className="no-print hidden lg:flex lg:col-start-1 lg:row-start-1 h-[60px] shrink-0 items-center justify-start gap-2.5 px-[18px] overflow-hidden bg-white/95 dark:bg-[#0B2230]/95 backdrop-blur-xl rounded-2xl border border-slate-200/85 dark:border-[#1C3442] ring-1 ring-inset ring-white/75 dark:ring-0 shadow-[0_4px_20px_-12px_rgba(15,23,42,0.08)] dark:shadow-none z-30">
        <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:bg-none dark:bg-[#00ED64] text-white dark:text-[#001E2B] flex items-center justify-center shadow-sm shadow-emerald-600/20 dark:shadow-none shrink-0">
          <GraduationCap className="w-4 h-4" aria-hidden="true" />
        </span>
        <div
          aria-hidden={sidebarCollapsed || undefined}
          className={`min-w-0 flex-1 transition-[opacity,transform] duration-200 ${
            sidebarCollapsed ? 'opacity-0 -translate-x-2 pointer-events-none' : 'opacity-100 translate-x-0'
          }`}
        >
          <div className="font-display font-bold text-sm tracking-tight text-slate-900 dark:text-[#E8EDEB] truncate whitespace-nowrap">
            BCS Prep Desk
          </div>
          <div className="text-[11px] text-emerald-700 dark:text-[#00ED64] font-medium truncate whitespace-nowrap">
            Study Workspace
          </div>
        </div>
      </div>

      {/* GRID 2: Top-Right Workspace Header */}
      <header className="no-print lg:col-start-2 lg:row-start-1 min-h-[54px] lg:h-[60px] pt-[env(safe-area-inset-top)] lg:pt-0 shrink-0 bg-white/95 dark:bg-[#0B2230]/95 backdrop-blur-xl lg:rounded-2xl border-b lg:border border-slate-200/85 dark:border-[#1C3442] ring-1 ring-inset ring-white/75 dark:ring-0 shadow-[0_4px_20px_-12px_rgba(15,23,42,0.08)] dark:shadow-none px-2.5 sm:px-5 flex items-center justify-between gap-1.5 sm:gap-2.5 z-30">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          {activeView !== 'overview' ? (
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              aria-label="Back to Overview"
              title="Back to Overview"
              className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-slate-200/85 dark:border-[#244252] bg-slate-50/90 dark:bg-[#112733] hover:bg-slate-100 dark:hover:bg-[#18384A] text-slate-700 dark:text-[#E8EDEB] flex items-center justify-center transition-all active:scale-95 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <span className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:bg-none dark:bg-[#00ED64] text-white dark:text-[#001E2B] flex items-center justify-center shadow-sm shadow-emerald-600/20 dark:shadow-none shrink-0">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </span>
          )}

          <button
            type="button"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden lg:flex w-8 h-8 rounded-lg border border-slate-200/85 dark:border-[#244252] bg-slate-50/75 dark:bg-[#112733] hover:bg-slate-100 dark:hover:bg-[#18384A] text-slate-600 dark:text-[#B8C7CC] items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          <span className="hidden lg:block h-4 w-px bg-slate-200 dark:bg-[#1C3442]" aria-hidden="true" />

          <div className="min-w-0 flex flex-col lg:flex-row lg:items-baseline lg:gap-2.5">
            <AnimatePresence mode="wait">
              <motion.h1
                key={activeView}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="font-display font-bold lg:font-semibold text-slate-900 dark:text-[#E8EDEB] truncate text-sm sm:text-base lg:text-sm tracking-tight leading-tight"
              >
                {activeNavLabel}
              </motion.h1>
            </AnimatePresence>
            <span className="lg:hidden text-[10px] sm:text-[11px] text-slate-600 dark:text-[#8899A0] font-mono-tabular truncate leading-tight">
              {profile?.targetBcs ?? '47th BCS'} · {allQuestions.length} MCQs
            </span>
            <span className="hidden lg:inline text-xs text-slate-600 dark:text-[#8899A0] font-mono-tabular whitespace-nowrap">
              {profile?.targetBcs ?? '47th BCS'} · {allQuestions.length} MCQs
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setQuickJumpQuery('');
              setQuickJumpCursor(0);
              setQuickJumpOpen(true);
            }}
            aria-label="Quick jump to subject, bank, or action"
            title="Quick Jump (Ctrl+K)"
            className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-xl border border-slate-200/90 dark:border-[#244252] bg-slate-50/90 dark:bg-[#112733] hover:bg-slate-100 dark:hover:bg-[#18384A] hover:border-slate-300 dark:hover:border-[#00ED64]/45 text-xs text-slate-600 dark:text-[#B8C7CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-slate-500 dark:text-[#00ED64]" aria-hidden="true" />
            <span>Quick jump…</span>
            <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#244252] font-mono-tabular text-[10px] text-slate-500 dark:text-[#8899A0]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickJumpQuery('');
              setQuickJumpCursor(0);
              setQuickJumpOpen(true);
            }}
            aria-label="Quick jump search"
            title="Quick Jump"
            className="md:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-slate-200/85 dark:border-[#244252] bg-white dark:bg-[#112733] hover:bg-slate-100 dark:hover:bg-[#18384A] text-slate-700 dark:text-[#00ED64] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>

          {mistakeCount > 0 && (
            <>
              <button
                type="button"
                onClick={() => handleNavigate('practice', 'all', 'mistakes')}
                aria-label={`${mistakeCount} mistakes to review`}
                title={`${mistakeCount} mistakes to review`}
                className="lg:hidden relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-amber-200/90 dark:border-[#78350F] bg-amber-50/90 dark:bg-[#29200A] hover:bg-amber-100/80 dark:hover:bg-[#78350F]/55 text-amber-700 dark:text-[#FFC010] flex items-center justify-center transition-all active:scale-95 shrink-0 cursor-pointer"
              >
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-600 dark:bg-[#FFC010] text-white dark:text-[#001E2B] text-[9px] font-bold font-mono-tabular flex items-center justify-center ring-2 ring-white dark:ring-[#0B2230]">
                  {mistakeCount > 99 ? '99+' : mistakeCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('practice', 'all', 'mistakes')}
                aria-label={`${mistakeCount} mistakes to review`}
                className="hidden lg:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-amber-200/90 dark:border-[#78350F] bg-amber-50/85 dark:bg-[#29200A] hover:bg-amber-100/80 dark:hover:bg-[#78350F]/55 text-xs font-medium text-amber-800 dark:text-[#FEF3C7] transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFC010]" aria-hidden="true" />
                <span className="font-mono-tabular">{mistakeCount} Mistakes</span>
              </button>
            </>
          )}

          <div className="lg:hidden flex items-center gap-1 sm:gap-1.5">
            <ThemeToggle variant="icon" />
            <PWAInstallButton variant="icon" />
            <button
              type="button"
              onClick={() => handleNavigate('model-test')}
              aria-label="Start Model Test"
              title="Start Model Test"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:bg-none dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] flex items-center justify-center shadow-sm shadow-emerald-600/20 dark:shadow-none transition-all active:scale-95 shrink-0 cursor-pointer"
            >
              <Timer className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <ThemeToggle variant="compact" />
            <PWAInstallButton variant="compact" />
            <button
              type="button"
              onClick={() => handleNavigate('model-test')}
              className="h-9 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:bg-none dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold shadow-sm shadow-emerald-600/20 dark:shadow-none transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Model Test
            </button>
          </div>

          <button
            type="button"
            aria-label="Open workspace apps"
            title="Workspace Apps"
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-emerald-700 to-teal-700 dark:bg-none dark:bg-[#023430] dark:border dark:border-[#00684A] text-white dark:text-[#00ED64] text-[10px] sm:text-[11px] font-bold flex items-center justify-center shadow-2xs dark:shadow-none active:scale-95 transition-transform cursor-pointer shrink-0"
          >
            {initials}
            {isAdmin && pendingRequestCount > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 dark:bg-[#FFC010] ring-2 ring-white dark:ring-[#0B2230]"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </header>

      {/* GRID 3: Floating Left Sidebar (Desktop) */}
      <div className="no-print relative hidden lg:flex lg:col-start-1 lg:row-start-2 min-h-0 h-full z-30">
        <aside className="w-full h-full flex flex-col min-h-0 overflow-hidden bg-white/95 dark:bg-[#0B2230]/95 backdrop-blur-xl rounded-2xl border border-slate-200/85 dark:border-[#1C3442] ring-1 ring-inset ring-white/75 dark:ring-0 shadow-[0_4px_20px_-12px_rgba(15,23,42,0.08)] dark:shadow-none">
          <nav
            className="flex-1 min-h-0 px-2.5 py-3.5 overflow-y-auto overflow-x-hidden scrollbar-subtle"
            aria-label="Primary Workspace Navigation"
          >
            {renderGroupedNav(false)}
          </nav>

          <div className="border-t border-slate-200/75 dark:border-[#1C3442] p-2.5 space-y-2">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              title={sidebarCollapsed ? `${displayName} · ${profile?.targetBcs ?? '47th BCS'}` : undefined}
              className={`w-full text-left min-w-0 rounded-xl border px-[10px] py-2 flex items-center gap-2.5 overflow-hidden transition-colors cursor-pointer ${
                sidebarCollapsed
                  ? 'border-transparent bg-transparent hover:bg-slate-100/80 dark:hover:bg-[#132E3D]'
                  : 'border-slate-200/75 dark:border-[#1C3442] bg-slate-50/80 dark:bg-[#112733] hover:bg-slate-100/80 dark:hover:bg-[#18384A]'
              }`}
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-700 to-teal-700 dark:bg-none dark:bg-[#023430] dark:border dark:border-[#00684A] text-white dark:text-[#00ED64] text-[11px] font-bold flex items-center justify-center shadow-2xs dark:shadow-none shrink-0">
                {initials}
              </span>
              <div
                aria-hidden={sidebarCollapsed || undefined}
                className={`min-w-0 flex-1 transition-[opacity,transform] duration-200 ${
                  sidebarCollapsed ? 'opacity-0 -translate-x-2 pointer-events-none' : 'opacity-100 translate-x-0'
                }`}
              >
                <div className="text-[13px] font-semibold text-slate-900 dark:text-[#E8EDEB] truncate whitespace-nowrap flex items-center gap-1.5">
                  <span className="truncate">{displayName}</span>
                  {isAdmin && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] shrink-0">
                      Admin
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-[#8899A0] truncate whitespace-nowrap">
                  {profile?.targetBcs ?? '47th BCS'}
                </div>
              </div>
            </button>

            <ThemeToggle variant="sidebar" collapsed={sidebarCollapsed} />

            <PWAInstallButton variant="sidebar" collapsed={sidebarCollapsed} />

            <button
              type="button"
              onClick={signOutUser}
              title={sidebarCollapsed ? 'Sign out' : undefined}
              aria-label={sidebarCollapsed ? 'Sign out' : undefined}
              className="w-full h-9 px-3 rounded-xl border border-slate-300/80 dark:border-[#244252] bg-white dark:bg-[#112733] hover:bg-rose-50 dark:hover:bg-[#2D1419] hover:border-rose-300 dark:hover:border-rose-500/60 hover:text-rose-700 dark:hover:text-[#FFE4E6] text-xs font-medium text-slate-700 dark:text-[#B8C7CC] flex items-center justify-start gap-2.5 overflow-hidden transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span
                aria-hidden={sidebarCollapsed || undefined}
                className={`truncate transition-[opacity,transform] duration-200 ${
                  sidebarCollapsed ? 'opacity-0 -translate-x-2 pointer-events-none' : 'opacity-100 translate-x-0'
                }`}
              >
                Sign out
              </span>
            </button>
          </div>
        </aside>
      </div>

      {/* Quick Study Jump Command Palette */}
      <AnimatePresence>
        {quickJumpOpen && (
          <div
            data-no-question-swipe="true"
            className="no-print fixed inset-0 z-[75] flex items-start justify-center pt-[10vh] sm:pt-[12vh] px-3 sm:px-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickJumpOpen(false)}
              className="fixed inset-0 bg-slate-900/45 dark:bg-[#001E2B]/80 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Quick study jump"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.14 }}
              className="relative z-10 w-full max-w-xl rounded-2xl bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#244252] shadow-2xl dark:shadow-none overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-slate-200 dark:border-[#1C3442] flex items-center gap-2.5">
                <Search className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0" aria-hidden="true" />
                <input
                  ref={quickJumpInputRef}
                  type="text"
                  value={quickJumpQuery}
                  onChange={(e) => {
                    setQuickJumpQuery(e.target.value);
                    setQuickJumpCursor(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setQuickJumpCursor((c) =>
                        quickJumpEntries.length > 0 ? (c + 1) % quickJumpEntries.length : 0
                      );
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setQuickJumpCursor((c) =>
                        quickJumpEntries.length > 0
                          ? (c - 1 + quickJumpEntries.length) % quickJumpEntries.length
                          : 0
                      );
                    } else if (e.key === 'Enter' && quickJumpEntries[safeQuickCursor]) {
                      e.preventDefault();
                      setQuickJumpOpen(false);
                      quickJumpEntries[safeQuickCursor].run();
                    }
                  }}
                  placeholder="Jump to a module, subject practice, syllabus, or action…"
                  className="flex-1 bg-transparent text-sm text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuickJumpOpen(false)}
                  aria-label="Close quick jump"
                  className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-[#112733] text-[11px] font-mono-tabular text-slate-600 dark:text-[#8899A0] hover:text-slate-900 dark:hover:text-[#E8EDEB] cursor-pointer"
                >
                  ESC
                </button>
              </div>

              <div className="max-h-[58dvh] overflow-y-auto scrollbar-subtle divide-y divide-slate-100 dark:divide-[#1C3442]">
                {quickJumpEntries.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-slate-500 dark:text-[#8899A0]">
                    No matching modules or subjects found.
                  </div>
                ) : (
                  quickJumpEntries.map((entry, idx) => {
                    const selected = idx === safeQuickCursor;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onMouseEnter={() => setQuickJumpCursor(idx)}
                        onClick={() => {
                          setQuickJumpOpen(false);
                          entry.run();
                        }}
                        className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-emerald-50/90 dark:bg-[#023430]'
                            : 'hover:bg-slate-50 dark:hover:bg-[#132E3D]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-semibold truncate ${
                              selected
                                ? 'text-emerald-950 dark:text-[#E3FCF7]'
                                : 'text-slate-900 dark:text-[#E8EDEB]'
                            }`}
                          >
                            {entry.title}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-[#8899A0] truncate">
                            {entry.subtitle}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {entry.badge && (
                            <span
                              className={`text-[11px] font-mono-tabular font-semibold px-2 py-0.5 rounded-md ${
                                selected
                                  ? 'bg-emerald-100 text-emerald-900 dark:bg-[#00684A] dark:text-[#E3FCF7]'
                                  : 'bg-slate-100 text-slate-700 dark:bg-[#112733] dark:text-[#B8C7CC]'
                              }`}
                            >
                              {entry.badge}
                            </span>
                          )}
                          {selected && (
                            <CornerDownLeft className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]" />
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-2 border-t border-slate-200 dark:border-[#1C3442] bg-slate-50 dark:bg-[#112733] flex items-center justify-between text-[11px] text-slate-500 dark:text-[#8899A0]">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]" aria-hidden="true" />
                  <span>Fast student navigation across all banks &amp; subjects</span>
                </span>
                <span className="hidden sm:inline font-mono-tabular">↑↓ Navigate · ↵ Open</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Native Bottom Sheet Navigation */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div
            data-no-question-swipe="true"
            className="no-print fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/45 dark:bg-[#001E2B]/80 backdrop-blur-[2px]"
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.aside
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38 }}
              className="relative z-10 w-full max-h-[85dvh] bg-white dark:bg-[#0B2230] rounded-t-3xl border-t border-slate-200/90 dark:border-[#244252] flex flex-col shadow-2xl dark:shadow-none pb-[env(safe-area-inset-bottom)]"
            >
              <div className="pt-2.5 pb-1 flex justify-center shrink-0" aria-hidden="true">
                <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-[#244252]" />
              </div>

              <div className="px-4 py-3 border-b border-slate-200/80 dark:border-[#1C3442] flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-700 dark:bg-none dark:bg-[#023430] dark:border dark:border-[#00684A] text-white dark:text-[#00ED64] text-xs font-bold flex items-center justify-center shadow-sm dark:shadow-none shrink-0">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-slate-900 dark:text-[#E8EDEB] flex items-center gap-1.5">
                      <span className="truncate">{displayName}</span>
                      {isAdmin && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] shrink-0">
                          Admin
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-[#8899A0] truncate">
                      {profile?.targetBcs ?? '47th BCS'} · {allQuestions.length} Archive MCQs
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileNavOpen(false)}
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-[#112733] dark:border dark:border-[#244252] text-slate-600 dark:text-[#B8C7CC] hover:bg-slate-200 dark:hover:bg-[#18384A] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {(() => {
                const goal = profile?.dailyGoalMinutes ?? 240;
                const pct = Math.min(100, Math.round((todayFocusMinutes / goal) * 100));
                return (
                  <div className="px-4 py-2.5 bg-slate-50/80 dark:bg-[#112733] border-b border-slate-200/75 dark:border-[#1C3442] flex items-center gap-3 shrink-0">
                    <span className="text-[11px] font-medium text-slate-600 dark:text-[#B8C7CC] whitespace-nowrap">
                      Today&apos;s Focus
                    </span>
                    <div className="flex-1 h-1.5 rounded-full bg-slate-200/80 dark:bg-[#1C3442] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 dark:bg-none dark:bg-[#00ED64] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-tabular text-[11px] font-semibold text-emerald-700 dark:text-[#00ED64] whitespace-nowrap">
                      {todayFocusMinutes}m / {goal}m
                    </span>
                  </div>
                );
              })()}

              <nav className="p-4 overflow-y-auto space-y-5" aria-label="Workspace Apps">
                <div className="grid grid-cols-3 min-[360px]:grid-cols-4 gap-3">
                  {NAV_ITEMS.filter((item) => item.group !== 'admin' || isAdmin).map((item) => {
                    const Icon = item.icon;
                    const isActive = activeView === item.id;
                    const chip = NAV_ICON_CHIP_STYLES[item.iconColor];
                    const badge = navBadgeCount(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavigate(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        aria-label={item.label}
                        className="group flex flex-col items-center gap-1.5 py-1.5 px-1 rounded-2xl transition-transform active:scale-92 cursor-pointer"
                      >
                        <span
                          className={`relative w-13 h-13 rounded-2xl border flex items-center justify-center transition-all ${
                            isActive
                              ? 'bg-gradient-to-br from-emerald-600 to-teal-700 border-emerald-500 text-white shadow-md shadow-emerald-600/25 ring-2 ring-emerald-500/25 dark:bg-none dark:bg-[#00ED64] dark:text-[#001E2B] dark:border-[#00ED64] dark:ring-[#00ED64]/30'
                              : `${chip.box} shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_2px_8px_-4px_rgba(15,23,42,0.1)] dark:shadow-none`
                          }`}
                        >
                          <Icon
                            className={`w-6 h-6 ${
                              isActive ? 'text-white dark:text-[#001E2B]' : chip.icon
                            }`}
                            aria-hidden="true"
                          />
                          {badge !== null && (
                            <span
                              className={`absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full font-mono-tabular text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#0B2230] ${
                                item.id === 'notes' || item.id === 'admin'
                                  ? 'bg-amber-500 text-white dark:bg-[#FFC010] dark:text-[#001E2B]'
                                  : 'bg-slate-800 text-white dark:bg-[#132E3D] dark:text-[#E8EDEB] dark:border dark:border-[#244252]'
                              }`}
                            >
                              {badge > 999 ? `${Math.floor(badge / 1000)}k+` : badge}
                            </span>
                          )}
                        </span>
                        <span
                          className={`text-[11px] leading-tight text-center truncate max-w-full ${
                            isActive
                              ? 'font-bold text-emerald-800 dark:text-[#00ED64]'
                              : 'font-medium text-slate-600 dark:text-[#B8C7CC]'
                          }`}
                        >
                          {item.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-[#1C3442] flex items-center justify-around gap-2">
                  {mistakeCount > 0 && (
                    <button
                      type="button"
                      onClick={() => handleNavigate('practice', 'all', 'mistakes')}
                      aria-label={`Review ${mistakeCount} mistakes`}
                      title="Mistakes Drill"
                      className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                    >
                      <span className="relative w-10 h-10 rounded-xl border border-amber-200/90 dark:border-[#78350F] bg-amber-50 dark:bg-[#29200A] text-amber-700 dark:text-[#FFC010] flex items-center justify-center">
                        <AlertCircle className="w-4 h-4" aria-hidden="true" />
                        <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-600 dark:bg-[#FFC010] text-white dark:text-[#001E2B] text-[9px] font-bold font-mono-tabular flex items-center justify-center ring-2 ring-white dark:ring-[#0B2230]">
                          {mistakeCount > 99 ? '99+' : mistakeCount}
                        </span>
                      </span>
                      <span className="text-[10px] font-medium text-slate-600 dark:text-[#B8C7CC]">
                        Mistakes
                      </span>
                    </button>
                  )}

                  <div className="flex flex-col items-center gap-1">
                    <ThemeToggle variant="icon" />
                    <span className="text-[10px] font-medium text-slate-600 dark:text-[#B8C7CC]">
                      Theme
                    </span>
                  </div>

                  <div className="flex flex-col items-center gap-1 empty:hidden">
                    <PWAInstallButton variant="icon" />
                  </div>

                  <button
                    type="button"
                    onClick={signOutUser}
                    aria-label="Sign out of workspace"
                    title="Sign out"
                    className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className="w-9 h-9 rounded-xl border border-rose-200/90 dark:border-[#881337]/60 bg-rose-50/90 dark:bg-[#2D1419] hover:bg-rose-100 dark:hover:bg-[#881337]/45 text-rose-700 dark:text-[#FB7185] flex items-center justify-center">
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="text-[10px] font-medium text-slate-600 dark:text-[#B8C7CC]">
                      Sign out
                    </span>
                  </button>
                </div>
              </nav>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* GRID 4: Scrollable Main Workspace Container */}
      <main
        data-surface="app"
        className="relative lg:col-start-2 lg:row-start-2 min-w-0 min-h-0 w-full flex-1 flex flex-col lg:px-5 lg:bg-white/95 dark:lg:bg-[#0B2230]/95 lg:backdrop-blur-xl lg:rounded-2xl lg:border lg:border-slate-200/85 dark:lg:border-[#1C3442] lg:ring-1 lg:ring-inset lg:ring-white/75 dark:lg:ring-0 lg:shadow-[0_4px_20px_-12px_rgba(15,23,42,0.08)] dark:lg:shadow-none overflow-hidden print:block print:overflow-visible print:border-0 print:shadow-none print:p-0"
      >
        {/* Mobile Pull-to-Refresh Indicator */}
        <div
          ref={pullIndicatorRef}
          aria-live="polite"
          style={{ opacity: 0, transform: 'translate3d(0, -48px, 0)' }}
          className="no-print lg:hidden pointer-events-none absolute top-0 inset-x-0 z-20 flex justify-center"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-[#0B2230] border border-slate-200/90 dark:border-[#244252] shadow-md dark:shadow-none text-xs font-semibold text-slate-800 dark:text-[#E8EDEB]">
            <span ref={pullIconRef} className="inline-flex items-center justify-center">
              <RefreshCw
                className={`w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64] ${
                  pullStage === 'refreshing' ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
            </span>
            <span>
              {pullStage === 'refreshing'
                ? 'Reloading...'
                : pullStage === 'ready'
                  ? 'Release to reload'
                  : 'Pull down to reload'}
            </span>
          </div>
        </div>

        <div
          ref={mainScrollRef}
          onTouchStart={handleMainTouchStart}
          onTouchMove={handleMainTouchMove}
          onTouchEnd={handleMainTouchEnd}
          onTouchCancel={handleMainTouchEnd}
          className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain scrollbar-subtle px-3 py-3.5 sm:px-5 sm:py-5 lg:px-1 lg:py-5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-5 print:overflow-visible print:p-0"
        >
          <div ref={pullContentRef} className="w-full">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14 }}
              className="w-full"
            >
            {activeView === 'overview' && (
              <OverviewView
                allQuestions={allQuestions}
                trashedQuestions={trashedQuestions}
                dbSyncedCount={bankQuestions.length}
                syllabusProgress={syllabusMap}
                questionProgress={questionProgressMap}
                modelTests={modelTests}
                tasks={tasks}
                sessions={sessions}
                onNavigate={handleNavigate}
                onLaunchPracticeSet={handleLaunchPracticeSet}
                onLaunchModelTest={handleLaunchModelTest}
              />
            )}
            {activeView === 'recent' && (
              <RecentView
                initialDate={routeState.recent.date}
                initialSubject={routeState.recent.subject}
                onUrlSync={syncRecentRoute}
                onLaunchPracticeSet={handleLaunchPracticeSet}
                onLaunchModelTest={handleLaunchModelTest}
              />
            )}
            {activeView === 'question-bank' && (
              <div className="space-y-4 sm:space-y-5">
                <div className="no-print hidden lg:block">
                  <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#E8EDEB]">
                    BCS Question Bank
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-[#9FB1B8] mt-1">
                    Search 10th–50th BCS Preliminary questions, review updated statutory answers,
                    edit records, or import and export JSON backups.
                  </p>
                </div>
                <QuestionBankPanel
                  key="bcs"
                  bankScope="bcs"
                  allQuestions={allQuestions}
                  trashedQuestions={trashedQuestions}
                  questionProgress={questionProgressMap}
                  dbSyncedCount={bankQuestions.length}
                  isLoadingArchives={archiveLoadingByScope.bcs}
                  archiveProgress={archiveProgressByScope.bcs}
                  archiveError={archiveErrorsByScope.bcs}
                  onRetryArchives={() => setArchiveRetryToken((t) => t + 1)}
                  routeState={routeState.bank}
                  onUrlSync={(nextBank, opts) =>
                    syncBankRoute('question-bank', nextBank, opts)
                  }
                  onNavigate={handleNavigate}
                  onLaunchPracticeSet={handleLaunchPracticeSet}
                  onLaunchModelTest={handleLaunchModelTest}
                />
              </div>
            )}
            {activeView === 'psc-question-bank' && (
              <div className="space-y-4 sm:space-y-5">
                <div className="no-print hidden lg:block">
                  <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#E8EDEB]">
                    PSC Non-Cadre Question Bank
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-[#9FB1B8] mt-1">
                    Search BPSC Non-Cadre recruitment questions across ATEO, Govt Secondary Teacher,
                    Senior Staff Nurse, SAE, Sub-Registrar, Auditor, Food Inspector, and Officer exams.
                  </p>
                </div>
                <QuestionBankPanel
                  key="psc"
                  bankScope="psc"
                  allQuestions={allQuestions}
                  trashedQuestions={trashedQuestions}
                  questionProgress={questionProgressMap}
                  dbSyncedCount={bankQuestions.length}
                  isLoadingArchives={archiveLoadingByScope.psc}
                  archiveProgress={archiveProgressByScope.psc}
                  archiveError={archiveErrorsByScope.psc}
                  onRetryArchives={() => setArchiveRetryToken((t) => t + 1)}
                  routeState={routeState.bank}
                  onUrlSync={(nextBank, opts) =>
                    syncBankRoute('psc-question-bank', nextBank, opts)
                  }
                  onNavigate={handleNavigate}
                  onLaunchPracticeSet={handleLaunchPracticeSet}
                  onLaunchModelTest={handleLaunchModelTest}
                />
              </div>
            )}
            {activeView === 'other-question-bank' && (
              <div className="space-y-3.5 sm:space-y-4">
                <div className="no-print hidden lg:flex items-baseline justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-[#E8EDEB]">
                      Other Competitive Exams Bank
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-[#9FB1B8] mt-0.5">
                      Bank &amp; Bima, Primary (DPE), NTRCA, Judicial &amp; Law, Ministries, and Global GK Digest.
                    </p>
                  </div>
                </div>
                <QuestionBankPanel
                  key="other"
                  bankScope="other"
                  allQuestions={allQuestions}
                  trashedQuestions={trashedQuestions}
                  questionProgress={questionProgressMap}
                  dbSyncedCount={bankQuestions.length}
                  isLoadingArchives={archiveLoadingByScope.other}
                  archiveProgress={archiveProgressByScope.other}
                  archiveError={archiveErrorsByScope.other}
                  onRetryArchives={() => setArchiveRetryToken((t) => t + 1)}
                  routeState={routeState.bank}
                  onUrlSync={(nextBank, opts) =>
                    syncBankRoute('other-question-bank', nextBank, opts)
                  }
                  onNavigate={handleNavigate}
                  onLaunchPracticeSet={handleLaunchPracticeSet}
                  onLaunchModelTest={handleLaunchModelTest}
                />
              </div>
            )}
            {activeView === 'live-mcq-bank' && (
              <div className="space-y-4 sm:space-y-5">
                <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                  <div className="hidden lg:block">
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#E8EDEB]">
                      Live MCQ Question Bank
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-[#9FB1B8] mt-1">
                      Separate dedicated bank for the Live MCQ Free Weekly Model Tests (07 October &amp; 18 November 2022)
                      with 400 BCS Preliminary MCQs, full explanations, and original PDF references.
                    </p>
                  </div>
                  <div className="bcs-slide-bar gap-2 sm:flex-wrap self-start sm:self-auto shrink-0">
                    <a
                      href={LIVE_MCQ_07_OCT_2022_PDF_PATH}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-[#881337]/60 bg-rose-50 dark:bg-[#2D1419] hover:bg-rose-100 dark:hover:bg-[#881337]/45 text-xs font-semibold text-rose-900 dark:text-[#FFE4E6] transition-colors whitespace-nowrap shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5 dark:text-[#FB7185]" aria-hidden="true" />
                      <span>PDF (07 Oct 2022)</span>
                    </a>
                    <a
                      href={LIVE_MCQ_18_NOV_2022_PDF_PATH}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-[#881337]/60 bg-rose-50 dark:bg-[#2D1419] hover:bg-rose-100 dark:hover:bg-[#881337]/45 text-xs font-semibold text-rose-900 dark:text-[#FFE4E6] transition-colors whitespace-nowrap shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5 dark:text-[#FB7185]" aria-hidden="true" />
                      <span>PDF (18 Nov 2022)</span>
                    </a>
                  </div>
                </div>
                <QuestionBankPanel
                  key="live-mcq"
                  bankScope="live-mcq"
                  allQuestions={allQuestions}
                  trashedQuestions={trashedQuestions}
                  questionProgress={questionProgressMap}
                  dbSyncedCount={bankQuestions.length}
                  isLoadingArchives={archiveLoadingByScope['live-mcq']}
                  archiveProgress={archiveProgressByScope['live-mcq']}
                  archiveError={archiveErrorsByScope['live-mcq']}
                  onRetryArchives={() => setArchiveRetryToken((t) => t + 1)}
                  routeState={routeState.bank}
                  onUrlSync={(nextBank, opts) =>
                    syncBankRoute('live-mcq-bank', nextBank, opts)
                  }
                  onNavigate={handleNavigate}
                  onLaunchPracticeSet={handleLaunchPracticeSet}
                  onLaunchModelTest={handleLaunchModelTest}
                />
              </div>
            )}
            {activeView === 'topic-bank' && (
              <TopicBankView
                questionProgress={questionProgressMap}
                questionOverrides={questionOverrides}
                routeState={routeState.topicBank}
                onUrlSync={syncTopicBankRoute}
                onLaunchPracticeSet={handleLaunchPracticeSet}
                onLaunchModelTest={handleLaunchModelTest}
              />
            )}
            {activeView === 'subject-blogs' && (
              <SubjectBlogsView
                routeState={routeState.subjectBlogs}
                questionOverrides={questionOverrides}
                questionProgress={questionProgressMap}
                onUrlSync={syncBlogsRoute}
                onOpenTopicBank={handleOpenTopicFromBlog}
              />
            )}
            {activeView === 'syllabus' && (
              <SyllabusView
                syllabusProgress={syllabusMap}
                initialSubject={routeState.syllabus.subject}
                initialStatus={routeState.syllabus.status}
                initialQuery={routeState.syllabus.query}
                onUrlSync={syncSyllabusRoute}
                allQuestions={allQuestions}
                onPracticeSubject={(subId) => handleNavigate('practice', subId, 'all')}
                onOpenInfographic={handleOpenInfographics}
              />
            )}
            {activeView === 'practice' && (
              <PracticeView
                allQuestions={allQuestions}
                questionOverrides={questionOverrides}
                questionProgress={questionProgressMap}
                initialSubject={routeState.practice.subject}
                initialMode={routeState.practice.mode}
                initialStyle={routeState.practice.style}
                initialBatchGroup={routeState.practice.batchGroup}
                initialQuery={routeState.practice.query}
                onUrlSync={syncPracticeRoute}
                launchQuestions={practiceLaunch?.questions ?? null}
                launchLabel={practiceLaunch?.label ?? null}
                onClearLaunch={() => setPracticeLaunch(null)}
              />
            )}
            {activeView === 'model-test' && (
              <ModelTestView
                allQuestions={allQuestions}
                questionProgress={questionProgressMap}
                modelTests={modelTests}
                initialMode={routeState.modelTest.mode}
                initialSubject={routeState.modelTest.subject}
                initialBatchGroup={routeState.modelTest.batchGroup}
                initialBatch={routeState.modelTest.batch}
                onUrlSync={syncModelTestRoute}
                launchQuestions={modelTestLaunch?.questions ?? null}
                launchLabel={modelTestLaunch?.label ?? null}
                onClearLaunch={() => setModelTestLaunch(null)}
              />
            )}
            {activeView === 'weekly-tests' && (
              <WeeklyTestsView
                initialPaperId={routeState.weeklyTests.paperId}
                initialPage={routeState.weeklyTests.page}
                allQuestions={allQuestions}
                onUrlSync={syncWeeklyTestsRoute}
                onOpenNotes={() => handleNavigate('notes')}
                onLaunchPracticeSet={handleLaunchPracticeSet}
                onLaunchModelTest={handleLaunchModelTest}
              />
            )}
            {activeView === 'notes' && (
              <NotesView
                notes={mergedNotes}
                allQuestions={allQuestions}
                questionOverrides={questionOverrides}
                questionProgress={questionProgressMap}
                initialTab={routeState.notes.tab}
                initialSubject={routeState.notes.subject}
                initialQuery={routeState.notes.query}
                initialInfographicId={routeState.notes.infographicId}
                onUrlSync={syncNotesRoute}
                onNavigatePractice={handleNavigate}
                onLaunchPracticeSet={handleLaunchPracticeSet}
              />
            )}
            {activeView === 'study-log' && <StudyLogView sessions={sessions} />}
            {activeView === 'admin' && isAdmin && (
              <AdminPanelView
                signupRequests={signupRequests}
                approvedUsers={approvedUsers}
              />
            )}
            </motion.div>

            <SiteFooter
              variant="workspace"
              activeView={activeView}
              targetBcs={profile?.targetBcs ?? '47th BCS'}
              totalQuestions={allQuestions.length}
              onNavigate={(view) => handleNavigate(view)}
              onScrollTop={() => mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
            />
          </div>
        </div>
      </main>

      {/* Mobile Labeled Bottom Dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="no-print lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 dark:bg-[#0B2230]/95 backdrop-blur-2xl border-t border-slate-200/90 dark:border-[#1C3442] shadow-[0_-6px_24px_-10px_rgba(15,23,42,0.12)] dark:shadow-none pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 px-1.5 py-1">
          {(['overview', 'question-bank', 'psc-question-bank', 'practice'] as AppView[]).map((id) => {
            const item = NAV_ITEMS.find((n) => n.id === id)!;
            const Icon = item.icon;
            const chip = NAV_ICON_CHIP_STYLES[item.iconColor];
            const active = activeView === id && !mobileNavOpen;
            const dockLabel =
              id === 'overview'
                ? 'Home'
                : id === 'question-bank'
                  ? 'BCS'
                  : id === 'psc-question-bank'
                    ? 'PSC'
                    : 'Practice';
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                aria-label={item.label}
                title={item.label}
                aria-current={active ? 'page' : undefined}
                className="relative py-1 flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 cursor-pointer"
              >
                {active && (
                  <motion.span
                    layoutId="bcs-mobile-tab-line"
                    className="absolute -top-1 left-4 right-4 h-[2.5px] rounded-b-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 dark:bg-none dark:bg-[#00ED64]"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`w-9 h-7 rounded-xl border flex items-center justify-center transition-all ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 shadow-xs dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                      : `border-transparent bg-transparent ${chip.icon} opacity-80 hover:opacity-100 hover:bg-slate-100/80 dark:hover:bg-[#132E3D]`
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <span
                  className={`text-[10px] leading-none whitespace-nowrap ${
                    active
                      ? 'font-bold text-emerald-800 dark:text-[#00ED64]'
                      : 'font-medium text-slate-600 dark:text-[#9FB1B8]'
                  }`}
                >
                  {dockLabel}
                </span>
              </button>
            );
          })}

          {(() => {
            const isMoreView = (
              [
                'other-question-bank',
                'live-mcq-bank',
                'topic-bank',
                'subject-blogs',
                'recent',
                'syllabus',
                'model-test',
                'weekly-tests',
                'notes',
                'study-log',
                'admin',
              ] as AppView[]
            ).includes(activeView);
            const active = mobileNavOpen || isMoreView;
            const hasAttentionDot = mistakeCount > 0 || (isAdmin && pendingRequestCount > 0);
            return (
              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-label="Workspace Apps"
                title="Workspace Apps"
                aria-expanded={mobileNavOpen}
                className="relative py-1 flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 cursor-pointer"
              >
                {active && (
                  <motion.span
                    layoutId="bcs-mobile-tab-line"
                    className="absolute -top-1 left-4 right-4 h-[2.5px] rounded-b-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 dark:bg-none dark:bg-[#00ED64]"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative w-9 h-7 rounded-xl border flex items-center justify-center transition-all ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 shadow-xs dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                      : 'border-transparent bg-transparent text-slate-600 dark:text-[#9FB1B8] hover:bg-slate-100/80 dark:hover:bg-[#132E3D]'
                  }`}
                >
                  <LayoutGrid className="w-[18px] h-[18px]" aria-hidden="true" />
                  {hasAttentionDot && (
                    <span
                      className="absolute top-0.5 right-1 w-2 h-2 rounded-full bg-amber-500 dark:bg-[#FFC010] ring-2 ring-white dark:ring-[#0B2230]"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span
                  className={`text-[10px] leading-none whitespace-nowrap ${
                    active
                      ? 'font-bold text-emerald-800 dark:text-[#00ED64]'
                      : 'font-medium text-slate-600 dark:text-[#9FB1B8]'
                  }`}
                >
                  Apps
                </span>
              </button>
            );
          })()}
        </div>
      </nav>
    </div>
  );
}

export function WorkspaceApp({ initialRoute }: { initialRoute?: ParsedWorkspaceRoute }) {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <WorkspaceContent initialRoute={initialRoute} />
      </AuthProvider>
    </ErrorBoundary>
  );
}
