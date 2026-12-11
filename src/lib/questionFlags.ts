export interface LocalQuestionFlags {
  isRead?: boolean;
  trashed?: boolean;
  purged?: boolean;
}

const PREFIX = 'bcs_question_flags_v1_';
const EVENT_NAME = 'bcs-question-flags-changed';

function notifyFlagsChanged(userId: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { userId } }));
}

export function subscribeLocalQuestionFlags(
  userId: string,
  onChange: (flags: Record<string, LocalQuestionFlags>) => void
): () => void {
  if (typeof window === 'undefined' || !userId) {
    return () => {};
  }
  const handleCustom = (ev: Event) => {
    const detail = (ev as CustomEvent<{ userId?: string }>).detail;
    if (!detail?.userId || detail.userId === userId) {
      onChange(readLocalQuestionFlags(userId));
    }
  };
  const handleStorage = (ev: StorageEvent) => {
    if (ev.key === `${PREFIX}${userId}`) {
      onChange(readLocalQuestionFlags(userId));
    }
  };
  window.addEventListener(EVENT_NAME, handleCustom);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(EVENT_NAME, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}

export function readLocalQuestionFlags(userId: string): Record<string, LocalQuestionFlags> {
  if (typeof window === 'undefined' || !userId) return {};
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${userId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, LocalQuestionFlags>;
  } catch {
    return {};
  }
}

export function writeLocalQuestionFlag(
  userId: string,
  questionId: string,
  patch: LocalQuestionFlags
): Record<string, LocalQuestionFlags> {
  const current = readLocalQuestionFlags(userId);
  const nextEntry: LocalQuestionFlags = {
    ...(current[questionId] ?? {}),
    ...patch,
  };
  const nextMap: Record<string, LocalQuestionFlags> = {
    ...current,
    [questionId]: nextEntry,
  };
  if (typeof window !== 'undefined' && userId) {
    try {
      window.localStorage.setItem(`${PREFIX}${userId}`, JSON.stringify(nextMap));
    } catch {
      // Ignore quota errors
    }
    notifyFlagsChanged(userId);
  }
  return nextMap;
}

export function removeLocalQuestionFlag(
  userId: string,
  questionId: string
): Record<string, LocalQuestionFlags> {
  const current = readLocalQuestionFlags(userId);
  if (!(questionId in current)) return current;
  const nextMap = { ...current };
  delete nextMap[questionId];
  if (typeof window !== 'undefined' && userId) {
    try {
      window.localStorage.setItem(`${PREFIX}${userId}`, JSON.stringify(nextMap));
    } catch {
      // Ignore quota errors
    }
    notifyFlagsChanged(userId);
  }
  return nextMap;
}
