import {
  fetchDailyDigestByDate,
  saveDailyDigestToFirestore,
  type DailyDigestItemRecord,
  type DailyDigestRecord,
} from '@/src/lib/bcsStore';
import { getDhakaDateKey } from '@/src/lib/validation';
import type { SubjectId } from '@/src/types/bcs';

export interface DailyDigestPayload {
  digest: DailyDigestRecord | null;
  items: DailyDigestItemRecord[];
  collectedNow: boolean;
  firestoreSynced: boolean;
  rulesPendingDeploy?: boolean;
}

interface DailyRecentApiResponse {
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
  error?: string;
}

const inFlightRequests = new Map<string, Promise<DailyDigestPayload>>();

export function isFirestorePermissionDenied(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return (
    msg.includes('missing or insufficient permissions') ||
    msg.includes('permission-denied') ||
    msg.includes('permission denied')
  );
}

export async function ensureDailyDigestForToday(
  userId: string,
  getIdToken: () => Promise<string>,
  options: { forceRefreshAdmin?: boolean } = {}
): Promise<DailyDigestPayload> {
  const dateKey = getDhakaDateKey();
  const forceRefreshAdmin = Boolean(options.forceRefreshAdmin);
  const lockKey = `${dateKey}:${forceRefreshAdmin ? 'refresh' : 'auto'}`;

  const existingPromise = inFlightRequests.get(lockKey);
  if (existingPromise) {
    return existingPromise;
  }

  const task = (async (): Promise<DailyDigestPayload> => {
    let canWriteFirestore = true;

    if (!forceRefreshAdmin) {
      try {
        const cached = await fetchDailyDigestByDate(dateKey);
        if (cached.digest && cached.items.length > 0) {
          return {
            digest: cached.digest,
            items: cached.items,
            collectedNow: false,
            firestoreSynced: true,
          };
        }
      } catch (err) {
        if (isFirestorePermissionDenied(err)) {
          canWriteFirestore = false;
        } else {
          throw err;
        }
      }
    }

    const token = await getIdToken();
    const res = await fetch('/api/groq/daily-recent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ dateKey, forceRefresh: forceRefreshAdmin }),
    });

    const data = (await res.json()) as DailyRecentApiResponse;
    if (!res.ok) {
      throw new Error(data.error || `Failed to collect daily digest (HTTP ${res.status}).`);
    }

    const resolvedDateKey = data.dateKey || dateKey;

    if (canWriteFirestore) {
      try {
        await saveDailyDigestToFirestore(userId, {
          dateKey: resolvedDateKey,
          title: data.title,
          summary: data.summary,
          modelUsed: data.modelUsed,
          items: data.items,
          overwriteAsAdmin: forceRefreshAdmin,
        });

        const refreshed = await fetchDailyDigestByDate(resolvedDateKey);
        return {
          digest: refreshed.digest,
          items: refreshed.items,
          collectedNow: true,
          firestoreSynced: true,
        };
      } catch (err) {
        if (!isFirestorePermissionDenied(err)) {
          throw err;
        }
        canWriteFirestore = false;
      }
    }

    const fallbackDigest: DailyDigestRecord = {
      id: resolvedDateKey,
      dateKey: resolvedDateKey,
      title: data.title,
      summary: data.summary,
      itemCount: data.items.length,
      collectedByUid: userId,
      modelUsed: data.modelUsed,
      createdAt: null,
      updatedAt: null,
    };

    const fallbackItems: DailyDigestItemRecord[] = data.items.map((item, idx) => ({
      id: `live_${String(idx + 1).padStart(2, '0')}`,
      digestDate: resolvedDateKey,
      subjectId: item.subjectId,
      topicTag: item.topicTag,
      question: item.question,
      options: item.options,
      correctIndex: item.correctIndex,
      explanation: item.explanation,
      sourceTitle: item.sourceTitle,
      sourceUrl: item.sourceUrl,
      collectedByUid: userId,
      createdAt: null,
    }));

    return {
      digest: fallbackDigest,
      items: fallbackItems,
      collectedNow: true,
      firestoreSynced: false,
      rulesPendingDeploy: !canWriteFirestore,
    };
  })().finally(() => {
    inFlightRequests.delete(lockKey);
  });

  inFlightRequests.set(lockKey, task);
  return task;
}
