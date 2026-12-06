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
  FileCheck2,
  FileText,
  Globe,
  Landmark,
  Layers,
  Newspaper,
  Plus,
  Sparkles,
  Square,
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

  const visibleTasks = useMemo(() => {
    if (taskFilter === 'pending') {
      return tasks.filter((t) => !t.completed);
    }
    return tasks;
  }, [tasks, taskFilter]);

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
    icon: React.ComponentType<{ className?: string }>;
    iconWrap: string;
    iconColor: string;
  }> = [
    {
      id: 'question-bank',
      title: 'BCS 10th–50th',
      subtitle: 'Preliminary archives',
      countLabel: bcsBankCount > 0 ? `${bcsBankCount.toLocaleString()} MCQs` : 'Open bank',
      icon: Database,
      iconWrap: 'bg-sky-50 border-sky-200/90 dark:bg-[#0A273B] dark:border-[#1E40AF]/60',
      iconColor: 'text-sky-700 dark:text-[#38BDF8]',
    },
    {
      id: 'psc-question-bank',
      title: 'PSC Non-Cadre',
      subtitle: 'ATEO, Teacher, SAE',
      countLabel: pscBankCount > 0 ? `${pscBankCount.toLocaleString()} MCQs` : 'Open bank',
      icon: Briefcase,
      iconWrap: 'bg-teal-50 border-teal-200/90 dark:bg-[#072D32] dark:border-[#134E4A]',
      iconColor: 'text-teal-700 dark:text-[#2DD4BF]',
    },
    {
      id: 'other-question-bank',
      title: 'Other Exams',
      subtitle: 'Bank, Bar, NTRCA, Primary',
      countLabel: otherBankCount > 0 ? `${otherBankCount.toLocaleString()} MCQs` : 'Open bank',
      icon: Landmark,
      iconWrap: 'bg-violet-50 border-violet-200/90 dark:bg-[#22193B] dark:border-[#5B21B6]/60',
      iconColor: 'text-violet-700 dark:text-[#C084FC]',
    },
    {
      id: 'live-mcq-bank',
      title: 'Live MCQ',
      subtitle: 'Weekly tests & topical sets',
      countLabel: liveMcqBankCount > 0 ? `${liveMcqBankCount.toLocaleString()} MCQs` : 'Open bank',
      icon: Layers,
      iconWrap: 'bg-rose-50 border-rose-200/90 dark:bg-[#2D1419] dark:border-[#881337]/60',
      iconColor: 'text-rose-700 dark:text-[#FB7185]',
    },
    {
      id: 'topic-bank',
      title: 'Topic Chapters',
      subtitle: '12 structured modules',
      countLabel: `${TOPIC_TOTAL_COUNT.toLocaleString()} MCQs`,
      icon: BookMarked,
      iconWrap: 'bg-emerald-50 border-emerald-200/90 dark:bg-[#023430] dark:border-[#00684A]',
      iconColor: 'text-emerald-700 dark:text-[#00ED64]',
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
      detail: `${BLOG_TOTAL_COUNT.toLocaleString()} concise study notes`,
      icon: Newspaper,
      iconColor: 'text-teal-700 dark:text-[#2DD4BF]',
    },
    {
      id: 'recent',
      title: 'Recent Affairs',
      detail: 'Daily current GK & digest',
      icon: Globe,
      iconColor: 'text-amber-700 dark:text-[#FFC010]',
    },
    {
      id: 'misc-info',
      title: 'Miscellaneous Info',
      detail: `${MISC_CATEGORIES.length} sections · ${MISC_INFO_TOPICS.length} high-yield topics`,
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
      detail: `${stats.todayMinutes}m today · ${stats.activeWeekDays}/7d streak`,
      icon: Clock,
      iconColor: 'text-sky-700 dark:text-[#38BDF8]',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Command-Center Hero */}
      <SurfaceCard
        as="section"
        hue="neutral"
        className="no-print border rounded-xl p-4 sm:p-5 space-y-4"
      >
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-[#B8C7CC]">
            <span className="font-semibold text-emerald-700 dark:text-[#00ED64]">
              {profile?.targetBcs ?? '47th BCS'}
            </span>
            {stats.daysRemaining !== null && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-[#244252]">
                  ·
                </span>
                <span className="font-mono-tabular font-medium text-amber-700 dark:text-[#FFC010]">
                  {stats.daysRemaining >= 0
                    ? `${stats.daysRemaining}d left`
                    : 'Exam passed'}
                </span>
              </>
            )}
            <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-[#244252]">
              ·
            </span>
            <span className="hidden sm:inline font-mono-tabular text-slate-600 dark:text-[#B8C7CC]">
              {allQuestions.length.toLocaleString()} Archive MCQs
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-[#244252]">
              ·
            </span>
            <span className="hidden sm:inline font-mono-tabular text-slate-600 dark:text-[#B8C7CC]">
              {dbSyncedCount.toLocaleString()} Synced
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-[#8899A0] leading-tight pt-0.5">
            {greeting}
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-[#E8EDEB] tracking-tight text-balance truncate">
            {profile?.displayName ?? 'Aspirant'}
          </h2>
        </div>

        {/* Today's Focus Goal + Next-Best-Action Launch Bar */}
        <div className="pt-3.5 border-t border-slate-200 dark:border-[#1C3442] flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          <div className="flex-1 min-w-0 max-w-md space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-700 dark:text-[#B8C7CC]">
                Today&apos;s Focus · <span className="font-mono-tabular">{stats.activeWeekDays}/7d streak</span>
              </span>
              <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-[#00ED64]">
                {stats.todayMinutes} / {dailyGoal} min ({dailyProgressPct}%)
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#132E3D] overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-[#00ED64] transition-all duration-300"
                style={{ width: `${dailyProgressPct}%` }}
              />
            </div>
          </div>

          <div className="bcs-slide-bar md:flex-wrap gap-2 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={() =>
                stats.mistakeCount > 0
                  ? onNavigate('practice', 'all', 'mistakes')
                  : onNavigate('practice', stats.prioritySubject.id)
              }
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white dark:bg-[#00ED64] dark:hover:bg-[#19F576] dark:text-[#001E2B] transition-colors whitespace-nowrap cursor-pointer"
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
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-50 dark:hover:bg-[#18384A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5 text-sky-600 dark:text-[#38BDF8]" aria-hidden="true" />
              <span>Timed 200-Mark Mock</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('syllabus')}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-50 dark:hover:bg-[#18384A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <CheckSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-[#00ED64]" aria-hidden="true" />
              <span>Syllabus Tracker</span>
            </button>
          </div>
        </div>
      </SurfaceCard>

      {/* Unified 4-Column Hairline Telemetry Band */}
      <section
        aria-label="Preparation Telemetry"
        className="no-print rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] grid grid-cols-2 xl:grid-cols-4 overflow-hidden"
      >
        <div className="p-3.5 sm:p-4 flex flex-col justify-between border-r border-b xl:border-b-0 border-slate-200 dark:border-[#1C3442]">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
            <span>200-Mark Readiness</span>
            <Award className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold tracking-tight font-mono-tabular text-emerald-800 dark:text-[#00ED64]">
            {stats.projectedScore200}{' '}
            <span className="text-xs font-medium text-slate-500 dark:text-[#8899A0]">/ 200</span>
          </div>
          <div className="mt-2 space-y-1.5">
            <div className="relative h-1.5 rounded-full bg-slate-200 dark:bg-[#132E3D] overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-[#00ED64] transition-all"
                style={{ width: `${Math.min(100, Math.round((stats.projectedScore200 / 200) * 100))}%` }}
              />
              <span
                title="120-mark BCS safe pass zone"
                className="absolute top-0 bottom-0 left-[60%] w-0.5 bg-amber-600 dark:bg-[#FFC010]"
              />
            </div>
            <div className="text-[11px] font-mono-tabular text-slate-600 dark:text-[#8899A0]">
              {stats.projectedScore200 >= 120
                ? `In 120+ pass zone · ${stats.syllabusPct}% syllabus`
                : `${Number((120 - stats.projectedScore200).toFixed(1))} to 120 pass zone · ${stats.syllabusPct}% syllabus`}
            </div>
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between border-b xl:border-b-0 xl:border-r border-slate-200 dark:border-[#1C3442]">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
            <span>Accuracy &amp; Mock Avg</span>
            <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold tracking-tight font-mono-tabular text-sky-700 dark:text-[#38BDF8]">
            {stats.accuracyPct}%
            {stats.avgMockPct !== null && (
              <span className="text-xs font-medium text-slate-500 dark:text-[#8899A0]">
                {' '}· {stats.avgMockPct}% mock avg
              </span>
            )}
          </div>
          <div className="mt-2 text-[11px] font-mono-tabular text-slate-600 dark:text-[#8899A0] leading-snug">
            {stats.totalAttempts.toLocaleString()} attempts · {stats.bookmarkedCount} saved
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between border-r border-slate-200 dark:border-[#1C3442]">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
            <span>Mistake &amp; Key Vault</span>
            <AlertCircle
              className={`w-4 h-4 shrink-0 ${
                stats.mistakeCount > 0 ? 'text-rose-600 dark:text-[#FB7185]' : 'text-emerald-700 dark:text-[#00ED64]'
              }`}
              aria-hidden="true"
            />
          </div>
          <div
            className={`mt-2 text-xl sm:text-2xl font-bold tracking-tight font-mono-tabular ${
              stats.mistakeCount > 0 ? 'text-rose-700 dark:text-[#FB7185]' : 'text-emerald-700 dark:text-[#00ED64]'
            }`}
          >
            {stats.mistakeCount}{' '}
            <span className="text-xs font-medium text-slate-500 dark:text-[#8899A0]">missed</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-slate-600 dark:text-[#8899A0]">
            <span className="truncate">{stats.updatedAnswerCount} updated keys</span>
            <button
              type="button"
              onClick={() => onNavigate('practice', 'all', stats.mistakeCount > 0 ? 'mistakes' : 'all')}
              className="inline-flex items-center gap-0.5 font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline shrink-0 cursor-pointer"
            >
              <span>Drill</span>
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
            <span>Question Library</span>
            <Database className="w-4 h-4 text-violet-600 dark:text-[#C084FC] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold tracking-tight font-mono-tabular text-slate-900 dark:text-[#E8EDEB]">
            {(allQuestions.length + TOPIC_TOTAL_COUNT).toLocaleString()}
          </div>
          <div className="mt-2 text-[11px] font-mono-tabular text-slate-600 dark:text-[#8899A0] truncate">
            {allQuestions.length.toLocaleString()} archive · {TOPIC_TOTAL_COUNT.toLocaleString()} topical
          </div>
        </div>
      </section>

      {/* Today's Guided Daily Study Mix */}
      <section aria-label="Today's Guided Study Mix" className="no-print space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
              Today&apos;s Guided Study Mix
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-0.5">
              Balanced daily plan targeting your widest mark gap, mistake recovery, and current affairs.
            </p>
          </div>
          <button
            type="button"
            disabled={planSyncBusy}
            onClick={() => void handlePopulatePlanTasks()}
            className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {planSyncBusy ? 'Adding...' : '+ Add Plan to Checklist'}
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-[#1C3442] overflow-hidden">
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
            className="group p-4 text-left hover:bg-slate-50 dark:hover:bg-[#112733]/75 transition-colors cursor-pointer flex flex-col justify-between gap-1.5"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-amber-800 dark:text-[#FFC010] font-semibold">
              <span>01 · GAP SPRINT ({stats.prioritySubject.marks} MARKS)</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB] truncate">
              {stats.prioritySubject.nameBn}
            </div>
            <div className="text-xs text-slate-600 dark:text-[#8899A0]">
              {prioritySprintPool.length > 0
                ? `Launch ${prioritySprintPool.length}-MCQ focus sprint →`
                : 'Open subject practice →'}
            </div>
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
            className="group p-4 text-left hover:bg-slate-50 dark:hover:bg-[#112733]/75 transition-colors cursor-pointer flex flex-col justify-between gap-1.5"
          >
            <div
              className={`flex items-center justify-between gap-2 text-[11px] font-mono-tabular font-semibold ${
                stats.mistakeCount > 0
                  ? 'text-rose-700 dark:text-[#FB7185]'
                  : 'text-emerald-700 dark:text-[#00ED64]'
              }`}
            >
              <span>
                {stats.mistakeCount > 0 ? '02 · MISTAKE RECOVERY QUIZ' : '02 · SYLLABUS MASTERY'}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB] font-mono-tabular">
              {stats.mistakeCount > 0
                ? `${stats.mistakeCount} Missed MCQs`
                : `${stats.masteredTopics}/${stats.totalTopics} Units Mastered`}
            </div>
            <div className="text-xs text-slate-600 dark:text-[#8899A0]">
              {mistakePool.length >= 5
                ? `Take ${mistakePool.length}-Q timed mistake re-test →`
                : stats.mistakeCount > 0
                  ? 'Review & clear missed MCQs →'
                  : 'Mark next syllabus topic →'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('recent')}
            className="group p-4 text-left hover:bg-slate-50 dark:hover:bg-[#112733]/75 transition-colors cursor-pointer flex flex-col justify-between gap-1.5"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-sky-700 dark:text-[#38BDF8] font-semibold">
              <span>03 · DAILY CURRENT GK</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
              Today&apos;s Recent Affairs
            </div>
            <div className="text-xs text-slate-600 dark:text-[#8899A0]">
              Read Bangla current digest &amp; take daily quiz →
            </div>
          </button>
        </div>
      </section>

      {/* Organized Study Library & Tools Hub */}
      <section aria-label="Study Library" className="no-print space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
              Question Archives &amp; Study Library
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-0.5">
              Jump directly into any exam stream, topical chapter bank, or reading hub.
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

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {archiveStreams.map((stream) => {
            const Icon = stream.icon;
            return (
              <button
                key={stream.id}
                type="button"
                onClick={() => onNavigate(stream.id)}
                className="group rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] hover:border-emerald-300 dark:hover:border-[#00684A] p-3.5 text-left transition-colors flex flex-col justify-between gap-2.5 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${stream.iconWrap}`}
                  >
                    <Icon className={`w-4 h-4 ${stream.iconColor}`} aria-hidden="true" />
                  </span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-slate-400 dark:text-[#637882] group-hover:text-emerald-700 dark:group-hover:text-[#00ED64] transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB] truncate">
                    {stream.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-[#8899A0] truncate mt-0.5">
                    {stream.subtitle}
                  </div>
                </div>
                <div className="text-xs font-mono-tabular font-semibold text-slate-700 dark:text-[#B8C7CC]">
                  {stream.countLabel}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {studyWorkspaceTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="group rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] hover:border-slate-300 dark:hover:border-[#244252] px-3.5 py-2.5 text-left transition-colors flex items-center gap-3 cursor-pointer"
              >
                <Icon className={`w-4 h-4 shrink-0 ${tool.iconColor}`} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-900 dark:text-[#E8EDEB] truncate">
                    {tool.title}
                  </div>
                  <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#8899A0] truncate">
                    {tool.detail}
                  </div>
                </div>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-slate-400 dark:text-[#637882] group-hover:text-slate-700 dark:group-hover:text-[#E8EDEB] shrink-0"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Priority Execution Tracks (Clean Single-Elevation Cards) */}
      <section aria-label="Next Best Actions" className="no-print grid grid-cols-1 md:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('practice', stats.prioritySubject.id)}
          className="group rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] hover:border-amber-300 dark:hover:border-[#78350F] text-left p-4 transition-colors cursor-pointer flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-amber-800 dark:text-[#FFC010] font-medium">
            <span>Priority Subject Gap</span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-[#29200A] border border-amber-200 dark:border-[#78350F] flex items-center justify-center shrink-0">
              <FileCheck2 className="w-4 h-4 text-amber-700 dark:text-[#FFC010]" aria-hidden="true" />
            </span>
          </div>
          <div className="text-base font-bold text-slate-900 dark:text-[#E8EDEB] truncate">
            {stats.prioritySubject.nameBn}
          </div>
          <div className="text-xs text-slate-600 dark:text-[#B8C7CC] font-medium group-hover:text-amber-800 dark:group-hover:text-[#FFC010] transition-colors font-mono-tabular">
            {stats.prioritySubject.marks} marks weight · Practice subject →
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('practice', 'all', stats.mistakeCount > 0 ? 'mistakes' : 'all')}
          className={`group rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] ${
            stats.mistakeCount > 0
              ? 'hover:border-rose-300 dark:hover:border-[#881337]'
              : 'hover:border-teal-300 dark:hover:border-[#134E4A]'
          } text-left p-4 transition-colors cursor-pointer flex flex-col justify-between gap-2`}
        >
          <div
            className={`flex items-center justify-between gap-2 text-xs font-medium ${
              stats.mistakeCount > 0 ? 'text-rose-700 dark:text-[#FB7185]' : 'text-teal-700 dark:text-[#2DD4BF]'
            }`}
          >
            <span>Mistake Vault Drill</span>
            <span
              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                stats.mistakeCount > 0
                  ? 'bg-rose-50 border-rose-200 dark:bg-[#2D1419] dark:border-[#881337]'
                  : 'bg-teal-50 border-teal-200 dark:bg-[#072D32] dark:border-[#134E4A]'
              }`}
            >
              <AlertCircle
                className={`w-4 h-4 ${stats.mistakeCount > 0 ? 'text-rose-600 dark:text-[#FB7185]' : 'text-teal-600 dark:text-[#2DD4BF]'}`}
                aria-hidden="true"
              />
            </span>
          </div>
          <div className="text-base font-bold font-mono-tabular text-slate-900 dark:text-[#E8EDEB]">
            {stats.mistakeCount} missed MCQs
          </div>
          <div className="text-xs text-slate-600 dark:text-[#B8C7CC] font-medium font-mono-tabular">
            {stats.mistakeCount > 0
              ? `Convert mistakes · ${stats.lowConfidenceCount} low-confidence units →`
              : `${stats.lowConfidenceCount} low-confidence units · Open drill →`}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('model-test')}
          className="group rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] hover:border-sky-300 dark:hover:border-[#1E40AF] text-left p-4 transition-colors cursor-pointer flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-sky-700 dark:text-[#38BDF8] font-medium">
            <span>Negative-Marked Exam Desk</span>
            <span className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-[#0A273B] border border-sky-200 dark:border-[#1E40AF]/60 flex items-center justify-center shrink-0">
              <Timer className="w-4 h-4 text-sky-600 dark:text-[#38BDF8]" aria-hidden="true" />
            </span>
          </div>
          <div className="text-base font-bold font-mono-tabular text-slate-900 dark:text-[#E8EDEB]">
            200 Qs · 120 Min
          </div>
          <div className="text-xs text-slate-600 dark:text-[#B8C7CC] font-medium group-hover:text-sky-700 dark:group-hover:text-[#38BDF8] transition-colors font-mono-tabular">
            {modelTests.length} tests{stats.bestScore !== null ? ` · Best ${stats.bestScore}` : ''} · Start mock →
          </div>
        </button>
      </section>

      {/* Main Split: 10-Subject Readiness Matrix + Daily Checklist */}
      <div className="no-print grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-7 bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-[#1C3442] flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
                Subject Readiness (200 Marks)
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#B8C7CC] mt-0.5">
                Official mark weight, bank volume, syllabus mastery, and subject accuracy.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('syllabus')}
              className="min-h-[36px] px-2 text-xs font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline whitespace-nowrap cursor-pointer"
            >
              Full Syllabus
            </button>
          </div>

          {/* Mobile Card List (Zero horizontal scroll, zero pill metadata) */}
          <div className="md:hidden divide-y divide-slate-200 dark:divide-[#1C3442]">
            {BCS_SUBJECTS.map((sub) => {
              const subTopics = BCS_SYLLABUS_TOPICS.filter((t) => t.subjectId === sub.id);
              const subDone = subTopics.filter((t) => {
                const st = syllabusProgress[t.id]?.status;
                return st === 'mastered' || st === 'revised';
              }).length;
              const topicPct =
                subTopics.length > 0 ? Math.round((subDone / subTopics.length) * 100) : 0;

              const subQProgress = Object.values(questionProgress).filter(
                (q) => q.subjectId === sub.id
              );
              const subAttempts = subQProgress.reduce((a, b) => a + b.attempts, 0);
              const subCorrect = subQProgress.reduce((a, b) => a + b.correctCount, 0);
              const subAcc =
                subAttempts > 0 ? `${Math.round((subCorrect / subAttempts) * 100)}%` : '—';

              return (
                <div
                  key={sub.id}
                  className="p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-semibold text-sm text-slate-900 dark:text-[#E8EDEB] truncate">
                        {sub.nameBn}
                      </span>
                      <span className="font-mono-tabular text-[11px] font-medium text-slate-500 dark:text-[#8899A0] shrink-0">
                        · {sub.marks} Marks
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-slate-600 dark:text-[#8899A0]">
                      <span>{subjectBankCounts[sub.id] ?? 0} Qs</span>
                      <span aria-hidden="true">·</span>
                      <span>{subDone}/{subTopics.length} units</span>
                      <span aria-hidden="true">·</span>
                      <span>Acc {subAcc}</span>
                    </div>
                    <div className="h-1 w-full max-w-[180px] rounded-full bg-slate-200 dark:bg-[#132E3D] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600 dark:bg-[#00ED64] transition-all"
                        style={{ width: `${topicPct}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('practice', sub.id)}
                    className="min-h-[44px] px-3.5 rounded-lg bg-emerald-50 dark:bg-[#023430] border border-emerald-200 dark:border-[#00684A] text-xs font-semibold text-emerald-800 dark:text-[#00ED64] active:scale-95 transition-transform shrink-0 cursor-pointer"
                  >
                    Practice
                  </button>
                </div>
              );
            })}
          </div>

          <div className="hidden md:block overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#1C3442] text-xs text-slate-600 dark:text-[#8899A0] bg-slate-50 dark:bg-[#112733]">
                  <th className="py-2.5 px-5 font-semibold">Subject</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Marks</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Bank Qs</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Syllabus</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Accuracy</th>
                  <th className="py-2.5 px-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1C3442] text-sm">
                {BCS_SUBJECTS.map((sub) => {
                  const subTopics = BCS_SYLLABUS_TOPICS.filter((t) => t.subjectId === sub.id);
                  const subDone = subTopics.filter((t) => {
                    const st = syllabusProgress[t.id]?.status;
                    return st === 'mastered' || st === 'revised';
                  }).length;
                  const topicPct =
                    subTopics.length > 0 ? Math.round((subDone / subTopics.length) * 100) : 0;

                  const subQProgress = Object.values(questionProgress).filter(
                    (q) => q.subjectId === sub.id
                  );
                  const subAttempts = subQProgress.reduce((a, b) => a + b.attempts, 0);
                  const subCorrect = subQProgress.reduce((a, b) => a + b.correctCount, 0);
                  const subAcc =
                    subAttempts > 0 ? `${Math.round((subCorrect / subAttempts) * 100)}%` : '—';

                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/85 dark:hover:bg-[#112733]/75 transition-colors">
                      <td className="py-3 px-5">
                        <div className="font-medium text-slate-900 dark:text-[#E8EDEB]">{sub.nameBn}</div>
                        <div className="text-xs text-slate-600 dark:text-[#8899A0]">{sub.nameEn}</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700 dark:text-[#B8C7CC]">
                        {sub.marks}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700 dark:text-[#B8C7CC]">
                        {(subjectBankCounts[sub.id] ?? 0).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex flex-col items-end gap-1">
                          <span className="font-mono-tabular text-xs text-slate-700 dark:text-[#B8C7CC]">
                            {subDone}/{subTopics.length}
                          </span>
                          <div className="w-16 h-1 rounded-full bg-slate-200 dark:bg-[#132E3D] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-600 dark:bg-[#00ED64]"
                              style={{ width: `${topicPct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700 dark:text-[#B8C7CC]">
                        {subAcc}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => onNavigate('practice', sub.id)}
                          className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64] hover:text-emerald-900 dark:hover:text-[#19F576] dark:hover:underline whitespace-nowrap cursor-pointer"
                        >
                          Practice
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Daily Study Checklist */}
        <div className="xl:col-span-5 bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl flex flex-col overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-[#1C3442] flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
                Daily Study Checklist
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#B8C7CC] mt-0.5 font-mono-tabular">
                {tasks.length > 0
                  ? `${completedTasksCount} of ${tasks.length} completed`
                  : "Plan today's chapters and revisions."}
              </p>
            </div>
            {tasks.length > 0 && (
              <div
                role="tablist"
                aria-label="Filter study tasks"
                className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] shrink-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={taskFilter === 'pending'}
                  onClick={() => setTaskFilter('pending')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    taskFilter === 'pending'
                      ? 'bg-white dark:bg-[#023430] text-slate-900 dark:text-[#00ED64] shadow-xs'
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
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    taskFilter === 'all'
                      ? 'bg-white dark:bg-[#023430] text-slate-900 dark:text-[#00ED64] shadow-xs'
                      : 'text-slate-600 dark:text-[#8899A0] hover:text-slate-900 dark:hover:text-[#E8EDEB]'
                  }`}
                >
                  All
                </button>
              </div>
            )}
          </div>

          <form onSubmit={handleAddTask} className="p-4 border-b border-slate-200 dark:border-[#1C3442] space-y-2.5">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="e.g. Revise Articles 26–47 of Constitution"
              className="w-full h-10 px-3 py-2 text-sm border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
            />
            <div className="flex items-center gap-2 min-w-0">
              <select
                value={newTaskSubject}
                onChange={(e) => setNewTaskSubject(e.target.value as SubjectId)}
                className="flex-1 min-w-0 max-w-full h-10 px-2.5 py-2 text-xs border border-slate-300 dark:border-[#244252] rounded-lg bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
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
                className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
            {taskError && <p className="text-xs text-rose-700 dark:text-[#FB7185]">{taskError}</p>}
          </form>

          <div className="flex-1 divide-y divide-slate-200 dark:divide-[#1C3442] max-h-[440px] overflow-y-auto scrollbar-subtle">
            {tasks.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-600 dark:text-[#8899A0]">
                No study tasks yet. Add your first target above to organize today&apos;s study
                block.
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-xs font-medium text-emerald-700 dark:text-[#00ED64]">
                  All scheduled study tasks completed.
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
                    className="px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50/85 dark:hover:bg-[#112733]/75 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => void handleToggleTask(task)}
                      className="min-h-[44px] py-1 flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                    >
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500 dark:text-[#8899A0] mt-0.5 shrink-0" />
                      )}
                      <div>
                        <p
                          className={`text-sm leading-snug ${
                            task.completed
                              ? 'line-through text-slate-500 dark:text-[#8899A0]'
                              : 'text-slate-900 dark:text-[#E8EDEB]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-0.5">
                          {subject?.shortCode ?? task.subjectId}
                          {task.dueDate ? ` · ${task.dueDate}` : ''}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label="Delete task"
                      onClick={() => void handleDeleteTask(task.id)}
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-500 dark:text-[#8899A0] hover:text-rose-700 dark:hover:text-[#FB7185] hover:bg-rose-50 dark:hover:bg-[#2D1419] transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
