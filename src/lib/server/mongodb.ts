import { MongoClient, type Db } from 'mongodb';
import {
  clampInt,
  FIELD_LIMITS,
  isValidDateKey,
  isValidDocumentId,
  truncateUtf8,
} from '@/src/lib/validation';
import type {
  BcsBatchGroup,
  MiscCategoryId,
  MiscInfoFactRow,
  ModelTestMode,
  RecentFocusArea,
  SubjectId,
  SyllabusStatus,
} from '@/src/types/bcs';

declare global {
  var __bcsMongoClientPromise: Promise<MongoClient> | undefined;
  var __bcsMongoIndexesReady: Promise<void> | undefined;
}

export const VALID_SUBJECT_IDS = new Set<SubjectId>([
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

export const VALID_SYLLABUS_STATUSES = new Set<SyllabusStatus>([
  'not_started',
  'in_progress',
  'revised',
  'mastered',
]);

export const VALID_BATCH_GROUPS = new Set<BcsBatchGroup>([
  '10th-34th',
  '35th-44th',
  '45th-50th',
  'psc-non-cadre',
  'other-exams',
  'live-mcq',
  'recent-affairs',
  'custom',
]);

export const VALID_MODEL_TEST_MODES = new Set<ModelTestMode>([
  'full_mock',
  'subject_test',
  'mistake_drill',
]);

export const VALID_FOCUS_AREAS = new Set<RecentFocusArea>([
  'mixed',
  'bangladesh_economy',
  'international_diplomacy',
  'science_environment',
]);

export const VALID_THEMES = new Set<'light' | 'dark'>(['light', 'dark']);

export const VALID_MISC_CATEGORIES = new Set<MiscCategoryId>([
  'international-orgs',
  'bangladesh-heritage',
  'gk-science',
  'bangla-grammar-lit',
  'english-grammar-lit',
]);

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim() ?? '';
  return uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');
}

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI?.trim() ?? '';
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }
  return uri;
}

function getMongoDbName(): string {
  const raw = process.env.MONGODB_DB?.trim() || 'bcs_study_desk';
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'bcs_study_desk';
}

async function getMongoClient(): Promise<MongoClient> {
  if (!globalThis.__bcsMongoClientPromise) {
    const client = new MongoClient(getMongoUri(), {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    });
    globalThis.__bcsMongoClientPromise = client.connect().catch((err) => {
      globalThis.__bcsMongoClientPromise = undefined;
      throw err;
    });
  }
  return globalThis.__bcsMongoClientPromise;
}

async function ensureMongoIndexes(db: Db): Promise<void> {
  if (!globalThis.__bcsMongoIndexesReady) {
    globalThis.__bcsMongoIndexesReady = Promise.all([
      db.collection('user_profiles').createIndex({ userId: 1 }, { unique: true }),
      db
        .collection('syllabus_progress')
        .createIndex({ userId: 1, topicId: 1 }, { unique: true }),
      db
        .collection('question_progress')
        .createIndex({ userId: 1, questionId: 1 }, { unique: true }),
      db
        .collection('question_bank')
        .createIndex({ userId: 1, questionId: 1 }, { unique: true }),
      db
        .collection('custom_questions')
        .createIndex({ userId: 1, questionId: 1 }, { unique: true }),
      db
        .collection('model_test_results')
        .createIndex({ userId: 1, resultId: 1 }, { unique: true }),
      db
        .collection('study_notes')
        .createIndex({ userId: 1, noteId: 1 }, { unique: true }),
      db
        .collection('study_tasks')
        .createIndex({ userId: 1, taskId: 1 }, { unique: true }),
      db
        .collection('study_sessions')
        .createIndex({ userId: 1, sessionId: 1 }, { unique: true }),
      db
        .collection('blog_progress')
        .createIndex({ userId: 1, postId: 1 }, { unique: true }),
      db
        .collection('user_daily_digests')
        .createIndex({ userId: 1, digestId: 1 }, { unique: true }),
      db
        .collection('recent_quiz_progress')
        .createIndex({ userId: 1, quizId: 1 }, { unique: true }),
      db
        .collection('misc_info')
        .createIndex({ userId: 1, entryId: 1 }, { unique: true }),
    ])
      .then(() => undefined)
      .catch((err) => {
        globalThis.__bcsMongoIndexesReady = undefined;
        throw err;
      });
  }
  return globalThis.__bcsMongoIndexesReady;
}

export async function getMongoDb(): Promise<Db> {
  const client = await getMongoClient();
  const db = client.db(getMongoDbName());
  await ensureMongoIndexes(db);
  return db;
}

export function asPlainRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('INVALID_PAYLOAD: Expected a JSON object.');
  }
  const obj = value as Record<string, unknown>;
  for (const key of Object.keys(obj)) {
    if (
      key.startsWith('$') ||
      key === '__proto__' ||
      key === 'constructor' ||
      key === 'prototype'
    ) {
      throw new Error('INVALID_PAYLOAD: Unsafe property key.');
    }
  }
  return obj;
}

export function requireSafeString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

export function requireSubjectId(value: unknown): SubjectId {
  if (typeof value === 'string' && VALID_SUBJECT_IDS.has(value as SubjectId)) {
    return value as SubjectId;
  }
  throw new Error('INVALID_PAYLOAD: Invalid subjectId.');
}

export function requireSyllabusStatus(value: unknown): SyllabusStatus {
  if (typeof value === 'string' && VALID_SYLLABUS_STATUSES.has(value as SyllabusStatus)) {
    return value as SyllabusStatus;
  }
  throw new Error('INVALID_PAYLOAD: Invalid syllabus status.');
}

export function requireBatchGroup(
  value: unknown,
  fallback: BcsBatchGroup = 'custom'
): BcsBatchGroup {
  if (typeof value === 'string' && VALID_BATCH_GROUPS.has(value as BcsBatchGroup)) {
    return value as BcsBatchGroup;
  }
  return fallback;
}

export function requireModelTestMode(value: unknown): ModelTestMode {
  if (typeof value === 'string' && VALID_MODEL_TEST_MODES.has(value as ModelTestMode)) {
    return value as ModelTestMode;
  }
  throw new Error('INVALID_PAYLOAD: Invalid model test mode.');
}

export function requireFocusArea(
  value: unknown,
  fallback: RecentFocusArea = 'mixed'
): RecentFocusArea {
  if (typeof value === 'string' && VALID_FOCUS_AREAS.has(value as RecentFocusArea)) {
    return value as RecentFocusArea;
  }
  return fallback;
}

export function requireDocId(value: unknown, maxBytes = 128): string {
  if (typeof value !== 'string' || !isValidDocumentId(value, maxBytes)) {
    throw new Error('INVALID_PAYLOAD: Invalid document identifier.');
  }
  return value;
}

export function sanitizeOptionsTuple(raw: unknown): [string, string, string, string] {
  if (!Array.isArray(raw) || raw.length !== 4) {
    throw new Error('INVALID_PAYLOAD: Question options must contain 4 choices.');
  }
  const clean: [string, string, string, string] = [
    truncateUtf8(requireSafeString(raw[0]), FIELD_LIMITS.optionMaxBytes) || 'Option A',
    truncateUtf8(requireSafeString(raw[1]), FIELD_LIMITS.optionMaxBytes) || 'Option B',
    truncateUtf8(requireSafeString(raw[2]), FIELD_LIMITS.optionMaxBytes) || 'Option C',
    truncateUtf8(requireSafeString(raw[3]), FIELD_LIMITS.optionMaxBytes) || 'Option D',
  ];
  return clean;
}

export function sanitizeBankQuestionFields(
  userId: string,
  questionId: string,
  raw: Record<string, unknown>
) {
  const cleanQuestion = truncateUtf8(
    requireSafeString(raw.question),
    FIELD_LIMITS.questionMaxBytes
  );
  if (cleanQuestion.length < 3) {
    throw new Error('INVALID_PAYLOAD: Question text is too short.');
  }
  const options = sanitizeOptionsTuple(raw.options);
  const cleanBatch =
    truncateUtf8(requireSafeString(raw.bcsBatch, 'BCS Archive'), FIELD_LIMITS.bcsBatchMaxBytes) ||
    'BCS Archive';
  const normalizedBatchGroup =
    questionId.startsWith('recent_') || /^Recent\s*\(/i.test(cleanBatch)
      ? 'recent-affairs'
      : requireBatchGroup(raw.batchGroup, 'custom');
  return {
    userId,
    questionId,
    subjectId: requireSubjectId(raw.subjectId),
    bcsBatch: cleanBatch,
    batchGroup: normalizedBatchGroup,
    question: cleanQuestion,
    options,
    correctIndex: clampInt(Number(raw.correctIndex ?? 0), 0, 3),
    explanation: truncateUtf8(
      requireSafeString(raw.explanation),
      FIELD_LIMITS.explanationMaxBytes
    ),
    source:
      truncateUtf8(requireSafeString(raw.source, 'Personal Bank'), FIELD_LIMITS.sourceMaxBytes) ||
      'Personal Bank',
    updatedNote: truncateUtf8(
      requireSafeString(raw.updatedNote),
      FIELD_LIMITS.updatedNoteMaxBytes
    ),
    isCustom: Boolean(raw.isCustom),
  };
}

export function sanitizeDailyDigestFields(
  userId: string,
  raw: Record<string, unknown>
) {
  const dateKey = requireSafeString(raw.dateKey);
  if (!isValidDateKey(dateKey)) {
    throw new Error('INVALID_PAYLOAD: Invalid dateKey.');
  }
  const focusArea = requireFocusArea(raw.focusArea, 'mixed');
  const digestId = `${dateKey}__${focusArea}`;
  const rawItems = Array.isArray(raw.items) ? raw.items.slice(0, 20) : [];
  if (rawItems.length === 0) {
    throw new Error('INVALID_PAYLOAD: Daily digest requires at least one item.');
  }

  const items = rawItems.map((entry, idx) => {
    const obj = asPlainRecord(entry);
    const rawUrl = requireSafeString(obj.sourceUrl).trim();
    const safeUrl = /^https?:\/\//i.test(rawUrl)
      ? truncateUtf8(rawUrl, FIELD_LIMITS.digestSourceUrlMaxBytes)
      : '';
    return {
      id:
        typeof obj.id === 'string' && isValidDocumentId(obj.id, 80)
          ? obj.id
          : `item_${String(idx + 1).padStart(2, '0')}`,
      digestDate: dateKey,
      subjectId: requireSubjectId(obj.subjectId),
      topicTag: truncateUtf8(
        requireSafeString(obj.topicTag, 'সাম্প্রতিক বিষয়াবলি'),
        FIELD_LIMITS.digestTopicTagMaxBytes
      ),
      question: truncateUtf8(
        requireSafeString(obj.question),
        FIELD_LIMITS.questionMaxBytes
      ),
      options: sanitizeOptionsTuple(obj.options),
      correctIndex: clampInt(Number(obj.correctIndex ?? 0), 0, 3),
      explanation: truncateUtf8(
        requireSafeString(obj.explanation),
        FIELD_LIMITS.explanationMaxBytes
      ),
      sourceTitle: truncateUtf8(
        requireSafeString(obj.sourceTitle, 'সাম্প্রতিক সংবাদ বিশ্লেষণ'),
        FIELD_LIMITS.sourceMaxBytes
      ),
      sourceUrl: safeUrl,
    };
  });

  return {
    userId,
    digestId,
    dateKey,
    focusArea,
    title:
      truncateUtf8(requireSafeString(raw.title), FIELD_LIMITS.digestTitleMaxBytes) ||
      `বিসিএস সাম্প্রতিক বিষয়াবলি (${dateKey})`,
    summary: truncateUtf8(
      requireSafeString(raw.summary),
      FIELD_LIMITS.digestSummaryMaxBytes
    ),
    itemCount: items.length,
    modelUsed: truncateUtf8(requireSafeString(raw.modelUsed, 'groq/compound'), 80),
    items,
  };
}

export function requireMiscCategoryId(value: unknown): MiscCategoryId {
  if (typeof value === 'string' && VALID_MISC_CATEGORIES.has(value as MiscCategoryId)) {
    return value as MiscCategoryId;
  }
  throw new Error('INVALID_PAYLOAD: Invalid misc categoryId.');
}

export function sanitizeMiscInfoFields(
  userId: string,
  entryId: string,
  raw: Record<string, unknown>
) {
  const categoryId = requireMiscCategoryId(raw.categoryId);
  const subjectId = requireSubjectId(raw.subjectId);
  const title = truncateUtf8(
    requireSafeString(raw.title),
    FIELD_LIMITS.miscTitleMaxBytes
  );
  if (title.length < 2) {
    throw new Error('INVALID_PAYLOAD: Misc info title is too short.');
  }
  const subtitle = truncateUtf8(
    requireSafeString(raw.subtitle),
    FIELD_LIMITS.miscSubtitleMaxBytes
  );
  const summary = truncateUtf8(
    requireSafeString(raw.summary),
    FIELD_LIMITS.miscSummaryMaxBytes
  );

  const rawFacts = Array.isArray(raw.facts) ? raw.facts.slice(0, FIELD_LIMITS.miscMaxFacts) : [];
  const facts: MiscInfoFactRow[] = [];
  for (const item of rawFacts) {
    const row = asPlainRecord(item);
    const label = truncateUtf8(
      requireSafeString(row.label),
      FIELD_LIMITS.miscFactLabelMaxBytes
    );
    const value = truncateUtf8(
      requireSafeString(row.value),
      FIELD_LIMITS.miscFactValueMaxBytes
    );
    if (!label || !value) continue;
    const recall = truncateUtf8(
      requireSafeString(row.recallHighlight),
      FIELD_LIMITS.miscRecallMaxBytes
    );
    facts.push(recall ? { label, value, recallHighlight: recall } : { label, value });
  }
  if (facts.length === 0) {
    throw new Error('INVALID_PAYLOAD: At least one fact row is required.');
  }

  const extraPoints = Array.isArray(raw.extraPoints)
    ? raw.extraPoints
        .filter((item): item is string => typeof item === 'string')
        .map((item) => truncateUtf8(item, FIELD_LIMITS.miscExtraPointMaxBytes))
        .filter(Boolean)
        .slice(0, FIELD_LIMITS.miscMaxExtraPoints)
    : [];

  const examTip = truncateUtf8(
    requireSafeString(raw.examTip),
    FIELD_LIMITS.miscExamTipMaxBytes
  );

  const keywords = Array.isArray(raw.keywords)
    ? raw.keywords
        .filter((item): item is string => typeof item === 'string')
        .map((item) => truncateUtf8(item, FIELD_LIMITS.miscKeywordMaxBytes))
        .filter(Boolean)
        .slice(0, FIELD_LIMITS.miscMaxKeywords)
    : [];

  return {
    userId,
    entryId,
    categoryId,
    subjectId,
    title,
    subtitle,
    summary,
    facts,
    extraPoints,
    examTip,
    keywords,
  };
}
