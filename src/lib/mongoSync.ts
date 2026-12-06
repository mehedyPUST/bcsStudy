import type { Timestamp } from 'firebase/firestore';
import { auth } from '@/src/lib/firebase';
import type {
  BankQuestionRecord,
  CustomQuestionRecord,
  MiscInfoEntryRecord,
  ModelTestResultRecord,
  QuestionProgressRecord,
  RecentFocusArea,
  StudyNoteRecord,
  StudySessionRecord,
  StudyTaskRecord,
  SyllabusProgressRecord,
  UserProfileRecord,
} from '@/src/types/bcs';

export interface MongoSyncResult<T = Record<string, unknown>> {
  ok: boolean;
  configured: boolean;
  data?: T;
  error?: string;
}

export interface MongoWorkspacePayload {
  configured: boolean;
  profile?: (Omit<UserProfileRecord, 'createdAt' | 'updatedAt'> & {
    theme?: 'light' | 'dark';
    createdAt?: string | null;
    updatedAt?: string | null;
  }) | null;
  syllabusProgress?: Array<
    Omit<SyllabusProgressRecord, 'updatedAt'> & { updatedAt?: string | null }
  >;
  questionProgress?: Array<
    Omit<QuestionProgressRecord, 'updatedAt' | 'readAt'> & {
      readAt?: string | null;
      updatedAt?: string | null;
    }
  >;
  bankQuestions?: Array<
    Omit<BankQuestionRecord, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      questionId: string;
      createdAt?: string | null;
      updatedAt?: string | null;
    }
  >;
  customQuestions?: Array<
    Omit<CustomQuestionRecord, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      questionId: string;
      createdAt?: string | null;
      updatedAt?: string | null;
    }
  >;
  modelTests?: Array<
    Omit<ModelTestResultRecord, 'id' | 'createdAt'> & {
      id?: string;
      resultId: string;
      createdAt?: string | null;
    }
  >;
  studyNotes?: Array<
    Omit<StudyNoteRecord, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      noteId: string;
      createdAt?: string | null;
      updatedAt?: string | null;
    }
  >;
  studyTasks?: Array<
    Omit<StudyTaskRecord, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      taskId: string;
      createdAt?: string | null;
      updatedAt?: string | null;
    }
  >;
  studySessions?: Array<
    Omit<StudySessionRecord, 'id' | 'createdAt'> & {
      id?: string;
      sessionId: string;
      createdAt?: string | null;
    }
  >;
  blogProgress?: Array<{
    userId: string;
    postId: string;
    isRead: boolean;
    bookmarked: boolean;
    updatedAt?: string | null;
  }>;
  dailyDigests?: Array<{
    digestId: string;
    dateKey: string;
    focusArea: RecentFocusArea;
    title: string;
    summary: string;
    itemCount: number;
    modelUsed: string;
    createdAt?: string | null;
    updatedAt?: string | null;
  }>;
  miscInfo?: Array<
    Omit<MiscInfoEntryRecord, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      entryId: string;
      createdAt?: string | null;
      updatedAt?: string | null;
    }
  >;
}

export function isoToFirestoreLikeTimestamp(iso?: string | null): Timestamp | null {
  if (!iso) return null;
  const date = new Date(iso);
  const ms = date.getTime();
  if (!Number.isFinite(ms)) return null;
  return {
    seconds: Math.floor(ms / 1000),
    nanoseconds: (ms % 1000) * 1_000_000,
    toDate: () => date,
    toMillis: () => ms,
    isEqual: () => false,
    toJSON: () => ({ seconds: Math.floor(ms / 1000), nanoseconds: 0, type: 'timestamp' }),
    valueOf: () => String(ms),
  } as unknown as Timestamp;
}

export function timestampToIsoString(ts?: Timestamp | string | null): string | null {
  if (!ts) return null;
  if (typeof ts === 'string') return ts;
  if (typeof ts.toDate === 'function') {
    return ts.toDate().toISOString();
  }
  return null;
}

async function getAuthHeader(): Promise<Record<string, string> | null> {
  const currentUser = auth.currentUser;
  if (!currentUser) return null;
  const token = await currentUser.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export type MongoMutationListener = (
  action: string,
  payload: Record<string, unknown>
) => void;

const mutationListeners = new Set<MongoMutationListener>();

export function subscribeMongoMutation(listener: MongoMutationListener): () => void {
  mutationListeners.add(listener);
  return () => {
    mutationListeners.delete(listener);
  };
}

export async function syncMongoAction<T = Record<string, unknown>>(
  action: string,
  payload: Record<string, unknown>
): Promise<MongoSyncResult<T>> {
  mutationListeners.forEach((listener) => {
    try {
      listener(action, payload);
    } catch {
      // Ignore listener errors
    }
  });
  try {
    const headers = await getAuthHeader();
    if (!headers) {
      return { ok: false, configured: false, error: 'Not authenticated.' };
    }

    const res = await fetch('/api/mongodb/sync', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action, ...payload }),
    });

    const data = (await res.json().catch(() => ({}))) as T & {
      ok?: boolean;
      configured?: boolean;
      error?: string;
    };

    if (!res.ok) {
      const msg = data.error || `MongoDB sync failed (HTTP ${res.status})`;
      console.error(`[MongoDB Sync Error: ${action}]`, msg);
      return { ok: false, configured: true, error: msg };
    }

    return {
      ok: Boolean(data.ok ?? true),
      configured: Boolean(data.configured),
      data,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'MongoDB sync request failed.';
    console.error(`[MongoDB Sync Error: ${action}]`, msg);
    return { ok: false, configured: true, error: msg };
  }
}

export async function fetchMongoWorkspace(): Promise<MongoWorkspacePayload | null> {
  try {
    const headers = await getAuthHeader();
    if (!headers) return null;

    const res = await fetch('/api/mongodb/workspace', {
      method: 'GET',
      headers: {
        Authorization: headers.Authorization,
      },
      cache: 'no-store',
    });

    if (!res.ok) return null;
    return (await res.json()) as MongoWorkspacePayload;
  } catch (err) {
    console.error('[MongoDB Workspace Load Error]', err);
    return null;
  }
}

export async function backfillMongoWorkspace(
  snapshot: Record<string, unknown>
): Promise<{ ok: boolean; configured: boolean }> {
  try {
    const headers = await getAuthHeader();
    if (!headers) return { ok: false, configured: false };

    const res = await fetch('/api/mongodb/workspace', {
      method: 'POST',
      headers,
      body: JSON.stringify(snapshot),
    });

    if (!res.ok) return { ok: false, configured: true };
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      configured?: boolean;
    };
    return {
      ok: Boolean(data.ok),
      configured: Boolean(data.configured),
    };
  } catch (err) {
    console.error('[MongoDB Backfill Error]', err);
    return { ok: false, configured: true };
  }
}
