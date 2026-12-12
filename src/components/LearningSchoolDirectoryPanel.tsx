'use client';

import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileSpreadsheet,
  Filter,
  Layers,
  Play,
  RefreshCw,
  Search,
  Timer,
  X,
} from 'lucide-react';
import {
  LEARNING_SCHOOL_CHAPTERS,
  LEARNING_SCHOOL_META,
  LEARNING_SCHOOL_SUBJECTS,
  type LearningSchoolChapterEntry,
  type LearningSchoolPaper,
  type LearningSchoolSubjectEntry,
  type LearningSchoolTrack,
} from '@/src/data/learningSchoolCatalog';
import { fetchJsonData } from '@/src/lib/dataSource';
import { scheduleScrollToElementStart } from '@/src/lib/scrollNavigation';
import type { McqQuestion } from '@/src/types/bcs';

interface LearningSchoolDirectoryPanelProps {
  allQuestions: McqQuestion[];
  activeBatchFilter?: string;
  activeCustomLabel?: string | null;
  controlledOpen?: boolean;
  onClose?: () => void;
  onFilterByBatch?: (batch: string) => void;
  onFilterByIds?: (ids: string[], label: string) => void;
  onClearCustomFilter?: () => void;
  onOpenBcsBatch?: (batch: string) => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest?: (questions: McqQuestion[], label: string) => void;
}

type DirectoryTab = 'papers' | 'taxonomy';

const TRACK_LABELS: Record<'all' | LearningSchoolTrack, string> = {
  all: 'All Papers',
  ministry: 'Ministry & Govt',
  bank: 'Bank & Bima',
  judicial: 'Judicial & Law',
  ntrca: 'NTRCA',
  primary: 'Primary (DPE)',
  bcs: 'BCS',
};

function matchSubjectQuestions(
  pool: McqQuestion[],
  entry: LearningSchoolSubjectEntry
): McqQuestion[] {
  const allowedSubjects = new Set(
    entry.subjectIds ?? (entry.subjectId ? [entry.subjectId] : [])
  );
  const subjectMatched =
    allowedSubjects.size > 0
      ? pool.filter((q) => allowedSubjects.has(q.subjectId))
      : pool;

  if (entry.keywords.length === 0) {
    return subjectMatched;
  }

  const lowerKeywords = entry.keywords.map((k) => k.toLowerCase());
  const keywordMatched = subjectMatched.filter((q) => {
    const qLower = q.question.toLowerCase();
    if (lowerKeywords.some((kw) => qLower.includes(kw))) return true;
    const bLower = (q.bcsBatch ?? '').toLowerCase();
    if (bLower && lowerKeywords.some((kw) => bLower.includes(kw))) return true;
    const eLower = q.explanation.toLowerCase();
    return lowerKeywords.some((kw) => eLower.includes(kw));
  });

  return keywordMatched.length >= 3 ? keywordMatched : subjectMatched;
}

function matchChapterQuestions(
  byId: Map<string, McqQuestion>,
  pool: McqQuestion[],
  chapter: LearningSchoolChapterEntry
): McqQuestion[] {
  const exact: McqQuestion[] = [];
  const seen = new Set<string>();

  chapter.questionIds.forEach((id) => {
    const q = byId.get(id);
    if (q && !seen.has(q.id)) {
      seen.add(q.id);
      exact.push(q);
    }
  });

  if (exact.length > 0) {
    return exact;
  }

  const needle = chapter.name.toLowerCase();
  return pool.filter(
    (q) =>
      q.question.toLowerCase().includes(needle) ||
      q.explanation.toLowerCase().includes(needle)
  );
}

export function LearningSchoolDirectoryPanel({
  allQuestions,
  activeBatchFilter = 'all',
  activeCustomLabel = null,
  controlledOpen,
  onClose,
  onFilterByBatch,
  onFilterByIds,
  onClearCustomFilter,
  onOpenBcsBatch,
  onLaunchPracticeSet,
  onLaunchModelTest,
}: LearningSchoolDirectoryPanelProps) {
  const isControlled = controlledOpen !== undefined;
  const [internalExpanded, setInternalExpanded] = useState(false);
  const expanded = isControlled ? Boolean(controlledOpen) : internalExpanded;

  const [activeTab, setActiveTab] = useState<DirectoryTab>('papers');
  const [papers, setPapers] = useState<LearningSchoolPaper[]>([]);
  const [papersLoaded, setPapersLoaded] = useState(false);
  const [papersLoading, setPapersLoading] = useState(false);
  const [papersError, setPapersError] = useState<string | null>(null);
  const [papersRetryTick, setPapersRetryTick] = useState(0);

  const [paperSearch, setPaperSearch] = useState('');
  const deferredPaperSearch = useDeferredValue(paperSearch);
  const [trackFilter, setTrackFilter] = useState<'all' | LearningSchoolTrack>('all');
  const [paperPage, setPaperPage] = useState(0);
  const firstPaperRef = React.useRef<HTMLElement | null>(null);
  const pendingPageScrollRef = React.useRef(false);
  const papersInFlightRef = React.useRef(false);

  const [selectedCollection, setSelectedCollection] = useState<{
    kind: 'subject' | 'chapter';
    label: string;
    questions: McqQuestion[];
  } | null>(null);

  useEffect(() => {
    if (!expanded || papersLoaded || papersInFlightRef.current) return;
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);

    papersInFlightRef.current = true;
    setPapersLoading(true);
    setPapersError(null);

    fetchJsonData<LearningSchoolPaper[]>('/data/learning_school_papers.json', {
      signal: controller.signal,
    })
      .then((rows) => {
        if (cancelled) return;
        if (Array.isArray(rows)) {
          setPapers(rows as LearningSchoolPaper[]);
        }
        setPapersLoaded(true);
      })
      .catch((err) => {
        if (cancelled) return;
        setPapersError(
          err instanceof Error && err.name === 'AbortError'
            ? 'Loading exam papers timed out.'
            : 'Could not load the exam papers index.'
        );
      })
      .finally(() => {
        window.clearTimeout(timer);
        papersInFlightRef.current = false;
        if (!cancelled) setPapersLoading(false);
      });

    return () => {
      cancelled = true;
      papersInFlightRef.current = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [expanded, papersLoaded, papersRetryTick]);

  const otherPool = useMemo(() => {
    if (!expanded && isControlled) return [];
    return allQuestions.filter((q) => q.batchGroup === 'other-exams');
  }, [allQuestions, expanded, isControlled]);

  const questionsById = useMemo(() => {
    const map = new Map<string, McqQuestion>();
    if (!expanded || activeTab !== 'taxonomy') return map;
    otherPool.forEach((q) => map.set(q.id, q));
    return map;
  }, [otherPool, expanded, activeTab]);

  const questionsByBatch = useMemo(() => {
    const map = new Map<string, McqQuestion[]>();
    if (!expanded || activeTab !== 'papers') return map;
    otherPool.forEach((q) => {
      if (!q.bcsBatch) return;
      const list = map.get(q.bcsBatch);
      if (list) {
        list.push(q);
      } else {
        map.set(q.bcsBatch, [q]);
      }
    });
    return map;
  }, [otherPool, expanded, activeTab]);

  const trackCounts = useMemo(() => {
    const counts: Record<LearningSchoolTrack, number> = {
      bcs: 0,
      bank: 0,
      primary: 0,
      ntrca: 0,
      judicial: 0,
      ministry: 0,
    };
    if (!expanded) return counts;
    papers.forEach((p) => {
      if (counts[p.track] !== undefined) counts[p.track] += 1;
    });
    return counts;
  }, [papers, expanded]);

  const filteredPapers = useMemo(() => {
    if (!expanded || activeTab !== 'papers') return [];
    const needle = deferredPaperSearch.trim().toLowerCase();
    return papers.filter((p) => {
      if (trackFilter !== 'all' && p.track !== trackFilter) return false;
      if (needle) {
        return (
          p.title.toLowerCase().includes(needle) ||
          p.examName.toLowerCase().includes(needle) ||
          p.postName.toLowerCase().includes(needle) ||
          p.year.toLowerCase().includes(needle) ||
          p.meta.toLowerCase().includes(needle)
        );
      }
      return true;
    });
  }, [papers, trackFilter, deferredPaperSearch, expanded, activeTab]);

  // Only run heavy taxonomy matching when the user actually expands and opens Subjects & Chapters
  const subjectMatchesMap = useMemo(() => {
    const map = new Map<string, McqQuestion[]>();
    if (!expanded || activeTab !== 'taxonomy' || otherPool.length === 0) return map;
    LEARNING_SCHOOL_SUBJECTS.forEach((sub) => {
      map.set(sub.id, matchSubjectQuestions(otherPool, sub));
    });
    return map;
  }, [otherPool, expanded, activeTab]);

  const chapterMatchesMap = useMemo(() => {
    const map = new Map<string, McqQuestion[]>();
    if (!expanded || activeTab !== 'taxonomy' || otherPool.length === 0) return map;
    LEARNING_SCHOOL_CHAPTERS.forEach((ch) => {
      map.set(ch.name, matchChapterQuestions(questionsById, otherPool, ch));
    });
    return map;
  }, [questionsById, otherPool, expanded, activeTab]);

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filteredPapers.length / pageSize));
  const safePage = Math.min(paperPage, totalPages - 1);

  useEffect(() => {
    if (!pendingPageScrollRef.current) return;
    pendingPageScrollRef.current = false;
    return scheduleScrollToElementStart(() => firstPaperRef.current);
  }, [safePage]);

  if (isControlled && !expanded) {
    return null;
  }

  const pagePapers = filteredPapers.slice(safePage * pageSize, (safePage + 1) * pageSize);

  const goToPaperPage = (nextPage: number) => {
    const clamped = Math.max(0, Math.min(totalPages - 1, nextPage));
    if (clamped === safePage) return;
    pendingPageScrollRef.current = true;
    setPaperPage(clamped);
  };

  const handleSelectSubject = (sub: LearningSchoolSubjectEntry) => {
    const matched = subjectMatchesMap.get(sub.id) ?? [];
    setSelectedCollection({
      kind: 'subject',
      label: sub.name,
      questions: matched,
    });
    if (onFilterByIds && matched.length > 0) {
      onFilterByIds(
        matched.map((q) => q.id),
        sub.name
      );
    }
  };

  const handleSelectChapter = (ch: LearningSchoolChapterEntry) => {
    const matched = chapterMatchesMap.get(ch.name) ?? [];
    setSelectedCollection({
      kind: 'chapter',
      label: ch.name,
      questions: matched,
    });
    if (onFilterByIds && matched.length > 0) {
      onFilterByIds(
        matched.map((q) => q.id),
        ch.name
      );
    }
  };

  const handleFilterPaper = (batchMatch: string) => {
    onFilterByBatch?.(batchMatch);
    if (isControlled && onClose && typeof window !== 'undefined' && window.innerWidth < 768) {
      onClose();
    }
  };

  return (
    <div className="no-print border border-[var(--border-hairline)] rounded-xl overflow-hidden bg-[var(--bg-surface-soft)]/70">
      {/* Header Row */}
      {!isControlled ? (
        <div className="px-4 py-3 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-[var(--ink-primary)] truncate">
                Exam Papers, Subjects &amp; Chapters
              </div>
              <div className="text-[11px] sm:text-xs text-[var(--ink-muted)] font-mono-tabular truncate">
                {LEARNING_SCHOOL_META.stats.totalPapers} Papers · {LEARNING_SCHOOL_SUBJECTS.length} Subjects · {LEARNING_SCHOOL_CHAPTERS.length} Chapters
              </div>
            </div>
          </div>

          <div className="bcs-slide-bar sm:flex-wrap gap-1.5 w-full sm:w-auto shrink-0">
            <button
              type="button"
              aria-pressed={expanded && activeTab === 'papers'}
              onClick={() => {
                setActiveTab('papers');
                setInternalExpanded((prev) => (prev && activeTab === 'papers' ? false : true));
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                expanded && activeTab === 'papers'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Exam Papers ({LEARNING_SCHOOL_META.stats.totalPapers})
            </button>

            <button
              type="button"
              aria-pressed={expanded && activeTab === 'taxonomy'}
              onClick={() => {
                setActiveTab('taxonomy');
                setInternalExpanded((prev) => (prev && activeTab === 'taxonomy' ? false : true));
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                expanded && activeTab === 'taxonomy'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Subjects &amp; Chapters
            </button>

            <button
              type="button"
              onClick={() => setInternalExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-label={expanded ? 'Collapse papers directory' : 'Expand papers directory'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border-hairline)]">
          <div className="bcs-slide-bar gap-1.5" role="tablist" aria-label="Exam directory tabs">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'papers'}
              onClick={() => setActiveTab('papers')}
              className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'papers'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Exam Papers ({LEARNING_SCHOOL_META.stats.totalPapers})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'taxonomy'}
              onClick={() => setActiveTab('taxonomy')}
              className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'taxonomy'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Subjects ({LEARNING_SCHOOL_SUBJECTS.length}) &amp; Chapters ({LEARNING_SCHOOL_CHAPTERS.length})
            </button>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close papers and chapters explorer"
              className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Close</span>
            </button>
          )}
        </div>
      )}

      {/* Expandable Content Area */}
      {expanded && (
        <div className="px-4 py-4 sm:px-6 space-y-4">
          {activeTab === 'papers' && (
            <div className="space-y-3.5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    type="search"
                    value={paperSearch}
                    onChange={(e) => {
                      setPaperSearch(e.target.value);
                      setPaperPage(0);
                    }}
                    placeholder="Search exam papers by post, ministry, bank, or year..."
                    aria-label="Search exam papers"
                    className="w-full h-9 pl-9 pr-3 text-xs sm:text-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 focus:border-[var(--accent-primary)]"
                  />
                </div>

                <div className="bcs-slide-bar lg:flex-wrap gap-1.5 w-full lg:w-auto" role="group" aria-label="Filter papers by track">
                  {(['all', 'ministry', 'bank', 'judicial', 'ntrca', 'primary', 'bcs'] as const).map(
                    (trk) => {
                      const count = trk === 'all' ? papers.length : trackCounts[trk];
                      const active = trackFilter === trk;
                      return (
                        <button
                          key={trk}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setTrackFilter(trk);
                            setPaperPage(0);
                          }}
                          className={`min-h-[38px] sm:min-h-0 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)] border-[var(--accent-border)] font-semibold'
                              : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {TRACK_LABELS[trk]}
                          {papersLoaded ? ` (${count})` : ''}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {papersLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-[104px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2.5"
                    >
                      <div className="h-3 w-28 rounded bg-[var(--bg-surface-soft)]" />
                      <div className="h-4 w-4/5 rounded bg-[var(--bg-surface-soft)]" />
                      <div className="h-6 w-32 rounded bg-[var(--bg-surface-soft)]" />
                    </div>
                  ))}
                </div>
              ) : papersError ? (
                <div
                  role="alert"
                  className="py-6 px-4 rounded-xl border border-rose-200 dark:border-rose-500/35 bg-rose-50/70 dark:bg-rose-500/15 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-900 dark:text-rose-100"
                >
                  <span>{papersError}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPapersLoaded(false);
                      setPapersRetryTick((t) => t + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-[var(--bg-surface)] border border-rose-300 dark:border-rose-500/40 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : pagePapers.length === 0 ? (
                <div className="py-8 text-center text-xs text-[var(--ink-muted)]">
                  No exam papers match your search.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {pagePapers.map((paper, idx) => {
                      const matchedQs = questionsByBatch.get(paper.bcsBatchMatch) ?? [];
                      const isActiveBatch = activeBatchFilter === paper.bcsBatchMatch;
                      const displayCount = matchedQs.length > 0 ? matchedQs.length : paper.questionCount;

                      return (
                        <article
                          key={paper.id}
                          ref={idx === 0 ? firstPaperRef : undefined}
                          className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                            idx === 0 ? 'scroll-mt-3 sm:scroll-mt-4' : ''
                          } ${
                            isActiveBatch
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] flex items-center gap-1.5">
                              <span>{paper.date || paper.year || 'Archived'}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[var(--ink-secondary)]">
                                {displayCount} MCQs
                              </span>
                            </div>

                            <h4 className="text-xs sm:text-[13.5px] font-semibold text-[var(--ink-primary)] leading-snug line-clamp-2">
                              {paper.title}
                            </h4>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-[var(--border-hairline)]">
                            {paper.track === 'bcs' ? (
                              onOpenBcsBatch && (
                                <button
                                  type="button"
                                  onClick={() => onOpenBcsBatch(paper.bcsBatchMatch)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[var(--ink-secondary)] bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)] cursor-pointer"
                                >
                                  <Filter className="w-3 h-3" aria-hidden="true" />
                                  <span>Open in BCS</span>
                                </button>
                              )
                            ) : (
                              onFilterByBatch && (
                                <button
                                  type="button"
                                  aria-pressed={isActiveBatch}
                                  disabled={matchedQs.length === 0}
                                  onClick={() => handleFilterPaper(paper.bcsBatchMatch)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer disabled:opacity-45 ${
                                    isActiveBatch
                                      ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)]'
                                      : 'bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                                  }`}
                                >
                                  <Filter className="w-3 h-3" aria-hidden="true" />
                                  <span>{isActiveBatch ? 'Active' : 'View Qs'}</span>
                                </button>
                              )
                            )}

                            {onLaunchPracticeSet && matchedQs.length > 0 && (
                              <button
                                type="button"
                                onClick={() => onLaunchPracticeSet(matchedQs, paper.bcsBatchMatch)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)] hover:opacity-90 cursor-pointer"
                              >
                                <Play className="w-3 h-3" aria-hidden="true" />
                                <span>Practice</span>
                              </button>
                            )}

                            {onLaunchModelTest && matchedQs.length > 0 && (
                              <button
                                type="button"
                                onClick={() => onLaunchModelTest(matchedQs, paper.bcsBatchMatch)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] cursor-pointer"
                              >
                                <Timer className="w-3 h-3" aria-hidden="true" />
                                <span>Exam</span>
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between pt-1 text-xs text-[var(--ink-muted)]">
                      <span className="font-mono-tabular">
                        {safePage * pageSize + 1}–
                        {Math.min((safePage + 1) * pageSize, filteredPapers.length)} of{' '}
                        {filteredPapers.length} papers
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={safePage === 0}
                          onClick={() => goToPaperPage(safePage - 1)}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] disabled:opacity-40 transition-colors cursor-pointer"
                          aria-label="Previous exam papers page"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="px-2 font-mono-tabular">
                          {safePage + 1} / {totalPages}
                        </span>
                        <button
                          type="button"
                          disabled={safePage >= totalPages - 1}
                          onClick={() => goToPaperPage(safePage + 1)}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-primary)] disabled:opacity-40 transition-colors cursor-pointer"
                          aria-label="Next exam papers page"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'taxonomy' && (
            <div className="space-y-4">
              {selectedCollection && (
                <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs sm:text-sm text-[var(--accent-ink)]">
                    <span className="font-semibold">
                      {selectedCollection.kind === 'subject' ? 'Subject' : 'Chapter'}:{' '}
                      {selectedCollection.label}
                    </span>{' '}
                    <span className="font-mono-tabular text-xs opacity-85">
                      ({selectedCollection.questions.length.toLocaleString()} MCQs)
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {onLaunchPracticeSet && selectedCollection.questions.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchPracticeSet(
                            selectedCollection.questions,
                            selectedCollection.label
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-on-primary)] hover:bg-[var(--accent-hover)] cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Practice</span>
                      </button>
                    )}
                    {onLaunchModelTest && selectedCollection.questions.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchModelTest(
                            selectedCollection.questions,
                            selectedCollection.label
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--accent-border)] bg-[var(--bg-surface)] text-[var(--accent-ink)] cursor-pointer"
                      >
                        <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Model Test</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCollection(null);
                        onClearCustomFilter?.();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>Subject Library ({LEARNING_SCHOOL_SUBJECTS.length})</span>
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {LEARNING_SCHOOL_SUBJECTS.map((sub) => {
                      const matched = subjectMatchesMap.get(sub.id) ?? [];
                      const isActive = activeCustomLabel === sub.name;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => handleSelectSubject(sub)}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)] font-semibold'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--accent-soft)] hover:border-[var(--accent-border)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          <span>{sub.name}</span>{' '}
                          <span className="font-mono-tabular opacity-75">
                            ({matched.length.toLocaleString()})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                    Chapter Directory ({LEARNING_SCHOOL_CHAPTERS.length})
                  </h4>
                  <div className="flex flex-wrap gap-1.5 max-h-52 overflow-y-auto scrollbar-subtle pr-1">
                    {LEARNING_SCHOOL_CHAPTERS.map((ch) => {
                      const matched = chapterMatchesMap.get(ch.name) ?? [];
                      const isActive = activeCustomLabel === ch.name;
                      return (
                        <button
                          key={ch.name}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => handleSelectChapter(ch)}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] border-[var(--accent-primary)] font-semibold'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          <span className="font-medium">{ch.name}</span>{' '}
                          <span className="font-mono-tabular opacity-75">· {matched.length}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
