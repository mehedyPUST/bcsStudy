import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { fetchMongoWorkspace, syncMongoAction } from '@/src/lib/mongoSync';
import { isValidDocumentId } from '@/src/lib/validation';

export interface BlogProgressEntry {
  isRead?: boolean;
  bookmarked?: boolean;
  lastReadAt?: number;
}

const memoryProgressByUid = new Map<string, Record<string, BlogProgressEntry>>();

function isPermissionDeniedError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = (error as { code?: unknown }).code;
  if (code === 'permission-denied') return true;
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return msg.includes('permission-denied') || msg.includes('missing or insufficient permissions');
  }
  return false;
}

function toTimestampMs(value: unknown): number | undefined {
  if (!value) return undefined;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : undefined;
  }
  if (typeof value === 'object' && typeof (value as Timestamp).toMillis === 'function') {
    return (value as Timestamp).toMillis();
  }
  return undefined;
}

export function readBlogProgressMap(
  userId: string
): Record<string, BlogProgressEntry> {
  if (!userId || userId === 'guest') return {};
  return memoryProgressByUid.get(userId) ?? {};
}

export function subscribeBlogProgress(
  userId: string,
  onChange: (map: Record<string, BlogProgressEntry>) => void
): () => void {
  if (!userId || userId === 'guest') {
    onChange({});
    return () => {};
  }

  let active = true;
  let firestoreMap: Record<string, BlogProgressEntry> = {};
  let mongoMap: Record<string, BlogProgressEntry> = {};

  const emitMerged = () => {
    if (!active) return;
    const merged: Record<string, BlogProgressEntry> = { ...mongoMap };
    for (const [postId, fsEntry] of Object.entries(firestoreMap)) {
      const mEntry = merged[postId];
      if (!mEntry || (fsEntry.lastReadAt ?? 0) >= (mEntry.lastReadAt ?? 0)) {
        merged[postId] = fsEntry;
      }
    }
    memoryProgressByUid.set(userId, merged);
    onChange(merged);
  };

  void fetchMongoWorkspace().then((ws) => {
    if (!active || !ws?.configured || !Array.isArray(ws.blogProgress)) return;
    const nextMongo: Record<string, BlogProgressEntry> = {};
    for (const item of ws.blogProgress) {
      if (!item?.postId) continue;
      nextMongo[item.postId] = {
        isRead: Boolean(item.isRead),
        bookmarked: Boolean(item.bookmarked),
        lastReadAt: toTimestampMs(item.updatedAt),
      };
    }
    mongoMap = nextMongo;
    emitMerged();
  });

  const q = query(
    collection(db, 'users', userId, 'blogProgress'),
    where('userId', '==', userId)
  );

  const unsubFirestore = onSnapshot(
    q,
    (snapshot) => {
      const nextFs: Record<string, BlogProgressEntry> = {};
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data() as {
          isRead?: boolean;
          bookmarked?: boolean;
          updatedAt?: Timestamp | null;
        };
        nextFs[docSnap.id] = {
          isRead: Boolean(data.isRead),
          bookmarked: Boolean(data.bookmarked),
          lastReadAt: toTimestampMs(data.updatedAt),
        };
      });
      firestoreMap = nextFs;
      emitMerged();
    },
    (error) => {
      if (!isPermissionDeniedError(error)) {
        console.error('[BlogProgress Firestore Subscribe Error]', error);
      }
    }
  );

  return () => {
    active = false;
    unsubFirestore();
  };
}

export async function updateBlogProgress(
  userId: string,
  postId: string,
  patch: Partial<BlogProgressEntry>
): Promise<Record<string, BlogProgressEntry>> {
  if (!userId || userId === 'guest') {
    throw new Error('Authentication required to save blog progress.');
  }
  if (!isValidDocumentId(postId, 120)) {
    throw new Error('Invalid blog post identifier.');
  }

  const current = readBlogProgressMap(userId);
  const prevEntry = current[postId] ?? {};
  const nextIsRead = patch.isRead !== undefined ? Boolean(patch.isRead) : Boolean(prevEntry.isRead);
  const nextBookmarked =
    patch.bookmarked !== undefined ? Boolean(patch.bookmarked) : Boolean(prevEntry.bookmarked);

  const nextEntry: BlogProgressEntry = {
    isRead: nextIsRead,
    bookmarked: nextBookmarked,
    lastReadAt: Date.now(),
  };

  const nextMap: Record<string, BlogProgressEntry> = {
    ...current,
    [postId]: nextEntry,
  };
  memoryProgressByUid.set(userId, nextMap);

  const ref = doc(db, 'users', userId, 'blogProgress', postId);
  const firestorePromise = (async () => {
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          isRead: nextIsRead,
          bookmarked: nextBookmarked,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          userId,
          postId,
          isRead: nextIsRead,
          bookmarked: nextBookmarked,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      if (!isPermissionDeniedError(error)) {
        throw error;
      }
    }
  })();

  const mongoPromise = syncMongoAction('saveBlogProgress', {
    postId,
    isRead: nextIsRead,
    bookmarked: nextBookmarked,
  });

  await Promise.all([firestorePromise, mongoPromise]);
  return nextMap;
}
