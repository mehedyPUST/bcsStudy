import {
  fetchDailyDigestByDate,
  saveDailyDigestToFirestore,
  type DailyDigestItemRecord,
  type DailyDigestRecord,
} from '@/src/lib/bcsStore';
import { getDhakaDateKey, isValidDateKey } from '@/src/lib/validation';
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

interface LocalStoredDigest {
  dateKey: string;
  title: string;
  summary: string;
  modelUsed: string;
  firestoreSynced: boolean;
  rulesPendingDeploy?: boolean;
  items: DailyRecentApiResponse['items'];
}

const STORAGE_PREFIX = 'bcs_recent_digest_';
const clientMemoryCache = new Map<string, DailyDigestPayload>();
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

function toPayload(
  data: {
    dateKey: string;
    title: string;
    summary: string;
    modelUsed: string;
    items: DailyRecentApiResponse['items'];
  },
  options: {
    collectedNow: boolean;
    firestoreSynced: boolean;
    rulesPendingDeploy?: boolean;
  }
): DailyDigestPayload {
  const digest: DailyDigestRecord = {
    id: data.dateKey,
    dateKey: data.dateKey,
    title: data.title,
    summary: data.summary,
    itemCount: data.items.length,
    collectedByUid: 'shared',
    modelUsed: data.modelUsed,
    createdAt: null,
    updatedAt: null,
  };

  const items: DailyDigestItemRecord[] = data.items.map((item, idx) => ({
    id: `item_${String(idx + 1).padStart(2, '0')}`,
    digestDate: data.dateKey,
    subjectId: item.subjectId,
    topicTag: item.topicTag,
    question: item.question,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.explanation,
    sourceTitle: item.sourceTitle,
    sourceUrl: item.sourceUrl,
    collectedByUid: 'shared',
    createdAt: null,
  }));

  return {
    digest,
    items,
    collectedNow: options.collectedNow,
    firestoreSynced: options.firestoreSynced,
    rulesPendingDeploy: options.rulesPendingDeploy,
  };
}

function readLocalDigestCache(dateKey: string): DailyDigestPayload | null {
  if (typeof window === 'undefined' || !isValidDateKey(dateKey)) return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${dateKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalStoredDigest;
    if (
      !parsed ||
      parsed.dateKey !== dateKey ||
      !Array.isArray(parsed.items) ||
      parsed.items.length === 0
    ) {
      return null;
    }
    return toPayload(parsed, {
      collectedNow: false,
      firestoreSynced: Boolean(parsed.firestoreSynced),
      rulesPendingDeploy: parsed.rulesPendingDeploy,
    });
  } catch {
    return null;
  }
}

function writeLocalDigestCache(dateKey: string, payload: DailyDigestPayload): void {
  clientMemoryCache.set(dateKey, payload);
  if (typeof window === 'undefined' || !isValidDateKey(dateKey) || !payload.digest) return;
  try {
    // Prune older cached days beyond last 7 keys so storage stays compact
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
    }
    keys
      .sort()
      .slice(0, Math.max(0, keys.length - 6))
      .forEach((oldKey) => window.localStorage.removeItem(oldKey));

    const toStore: LocalStoredDigest = {
      dateKey,
      title: payload.digest.title,
      summary: payload.digest.summary,
      modelUsed: payload.digest.modelUsed,
      firestoreSynced: payload.firestoreSynced,
      rulesPendingDeploy: payload.rulesPendingDeploy,
      items: payload.items.map((item) => ({
        subjectId: item.subjectId,
        topicTag: item.topicTag,
        question: item.question,
        options: item.options,
        correctIndex: item.correctIndex,
        explanation: item.explanation,
        sourceTitle: item.sourceTitle,
        sourceUrl: item.sourceUrl,
      })),
    };
    window.localStorage.setItem(`${STORAGE_PREFIX}${dateKey}`, JSON.stringify(toStore));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedDailyDigestSync(dateKey: string): DailyDigestPayload | null {
  const mem = clientMemoryCache.get(dateKey);
  if (mem && mem.digest && mem.items.length > 0) {
    return mem;
  }
  const local = readLocalDigestCache(dateKey);
  if (local) {
    clientMemoryCache.set(dateKey, local);
  }
  return local;
}

export async function ensureDailyDigestForToday(
  userId: string,
  getIdToken: () => Promise<string>,
  options: { forceReload?: boolean; isAdmin?: boolean } = {}
): Promise<DailyDigestPayload> {
  const dateKey = getDhakaDateKey();
  const forceReload = Boolean(options.forceReload);
  const lockKey = `${dateKey}:${forceReload ? 'manual' : 'auto'}`;

  if (!forceReload) {
    const syncCached = getCachedDailyDigestSync(dateKey);
    if (syncCached) {
      return syncCached;
    }
  }

  const existingPromise = inFlightRequests.get(lockKey);
  if (existingPromise) {
    return existingPromise;
  }

  const task = (async (): Promise<DailyDigestPayload> => {
    let canWriteFirestore = true;

    if (!forceReload) {
      try {
        const cached = await fetchDailyDigestByDate(dateKey);
        if (cached.digest && cached.items.length > 0) {
          const payload: DailyDigestPayload = {
            digest: cached.digest,
            items: cached.items,
            collectedNow: false,
            firestoreSynced: true,
          };
          writeLocalDigestCache(dateKey, payload);
          return payload;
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
      body: JSON.stringify({ dateKey, forceRefresh: forceReload }),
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
          overwriteAsAdmin: Boolean(forceReload && options.isAdmin),
        });

        const refreshed = await fetchDailyDigestByDate(resolvedDateKey);
        if (refreshed.digest && refreshed.items.length > 0) {
          const firestorePayload: DailyDigestPayload = {
            digest: refreshed.digest,
            items: refreshed.items,
            collectedNow: true,
            firestoreSynced: true,
          };
          if (!forceReload || options.isAdmin) {
            writeLocalDigestCache(resolvedDateKey, firestorePayload);
            return firestorePayload;
          }
        }
      } catch (err) {
        if (!isFirestorePermissionDenied(err)) {
          throw err;
        }
        canWriteFirestore = false;
      }
    }

    const fallbackPayload = toPayload(
      {
        dateKey: resolvedDateKey,
        title: data.title,
        summary: data.summary,
        modelUsed: data.modelUsed,
        items: data.items,
      },
      {
        collectedNow: true,
        firestoreSynced: canWriteFirestore,
        rulesPendingDeploy: !canWriteFirestore,
      }
    );

    writeLocalDigestCache(resolvedDateKey, fallbackPayload);
    return fallbackPayload;
  })().finally(() => {
    inFlightRequests.delete(lockKey);
  });

  inFlightRequests.set(lockKey, task);
  return task;
}
