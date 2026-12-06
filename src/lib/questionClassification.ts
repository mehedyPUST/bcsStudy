import type { BcsBatchGroup, McqQuestion } from '@/src/types/bcs';

const RECENT_BATCH_PATTERN = /^Recent\s*\(/i;

export function isRecentAffairsQuestion(
  q: Pick<McqQuestion, 'id' | 'bcsBatch' | 'batchGroup'>
): boolean {
  if (q.batchGroup === 'recent-affairs') {
    return true;
  }
  if (typeof q.id === 'string' && q.id.startsWith('recent_')) {
    return true;
  }
  if (typeof q.bcsBatch === 'string' && RECENT_BATCH_PATTERN.test(q.bcsBatch.trim())) {
    return true;
  }
  return false;
}

export function isBcsQuestion(
  q: Pick<McqQuestion, 'id' | 'bcsBatch' | 'batchGroup'>
): boolean {
  if (isRecentAffairsQuestion(q)) {
    return false;
  }
  return (
    q.batchGroup !== 'psc-non-cadre' &&
    q.batchGroup !== 'other-exams' &&
    q.batchGroup !== 'live-mcq'
  );
}

export function resolveBatchGroup(
  q: Pick<McqQuestion, 'id' | 'bcsBatch' | 'batchGroup'>,
  fallback: BcsBatchGroup = '45th-50th'
): BcsBatchGroup {
  if (isRecentAffairsQuestion(q)) {
    return 'recent-affairs';
  }
  return q.batchGroup ?? fallback;
}

export function normalizeQuestionGroup<T extends McqQuestion>(q: T): T {
  if (isRecentAffairsQuestion(q) && q.batchGroup !== 'recent-affairs') {
    return {
      ...q,
      batchGroup: 'recent-affairs',
    };
  }
  return q;
}
