import {
  createCustomQuestion,
  logStudySession,
  saveMiscInfoEntry,
  saveModelTestResult,
  saveStudyNote,
  saveSyllabusProgress,
  createStudyTask,
} from '@/src/lib/bcsStore';
import {
  clampInt,
  FIELD_LIMITS,
  isValidDateKey,
  isValidDocumentId,
  truncateUtf8,
  utf8ByteLength,
} from '@/src/lib/validation';
import type {
  CustomQuestionRecord,
  MiscCategoryId,
  MiscInfoEntryRecord,
  MiscInfoFactRow,
  ModelTestMode,
  ModelTestResultRecord,
  StudyNoteRecord,
  StudySessionRecord,
  StudyTaskRecord,
  SubjectId,
  SyllabusProgressRecord,
  SyllabusStatus,
  UserProfileRecord,
} from '@/src/types/bcs';

export const BACKUP_SCHEMA_VERSION = 'bcs-prep-desk-backup-v1' as const;
export const MAX_BACKUP_FILE_BYTES = 4 * 1024 * 1024;

const VALID_SUBJECT_IDS = new Set<SubjectId>([
  'bangla',
  'english',
  'bangladesh',
  'international',
  'geography',
  'science',
  'ict',
  'math',
  'mental',
  'ethics',
]);

const VALID_SYLLABUS_STATUSES = new Set<SyllabusStatus>([
  'not_started',
  'in_progress',
  'revised',
  'mastered',
]);

const VALID_MODEL_TEST_MODES = new Set<ModelTestMode>([
  'full_mock',
  'subject_test',
  'mistake_drill',
]);

const VALID_MISC_CATEGORIES = new Set<MiscCategoryId>([
  'international-orgs',
  'bangladesh-heritage',
  'gk-science',
  'bangla-grammar-lit',
  'english-grammar-lit',
]);

export interface WorkspaceBackupProfile {
  displayName: string;
  targetBcs: string;
  dailyGoalMinutes: number;
  examDate: string;
}

export interface WorkspaceBackupSyllabusEntry {
  topicId: string;
  subjectId: SubjectId;
  status: SyllabusStatus;
  confidence: number;
}

export interface WorkspaceBackupNoteEntry {
  id?: string;
  subjectId: SubjectId;
  title: string;
  content: string;
  pinned: boolean;
}

export interface WorkspaceBackupTaskEntry {
  subjectId: SubjectId;
  title: string;
  completed: boolean;
  dueDate: string;
}

export interface WorkspaceBackupSessionEntry {
  subjectId: SubjectId;
  minutes: number;
  note: string;
}

export interface WorkspaceBackupModelTestEntry {
  title: string;
  mode: ModelTestMode;
  subjectFilter: string;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  score: number;
  durationSeconds: number;
}

export interface WorkspaceBackupCustomQuestionEntry {
  subjectId: SubjectId;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  source: string;
}

export interface WorkspaceBackupMiscEntry {
  categoryId: MiscCategoryId;
  subjectId: SubjectId;
  title: string;
  subtitle: string;
  summary: string;
  facts: MiscInfoFactRow[];
  extraPoints: string[];
  examTip: string;
  keywords: string[];
}

export interface WorkspaceBackupData {
  profile: WorkspaceBackupProfile | null;
  syllabusProgress: WorkspaceBackupSyllabusEntry[];
  notes: WorkspaceBackupNoteEntry[];
  tasks: WorkspaceBackupTaskEntry[];
  sessions: WorkspaceBackupSessionEntry[];
  modelTests: WorkspaceBackupModelTestEntry[];
  customQuestions: WorkspaceBackupCustomQuestionEntry[];
  miscInfo: WorkspaceBackupMiscEntry[];
}

export interface WorkspaceBackupStats {
  syllabusTopics: number;
  notes: number;
  tasks: number;
  sessions: number;
  modelTests: number;
  customQuestions: number;
  miscInfo: number;
}

export interface WorkspaceBackupEnvelope {
  schema: typeof BACKUP_SCHEMA_VERSION;
  exportedAt: string;
  appVersion: string;
  sha256: string;
  stats: WorkspaceBackupStats;
  data: WorkspaceBackupData;
}

export interface WorkspaceRestoreSummary {
  profileUpdated: boolean;
  syllabusTopics: number;
  notes: number;
  tasks: number;
  sessions: number;
  modelTests: number;
  customQuestions: number;
  miscInfo: number;
  skippedDuplicates: number;
}

function asSubjectId(value: unknown, fallback: SubjectId = 'bangla'): SubjectId {
  return typeof value === 'string' && VALID_SUBJECT_IDS.has(value as SubjectId)
    ? (value as SubjectId)
    : fallback;
}

export function escapeCsvCell(value: unknown): string {
  const raw = value == null ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function computeSha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  throw new Error('Web Crypto SHA-256 digest is unavailable in this environment.');
}

export async function buildWorkspaceBackupEnvelope(input: {
  profile: UserProfileRecord | null;
  syllabusMap: Record<string, SyllabusProgressRecord>;
  notes: StudyNoteRecord[];
  tasks: StudyTaskRecord[];
  sessions: StudySessionRecord[];
  modelTests: ModelTestResultRecord[];
  customQuestions: CustomQuestionRecord[];
  miscInfo: MiscInfoEntryRecord[];
}): Promise<WorkspaceBackupEnvelope> {
  const data: WorkspaceBackupData = {
    profile: input.profile
      ? {
          displayName: truncateUtf8(
            input.profile.displayName || 'BCS Aspirant',
            FIELD_LIMITS.displayNameMaxBytes
          ),
          targetBcs: truncateUtf8(
            input.profile.targetBcs || '47th BCS',
            FIELD_LIMITS.targetBcsMaxBytes
          ),
          dailyGoalMinutes: clampInt(
            input.profile.dailyGoalMinutes ?? 240,
            FIELD_LIMITS.dailyGoalMin,
            FIELD_LIMITS.dailyGoalMax
          ),
          examDate: truncateUtf8(input.profile.examDate || '', FIELD_LIMITS.examDateMaxBytes),
        }
      : null,
    syllabusProgress: Object.values(input.syllabusMap)
      .filter((s) => isValidDocumentId(s.topicId, FIELD_LIMITS.topicIdMaxBytes))
      .slice(0, 600)
      .map((s) => ({
        topicId: s.topicId,
        subjectId: asSubjectId(s.subjectId),
        status: VALID_SYLLABUS_STATUSES.has(s.status) ? s.status : 'in_progress',
        confidence: clampInt(s.confidence ?? 3, 1, 5),
      })),
    notes: input.notes.slice(0, 500).map((n) => ({
      ...(isValidDocumentId(n.id, 128) ? { id: n.id } : {}),
      subjectId: asSubjectId(n.subjectId),
      title: truncateUtf8(n.title, FIELD_LIMITS.noteTitleMaxBytes),
      content: truncateUtf8(n.content, FIELD_LIMITS.noteContentMaxBytes),
      pinned: Boolean(n.pinned),
    })),
    tasks: input.tasks.slice(0, 500).map((t) => ({
      subjectId: asSubjectId(t.subjectId),
      title: truncateUtf8(t.title, FIELD_LIMITS.taskTitleMaxBytes),
      completed: Boolean(t.completed),
      dueDate: isValidDateKey(t.dueDate) ? t.dueDate : '',
    })),
    sessions: input.sessions.slice(0, 800).map((s) => ({
      subjectId: asSubjectId(s.subjectId),
      minutes: clampInt(
        s.minutes ?? 1,
        FIELD_LIMITS.sessionMinutesMin,
        FIELD_LIMITS.sessionMinutesMax
      ),
      note: truncateUtf8(s.note || '', FIELD_LIMITS.sessionNoteMaxBytes),
    })),
    modelTests: input.modelTests.slice(0, 400).map((m) => ({
      title: truncateUtf8(m.title, FIELD_LIMITS.testTitleMaxBytes),
      mode: VALID_MODEL_TEST_MODES.has(m.mode) ? m.mode : 'subject_test',
      subjectFilter: truncateUtf8(m.subjectFilter || 'all', 50) || 'all',
      totalQuestions: clampInt(m.totalQuestions, 1, 200),
      answeredCount: clampInt(m.answeredCount, 0, clampInt(m.totalQuestions, 1, 200)),
      correctCount: clampInt(m.correctCount, 0, clampInt(m.answeredCount, 0, 200)),
      wrongCount: clampInt(
        m.wrongCount,
        0,
        Math.max(0, clampInt(m.answeredCount, 0, 200) - clampInt(m.correctCount, 0, 200))
      ),
      score: Number.isFinite(m.score)
        ? Math.min(200, Math.max(-100, Number(m.score.toFixed(2))))
        : 0,
      durationSeconds: clampInt(m.durationSeconds ?? 0, 0, 18000),
    })),
    customQuestions: input.customQuestions.slice(0, 500).map((cq) => ({
      subjectId: asSubjectId(cq.subjectId),
      question: truncateUtf8(cq.question, FIELD_LIMITS.questionMaxBytes),
      options: [
        truncateUtf8(cq.options?.[0] ?? 'Option A', FIELD_LIMITS.optionMaxBytes) || 'Option A',
        truncateUtf8(cq.options?.[1] ?? 'Option B', FIELD_LIMITS.optionMaxBytes) || 'Option B',
        truncateUtf8(cq.options?.[2] ?? 'Option C', FIELD_LIMITS.optionMaxBytes) || 'Option C',
        truncateUtf8(cq.options?.[3] ?? 'Option D', FIELD_LIMITS.optionMaxBytes) || 'Option D',
      ],
      correctIndex: clampInt(cq.correctIndex ?? 0, 0, 3),
      explanation: truncateUtf8(cq.explanation || '', FIELD_LIMITS.explanationMaxBytes),
      source: truncateUtf8(cq.source || 'Personal Bank', FIELD_LIMITS.sourceMaxBytes),
    })),
    miscInfo: input.miscInfo.slice(0, 400).map((m) => ({
      categoryId: VALID_MISC_CATEGORIES.has(m.categoryId) ? m.categoryId : 'gk-science',
      subjectId: asSubjectId(m.subjectId, 'bangladesh'),
      title: truncateUtf8(m.title, FIELD_LIMITS.miscTitleMaxBytes),
      subtitle: truncateUtf8(m.subtitle || '', FIELD_LIMITS.miscSubtitleMaxBytes),
      summary: truncateUtf8(m.summary || '', FIELD_LIMITS.miscSummaryMaxBytes),
      facts: (m.facts ?? []).slice(0, FIELD_LIMITS.miscMaxFacts),
      extraPoints: (m.extraPoints ?? []).slice(0, FIELD_LIMITS.miscMaxExtraPoints),
      examTip: truncateUtf8(m.examTip || '', FIELD_LIMITS.miscExamTipMaxBytes),
      keywords: (m.keywords ?? []).slice(0, FIELD_LIMITS.miscMaxKeywords),
    })),
  };

  const sha256 = await computeSha256Hex(JSON.stringify(data));
  return {
    schema: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    appVersion: 'enterprise-1.0',
    sha256,
    stats: {
      syllabusTopics: data.syllabusProgress.length,
      notes: data.notes.length,
      tasks: data.tasks.length,
      sessions: data.sessions.length,
      modelTests: data.modelTests.length,
      customQuestions: data.customQuestions.length,
      miscInfo: data.miscInfo.length,
    },
    data,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export async function parseAndVerifyBackupEnvelope(
  rawJson: string
): Promise<WorkspaceBackupEnvelope> {
  if (typeof rawJson !== 'string' || !rawJson.trim()) {
    throw new Error('Backup file is empty.');
  }
  if (utf8ByteLength(rawJson) > MAX_BACKUP_FILE_BYTES) {
    throw new Error('Backup file exceeds the 4 MB safety limit.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Backup file is not valid JSON.');
  }

  if (!isPlainObject(parsed) || parsed.schema !== BACKUP_SCHEMA_VERSION) {
    throw new Error(`Unsupported backup schema. Expected "${BACKUP_SCHEMA_VERSION}".`);
  }
  if (typeof parsed.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(parsed.sha256)) {
    throw new Error('Backup file is missing a valid SHA-256 integrity checksum.');
  }
  if (!isPlainObject(parsed.data)) {
    throw new Error('Backup file is missing workspace data payload.');
  }

  const computedHash = await computeSha256Hex(JSON.stringify(parsed.data));
  if (computedHash.toLowerCase() !== parsed.sha256.toLowerCase()) {
    throw new Error(
      'Backup integrity check failed (SHA-256 mismatch). The file may be corrupted or modified.'
    );
  }

  const rawData = parsed.data;
  const rawProfile = isPlainObject(rawData.profile) ? rawData.profile : null;
  const profile: WorkspaceBackupProfile | null = rawProfile
    ? {
        displayName:
          truncateUtf8(String(rawProfile.displayName ?? ''), FIELD_LIMITS.displayNameMaxBytes) ||
          'BCS Aspirant',
        targetBcs:
          truncateUtf8(String(rawProfile.targetBcs ?? ''), FIELD_LIMITS.targetBcsMaxBytes) ||
          '47th BCS',
        dailyGoalMinutes: clampInt(
          Number(rawProfile.dailyGoalMinutes ?? 240),
          FIELD_LIMITS.dailyGoalMin,
          FIELD_LIMITS.dailyGoalMax
        ),
        examDate: truncateUtf8(String(rawProfile.examDate ?? ''), FIELD_LIMITS.examDateMaxBytes),
      }
    : null;

  const syllabusProgress: WorkspaceBackupSyllabusEntry[] = Array.isArray(rawData.syllabusProgress)
    ? rawData.syllabusProgress
        .filter(isPlainObject)
        .filter(
          (item) =>
            typeof item.topicId === 'string' &&
            isValidDocumentId(item.topicId, FIELD_LIMITS.topicIdMaxBytes)
        )
        .slice(0, 600)
        .map((item) => ({
          topicId: String(item.topicId),
          subjectId: asSubjectId(item.subjectId),
          status: VALID_SYLLABUS_STATUSES.has(item.status as SyllabusStatus)
            ? (item.status as SyllabusStatus)
            : 'in_progress',
          confidence: clampInt(Number(item.confidence ?? 3), 1, 5),
        }))
    : [];

  const notes: WorkspaceBackupNoteEntry[] = Array.isArray(rawData.notes)
    ? rawData.notes
        .filter(isPlainObject)
        .filter(
          (item) =>
            typeof item.title === 'string' &&
            item.title.trim().length > 0 &&
            typeof item.content === 'string' &&
            item.content.trim().length > 0
        )
        .slice(0, 500)
        .map((item) => ({
          ...(typeof item.id === 'string' && isValidDocumentId(item.id, 128)
            ? { id: item.id }
            : {}),
          subjectId: asSubjectId(item.subjectId),
          title: truncateUtf8(String(item.title), FIELD_LIMITS.noteTitleMaxBytes),
          content: truncateUtf8(String(item.content), FIELD_LIMITS.noteContentMaxBytes),
          pinned: Boolean(item.pinned),
        }))
    : [];

  const tasks: WorkspaceBackupTaskEntry[] = Array.isArray(rawData.tasks)
    ? rawData.tasks
        .filter(isPlainObject)
        .filter((item) => typeof item.title === 'string' && item.title.trim().length > 0)
        .slice(0, 500)
        .map((item) => ({
          subjectId: asSubjectId(item.subjectId),
          title: truncateUtf8(String(item.title), FIELD_LIMITS.taskTitleMaxBytes),
          completed: Boolean(item.completed),
          dueDate:
            typeof item.dueDate === 'string' && isValidDateKey(item.dueDate) ? item.dueDate : '',
        }))
    : [];

  const sessions: WorkspaceBackupSessionEntry[] = Array.isArray(rawData.sessions)
    ? rawData.sessions
        .filter(isPlainObject)
        .slice(0, 800)
        .map((item) => ({
          subjectId: asSubjectId(item.subjectId),
          minutes: clampInt(
            Number(item.minutes ?? 1),
            FIELD_LIMITS.sessionMinutesMin,
            FIELD_LIMITS.sessionMinutesMax
          ),
          note: truncateUtf8(String(item.note ?? ''), FIELD_LIMITS.sessionNoteMaxBytes),
        }))
    : [];

  const modelTests: WorkspaceBackupModelTestEntry[] = Array.isArray(rawData.modelTests)
    ? rawData.modelTests
        .filter(isPlainObject)
        .filter((item) => typeof item.title === 'string' && item.title.trim().length >= 2)
        .slice(0, 400)
        .map((item) => {
          const totalQuestions = clampInt(Number(item.totalQuestions ?? 1), 1, 200);
          const answeredCount = clampInt(Number(item.answeredCount ?? 0), 0, totalQuestions);
          const correctCount = clampInt(Number(item.correctCount ?? 0), 0, answeredCount);
          const wrongCount = clampInt(
            Number(item.wrongCount ?? 0),
            0,
            Math.max(0, answeredCount - correctCount)
          );
          const rawScore = Number(item.score ?? 0);
          return {
            title: truncateUtf8(String(item.title), FIELD_LIMITS.testTitleMaxBytes),
            mode: VALID_MODEL_TEST_MODES.has(item.mode as ModelTestMode)
              ? (item.mode as ModelTestMode)
              : 'subject_test',
            subjectFilter: truncateUtf8(String(item.subjectFilter ?? 'all'), 50) || 'all',
            totalQuestions,
            answeredCount,
            correctCount,
            wrongCount,
            score: Number.isFinite(rawScore)
              ? Math.min(200, Math.max(-100, Number(rawScore.toFixed(2))))
              : 0,
            durationSeconds: clampInt(Number(item.durationSeconds ?? 0), 0, 18000),
          };
        })
    : [];

  const customQuestions: WorkspaceBackupCustomQuestionEntry[] = Array.isArray(
    rawData.customQuestions
  )
    ? rawData.customQuestions
        .filter(isPlainObject)
        .filter(
          (item) =>
            typeof item.question === 'string' &&
            item.question.trim().length >= 3 &&
            Array.isArray(item.options) &&
            item.options.length === 4
        )
        .slice(0, 500)
        .map((item) => {
          const opts = item.options as unknown[];
          return {
            subjectId: asSubjectId(item.subjectId),
            question: truncateUtf8(String(item.question), FIELD_LIMITS.questionMaxBytes),
            options: [
              truncateUtf8(String(opts[0] ?? 'Option A'), FIELD_LIMITS.optionMaxBytes) || 'Option A',
              truncateUtf8(String(opts[1] ?? 'Option B'), FIELD_LIMITS.optionMaxBytes) || 'Option B',
              truncateUtf8(String(opts[2] ?? 'Option C'), FIELD_LIMITS.optionMaxBytes) || 'Option C',
              truncateUtf8(String(opts[3] ?? 'Option D'), FIELD_LIMITS.optionMaxBytes) || 'Option D',
            ],
            correctIndex: clampInt(Number(item.correctIndex ?? 0), 0, 3),
            explanation: truncateUtf8(
              String(item.explanation ?? ''),
              FIELD_LIMITS.explanationMaxBytes
            ),
            source:
              truncateUtf8(String(item.source ?? 'Personal Bank'), FIELD_LIMITS.sourceMaxBytes) ||
              'Personal Bank',
          };
        })
    : [];

  const miscInfo: WorkspaceBackupMiscEntry[] = Array.isArray(rawData.miscInfo)
    ? rawData.miscInfo
        .filter(isPlainObject)
        .filter(
          (item) =>
            typeof item.title === 'string' &&
            item.title.trim().length >= 2 &&
            Array.isArray(item.facts) &&
            item.facts.length > 0
        )
        .slice(0, 400)
        .map((item) => ({
          categoryId: VALID_MISC_CATEGORIES.has(item.categoryId as MiscCategoryId)
            ? (item.categoryId as MiscCategoryId)
            : 'gk-science',
          subjectId: asSubjectId(item.subjectId, 'bangladesh'),
          title: truncateUtf8(String(item.title), FIELD_LIMITS.miscTitleMaxBytes),
          subtitle: truncateUtf8(String(item.subtitle ?? ''), FIELD_LIMITS.miscSubtitleMaxBytes),
          summary: truncateUtf8(String(item.summary ?? ''), FIELD_LIMITS.miscSummaryMaxBytes),
          facts: (item.facts as unknown[])
            .filter(isPlainObject)
            .slice(0, FIELD_LIMITS.miscMaxFacts)
            .map((f) => ({
              label: truncateUtf8(String(f.label ?? ''), FIELD_LIMITS.miscFactLabelMaxBytes),
              value: truncateUtf8(String(f.value ?? ''), FIELD_LIMITS.miscFactValueMaxBytes),
              ...(typeof f.recallHighlight === 'string' && f.recallHighlight.trim()
                ? {
                    recallHighlight: truncateUtf8(
                      f.recallHighlight,
                      FIELD_LIMITS.miscRecallMaxBytes
                    ),
                  }
                : {}),
            }))
            .filter((f) => f.label && f.value),
          extraPoints: Array.isArray(item.extraPoints)
            ? item.extraPoints
                .filter((p): p is string => typeof p === 'string')
                .map((p) => truncateUtf8(p, FIELD_LIMITS.miscExtraPointMaxBytes))
                .filter(Boolean)
                .slice(0, FIELD_LIMITS.miscMaxExtraPoints)
            : [],
          examTip: truncateUtf8(String(item.examTip ?? ''), FIELD_LIMITS.miscExamTipMaxBytes),
          keywords: Array.isArray(item.keywords)
            ? item.keywords
                .filter((k): k is string => typeof k === 'string')
                .map((k) => truncateUtf8(k, FIELD_LIMITS.miscKeywordMaxBytes))
                .filter(Boolean)
                .slice(0, FIELD_LIMITS.miscMaxKeywords)
            : [],
        }))
        .filter((item) => item.facts.length > 0)
    : [];

  return {
    schema: BACKUP_SCHEMA_VERSION,
    exportedAt:
      typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
    appVersion: typeof parsed.appVersion === 'string' ? parsed.appVersion : 'enterprise-1.0',
    sha256: computedHash,
    stats: {
      syllabusTopics: syllabusProgress.length,
      notes: notes.length,
      tasks: tasks.length,
      sessions: sessions.length,
      modelTests: modelTests.length,
      customQuestions: customQuestions.length,
      miscInfo: miscInfo.length,
    },
    data: {
      profile,
      syllabusProgress,
      notes,
      tasks,
      sessions,
      modelTests,
      customQuestions,
      miscInfo,
    },
  };
}

export async function restoreWorkspaceBackupData(params: {
  userId: string;
  envelope: WorkspaceBackupEnvelope;
  existingNotes: StudyNoteRecord[];
  existingTasks: StudyTaskRecord[];
  existingCustomQuestions: CustomQuestionRecord[];
  existingMiscInfo: MiscInfoEntryRecord[];
  updateProfileSettings?: (updates: WorkspaceBackupProfile) => Promise<void>;
}): Promise<WorkspaceRestoreSummary> {
  const { userId, envelope } = params;
  const summary: WorkspaceRestoreSummary = {
    profileUpdated: false,
    syllabusTopics: 0,
    notes: 0,
    tasks: 0,
    sessions: 0,
    modelTests: 0,
    customQuestions: 0,
    miscInfo: 0,
    skippedDuplicates: 0,
  };

  if (envelope.data.profile && params.updateProfileSettings) {
    await params.updateProfileSettings(envelope.data.profile);
    summary.profileUpdated = true;
  }

  for (const topic of envelope.data.syllabusProgress.slice(0, 200)) {
    await saveSyllabusProgress(
      userId,
      topic.topicId,
      topic.subjectId,
      topic.status,
      topic.confidence
    );
    summary.syllabusTopics += 1;
  }

  const noteKeys = new Set(
    params.existingNotes.map((n) => `${n.subjectId}::${n.title.trim().toLowerCase()}`)
  );
  for (const note of envelope.data.notes.slice(0, 150)) {
    const key = `${note.subjectId}::${note.title.trim().toLowerCase()}`;
    if (noteKeys.has(key)) {
      summary.skippedDuplicates += 1;
      continue;
    }
    noteKeys.add(key);
    await saveStudyNote(userId, {
      subjectId: note.subjectId,
      title: note.title,
      content: note.content,
      pinned: note.pinned,
    });
    summary.notes += 1;
  }

  const taskKeys = new Set(
    params.existingTasks.map((t) => `${t.dueDate}::${t.title.trim().toLowerCase()}`)
  );
  for (const task of envelope.data.tasks.slice(0, 150)) {
    const key = `${task.dueDate}::${task.title.trim().toLowerCase()}`;
    if (taskKeys.has(key)) {
      summary.skippedDuplicates += 1;
      continue;
    }
    taskKeys.add(key);
    await createStudyTask(userId, {
      subjectId: task.subjectId,
      title: task.title,
      dueDate: task.dueDate,
    });
    summary.tasks += 1;
  }

  for (const session of envelope.data.sessions.slice(0, 150)) {
    await logStudySession(userId, {
      subjectId: session.subjectId,
      minutes: session.minutes,
      note: session.note,
    });
    summary.sessions += 1;
  }

  for (const mt of envelope.data.modelTests.slice(0, 100)) {
    await saveModelTestResult(userId, mt);
    summary.modelTests += 1;
  }

  const cqKeys = new Set(
    params.existingCustomQuestions.map((cq) => cq.question.trim().toLowerCase())
  );
  for (const cq of envelope.data.customQuestions.slice(0, 200)) {
    const key = cq.question.trim().toLowerCase();
    if (cqKeys.has(key)) {
      summary.skippedDuplicates += 1;
      continue;
    }
    cqKeys.add(key);
    await createCustomQuestion(userId, cq);
    summary.customQuestions += 1;
  }

  const miscKeys = new Set(
    params.existingMiscInfo.map((m) => `${m.categoryId}::${m.title.trim().toLowerCase()}`)
  );
  for (const entry of envelope.data.miscInfo.slice(0, 150)) {
    const key = `${entry.categoryId}::${entry.title.trim().toLowerCase()}`;
    if (miscKeys.has(key)) {
      summary.skippedDuplicates += 1;
      continue;
    }
    miscKeys.add(key);
    await saveMiscInfoEntry(userId, entry);
    summary.miscInfo += 1;
  }

  return summary;
}
