'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Bookmark,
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
import { isBcsQuestion, isRecentAffairsQuestion } from '@/src/lib/questionClassification';
import {
  buildWeeklyStudyMomentum,
  isQuestionDueForReview,
  sortQuestionsBySpacedReview,
} from '@/src/lib/spacedRepetition';
import { RECENT_2026_TOTAL_COUNT } from '@/src/lib/recentAffairsArchive';
import { getDhakaDateKey } from '@/src/lib/validation';
import type { PracticeFilterMode } from '@/src/lib/workspaceRoutes';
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
    mode?: PracticeFilterMode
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
  const [showTaskComposer, setShowTaskComposer] = useState(false);
  const [showAllMobileModules, setShowAllMobileModules] = useState(false);

  useEffect(() => {
    const updateGreeting = () => setGreeting(getTimeGreeting());
    updateGreeting();
    const timer = window.setInterval(updateGreeting, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const {
    updatedAnswerCount,
    subjectBankCounts,
    bcsBankCount,
    pscBankCount,
    otherBankCount,
    liveMcqBankCount,
    recentBankCount,
  } = useMemo(() => {
    const counts: Partial<Record<SubjectId, number>> = {};
    let updated = 0;
    let bcs = 0;
    let psc = 0;
    let other = 0;
    let live = 0;
    let recent = 0;

    for (let i = 0; i < allQuestions.length; i++) {
      const q = allQuestions[i];
      if (isRecentAffairsQuestion(q)) {
        recent += 1;
      } else {
        counts[q.subjectId] = (counts[q.subjectId] ?? 0) + 1;
        if (q.updatedNote) updated += 1;
      }
      if (isBcsQuestion(q)) bcs += 1;
      if (q.batchGroup === 'psc-non-cadre') psc += 1;
      else if (q.batchGroup === 'other-exams') other += 1;
      else if (q.batchGroup === 'live-mcq') live += 1;
    }

    return {
      updatedAnswerCount: updated,
      subjectBankCounts: counts,
      bcsBankCount: bcs,
      pscBankCount: psc,
      otherBankCount: other,
      liveMcqBankCount: live,
      recentBankCount: recent,
    };
  }, [allQuestions]);

  const stats = useMemo(() => {
    const totalTopics = BCS_SYLLABUS_TOPICS.length;
    let masteredTopics = 0;
    let lowConfidenceCount = 0;
    const topicAggBySub = new Map<SubjectId, { count: number; weightSum: number; hasStarted: boolean }>();

    for (let i = 0; i < BCS_SYLLABUS_TOPICS.length; i++) {
      const t = BCS_SYLLABUS_TOPICS[i];
      const rec = syllabusProgress[t.id];
      const st = rec?.status ?? 'not_started';
      if (st === 'mastered' || st === 'revised') masteredTopics += 1;
      if (rec && rec.confidence <= 2) lowConfidenceCount += 1;

      let agg = topicAggBySub.get(t.subjectId);
      if (!agg) {
        agg = { count: 0, weightSum: 0, hasStarted: false };
        topicAggBySub.set(t.subjectId, agg);
      }
      agg.count += 1;
      if (st === 'mastered') {
        agg.weightSum += 1;
        agg.hasStarted = true;
      } else if (st === 'revised') {
        agg.weightSum += 0.85;
        agg.hasStarted = true;
      } else if (st === 'in_progress') {
        agg.weightSum += 0.4;
        agg.hasStarted = true;
      }
    }

    const syllabusPct = totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

    let totalAttempts = 0;
    let totalCorrect = 0;
    let mistakeCount = 0;
    let bookmarkedCount = 0;
    const progressAggBySub = new Map<SubjectId, { attempts: number; correct: number }>();

    const progressValues = Object.values(questionProgress);
    for (let i = 0; i < progressValues.length; i++) {
      const qp = progressValues[i];
      totalAttempts += qp.attempts;
      totalCorrect += qp.correctCount;

      let pAgg = progressAggBySub.get(qp.subjectId);
      if (!pAgg) {
        pAgg = { attempts: 0, correct: 0 };
        progressAggBySub.set(qp.subjectId, pAgg);
      }
      pAgg.attempts += qp.attempts;
      pAgg.correct += qp.correctCount;

      if (qp.trashed || qp.purged) continue;
      if (qp.lastWrong) mistakeCount += 1;
      if (qp.bookmarked) bookmarkedCount += 1;
    }

    const accuracyPct =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

    let projectedScore200 = 0;
    let prioritySubject = BCS_SUBJECTS[0];
    let highestMarkGap = -1;
    let studiedSubjects = 0;

    for (let i = 0; i < BCS_SUBJECTS.length; i++) {
      const sub = BCS_SUBJECTS[i];
      const tAgg = topicAggBySub.get(sub.id);
      const topicRatio = tAgg && tAgg.count > 0 ? tAgg.weightSum / tAgg.count : 0;

      const pAgg = progressAggBySub.get(sub.id);
      const subAttempts = pAgg?.attempts ?? 0;
      const subCorrect = pAgg?.correct ?? 0;
      const accRatio = subAttempts > 0 ? subCorrect / subAttempts : topicRatio;

      const readiness = subAttempts > 0 ? 0.6 * topicRatio + 0.4 * accRatio : topicRatio;
      projectedScore200 += readiness * sub.marks;

      const gap = sub.marks * (1 - readiness);
      if (gap > highestMarkGap) {
        highestMarkGap = gap;
        prioritySubject = sub;
      }

      if (tAgg?.hasStarted || subAttempts > 0) {
        studiedSubjects += 1;
      }
    }

    const todayStr = getDhakaDateKey();
    const sevenDaysAgoMs = Date.now() - 6 * 24 * 60 * 60 * 1000;
    const activeWeekDays = new Set<string>();
    let todayMinutes = 0;

    for (let i = 0; i < sessions.length; i++) {
      const ses = sessions[i];
      if (typeof ses.createdAt?.toDate !== 'function') continue;
      const dt = ses.createdAt.toDate();
      const d = getDhakaDateKey(dt);
      if (d === todayStr) {
        todayMinutes += ses.minutes;
      }
      if (dt.getTime() >= sevenDaysAgoMs) {
        activeWeekDays.add(d);
      }
    }

    let bestScore: number | null = null;
    let mockPctSum = 0;
    for (let i = 0; i < modelTests.length; i++) {
      const mt = modelTests[i];
      if (bestScore === null || mt.score > bestScore) {
        bestScore = mt.score;
      }
      if (mt.totalQuestions > 0) {
        mockPctSum += Math.max(0, (mt.score / mt.totalQuestions) * 100);
      }
    }
    const avgMockPct = modelTests.length > 0 ? Math.round(mockPctSum / modelTests.length) : null;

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
      studiedSubjectsCount: studiedSubjects,
    };
  }, [updatedAnswerCount, syllabusProgress, questionProgress, sessions, modelTests, profile?.examDate]);

  const { completedTasksCount, pendingTasksCount } = useMemo(() => {
    let completed = 0;
    for (let i = 0; i < tasks.length; i++) {
      if (tasks[i].completed) completed += 1;
    }
    return {
      completedTasksCount: completed,
      pendingTasksCount: tasks.length - completed,
    };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    if (taskFilter === 'pending') {
      return tasks.filter((t) => !t.completed);
    }
    return tasks;
  }, [tasks, taskFilter]);

  const studiedSubjectsCount = stats.studiedSubjectsCount;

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
      if (isRecentAffairsQuestion(q)) return false;
      if (q.subjectId !== stats.prioritySubject.id) return false;
      const prog = questionProgress[q.id];
      return !prog || prog.attempts === 0;
    });
    const fallback = allQuestions.filter(
      (q) => !isRecentAffairsQuestion(q) && q.subjectId === stats.prioritySubject.id
    );
    return (unseen.length >= 20 ? unseen : fallback).slice(0, 25);
  }, [allQuestions, stats.prioritySubject.id, questionProgress]);

  const weeklyMomentum = useMemo(
    () => buildWeeklyStudyMomentum(sessions, modelTests),
    [sessions, modelTests]
  );

  const dueReviewPool = useMemo(() => {
    const candidates: McqQuestion[] = [];
    for (let i = 0; i < allQuestions.length; i++) {
      const q = allQuestions[i];
      if (isRecentAffairsQuestion(q)) continue;
      if (isQuestionDueForReview(questionProgress[q.id])) {
        candidates.push(q);
      }
    }
    return sortQuestionsBySpacedReview(candidates, questionProgress);
  }, [allQuestions, questionProgress]);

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
      title: 'BCS 10th–51st',
      subtitle: 'Preliminary archives',
      countLabel: bcsBankCount > 0 ? `${bcsBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)]',
      icon: Database,
      accentText: 'text-sky-700 dark:text-sky-400',
      iconWrap: 'bg-[var(--bg-surface)] border-[var(--border-hairline)]',
    },
    {
      id: 'psc-question-bank',
      title: 'PSC Non-Cadre',
      subtitle: 'ATEO, Teacher, SAE',
      countLabel: pscBankCount > 0 ? `${pscBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)]',
      icon: Briefcase,
      accentText: 'text-teal-700 dark:text-teal-400',
      iconWrap: 'bg-[var(--bg-surface)] border-[var(--border-hairline)]',
    },
    {
      id: 'other-question-bank',
      title: 'Other Exams',
      subtitle: 'Bank, Bar, NTRCA',
      countLabel: otherBankCount > 0 ? `${otherBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)]',
      icon: Landmark,
      accentText: 'text-violet-700 dark:text-violet-400',
      iconWrap: 'bg-[var(--bg-surface)] border-[var(--border-hairline)]',
    },
    {
      id: 'live-mcq-bank',
      title: 'Live MCQ',
      subtitle: 'Topical & weekly sets',
      countLabel: liveMcqBankCount > 0 ? `${liveMcqBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)]',
      icon: Layers,
      accentText: 'text-amber-700 dark:text-amber-400',
      iconWrap: 'bg-[var(--bg-surface)] border-[var(--border-hairline)]',
    },
    {
      id: 'topic-bank',
      title: 'Topic Chapters',
      subtitle: '12 structured modules',
      countLabel: `${TOPIC_TOTAL_COUNT.toLocaleString()} MCQs`,
      tileClass: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)]',
      icon: BookMarked,
      accentText: 'text-[var(--accent-ink)]',
      iconWrap: 'bg-[var(--bg-surface)] border-[var(--border-hairline)]',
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
      iconColor: 'text-teal-600 dark:text-teal-400',
    },
    {
      id: 'recent',
      title: 'Recent Affairs',
      detail:
        recentBankCount > 0
          ? `${RECENT_2026_TOTAL_COUNT} curated + ${recentBankCount} saved`
          : `${RECENT_2026_TOTAL_COUNT} curated 2026 Q&As`,
      icon: Globe,
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
    {
      id: 'misc-info',
      title: 'Miscellaneous Info',
      detail: `${MISC_CATEGORIES.length} sections · ${MISC_INFO_TOPICS.length} topics`,
      icon: Sparkles,
      iconColor: 'text-violet-600 dark:text-violet-400',
    },
    {
      id: 'notes',
      title: 'Notes & Mistakes',
      detail: `${stats.bookmarkedCount} saved · ${stats.mistakeCount} missed`,
      icon: FileText,
      iconColor: 'text-rose-600 dark:text-rose-400',
    },
    {
      id: 'study-log',
      title: 'Focus & Study Log',
      detail: `${stats.todayMinutes}m today · ${stats.activeWeekDays}/7d`,
      icon: Clock,
      iconColor: 'text-sky-600 dark:text-sky-400',
    },
  ];

  const chipToneStyles: Record<
    'emerald' | 'teal' | 'amber' | 'sky' | 'violet' | 'rose',
    { box: string; icon: string }
  > = {
    emerald: {
      box: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] group-hover:border-[var(--accent-border)]',
      icon: 'text-[var(--accent-ink)]',
    },
    teal: {
      box: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] group-hover:border-[var(--accent-border)]',
      icon: 'text-teal-700 dark:text-teal-400',
    },
    amber: {
      box: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] group-hover:border-[var(--accent-border)]',
      icon: 'text-amber-700 dark:text-amber-400',
    },
    sky: {
      box: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] group-hover:border-[var(--accent-border)]',
      icon: 'text-sky-700 dark:text-sky-400',
    },
    violet: {
      box: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] group-hover:border-[var(--accent-border)]',
      icon: 'text-violet-700 dark:text-violet-400',
    },
    rose: {
      box: 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] group-hover:border-[var(--accent-border)]',
      icon: 'text-rose-700 dark:text-rose-400',
    },
  };

  const mobileWorkspaceShortcuts: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    tone: 'emerald' | 'teal' | 'amber' | 'sky' | 'violet' | 'rose';
    onClick: () => void;
  }> = [
    {
      id: 'bcs-bank',
      label: 'BCS Bank',
      icon: Database,
      tone: 'sky',
      onClick: () => onNavigate('question-bank'),
    },
    {
      id: 'psc-bank',
      label: 'PSC Bank',
      icon: Briefcase,
      tone: 'teal',
      onClick: () => onNavigate('psc-question-bank'),
    },
    {
      id: 'other-bank',
      label: 'Other Exams',
      icon: Landmark,
      tone: 'violet',
      onClick: () => onNavigate('other-question-bank'),
    },
    {
      id: 'live-mcq',
      label: 'Live MCQ',
      icon: Layers,
      tone: 'rose',
      onClick: () => onNavigate('live-mcq-bank'),
    },
    {
      id: 'topics',
      label: 'Topics',
      icon: BookMarked,
      tone: 'emerald',
      onClick: () => onNavigate('topic-bank'),
    },
    {
      id: 'practice',
      label: 'Practice',
      icon: BookOpen,
      tone: 'violet',
      onClick: () => onNavigate('practice'),
    },
    {
      id: 'mock-test',
      label: 'Mock Test',
      icon: Timer,
      tone: 'amber',
      onClick: () => onNavigate('model-test'),
    },
    {
      id: 'mistakes',
      label: 'Mistakes',
      icon: AlertCircle,
      tone: 'rose',
      onClick: () => onNavigate('practice', 'all', 'mistakes'),
    },
    {
      id: 'job-prep',
      label: 'Job Prep',
      icon: Target,
      tone: 'amber',
      onClick: () => onNavigate('job-prep'),
    },
    {
      id: 'syllabus',
      label: 'Syllabus',
      icon: CheckSquare,
      tone: 'teal',
      onClick: () => onNavigate('syllabus'),
    },
    {
      id: 'blogs',
      label: 'Blogs',
      icon: Newspaper,
      tone: 'teal',
      onClick: () => onNavigate('subject-blogs'),
    },
    {
      id: 'recent',
      label: 'Recent GK',
      icon: Globe,
      tone: 'amber',
      onClick: () => onNavigate('recent'),
    },
    {
      id: 'misc-info',
      label: 'Misc Info',
      icon: Sparkles,
      tone: 'violet',
      onClick: () => onNavigate('misc-info'),
    },
    {
      id: 'notes',
      label: 'Notes',
      icon: FileText,
      tone: 'rose',
      onClick: () => onNavigate('notes'),
    },
    {
      id: 'study-log',
      label: 'Study Log',
      icon: Clock,
      tone: 'emerald',
      onClick: () => onNavigate('study-log'),
    },
    {
      id: 'saved',
      label: 'Saved',
      icon: Bookmark,
      tone: 'sky',
      onClick: () => onNavigate('question-bank', 'all', 'bookmarked'),
    },
  ];

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* ROW 1: Full-Width Command Hero with Quick Actions */}
      <SurfaceCard
        as="section"
        hue="emerald"
        className="no-print border rounded-2xl px-4 sm:px-6 py-4 sm:py-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ink-secondary)]">
              <span className="font-semibold text-[var(--accent-ink)]">
                {profile?.targetBcs ?? '47th BCS'}
              </span>
              {stats.daysRemaining !== null && (
                <>
                  <span aria-hidden="true" className="text-[var(--border-strong)]">
                    ·
                  </span>
                  <span className="font-mono-tabular font-semibold text-[var(--warning-ink)]">
                    {stats.daysRemaining >= 0
                      ? `${stats.daysRemaining}d left`
                      : 'Target date passed'}
                  </span>
                </>
              )}
              <span aria-hidden="true" className="text-[var(--border-strong)]">
                ·
              </span>
              <span className="font-mono-tabular text-[var(--ink-muted)]">
                Today {stats.todayMinutes}m / {dailyGoal}m ({dailyProgressPct}%)
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-[22px] font-bold text-[var(--ink-primary)] tracking-tight text-balance">
              {greeting}, {profile?.displayName ?? 'Aspirant'}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
            {dueReviewPool.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  if (onLaunchPracticeSet) {
                    onLaunchPracticeSet(
                      dueReviewPool.slice(0, 30),
                      `Spaced Review Due (${Math.min(30, dueReviewPool.length)} Qs)`
                    );
                  } else {
                    onNavigate('practice', 'all', 'due');
                  }
                }}
                className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-xs"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Review Due ({dueReviewPool.length})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('practice', stats.prioritySubject.id, 'all')}
                className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-xs"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Practice {stats.prioritySubject.shortCode}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('model-test')}
              className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>200-Mark Mock</span>
            </button>
          </div>
        </div>
      </SurfaceCard>

      {/* MOBILE ICONIC WORKSPACE: Compact Quick-Access Module Launcher */}
      <SurfaceCard
        as="section"
        hue="neutral"
        aria-label="Mobile workspace modules"
        className="no-print lg:hidden rounded-2xl border p-3.5 sm:p-4 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-display text-sm font-bold text-[var(--ink-primary)]">
            Quick Modules
          </h3>
          {mobileWorkspaceShortcuts.length > 8 && (
            <button
              type="button"
              onClick={() => setShowAllMobileModules((prev) => !prev)}
              aria-expanded={showAllMobileModules}
              className="text-xs font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
            >
              {showAllMobileModules ? 'Show less' : `All ${mobileWorkspaceShortcuts.length}`}
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-x-1.5 gap-y-2 sm:gap-2">
          {(showAllMobileModules
            ? mobileWorkspaceShortcuts
            : mobileWorkspaceShortcuts.slice(0, 8)
          ).map((shortcut) => {
            const Icon = shortcut.icon;
            const toneStyle = chipToneStyles[shortcut.tone];
            return (
              <button
                key={shortcut.id}
                type="button"
                onClick={shortcut.onClick}
                className="group min-h-[64px] w-full flex flex-col items-center justify-start gap-1.5 py-1.5 px-1 rounded-xl hover:bg-[var(--bg-surface-soft)] active:scale-[0.96] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <span
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${toneStyle.box}`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] ${toneStyle.icon}`}
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </span>
                <span className="text-[11px] leading-tight font-medium tracking-tight text-[var(--ink-primary)] whitespace-nowrap truncate max-w-full">
                  {shortcut.label}
                </span>
              </button>
            );
          })}
        </div>
      </SurfaceCard>

      {/* ROW 2: 2x2 Mobile / 4-Column Desktop Primary KPI Cards */}
      <section
        aria-label="Primary Preparation KPIs"
        className="no-print grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3.5"
      >
        <SurfaceCard
          hue="emerald"
          className="rounded-2xl border p-3.5 sm:p-5 flex flex-col justify-between gap-2 sm:gap-2.5"
        >
          <div className="flex items-start justify-between gap-1.5 sm:gap-2">
            <span className="text-[11.5px] sm:text-xs font-semibold text-[var(--ink-secondary)] leading-snug">
              Projected 200-Mark Readiness
            </span>
            <span className="w-8 h-8 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[var(--accent-ink)] leading-none">
            {stats.projectedScore200}
            <span className="text-xs font-semibold text-[var(--ink-muted)] ml-1">
              / 200
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="relative h-1.5 w-full rounded-full bg-[var(--bg-surface)]/85 overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                style={{ width: `${Math.min(100, Math.round((stats.projectedScore200 / 200) * 100))}%` }}
              />
              <span
                title="120-mark preliminary pass benchmark"
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-[60%] w-px bg-[var(--border-strong)]"
              />
            </div>
            <div className="text-[11px] sm:text-xs font-mono-tabular text-[var(--ink-muted)] truncate">
              {stats.projectedScore200 >= 120
                ? `120+ pass zone · ${stats.syllabusPct}% syllabus`
                : `${Number((120 - stats.projectedScore200).toFixed(1))} pts to 120 · ${stats.syllabusPct}% syllabus`}
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard
          hue="sky"
          className="rounded-2xl border p-3.5 sm:p-5 flex flex-col justify-between gap-2 sm:gap-2.5"
        >
          <div className="flex items-start justify-between gap-1.5 sm:gap-2">
            <span className="text-[11.5px] sm:text-xs font-semibold text-[var(--ink-secondary)] leading-snug">
              MCQ Practice Accuracy
            </span>
            <span className="w-8 h-8 rounded-xl border border-[var(--info-border)]/45 bg-[var(--info-bg)] text-[var(--info-ink)] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[var(--info-ink)] leading-none">
            {stats.accuracyPct}%
          </div>
          <div className="space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface)]/85 overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--info-border)] transition-all duration-300"
                style={{ width: `${Math.min(100, stats.accuracyPct)}%` }}
              />
            </div>
            <div className="text-[11px] sm:text-xs font-mono-tabular text-[var(--ink-muted)] truncate">
              {stats.totalAttempts.toLocaleString()} answered
              {stats.avgMockPct !== null
                ? ` · ${stats.avgMockPct}% mock avg`
                : ` · ${modelTests.length} mocks taken`}
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard
          hue="amber"
          className="rounded-2xl border p-3.5 sm:p-5 flex flex-col justify-between gap-2 sm:gap-2.5"
        >
          <div className="flex items-start justify-between gap-1.5 sm:gap-2">
            <span className="text-[11.5px] sm:text-xs font-semibold text-[var(--ink-secondary)] leading-snug">
              Spaced &amp; Gap Queue
            </span>
            <span className="w-8 h-8 rounded-xl border border-[var(--warning-border)]/45 bg-[var(--warning-bg)] text-[var(--warning-ink)] flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[var(--warning-ink)] leading-none">
            {dueReviewPool.length > 0 ? dueReviewPool.length : stats.mistakeCount}
          </div>
          <div className="text-[11px] sm:text-xs font-mono-tabular text-[var(--ink-muted)] truncate">
            {dueReviewPool.length > 0
              ? `${dueReviewPool.length} due · ${stats.mistakeCount} missed`
              : `${stats.lowConfidenceCount} weak · ${stats.prioritySubject.shortCode}`}
          </div>
        </SurfaceCard>

        <SurfaceCard
          hue="violet"
          className="rounded-2xl border p-3.5 sm:p-5 flex flex-col justify-between gap-2 sm:gap-2.5"
        >
          <div className="flex items-start justify-between gap-1.5 sm:gap-2">
            <span className="text-[11.5px] sm:text-xs font-semibold text-[var(--ink-secondary)] leading-snug">
              Question Library
            </span>
            <span className="w-8 h-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-violet-700 dark:text-violet-300 flex items-center justify-center shrink-0">
              <Database className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-violet-700 dark:text-violet-300 leading-none">
            {(allQuestions.length + TOPIC_TOTAL_COUNT).toLocaleString()}
          </div>
          <div className="text-[11px] sm:text-xs font-mono-tabular text-[var(--ink-muted)] truncate">
            {allQuestions.length.toLocaleString()} archive · {TOPIC_TOTAL_COUNT.toLocaleString()} topical
          </div>
        </SurfaceCard>
      </section>

      {/* ROW 3: Quiet Secondary Daily Pace & Momentum Strip */}
      <section
        aria-label="Daily Pace & Progress Strip"
        className="no-print rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/70 shadow-[var(--shadow-card)] grid grid-cols-2 xl:grid-cols-4 overflow-hidden"
      >
        <div className="p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 border-b border-r xl:border-b-0 border-[var(--border-hairline)]">
          <div className="flex items-center justify-between gap-2 text-[11.5px] sm:text-xs font-medium text-[var(--ink-secondary)]">
            <span className="truncate">Today&apos;s Study Focus</span>
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
          </div>
          <div className="text-sm sm:text-lg font-bold tracking-tight font-mono-tabular text-[var(--ink-primary)]">
            {stats.todayMinutes}m{' '}
            <span className="text-[11px] sm:text-xs font-medium text-[var(--ink-muted)]">
              / {dailyGoal}m ({dailyProgressPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-soft)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${dailyProgressPct}%` }}
            />
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between gap-2 border-b xl:border-b-0 xl:border-r border-[var(--border-hairline)]">
          <div className="flex items-center justify-between gap-1.5 text-[11.5px] sm:text-xs font-medium text-[var(--ink-secondary)]">
            <span className="truncate">Syllabus Units</span>
            <button
              type="button"
              onClick={() => onNavigate('syllabus')}
              className="group/link inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer shrink-0"
            >
              <span>Tracker</span>
              <ArrowRight className="w-3 h-3 transition-transform group-hover/link:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>
          <div className="text-sm sm:text-lg font-bold tracking-tight font-mono-tabular text-[var(--ink-primary)]">
            <span className="text-[var(--warning-ink)]">{stats.masteredTopics}</span>{' '}
            <span className="text-[11px] sm:text-xs font-medium text-[var(--ink-muted)]">
              / {stats.totalTopics} units
            </span>
          </div>
          <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] truncate">
            {stats.syllabusPct}% completed · {stats.lowConfidenceCount} weak
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between gap-2 border-r border-[var(--border-hairline)]">
          <div className="flex items-center justify-between gap-1.5 text-[11.5px] sm:text-xs font-medium text-[var(--ink-secondary)]">
            <span className="truncate">Best Mock Score</span>
            <button
              type="button"
              onClick={() => onNavigate('model-test')}
              className="group/link inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer shrink-0"
            >
              <span>Mocks</span>
              <ArrowRight className="w-3 h-3 transition-transform group-hover/link:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>
          <div className="text-sm sm:text-lg font-bold tracking-tight font-mono-tabular text-[var(--ink-primary)]">
            {stats.bestScore !== null ? stats.bestScore : '—'}{' '}
            <span className="text-[11px] sm:text-xs font-medium text-[var(--ink-muted)]">/ 200</span>
          </div>
          <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] truncate">
            {modelTests.length > 0
              ? `${modelTests.length} mocks · ${stats.avgMockPct ?? 0}% avg`
              : 'No 200-mark mocks yet'}
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-2 text-[11.5px] sm:text-xs font-medium text-[var(--ink-secondary)]">
            <span className="truncate">7-Day Momentum</span>
            <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent-ink)] shrink-0">
              {stats.activeWeekDays}/7d
            </span>
          </div>
          <div
            className="h-9 flex items-end gap-1.5 pt-1"
            role="img"
            aria-label={`7-day study momentum: ${weeklyMomentum.totalMinutes} minutes across ${stats.activeWeekDays} active days`}
          >
            {weeklyMomentum.days.map((day) => {
              const barPct =
                weeklyMomentum.maxMinutes > 0 && day.minutes > 0
                  ? Math.max(22, Math.round((day.minutes / weeklyMomentum.maxMinutes) * 100))
                  : day.mockCount > 0
                    ? 30
                    : 12;
              return (
                <div
                  key={day.dateKey}
                  title={`${day.label} (${day.dateKey}): ${day.minutes}m · ${day.mockCount} mock(s)`}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-0.5"
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-[3px] transition-all ${
                        day.minutes > 0 || day.mockCount > 0
                          ? day.isToday
                            ? 'bg-[var(--accent-primary)]'
                            : 'bg-[var(--accent-primary)]/55'
                          : 'bg-[var(--border-hairline)]'
                      }`}
                      style={{ height: `${barPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-mono-tabular leading-none ${
                      day.isToday
                        ? 'font-bold text-[var(--accent-ink)]'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {day.label.slice(0, 1)}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] truncate">
            {weeklyMomentum.totalMinutes}m logged · {stats.bookmarkedCount} saved
          </div>
        </div>
      </section>

      {/* ROW 4: 2-Column Split (Checklist | Subject Readiness) */}
      <section className="no-print grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <SurfaceCard
          hue="neutral"
          className="lg:col-span-6 rounded-2xl border p-5 flex flex-col gap-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm sm:text-base font-bold text-[var(--ink-primary)]">
              Daily Study Checklist
            </h3>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono-tabular text-xs font-medium text-[var(--ink-muted)]">
                {pendingTasksCount} active
              </span>
              {tasks.length > 0 && (
                <div
                  role="tablist"
                  aria-label="Filter study tasks"
                  className="inline-flex items-center p-0.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={taskFilter === 'pending'}
                    onClick={() => setTaskFilter('pending')}
                    className={`min-h-[28px] px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      taskFilter === 'pending'
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={taskFilter === 'all'}
                    onClick={() => setTaskFilter('all')}
                    className={`min-h-[28px] px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      taskFilter === 'all'
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    All
                  </button>
                </div>
              )}
              <button
                type="button"
                aria-expanded={showTaskComposer}
                onClick={() => setShowTaskComposer((prev) => !prev)}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[11px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                <span>{showTaskComposer ? 'Close' : 'Add'}</span>
              </button>
            </div>
          </div>

          {showTaskComposer && (
            <form onSubmit={handleAddTask} className="space-y-2">
              <input
                type="text"
                aria-label="New study task title"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="e.g. Revise Articles 26–47 of Constitution"
                className="w-full h-9 px-3 py-1.5 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/45"
              />
              <div className="flex items-center gap-2 min-w-0">
                <select
                  aria-label="Study task subject"
                  value={newTaskSubject}
                  onChange={(e) => setNewTaskSubject(e.target.value as SubjectId)}
                  className="flex-1 min-w-0 max-w-full h-9 px-2.5 py-1.5 text-xs border border-[var(--border-strong)] rounded-xl bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/45"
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
                  className="inline-flex items-center gap-1 h-9 px-3.5 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Save</span>
                </button>
              </div>
              {taskError && (
                <p
                  role="alert"
                  className="text-xs rounded-lg border border-[var(--danger-border)]/50 bg-[var(--danger-bg)] text-[var(--danger-ink)] px-2.5 py-1.5 font-medium"
                >
                  {taskError}
                </p>
              )}
            </form>
          )}

          <div
            className={`flex-1 border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] max-h-[300px] overflow-y-auto scrollbar-subtle ${
              tasks.length === 0 || visibleTasks.length === 0 ? 'flex flex-col justify-center' : ''
            }`}
          >
            {tasks.length === 0 ? (
              <div className="p-6 sm:p-8 text-center space-y-3">
                <p className="text-xs text-[var(--ink-muted)]">
                  No active study tasks are currently scheduled.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTaskComposer(true)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Task</span>
                  </button>
                  <button
                    type="button"
                    disabled={planSyncBusy}
                    onClick={() => void handlePopulatePlanTasks()}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{planSyncBusy ? 'Loading...' : 'Load Daily Mix'}</span>
                  </button>
                </div>
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-xs font-medium text-[var(--accent-ink)]">
                  All scheduled study tasks are completed.
                </p>
                <button
                  type="button"
                  onClick={() => setTaskFilter('all')}
                  className="text-xs font-semibold text-[var(--ink-secondary)] hover:underline cursor-pointer"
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
                    className="px-1.5 -mx-1.5 py-2 flex items-center justify-between gap-2 hover:bg-[var(--bg-surface)]/70 rounded-lg transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => void handleToggleTask(task)}
                      className="min-h-[38px] py-1 flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                    >
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-[var(--accent-ink)] mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[var(--ink-muted)] mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm leading-snug ${
                            task.completed
                              ? 'line-through text-[var(--ink-muted)]'
                              : 'text-[var(--ink-primary)]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-[11px] font-mono-tabular text-[var(--ink-muted)] mt-0.5">
                          {subject?.shortCode ?? task.subjectId}
                          {task.dueDate ? ` · ${task.dueDate}` : ''}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label="Delete task"
                      onClick={() => void handleDeleteTask(task.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--danger-ink)] hover:bg-[var(--danger-bg)] transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </SurfaceCard>

        {/* Right Card: Subject Readiness Breakdown */}
        <SurfaceCard
          hue="neutral"
          className="lg:col-span-6 rounded-2xl border p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-sm sm:text-base font-bold text-[var(--ink-primary)]">
              Subject Readiness ({profile?.targetBcs ?? '47th BCS'})
            </h3>
            <span className="font-mono-tabular text-xs font-bold text-[var(--accent-ink)] shrink-0">
              {studiedSubjectsCount}/{BCS_SUBJECTS.length}
            </span>
          </div>

          <div className="divide-y divide-[var(--border-hairline)] flex-1 max-h-[300px] overflow-y-auto scrollbar-subtle pr-1">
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
                  : 'Practice';
              const statusTone =
                accNum !== null
                  ? accNum >= 75
                    ? 'text-[var(--success-ink)]'
                    : accNum >= 50
                      ? 'text-[var(--warning-ink)]'
                      : 'text-[var(--danger-ink)]'
                  : 'text-[var(--accent-ink)]';
              const barColor =
                accNum !== null
                  ? accNum >= 75
                    ? 'bg-[var(--success-solid)]'
                    : accNum >= 50
                      ? 'bg-[var(--warning-border)]'
                      : 'bg-[var(--danger-border)]'
                  : 'bg-[var(--accent-primary)]';
              const progressPct =
                accNum !== null
                  ? accNum
                  : subTopics.length > 0
                    ? Math.round((subDone / subTopics.length) * 100)
                    : 0;

              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onNavigate('practice', sub.id)}
                  className="w-full py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[var(--accent-soft)]/55 rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-sm font-medium text-[var(--ink-primary)] truncate">
                      {sub.nameBn}{' '}
                      <span className="font-mono-tabular text-xs text-[var(--ink-muted)]">
                        ({sub.shortCode})
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)] shrink-0">
                        {(subjectBankCounts[sub.id] ?? 0).toLocaleString()} Qs / {sub.marks}m ·{' '}
                        {subDone}/{subTopics.length}
                      </span>
                      <span className="flex-1 max-w-[90px] h-1 rounded-full bg-[var(--bg-surface-soft)] overflow-hidden hidden sm:block">
                        <span
                          className={`block h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${Math.max(progressPct, accNum !== null || subDone > 0 ? 6 : 0)}%` }}
                        />
                      </span>
                    </div>
                  </div>
                  <span className={`font-mono-tabular text-xs font-semibold shrink-0 ${statusTone}`}>
                    {statusLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </SurfaceCard>
      </section>

      {/* ROW 5: Bottom 50/50 Split */}
      <section className="no-print grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <SurfaceCard
          hue="neutral"
          className="lg:col-span-6 rounded-2xl border p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[var(--accent-ink)]">
                {profile?.targetBcs ?? '47th BCS'} · Guided Study Mix
              </div>
              <h3 className="font-display text-base font-bold text-[var(--ink-primary)] mt-1">
                Today&apos;s Guided Study Mix
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('job-prep')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-ink)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Job Prep Hub</span>
            </button>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {dueReviewPool.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (onLaunchPracticeSet) {
                    onLaunchPracticeSet(
                      dueReviewPool.slice(0, 30),
                      `Spaced Review Due (${Math.min(30, dueReviewPool.length)} Qs)`
                    );
                  } else {
                    onNavigate('practice', 'all', 'due');
                  }
                }}
                className="group/item w-full py-2.5 text-left hover:bg-[var(--accent-soft)]/55 rounded-lg px-2 -mx-2 transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[var(--ink-primary)] truncate">
                    Spaced Review Due ({dueReviewPool.length})
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                    Forgetting-curve prioritized recall queue
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-[var(--warning-ink)] shrink-0">
                  <span>{Math.min(30, dueReviewPool.length)} Qs</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/item:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            )}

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
              className="group/item w-full py-2.5 text-left hover:bg-[var(--accent-soft)]/55 rounded-lg px-2 -mx-2 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[var(--ink-primary)] truncate">
                  Priority Gap Sprint · {stats.prioritySubject.nameBn}
                </div>
                <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                  {stats.prioritySubject.marks} marks weight
                </div>
              </div>
              <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-[var(--accent-ink)] shrink-0">
                <span>{prioritySprintPool.length > 0 ? `${prioritySprintPool.length} Qs` : 'Start'}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/item:translate-x-0.5" aria-hidden="true" />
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
              className="group/item w-full py-2.5 text-left hover:bg-[var(--accent-soft)]/55 rounded-lg px-2 -mx-2 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[var(--ink-primary)] truncate">
                  {stats.mistakeCount > 0 ? 'Mistake Recovery Quiz' : 'Syllabus Tracker'}
                </div>
                <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                  {stats.mistakeCount > 0
                    ? `${stats.mistakeCount} missed MCQs in vault`
                    : `${stats.masteredTopics}/${stats.totalTopics} units mastered`}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-[var(--warning-ink)] shrink-0">
                <span>{mistakePool.length >= 5 ? 'Quiz' : 'Review'}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/item:translate-x-0.5" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('recent')}
              className="group/item w-full py-2.5 text-left hover:bg-[var(--accent-soft)]/55 rounded-lg px-2 -mx-2 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[var(--ink-primary)] truncate">
                  Recent Affairs Question Bank
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">
                  {RECENT_2026_TOTAL_COUNT} curated 2026 GK Q&amp;As + manual MCQ bank
                </div>
              </div>
              <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-[var(--accent-ink)] shrink-0">
                <span>Read</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/item:translate-x-0.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </SurfaceCard>

        {/* Right Neutral Card: 3 Spacious Soft Archive Tiles + Study Tools */}
        <SurfaceCard
          hue="neutral"
          className="lg:col-span-6 rounded-2xl border p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
              Exam Archives &amp; Study Queues
            </h3>
            <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
              {(allQuestions.length + TOPIC_TOTAL_COUNT).toLocaleString()} total MCQs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[archiveStreams[0], archiveStreams[2], archiveStreams[4]].map((stream) => {
              const Icon = stream.icon;
              return (
                <button
                  key={stream.id}
                  type="button"
                  onClick={() => onNavigate(stream.id)}
                  className={`group/tile rounded-xl border p-3.5 text-left transition-all hover:border-[var(--accent-border)] flex flex-col justify-between gap-2 cursor-pointer ${stream.tileClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold truncate ${stream.accentText}`}>
                      {stream.title}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${stream.iconWrap}`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${stream.accentText}`} aria-hidden="true" />
                    </span>
                  </div>
                  <div className="text-lg font-bold font-mono-tabular text-[var(--ink-primary)] truncate">
                    {stream.countLabel}
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px] text-[var(--ink-muted)]">
                    <span className="truncate">{stream.subtitle}</span>
                    <ArrowRight className="w-3 h-3 shrink-0 transition-transform group-hover/tile:translate-x-0.5" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)] text-xs">
            {[archiveStreams[1], archiveStreams[3], ...studyWorkspaceTools].map((item) => {
              const Icon = item.icon;
              const colorClass = 'accentText' in item ? item.accentText : item.iconColor;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] font-medium transition-colors cursor-pointer"
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${colorClass}`} aria-hidden="true" />
                  <span>{item.title}</span>
                </button>
              );
            })}
          </div>
        </SurfaceCard>
      </section>
    </div>
  );
}
