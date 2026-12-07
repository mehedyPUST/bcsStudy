'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookmarkCheck,
  Calculator,
  CalendarCheck,
  Check,
  CheckCircle2,
  ClipboardPlus,
  FileCheck2,
  Play,
  Target,
  Timer,
} from 'lucide-react';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import { useAuth } from '@/src/contexts/AuthContext';
import { BCS_SUBJECTS, BCS_SYLLABUS_TOPICS } from '@/src/data/bcsData';
import { createStudyTask } from '@/src/lib/bcsStore';
import {
  EXAM_BLUEPRINTS,
  sampleQuestionsByWeights,
  type ExamBlueprint,
} from '@/src/lib/examBlueprints';
import { getDhakaDateKey } from '@/src/lib/validation';
import { isRecentAffairsQuestion } from '@/src/lib/questionClassification';
import type { JobPrepRouteState } from '@/src/lib/workspaceRoutes';
import type {
  AppView,
  McqQuestion,
  ModelTestResultRecord,
  QuestionProgressRecord,
  StudyTaskRecord,
  SubjectId,
  SyllabusProgressRecord,
} from '@/src/types/bcs';

interface JobPrepViewProps {
  allQuestions: McqQuestion[];
  syllabusProgress: Record<string, SyllabusProgressRecord>;
  questionProgress: Record<string, QuestionProgressRecord>;
  modelTests: ModelTestResultRecord[];
  tasks: StudyTaskRecord[];
  initialTrack?: string;
  onUrlSync?: (next: JobPrepRouteState, options?: { replace?: boolean }) => void;
  onNavigate: (
    view: AppView,
    subjectFilter?: SubjectId | 'all',
    mode?: 'all' | 'bookmarked' | 'mistakes' | 'custom'
  ) => void;
  onLaunchPracticeSet: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest: (questions: McqQuestion[], label: string) => void;
}

const DOB_STORAGE_KEY = 'bcs_prep_job_dob_v1';
const TRACK_STORAGE_KEY = 'bcs_prep_job_track_v1';

interface SubjectTrackMetric {
  subjectId: SubjectId;
  nameBn: string;
  nameEn: string;
  shortCode: string;
  weightMarks: number;
  poolCount: number;
  unattemptedCount: number;
  syllabusPct: number;
  accuracyPct: number | null;
  attempts: number;
  readinessPct: number;
  projectedMarks: number;
  gapMarks: number;
}

interface ExactAgeResult {
  valid: boolean;
  error?: string;
  years: number;
  months: number;
  days: number;
  withinMaxLimit: boolean;
  meetsMinAge: boolean;
  excessYears: number;
  excessMonths: number;
  excessDays: number;
}

function getDefaultPenaltyForBlueprint(blueprintId: string): number {
  if (
    blueprintId.startsWith('bank-') ||
    blueprintId.startsWith('primary-') ||
    blueprintId.startsWith('ntrca-')
  ) {
    return 0.25;
  }
  return 0.5;
}

function getBlueprintPool(
  blueprint: ExamBlueprint,
  activeQuestions: McqQuestion[]
): McqQuestion[] {
  if (blueprint.recommendedStream === 'all') {
    return activeQuestions;
  }

  const streamPool = activeQuestions.filter(
    (q) => q.batchGroup === blueprint.recommendedStream
  );
  if (streamPool.length === 0) {
    return activeQuestions;
  }

  const keywordMatcher =
    blueprint.id === 'bank-preli-100'
      ? /bank|ব্যাংক|sonali|janata|agrani|rupali|bb\b|combined/i
      : blueprint.id === 'primary-dpe-75'
        ? /primary|প্রাথমিক|dpe|সহকারী শিক্ষক/i
        : blueprint.id === 'ntrca-preli-100'
          ? /ntrca|নিবন্ধন/i
          : null;

  if (!keywordMatcher) {
    return streamPool.length >= blueprint.questionCount ? streamPool : activeQuestions;
  }

  const focused = streamPool.filter((q) =>
    keywordMatcher.test(`${q.bcsBatch ?? ''} ${q.source ?? ''}`)
  );
  if (focused.length >= blueprint.questionCount) {
    return focused;
  }

  const focusedIds = new Set(focused.map((q) => q.id));
  const combined = [...focused, ...streamPool.filter((q) => !focusedIds.has(q.id))];
  if (combined.length >= blueprint.questionCount) {
    return combined;
  }
  const combinedIds = new Set(combined.map((q) => q.id));
  return [...combined, ...activeQuestions.filter((q) => !combinedIds.has(q.id))];
}

function parseIsoDateParts(dateStr: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function calculateExactCalendarAge(
  dobStr: string,
  cutoffStr: string,
  maxAgeYears: number
): ExactAgeResult {
  const dob = parseIsoDateParts(dobStr);
  const cutoff = parseIsoDateParts(cutoffStr);
  if (!dob || !cutoff) {
    return {
      valid: false,
      error: 'Enter valid dates for both Date of Birth and Circular Cut-off Date.',
      years: 0,
      months: 0,
      days: 0,
      withinMaxLimit: false,
      meetsMinAge: false,
      excessYears: 0,
      excessMonths: 0,
      excessDays: 0,
    };
  }

  const dobUtc = Date.UTC(dob.year, dob.month - 1, dob.day);
  const cutoffUtc = Date.UTC(cutoff.year, cutoff.month - 1, cutoff.day);
  if (dobUtc > cutoffUtc) {
    return {
      valid: false,
      error: 'Date of Birth cannot be later than the Circular Cut-off Date.',
      years: 0,
      months: 0,
      days: 0,
      withinMaxLimit: false,
      meetsMinAge: false,
      excessYears: 0,
      excessMonths: 0,
      excessDays: 0,
    };
  }

  let years = cutoff.year - dob.year;
  let months = cutoff.month - dob.month;
  let days = cutoff.day - dob.day;

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(Date.UTC(cutoff.year, cutoff.month - 1, 0)).getUTCDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const withinMaxLimit =
    years < maxAgeYears || (years === maxAgeYears && months === 0 && days === 0);
  const meetsMinAge = years >= 18;

  let excessYears = 0;
  let excessMonths = 0;
  let excessDays = 0;
  if (!withinMaxLimit) {
    excessYears = years - maxAgeYears;
    excessMonths = months;
    excessDays = days;
  }

  return {
    valid: true,
    years,
    months,
    days,
    withinMaxLimit,
    meetsMinAge,
    excessYears,
    excessMonths,
    excessDays,
  };
}

export function JobPrepView({
  allQuestions,
  syllabusProgress,
  questionProgress,
  modelTests,
  tasks,
  initialTrack,
  onUrlSync,
  onNavigate,
  onLaunchPracticeSet,
  onLaunchModelTest,
}: JobPrepViewProps) {
  const { user } = useAuth();
  const [selectedTrackId, setSelectedTrackId] = useState<string>(() => {
    if (initialTrack && EXAM_BLUEPRINTS.some((b) => b.id === initialTrack)) {
      return initialTrack;
    }
    return EXAM_BLUEPRINTS[0]?.id ?? 'bcs-official-200';
  });

  useEffect(() => {
    if (initialTrack && EXAM_BLUEPRINTS.some((b) => b.id === initialTrack)) {
      setSelectedTrackId(initialTrack);
      return;
    }
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(TRACK_STORAGE_KEY);
      if (saved && EXAM_BLUEPRINTS.some((b) => b.id === saved)) {
        setSelectedTrackId(saved);
      }
    }
  }, [initialTrack]);

  const activeBlueprint = useMemo(
    () => EXAM_BLUEPRINTS.find((b) => b.id === selectedTrackId) ?? EXAM_BLUEPRINTS[0],
    [selectedTrackId]
  );

  const handleSelectTrack = (trackId: string) => {
    setSelectedTrackId(trackId);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(TRACK_STORAGE_KEY, trackId);
    }
    onUrlSync?.({ track: trackId }, { replace: false });
  };

  // Active (non-trashed, non-purged, non-recent) questions & progress lookup
  const activeQuestions = useMemo(
    () =>
      allQuestions.filter((q) => {
        if (isRecentAffairsQuestion(q)) return false;
        const qp = questionProgress[q.id];
        return !qp?.trashed && !qp?.purged;
      }),
    [allQuestions, questionProgress]
  );

  const unattemptedIds = useMemo(() => {
    const set = new Set<string>();
    for (const q of activeQuestions) {
      if ((questionProgress[q.id]?.attempts ?? 0) === 0) {
        set.add(q.id);
      }
    }
    return set;
  }, [activeQuestions, questionProgress]);

  const trackPool = useMemo(
    () => getBlueprintPool(activeBlueprint, activeQuestions),
    [activeBlueprint, activeQuestions]
  );

  // Per-subject readiness metrics weighted by activeBlueprint (single-pass pre-bucketing)
  const trackAnalysis = useMemo(() => {
    const topicAggBySub = new Map<SubjectId, { count: number; weightSum: number }>();
    for (let i = 0; i < BCS_SYLLABUS_TOPICS.length; i++) {
      const t = BCS_SYLLABUS_TOPICS[i];
      let agg = topicAggBySub.get(t.subjectId);
      if (!agg) {
        agg = { count: 0, weightSum: 0 };
        topicAggBySub.set(t.subjectId, agg);
      }
      agg.count += 1;
      const st = syllabusProgress[t.id]?.status ?? 'not_started';
      if (st === 'mastered') agg.weightSum += 1;
      else if (st === 'revised') agg.weightSum += 0.85;
      else if (st === 'in_progress') agg.weightSum += 0.4;
    }

    const progressAggBySub = new Map<SubjectId, { attempts: number; correctCount: number }>();
    const progressValues = Object.values(questionProgress);
    for (let i = 0; i < progressValues.length; i++) {
      const qp = progressValues[i];
      if (qp.trashed || qp.purged) continue;
      let agg = progressAggBySub.get(qp.subjectId);
      if (!agg) {
        agg = { attempts: 0, correctCount: 0 };
        progressAggBySub.set(qp.subjectId, agg);
      }
      agg.attempts += qp.attempts;
      agg.correctCount += qp.correctCount;
    }

    const poolAggBySub = new Map<SubjectId, { total: number; unattempted: number }>();
    for (let i = 0; i < trackPool.length; i++) {
      const q = trackPool[i];
      let agg = poolAggBySub.get(q.subjectId);
      if (!agg) {
        agg = { total: 0, unattempted: 0 };
        poolAggBySub.set(q.subjectId, agg);
      }
      agg.total += 1;
      if (unattemptedIds.has(q.id)) {
        agg.unattempted += 1;
      }
    }

    const rows: SubjectTrackMetric[] = [];
    let totalWeight = 0;
    let totalProjected = 0;

    for (let i = 0; i < BCS_SUBJECTS.length; i++) {
      const sub = BCS_SUBJECTS[i];
      const weightMarks = activeBlueprint.weights[sub.id] ?? 0;
      if (weightMarks <= 0) continue;

      const tAgg = topicAggBySub.get(sub.id);
      const topicRatio = tAgg && tAgg.count > 0 ? tAgg.weightSum / tAgg.count : 0;

      const pAgg = progressAggBySub.get(sub.id);
      const attempts = pAgg?.attempts ?? 0;
      const correctCount = pAgg?.correctCount ?? 0;
      const accRatio = attempts > 0 ? correctCount / attempts : null;

      const readiness =
        accRatio !== null ? 0.55 * topicRatio + 0.45 * accRatio : topicRatio;
      const projectedMarks = readiness * weightMarks;
      const gapMarks = Math.max(0, weightMarks - projectedMarks);

      const qAgg = poolAggBySub.get(sub.id);

      totalWeight += weightMarks;
      totalProjected += projectedMarks;

      rows.push({
        subjectId: sub.id,
        nameBn: sub.nameBn,
        nameEn: sub.nameEn,
        shortCode: sub.shortCode,
        weightMarks,
        poolCount: qAgg?.total ?? 0,
        unattemptedCount: qAgg?.unattempted ?? 0,
        syllabusPct: Math.round(topicRatio * 100),
        accuracyPct: accRatio !== null ? Math.round(accRatio * 100) : null,
        attempts,
        readinessPct: Math.round(readiness * 100),
        projectedMarks: Number(projectedMarks.toFixed(1)),
        gapMarks: Number(gapMarks.toFixed(1)),
      });
    }

    const weakestFirst = [...rows].sort((a, b) => b.gapMarks - a.gapMarks);
    const safeCutoff = Math.round(activeBlueprint.questionCount * activeBlueprint.cutOffRatio);
    const readinessPct = totalWeight > 0 ? Math.round((totalProjected / totalWeight) * 100) : 0;
    const projectedScore = Number(totalProjected.toFixed(1));
    const cutoffDelta = Number((projectedScore - safeCutoff).toFixed(1));

    return {
      rows,
      weakestFirst,
      topPriority: weakestFirst[0] ?? null,
      totalWeight,
      safeCutoff,
      readinessPct,
      projectedScore,
      cutoffDelta,
    };
  }, [activeBlueprint, syllabusProgress, questionProgress, trackPool, unattemptedIds]);

  // Real Smart Daily Revision Queues
  const revisionQueues = useMemo(() => {
    const mistakes: McqQuestion[] = [];
    const bookmarked: McqQuestion[] = [];
    const amended: McqQuestion[] = [];

    for (const q of activeQuestions) {
      const qp = questionProgress[q.id];
      if (qp?.lastWrong) mistakes.push(q);
      if (qp?.bookmarked) bookmarked.push(q);
      if (q.updatedNote && q.updatedNote.trim().length > 0) amended.push(q);
    }

    const weakSprint = sampleQuestionsByWeights(
      trackPool,
      Math.min(25, trackPool.length),
      activeBlueprint.weights,
      unattemptedIds
    );

    return {
      weakSprint,
      mistakes,
      amended,
      bookmarked,
    };
  }, [activeQuestions, questionProgress, trackPool, activeBlueprint.weights, unattemptedIds]);

  // Task creation helper (uses existing deployed studyTasks collection)
  const [taskFeedback, setTaskFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [addingTaskSubject, setAddingTaskSubject] = useState<SubjectId | null>(null);

  const handleAddFocusTask = async (subject: SubjectTrackMetric) => {
    if (!user || addingTaskSubject) return;
    setTaskFeedback(null);
    setAddingTaskSubject(subject.subjectId);
    const todayStr = getDhakaDateKey();
    const taskTitle = `${activeBlueprint.title}: Revise ${subject.nameEn} (${subject.weightMarks} marks weight)`;

    const duplicateExists = tasks.some(
      (t) =>
        !t.completed &&
        t.subjectId === subject.subjectId &&
        t.title.toLowerCase() === taskTitle.toLowerCase()
    );
    if (duplicateExists) {
      setAddingTaskSubject(null);
      setTaskFeedback({
        type: 'success',
        message: `"${subject.shortCode}" revision task is already on today's checklist.`,
      });
      return;
    }

    try {
      await createStudyTask(user.uid, {
        subjectId: subject.subjectId,
        title: taskTitle,
        dueDate: todayStr,
      });
      setTaskFeedback({
        type: 'success',
        message: `Added ${subject.nameEn} (${activeBlueprint.title}) to today's checklist.`,
      });
    } catch (err) {
      setTaskFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not add task to study checklist.',
      });
    } finally {
      setAddingTaskSubject(null);
    }
  };

  // Negative-Marking & Safe-Attempt Simulator state
  const [penaltyPerWrong, setPenaltyPerWrong] = useState<number>(() =>
    getDefaultPenaltyForBlueprint(activeBlueprint.id)
  );
  const [simAttempted, setSimAttempted] = useState<number>(() =>
    Math.round(activeBlueprint.questionCount * 0.8)
  );
  const [simAccuracyPct, setSimAccuracyPct] = useState<number>(80);
  const [simTargetScore, setSimTargetScore] = useState<number>(() =>
    Math.round(activeBlueprint.questionCount * activeBlueprint.cutOffRatio)
  );

  useEffect(() => {
    setPenaltyPerWrong(getDefaultPenaltyForBlueprint(activeBlueprint.id));
    setSimAttempted(Math.round(activeBlueprint.questionCount * 0.8));
    setSimTargetScore(Math.round(activeBlueprint.questionCount * activeBlueprint.cutOffRatio));
  }, [activeBlueprint.id, activeBlueprint.questionCount, activeBlueprint.cutOffRatio]);

  const simMetrics = useMemo(() => {
    const safeAttempted = Math.min(activeBlueprint.questionCount, Math.max(1, simAttempted));
    const expectedCorrect = Math.round((safeAttempted * simAccuracyPct) / 100);
    const expectedWrong = Math.max(0, safeAttempted - expectedCorrect);
    const penaltyLost = Number((expectedWrong * penaltyPerWrong).toFixed(2));
    const netScore = Number((expectedCorrect - penaltyLost).toFixed(2));
    const margin = Number((netScore - simTargetScore).toFixed(2));
    const maxWrongAllowed =
      safeAttempted >= simTargetScore
        ? Math.max(0, Math.floor((safeAttempted - simTargetScore) / (1 + penaltyPerWrong)))
        : 0;
    const minCorrectNeeded = Math.min(
      safeAttempted,
      Math.max(0, Math.ceil((simTargetScore + safeAttempted * penaltyPerWrong) / (1 + penaltyPerWrong)))
    );

    return {
      safeAttempted,
      expectedCorrect,
      expectedWrong,
      penaltyLost,
      netScore,
      margin,
      maxWrongAllowed,
      minCorrectNeeded,
      skipped: activeBlueprint.questionCount - safeAttempted,
    };
  }, [activeBlueprint.questionCount, simAttempted, simAccuracyPct, penaltyPerWrong, simTargetScore]);

  // Circular Age & Eligibility Calculator state
  const [dobInput, setDobInput] = useState<string>('1998-06-15');
  const [cutoffDateInput, setCutoffDateInput] = useState<string>(() => getDhakaDateKey());
  const [ageLimitYears, setAgeLimitYears] = useState<number>(32);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedDob = window.localStorage.getItem(DOB_STORAGE_KEY);
      if (savedDob && parseIsoDateParts(savedDob)) {
        setDobInput(savedDob);
      }
    }
  }, []);

  const handleDobChange = (val: string) => {
    setDobInput(val);
    if (typeof window !== 'undefined' && parseIsoDateParts(val)) {
      window.localStorage.setItem(DOB_STORAGE_KEY, val);
    }
  };

  const ageResult = useMemo(
    () => calculateExactCalendarAge(dobInput, cutoffDateInput, ageLimitYears),
    [dobInput, cutoffDateInput, ageLimitYears]
  );

  // Recent mock tests matching/overall
  const recentMockSummary = useMemo(() => {
    if (modelTests.length === 0) return null;
    const latest = modelTests[0];
    const pct =
      latest.totalQuestions > 0
        ? Math.round(Math.max(0, (latest.score / latest.totalQuestions) * 100))
        : 0;
    return {
      count: modelTests.length,
      latestTitle: latest.title,
      latestScore: latest.score,
      latestTotal: latest.totalQuestions,
      latestPct: pct,
    };
  }, [modelTests]);

  const handleLaunchBlueprintMock = () => {
    const sampled = sampleQuestionsByWeights(
      trackPool,
      Math.min(activeBlueprint.questionCount, trackPool.length),
      activeBlueprint.weights,
      unattemptedIds
    );
    if (sampled.length === 0) return;
    onLaunchModelTest(sampled, `${activeBlueprint.title} · Blueprint Mock`);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Desktop Page Title */}
      <div className="hidden lg:flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            Job Prep Hub &amp; Exam Readiness
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            Compare your live readiness across BCS, PSC Non-Cadre, Bank, Primary, and NTRCA tracks, drill priority queues, and plan exam-day attempts.
          </p>
        </div>
        <div className="text-xs font-mono-tabular text-[var(--ink-muted)] shrink-0">
          {activeQuestions.length.toLocaleString()} Active MCQs
          {recentMockSummary ? ` · ${recentMockSummary.count} Mocks Logged` : ''}
        </div>
      </div>

      {/* SECTION 1: Multi-Exam Job Track Selector & Readiness Analyzer */}
      <SurfaceCard
        as="section"
        hue="neutral"
        aria-label="Target job exam track readiness"
        className="rounded-xl border p-4 sm:p-5 space-y-5"
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[var(--ink-primary)]">
                01. Target Job Exam Readiness
              </h3>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                Select a Bangladesh government or bank exam track to measure projected marks against its safe cut-off.
              </p>
            </div>
            {recentMockSummary && (
              <div className="text-xs font-mono-tabular text-[var(--ink-secondary)] shrink-0">
                Latest Mock: {recentMockSummary.latestScore}/{recentMockSummary.latestTotal} ({recentMockSummary.latestPct}%)
              </div>
            )}
          </div>

          {/* Interactive Track Tabs */}
          <div
            role="tablist"
            aria-label="Job examination track selector"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]"
          >
            {EXAM_BLUEPRINTS.map((bp) => {
              const active = bp.id === activeBlueprint.id;
              return (
                <button
                  key={bp.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectTrack(bp.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-ink)] shadow-xs dark:shadow-none'
                      : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <div className="text-xs font-semibold truncate">{bp.title}</div>
                  <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] truncate mt-0.5">
                    {bp.questionCount} Qs · {bp.durationMinutes}m
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Summary Metrics & Primary CTA Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-[var(--border-hairline)] items-center">
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="text-xs text-[var(--ink-muted)]">Projected Score</div>
              <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--ink-primary)]">
                {trackAnalysis.projectedScore}
                <span className="text-sm font-normal text-[var(--ink-muted)]">
                  /{trackAnalysis.totalWeight}
                </span>
              </div>
              <div className="text-xs font-mono-tabular text-[var(--ink-secondary)] mt-0.5">
                {trackAnalysis.readinessPct}% weighted readiness
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--ink-muted)]">Safe Cut-off</div>
              <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--ink-primary)]">
                {trackAnalysis.safeCutoff}
                <span className="text-sm font-normal text-[var(--ink-muted)]">
                  /{activeBlueprint.questionCount}
                </span>
              </div>
              <div
                className={`text-xs font-mono-tabular font-semibold mt-0.5 ${
                  trackAnalysis.cutoffDelta >= 0
                    ? 'text-[var(--accent-ink)]'
                    : 'text-amber-700 dark:text-[#D6AA5E]'
                }`}
              >
                {trackAnalysis.cutoffDelta >= 0
                  ? `+${trackAnalysis.cutoffDelta} ahead`
                  : `${Math.abs(trackAnalysis.cutoffDelta)} marks to target`}
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--ink-muted)]">Stream Pool</div>
              <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--ink-primary)]">
                {trackPool.length.toLocaleString()}
              </div>
              <div className="text-xs text-[var(--ink-secondary)] mt-0.5 truncate">
                {activeBlueprint.subtitle}
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--ink-muted)]">Highest Mark Gap</div>
              <div className="mt-1 font-display text-lg font-bold text-[var(--ink-primary)] truncate">
                {trackAnalysis.topPriority?.shortCode ?? '—'}
              </div>
              <div className="text-xs font-mono-tabular text-amber-700 dark:text-[#D6AA5E] mt-0.5">
                {trackAnalysis.topPriority
                  ? `${trackAnalysis.topPriority.gapMarks} marks gainable`
                  : 'All caught up'}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-2.5">
            <button
              type="button"
              onClick={handleLaunchBlueprintMock}
              disabled={trackPool.length === 0}
              className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-white dark:text-[#0E1519] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Timer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Start {activeBlueprint.title} Mock</span>
            </button>

            {trackAnalysis.topPriority && (
              <button
                type="button"
                onClick={() => onNavigate('practice', trackAnalysis.topPriority!.subjectId, 'all')}
                className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-semibold text-[var(--ink-primary)] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Target className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                <span>Drill {trackAnalysis.topPriority.shortCode}</span>
              </button>
            )}
          </div>
        </div>

        {taskFeedback && (
          <div
            role={taskFeedback.type === 'error' ? 'alert' : 'status'}
            className={`px-3.5 py-2.5 rounded-lg border text-xs flex items-center gap-2 ${
              taskFeedback.type === 'success'
                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                : 'border-rose-200 dark:border-[#881337] bg-rose-50 dark:bg-[#2E2024] text-rose-800 dark:text-[#FFE4E6]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{taskFeedback.message}</span>
          </div>
        )}

        {/* Subject Weight Breakdown Table */}
        <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] text-xs text-[var(--ink-muted)]">
                <th className="py-2.5 px-4 font-semibold">Subject in {activeBlueprint.title}</th>
                <th className="py-2.5 px-3 font-semibold text-right">Weight</th>
                <th className="py-2.5 px-3 font-semibold text-right">Unseen / Pool</th>
                <th className="py-2.5 px-3 font-semibold text-right">Syllabus</th>
                <th className="py-2.5 px-3 font-semibold text-right">MCQ Acc.</th>
                <th className="py-2.5 px-3 font-semibold text-right">Est. Marks</th>
                <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
              {trackAnalysis.rows.map((row) => (
                <tr
                  key={row.subjectId}
                  className="hover:bg-[var(--bg-surface-soft)]/75 transition-colors"
                >
                  <td className="py-3 px-4 min-w-[180px]">
                    <div className="font-medium text-[var(--ink-primary)]">
                      {row.nameBn}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {row.nameEn}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular font-semibold text-[var(--ink-primary)]">
                    {row.weightMarks}
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular text-[var(--ink-secondary)]">
                    {row.unattemptedCount.toLocaleString()} / {row.poolCount.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular text-[var(--ink-secondary)]">
                    {row.syllabusPct}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular text-[var(--ink-secondary)]">
                    {row.accuracyPct !== null ? `${row.accuracyPct}%` : '—'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular">
                    <span
                      className={`font-semibold ${
                        row.readinessPct >= 60
                          ? 'text-[var(--accent-ink)]'
                          : 'text-amber-700 dark:text-[#D6AA5E]'
                      }`}
                    >
                      {row.projectedMarks}
                    </span>
                    <span className="text-[var(--ink-muted)]">/{row.weightMarks}</span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate('practice', row.subjectId, 'all')}
                        className="min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-soft)] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Practice
                      </button>
                      {user && (
                        <button
                          type="button"
                          onClick={() => void handleAddFocusTask(row)}
                          disabled={addingTaskSubject === row.subjectId}
                          title="Add to today's study checklist"
                          className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <ClipboardPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{addingTaskSubject === row.subjectId ? 'Adding…' : 'Plan'}</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SurfaceCard>

      {/* SECTION 2: Smart Daily Revision Queues */}
      <section aria-label="Smart daily revision queues" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-[var(--ink-primary)]">
              02. Smart Daily Revision Queues
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              High-yield study decks generated live from your question progress, bookmarks, and amended statutory notes.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {[
            {
              id: 'weak-sprint',
              hue: 'emerald' as const,
              icon: Target,
              title: `${activeBlueprint.title} Sprint`,
              meta: `${revisionQueues.weakSprint.length} unseen-first Qs`,
              desc: 'Weighted sample focused on your selected job exam subjects and unattempted items.',
              questions: revisionQueues.weakSprint,
              drillLabel: `${activeBlueprint.title} · 25-Q Sprint`,
            },
            {
              id: 'mistakes',
              hue: 'amber' as const,
              icon: AlertCircle,
              title: 'Mistake Recovery Deck',
              meta: `${revisionQueues.mistakes.length} active mistakes`,
              desc: 'Questions you answered incorrectly on your last attempt and need to clear.',
              questions: revisionQueues.mistakes,
              drillLabel: 'Smart Mistake Recovery Drill',
            },
            {
              id: 'amended',
              hue: 'sky' as const,
              icon: FileCheck2,
              title: 'Updated & Amended Notes',
              meta: `${revisionQueues.amended.length} verified updates`,
              desc: 'Past BCS/PSC questions whose legal, constitutional, or global facts were updated.',
              questions: revisionQueues.amended,
              drillLabel: 'Updated & Amended Answers Drill',
            },
            {
              id: 'bookmarks',
              hue: 'teal' as const,
              icon: BookmarkCheck,
              title: 'Saved Bookmarks Queue',
              meta: `${revisionQueues.bookmarked.length} saved items`,
              desc: 'Your personal starred questions ready for rapid pre-exam active recall.',
              questions: revisionQueues.bookmarked,
              drillLabel: 'Saved Bookmarks Drill',
            },
          ].map((deck) => {
            const Icon = deck.icon;
            const count = deck.questions.length;
            const timedSubset = deck.questions.slice(0, 25);

            return (
              <SurfaceCard
                key={deck.id}
                hue={deck.hue}
                className="rounded-xl border p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                    <span className="font-mono-tabular font-semibold">{deck.meta}</span>
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </div>
                  <h4 className="font-display text-sm sm:text-base font-bold text-[var(--ink-primary)]">
                    {deck.title}
                  </h4>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    {deck.desc}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-hairline)]">
                  <button
                    type="button"
                    disabled={count === 0}
                    onClick={() => onLaunchPracticeSet(deck.questions, deck.drillLabel)}
                    className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] disabled:opacity-45 text-xs font-semibold text-[var(--ink-primary)] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                    <span>Practice</span>
                  </button>
                  <button
                    type="button"
                    disabled={timedSubset.length === 0}
                    onClick={() => onLaunchModelTest(timedSubset, deck.drillLabel)}
                    className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-45 text-white dark:text-[#0E1519] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Timed {timedSubset.length > 0 ? timedSubset.length : ''}</span>
                  </button>
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      </section>

      {/* SECTION 3 & 4: Negative-Marking Risk Simulator + Circular Age Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Negative Marking Strategy Simulator */}
        <SurfaceCard
          as="section"
          hue="neutral"
          aria-label="Negative marking strategy simulator"
          className="lg:col-span-7 rounded-xl border p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <Calculator className="w-4 h-4 text-[var(--accent-ink)] mt-1 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                  03. Negative-Marking &amp; Safe-Attempt Simulator
                </h3>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Plan how many questions to attempt vs skip in {activeBlueprint.title} ({activeBlueprint.questionCount} marks) without dropping below cut-off.
                </p>
              </div>
            </div>
          </div>

          {/* Penalty Rule Segmented Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[var(--ink-secondary)]">
              Penalty per Wrong Answer:
            </span>
            <div
              role="group"
              aria-label="Negative marking penalty"
              className="inline-flex items-center p-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] gap-1"
            >
              {[
                { label: '-0.50 (BCS / PSC)', value: 0.5 },
                { label: '-0.25 (Bank / DPE)', value: 0.25 },
                { label: '0.00 (No Penalty)', value: 0 },
              ].map((opt) => {
                const active = penaltyPerWrong === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPenaltyPerWrong(opt.value)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] border border-[var(--accent-border)] shadow-xs dark:shadow-none'
                        : 'border border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-secondary)]">Attempted</span>
                <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                  {simMetrics.safeAttempted} / {activeBlueprint.questionCount}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={activeBlueprint.questionCount}
                value={simMetrics.safeAttempted}
                onChange={(e) => setSimAttempted(Number(e.target.value))}
                className="w-full accent-emerald-700 dark:accent-[#5BB88F] cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-secondary)]">Accuracy</span>
                <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                  {simAccuracyPct}%
                </span>
              </div>
              <input
                type="range"
                min={35}
                max={100}
                value={simAccuracyPct}
                onChange={(e) => setSimAccuracyPct(Number(e.target.value))}
                className="w-full accent-emerald-700 dark:accent-[#5BB88F] cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-secondary)]">Target Cut-off</span>
                <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                  {simTargetScore} marks
                </span>
              </div>
              <input
                type="number"
                min={1}
                max={activeBlueprint.questionCount}
                value={simTargetScore}
                onChange={(e) =>
                  setSimTargetScore(
                    Math.min(activeBlueprint.questionCount, Math.max(1, Number(e.target.value) || 1))
                  )
                }
                className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-xs font-mono-tabular text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
              />
            </label>
          </div>

          {/* Output Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[var(--border-hairline)]">
            <div>
              <div className="text-xs text-[var(--ink-muted)]">Net Score</div>
              <div
                className={`mt-0.5 font-mono-tabular text-xl font-bold ${
                  simMetrics.margin >= 0
                    ? 'text-[var(--accent-ink)]'
                    : 'text-rose-700 dark:text-[#D2838E]'
                }`}
              >
                {simMetrics.netScore}
              </div>
              <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                {simMetrics.margin >= 0
                  ? `+${simMetrics.margin} over target`
                  : `${Math.abs(simMetrics.margin)} below target`}
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--ink-muted)]">Correct / Wrong</div>
              <div className="mt-0.5 font-mono-tabular text-xl font-bold text-[var(--ink-primary)]">
                {simMetrics.expectedCorrect}
                <span className="text-sm font-normal text-[var(--ink-muted)]"> / </span>
                <span className="text-rose-600 dark:text-[#D2838E]">{simMetrics.expectedWrong}</span>
              </div>
              <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                {simMetrics.skipped} skipped
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--ink-muted)]">Penalty Lost</div>
              <div className="mt-0.5 font-mono-tabular text-xl font-bold text-amber-700 dark:text-[#D6AA5E]">
                -{simMetrics.penaltyLost}
              </div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                at -{penaltyPerWrong.toFixed(2)} each
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--ink-muted)]">Max Wrong Cap</div>
              <div className="mt-0.5 font-mono-tabular text-xl font-bold text-[var(--ink-primary)]">
                {simMetrics.safeAttempted >= simTargetScore ? simMetrics.maxWrongAllowed : 'N/A'}
              </div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                {simMetrics.safeAttempted >= simTargetScore
                  ? `to still score ${simTargetScore}`
                  : `Attempt >= ${simTargetScore}`}
              </div>
            </div>
          </div>
        </SurfaceCard>

        {/* Official Circular Age & Eligibility Calculator */}
        <SurfaceCard
          as="section"
          hue="neutral"
          aria-label="Job circular age calculator"
          className="lg:col-span-5 rounded-xl border p-4 sm:p-5 space-y-4 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-2.5">
              <CalendarCheck className="w-4 h-4 text-[var(--accent-ink)] mt-1 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                  04. Circular Age Eligibility Checker
                </h3>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Compute exact calendar age on any job circular&apos;s cut-off date against the 32-year limit.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  Your Date of Birth
                </span>
                <input
                  type="date"
                  value={dobInput}
                  onChange={(e) => handleDobChange(e.target.value)}
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-xs font-mono-tabular text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  Circular Cut-off Date
                </span>
                <input
                  type="date"
                  value={cutoffDateInput}
                  onChange={(e) => setCutoffDateInput(e.target.value)}
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-xs font-mono-tabular text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                Maximum Age Rule:
              </span>
              <div
                role="group"
                aria-label="Maximum age rule"
                className="inline-flex items-center p-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] gap-1"
              >
                {[30, 32, 35].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    aria-pressed={ageLimitYears === yr}
                    onClick={() => setAgeLimitYears(yr)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                      ageLimitYears === yr
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] border border-[var(--accent-border)] shadow-xs dark:shadow-none'
                        : 'border border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {yr} yrs
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-hairline)]">
            {!ageResult.valid ? (
              <div role="alert" className="text-xs text-rose-700 dark:text-[#D2838E]">
                {ageResult.error}
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs text-[var(--ink-muted)]">Exact Age</span>
                  <span className="font-mono-tabular text-lg font-bold text-[var(--ink-primary)]">
                    {ageResult.years}y {ageResult.months}m {ageResult.days}d
                  </span>
                </div>
                <div
                  className={`flex items-center gap-1.5 text-xs font-semibold ${
                    ageResult.withinMaxLimit && ageResult.meetsMinAge
                      ? 'text-[var(--accent-ink)]'
                      : 'text-rose-700 dark:text-[#D2838E]'
                  }`}
                >
                  {ageResult.withinMaxLimit && ageResult.meetsMinAge ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Eligible under 18–{ageLimitYears} year circular rule</span>
                    </>
                  ) : !ageResult.meetsMinAge ? (
                    <span>Under 18 years minimum age on selected cut-off date</span>
                  ) : (
                    <span>
                      Exceeds {ageLimitYears}-year limit by {ageResult.excessYears}y{' '}
                      {ageResult.excessMonths}m {ageResult.excessDays}d
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}
