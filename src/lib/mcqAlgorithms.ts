import { SUBJECT_MAP } from '@/src/data/bcsData';
import type { SubjectId } from '@/src/types/bcs';

export interface SearchableQuestionLike {
  subjectId?: SubjectId;
  question: string;
  options: readonly string[];
  explanation?: string;
  updatedNote?: string;
  bcsBatch?: string;
  source?: string;
  subtopicLabel?: string;
  articleRef?: string;
}

const searchTextCache = new WeakMap<object, string>();

/**
 * Lazily builds and caches a lowercase search haystack per question object reference.
 * Eliminates hundreds of thousands of transient `.toLowerCase()` allocations on each keystroke.
 */
export function getQuestionSearchText(q: SearchableQuestionLike): string {
  const cached = searchTextCache.get(q);
  if (cached !== undefined) return cached;

  const subject = q.subjectId ? SUBJECT_MAP[q.subjectId] : undefined;
  const parts: string[] = [q.question];

  for (let i = 0; i < q.options.length; i++) {
    const opt = q.options[i];
    if (opt) parts.push(opt);
  }
  if (q.explanation) parts.push(q.explanation);
  if (q.bcsBatch) parts.push(q.bcsBatch);
  if (q.updatedNote) parts.push(q.updatedNote);
  if (q.source) parts.push(q.source);
  if (q.subtopicLabel) parts.push(q.subtopicLabel);
  if (q.articleRef) parts.push(q.articleRef);
  if (subject) {
    parts.push(subject.nameBn, subject.nameEn);
  }

  const hay = parts.join(' ').toLowerCase();
  searchTextCache.set(q, hay);
  return hay;
}

/**
 * Sparse partial Fisher-Yates sampler:
 * - Time: O(k) when k <= n / 3 (zero O(n) array cloning via sparse swap map!)
 * - Falls back to bounded partial Fisher-Yates on a shallow copy when k is a large fraction of n.
 */
export function sampleArraySparse<T>(items: readonly T[], count: number): T[] {
  const n = items.length;
  const k = Math.min(Math.max(0, Math.floor(count)), n);
  if (k === 0 || n === 0) return [];

  if (k <= (n >>> 2)) {
    const swapped = new Map<number, number>();
    const out = new Array<T>(k);
    for (let i = 0; i < k; i++) {
      const r = i + Math.floor(Math.random() * (n - i));
      const valI = swapped.get(i) ?? i;
      const valR = swapped.get(r) ?? r;
      if (r !== i) {
        swapped.set(r, valI);
      }
      out[i] = items[valR];
    }
    return out;
  }

  const arr = items.slice();
  for (let i = 0; i < k; i++) {
    const r = i + Math.floor(Math.random() * (n - i));
    if (r !== i) {
      const tmp = arr[i];
      arr[i] = arr[r];
      arr[r] = tmp;
    }
  }
  arr.length = k;
  return arr;
}

/**
 * Schwartzian transform sort (descending numeric key):
 * Evaluates `keyFn` exactly N times instead of O(N log N) times.
 */
export function sortByKeyDesc<T>(items: readonly T[], keyFn: (item: T) => number): T[] {
  if (items.length <= 1) return items.slice();
  const decorated = new Array<{ item: T; key: number }>(items.length);
  for (let i = 0; i < items.length; i++) {
    decorated[i] = { item: items[i], key: keyFn(items[i]) };
  }
  decorated.sort((a, b) => b.key - a.key);
  const out = new Array<T>(items.length);
  for (let i = 0; i < decorated.length; i++) {
    out[i] = decorated[i].item;
  }
  return out;
}

/**
 * Schwartzian transform sort using two descending/ascending numeric rank keys:
 * Evaluates `keyFn` exactly N times before sorting.
 */
export function sortByDualKey<T>(
  items: readonly T[],
  keyFn: (item: T) => [primaryDesc: number, secondaryAsc: number]
): T[] {
  if (items.length <= 1) return items.slice();
  const decorated = new Array<{ item: T; p: number; s: number }>(items.length);
  for (let i = 0; i < items.length; i++) {
    const [p, s] = keyFn(items[i]);
    decorated[i] = { item: items[i], p, s };
  }
  decorated.sort((a, b) => (b.p !== a.p ? b.p - a.p : a.s - b.s));
  const out = new Array<T>(items.length);
  for (let i = 0; i < decorated.length; i++) {
    out[i] = decorated[i].item;
  }
  return out;
}
