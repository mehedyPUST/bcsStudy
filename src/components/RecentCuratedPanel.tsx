'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Eye,
  EyeOff,
  FilePlus2,
  Globe,
  Loader2,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { ShonarBanglaText } from '@/src/components/ShonarBanglaText';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import { useAuth } from '@/src/contexts/AuthContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import { saveStudyNote } from '@/src/lib/bcsStore';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';
import {
  RECENT_2026_TOTAL_COUNT,
  RECENT_CURATED_COLLECTIONS,
  fetchRecentAffairs2026,
  getCuratedCollectionShortLabel,
  type RecentCuratedCollectionId,
  type RecentCuratedQuestion,
} from '@/src/lib/recentAffairsArchive';
import { scheduleScrollToElementStart } from '@/src/lib/scrollNavigation';
import type { SubjectId } from '@/src/types/bcs';

interface RecentCuratedPanelProps {
  initialSubject?: SubjectId | 'all';
  onAddManualQuestion: () => void;
  onConvertToBankMcq: (item: RecentCuratedQuestion) => void;
  onStatusNotice: (message: string) => void;
  onErrorNotice: (message: string) => void;
}

const PAGE_SIZE = 40;
type CollectionFilter = 'all' | RecentCuratedCollectionId;
type ReadStatusFilter = 'all' | 'unread' | 'read';

function toBengaliDigits(value: number): string {
  return String(value).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)] ?? d);
}

export function RecentCuratedPanel({
  initialSubject = 'all',
  onAddManualQuestion,
  onConvertToBankMcq,
  onStatusNotice,
  onErrorNotice,
}: RecentCuratedPanelProps) {
  const { user } = useAuth();
  const { focusMode } = useTheme();
  const panelTopRef = useRef<HTMLDivElement | null>(null);
  const firstItemRef = useRef<HTMLElement | null>(null);
  const pendingPageScrollRef = useRef(false);

  const [items, setItems] = useState<RecentCuratedQuestion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [readFilter, setReadFilter] = useState<ReadStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState<number>(1);

  // Study mode: show answers by default for fast GK reading, or hide all for active recall
  const [showAnswers, setShowAnswers] = useState<boolean>(true);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);

  const readStorageKey = useMemo(
    () => `bcs_recent_2026_read_${user?.uid ?? 'guest'}`,
    [user?.uid]
  );

  useEffect(() => {
    setSubjectFilter(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(readStorageKey);
      if (!raw) {
        setReadIds({});
        return;
      }
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object') {
        const clean: Record<string, boolean> = {};
        for (const [key, val] of Object.entries(parsed)) {
          if (val === true) clean[key] = true;
        }
        setReadIds(clean);
      }
    } catch {
      setReadIds({});
    }
  }, [readStorageKey]);

  const loadArchive = useCallback(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    void fetchRecentAffairs2026()
      .then((payload) => {
        if (!active) return;
        setItems(payload.items);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : 'সাম্প্রতিক সংকলন ২০২৬ লোড করা যায়নি।'
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return loadArchive();
  }, [loadArchive]);

  const collectionScopedItems = useMemo(() => {
    if (collectionFilter === 'all') return items;
    return items.filter((item) => item.collectionId === collectionFilter);
  }, [items, collectionFilter]);

  const availableMonths = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of collectionScopedItems) {
      if (!map.has(item.monthId)) {
        map.set(item.monthId, item.monthLabelBn);
      }
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [collectionScopedItems]);

  const availableSubjects = useMemo(() => {
    const counts = new Map<SubjectId, number>();
    for (const item of collectionScopedItems) {
      if (monthFilter !== 'all' && item.monthId !== monthFilter) continue;
      counts.set(item.subjectId, (counts.get(item.subjectId) ?? 0) + 1);
    }
    return BCS_SUBJECTS.filter((subj) => (counts.get(subj.id) ?? 0) > 0).map((subj) => ({
      id: subj.id,
      nameBn: subj.nameBn,
      count: counts.get(subj.id) ?? 0,
    }));
  }, [collectionScopedItems, monthFilter]);

  const filteredItems = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return collectionScopedItems.filter((item) => {
      if (monthFilter !== 'all' && item.monthId !== monthFilter) return false;
      if (subjectFilter !== 'all' && item.subjectId !== subjectFilter) return false;
      const isRead = Boolean(readIds[item.id]);
      if (readFilter === 'read' && !isRead) return false;
      if (readFilter === 'unread' && isRead) return false;
      if (needle) {
        const subjectBn = SUBJECT_MAP[item.subjectId]?.nameBn ?? '';
        const hay = `${item.question} ${item.answer} ${item.monthLabelBn} ${subjectBn}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [collectionScopedItems, monthFilter, subjectFilter, readFilter, readIds, searchQuery]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setPage(1);
  }, [collectionFilter, monthFilter, subjectFilter, readFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visibleItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, safePage]);

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === safePage) return;
    pendingPageScrollRef.current = true;
    setPage(clamped);
  };

  useEffect(() => {
    if (!pendingPageScrollRef.current) return;
    pendingPageScrollRef.current = false;
    return scheduleScrollToElementStart(() => firstItemRef.current ?? panelTopRef.current);
  }, [safePage]);

  const readCount = useMemo(
    () => items.reduce((acc, item) => acc + (readIds[item.id] ? 1 : 0), 0),
    [items, readIds]
  );

  const toggleRead = (id: string) => {
    setReadIds((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
      } else {
        next[id] = true;
      }
      try {
        window.localStorage.setItem(readStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  };

  const handleSaveToNotes = async (item: RecentCuratedQuestion) => {
    if (!user || savingNoteId === item.id) return;
    setSavingNoteId(item.id);
    try {
      await saveStudyNote(user.uid, {
        subjectId: item.subjectId,
        title: `[সাম্প্রতিক ২০২৬ · ${item.monthLabelBn}] ${item.question.slice(0, 72)}`,
        content: [
          `প্রশ্ন: ${item.question}`,
          `উত্তর: ${item.answer}`,
          `সংকলন: ${getCuratedCollectionShortLabel(item.collectionId)} (${item.monthLabelBn})`,
        ].join('\n\n'),
        pinned: true,
      });
      setSavedNoteIds((prev) => ({ ...prev, [item.id]: true }));
      onStatusNotice('প্রশ্নোত্তরটি Revision Notes-এ সংরক্ষিত হয়েছে।');
    } catch (err) {
      onErrorNotice(
        err instanceof Error ? err.message : 'Revision Notes-এ সংরক্ষণ করা যায়নি।'
      );
    } finally {
      setSavingNoteId(null);
    }
  };

  return (
    <div ref={panelTopRef} className="space-y-5">
      {!focusMode && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Recent Affairs · ২০২৬ সাম্প্রতিক ও মৌলিক সংকলন</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)]">
                সাম্প্রতিক সংকলন ২০২৬ ({toBengaliDigits(items.length || RECENT_2026_TOTAL_COUNT)})
              </h2>
            </div>

            <div className="bcs-slide-bar sm:flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={onAddManualQuestion}
                className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-[var(--accent-on-primary)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Question</span>
              </button>

              <button
                type="button"
                aria-pressed={!showAnswers}
                onClick={() => {
                  setShowAnswers((prev) => !prev);
                  setRevealedIds({});
                }}
                className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-xs font-semibold text-[var(--ink-primary)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {showAnswers ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-[var(--ink-secondary)]" aria-hidden="true" />
                    <span>উত্তর লুকান (অনুশীলন)</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>সব উত্তর দেখুন</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Collection Switcher */}
          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="bcs-slide-bar gap-1.5"
                role="group"
                aria-label="Filter by 2026 collection"
              >
                <button
                  type="button"
                  aria-pressed={collectionFilter === 'all'}
                  onClick={() => {
                    setCollectionFilter('all');
                    setMonthFilter('all');
                  }}
                  className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                    collectionFilter === 'all'
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                      : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  সব সংকলন ({toBengaliDigits(items.length || RECENT_2026_TOTAL_COUNT)})
                </button>
                {RECENT_CURATED_COLLECTIONS.map((col) => {
                  const active = collectionFilter === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setCollectionFilter(col.id);
                        setMonthFilter('all');
                      }}
                      className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                          : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {col.shortLabelBn} ({toBengaliDigits(col.count)})
                    </button>
                  );
                })}
              </div>

              {items.length > 0 && (
                <div className="text-xs font-mono-tabular text-[var(--ink-secondary)] shrink-0">
                  পড়া হয়েছে:{' '}
                  <strong className="text-[var(--accent-ink)]">
                    {toBengaliDigits(readCount)} / {toBengaliDigits(items.length)}
                  </strong>
                </div>
              )}
            </div>

            {/* Search, Month & Read Status */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="প্রশ্ন, উত্তর বা বিষয় খুঁজুন…"
                  aria-label="Search 2026 recent affairs questions"
                  className="w-full h-9 pl-9 pr-3 text-xs sm:text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                />
              </div>

              {availableMonths.length > 1 && (
                <select
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  aria-label="Filter by month or period"
                  className="w-full sm:w-auto h-9 px-3 text-xs sm:text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                >
                  <option value="all">সব মাস / সময়কাল</option>
                  {availableMonths.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={readFilter}
                onChange={(e) => setReadFilter(e.target.value as ReadStatusFilter)}
                aria-label="Filter by read status"
                className="w-full sm:w-auto h-9 px-3 text-xs sm:text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
              >
                <option value="all">সব প্রশ্ন</option>
                <option value="unread">পড়া বাকি</option>
                <option value="read">পড়া হয়েছে</option>
              </select>
            </div>

            {/* Subject Filter Chips */}
            {availableSubjects.length > 1 && (
              <div
                className="bcs-slide-bar gap-1.5"
                role="group"
                aria-label="Filter by subject"
              >
                <button
                  type="button"
                  aria-pressed={subjectFilter === 'all'}
                  onClick={() => setSubjectFilter('all')}
                  className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                    subjectFilter === 'all'
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                      : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  সব বিষয়
                </button>
                {availableSubjects.map((sub) => {
                  const active = subjectFilter === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSubjectFilter(sub.id)}
                      className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                          : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {sub.nameBn} ({toBengaliDigits(sub.count)})
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {loading ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-10 text-center space-y-3">
          <Loader2 className="w-7 h-7 animate-spin text-[var(--accent-ink)] mx-auto" aria-hidden="true" />
          <div className="text-sm font-semibold text-[var(--ink-primary)]">
            সাম্প্রতিক সংকলন ২০২৬ লোড হচ্ছে…
          </div>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 text-xs text-rose-900 dark:text-rose-100 flex flex-wrap items-center justify-between gap-3"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => loadArchive()}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-rose-300 font-semibold cursor-pointer"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-10 text-center space-y-3">
          <Sparkles className="w-7 h-7 mx-auto text-[var(--ink-muted)]" aria-hidden="true" />
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            এই ফিল্টারে কোনো প্রশ্ন পাওয়া যায়নি
          </p>
          <button
            type="button"
            onClick={() => {
              setCollectionFilter('all');
              setMonthFilter('all');
              setSubjectFilter('all');
              setReadFilter('all');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer"
          >
            ফিল্টার রিসেট করুন
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Summary & Top Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--ink-muted)]">
            <span>
              মোট <strong className="text-[var(--ink-primary)]">{toBengaliDigits(filteredItems.length)}</strong>টি প্রশ্ন
              {totalPages > 1
                ? ` · পৃষ্ঠা ${toBengaliDigits(safePage)} / ${toBengaliDigits(totalPages)}`
                : ''}
            </span>
            {totalPages > 1 && (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => goToPage(safePage - 1)}
                  className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>পূর্ববর্তী</span>
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => goToPage(safePage + 1)}
                  className="min-h-[40px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <span>পরবর্তী</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {visibleItems.map((item, idx) => {
              const isRead = Boolean(readIds[item.id]);
              const isRevealed =
                revealedIds[item.id] !== undefined ? revealedIds[item.id] : showAnswers;
              const subjectBn = SUBJECT_MAP[item.subjectId]?.nameBn ?? item.subjectId;
              const collectionLabel = getCuratedCollectionShortLabel(item.collectionId);

              return (
                <article
                  key={item.id}
                  ref={idx === 0 ? firstItemRef : undefined}
                  className={`${
                    idx % 2 === 0
                      ? 'bg-[var(--bg-surface)]'
                      : 'bg-[var(--bg-surface-soft)]/70'
                  } border border-[var(--border-hairline)] rounded-xl p-4 sm:p-5 flex flex-col gap-3 ${
                    idx === 0 ? 'scroll-mt-3 sm:scroll-mt-4' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-[var(--ink-muted)] flex flex-wrap items-center gap-y-1">
                      <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                        #{String(item.serial).padStart(2, '0')}
                      </span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="font-medium text-amber-700 dark:text-amber-400">
                        {collectionLabel}
                      </span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="text-[var(--ink-secondary)]">{item.monthLabelBn}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="font-medium text-[var(--accent-ink)]">{subjectBn}</span>
                    </div>

                    <div className="bcs-slide-bar sm:flex-wrap gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-pressed={isRead}
                        onClick={() => toggleRead(item.id)}
                        className={`min-h-[34px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          isRead ? MCQ_ACTION_THEME.activeEmerald : MCQ_ACTION_THEME.neutral
                        }`}
                      >
                        {isRead ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{isRead ? 'পড়া হয়েছে' : 'পড়া চিহ্নিত'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={savingNoteId === item.id}
                        onClick={() => void handleSaveToNotes(item)}
                        className={`min-h-[34px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                          savedNoteIds[item.id]
                            ? MCQ_ACTION_THEME.activeEmerald
                            : MCQ_ACTION_THEME.emeraldHover
                        }`}
                      >
                        <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{savedNoteIds[item.id] ? 'নোট হয়েছে' : 'নোট'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onConvertToBankMcq(item)}
                        title="৪টি অপশন দিয়ে ব্যক্তিগত ভান্ডারে MCQ হিসেবে সেভ করুন"
                        className={`min-h-[34px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.emeraldHover}`}
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>ভান্ডারে নিন</span>
                      </button>
                    </div>
                  </div>

                  <h3 className="text-[16.5px] sm:text-[18px] font-semibold text-[var(--ink-primary)] leading-[1.65]">
                    <ShonarBanglaText text={item.question} />
                  </h3>

                  {isRevealed ? (
                    <div className="px-4 py-2.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[14.5px] sm:text-[15.5px] text-[var(--ink-primary)] leading-[1.65] flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[var(--accent-ink)] mr-1.5">
                          {item.answerLetter ? `সঠিক উত্তর (${item.answerLetter}):` : 'উত্তর:'}
                        </span>
                        <span className="font-medium">
                          <ShonarBanglaText text={item.answer} />
                        </span>
                      </div>
                      {!showAnswers && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedIds((prev) => ({ ...prev, [item.id]: false }))
                          }
                          className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                        >
                          লুকান
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] text-xs font-semibold text-[var(--ink-primary)] transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                      <span>উত্তর দেখুন</span>
                    </button>
                  )}
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="px-4 py-3.5 bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                পৃষ্ঠা {toBengaliDigits(safePage)} / {toBengaliDigits(totalPages)} · মোট{' '}
                {toBengaliDigits(filteredItems.length)}টি
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => goToPage(safePage - 1)}
                  className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-primary)] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>পূর্ববর্তী</span>
                </button>

                {totalPages > 2 ? (
                  <select
                    value={safePage}
                    onChange={(e) => goToPage(Number(e.target.value))}
                    aria-label="পৃষ্ঠা নির্বাচন"
                    className="min-h-[40px] sm:min-h-[34px] px-2.5 py-1 text-xs font-mono-tabular bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] text-[var(--ink-primary)] rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 cursor-pointer"
                  >
                    {Array.from({ length: totalPages }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        পৃষ্ঠা {toBengaliDigits(i + 1)} / {toBengaliDigits(totalPages)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs font-mono-tabular text-[var(--ink-secondary)] px-1">
                    {toBengaliDigits(safePage)} / {toBengaliDigits(totalPages)}
                  </span>
                )}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => goToPage(safePage + 1)}
                  className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-primary)] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <span>পরবর্তী</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
