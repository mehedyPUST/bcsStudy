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
const VERIFY_CLIENT_CACHE_LIMIT = 120;

const verifyClientCache = new Map<string, AnswerVerificationResult>();
const verifyInFlight = new Map<string, Promise<AnswerVerificationResult>>();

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
  forceRefresh?: boolean;
  signal?: AbortSignal;
}

function buildVerifyCacheKey(
  question: McqAiVerifyRequestInput['question'],
  mode: VerificationMode,
  provider: AiProvider
): string {
  return [
    provider,
    mode,
    question.subjectId,
    question.correctIndex,
    question.question.trim(),
    ...question.options.map((o) => o.trim()),
  ].join('|');
}

export function invalidateVerificationCache(
  question: McqAiVerifyRequestInput['question'],
  provider?: AiProvider
): void {
  const providers: AiProvider[] = provider ? [provider] : ['gemini', 'groq'];
  const modes: VerificationMode[] = ['verify', 'short_note', 'both'];
  for (const p of providers) {
    for (const m of modes) {
      verifyClientCache.delete(buildVerifyCacheKey(question, m, p));
    }
  }
}

export async function requestMcqAiVerification({
  user,
  question,
  mode = 'verify',
  provider,
  followUpComment,
  previousResult,
  forceRefresh = false,
  signal,
}: McqAiVerifyRequestInput): Promise<AnswerVerificationResult> {
  const activeProvider = provider ?? getStoredAiProvider();
  const isCacheable = !followUpComment && !signal;
  const cacheKey = buildVerifyCacheKey(question, mode, activeProvider);

  if (isCacheable && !forceRefresh) {
    const cached = verifyClientCache.get(cacheKey);
    if (cached) {
      return cached;
    }
    const existingFlight = verifyInFlight.get(cacheKey);
    if (existingFlight) {
      return existingFlight;
    }
  }

  const execute = async (): Promise<AnswerVerificationResult> => {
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
          provider: activeProvider,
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

      if (isCacheable) {
        verifyClientCache.set(cacheKey, data);
        if (verifyClientCache.size > VERIFY_CLIENT_CACHE_LIMIT) {
          const oldestKey = verifyClientCache.keys().next().value;
          if (oldestKey) verifyClientCache.delete(oldestKey);
        }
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
  };

  if (!isCacheable || forceRefresh) {
    return execute();
  }

  const flightPromise = execute().finally(() => {
    if (verifyInFlight.get(cacheKey) === flightPromise) {
      verifyInFlight.delete(cacheKey);
    }
  });
  verifyInFlight.set(cacheKey, flightPromise);
  return flightPromise;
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
