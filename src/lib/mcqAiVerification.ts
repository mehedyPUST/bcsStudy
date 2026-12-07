import type { User } from 'firebase/auth';
import { getStoredAiProvider, type AiProvider } from '@/src/lib/aiProvider';
import {
  mergeVerificationIntoExplanation,
  saveBankQuestion,
} from '@/src/lib/bcsStore';
import { resolveBatchGroup } from '@/src/lib/questionClassification';
import { getDhakaDateKey } from '@/src/lib/validation';
import type {
  AnswerVerificationResult,
  BcsBatchGroup,
  McqQuestion,
  VerificationMode,
} from '@/src/types/bcs';

const VERIFY_REQUEST_TIMEOUT_MS = 45_000;

export interface McqAiVerifyRequestInput {
  user: User;
  question: Pick<
    McqQuestion,
    | 'question'
    | 'options'
    | 'correctIndex'
    | 'explanation'
    | 'bcsBatch'
    | 'source'
    | 'updatedNote'
    | 'subjectId'
  >;
  mode?: VerificationMode;
  provider?: AiProvider;
  followUpComment?: string;
  previousResult?: AnswerVerificationResult;
  signal?: AbortSignal;
}

export async function requestMcqAiVerification({
  user,
  question,
  mode = 'verify',
  provider,
  followUpComment,
  previousResult,
  signal,
}: McqAiVerifyRequestInput): Promise<AnswerVerificationResult> {
  const token = await user.getIdToken();
  const timeoutController = new AbortController();
  let timedOut = false;

  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, VERIFY_REQUEST_TIMEOUT_MS);

  const forwardAbort = () => timeoutController.abort();
  if (signal) {
    if (signal.aborted) {
      timeoutController.abort();
    } else {
      signal.addEventListener('abort', forwardAbort, { once: true });
    }
  }

  try {
    const res = await fetch('/api/groq/verify-answer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: timeoutController.signal,
      body: JSON.stringify({
        mode,
        provider: provider ?? getStoredAiProvider(),
        question: question.question,
        options: question.options,
        currentCorrectIndex: question.correctIndex,
        explanation: question.explanation,
        bcsBatch: question.bcsBatch,
        source: question.source,
        updatedNote: question.updatedNote,
        subjectId: question.subjectId,
        ...(followUpComment ? { followUpComment } : {}),
        ...(previousResult ? { previousResult } : {}),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as AnswerVerificationResult & {
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || `Verification failed (HTTP ${res.status}).`);
    }
    return data;
  } catch (err) {
    if (timedOut) {
      throw new Error('AI verification timed out. Please try again.');
    }
    throw err;
  } finally {
    globalThis.clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', forwardAbort);
    }
  }
}

export async function applyMcqVerificationToBank(
  uid: string,
  question: McqQuestion,
  verdict: AnswerVerificationResult,
  options?: {
    fallbackBatch?: string;
    fallbackBatchGroup?: BcsBatchGroup;
    fallbackSource?: string;
  }
): Promise<string> {
  const dateKey = getDhakaDateKey();
  const updatedNote = `[সর্বশেষ যাচাইকৃত ${dateKey}] ${verdict.latestFacts}`;
  const fallbackBatch = options?.fallbackBatch ?? 'BCS Archive';
  const fallbackGroup = options?.fallbackBatchGroup ?? '45th-50th';

  return saveBankQuestion(uid, {
    id: question.id,
    subjectId: question.subjectId,
    bcsBatch: (question.bcsBatch || fallbackBatch).slice(0, 80),
    batchGroup: resolveBatchGroup(question, fallbackGroup),
    question: question.question,
    options: question.options,
    correctIndex: verdict.suggestedCorrectIndex,
    explanation: question.explanation,
    source: question.source || options?.fallbackSource || 'Question Bank',
    updatedNote,
    isCustom: Boolean(question.isCustom),
    existsInDb: Boolean(question.inDatabase),
  });
}

export async function appendMcqVerificationExplanation(
  uid: string,
  question: McqQuestion,
  verdict: AnswerVerificationResult,
  options?: {
    fallbackBatch?: string;
    fallbackBatchGroup?: BcsBatchGroup;
    fallbackSource?: string;
  }
): Promise<string> {
  const mergedExplanation = mergeVerificationIntoExplanation(
    question.explanation,
    verdict,
    getDhakaDateKey()
  );
  const fallbackBatch = options?.fallbackBatch ?? 'BCS Archive';
  const fallbackGroup = options?.fallbackBatchGroup ?? '45th-50th';

  return saveBankQuestion(uid, {
    id: question.id,
    subjectId: question.subjectId,
    bcsBatch: (question.bcsBatch || fallbackBatch).slice(0, 80),
    batchGroup: resolveBatchGroup(question, fallbackGroup),
    question: question.question,
    options: question.options,
    correctIndex: question.correctIndex,
    explanation: mergedExplanation,
    source: question.source || options?.fallbackSource || 'Question Bank',
    updatedNote: question.updatedNote ?? '',
    isCustom: Boolean(question.isCustom),
    existsInDb: Boolean(question.inDatabase),
  });
}
