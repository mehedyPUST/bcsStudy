export interface BlogProgressEntry {
  isRead?: boolean;
  bookmarked?: boolean;
  lastReadAt?: number;
}

const PREFIX = 'bcs_blog_progress_v1_';
const EVENT_NAME = 'bcs-blog-progress-changed';

function notifyBlogProgressChanged(userId: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { userId } }));
}

export function readBlogProgressMap(
  userId: string
): Record<string, BlogProgressEntry> {
  if (typeof window === 'undefined' || !userId) return {};
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${userId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, BlogProgressEntry>;
  } catch {
    return {};
  }
}

export function subscribeBlogProgress(
  userId: string,
  onChange: (map: Record<string, BlogProgressEntry>) => void
): () => void {
  if (typeof window === 'undefined' || !userId) {
    return () => {};
  }
  const handleCustom = (ev: Event) => {
    const detail = (ev as CustomEvent<{ userId?: string }>).detail;
    if (!detail?.userId || detail.userId === userId) {
      onChange(readBlogProgressMap(userId));
    }
  };
  const handleStorage = (ev: StorageEvent) => {
    if (ev.key === `${PREFIX}${userId}`) {
      onChange(readBlogProgressMap(userId));
    }
  };
  window.addEventListener(EVENT_NAME, handleCustom);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(EVENT_NAME, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}

export function updateBlogProgress(
  userId: string,
  postId: string,
  patch: Partial<BlogProgressEntry>
): Record<string, BlogProgressEntry> {
  const current = readBlogProgressMap(userId);
  const prevEntry = current[postId] ?? {};
  const nextEntry: BlogProgressEntry = {
    ...prevEntry,
    ...patch,
    lastReadAt: patch.isRead ? Date.now() : prevEntry.lastReadAt,
  };
  const nextMap: Record<string, BlogProgressEntry> = {
    ...current,
    [postId]: nextEntry,
  };
  if (typeof window !== 'undefined' && userId) {
    try {
      window.localStorage.setItem(`${PREFIX}${userId}`, JSON.stringify(nextMap));
    } catch {
      // Ignore quota errors
    }
    notifyBlogProgressChanged(userId);
  }
  return nextMap;
}
