'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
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
  const [showTaskComposer, setShowTaskComposer] = useState(false);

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

    const updatedAnswerCount = allQuestions.filter(
      (q) => !isRecentAffairsQuestion(q) && Boolean(q.updatedNote)
    ).length;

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
      if (isRecentAffairsQuestion(q)) return;
      counts[q.subjectId] = (counts[q.subjectId] ?? 0) + 1;
    });
    return counts;
  }, [allQuestions]);

  const bcsBankCount = useMemo(
    () => allQuestions.filter(isBcsQuestion).length,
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
  const recentBankCount = useMemo(
    () => allQuestions.filter(isRecentAffairsQuestion).length,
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
        'bcs-card-sky border-[#C6D2D8] hover:border-[#A8BCC6] dark:border-[#2A414E] dark:hover:border-[#74AFCB]/50',
      icon: Database,
      accentText: 'text-[#2D5A73] dark:text-[#74AFCB]',
      iconWrap: 'bg-[#DAE5EB] border-[#C1D2DC] dark:bg-[#192F3B] dark:border-[#2A4A5B]',
    },
    {
      id: 'psc-question-bank',
      title: 'PSC Non-Cadre',
      subtitle: 'ATEO, Teacher, SAE',
      countLabel: pscBankCount > 0 ? `${pscBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass:
        'bcs-card-teal border-[#C4D3CF] hover:border-[#A6BEB8] dark:border-[#2A3E48] dark:hover:border-[#67B8AE]/50',
      icon: Briefcase,
      accentText: 'text-[#2A625B] dark:text-[#67B8AE]',
      iconWrap: 'bg-[#D8E7E3] border-[#BCD3CD] dark:bg-[#193032] dark:border-[#294D4D]',
    },
    {
      id: 'other-question-bank',
      title: 'Other Exams',
      subtitle: 'Bank, Bar, NTRCA',
      countLabel: otherBankCount > 0 ? `${otherBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass:
        'bcs-card-violet border-[#CFCAD8] hover:border-[#B6AEC6] dark:border-[#323B4B] dark:hover:border-[#AA94C8]/50',
      icon: Landmark,
      accentText: 'text-[#574578] dark:text-[#AA94C8]',
      iconWrap: 'bg-[#E3DFEC] border-[#C9C2D8] dark:bg-[#242336] dark:border-[#3D3959]',
    },
    {
      id: 'live-mcq-bank',
      title: 'Live MCQ',
      subtitle: 'Topical & weekly sets',
      countLabel: liveMcqBankCount > 0 ? `${liveMcqBankCount.toLocaleString()} MCQs` : 'Open bank',
      tileClass:
        'bcs-card-amber border-[#D7D0BE] hover:border-[#C0B49A] dark:border-[#383B33] dark:hover:border-[#D6AA5E]/50',
      icon: Layers,
      accentText: 'text-[#7F5620] dark:text-[#D6AA5E]',
      iconWrap: 'bg-[#EAE3D1] border-[#D3C7AC] dark:bg-[#2F2A1D] dark:border-[#4D422A]',
    },
    {
      id: 'topic-bank',
      title: 'Topic Chapters',
      subtitle: '12 structured modules',
      countLabel: `${TOPIC_TOTAL_COUNT.toLocaleString()} MCQs`,
      tileClass:
        'bcs-card-emerald border-[#C5D4C8] hover:border-[#A5BFAB] dark:border-[#294A41] dark:hover:border-[#68BC95]/55',
      icon: BookMarked,
      accentText: 'text-[#285E43] dark:text-[#68BC95]',
      iconWrap: 'bg-[#D8E7DC] border-[#BCD2C2] dark:bg-[#1B3731] dark:border-[#2D5B4E]',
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
      iconColor: 'text-[#2A625B] dark:text-[#67B8AE]',
    },
    {
      id: 'recent',
      title: 'Recent Affairs',
      detail: recentBankCount > 0 ? `Daily GK & ${recentBankCount} saved` : 'Daily current GK & quiz',
      icon: Globe,
      iconColor: 'text-[#7F5620] dark:text-[#D6AA5E]',
    },
    {
      id: 'misc-info',
      title: 'Miscellaneous Info',
      detail: `${MISC_CATEGORIES.length} sections · ${MISC_INFO_TOPICS.length} topics`,
      icon: Sparkles,
      iconColor: 'text-[#574578] dark:text-[#AA94C8]',
    },
    {
      id: 'notes',
      title: 'Notes & Mistakes',
      detail: `${stats.bookmarkedCount} saved · ${stats.mistakeCount} missed`,
      icon: FileText,
      iconColor: 'text-[#87434D] dark:text-[#D2838E]',
    },
    {
      id: 'study-log',
      title: 'Focus & Study Log',
      detail: `${stats.todayMinutes}m today · ${stats.activeWeekDays}/7d`,
      icon: Clock,
      iconColor: 'text-[#2D5A73] dark:text-[#74AFCB]',
    },
  ];

  const chipToneStyles: Record<
    'emerald' | 'teal' | 'amber' | 'sky' | 'violet' | 'rose',
    { box: string; icon: string }
  > = {
    emerald: {
      box: 'bg-[#DCE9DF]/95 border-[#B7CEBD] group-hover:bg-[#CFE1D3] group-hover:border-[#97B8A0] dark:bg-[#1B3731] dark:border-[#2D5B4E] dark:group-hover:bg-[#23483F] dark:group-hover:border-[#68BC95]/60',
      icon: 'text-[#285E43] dark:text-[#68BC95]',
    },
    teal: {
      box: 'bg-[#DCEAE7]/95 border-[#B6CECA] group-hover:bg-[#CEE2DE] group-hover:border-[#96B7B1] dark:bg-[#193032] dark:border-[#26524E] dark:group-hover:bg-[#224643] dark:group-hover:border-[#67B8AE]/60',
      icon: 'text-[#2A625B] dark:text-[#67B8AE]',
    },
    amber: {
      box: 'bg-[#EFE8D5]/95 border-[#D6C8A6] group-hover:bg-[#E7DEC4] group-hover:border-[#C2B087] dark:bg-[#2F2A1D] dark:border-[#5C4924] dark:group-hover:bg-[#403521] dark:group-hover:border-[#D6AA5E]/60',
      icon: 'text-[#7F5620] dark:text-[#D6AA5E]',
    },
    sky: {
      box: 'bg-[#DEE8EE]/95 border-[#BCCDD7] group-hover:bg-[#D1E0E8] group-hover:border-[#9EB7C5] dark:bg-[#192F3B] dark:border-[#2B4D61] dark:group-hover:bg-[#234153] dark:group-hover:border-[#74AFCB]/60',
      icon: 'text-[#2D5A73] dark:text-[#74AFCB]',
    },
    violet: {
      box: 'bg-[#E5E1ED]/95 border-[#C7BFD6] group-hover:bg-[#DBD5E6] group-hover:border-[#B0A5C4] dark:bg-[#242336] dark:border-[#433C64] dark:group-hover:bg-[#312D4A] dark:group-hover:border-[#AA94C8]/60',
      icon: 'text-[#574578] dark:text-[#AA94C8]',
    },
    rose: {
      box: 'bg-[#EFE1E2]/95 border-[#D5B9BC] group-hover:bg-[#E6D4D6] group-hover:border-[#C19FA3] dark:bg-[#2E2024] dark:border-[#5B353E] dark:group-hover:bg-[#41282F] dark:group-hover:border-[#D2838E]/60',
      icon: 'text-[#87434D] dark:text-[#D2838E]',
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
      {/* ROW 1: Full-Width Sage-Tinted 2-Line Command Hero */}
      <SurfaceCard
        as="section"
        hue="emerald"
        className="no-print border rounded-2xl px-5 py-4"
      >
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#525D56] dark:text-[#AABAB3]">
            <span className="font-semibold text-[#285E43] dark:text-[#68BC95]">
              {profile?.targetBcs ?? '47th BCS'} · {greeting}, {profile?.displayName ?? 'Aspirant'}
            </span>
            <span aria-hidden="true" className="text-[#BAC2B7] dark:text-[#364B56]">
              ·
            </span>
            <span className="font-mono-tabular">
              Archive: {allQuestions.length.toLocaleString()} MCQs
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#BAC2B7] dark:text-[#364B56]">
              ·
            </span>
            <span className="hidden sm:inline font-mono-tabular">
              Synced: {dbSyncedCount.toLocaleString()}
            </span>
            {stats.daysRemaining !== null && (
              <>
                <span aria-hidden="true" className="text-[#BAC2B7] dark:text-[#364B56]">
                  ·
                </span>
                <span className="font-mono-tabular font-semibold text-[#7F5620] dark:text-[#D6AA5E]">
                  {stats.daysRemaining >= 0
                    ? `${stats.daysRemaining} days remaining`
                    : 'Target date passed'}
                </span>
              </>
            )}
          </div>
          <h2 className="font-display text-lg sm:text-[19px] font-bold text-[#242B26] dark:text-[#D5DFDA] tracking-tight text-balance">
            BCS Prep Desk — Preliminary Readiness &amp; Daily Study Workspace
          </h2>
        </div>
      </SurfaceCard>

      {/* MOBILE ICONIC WORKSPACE: 4x4 Quick-Access Module Launcher */}
      <SurfaceCard
        as="section"
        hue="neutral"
        aria-label="Mobile workspace modules"
        className="no-print lg:hidden rounded-2xl border p-3.5 sm:p-4 space-y-2.5"
      >
        <div className="flex items-baseline justify-between gap-2 px-1">
          <h3 className="font-display text-sm font-bold text-[#242B26] dark:text-[#D5DFDA]">
            Workspace Modules
          </h3>
          <span className="text-[11px] font-medium text-[#5C6860] dark:text-[#83948E]">
            Quick launch
          </span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-x-1.5 gap-y-2 sm:gap-2">
          {mobileWorkspaceShortcuts.map((shortcut) => {
            const Icon = shortcut.icon;
            const toneStyle = chipToneStyles[shortcut.tone];
            return (
              <button
                key={shortcut.id}
                type="button"
                onClick={shortcut.onClick}
                className="group min-h-[68px] w-full flex flex-col items-center justify-start gap-1.5 py-1.5 px-1 rounded-xl hover:bg-[#E2E5DC]/75 dark:hover:bg-[#1E2E36]/80 active:scale-[0.96] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C684C] dark:focus-visible:ring-[#68BC95]"
              >
                <span
                  className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition-colors shrink-0 ${toneStyle.box}`}
                >
                  <Icon
                    className={`w-[19px] h-[19px] ${toneStyle.icon}`}
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </span>
                <span className="text-[11px] leading-tight font-medium text-[#2F3832] dark:text-[#D5DFDA] whitespace-nowrap truncate max-w-full">
                  {shortcut.label}
                </span>
              </button>
            );
          })}
        </div>
      </SurfaceCard>

      {/* ROW 2: 4-Column Soft Tonal KPI Stat Cards */}
      <section
        aria-label="Primary Preparation KPIs"
        className="no-print grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5"
      >
        <SurfaceCard
          hue="emerald"
          className="rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#525D56] dark:text-[#AABAB3]">
              Projected 200-Mark Readiness
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#D6E5DA] border border-[#BED3C4] text-[#285E43] dark:bg-[#1E3A33] dark:border-[#2E584C] dark:text-[#68BC95] flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[#285E43] dark:text-[#68BC95] leading-none">
            {stats.projectedScore200}
            <span className="text-xs font-semibold text-[#68736C] dark:text-[#83948E] ml-1">
              / 200
            </span>
          </div>
          <div className="text-xs font-mono-tabular text-[#5C6860] dark:text-[#83948E] truncate">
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
            <span className="text-xs font-medium text-[#525D56] dark:text-[#AABAB3]">
              MCQ Practice Accuracy
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#D9E4EA] border border-[#C0D1DA] text-[#2D5A73] dark:bg-[#1B323E] dark:border-[#2C4B5C] dark:text-[#74AFCB] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[#2D5A73] dark:text-[#74AFCB] leading-none">
            {stats.accuracyPct}%
          </div>
          <div className="text-xs font-mono-tabular text-[#5C6860] dark:text-[#83948E] truncate">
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
            <span className="text-xs font-medium text-[#525D56] dark:text-[#AABAB3]">
              Mistake &amp; Gap Queue
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#EAE2CF] border border-[#D4C7AA] text-[#7F5620] dark:bg-[#2F2A1D] dark:border-[#4D422A] dark:text-[#D6AA5E] flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[#7F5620] dark:text-[#D6AA5E] leading-none">
            {stats.mistakeCount}
          </div>
          <div className="text-xs font-mono-tabular text-[#5C6860] dark:text-[#83948E] truncate">
            {stats.lowConfidenceCount} weak units · Focus: {stats.prioritySubject.nameEn}
          </div>
        </SurfaceCard>

        <SurfaceCard
          hue="violet"
          className="rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-[#525D56] dark:text-[#AABAB3]">
              Total Question Library
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#E2DFEB] border border-[#CBC5DB] text-[#574578] dark:bg-[#252336] dark:border-[#3D3857] dark:text-[#AA94C8] flex items-center justify-center shrink-0">
              <Database className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold tracking-tight font-mono-tabular text-[#574578] dark:text-[#AA94C8] leading-none">
            {(allQuestions.length + TOPIC_TOTAL_COUNT).toLocaleString()}
          </div>
          <div className="text-xs font-mono-tabular text-[#5C6860] dark:text-[#83948E] truncate">
            {allQuestions.length.toLocaleString()} archive · {TOPIC_TOTAL_COUNT.toLocaleString()} topical
          </div>
        </SurfaceCard>
      </section>

      {/* ROW 3: Full-Width 4-Cell Divided Progress Strip */}
      <section
        aria-label="Daily Pace & Progress Strip"
        className="no-print rounded-2xl border border-[#CFD4C9] dark:border-[#2A3E48] bg-[#F2F3ED] dark:bg-[#18252B] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#D6DBD0] dark:divide-[#2A3E48] overflow-hidden"
      >
        <div className="p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#525D56] dark:text-[#AABAB3]">
            <span>Today&apos;s Study Focus</span>
            <Clock className="w-4 h-4 text-[#285E43] dark:text-[#68BC95] shrink-0" aria-hidden="true" />
          </div>
          <div className="text-base sm:text-lg font-bold tracking-tight font-mono-tabular text-[#242B26] dark:text-[#D5DFDA]">
            {stats.todayMinutes}m{' '}
            <span className="text-xs font-medium text-[#68736C] dark:text-[#83948E]">
              / {dailyGoal}m ({dailyProgressPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#DCE1D6] dark:bg-[#22343D] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2C684C] dark:bg-[#5BB88F] transition-all duration-300"
              style={{ width: `${dailyProgressPct}%` }}
            />
          </div>
        </div>

        <div className="p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#525D56] dark:text-[#AABAB3]">
            <span>Syllabus Units Mastered</span>
            <button
              type="button"
              onClick={() => onNavigate('syllabus')}
              className="text-[11px] font-semibold text-[#285E43] dark:text-[#68BC95] hover:underline cursor-pointer"
            >
              Tracker →
            </button>
          </div>
          <div className="text-base sm:text-lg font-bold tracking-tight font-mono-tabular text-[#242B26] dark:text-[#D5DFDA]">
            <span className="text-[#7F5620] dark:text-[#D6AA5E]">{stats.masteredTopics}</span>{' '}
            <span className="text-xs font-medium text-[#68736C] dark:text-[#83948E]">
              / {stats.totalTopics} units
            </span>
          </div>
          <div className="text-[11px] font-mono-tabular text-[#5C6860] dark:text-[#83948E] truncate">
            {stats.syllabusPct}% completed · {stats.lowConfidenceCount} low confidence
          </div>
        </div>

        <div className="p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#525D56] dark:text-[#AABAB3]">
            <span>Model Test Best Score</span>
            <button
              type="button"
              onClick={() => onNavigate('model-test')}
              className="text-[11px] font-semibold text-[#2D5A73] dark:text-[#74AFCB] hover:underline cursor-pointer"
            >
              Mocks →
            </button>
          </div>
          <div className="text-base sm:text-lg font-bold tracking-tight font-mono-tabular text-[#242B26] dark:text-[#D5DFDA]">
            {stats.bestScore !== null ? stats.bestScore : '—'}{' '}
            <span className="text-xs font-medium text-[#68736C] dark:text-[#83948E]">/ 200</span>
          </div>
          <div className="text-[11px] font-mono-tabular text-[#5C6860] dark:text-[#83948E] truncate">
            {modelTests.length > 0
              ? `${modelTests.length} mock tests · ${stats.avgMockPct ?? 0}% avg`
              : 'No timed 200-mark mocks taken yet'}
          </div>
        </div>

        <div className="p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#525D56] dark:text-[#AABAB3]">
            <span>Weekly Streak &amp; Saved</span>
            <BookMarked className="w-4 h-4 text-[#285E43] dark:text-[#68BC95] shrink-0" aria-hidden="true" />
          </div>
          <div className="text-base sm:text-lg font-bold tracking-tight font-mono-tabular text-[#242B26] dark:text-[#D5DFDA]">
            {stats.activeWeekDays}{' '}
            <span className="text-xs font-medium text-[#68736C] dark:text-[#83948E]">
              / 7 active days · {stats.bookmarkedCount} saved · {stats.updatedAnswerCount} keys
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#DCE1D6] dark:bg-[#22343D] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2C684C] dark:bg-[#5BB88F] transition-all duration-300"
              style={{ width: `${weeklyStreakPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* ROW 4: 2-Column Split (Amber Left: Daily Study Checklist | Emerald Right: Subject Readiness) */}
      <section className="no-print grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Warm-Paper Card: Daily Study Checklist */}
        <SurfaceCard
          hue="amber"
          className="lg:col-span-6 rounded-2xl border p-5 flex flex-col gap-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm sm:text-base font-bold text-[#242B26] dark:text-[#D5DFDA]">
              Daily Study Checklist
            </h3>
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="font-mono-tabular text-xs font-medium text-[#68736C] dark:text-[#83948E]">
                {pendingTasksCount} active
              </span>
              {tasks.length > 0 && (
                <div
                  role="tablist"
                  aria-label="Filter study tasks"
                  className="inline-flex items-center p-0.5 rounded-lg border border-[#D4C7AA] dark:border-[#324753] bg-[#F4F2EA] dark:bg-[#1E2E36]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={taskFilter === 'pending'}
                    onClick={() => setTaskFilter('pending')}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      taskFilter === 'pending'
                        ? 'bg-[#E5DDC5] dark:bg-[#1B3731] text-[#5B3E17] dark:text-[#68BC95]'
                        : 'text-[#5C6860] dark:text-[#83948E] hover:text-[#242B26] dark:hover:text-[#D5DFDA]'
                    }`}
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={taskFilter === 'all'}
                    onClick={() => setTaskFilter('all')}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      taskFilter === 'all'
                        ? 'bg-[#E5DDC5] dark:bg-[#1B3731] text-[#5B3E17] dark:text-[#68BC95]'
                        : 'text-[#5C6860] dark:text-[#83948E] hover:text-[#242B26] dark:hover:text-[#D5DFDA]'
                    }`}
                  >
                    All
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setShowTaskComposer((prev) => !prev)}
                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border border-[#CBBFA3] dark:border-[#4D422A] bg-[#F4F2EA] dark:bg-[#1E2E36] text-[11px] font-semibold text-[#6E4B1D] dark:text-[#D6AA5E] hover:bg-[#EAE3D1] dark:hover:bg-[#273C46] transition-colors cursor-pointer"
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
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="e.g. Revise Articles 26–47 of Constitution"
                className="w-full h-9 px-3 py-1.5 text-sm border border-[#CBBFA3] dark:border-[#324753] bg-[#F6F5EF] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-[#6C7770] dark:placeholder:text-[#83948E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2C684C]/45 dark:focus:ring-[#68BC95]/45"
              />
              <div className="flex items-center gap-2 min-w-0">
                <select
                  value={newTaskSubject}
                  onChange={(e) => setNewTaskSubject(e.target.value as SubjectId)}
                  className="flex-1 min-w-0 max-w-full h-9 px-2.5 py-1.5 text-xs border border-[#CBBFA3] dark:border-[#324753] rounded-xl bg-[#F6F5EF] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-[#2C684C]/45 dark:focus:ring-[#68BC95]/45"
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
                  className="inline-flex items-center gap-1 h-9 px-3.5 text-xs font-semibold text-[#F6F7F3] dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Save</span>
                </button>
              </div>
              {taskError && <p className="text-xs text-[#87434D] dark:text-[#D2838E]">{taskError}</p>}
            </form>
          )}

          <div className="flex-1 rounded-xl border border-[#D4CBB6] dark:border-[#2A3E48] bg-[#F4F1E8]/85 dark:bg-[#142026]/65 divide-y divide-[#DFD7C4] dark:divide-[#2A3E48] max-h-[300px] overflow-y-auto scrollbar-subtle flex flex-col justify-center">
            {tasks.length === 0 ? (
              <div className="p-6 sm:p-8 text-center space-y-3">
                <p className="text-xs text-[#57625B] dark:text-[#83948E]">
                  No active study tasks are currently scheduled.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTaskComposer(true)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#CBBFA3] dark:border-[#4D422A] bg-[#F2F3ED] dark:bg-[#1E2E36] text-xs font-semibold text-[#6E4B1D] dark:text-[#D6AA5E] hover:bg-[#EAE3D1] dark:hover:bg-[#273C46] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Task</span>
                  </button>
                  <button
                    type="button"
                    disabled={planSyncBusy}
                    onClick={() => void handlePopulatePlanTasks()}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#A5C4AD] dark:border-[#2D5B4E] bg-[#DCE9DF] dark:bg-[#1B3731] text-xs font-semibold text-[#22503A] dark:text-[#68BC95] hover:bg-[#CEE0D2] dark:hover:bg-[#22463E] transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{planSyncBusy ? 'Loading...' : 'Load Daily Mix'}</span>
                  </button>
                </div>
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-xs font-medium text-[#285E43] dark:text-[#68BC95]">
                  All scheduled study tasks are completed.
                </p>
                <button
                  type="button"
                  onClick={() => setTaskFilter('all')}
                  className="text-xs font-semibold text-[#525D56] dark:text-[#AABAB3] hover:underline cursor-pointer"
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
                    className="px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-[#EAE4D4]/60 dark:hover:bg-[#1E2E36]/75 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => void handleToggleTask(task)}
                      className="min-h-[38px] py-1 flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                    >
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-[#285E43] dark:text-[#68BC95] mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[#87918A] dark:text-[#83948E] mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm leading-snug ${
                            task.completed
                              ? 'line-through text-[#6C7770] dark:text-[#83948E]'
                              : 'text-[#242B26] dark:text-[#D5DFDA]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-[11px] font-mono-tabular text-[#68736C] dark:text-[#83948E] mt-0.5">
                          {subject?.shortCode ?? task.subjectId}
                          {task.dueDate ? ` · ${task.dueDate}` : ''}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label="Delete task"
                      onClick={() => void handleDeleteTask(task.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78827B] dark:text-[#83948E] hover:text-[#87434D] dark:hover:text-[#D2838E] hover:bg-[#EFE2E3] dark:hover:bg-[#352429] transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </SurfaceCard>

        {/* Right Sage-Bordered Card: Subject Readiness Breakdown */}
        <SurfaceCard
          hue="emerald"
          className="lg:col-span-6 rounded-2xl border p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-sm sm:text-base font-bold text-[#242B26] dark:text-[#D5DFDA]">
              Subject Readiness ({profile?.targetBcs ?? '47th BCS'})
            </h3>
            <span className="font-mono-tabular text-xs font-bold text-[#285E43] dark:text-[#68BC95] shrink-0">
              {studiedSubjectsCount}/{BCS_SUBJECTS.length}
            </span>
          </div>

          <div className="divide-y divide-[#CEDAD0] dark:divide-[#2A3E48] flex-1 max-h-[300px] overflow-y-auto scrollbar-subtle pr-1">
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
                    ? 'text-[#285E43] dark:text-[#68BC95]'
                    : accNum >= 50
                      ? 'text-[#7F5620] dark:text-[#D6AA5E]'
                      : 'text-[#87434D] dark:text-[#D2838E]'
                  : 'text-[#87434D] dark:text-[#D2838E]';

              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onNavigate('practice', sub.id)}
                  className="w-full py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[#DCE7DE]/65 dark:hover:bg-[#1E3631]/60 rounded-lg px-1.5 -mx-1.5 transition-colors cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-[#242B26] dark:text-[#D5DFDA] truncate">
                      {sub.nameBn}{' '}
                      <span className="font-mono-tabular text-xs text-[#6C7770] dark:text-[#83948E]">
                        ({sub.shortCode})
                      </span>
                    </div>
                    <div className="text-[11px] font-mono-tabular text-[#5C6860] dark:text-[#83948E] mt-0.5">
                      {(subjectBankCounts[sub.id] ?? 0).toLocaleString()} Qs / {sub.marks} marks ·{' '}
                      {subDone}/{subTopics.length} units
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

      {/* ROW 5: Bottom 50/50 Split (Left: Guided Study Mix | Right: Question Archives & Tools) */}
      <section className="no-print grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Card: Guided Daily Study Mix */}
        <SurfaceCard
          hue="emerald"
          className="lg:col-span-6 rounded-2xl border p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#285E43] dark:text-[#68BC95]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{profile?.targetBcs ?? '47th BCS'} · Smart Daily Sprint</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#242B26] dark:text-[#D5DFDA] mt-1">
                Today&apos;s Guided Study Mix
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('job-prep')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#285E43] dark:text-[#68BC95] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Job Prep Hub</span>
            </button>
          </div>

          <div className="divide-y divide-[#CEDAD0] dark:divide-[#2A3E48]">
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
              className="w-full py-2.5 text-left hover:bg-[#DCE7DE]/65 dark:hover:bg-[#1E3631]/60 rounded-lg px-1.5 -mx-1.5 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#242B26] dark:text-[#D5DFDA] truncate">
                  Priority Gap Sprint · {stats.prioritySubject.nameBn}
                </div>
                <div className="text-[11px] font-mono-tabular text-[#5C6860] dark:text-[#83948E]">
                  {stats.prioritySubject.marks} marks weight
                </div>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#285E43] dark:text-[#68BC95] shrink-0">
                {prioritySprintPool.length > 0 ? `${prioritySprintPool.length} Qs →` : 'Start →'}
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
              className="w-full py-2.5 text-left hover:bg-[#DCE7DE]/65 dark:hover:bg-[#1E3631]/60 rounded-lg px-1.5 -mx-1.5 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#242B26] dark:text-[#D5DFDA] truncate">
                  {stats.mistakeCount > 0 ? 'Mistake Recovery Quiz' : 'Syllabus Tracker'}
                </div>
                <div className="text-[11px] font-mono-tabular text-[#5C6860] dark:text-[#83948E]">
                  {stats.mistakeCount > 0
                    ? `${stats.mistakeCount} missed MCQs in vault`
                    : `${stats.masteredTopics}/${stats.totalTopics} units mastered`}
                </div>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#7F5620] dark:text-[#D6AA5E] shrink-0">
                {mistakePool.length >= 5 ? 'Quiz →' : 'Review →'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('recent')}
              className="w-full py-2.5 text-left hover:bg-[#DCE7DE]/65 dark:hover:bg-[#1E3631]/60 rounded-lg px-1.5 -mx-1.5 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#242B26] dark:text-[#D5DFDA] truncate">
                  Today&apos;s Recent Affairs &amp; Daily Quiz
                </div>
                <div className="text-[11px] text-[#5C6860] dark:text-[#83948E]">
                  Daily Bangladesh &amp; international GK digest
                </div>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#2D5A73] dark:text-[#74AFCB] shrink-0">
                Read →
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
            <h3 className="font-display text-base font-bold text-[#242B26] dark:text-[#D5DFDA]">
              Exam Archives &amp; Study Queues
            </h3>
            <span className="text-xs font-mono-tabular text-[#5C6860] dark:text-[#83948E]">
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
                  className={`rounded-xl border p-3.5 text-left transition-colors flex flex-col justify-between gap-2 cursor-pointer ${stream.tileClass}`}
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
                  <div className="text-lg font-bold font-mono-tabular text-[#242B26] dark:text-[#D5DFDA] truncate">
                    {stream.countLabel}
                  </div>
                  <div className="text-[11px] text-[#5C6860] dark:text-[#83948E] truncate">
                    {stream.subtitle} →
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#CFD4C9] dark:border-[#2A3E48] text-xs">
            {[archiveStreams[1], archiveStreams[3], ...studyWorkspaceTools].map((item) => {
              const Icon = item.icon;
              const colorClass = 'accentText' in item ? item.accentText : item.iconColor;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-[#E2E5DC] dark:hover:bg-[#1E2E36] text-[#3E4841] dark:text-[#AABAB3] font-medium transition-colors cursor-pointer"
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
