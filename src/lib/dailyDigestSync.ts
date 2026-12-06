import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  deleteSharedDailyDigestFromFirestore,
  deleteUserDailyDigestFromFirestore,
  fetchDailyDigestByDate,
  fetchUserDailyDigest,
  saveDailyDigestToFirestore,
  saveUserDailyDigestToFirestore,
  type DailyDigestItemRecord,
  type DailyDigestRecord,
} from '@/src/lib/bcsStore';
import { getStoredAiProvider, type AiProvider } from '@/src/lib/aiProvider';
import { db } from '@/src/lib/firebase';
import { isoToFirestoreLikeTimestamp, syncMongoAction } from '@/src/lib/mongoSync';
import { getDhakaDateKey, isValidDateKey, truncateUtf8 } from '@/src/lib/validation';
import type { RecentFocusArea, SubjectId } from '@/src/types/bcs';

export type { RecentFocusArea };

export interface DailyDigestPayload {
  digest: DailyDigestRecord | null;
  items: DailyDigestItemRecord[];
  collectedNow: boolean;
  firestoreSynced: boolean;
  mongoSynced?: boolean;
  rulesPendingDeploy?: boolean;
  resolvedFocusArea?: RecentFocusArea;
}

interface DailyRecentApiResponse {
  dateKey: string;
  focusArea?: RecentFocusArea;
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

interface MongoDigestRecordShape {
  digestId: string;
  dateKey: string;
  focusArea: RecentFocusArea;
  title: string;
  summary: string;
  itemCount: number;
  modelUsed: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  items?: Array<{
    id?: string;
    digestDate?: string;
    subjectId: SubjectId;
    topicTag: string;
    question: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
    sourceTitle: string;
    sourceUrl: string;
  }>;
}

interface QuizProgressDoc {
  userId?: string;
  quizId?: string;
  dateKey?: string;
  focusArea?: RecentFocusArea;
  selectedEntries?: string[];
  revealedIds?: string[];
}

const FOCUS_ORDER: RecentFocusArea[] = [
  'mixed',
  'bangladesh_economy',
  'international_diplomacy',
  'science_environment',
];

const clientMemoryCache = new Map<string, DailyDigestPayload>();
const inFlightRequests = new Map<string, Promise<DailyDigestPayload>>();

const BENGALI_CHAR_RE = /[\u0980-\u09FF]/;

function hasBengaliDigestContent(
  title: string | undefined,
  items: Array<{ question?: string }>
): boolean {
  const sample = `${title ?? ''} ${items
    .slice(0, 3)
    .map((i) => i.question ?? '')
    .join(' ')}`;
  return BENGALI_CHAR_RE.test(sample);
}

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
    focusArea?: RecentFocusArea;
    title: string;
    summary: string;
    modelUsed: string;
    items: DailyRecentApiResponse['items'];
  },
  options: {
    collectedNow: boolean;
    firestoreSynced: boolean;
    mongoSynced?: boolean;
    rulesPendingDeploy?: boolean;
    resolvedFocusArea?: RecentFocusArea;
  }
): DailyDigestPayload {
  const focus = options.resolvedFocusArea ?? data.focusArea ?? 'mixed';
  const digest: DailyDigestRecord = {
    id: `${data.dateKey}__${focus}`,
    dateKey: data.dateKey,
    focusArea: focus,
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
    mongoSynced: options.mongoSynced,
    rulesPendingDeploy: options.rulesPendingDeploy,
    resolvedFocusArea: focus,
  };
}

function cacheKey(dateKey: string, focusArea: RecentFocusArea): string {
  return `${dateKey}:${focusArea}`;
}

function writeMemoryDigestCache(
  dateKey: string,
  focusArea: RecentFocusArea,
  payload: DailyDigestPayload
): void {
  const normalizedPayload: DailyDigestPayload = {
    ...payload,
    resolvedFocusArea: focusArea,
    digest: payload.digest
      ? { ...payload.digest, focusArea: payload.digest.focusArea ?? focusArea }
      : null,
  };
  clientMemoryCache.set(cacheKey(dateKey, focusArea), normalizedPayload);
}

export function getCachedDailyDigestSync(
  dateKey: string,
  focusArea: RecentFocusArea = 'mixed'
): DailyDigestPayload | null {
  const key = cacheKey(dateKey, focusArea);
  const mem = clientMemoryCache.get(key);
  if (mem && mem.digest && mem.items.length > 0) {
    return mem;
  }
  return null;
}

export function findAnyCachedDailyDigestForDate(
  dateKey: string,
  preferredFocus: RecentFocusArea = 'mixed'
): DailyDigestPayload | null {
  if (!isValidDateKey(dateKey)) return null;
  const order = [preferredFocus, ...FOCUS_ORDER.filter((f) => f !== preferredFocus)];
  for (const focus of order) {
    const hit = getCachedDailyDigestSync(dateKey, focus);
    if (hit && hit.items.length > 0) {
      return { ...hit, resolvedFocusArea: focus };
    }
  }
  return null;
}

export async function listSavedMongoDigestSummaries(): Promise<DailyDigestRecord[]> {
  const res = await syncMongoAction<{ digests?: MongoDigestRecordShape[] }>(
    'listDailyDigests',
    {}
  );
  if (!res.ok || !res.data?.digests) return [];
  return res.data.digests
    .filter((d) => isValidDateKey(d.dateKey) && hasBengaliDigestContent(d.title, [{}]))
    .map((d) => ({
      id: d.digestId,
      dateKey: d.dateKey,
      focusArea: d.focusArea ?? 'mixed',
      title: d.title,
      summary: d.summary,
      itemCount: d.itemCount,
      collectedByUid: 'mongodb',
      modelUsed: d.modelUsed,
      createdAt: isoToFirestoreLikeTimestamp(d.createdAt),
      updatedAt: isoToFirestoreLikeTimestamp(d.updatedAt),
    }));
}

function decodeQuizProgress(raw?: QuizProgressDoc | null): {
  selectedOptions: Record<string, number>;
  revealedIds: Record<string, boolean>;
} {
  const selectedOptions: Record<string, number> = {};
  const revealedIds: Record<string, boolean> = {};

  if (Array.isArray(raw?.selectedEntries)) {
    for (const entry of raw.selectedEntries) {
      if (typeof entry !== 'string') continue;
      const sep = entry.lastIndexOf(':');
      if (sep <= 0) continue;
      const itemId = entry.slice(0, sep);
      const optionIndex = Number(entry.slice(sep + 1));
      if (itemId && Number.isInteger(optionIndex) && optionIndex >= 0 && optionIndex <= 3) {
        selectedOptions[itemId] = optionIndex;
      }
    }
  }

  if (Array.isArray(raw?.revealedIds)) {
    for (const itemId of raw.revealedIds) {
      if (typeof itemId === 'string' && itemId.trim()) {
        revealedIds[itemId] = true;
      }
    }
  }

  return { selectedOptions, revealedIds };
}

function encodeQuizProgress(
  selectedOptions: Record<string, number>,
  revealedIds: Record<string, boolean>
): { selectedEntries: string[]; revealedList: string[] } {
  const selectedEntries = Object.entries(selectedOptions)
    .filter(([, idx]) => Number.isInteger(idx) && idx >= 0 && idx <= 3)
    .slice(0, 30)
    .map(([itemId, idx]) => truncateUtf8(`${itemId}:${idx}`, 80));

  const revealedList = Object.entries(revealedIds)
    .filter(([, val]) => Boolean(val))
    .slice(0, 30)
    .map(([itemId]) => truncateUtf8(itemId, 80));

  return { selectedEntries, revealedList };
}

export async function readQuizAnswersForDate(
  userId: string,
  dateKey: string,
  focusArea: RecentFocusArea
): Promise<{
  selectedOptions: Record<string, number>;
  revealedIds: Record<string, boolean>;
}> {
  if (!userId || !isValidDateKey(dateKey)) {
    return { selectedOptions: {}, revealedIds: {} };
  }

  const quizId = `${dateKey}__${focusArea}`;
  const [fsRes, mongoRes] = await Promise.allSettled([
    getDoc(doc(db, 'users', userId, 'recentQuizProgress', quizId)),
    syncMongoAction<{ quizProgress?: QuizProgressDoc | null }>('getRecentQuizProgress', {
      dateKey,
      focusArea,
    }),
  ]);

  if (fsRes.status === 'fulfilled' && fsRes.value.exists()) {
    return decodeQuizProgress(fsRes.value.data() as QuizProgressDoc);
  }

  if (mongoRes.status === 'fulfilled' && mongoRes.value.ok && mongoRes.value.data?.quizProgress) {
    return decodeQuizProgress(mongoRes.value.data.quizProgress);
  }

  return { selectedOptions: {}, revealedIds: {} };
}

export async function writeQuizAnswersForDate(
  userId: string,
  dateKey: string,
  focusArea: RecentFocusArea,
  selectedOptions: Record<string, number>,
  revealedIds: Record<string, boolean>
): Promise<void> {
  if (!userId || !isValidDateKey(dateKey)) return;

  const quizId = `${dateKey}__${focusArea}`;
  const { selectedEntries, revealedList } = encodeQuizProgress(selectedOptions, revealedIds);

  const firestorePromise = (async () => {
    try {
      const ref = doc(db, 'users', userId, 'recentQuizProgress', quizId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          selectedEntries,
          revealedIds: revealedList,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          userId,
          quizId,
          dateKey,
          focusArea,
          selectedEntries,
          revealedIds: revealedList,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      if (!isFirestorePermissionDenied(err)) {
        console.error('[RecentQuiz Firestore Sync Error]', err);
      }
    }
  })();

  const mongoPromise = syncMongoAction('saveRecentQuizProgress', {
    dateKey,
    focusArea,
    selectedEntries,
    revealedIds: revealedList,
  });

  await Promise.all([firestorePromise, mongoPromise]);
}

async function persistDigestToStores(
  userId: string,
  input: {
    dateKey: string;
    focusArea: RecentFocusArea;
    title: string;
    summary: string;
    modelUsed: string;
    items: DailyRecentApiResponse['items'];
  },
  options: {
    overwriteSharedAsAdmin?: boolean;
  } = {}
): Promise<{
  userSynced: boolean;
  sharedSynced: boolean;
  mongoSynced: boolean;
  rulesPendingDeploy: boolean;
}> {
  let userSynced = false;
  let sharedSynced = false;
  let rulesPendingDeploy = false;

  try {
    await saveUserDailyDigestToFirestore(userId, {
      dateKey: input.dateKey,
      focusArea: input.focusArea,
      title: input.title,
      summary: input.summary,
      modelUsed: input.modelUsed,
      items: input.items,
    });
    userSynced = true;
  } catch (err) {
    if (isFirestorePermissionDenied(err)) {
      rulesPendingDeploy = true;
    } else {
      throw err;
    }
  }

  // Ensure MongoDB Atlas persists even if Firestore user dailyDigest rules are pending deploy
  const mongoRes = await syncMongoAction('saveDailyDigest', {
    dateKey: input.dateKey,
    focusArea: input.focusArea,
    title: input.title,
    summary: input.summary,
    modelUsed: input.modelUsed,
    items: input.items,
  });

  if (input.focusArea === 'mixed') {
    try {
      await saveDailyDigestToFirestore(userId, {
        dateKey: input.dateKey,
        title: input.title,
        summary: input.summary,
        modelUsed: input.modelUsed,
        items: input.items,
        overwriteAsAdmin: options.overwriteSharedAsAdmin,
      });
      sharedSynced = true;
    } catch (err) {
      if (isFirestorePermissionDenied(err)) {
        rulesPendingDeploy = true;
      } else {
        throw err;
      }
    }
  }

  return {
    userSynced,
    sharedSynced,
    mongoSynced: mongoRes.ok && mongoRes.configured,
    rulesPendingDeploy: !userSynced && rulesPendingDeploy,
  };
}

export async function saveExistingDigestForDate(
  userId: string,
  digest: DailyDigestRecord,
  items: DailyDigestItemRecord[],
  focusArea: RecentFocusArea = 'mixed',
  isAdmin = false
): Promise<DailyDigestPayload> {
  const apiItems: DailyRecentApiResponse['items'] = items.map((item) => ({
    subjectId: item.subjectId,
    topicTag: item.topicTag,
    question: item.question,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.explanation,
    sourceTitle: item.sourceTitle,
    sourceUrl: item.sourceUrl,
  }));

  const syncStatus = await persistDigestToStores(
    userId,
    {
      dateKey: digest.dateKey,
      focusArea,
      title: digest.title,
      summary: digest.summary,
      modelUsed: digest.modelUsed,
      items: apiItems,
    },
    { overwriteSharedAsAdmin: isAdmin }
  );

  const payload: DailyDigestPayload = {
    digest: { ...digest, focusArea },
    items,
    collectedNow: false,
    firestoreSynced: syncStatus.userSynced || syncStatus.sharedSynced,
    mongoSynced: syncStatus.mongoSynced,
    rulesPendingDeploy: syncStatus.rulesPendingDeploy,
    resolvedFocusArea: focusArea,
  };

  writeMemoryDigestCache(digest.dateKey, focusArea, payload);
  return payload;
}

export async function deleteDigestForDate(
  userId: string,
  dateKey: string,
  focusArea: RecentFocusArea = 'mixed',
  isAdmin = false
): Promise<{
  firestoreSynced: boolean;
  mongoSynced: boolean;
  rulesPendingDeploy: boolean;
}> {
  if (!isValidDateKey(dateKey)) {
    throw new Error('Invalid date key for daily digest.');
  }

  clientMemoryCache.delete(cacheKey(dateKey, focusArea));

  let userDeleted = false;
  let sharedDeleted = false;
  let rulesPendingDeploy = false;

  try {
    await deleteUserDailyDigestFromFirestore(userId, dateKey, focusArea);
    userDeleted = true;
  } catch (err) {
    if (isFirestorePermissionDenied(err)) {
      rulesPendingDeploy = true;
    } else {
      throw err;
    }
  }

  const mongoRes = await syncMongoAction('deleteDailyDigest', {
    dateKey,
    focusArea,
  });

  if (focusArea === 'mixed' && isAdmin) {
    try {
      await deleteSharedDailyDigestFromFirestore(dateKey);
      sharedDeleted = true;
    } catch (err) {
      if (isFirestorePermissionDenied(err)) {
        rulesPendingDeploy = true;
      } else {
        throw err;
      }
    }
  }

  return {
    firestoreSynced: userDeleted || sharedDeleted,
    mongoSynced: mongoRes.ok && mongoRes.configured,
    rulesPendingDeploy: !userDeleted && rulesPendingDeploy,
  };
}

export async function ensureDailyDigestForDate(
  userId: string,
  getIdToken: () => Promise<string>,
  options: {
    dateKey?: string;
    forceReload?: boolean;
    isAdmin?: boolean;
    focusArea?: RecentFocusArea;
    generateIfMissing?: boolean;
    provider?: AiProvider;
  } = {}
): Promise<DailyDigestPayload> {
  const todayKey = getDhakaDateKey();
  const dateKey =
    options.dateKey && isValidDateKey(options.dateKey) ? options.dateKey : todayKey;
  const focusArea: RecentFocusArea = options.focusArea ?? 'mixed';
  const forceReload = Boolean(options.forceReload);
  const generateIfMissing = options.generateIfMissing ?? dateKey === todayKey;
  const provider: AiProvider = options.provider ?? getStoredAiProvider();
  const lockKey = `${dateKey}:${focusArea}:${provider}:${forceReload ? 'manual' : 'auto'}:${generateIfMissing ? 'gen' : 'read'}`;

  if (!forceReload) {
    const syncCached = getCachedDailyDigestSync(dateKey, focusArea);
    if (syncCached && syncCached.items.length > 0) {
      return syncCached;
    }
  }

  const existingPromise = inFlightRequests.get(lockKey);
  if (existingPromise) {
    return existingPromise;
  }

  const task = (async (): Promise<DailyDigestPayload> => {
    let canAccessFirestore = true;
    let shouldOverwriteShared = Boolean(forceReload && options.isAdmin);

    if (!forceReload) {
      // 1. Check user's personal date+focus Firestore collection
      try {
        const userSaved = await fetchUserDailyDigest(userId, dateKey, focusArea);
        if (
          userSaved.digest &&
          userSaved.items.length > 0 &&
          hasBengaliDigestContent(userSaved.digest.title, userSaved.items)
        ) {
          const payload: DailyDigestPayload = {
            digest: userSaved.digest,
            items: userSaved.items,
            collectedNow: false,
            firestoreSynced: true,
            resolvedFocusArea: focusArea,
          };
          writeMemoryDigestCache(dateKey, focusArea, payload);
          return payload;
        }
      } catch (err) {
        if (isFirestorePermissionDenied(err)) {
          canAccessFirestore = false;
        } else {
          throw err;
        }
      }

      // 2. Check MongoDB Atlas personal date+focus digest archive
      const mongoSaved = await syncMongoAction<{ digest?: MongoDigestRecordShape | null }>(
        'getDailyDigest',
        { dateKey, focusArea }
      );
      if (
        mongoSaved.ok &&
        mongoSaved.data?.digest &&
        Array.isArray(mongoSaved.data.digest.items) &&
        mongoSaved.data.digest.items.length > 0 &&
        hasBengaliDigestContent(mongoSaved.data.digest.title, mongoSaved.data.digest.items)
      ) {
        const m = mongoSaved.data.digest;
        const payload = toPayload(
          {
            dateKey: m.dateKey,
            focusArea: m.focusArea,
            title: m.title,
            summary: m.summary,
            modelUsed: m.modelUsed,
            items: m.items!.map((it) => ({
              subjectId: it.subjectId,
              topicTag: it.topicTag,
              question: it.question,
              options: it.options,
              correctIndex: it.correctIndex,
              explanation: it.explanation,
              sourceTitle: it.sourceTitle,
              sourceUrl: it.sourceUrl,
            })),
          },
          {
            collectedNow: false,
            firestoreSynced: false,
            mongoSynced: true,
            resolvedFocusArea: focusArea,
          }
        );
        writeMemoryDigestCache(dateKey, focusArea, payload);
        return payload;
      }

      // 3. Check shared canonical dailyDigests/{dateKey} for mixed mode
      if (canAccessFirestore && focusArea === 'mixed') {
        try {
          const sharedSaved = await fetchDailyDigestByDate(dateKey);
          if (sharedSaved.digest && sharedSaved.items.length > 0) {
            if (hasBengaliDigestContent(sharedSaved.digest.title, sharedSaved.items)) {
              const payload: DailyDigestPayload = {
                digest: { ...sharedSaved.digest, focusArea: 'mixed' },
                items: sharedSaved.items,
                collectedNow: false,
                firestoreSynced: true,
                resolvedFocusArea: 'mixed',
              };
              writeMemoryDigestCache(dateKey, focusArea, payload);
              // Best-effort mirror to personal date archive in Firestore + MongoDB
              const mappedItems = sharedSaved.items.map((item) => ({
                subjectId: item.subjectId,
                topicTag: item.topicTag,
                question: item.question,
                options: item.options,
                correctIndex: item.correctIndex,
                explanation: item.explanation,
                sourceTitle: item.sourceTitle,
                sourceUrl: item.sourceUrl,
              }));
              void saveUserDailyDigestToFirestore(userId, {
                dateKey,
                focusArea: 'mixed',
                title: sharedSaved.digest.title,
                summary: sharedSaved.digest.summary,
                modelUsed: sharedSaved.digest.modelUsed,
                items: mappedItems,
              }).catch(() => {});
              void syncMongoAction('saveDailyDigest', {
                dateKey,
                focusArea: 'mixed',
                title: sharedSaved.digest.title,
                summary: sharedSaved.digest.summary,
                modelUsed: sharedSaved.digest.modelUsed,
                items: mappedItems,
              });
              return payload;
            }
            shouldOverwriteShared = Boolean(options.isAdmin);
          }
        } catch (err) {
          if (isFirestorePermissionDenied(err)) {
            canAccessFirestore = false;
          } else {
            throw err;
          }
        }
      }

      // 4. If not found and generation is disabled for past date browsing, return empty cleanly
      if (!generateIfMissing) {
        return {
          digest: null,
          items: [],
          collectedNow: false,
          firestoreSynced: canAccessFirestore,
          rulesPendingDeploy: !canAccessFirestore,
          resolvedFocusArea: focusArea,
        };
      }
    }

    // 5. Generate via API route and save for this specific date + focusArea
    const token = await getIdToken();
    const res = await fetch('/api/groq/daily-recent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        dateKey,
        forceRefresh: forceReload,
        focusArea,
        provider,
      }),
    });

    const data = (await res.json()) as DailyRecentApiResponse;
    if (!res.ok) {
      throw new Error(data.error || `Failed to collect daily digest (HTTP ${res.status}).`);
    }

    const resolvedDateKey = data.dateKey || dateKey;
    let syncResult = {
      userSynced: false,
      sharedSynced: false,
      mongoSynced: false,
      rulesPendingDeploy: !canAccessFirestore,
    };

    if (canAccessFirestore) {
      syncResult = await persistDigestToStores(
        userId,
        {
          dateKey: resolvedDateKey,
          focusArea,
          title: data.title,
          summary: data.summary,
          modelUsed: data.modelUsed,
          items: data.items,
        },
        { overwriteSharedAsAdmin: shouldOverwriteShared }
      );
    } else {
      const mongoOnly = await syncMongoAction('saveDailyDigest', {
        dateKey: resolvedDateKey,
        focusArea,
        title: data.title,
        summary: data.summary,
        modelUsed: data.modelUsed,
        items: data.items,
      });
      syncResult.mongoSynced = mongoOnly.ok && mongoOnly.configured;
    }

    const syncedPayload = toPayload(
      {
        dateKey: resolvedDateKey,
        focusArea,
        title: data.title,
        summary: data.summary,
        modelUsed: data.modelUsed,
        items: data.items,
      },
      {
        collectedNow: true,
        firestoreSynced: syncResult.userSynced || syncResult.sharedSynced,
        mongoSynced: syncResult.mongoSynced,
        rulesPendingDeploy: syncResult.rulesPendingDeploy && !syncResult.mongoSynced,
        resolvedFocusArea: focusArea,
      }
    );

    writeMemoryDigestCache(resolvedDateKey, focusArea, syncedPayload);
    return syncedPayload;
  })().finally(() => {
    inFlightRequests.delete(lockKey);
  });

  inFlightRequests.set(lockKey, task);
  return task;
}

export async function ensureDailyDigestForToday(
  userId: string,
  getIdToken: () => Promise<string>,
  options: {
    forceReload?: boolean;
    isAdmin?: boolean;
    focusArea?: RecentFocusArea;
    provider?: AiProvider;
  } = {}
): Promise<DailyDigestPayload> {
  return ensureDailyDigestForDate(userId, getIdToken, {
    dateKey: getDhakaDateKey(),
    forceReload: options.forceReload,
    isAdmin: options.isAdmin,
    focusArea: options.focusArea,
    generateIfMissing: true,
    provider: options.provider,
  });
}
