import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { syncMongoAction } from '@/src/lib/mongoSync';
import {
  assertValidGmail,
  assertValidString,
  clampInt,
  emailToDocId,
  FIELD_LIMITS,
  isValidDateKey,
  isValidDocumentId,
  isValidEmailDocId,
  truncateUtf8,
  utf8ByteLength,
} from '@/src/lib/validation';
import type {
  AdminAuditAction,
  AdminAuditLogRecord,
  AnswerVerificationResult,
  ApprovedUserRecord,
  BankQuestionRecord,
  BcsBatchGroup,
  CustomQuestionRecord,
  DailyDigestItemRecord,
  DailyDigestRecord,
  McqQuestion,
  MiscCategoryId,
  MiscInfoEntryRecord,
  MiscInfoFactRow,
  ModelTestMode,
  ModelTestResultRecord,
  QuestionProgressRecord,
  RecentFocusArea,
  SignupRequestRecord,
  StudyNoteRecord,
  StudySessionRecord,
  StudyTaskRecord,
  SubjectId,
  SyllabusProgressRecord,
  SyllabusStatus,
  UserDailyDigestItemRecord,
  UserDailyDigestRecord,
} from '@/src/types/bcs';

function generateSafeId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
}

function getTimestampOrderValue(value: unknown): number {
  if (!value) return Date.now();
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : 0;
  }
  if (typeof value === 'object') {
    const maybeTs = value as {
      toMillis?: () => number;
      seconds?: number;
      nanoseconds?: number;
    };
    if (typeof maybeTs.toMillis === 'function') {
      return maybeTs.toMillis();
    }
    if (typeof maybeTs.seconds === 'number') {
      return maybeTs.seconds * 1000 + Math.floor((maybeTs.nanoseconds ?? 0) / 1_000_000);
    }
  }
  return 0;
}

function resolveOptionalProgressTimestampMs(value: unknown, pendingFallbackMs: number): number {
  if (value === undefined) return 0;
  if (value === null) return pendingFallbackMs;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : 0;
  }
  if (typeof value === 'object') {
    const maybeTs = value as {
      toMillis?: () => number;
      seconds?: number;
      nanoseconds?: number;
    };
    if (typeof maybeTs.toMillis === 'function') {
      return maybeTs.toMillis();
    }
    if (typeof maybeTs.seconds === 'number') {
      return maybeTs.seconds * 1000 + Math.floor((maybeTs.nanoseconds ?? 0) / 1_000_000);
    }
  }
  return 0;
}

export function getQuestionReadOrderMs(prog?: QuestionProgressRecord): number {
  if (!prog || !prog.isRead) return 0;
  const now = Date.now();
  if (prog.readAt !== undefined) {
    const readMs = resolveOptionalProgressTimestampMs(prog.readAt, now);
    if (readMs > 0) return readMs;
  }
  return resolveOptionalProgressTimestampMs(prog.updatedAt, now);
}

export function subscribeUserCollection<T>(
  userId: string,
  subcollection: string,
  onData: (items: T[]) => void,
  orderByField?: string,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = `users/${userId}/${subcollection}`;
  const colRef = collection(db, 'users', userId, subcollection);
  // Query solely on userId to avoid missing composite indexes; sort client-side when orderByField is specified.
  const q = query(colRef, where('userId', '==', userId));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<T, 'id'>),
      })) as T[];
      if (orderByField) {
        items.sort((a, b) => {
          const ta = getTimestampOrderValue((a as Record<string, unknown>)[orderByField]);
          const tb = getTimestampOrderValue((b as Record<string, unknown>)[orderByField]);
          return tb - ta;
        });
      }
      onData(items);
    },
    (error) => {
      if (onError) {
        console.error(`[Firestore Subscription Error @ ${path}]`, error);
        onError(error instanceof Error ? error : new Error(String(error)));
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveSyllabusProgress(
  userId: string,
  topicId: string,
  subjectId: SubjectId,
  status: SyllabusStatus,
  confidence: number
): Promise<void> {
  if (!isValidDocumentId(topicId, FIELD_LIMITS.topicIdMaxBytes)) {
    throw new Error('Invalid syllabus topic identifier.');
  }
  const path = `users/${userId}/syllabusProgress/${topicId}`;
  const ref = doc(db, 'users', userId, 'syllabusProgress', topicId);
  const safeConfidence = clampInt(confidence, 1, 5);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        status,
        confidence: safeConfidence,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId,
        topicId,
        subjectId,
        status,
        confidence: safeConfidence,
        updatedAt: serverTimestamp(),
      } satisfies Omit<SyllabusProgressRecord, 'updatedAt'> & { updatedAt: unknown });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  await syncMongoAction('saveSyllabusProgress', {
    topicId,
    subjectId,
    status,
    confidence: safeConfidence,
  });
}

function isNotFoundFirestoreError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = (error as { code?: unknown }).code;
  if (code === 'not-found') return true;
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return msg.includes('no document to update') || msg.includes('not-found');
  }
  return false;
}

export async function recordQuestionAttempt(
  userId: string,
  questionId: string,
  subjectId: SubjectId,
  isCorrect: boolean,
  existing?: QuestionProgressRecord
): Promise<void> {
  if (!isValidDocumentId(questionId, FIELD_LIMITS.questionIdMaxBytes)) {
    throw new Error('Invalid question identifier.');
  }
  const path = `users/${userId}/questionProgress/${questionId}`;
  const ref = doc(db, 'users', userId, 'questionProgress', questionId);

  const nextAttempts = clampInt((existing?.attempts ?? 0) + 1, 1, 10000);
  const nextCorrect = clampInt(
    (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0),
    0,
    nextAttempts
  );

  const createPayload = {
    userId,
    questionId,
    subjectId,
    attempts: nextAttempts,
    correctCount: nextCorrect,
    lastWrong: !isCorrect,
    bookmarked: Boolean(existing?.bookmarked),
    ...(typeof existing?.isRead === 'boolean' ? { isRead: existing.isRead } : {}),
    ...(typeof existing?.trashed === 'boolean' ? { trashed: existing.trashed } : {}),
    ...(typeof existing?.purged === 'boolean' ? { purged: existing.purged } : {}),
    updatedAt: serverTimestamp(),
  };

  try {
    const hasConfirmedDoc = Boolean(existing && existing.updatedAt !== undefined);
    if (hasConfirmedDoc) {
      try {
        await updateDoc(ref, {
          attempts: nextAttempts,
          correctCount: nextCorrect,
          lastWrong: !isCorrect,
          updatedAt: serverTimestamp(),
        });
      } catch (updateErr) {
        if (!isNotFoundFirestoreError(updateErr)) throw updateErr;
        await setDoc(ref, createPayload);
      }
    } else {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const current = snap.data() as Partial<QuestionProgressRecord>;
        const liveAttempts = clampInt((current.attempts ?? 0) + 1, 1, 10000);
        const liveCorrect = clampInt(
          (current.correctCount ?? 0) + (isCorrect ? 1 : 0),
          0,
          liveAttempts
        );
        await updateDoc(ref, {
          attempts: liveAttempts,
          correctCount: liveCorrect,
          lastWrong: !isCorrect,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, createPayload);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  await syncMongoAction('recordQuestionAttempt', {
    questionId,
    subjectId,
    isCorrect,
    baseAttempts: existing?.attempts ?? 0,
    baseCorrectCount: existing?.correctCount ?? 0,
    bookmarked: Boolean(existing?.bookmarked),
    isRead: Boolean(existing?.isRead),
    trashed: Boolean(existing?.trashed),
    purged: Boolean(existing?.purged),
  });
}

export async function toggleQuestionBookmark(
  userId: string,
  questionId: string,
  subjectId: SubjectId,
  nextBookmarked: boolean,
  existing?: QuestionProgressRecord
): Promise<void> {
  if (!isValidDocumentId(questionId, FIELD_LIMITS.questionIdMaxBytes)) {
    throw new Error('Invalid question identifier.');
  }
  const path = `users/${userId}/questionProgress/${questionId}`;
  const ref = doc(db, 'users', userId, 'questionProgress', questionId);

  const createPayload = {
    userId,
    questionId,
    subjectId,
    attempts: clampInt(existing?.attempts ?? 0, 0, 10000),
    correctCount: clampInt(existing?.correctCount ?? 0, 0, clampInt(existing?.attempts ?? 0, 0, 10000)),
    lastWrong: Boolean(existing?.lastWrong),
    bookmarked: nextBookmarked,
    ...(typeof existing?.isRead === 'boolean' ? { isRead: existing.isRead } : {}),
    ...(typeof existing?.trashed === 'boolean' ? { trashed: existing.trashed } : {}),
    ...(typeof existing?.purged === 'boolean' ? { purged: existing.purged } : {}),
    updatedAt: serverTimestamp(),
  };

  try {
    const hasConfirmedDoc = Boolean(existing && existing.updatedAt !== undefined);
    if (hasConfirmedDoc) {
      try {
        await updateDoc(ref, {
          bookmarked: nextBookmarked,
          updatedAt: serverTimestamp(),
        });
      } catch (updateErr) {
        if (!isNotFoundFirestoreError(updateErr)) throw updateErr;
        await setDoc(ref, createPayload);
      }
    } else {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          bookmarked: nextBookmarked,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, createPayload);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  await syncMongoAction('toggleBookmark', {
    questionId,
    subjectId,
    bookmarked: nextBookmarked,
    attempts: existing?.attempts ?? 0,
    correctCount: existing?.correctCount ?? 0,
    lastWrong: Boolean(existing?.lastWrong),
    isRead: Boolean(existing?.isRead),
    trashed: Boolean(existing?.trashed),
    purged: Boolean(existing?.purged),
  });
}

export async function toggleQuestionRead(
  userId: string,
  questionId: string,
  subjectId: SubjectId,
  nextRead: boolean,
  existing?: QuestionProgressRecord
): Promise<void> {
  if (!isValidDocumentId(questionId, FIELD_LIMITS.questionIdMaxBytes)) {
    throw new Error('Invalid question identifier.');
  }
  const path = `users/${userId}/questionProgress/${questionId}`;
  const ref = doc(db, 'users', userId, 'questionProgress', questionId);
  const createPayload = {
    userId,
    questionId,
    subjectId,
    attempts: clampInt(existing?.attempts ?? 0, 0, 10000),
    correctCount: clampInt(existing?.correctCount ?? 0, 0, clampInt(existing?.attempts ?? 0, 0, 10000)),
    lastWrong: Boolean(existing?.lastWrong),
    bookmarked: Boolean(existing?.bookmarked),
    isRead: nextRead,
    trashed: Boolean(existing?.trashed),
    purged: Boolean(existing?.purged),
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = existing ? null : await getDoc(ref);
    if (existing || snap?.exists()) {
      try {
        await updateDoc(ref, {
          isRead: nextRead,
          updatedAt: serverTimestamp(),
        });
      } catch (updateErr) {
        if (!isNotFoundFirestoreError(updateErr)) throw updateErr;
        await setDoc(ref, createPayload);
      }
    } else {
      await setDoc(ref, createPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  await syncMongoAction('toggleRead', {
    questionId,
    subjectId,
    isRead: nextRead,
  });
}

export async function moveQuestionToTrash(
  userId: string,
  questionId: string,
  subjectId: SubjectId,
  existing?: QuestionProgressRecord
): Promise<void> {
  if (!isValidDocumentId(questionId, FIELD_LIMITS.questionIdMaxBytes)) {
    throw new Error('Invalid question identifier.');
  }
  const path = `users/${userId}/questionProgress/${questionId}`;
  const ref = doc(db, 'users', userId, 'questionProgress', questionId);
  const createPayload = {
    userId,
    questionId,
    subjectId,
    attempts: clampInt(existing?.attempts ?? 0, 0, 10000),
    correctCount: clampInt(existing?.correctCount ?? 0, 0, clampInt(existing?.attempts ?? 0, 0, 10000)),
    lastWrong: Boolean(existing?.lastWrong),
    bookmarked: Boolean(existing?.bookmarked),
    isRead: Boolean(existing?.isRead),
    trashed: true,
    purged: false,
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = existing ? null : await getDoc(ref);
    if (existing || snap?.exists()) {
      try {
        await updateDoc(ref, {
          trashed: true,
          purged: false,
          updatedAt: serverTimestamp(),
        });
      } catch (updateErr) {
        if (!isNotFoundFirestoreError(updateErr)) throw updateErr;
        await setDoc(ref, createPayload);
      }
    } else {
      await setDoc(ref, createPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  await syncMongoAction('moveToTrash', {
    questionId,
    subjectId,
  });
}

export async function restoreQuestionFromTrash(
  userId: string,
  questionId: string,
  subjectId: SubjectId,
  existing?: QuestionProgressRecord
): Promise<void> {
  if (!isValidDocumentId(questionId, FIELD_LIMITS.questionIdMaxBytes)) {
    throw new Error('Invalid question identifier.');
  }
  const path = `users/${userId}/questionProgress/${questionId}`;
  const ref = doc(db, 'users', userId, 'questionProgress', questionId);
  const createPayload = {
    userId,
    questionId,
    subjectId,
    attempts: clampInt(existing?.attempts ?? 0, 0, 10000),
    correctCount: clampInt(existing?.correctCount ?? 0, 0, clampInt(existing?.attempts ?? 0, 0, 10000)),
    lastWrong: Boolean(existing?.lastWrong),
    bookmarked: Boolean(existing?.bookmarked),
    isRead: Boolean(existing?.isRead),
    trashed: false,
    purged: false,
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = existing ? null : await getDoc(ref);
    if (existing || snap?.exists()) {
      try {
        await updateDoc(ref, {
          trashed: false,
          purged: false,
          updatedAt: serverTimestamp(),
        });
      } catch (updateErr) {
        if (!isNotFoundFirestoreError(updateErr)) throw updateErr;
        await setDoc(ref, createPayload);
      }
    } else {
      await setDoc(ref, createPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  await syncMongoAction('restoreFromTrash', {
    questionId,
    subjectId,
  });
}

export async function permanentlyDeleteTrashedQuestion(
  userId: string,
  question: McqQuestion,
  existing?: QuestionProgressRecord
): Promise<void> {
  if (!isValidDocumentId(question.id, FIELD_LIMITS.questionIdMaxBytes)) {
    throw new Error('Invalid question identifier.');
  }

  if (question.inDatabase) {
    try {
      await deleteDoc(doc(db, 'users', userId, 'questionBank', question.id));
    } catch {
      // Check legacy customQuestions if not in questionBank
    }
    if (question.id.startsWith('cq_')) {
      try {
        await deleteDoc(doc(db, 'users', userId, 'customQuestions', question.id));
      } catch {
        // Ignore if absent
      }
    }
  }

  // Personal custom questions deleted from DB do not reappear from static JSON archives
  const isPureCustom =
    Boolean(question.isCustom) &&
    !question.id.startsWith('q_') &&
    !question.id.startsWith('bcs_') &&
    !question.id.startsWith('psc_') &&
    !question.id.startsWith('oth_') &&
    !question.id.startsWith('livemcq_');

  const progressPath = `users/${userId}/questionProgress/${question.id}`;
  const progressRef = doc(db, 'users', userId, 'questionProgress', question.id);

  if (isPureCustom) {
    try {
      const snap = existing ? null : await getDoc(progressRef);
      if (existing || snap?.exists()) {
        try {
          await deleteDoc(progressRef);
        } catch (delErr) {
          if (!isNotFoundFirestoreError(delErr)) throw delErr;
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, progressPath);
    }
    await syncMongoAction('purgeQuestion', {
      questionId: question.id,
      subjectId: question.subjectId,
      isPureCustom: true,
    });
    return;
  }

  const purgePayload = {
    userId,
    questionId: question.id,
    subjectId: question.subjectId,
    attempts: clampInt(existing?.attempts ?? 0, 0, 10000),
    correctCount: clampInt(existing?.correctCount ?? 0, 0, clampInt(existing?.attempts ?? 0, 0, 10000)),
    lastWrong: Boolean(existing?.lastWrong),
    bookmarked: Boolean(existing?.bookmarked),
    isRead: Boolean(existing?.isRead),
    trashed: true,
    purged: true,
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = existing ? null : await getDoc(progressRef);
    if (existing || snap?.exists()) {
      try {
        await updateDoc(progressRef, {
          trashed: true,
          purged: true,
          updatedAt: serverTimestamp(),
        });
      } catch (updateErr) {
        if (!isNotFoundFirestoreError(updateErr)) throw updateErr;
        await setDoc(progressRef, purgePayload);
      }
    } else {
      await setDoc(progressRef, purgePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, progressPath);
  }
  await syncMongoAction('purgeQuestion', {
    questionId: question.id,
    subjectId: question.subjectId,
    isPureCustom: false,
  });
}

export async function createCustomQuestion(
  userId: string,
  input: {
    subjectId: SubjectId;
    question: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
    source: string;
  }
): Promise<void> {
  const id = generateSafeId('cq');
  const path = `users/${userId}/customQuestions/${id}`;

  const cleanQuestion = assertValidString(
    input.question,
    'Question',
    FIELD_LIMITS.questionMinBytes,
    FIELD_LIMITS.questionMaxBytes
  );
  const cleanOptions: [string, string, string, string] = [
    assertValidString(input.options[0], 'Option A', 1, FIELD_LIMITS.optionMaxBytes),
    assertValidString(input.options[1], 'Option B', 1, FIELD_LIMITS.optionMaxBytes),
    assertValidString(input.options[2], 'Option C', 1, FIELD_LIMITS.optionMaxBytes),
    assertValidString(input.options[3], 'Option D', 1, FIELD_LIMITS.optionMaxBytes),
  ];
  const cleanExplanation = truncateUtf8(
    input.explanation,
    FIELD_LIMITS.explanationMaxBytes
  );
  const cleanSource = truncateUtf8(
    input.source || 'Personal Bank',
    FIELD_LIMITS.sourceMaxBytes
  );
  const safeCorrectIndex = clampInt(input.correctIndex, 0, 3);

  try {
    await setDoc(doc(db, 'users', userId, 'customQuestions', id), {
      userId,
      subjectId: input.subjectId,
      question: cleanQuestion,
      options: cleanOptions,
      correctIndex: safeCorrectIndex,
      explanation: cleanExplanation,
      source: cleanSource,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  await syncMongoAction('saveCustomQuestion', {
    questionId: id,
    subjectId: input.subjectId,
    question: cleanQuestion,
    options: cleanOptions,
    correctIndex: safeCorrectIndex,
    explanation: cleanExplanation,
    source: cleanSource,
  });
}

export async function deleteCustomQuestion(
  userId: string,
  questionId: string
): Promise<void> {
  const path = `users/${userId}/customQuestions/${questionId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'customQuestions', questionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  await syncMongoAction('deleteCustomQuestion', { questionId });
}

export async function seedQuestionBankToFirestore(
  userId: string,
  questions: McqQuestion[],
  existingIds: Set<string>
): Promise<number> {
  const missing = questions.filter(
    (q) => !existingIds.has(q.id) && isValidDocumentId(q.id, FIELD_LIMITS.questionIdMaxBytes)
  );
  if (missing.length === 0) return 0;

  const chunkSize = 400;
  let written = 0;

  const mongoChunks: Array<Array<Record<string, unknown>>> = [];
  try {
    for (let i = 0; i < missing.length; i += chunkSize) {
      const chunk = missing.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      const mongoChunk: Array<Record<string, unknown>> = [];
      for (const q of chunk) {
        const cleanQuestion = truncateUtf8(q.question, FIELD_LIMITS.questionMaxBytes);
        const cleanOptions: [string, string, string, string] = [
          truncateUtf8(q.options[0], FIELD_LIMITS.optionMaxBytes) || 'Option A',
          truncateUtf8(q.options[1], FIELD_LIMITS.optionMaxBytes) || 'Option B',
          truncateUtf8(q.options[2], FIELD_LIMITS.optionMaxBytes) || 'Option C',
          truncateUtf8(q.options[3], FIELD_LIMITS.optionMaxBytes) || 'Option D',
        ];
        const cleanBatch =
          truncateUtf8(q.bcsBatch || 'BCS Archive', FIELD_LIMITS.bcsBatchMaxBytes) || 'BCS Archive';
        const cleanBatchGroup =
          q.batchGroup ??
          (q.id.startsWith('recent_') || /^Recent\s*\(/i.test(cleanBatch)
            ? 'recent-affairs'
            : '45th-50th');
        const cleanCorrect = clampInt(q.correctIndex, 0, 3);
        const cleanExplanation = truncateUtf8(q.explanation || '', FIELD_LIMITS.explanationMaxBytes);
        const cleanSource = truncateUtf8(q.source || 'BCS Archive', FIELD_LIMITS.sourceMaxBytes);
        const cleanUpdatedNote = truncateUtf8(q.updatedNote || '', FIELD_LIMITS.updatedNoteMaxBytes);
        const isCustom = Boolean(q.isCustom);

        const ref = doc(db, 'users', userId, 'questionBank', q.id);
        batch.set(ref, {
          userId,
          questionId: q.id,
          subjectId: q.subjectId,
          bcsBatch: cleanBatch,
          batchGroup: cleanBatchGroup,
          question: cleanQuestion,
          options: cleanOptions,
          correctIndex: cleanCorrect,
          explanation: cleanExplanation,
          source: cleanSource,
          updatedNote: cleanUpdatedNote,
          isCustom,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        mongoChunk.push({
          questionId: q.id,
          subjectId: q.subjectId,
          bcsBatch: cleanBatch,
          batchGroup: cleanBatchGroup,
          question: cleanQuestion,
          options: cleanOptions,
          correctIndex: cleanCorrect,
          explanation: cleanExplanation,
          source: cleanSource,
          updatedNote: cleanUpdatedNote,
          isCustom,
        });
      }
      await batch.commit();
      mongoChunks.push(mongoChunk);
      written += chunk.length;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${userId}/questionBank`);
  }
  for (const mongoChunk of mongoChunks) {
    await syncMongoAction('seedQuestionBank', { items: mongoChunk });
  }
  return written;
}

export function mergeVerificationResult(
  existing: AnswerVerificationResult | undefined,
  incoming: AnswerVerificationResult
): AnswerVerificationResult {
  if (!existing) {
    return incoming;
  }

  const incomingHasVerify = incoming.hasVerify !== false;
  const incomingHasShortNote = Boolean(
    incoming.hasShortNote ||
      incoming.shortNote ||
      (incoming.keyFacts && incoming.keyFacts.length > 0) ||
      (incoming.relatedTopics && incoming.relatedTopics.length > 0)
  );

  const mergedSources: Array<{ title: string; url: string }> = [];
  const seen = new Set<string>();
  for (const src of [...(incoming.sources ?? []), ...(existing.sources ?? [])]) {
    if (src?.url && !seen.has(src.url)) {
      seen.add(src.url);
      mergedSources.push(src);
    }
  }

  return {
    status: incomingHasVerify ? incoming.status : existing.status,
    isLatest: incomingHasVerify ? incoming.isLatest : existing.isLatest,
    suggestedCorrectIndex: incomingHasVerify
      ? incoming.suggestedCorrectIndex
      : existing.suggestedCorrectIndex,
    summary: incomingHasVerify ? incoming.summary : existing.summary,
    latestFacts: incomingHasVerify ? incoming.latestFacts : existing.latestFacts,
    hasVerify: Boolean(existing.hasVerify || incomingHasVerify),
    hasShortNote: Boolean(existing.hasShortNote || incomingHasShortNote),
    topicTitle: incomingHasShortNote
      ? incoming.topicTitle ?? existing.topicTitle
      : existing.topicTitle,
    shortNote: incomingHasShortNote
      ? incoming.shortNote ?? existing.shortNote
      : existing.shortNote,
    keyFacts: incomingHasShortNote
      ? incoming.keyFacts ?? existing.keyFacts
      : existing.keyFacts,
    relatedTopics: incomingHasShortNote
      ? incoming.relatedTopics ?? existing.relatedTopics
      : existing.relatedTopics,
    examTip: incomingHasShortNote
      ? incoming.examTip ?? existing.examTip
      : existing.examTip,
    checkedAt: incoming.checkedAt,
    modelUsed: incoming.modelUsed,
    confidence: incomingHasVerify
      ? incoming.confidence ?? existing.confidence
      : existing.confidence,
    changeCategory: incomingHasVerify
      ? incoming.changeCategory ?? existing.changeCategory
      : existing.changeCategory,
    optionNotes: incomingHasVerify
      ? incoming.optionNotes ?? existing.optionNotes
      : existing.optionNotes,
    sources: mergedSources.slice(0, 6),
    userFeedback: incoming.userFeedback,
  };
}

export function mergeVerificationIntoExplanation(
  existingExplanation: string | undefined,
  verdict: AnswerVerificationResult,
  dateKey: string
): string {
  const cleanExisting = (existingExplanation ?? '').trim();
  const hasVerifyContent = verdict.hasVerify !== false;
  const summary = hasVerifyContent ? verdict.summary.trim() : '';
  const facts = hasVerifyContent ? verdict.latestFacts.trim() : '';
  const shortNote = (verdict.shortNote ?? '').trim();
  const keyFactsText = (verdict.keyFacts ?? [])
    .map((f) => f.trim())
    .filter(Boolean)
    .slice(0, 4)
    .map((f) => `• ${f}`)
    .join('\n');

  const detailParts: string[] = [];
  if (summary && !facts.includes(summary)) {
    detailParts.push(summary);
  }
  if (facts) {
    detailParts.push(facts);
  }
  if (shortNote && !facts.includes(shortNote)) {
    detailParts.push(`${detailParts.length > 0 ? '\n' : ''}সংক্ষিপ্ত নোট: ${shortNote}`);
  }
  if (keyFactsText) {
    detailParts.push(`${detailParts.length > 0 ? '\n' : ''}গুরুত্বপূর্ণ তথ্য:\n${keyFactsText}`);
  }

  const snippet = detailParts.join(' ').trim();
  if (!snippet) {
    return truncateUtf8(cleanExisting, FIELD_LIMITS.explanationMaxBytes);
  }

  if (cleanExisting.includes(snippet)) {
    return truncateUtf8(cleanExisting, FIELD_LIMITS.explanationMaxBytes);
  }

  const label = `[সর্বশেষ যাচাই (${dateKey}) · ${verdict.modelUsed}]: `;
  const clampedAddition = truncateUtf8(`${label}${snippet}`, FIELD_LIMITS.explanationMaxBytes);

  if (!cleanExisting) {
    return clampedAddition;
  }

  const separator = '\n\n';
  const combined = `${cleanExisting}${separator}${clampedAddition}`;
  if (utf8ByteLength(combined) <= FIELD_LIMITS.explanationMaxBytes) {
    return combined;
  }

  const reservedAddition = truncateUtf8(
    `${label}${snippet}`,
    Math.min(1800, FIELD_LIMITS.explanationMaxBytes - 40)
  );
  const remainingForExisting =
    FIELD_LIMITS.explanationMaxBytes -
    utf8ByteLength(separator) -
    utf8ByteLength(reservedAddition);
  if (remainingForExisting <= 24) {
    return reservedAddition;
  }
  const trimmedExisting = truncateUtf8(cleanExisting, remainingForExisting);
  return `${trimmedExisting}${separator}${reservedAddition}`;
}

export async function saveBankQuestion(
  userId: string,
  input: {
    id?: string;
    subjectId: SubjectId;
    bcsBatch: string;
    batchGroup: BcsBatchGroup;
    question: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
    source: string;
    updatedNote: string;
    isCustom: boolean;
    existsInDb?: boolean;
  }
): Promise<string> {
  const id = input.id && isValidDocumentId(input.id, FIELD_LIMITS.questionIdMaxBytes)
    ? input.id
    : generateSafeId('bq');
  const path = `users/${userId}/questionBank/${id}`;

  const cleanQuestion = assertValidString(
    input.question,
    'Question',
    FIELD_LIMITS.questionMinBytes,
    FIELD_LIMITS.questionMaxBytes
  );
  const cleanOptions: [string, string, string, string] = [
    assertValidString(input.options[0], 'Option A', 1, FIELD_LIMITS.optionMaxBytes),
    assertValidString(input.options[1], 'Option B', 1, FIELD_LIMITS.optionMaxBytes),
    assertValidString(input.options[2], 'Option C', 1, FIELD_LIMITS.optionMaxBytes),
    assertValidString(input.options[3], 'Option D', 1, FIELD_LIMITS.optionMaxBytes),
  ];
  const cleanBatch =
    truncateUtf8(input.bcsBatch || 'Personal Bank', FIELD_LIMITS.bcsBatchMaxBytes) ||
    'Personal Bank';
  const cleanExplanation = truncateUtf8(input.explanation || '', FIELD_LIMITS.explanationMaxBytes);
  const cleanSource = truncateUtf8(input.source || 'Personal Bank', FIELD_LIMITS.sourceMaxBytes);
  const cleanUpdatedNote = truncateUtf8(input.updatedNote || '', FIELD_LIMITS.updatedNoteMaxBytes);
  const safeCorrectIndex = clampInt(input.correctIndex, 0, 3);

  try {
    const ref = doc(db, 'users', userId, 'questionBank', id);
    const snap = input.id ? await getDoc(ref) : null;
    if (snap?.exists()) {
      await updateDoc(ref, {
        subjectId: input.subjectId,
        bcsBatch: cleanBatch,
        batchGroup: input.batchGroup,
        question: cleanQuestion,
        options: cleanOptions,
        correctIndex: safeCorrectIndex,
        explanation: cleanExplanation,
        source: cleanSource,
        updatedNote: cleanUpdatedNote,
        isCustom: input.isCustom,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId,
        questionId: id,
        subjectId: input.subjectId,
        bcsBatch: cleanBatch,
        batchGroup: input.batchGroup,
        question: cleanQuestion,
        options: cleanOptions,
        correctIndex: safeCorrectIndex,
        explanation: cleanExplanation,
        source: cleanSource,
        updatedNote: cleanUpdatedNote,
        isCustom: input.isCustom,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  await syncMongoAction('saveBankQuestion', {
    questionId: id,
    subjectId: input.subjectId,
    bcsBatch: cleanBatch,
    batchGroup: input.batchGroup,
    question: cleanQuestion,
    options: cleanOptions,
    correctIndex: safeCorrectIndex,
    explanation: cleanExplanation,
    source: cleanSource,
    updatedNote: cleanUpdatedNote,
    isCustom: input.isCustom,
  });
  return id;
}

export async function deleteBankQuestion(
  userId: string,
  questionId: string
): Promise<void> {
  const path = `users/${userId}/questionBank/${questionId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'questionBank', questionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  await syncMongoAction('deleteBankQuestion', { questionId });
}

export async function importQuestionsToFirestore(
  userId: string,
  items: Array<{
    subjectId: SubjectId;
    bcsBatch?: string;
    batchGroup?: BcsBatchGroup;
    question: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation?: string;
    source?: string;
    updatedNote?: string;
  }>
): Promise<number> {
  const validItems = items.filter(
    (item) =>
      item.question?.trim().length >= 3 &&
      Array.isArray(item.options) &&
      item.options.length === 4 &&
      item.options.every((o) => typeof o === 'string' && o.trim().length >= 1)
  );
  if (validItems.length === 0) return 0;

  const chunkSize = 350;
  let imported = 0;
  const mongoChunks: Array<Array<Record<string, unknown>>> = [];
  try {
    for (let i = 0; i < validItems.length; i += chunkSize) {
      const chunk = validItems.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      const mongoChunk: Array<Record<string, unknown>> = [];
      for (const item of chunk) {
        const id = generateSafeId('imp');
        const cleanBatch =
          truncateUtf8(item.bcsBatch || 'Imported Bank', FIELD_LIMITS.bcsBatchMaxBytes) ||
          'Imported Bank';
        const cleanBatchGroup =
          item.batchGroup ??
          (/^Recent\s*\(/i.test(cleanBatch) ? 'recent-affairs' : 'custom');
        const cleanQuestion = truncateUtf8(item.question, FIELD_LIMITS.questionMaxBytes);
        const cleanOptions: [string, string, string, string] = [
          truncateUtf8(item.options[0], FIELD_LIMITS.optionMaxBytes),
          truncateUtf8(item.options[1], FIELD_LIMITS.optionMaxBytes),
          truncateUtf8(item.options[2], FIELD_LIMITS.optionMaxBytes),
          truncateUtf8(item.options[3], FIELD_LIMITS.optionMaxBytes),
        ];
        const cleanCorrect = clampInt(item.correctIndex, 0, 3);
        const cleanExplanation = truncateUtf8(
          item.explanation || '',
          FIELD_LIMITS.explanationMaxBytes
        );
        const cleanSource = truncateUtf8(item.source || 'JSON Import', FIELD_LIMITS.sourceMaxBytes);
        const cleanUpdatedNote = truncateUtf8(
          item.updatedNote || '',
          FIELD_LIMITS.updatedNoteMaxBytes
        );

        const ref = doc(db, 'users', userId, 'questionBank', id);
        batch.set(ref, {
          userId,
          questionId: id,
          subjectId: item.subjectId,
          bcsBatch: cleanBatch,
          batchGroup: cleanBatchGroup,
          question: cleanQuestion,
          options: cleanOptions,
          correctIndex: cleanCorrect,
          explanation: cleanExplanation,
          source: cleanSource,
          updatedNote: cleanUpdatedNote,
          isCustom: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        mongoChunk.push({
          questionId: id,
          subjectId: item.subjectId,
          bcsBatch: cleanBatch,
          batchGroup: cleanBatchGroup,
          question: cleanQuestion,
          options: cleanOptions,
          correctIndex: cleanCorrect,
          explanation: cleanExplanation,
          source: cleanSource,
          updatedNote: cleanUpdatedNote,
          isCustom: true,
        });
      }
      await batch.commit();
      mongoChunks.push(mongoChunk);
      imported += chunk.length;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${userId}/questionBank`);
  }
  for (const mongoChunk of mongoChunks) {
    await syncMongoAction('importQuestions', { items: mongoChunk });
  }
  return imported;
}

export async function saveModelTestResult(
  userId: string,
  input: {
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
): Promise<void> {
  const id = generateSafeId('mt');
  const path = `users/${userId}/modelTestResults/${id}`;

  const cleanTitle = assertValidString(
    input.title,
    'Test title',
    FIELD_LIMITS.testTitleMinBytes,
    FIELD_LIMITS.testTitleMaxBytes
  );
  const cleanSubjectFilter = truncateUtf8(input.subjectFilter, 50) || 'all';
  const totalQuestions = clampInt(input.totalQuestions, 1, 200);
  const answeredCount = clampInt(input.answeredCount, 0, totalQuestions);
  const correctCount = clampInt(input.correctCount, 0, answeredCount);
  const wrongCount = clampInt(input.wrongCount, 0, Math.max(0, answeredCount - correctCount));
  const rawScore = Number.isFinite(input.score) ? Number(input.score.toFixed(2)) : 0;
  const score = Math.min(200, Math.max(-100, rawScore));
  const durationSeconds = clampInt(input.durationSeconds, 0, 18000);

  try {
    await setDoc(doc(db, 'users', userId, 'modelTestResults', id), {
      userId,
      title: cleanTitle,
      mode: input.mode,
      subjectFilter: cleanSubjectFilter,
      totalQuestions,
      answeredCount,
      correctCount,
      wrongCount,
      score,
      durationSeconds,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  await syncMongoAction('saveModelTestResult', {
    resultId: id,
    title: cleanTitle,
    mode: input.mode,
    subjectFilter: cleanSubjectFilter,
    totalQuestions,
    answeredCount,
    correctCount,
    wrongCount,
    score,
    durationSeconds,
  });
}

export async function deleteModelTestResult(
  userId: string,
  resultId: string
): Promise<void> {
  const path = `users/${userId}/modelTestResults/${resultId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'modelTestResults', resultId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  await syncMongoAction('deleteModelTestResult', { resultId });
}

export async function saveStudyNote(
  userId: string,
  input: {
    id?: string;
    subjectId: SubjectId;
    title: string;
    content: string;
    pinned: boolean;
  }
): Promise<string> {
  const trimmedTitle = input.title.trim();
  if (utf8ByteLength(trimmedTitle) < FIELD_LIMITS.noteTitleMinBytes) {
    throw new Error('Note title cannot be empty.');
  }
  const cleanTitle = truncateUtf8(trimmedTitle, FIELD_LIMITS.noteTitleMaxBytes);

  const trimmedContent = input.content.trim();
  if (utf8ByteLength(trimmedContent) < FIELD_LIMITS.noteContentMinBytes) {
    throw new Error('Note content cannot be empty.');
  }
  const cleanContent = truncateUtf8(trimmedContent, FIELD_LIMITS.noteContentMaxBytes);

  const targetId =
    input.id && isValidDocumentId(input.id, 128) ? input.id : generateSafeId('note');
  const path = `users/${userId}/studyNotes/${targetId}`;
  const ref = doc(db, 'users', userId, 'studyNotes', targetId);

  try {
    const snap = input.id ? await getDoc(ref) : null;
    if (snap?.exists()) {
      await updateDoc(ref, {
        subjectId: input.subjectId,
        title: cleanTitle,
        content: cleanContent,
        pinned: input.pinned,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId,
        subjectId: input.subjectId,
        title: cleanTitle,
        content: cleanContent,
        pinned: input.pinned,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
  await syncMongoAction('saveStudyNote', {
    noteId: targetId,
    subjectId: input.subjectId,
    title: cleanTitle,
    content: cleanContent,
    pinned: input.pinned,
  });
  return targetId;
}

export async function toggleStudyNotePin(
  userId: string,
  noteId: string,
  pinned: boolean,
  fallbackBase?: StudyNoteRecord
): Promise<void> {
  const path = `users/${userId}/studyNotes/${noteId}`;
  const ref = doc(db, 'users', userId, 'studyNotes', noteId);
  let mutated = false;
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        pinned,
        updatedAt: serverTimestamp(),
      });
      mutated = true;
    } else if (fallbackBase) {
      await setDoc(ref, {
        userId,
        subjectId: fallbackBase.subjectId,
        title: truncateUtf8(fallbackBase.title, FIELD_LIMITS.noteTitleMaxBytes) || 'Revision Note',
        content:
          truncateUtf8(fallbackBase.content, FIELD_LIMITS.noteContentMaxBytes) || 'Saved note',
        pinned,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      mutated = true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  if (mutated) {
    await syncMongoAction('toggleNotePin', {
      noteId,
      pinned,
      ...(fallbackBase
        ? {
            subjectId: fallbackBase.subjectId,
            title: fallbackBase.title,
            content: fallbackBase.content,
          }
        : {}),
    });
  }
}

export async function deleteStudyNote(
  userId: string,
  noteId: string
): Promise<void> {
  const path = `users/${userId}/studyNotes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'studyNotes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  await syncMongoAction('deleteStudyNote', { noteId });
}

export async function createStudyTask(
  userId: string,
  input: {
    subjectId: SubjectId;
    title: string;
    dueDate: string;
  }
): Promise<void> {
  const id = generateSafeId('task');
  const path = `users/${userId}/studyTasks/${id}`;
  const cleanTitle = assertValidString(
    input.title,
    'Task title',
    FIELD_LIMITS.taskTitleMinBytes,
    FIELD_LIMITS.taskTitleMaxBytes
  );
  const cleanDate = truncateUtf8(input.dueDate, 20);

  try {
    await setDoc(doc(db, 'users', userId, 'studyTasks', id), {
      userId,
      subjectId: input.subjectId,
      title: cleanTitle,
      completed: false,
      dueDate: cleanDate,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  await syncMongoAction('createStudyTask', {
    taskId: id,
    subjectId: input.subjectId,
    title: cleanTitle,
    completed: false,
    dueDate: cleanDate,
  });
}

export async function toggleStudyTask(
  userId: string,
  taskId: string,
  completed: boolean
): Promise<void> {
  const path = `users/${userId}/studyTasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'studyTasks', taskId), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
  await syncMongoAction('toggleStudyTask', { taskId, completed });
}

export async function deleteStudyTask(
  userId: string,
  taskId: string
): Promise<void> {
  const path = `users/${userId}/studyTasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'studyTasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  await syncMongoAction('deleteStudyTask', { taskId });
}

export async function logStudySession(
  userId: string,
  input: {
    subjectId: SubjectId;
    minutes: number;
    note: string;
  }
): Promise<void> {
  const id = generateSafeId('ses');
  const path = `users/${userId}/studySessions/${id}`;
  const safeMinutes = clampInt(
    input.minutes,
    FIELD_LIMITS.sessionMinutesMin,
    FIELD_LIMITS.sessionMinutesMax
  );
  const cleanNote = truncateUtf8(input.note, FIELD_LIMITS.sessionNoteMaxBytes);

  try {
    await setDoc(doc(db, 'users', userId, 'studySessions', id), {
      userId,
      subjectId: input.subjectId,
      minutes: safeMinutes,
      note: cleanNote,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  await syncMongoAction('logStudySession', {
    sessionId: id,
    subjectId: input.subjectId,
    minutes: safeMinutes,
    note: cleanNote,
  });
}

export async function deleteStudySession(
  userId: string,
  sessionId: string
): Promise<void> {
  const path = `users/${userId}/studySessions/${sessionId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'studySessions', sessionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  await syncMongoAction('deleteStudySession', { sessionId });
}

export async function saveUserThemeToDatabases(
  userId: string,
  theme: 'light' | 'dark'
): Promise<void> {
  const ref = doc(db, 'users', userId);
  const firestorePromise = (async () => {
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          theme,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      if (err instanceof Error) {
        const msg = err.message.toLowerCase();
        if (
          msg.includes('permission-denied') ||
          msg.includes('missing or insufficient permissions')
        ) {
          return;
        }
      }
      console.error('[Theme Firestore Sync Error]', err);
    }
  })();

  await Promise.all([
    firestorePromise,
    syncMongoAction('updateTheme', { theme }),
  ]);
}

export async function submitSignupRequest(input: {
  email: string;
  displayName: string;
  targetBcs: string;
  note?: string;
}): Promise<void> {
  const cleanEmail = assertValidGmail(input.email);
  const cleanName = assertValidString(
    input.displayName,
    'Full name',
    FIELD_LIMITS.signupNameMinBytes,
    FIELD_LIMITS.signupNameMaxBytes
  );
  const cleanTargetBcs = assertValidString(
    input.targetBcs || '47th BCS',
    'Target BCS',
    2,
    FIELD_LIMITS.targetBcsMaxBytes
  );
  const cleanNote = truncateUtf8(input.note || '', FIELD_LIMITS.signupNoteMaxBytes);
  const docId = emailToDocId(cleanEmail);
  const path = `signupRequests/${docId}`;

  try {
    await setDoc(doc(db, 'signupRequests', docId), {
      email: cleanEmail,
      displayName: cleanName,
      targetBcs: cleanTargetBcs,
      note: cleanNote,
      status: 'pending',
      reviewedBy: '',
      reviewNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeSignupRequests(
  onData: (items: SignupRequestRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = 'signupRequests';
  const q = query(collection(db, 'signupRequests'), limit(500));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SignupRequestRecord, 'id'>),
      }));
      items.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() ?? Date.now();
        const tb = b.createdAt?.toMillis?.() ?? Date.now();
        return tb - ta;
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        console.error(`[Firestore Subscription Error @ ${path}]`, error);
        onError(error instanceof Error ? error : new Error(String(error)));
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeApprovedUsers(
  onData: (items: ApprovedUserRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = 'approvedUsers';
  const q = query(collection(db, 'approvedUsers'), limit(500));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ApprovedUserRecord, 'id'>),
        }))
        .filter((item) => item.status === 'approved');
      items.sort((a, b) => {
        const ta = a.updatedAt?.toMillis?.() ?? Date.now();
        const tb = b.updatedAt?.toMillis?.() ?? Date.now();
        return tb - ta;
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        console.error(`[Firestore Subscription Error @ ${path}]`, error);
        onError(error instanceof Error ? error : new Error(String(error)));
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function approveSignupRequest(
  adminEmail: string,
  request: {
    id: string;
    email: string;
    displayName: string;
    targetBcs: string;
  },
  reviewNote = ''
): Promise<void> {
  const cleanAdmin = assertValidGmail(adminEmail);
  const cleanEmail = assertValidGmail(request.email);
  const docId = emailToDocId(cleanEmail);
  const cleanReviewNote = truncateUtf8(reviewNote, FIELD_LIMITS.reviewNoteMaxBytes);
  const cleanName =
    truncateUtf8(request.displayName, FIELD_LIMITS.signupNameMaxBytes) || 'BCS Aspirant';
  const cleanTarget =
    truncateUtf8(request.targetBcs || '47th BCS', FIELD_LIMITS.targetBcsMaxBytes) || '47th BCS';

  const reqRef = doc(db, 'signupRequests', docId);
  const approvedRef = doc(db, 'approvedUsers', docId);
  const reqPath = `signupRequests/${docId}`;
  const approvedPath = `approvedUsers/${docId}`;

  let reqSnap;
  try {
    reqSnap = await getDoc(reqRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, reqPath);
  }

  let approvedSnap;
  try {
    approvedSnap = await getDoc(approvedRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, approvedPath);
  }

  const batch = writeBatch(db);
  if (reqSnap.exists()) {
    batch.update(reqRef, {
      status: 'approved',
      reviewedBy: cleanAdmin,
      reviewNote: cleanReviewNote,
      updatedAt: serverTimestamp(),
    });
  }

  if (approvedSnap.exists()) {
    batch.update(approvedRef, {
      displayName: cleanName,
      targetBcs: cleanTarget,
      status: 'approved',
      approvedBy: cleanAdmin,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(approvedRef, {
      email: cleanEmail,
      displayName: cleanName,
      targetBcs: cleanTarget,
      status: 'approved',
      approvedBy: cleanAdmin,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      reqSnap.exists() ? reqPath : approvedPath
    );
  }
  await logAdminAuditEvent({
    actorEmail: cleanAdmin,
    action: 'approve_user',
    targetEmail: cleanEmail,
    targetId: docId,
    summary: `Approved Gmail access for ${cleanEmail} (${cleanTarget})${cleanReviewNote ? ` — ${cleanReviewNote}` : ''}`,
  });
}

export async function declineSignupRequest(
  adminEmail: string,
  requestId: string,
  reviewNote = ''
): Promise<void> {
  if (!isValidEmailDocId(requestId)) {
    throw new Error('Invalid signup request identifier.');
  }
  const cleanAdmin = assertValidGmail(adminEmail);
  const cleanReviewNote = truncateUtf8(reviewNote, FIELD_LIMITS.reviewNoteMaxBytes);
  const reqRef = doc(db, 'signupRequests', requestId);
  const approvedRef = doc(db, 'approvedUsers', requestId);
  const path = `signupRequests/${requestId}`;

  try {
    const approvedSnap = await getDoc(approvedRef);
    const batch = writeBatch(db);
    batch.update(reqRef, {
      status: 'declined',
      reviewedBy: cleanAdmin,
      reviewNote: cleanReviewNote,
      updatedAt: serverTimestamp(),
    });
    if (approvedSnap.exists()) {
      batch.delete(approvedRef);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  await logAdminAuditEvent({
    actorEmail: cleanAdmin,
    action: 'decline_user',
    targetEmail: typeof reqRef === 'object' ? requestId.replace(/__at__/g, '@').replace(/__dot__/g, '.').replace(/__plus__/g, '+') : '',
    targetId: requestId,
    summary: `Declined sign-up request (${requestId})${cleanReviewNote ? ` — ${cleanReviewNote}` : ''}`,
  });
}

export async function preApproveGmailUser(
  adminEmail: string,
  input: {
    email: string;
    displayName: string;
    targetBcs: string;
  }
): Promise<void> {
  const cleanAdmin = assertValidGmail(adminEmail);
  const cleanEmail = assertValidGmail(input.email);
  const cleanName = assertValidString(
    input.displayName,
    'Full name',
    1,
    FIELD_LIMITS.signupNameMaxBytes
  );
  const cleanTarget = assertValidString(
    input.targetBcs || '47th BCS',
    'Target BCS',
    2,
    FIELD_LIMITS.targetBcsMaxBytes
  );
  const docId = emailToDocId(cleanEmail);
  const approvedRef = doc(db, 'approvedUsers', docId);
  const approvedPath = `approvedUsers/${docId}`;

  let approvedSnap;
  try {
    approvedSnap = await getDoc(approvedRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, approvedPath);
  }

  try {
    if (approvedSnap.exists()) {
      await updateDoc(approvedRef, {
        displayName: cleanName,
        targetBcs: cleanTarget,
        status: 'approved',
        approvedBy: cleanAdmin,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(approvedRef, {
        email: cleanEmail,
        displayName: cleanName,
        targetBcs: cleanTarget,
        status: 'approved',
        approvedBy: cleanAdmin,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, approvedPath);
  }

  // If this Gmail also had a pending/declined signup request, sync its status best-effort.
  try {
    const reqRef = doc(db, 'signupRequests', docId);
    const reqSnap = await getDoc(reqRef);
    if (reqSnap.exists() && reqSnap.data()?.status !== 'approved') {
      await updateDoc(reqRef, {
        status: 'approved',
        reviewedBy: cleanAdmin,
        reviewNote: 'Approved by admin',
        updatedAt: serverTimestamp(),
      });
    }
  } catch {
    // Allowlist entry in approvedUsers is already saved and grants Google sign-in access.
  }

  await logAdminAuditEvent({
    actorEmail: cleanAdmin,
    action: 'pre_approve_user',
    targetEmail: cleanEmail,
    targetId: docId,
    summary: `Pre-approved Gmail ${cleanEmail} (${cleanName} · ${cleanTarget})`,
  });
}

export async function updateApprovedUser(
  adminEmail: string,
  emailId: string,
  input: {
    email: string;
    displayName: string;
    targetBcs: string;
  }
): Promise<void> {
  if (!isValidEmailDocId(emailId)) {
    throw new Error('Invalid approved user identifier.');
  }
  const cleanAdmin = assertValidGmail(adminEmail);
  const cleanEmail = assertValidGmail(input.email);
  const cleanName = assertValidString(
    input.displayName,
    'Full name',
    1,
    FIELD_LIMITS.signupNameMaxBytes
  );
  const cleanTarget = assertValidString(
    input.targetBcs || '47th BCS',
    'Target BCS',
    2,
    FIELD_LIMITS.targetBcsMaxBytes
  );
  const approvedRef = doc(db, 'approvedUsers', emailId);
  const approvedPath = `approvedUsers/${emailId}`;

  try {
    await updateDoc(approvedRef, {
      displayName: cleanName,
      targetBcs: cleanTarget,
      status: 'approved',
      approvedBy: cleanAdmin,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, approvedPath);
  }

  await logAdminAuditEvent({
    actorEmail: cleanAdmin,
    action: 'pre_approve_user',
    targetEmail: cleanEmail,
    targetId: emailId,
    summary: `Updated user profile for ${cleanEmail} (${cleanName} · ${cleanTarget})`,
  });
}

export async function revokeApprovedUser(
  adminEmail: string,
  emailId: string
): Promise<void> {
  if (!isValidEmailDocId(emailId)) {
    throw new Error('Invalid approved user identifier.');
  }
  const cleanAdmin = assertValidGmail(adminEmail);
  const approvedRef = doc(db, 'approvedUsers', emailId);
  const reqRef = doc(db, 'signupRequests', emailId);
  const path = `approvedUsers/${emailId}`;

  try {
    const reqSnap = await getDoc(reqRef);
    const batch = writeBatch(db);
    batch.delete(approvedRef);
    if (reqSnap.exists()) {
      batch.update(reqRef, {
        status: 'declined',
        reviewedBy: cleanAdmin,
        reviewNote: 'Access revoked by admin',
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }

  await logAdminAuditEvent({
    actorEmail: cleanAdmin,
    action: 'revoke_user',
    targetEmail: emailId.replace(/__at__/g, '@').replace(/__dot__/g, '.').replace(/__plus__/g, '+'),
    targetId: emailId,
    summary: `Revoked Google workspace access for ${emailId.replace(/__at__/g, '@').replace(/__dot__/g, '.').replace(/__plus__/g, '+')}`,
  });
}

export async function deleteSignupRequest(
  requestId: string,
  actorEmail?: string,
  targetEmail?: string
): Promise<void> {
  if (!isValidEmailDocId(requestId)) {
    throw new Error('Invalid signup request identifier.');
  }
  const path = `signupRequests/${requestId}`;
  try {
    await deleteDoc(doc(db, 'signupRequests', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  if (actorEmail) {
    await logAdminAuditEvent({
      actorEmail,
      action: 'delete_request',
      targetEmail: targetEmail || '',
      targetId: requestId,
      summary: `Removed signup request log for ${targetEmail || requestId}`,
    });
  }
}

export async function logAdminAuditEvent(input: {
  actorEmail: string;
  action: AdminAuditAction;
  targetEmail: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  try {
    const uid = auth.currentUser?.uid;
    if (!uid || !isValidDocumentId(uid, FIELD_LIMITS.uidMaxBytes)) return;
    if (!isValidEmailDocId(input.targetId)) return;
    const cleanActor = assertValidGmail(input.actorEmail);
    const logId = generateSafeId('aud');
    const cleanTargetEmail = truncateUtf8(input.targetEmail || '', FIELD_LIMITS.emailMaxBytes);
    const cleanSummary =
      truncateUtf8(input.summary || input.action, 400) || `Admin action: ${input.action}`;

    await setDoc(doc(db, 'adminAuditLogs', logId), {
      actorUid: uid,
      actorEmail: cleanActor,
      action: input.action,
      targetEmail: cleanTargetEmail,
      targetId: input.targetId,
      summary: cleanSummary,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('[Admin Audit Log Skipped]', err);
  }
}

export function subscribeAdminAuditLogs(
  onData: (items: AdminAuditLogRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = 'adminAuditLogs';
  const q = query(collection(db, 'adminAuditLogs'), orderBy('createdAt', 'desc'), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AdminAuditLogRecord, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function fetchDailyDigestByDate(dateKey: string): Promise<{
  digest: DailyDigestRecord | null;
  items: DailyDigestItemRecord[];
}> {
  if (!isValidDateKey(dateKey)) {
    throw new Error('Invalid date key.');
  }
  const digestPath = `dailyDigests/${dateKey}`;
  const itemsPath = `dailyDigests/${dateKey}/items`;

  try {
    const digestSnap = await getDoc(doc(db, 'dailyDigests', dateKey));
    if (!digestSnap.exists()) {
      return { digest: null, items: [] };
    }
    const itemsSnap = await getDocs(
      query(collection(db, 'dailyDigests', dateKey, 'items'), where('digestDate', '==', dateKey))
    );
    const items = itemsSnap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DailyDigestItemRecord, 'id'>),
      }))
      .sort((a, b) => a.id.localeCompare(b.id));

    return {
      digest: {
        id: digestSnap.id,
        ...(digestSnap.data() as Omit<DailyDigestRecord, 'id'>),
      },
      items,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${digestPath} / ${itemsPath}`);
  }
}

export async function listRecentDailyDigests(maxDays = 60): Promise<DailyDigestRecord[]> {
  const path = 'dailyDigests';
  try {
    const snap = await getDocs(
      query(
        collection(db, 'dailyDigests'),
        where('dateKey', '>=', '2020-01-01'),
        orderBy('dateKey', 'desc'),
        limit(maxDays)
      )
    );
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<DailyDigestRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function makeUserDailyDigestId(
  dateKey: string,
  focusArea: RecentFocusArea = 'mixed'
): string {
  return `${dateKey}__${focusArea}`;
}

export async function fetchUserDailyDigest(
  userId: string,
  dateKey: string,
  focusArea: RecentFocusArea = 'mixed'
): Promise<{
  digest: DailyDigestRecord | null;
  items: DailyDigestItemRecord[];
}> {
  if (!isValidDateKey(dateKey)) {
    throw new Error('Invalid date key.');
  }
  const digestId = makeUserDailyDigestId(dateKey, focusArea);
  if (!isValidDocumentId(digestId, 80)) {
    throw new Error('Invalid daily digest identifier.');
  }
  const digestPath = `users/${userId}/dailyDigests/${digestId}`;
  const itemsPath = `${digestPath}/items`;

  try {
    const digestSnap = await getDoc(doc(db, 'users', userId, 'dailyDigests', digestId));
    if (!digestSnap.exists()) {
      return { digest: null, items: [] };
    }
    const rawDigest = digestSnap.data() as Omit<UserDailyDigestRecord, 'id'>;
    const itemsSnap = await getDocs(
      query(
        collection(db, 'users', userId, 'dailyDigests', digestId, 'items'),
        where('userId', '==', userId)
      )
    );
    const items: DailyDigestItemRecord[] = itemsSnap.docs
      .map((d) => {
        const rawItem = d.data() as Omit<UserDailyDigestItemRecord, 'id'>;
        return {
          id: d.id,
          digestDate: rawItem.digestDate,
          subjectId: rawItem.subjectId,
          topicTag: rawItem.topicTag,
          question: rawItem.question,
          options: rawItem.options,
          correctIndex: rawItem.correctIndex,
          explanation: rawItem.explanation,
          sourceTitle: rawItem.sourceTitle,
          sourceUrl: rawItem.sourceUrl,
          collectedByUid: rawItem.userId,
          createdAt: rawItem.createdAt ?? null,
        };
      })
      .sort((a, b) => a.id.localeCompare(b.id));

    return {
      digest: {
        id: digestSnap.id,
        dateKey: rawDigest.dateKey,
        focusArea: rawDigest.focusArea,
        title: rawDigest.title,
        summary: rawDigest.summary,
        itemCount: rawDigest.itemCount,
        collectedByUid: rawDigest.userId,
        modelUsed: rawDigest.modelUsed,
        createdAt: rawDigest.createdAt ?? null,
        updatedAt: rawDigest.updatedAt ?? null,
      },
      items,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${digestPath} / ${itemsPath}`);
  }
}

export async function listUserDailyDigests(
  userId: string,
  maxDocs = 60
): Promise<DailyDigestRecord[]> {
  const path = `users/${userId}/dailyDigests`;
  try {
    const snap = await getDocs(
      query(
        collection(db, 'users', userId, 'dailyDigests'),
        where('userId', '==', userId),
        limit(maxDocs)
      )
    );
    return snap.docs
      .map((d) => {
        const raw = d.data() as Omit<UserDailyDigestRecord, 'id'>;
        return {
          id: d.id,
          dateKey: raw.dateKey,
          focusArea: raw.focusArea,
          title: raw.title,
          summary: raw.summary,
          itemCount: raw.itemCount,
          collectedByUid: raw.userId,
          modelUsed: raw.modelUsed,
          createdAt: raw.createdAt ?? null,
          updatedAt: raw.updatedAt ?? null,
        } satisfies DailyDigestRecord;
      })
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteUserDailyDigestFromFirestore(
  userId: string,
  dateKey: string,
  focusArea: RecentFocusArea = 'mixed'
): Promise<void> {
  if (!isValidDateKey(dateKey)) {
    throw new Error('Invalid date key for daily digest.');
  }
  const digestId = makeUserDailyDigestId(dateKey, focusArea);
  if (!isValidDocumentId(digestId, 80)) {
    throw new Error('Invalid daily digest identifier.');
  }
  const digestRef = doc(db, 'users', userId, 'dailyDigests', digestId);
  const path = `users/${userId}/dailyDigests/${digestId}`;

  try {
    const existingSnap = await getDoc(digestRef);
    const oldItems = await getDocs(
      query(
        collection(db, 'users', userId, 'dailyDigests', digestId, 'items'),
        where('userId', '==', userId)
      )
    );
    if (!existingSnap.exists() && oldItems.empty) {
      return;
    }
    const batch = writeBatch(db);
    oldItems.docs.forEach((d) => batch.delete(d.ref));
    if (existingSnap.exists()) {
      batch.delete(digestRef);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteSharedDailyDigestFromFirestore(dateKey: string): Promise<void> {
  if (!isValidDateKey(dateKey)) {
    throw new Error('Invalid date key for daily digest.');
  }
  const digestRef = doc(db, 'dailyDigests', dateKey);
  const path = `dailyDigests/${dateKey}`;

  try {
    const existingSnap = await getDoc(digestRef);
    const oldItems = await getDocs(
      query(collection(db, 'dailyDigests', dateKey, 'items'), where('digestDate', '==', dateKey))
    );
    if (!existingSnap.exists() && oldItems.empty) {
      return;
    }
    const batch = writeBatch(db);
    oldItems.docs.forEach((d) => batch.delete(d.ref));
    if (existingSnap.exists()) {
      batch.delete(digestRef);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveUserDailyDigestToFirestore(
  userId: string,
  input: {
    dateKey: string;
    focusArea: RecentFocusArea;
    title: string;
    summary: string;
    modelUsed: string;
    items: Array<{
      subjectId: SubjectId;
      topicTag: string;
      question: string;
      options: [string, string, string, string];
      correctIndex: number;
      explanation: string;
      sourceTitle: string;
      sourceUrl: string;
    }>;
  }
): Promise<void> {
  if (!isValidDateKey(input.dateKey)) {
    throw new Error('Invalid date key for daily digest.');
  }
  const digestId = makeUserDailyDigestId(input.dateKey, input.focusArea);
  if (!isValidDocumentId(digestId, 80)) {
    throw new Error('Invalid daily digest identifier.');
  }

  const validItems = input.items
    .filter(
      (item) =>
        item.question?.trim().length >= 5 &&
        Array.isArray(item.options) &&
        item.options.length === 4 &&
        item.options.every((o) => typeof o === 'string' && o.trim().length >= 1)
    )
    .slice(0, 20);

  if (validItems.length === 0) {
    throw new Error('No valid MCQs returned to save for daily digest.');
  }

  const digestRef = doc(db, 'users', userId, 'dailyDigests', digestId);
  const path = `users/${userId}/dailyDigests/${digestId}`;

  try {
    const existingSnap = await getDoc(digestRef);
    const batch = writeBatch(db);
    const safeTitle =
      truncateUtf8(input.title, FIELD_LIMITS.digestTitleMaxBytes) ||
      `বিসিএস সাম্প্রতিক বিষয়াবলি (${input.dateKey})`;
    const safeSummary = truncateUtf8(input.summary, FIELD_LIMITS.digestSummaryMaxBytes);
    const safeModel = truncateUtf8(input.modelUsed || 'groq/compound', 80);

    if (existingSnap.exists()) {
      const oldItems = await getDocs(
        query(
          collection(db, 'users', userId, 'dailyDigests', digestId, 'items'),
          where('userId', '==', userId)
        )
      );
      oldItems.docs.forEach((d) => batch.delete(d.ref));
      batch.update(digestRef, {
        title: safeTitle,
        summary: safeSummary,
        itemCount: validItems.length,
        modelUsed: safeModel,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(digestRef, {
        userId,
        digestId,
        dateKey: input.dateKey,
        focusArea: input.focusArea,
        title: safeTitle,
        summary: safeSummary,
        itemCount: validItems.length,
        modelUsed: safeModel,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    validItems.forEach((item, index) => {
      const itemId = `item_${String(index + 1).padStart(2, '0')}_${Date.now().toString(36)}`;
      const itemRef = doc(db, 'users', userId, 'dailyDigests', digestId, 'items', itemId);
      const safeUrl =
        item.sourceUrl && /^https?:\/\//i.test(item.sourceUrl.trim())
          ? truncateUtf8(item.sourceUrl.trim(), FIELD_LIMITS.digestSourceUrlMaxBytes)
          : '';
      batch.set(itemRef, {
        userId,
        digestId,
        digestDate: input.dateKey,
        subjectId: item.subjectId,
        topicTag: truncateUtf8(
          item.topicTag || 'সাম্প্রতিক বিষয়াবলি',
          FIELD_LIMITS.digestTopicTagMaxBytes
        ),
        question: truncateUtf8(item.question, FIELD_LIMITS.questionMaxBytes),
        options: [
          truncateUtf8(item.options[0], FIELD_LIMITS.optionMaxBytes) || 'Option A',
          truncateUtf8(item.options[1], FIELD_LIMITS.optionMaxBytes) || 'Option B',
          truncateUtf8(item.options[2], FIELD_LIMITS.optionMaxBytes) || 'Option C',
          truncateUtf8(item.options[3], FIELD_LIMITS.optionMaxBytes) || 'Option D',
        ],
        correctIndex: clampInt(item.correctIndex, 0, 3),
        explanation: truncateUtf8(item.explanation || '', FIELD_LIMITS.explanationMaxBytes),
        sourceTitle: truncateUtf8(
          item.sourceTitle || 'সাম্প্রতিক সংবাদ বিশ্লেষণ',
          FIELD_LIMITS.sourceMaxBytes
        ),
        sourceUrl: safeUrl,
        createdAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveDailyDigestToFirestore(
  userId: string,
  input: {
    dateKey: string;
    title: string;
    summary: string;
    modelUsed: string;
    items: Array<{
      subjectId: SubjectId;
      topicTag: string;
      question: string;
      options: [string, string, string, string];
      correctIndex: number;
      explanation: string;
      sourceTitle: string;
      sourceUrl: string;
    }>;
    overwriteAsAdmin?: boolean;
  }
): Promise<void> {
  if (!isValidDateKey(input.dateKey)) {
    throw new Error('Invalid date key for daily digest.');
  }
  const validItems = input.items
    .filter(
      (item) =>
        item.question?.trim().length >= 5 &&
        Array.isArray(item.options) &&
        item.options.length === 4 &&
        item.options.every((o) => typeof o === 'string' && o.trim().length >= 1)
    )
    .slice(0, 20);

  if (validItems.length === 0) {
    throw new Error('No valid MCQs returned to save for daily digest.');
  }

  const digestRef = doc(db, 'dailyDigests', input.dateKey);
  const path = `dailyDigests/${input.dateKey}`;

  try {
    const existingSnap = await getDoc(digestRef);
    if (existingSnap.exists() && !input.overwriteAsAdmin) {
      return;
    }

    const batch = writeBatch(db);
    if (existingSnap.exists() && input.overwriteAsAdmin) {
      const oldItems = await getDocs(
        query(
          collection(db, 'dailyDigests', input.dateKey, 'items'),
          where('digestDate', '==', input.dateKey)
        )
      );
      oldItems.docs.forEach((d) => batch.delete(d.ref));
      batch.update(digestRef, {
        title:
          truncateUtf8(input.title, FIELD_LIMITS.digestTitleMaxBytes) ||
          `BCS Daily Current Affairs (${input.dateKey})`,
        summary: truncateUtf8(input.summary, FIELD_LIMITS.digestSummaryMaxBytes),
        itemCount: validItems.length,
        modelUsed: truncateUtf8(input.modelUsed || 'groq/compound', 80),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(digestRef, {
        dateKey: input.dateKey,
        title:
          truncateUtf8(input.title, FIELD_LIMITS.digestTitleMaxBytes) ||
          `BCS Daily Current Affairs (${input.dateKey})`,
        summary: truncateUtf8(input.summary, FIELD_LIMITS.digestSummaryMaxBytes),
        itemCount: validItems.length,
        collectedByUid: userId,
        modelUsed: truncateUtf8(input.modelUsed || 'groq/compound', 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    validItems.forEach((item, index) => {
      const itemId = `item_${String(index + 1).padStart(2, '0')}_${Date.now().toString(36)}`;
      const itemRef = doc(db, 'dailyDigests', input.dateKey, 'items', itemId);
      const safeUrl =
        item.sourceUrl && /^https?:\/\//i.test(item.sourceUrl.trim())
          ? truncateUtf8(item.sourceUrl.trim(), FIELD_LIMITS.digestSourceUrlMaxBytes)
          : '';
      batch.set(itemRef, {
        digestDate: input.dateKey,
        subjectId: item.subjectId,
        topicTag: truncateUtf8(item.topicTag || 'Current Affairs', FIELD_LIMITS.digestTopicTagMaxBytes),
        question: truncateUtf8(item.question, FIELD_LIMITS.questionMaxBytes),
        options: [
          truncateUtf8(item.options[0], FIELD_LIMITS.optionMaxBytes) || 'Option A',
          truncateUtf8(item.options[1], FIELD_LIMITS.optionMaxBytes) || 'Option B',
          truncateUtf8(item.options[2], FIELD_LIMITS.optionMaxBytes) || 'Option C',
          truncateUtf8(item.options[3], FIELD_LIMITS.optionMaxBytes) || 'Option D',
        ],
        correctIndex: clampInt(item.correctIndex, 0, 3),
        explanation: truncateUtf8(item.explanation || '', FIELD_LIMITS.explanationMaxBytes),
        sourceTitle: truncateUtf8(item.sourceTitle || 'Daily News Analysis', FIELD_LIMITS.sourceMaxBytes),
        sourceUrl: safeUrl,
        collectedByUid: userId,
        createdAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface MiscInfoInput {
  id?: string;
  categoryId: MiscCategoryId;
  subjectId: SubjectId;
  title: string;
  subtitle?: string;
  summary?: string;
  facts: MiscInfoFactRow[];
  extraPoints?: string[];
  examTip?: string;
  keywords?: string[];
}

export async function saveMiscInfoEntry(
  userId: string,
  input: MiscInfoInput
): Promise<string> {
  const cleanTitle = assertValidString(
    input.title,
    'Topic title',
    FIELD_LIMITS.miscTitleMinBytes,
    FIELD_LIMITS.miscTitleMaxBytes
  );
  const cleanSubtitle = truncateUtf8(input.subtitle ?? '', FIELD_LIMITS.miscSubtitleMaxBytes);
  const cleanSummary =
    truncateUtf8(input.summary ?? '', FIELD_LIMITS.miscSummaryMaxBytes) || cleanTitle;

  const cleanFacts: MiscInfoFactRow[] = [];
  for (const row of (input.facts ?? []).slice(0, FIELD_LIMITS.miscMaxFacts)) {
    const label = truncateUtf8(row.label ?? '', FIELD_LIMITS.miscFactLabelMaxBytes);
    const value = truncateUtf8(row.value ?? '', FIELD_LIMITS.miscFactValueMaxBytes);
    if (!label || !value) continue;
    const recall = truncateUtf8(row.recallHighlight ?? '', FIELD_LIMITS.miscRecallMaxBytes);
    cleanFacts.push(recall ? { label, value, recallHighlight: recall } : { label, value });
  }
  if (cleanFacts.length === 0) {
    throw new Error('At least one key fact row (label and value) is required.');
  }

  const cleanExtraPoints = (input.extraPoints ?? [])
    .map((p) => truncateUtf8(p, FIELD_LIMITS.miscExtraPointMaxBytes))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.miscMaxExtraPoints);

  const cleanExamTip = truncateUtf8(input.examTip ?? '', FIELD_LIMITS.miscExamTipMaxBytes);

  const cleanKeywords = (input.keywords ?? [])
    .map((k) => truncateUtf8(k, FIELD_LIMITS.miscKeywordMaxBytes))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.miscMaxKeywords);

  const targetId =
    input.id && isValidDocumentId(input.id, 128) ? input.id : generateSafeId('misc');
  const path = `users/${userId}/miscInfo/${targetId}`;
  const ref = doc(db, 'users', userId, 'miscInfo', targetId);

  try {
    const snap = input.id ? await getDoc(ref) : null;
    if (snap?.exists()) {
      await updateDoc(ref, {
        categoryId: input.categoryId,
        subjectId: input.subjectId,
        title: cleanTitle,
        subtitle: cleanSubtitle,
        summary: cleanSummary,
        facts: cleanFacts,
        extraPoints: cleanExtraPoints,
        examTip: cleanExamTip,
        keywords: cleanKeywords,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId,
        categoryId: input.categoryId,
        subjectId: input.subjectId,
        title: cleanTitle,
        subtitle: cleanSubtitle,
        summary: cleanSummary,
        facts: cleanFacts,
        extraPoints: cleanExtraPoints,
        examTip: cleanExamTip,
        keywords: cleanKeywords,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
  await syncMongoAction('saveMiscInfoEntry', {
    entryId: targetId,
    categoryId: input.categoryId,
    subjectId: input.subjectId,
    title: cleanTitle,
    subtitle: cleanSubtitle,
    summary: cleanSummary,
    facts: cleanFacts,
    extraPoints: cleanExtraPoints,
    examTip: cleanExamTip,
    keywords: cleanKeywords,
  });
  return targetId;
}

export async function deleteMiscInfoEntry(
  userId: string,
  entryId: string
): Promise<void> {
  const path = `users/${userId}/miscInfo/${entryId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'miscInfo', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  await syncMongoAction('deleteMiscInfoEntry', { entryId });
}

export type {
  AdminAuditAction,
  AdminAuditLogRecord,
  ApprovedUserRecord,
  BankQuestionRecord,
  CustomQuestionRecord,
  DailyDigestItemRecord,
  DailyDigestRecord,
  MiscInfoEntryRecord,
  ModelTestResultRecord,
  SignupRequestRecord,
  StudyNoteRecord,
  StudySessionRecord,
  StudyTaskRecord,
};
