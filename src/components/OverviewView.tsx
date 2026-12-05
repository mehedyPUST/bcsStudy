'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  Clock,
  Database,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Globe,
  Landmark,
  Layers,
  Plus,
  Settings,
  Square,
  Timer,
  Trash2,
} from 'lucide-react';
import { QuestionBankPanel } from '@/src/components/QuestionBankPanel';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import { useAuth } from '@/src/contexts/AuthContext';
import { BCS_SUBJECTS, BCS_SYLLABUS_TOPICS, SUBJECT_MAP } from '@/src/data/bcsData';
import { WEEKLY_MODEL_TESTS } from '@/src/data/weeklyModelTests';
import { createStudyTask, deleteStudyTask, toggleStudyTask } from '@/src/lib/bcsStore';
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

export function OverviewView({
  allQuestions,
  trashedQuestions = [],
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
  const { user, profile, updateProfileSettings } = useAuth();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState<SubjectId>('bangla');
  const [taskBusy, setTaskBusy] = useState(false);
  const [taskError, setTaskError] = useState<string | null>(null);

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDisplayName, setGoalDisplayName] = useState(profile?.displayName ?? '');
  const [goalTargetBcs, setGoalTargetBcs] = useState(profile?.targetBcs ?? '47th BCS');
  const [goalMinutes, setGoalMinutes] = useState(String(profile?.dailyGoalMinutes ?? 240));
  const [goalExamDate, setGoalExamDate] = useState(profile?.examDate ?? '');
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalError, setGoalError] = useState<string | null>(null);

  const openGoalEditor = () => {
    setGoalDisplayName(profile?.displayName ?? '');
    setGoalTargetBcs(profile?.targetBcs ?? '47th BCS');
    setGoalMinutes(String(profile?.dailyGoalMinutes ?? 240));
    setGoalExamDate(profile?.examDate ?? '');
    setGoalError(null);
    setEditingGoal(true);
  };

  const handleSaveGoals = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGoal(true);
    setGoalError(null);
    try {
      await updateProfileSettings({
        displayName: goalDisplayName,
        targetBcs: goalTargetBcs,
        dailyGoalMinutes: Number(goalMinutes) || 240,
        examDate: goalExamDate,
      });
      setEditingGoal(false);
    } catch (err) {
      setGoalError(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setSavingGoal(false);
    }
  };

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

    const todayStr = new Date().toISOString().slice(0, 10);
    const sevenDaysAgoMs = Date.now() - 6 * 24 * 60 * 60 * 1000;
    const activeWeekDays = new Set<string>();
    let todayMinutes = 0;

    sessions.forEach((ses) => {
      if (!ses.createdAt) return;
      const dt = ses.createdAt.toDate();
      const d = dt.toISOString().slice(0, 10);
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

    const updatedAnswerCount = allQuestions.filter((q) => Boolean(q.updatedNote)).length;

    let daysRemaining: number | null = null;
    if (profile?.examDate) {
      const targetMs = new Date(`${profile.examDate}T00:00:00`).getTime();
      if (!Number.isNaN(targetMs)) {
        const nowMs = new Date().setHours(0, 0, 0, 0);
        daysRemaining = Math.ceil((targetMs - nowMs) / (1000 * 60 * 60 * 24));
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
      const todayStr = new Date().toISOString().slice(0, 10);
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

  const handleExportReport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      aspirant: profile?.displayName ?? 'Aspirant',
      targetBcs: profile?.targetBcs ?? '47th BCS',
      weightedReadinessOutOf200: stats.projectedScore200,
      syllabusMasteryPct: stats.syllabusPct,
      masteredTopics: stats.masteredTopics,
      totalTopics: stats.totalTopics,
      practiceAccuracyPct: stats.accuracyPct,
      totalAttempts: stats.totalAttempts,
      questionBankTotal: allQuestions.length,
      dbSyncedQuestions: dbSyncedCount,
      modelTestsCompleted: modelTests.length,
      recentModelTests: modelTests.slice(0, 20).map((m) => ({
        title: m.title,
        score: m.score,
        totalQuestions: m.totalQuestions,
        correctCount: m.correctCount,
        wrongCount: m.wrongCount,
        durationSeconds: m.durationSeconds,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bcs-readiness-report-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const dailyGoal = profile?.dailyGoalMinutes ?? 240;
  const dailyProgressPct = Math.min(100, Math.round((stats.todayMinutes / dailyGoal) * 100));

  return (
    <div className="space-y-4">
      {/* Command-Center Hero */}
      <SurfaceCard
        as="section"
        hue="neutral"
        className="no-print border rounded-xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-start sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0 flex-1">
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
                {dbSyncedCount} Synced
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-[#E8EDEB] tracking-tight text-balance truncate">
              Welcome back, {profile?.displayName ?? 'Aspirant'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportReport}
              aria-label="Export Readiness Report"
              title="Export Readiness Report"
              className="inline-flex items-center justify-center gap-1.5 min-w-[40px] h-10 sm:w-auto sm:h-9 sm:px-3 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-slate-50 dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Export Report</span>
            </button>

            <button
              type="button"
              onClick={openGoalEditor}
              aria-label="Edit Target & Goal"
              title="Edit Target & Goal"
              className="inline-flex items-center justify-center gap-1.5 min-w-[40px] h-10 sm:w-auto sm:h-9 sm:px-3 text-xs font-medium text-slate-700 dark:text-[#E8EDEB] bg-slate-50 dark:bg-[#112733] border border-slate-200 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Settings className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Goal Settings</span>
            </button>
          </div>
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
              onClick={() => onNavigate('recent')}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-[#112733] border border-slate-200 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-50 dark:hover:bg-[#18384A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFC010]" aria-hidden="true" />
              <span>Today&apos;s Recent (বাংলা)</span>
            </button>
          </div>
        </div>
      </SurfaceCard>

      {/* Mobile Workspace Launcher Grid (Zero overlapping corner pills) */}
      <section
        aria-label="Workspace Apps"
        className="no-print lg:hidden rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] p-3"
      >
        <div className="grid grid-cols-3 min-[380px]:grid-cols-4 gap-2">
          {[
            {
              key: 'bcs-bank',
              label: 'BCS Bank',
              icon: Database,
              box: 'bg-sky-50 border-sky-200 text-sky-700 dark:bg-[#0A273B] dark:border-[#1E40AF]/60 dark:text-[#38BDF8]',
              meta: bcsBankCount > 999 ? `${Math.floor(bcsBankCount / 1000)}k+` : String(bcsBankCount),
              onClick: () => onNavigate('question-bank'),
            },
            {
              key: 'psc-bank',
              label: 'PSC Bank',
              icon: Briefcase,
              box: 'bg-teal-50 border-teal-200 text-teal-700 dark:bg-[#072D32] dark:border-[#134E4A] dark:text-[#2DD4BF]',
              meta: pscBankCount > 999 ? `${Math.floor(pscBankCount / 1000)}k+` : String(pscBankCount),
              onClick: () => onNavigate('psc-question-bank'),
            },
            {
              key: 'other-bank',
              label: 'Other Bank',
              icon: Landmark,
              box: 'bg-violet-50 border-violet-200 text-violet-700 dark:bg-[#22193B] dark:border-[#5B21B6]/60 dark:text-[#C084FC]',
              meta: otherBankCount > 999 ? `${Math.floor(otherBankCount / 1000)}k+` : String(otherBankCount),
              onClick: () => onNavigate('other-question-bank'),
            },
            {
              key: 'live-mcq-bank',
              label: 'Live MCQ',
              icon: Layers,
              box: 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-[#2D1419] dark:border-[#881337] dark:text-[#FB7185]',
              meta: liveMcqBankCount > 0 ? String(liveMcqBankCount) : null,
              onClick: () => onNavigate('live-mcq-bank'),
            },
            {
              key: 'recent',
              label: 'Recent',
              icon: Globe,
              box: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-[#29200A] dark:border-[#78350F] dark:text-[#FFC010]',
              meta: 'Daily',
              onClick: () => onNavigate('recent'),
            },
            {
              key: 'syllabus',
              label: 'Syllabus',
              icon: CheckSquare,
              box: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]',
              meta: `${stats.syllabusPct}%`,
              onClick: () => onNavigate('syllabus'),
            },
            {
              key: 'practice',
              label: 'Practice',
              icon: BookOpen,
              box: 'bg-violet-50 border-violet-200 text-violet-700 dark:bg-[#22193B] dark:border-[#5B21B6]/60 dark:text-[#C084FC]',
              meta: 'MCQ',
              onClick: () => onNavigate('practice'),
            },
            {
              key: 'model-test',
              label: 'Mock Exam',
              icon: Timer,
              box: 'bg-sky-50 border-sky-200 text-sky-700 dark:bg-[#0A273B] dark:border-[#1E40AF]/60 dark:text-[#38BDF8]',
              meta: modelTests.length > 0 ? `${modelTests.length} done` : '200m',
              onClick: () => onNavigate('model-test'),
            },
            {
              key: 'weekly-tests',
              label: 'Weekly PDFs',
              icon: FileSpreadsheet,
              box: 'bg-sky-50 border-sky-200 text-sky-700 dark:bg-[#0A273B] dark:border-[#1E40AF]/60 dark:text-[#38BDF8]',
              meta: `${WEEKLY_MODEL_TESTS.length} sets`,
              onClick: () => onNavigate('weekly-tests'),
            },
            {
              key: 'mistakes',
              label: 'Mistakes',
              icon: AlertCircle,
              box: 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-[#2D1419] dark:border-[#881337] dark:text-[#FB7185]',
              meta: stats.mistakeCount > 0 ? `${stats.mistakeCount}` : '0',
              onClick: () => onNavigate('practice', 'all', stats.mistakeCount > 0 ? 'mistakes' : 'all'),
            },
            {
              key: 'notes',
              label: 'Notes',
              icon: FileText,
              box: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-[#29200A] dark:border-[#78350F] dark:text-[#FFC010]',
              meta: 'Vault',
              onClick: () => onNavigate('notes'),
            },
            {
              key: 'study-log',
              label: 'Focus Log',
              icon: Clock,
              box: 'bg-teal-50 border-teal-200 text-teal-700 dark:bg-[#072D32] dark:border-[#134E4A] dark:text-[#2DD4BF]',
              meta: stats.todayMinutes > 0 ? `${stats.todayMinutes}m` : 'Timer',
              onClick: () => onNavigate('study-log'),
            },
          ].map((app) => {
            const Icon = app.icon;
            return (
              <button
                key={app.key}
                type="button"
                onClick={app.onClick}
                aria-label={app.label}
                className="flex flex-col items-center gap-1 py-1.5 px-1 rounded-xl transition-transform active:scale-95 cursor-pointer"
              >
                <span
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center ${app.box}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-semibold text-slate-800 dark:text-[#E8EDEB] truncate max-w-full leading-tight">
                  {app.label}
                </span>
                {app.meta && (
                  <span className="text-[10px] font-mono-tabular text-slate-500 dark:text-[#8899A0] leading-none">
                    {app.meta}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Inline Goal Editor */}
      {editingGoal && (
        <form
          onSubmit={handleSaveGoals}
          className="no-print bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">Personal BCS Target Settings</h3>
            <button
              type="button"
              onClick={() => setEditingGoal(false)}
              className="min-h-[36px] px-2.5 text-xs font-medium text-slate-600 dark:text-[#B8C7CC] hover:text-slate-900 dark:hover:text-[#E8EDEB] cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-[#B8C7CC]">Your Name</span>
              <input
                type="text"
                required
                value={goalDisplayName}
                onChange={(e) => setGoalDisplayName(e.target.value)}
                className="mt-1 w-full h-10 px-3 text-sm border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-[#B8C7CC]">Target BCS Cycle</span>
              <input
                type="text"
                required
                value={goalTargetBcs}
                onChange={(e) => setGoalTargetBcs(e.target.value)}
                placeholder="e.g. 47th BCS"
                className="mt-1 w-full h-10 px-3 text-sm border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-[#B8C7CC]">Daily Goal (minutes)</span>
              <input
                type="number"
                min={15}
                max={960}
                required
                value={goalMinutes}
                onChange={(e) => setGoalMinutes(e.target.value)}
                className="mt-1 w-full h-10 px-3 text-sm border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-[#B8C7CC]">Target Exam Date</span>
              <input
                type="date"
                value={goalExamDate}
                onChange={(e) => setGoalExamDate(e.target.value)}
                className="mt-1 w-full h-10 px-3 text-sm border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              />
            </label>
          </div>
          {goalError && <p className="text-xs text-rose-700 dark:text-[#FB7185]">{goalError}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingGoal}
              className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-lg transition-colors cursor-pointer"
            >
              {savingGoal ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      )}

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
            <div className="h-1 rounded-full bg-slate-200 dark:bg-[#132E3D] overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-[#00ED64] transition-all"
                style={{ width: `${stats.syllabusPct}%` }}
              />
            </div>
            <div className="text-[11px] font-mono-tabular text-slate-600 dark:text-[#8899A0]">
              {stats.masteredTopics}/{stats.totalTopics} units ({stats.syllabusPct}%)
            </div>
          </div>
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col justify-between border-b xl:border-b-0 xl:border-r border-slate-200 dark:border-[#1C3442]">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-[#B8C7CC]">
            <span>Practice Accuracy</span>
            <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold tracking-tight font-mono-tabular text-sky-700 dark:text-[#38BDF8]">
            {stats.accuracyPct}%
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
            <span>Question Banks</span>
            <Database className="w-4 h-4 text-violet-600 dark:text-[#C084FC] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold tracking-tight font-mono-tabular text-slate-900 dark:text-[#E8EDEB]">
            {allQuestions.length.toLocaleString()}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-mono-tabular text-slate-600 dark:text-[#8899A0]">
            <button
              type="button"
              onClick={() => onNavigate('question-bank')}
              className="font-semibold text-sky-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
            >
              {bcsBankCount.toLocaleString()} BCS
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('psc-question-bank')}
              className="font-semibold text-teal-700 dark:text-[#2DD4BF] hover:underline cursor-pointer"
            >
              {pscBankCount.toLocaleString()} PSC
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('other-question-bank')}
              className="font-semibold text-violet-700 dark:text-[#C084FC] hover:underline cursor-pointer"
            >
              {otherBankCount.toLocaleString()} Other
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('live-mcq-bank')}
              className="font-semibold text-rose-700 dark:text-[#FB7185] hover:underline cursor-pointer"
            >
              {liveMcqBankCount.toLocaleString()} Live
            </button>
          </div>
        </div>
      </section>

      {/* Priority Execution Tracks (Clean Single-Elevation Cards) */}
      <section className="no-print grid grid-cols-1 md:grid-cols-3 gap-3">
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

      {/* Real BCS Question Bank Directly in Dashboard */}
      <QuestionBankPanel
        allQuestions={allQuestions}
        trashedQuestions={trashedQuestions}
        questionProgress={questionProgress}
        dbSyncedCount={dbSyncedCount}
        compact
        onNavigate={onNavigate}
        onLaunchPracticeSet={onLaunchPracticeSet}
        onLaunchModelTest={onLaunchModelTest}
      />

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
                  <th className="py-2.5 px-3 font-semibold text-right">Topics</th>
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
                        {subjectBankCounts[sub.id] ?? 0}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular text-slate-700 dark:text-[#B8C7CC]">
                        {subDone}/{subTopics.length}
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
          <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-[#1C3442]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">Daily Study Checklist</h3>
            <p className="text-xs text-slate-600 dark:text-[#B8C7CC] mt-0.5">
              Plan today&apos;s chapters, constitutional articles, and revisions.
            </p>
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
            ) : (
              tasks.map((task) => {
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
