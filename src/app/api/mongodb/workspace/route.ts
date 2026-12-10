import { NextResponse } from 'next/server';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import {
  asPlainRecord,
  getMongoDb,
  isMongoConfigured,
  requireDocId,
  requireModelTestMode,
  requireSafeString,
  requireSubjectId,
  requireSyllabusStatus,
  sanitizeBankQuestionFields,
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

export async function GET(req: Request) {
  const requestId = getOrCreateRequestId(req);
  let rateLimit: RateLimitDecision | undefined;
  try {
    const caller = await verifyFirebaseBearerToken(req.headers.get('authorization'));
    rateLimit = consumeRateLimit(caller.uid, {
      bucket: 'mongo-workspace-get',
      limit: 40,
      windowMs: 60_000,
    });
    if (!rateLimit.allowed) {
      return createRateLimitedResponse(rateLimit, requestId);
    }

    if (!isMongoConfigured()) {
      return applyStandardApiHeaders(
        NextResponse.json({
          configured: false,
        }),
        requestId,
        rateLimit
      );
    }

    const db = await getMongoDb();
    const userId = caller.uid;

    const [
      profile,
      syllabusProgress,
      questionProgress,
      bankQuestions,
      customQuestions,
      modelTests,
      studyNotes,
      studyTasks,
      studySessions,
      blogProgress,
      dailyDigests,
      miscInfo,
    ] = await Promise.all([
      db.collection('user_profiles').findOne({ userId }, { projection: { _id: 0 } }),
      db
        .collection('syllabus_progress')
        .find({ userId }, { projection: { _id: 0 } })
        .limit(1000)
        .toArray(),
      db
        .collection('question_progress')
        .find({ userId }, { projection: { _id: 0 } })
        .limit(15000)
        .toArray(),
      db
        .collection('question_bank')
        .find({ userId }, { projection: { _id: 0 } })
        .limit(10000)
        .toArray(),
      db
        .collection('custom_questions')
        .find({ userId }, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(5000)
        .toArray(),
      db
        .collection('model_test_results')
        .find({ userId }, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(1000)
        .toArray(),
      db
        .collection('study_notes')
        .find({ userId }, { projection: { _id: 0 } })
        .sort({ updatedAt: -1 })
        .limit(2000)
        .toArray(),
      db
        .collection('study_tasks')
        .find({ userId }, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(2000)
        .toArray(),
      db
        .collection('study_sessions')
        .find({ userId }, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(3000)
        .toArray(),
      db
        .collection('blog_progress')
        .find({ userId }, { projection: { _id: 0 } })
        .limit(2000)
        .toArray(),
      db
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
        .toArray(),
      db
        .collection('misc_info')
        .find({ userId }, { projection: { _id: 0 } })
        .sort({ updatedAt: -1 })
        .limit(1000)
        .toArray(),
    ]);

    return applyStandardApiHeaders(
      NextResponse.json({
        configured: true,
        profile: profile ?? null,
        syllabusProgress,
        questionProgress,
        bankQuestions,
        customQuestions,
        modelTests,
        studyNotes,
        studyTasks,
        studySessions,
        blogProgress,
        dailyDigests,
        miscInfo,
      }),
      requestId,
      rateLimit
    );
  } catch (err) {
    return resolveApiErrorResponse(
      err,
      'Failed to load MongoDB workspace.',
      'MongoDB Workspace GET',
      { requestId, rateLimit }
    );
  }
}

export async function POST(req: Request) {
  const requestId = getOrCreateRequestId(req);
  let rateLimit: RateLimitDecision | undefined;
  try {
    const caller = await verifyFirebaseBearerToken(req.headers.get('authorization'));
    rateLimit = consumeRateLimit(caller.uid, {
      bucket: 'mongo-workspace-post',
      limit: 20,
      windowMs: 60_000,
    });
    if (!rateLimit.allowed) {
      return createRateLimitedResponse(rateLimit, requestId);
    }
    const body = asPlainRecord(
      await readJsonBodyWithLimit(req, PAYLOAD_LIMITS.mongoWorkspaceBytes)
    );

    if (!isMongoConfigured()) {
      return applyStandardApiHeaders(
        NextResponse.json({
          ok: true,
          configured: false,
        }),
        requestId,
        rateLimit
      );
    }

    const db = await getMongoDb();
    const userId = caller.uid;
    const nowIso = new Date().toISOString();

    if (body.profile && typeof body.profile === 'object') {
      const p = asPlainRecord(body.profile);
      const displayName =
        truncateUtf8(
          requireSafeString(p.displayName, 'BCS Aspirant'),
          FIELD_LIMITS.displayNameMaxBytes
        ) || 'BCS Aspirant';
      const targetBcs =
        truncateUtf8(
          requireSafeString(p.targetBcs, '47th BCS'),
          FIELD_LIMITS.targetBcsMaxBytes
        ) || '47th BCS';
      const dailyGoalMinutes = clampInt(
        Number(p.dailyGoalMinutes ?? 240),
        FIELD_LIMITS.dailyGoalMin,
        FIELD_LIMITS.dailyGoalMax
      );
      const examDate = truncateUtf8(
        requireSafeString(p.examDate),
        FIELD_LIMITS.examDateMaxBytes
      );
      const themeCandidate = requireSafeString(p.theme);
      const themeField = VALID_THEMES.has(themeCandidate as 'light' | 'dark')
        ? { theme: themeCandidate as 'light' | 'dark' }
        : {};

      await db.collection('user_profiles').updateOne(
        { userId },
        {
          $setOnInsert: {
            userId,
            uid: userId,
            displayName,
            targetBcs,
            dailyGoalMinutes,
            examDate,
            ...themeField,
            createdAt: nowIso,
            updatedAt: nowIso,
          },
        },
        { upsert: true }
      );
    }

    if (Array.isArray(body.syllabusProgress) && body.syllabusProgress.length > 0) {
      const ops = body.syllabusProgress.slice(0, 500).map((entry) => {
        const obj = asPlainRecord(entry);
        const topicId = requireDocId(obj.topicId, FIELD_LIMITS.topicIdMaxBytes);
        return {
          updateOne: {
            filter: { userId, topicId },
            update: {
              $setOnInsert: {
                userId,
                topicId,
                subjectId: requireSubjectId(obj.subjectId),
                status: requireSyllabusStatus(obj.status),
                confidence: clampInt(Number(obj.confidence ?? 3), 1, 5),
                updatedAt: requireSafeString(obj.updatedAt) || nowIso,
              },
            },
            upsert: true,
          },
        };
      });
      await db.collection('syllabus_progress').bulkWrite(ops, { ordered: false });
    }

    if (Array.isArray(body.questionProgress) && body.questionProgress.length > 0) {
      const ops = body.questionProgress.slice(0, 1000).map((entry) => {
        const obj = asPlainRecord(entry);
        const questionId = requireDocId(obj.questionId, FIELD_LIMITS.questionIdMaxBytes);
        const attempts = clampInt(Number(obj.attempts ?? 0), 0, 10000);
        const correctCount = clampInt(Number(obj.correctCount ?? 0), 0, attempts);
        return {
          updateOne: {
            filter: { userId, questionId },
            update: {
              $setOnInsert: {
                userId,
                questionId,
                subjectId: requireSubjectId(obj.subjectId),
                attempts,
                correctCount,
                lastWrong: Boolean(obj.lastWrong),
                bookmarked: Boolean(obj.bookmarked),
                isRead: Boolean(obj.isRead),
                ...(obj.readAt ? { readAt: requireSafeString(obj.readAt) } : {}),
                trashed: Boolean(obj.trashed),
                purged: Boolean(obj.purged),
                updatedAt: requireSafeString(obj.updatedAt) || nowIso,
              },
            },
            upsert: true,
          },
        };
      });
      await db.collection('question_progress').bulkWrite(ops, { ordered: false });
    }

    if (Array.isArray(body.bankQuestions) && body.bankQuestions.length > 0) {
      const ops = body.bankQuestions.slice(0, 500).map((entry) => {
        const obj = asPlainRecord(entry);
        const questionId = requireDocId(obj.questionId ?? obj.id, FIELD_LIMITS.questionIdMaxBytes);
        const fields = sanitizeBankQuestionFields(userId, questionId, obj);
        return {
          updateOne: {
            filter: { userId, questionId },
            update: {
              $setOnInsert: {
                ...fields,
                createdAt: requireSafeString(obj.createdAt) || nowIso,
                updatedAt: requireSafeString(obj.updatedAt) || nowIso,
              },
            },
            upsert: true,
          },
        };
      });
      await db.collection('question_bank').bulkWrite(ops, { ordered: false });
    }

    if (Array.isArray(body.customQuestions) && body.customQuestions.length > 0) {
      const ops = body.customQuestions.slice(0, 500).map((entry) => {
        const obj = asPlainRecord(entry);
        const questionId = requireDocId(obj.questionId ?? obj.id, 128);
        const cleanQuestion = truncateUtf8(
          requireSafeString(obj.question),
          FIELD_LIMITS.questionMaxBytes
        );
        return {
          updateOne: {
            filter: { userId, questionId },
            update: {
              $setOnInsert: {
                userId,
                questionId,
                subjectId: requireSubjectId(obj.subjectId),
                question: cleanQuestion || 'Custom Question',
                options: sanitizeOptionsTuple(obj.options),
                correctIndex: clampInt(Number(obj.correctIndex ?? 0), 0, 3),
                explanation: truncateUtf8(
                  requireSafeString(obj.explanation),
                  FIELD_LIMITS.explanationMaxBytes
                ),
                source:
                  truncateUtf8(
                    requireSafeString(obj.source, 'Personal Bank'),
                    FIELD_LIMITS.sourceMaxBytes
                  ) || 'Personal Bank',
                createdAt: requireSafeString(obj.createdAt) || nowIso,
                updatedAt: requireSafeString(obj.updatedAt) || nowIso,
              },
            },
            upsert: true,
          },
        };
      });
      await db.collection('custom_questions').bulkWrite(ops, { ordered: false });
    }

    if (Array.isArray(body.studyNotes) && body.studyNotes.length > 0) {
      const ops = body.studyNotes.slice(0, 500).map((entry) => {
        const obj = asPlainRecord(entry);
        const noteId = requireDocId(obj.noteId ?? obj.id, 128);
        return {
          updateOne: {
            filter: { userId, noteId },
            update: {
              $setOnInsert: {
                userId,
                noteId,
                subjectId: requireSubjectId(obj.subjectId),
                title:
                  truncateUtf8(requireSafeString(obj.title), FIELD_LIMITS.noteTitleMaxBytes) ||
                  'Revision Note',
                content:
                  truncateUtf8(
                    requireSafeString(obj.content),
                    FIELD_LIMITS.noteContentMaxBytes
                  ) || 'Saved note',
                pinned: Boolean(obj.pinned),
                createdAt: requireSafeString(obj.createdAt) || nowIso,
                updatedAt: requireSafeString(obj.updatedAt) || nowIso,
              },
            },
            upsert: true,
          },
        };
      });
      await db.collection('study_notes').bulkWrite(ops, { ordered: false });
    }

    if (Array.isArray(body.studyTasks) && body.studyTasks.length > 0) {
      const ops = body.studyTasks.slice(0, 500).map((entry) => {
        const obj = asPlainRecord(entry);
        const taskId = requireDocId(obj.taskId ?? obj.id, 128);
        return {
          updateOne: {
            filter: { userId, taskId },
            update: {
              $setOnInsert: {
                userId,
                taskId,
                subjectId: requireSubjectId(obj.subjectId),
                title:
                  truncateUtf8(requireSafeString(obj.title), FIELD_LIMITS.taskTitleMaxBytes) ||
                  'Study Task',
                completed: Boolean(obj.completed),
                dueDate: (() => {
                  const candidate = truncateUtf8(requireSafeString(obj.dueDate), 20);
                  return candidate && isValidDateKey(candidate) ? candidate : '';
                })(),
                createdAt: requireSafeString(obj.createdAt) || nowIso,
                updatedAt: requireSafeString(obj.updatedAt) || nowIso,
              },
            },
            upsert: true,
          },
        };
      });
      await db.collection('study_tasks').bulkWrite(ops, { ordered: false });
    }

    if (Array.isArray(body.studySessions) && body.studySessions.length > 0) {
      const ops = body.studySessions.slice(0, 500).map((entry) => {
        const obj = asPlainRecord(entry);
        const sessionId = requireDocId(obj.sessionId ?? obj.id, 128);
        return {
          updateOne: {
            filter: { userId, sessionId },
            update: {
              $setOnInsert: {
                userId,
                sessionId,
                subjectId: requireSubjectId(obj.subjectId),
                minutes: clampInt(
                  Number(obj.minutes ?? 1),
                  FIELD_LIMITS.sessionMinutesMin,
                  FIELD_LIMITS.sessionMinutesMax
                ),
                note: truncateUtf8(
                  requireSafeString(obj.note),
                  FIELD_LIMITS.sessionNoteMaxBytes
                ),
                createdAt: requireSafeString(obj.createdAt) || nowIso,
              },
            },
            upsert: true,
          },
        };
      });
      await db.collection('study_sessions').bulkWrite(ops, { ordered: false });
    }

    if (Array.isArray(body.modelTests) && body.modelTests.length > 0) {
      const ops = body.modelTests.slice(0, 500).map((entry) => {
        const obj = asPlainRecord(entry);
        const resultId = requireDocId(obj.resultId ?? obj.id, 128);
        const totalQuestions = clampInt(Number(obj.totalQuestions ?? 1), 1, 200);
        const answeredCount = clampInt(Number(obj.answeredCount ?? 0), 0, totalQuestions);
        const correctCount = clampInt(Number(obj.correctCount ?? 0), 0, answeredCount);
        const wrongCount = clampInt(
          Number(obj.wrongCount ?? 0),
          0,
          Math.max(0, answeredCount - correctCount)
        );
        const rawScore = Number(obj.score ?? 0);
        const score = Number.isFinite(rawScore)
          ? Math.min(200, Math.max(-100, Number(rawScore.toFixed(2))))
          : 0;
        return {
          updateOne: {
            filter: { userId, resultId },
            update: {
              $setOnInsert: {
                userId,
                resultId,
                title:
                  truncateUtf8(
                    requireSafeString(obj.title),
                    FIELD_LIMITS.testTitleMaxBytes
                  ) || 'Model Test',
                mode: requireModelTestMode(obj.mode),
                subjectFilter:
                  truncateUtf8(requireSafeString(obj.subjectFilter, 'all'), 50) || 'all',
                totalQuestions,
                answeredCount,
                correctCount,
                wrongCount,
                score,
                durationSeconds: clampInt(Number(obj.durationSeconds ?? 0), 0, 18000),
                createdAt: requireSafeString(obj.createdAt) || nowIso,
              },
            },
            upsert: true,
          },
        };
      });
      await db.collection('model_test_results').bulkWrite(ops, { ordered: false });
    }

    if (Array.isArray(body.blogProgress) && body.blogProgress.length > 0) {
      const ops = body.blogProgress.slice(0, 1000).map((entry) => {
        const obj = asPlainRecord(entry);
        const postId = requireDocId(obj.postId, 120);
        return {
          updateOne: {
            filter: { userId, postId },
            update: {
              $setOnInsert: {
                userId,
                postId,
                isRead: Boolean(obj.isRead),
                bookmarked: Boolean(obj.bookmarked),
                updatedAt: requireSafeString(obj.updatedAt) || nowIso,
              },
            },
            upsert: true,
          },
        };
      });
      await db.collection('blog_progress').bulkWrite(ops, { ordered: false });
    }

    if (Array.isArray(body.miscInfo) && body.miscInfo.length > 0) {
      const ops = body.miscInfo.slice(0, 500).map((entry) => {
        const obj = asPlainRecord(entry);
        const entryId = requireDocId(obj.entryId ?? obj.id, 128);
        const fields = sanitizeMiscInfoFields(userId, entryId, obj);
        return {
          updateOne: {
            filter: { userId, entryId },
            update: {
              $setOnInsert: {
                ...fields,
                createdAt: requireSafeString(obj.createdAt) || nowIso,
                updatedAt: requireSafeString(obj.updatedAt) || nowIso,
              },
            },
            upsert: true,
          },
        };
      });
      await db.collection('misc_info').bulkWrite(ops, { ordered: false });
    }

    return applyStandardApiHeaders(
      NextResponse.json({
        ok: true,
        configured: true,
      }),
      requestId,
      rateLimit
    );
  } catch (err) {
    return resolveApiErrorResponse(
      err,
      'Failed to backfill MongoDB workspace.',
      'MongoDB Workspace POST',
      { requestId, rateLimit }
    );
  }
}
