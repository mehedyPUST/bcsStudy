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
    if (!forceRefreshAdmin) {
      const cached = await fetchDailyDigestByDate(dateKey);
      if (cached.digest && cached.items.length > 0) {
        return {
          digest: cached.digest,
          items: cached.items,
          collectedNow: false,
        };
      }
    }

    const token = await getIdToken();
    const res = await fetch('/api/groq/daily-recent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ dateKey }),
    });

    const data = (await res.json()) as DailyRecentApiResponse;
    if (!res.ok) {
      throw new Error(data.error || `Failed to collect daily digest (HTTP ${res.status}).`);
    }

    await saveDailyDigestToFirestore(userId, {
      dateKey: data.dateKey || dateKey,
      title: data.title,
      summary: data.summary,
      modelUsed: data.modelUsed,
      items: data.items,
      overwriteAsAdmin: forceRefreshAdmin,
    });

    const refreshed = await fetchDailyDigestByDate(dateKey);
    return {
      digest: refreshed.digest,
      items: refreshed.items,
      collectedNow: true,
    };
  })().finally(() => {
    inFlightRequests.delete(lockKey);
  });

  inFlightRequests.set(lockKey, task);
  return task;
}
