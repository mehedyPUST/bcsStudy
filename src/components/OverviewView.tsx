'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookMarked,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckSquare,
  CircleX,
  Folders,
  Globe,
  GraduationCap,
  Library,
  ListChecks,
  ListPlus,
  Newspaper,
  NotebookPen,
  Plus,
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
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = [
    {
      id: 'question-bank',
      title: 'BCS 10th–51st',
      subtitle: 'Preliminary archives',
      countLabel: bcsBankCount > 0 ? bcsBankCount.toLocaleString() : '—',
      icon: Library,
    },
    {
      id: 'psc-question-bank',
      title: 'PSC Non-Cadre',
      subtitle: 'ATEO, Teacher, SAE',
      countLabel: pscBankCount > 0 ? pscBankCount.toLocaleString() : '—',
      icon: Briefcase,
    },
    {
      id: 'other-question-bank',
      title: 'Other Exams',
      subtitle: 'Bank, Bar, NTRCA',
      countLabel: otherBankCount > 0 ? otherBankCount.toLocaleString() : '—',
      icon: GraduationCap,
    },
    {
      id: 'live-mcq-bank',
      title: 'Live MCQ',
      subtitle: 'Topical & weekly sets',
      countLabel: liveMcqBankCount > 0 ? liveMcqBankCount.toLocaleString() : '—',
      icon: ListChecks,
    },
    {
      id: 'topic-bank',
      title: 'Topic Chapters',
      subtitle: '12 structured modules',
      countLabel: TOPIC_TOTAL_COUNT.toLocaleString(),
      icon: BookMarked,
    },
  ];

  const studyWorkspaceTools: Array<{
    id: AppView;
    title: string;
    detail: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = [
    {
      id: 'subject-blogs',
      title: 'Subject Blogs',
      detail: `${BLOG_TOTAL_COUNT.toLocaleString()} notes`,
      icon: Newspaper,
    },
    {
      id: 'recent',
      title: 'Recent Affairs',
      detail:
        recentBankCount > 0
          ? `${RECENT_2026_TOTAL_COUNT + recentBankCount} Q&As`
          : `${RECENT_2026_TOTAL_COUNT} Q&As`,
      icon: Globe,
    },
    {
      id: 'misc-info',
      title: 'Misc Info',
      detail: `${MISC_CATEGORIES.length} sections`,
      icon: Folders,
    },
    {
      id: 'notes',
      title: 'Notes & Mistakes',
      detail: `${stats.bookmarkedCount} saved`,
      icon: NotebookPen,
    },
    {
      id: 'study-log',
      title: 'Study Log',
      detail: `${stats.todayMinutes}m today`,
      icon: CalendarClock,
    },
  ];

  const mobileWorkspaceShortcuts: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    onClick: () => void;
  }> = [
    { id: 'practice', label: 'Practice', icon: BookOpen, onClick: () => onNavigate('practice') },
    { id: 'mock-test', label: 'Mock Test', icon: Timer, onClick: () => onNavigate('model-test') },
    { id: 'mistakes', label: 'Mistakes', icon: CircleX, onClick: () => onNavigate('practice', 'all', 'mistakes') },
    { id: 'syllabus', label: 'Syllabus', icon: CheckSquare, onClick: () => onNavigate('syllabus') },
    { id: 'bcs-bank', label: 'BCS Archive', icon: Library, onClick: () => onNavigate('question-bank') },
    { id: 'psc-bank', label: 'PSC Non-Cadre', icon: Briefcase, onClick: () => onNavigate('psc-question-bank') },
    { id: 'other-bank', label: 'Other Exams', icon: GraduationCap, onClick: () => onNavigate('other-question-bank') },
    { id: 'live-mcq', label: 'Live MCQ', icon: ListChecks, onClick: () => onNavigate('live-mcq-bank') },
    { id: 'topics', label: 'Topics', icon: BookMarked, onClick: () => onNavigate('topic-bank') },
    { id: 'job-prep', label: 'Job Prep', icon: Target, onClick: () => onNavigate('job-prep') },
    { id: 'blogs', label: 'Blogs', icon: Newspaper, onClick: () => onNavigate('subject-blogs') },
    { id: 'recent', label: 'Recent GK', icon: Globe, onClick: () => onNavigate('recent') },
    { id: 'misc-info', label: 'Misc Info', icon: Folders, onClick: () => onNavigate('misc-info') },
    { id: 'notes', label: 'Notes', icon: NotebookPen, onClick: () => onNavigate('notes') },
    { id: 'study-log', label: 'Study Log', icon: CalendarClock, onClick: () => onNavigate('study-log') },
    { id: 'saved', label: 'Saved', icon: Bookmark, onClick: () => onNavigate('question-bank', 'all', 'bookmarked') },
  ];

  return (
    <div className="space-y-4">
      {/* ROW 1: Clean Command Header */}
      <SurfaceCard
        as="section"
        hue="neutral"
        className="no-print border rounded-2xl px-4 sm:px-6 py-4 sm:py-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ink-muted)]">
              <span className="font-semibold text-[var(--accent-ink)]">
                {profile?.targetBcs ?? '47th BCS'}
              </span>
              {stats.daysRemaining !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular font-medium text-[var(--ink-secondary)]">
                    {stats.daysRemaining >= 0
                      ? `${stats.daysRemaining} days left`
                      : 'Target date passed'}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {(allQuestions.length + TOPIC_TOTAL_COUNT).toLocaleString()} MCQs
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
                className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Review Due ({dueReviewPool.length})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('practice', stats.prioritySubject.id, 'all')}
                className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Practice {stats.prioritySubject.shortCode}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('model-test')}
              className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5 text-[var(--ink-secondary)] shrink-0" aria-hidden="true" />
              <span>200-Mark Mock</span>
            </button>
          </div>
        </div>
      </SurfaceCard>

      {/* MOBILE QUICK MODULES: Calm, Neutral Shortcut Grid */}
      <SurfaceCard
        as="section"
        hue="neutral"
        aria-label="Mobile workspace modules"
        className="no-print lg:hidden rounded-2xl border p-3.5 sm:p-4 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-display text-sm font-bold text-[var(--ink-primary)]">
            Shortcuts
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
            return (
              <button
                key={shortcut.id}
                type="button"
                onClick={shortcut.onClick}
                className="group min-h-[62px] w-full flex flex-col items-center justify-start gap-1.5 py-1.5 px-1 rounded-xl hover:bg-[var(--bg-surface-soft)] active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <span className="w-10 h-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] group-hover:border-[var(--accent-border)] flex items-center justify-center transition-colors shrink-0">
                  <Icon
                    className="w-[18px] h-[18px] text-[var(--ink-secondary)] group-hover:text-[var(--accent-ink)] transition-colors"
                    strokeWidth={1.85}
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

      {/* ROW 2: Single Unified 4-Column KPI Strip (No Duplicates) */}
      <section
        aria-label="Preparation summary"
        className="no-print rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] grid grid-cols-2 xl:grid-cols-4 overflow-hidden"
      >
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2.5 border-b border-r xl:border-b-0 border-[var(--border-hairline)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--ink-muted)] truncate">
              Projected Score
            </span>
            <button
              type="button"
              onClick={() => onNavigate('syllabus')}
              className="text-[11px] font-semibold text-[var(--accent-ink)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Syllabus
            </button>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[var(--ink-primary)] leading-none">
            {stats.projectedScore200}
            <span className="text-xs font-medium text-[var(--ink-muted)] ml-1">/ 200</span>
          </div>
          <div className="space-y-1.5">
            <div className="relative h-1.5 w-full rounded-full bg-[var(--bg-surface-soft)] overflow-hidden">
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
            <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] truncate">
              {stats.masteredTopics}/{stats.totalTopics} units ({stats.syllabusPct}%)
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2.5 border-b xl:border-b-0 xl:border-r border-[var(--border-hairline)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--ink-muted)] truncate">
              Accuracy
            </span>
            <button
              type="button"
              onClick={() => onNavigate('model-test')}
              className="text-[11px] font-semibold text-[var(--accent-ink)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mocks
            </button>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[var(--ink-primary)] leading-none">
            {stats.accuracyPct}%
          </div>
          <div className="space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-soft)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                style={{ width: `${Math.min(100, stats.accuracyPct)}%` }}
              />
            </div>
            <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] truncate">
              {stats.totalAttempts.toLocaleString()} answered
              {stats.bestScore !== null ? ` · Best ${stats.bestScore}` : ''}
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2.5 border-r border-[var(--border-hairline)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--ink-muted)] truncate">
              Review Queue
            </span>
            <button
              type="button"
              onClick={() => onNavigate('practice', 'all', dueReviewPool.length > 0 ? 'due' : 'mistakes')}
              className="text-[11px] font-semibold text-[var(--accent-ink)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Drill
            </button>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[var(--ink-primary)] leading-none">
            {dueReviewPool.length > 0 ? dueReviewPool.length : stats.mistakeCount}
          </div>
          <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] truncate">
            {dueReviewPool.length > 0
              ? `${dueReviewPool.length} due · ${stats.mistakeCount} missed`
              : `${stats.bookmarkedCount} saved · Focus ${stats.prioritySubject.shortCode}`}
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--ink-muted)] truncate">
              Today &amp; 7d Pace
            </span>
            <span className="font-mono-tabular text-[11px] font-semibold text-[var(--ink-secondary)] shrink-0">
              {stats.activeWeekDays}/7d
            </span>
          </div>
          <div className="flex items-end justify-between gap-3">
            <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[var(--ink-primary)] leading-none shrink-0">
              {stats.todayMinutes}
              <span className="text-xs font-medium text-[var(--ink-muted)] ml-0.5">m</span>
            </div>
            <div
              className="h-7 flex-1 max-w-[104px] flex items-end gap-1"
              role="img"
              aria-label={`7-day study momentum: ${weeklyMomentum.totalMinutes} minutes across ${stats.activeWeekDays} active days`}
            >
              {weeklyMomentum.days.map((day) => {
                const barPct =
                  weeklyMomentum.maxMinutes > 0 && day.minutes > 0
                    ? Math.max(24, Math.round((day.minutes / weeklyMomentum.maxMinutes) * 100))
                    : day.mockCount > 0
                      ? 32
                      : 14;
                return (
                  <div
                    key={day.dateKey}
                    title={`${day.label} (${day.dateKey}): ${day.minutes}m · ${day.mockCount} mock(s)`}
                    className={`flex-1 rounded-[2px] transition-all ${
                      day.minutes > 0 || day.mockCount > 0
                        ? day.isToday
                          ? 'bg-[var(--accent-primary)]'
                          : 'bg-[var(--accent-primary)]/45'
                        : 'bg-[var(--border-hairline)]'
                    }`}
                    style={{ height: `${barPct}%` }}
                  />
                );
              })}
            </div>
          </div>
          <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] truncate">
            Goal {dailyGoal}m ({dailyProgressPct}%) · {weeklyMomentum.totalMinutes}m this week
          </div>
        </div>
      </section>

      {/* ROW 3: 2-Column Split (Daily Checklist | Subject Readiness) */}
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
                    <ListPlus className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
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
                  Recent Affairs Archive
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">
                  {RECENT_2026_TOTAL_COUNT} curated 2026 GK Q&amp;As + saved MCQs
                </div>
              </div>
              <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-[var(--accent-ink)] shrink-0">
                <span>Read</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/item:translate-x-0.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </SurfaceCard>

        {/* Right Neutral Card: Structured Question Archives + Study Library Links */}
        <SurfaceCard
          hue="neutral"
          className="lg:col-span-6 rounded-2xl border p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
              Question Archives
            </h3>
            <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
              {(allQuestions.length + TOPIC_TOTAL_COUNT).toLocaleString()} MCQs
            </span>
          </div>

          <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
            {archiveStreams.map((stream) => {
              const Icon = stream.icon;
              return (
                <button
                  key={stream.id}
                  type="button"
                  onClick={() => onNavigate(stream.id)}
                  className="group/row w-full py-2.5 px-2 -mx-2 rounded-lg hover:bg-[var(--bg-surface-soft)] transition-colors flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      strokeWidth={1.75}
                      className="w-4 h-4 text-[var(--ink-muted)] group-hover/row:text-[var(--accent-ink)] shrink-0 transition-colors"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-[var(--ink-primary)] truncate">
                        {stream.title}
                      </span>
                      <span className="block text-[11px] text-[var(--ink-muted)] truncate">
                        {stream.subtitle}
                      </span>
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-[var(--ink-secondary)] shrink-0">
                    <span>{stream.countLabel}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[var(--ink-muted)] transition-transform group-hover/row:translate-x-0.5 group-hover/row:text-[var(--accent-ink)]"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2.5 border-t border-[var(--border-hairline)] grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
            {studyWorkspaceTools.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium transition-colors cursor-pointer min-w-0"
                >
                  <Icon className="w-3.5 h-3.5 shrink-0 text-[var(--ink-muted)]" strokeWidth={1.75} aria-hidden="true" />
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })}
          </div>
        </SurfaceCard>
      </section>
    </div>
  );
}
