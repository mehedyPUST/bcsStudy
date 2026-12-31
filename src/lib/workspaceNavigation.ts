import type { ComponentType } from 'react';
import {
  BookMarked,
  BookOpen,
  Briefcase,
  CheckSquare,
  Clock,
  Database,
  FileText,
  Globe,
  Landmark,
  Layers,
  LayoutDashboard,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
} from 'lucide-react';
import type { AppView } from '@/src/types/bcs';

export type NavGroup = 'plan' | 'tools' | 'archives' | 'learn' | 'admin';

export interface NavItemConfig {
  id: AppView;
  label: string;
  shortLabel: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  group: NavGroup;
}

export const NAV_GROUP_ORDER: ReadonlyArray<Exclude<NavGroup, 'admin'>> = [
  'plan',
  'tools',
  'archives',
  'learn',
];

export const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  plan: 'Plan',
  tools: 'Practice & Exams',
  archives: 'Question Archives',
  learn: 'Study Library',
  admin: 'Administration',
};

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Overview',
    icon: LayoutDashboard,
    group: 'plan',
  },
  {
    id: 'job-prep',
    label: 'Job Prep Hub',
    shortLabel: 'Job Prep',
    icon: Target,
    group: 'plan',
  },
  {
    id: 'syllabus',
    label: 'Syllabus Tracker',
    shortLabel: 'Syllabus',
    icon: CheckSquare,
    group: 'plan',
  },
  {
    id: 'practice',
    label: 'MCQ & Flashcards',
    shortLabel: 'Practice',
    icon: BookOpen,
    group: 'tools',
  },
  {
    id: 'model-test',
    label: 'Timed Model Test',
    shortLabel: 'Test',
    icon: Timer,
    group: 'tools',
  },
  {
    id: 'notes',
    label: 'Notes & Mistakes',
    shortLabel: 'Notes',
    icon: FileText,
    group: 'tools',
  },
  {
    id: 'study-log',
    label: 'Focus & Study Log',
    shortLabel: 'Focus',
    icon: Clock,
    group: 'tools',
  },
  {
    id: 'question-bank',
    label: 'BCS Bank (10th–51st)',
    shortLabel: 'BCS Bank',
    icon: Database,
    group: 'archives',
  },
  {
    id: 'psc-question-bank',
    label: 'PSC Non-Cadre',
    shortLabel: 'PSC Bank',
    icon: Briefcase,
    group: 'archives',
  },
  {
    id: 'other-question-bank',
    label: 'Other Exams',
    shortLabel: 'Other Bank',
    icon: Landmark,
    group: 'archives',
  },
  {
    id: 'live-mcq-bank',
    label: 'Live MCQ Bank',
    shortLabel: 'Live MCQ',
    icon: Layers,
    group: 'archives',
  },
  {
    id: 'topic-bank',
    label: 'Topic Chapters',
    shortLabel: 'Topics',
    icon: BookMarked,
    group: 'archives',
  },
  {
    id: 'subject-blogs',
    label: 'Subject Blogs',
    shortLabel: 'Blogs',
    icon: Newspaper,
    group: 'learn',
  },
  {
    id: 'recent',
    label: 'Recent Affairs',
    shortLabel: 'Recent',
    icon: Globe,
    group: 'learn',
  },
  {
    id: 'misc-info',
    label: 'Miscellaneous Info',
    shortLabel: 'Misc Info',
    icon: Sparkles,
    group: 'learn',
  },
  {
    id: 'admin',
    label: 'Admin Panel',
    shortLabel: 'Admin',
    icon: ShieldCheck,
    group: 'admin',
  },
];

export type BankStreamViewId =
  | 'question-bank'
  | 'psc-question-bank'
  | 'other-question-bank'
  | 'live-mcq-bank';

export const BANK_STREAM_HEADERS: Record<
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

export function getTimestampMillis(ts: unknown): number {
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
