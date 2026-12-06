'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  BookMarked,
  BookOpen,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  Clock,
  Database,
  FileText,
  Globe,
  Landmark,
  Layers,
  Newspaper,
  Plus,
  Sparkles,
  Square,
  Target,
  Timer,
  Trash2,
} from 'lucide-react';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import { useAuth } from '@/src/contexts/AuthContext';
import { BCS_SUBJECTS, BCS_SYLLABUS_TOPICS, SUBJECT_MAP } from '@/src/data/bcsData';
import { MISC_CATEGORIES, MISC_INFO_TOPICS } from '@/src/data/miscInfoData';
import { BLOG_TOTAL_COUNT } from '@/src/data/subjectBlogs';
import { TOPIC_TOTAL_COUNT } from '@/src/data/topicQuestions';
import { createStudyTask, deleteStudyTask, toggleStudyTask } from '@/src/lib/bcsStore';
import { getDhakaDateKey } from '@/src/lib/validation';
import type {
  AppView,
  McqQuestion,
  ModelTestResultRecord,
  QuestionProgressRecord,
  StudySessionRecord,
  StudyTaskRecord,
  SubjectId,
  SyllabusProgressRecord,
} from '@/src/types/bcs';

interface OverviewViewProps {
  allQuestions: McqQuestion[];
  trashedQuestions?: McqQuestion[];
  dbSyncedCount: number;
  syllabusProgress: Record<string, SyllabusProgressRecord>;
  questionProgress: Record<string, QuestionProgressRecord>;
  modelTests: ModelTestResultRecord[];
  tasks: StudyTaskRecord[];
  sessions: StudySessionRecord[];
  onNavigate: (
    view: AppView,
    subjectFilter?: SubjectId | 'all',
    mode?: 'all' | 'bookmarked' | 'mistakes' | 'custom'
  ) => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest?: (questions: McqQuestion[], label: string) => void;
}

function getTimeGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 22) return 'Good evening';
  return 'Good night';
}

export function OverviewView({
  allQuestions,
  dbSyncedCount,
  syllabusProgress,
  questionProgress,
  modelTests,
  tasks,
  sessions,
  onNavigate,
  onLaunchPracticeSet,
  onLaunchModelTest,
}: OverviewViewProps) {
  const { user, profile } = useAuth();
  const [greeting, setGreeting] = useState('Welcome back');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState<SubjectId>('bangla');
  const [taskBusy, setTaskBusy] = useState(false);
  const [planSyncBusy, setPlanSyncBusy] = useState(false);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [taskFilter, setTaskFilter] = useState<'pending' | 'all'>('pending');

  useEffect(() => {
    const updateGreeting = () => setGreeting(getTimeGreeting());
    updateGreeting();
    const timer = window.setInterval(updateGreeting, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    const totalTopics = BCS_SYLLABUS_TOPICS.length;
    const masteredTopics = BCS_SYLLABUS_TOPICS.filter((t) => {
      const st = syllabusProgress[t.id]?.status;
      return st === 'mastered' || st === 'revised';
    }).length;
    const lowConfidenceCount = BCS_SYLLABUS_TOPICS.filter((t) => {
      const rec = syllabusProgress[t.id];
      return rec && rec.confidence <= 2;
    }).length;
    const syllabusPct = totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

    let totalAttempts = 0;
    let totalCorrect = 0;
    let mistakeCount = 0;
    let bookmarkedCount = 0;
    Object.values(questionProgress).forEach((qp) => {
      totalAttempts += qp.attempts;
      totalCorrect += qp.correctCount;
      if (qp.trashed || qp.purged) return;
      if (qp.lastWrong) mistakeCount += 1;
      if (qp.bookmarked) bookmarkedCount += 1;
    });
    const accuracyPct =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

    let projectedScore200 = 0;
    let prioritySubject = BCS_SUBJECTS[0];
    let highestMarkGap = -1;

    BCS_SUBJECTS.forEach((sub) => {
      const subTopics = BCS_SYLLABUS_TOPICS.filter((t) => t.subjectId === sub.id);
      const topicWeightSum = subTopics.reduce((acc, t) => {
        const st = syllabusProgress[t.id]?.status ?? 'not_started';
        if (st === 'mastered') return acc + 1;
        if (st === 'revised') return acc + 0.85;
        if (st === 'in_progress') return acc + 0.4;
        return acc;
      }, 0);
      const topicRatio = subTopics.length > 0 ? topicWeightSum / subTopics.length : 0;

      const subQ = Object.values(questionProgress).filter((qp) => qp.subjectId === sub.id);
      const subAttempts = subQ.reduce((a, b) => a + b.attempts, 0);
      const subCorrect = subQ.reduce((a, b) => a + b.correctCount, 0);
      const accRatio = subAttempts > 0 ? subCorrect / subAttempts : topicRatio;

      const readiness = subAttempts > 0 ? 0.6 * topicRatio + 0.4 * accRatio : topicRatio;
      projectedScore200 += readiness * sub.marks;

      const gap = sub.marks * (1 - readiness);
      if (gap > highestMarkGap) {
        highestMarkGap = gap;
        prioritySubject = sub;
      }
    });

    const todayStr = getDhakaDateKey();
    const sevenDaysAgoMs = Date.now() - 6 * 24 * 60 * 60 * 1000;
    const activeWeekDays = new Set<string>();
    let todayMinutes = 0;

    sessions.forEach((ses) => {
      if (!ses.createdAt) return;
      const dt = ses.createdAt.toDate();
      const d = getDhakaDateKey(dt);
      if (d === todayStr) {
        todayMinutes += ses.minutes;
      }
      if (dt.getTime() >= sevenDaysAgoMs) {
        activeWeekDays.add(d);
      }
    });

    const bestScore = modelTests.reduce<number | null>(
      (max, mt) => (max === null || mt.score > max ? mt.score : max),
      null
    );
    const avgMockPct =
      modelTests.length > 0
        ? Math.round(
            modelTests.reduce(
              (sum, mt) =>
                sum + (mt.totalQuestions > 0 ? Math.max(0, (mt.score / mt.totalQuestions) * 100) : 0),
              0
            ) / modelTests.length
          )
        : null;

    const updatedAnswerCount = allQuestions.filter((q) => Boolean(q.updatedNote)).length;

    let daysRemaining: number | null = null;
    if (profile?.examDate) {
      const targetMs = Date.parse(`${profile.examDate}T00:00:00Z`);
      const todayMs = Date.parse(`${todayStr}T00:00:00Z`);
      if (!Number.isNaN(targetMs) && !Number.isNaN(todayMs)) {
        daysRemaining = Math.round((targetMs - todayMs) / (1000 * 60 * 60 * 24));
      }
    }

    return {
      totalTopics,
      masteredTopics,
      lowConfidenceCount,
      syllabusPct,
      projectedScore200: Number(projectedScore200.toFixed(1)),
      prioritySubject,
      totalAttempts,
      accuracyPct,
      mistakeCount,
      bookmarkedCount,
      todayMinutes,
      activeWeekDays: activeWeekDays.size,
      bestScore,
      avgMockPct,
      updatedAnswerCount,
      daysRemaining,
    };
  }, [allQuestions, syllabusProgress, questionProgress, sessions, modelTests, profile?.examDate]);

  const subjectBankCounts = useMemo(() => {
    const counts: Partial<Record<SubjectId, number>> = {};
    allQuestions.forEach((q) => {
      counts[q.subjectId] = (counts[q.subjectId] ?? 0) + 1;
    });
    return counts;
  }, [allQuestions]);

  const bcsBankCount = useMemo(
    () =>
      allQuestions.filter(
        (q) =>
          q.batchGroup !== 'psc-non-cadre' &&
          q.batchGroup !== 'other-exams' &&
          q.batchGroup !== 'live-mcq'
      ).length,
    [allQuestions]
  );
  const pscBankCount = useMemo(
    () => allQuestions.filter((q) => q.batchGroup === 'psc-non-cadre').length,
    [allQuestions]
  );
  const otherBankCount = useMemo(
    () => allQuestions.filter((q) => q.batchGroup === 'other-exams').length,
    [allQuestions]
  );
  const liveMcqBankCount = useMemo(
    () => allQuestions.filter((q) => q.batchGroup === 'live-mcq').length,
    [allQuestions]
  );

  const completedTasksCount = useMemo(
    () => tasks.filter((t) => t.completed).length,
    [tasks]
  );

  const pendingTasksCount = useMemo(
    () => tasks.filter((t) => !t.completed).length,
    [tasks]
  );

  const visibleTasks = useMemo(() => {
    if (taskFilter === 'pending') {
      return tasks.filter((t) => !t.completed);
    }
    return tasks;
  }, [tasks, taskFilter]);

  const studiedSubjectsCount = useMemo(() => {
    return BCS_SUBJECTS.filter((sub) => {
      const hasTopicDone = BCS_SYLLABUS_TOPICS.some(
        (t) =>
          t.subjectId === sub.id &&
          (syllabusProgress[t.id]?.status === 'mastered' ||
            syllabusProgress[t.id]?.status === 'revised' ||
            syllabusProgress[t.id]?.status === 'in_progress')
      );
      const hasMcq = Object.values(questionProgress).some(
        (qp) => qp.subjectId === sub.id && qp.attempts > 0
      );
      return hasTopicDone || hasMcq;
    }).length;
  }, [syllabusProgress, questionProgress]);

  const handleToggleTask = async (task: StudyTaskRecord) => {
    if (!user) return;
    setTaskError(null);
    try {
      await toggleStudyTask(user.uid, task.id, !task.completed);
    } catch (err) {
      setTaskError(err instanceof Error ? err.message : 'Failed to update task.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!user) return;
    setTaskError(null);
    try {
      await deleteStudyTask(user.uid, taskId);
    } catch (err) {
      setTaskError(err instanceof Error ? err.message : 'Failed to delete task.');
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTaskTitle.trim()) return;
    setTaskBusy(true);
    setTaskError(null);
    try {
      const todayStr = getDhakaDateKey();
      await createStudyTask(user.uid, {
        subjectId: newTaskSubject,
        title: newTaskTitle,
        dueDate: todayStr,
      });
      setNewTaskTitle('');
    } catch (err) {
      setTaskError(err instanceof Error ? err.message : 'Failed to save task.');
    } finally {
      setTaskBusy(false);
    }
  };

  const dailyGoal = profile?.dailyGoalMinutes ?? 240;
  const dailyProgressPct = Math.min(100, Math.round((stats.todayMinutes / dailyGoal) * 100));
  const weeklyStreakPct = Math.min(100, Math.round((stats.activeWeekDays / 7) * 100));

  const prioritySprintPool = useMemo(() => {
    const unseen = allQuestions.filter((q) => {
      if (q.subjectId !== stats.prioritySubject.id) return false;
      const prog = questionProgress[q.id];
      return !prog || prog.attempts === 0;
    });
    const fallback = allQuestions.filter((q) => q.subjectId === stats.prioritySubject.id);
    return (unseen.length >= 20 ? unseen : fallback).slice(0, 25);
  }, [allQuestions, stats.prioritySubject.id, questionProgress]);

  const mistakePool = useMemo(
    () =>
      allQuestions
        .filter((q) => {
          const prog = questionProgress[q.id];
          return Boolean(prog?.lastWrong && !prog.trashed && !prog.purged);
        })
        .slice(0, 30),
    [allQuestions, questionProgress]
  );

  const recommendedPlanSteps = useMemo(() => {
    const todayStr = getDhakaDateKey();
    return [
      {
        id: 'priority-sprint',
        subjectId: stats.prioritySubject.id,
        title: `Practice 25 ${stats.prioritySubject.nameEn} MCQs`,
        dueDate: todayStr,
      },
      stats.mistakeCount > 0
        ? {
            id: 'clear-mistakes',
            subjectId: stats.prioritySubject.id,
            title: `Clear ${Math.min(30, stats.mistakeCount)} Mistake Vault Qs`,
            dueDate: todayStr,
          }
        : {
            id: 'syllabus-unit',
            subjectId: stats.prioritySubject.id,
            title: `Revise 1 ${stats.prioritySubject.nameEn} syllabus unit`,
            dueDate: todayStr,
          },
      {
        id: 'daily-gk',
        subjectId: 'bangladesh' as SubjectId,
        title: 'Read Today Current Affairs & Quiz',
        dueDate: todayStr,
      },
    ];
  }, [stats.prioritySubject.id, stats.prioritySubject.nameEn, stats.mistakeCount]);

  const handlePopulatePlanTasks = async () => {
    if (!user || planSyncBusy) return;
    setPlanSyncBusy(true);
    setTaskError(null);
    try {
      const existingTitles = new Set(tasks.map((t) => t.title.trim().toLowerCase()));
      const missing = recommendedPlanSteps.filter(
        (step) => !existingTitles.has(step.title.trim().toLowerCase())
      );
      for (const item of missing) {
        await createStudyTask(user.uid, {
          subjectId: item.subjectId,
          title: item.title,
          dueDate: item.dueDate,
        });
      }
    } catch (err) {
      setTaskError(err instanceof Error ? err.message : 'Could not add daily plan tasks.');
    } finally {
      setPlanSyncBusy(false);
    }
  };

  const archiveStreams: Array<{
    id: AppView;
    title: string;
    subtitle: string;
    countLabel: string;
    tileClass: string;
    icon: React.ComponentType<{ className?: string }>;
    accentText: string;
    iconWrap: string;
  }> = [
    {
      id: 'question-bank',
      title: 'BCS 10th–50th',
      subtitle: 'Preliminary archives',
      countLabel: bcsBankCount > 0 ? `${bcsBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass:
        'bcs-card-sky border-blue-200/90 hover:border-blue-400/80 dark:border-[#1C3442] dark:hover:border-sky-400/50',
      icon: Database,
      accentText: 'text-sky-700 dark:text-[#38BDF8]',
      iconWrap: 'bg-sky-100/90 border-sky-200 dark:bg-[#0A273B] dark:border-[#1E40AF]/60',
    },
    {
      id: 'psc-question-bank',
      title: 'PSC Non-Cadre',
      subtitle: 'ATEO, Teacher, SAE',
      countLabel: pscBankCount > 0 ? `${pscBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass:
        'bcs-card-teal border-teal-200/90 hover:border-teal-400/80 dark:border-[#1C3442] dark:hover:border-teal-400/50',
      icon: Briefcase,
      accentText: 'text-teal-700 dark:text-[#2DD4BF]',
      iconWrap: 'bg-teal-100/90 border-teal-200 dark:bg-[#072D32] dark:border-[#134E4A]',
    },
    {
      id: 'other-question-bank',
      title: 'Other Exams',
      subtitle: 'Bank, Bar, NTRCA',
      countLabel: otherBankCount > 0 ? `${otherBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass:
        'bcs-card-violet border-purple-200/90 hover:border-purple-400/80 dark:border-[#1C3442] dark:hover:border-violet-400/50',
      icon: Landmark,
      accentText: 'text-violet-700 dark:text-[#C084FC]',
      iconWrap: 'bg-violet-100/90 border-violet-200 dark:bg-[#22193B] dark:border-[#5B21B6]/60',
    },
    {
      id: 'live-mcq-bank',
      title: 'Live MCQ',
      subtitle: 'Topical & weekly sets',
      countLabel: liveMcqBankCount > 0 ? `${liveMcqBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass:
        'bcs-card-amber border-amber-200/90 hover:border-amber-400/80 dark:border-[#1C3442] dark:hover:border-amber-400/50',
      icon: Layers,
      accentText: 'text-amber-700 dark:text-[#FFC010]',
      iconWrap: 'bg-amber-100/90 border-amber-200 dark:bg-[#29200A] dark:border-[#78350F]',
    },
    {
      id: 'topic-bank',
      title: 'Topic Chapters',
      subtitle: '12 structured modules',
      countLabel: `${TOPIC_TOTAL_COUNT.toLocaleString()} MCQs`,
      tileClass:
        'bcs-card-emerald border-emerald-200/90 hover:border-emerald-400/80 dark:border-[#0D4B3E] dark:hover:border-[#00ED64]/60',
      icon: BookMarked,
      accentText: 'text-emerald-700 dark:text-[#00ED64]',
      iconWrap: 'bg-emerald-100/90 border-emerald-200 dark:bg-[#023430] dark:border-[#00684A]',
    },
  ];

  const studyWorkspaceTools: Array<{
    id: AppView;
    title: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
  }> = [
    {
      id: 'subject-blogs',
      title: 'Subject Blogs',
      detail: `${BLOG_TOTAL_COUNT.toLocaleString()} study notes`,
      icon: Newspaper,
      iconColor: 'text-teal-700 dark:text-[#2DD4BF]',
    },
    {
      id: 'recent',
      title: 'Recent Affairs',
      detail: 'Daily current GK & quiz',
      icon: Globe,
      iconColor: 'text-amber-700 dark:text-[#FFC010]',
    },
    {
      id: 'misc-info',
      title: 'Miscellaneous Info',
      detail: `${MISC_CATEGORIES.length} sections · ${MISC_INFO_TOPICS.length} topics`,
      icon: Sparkles,
      iconColor: 'text-violet-700 dark:text-[#C084FC]',
    },
    {
      id: 'notes',
      title: 'Notes & Mistakes',
      detail: `${stats.bookmarkedCount} saved · ${stats.mistakeCount} missed`,
      icon: FileText,
      iconColor: 'text-rose-700 dark:text-[#FB7185]',
    },
    {
      id: 'study-log',
      title: 'Focus & Study Log',
      detail: `${stats.todayMinutes}m today · ${stats.activeWeekDays}/7d`,
      icon: Clock,
      iconColor: 'text-sky-700 dark:text-[#38BDF8]',
    },
  ];

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* ROW 1: Full-Width Emerald-Tinted Command Hero */}
      <SurfaceCard
        as="section"
        hue="emerald"
        className="no-print border rounded-2xl px-4 py-4 sm:px-6 sm:py-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-[#B8C7CC]">
              <span className="font-semibold text-emerald-700 dark:text-[#00ED64]">
                {profile?.targetBcs ?? '47th BCS'} · {greeting}, {profile?.displayName ?? 'Aspirant'}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-[#244252]">
                ·
              </span>
              <span className="font-mono-tabular">
                Archive: {allQuestions.length.toLocaleString()} MCQs
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-[#244252]">
                ·
              </span>
              <span className="hidden sm:inline font-mono-tabular">
                Synced: {dbSyncedCount.toLocaleString()}
              </span>
              {stats.daysRemaining !== null && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-[#244252]">
                    ·
                  </span>
                  <span className="font-mono-tabular font-semibold text-amber-700 dark:text-[#FFC010]">
                    {stats.daysRemaining >= 0
                      ? `${stats.daysRemaining} days remaining`
                      : 'Target date passed'}
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-[#E8EDEB] tracking-tight text-balance">
              BCS Prep Desk — Preliminary Readiness &amp; Daily Study Workspace
            </h2>
          </div>

          <div className="bcs-slide-bar md:flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                stats.mistakeCount > 0
                  ? onNavigate('practice', 'all', 'mistakes')
                  : onNavigate('practice', stats.prioritySubject.id)
              }
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white dark:bg-[#00ED64] dark:hover:bg-[#19F576] dark:text-[#001E2B] transition-colors whitespace-nowrap cursor-pointer"
            >
              {stats.mistakeCount > 0 ? (
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {stats.mistakeCount > 0
                  ? `Drill ${stats.mistakeCount} Mistakes`
                  : `Resume ${stats.prioritySubject.nameBn}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('model-test')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#112733] border border-emerald-200/90 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] hover:bg-emerald-50/70 dark:hover:bg-[#18384A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5 text-sky-600 dark:text-[#38BDF8]" aria-hidden="true" />
              <span>Timed 200-Mark Mock</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('job-prep')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#112733] border border-emerald-200/90 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] hover:bg-emerald-50/70 dark:hover:bg-[#18384A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Target className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFC010]" aria-hidden="true" />
              <span>Job Prep Hub</span>
            </button>
          </div>
        </div>
      </SurfaceCard>

      {/* ROW 2: 4-Column Pastel KPI Stat Cards */}
      <section
        aria-label="Primary Preparation KPIs"
        className="no-print grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5"
      >
        <SurfaceCard
          hue="emerald"
          className="rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
              Projected 200-Mark Readiness
            </span>
            <span className="w-8 h-8 rounded-lg bg-emerald-600 dark:bg-[#00ED64] text-white dark:text-[#001E2B] flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-emerald-700 dark:text-[#00ED64] leading-none">
            {stats.projectedScore200}
            <span className="text-xs font-semibold text-slate-500 dark:text-[#8899A0] ml-1">
              / 200
            </span>
          </div>
          <div className="text-xs font-mono-tabular text-slate-500 dark:text-[#8899A0] truncate">
            {stats.projectedScore200 >= 120
              ? `In 120+ pass zone · ${stats.syllabusPct}% syllabus`
              : `${Number((120 - stats.projectedScore200).toFixed(1))} pts to 120 pass zone · ${stats.syllabusPct}% syllabus`}
          </div>
        </SurfaceCard>

        <SurfaceCard
          hue="sky"
          className="rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
              MCQ Practice Accuracy
            </span>
            <span className="w-8 h-8 rounded-lg bg-blue-600 dark:bg-[#0284C7] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-blue-600 dark:text-[#38BDF8] leading-none">
            {stats.accuracyPct}%
          </div>
          <div className="text-xs font-mono-tabular text-slate-500 dark:text-[#8899A0] truncate">
            {stats.totalAttempts.toLocaleString()} answered
            {stats.avgMockPct !== null
              ? ` · ${stats.avgMockPct}% mock avg`
              : ` · ${modelTests.length} mocks taken`}
          </div>
        </SurfaceCard>

        <SurfaceCard
          hue="amber"
          className="rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
              Mistake &amp; Gap Queue
            </span>
            <span className="w-8 h-8 rounded-lg bg-orange-500 dark:bg-[#D97706] text-white flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-orange-600 dark:text-[#FFC010] leading-none">
            {stats.mistakeCount}
          </div>
          <div className="text-xs font-mono-tabular text-slate-500 dark:text-[#8899A0] truncate">
            {stats.lowConfidenceCount} weak units · Focus: {stats.prioritySubject.nameEn}
          </div>
        </SurfaceCard>

        <SurfaceCard
          hue="violet"
          className="rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
              Total Question Library
            </span>
            <span className="w-8 h-8 rounded-lg bg-violet-600 dark:bg-[#7C3AED] text-white flex items-center justify-center shrink-0">
              <Database className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-violet-700 dark:text-[#C084FC] leading-none">
            {(allQuestions.length + TOPIC_TOTAL_COUNT).toLocaleString()}
          </div>
          <div className="text-xs font-mono-tabular text-slate-500 dark:text-[#8899A0] truncate">
            {allQuestions.length.toLocaleString()} archive · {TOPIC_TOTAL_COUNT.toLocaleString()} topical
          </div>
        </SurfaceCard>
      </section>

      {/* ROW 3: Full-Width 4-Cell Divided Progress Strip */}
      <section
        aria-label="Daily Pace & Progress Strip"
        className="no-print rounded-2xl border border-slate-200/90 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/85 dark:divide-[#1C3442] overflow-hidden"
      >
        <div className="p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
            <span>Today&apos;s Study Focus</span>
            <Clock className="w-4 h-4 text-emerald-600 dark:text-[#00ED64] shrink-0" aria-hidden="true" />
          </div>
          <div className="text-base sm:text-lg font-bold tracking-tight font-mono-tabular text-slate-900 dark:text-[#E8EDEB]">
            {stats.todayMinutes}m{' '}
            <span className="text-xs font-medium text-slate-400 dark:text-[#8899A0]">
              / {dailyGoal}m ({dailyProgressPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#132E3D] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 dark:bg-[#00ED64] transition-all duration-300"
              style={{ width: `${dailyProgressPct}%` }}
            />
          </div>
        </div>

        <div className="p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
            <span>Syllabus Units Mastered</span>
            <button
              type="button"
              onClick={() => onNavigate('syllabus')}
              className="text-[11px] font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline cursor-pointer"
            >
              Tracker →
            </button>
          </div>
          <div className="text-base sm:text-lg font-bold tracking-tight font-mono-tabular text-slate-900 dark:text-[#E8EDEB]">
            <span className="text-orange-600 dark:text-[#FFC010]">{stats.masteredTopics}</span>{' '}
            <span className="text-xs font-medium text-slate-400 dark:text-[#8899A0]">
              / {stats.totalTopics} units
            </span>
          </div>
          <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#8899A0] truncate">
            {stats.syllabusPct}% completed · {stats.lowConfidenceCount} low confidence
          </div>
        </div>

        <div className="p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
            <span>Model Test Best Score</span>
            <button
              type="button"
              onClick={() => onNavigate('model-test')}
              className="text-[11px] font-semibold text-sky-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
            >
              Mocks →
            </button>
          </div>
          <div className="text-base sm:text-lg font-bold tracking-tight font-mono-tabular text-slate-900 dark:text-[#E8EDEB]">
            {stats.bestScore !== null ? stats.bestScore : '—'}{' '}
            <span className="text-xs font-medium text-slate-400 dark:text-[#8899A0]">/ 200</span>
          </div>
          <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#8899A0] truncate">
            {modelTests.length > 0
              ? `${modelTests.length} mock tests · ${stats.avgMockPct ?? 0}% avg`
              : 'No timed 200-mark mocks taken yet'}
          </div>
        </div>

        <div className="p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
            <span>Weekly Streak &amp; Saved</span>
            <BookMarked className="w-4 h-4 text-emerald-600 dark:text-[#00ED64] shrink-0" aria-hidden="true" />
          </div>
          <div className="text-base sm:text-lg font-bold tracking-tight font-mono-tabular text-slate-900 dark:text-[#E8EDEB]">
            {stats.activeWeekDays}{' '}
            <span className="text-xs font-medium text-slate-400 dark:text-[#8899A0]">
              / 7 active days · {stats.bookmarkedCount} saved · {stats.updatedAnswerCount} keys
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#132E3D] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 dark:bg-[#00ED64] transition-all duration-300"
              style={{ width: `${weeklyStreakPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* ROW 4: 2-Column Split (Amber Left: Daily Study Checklist | Emerald Right: 10-Subject Breakdown) */}
      <section className="no-print grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Warm-Bordered Card: Daily Study Checklist */}
        <SurfaceCard
          hue="amber"
          className="lg:col-span-6 rounded-2xl border p-4 sm:p-5 flex flex-col gap-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-[#E8EDEB]">
                Daily Study Checklist
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#8899A0] mt-0.5 font-mono-tabular">
                {tasks.length > 0
                  ? `${completedTasksCount} of ${tasks.length} completed`
                  : "Plan today's chapters & revisions"}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono-tabular text-xs font-semibold text-amber-800 dark:text-[#FFC010]">
                {pendingTasksCount} active
              </span>
              {tasks.length > 0 && (
                <div
                  role="tablist"
                  aria-label="Filter study tasks"
                  className="inline-flex items-center p-0.5 rounded-lg border border-amber-200/90 dark:border-[#244252] bg-white/90 dark:bg-[#112733]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={taskFilter === 'pending'}
                    onClick={() => setTaskFilter('pending')}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      taskFilter === 'pending'
                        ? 'bg-amber-50 dark:bg-[#023430] text-amber-900 dark:text-[#00ED64]'
                        : 'text-slate-600 dark:text-[#8899A0] hover:text-slate-900 dark:hover:text-[#E8EDEB]'
                    }`}
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={taskFilter === 'all'}
                    onClick={() => setTaskFilter('all')}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      taskFilter === 'all'
                        ? 'bg-amber-50 dark:bg-[#023430] text-amber-900 dark:text-[#00ED64]'
                        : 'text-slate-600 dark:text-[#8899A0] hover:text-slate-900 dark:hover:text-[#E8EDEB]'
                    }`}
                  >
                    All
                  </button>
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleAddTask} className="space-y-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="e.g. Revise Articles 26–47 of Constitution"
              className="w-full h-10 px-3 py-2 text-sm border border-amber-200/90 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
            />
            <div className="flex items-center gap-2 min-w-0">
              <select
                value={newTaskSubject}
                onChange={(e) => setNewTaskSubject(e.target.value as SubjectId)}
                className="flex-1 min-w-0 max-w-full h-10 px-2.5 py-2 text-xs border border-amber-200/90 dark:border-[#244252] rounded-xl bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              >
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.shortCode} · {s.nameEn}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={taskBusy || !newTaskTitle.trim()}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
            {taskError && <p className="text-xs text-rose-700 dark:text-[#FB7185]">{taskError}</p>}
          </form>

          <div className="flex-1 rounded-xl border border-amber-200/75 dark:border-[#1C3442] bg-white/80 dark:bg-[#081C28]/65 divide-y divide-amber-100/90 dark:divide-[#1C3442] max-h-[340px] overflow-y-auto scrollbar-subtle">
            {tasks.length === 0 ? (
              <div className="p-6 sm:p-8 text-center space-y-2.5">
                <p className="text-xs text-slate-500 dark:text-[#8899A0]">
                  No active study tasks right now. Add your first goal above or populate today&apos;s recommended mix.
                </p>
                <button
                  type="button"
                  disabled={planSyncBusy}
                  onClick={() => void handlePopulatePlanTasks()}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-amber-300/90 dark:border-[#78350F] bg-amber-50/90 dark:bg-[#29200A] text-xs font-semibold text-amber-800 dark:text-[#FFC010] hover:bg-amber-100/80 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{planSyncBusy ? 'Adding plan...' : 'Load Today’s Guided Plan'}</span>
                </button>
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-xs font-medium text-emerald-700 dark:text-[#00ED64]">
                  All scheduled study tasks are completed.
                </p>
                <button
                  type="button"
                  onClick={() => setTaskFilter('all')}
                  className="text-xs font-semibold text-slate-600 dark:text-[#B8C7CC] hover:underline cursor-pointer"
                >
                  Show completed tasks ({completedTasksCount})
                </button>
              </div>
            ) : (
              visibleTasks.map((task) => {
                const subject = SUBJECT_MAP[task.subjectId];
                return (
                  <div
                    key={task.id}
                    className="px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-amber-50/50 dark:hover:bg-[#112733]/75 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => void handleToggleTask(task)}
                      className="min-h-[40px] py-1 flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                    >
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 dark:text-[#8899A0] mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm leading-snug ${
                            task.completed
                              ? 'line-through text-slate-500 dark:text-[#8899A0]'
                              : 'text-slate-900 dark:text-[#E8EDEB]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#8899A0] mt-0.5">
                          {subject?.shortCode ?? task.subjectId}
                          {task.dueDate ? ` · ${task.dueDate}` : ''}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label="Delete task"
                      onClick={() => void handleDeleteTask(task.id)}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 dark:text-[#8899A0] hover:text-rose-700 dark:hover:text-[#FB7185] hover:bg-rose-50 dark:hover:bg-[#2D1419] transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </SurfaceCard>

        {/* Right Mint-Bordered Card: 10-Subject Readiness Breakdown */}
        <SurfaceCard
          hue="emerald"
          className="lg:col-span-6 rounded-2xl border p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-[#E8EDEB]">
                Subject Readiness (200 Marks)
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#8899A0] mt-0.5">
                Marks weight, archive volume, syllabus progress &amp; quick drill
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="font-mono-tabular text-xs font-bold text-emerald-700 dark:text-[#00ED64]">
                {studiedSubjectsCount}/{BCS_SUBJECTS.length}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('syllabus')}
                className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline whitespace-nowrap cursor-pointer"
              >
                Syllabus →
              </button>
            </div>
          </div>

          <div className="divide-y divide-emerald-200/60 dark:divide-[#1C3442] flex-1 max-h-[410px] overflow-y-auto scrollbar-subtle pr-1">
            {BCS_SUBJECTS.map((sub) => {
              const subTopics = BCS_SYLLABUS_TOPICS.filter((t) => t.subjectId === sub.id);
              const subDone = subTopics.filter((t) => {
                const st = syllabusProgress[t.id]?.status;
                return st === 'mastered' || st === 'revised';
              }).length;

              const subQProgress = Object.values(questionProgress).filter(
                (q) => q.subjectId === sub.id
              );
              const subAttempts = subQProgress.reduce((a, b) => a + b.attempts, 0);
              const subCorrect = subQProgress.reduce((a, b) => a + b.correctCount, 0);
              const accNum = subAttempts > 0 ? Math.round((subCorrect / subAttempts) * 100) : null;
              const statusLabel =
                accNum !== null
                  ? accNum >= 75
                    ? `${accNum}% Strong`
                    : accNum >= 50
                      ? `${accNum}% Fair`
                      : `${accNum}% Drill`
                  : 'Unstarted';
              const statusTone =
                accNum !== null
                  ? accNum >= 75
                    ? 'text-emerald-700 dark:text-[#00ED64]'
                    : accNum >= 50
                      ? 'text-amber-700 dark:text-[#FFC010]'
                      : 'text-rose-600 dark:text-[#FB7185]'
                  : 'text-slate-500 dark:text-[#8899A0]';

              return (
                <div
                  key={sub.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-1.5 min-w-0">
                      <span className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB] truncate">
                        {sub.nameBn}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-[#8899A0] truncate hidden sm:inline">
                        ({sub.nameEn})
                      </span>
                    </div>
                    <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#8899A0] mt-0.5">
                      {sub.marks} marks · {(subjectBankCounts[sub.id] ?? 0).toLocaleString()} Qs ·{' '}
                      {subDone}/{subTopics.length} units
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`font-mono-tabular text-xs font-semibold ${statusTone}`}>
                      {statusLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('practice', sub.id)}
                      className="h-8 px-2.5 rounded-lg border border-emerald-200 dark:border-[#00684A] bg-white/90 dark:bg-[#023430] hover:bg-emerald-50 dark:hover:bg-[#00684A]/50 text-xs font-semibold text-emerald-800 dark:text-[#00ED64] transition-colors cursor-pointer"
                    >
                      Practice
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </SurfaceCard>
      </section>

      {/* ROW 5: Bottom 2-Column Split (Left: Guided Study Mix | Right: Exam Archives & Study Tools) */}
      <section className="no-print grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Card: Guided Daily Study Mix */}
        <SurfaceCard
          hue="emerald"
          className="lg:col-span-5 rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{profile?.targetBcs ?? '47th BCS'} · Smart Daily Sprint</span>
              </div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-[#E8EDEB] mt-1">
                Today&apos;s Guided Study Mix
              </h3>
            </div>
            <button
              type="button"
              disabled={planSyncBusy}
              onClick={() => void handlePopulatePlanTasks()}
              className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {planSyncBusy ? 'Adding...' : '+ Sync Plan'}
            </button>
          </div>

          <div className="divide-y divide-emerald-200/60 dark:divide-[#1C3442] rounded-xl border border-emerald-200/80 dark:border-[#1C3442] bg-white/85 dark:bg-[#081C28]/70 overflow-hidden">
            <button
              type="button"
              onClick={() => {
                if (onLaunchPracticeSet && prioritySprintPool.length > 0) {
                  onLaunchPracticeSet(
                    prioritySprintPool,
                    `Priority Sprint: ${stats.prioritySubject.nameBn}`
                  );
                } else {
                  onNavigate('practice', stats.prioritySubject.id, 'all');
                }
              }}
              className="w-full px-3.5 py-3 text-left hover:bg-emerald-50/70 dark:hover:bg-[#112733] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-mono-tabular font-semibold text-amber-700 dark:text-[#FFC010]">
                  01 · GAP SPRINT ({stats.prioritySubject.marks} MARKS)
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB] truncate mt-0.5">
                  {stats.prioritySubject.nameBn}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-[#00ED64] shrink-0">
                <span>{prioritySprintPool.length > 0 ? `${prioritySprintPool.length} Qs` : 'Start'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onLaunchModelTest && mistakePool.length >= 5) {
                  onLaunchModelTest(mistakePool, `Mistake Recovery Quiz (${mistakePool.length} Qs)`);
                } else if (stats.mistakeCount > 0) {
                  onNavigate('practice', 'all', 'mistakes');
                } else {
                  onNavigate('syllabus', stats.prioritySubject.id);
                }
              }}
              className="w-full px-3.5 py-3 text-left hover:bg-emerald-50/70 dark:hover:bg-[#112733] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div
                  className={`text-[11px] font-mono-tabular font-semibold ${
                    stats.mistakeCount > 0
                      ? 'text-rose-600 dark:text-[#FB7185]'
                      : 'text-emerald-700 dark:text-[#00ED64]'
                  }`}
                >
                  {stats.mistakeCount > 0 ? '02 · MISTAKE RECOVERY' : '02 · SYLLABUS UNITS'}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB] truncate mt-0.5 font-mono-tabular">
                  {stats.mistakeCount > 0
                    ? `${stats.mistakeCount} Missed MCQs`
                    : `${stats.masteredTopics}/${stats.totalTopics} Units Mastered`}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-[#00ED64] shrink-0">
                <span>{mistakePool.length >= 5 ? 'Quiz' : 'Review'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('recent')}
              className="w-full px-3.5 py-3 text-left hover:bg-emerald-50/70 dark:hover:bg-[#112733] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-mono-tabular font-semibold text-sky-700 dark:text-[#38BDF8]">
                  03 · DAILY CURRENT GK
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB] truncate mt-0.5">
                  Recent Affairs &amp; Daily Quiz
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-[#00ED64] shrink-0">
                <span>Read</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </SurfaceCard>

        {/* Right Neutral Card: Question Archive Streams + Study Tools */}
        <SurfaceCard
          hue="neutral"
          className="lg:col-span-7 rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-[#E8EDEB]">
                Question Archives &amp; Study Library
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#8899A0] mt-0.5">
                Jump directly into any exam stream, topical bank, or reading desk
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('question-bank')}
              className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Archive →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2.5">
            {archiveStreams.map((stream) => {
              const Icon = stream.icon;
              return (
                <button
                  key={stream.id}
                  type="button"
                  onClick={() => onNavigate(stream.id)}
                  className={`rounded-xl border p-3 text-left transition-colors flex flex-col justify-between gap-2 cursor-pointer ${stream.tileClass}`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className={`text-[11px] font-semibold truncate ${stream.accentText}`}>
                      {stream.title}
                    </span>
                    <span
                      className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${stream.iconWrap}`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${stream.accentText}`} aria-hidden="true" />
                    </span>
                  </div>
                  <div className="text-sm font-bold font-mono-tabular text-slate-900 dark:text-[#E8EDEB] truncate">
                    {stream.countLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-[#8899A0] truncate">
                    {stream.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
            {studyWorkspaceTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onNavigate(tool.id)}
                  className="group rounded-xl border border-slate-200/90 dark:border-[#1C3442] bg-slate-50/75 dark:bg-[#112733]/80 hover:bg-white dark:hover:bg-[#18384A] px-3 py-2 text-left transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${tool.iconColor}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-900 dark:text-[#E8EDEB] truncate">
                      {tool.title}
                    </div>
                    <div className="text-[10.5px] font-mono-tabular text-slate-500 dark:text-[#8899A0] truncate">
                      {tool.detail}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </SurfaceCard>
      </section>
    </div>
  );
}
