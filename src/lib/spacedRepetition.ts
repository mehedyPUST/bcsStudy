import { getDhakaDateKey } from '@/src/lib/validation';
import type {
  McqQuestion,
  ModelTestResultRecord,
  QuestionProgressRecord,
  StudySessionRecord,
} from '@/src/types/bcs';

const DAY_MS = 24 * 60 * 60 * 1000;

export const LEITNER_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

export type MasteryStage = 'new' | 'relearn' | 'learning' | 'review' | 'mastered';

export interface SpacedReviewSchedule {
  stage: MasteryStage;
  intervalDays: number;
  nextDueAtMs: number | null;
  isDue: boolean;
  overdueDays: number;
  retentionScore: number;
  badgeLabel: string;
}

export interface DailyMomentumPoint {
  dateKey: string;
  label: string;
  minutes: number;
  sessionCount: number;
  mockCount: number;
  isToday: boolean;
}

export interface WeeklyMomentumSummary {
  days: DailyMomentumPoint[];
  totalMinutes: number;
  totalSessions: number;
  totalMocks: number;
  activeDays: number;
  maxMinutes: number;
}

export interface ExamTimeDiagnostics {
  avgCorrectSec: number | null;
  avgWrongSec: number | null;
  avgSkippedSec: number | null;
  rushedErrors: McqQuestion[];
  timeSinkErrors: McqQuestion[];
  slowestQuestion: {
    question: McqQuestion;
    seconds: number;
    status: 'correct' | 'wrong' | 'skipped';
  } | null;
  trackedCount: number;
}

export function extractTimestampMs(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value > 0 ? value : 0;
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isNaN(ms) ? 0 : ms;
  }
  if (typeof value === 'object') {
    const record = value as {
      toMillis?: () => number;
      toDate?: () => Date;
      seconds?: number;
      _seconds?: number;
    };
    if (typeof record.toMillis === 'function') {
      const ms = record.toMillis();
      return Number.isFinite(ms) ? ms : 0;
    }
    if (typeof record.toDate === 'function') {
      const dt = record.toDate();
      const ms = dt?.getTime?.() ?? 0;
      return Number.isFinite(ms) ? ms : 0;
    }
    const secs =
      typeof record.seconds === 'number'
        ? record.seconds
        : typeof record._seconds === 'number'
          ? record._seconds
          : null;
    if (secs !== null && Number.isFinite(secs)) {
      return secs * 1000;
    }
  }
  return 0;
}

export function computeQuestionSchedule(
  progress: QuestionProgressRecord | undefined,
  nowMs: number = Date.now()
): SpacedReviewSchedule {
  if (!progress || progress.attempts <= 0) {
    return {
      stage: 'new',
      intervalDays: 0,
      nextDueAtMs: null,
      isDue: false,
      overdueDays: 0,
      retentionScore: 0,
      badgeLabel: 'New',
    };
  }

  const anchorMs =
    extractTimestampMs(progress.updatedAt) || extractTimestampMs(progress.readAt) || 0;

  if (progress.lastWrong) {
    const overdueDays =
      anchorMs > 0 && nowMs > anchorMs ? Math.floor((nowMs - anchorMs) / DAY_MS) : 0;
    return {
      stage: 'relearn',
      intervalDays: 0,
      nextDueAtMs: anchorMs > 0 ? anchorMs : nowMs,
      isDue: true,
      overdueDays,
      retentionScore: 15,
      badgeLabel: 'Re-learn',
    };
  }

  const correctCount = Math.max(0, progress.correctCount);
  const wrongCount = Math.max(0, progress.attempts - correctCount);
  const boxIndex = Math.max(
    0,
    Math.min(LEITNER_INTERVAL_DAYS.length - 1, correctCount - Math.floor(wrongCount / 2) - 1)
  );
  const intervalDays = LEITNER_INTERVAL_DAYS[boxIndex];
  const stage: MasteryStage =
    boxIndex >= 3 ? 'mastered' : boxIndex >= 1 ? 'review' : 'learning';
  const retentionBase = Math.round((correctCount / Math.max(1, progress.attempts)) * 100);

  if (anchorMs <= 0) {
    const fallbackDue = correctCount <= 1;
    return {
      stage,
      intervalDays,
      nextDueAtMs: null,
      isDue: fallbackDue,
      overdueDays: 0,
      retentionScore: retentionBase,
      badgeLabel: fallbackDue ? 'Due review' : `+${intervalDays}d`,
    };
  }

  const nextDueAtMs = anchorMs + intervalDays * DAY_MS;
  const isDue = nowMs >= nextDueAtMs;
  const overdueDays = isDue ? Math.max(0, Math.floor((nowMs - nextDueAtMs) / DAY_MS)) : 0;

  const badgeLabel = isDue
    ? overdueDays >= 1
      ? `Due · ${overdueDays}d`
      : 'Due review'
    : `+${intervalDays}d`;

  return {
    stage,
    intervalDays,
    nextDueAtMs,
    isDue,
    overdueDays,
    retentionScore: retentionBase,
    badgeLabel,
  };
}

export function isQuestionDueForReview(
  progress: QuestionProgressRecord | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!progress || progress.trashed || progress.purged) return false;
  return computeQuestionSchedule(progress, nowMs).isDue;
}

export function sortQuestionsBySpacedReview(
  questions: readonly McqQuestion[],
  progressMap: Record<string, QuestionProgressRecord>,
  nowMs: number = Date.now()
): McqQuestion[] {
  const decorated = questions.map((q, index) => {
    const prog = progressMap[q.id];
    const schedule = computeQuestionSchedule(prog, nowMs);
    let priorityTier = 3;
    let subOrder = schedule.nextDueAtMs ?? Number.MAX_SAFE_INTEGER;

    if (schedule.stage === 'relearn') {
      priorityTier = 0;
      subOrder = -schedule.overdueDays;
    } else if (schedule.isDue) {
      priorityTier = 1;
      subOrder = -schedule.overdueDays;
    } else if (schedule.stage === 'new') {
      priorityTier = 2;
      subOrder = index;
    }

    return { q, index, priorityTier, subOrder };
  });

  decorated.sort((a, b) => {
    if (a.priorityTier !== b.priorityTier) return a.priorityTier - b.priorityTier;
    if (a.subOrder !== b.subOrder) return a.subOrder - b.subOrder;
    return a.index - b.index;
  });

  return decorated.map((item) => item.q);
}

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function buildWeeklyStudyMomentum(
  sessions: readonly StudySessionRecord[],
  modelTests: readonly ModelTestResultRecord[],
  nowMs: number = Date.now()
): WeeklyMomentumSummary {
  const todayKey = getDhakaDateKey(new Date(nowMs));
  const days: DailyMomentumPoint[] = [];
  const dayByKey = new Map<string, DailyMomentumPoint>();

  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date(nowMs - offset * DAY_MS);
    const dateKey = getDhakaDateKey(dt);
    // Compute weekday label from the Dhaka calendar date in UTC to avoid host timezone drift
    const utcDay = new Date(`${dateKey}T12:00:00Z`).getUTCDay();
    const point: DailyMomentumPoint = {
      dateKey,
      label: offset === 0 ? 'Today' : WEEKDAY_SHORT[utcDay] ?? dateKey.slice(5),
      minutes: 0,
      sessionCount: 0,
      mockCount: 0,
      isToday: dateKey === todayKey,
    };
    days.push(point);
    dayByKey.set(dateKey, point);
  }

  for (let i = 0; i < sessions.length; i++) {
    const ses = sessions[i];
    const ms = extractTimestampMs(ses.createdAt);
    if (ms <= 0) continue;
    const key = getDhakaDateKey(new Date(ms));
    const bucket = dayByKey.get(key);
    if (!bucket) continue;
    bucket.minutes += Math.max(0, ses.minutes || 0);
    bucket.sessionCount += 1;
  }

  for (let i = 0; i < modelTests.length; i++) {
    const mt = modelTests[i];
    const ms = extractTimestampMs(mt.createdAt);
    if (ms <= 0) continue;
    const key = getDhakaDateKey(new Date(ms));
    const bucket = dayByKey.get(key);
    if (!bucket) continue;
    bucket.mockCount += 1;
    // Credit mock test minutes if not separately logged in studySessions? Only display mockCount cleanly;
    // avoid double-counting minutes so session totals stay exact.
  }

  let totalMinutes = 0;
  let totalSessions = 0;
  let totalMocks = 0;
  let activeDays = 0;
  let maxMinutes = 0;

  for (let i = 0; i < days.length; i++) {
    const d = days[i];
    totalMinutes += d.minutes;
    totalSessions += d.sessionCount;
    totalMocks += d.mockCount;
    if (d.minutes > 0 || d.mockCount > 0) activeDays += 1;
    if (d.minutes > maxMinutes) maxMinutes = d.minutes;
  }

  return {
    days,
    totalMinutes,
    totalSessions,
    totalMocks,
    activeDays,
    maxMinutes,
  };
}

export function analyzeExamTimePerformance(
  questions: readonly McqQuestion[],
  answers: Record<string, number>,
  timeSpentById: Record<string, number>
): ExamTimeDiagnostics {
  let correctSecSum = 0;
  let correctCount = 0;
  let wrongSecSum = 0;
  let wrongCount = 0;
  let skippedSecSum = 0;
  let skippedCount = 0;
  let trackedCount = 0;

  const rushedErrors: McqQuestion[] = [];
  const timeSinkErrors: McqQuestion[] = [];
  let slowestQuestion: ExamTimeDiagnostics['slowestQuestion'] = null;

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const sec = timeSpentById[q.id] ?? 0;
    if (sec <= 0) continue;
    trackedCount += 1;

    const chosen = answers[q.id];
    const status: 'correct' | 'wrong' | 'skipped' =
      chosen === undefined ? 'skipped' : chosen === q.correctIndex ? 'correct' : 'wrong';

    if (status === 'correct') {
      correctSecSum += sec;
      correctCount += 1;
    } else if (status === 'wrong') {
      wrongSecSum += sec;
      wrongCount += 1;
      if (sec <= 10) {
        rushedErrors.push(q);
      } else if (sec >= 60) {
        timeSinkErrors.push(q);
      }
    } else {
      skippedSecSum += sec;
      skippedCount += 1;
    }

    if (!slowestQuestion || sec > slowestQuestion.seconds) {
      slowestQuestion = { question: q, seconds: sec, status };
    }
  }

  return {
    avgCorrectSec: correctCount > 0 ? Math.round(correctSecSum / correctCount) : null,
    avgWrongSec: wrongCount > 0 ? Math.round(wrongSecSum / wrongCount) : null,
    avgSkippedSec: skippedCount > 0 ? Math.round(skippedSecSum / skippedCount) : null,
    rushedErrors,
    timeSinkErrors,
    slowestQuestion,
    trackedCount,
  };
}
