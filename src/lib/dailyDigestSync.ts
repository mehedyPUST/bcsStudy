import {
  fetchDailyDigestByDate,
  fetchUserDailyDigest,
  saveDailyDigestToFirestore,
  saveUserDailyDigestToFirestore,
  type DailyDigestItemRecord,
  type DailyDigestRecord,
} from '@/src/lib/bcsStore';
import { getDhakaDateKey, isValidDateKey } from '@/src/lib/validation';
import type { RecentFocusArea, SubjectId } from '@/src/types/bcs';

export type { RecentFocusArea };

export interface DailyDigestPayload {
  digest: DailyDigestRecord | null;
  items: DailyDigestItemRecord[];
  collectedNow: boolean;
  firestoreSynced: boolean;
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

interface LocalStoredDigest {
  dateKey: string;
  focusArea?: RecentFocusArea;
  title: string;
  summary: string;
  modelUsed: string;
  firestoreSynced: boolean;
  rulesPendingDeploy?: boolean;
  items: DailyRecentApiResponse['items'];
}

interface StoredQuizAnswers {
  selectedOptions: Record<string, number>;
  revealedIds: Record<string, boolean>;
  updatedAt: number;
}

const STORAGE_PREFIX = 'bcs_recent_digest_bn_v2_';
const QUIZ_STORAGE_PREFIX = 'bcs_recent_quiz_v1_';
const MAX_LOCAL_DIGESTS = 180;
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
    rulesPendingDeploy: options.rulesPendingDeploy,
    resolvedFocusArea: focus,
  };
}

function cacheKey(dateKey: string, focusArea: RecentFocusArea): string {
  return `${dateKey}:${focusArea}`;
}

function readLocalDigestCache(
  dateKey: string,
  focusArea: RecentFocusArea = 'mixed'
): DailyDigestPayload | null {
  if (typeof window === 'undefined' || !isValidDateKey(dateKey)) return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${dateKey}_${focusArea}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalStoredDigest;
    if (
      !parsed ||
      parsed.dateKey !== dateKey ||
      !Array.isArray(parsed.items) ||
      parsed.items.length === 0 ||
      !hasBengaliDigestContent(parsed.title, parsed.items)
    ) {
      return null;
    }
    return toPayload(
      { ...parsed, focusArea: parsed.focusArea ?? focusArea },
      {
        collectedNow: false,
        firestoreSynced: Boolean(parsed.firestoreSynced),
        rulesPendingDeploy: parsed.rulesPendingDeploy,
        resolvedFocusArea: parsed.focusArea ?? focusArea,
      }
    );
  } catch {
    return null;
  }
}

function writeLocalDigestCache(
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
  if (typeof window === 'undefined' || !isValidDateKey(dateKey) || !normalizedPayload.digest) {
    return;
  }
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
    }
    if (keys.length >= MAX_LOCAL_DIGESTS) {
      keys
        .sort()
        .slice(0, keys.length - MAX_LOCAL_DIGESTS + 1)
        .forEach((oldKey) => window.localStorage.removeItem(oldKey));
    }

    const toStore: LocalStoredDigest = {
      dateKey,
      focusArea,
      title: normalizedPayload.digest.title,
      summary: normalizedPayload.digest.summary,
      modelUsed: normalizedPayload.digest.modelUsed,
      firestoreSynced: normalizedPayload.firestoreSynced,
      rulesPendingDeploy: normalizedPayload.rulesPendingDeploy,
      items: normalizedPayload.items.map((item) => ({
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
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${dateKey}_${focusArea}`,
      JSON.stringify(toStore)
    );
  } catch {
    // Ignore storage quota errors
  }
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
  const local = readLocalDigestCache(dateKey, focusArea);
  if (local) {
    clientMemoryCache.set(key, local);
  }
  return local;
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

export function listSavedLocalDigestSummaries(): DailyDigestRecord[] {
  if (typeof window === 'undefined') return [];
  const byDate = new Map<string, DailyDigestRecord>();

  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue;
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as LocalStoredDigest;
        if (
          !parsed ||
          !isValidDateKey(parsed.dateKey) ||
          !Array.isArray(parsed.items) ||
          parsed.items.length === 0 ||
          !hasBengaliDigestContent(parsed.title, parsed.items)
        ) {
          continue;
        }
        const existing = byDate.get(parsed.dateKey);
        if (!existing || parsed.focusArea === 'mixed') {
          byDate.set(parsed.dateKey, {
            id: `${parsed.dateKey}__${parsed.focusArea ?? 'mixed'}`,
            dateKey: parsed.dateKey,
            focusArea: parsed.focusArea ?? 'mixed',
            title: parsed.title,
            summary: parsed.summary,
            itemCount: parsed.items.length,
            collectedByUid: 'local',
            modelUsed: parsed.modelUsed,
            createdAt: null,
            updatedAt: null,
          });
        }
      } catch {
        // Ignore malformed cache item
      }
    }
  } catch {
    // Ignore storage read error
  }

  return Array.from(byDate.values()).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
}

function quizStorageKey(
  userId: string,
  dateKey: string,
  focusArea: RecentFocusArea
): string {
  return `${QUIZ_STORAGE_PREFIX}${userId}_${dateKey}_${focusArea}`;
}

export function readQuizAnswersForDate(
  userId: string,
  dateKey: string,
  focusArea: RecentFocusArea
): {
  selectedOptions: Record<string, number>;
  revealedIds: Record<string, boolean>;
} {
  if (typeof window === 'undefined' || !userId || !isValidDateKey(dateKey)) {
    return { selectedOptions: {}, revealedIds: {} };
  }
  try {
    const raw = window.localStorage.getItem(quizStorageKey(userId, dateKey, focusArea));
    if (!raw) return { selectedOptions: {}, revealedIds: {} };
    const parsed = JSON.parse(raw) as Partial<StoredQuizAnswers>;
    return {
      selectedOptions:
        parsed.selectedOptions && typeof parsed.selectedOptions === 'object'
          ? parsed.selectedOptions
          : {},
      revealedIds:
        parsed.revealedIds && typeof parsed.revealedIds === 'object' ? parsed.revealedIds : {},
    };
  } catch {
    return { selectedOptions: {}, revealedIds: {} };
  }
}

export function writeQuizAnswersForDate(
  userId: string,
  dateKey: string,
  focusArea: RecentFocusArea,
  selectedOptions: Record<string, number>,
  revealedIds: Record<string, boolean>
): void {
  if (typeof window === 'undefined' || !userId || !isValidDateKey(dateKey)) return;
  try {
    const key = quizStorageKey(userId, dateKey, focusArea);
    if (Object.keys(selectedOptions).length === 0 && Object.keys(revealedIds).length === 0) {
      window.localStorage.removeItem(key);
      return;
    }
    const payload: StoredQuizAnswers = {
      selectedOptions,
      revealedIds,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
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
    rulesPendingDeploy: syncStatus.rulesPendingDeploy,
    resolvedFocusArea: focusArea,
  };

  writeLocalDigestCache(digest.dateKey, focusArea, payload);
  return payload;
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
  } = {}
): Promise<DailyDigestPayload> {
  const todayKey = getDhakaDateKey();
  const dateKey =
    options.dateKey && isValidDateKey(options.dateKey) ? options.dateKey : todayKey;
  const focusArea: RecentFocusArea = options.focusArea ?? 'mixed';
  const forceReload = Boolean(options.forceReload);
  const generateIfMissing = options.generateIfMissing ?? dateKey === todayKey;
  const lockKey = `${dateKey}:${focusArea}:${forceReload ? 'manual' : 'auto'}:${generateIfMissing ? 'gen' : 'read'}`;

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
          writeLocalDigestCache(dateKey, focusArea, payload);
          return payload;
        }
      } catch (err) {
        if (isFirestorePermissionDenied(err)) {
          canAccessFirestore = false;
        } else {
          throw err;
        }
      }

      // 2. Check shared canonical dailyDigests/{dateKey} for mixed mode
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
              writeLocalDigestCache(dateKey, focusArea, payload);
              // Best-effort mirror to personal date archive
              void saveUserDailyDigestToFirestore(userId, {
                dateKey,
                focusArea: 'mixed',
                title: sharedSaved.digest.title,
                summary: sharedSaved.digest.summary,
                modelUsed: sharedSaved.digest.modelUsed,
                items: sharedSaved.items.map((item) => ({
                  subjectId: item.subjectId,
                  topicTag: item.topicTag,
                  question: item.question,
                  options: item.options,
                  correctIndex: item.correctIndex,
                  explanation: item.explanation,
                  sourceTitle: item.sourceTitle,
                  sourceUrl: item.sourceUrl,
                })),
              }).catch(() => {});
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

      // 3. If not found and generation is disabled for past date browsing, return empty cleanly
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

    // 4. Generate via API route and save for this specific date + focusArea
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
        rulesPendingDeploy: syncResult.rulesPendingDeploy,
        resolvedFocusArea: focusArea,
      }
    );

    writeLocalDigestCache(resolvedDateKey, focusArea, syncedPayload);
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
  } = {}
): Promise<DailyDigestPayload> {
  return ensureDailyDigestForDate(userId, getIdToken, {
    dateKey: getDhakaDateKey(),
    forceReload: options.forceReload,
    isAdmin: options.isAdmin,
    focusArea: options.focusArea,
    generateIfMissing: true,
  });
}
