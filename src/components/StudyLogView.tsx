'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import { deleteStudySession, logStudySession } from '@/src/lib/bcsStore';
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
import type { StudySessionRecord, SubjectId } from '@/src/types/bcs';

interface StudyLogViewProps {
  sessions: StudySessionRecord[];
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function StudyLogView({ sessions }: StudyLogViewProps) {
  const { user, profile } = useAuth();
  const [timerPresetMinutes, setTimerPresetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [timerSubject, setTimerSubject] = useState<SubjectId>('bangla');
  const [timerNote, setTimerNote] = useState('');
  const [savingTimer, setSavingTimer] = useState(false);

  // Manual Log form
  const [manualSubject, setManualSubject] = useState<SubjectId>('english');
  const [manualMinutes, setManualMinutes] = useState('45');
  const [manualNote, setManualNote] = useState('');
  const [savingManual, setSavingManual] = useState(false);
  const [logError, setLogError] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const selectPreset = (mins: number) => {
    setRunning(false);
    setTimerPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const elapsedMinutes =
    secondsLeft === timerPresetMinutes * 60
      ? timerPresetMinutes
      : Math.max(1, Math.round((timerPresetMinutes * 60 - secondsLeft) / 60));

  const handleSaveTimerSession = async () => {
    if (!user) return;
    setSavingTimer(true);
    setLogError(null);
    try {
      await logStudySession(user.uid, {
        subjectId: timerSubject,
        minutes: elapsedMinutes,
        note: timerNote || `${timerPresetMinutes}-minute focus block`,
      });
      setRunning(false);
      setSecondsLeft(timerPresetMinutes * 60);
      setTimerNote('');
    } catch (err) {
      setLogError(err instanceof Error ? err.message : 'Could not log study session.');
    } finally {
      setSavingTimer(false);
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (!user) return;
    setLogError(null);
    try {
      await deleteStudySession(user.uid, sessionId);
    } catch (err) {
      setLogError(err instanceof Error ? err.message : 'Could not delete study session.');
    }
  };

  const handleManualLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingManual(true);
    setLogError(null);
    try {
      await logStudySession(user.uid, {
        subjectId: manualSubject,
        minutes: Number(manualMinutes) || 30,
        note: manualNote,
      });
      setManualNote('');
    } catch (err) {
      setLogError(err instanceof Error ? err.message : 'Could not log manual session.');
    } finally {
      setSavingManual(false);
    }
  };

  const summary = useMemo(() => {
    const todayStr = getDhakaDateKey();
    let todayMins = 0;
    let totalMins = 0;
    const bySubject: Partial<Record<SubjectId, number>> = {};

    sessions.forEach((s) => {
      totalMins += s.minutes;
      bySubject[s.subjectId] = (bySubject[s.subjectId] ?? 0) + s.minutes;
      if (s.createdAt && getDhakaDateKey(s.createdAt.toDate()) === todayStr) {
        todayMins += s.minutes;
      }
    });

    return { todayMins, totalMins, bySubject };
  }, [sessions]);

  const dailyGoal = profile?.dailyGoalMinutes ?? 240;

  return (
    <div className="space-y-5 sm:space-y-8">
      <div className="hidden lg:block">
        <h2 className="font-display text-2xl font-bold text-[#242B26] dark:text-[#D5DFDA]">
          Focus Timer & Study Log
        </h2>
        <p className="text-sm text-[#3E4841] dark:text-[#AABAB3] mt-1">
          Time your deep study blocks and track cumulative hours per BCS subject.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Focus Timer Card */}
        <div className="lg:col-span-6 bg-[#F2F3ED] dark:bg-[#18252B] border border-[#CFD4C9] dark:border-[#2A3E48] rounded-xl p-4 sm:p-6 space-y-5 sm:space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
            <h3 className="text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA]">Deep Study Timer</h3>
            <div className="bcs-slide-bar gap-1 p-1 bg-slate-200/85 dark:bg-[#121C20] border border-[#CFD4C9] dark:border-[#2A3E48] rounded-lg">
              {[25, 50, 90].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => selectPreset(m)}
                  className={`px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-mono-tabular rounded-md transition-colors cursor-pointer ${
                    timerPresetMinutes === m
                      ? 'bg-[#F2F3ED] dark:bg-[#4FA67F] text-[#242B26] font-semibold dark:text-[#0F191C] shadow-sm dark:shadow-none'
                      : 'font-medium text-[#3E4841] dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#D5DFDA]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="py-5 sm:py-6 border-y border-[#CFD4C9] dark:border-[#2A3E48] text-center">
            <div
              className={`font-mono-tabular text-5xl font-bold tracking-tight ${
                running ? 'text-emerald-700 dark:text-[#68BC95]' : 'text-[#242B26] dark:text-[#D5DFDA]'
              }`}
            >
              {formatClock(secondsLeft)}
            </div>
            <p className="text-xs text-[#525D56] dark:text-[#83948E] mt-2">
              Today&apos;s Total: {summary.todayMins}m / {dailyGoal}m daily goal
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={timerSubject}
              onChange={(e) => setTimerSubject(e.target.value as SubjectId)}
              aria-label="Study timer subject"
              className="w-full max-w-full min-w-0 px-3 py-2.5 sm:py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
            >
              {BCS_SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameBn}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={timerNote}
              onChange={(e) => setTimerNote(e.target.value)}
              placeholder="Topic covered (optional)"
              className="px-3 py-2.5 sm:py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-slate-400 dark:placeholder:text-[#83948E] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="flex-1 sm:flex-initial min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] rounded-xl sm:rounded-lg transition-colors cursor-pointer"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Pause' : 'Start Timer'}
              </button>
              <button
                type="button"
                onClick={() => selectPreset(timerPresetMinutes)}
                className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2F3832] dark:text-[#D5DFDA] bg-[#F2F3ED] dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] rounded-xl sm:rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <button
              type="button"
              disabled={savingTimer}
              onClick={handleSaveTimerSession}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-900 dark:text-[#68BC95] bg-emerald-50 dark:bg-[#1B3731] border border-emerald-300 dark:border-[#2D5B4E] hover:bg-emerald-100 dark:hover:bg-[#03473F] rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {savingTimer ? 'Logging...' : `Log ${elapsedMinutes}m`}
            </button>
          </div>
        </div>

        {/* Manual Log & Subject Distribution */}
        <div className="lg:col-span-6 bg-[#F2F3ED] dark:bg-[#18252B] border border-[#CFD4C9] dark:border-[#2A3E48] rounded-xl p-4 sm:p-6 space-y-5 sm:space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA]">Log Completed Study Session</h3>
            <p className="text-xs text-[#525D56] dark:text-[#AABAB3] mt-0.5">
              Already finished reading offline? Record your minutes directly.
            </p>
          </div>

          <form onSubmit={handleManualLog} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={manualSubject}
                onChange={(e) => setManualSubject(e.target.value as SubjectId)}
                className="sm:col-span-2 w-full max-w-full min-w-0 px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
              >
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.nameEn})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={360}
                required
                value={manualMinutes}
                onChange={(e) => setManualMinutes(e.target.value)}
                placeholder="Minutes"
                className="px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-slate-400 dark:placeholder:text-[#83948E] rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-2">
              <input
                type="text"
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
                placeholder="e.g. Solved 43rd BCS Math & Mental Ability"
                className="flex-1 min-w-0 px-3 py-2.5 sm:py-2 text-sm border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] placeholder:text-slate-400 dark:placeholder:text-[#83948E] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
              />
              <button
                type="submit"
                disabled={savingManual}
                className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] rounded-xl sm:rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Log
              </button>
            </div>
            {logError && <p className="text-xs text-rose-700 dark:text-[#D2838E]">{logError}</p>}
          </form>

          <div className="pt-4 border-t border-[#CFD4C9] dark:border-[#2A3E48]">
            <div className="flex items-center justify-between text-xs text-[#525D56] dark:text-[#AABAB3] mb-3">
              <span>Cumulative Logged Study</span>
              <span className="font-mono-tabular font-semibold text-[#242B26] dark:text-[#68BC95]">
                {(summary.totalMins / 60).toFixed(1)} hrs total
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
              {BCS_SUBJECTS.map((sub) => {
                const mins = summary.bySubject[sub.id] ?? 0;
                return (
                  <div key={sub.id} className="flex items-center justify-between py-1">
                    <span className="text-[#3E4841] dark:text-[#AABAB3] truncate pr-2">{sub.shortCode}</span>
                    <span className="font-mono-tabular text-[#242B26] dark:text-[#D5DFDA] font-medium">{mins}m</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Session History */}
      <div className="bg-[#F2F3ED] dark:bg-[#18252B] border border-[#CFD4C9] dark:border-[#2A3E48] rounded-xl overflow-hidden">
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#CFD4C9] dark:border-[#2A3E48] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA]">Recent Study Sessions</h3>
          <span className="text-xs font-mono-tabular text-[#525D56] dark:text-[#83948E]">
            {sessions.length} entries
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#525D56] dark:text-[#83948E]">
            No study sessions logged yet. Start the focus timer or add your offline reading time.
          </div>
        ) : (
          <>
            {/* Mobile Session Card List */}
            <div className="sm:hidden divide-y divide-slate-200 dark:divide-[#2A3E48]">
              {sessions.map((ses) => (
                <div key={ses.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA]">
                        {SUBJECT_MAP[ses.subjectId]?.nameBn ?? ses.subjectId}
                      </span>
                      <span className="text-slate-400 dark:text-[#83948E]" aria-hidden="true">·</span>
                      <span className="text-xs font-mono-tabular font-semibold text-emerald-800 dark:text-[#68BC95]">
                        {ses.minutes} min
                      </span>
                    </div>
                    <p className="text-xs text-[#3E4841] dark:text-[#AABAB3] line-clamp-2">
                      {ses.note || 'Focused study session'}
                    </p>
                    <p className="text-[11px] font-mono-tabular text-[#525D56] dark:text-[#83948E]">
                      {ses.createdAt ? ses.createdAt.toDate().toLocaleDateString() : 'Just now'}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete study session"
                    onClick={() => void handleDeleteSession(ses.id)}
                    className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-[#324753] text-[#68736C] dark:text-[#83948E] hover:text-rose-700 dark:hover:text-[#D2838E] shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#CFD4C9] dark:border-[#2A3E48] text-xs text-[#525D56] dark:text-[#83948E] bg-[#E2E5DC] dark:bg-[#1E2E36]">
                    <th className="py-2.5 px-6 font-semibold">Subject</th>
                    <th className="py-2.5 px-4 font-semibold">Covered Note</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Duration</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Date</th>
                    <th className="py-2.5 px-6 font-semibold text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#2A3E48] text-sm">
                  {sessions.map((ses) => (
                    <tr key={ses.id} className="hover:bg-[#E2E5DC] dark:hover:bg-[#1E2E36]/70">
                      <td className="py-3 px-6 font-medium text-[#242B26] dark:text-[#D5DFDA]">
                        {SUBJECT_MAP[ses.subjectId]?.nameBn ?? ses.subjectId}
                      </td>
                      <td className="py-3 px-4 text-[#3E4841] dark:text-[#AABAB3]">
                        {ses.note || 'Focused study session'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-emerald-800 dark:text-[#68BC95]">
                        {ses.minutes} min
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-xs text-[#525D56] dark:text-[#83948E]">
                        {ses.createdAt ? ses.createdAt.toDate().toLocaleDateString() : 'Just now'}
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          type="button"
                          aria-label="Delete study session"
                          onClick={() => void handleDeleteSession(ses.id)}
                          className="text-[#68736C] dark:text-[#83948E] hover:text-rose-700 dark:hover:text-[#D2838E] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
