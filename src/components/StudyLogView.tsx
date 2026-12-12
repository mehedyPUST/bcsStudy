'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import { deleteStudySession, logStudySession } from '@/src/lib/bcsStore';
import { buildWeeklyStudyMomentum } from '@/src/lib/spacedRepetition';
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
import type { ModelTestResultRecord, StudySessionRecord, SubjectId } from '@/src/types/bcs';

interface StudyLogViewProps {
  sessions: StudySessionRecord[];
  modelTests?: ModelTestResultRecord[];
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function StudyLogView({ sessions, modelTests = [] }: StudyLogViewProps) {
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
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [logError, setLogError] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && secondsLeft === 0) {
      setRunning(false);
    }
  }, [running, secondsLeft]);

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
    setConfirmDeleteId(null);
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
      if (typeof s.createdAt?.toDate === 'function' && getDhakaDateKey(s.createdAt.toDate()) === todayStr) {
        todayMins += s.minutes;
      }
    });

    return { todayMins, totalMins, bySubject };
  }, [sessions]);

  const weeklyMomentum = useMemo(
    () => buildWeeklyStudyMomentum(sessions, modelTests),
    [sessions, modelTests]
  );

  const dailyGoal = profile?.dailyGoalMinutes ?? 240;
  const todayGoalPct = Math.min(100, Math.round((summary.todayMins / dailyGoal) * 100));
  const timerTotalSeconds = timerPresetMinutes * 60;
  const timerBlockPct =
    timerTotalSeconds > 0
      ? Math.min(100, Math.round(((timerTotalSeconds - secondsLeft) / timerTotalSeconds) * 100))
      : 0;
  const maxSubjectMins = useMemo(
    () => Math.max(1, ...BCS_SUBJECTS.map((s) => summary.bySubject[s.id] ?? 0)),
    [summary.bySubject]
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="hidden lg:flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            Focus Timer &amp; Study Log
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            Run timed deep-study blocks, log offline sessions, and monitor weekly focus distribution.
          </p>
        </div>
        <div className="text-xs font-mono-tabular text-[var(--ink-muted)] shrink-0">
          Today: {summary.todayMins}m / {dailyGoal}m ({todayGoalPct}%)
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Focus Timer Card */}
        <div className="lg:col-span-6 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] p-4 sm:p-6 space-y-5 sm:space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">Deep Study Timer</h3>
            <div className="bcs-slide-bar gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg">
              {[25, 50, 90].map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={timerPresetMinutes === m}
                  onClick={() => selectPreset(m)}
                  className={`px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-mono-tabular rounded-md transition-colors cursor-pointer ${
                    timerPresetMinutes === m
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] font-semibold'
                      : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div
            className={`py-6 px-4 rounded-xl border transition-colors text-center space-y-3 ${
              running
                ? 'bcs-card-emerald'
                : 'bg-[var(--bg-surface-soft)]/60 border-[var(--border-hairline)]'
            }`}
          >
            <div
              className={`font-mono-tabular text-5xl font-bold tracking-tight ${
                running ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-primary)]'
              }`}
            >
              {formatClock(secondsLeft)}
            </div>
            <div className="max-w-xs mx-auto space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-[var(--bg-canvas)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                  style={{ width: `${timerBlockPct}%` }}
                />
              </div>
              <p className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                Today: {summary.todayMins}m / {dailyGoal}m daily goal ({todayGoalPct}%)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={timerSubject}
              onChange={(e) => setTimerSubject(e.target.value as SubjectId)}
              aria-label="Study timer subject"
              className="w-full max-w-full min-w-0 px-3 py-2.5 sm:py-2 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            >
              {BCS_SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameBn}
                </option>
              ))}
            </select>
            <input
              type="text"
              aria-label="Timer session topic note"
              value={timerNote}
              onChange={(e) => setTimerNote(e.target.value)}
              placeholder="Topic covered (optional)"
              className="px-3 py-2.5 sm:py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="flex-1 sm:flex-initial min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-xl sm:rounded-lg transition-colors cursor-pointer"
              >
                {running ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
                {running ? 'Pause' : 'Start Timer'}
              </button>
              <button
                type="button"
                onClick={() => selectPreset(timerPresetMinutes)}
                className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-soft)] border border-[var(--border-strong)] hover:bg-[var(--bg-canvas)] rounded-xl sm:rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>

            <button
              type="button"
              disabled={savingTimer}
              onClick={handleSaveTimerSession}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] bg-[var(--accent-soft)] border border-[var(--accent-border)] hover:opacity-90 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              {savingTimer ? 'Logging...' : `Log ${elapsedMinutes}m`}
            </button>
          </div>
        </div>

        {/* Manual Log & Subject Distribution */}
        <div className="lg:col-span-6 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] p-4 sm:p-6 space-y-5 sm:space-y-6">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">Log Completed Study Session</h3>

          <form onSubmit={handleManualLog} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                aria-label="Manual log subject"
                value={manualSubject}
                onChange={(e) => setManualSubject(e.target.value as SubjectId)}
                className="sm:col-span-2 w-full max-w-full min-w-0 px-3 py-2 text-sm border border-[var(--border-strong)] rounded-lg bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              >
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.nameEn})
                  </option>
                ))}
              </select>
              <input
                type="number"
                aria-label="Study duration in minutes"
                min={1}
                max={360}
                required
                value={manualMinutes}
                onChange={(e) => setManualMinutes(e.target.value)}
                placeholder="Minutes"
                className="px-3 py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-2">
              <input
                type="text"
                aria-label="Manual session note"
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
                placeholder="e.g. Solved 43rd BCS Math & Mental Ability"
                className="flex-1 min-w-0 px-3 py-2.5 sm:py-2 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              />
              <button
                type="submit"
                disabled={savingManual}
                className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-xl sm:rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Log
              </button>
            </div>
            {logError && <p role="alert" className="text-xs text-rose-700 dark:text-rose-400">{logError}</p>}
          </form>

          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] mb-2.5">
                <span>7-Day Study Velocity</span>
                <span className="font-mono-tabular font-semibold text-[var(--accent-ink)]">
                  {weeklyMomentum.totalMinutes}m · {weeklyMomentum.activeDays}/7d
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5 items-end">
                {weeklyMomentum.days.map((day) => {
                  const barPct =
                    weeklyMomentum.maxMinutes > 0 && day.minutes > 0
                      ? Math.max(14, Math.round((day.minutes / weeklyMomentum.maxMinutes) * 100))
                      : day.mockCount > 0
                        ? 22
                        : 6;
                  return (
                    <div
                      key={day.dateKey}
                      title={`${day.label}: ${day.minutes}m · ${day.mockCount} mock(s)`}
                      className="flex flex-col items-center gap-1"
                    >
                      <div className="w-full h-14 flex items-end bg-[var(--bg-surface-soft)]/50 rounded-md px-1 pb-1">
                        <div
                          className={`w-full rounded-[3px] transition-all ${
                            day.minutes > 0 || day.mockCount > 0
                              ? day.isToday
                                ? 'bg-[var(--accent-primary)]'
                                : 'bg-[var(--accent-primary)]/65'
                              : 'bg-[var(--border-hairline)]'
                          }`}
                          style={{ height: `${barPct}%` }}
                        />
                      </div>
                      <span
                        className={`text-[10px] font-mono-tabular ${
                          day.isToday
                            ? 'font-bold text-[var(--accent-ink)]'
                            : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-hairline)]">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] mb-3">
                <span>Cumulative Logged Study</span>
                <span className="font-mono-tabular font-semibold text-[var(--accent-ink)]">
                  {(summary.totalMins / 60).toFixed(1)} hrs total
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                {BCS_SUBJECTS.map((sub) => {
                  const mins = summary.bySubject[sub.id] ?? 0;
                  const barPct = mins > 0 ? Math.max(6, Math.round((mins / maxSubjectMins) * 100)) : 0;
                  return (
                    <div key={sub.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[var(--ink-secondary)] truncate pr-2">{sub.shortCode}</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] font-medium">{mins}m</span>
                      </div>
                      <div className="h-1 w-full rounded-full bg-[var(--bg-surface-soft)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Session History */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] overflow-hidden">
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">Recent Study Sessions</h3>
          <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
            {sessions.length} entries
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
            No study sessions logged yet. Start the focus timer or add your offline reading time.
          </div>
        ) : (
          <>
            {/* Mobile Session Card List */}
            <div className="sm:hidden divide-y divide-[var(--border-hairline)]">
              {sessions.map((ses) => (
                <div key={ses.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {SUBJECT_MAP[ses.subjectId]?.nameBn ?? ses.subjectId}
                      </span>
                      <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
                      <span className="text-xs font-mono-tabular font-semibold text-[var(--accent-ink)]">
                        {ses.minutes} min
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] line-clamp-2">
                      {ses.note || 'Focused study session'}
                    </p>
                    <p className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                      {typeof ses.createdAt?.toDate === 'function' ? ses.createdAt.toDate().toLocaleDateString() : 'Just now'}
                    </p>
                  </div>
                  {confirmDeleteId === ses.id ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleDeleteSession(ses.id)}
                        className="h-9 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label="Delete study session"
                      onClick={() => setConfirmDeleteId(ses.id)}
                      className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] text-[var(--ink-muted)] hover:text-rose-700 dark:hover:text-rose-400 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-xs text-[var(--ink-muted)] bg-[var(--bg-surface-soft)]">
                    <th className="py-2.5 px-6 font-semibold">Subject</th>
                    <th className="py-2.5 px-4 font-semibold">Covered Note</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Duration</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Date</th>
                    <th className="py-2.5 px-6 font-semibold text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
                  {sessions.map((ses) => (
                    <tr key={ses.id} className="hover:bg-[var(--bg-surface-soft)]/70">
                      <td className="py-3 px-6 font-medium text-[var(--ink-primary)]">
                        {SUBJECT_MAP[ses.subjectId]?.nameBn ?? ses.subjectId}
                      </td>
                      <td className="py-3 px-4 text-[var(--ink-secondary)]">
                        {ses.note || 'Focused study session'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[var(--accent-ink)]">
                        {ses.minutes} min
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-xs text-[var(--ink-muted)]">
                        {typeof ses.createdAt?.toDate === 'function' ? ses.createdAt.toDate().toLocaleDateString() : 'Just now'}
                      </td>
                      <td className="py-3 px-6 text-right">
                        {confirmDeleteId === ses.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDeleteSession(ses.id)}
                              className="px-2 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label="Delete study session"
                            onClick={() => setConfirmDeleteId(ses.id)}
                            className="text-[var(--ink-muted)] hover:text-rose-700 dark:hover:text-rose-400 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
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
