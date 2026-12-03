'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Plus,
  Settings,
  Square,
  Trash2,
  ArrowUpRight,
} from 'lucide-react';
import { BCS_SUBJECTS, BCS_SYLLABUS_TOPICS, SUBJECT_MAP } from '@/src/data/bcsData';
import { createStudyTask, deleteStudyTask, toggleStudyTask } from '@/src/lib/bcsStore';
import { useAuth } from '@/src/contexts/AuthContext';
import type {
  AppView,
  ModelTestResultRecord,
  QuestionProgressRecord,
  StudySessionRecord,
  StudyTaskRecord,
  SubjectId,
  SyllabusProgressRecord,
} from '@/src/types/bcs';

interface OverviewViewProps {
  syllabusProgress: Record<string, SyllabusProgressRecord>;
  questionProgress: Record<string, QuestionProgressRecord>;
  modelTests: ModelTestResultRecord[];
  tasks: StudyTaskRecord[];
  sessions: StudySessionRecord[];
  onNavigate: (view: AppView, subjectFilter?: SubjectId | 'all') => void;
}

export function OverviewView({
  syllabusProgress,
  questionProgress,
  modelTests,
  tasks,
  sessions,
  onNavigate,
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
    const syllabusPct = totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

    let totalAttempts = 0;
    let totalCorrect = 0;
    let mistakeCount = 0;
    Object.values(questionProgress).forEach((qp) => {
      totalAttempts += qp.attempts;
      totalCorrect += qp.correctCount;
      if (qp.lastWrong) mistakeCount += 1;
    });
    const accuracyPct =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

    const todayStr = new Date().toISOString().slice(0, 10);
    const todayMinutes = sessions.reduce((acc, ses) => {
      if (!ses.createdAt) return acc;
      const d = ses.createdAt.toDate().toISOString().slice(0, 10);
      return d === todayStr ? acc + ses.minutes : acc;
    }, 0);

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
      syllabusPct,
      totalAttempts,
      accuracyPct,
      mistakeCount,
      todayMinutes,
      daysRemaining,
    };
  }, [syllabusProgress, questionProgress, sessions, profile?.examDate]);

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

  const dailyGoal = profile?.dailyGoalMinutes ?? 240;
  const dailyProgressPct = Math.min(100, Math.round((stats.todayMinutes / dailyGoal) * 100));

  return (
    <div className="space-y-8">
      {/* Greeting & Target Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            {profile?.targetBcs ?? '47th BCS'}
            {stats.daysRemaining !== null && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {stats.daysRemaining >= 0
                    ? `${stats.daysRemaining} days to target exam`
                    : 'Exam date passed'}
                </span>
              </>
            )}
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
            Welcome back, {profile?.displayName ?? 'Aspirant'}
          </h2>
        </div>

        <button
          type="button"
          onClick={openGoalEditor}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5" />
          Edit Target & Goal
        </button>
      </div>

      {/* Inline Goal Editor */}
      {editingGoal && (
        <form
          onSubmit={handleSaveGoals}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Personal BCS Target Settings
            </h3>
            <button
              type="button"
              onClick={() => setEditingGoal(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Your Name</span>
              <input
                type="text"
                required
                value={goalDisplayName}
                onChange={(e) => setGoalDisplayName(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Target BCS Cycle</span>
              <input
                type="text"
                required
                value={goalTargetBcs}
                onChange={(e) => setGoalTargetBcs(e.target.value)}
                placeholder="e.g. 47th BCS"
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Daily Goal (minutes)</span>
              <input
                type="number"
                min={15}
                max={960}
                required
                value={goalMinutes}
                onChange={(e) => setGoalMinutes(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Target Exam Date</span>
              <input
                type="date"
                value={goalExamDate}
                onChange={(e) => setGoalExamDate(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </label>
          </div>
          {goalError && <p className="text-xs text-rose-700">{goalError}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingGoal}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
            >
              {savingGoal ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      )}

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Syllabus Revised / Mastered</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono-tabular text-2xl font-semibold text-slate-900">
              {stats.syllabusPct}%
            </span>
            <span className="font-mono-tabular text-xs text-slate-500">
              {stats.masteredTopics} / {stats.totalTopics} topics
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-700 transition-all"
              style={{ width: `${stats.syllabusPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Practice Accuracy</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono-tabular text-2xl font-semibold text-slate-900">
              {stats.accuracyPct}%
            </span>
            <span className="font-mono-tabular text-xs text-slate-500">
              {stats.totalAttempts} attempts
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 tabular-nums">
            {stats.mistakeCount} questions queued in Mistake Vault
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Today&apos;s Focus Study</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono-tabular text-2xl font-semibold text-slate-900">
              {stats.todayMinutes}m
            </span>
            <span className="font-mono-tabular text-xs text-slate-500">
              Goal {dailyGoal}m
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-700 transition-all"
              style={{ width: `${dailyProgressPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Model Tests Completed</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono-tabular text-2xl font-semibold text-slate-900">
              {modelTests.length}
            </span>
            <span className="font-mono-tabular text-xs text-slate-500">
              {modelTests[0] ? `Last: ${modelTests[0].score} pts` : 'No tests yet'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('model-test')}
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:text-emerald-900 cursor-pointer"
          >
            <span>Launch timed test</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split: 10-Subject Readiness Table + Daily Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject Readiness Table */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Subject Readiness (200 Marks)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any subject to drill MCQs or update syllabus mastery.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('syllabus')}
              className="text-xs font-medium text-emerald-800 hover:underline whitespace-nowrap cursor-pointer"
            >
              Full Syllabus
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 bg-slate-50">
                  <th className="py-2.5 px-6 font-medium">Subject</th>
                  <th className="py-2.5 px-4 font-medium text-right">Marks</th>
                  <th className="py-2.5 px-4 font-medium text-right">Topics</th>
                  <th className="py-2.5 px-4 font-medium text-right">Accuracy</th>
                  <th className="py-2.5 px-6 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {BCS_SUBJECTS.map((sub) => {
                  const subTopics = BCS_SYLLABUS_TOPICS.filter(
                    (t) => t.subjectId === sub.id
                  );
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
                    <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-6">
                        <div className="font-medium text-slate-900">{sub.nameBn}</div>
                        <div className="text-xs text-slate-500">{sub.nameEn}</div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-700">
                        {sub.marks}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-700">
                        {subDone}/{subTopics.length}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-700">
                        {subAcc}
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => onNavigate('practice', sub.id)}
                          className="text-xs font-medium text-emerald-800 hover:text-emerald-950 whitespace-nowrap cursor-pointer"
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
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Daily Study Checklist</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Plan today&apos;s chapters and revisions.
            </p>
          </div>

          <form onSubmit={handleAddTask} className="p-4 border-b border-slate-200 space-y-2.5">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="e.g. Revise Articles 26–47 of Constitution"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
            <div className="flex items-center gap-2">
              <select
                value={newTaskSubject}
                onChange={(e) => setNewTaskSubject(e.target.value as SubjectId)}
                className="flex-1 px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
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
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
            {taskError && <p className="text-xs text-rose-700">{taskError}</p>}
          </form>

          <div className="flex-1 divide-y divide-slate-200 max-h-[420px] overflow-y-auto">
            {tasks.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No study tasks yet. Add your first target above to organize today&apos;s study block.
              </div>
            ) : (
              tasks.map((task) => {
                const subject = SUBJECT_MAP[task.subjectId];
                return (
                  <div
                    key={task.id}
                    className="px-4 py-3 flex items-start justify-between gap-3 hover:bg-slate-50"
                  >
                    <button
                      type="button"
                      onClick={() => user && toggleStudyTask(user.uid, task.id, !task.completed)}
                      className="flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                    >
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      )}
                      <div>
                        <p
                          className={`text-sm leading-snug ${
                            task.completed ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {subject?.shortCode ?? task.subjectId}
                          {task.dueDate ? ` · ${task.dueDate}` : ''}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label="Delete task"
                      onClick={() => user && deleteStudyTask(user.uid, task.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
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
