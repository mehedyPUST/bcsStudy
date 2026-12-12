'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUp,
  BadgeCheck,
  Bookmark,
  BookMarked,
  BookOpen,
  Briefcase,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CornerDownLeft,
  Database,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Keyboard,
  Landmark,
  Layers,
  LayoutDashboard,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Newspaper,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target,
  Timer,
  Vibrate,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { AccessStatusGate } from '@/src/components/AccessStatusGate';
import { AdminPanelView } from '@/src/components/AdminPanelView';
import { AppLaunchScreen } from '@/src/components/AppLaunchScreen';
import { AppSettingsModal, type AppSettingsTab } from '@/src/components/AppSettingsModal';
import { AuthGate } from '@/src/components/AuthGate';
import { BankStreamSwitcher } from '@/src/components/BankStreamSwitcher';
import { BrandLogoMark } from '@/src/components/BrandLogo';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { JobPrepView } from '@/src/components/JobPrepView';
import { MiscInfoView } from '@/src/components/MiscInfoView';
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
import { TopicBankView } from '@/src/components/TopicBankView';
import { useAiProvider } from '@/src/contexts/AiProviderContext';
import { AuthProvider, useAuth } from '@/src/contexts/AuthContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import { hapticSuccess, hapticTap } from '@/src/lib/haptics';
import { BCS_SUBJECTS, CURATED_MCQ_BANK } from '@/src/data/bcsData';
import { MISC_CATEGORIES, MISC_INFO_TOPICS } from '@/src/data/miscInfoData';
import { STUDY_INFOGRAPHICS } from '@/src/data/studyInfographics';
import { BLOG_SUBJECTS, BLOG_TOTAL_COUNT } from '@/src/data/subjectBlogs';
import {
  ALL_TOPIC_QUESTIONS,
  TOPIC_MODULES,
  TOPIC_TOTAL_COUNT,
  loadTopicQuestions,
  toMcqQuestion,
  type TopicMcqItem,
} from '@/src/data/topicQuestions';
import {
  isBcsQuestion,
  isRecentAffairsQuestion,
  normalizeQuestionGroup,
} from '@/src/lib/questionClassification';
import {
  seedQuestionBankToFirestore,
  subscribeApprovedUsers,
  subscribeSignupRequests,
  subscribeUserCollection,
  type ApprovedUserRecord,
  type BankQuestionRecord,
  type CustomQuestionRecord,
  type MiscInfoEntryRecord,
  type ModelTestResultRecord,
  type SignupRequestRecord,
  type StudyNoteRecord,
  type StudySessionRecord,
  type StudyTaskRecord,
} from '@/src/lib/bcsStore';
import { fetchJsonData } from '@/src/lib/dataSource';
import { db } from '@/src/lib/firebase';
import {
  buildWorkspaceBackupEnvelope,
  parseAndVerifyBackupEnvelope,
  restoreWorkspaceBackupData,
} from '@/src/lib/workspaceBackup';
import {
  LIVE_MCQ_01_APR_2022_JSON_PATH,
  LIVE_MCQ_01_JUL_2022_JSON_PATH,
  LIVE_MCQ_02_OCT_2026_JSON_PATH,
  LIVE_MCQ_02_SEP_2022_JSON_PATH,
  LIVE_MCQ_04_DEC_2026_JSON_PATH,
  LIVE_MCQ_04_NOV_2022_JSON_PATH,
  LIVE_MCQ_04_SEP_2026_JSON_PATH,
  LIVE_MCQ_05_AUG_2022_JSON_PATH,
  LIVE_MCQ_06_MAY_2022_JSON_PATH,
  LIVE_MCQ_06_NOV_2026_JSON_PATH,
  LIVE_MCQ_07_OCT_2022_JSON_PATH,
  LIVE_MCQ_08_APR_2022_JSON_PATH,
  LIVE_MCQ_09_JAN_2021_JSON_PATH,
  LIVE_MCQ_09_OCT_2026_JSON_PATH,
  LIVE_MCQ_09_SEP_2022_JSON_PATH,
  LIVE_MCQ_10_JUN_2022_JSON_PATH,
  LIVE_MCQ_11_NOV_2022_JSON_PATH,
  LIVE_MCQ_11_SEP_2026_JSON_PATH,
  LIVE_MCQ_12_AUG_2022_JSON_PATH,
  LIVE_MCQ_13_MAY_2022_JSON_PATH,
  LIVE_MCQ_13_NOV_2026_JSON_PATH,
  LIVE_MCQ_14_OCT_2022_JSON_PATH,
  LIVE_MCQ_15_APR_2022_JSON_PATH,
  LIVE_MCQ_15_JUL_2022_JSON_PATH,
  LIVE_MCQ_16_OCT_2026_JSON_PATH,
  LIVE_MCQ_17_JUN_2022_JSON_PATH,
  LIVE_MCQ_18_MAR_2022_JSON_PATH,
  LIVE_MCQ_18_NOV_2022_JSON_PATH,
  LIVE_MCQ_18_SEP_2026_JSON_PATH,
  LIVE_MCQ_19_AUG_2022_JSON_PATH,
  LIVE_MCQ_20_MAY_2022_JSON_PATH,
  LIVE_MCQ_20_NOV_2026_JSON_PATH,
  LIVE_MCQ_21_AUG_2026_JSON_PATH,
  LIVE_MCQ_22_APR_2022_JSON_PATH,
  LIVE_MCQ_22_JUL_2022_JSON_PATH,
  LIVE_MCQ_23_OCT_2026_JSON_PATH,
  LIVE_MCQ_25_MAR_2022_JSON_PATH,
  LIVE_MCQ_25_NOV_2022_JSON_PATH,
  LIVE_MCQ_25_SEP_2026_JSON_PATH,
  LIVE_MCQ_26_AUG_2022_JSON_PATH,
  LIVE_MCQ_27_NOV_2026_JSON_PATH,
  LIVE_MCQ_28_AUG_2026_JSON_PATH,
  LIVE_MCQ_28_OCT_2022_JSON_PATH,
  LIVE_MCQ_29_APR_2022_JSON_PATH,
  LIVE_MCQ_29_JUL_2022_JSON_PATH,
  LIVE_MCQ_30_OCT_2026_JSON_PATH,
  LIVE_MCQ_30_SEP_2022_JSON_PATH,
  LIVE_MCQ_44TH_BCS_JSON_PATH,
  LIVE_MCQ_49TH_SPECIAL_BCS_JSON_PATH,
  LIVE_MCQ_50TH_BCS_JSON_PATH,
  normalizeExtractedLiveMcqJson,
} from '@/src/lib/liveMcqAttachment';
import {
  backfillMongoWorkspace,
  fetchMongoWorkspace,
  isoToFirestoreLikeTimestamp,
  subscribeMongoMutation,
  timestampToIsoString,
  type MongoWorkspacePayload,
} from '@/src/lib/mongoSync';
import { EXAM_BLUEPRINTS } from '@/src/lib/examBlueprints';
import { RECENT_2026_TOTAL_COUNT } from '@/src/lib/recentAffairsArchive';
import { getDhakaDateKey } from '@/src/lib/validation';
import {
  buildWorkspacePathAndTitle,
  createDefaultWorkspaceRoute,
  parseWorkspaceUrl,
  type BankRouteState,
  type BlogsRouteState,
  type JobPrepRouteState,
  type MiscInfoRouteState,
  type ModelTestRouteState,
  type NotesRouteState,
  type ParsedWorkspaceRoute,
  type PracticeFilterMode,
  type PracticeRouteState,
  type RecentRouteState,
  type SyllabusRouteState,
  type TopicBankRouteState,
} from '@/src/lib/workspaceRoutes';
import { isQuestionDueForReview } from '@/src/lib/spacedRepetition';
import type {
  AppView,
  McqQuestion,
  QuestionProgressRecord,
  SubjectId,
  SyllabusProgressRecord,
} from '@/src/types/bcs';

type NavGroup = 'plan' | 'learn' | 'archives' | 'tools' | 'admin';
type NavIconColor = 'emerald' | 'teal' | 'sky' | 'violet' | 'amber' | 'rose';

interface NavItemConfig {
  id: AppView;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  group: NavGroup;
  iconColor: NavIconColor;
}

const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  plan: 'Plan & Progress',
  learn: 'Learn & Current',
  archives: 'Exam Archives',
  tools: 'Practice & Review',
  admin: 'Administration',
};

const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Overview',
    icon: LayoutDashboard,
    group: 'plan',
    iconColor: 'emerald',
  },
  {
    id: 'job-prep',
    label: 'Job Prep Hub',
    shortLabel: 'Job Prep',
    icon: Target,
    group: 'plan',
    iconColor: 'amber',
  },
  {
    id: 'syllabus',
    label: 'Syllabus Tracker',
    shortLabel: 'Syllabus',
    icon: CheckSquare,
    group: 'plan',
    iconColor: 'teal',
  },
  {
    id: 'topic-bank',
    label: 'Topic Chapters',
    shortLabel: 'Topics',
    icon: BookMarked,
    group: 'learn',
    iconColor: 'emerald',
  },
  {
    id: 'subject-blogs',
    label: 'Subject Blogs',
    shortLabel: 'Blogs',
    icon: Newspaper,
    group: 'learn',
    iconColor: 'teal',
  },
  {
    id: 'recent',
    label: 'Recent Affairs',
    shortLabel: 'Recent',
    icon: Globe,
    group: 'learn',
    iconColor: 'amber',
  },
  {
    id: 'misc-info',
    label: 'Miscellaneous Info',
    shortLabel: 'Misc Info',
    icon: Sparkles,
    group: 'learn',
    iconColor: 'violet',
  },
  {
    id: 'question-bank',
    label: 'BCS Bank (10th–51st)',
    shortLabel: 'BCS Bank',
    icon: Database,
    group: 'archives',
    iconColor: 'sky',
  },
  {
    id: 'psc-question-bank',
    label: 'PSC Non-Cadre',
    shortLabel: 'PSC Bank',
    icon: Briefcase,
    group: 'archives',
    iconColor: 'teal',
  },
  {
    id: 'other-question-bank',
    label: 'Other Exams',
    shortLabel: 'Other Bank',
    icon: Landmark,
    group: 'archives',
    iconColor: 'violet',
  },
  {
    id: 'live-mcq-bank',
    label: 'Live MCQ Bank',
    shortLabel: 'Live MCQ',
    icon: Layers,
    group: 'archives',
    iconColor: 'rose',
  },
  {
    id: 'practice',
    label: 'MCQ & Flashcards',
    shortLabel: 'Practice',
    icon: BookOpen,
    group: 'tools',
    iconColor: 'violet',
  },
  {
    id: 'model-test',
    label: 'Timed Model Test',
    shortLabel: 'Test',
    icon: Timer,
    group: 'tools',
    iconColor: 'amber',
  },
  {
    id: 'notes',
    label: 'Notes & Mistakes',
    shortLabel: 'Notes',
    icon: FileText,
    group: 'tools',
    iconColor: 'rose',
  },
  {
    id: 'study-log',
    label: 'Focus & Study Log',
    shortLabel: 'Focus',
    icon: Clock,
    group: 'tools',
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
    box: 'bg-[var(--accent-soft)] border-[var(--accent-border)] group-hover:brightness-95',
    icon: 'text-[var(--accent-ink)]',
  },
  teal: {
    box: 'bg-teal-50 border-teal-200 group-hover:bg-teal-100/80 group-hover:border-teal-300 dark:bg-teal-500/15 dark:border-teal-500/30 dark:group-hover:bg-teal-500/25 dark:group-hover:border-teal-400/50',
    icon: 'text-teal-600 dark:text-teal-400',
  },
  amber: {
    box: 'bg-amber-50 border-amber-200 group-hover:bg-amber-100/80 group-hover:border-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30 dark:group-hover:bg-amber-500/25 dark:group-hover:border-amber-400/50',
    icon: 'text-amber-600 dark:text-amber-400',
  },
  sky: {
    box: 'bg-sky-50 border-sky-200 group-hover:bg-sky-100/80 group-hover:border-sky-300 dark:bg-sky-500/15 dark:border-sky-500/30 dark:group-hover:bg-sky-500/25 dark:group-hover:border-sky-400/50',
    icon: 'text-sky-600 dark:text-sky-400',
  },
  violet: {
    box: 'bg-violet-50 border-violet-200 group-hover:bg-violet-100/80 group-hover:border-violet-300 dark:bg-violet-500/15 dark:border-violet-500/30 dark:group-hover:bg-violet-500/25 dark:group-hover:border-violet-400/50',
    icon: 'text-violet-600 dark:text-violet-400',
  },
  rose: {
    box: 'bg-rose-50 border-rose-200 group-hover:bg-rose-100/80 group-hover:border-rose-300 dark:bg-rose-500/15 dark:border-rose-500/30 dark:group-hover:bg-rose-500/25 dark:group-hover:border-rose-400/50',
    icon: 'text-rose-600 dark:text-rose-400',
  },
};

type BankStreamViewId =
  | 'question-bank'
  | 'psc-question-bank'
  | 'other-question-bank'
  | 'live-mcq-bank';

const BANK_STREAM_HEADERS: Record<
  BankStreamViewId,
  {
    scope: 'bcs' | 'psc' | 'other' | 'live-mcq';
    title: string;
    subtitle: string;
  }
> = {
  'question-bank': {
    scope: 'bcs',
    title: 'BCS Question Bank',
    subtitle: '10th–51st BCS Preliminary archives',
  },
  'psc-question-bank': {
    scope: 'psc',
    title: 'PSC Non-Cadre Question Bank',
    subtitle: 'BPSC Non-Cadre recruitment papers',
  },
  'other-question-bank': {
    scope: 'other',
    title: 'Other Competitive Exams Bank',
    subtitle: 'Bank, Primary (DPE), NTRCA, Judicial & GK',
  },
  'live-mcq-bank': {
    scope: 'live-mcq',
    title: 'Live MCQ Question Bank',
    subtitle: 'Weekly model tests & topical archives',
  },
};

function getTimestampMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'number') return Number.isFinite(ts) ? ts : 0;
  if (typeof ts === 'string') {
    const ms = Date.parse(ts);
    return Number.isFinite(ms) ? ms : 0;
  }
  if (typeof ts === 'object') {
    const t = ts as { toMillis?: () => number; seconds?: number; nanoseconds?: number };
    if (typeof t.toMillis === 'function') return t.toMillis();
    if (typeof t.seconds === 'number') {
      return t.seconds * 1000 + Math.floor((t.nanoseconds ?? 0) / 1_000_000);
    }
  }
  return 0;
}

function WorkspaceContent({ initialRoute }: { initialRoute?: ParsedWorkspaceRoute }) {
  const {
    user,
    profile,
    isAdmin,
    accessStatus,
    authLoading,
    profileReady,
    signOutUser,
    updateProfileSettings,
  } = useAuth();
  const {
    theme,
    toggleTheme,
    hydrateThemeFromDb,
    colorProfile,
    setColorProfile,
    eyeShield,
    toggleEyeShield,
    readingScale,
    setReadingScale,
    focusMode,
    setFocusMode,
    toggleFocusMode,
    hapticFeedback,
    toggleHapticFeedback,
  } = useTheme();
  const { provider: aiProvider, toggleProvider: toggleAiProvider } = useAiProvider();
  const initialResolvedRoute = initialRoute ?? createDefaultWorkspaceRoute('overview');
  const [routeState, setRouteState] = useState<ParsedWorkspaceRoute>(initialResolvedRoute);
  const routeStateRef = useRef<ParsedWorkspaceRoute>(routeState);
  routeStateRef.current = routeState;

  const [activeView, setActiveView] = useState<AppView>(initialResolvedRoute.view);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [archivesExpanded, setArchivesExpanded] = useState(true);
  const [bankControlsExpanded, setBankControlsExpanded] = useState(true);
  const [bankFiltersOpenToken, setBankFiltersOpenToken] = useState(0);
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
  const [appSettingsOpen, setAppSettingsOpen] = useState(false);
  const [appSettingsTab, setAppSettingsTab] = useState<AppSettingsTab>('appearance');
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [zenExitRevealed, setZenExitRevealed] = useState(false);
  const [zenExitPinned, setZenExitPinned] = useState(false);
  const zenExitRevealedRef = useRef(false);
  const zenExitPinnedRef = useRef(false);
  const zenHoveringBarRef = useRef(false);
  const zenHideTimerRef = useRef<number | null>(null);
  zenExitRevealedRef.current = zenExitRevealed;
  zenExitPinnedRef.current = zenExitPinned;

  const openAppSettings = React.useCallback((tab: AppSettingsTab = 'appearance') => {
    setBackupFeedback(null);
    setMobileNavOpen(false);
    setAppSettingsTab(tab);
    setAppSettingsOpen(true);
  }, []);

  const openGoalEditor = React.useCallback(() => {
    openAppSettings('goals');
  }, [openAppSettings]);

  const [syllabusItems, setSyllabusItems] = useState<
    (SyllabusProgressRecord & { id: string })[]
  >([]);
  const [questionProgItems, setQuestionProgItems] = useState<
    (QuestionProgressRecord & { id: string })[]
  >([]);
  const [localReadAtMap, setLocalReadAtMap] = useState<Record<string, number>>({});
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [topicProgressModules, setTopicProgressModules] = useState<
    Record<string, TopicMcqItem[]>
  >({});
  const topicProgressFetchRef = useRef<Set<string>>(new Set());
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
    other: { loaded: 0, total: 8 },
    'live-mcq': { loaded: 0, total: 35 },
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
  const [miscInfoEntries, setMiscInfoEntries] = useState<MiscInfoEntryRecord[]>([]);
  const [signupRequests, setSignupRequests] = useState<SignupRequestRecord[]>([]);
  const [approvedUsers, setApprovedUsers] = useState<ApprovedUserRecord[]>([]);
  const [mongoWorkspace, setMongoWorkspace] = useState<MongoWorkspacePayload | null>(null);
  const [workspaceDbError, setWorkspaceDbError] = useState<string | null>(null);
  const [dbRetryToken, setDbRetryToken] = useState(0);

  const seededForUidRef = useRef<string | null>(null);
  const mongoBackfilledForUidRef = useRef<string | null>(null);
  const themeHydratedForUidRef = useRef<string | null>(null);
  const deletedIdsRef = useRef<{
    notes: Set<string>;
    tasks: Set<string>;
    sessions: Set<string>;
    bank: Set<string>;
    custom: Set<string>;
    modelTests: Set<string>;
    miscInfo: Set<string>;
  }>({
    notes: new Set(),
    tasks: new Set(),
    sessions: new Set(),
    bank: new Set(),
    custom: new Set(),
    modelTests: new Set(),
    miscInfo: new Set(),
  });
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
    const nextStage = pull >= PULL_THRESHOLD ? 'ready' : 'pulling';
    if (nextStage === 'ready' && pullStageRef.current !== 'ready') {
      hapticTap();
    }
    setPullStageSafe(nextStage);
  };

  const handleMainTouchEnd = () => {
    const g = pullGestureRef.current;
    pullGestureRef.current = null;
    if (!g || !g.active || pullStageRef.current === 'refreshing') {
      return;
    }

    if (g.currentPull >= PULL_THRESHOLD) {
      hapticSuccess();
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
        return await fetchJsonData(url, { signal: controller.signal });
      } finally {
        window.clearTimeout(timer);
      }
    };

    const allTasks: ArchiveTask[] = [
      { key: 'bcs_archive', scope: 'bcs', url: '/data/bcs_archive.json?v=20261211-1' },
      { key: 'psc_archive', scope: 'psc', url: '/data/psc_non_bcs_archive.json' },
      { key: 'other_1', scope: 'other', url: '/data/other_exams_part1.json' },
      { key: 'other_2', scope: 'other', url: '/data/other_exams_part2.json' },
      { key: 'other_3', scope: 'other', url: '/data/other_exams_part3.json' },
      { key: 'other_4', scope: 'other', url: '/data/other_exams_part4.json' },
      { key: 'other_5', scope: 'other', url: '/data/other_exams_part5.json' },
      { key: 'other_6', scope: 'other', url: '/data/other_exams_part6.json' },
      { key: 'other_7', scope: 'other', url: '/data/other_exams_part7.json' },
      { key: 'other_8', scope: 'other', url: '/data/other_exams_part8.json' },
      {
        key: 'live_topical',
        scope: 'live-mcq',
        url: '/data/livemcq_topical_archive.json',
      },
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
      {
        key: 'live_jan09_2021',
        scope: 'live-mcq',
        url: LIVE_MCQ_09_JAN_2021_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_09jan2021',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (09 Jan 2021)',
          }),
      },
      {
        key: 'live_mar18_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_18_MAR_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_18mar2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (18 Mar 2022)',
          }),
      },
      {
        key: 'live_mar25_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_25_MAR_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_25mar2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (25 Mar 2022)',
          }),
      },
      {
        key: 'live_apr01_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_01_APR_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_01apr2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (01 Apr 2022)',
          }),
      },
      {
        key: 'live_apr08_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_08_APR_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_08apr2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (08 Apr 2022)',
          }),
      },
      {
        key: 'live_apr15_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_15_APR_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_15apr2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (15 Apr 2022)',
          }),
      },
      {
        key: 'live_apr22_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_22_APR_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_22apr2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (22 Apr 2022)',
          }),
      },
      {
        key: 'live_apr29_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_29_APR_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_29apr2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (29 Apr 2022)',
          }),
      },
      {
        key: 'live_may06_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_06_MAY_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_06may2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (06 May 2022)',
          }),
      },
      {
        key: 'live_may13_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_13_MAY_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_13may2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (13 May 2022)',
          }),
      },
      {
        key: 'live_may20_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_20_MAY_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_20may2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (20 May 2022)',
          }),
      },
      {
        key: 'live_44th_bcs',
        scope: 'live-mcq',
        url: LIVE_MCQ_44TH_BCS_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_44thbcs',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (44th BCS)',
          }),
      },
      {
        key: 'live_jun10_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_10_JUN_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_10jun2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (10 Jun 2022)',
          }),
      },
      {
        key: 'live_jun17_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_17_JUN_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_17jun2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (17 Jun 2022)',
          }),
      },
      {
        key: 'live_jul01_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_01_JUL_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_01jul2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (01 Jul 2022)',
          }),
      },
      {
        key: 'live_jul15_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_15_JUL_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_15jul2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (15 Jul 2022)',
          }),
      },
      {
        key: 'live_jul22_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_22_JUL_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_22jul2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (22 Jul 2022)',
          }),
      },
      {
        key: 'live_jul29_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_29_JUL_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_29jul2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (29 Jul 2022)',
          }),
      },
      {
        key: 'live_aug05_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_05_AUG_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_05aug2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (05 Aug 2022)',
          }),
      },
      {
        key: 'live_aug12_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_12_AUG_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_12aug2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (12 Aug 2022)',
          }),
      },
      {
        key: 'live_aug19_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_19_AUG_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_19aug2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (19 Aug 2022)',
          }),
      },
      {
        key: 'live_aug26_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_26_AUG_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_26aug2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (26 Aug 2022)',
          }),
      },
      {
        key: 'live_sep02_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_02_SEP_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_02sep2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (02 Sep 2022)',
          }),
      },
      {
        key: 'live_sep09_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_09_SEP_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_09sep2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (09 Sep 2022)',
          }),
      },
      {
        key: 'live_sep30_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_30_SEP_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_30sep2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (30 Sep 2022)',
          }),
      },
      {
        key: 'live_oct14_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_14_OCT_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_14oct2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (14 Oct 2022)',
          }),
      },
      {
        key: 'live_oct28_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_28_OCT_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_28oct2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (28 Oct 2022)',
          }),
      },
      {
        key: 'live_nov04_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_04_NOV_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_04nov2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (04 Nov 2022)',
          }),
      },
      {
        key: 'live_nov11_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_11_NOV_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_11nov2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (11 Nov 2022)',
          }),
      },
      {
        key: 'live_nov25_2022',
        scope: 'live-mcq',
        url: LIVE_MCQ_25_NOV_2022_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_25nov2022',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (25 Nov 2022)',
          }),
      },
      {
        key: 'live_49th_bcs',
        scope: 'live-mcq',
        url: LIVE_MCQ_49TH_SPECIAL_BCS_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_49thbcs',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (49th Special BCS)',
          }),
      },
      {
        key: 'live_50th_bcs',
        scope: 'live-mcq',
        url: LIVE_MCQ_50TH_BCS_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_50thbcs',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (50th BCS)',
          }),
      },
      {
        key: 'live_dec04_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_04_DEC_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_04dec2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (04 Dec 2026)',
          }),
      },
      {
        key: 'live_nov27_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_27_NOV_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_27nov2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (27 Nov 2026)',
          }),
      },
      {
        key: 'live_nov20_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_20_NOV_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_20nov2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (20 Nov 2026)',
          }),
      },
      {
        key: 'live_nov13_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_13_NOV_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_13nov2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (13 Nov 2026)',
          }),
      },
      {
        key: 'live_nov06_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_06_NOV_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_06nov2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (06 Nov 2026)',
          }),
      },
      {
        key: 'live_oct30_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_30_OCT_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_30oct2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (30 Oct 2026)',
          }),
      },
      {
        key: 'live_oct23_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_23_OCT_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_23oct2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (23 Oct 2026)',
          }),
      },
      {
        key: 'live_oct16_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_16_OCT_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_16oct2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (16 Oct 2026)',
          }),
      },
      {
        key: 'live_oct09_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_09_OCT_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_09oct2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (09 Oct 2026)',
          }),
      },
      {
        key: 'live_oct02_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_02_OCT_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_02oct2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (02 Oct 2026)',
          }),
      },
      {
        key: 'live_sep25_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_25_SEP_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_25sep2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (25 Sep 2026)',
          }),
      },
      {
        key: 'live_sep18_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_18_SEP_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_18sep2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (18 Sep 2026)',
          }),
      },
      {
        key: 'live_sep11_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_11_SEP_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_11sep2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (11 Sep 2026)',
          }),
      },
      {
        key: 'live_sep04_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_04_SEP_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_04sep2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (04 Sep 2026)',
          }),
      },
      {
        key: 'live_aug28_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_28_AUG_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_28aug2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (28 Aug 2026)',
          }),
      },
      {
        key: 'live_aug21_2026',
        scope: 'live-mcq',
        url: LIVE_MCQ_21_AUG_2026_JSON_PATH,
        transform: (payload) =>
          normalizeExtractedLiveMcqJson(payload, {
            idPrefix: 'livemcq_21aug2026',
            batchGroup: 'live-mcq',
            shortBatch: 'Live MCQ (21 Aug 2026)',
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
      other: 8,
      'live-mcq': 51,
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
      setProgressLoaded(false);
      setBankQuestions([]);
      setBankLoaded(false);
      setCustomQuestions([]);
      setModelTests([]);
      setNotes([]);
      setTasks([]);
      setSessions([]);
      setMiscInfoEntries([]);
      setMongoWorkspace(null);
      setLocalReadAtMap({});
      setWorkspaceDbError(null);
      seededForUidRef.current = null;
      mongoBackfilledForUidRef.current = null;
      themeHydratedForUidRef.current = null;
      Object.values(deletedIdsRef.current).forEach((s) => s.clear());
      return;
    }

    let cancelled = false;
    setWorkspaceDbError(null);
    const activeUid = user.uid;

    try {
      const rawReadAt = window.localStorage.getItem(`bcs_read_at_${activeUid}`);
      if (rawReadAt) {
        const parsed = JSON.parse(rawReadAt) as Record<string, unknown>;
        const valid: Record<string, number> = {};
        if (parsed && typeof parsed === 'object') {
          for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
              valid[k] = v;
            }
          }
        }
        setLocalReadAtMap(valid);
      } else {
        setLocalReadAtMap({});
      }
    } catch {
      setLocalReadAtMap({});
    }

    void fetchMongoWorkspace()
      .then((ws) => {
        if (!cancelled && ws) {
          setMongoWorkspace(ws);
        }
      })
      .catch((err) => {
        console.error('[MongoDB Workspace Fetch Error]', err);
      });

    const handleListenerError = (path: string) => (error: Error) => {
      if (cancelled) return;
      console.error(`[Firestore Subscription Error @ ${path}]`, error);
      setWorkspaceDbError(
        'Some cloud sync listeners could not connect. Showing available synced data.'
      );
    };

    const unsubMongoMutations = subscribeMongoMutation((action, payload) => {
      const nowIso = new Date().toISOString();

      if (action === 'deleteStudyNote' && typeof payload.noteId === 'string') {
        deletedIdsRef.current.notes.add(payload.noteId);
      } else if (action === 'saveStudyNote' && typeof payload.noteId === 'string') {
        deletedIdsRef.current.notes.delete(payload.noteId);
      } else if (action === 'deleteStudyTask' && typeof payload.taskId === 'string') {
        deletedIdsRef.current.tasks.add(payload.taskId);
      } else if (action === 'createStudyTask' && typeof payload.taskId === 'string') {
        deletedIdsRef.current.tasks.delete(payload.taskId);
      } else if (action === 'deleteStudySession' && typeof payload.sessionId === 'string') {
        deletedIdsRef.current.sessions.add(payload.sessionId);
      } else if (action === 'logStudySession' && typeof payload.sessionId === 'string') {
        deletedIdsRef.current.sessions.delete(payload.sessionId);
      } else if (action === 'deleteModelTestResult' && typeof payload.resultId === 'string') {
        deletedIdsRef.current.modelTests.add(payload.resultId);
      } else if (action === 'saveModelTestResult' && typeof payload.resultId === 'string') {
        deletedIdsRef.current.modelTests.delete(payload.resultId);
      } else if (action === 'deleteBankQuestion' && typeof payload.questionId === 'string') {
        deletedIdsRef.current.bank.add(payload.questionId);
      } else if (action === 'saveBankQuestion' && typeof payload.questionId === 'string') {
        deletedIdsRef.current.bank.delete(payload.questionId);
      } else if (action === 'deleteCustomQuestion' && typeof payload.questionId === 'string') {
        deletedIdsRef.current.custom.add(payload.questionId);
      } else if (action === 'saveCustomQuestion' && typeof payload.questionId === 'string') {
        deletedIdsRef.current.custom.delete(payload.questionId);
      } else if (action === 'purgeQuestion' && typeof payload.questionId === 'string') {
        deletedIdsRef.current.bank.add(payload.questionId);
        deletedIdsRef.current.custom.add(payload.questionId);
      } else if (action === 'deleteMiscInfoEntry' && typeof payload.entryId === 'string') {
        deletedIdsRef.current.miscInfo.add(payload.entryId);
      } else if (action === 'saveMiscInfoEntry' && typeof payload.entryId === 'string') {
        deletedIdsRef.current.miscInfo.delete(payload.entryId);
      } else if (
        action === 'toggleRead' &&
        typeof payload.questionId === 'string' &&
        Boolean(payload.isRead)
      ) {
        const readTs = Date.now();
        const qid = payload.questionId;
        setLocalReadAtMap((prev) => {
          const next = { ...prev, [qid]: readTs };
          try {
            window.localStorage.setItem(`bcs_read_at_${activeUid}`, JSON.stringify(next));
          } catch {
            // Ignore quota errors
          }
          return next;
        });
      }

      setMongoWorkspace((prev) => {
        if (!prev) return prev;

        if (action === 'upsertProfile') {
          return {
            ...prev,
            profile: {
              ...(prev.profile ?? {
                uid: activeUid,
                displayName: 'BCS Aspirant',
                targetBcs: '47th BCS',
                dailyGoalMinutes: 240,
                examDate: '',
              }),
              displayName:
                typeof payload.displayName === 'string'
                  ? payload.displayName
                  : (prev.profile?.displayName ?? 'BCS Aspirant'),
              targetBcs:
                typeof payload.targetBcs === 'string'
                  ? payload.targetBcs
                  : (prev.profile?.targetBcs ?? '47th BCS'),
              dailyGoalMinutes:
                typeof payload.dailyGoalMinutes === 'number'
                  ? payload.dailyGoalMinutes
                  : (prev.profile?.dailyGoalMinutes ?? 240),
              examDate:
                typeof payload.examDate === 'string'
                  ? payload.examDate
                  : (prev.profile?.examDate ?? ''),
              updatedAt: nowIso,
            },
          };
        }

        if (
          action === 'updateTheme' &&
          (payload.theme === 'light' || payload.theme === 'dark') &&
          prev.profile
        ) {
          return {
            ...prev,
            profile: {
              ...prev.profile,
              theme: payload.theme,
              updatedAt: nowIso,
            },
          };
        }

        if (action === 'saveSyllabusProgress' && typeof payload.topicId === 'string') {
          const list = [...(prev.syllabusProgress ?? [])];
          const nextEntry = {
            userId: activeUid,
            topicId: payload.topicId,
            subjectId: payload.subjectId as SyllabusProgressRecord['subjectId'],
            status: payload.status as SyllabusProgressRecord['status'],
            confidence: Number(payload.confidence ?? 3),
            updatedAt: nowIso,
          };
          const idx = list.findIndex((s) => s.topicId === payload.topicId);
          if (idx >= 0) list[idx] = nextEntry;
          else list.push(nextEntry);
          return { ...prev, syllabusProgress: list };
        }

        if (action === 'recordQuestionAttempt' && typeof payload.questionId === 'string') {
          const list = [...(prev.questionProgress ?? [])];
          const idx = list.findIndex((q) => q.questionId === payload.questionId);
          const existing = idx >= 0 ? list[idx] : undefined;
          const baseAttempts = existing?.attempts ?? Number(payload.baseAttempts ?? 0);
          const nextAttempts = Math.min(10000, Math.max(1, baseAttempts + 1));
          const baseCorrect = existing?.correctCount ?? Number(payload.baseCorrectCount ?? 0);
          const nextCorrect = Math.min(
            nextAttempts,
            Math.max(0, baseCorrect + (payload.isCorrect ? 1 : 0))
          );
          const nextEntry = {
            userId: activeUid,
            questionId: payload.questionId,
            subjectId: (payload.subjectId as QuestionProgressRecord['subjectId']) ?? existing?.subjectId,
            attempts: nextAttempts,
            correctCount: nextCorrect,
            lastWrong: !payload.isCorrect,
            bookmarked: existing?.bookmarked ?? Boolean(payload.bookmarked),
            isRead: existing?.isRead ?? Boolean(payload.isRead),
            trashed: existing?.trashed ?? Boolean(payload.trashed),
            purged: existing?.purged ?? Boolean(payload.purged),
            updatedAt: nowIso,
          };
          if (idx >= 0) list[idx] = nextEntry;
          else list.push(nextEntry);
          return { ...prev, questionProgress: list };
        }

        if (action === 'toggleBookmark' && typeof payload.questionId === 'string') {
          const list = [...(prev.questionProgress ?? [])];
          const idx = list.findIndex((q) => q.questionId === payload.questionId);
          if (idx >= 0) {
            list[idx] = {
              ...list[idx],
              bookmarked: Boolean(payload.bookmarked),
              updatedAt: nowIso,
            };
          } else {
            const baseAttempts = Math.min(10000, Math.max(0, Number(payload.attempts ?? 0)));
            const baseCorrect = Math.min(baseAttempts, Math.max(0, Number(payload.correctCount ?? 0)));
            list.push({
              userId: activeUid,
              questionId: payload.questionId,
              subjectId: payload.subjectId as QuestionProgressRecord['subjectId'],
              attempts: baseAttempts,
              correctCount: baseCorrect,
              lastWrong: Boolean(payload.lastWrong),
              bookmarked: Boolean(payload.bookmarked),
              isRead: Boolean(payload.isRead),
              trashed: Boolean(payload.trashed),
              purged: Boolean(payload.purged),
              updatedAt: nowIso,
            });
          }
          return { ...prev, questionProgress: list };
        }

        if (action === 'toggleRead' && typeof payload.questionId === 'string') {
          const list = [...(prev.questionProgress ?? [])];
          const idx = list.findIndex((q) => q.questionId === payload.questionId);
          const nextRead = Boolean(payload.isRead);
          if (idx >= 0) {
            list[idx] = {
              ...list[idx],
              isRead: nextRead,
              ...(nextRead ? { readAt: nowIso } : {}),
              updatedAt: nowIso,
            };
          } else {
            list.push({
              userId: activeUid,
              questionId: payload.questionId,
              subjectId: payload.subjectId as QuestionProgressRecord['subjectId'],
              attempts: 0,
              correctCount: 0,
              lastWrong: false,
              bookmarked: false,
              isRead: nextRead,
              ...(nextRead ? { readAt: nowIso } : {}),
              trashed: false,
              purged: false,
              updatedAt: nowIso,
            });
          }
          return { ...prev, questionProgress: list };
        }

        if (action === 'moveToTrash' && typeof payload.questionId === 'string') {
          const list = [...(prev.questionProgress ?? [])];
          const idx = list.findIndex((q) => q.questionId === payload.questionId);
          if (idx >= 0) {
            list[idx] = { ...list[idx], trashed: true, purged: false, updatedAt: nowIso };
          } else {
            list.push({
              userId: activeUid,
              questionId: payload.questionId,
              subjectId: payload.subjectId as QuestionProgressRecord['subjectId'],
              attempts: 0,
              correctCount: 0,
              lastWrong: false,
              bookmarked: false,
              isRead: false,
              trashed: true,
              purged: false,
              updatedAt: nowIso,
            });
          }
          return { ...prev, questionProgress: list };
        }

        if (action === 'restoreFromTrash' && typeof payload.questionId === 'string') {
          const list = [...(prev.questionProgress ?? [])];
          const idx = list.findIndex((q) => q.questionId === payload.questionId);
          if (idx >= 0) {
            list[idx] = { ...list[idx], trashed: false, purged: false, updatedAt: nowIso };
          } else {
            list.push({
              userId: activeUid,
              questionId: payload.questionId,
              subjectId: payload.subjectId as QuestionProgressRecord['subjectId'],
              attempts: 0,
              correctCount: 0,
              lastWrong: false,
              bookmarked: false,
              isRead: false,
              trashed: false,
              purged: false,
              updatedAt: nowIso,
            });
          }
          return { ...prev, questionProgress: list };
        }

        if (action === 'saveBankQuestion' && typeof payload.questionId === 'string') {
          const list = [...(prev.bankQuestions ?? [])];
          const idx = list.findIndex((b) => (b.questionId ?? b.id) === payload.questionId);
          const nextItem = {
            id: payload.questionId,
            userId: activeUid,
            questionId: payload.questionId,
            subjectId: payload.subjectId as BankQuestionRecord['subjectId'],
            bcsBatch: String(payload.bcsBatch ?? 'Personal Bank'),
            batchGroup: payload.batchGroup as BankQuestionRecord['batchGroup'],
            question: String(payload.question ?? ''),
            options: payload.options as [string, string, string, string],
            correctIndex: Number(payload.correctIndex ?? 0),
            explanation: String(payload.explanation ?? ''),
            source: String(payload.source ?? ''),
            updatedNote: String(payload.updatedNote ?? ''),
            isCustom: Boolean(payload.isCustom),
            createdAt: idx >= 0 ? (list[idx].createdAt ?? nowIso) : nowIso,
            updatedAt: nowIso,
          };
          if (idx >= 0) list[idx] = nextItem;
          else list.unshift(nextItem);
          return { ...prev, bankQuestions: list };
        }

        if (
          (action === 'seedQuestionBank' || action === 'importQuestions') &&
          Array.isArray(payload.items)
        ) {
          const map = new Map(
            (prev.bankQuestions ?? []).map((b) => [b.questionId ?? b.id ?? '', b] as const)
          );
          (payload.items as Array<Record<string, unknown>>).forEach((item) => {
            const qId = typeof item.questionId === 'string' ? item.questionId : '';
            if (!qId) return;
            deletedIdsRef.current.bank.delete(qId);
            map.set(qId, {
              id: qId,
              userId: activeUid,
              questionId: qId,
              subjectId: item.subjectId as BankQuestionRecord['subjectId'],
              bcsBatch: String(item.bcsBatch ?? 'BCS'),
              batchGroup: item.batchGroup as BankQuestionRecord['batchGroup'],
              question: String(item.question ?? ''),
              options: item.options as [string, string, string, string],
              correctIndex: Number(item.correctIndex ?? 0),
              explanation: String(item.explanation ?? ''),
              source: String(item.source ?? ''),
              updatedNote: String(item.updatedNote ?? ''),
              isCustom: Boolean(item.isCustom),
              createdAt: map.get(qId)?.createdAt ?? nowIso,
              updatedAt: nowIso,
            });
          });
          return { ...prev, bankQuestions: Array.from(map.values()) };
        }

        if (action === 'saveCustomQuestion' && typeof payload.questionId === 'string') {
          const list = [...(prev.customQuestions ?? [])];
          const idx = list.findIndex((c) => (c.questionId ?? c.id) === payload.questionId);
          const nextItem = {
            id: payload.questionId,
            userId: activeUid,
            questionId: payload.questionId,
            subjectId: payload.subjectId as CustomQuestionRecord['subjectId'],
            question: String(payload.question ?? ''),
            options: payload.options as [string, string, string, string],
            correctIndex: Number(payload.correctIndex ?? 0),
            explanation: String(payload.explanation ?? ''),
            source: String(payload.source ?? ''),
            createdAt: idx >= 0 ? (list[idx].createdAt ?? nowIso) : nowIso,
            updatedAt: nowIso,
          };
          if (idx >= 0) list[idx] = nextItem;
          else list.unshift(nextItem);
          return { ...prev, customQuestions: list };
        }

        if (action === 'saveModelTestResult' && typeof payload.resultId === 'string') {
          const list = [...(prev.modelTests ?? [])].filter(
            (m) => (m.resultId ?? m.id) !== payload.resultId
          );
          list.unshift({
            id: payload.resultId,
            userId: activeUid,
            resultId: payload.resultId,
            title: String(payload.title ?? 'BCS Model Test'),
            mode: payload.mode as ModelTestResultRecord['mode'],
            subjectFilter: String(payload.subjectFilter ?? 'all'),
            totalQuestions: Number(payload.totalQuestions ?? 0),
            answeredCount: Number(payload.answeredCount ?? 0),
            correctCount: Number(payload.correctCount ?? 0),
            wrongCount: Number(payload.wrongCount ?? 0),
            score: Number(payload.score ?? 0),
            durationSeconds: Number(payload.durationSeconds ?? 0),
            createdAt: nowIso,
          });
          return { ...prev, modelTests: list };
        }

        if (action === 'saveStudyNote' && typeof payload.noteId === 'string') {
          const list = [...(prev.studyNotes ?? [])];
          const idx = list.findIndex((n) => (n.noteId ?? n.id) === payload.noteId);
          const nextItem = {
            id: payload.noteId,
            userId: activeUid,
            noteId: payload.noteId,
            subjectId: payload.subjectId as StudyNoteRecord['subjectId'],
            title: String(payload.title ?? ''),
            content: String(payload.content ?? ''),
            pinned: Boolean(payload.pinned),
            createdAt: idx >= 0 ? (list[idx].createdAt ?? nowIso) : nowIso,
            updatedAt: nowIso,
          };
          if (idx >= 0) list[idx] = nextItem;
          else list.unshift(nextItem);
          return { ...prev, studyNotes: list };
        }

        if (action === 'toggleNotePin' && typeof payload.noteId === 'string') {
          const list = [...(prev.studyNotes ?? [])];
          const idx = list.findIndex((n) => (n.noteId ?? n.id) === payload.noteId);
          if (idx >= 0) {
            list[idx] = { ...list[idx], pinned: Boolean(payload.pinned), updatedAt: nowIso };
          } else if (
            typeof payload.title === 'string' &&
            payload.title.trim() &&
            typeof payload.content === 'string' &&
            payload.content.trim()
          ) {
            list.unshift({
              id: payload.noteId,
              userId: activeUid,
              noteId: payload.noteId,
              subjectId: (payload.subjectId as StudyNoteRecord['subjectId']) ?? 'bangladesh',
              title: payload.title,
              content: payload.content,
              pinned: Boolean(payload.pinned),
              createdAt: nowIso,
              updatedAt: nowIso,
            });
          }
          return { ...prev, studyNotes: list };
        }

        if (action === 'createStudyTask' && typeof payload.taskId === 'string') {
          const list = [...(prev.studyTasks ?? [])];
          list.unshift({
            id: payload.taskId,
            userId: activeUid,
            taskId: payload.taskId,
            subjectId: payload.subjectId as StudyTaskRecord['subjectId'],
            title: String(payload.title ?? ''),
            completed: Boolean(payload.completed),
            dueDate: String(payload.dueDate ?? ''),
            createdAt: nowIso,
            updatedAt: nowIso,
          });
          return { ...prev, studyTasks: list };
        }

        if (action === 'toggleStudyTask' && typeof payload.taskId === 'string') {
          const list = (prev.studyTasks ?? []).map((t) =>
            (t.taskId ?? t.id) === payload.taskId
              ? { ...t, completed: Boolean(payload.completed), updatedAt: nowIso }
              : t
          );
          return { ...prev, studyTasks: list };
        }

        if (action === 'logStudySession' && typeof payload.sessionId === 'string') {
          const list = [...(prev.studySessions ?? [])];
          list.unshift({
            id: payload.sessionId,
            userId: activeUid,
            sessionId: payload.sessionId,
            subjectId: payload.subjectId as StudySessionRecord['subjectId'],
            minutes: Number(payload.minutes ?? 1),
            note: String(payload.note ?? ''),
            createdAt: nowIso,
          });
          return { ...prev, studySessions: list };
        }

        if (action === 'saveMiscInfoEntry' && typeof payload.entryId === 'string') {
          const list = [...(prev.miscInfo ?? [])];
          const idx = list.findIndex((m) => (m.entryId ?? m.id) === payload.entryId);
          const nextItem = {
            id: payload.entryId,
            userId: activeUid,
            entryId: payload.entryId,
            categoryId: payload.categoryId as MiscInfoEntryRecord['categoryId'],
            subjectId: payload.subjectId as MiscInfoEntryRecord['subjectId'],
            title: String(payload.title ?? ''),
            subtitle: String(payload.subtitle ?? ''),
            summary: String(payload.summary ?? ''),
            facts: Array.isArray(payload.facts)
              ? (payload.facts as MiscInfoEntryRecord['facts'])
              : [],
            extraPoints: Array.isArray(payload.extraPoints)
              ? (payload.extraPoints as string[])
              : [],
            examTip: String(payload.examTip ?? ''),
            keywords: Array.isArray(payload.keywords) ? (payload.keywords as string[]) : [],
            createdAt: idx >= 0 ? (list[idx].createdAt ?? nowIso) : nowIso,
            updatedAt: nowIso,
          };
          if (idx >= 0) list[idx] = nextItem;
          else list.unshift(nextItem);
          return { ...prev, miscInfo: list };
        }

        if (action === 'deleteStudyNote' && typeof payload.noteId === 'string') {
          return {
            ...prev,
            studyNotes: (prev.studyNotes ?? []).filter(
              (n) => (n.noteId ?? n.id) !== payload.noteId
            ),
          };
        }
        if (action === 'deleteStudyTask' && typeof payload.taskId === 'string') {
          return {
            ...prev,
            studyTasks: (prev.studyTasks ?? []).filter(
              (t) => (t.taskId ?? t.id) !== payload.taskId
            ),
          };
        }
        if (action === 'deleteStudySession' && typeof payload.sessionId === 'string') {
          return {
            ...prev,
            studySessions: (prev.studySessions ?? []).filter(
              (s) => (s.sessionId ?? s.id) !== payload.sessionId
            ),
          };
        }
        if (action === 'deleteModelTestResult' && typeof payload.resultId === 'string') {
          return {
            ...prev,
            modelTests: (prev.modelTests ?? []).filter(
              (m) => (m.resultId ?? m.id) !== payload.resultId
            ),
          };
        }
        if (action === 'deleteBankQuestion' && typeof payload.questionId === 'string') {
          return {
            ...prev,
            bankQuestions: (prev.bankQuestions ?? []).filter(
              (b) => (b.questionId ?? b.id) !== payload.questionId
            ),
          };
        }
        if (action === 'deleteCustomQuestion' && typeof payload.questionId === 'string') {
          return {
            ...prev,
            customQuestions: (prev.customQuestions ?? []).filter(
              (c) => (c.questionId ?? c.id) !== payload.questionId
            ),
          };
        }
        if (action === 'purgeQuestion' && typeof payload.questionId === 'string') {
          const qId = payload.questionId;
          const nextBank = (prev.bankQuestions ?? []).filter(
            (b) => (b.questionId ?? b.id) !== qId
          );
          const nextCustom = (prev.customQuestions ?? []).filter(
            (c) => (c.questionId ?? c.id) !== qId
          );
          const nextProg = payload.isPureCustom
            ? (prev.questionProgress ?? []).filter((p) => p.questionId !== qId)
            : (prev.questionProgress ?? []).map((p) =>
              p.questionId === qId ? { ...p, trashed: true, purged: true, updatedAt: nowIso } : p
            );
          return {
            ...prev,
            bankQuestions: nextBank,
            customQuestions: nextCustom,
            questionProgress: nextProg,
          };
        }
        if (action === 'deleteMiscInfoEntry' && typeof payload.entryId === 'string') {
          return {
            ...prev,
            miscInfo: (prev.miscInfo ?? []).filter(
              (m) => (m.entryId ?? m.id) !== payload.entryId
            ),
          };
        }
        return prev;
      });
    });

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
        setBankLoaded(true);
        handleListenerError(bankPath)(error);
      }
    );

    const unsubs = [
      unsubMongoMutations,
      unsubBank,
      subscribeUserCollection<SyllabusProgressRecord & { id: string }>(
        user.uid,
        'syllabusProgress',
        setSyllabusItems,
        undefined,
        handleListenerError(`users/${user.uid}/syllabusProgress`)
      ),
      subscribeUserCollection<QuestionProgressRecord & { id: string }>(
        user.uid,
        'questionProgress',
        (items) => {
          setQuestionProgItems(items);
          setProgressLoaded(true);
        },
        undefined,
        (error) => {
          setProgressLoaded(true);
          handleListenerError(`users/${user.uid}/questionProgress`)(error);
        }
      ),
      subscribeUserCollection<CustomQuestionRecord>(
        user.uid,
        'customQuestions',
        setCustomQuestions,
        'createdAt',
        handleListenerError(`users/${user.uid}/customQuestions`)
      ),
      subscribeUserCollection<ModelTestResultRecord>(
        user.uid,
        'modelTestResults',
        setModelTests,
        'createdAt',
        handleListenerError(`users/${user.uid}/modelTestResults`)
      ),
      subscribeUserCollection<StudyNoteRecord>(
        user.uid,
        'studyNotes',
        setNotes,
        'updatedAt',
        handleListenerError(`users/${user.uid}/studyNotes`)
      ),
      subscribeUserCollection<StudyTaskRecord>(
        user.uid,
        'studyTasks',
        setTasks,
        'createdAt',
        handleListenerError(`users/${user.uid}/studyTasks`)
      ),
      subscribeUserCollection<StudySessionRecord>(
        user.uid,
        'studySessions',
        setSessions,
        'createdAt',
        handleListenerError(`users/${user.uid}/studySessions`)
      ),
      subscribeUserCollection<MiscInfoEntryRecord>(
        user.uid,
        'miscInfo',
        setMiscInfoEntries,
        'updatedAt',
        handleListenerError(`users/${user.uid}/miscInfo`)
      ),
    ];

    return () => {
      cancelled = true;
      unsubs.forEach((u) => u());
    };
  }, [user, profileReady, accessStatus, dbRetryToken]);

  useEffect(() => {
    if (!user || !profileReady || accessStatus !== 'approved') return;
    if (themeHydratedForUidRef.current === user.uid) return;
    const savedTheme = profile?.theme ?? mongoWorkspace?.profile?.theme;
    if (savedTheme === 'light' || savedTheme === 'dark') {
      themeHydratedForUidRef.current = user.uid;
      hydrateThemeFromDb(savedTheme);
    }
  }, [user, profileReady, accessStatus, profile?.theme, mongoWorkspace?.profile?.theme, hydrateThemeFromDb]);

  useEffect(() => {
    if (!user || !isAdmin || accessStatus !== 'approved') {
      setSignupRequests([]);
      setApprovedUsers([]);
      return;
    }

    let reqError = false;
    let approvedError = false;

    const clearIfRecovered = () => {
      if (!reqError && !approvedError) {
        setWorkspaceDbError((prev) =>
          prev?.startsWith('Could not load admin directory from Firestore') ? null : prev
        );
      }
    };

    const onReqsError = (error: Error) => {
      reqError = true;
      console.error('[Admin Directory Subscription Error: signupRequests]', error);
      setWorkspaceDbError(
        `Could not load admin directory from Firestore (${error.message || 'signupRequests'}).`
      );
    };

    const onApprovedError = (error: Error) => {
      approvedError = true;
      console.error('[Admin Directory Subscription Error: approvedUsers]', error);
      setWorkspaceDbError(
        `Could not load admin directory from Firestore (${error.message || 'approvedUsers'}).`
      );
    };

    const unsubReqs = subscribeSignupRequests(
      (items) => {
        reqError = false;
        setSignupRequests(items);
        clearIfRecovered();
      },
      onReqsError
    );
    const unsubApproved = subscribeApprovedUsers(
      (items) => {
        approvedError = false;
        setApprovedUsers(items);
        clearIfRecovered();
      },
      onApprovedError
    );

    return () => {
      unsubReqs();
      unsubApproved();
    };
  }, [user, isAdmin, accessStatus, dbRetryToken]);

  // Automatically hydrate the user's Firestore + MongoDB questionBank with curated updated MCQs once
  useEffect(() => {
    if (!user || !profileReady || accessStatus !== 'approved' || !bankLoaded) return;
    if (seededForUidRef.current === user.uid) return;
    seededForUidRef.current = user.uid;

    const existingIds = new Set([
      ...bankQuestions.map((q) => q.id),
      ...(mongoWorkspace?.bankQuestions ?? []).map((q) => q.questionId || q.id || ''),
    ]);
    const missingCount = CURATED_MCQ_BANK.filter((q) => !existingIds.has(q.id)).length;
    if (missingCount > 0) {
      void seedQuestionBankToFirestore(user.uid, CURATED_MCQ_BANK, existingIds).catch((err) => {
        console.error('[Question Bank Seed Error]', err);
      });
    }
  }, [user, profileReady, accessStatus, bankLoaded, bankQuestions, mongoWorkspace?.bankQuestions]);

  // Backfill existing Firestore workspace data into MongoDB Atlas once per user session
  useEffect(() => {
    if (
      !user ||
      !profileReady ||
      accessStatus !== 'approved' ||
      !bankLoaded ||
      !progressLoaded ||
      !mongoWorkspace?.configured
    ) {
      return;
    }
    if (mongoBackfilledForUidRef.current === user.uid) return;
    mongoBackfilledForUidRef.current = user.uid;

    void backfillMongoWorkspace({
      profile: profile
        ? {
          displayName: profile.displayName,
          targetBcs: profile.targetBcs,
          dailyGoalMinutes: profile.dailyGoalMinutes,
          examDate: profile.examDate,
          theme: profile.theme,
        }
        : undefined,
      syllabusProgress: syllabusItems.map((s) => ({
        topicId: s.topicId,
        subjectId: s.subjectId,
        status: s.status,
        confidence: s.confidence,
        updatedAt: timestampToIsoString(s.updatedAt),
      })),
      questionProgress: questionProgItems.map((p) => ({
        questionId: p.questionId,
        subjectId: p.subjectId,
        attempts: p.attempts,
        correctCount: p.correctCount,
        lastWrong: p.lastWrong,
        bookmarked: p.bookmarked,
        isRead: p.isRead,
        ...(p.readAt ? { readAt: timestampToIsoString(p.readAt) } : {}),
        trashed: p.trashed,
        purged: p.purged,
        updatedAt: timestampToIsoString(p.updatedAt),
      })),
      bankQuestions: bankQuestions.map((b) => ({
        questionId: b.questionId || b.id,
        subjectId: b.subjectId,
        bcsBatch: b.bcsBatch,
        batchGroup: b.batchGroup,
        question: b.question,
        options: b.options,
        correctIndex: b.correctIndex,
        explanation: b.explanation,
        source: b.source,
        updatedNote: b.updatedNote,
        isCustom: b.isCustom,
        createdAt: timestampToIsoString(b.createdAt),
        updatedAt: timestampToIsoString(b.updatedAt),
      })),
      customQuestions: customQuestions.map((c) => ({
        questionId: c.id,
        subjectId: c.subjectId,
        question: c.question,
        options: c.options,
        correctIndex: c.correctIndex,
        explanation: c.explanation,
        source: c.source,
        createdAt: timestampToIsoString(c.createdAt),
        updatedAt: timestampToIsoString(c.updatedAt),
      })),
      modelTests: modelTests.map((m) => ({
        resultId: m.id,
        title: m.title,
        mode: m.mode,
        subjectFilter: m.subjectFilter,
        totalQuestions: m.totalQuestions,
        answeredCount: m.answeredCount,
        correctCount: m.correctCount,
        wrongCount: m.wrongCount,
        score: m.score,
        durationSeconds: m.durationSeconds,
        createdAt: timestampToIsoString(m.createdAt),
      })),
      studyNotes: notes.map((n) => ({
        noteId: n.id,
        subjectId: n.subjectId,
        title: n.title,
        content: n.content,
        pinned: n.pinned,
        createdAt: timestampToIsoString(n.createdAt),
        updatedAt: timestampToIsoString(n.updatedAt),
      })),
      studyTasks: tasks.map((t) => ({
        taskId: t.id,
        subjectId: t.subjectId,
        title: t.title,
        completed: t.completed,
        dueDate: t.dueDate,
        createdAt: timestampToIsoString(t.createdAt),
        updatedAt: timestampToIsoString(t.updatedAt),
      })),
      studySessions: sessions.map((s) => ({
        sessionId: s.id,
        subjectId: s.subjectId,
        minutes: s.minutes,
        note: s.note,
        createdAt: timestampToIsoString(s.createdAt),
      })),
      miscInfo: miscInfoEntries.map((m) => ({
        entryId: m.id,
        categoryId: m.categoryId,
        subjectId: m.subjectId,
        title: m.title,
        subtitle: m.subtitle,
        summary: m.summary,
        facts: m.facts,
        extraPoints: m.extraPoints,
        examTip: m.examTip,
        keywords: m.keywords,
        createdAt: timestampToIsoString(m.createdAt),
        updatedAt: timestampToIsoString(m.updatedAt),
      })),
    }).catch((err) => {
      console.error('[MongoDB Backfill Error]', err);
    });
  }, [
    user,
    profileReady,
    accessStatus,
    bankLoaded,
    progressLoaded,
    mongoWorkspace?.configured,
    profile,
    syllabusItems,
    questionProgItems,
    bankQuestions,
    customQuestions,
    modelTests,
    notes,
    tasks,
    sessions,
    miscInfoEntries,
  ]);

  const syllabusMap = useMemo(() => {
    const map: Record<string, SyllabusProgressRecord> = {};
    (mongoWorkspace?.syllabusProgress ?? []).forEach((item) => {
      map[item.topicId] = {
        userId: item.userId,
        topicId: item.topicId,
        subjectId: item.subjectId,
        status: item.status,
        confidence: item.confidence,
        updatedAt: isoToFirestoreLikeTimestamp(item.updatedAt),
      };
    });
    syllabusItems.forEach((item) => {
      const existing = map[item.topicId];
      if (!existing) {
        map[item.topicId] = item;
        return;
      }
      const fsMs = getTimestampMillis(item.updatedAt);
      const mongoMs = getTimestampMillis(existing.updatedAt);
      if (fsMs === 0 || fsMs >= mongoMs) {
        map[item.topicId] = item;
      }
    });
    return map;
  }, [syllabusItems, mongoWorkspace?.syllabusProgress]);

  const mergedBankQuestions: BankQuestionRecord[] = useMemo(() => {
    const byId = new Map<string, BankQuestionRecord>();
    (mongoWorkspace?.bankQuestions ?? []).forEach((bq) => {
      const id = bq.questionId || bq.id || '';
      if (!id || deletedIdsRef.current.bank.has(id)) return;
      byId.set(id, {
        id,
        userId: bq.userId,
        questionId: id,
        subjectId: bq.subjectId,
        bcsBatch: bq.bcsBatch,
        batchGroup: bq.batchGroup,
        question: bq.question,
        options: bq.options,
        correctIndex: bq.correctIndex,
        explanation: bq.explanation,
        source: bq.source,
        updatedNote: bq.updatedNote,
        isCustom: bq.isCustom,
        createdAt: isoToFirestoreLikeTimestamp(bq.createdAt),
        updatedAt: isoToFirestoreLikeTimestamp(bq.updatedAt),
      });
    });
    bankQuestions.forEach((bq) => {
      if (deletedIdsRef.current.bank.has(bq.id)) return;
      const existing = byId.get(bq.id);
      if (!existing) {
        byId.set(bq.id, bq);
        return;
      }
      const fsMs = getTimestampMillis(bq.updatedAt ?? bq.createdAt);
      const mongoMs = getTimestampMillis(existing.updatedAt ?? existing.createdAt);
      if (fsMs === 0 || fsMs >= mongoMs) {
        byId.set(bq.id, bq);
      }
    });
    return Array.from(byId.values());
  }, [bankQuestions, mongoWorkspace?.bankQuestions]);

  const mergedCustomQuestions: CustomQuestionRecord[] = useMemo(() => {
    const byId = new Map<string, CustomQuestionRecord>();
    (mongoWorkspace?.customQuestions ?? []).forEach((cq) => {
      const id = cq.questionId || cq.id || '';
      if (!id || deletedIdsRef.current.custom.has(id)) return;
      byId.set(id, {
        id,
        userId: cq.userId,
        subjectId: cq.subjectId,
        question: cq.question,
        options: cq.options,
        correctIndex: cq.correctIndex,
        explanation: cq.explanation,
        source: cq.source,
        createdAt: isoToFirestoreLikeTimestamp(cq.createdAt),
        updatedAt: isoToFirestoreLikeTimestamp(cq.updatedAt),
      });
    });
    customQuestions.forEach((cq) => {
      if (deletedIdsRef.current.custom.has(cq.id)) return;
      const existing = byId.get(cq.id);
      if (!existing) {
        byId.set(cq.id, cq);
        return;
      }
      const fsMs = getTimestampMillis(cq.updatedAt ?? cq.createdAt);
      const mongoMs = getTimestampMillis(existing.updatedAt ?? existing.createdAt);
      if (fsMs === 0 || fsMs >= mongoMs) {
        byId.set(cq.id, cq);
      }
    });
    return Array.from(byId.values());
  }, [customQuestions, mongoWorkspace?.customQuestions]);

  const questionOverrides: Record<string, McqQuestion> = useMemo(() => {
    const map: Record<string, McqQuestion> = {};
    mergedBankQuestions.forEach((bq) => {
      map[bq.id] = normalizeQuestionGroup({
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
      });
    });
    return map;
  }, [mergedBankQuestions]);

  const mergedQuestions: McqQuestion[] = useMemo(() => {
    const dbById = new Map<string, McqQuestion>();
    const customFromDb: McqQuestion[] = [];

    for (let i = 0; i < mergedBankQuestions.length; i++) {
      const bq = mergedBankQuestions[i];
      const mapped = questionOverrides[bq.id];
      if (mapped) {
        dbById.set(bq.id, mapped);
        if (bq.isCustom) {
          customFromDb.push(mapped);
        }
      }
    }

    const archiveIdSet = new Set<string>();
    for (let i = 0; i < archiveQuestions.length; i++) {
      archiveIdSet.add(archiveQuestions[i].id);
    }

    const curatedIdSet = new Set<string>();
    const curatedMerged = new Array<McqQuestion>(CURATED_MCQ_BANK.length);
    for (let i = 0; i < CURATED_MCQ_BANK.length; i++) {
      const q = CURATED_MCQ_BANK[i];
      curatedIdSet.add(q.id);
      curatedMerged[i] =
        dbById.get(q.id) ?? (q.inDatabase === false ? q : { ...q, inDatabase: false });
    }

    const seenIds = new Set<string>(curatedIdSet);
    const out: McqQuestion[] = [];

    for (let i = 0; i < customFromDb.length; i++) {
      const q = customFromDb[i];
      if (seenIds.has(q.id) || archiveIdSet.has(q.id)) continue;
      seenIds.add(q.id);
      out.push(dbById.get(q.id) ?? q);
    }

    for (let i = 0; i < mergedCustomQuestions.length; i++) {
      const cq = mergedCustomQuestions[i];
      if (dbById.has(cq.id) || seenIds.has(cq.id)) continue;
      seenIds.add(cq.id);
      out.push({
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
      });
    }

    for (let i = 0; i < archiveQuestions.length; i++) {
      const q = archiveQuestions[i];
      if (seenIds.has(q.id)) continue;
      seenIds.add(q.id);
      out.push(
        dbById.get(q.id) ?? (q.inDatabase === false ? q : { ...q, inDatabase: false })
      );
    }

    for (let i = 0; i < curatedMerged.length; i++) {
      out.push(curatedMerged[i]);
    }

    return out;
  }, [mergedBankQuestions, questionOverrides, mergedCustomQuestions, archiveQuestions]);

  const mergedNotes: StudyNoteRecord[] = useMemo(() => {
    const byId = new Map<string, StudyNoteRecord>();
    (mongoWorkspace?.studyNotes ?? []).forEach((n) => {
      const id = n.noteId || n.id || '';
      if (!id || deletedIdsRef.current.notes.has(id)) return;
      byId.set(id, {
        id,
        userId: n.userId,
        subjectId: n.subjectId,
        title: n.title,
        content: n.content,
        pinned: n.pinned,
        createdAt: isoToFirestoreLikeTimestamp(n.createdAt),
        updatedAt: isoToFirestoreLikeTimestamp(n.updatedAt),
      });
    });
    notes.forEach((n) => {
      if (deletedIdsRef.current.notes.has(n.id)) return;
      const existing = byId.get(n.id);
      if (!existing) {
        byId.set(n.id, n);
        return;
      }
      const fsMs = getTimestampMillis(n.updatedAt ?? n.createdAt);
      const mongoMs = getTimestampMillis(existing.updatedAt ?? existing.createdAt);
      if (fsMs === 0 || fsMs >= mongoMs) {
        byId.set(n.id, n);
      }
    });
    return Array.from(byId.values());
  }, [notes, mongoWorkspace?.studyNotes]);

  const mergedTasks: StudyTaskRecord[] = useMemo(() => {
    const byId = new Map<string, StudyTaskRecord>();
    (mongoWorkspace?.studyTasks ?? []).forEach((t) => {
      const id = t.taskId || t.id || '';
      if (!id || deletedIdsRef.current.tasks.has(id)) return;
      byId.set(id, {
        id,
        userId: t.userId,
        subjectId: t.subjectId,
        title: t.title,
        completed: t.completed,
        dueDate: t.dueDate,
        createdAt: isoToFirestoreLikeTimestamp(t.createdAt),
        updatedAt: isoToFirestoreLikeTimestamp(t.updatedAt),
      });
    });
    tasks.forEach((t) => {
      if (deletedIdsRef.current.tasks.has(t.id)) return;
      const existing = byId.get(t.id);
      if (!existing) {
        byId.set(t.id, t);
        return;
      }
      const fsMs = getTimestampMillis(t.updatedAt ?? t.createdAt);
      const mongoMs = getTimestampMillis(existing.updatedAt ?? existing.createdAt);
      if (fsMs === 0 || fsMs >= mongoMs) {
        byId.set(t.id, t);
      }
    });
    return Array.from(byId.values());
  }, [tasks, mongoWorkspace?.studyTasks]);

  const mergedSessions: StudySessionRecord[] = useMemo(() => {
    const byId = new Map<string, StudySessionRecord>();
    (mongoWorkspace?.studySessions ?? []).forEach((s) => {
      const id = s.sessionId || s.id || '';
      if (!id || deletedIdsRef.current.sessions.has(id)) return;
      byId.set(id, {
        id,
        userId: s.userId,
        subjectId: s.subjectId,
        minutes: s.minutes,
        note: s.note,
        createdAt: isoToFirestoreLikeTimestamp(s.createdAt),
      });
    });
    sessions.forEach((s) => {
      if (deletedIdsRef.current.sessions.has(s.id)) return;
      byId.set(s.id, s);
    });
    return Array.from(byId.values());
  }, [sessions, mongoWorkspace?.studySessions]);

  const mergedMiscInfo: MiscInfoEntryRecord[] = useMemo(() => {
    const byId = new Map<string, MiscInfoEntryRecord>();
    (mongoWorkspace?.miscInfo ?? []).forEach((m) => {
      const id = m.entryId || m.id || '';
      if (!id || deletedIdsRef.current.miscInfo.has(id)) return;
      byId.set(id, {
        id,
        userId: m.userId,
        categoryId: m.categoryId,
        subjectId: m.subjectId,
        title: m.title,
        subtitle: m.subtitle ?? '',
        summary: m.summary ?? '',
        facts: Array.isArray(m.facts) ? m.facts : [],
        extraPoints: Array.isArray(m.extraPoints) ? m.extraPoints : [],
        examTip: m.examTip ?? '',
        keywords: Array.isArray(m.keywords) ? m.keywords : [],
        createdAt: isoToFirestoreLikeTimestamp(m.createdAt),
        updatedAt: isoToFirestoreLikeTimestamp(m.updatedAt),
      });
    });
    miscInfoEntries.forEach((m) => {
      if (deletedIdsRef.current.miscInfo.has(m.id)) return;
      const existing = byId.get(m.id);
      if (!existing) {
        byId.set(m.id, m);
        return;
      }
      const fsMs = getTimestampMillis(m.updatedAt ?? m.createdAt);
      const mongoMs = getTimestampMillis(existing.updatedAt ?? existing.createdAt);
      if (fsMs === 0 || fsMs >= mongoMs) {
        byId.set(m.id, m);
      }
    });
    return Array.from(byId.values());
  }, [miscInfoEntries, mongoWorkspace?.miscInfo]);

  const mergedModelTests: ModelTestResultRecord[] = useMemo(() => {
    const byId = new Map<string, ModelTestResultRecord>();
    (mongoWorkspace?.modelTests ?? []).forEach((m) => {
      const id = m.resultId || m.id || '';
      if (!id || deletedIdsRef.current.modelTests.has(id)) return;
      byId.set(id, {
        id,
        userId: m.userId,
        title: m.title,
        mode: m.mode,
        subjectFilter: m.subjectFilter,
        totalQuestions: m.totalQuestions,
        answeredCount: m.answeredCount,
        correctCount: m.correctCount,
        wrongCount: m.wrongCount,
        score: m.score,
        durationSeconds: m.durationSeconds,
        createdAt: isoToFirestoreLikeTimestamp(m.createdAt),
      });
    });
    modelTests.forEach((m) => {
      if (deletedIdsRef.current.modelTests.has(m.id)) return;
      byId.set(m.id, m);
    });
    return Array.from(byId.values());
  }, [modelTests, mongoWorkspace?.modelTests]);

  const questionProgressMap = useMemo(() => {
    const map: Record<string, QuestionProgressRecord> = {};
    (mongoWorkspace?.questionProgress ?? []).forEach((item) => {
      map[item.questionId] = {
        userId: item.userId,
        questionId: item.questionId,
        subjectId: item.subjectId,
        attempts: item.attempts,
        correctCount: item.correctCount,
        lastWrong: item.lastWrong,
        bookmarked: item.bookmarked,
        isRead: item.isRead,
        ...(item.readAt ? { readAt: isoToFirestoreLikeTimestamp(item.readAt) } : {}),
        trashed: item.trashed,
        purged: item.purged,
        updatedAt: isoToFirestoreLikeTimestamp(item.updatedAt),
      };
    });
    questionProgItems.forEach((item) => {
      const existing = map[item.questionId];
      if (!existing) {
        map[item.questionId] = item;
        return;
      }
      const fsMs = getTimestampMillis(item.updatedAt);
      const mongoMs = getTimestampMillis(existing.updatedAt);
      if (fsMs === 0 || fsMs >= mongoMs) {
        map[item.questionId] = {
          ...item,
          ...(existing.readAt && item.readAt === undefined ? { readAt: existing.readAt } : {}),
        };
      }
    });
    Object.entries(localReadAtMap).forEach(([qid, readMs]) => {
      const prog = map[qid];
      if (!prog || !prog.isRead) return;
      const existingReadMs = getTimestampMillis(prog.readAt);
      if (readMs > existingReadMs) {
        map[qid] = {
          ...prog,
          readAt: isoToFirestoreLikeTimestamp(new Date(readMs).toISOString()),
        };
      }
    });
    return map;
  }, [questionProgItems, mongoWorkspace?.questionProgress, localReadAtMap]);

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
    mergedQuestions.forEach((raw) => {
      const q = normalizeQuestionGroup(raw);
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

  const {
    savedRecentQuestions,
    nonRecentQuestions,
    bcsQuestionCount,
    pscQuestionCount,
    otherQuestionCount,
    liveMcqQuestionCount,
  } = useMemo(() => {
    const recent: McqQuestion[] = [];
    const nonRecent: McqQuestion[] = [];
    let bcsCount = 0;
    let pscCount = 0;
    let otherCount = 0;
    let liveCount = 0;

    for (let i = 0; i < allQuestions.length; i++) {
      const q = allQuestions[i];
      if (isRecentAffairsQuestion(q)) {
        recent.push(q);
      } else {
        nonRecent.push(q);
      }
      if (isBcsQuestion(q)) bcsCount += 1;
      if (q.batchGroup === 'psc-non-cadre') pscCount += 1;
      else if (q.batchGroup === 'other-exams') otherCount += 1;
      else if (q.batchGroup === 'live-mcq') liveCount += 1;
    }

    return {
      savedRecentQuestions: recent,
      nonRecentQuestions: nonRecent,
      bcsQuestionCount: bcsCount,
      pscQuestionCount: pscCount,
      otherQuestionCount: otherCount,
      liveMcqQuestionCount: liveCount,
    };
  }, [allQuestions]);

  const trashedRecentQuestions = useMemo(
    () => trashedQuestions.filter(isRecentAffairsQuestion),
    [trashedQuestions]
  );

  useEffect(() => {
    const activeIds = Object.values(questionProgressMap)
      .filter((qp) => !qp.trashed && !qp.purged && (qp.lastWrong || qp.bookmarked))
      .map((qp) => qp.questionId);
    if (activeIds.length === 0) return;

    const neededModules = TOPIC_MODULES.filter(
      (mod) =>
        Boolean(mod.dataUrl) &&
        !topicProgressFetchRef.current.has(mod.id) &&
        activeIds.some((id) => id.startsWith(mod.idPrefix))
    );
    if (neededModules.length === 0) return;

    let cancelled = false;
    neededModules.forEach((mod) => {
      topicProgressFetchRef.current.add(mod.id);
      void loadTopicQuestions(mod)
        .then((items) => {
          if (!cancelled) {
            setTopicProgressModules((prev) => ({ ...prev, [mod.id]: items }));
          }
        })
        .catch(() => {
          topicProgressFetchRef.current.delete(mod.id);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [questionProgressMap]);

  const practiceAndVaultQuestions = useMemo(() => {
    const activeTopicMap = new Map<string, McqQuestion>();
    const existingIds = new Set(allQuestions.map((q) => q.id));

    const checkAndAddTopic = (item: TopicMcqItem) => {
      if (existingIds.has(item.id) || activeTopicMap.has(item.id)) return;
      const prog = questionProgressMap[item.id];
      if (!prog || prog.trashed || prog.purged) return;
      if (!prog.lastWrong && !prog.bookmarked) return;
      const baseMcq = toMcqQuestion(item);
      activeTopicMap.set(item.id, questionOverrides[item.id] ?? baseMcq);
    };

    ALL_TOPIC_QUESTIONS.forEach(checkAndAddTopic);
    Object.values(topicProgressModules).forEach((items) => {
      items.forEach(checkAndAddTopic);
    });

    if (activeTopicMap.size === 0) return allQuestions;
    return [...allQuestions, ...Array.from(activeTopicMap.values())];
  }, [allQuestions, questionProgressMap, questionOverrides, topicProgressModules]);

  const isPracticeDataLoading =
    !progressLoaded ||
    archiveLoadingByScope.bcs ||
    archiveLoadingByScope.psc ||
    archiveLoadingByScope.other ||
    archiveLoadingByScope['live-mcq'];

  const mistakeCount = useMemo(
    () =>
      practiceAndVaultQuestions.filter((q) =>
        Boolean(questionProgressMap[q.id]?.lastWrong)
      ).length,
    [practiceAndVaultQuestions, questionProgressMap]
  );

  const pendingRequestCount = useMemo(
    () => signupRequests.filter((r) => r.status === 'pending').length,
    [signupRequests]
  );

  const todayFocusMinutes = useMemo(() => {
    const todayStr = getDhakaDateKey();
    return mergedSessions.reduce((total, ses) => {
      if (typeof ses.createdAt?.toDate !== 'function') return total;
      return getDhakaDateKey(ses.createdAt.toDate()) === todayStr
        ? total + ses.minutes
        : total;
    }, 0);
  }, [mergedSessions]);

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

  const syncMiscInfoRoute = React.useCallback(
    (nextMiscInfo: MiscInfoRouteState, options?: { replace?: boolean }) => {
      const prev = routeStateRef.current;
      if (prev.view !== 'misc-info') return;
      commitRoute(
        { ...prev, isRoot: false, miscInfo: nextMiscInfo },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitRoute]
  );

  const syncJobPrepRoute = React.useCallback(
    (nextJobPrep: JobPrepRouteState, options?: { replace?: boolean }) => {
      const prev = routeStateRef.current;
      if (prev.view !== 'job-prep') return;
      commitRoute(
        { ...prev, isRoot: false, jobPrep: nextJobPrep },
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

  const handleNavigate = (
    view: AppView,
    subjectFilter: SubjectId | 'all' = 'all',
    mode: PracticeFilterMode = 'all'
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
        readFilter: 'unread',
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
    } else if (view === 'misc-info') {
      next.miscInfo = {
        category: 'all',
        query: '',
      };
    } else if (view === 'job-prep') {
      next.jobPrep = {
        track: prev.jobPrep.track || (EXAM_BLUEPRINTS[0]?.id ?? 'bcs-official-200'),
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
    if (focusMode) {
      setMobileNavOpen(false);
      setZenExitRevealed(false);
      setZenExitPinned(false);
    } else {
      setZenExitRevealed(false);
      setZenExitPinned(false);
      zenHoveringBarRef.current = false;
      if (zenHideTimerRef.current !== null) {
        window.clearTimeout(zenHideTimerRef.current);
        zenHideTimerRef.current = null;
      }
    }
  }, [focusMode]);

  useEffect(() => {
    if (!focusMode) return;

    const clearHideTimer = () => {
      if (zenHideTimerRef.current !== null) {
        window.clearTimeout(zenHideTimerRef.current);
        zenHideTimerRef.current = null;
      }
    };

    const scheduleHide = (delayMs: number) => {
      clearHideTimer();
      zenHideTimerRef.current = window.setTimeout(() => {
        if (!zenHoveringBarRef.current && !zenExitPinnedRef.current) {
          setZenExitRevealed(false);
        }
      }, delayMs);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (e.clientY <= 48) {
        clearHideTimer();
        if (!zenExitRevealedRef.current) {
          setZenExitRevealed(true);
        }
      } else if (
        e.clientY > 110 &&
        zenExitRevealedRef.current &&
        !zenHoveringBarRef.current &&
        !zenExitPinnedRef.current
      ) {
        scheduleHide(360);
      }
    };

    const onDocumentMouseLeave = () => {
      if (
        zenExitRevealedRef.current &&
        !zenHoveringBarRef.current &&
        !zenExitPinnedRef.current
      ) {
        scheduleHide(400);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      if (touch.clientY <= 56) {
        clearHideTimer();
        setZenExitRevealed(true);
        scheduleHide(4500);
      }
    };

    const onZenKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (appSettingsOpen || quickJumpOpen) return;
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      e.preventDefault();
      clearHideTimer();
      if (!zenExitRevealedRef.current) {
        setZenExitPinned(true);
        setZenExitRevealed(true);
      } else {
        setFocusMode(false);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onDocumentMouseLeave);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('keydown', onZenKeyDown);

    return () => {
      clearHideTimer();
      window.removeEventListener('mousemove', onMouseMove);
      document.documentElement.removeEventListener('mouseleave', onDocumentMouseLeave);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('keydown', onZenKeyDown);
    };
  }, [focusMode, appSettingsOpen, quickJumpOpen, setFocusMode]);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        Boolean(target?.closest('input, textarea, select')) ||
        Boolean(target?.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShortcutsModalOpen(false);
        setQuickJumpOpen((prev) => {
          const next = !prev;
          if (next) {
            setQuickJumpQuery('');
            setQuickJumpCursor(0);
          }
          return next;
        });
      } else if (e.key === '?' && !isTextInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setQuickJumpOpen(false);
        setShortcutsModalOpen((prev) => !prev);
      } else if (e.key === 'Escape' && shortcutsModalOpen) {
        e.preventDefault();
        setShortcutsModalOpen(false);
      } else if (e.key === 'Escape' && quickJumpOpen) {
        e.preventDefault();
        setQuickJumpOpen(false);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [quickJumpOpen, shortcutsModalOpen]);

  useEffect(() => {
    if (!quickJumpOpen) return;
    const t = window.setTimeout(() => {
      quickJumpInputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(t);
  }, [quickJumpOpen]);

  if (authLoading) {
    return <AppLaunchScreen message="Verifying workspace & syncing archive..." />;
  }

  if (!user) {
    return <AuthGate />;
  }

  if (accessStatus !== 'approved') {
    return <AccessStatusGate />;
  }

  const handleExportWorkspaceBackup = async () => {
    setBackupBusy(true);
    setBackupFeedback(null);
    try {
      const envelope = await buildWorkspaceBackupEnvelope({
        profile,
        syllabusMap,
        notes: mergedNotes,
        tasks: mergedTasks,
        sessions: mergedSessions,
        modelTests: mergedModelTests,
        customQuestions: mergedCustomQuestions,
        miscInfo: mergedMiscInfo,
      });
      const blob = new Blob([JSON.stringify(envelope, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateTag = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `job-assistant-backup-${dateTag}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupFeedback({
        type: 'success',
        text: `Exported verified backup (${envelope.stats.notes} notes, ${envelope.stats.modelTests} tests, ${envelope.stats.customQuestions} custom MCQs · SHA-256 ${envelope.sha256.slice(0, 10)}).`,
      });
    } catch (err) {
      setBackupFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to export workspace backup.',
      });
    } finally {
      setBackupBusy(false);
    }
  };

  const handleRestoreBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBackupBusy(true);
    setBackupFeedback(null);
    try {
      const rawText = await file.text();
      const envelope = await parseAndVerifyBackupEnvelope(rawText);
      const summary = await restoreWorkspaceBackupData({
        userId: user.uid,
        envelope,
        existingNotes: mergedNotes,
        existingTasks: mergedTasks,
        existingCustomQuestions: mergedCustomQuestions,
        existingMiscInfo: mergedMiscInfo,
        updateProfileSettings,
      });
      setBackupFeedback({
        type: 'success',
        text: `Restored ${summary.notes} notes, ${summary.tasks} tasks, ${summary.syllabusTopics} syllabus topics, ${summary.modelTests} mock tests, and ${summary.customQuestions} custom MCQs (${summary.skippedDuplicates} duplicates skipped).`,
      });
    } catch (err) {
      setBackupFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not restore workspace backup.',
      });
    } finally {
      setBackupBusy(false);
    }
  };

  const activeNavConfig = NAV_ITEMS.find((n) => n.id === activeView);
  const activeNavLabel = activeNavConfig?.label ?? 'Overview';
  const activeGroupLabel = activeNavConfig ? NAV_GROUP_LABELS[activeNavConfig.group] : 'Plan & Progress';
  const displayName = profile?.displayName ?? user.displayName ?? 'Aspirant';
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'BP';

  const isArchiveViewActive =
    activeView === 'question-bank' ||
    activeView === 'psc-question-bank' ||
    activeView === 'other-question-bank' ||
    activeView === 'live-mcq-bank';

  const activeArchiveScopeCount =
    activeView === 'question-bank'
      ? bcsQuestionCount
      : activeView === 'psc-question-bank'
        ? pscQuestionCount
        : activeView === 'other-question-bank'
          ? otherQuestionCount
          : activeView === 'live-mcq-bank'
            ? liveMcqQuestionCount
            : 0;

  const activeArchiveFilterCount =
    (routeState.bank.subject !== 'all' ? 1 : 0) +
    (routeState.bank.batch !== 'all' ? 1 : 0) +
    (routeState.bank.tab !== 'all' ? 1 : 0) +
    (routeState.bank.readFilter !== 'unread' ? 1 : 0) +
    (routeState.bank.query.trim() ? 1 : 0);

  const handleOpenBankFiltersFromSidebar = (isMobile: boolean) => {
    if (isMobile) {
      setMobileNavOpen(false);
    }
    setBankFiltersOpenToken((prev) => prev + 1);
  };

  const scrollArchiveToTop = (isMobile: boolean) => {
    if (isMobile) {
      setMobileNavOpen(false);
    }
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navBadgeCount = (id: AppView): number | null => {
    if (id === 'notes' && mistakeCount > 0) return mistakeCount;
    if (id === 'recent') return RECENT_2026_TOTAL_COUNT + savedRecentQuestions.length;
    if (id === 'question-bank' && bcsQuestionCount > 0) return bcsQuestionCount;
    if (id === 'psc-question-bank' && pscQuestionCount > 0) return pscQuestionCount;
    if (id === 'other-question-bank' && otherQuestionCount > 0) return otherQuestionCount;
    if (id === 'live-mcq-bank' && liveMcqQuestionCount > 0) return liveMcqQuestionCount;
    if (id === 'topic-bank' && TOPIC_TOTAL_COUNT > 0) return TOPIC_TOTAL_COUNT;
    if (id === 'subject-blogs' && BLOG_TOTAL_COUNT > 0) return BLOG_TOTAL_COUNT;
    if (id === 'misc-info' && MISC_INFO_TOPICS.length + mergedMiscInfo.length > 0) {
      return MISC_INFO_TOPICS.length + mergedMiscInfo.length;
    }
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
        className={`relative group w-full rounded-xl flex items-center overflow-hidden transition-all duration-150 cursor-pointer whitespace-nowrap ${collapsed
          ? 'h-10 px-0 justify-center'
          : isMobile
            ? 'px-2.5 min-h-[44px] py-2 text-[14px] justify-between gap-2.5 text-left'
            : 'px-2.5 py-[7px] text-[13.5px] justify-between gap-2.5 text-left'
          } ${isActive
            ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)]/85 font-semibold shadow-2xs'
            : 'border border-transparent text-[var(--ink-secondary)] font-medium hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)]/85'
          }`}
      >
        {isActive && !collapsed && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[var(--accent-primary)]"
          />
        )}
        {collapsed ? (
          <Icon
            className={`w-[17px] h-[17px] shrink-0 transition-colors duration-150 ${isActive ? 'text-[var(--accent-ink)]' : chip.icon
              }`}
            aria-hidden="true"
          />
        ) : (
          <>
            <span className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1 pl-0.5">
              <Icon
                className={`w-[17px] h-[17px] shrink-0 transition-colors duration-150 ${isActive ? 'text-[var(--accent-ink)]' : chip.icon
                  }`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </span>

            {badge !== null && (
              <span
                className={`relative z-10 font-mono-tabular text-[11px] font-semibold shrink-0 px-1.5 py-0.5 rounded-md ${item.id === 'notes'
                  ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                  : isActive
                    ? 'bg-[var(--bg-surface)]/75 text-[var(--accent-ink)]'
                    : 'text-[var(--ink-muted)]'
                  }`}
              >
                {badge > 999 ? `${Math.floor(badge / 1000)}k+` : badge}
              </span>
            )}
          </>
        )}
      </button>
    );
  };

  const renderGroupedNav = (isMobile = false) => {
    const groups: Array<{ id: NavGroup; label: string }> = [
      { id: 'plan', label: NAV_GROUP_LABELS.plan },
      { id: 'learn', label: NAV_GROUP_LABELS.learn },
      { id: 'archives', label: NAV_GROUP_LABELS.archives },
      { id: 'tools', label: NAV_GROUP_LABELS.tools },
      ...(isAdmin ? [{ id: 'admin' as const, label: NAV_GROUP_LABELS.admin }] : []),
    ];
    const collapsed = !isMobile && sidebarCollapsed;

    return (
      <div className="space-y-3">
        {groups.map((grp, idx) => {
          const items = NAV_ITEMS.filter((i) => i.group === grp.id);
          const isCollapsibleArchives = !isMobile && !collapsed && grp.id === 'archives';
          const showItems = !isCollapsibleArchives || archivesExpanded || isArchiveViewActive;

          return (
            <div
              key={grp.id}
              className={idx > 0 ? 'pt-2.5 border-t border-[var(--border-hairline)]' : ''}
            >
              {isMobile ? (
                <div className="px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] truncate">
                  {grp.label}
                </div>
              ) : (
                <div
                  aria-hidden={collapsed || undefined}
                  className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ${collapsed
                    ? 'grid-rows-[0fr] opacity-0 mb-0 pointer-events-none'
                    : 'grid-rows-[1fr] opacity-100 mb-1'
                    }`}
                >
                  <div className="overflow-hidden">
                    {isCollapsibleArchives ? (
                      <button
                        type="button"
                        onClick={() => setArchivesExpanded((prev) => !prev)}
                        aria-expanded={showItems}
                        className="w-full px-2.5 pb-0.5 flex items-center justify-between gap-2 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                      >
                        <span className="truncate whitespace-nowrap">{grp.label}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-150 shrink-0 ${showItems ? '' : '-rotate-90'
                            }`}
                          aria-hidden="true"
                        />
                      </button>
                    ) : (
                      <div className="px-2.5 pb-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] truncate whitespace-nowrap">
                        {grp.label}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {showItems && (
                <div className="space-y-0.5">
                  {items.map((item) => renderNavButton(item, isMobile))}
                  {grp.id === 'archives' && isArchiveViewActive && (
                    collapsed ? (
                      <div className="pt-1.5 mt-1.5 border-t border-[var(--border-hairline)] space-y-1">
                        <button
                          type="button"
                          onClick={() => handleOpenBankFiltersFromSidebar(false)}
                          title={`Filters & Search · ${activeArchiveScopeCount.toLocaleString()} Qs`}
                          aria-label={`Filters & Search (${activeArchiveScopeCount.toLocaleString()} questions)`}
                          className="relative w-full h-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] hover:border-[var(--accent-border)] text-[var(--accent-ink)] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <SlidersHorizontal className="w-[17px] h-[17px]" aria-hidden="true" />
                          {activeArchiveFilterCount > 0 && (
                            <span className="absolute top-1.5 right-2 min-w-[15px] h-[15px] px-1 rounded bg-[var(--accent-primary)] text-[var(--accent-on-primary)] text-[9.5px] font-mono-tabular font-bold flex items-center justify-center">
                              {activeArchiveFilterCount}
                            </span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollArchiveToTop(false)}
                          title="Back to top"
                          aria-label="Scroll to top of question bank"
                          className="w-full h-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:text-[var(--accent-ink)] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowUp className="w-[16px] h-[16px]" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <div className="pt-1.5 mt-1.5 border-t border-[var(--border-hairline)] flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenBankFiltersFromSidebar(isMobile)}
                          className={`flex-1 min-w-0 rounded-xl border flex items-center justify-between gap-2 px-2.5 text-left transition-colors cursor-pointer ${isMobile ? 'min-h-[42px] py-2' : 'min-h-[36px] py-1.5'
                            } ${activeArchiveFilterCount > 0
                              ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                              : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] hover:border-[var(--accent-border)] font-medium'
                            }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <SlidersHorizontal
                              className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="text-[12.5px] truncate">Filters &amp; Search</span>
                          </span>
                          <span className="flex items-center gap-1 shrink-0">
                            {activeArchiveScopeCount > 0 && (
                              <span className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)]">
                                {activeArchiveScopeCount.toLocaleString()} Qs
                              </span>
                            )}
                            {activeArchiveFilterCount > 0 && (
                              <span className="inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 rounded bg-[var(--accent-primary)] text-[var(--accent-on-primary)] text-[10px] font-mono-tabular font-bold">
                                {activeArchiveFilterCount}
                              </span>
                            )}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollArchiveToTop(isMobile)}
                          aria-label="Scroll to top of question bank"
                          title="Back to top"
                          className={`shrink-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--accent-ink)] text-[var(--ink-secondary)] flex items-center justify-center transition-colors cursor-pointer ${isMobile ? 'min-h-[42px] w-[42px]' : 'min-h-[36px] w-9'
                            }`}
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )
                  )}
                </div>
              )}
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

  const dueReviewCount = (() => {
    let count = 0;
    for (let i = 0; i < practiceAndVaultQuestions.length; i++) {
      const q = practiceAndVaultQuestions[i];
      if (isQuestionDueForReview(questionProgressMap[q.id])) count += 1;
    }
    return count;
  })();

  const quickJumpEntries: QuickJumpEntry[] = (() => {
    const entries: QuickJumpEntry[] = [
      ...(dueReviewCount > 0
        ? [
          {
            id: 'action-due-review',
            title: `Spaced Review Due (${dueReviewCount} Qs)`,
            subtitle: 'Practice questions prioritized by your retention curve',
            badge: 'Due',
            run: () => handleNavigate('practice', 'all', 'due'),
          },
        ]
        : []),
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
        id: 'action-app-settings',
        title: 'Open Site & App Settings',
        subtitle: 'Theme, Standard vs Eye Comfort palette, reading font size, AI engine, and study goals',
        badge: 'Settings',
        run: () => openAppSettings('appearance'),
      },
      {
        id: 'action-theme',
        title: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle light and dark surface theme',
        badge: 'Theme',
        run: () => toggleTheme(),
      },
      {
        id: 'action-eye-shield',
        title: eyeShield ? 'Switch to Enterprise Standard Colors' : 'Enable Eye Comfort Warm Colors',
        subtitle: 'Switch between crisp neutral slate and low-blue-light warm reading colors',
        badge: eyeShield ? 'Eye Comfort' : 'Standard',
        run: () => toggleEyeShield(),
      },
      {
        id: 'action-daraz-theme',
        title:
          colorProfile === 'daraz'
            ? 'Switch from Daraz Orange to Standard'
            : 'Enable Daraz Orange Theme',
        subtitle: 'Apply signature Daraz orange primary accent palette',
        badge: colorProfile === 'daraz' ? 'Daraz' : 'Palette',
        run: () => setColorProfile(colorProfile === 'daraz' ? 'standard' : 'daraz'),
      },
      {
        id: 'action-focus-mode',
        title: focusMode ? 'Exit Zen Focus Reading Mode' : 'Enter Zen Focus Reading Mode',
        subtitle: 'Hide sidebar, navbar, and filters to read only MCQs and actions',
        badge: focusMode ? 'ON' : 'Focus',
        run: () => toggleFocusMode(),
      },
      {
        id: 'action-text-scale',
        title: `Cycle Reading Text Size (${readingScale})`,
        subtitle: 'Switch between Default, Comfort, and Large question typography',
        badge: 'A+',
        run: () =>
          setReadingScale(
            readingScale === 'default'
              ? 'comfort'
              : readingScale === 'comfort'
                ? 'large'
                : 'default'
          ),
      },
      {
        id: 'action-ai-provider',
        title:
          aiProvider === 'gemini'
            ? 'Switch AI Engine to Groq'
            : 'Switch AI Engine to Gemini',
        subtitle: 'Toggle Groq ↔ Gemini across answer checks, short notes, recent digest & note organizer',
        badge: aiProvider === 'gemini' ? 'Gemini' : 'Groq',
        run: () => toggleAiProvider(),
      },
      {
        id: 'action-export-backup',
        title: 'Export Verified Workspace Backup (JSON)',
        subtitle: 'Download notes, tasks, study logs, mock tests & syllabus progress with SHA-256 checksum',
        badge: 'Backup',
        run: () => {
          void handleExportWorkspaceBackup();
        },
      },
      {
        id: 'action-shortcuts',
        title: 'Keyboard Shortcuts & Navigation',
        subtitle: 'View quick navigation and Zen reading hotkeys',
        badge: '?',
        run: () => setShortcutsModalOpen(true),
      },
      ...NAV_ITEMS.filter((n) => n.group !== 'admin' || isAdmin).map((item) => ({
        id: `nav-${item.id}`,
        title: item.label,
        subtitle: NAV_GROUP_LABELS[item.group],
        badge: navBadgeCount(item.id)?.toLocaleString(),
        run: () => handleNavigate(item.id),
      })),
      ...TOPIC_MODULES.map((mod) => ({
        id: `topic-mod-${mod.id}`,
        title: `Topics · ${mod.titleBn}`,
        subtitle: `${mod.titleEn} · ${mod.subtopics.length} chapters`,
        badge: `${mod.totalCount.toLocaleString()} Qs`,
        run: () => handleOpenTopicFromBlog(mod.id),
      })),
      ...BLOG_SUBJECTS.map((subj) => ({
        id: `blog-sub-${subj.slug}`,
        title: `Blog · ${subj.titleBn}`,
        subtitle: `${subj.titleEn} · ${subj.postCount} study notes`,
        badge: 'Blog',
        run: () => {
          setPracticeLaunch(null);
          setModelTestLaunch(null);
          setMobileNavOpen(false);
          const prev = routeStateRef.current;
          commitRoute(
            {
              ...prev,
              view: 'subject-blogs',
              isRoot: false,
              subjectBlogs: {
                subjectSlug: subj.slug,
                postId: null,
                statusFilter: 'all',
                onlyTables: false,
                query: '',
              },
            },
            'push'
          );
        },
      })),
      ...MISC_CATEGORIES.map((cat) => ({
        id: `misc-cat-${cat.id}`,
        title: `Misc Info · ${cat.titleBn}`,
        subtitle: cat.titleEn,
        badge: 'Misc Info',
        run: () => {
          setPracticeLaunch(null);
          setModelTestLaunch(null);
          setMobileNavOpen(false);
          const prev = routeStateRef.current;
          commitRoute(
            {
              ...prev,
              view: 'misc-info',
              isRoot: false,
              miscInfo: {
                category: cat.id,
                query: '',
              },
            },
            'push'
          );
        },
      })),
      ...EXAM_BLUEPRINTS.map((bp) => ({
        id: `job-track-${bp.id}`,
        title: `Job Prep · ${bp.title}`,
        subtitle: bp.subtitle,
        badge: 'Readiness',
        run: () => {
          setPracticeLaunch(null);
          setModelTestLaunch(null);
          setMobileNavOpen(false);
          const prev = routeStateRef.current;
          commitRoute(
            {
              ...prev,
              view: 'job-prep',
              isRoot: false,
              jobPrep: { track: bp.id },
            },
            'push'
          );
        },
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
      className={`h-dvh overflow-hidden w-full bg-[var(--bg-canvas)] text-[var(--ink-primary)] p-0 lg:p-3 flex flex-col gap-0 lg:grid ${focusMode
        ? 'lg:grid-cols-[minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]'
        : sidebarCollapsed
          ? 'lg:grid-cols-[74px_minmax(0,1fr)] lg:grid-rows-[58px_minmax(0,1fr)]'
          : 'lg:grid-cols-[268px_minmax(0,1fr)] lg:grid-rows-[58px_minmax(0,1fr)]'
        } lg:gap-3 lg:transition-[grid-template-columns] lg:duration-[220ms] print:block print:h-auto print:overflow-visible print:p-0 print:bg-white`}
    >
      <a
        href="#workspace-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[95] focus:px-3.5 focus:py-2 focus:rounded-xl focus:bg-[var(--accent-primary)] focus:text-[var(--accent-on-primary)] focus:text-xs focus:font-semibold focus:shadow-[var(--shadow-elevated)]"
      >
        Skip to main content
      </a>
      {/* GRID 1: Standalone Top-Left Brand Card (Desktop) */}
      {!focusMode && (
        <div
          className={`no-print hidden lg:flex lg:col-start-1 lg:row-start-1 h-[58px] shrink-0 items-center overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-shell)] shadow-[var(--shadow-card)] z-30 ${sidebarCollapsed ? 'justify-center px-2' : 'justify-start gap-2.5 px-4'
            }`}
        >
          <BrandLogoMark size={34} className="rounded-xl shrink-0 shadow-2xs" />
          {!sidebarCollapsed && (
            <div className="min-w-0 flex-1">
              <div className="font-display font-bold text-[14.5px] tracking-tight text-[var(--ink-primary)] truncate whitespace-nowrap leading-tight">
                Job Assistant
              </div>
              <div className="text-[11px] text-[var(--accent-ink)] font-semibold truncate whitespace-nowrap leading-tight mt-0.5">
                BCS &amp; PSC Workspace
              </div>
            </div>
          )}
        </div>
      )}

      {/* GRID 3: Standalone Bottom-Left Navigation Sidebar Card (Desktop) */}
      {!focusMode && (
        <div className="no-print group/sidebar relative hidden lg:flex lg:col-start-1 lg:row-start-2 min-h-0 h-full z-30">
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="absolute top-1/2 -right-3 -translate-y-1/2 z-40 w-6 h-10 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] text-[var(--ink-muted)] hover:text-[var(--accent-ink)] hover:border-[var(--accent-border)] flex items-center justify-center opacity-75 group-hover/sidebar:opacity-100 focus-visible:opacity-100 transition-all duration-150 cursor-pointer"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
            ) : (
              <ChevronLeft className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
            )}
          </button>
          <aside className="w-full h-full flex flex-col min-h-0 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-shell)] shadow-[var(--shadow-card)]">
            <nav
              className={`flex-1 min-h-0 px-2.5 py-3 overflow-y-auto overflow-x-hidden ${sidebarCollapsed ? 'no-scrollbar' : 'scrollbar-subtle'
                }`}
              aria-label="Primary Workspace Navigation"
            >
              {renderGroupedNav(false)}
            </nav>

            {/* Pinned Bottom Profile, Daily Focus & App Settings */}
            <div className="border-t border-[var(--border-hairline)] p-2.5 space-y-1.5 shrink-0 bg-[var(--bg-shell)]">
              <button
                type="button"
                onClick={openGoalEditor}
                title={
                  sidebarCollapsed
                    ? `${displayName} · ${profile?.targetBcs ?? '47th BCS'} (Profile & Goals)`
                    : 'Profile & Daily Goals'
                }
                className={`w-full min-w-0 rounded-xl border flex flex-col overflow-hidden transition-colors cursor-pointer ${sidebarCollapsed
                  ? 'h-9 px-0 items-center justify-center border-transparent bg-transparent hover:bg-[var(--bg-surface-soft)]'
                  : 'px-2.5 py-2 gap-1.5 text-left border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)]'
                  }`}
              >
                <div className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-2.5'}`}>
                  <span className="w-8 h-8 rounded-xl bg-[var(--accent-primary)] dark:bg-[var(--accent-soft)] dark:border dark:border-[var(--accent-border)] text-[var(--accent-on-primary)] dark:text-[var(--accent-ink)] text-[11px] font-bold flex items-center justify-center shrink-0">
                    {initials}
                  </span>
                  {!sidebarCollapsed && (
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold text-[var(--ink-primary)] truncate whitespace-nowrap flex items-center gap-1">
                        <span className="truncate">{displayName}</span>
                        <BadgeCheck
                          className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] truncate whitespace-nowrap font-mono-tabular">
                        {profile?.targetBcs ?? '47th BCS'} · {isAdmin ? 'Admin' : 'Aspirant'}
                      </div>
                    </div>
                  )}
                </div>
                {!sidebarCollapsed && (() => {
                  const goal = profile?.dailyGoalMinutes ?? 240;
                  const pct = Math.min(100, Math.round((todayFocusMinutes / goal) * 100));
                  return (
                    <div className="w-full pt-1 border-t border-[var(--border-hairline)]/70 flex items-center gap-2">
                      <div className="flex-1 h-1 rounded-full bg-[var(--bg-surface-soft)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono-tabular text-[10px] font-medium text-[var(--ink-muted)] shrink-0">
                        {todayFocusMinutes}/{goal}m
                      </span>
                    </div>
                  );
                })()}
              </button>

              {sidebarCollapsed ? (
                <>
                  <button
                    type="button"
                    onClick={() => openAppSettings('appearance')}
                    title="Site / App Settings"
                    aria-label="Site / App Settings"
                    className="w-full h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={signOutUser}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className="w-full h-9 rounded-xl border border-[var(--danger-border)]/45 bg-[var(--bg-surface)] hover:bg-[var(--danger-bg)] hover:border-[var(--danger-border)] text-[var(--danger-ink)] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openAppSettings('appearance')}
                    className="flex-1 min-w-0 h-9 px-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-between gap-1.5 overflow-hidden transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
                      <span className="truncate">Settings</span>
                    </span>
                    <span className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)] shrink-0">
                      {colorProfile === 'daraz'
                        ? 'Daraz'
                        : eyeShield
                          ? 'Warm'
                          : theme === 'dark'
                            ? 'Dark'
                            : 'Std'}
                    </span>
                  </button>
                  {/* jhsdjdhj */}
                  <button
                    type="button"
                    onClick={signOutUser}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className="h-9 px-2.5 rounded-xl border border-[var(--danger-border)]/45 bg-[var(--bg-surface)] hover:bg-[var(--danger-bg)] hover:border-[var(--danger-border)] text-xs font-semibold text-[var(--danger-ink)] flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* GRID 2: Floating Top Workspace Header Bar */}
      {!focusMode && (
        <header
          className="no-print lg:col-start-2 lg:row-start-1 min-h-[54px] lg:h-[58px] pt-[max(0.375rem,env(safe-area-inset-top))] pb-1.5 lg:py-0 shrink-0 bg-[var(--bg-shell)]/92 lg:bg-[var(--bg-shell)] backdrop-blur-md lg:backdrop-blur-none border-b border-[var(--border-hairline)] lg:border lg:rounded-2xl lg:shadow-[var(--shadow-card)] px-3.5 sm:px-5 flex items-center justify-between gap-2.5 z-30"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {activeView !== 'overview' ? (
              <button
                type="button"
                onClick={() => handleNavigate('overview')}
                aria-label="Back to Overview"
                title="Back to Overview"
                className="lg:hidden w-10 h-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] flex items-center justify-center transition-colors active:scale-95 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <BrandLogoMark size={34} className="lg:hidden rounded-xl shrink-0" />
            )}

            <div className="min-w-0 flex flex-col lg:flex-row lg:items-center lg:gap-2">
              <span className="hidden lg:inline text-xs font-medium text-[var(--ink-muted)] whitespace-nowrap">
                {activeView === 'overview' ? 'Workspace' : activeGroupLabel}
              </span>
              <span className="hidden lg:inline text-xs text-[var(--border-strong)]" aria-hidden="true">
                /
              </span>
              <AnimatePresence mode="wait">
                <motion.h1
                  key={activeView}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.12 }}
                  className="font-display font-bold lg:font-semibold text-[var(--ink-primary)] truncate text-[15px] sm:text-base lg:text-sm tracking-tight leading-tight"
                >
                  {activeView === 'overview' ? (
                    <>
                      <span className="lg:hidden">Job Assistant</span>
                      <span className="hidden lg:inline">{activeNavLabel}</span>
                    </>
                  ) : (
                    activeNavLabel
                  )}
                </motion.h1>
              </AnimatePresence>
              <span className="lg:hidden text-[11px] text-[var(--ink-muted)] font-mono-tabular truncate leading-tight">
                {profile?.targetBcs ?? '47th BCS'} · {allQuestions.length.toLocaleString()} MCQs
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setQuickJumpQuery('');
                setQuickJumpCursor(0);
                setQuickJumpOpen(true);
              }}
              aria-label="Quick jump to subject, bank, or action"
              title="Quick Jump (Ctrl+K)"
              className="hidden md:inline-flex items-center justify-center lg:justify-between gap-2 w-9 lg:w-[216px] xl:w-[260px] h-9 lg:px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 hover:bg-[var(--bg-surface-soft)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Search className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                <span className="hidden lg:inline truncate text-[var(--ink-muted)]">Search or jump...</span>
              </span>
              <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded-md bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] font-mono-tabular text-[10.5px] text-[var(--ink-muted)] shrink-0">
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
              className="md:hidden w-10 h-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--accent-ink)] flex items-center justify-center transition-colors active:scale-95 shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Open menu sidebar"
              aria-expanded={mobileNavOpen}
              className="lg:hidden w-10 h-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] flex items-center justify-center transition-colors active:scale-95 shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="hidden lg:flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleFocusMode}
                aria-pressed={focusMode}
                title={focusMode ? 'Exit Zen Focus Mode' : 'Zen Focus Reading Mode'}
                className={`h-9 px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${focusMode
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                  : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)]'
                  }`}
              >
                {focusMode ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Exit Focus</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                    <span>Zen Focus</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => openAppSettings('appearance')}
                aria-label="Open Site and App Settings"
                title="Site / App Settings"
                className="w-9 h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
              </button>
              <span className="h-5 w-px bg-[var(--border-hairline)] mx-0.5 shrink-0" aria-hidden="true" />
              {activeView === 'model-test' ? (
                <button
                  type="button"
                  onClick={() => handleNavigate('practice')}
                  className="h-9 px-3.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] hover:opacity-90 text-[var(--accent-ink)] text-xs font-semibold transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Practice Drill
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNavigate('model-test')}
                  className="h-9 px-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start Model Test
                </button>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Quick Study Jump Command Palette */}
      <AnimatePresence>
        {quickJumpOpen && (
          <div
            data-no-question-swipe="true"
            className="no-print fixed inset-0 z-[75] flex items-start justify-center pt-[10dvh] sm:pt-[12dvh] px-3 sm:px-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickJumpOpen(false)}
              className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Quick study jump"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.14 }}
              className="relative z-10 w-full max-w-xl rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-elevated)] overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] focus-within:border-[var(--accent-primary)] transition-colors flex items-center gap-2.5">
                <Search className="w-4 h-4 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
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
                  className="flex-1 border-0 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus-visible:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuickJumpOpen(false)}
                  aria-label="Close quick jump"
                  className="px-2 py-1 rounded-lg bg-[var(--bg-surface-soft)] text-[11px] font-mono-tabular text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  ESC
                </button>
              </div>

              <div className="max-h-[58dvh] overflow-y-auto scrollbar-subtle divide-y divide-[var(--border-hairline)]">
                {quickJumpEntries.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-[var(--ink-muted)]">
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
                        className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${selected
                          ? 'bg-[var(--accent-soft)]'
                          : 'hover:bg-[var(--bg-surface-soft)]'
                          }`}
                      >
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-semibold truncate ${selected
                              ? 'text-[var(--accent-ink)]'
                              : 'text-[var(--ink-primary)]'
                              }`}
                          >
                            {entry.title}
                          </div>
                          <div className="text-xs text-[var(--ink-muted)] truncate">
                            {entry.subtitle}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {entry.badge && (
                            <span
                              className={`text-[11px] font-mono-tabular font-semibold ${selected
                                ? 'text-[var(--accent-ink)]'
                                : 'text-[var(--ink-muted)]'
                                }`}
                            >
                              {entry.badge}
                            </span>
                          )}
                          {selected && (
                            <CornerDownLeft className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                <span>Quick Jump</span>
                <span className="hidden sm:inline font-mono-tabular">↑↓ Navigate · ↵ Open · ESC Close</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Slide-Over Sidebar Navigation */}
      <AnimatePresence>
        {!focusMode && mobileNavOpen && (
          <div
            data-no-question-swipe="true"
            className="no-print fixed inset-0 z-50 lg:hidden flex"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-[2px]"
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.aside
              aria-label="Mobile workspace sidebar"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 40 }}
              className="relative z-10 h-full w-[84vw] max-w-[320px] bg-[var(--bg-shell)] border-r border-[var(--border-hairline)] flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-elevated)]"
            >
              {/* Sidebar Header */}
              <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2.5 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BrandLogoMark size={36} className="rounded-xl shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-[var(--ink-primary)] flex items-center gap-1.5 truncate">
                      <span className="truncate">Job Assistant</span>
                      {isAdmin && (
                        <span className="text-[11px] font-semibold text-[var(--accent-ink)] shrink-0">
                          · Admin
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] truncate font-mono-tabular">
                      {displayName} · {profile?.targetBcs ?? '47th BCS'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close sidebar"
                  onClick={() => setMobileNavOpen(false)}
                  className="w-10 h-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:bg-[var(--bg-surface-soft)] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Daily Focus Progress Strip */}
              {(() => {
                const goal = profile?.dailyGoalMinutes ?? 240;
                const pct = Math.min(100, Math.round((todayFocusMinutes / goal) * 100));
                return (
                  <div className="px-4 py-2.5 bg-[var(--bg-surface-soft)] border-b border-[var(--border-hairline)] flex items-center gap-3 shrink-0">
                    <span className="text-[11px] font-medium text-[var(--ink-secondary)] whitespace-nowrap">
                      Today&apos;s Focus
                    </span>
                    <div className="flex-1 h-1.5 rounded-full bg-[var(--border-hairline)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent-ink)] whitespace-nowrap">
                      {todayFocusMinutes}m / {goal}m
                    </span>
                  </div>
                );
              })()}

              {/* Quick Controls Strip: Theme, Zen Focus, Haptics & App Settings */}
              <div className="px-3 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-shell)] shrink-0">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    className="min-h-[40px] px-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[11.5px] font-semibold text-[var(--ink-primary)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {theme === 'dark' ? (
                      <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                    )}
                    <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      toggleFocusMode();
                    }}
                    aria-pressed={focusMode}
                    className={`min-h-[40px] px-2.5 rounded-xl border text-[11.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${focusMode
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-primary)]'
                      }`}
                  >
                    {focusMode ? (
                      <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                    )}
                    <span>{focusMode ? 'Exit Focus' : 'Zen Focus'}</span>
                  </button>

                  <button
                    type="button"
                    data-haptic="custom"
                    onClick={toggleHapticFeedback}
                    aria-pressed={hapticFeedback}
                    className={`min-h-[40px] px-2.5 rounded-xl border text-[11.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${hapticFeedback
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)]'
                      }`}
                  >
                    <Vibrate className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{hapticFeedback ? 'Haptics On' : 'Haptics Off'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openAppSettings('appearance')}
                    className="min-h-[40px] px-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[11.5px] font-semibold text-[var(--ink-primary)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                    <span>Settings</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Navigation + Useful Links */}
              <div className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-4 scrollbar-subtle">
                <nav aria-label="Sidebar Workspace Navigation">
                  {renderGroupedNav(true)}
                </nav>

                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1">
                  <div className="px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Useful Links
                  </div>

                  {mistakeCount > 0 && (
                    <button
                      type="button"
                      onClick={() => handleNavigate('practice', 'all', 'mistakes')}
                      className="w-full min-h-[42px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left text-[13.5px] font-medium text-[var(--warning-ink)] hover:bg-[var(--warning-bg)] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">Mistake Vault Drill</span>
                      </span>
                      <span className="font-mono-tabular text-[11px] font-semibold text-[var(--warning-ink)] shrink-0">
                        {mistakeCount}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleNavigate('question-bank', 'all', 'bookmarked')}
                    className="w-full min-h-[42px] px-2.5 py-2 rounded-lg flex items-center gap-2.5 text-left text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] transition-colors cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                    <span className="truncate">Saved Question Bookmarks</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenInfographics}
                    className="w-full min-h-[42px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
                      <span className="truncate">Study Infographics</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)] shrink-0">
                      {STUDY_INFOGRAPHICS.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTopicFromBlog('bd-constitution')}
                    className="w-full min-h-[42px] px-2.5 py-2 rounded-lg flex items-center gap-2.5 text-left text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] transition-colors cursor-pointer"
                  >
                    <BookMarked className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">Bangladesh Constitution Bank</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      setQuickJumpQuery('');
                      setQuickJumpCursor(0);
                      setQuickJumpOpen(true);
                    }}
                    className="w-full min-h-[42px] px-2.5 py-2 rounded-lg flex items-center gap-2.5 text-left text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] transition-colors cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                    <span className="truncate">Quick Jump Search</span>
                  </button>

                  <a
                    href="https://bpsc.gov.bd/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileNavOpen(false)}
                    className="w-full min-h-[42px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Landmark className="w-4 h-4 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                      <span className="truncate">BPSC Official Portal</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Sidebar Footer Actions */}
              <div className="px-3 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  <PWAInstallButton variant="compact" />
                </div>
                <button
                  type="button"
                  onClick={signOutUser}
                  aria-label="Sign out of workspace"
                  className="ml-auto min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--danger-border)]/45 bg-[var(--bg-surface)] hover:bg-[var(--danger-bg)] hover:border-[var(--danger-border)] text-xs font-semibold text-[var(--danger-ink)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* GRID 4: Floating Reading-Paper Main Workspace Card */}
      <main
        id="workspace-main-content"
        tabIndex={-1}
        data-surface="app"
        className={`relative ${focusMode
          ? 'lg:col-start-1 lg:row-start-1 lg:max-w-[960px] lg:mx-auto lg:w-full'
          : 'lg:col-start-2 lg:row-start-2'
          } min-w-0 min-h-0 w-full flex-1 flex flex-col bg-[var(--bg-canvas)] lg:bg-[var(--bg-surface)] lg:rounded-2xl lg:border lg:border-[var(--border-hairline)] lg:shadow-[var(--shadow-card)] overflow-hidden print:block print:overflow-visible print:border-0 print:p-0 focus:outline-none`}
      >
        {/* Mobile Pull-to-Refresh Indicator */}
        <div
          ref={pullIndicatorRef}
          aria-live="polite"
          style={{ opacity: 0, transform: 'translate3d(0, -48px, 0)' }}
          className="no-print lg:hidden pointer-events-none absolute top-0 inset-x-0 z-20 flex justify-center"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-md dark:shadow-none text-xs font-semibold text-[var(--ink-primary)]">
            <span ref={pullIconRef} className="inline-flex items-center justify-center">
              <RefreshCw
                className={`w-3.5 h-3.5 text-[var(--accent-ink)] ${pullStage === 'refreshing' ? 'animate-spin' : ''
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
          data-scroll-container="main"
          onTouchStart={handleMainTouchStart}
          onTouchMove={handleMainTouchMove}
          onTouchEnd={handleMainTouchEnd}
          onTouchCancel={handleMainTouchEnd}
          className={`flex-1 min-h-0 overflow-y-auto overscroll-y-contain scrollbar-subtle px-3 py-3 sm:px-4 sm:py-4 lg:p-5 ${focusMode
            ? 'pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:pb-6'
            : 'pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-5'
            } print:overflow-visible print:p-0`}
        >
          <div ref={pullContentRef} className="w-full min-h-full flex flex-col">
            {workspaceDbError && (
              <div
                role="alert"
                className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--danger-border)]/50 bg-[var(--danger-bg)] px-3.5 py-2.5 text-xs text-[var(--danger-ink)] print:hidden"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="font-medium">{workspaceDbError}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setWorkspaceDbError(null);
                      void user
                        ?.getIdToken(true)
                        .catch(() => undefined)
                        .finally(() => {
                          setDbRetryToken((t) => t + 1);
                        });
                    }}
                    className="min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-[var(--danger-border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--danger-ink)] transition-colors hover:brightness-95 cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    Retry sync
                  </button>
                  <button
                    type="button"
                    aria-label="Dismiss sync warning"
                    onClick={() => setWorkspaceDbError(null)}
                    className="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14 }}
              className="w-full flex-1"
            >
              {activeView === 'overview' && (
                <OverviewView
                  allQuestions={allQuestions}
                  trashedQuestions={trashedQuestions}
                  dbSyncedCount={mergedBankQuestions.length}
                  syllabusProgress={syllabusMap}
                  questionProgress={questionProgressMap}
                  modelTests={mergedModelTests}
                  tasks={mergedTasks}
                  sessions={mergedSessions}
                  onNavigate={handleNavigate}
                  onLaunchPracticeSet={handleLaunchPracticeSet}
                  onLaunchModelTest={handleLaunchModelTest}
                />
              )}
              {activeView === 'job-prep' && (
                <JobPrepView
                  allQuestions={allQuestions}
                  syllabusProgress={syllabusMap}
                  questionProgress={questionProgressMap}
                  modelTests={mergedModelTests}
                  tasks={mergedTasks}
                  initialTrack={routeState.jobPrep.track}
                  onUrlSync={syncJobPrepRoute}
                  onNavigate={handleNavigate}
                  onLaunchPracticeSet={handleLaunchPracticeSet}
                  onLaunchModelTest={handleLaunchModelTest}
                />
              )}
              {activeView === 'recent' && (
                <RecentView
                  initialDate={routeState.recent.date}
                  initialSubject={routeState.recent.subject}
                  savedRecentQuestions={savedRecentQuestions}
                  trashedRecentQuestions={trashedRecentQuestions}
                  questionProgress={questionProgressMap}
                  onUrlSync={syncRecentRoute}
                  onLaunchPracticeSet={handleLaunchPracticeSet}
                  onLaunchModelTest={handleLaunchModelTest}
                />
              )}
              {activeView === 'misc-info' && (
                <MiscInfoView
                  initialCategory={routeState.miscInfo.category}
                  initialQuery={routeState.miscInfo.query}
                  savedNoteTitles={mergedNotes.map((n) => n.title)}
                  customEntries={mergedMiscInfo}
                  onUrlSync={syncMiscInfoRoute}
                  onNavigatePractice={(subId) => handleNavigate('practice', subId, 'all')}
                />
              )}
              {(activeView === 'question-bank' ||
                activeView === 'psc-question-bank' ||
                activeView === 'other-question-bank' ||
                activeView === 'live-mcq-bank') && (() => {
                  const bankMeta = BANK_STREAM_HEADERS[activeView];
                  const counts = {
                    bcs: bcsQuestionCount,
                    psc: pscQuestionCount,
                    other: otherQuestionCount,
                    liveMcq: liveMcqQuestionCount,
                    topic: TOPIC_TOTAL_COUNT,
                  };
                  const scopeCount =
                    bankMeta.scope === 'bcs'
                      ? bcsQuestionCount
                      : bankMeta.scope === 'psc'
                        ? pscQuestionCount
                        : bankMeta.scope === 'other'
                          ? otherQuestionCount
                          : liveMcqQuestionCount;
                  const activeBankFilterCount =
                    (routeState.bank.subject !== 'all' ? 1 : 0) +
                    (routeState.bank.batch !== 'all' ? 1 : 0) +
                    (routeState.bank.tab !== 'all' ? 1 : 0) +
                    (routeState.bank.readFilter !== 'unread' ? 1 : 0) +
                    (routeState.bank.query.trim() ? 1 : 0);
                  return (
                    <div className={bankControlsExpanded && !focusMode ? 'space-y-4' : 'space-y-3'}>
                      {!focusMode && (
                        <div className="no-print flex flex-col gap-3">
                          <div className="flex flex-wrap items-center justify-between gap-2.5">
                            <div className="hidden lg:block min-w-0">
                              <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
                                {bankMeta.title}
                              </h2>
                              <p className="text-sm text-[var(--ink-secondary)] mt-0.5">
                                {bankMeta.subtitle}
                              </p>
                            </div>

                            <div className="lg:hidden flex items-center gap-2 min-w-0">
                              <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                                {bankMeta.title}
                              </span>
                              {scopeCount > 0 && (
                                <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)] shrink-0">
                                  ({scopeCount.toLocaleString()})
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => setBankControlsExpanded((prev) => !prev)}
                              aria-expanded={bankControlsExpanded}
                              aria-controls="question-bank-collapsible-controls"
                              className={`min-h-[38px] lg:h-9 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${bankControlsExpanded
                                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
                                : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)]'
                                }`}
                            >
                              <SlidersHorizontal
                                className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                {bankControlsExpanded ? 'Hide Filters & Streams' : 'Filters & Streams'}
                              </span>
                              {!bankControlsExpanded && activeBankFilterCount > 0 && (
                                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-[var(--accent-primary)] text-[var(--accent-on-primary)] text-[11px] font-mono-tabular font-bold">
                                  {activeBankFilterCount}
                                </span>
                              )}
                              <ChevronDown
                                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${bankControlsExpanded ? 'rotate-180' : ''
                                  }`}
                                aria-hidden="true"
                              />
                            </button>
                          </div>

                          {bankControlsExpanded && (
                            <div id="question-bank-collapsible-controls">
                              <BankStreamSwitcher
                                activeView={activeView}
                                counts={counts}
                                onNavigate={(view) => handleNavigate(view)}
                              />
                            </div>
                          )}
                        </div>
                      )}
                      <QuestionBankPanel
                        key={bankMeta.scope}
                        bankScope={bankMeta.scope}
                        streamCounts={counts}
                        controlsExpanded={bankControlsExpanded && !focusMode}
                        openToolsRequestToken={bankFiltersOpenToken}
                        allQuestions={allQuestions}
                        trashedQuestions={trashedQuestions}
                        questionProgress={questionProgressMap}
                        dbSyncedCount={mergedBankQuestions.length}
                        isLoadingArchives={archiveLoadingByScope[bankMeta.scope]}
                        archiveProgress={archiveProgressByScope[bankMeta.scope]}
                        archiveError={archiveErrorsByScope[bankMeta.scope]}
                        onRetryArchives={() => setArchiveRetryToken((t) => t + 1)}
                        routeState={routeState.bank}
                        onUrlSync={(nextBank, opts) =>
                          syncBankRoute(activeView, nextBank, opts)
                        }
                        onNavigate={handleNavigate}
                        onLaunchPracticeSet={handleLaunchPracticeSet}
                        onLaunchModelTest={handleLaunchModelTest}
                      />
                    </div>
                  );
                })()}
              {activeView === 'topic-bank' && (
                <div className="space-y-4">
                  {!focusMode && (
                    <BankStreamSwitcher
                      activeView="topic-bank"
                      counts={{
                        bcs: bcsQuestionCount,
                        psc: pscQuestionCount,
                        other: otherQuestionCount,
                        liveMcq: liveMcqQuestionCount,
                        topic: TOPIC_TOTAL_COUNT,
                      }}
                      onNavigate={(view) => handleNavigate(view)}
                    />
                  )}
                  <TopicBankView
                    questionProgress={questionProgressMap}
                    questionOverrides={questionOverrides}
                    routeState={routeState.topicBank}
                    onUrlSync={syncTopicBankRoute}
                    onLaunchPracticeSet={handleLaunchPracticeSet}
                    onLaunchModelTest={handleLaunchModelTest}
                  />
                </div>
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
                  questionProgress={questionProgressMap}
                  initialSubject={routeState.syllabus.subject}
                  initialStatus={routeState.syllabus.status}
                  initialQuery={routeState.syllabus.query}
                  onUrlSync={syncSyllabusRoute}
                  allQuestions={nonRecentQuestions}
                  onPracticeSubject={(subId) => handleNavigate('practice', subId, 'all')}
                  onPracticeTopic={(subId, query) => {
                    setPracticeLaunch(null);
                    setModelTestLaunch(null);
                    setMobileNavOpen(false);
                    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    const prev = routeStateRef.current;
                    commitRoute(
                      {
                        ...prev,
                        view: 'practice',
                        isRoot: false,
                        practice: {
                          subject: subId,
                          mode: 'all',
                          style: 'mcq',
                          batchGroup: 'all',
                          query,
                        },
                      },
                      'push'
                    );
                  }}
                  onOpenTopicChapter={handleOpenTopicFromBlog}
                  onStartSubjectMock={(subId) => handleNavigate('model-test', subId, 'all')}
                  onOpenInfographic={handleOpenInfographics}
                />
              )}
              {activeView === 'practice' && (
                <PracticeView
                  allQuestions={practiceAndVaultQuestions}
                  questionOverrides={questionOverrides}
                  questionProgress={questionProgressMap}
                  isLoadingData={isPracticeDataLoading}
                  initialSubject={routeState.practice.subject}
                  initialMode={routeState.practice.mode}
                  initialStyle={routeState.practice.style}
                  initialBatchGroup={routeState.practice.batchGroup}
                  initialQuery={routeState.practice.query}
                  onUrlSync={syncPracticeRoute}
                  launchQuestions={practiceLaunch?.questions ?? null}
                  launchLabel={practiceLaunch?.label ?? null}
                  onClearLaunch={() => setPracticeLaunch(null)}
                  onLaunchModelTest={handleLaunchModelTest}
                />
              )}
              {activeView === 'model-test' && (
                <ModelTestView
                  allQuestions={practiceAndVaultQuestions}
                  questionProgress={questionProgressMap}
                  modelTests={mergedModelTests}
                  initialMode={routeState.modelTest.mode}
                  initialSubject={routeState.modelTest.subject}
                  initialBatchGroup={routeState.modelTest.batchGroup}
                  initialBatch={routeState.modelTest.batch}
                  onUrlSync={syncModelTestRoute}
                  launchQuestions={modelTestLaunch?.questions ?? null}
                  launchLabel={modelTestLaunch?.label ?? null}
                  onClearLaunch={() => setModelTestLaunch(null)}
                  onDrillQuestions={handleLaunchPracticeSet}
                />
              )}
              {activeView === 'notes' && (
                <NotesView
                  notes={mergedNotes}
                  allQuestions={practiceAndVaultQuestions}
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
              {activeView === 'study-log' && (
                <StudyLogView sessions={mergedSessions} modelTests={mergedModelTests} />
              )}
              {activeView === 'admin' && isAdmin && (
                <AdminPanelView
                  signupRequests={signupRequests}
                  approvedUsers={approvedUsers}
                />
              )}
            </motion.div>

            {!focusMode && (
              <SiteFooter
                variant="workspace"
                activeView={activeView}
                targetBcs={profile?.targetBcs ?? '47th BCS'}
                totalQuestions={nonRecentQuestions.length}
                onNavigate={(view) => handleNavigate(view)}
                onScrollTop={() => mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              />
            )}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      {!focusMode && (
        <nav
          aria-label="Mobile quick navigation"
          className="no-print lg:hidden fixed inset-x-0 bottom-0 z-30 bg-[var(--bg-shell)]/92 backdrop-blur-xl border-t border-[var(--border-hairline)] shadow-[0_-4px_20px_-10px_rgba(15,23,42,0.08)] dark:shadow-none pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-5 h-[60px] px-1">
            {(
              [
                {
                  key: 'overview',
                  label: 'Home',
                  ariaLabel: 'Overview',
                  icon: NAV_ITEMS.find((n) => n.id === 'overview')!.icon,
                  active: activeView === 'overview' && !mobileNavOpen,
                  onClick: () => handleNavigate('overview'),
                },
                {
                  key: 'question-bank',
                  label: 'Bank',
                  ariaLabel: 'BCS Question Bank',
                  icon: NAV_ITEMS.find((n) => n.id === 'question-bank')!.icon,
                  active: activeView === 'question-bank' && !mobileNavOpen,
                  onClick: () => handleNavigate('question-bank'),
                },
                {
                  key: 'practice',
                  label: 'Practice',
                  ariaLabel: 'MCQ Practice',
                  icon: NAV_ITEMS.find((n) => n.id === 'practice')!.icon,
                  active:
                    activeView === 'practice' &&
                    routeState.practice.mode !== 'mistakes' &&
                    !mobileNavOpen,
                  onClick: () => handleNavigate('practice'),
                },
                {
                  key: 'model-test',
                  label: 'Mock',
                  ariaLabel: 'Model Test',
                  icon: NAV_ITEMS.find((n) => n.id === 'model-test')!.icon,
                  active: activeView === 'model-test' && !mobileNavOpen,
                  onClick: () => handleNavigate('model-test'),
                },
                {
                  key: 'drill-mistakes',
                  label: 'Mistakes',
                  ariaLabel: 'Drill Mistakes',
                  icon: AlertCircle,
                  active:
                    activeView === 'practice' &&
                    routeState.practice.mode === 'mistakes' &&
                    !mobileNavOpen,
                  badge: mistakeCount > 0 ? mistakeCount : undefined,
                  onClick: () => handleNavigate('practice', 'all', 'mistakes'),
                },
              ] as Array<{
                key: string;
                label: string;
                ariaLabel: string;
                icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
                active: boolean;
                badge?: number;
                onClick: () => void;
              }>
            ).map(({ key, label, ariaLabel, icon: Icon, active, badge, onClick }) => (
              <button
                key={key}
                type="button"
                onClick={onClick}
                aria-label={ariaLabel}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-0.5 min-w-0 transition-colors active:scale-95 cursor-pointer ${active
                  ? 'text-[var(--accent-ink)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
              >
                <span
                  className={`relative w-11 h-7 rounded-xl flex items-center justify-center transition-colors ${active ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]' : 'bg-transparent'
                    }`}
                >
                  <Icon
                    className="w-[18px] h-[18px] shrink-0"
                    strokeWidth={active ? 2.25 : 1.75}
                    aria-hidden="true"
                  />
                  {badge !== undefined && badge > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[16px] px-1 rounded-md border border-[var(--warning-border)]/70 bg-[var(--warning-bg)] text-[var(--warning-ink)] text-[10px] font-mono-tabular font-bold leading-none flex items-center justify-center">
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[10.5px] leading-none whitespace-nowrap max-w-full truncate ${active ? 'font-semibold' : 'font-medium'
                    }`}
                >
                  {label}
                </span>
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* Zen Focus Mode Exit Bar (Revealed on top hover/tap or Esc key press) */}
      <AnimatePresence>
        {focusMode && zenExitRevealed && (
          <motion.div
            role="region"
            aria-label="Zen Focus Reading controls"
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            onMouseEnter={() => {
              zenHoveringBarRef.current = true;
              if (zenHideTimerRef.current !== null) {
                window.clearTimeout(zenHideTimerRef.current);
                zenHideTimerRef.current = null;
              }
            }}
            onMouseLeave={() => {
              zenHoveringBarRef.current = false;
              if (!zenExitPinnedRef.current) {
                zenHideTimerRef.current = window.setTimeout(() => {
                  setZenExitRevealed(false);
                }, 360);
              }
            }}
            className="no-print fixed top-3 left-1/2 -translate-x-1/2 z-[85] flex items-center gap-2 px-3 py-1.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-[var(--shadow-elevated)]"
          >
            <span className="hidden sm:inline-flex items-center gap-1.5 pl-1.5 text-xs font-medium text-[var(--ink-secondary)] whitespace-nowrap">
              <Eye className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Zen Focus Reading</span>
            </span>

            <button
              type="button"
              onClick={() => setFocusMode(false)}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Exit Zen Mode</span>
            </button>

            <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] font-mono-tabular text-[11px] text-[var(--ink-muted)]">
              ESC
            </kbd>

            <button
              type="button"
              aria-label="Keep reading in Zen Focus Mode"
              title="Hide bar & keep reading"
              onClick={() => {
                setZenExitRevealed(false);
                setZenExitPinned(false);
              }}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unified Site & App Settings Modal */}
      <AppSettingsModal
        open={appSettingsOpen}
        onClose={() => setAppSettingsOpen(false)}
        initialTab={appSettingsTab}
        workspace={{
          displayName: profile?.displayName ?? displayName,
          targetBcs: profile?.targetBcs ?? '47th BCS',
          dailyGoalMinutes: profile?.dailyGoalMinutes ?? 240,
          examDate: profile?.examDate ?? '',
          onSaveProfile: async (settings) => {
            await updateProfileSettings(settings);
          },
          onExportBackup: handleExportWorkspaceBackup,
          onRestoreBackupEvent: handleRestoreBackupFile,
          backupBusy,
          backupFeedback,
          onOpenShortcuts: () => setShortcutsModalOpen(true),
        }}
      />

      {/* Keyboard Shortcuts Reference Modal (?) */}
      <AnimatePresence>
        {shortcutsModalOpen && (
          <div
            data-no-question-swipe="true"
            className="no-print fixed inset-0 z-[75] flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShortcutsModalOpen(false)}
              className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Keyboard Shortcuts"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="relative z-10 w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-[var(--shadow-elevated)] space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
                    <Keyboard className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                      Keyboard Shortcuts
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Fast navigation across your study workspace
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close keyboard shortcuts"
                  onClick={() => setShortcutsModalOpen(false)}
                  className="w-9 h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-xl overflow-hidden">
                {[
                  { keys: '⌘K / Ctrl+K', label: 'Open Quick Jump palette' },
                  { keys: '?', label: 'Toggle Keyboard Shortcuts reference' },
                  { keys: '↑ / ↓ + Enter', label: 'Navigate and launch inside Quick Jump' },
                  { keys: 'Esc', label: 'Close dialog or reveal Zen Focus exit bar' },
                ].map((item) => (
                  <div
                    key={item.keys}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-[var(--bg-surface)]"
                  >
                    <span className="text-xs text-[var(--ink-secondary)]">{item.label}</span>
                    <kbd className="px-2 py-0.5 rounded bg-[var(--bg-surface-soft)] border border-[var(--border-strong)] font-mono-tabular text-[11px] font-semibold text-[var(--ink-primary)] shrink-0">
                      {item.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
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
