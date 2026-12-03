'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import {
  deleteModelTestResult,
  recordQuestionAttempt,
  saveModelTestResult,
} from '@/src/lib/bcsStore';
import { useAuth } from '@/src/contexts/AuthContext';
import type {
  BcsBatchGroup,
  McqQuestion,
  ModelTestMode,
  ModelTestResultRecord,
  QuestionProgressRecord,
  SubjectId,
} from '@/src/types/bcs';

interface ModelTestViewProps {
  allQuestions: McqQuestion[];
  questionProgress: Record<string, QuestionProgressRecord>;
  modelTests: ModelTestResultRecord[];
}

type ExamPhase = 'setup' | 'running' | 'summary';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ModelTestView({
  allQuestions,
  questionProgress,
  modelTests,
}: ModelTestViewProps) {
  const { user } = useAuth();
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [mode, setMode] = useState<ModelTestMode>('full_mock');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [batchFilter, setBatchFilter] = useState<'all' | BcsBatchGroup>('all');
  const [questionCount, setQuestionCount] = useState<number>(25);
  const [durationMinutes, setDurationMinutes] = useState<number>(20);

  const [examQuestions, setExamQuestions] = useState<McqQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const submitRef = useRef<() => Promise<void>>(async () => {});

  const availablePool = useMemo(() => {
    const base =
      batchFilter === 'all'
        ? allQuestions
        : allQuestions.filter((q) => q.batchGroup === batchFilter);

    if (mode === 'mistake_drill') {
      return base.filter((q) => {
        const prog = questionProgress[q.id];
        return prog?.lastWrong || prog?.bookmarked;
      });
    }
    if (mode === 'subject_test' && subjectFilter !== 'all') {
      return base.filter((q) => q.subjectId === subjectFilter);
    }
    return base;
  }, [allQuestions, batchFilter, mode, subjectFilter, questionProgress]);

  const handleStartTest = () => {
    if (availablePool.length === 0) return;
    const count = Math.min(questionCount, availablePool.length);
    const picked = shuffleArray(availablePool).slice(0, count);
    setExamQuestions(picked);
    setAnswers({});
    setActiveIdx(0);
    const totalSecs = Math.max(60, durationMinutes * 60);
    setSecondsLeft(totalSecs);
    setElapsedSeconds(0);
    setPhase('running');
  };

  const computeScore = () => {
    let answeredCount = 0;
    let correctCount = 0;
    let wrongCount = 0;
    examQuestions.forEach((q) => {
      const chosen = answers[q.id];
      if (chosen !== undefined) {
        answeredCount += 1;
        if (chosen === q.correctIndex) {
          correctCount += 1;
        } else {
          wrongCount += 1;
        }
      }
    });
    const score = Number((correctCount - wrongCount * 0.5).toFixed(2));
    return { answeredCount, correctCount, wrongCount, score };
  };

  const handleSubmitExam = async () => {
    if (!user || submitting || phase !== 'running') return;
    setSubmitting(true);
    try {
      const { answeredCount, correctCount, wrongCount, score } = computeScore();
      const title =
        mode === 'full_mock'
          ? `Mixed BCS Mock (${examQuestions.length} Qs)`
          : mode === 'mistake_drill'
          ? `Mistake & Saved Drill (${examQuestions.length} Qs)`
          : `${SUBJECT_MAP[subjectFilter as SubjectId]?.nameEn ?? 'Subject'} Test`;

      await saveModelTestResult(user.uid, {
        title,
        mode,
        subjectFilter: mode === 'subject_test' ? subjectFilter : 'all',
        totalQuestions: examQuestions.length,
        answeredCount,
        correctCount,
        wrongCount,
        score,
        durationSeconds: elapsedSeconds,
      });

      // Update per-question progress for answered questions
      await Promise.all(
        examQuestions.map((q) => {
          const chosen = answers[q.id];
          if (chosen === undefined) return Promise.resolve();
          return recordQuestionAttempt(
            user.uid,
            q.id,
            q.subjectId,
            chosen === q.correctIndex,
            questionProgress[q.id]
          );
        })
      );

      setPhase('summary');
    } finally {
      setSubmitting(false);
    }
  };

  submitRef.current = handleSubmitExam;

  useEffect(() => {
    if (phase !== 'running') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          void submitRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  if (phase === 'running' && examQuestions.length > 0) {
    const activeQ = examQuestions[activeIdx];
    const answeredTotal = Object.keys(answers).length;

    return (
      <div className="space-y-6">
        {/* Live Exam Header */}
        <div className="bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">
              BCS Negative Marking: +1.00 right · -0.50 wrong
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Question {activeIdx + 1} of {examQuestions.length}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono-tabular text-sm font-semibold ${
                secondsLeft < 60
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitExam}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {submitting ? 'Submitting...' : `Submit Test (${answeredTotal}/${examQuestions.length})`}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question Stage */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="text-xs text-slate-500">
              <span>{SUBJECT_MAP[activeQ.subjectId]?.nameBn}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{activeQ.source}</span>
            </div>

            <h3 className="text-lg font-semibold text-slate-900 leading-relaxed">
              {activeQ.question}
            </h3>

            <div className="space-y-3">
              {activeQ.options.map((opt, idx) => {
                const selected = answers[activeQ.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({
                        ...prev,
                        [activeQ.id]: idx,
                      }))
                    }
                    className={`w-full px-4 py-3.5 text-left text-sm border rounded-lg transition-colors flex items-baseline gap-3 cursor-pointer ${
                      selected
                        ? 'bg-emerald-50 border-emerald-700 text-emerald-950 font-medium'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                      ({OPTION_LABELS[idx]})
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeIdx === 0}
                  onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                {answers[activeQ.id] !== undefined && (
                  <button
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => {
                        const next = { ...prev };
                        delete next[activeQ.id];
                        return next;
                      })
                    }
                    className="px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Clear choice
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={activeIdx >= examQuestions.length - 1}
                onClick={() =>
                  setActiveIdx((i) => Math.min(examQuestions.length - 1, i + 1))
                }
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 rounded-lg cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>

          {/* Question Navigator Grid */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 self-start">
            <h4 className="text-xs font-semibold text-slate-700 mb-3">
              OMR Question Palette
            </h4>
            <div className="grid grid-cols-5 gap-2">
              {examQuestions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isCurrent = idx === activeIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`h-9 text-xs font-mono-tabular font-medium rounded-lg border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : isAnswered
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono-tabular">
              <span>Answered: {answeredTotal}</span>
              <span>Skipped: {examQuestions.length - answeredTotal}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const { answeredCount, correctCount, wrongCount, score } = computeScore();
    const skippedCount = examQuestions.length - answeredCount;
    const accuracy =
      answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs text-emerald-800 font-medium">Model Test Submitted</p>
              <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                Exam Scorecard & Solution Review
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors self-start sm:self-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New Model Test
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-6">
            <div>
              <div className="text-xs text-slate-500">Net BCS Score</div>
              <div className="font-mono-tabular text-2xl font-bold text-emerald-800 mt-1">
                {score} / {examQuestions.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Correct (+1)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                {correctCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Wrong (-0.50)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-rose-700 mt-1">
                {wrongCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Skipped (0)</div>
              <div className="font-mono-tabular text-2xl font-semibold text-slate-600 mt-1">
                {skippedCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Accuracy</div>
              <div className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                {accuracy}%
              </div>
            </div>
          </div>
        </div>

        {/* Full Answer Review */}
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {examQuestions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            const isSkipped = chosen === undefined;
            return (
              <div key={q.id} className="p-6 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="text-xs text-slate-500">
                    <span className="font-mono-tabular">Q{idx + 1}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{SUBJECT_MAP[q.subjectId]?.nameBn}</span>
                  </div>
                  {isSkipped ? (
                    <span className="text-xs font-medium text-slate-500">Skipped (0.00)</span>
                  ) : isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Correct (+1.00)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
                      <XCircle className="w-3.5 h-3.5" />
                      Wrong (-0.50)
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-semibold text-slate-900">{q.question}</h4>

                <div className="text-xs space-y-1">
                  <p className="text-emerald-900">
                    <span className="font-semibold">Correct Answer:</span> ({OPTION_LABELS[q.correctIndex]}){' '}
                    {q.options[q.correctIndex]}
                  </p>
                  {!isSkipped && !isCorrect && (
                    <p className="text-rose-800">
                      <span className="font-semibold">Your Answer:</span> ({OPTION_LABELS[chosen]}){' '}
                      {q.options[chosen]}
                    </p>
                  )}
                  <p className="text-slate-600 pt-1 leading-relaxed">{q.explanation}</p>
                  {q.updatedNote && (
                    <p className="text-emerald-900 pt-1 leading-relaxed">
                      <span className="font-semibold">Updated Answer Note:</span> {q.updatedNote}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Timed BCS Model Test Simulator
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Configure a timed exam with authentic PSC negative marking (+1.00 / -0.50).
        </p>
      </div>

      {/* Test Configurator */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(
            [
              {
                id: 'full_mock',
                title: 'Mixed BCS Mock',
                desc: 'Randomized across all 10 BCS subjects',
              },
              {
                id: 'subject_test',
                title: 'Subject-Wise Test',
                desc: 'Focused assessment on a single subject',
              },
              {
                id: 'mistake_drill',
                title: 'Mistake & Saved Drill',
                desc: 'Re-test your previously wrong & bookmarked Qs',
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`p-4 text-left border rounded-xl transition-colors cursor-pointer ${
                mode === item.id
                  ? 'border-emerald-700 bg-emerald-50/50'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="text-sm font-semibold text-slate-900">{item.title}</div>
              <div className="text-xs text-slate-500 mt-1">{item.desc}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block">
            <span className="text-xs font-medium text-slate-600">BCS Archive Cycle</span>
            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value as 'all' | BcsBatchGroup)}
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="all">All Cycles (10th–50th BCS)</option>
              <option value="45th-50th">45th–50th BCS (Updated)</option>
              <option value="35th-44th">35th–44th BCS</option>
              <option value="10th-34th">10th–34th BCS</option>
            </select>
          </label>

          {mode === 'subject_test' && (
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Select Subject</span>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value as SubjectId | 'all')}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="all">All Subjects</option>
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.nameEn})
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="block">
            <span className="text-xs font-medium text-slate-600">
              Questions (Available: {availablePool.length})
            </span>
            <input
              type="number"
              min={1}
              max={Math.max(1, availablePool.length)}
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value) || 10)}
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-600">Time Limit (Minutes)</span>
            <input
              type="number"
              min={1}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value) || 10)}
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200">
          <div className="text-xs text-slate-500">
            {availablePool.length === 0
              ? 'No questions in this selection yet. Practice questions or switch mode.'
              : `Ready with ${Math.min(questionCount, availablePool.length)} questions · ${durationMinutes} min timer`}
          </div>
          <button
            type="button"
            disabled={availablePool.length === 0}
            onClick={handleStartTest}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Start Model Test
          </button>
        </div>
      </div>

      {/* Model Test History Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Past Model Test History</h3>
          <span className="text-xs font-mono-tabular text-slate-500">
            {modelTests.length} attempts
          </span>
        </div>

        {modelTests.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            Completed model test scores and accuracy logs will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 bg-slate-50">
                  <th className="py-2.5 px-6 font-medium">Test Session</th>
                  <th className="py-2.5 px-4 font-medium text-right">Right / Wrong</th>
                  <th className="py-2.5 px-4 font-medium text-right">Net Score</th>
                  <th className="py-2.5 px-4 font-medium text-right">Time</th>
                  <th className="py-2.5 px-6 font-medium text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {modelTests.map((mt) => (
                  <tr key={mt.id} className="hover:bg-slate-50">
                    <td className="py-3 px-6">
                      <div className="font-medium text-slate-900">{mt.title}</div>
                      <div className="text-xs text-slate-500">
                        {mt.createdAt
                          ? mt.createdAt.toDate().toLocaleDateString()
                          : 'Just now'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-slate-700">
                      {mt.correctCount} / {mt.wrongCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-emerald-800">
                      {mt.score} / {mt.totalQuestions}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-slate-500">
                      {formatTimer(mt.durationSeconds)}
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button
                        type="button"
                        aria-label="Delete model test record"
                        onClick={() => user && deleteModelTestResult(user.uid, mt.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
