import {
  collection,
  deleteDoc,
  doc,
  getDoc,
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
  assertValidString,
  clampInt,
  FIELD_LIMITS,
  isValidDocumentId,
  truncateUtf8,
} from '@/src/lib/validation';
import type {
  BankQuestionRecord,
  BcsBatchGroup,
  CustomQuestionRecord,
  McqQuestion,
  ModelTestMode,
  ModelTestResultRecord,
  QuestionProgressRecord,
  StudyNoteRecord,
  StudySessionRecord,
  StudyTaskRecord,
  SubjectId,
  SyllabusProgressRecord,
  SyllabusStatus,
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

  try {
    if (existing) {
      await updateDoc(ref, {
        attempts: nextAttempts,
        correctCount: nextCorrect,
        lastWrong: !isCorrect,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId,
        questionId,
        subjectId,
        attempts: 1,
        correctCount: isCorrect ? 1 : 0,
        lastWrong: !isCorrect,
        bookmarked: false,
        updatedAt: serverTimestamp(),
      });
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

  try {
    if (existing) {
      await updateDoc(ref, {
        bookmarked: nextBookmarked,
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
        bookmarked: nextBookmarked,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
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
    if (input.existsInDb) {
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
    return id;
  } catch (error) {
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
): Promise<void> {
  const cleanTitle = assertValidString(
    input.title,
    'Note title',
    FIELD_LIMITS.noteTitleMinBytes,
    FIELD_LIMITS.noteTitleMaxBytes
  );
  const cleanContent = assertValidString(
    input.content,
    'Note content',
    FIELD_LIMITS.noteContentMinBytes,
    FIELD_LIMITS.noteContentMaxBytes
  );

  if (input.id) {
    const path = `users/${userId}/studyNotes/${input.id}`;
    try {
      await updateDoc(doc(db, 'users', userId, 'studyNotes', input.id), {
        subjectId: input.subjectId,
        title: cleanTitle,
        content: cleanContent,
        pinned: input.pinned,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const id = generateSafeId('note');
    const path = `users/${userId}/studyNotes/${id}`;
    try {
      await setDoc(doc(db, 'users', userId, 'studyNotes', id), {
        userId,
        subjectId: input.subjectId,
        title: cleanTitle,
        content: cleanContent,
        pinned: input.pinned,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function toggleStudyNotePin(
  userId: string,
  noteId: string,
  pinned: boolean
): Promise<void> {
  const path = `users/${userId}/studyNotes/${noteId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'studyNotes', noteId), {
      pinned,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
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
  } catch (error) {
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

export type {
  BankQuestionRecord,
  CustomQuestionRecord,
  ModelTestResultRecord,
  StudyNoteRecord,
  StudySessionRecord,
  StudyTaskRecord,
};
