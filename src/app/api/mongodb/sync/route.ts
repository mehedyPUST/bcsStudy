import { NextResponse } from 'next/server';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import {
  asPlainRecord,
  getMongoDb,
  isMongoConfigured,
  requireDocId,
  requireFocusArea,
  requireModelTestMode,
  requireSafeString,
  requireSubjectId,
  requireSyllabusStatus,
  sanitizeBankQuestionFields,
  sanitizeDailyDigestFields,
  sanitizeMiscInfoFields,
  sanitizeOptionsTuple,
  VALID_THEMES,
} from '@/src/lib/server/mongodb';
import {
  applyStandardApiHeaders,
  consumeRateLimit,
  createRateLimitedResponse,
  getOrCreateRequestId,
  type RateLimitDecision,
} from '@/src/lib/server/rateLimit';
import {
  PAYLOAD_LIMITS,
  readJsonBodyWithLimit,
  resolveApiErrorResponse,
} from '@/src/lib/server/requestGuards';
import {
  clampInt,
  FIELD_LIMITS,
  isValidDateKey,
  truncateUtf8,
} from '@/src/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function cleanQuizEntries(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry): entry is string => typeof entry === 'string')
    .slice(0, 30)
    .map((entry) => truncateUtf8(entry.trim(), 80))
    .filter(Boolean);
}

export async function POST(req: Request) {
  const requestId = getOrCreateRequestId(req);
  let rateLimit: RateLimitDecision | undefined;
  try {
    const caller = await verifyFirebaseBearerToken(req.headers.get('authorization'));
    rateLimit = consumeRateLimit(caller.uid, {
      bucket: 'mongo-sync',
      limit: 240,
      windowMs: 60_000,
    });
    if (!rateLimit.allowed) {
      return createRateLimitedResponse(rateLimit, requestId);
    }

    const body = asPlainRecord(
      await readJsonBodyWithLimit(req, PAYLOAD_LIMITS.mongoSyncBatchBytes)
    );
    const action = requireSafeString(body.action);
    if (!action) {
      throw new Error('INVALID_PAYLOAD: Missing sync action.');
    }

    if (!isMongoConfigured()) {
      return applyStandardApiHeaders(
        NextResponse.json({
          ok: true,
          configured: false,
          action,
        }),
        requestId,
        rateLimit
      );
    }

    const db = await getMongoDb();
    const nowIso = new Date().toISOString();
    const userId = caller.uid;
    const okJson = (payload: Record<string, unknown>) =>
      applyStandardApiHeaders(NextResponse.json(payload), requestId, rateLimit);

    switch (action) {
      case 'upsertProfile': {
        const displayName =
          truncateUtf8(
            requireSafeString(body.displayName, 'BCS Aspirant'),
            FIELD_LIMITS.displayNameMaxBytes
          ) || 'BCS Aspirant';
        const targetBcs =
          truncateUtf8(
            requireSafeString(body.targetBcs, '47th BCS'),
            FIELD_LIMITS.targetBcsMaxBytes
          ) || '47th BCS';
        const dailyGoalMinutes = clampInt(
          Number(body.dailyGoalMinutes ?? 240),
          FIELD_LIMITS.dailyGoalMin,
          FIELD_LIMITS.dailyGoalMax
        );
        const examDate = truncateUtf8(
          requireSafeString(body.examDate),
          FIELD_LIMITS.examDateMaxBytes
        );
        const themeCandidate = requireSafeString(body.theme);
        const themePatch = VALID_THEMES.has(themeCandidate as 'light' | 'dark')
          ? { theme: themeCandidate as 'light' | 'dark' }
          : {};

        await db.collection('user_profiles').updateOne(
          { userId },
          {
            $set: {
              userId,
              uid: userId,
              displayName,
              targetBcs,
              dailyGoalMinutes,
              examDate,
              ...themePatch,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              createdAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'updateTheme': {
        const theme = requireSafeString(body.theme);
        if (!VALID_THEMES.has(theme as 'light' | 'dark')) {
          throw new Error('INVALID_PAYLOAD: Invalid theme value.');
        }
        await db.collection('user_profiles').updateOne(
          { userId },
          {
            $set: {
              userId,
              uid: userId,
              theme,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              displayName: 'BCS Aspirant',
              targetBcs: '47th BCS',
              dailyGoalMinutes: 240,
              examDate: '',
              createdAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'saveSyllabusProgress': {
        const topicId = requireDocId(body.topicId, FIELD_LIMITS.topicIdMaxBytes);
        const subjectId = requireSubjectId(body.subjectId);
        const status = requireSyllabusStatus(body.status);
        const confidence = clampInt(Number(body.confidence ?? 3), 1, 5);

        await db.collection('syllabus_progress').updateOne(
          { userId, topicId },
          {
            $set: {
              userId,
              topicId,
              subjectId,
              status,
              confidence,
              updatedAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'recordQuestionAttempt': {
        const questionId = requireDocId(body.questionId, FIELD_LIMITS.questionIdMaxBytes);
        const subjectId = requireSubjectId(body.subjectId);
        const isCorrect = Boolean(body.isCorrect);

        const existingDoc = await db
          .collection('question_progress')
          .findOne({ userId, questionId });

        const currentAttempts =
          typeof existingDoc?.attempts === 'number'
            ? existingDoc.attempts
            : Number(body.baseAttempts ?? 0);
        const currentCorrect =
          typeof existingDoc?.correctCount === 'number'
            ? existingDoc.correctCount
            : Number(body.baseCorrectCount ?? 0);

        const nextAttempts = clampInt(currentAttempts + 1, 1, 10000);
        const nextCorrect = clampInt(
          currentCorrect + (isCorrect ? 1 : 0),
          0,
          nextAttempts
        );

        await db.collection('question_progress').updateOne(
          { userId, questionId },
          {
            $set: {
              userId,
              questionId,
              subjectId,
              attempts: nextAttempts,
              correctCount: nextCorrect,
              lastWrong: !isCorrect,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              bookmarked: Boolean(body.bookmarked),
              isRead: Boolean(body.isRead),
              trashed: Boolean(body.trashed),
              purged: Boolean(body.purged),
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'toggleBookmark': {
        const questionId = requireDocId(body.questionId, FIELD_LIMITS.questionIdMaxBytes);
        const subjectId = requireSubjectId(body.subjectId);
        const bookmarked = Boolean(body.bookmarked);
        const baseAttempts = clampInt(Number(body.attempts ?? 0), 0, 10000);
        const baseCorrectCount = clampInt(Number(body.correctCount ?? 0), 0, baseAttempts);

        await db.collection('question_progress').updateOne(
          { userId, questionId },
          {
            $set: {
              userId,
              questionId,
              subjectId,
              bookmarked,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              attempts: baseAttempts,
              correctCount: baseCorrectCount,
              lastWrong: Boolean(body.lastWrong),
              isRead: Boolean(body.isRead),
              trashed: Boolean(body.trashed),
              purged: Boolean(body.purged),
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'toggleRead': {
        const questionId = requireDocId(body.questionId, FIELD_LIMITS.questionIdMaxBytes);
        const subjectId = requireSubjectId(body.subjectId);
        const isRead = Boolean(body.isRead);

        await db.collection('question_progress').updateOne(
          { userId, questionId },
          {
            $set: {
              userId,
              questionId,
              subjectId,
              isRead,
              ...(isRead ? { readAt: nowIso } : {}),
              updatedAt: nowIso,
            },
            $setOnInsert: {
              attempts: 0,
              correctCount: 0,
              lastWrong: false,
              bookmarked: false,
              trashed: false,
              purged: false,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'moveToTrash': {
        const questionId = requireDocId(body.questionId, FIELD_LIMITS.questionIdMaxBytes);
        const subjectId = requireSubjectId(body.subjectId);

        await db.collection('question_progress').updateOne(
          { userId, questionId },
          {
            $set: {
              userId,
              questionId,
              subjectId,
              trashed: true,
              purged: false,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              attempts: 0,
              correctCount: 0,
              lastWrong: false,
              bookmarked: false,
              isRead: false,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'restoreFromTrash': {
        const questionId = requireDocId(body.questionId, FIELD_LIMITS.questionIdMaxBytes);
        const subjectId = requireSubjectId(body.subjectId);

        await db.collection('question_progress').updateOne(
          { userId, questionId },
          {
            $set: {
              userId,
              questionId,
              subjectId,
              trashed: false,
              purged: false,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              attempts: 0,
              correctCount: 0,
              lastWrong: false,
              bookmarked: false,
              isRead: false,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'purgeQuestion': {
        const questionId = requireDocId(body.questionId, FIELD_LIMITS.questionIdMaxBytes);
        const subjectId = requireSubjectId(body.subjectId);
        const isPureCustom = Boolean(body.isPureCustom);

        await Promise.all([
          db.collection('question_bank').deleteOne({ userId, questionId }),
          db.collection('custom_questions').deleteOne({ userId, questionId }),
        ]);

        if (isPureCustom) {
          await db.collection('question_progress').deleteOne({ userId, questionId });
        } else {
          await db.collection('question_progress').updateOne(
            { userId, questionId },
            {
              $set: {
                userId,
                questionId,
                subjectId,
                trashed: true,
                purged: true,
                updatedAt: nowIso,
              },
              $setOnInsert: {
                attempts: 0,
                correctCount: 0,
                lastWrong: false,
                bookmarked: false,
                isRead: false,
              },
            },
            { upsert: true }
          );
        }
        return okJson({ ok: true, configured: true });
      }

      case 'saveBankQuestion': {
        const questionId = requireDocId(body.questionId, FIELD_LIMITS.questionIdMaxBytes);
        const fields = sanitizeBankQuestionFields(userId, questionId, body);
        await db.collection('question_bank').updateOne(
          { userId, questionId },
          {
            $set: {
              ...fields,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              createdAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'deleteBankQuestion': {
        const questionId = requireDocId(body.questionId, FIELD_LIMITS.questionIdMaxBytes);
        await db.collection('question_bank').deleteOne({ userId, questionId });
        return okJson({ ok: true, configured: true });
      }

      case 'seedQuestionBank':
      case 'importQuestions': {
        const rawItems = Array.isArray(body.items) ? body.items.slice(0, 500) : [];
        if (rawItems.length === 0) {
          return okJson({ ok: true, configured: true, count: 0 });
        }

        const ops = [];
        for (const entry of rawItems) {
          const obj = asPlainRecord(entry);
          const qId = requireDocId(obj.questionId ?? obj.id, FIELD_LIMITS.questionIdMaxBytes);
          const fields = sanitizeBankQuestionFields(userId, qId, obj);
          ops.push({
            updateOne: {
              filter: { userId, questionId: qId },
              update: {
                $setOnInsert: {
                  ...fields,
                  createdAt: nowIso,
                  updatedAt: nowIso,
                },
              },
              upsert: true,
            },
          });
        }

        if (ops.length > 0) {
          await db.collection('question_bank').bulkWrite(ops, { ordered: false });
        }
        return okJson({ ok: true, configured: true, count: ops.length });
      }

      case 'saveCustomQuestion': {
        const questionId = requireDocId(body.questionId, 128);
        const cleanQuestion = truncateUtf8(
          requireSafeString(body.question),
          FIELD_LIMITS.questionMaxBytes
        );
        if (cleanQuestion.length < 3) {
          throw new Error('INVALID_PAYLOAD: Question text is too short.');
        }
        const options = sanitizeOptionsTuple(body.options);
        const subjectId = requireSubjectId(body.subjectId);
        const correctIndex = clampInt(Number(body.correctIndex ?? 0), 0, 3);
        const explanation = truncateUtf8(
          requireSafeString(body.explanation),
          FIELD_LIMITS.explanationMaxBytes
        );
        const source =
          truncateUtf8(
            requireSafeString(body.source, 'Personal Bank'),
            FIELD_LIMITS.sourceMaxBytes
          ) || 'Personal Bank';

        await db.collection('custom_questions').updateOne(
          { userId, questionId },
          {
            $set: {
              userId,
              questionId,
              subjectId,
              question: cleanQuestion,
              options,
              correctIndex,
              explanation,
              source,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              createdAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'deleteCustomQuestion': {
        const questionId = requireDocId(body.questionId, 128);
        await db.collection('custom_questions').deleteOne({ userId, questionId });
        return okJson({ ok: true, configured: true });
      }

      case 'saveStudyNote': {
        const noteId = requireDocId(body.noteId, 128);
        const subjectId = requireSubjectId(body.subjectId);
        const title = truncateUtf8(
          requireSafeString(body.title),
          FIELD_LIMITS.noteTitleMaxBytes
        );
        const content = truncateUtf8(
          requireSafeString(body.content),
          FIELD_LIMITS.noteContentMaxBytes
        );
        if (!title || !content) {
          throw new Error('INVALID_PAYLOAD: Note title and content are required.');
        }
        const pinned = Boolean(body.pinned);

        await db.collection('study_notes').updateOne(
          { userId, noteId },
          {
            $set: {
              userId,
              noteId,
              subjectId,
              title,
              content,
              pinned,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              createdAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'toggleNotePin': {
        const noteId = requireDocId(body.noteId, 128);
        const pinned = Boolean(body.pinned);
        const fallbackTitle = truncateUtf8(
          requireSafeString(body.title).trim(),
          FIELD_LIMITS.noteTitleMaxBytes
        );
        const fallbackContent = truncateUtf8(
          requireSafeString(body.content).trim(),
          FIELD_LIMITS.noteContentMaxBytes
        );

        if (fallbackTitle && fallbackContent) {
          const subjectId = requireSubjectId(body.subjectId || 'bangla');
          await db.collection('study_notes').updateOne(
            { userId, noteId },
            {
              $set: {
                pinned,
                updatedAt: nowIso,
              },
              $setOnInsert: {
                userId,
                noteId,
                subjectId,
                title: fallbackTitle,
                content: fallbackContent,
                createdAt: nowIso,
              },
            },
            { upsert: true }
          );
        } else {
          await db.collection('study_notes').updateOne(
            { userId, noteId },
            {
              $set: {
                pinned,
                updatedAt: nowIso,
              },
            }
          );
        }
        return okJson({ ok: true, configured: true });
      }

      case 'deleteStudyNote': {
        const noteId = requireDocId(body.noteId, 128);
        await db.collection('study_notes').deleteOne({ userId, noteId });
        return okJson({ ok: true, configured: true });
      }

      case 'createStudyTask': {
        const taskId = requireDocId(body.taskId, 128);
        const subjectId = requireSubjectId(body.subjectId);
        const title = truncateUtf8(
          requireSafeString(body.title),
          FIELD_LIMITS.taskTitleMaxBytes
        );
        if (!title) {
          throw new Error('INVALID_PAYLOAD: Task title is required.');
        }
        const rawDueDate = truncateUtf8(requireSafeString(body.dueDate), 20);
        if (rawDueDate && !isValidDateKey(rawDueDate)) {
          throw new Error('INVALID_PAYLOAD: Task due date must be YYYY-MM-DD.');
        }
        const dueDate = rawDueDate;

        await db.collection('study_tasks').updateOne(
          { userId, taskId },
          {
            $set: {
              userId,
              taskId,
              subjectId,
              title,
              completed: Boolean(body.completed),
              dueDate,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              createdAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'toggleStudyTask': {
        const taskId = requireDocId(body.taskId, 128);
        const completed = Boolean(body.completed);
        await db.collection('study_tasks').updateOne(
          { userId, taskId },
          {
            $set: {
              completed,
              updatedAt: nowIso,
            },
          }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'deleteStudyTask': {
        const taskId = requireDocId(body.taskId, 128);
        await db.collection('study_tasks').deleteOne({ userId, taskId });
        return okJson({ ok: true, configured: true });
      }

      case 'logStudySession': {
        const sessionId = requireDocId(body.sessionId, 128);
        const subjectId = requireSubjectId(body.subjectId);
        const minutes = clampInt(
          Number(body.minutes ?? 1),
          FIELD_LIMITS.sessionMinutesMin,
          FIELD_LIMITS.sessionMinutesMax
        );
        const note = truncateUtf8(
          requireSafeString(body.note),
          FIELD_LIMITS.sessionNoteMaxBytes
        );

        await db.collection('study_sessions').updateOne(
          { userId, sessionId },
          {
            $setOnInsert: {
              userId,
              sessionId,
              subjectId,
              minutes,
              note,
              createdAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'deleteStudySession': {
        const sessionId = requireDocId(body.sessionId, 128);
        await db.collection('study_sessions').deleteOne({ userId, sessionId });
        return okJson({ ok: true, configured: true });
      }

      case 'saveModelTestResult': {
        const resultId = requireDocId(body.resultId, 128);
        const title = truncateUtf8(
          requireSafeString(body.title),
          FIELD_LIMITS.testTitleMaxBytes
        );
        if (!title) {
          throw new Error('INVALID_PAYLOAD: Test title is required.');
        }
        const mode = requireModelTestMode(body.mode);
        const subjectFilter =
          truncateUtf8(requireSafeString(body.subjectFilter, 'all'), 50) || 'all';
        const totalQuestions = clampInt(Number(body.totalQuestions ?? 1), 1, 200);
        const answeredCount = clampInt(Number(body.answeredCount ?? 0), 0, totalQuestions);
        const correctCount = clampInt(Number(body.correctCount ?? 0), 0, answeredCount);
        const wrongCount = clampInt(
          Number(body.wrongCount ?? 0),
          0,
          Math.max(0, answeredCount - correctCount)
        );
        const rawScore = Number(body.score ?? 0);
        const score = Number.isFinite(rawScore)
          ? Math.min(200, Math.max(-100, Number(rawScore.toFixed(2))))
          : 0;
        const durationSeconds = clampInt(Number(body.durationSeconds ?? 0), 0, 18000);

        await db.collection('model_test_results').updateOne(
          { userId, resultId },
          {
            $setOnInsert: {
              userId,
              resultId,
              title,
              mode,
              subjectFilter,
              totalQuestions,
              answeredCount,
              correctCount,
              wrongCount,
              score,
              durationSeconds,
              createdAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'deleteModelTestResult': {
        const resultId = requireDocId(body.resultId, 128);
        await db.collection('model_test_results').deleteOne({ userId, resultId });
        return okJson({ ok: true, configured: true });
      }

      case 'saveBlogProgress': {
        const postId = requireDocId(body.postId, 120);
        const isRead = Boolean(body.isRead);
        const bookmarked = Boolean(body.bookmarked);

        await db.collection('blog_progress').updateOne(
          { userId, postId },
          {
            $set: {
              userId,
              postId,
              isRead,
              bookmarked,
              updatedAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'saveDailyDigest': {
        const sanitized = sanitizeDailyDigestFields(userId, body);
        await db.collection('user_daily_digests').updateOne(
          { userId, digestId: sanitized.digestId },
          {
            $set: {
              ...sanitized,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              createdAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'deleteDailyDigest': {
        const dateKey = requireSafeString(body.dateKey);
        if (!isValidDateKey(dateKey)) {
          throw new Error('INVALID_PAYLOAD: Invalid dateKey.');
        }
        const focusArea = requireFocusArea(body.focusArea, 'mixed');
        const digestId = `${dateKey}__${focusArea}`;
        await db.collection('user_daily_digests').deleteOne({ userId, digestId });
        return okJson({ ok: true, configured: true });
      }

      case 'getDailyDigest': {
        const dateKey = requireSafeString(body.dateKey);
        if (!isValidDateKey(dateKey)) {
          throw new Error('INVALID_PAYLOAD: Invalid dateKey.');
        }
        const focusArea = requireFocusArea(body.focusArea, 'mixed');
        const digestId = `${dateKey}__${focusArea}`;
        const doc = await db
          .collection('user_daily_digests')
          .findOne({ userId, digestId }, { projection: { _id: 0 } });
        return okJson({
          ok: true,
          configured: true,
          digest: doc ?? null,
        });
      }

      case 'listDailyDigests': {
        const docs = await db
          .collection('user_daily_digests')
          .find(
            { userId },
            {
              projection: {
                _id: 0,
                digestId: 1,
                dateKey: 1,
                focusArea: 1,
                title: 1,
                summary: 1,
                itemCount: 1,
                modelUsed: 1,
                createdAt: 1,
                updatedAt: 1,
              },
            }
          )
          .sort({ dateKey: -1 })
          .limit(90)
          .toArray();
        return okJson({
          ok: true,
          configured: true,
          digests: docs,
        });
      }

      case 'saveRecentQuizProgress': {
        const dateKey = requireSafeString(body.dateKey);
        if (!isValidDateKey(dateKey)) {
          throw new Error('INVALID_PAYLOAD: Invalid dateKey.');
        }
        const focusArea = requireFocusArea(body.focusArea, 'mixed');
        const quizId = `${dateKey}__${focusArea}`;
        const selectedEntries = cleanQuizEntries(body.selectedEntries);
        const revealedIds = cleanQuizEntries(body.revealedIds);

        await db.collection('recent_quiz_progress').updateOne(
          { userId, quizId },
          {
            $set: {
              userId,
              quizId,
              dateKey,
              focusArea,
              selectedEntries,
              revealedIds,
              updatedAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'getRecentQuizProgress': {
        const dateKey = requireSafeString(body.dateKey);
        if (!isValidDateKey(dateKey)) {
          throw new Error('INVALID_PAYLOAD: Invalid dateKey.');
        }
        const focusArea = requireFocusArea(body.focusArea, 'mixed');
        const quizId = `${dateKey}__${focusArea}`;
        const doc = await db
          .collection('recent_quiz_progress')
          .findOne({ userId, quizId }, { projection: { _id: 0 } });
        return okJson({
          ok: true,
          configured: true,
          quizProgress: doc ?? null,
        });
      }

      case 'saveMiscInfoEntry': {
        const entryId = requireDocId(body.entryId, 128);
        const fields = sanitizeMiscInfoFields(userId, entryId, body);
        await db.collection('misc_info').updateOne(
          { userId, entryId },
          {
            $set: {
              ...fields,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              createdAt: nowIso,
            },
          },
          { upsert: true }
        );
        return okJson({ ok: true, configured: true });
      }

      case 'deleteMiscInfoEntry': {
        const entryId = requireDocId(body.entryId, 128);
        await db.collection('misc_info').deleteOne({ userId, entryId });
        return okJson({ ok: true, configured: true });
      }

      default:
        throw new Error(`INVALID_PAYLOAD: Unsupported sync action "${action}".`);
    }
  } catch (err) {
    return resolveApiErrorResponse(
      err,
      'MongoDB sync failed. Please try again.',
      'MongoDB Sync API',
      { requestId, rateLimit }
    );
  }
}
