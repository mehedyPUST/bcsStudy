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
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import {
  markLocalStudyNoteDeleted,
  patchLocalStudyNotePin,
  removeLocalBankOverride,
  removeLocalStudyNoteEntry,
  upsertLocalStudyNote,
  writeLocalBankOverride,
} from '@/src/lib/localWorkspaceFallback';
import {
  removeLocalQuestionFlag,
  writeLocalQuestionFlag,
} from '@/src/lib/questionFlags';
import {
  assertValidGmail,
  assertValidString,
  clampInt,
  emailToDocId,
  FIELD_LIMITS,
  isValidDateKey,
  isValidDocumentId,
  truncateUtf8,
  utf8ByteLength,
} from '@/src/lib/validation';
import type {
  AnswerVerificationResult,
  ApprovedUserRecord,
  BankQuestionRecord,
  BcsBatchGroup,
  CustomQuestionRecord,
  DailyDigestItemRecord,
  DailyDigestRecord,
  McqQuestion,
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

export function subscribeUserCollection<T>(
  userId: string,
  subcollection: string,
  onData: (items: T[]) => void,
  orderByField?: string
): Unsubscribe {
  const path = `users/${userId}/${subcollection}`;
  const colRef = collection(db, 'users', userId, subcollection);
  const q = orderByField
    ? query(colRef, where('userId', '==', userId), orderBy(orderByField, 'desc'))
    : query(colRef, where('userId', '==', userId));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<T, 'id'>),
      })) as T[];
      onData(items);
    },
    (error) => {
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
}

function isRulePermissionDenied(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return (
    msg.includes('missing or insufficient permissions') ||
    msg.includes('permission-denied') ||
    msg.includes('permission denied')
  );
}

export async function toggleQuestionRead(
  userId: string,
  questionId: string,
  subjectId: SubjectId,
  nextRead: boolean,
  existing?: QuestionProgressRecord
): Promise<'firestore' | 'local'> {
  if (!isValidDocumentId(questionId, FIELD_LIMITS.questionIdMaxBytes)) {
    throw new Error('Invalid question identifier.');
  }
  const path = `users/${userId}/questionProgress/${questionId}`;
  const ref = doc(db, 'users', userId, 'questionProgress', questionId);

  try {
    const snap = existing ? null : await getDoc(ref);
    if (existing || snap?.exists()) {
      await updateDoc(ref, {
        isRead: nextRead,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId,
        questionId,
        subjectId,
        attempts: 0,
        correctCount: 0,
        lastWrong: false,
        bookmarked: false,
        isRead: nextRead,
        trashed: false,
        purged: false,
        updatedAt: serverTimestamp(),
      });
    }
    writeLocalQuestionFlag(userId, questionId, { isRead: nextRead });
    return 'firestore';
  } catch (error) {
    if (isRulePermissionDenied(error)) {
      writeLocalQuestionFlag(userId, questionId, { isRead: nextRead });
      return 'local';
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function moveQuestionToTrash(
  userId: string,
  questionId: string,
  subjectId: SubjectId,
  existing?: QuestionProgressRecord
): Promise<'firestore' | 'local'> {
  if (!isValidDocumentId(questionId, FIELD_LIMITS.questionIdMaxBytes)) {
    throw new Error('Invalid question identifier.');
  }
  const path = `users/${userId}/questionProgress/${questionId}`;
  const ref = doc(db, 'users', userId, 'questionProgress', questionId);

  try {
    const snap = existing ? null : await getDoc(ref);
    if (existing || snap?.exists()) {
      await updateDoc(ref, {
        trashed: true,
        purged: false,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId,
        questionId,
        subjectId,
        attempts: 0,
        correctCount: 0,
        lastWrong: false,
        bookmarked: false,
        isRead: false,
        trashed: true,
        purged: false,
        updatedAt: serverTimestamp(),
      });
    }
    writeLocalQuestionFlag(userId, questionId, { trashed: true, purged: false });
    return 'firestore';
  } catch (error) {
    if (isRulePermissionDenied(error)) {
      writeLocalQuestionFlag(userId, questionId, { trashed: true, purged: false });
      return 'local';
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function restoreQuestionFromTrash(
  userId: string,
  questionId: string,
  subjectId: SubjectId,
  existing?: QuestionProgressRecord
): Promise<'firestore' | 'local'> {
  if (!isValidDocumentId(questionId, FIELD_LIMITS.questionIdMaxBytes)) {
    throw new Error('Invalid question identifier.');
  }
  const path = `users/${userId}/questionProgress/${questionId}`;
  const ref = doc(db, 'users', userId, 'questionProgress', questionId);

  try {
    const snap = existing ? null : await getDoc(ref);
    if (existing || snap?.exists()) {
      await updateDoc(ref, {
        trashed: false,
        purged: false,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId,
        questionId,
        subjectId,
        attempts: 0,
        correctCount: 0,
        lastWrong: false,
        bookmarked: false,
        isRead: false,
        trashed: false,
        purged: false,
        updatedAt: serverTimestamp(),
      });
    }
    writeLocalQuestionFlag(userId, questionId, { trashed: false, purged: false });
    return 'firestore';
  } catch (error) {
    if (isRulePermissionDenied(error)) {
      writeLocalQuestionFlag(userId, questionId, { trashed: false, purged: false });
      return 'local';
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function permanentlyDeleteTrashedQuestion(
  userId: string,
  question: McqQuestion,
  existing?: QuestionProgressRecord
): Promise<'firestore' | 'local'> {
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
        await deleteDoc(progressRef);
      }
      removeLocalQuestionFlag(userId, question.id);
      return 'firestore';
    } catch (error) {
      if (isRulePermissionDenied(error)) {
        removeLocalQuestionFlag(userId, question.id);
        return 'local';
      }
      handleFirestoreError(error, OperationType.DELETE, progressPath);
    }
  }

  try {
    const snap = existing ? null : await getDoc(progressRef);
    if (existing || snap?.exists()) {
      await updateDoc(progressRef, {
        trashed: true,
        purged: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(progressRef, {
        userId,
        questionId: question.id,
        subjectId: question.subjectId,
        attempts: 0,
        correctCount: 0,
        lastWrong: false,
        bookmarked: false,
        isRead: false,
        trashed: true,
        purged: true,
        updatedAt: serverTimestamp(),
      });
    }
    writeLocalQuestionFlag(userId, question.id, { trashed: true, purged: true });
    return 'firestore';
  } catch (error) {
    if (isRulePermissionDenied(error)) {
      writeLocalQuestionFlag(userId, question.id, { trashed: true, purged: true });
      return 'local';
    }
    handleFirestoreError(error, OperationType.WRITE, progressPath);
  }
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

  try {
    for (let i = 0; i < missing.length; i += chunkSize) {
      const chunk = missing.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const q of chunk) {
        const cleanQuestion = truncateUtf8(q.question, FIELD_LIMITS.questionMaxBytes);
        const cleanOptions: [string, string, string, string] = [
          truncateUtf8(q.options[0], FIELD_LIMITS.optionMaxBytes) || 'Option A',
          truncateUtf8(q.options[1], FIELD_LIMITS.optionMaxBytes) || 'Option B',
          truncateUtf8(q.options[2], FIELD_LIMITS.optionMaxBytes) || 'Option C',
          truncateUtf8(q.options[3], FIELD_LIMITS.optionMaxBytes) || 'Option D',
        ];
        const ref = doc(db, 'users', userId, 'questionBank', q.id);
        batch.set(ref, {
          userId,
          questionId: q.id,
          subjectId: q.subjectId,
          bcsBatch: truncateUtf8(q.bcsBatch || 'BCS Archive', FIELD_LIMITS.bcsBatchMaxBytes) || 'BCS Archive',
          batchGroup: q.batchGroup ?? '45th-50th',
          question: cleanQuestion,
          options: cleanOptions,
          correctIndex: clampInt(q.correctIndex, 0, 3),
          explanation: truncateUtf8(q.explanation || '', FIELD_LIMITS.explanationMaxBytes),
          source: truncateUtf8(q.source || 'BCS Archive', FIELD_LIMITS.sourceMaxBytes),
          updatedNote: truncateUtf8(q.updatedNote || '', FIELD_LIMITS.updatedNoteMaxBytes),
          isCustom: Boolean(q.isCustom),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      written += chunk.length;
    }
    return written;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${userId}/questionBank`);
  }
}

export function mergeVerificationIntoExplanation(
  existingExplanation: string | undefined,
  verdict: AnswerVerificationResult,
  dateKey: string
): string {
  const cleanExisting = (existingExplanation ?? '').trim();
  const summary = verdict.summary.trim();
  const facts = verdict.latestFacts.trim();

  const detailParts: string[] = [];
  if (summary && !facts.includes(summary)) {
    detailParts.push(summary);
  }
  if (facts) {
    detailParts.push(facts);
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
    removeLocalBankOverride(userId, id);
    return id;
  } catch (error) {
    if (isRulePermissionDenied(error)) {
      writeLocalBankOverride(userId, {
        id,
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
        createdAt: null,
        updatedAt: null,
      });
      return id;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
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
  try {
    for (let i = 0; i < validItems.length; i += chunkSize) {
      const chunk = validItems.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const id = generateSafeId('imp');
        const ref = doc(db, 'users', userId, 'questionBank', id);
        batch.set(ref, {
          userId,
          questionId: id,
          subjectId: item.subjectId,
          bcsBatch: truncateUtf8(item.bcsBatch || 'Imported Bank', FIELD_LIMITS.bcsBatchMaxBytes) || 'Imported Bank',
          batchGroup: item.batchGroup ?? 'custom',
          question: truncateUtf8(item.question, FIELD_LIMITS.questionMaxBytes),
          options: [
            truncateUtf8(item.options[0], FIELD_LIMITS.optionMaxBytes),
            truncateUtf8(item.options[1], FIELD_LIMITS.optionMaxBytes),
            truncateUtf8(item.options[2], FIELD_LIMITS.optionMaxBytes),
            truncateUtf8(item.options[3], FIELD_LIMITS.optionMaxBytes),
          ],
          correctIndex: clampInt(item.correctIndex, 0, 3),
          explanation: truncateUtf8(item.explanation || '', FIELD_LIMITS.explanationMaxBytes),
          source: truncateUtf8(item.source || 'JSON Import', FIELD_LIMITS.sourceMaxBytes),
          updatedNote: truncateUtf8(item.updatedNote || '', FIELD_LIMITS.updatedNoteMaxBytes),
          isCustom: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      imported += chunk.length;
    }
    return imported;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${userId}/questionBank`);
  }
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

  try {
    await setDoc(doc(db, 'users', userId, 'modelTestResults', id), {
      userId,
      title: cleanTitle,
      mode: input.mode,
      subjectFilter: truncateUtf8(input.subjectFilter, 50) || 'all',
      totalQuestions: clampInt(input.totalQuestions, 1, 200),
      answeredCount: clampInt(input.answeredCount, 0, 200),
      correctCount: clampInt(input.correctCount, 0, 200),
      wrongCount: clampInt(input.wrongCount, 0, 200),
      score: Number(input.score.toFixed(2)),
      durationSeconds: clampInt(input.durationSeconds, 0, 18000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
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
    removeLocalStudyNoteEntry(userId, targetId);
    return targetId;
  } catch (error) {
    if (isRulePermissionDenied(error)) {
      upsertLocalStudyNote(userId, {
        id: targetId,
        userId,
        subjectId: input.subjectId,
        title: cleanTitle,
        content: cleanContent,
        pinned: input.pinned,
        createdAt: null,
        updatedAt: null,
      });
      return targetId;
    }
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleStudyNotePin(
  userId: string,
  noteId: string,
  pinned: boolean,
  fallbackBase?: StudyNoteRecord
): Promise<void> {
  const path = `users/${userId}/studyNotes/${noteId}`;
  const ref = doc(db, 'users', userId, 'studyNotes', noteId);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        pinned,
        updatedAt: serverTimestamp(),
      });
      removeLocalStudyNoteEntry(userId, noteId);
    } else {
      patchLocalStudyNotePin(userId, noteId, pinned, fallbackBase);
    }
  } catch (error) {
    if (isRulePermissionDenied(error)) {
      patchLocalStudyNotePin(userId, noteId, pinned, fallbackBase);
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudyNote(
  userId: string,
  noteId: string
): Promise<void> {
  const path = `users/${userId}/studyNotes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'studyNotes', noteId));
    markLocalStudyNoteDeleted(userId, noteId);
  } catch (error) {
    if (isRulePermissionDenied(error)) {
      markLocalStudyNoteDeleted(userId, noteId);
      return;
    }
    handleFirestoreError(error, OperationType.DELETE, path);
  }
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
  onData: (items: SignupRequestRecord[]) => void
): Unsubscribe {
  const path = 'signupRequests';
  const q = query(
    collection(db, 'signupRequests'),
    where('email', '>=', '')
  );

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
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeApprovedUsers(
  onData: (items: ApprovedUserRecord[]) => void
): Unsubscribe {
  const path = 'approvedUsers';
  const q = query(
    collection(db, 'approvedUsers'),
    where('status', '==', 'approved')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ApprovedUserRecord, 'id'>),
      }));
      items.sort((a, b) => {
        const ta = a.updatedAt?.toMillis?.() ?? Date.now();
        const tb = b.updatedAt?.toMillis?.() ?? Date.now();
        return tb - ta;
      });
      onData(items);
    },
    (error) => {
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
}

export async function declineSignupRequest(
  adminEmail: string,
  requestId: string,
  reviewNote = ''
): Promise<void> {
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
}

export async function revokeApprovedUser(
  adminEmail: string,
  emailId: string
): Promise<void> {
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
}

export async function deleteSignupRequest(requestId: string): Promise<void> {
  const path = `signupRequests/${requestId}`;
  try {
    await deleteDoc(doc(db, 'signupRequests', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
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

export type {
  ApprovedUserRecord,
  BankQuestionRecord,
  CustomQuestionRecord,
  DailyDigestItemRecord,
  DailyDigestRecord,
  ModelTestResultRecord,
  SignupRequestRecord,
  StudyNoteRecord,
  StudySessionRecord,
  StudyTaskRecord,
};
