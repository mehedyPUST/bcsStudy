import type { BankQuestionRecord, StudyNoteRecord } from '@/src/types/bcs';

export interface LocalWorkspaceFallbackState {
  bankOverrides: Record<string, BankQuestionRecord>;
  studyNotes: StudyNoteRecord[];
  deletedNoteIds: string[];
}

const PREFIX = 'bcs_workspace_fallback_v1_';
const EVENT_NAME = 'bcs-workspace-fallback-changed';

const EMPTY_STATE: LocalWorkspaceFallbackState = {
  bankOverrides: {},
  studyNotes: [],
  deletedNoteIds: [],
};

function notifyChanged(userId: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { userId } }));
}

export function readLocalWorkspaceFallback(userId: string): LocalWorkspaceFallbackState {
  if (typeof window === 'undefined' || !userId) return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${userId}`);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<LocalWorkspaceFallbackState> | null;
    if (!parsed || typeof parsed !== 'object') return EMPTY_STATE;
    return {
      bankOverrides:
        parsed.bankOverrides && typeof parsed.bankOverrides === 'object'
          ? parsed.bankOverrides
          : {},
      studyNotes: Array.isArray(parsed.studyNotes) ? parsed.studyNotes : [],
      deletedNoteIds: Array.isArray(parsed.deletedNoteIds) ? parsed.deletedNoteIds : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

function writeLocalWorkspaceFallback(
  userId: string,
  nextState: LocalWorkspaceFallbackState
): LocalWorkspaceFallbackState {
  if (typeof window !== 'undefined' && userId) {
    try {
      window.localStorage.setItem(`${PREFIX}${userId}`, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota errors
    }
    notifyChanged(userId);
  }
  return nextState;
}

export function subscribeLocalWorkspaceFallback(
  userId: string,
  onChange: (state: LocalWorkspaceFallbackState) => void
): () => void {
  if (typeof window === 'undefined' || !userId) {
    return () => {};
  }
  const handleCustom = (ev: Event) => {
    const detail = (ev as CustomEvent<{ userId?: string }>).detail;
    if (!detail?.userId || detail.userId === userId) {
      onChange(readLocalWorkspaceFallback(userId));
    }
  };
  const handleStorage = (ev: StorageEvent) => {
    if (ev.key === `${PREFIX}${userId}`) {
      onChange(readLocalWorkspaceFallback(userId));
    }
  };
  window.addEventListener(EVENT_NAME, handleCustom);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(EVENT_NAME, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}

export function writeLocalBankOverride(
  userId: string,
  record: BankQuestionRecord
): void {
  const current = readLocalWorkspaceFallback(userId);
  writeLocalWorkspaceFallback(userId, {
    ...current,
    bankOverrides: {
      ...current.bankOverrides,
      [record.id]: record,
    },
  });
}

export function removeLocalBankOverride(userId: string, questionId: string): void {
  const current = readLocalWorkspaceFallback(userId);
  if (!(questionId in current.bankOverrides)) return;
  const nextOverrides = { ...current.bankOverrides };
  delete nextOverrides[questionId];
  writeLocalWorkspaceFallback(userId, {
    ...current,
    bankOverrides: nextOverrides,
  });
}

export function upsertLocalStudyNote(
  userId: string,
  note: StudyNoteRecord
): void {
  const current = readLocalWorkspaceFallback(userId);
  const filtered = current.studyNotes.filter((item) => item.id !== note.id);
  const nextDeleted = current.deletedNoteIds.filter((id) => id !== note.id);
  writeLocalWorkspaceFallback(userId, {
    ...current,
    studyNotes: [note, ...filtered],
    deletedNoteIds: nextDeleted,
  });
}

export function removeLocalStudyNoteEntry(userId: string, noteId: string): void {
  const current = readLocalWorkspaceFallback(userId);
  const nextNotes = current.studyNotes.filter((item) => item.id !== noteId);
  if (nextNotes.length === current.studyNotes.length) return;
  writeLocalWorkspaceFallback(userId, {
    ...current,
    studyNotes: nextNotes,
  });
}

export function patchLocalStudyNotePin(
  userId: string,
  noteId: string,
  pinned: boolean,
  fallbackBase?: StudyNoteRecord
): void {
  const current = readLocalWorkspaceFallback(userId);
  const existing = current.studyNotes.find((n) => n.id === noteId) ?? fallbackBase;
  if (!existing) return;
  upsertLocalStudyNote(userId, {
    ...existing,
    pinned,
  });
}

export function markLocalStudyNoteDeleted(userId: string, noteId: string): void {
  const current = readLocalWorkspaceFallback(userId);
  const nextNotes = current.studyNotes.filter((item) => item.id !== noteId);
  const nextDeleted = current.deletedNoteIds.includes(noteId)
    ? current.deletedNoteIds
    : [...current.deletedNoteIds, noteId];
  writeLocalWorkspaceFallback(userId, {
    ...current,
    studyNotes: nextNotes,
    deletedNoteIds: nextDeleted,
  });
}
