'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileSpreadsheet,
  Filter,
  Layers,
  Play,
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
import type { McqQuestion } from '@/src/types/bcs';

interface LearningSchoolDirectoryPanelProps {
  allQuestions: McqQuestion[];
  activeBatchFilter?: string;
  activeCustomLabel?: string | null;
  onFilterByBatch?: (batch: string) => void;
  onFilterByIds?: (ids: string[], label: string) => void;
  onClearCustomFilter?: () => void;
  onOpenBcsBatch?: (batch: string) => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest?: (questions: McqQuestion[], label: string) => void;
}

type DirectoryTab = 'papers' | 'taxonomy';

const TRACK_LABELS: Record<'all' | LearningSchoolTrack, string> = {
  all: 'সকল পরীক্ষা',
  ministry: 'মন্ত্রণালয় ও অধিদপ্তর',
  bank: 'ব্যাংক ও আর্থিক',
  judicial: 'জুডিসিয়াল ও কোর্ট',
  ntrca: 'NTRCA (নিবন্ধন)',
  primary: 'প্রাথমিক (DPE)',
  bcs: 'BCS (৪৭তম–৫০তম)',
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
    const hay = `${q.question} ${q.explanation} ${q.bcsBatch ?? ''}`.toLowerCase();
    return lowerKeywords.some((kw) => hay.includes(kw));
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
  return pool.filter((q) =>
    `${q.question} ${q.explanation}`.toLowerCase().includes(needle)
  );
}

export function LearningSchoolDirectoryPanel({
  allQuestions,
  activeBatchFilter = 'all',
  activeCustomLabel = null,
  onFilterByBatch,
  onFilterByIds,
  onClearCustomFilter,
  onOpenBcsBatch,
  onLaunchPracticeSet,
  onLaunchModelTest,
}: LearningSchoolDirectoryPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<DirectoryTab>('papers');
  const [papers, setPapers] = useState<LearningSchoolPaper[]>([]);
  const [papersLoaded, setPapersLoaded] = useState(false);
  const [papersLoading, setPapersLoading] = useState(false);

  const [paperSearch, setPaperSearch] = useState('');
  const [trackFilter, setTrackFilter] = useState<'all' | LearningSchoolTrack>('all');
  const [paperPage, setPaperPage] = useState(0);

  const [selectedCollection, setSelectedCollection] = useState<{
    kind: 'subject' | 'chapter';
    label: string;
    questions: McqQuestion[];
  } | null>(null);

  useEffect(() => {
    if (!expanded || papersLoaded || papersLoading) return;
    let cancelled = false;
    setPapersLoading(true);
    fetch('/data/learning_school_papers.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (cancelled) return;
        if (Array.isArray(rows)) {
          setPapers(rows as LearningSchoolPaper[]);
        }
        setPapersLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setPapersLoaded(true);
      })
      .finally(() => {
        if (!cancelled) setPapersLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [expanded, papersLoaded, papersLoading]);

  const otherPool = useMemo(
    () => allQuestions.filter((q) => q.batchGroup === 'other-exams'),
    [allQuestions]
  );

  const questionsById = useMemo(() => {
    const map = new Map<string, McqQuestion>();
    allQuestions.forEach((q) => map.set(q.id, q));
    return map;
  }, [allQuestions]);

  const questionsByBatch = useMemo(() => {
    const map = new Map<string, McqQuestion[]>();
    allQuestions.forEach((q) => {
      if (!q.bcsBatch) return;
      const list = map.get(q.bcsBatch);
      if (list) {
        list.push(q);
      } else {
        map.set(q.bcsBatch, [q]);
      }
    });
    return map;
  }, [allQuestions]);

  const trackCounts = useMemo(() => {
    const counts: Record<LearningSchoolTrack, number> = {
      bcs: 0,
      bank: 0,
      primary: 0,
      ntrca: 0,
      judicial: 0,
      ministry: 0,
    };
    papers.forEach((p) => {
      if (counts[p.track] !== undefined) counts[p.track] += 1;
    });
    return counts;
  }, [papers]);

  const filteredPapers = useMemo(() => {
    const needle = paperSearch.trim().toLowerCase();
    return papers.filter((p) => {
      if (trackFilter !== 'all' && p.track !== trackFilter) return false;
      if (needle) {
        const hay = `${p.title} ${p.examName} ${p.postName} ${p.year} ${p.meta}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [papers, trackFilter, paperSearch]);

  const subjectMatchesMap = useMemo(() => {
    const map = new Map<string, McqQuestion[]>();
    LEARNING_SCHOOL_SUBJECTS.forEach((sub) => {
      map.set(sub.id, matchSubjectQuestions(otherPool, sub));
    });
    return map;
  }, [otherPool]);

  const chapterMatchesMap = useMemo(() => {
    const map = new Map<string, McqQuestion[]>();
    LEARNING_SCHOOL_CHAPTERS.forEach((ch) => {
      map.set(ch.name, matchChapterQuestions(questionsById, otherPool, ch));
    });
    return map;
  }, [questionsById, otherPool]);

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filteredPapers.length / pageSize));
  const safePage = Math.min(paperPage, totalPages - 1);
  const pagePapers = filteredPapers.slice(safePage * pageSize, (safePage + 1) * pageSize);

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

  return (
    <div className="no-print border-b border-slate-200 dark:border-[#1C3442] bg-slate-50/70 dark:bg-[#0E2634]">
      {/* Compact Always-Available Toggle Strip */}
      <div className="px-4 py-3 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-violet-50 border border-violet-200 text-violet-700 dark:bg-[#22193B] dark:border-[#5B21B6]/60 dark:text-[#C084FC] flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#E8EDEB] truncate">
              Other Exams Archive — Papers, Subjects &amp; Chapters
            </div>
            <div className="text-[11px] sm:text-xs text-slate-600 dark:text-[#8899A0] font-mono-tabular truncate">
              {LEARNING_SCHOOL_META.stats.totalPapers} Exam Papers ·{' '}
              {otherPool.length.toLocaleString()} Merged MCQs ·{' '}
              {LEARNING_SCHOOL_SUBJECTS.length} Subjects · {LEARNING_SCHOOL_CHAPTERS.length} Chapters
            </div>
          </div>
        </div>

        <div className="bcs-slide-bar sm:flex-wrap gap-1.5 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('papers');
              setExpanded((prev) => (prev && activeTab === 'papers' ? false : true));
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              expanded && activeTab === 'papers'
                ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-[#00ED64] dark:text-[#001E2B] dark:border-[#00ED64]'
                : 'bg-white text-slate-800 border-slate-300/90 hover:bg-slate-100 dark:bg-[#112733] dark:text-[#E8EDEB] dark:border-[#244252] dark:hover:bg-[#18384A]'
            }`}
          >
            Exam Papers ({LEARNING_SCHOOL_META.stats.totalPapers})
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('taxonomy');
              setExpanded((prev) => (prev && activeTab === 'taxonomy' ? false : true));
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              expanded && activeTab === 'taxonomy'
                ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-[#00ED64] dark:text-[#001E2B] dark:border-[#00ED64]'
                : 'bg-white text-slate-800 border-slate-300/90 hover:bg-slate-100 dark:bg-[#112733] dark:text-[#E8EDEB] dark:border-[#244252] dark:hover:bg-[#18384A]'
            }`}
          >
            Subjects &amp; Chapters
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-label={expanded ? 'Collapse Learning School directory' : 'Expand Learning School directory'}
            className="p-1.5 rounded-lg border border-slate-300/90 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] cursor-pointer shrink-0"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Content Area */}
      {expanded && (
        <div className="px-4 pb-5 sm:px-6 pt-2 border-t border-slate-200/80 dark:border-[#1C3442] space-y-4">
          {/* Tab 1: 172 Exam Papers */}
          {activeTab === 'papers' && (
            <div className="space-y-3.5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-500 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={paperSearch}
                    onChange={(e) => {
                      setPaperSearch(e.target.value);
                      setPaperPage(0);
                    }}
                    placeholder="পরীক্ষা, প্রতিষ্ঠান, পদ বা সাল লিখে খুঁজুন (যেমন: NTRCA, ব্যাংক, প্রাইমারি, ২০২৬)..."
                    aria-label="Search Learning School exam papers"
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
                  />
                </div>

                <div className="bcs-slide-bar lg:flex-wrap gap-1.5 w-full lg:w-auto">
                  {(['all', 'ministry', 'bank', 'judicial', 'ntrca', 'primary', 'bcs'] as const).map(
                    (trk) => {
                      const count = trk === 'all' ? papers.length : trackCounts[trk];
                      const active = trackFilter === trk;
                      return (
                        <button
                          key={trk}
                          type="button"
                          onClick={() => {
                            setTrackFilter(trk);
                            setPaperPage(0);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                              : 'bg-white text-slate-700 border-slate-300/80 hover:bg-slate-100 dark:bg-[#112733] dark:text-[#B8C7CC] dark:border-[#244252] dark:hover:bg-[#18384A]'
                          }`}
                        >
                          {TRACK_LABELS[trk]} ({count})
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {papersLoading ? (
                <div className="py-8 text-center text-xs text-slate-600 dark:text-[#8899A0]">
                  Loading {LEARNING_SCHOOL_META.stats.totalPapers} exam papers...
                </div>
              ) : pagePapers.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-600 dark:text-[#8899A0]">
                  No exam papers match your search.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {pagePapers.map((paper) => {
                      const matchedQs = questionsByBatch.get(paper.bcsBatchMatch) ?? [];
                      const isActiveBatch = activeBatchFilter === paper.bcsBatchMatch;

                      return (
                        <article
                          key={paper.id}
                          className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                            isActiveBatch
                              ? 'border-emerald-500 bg-emerald-50/70 dark:border-[#00ED64] dark:bg-[#023430]/75'
                              : 'border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230]'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-[#8899A0]">
                              <span className="inline-flex items-center gap-1 font-mono-tabular">
                                <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                                {paper.date || paper.year || 'Archived'}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#112733] text-slate-700 dark:text-[#B8C7CC] font-mono-tabular font-semibold">
                                {matchedQs.length > 0 ? matchedQs.length : paper.questionCount} MCQs
                              </span>
                            </div>

                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#E8EDEB] leading-snug">
                              {paper.title}
                            </h4>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-[#1C3442]">
                            {paper.track === 'bcs' ? (
                              onOpenBcsBatch && (
                                <button
                                  type="button"
                                  onClick={() => onOpenBcsBatch(paper.bcsBatchMatch)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-sky-50 text-sky-900 border border-sky-200 hover:bg-sky-100 dark:bg-[#0A273B] dark:text-[#38BDF8] dark:border-[#1E40AF]/60 cursor-pointer"
                                >
                                  <Filter className="w-3 h-3" aria-hidden="true" />
                                  <span>BCS Bank</span>
                                </button>
                              )
                            ) : (
                              onFilterByBatch && matchedQs.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => onFilterByBatch(paper.bcsBatchMatch)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ${
                                    isActiveBatch
                                      ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-[#00ED64] dark:text-[#001E2B] dark:border-[#00ED64]'
                                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100 dark:bg-[#112733] dark:text-[#E8EDEB] dark:border-[#244252]'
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
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 dark:bg-[#023430] dark:text-[#00ED64] dark:border-[#00684A] cursor-pointer"
                              >
                                <Play className="w-3 h-3" aria-hidden="true" />
                                <span>Practice</span>
                              </button>
                            )}

                            {onLaunchModelTest && matchedQs.length > 0 && (
                              <button
                                type="button"
                                onClick={() => onLaunchModelTest(matchedQs, paper.bcsBatchMatch)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 dark:bg-[#29200A] dark:text-[#FFC010] dark:border-[#78350F] cursor-pointer"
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
                    <div className="flex items-center justify-between pt-1 text-xs text-slate-600 dark:text-[#8899A0]">
                      <span className="font-mono-tabular">
                        Showing {safePage * pageSize + 1}–
                        {Math.min((safePage + 1) * pageSize, filteredPapers.length)} of{' '}
                        {filteredPapers.length} papers
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={safePage === 0}
                          onClick={() => setPaperPage((p) => Math.max(0, p - 1))}
                          className="p-1.5 rounded-lg border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] disabled:opacity-40 cursor-pointer"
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
                          onClick={() => setPaperPage((p) => Math.min(totalPages - 1, p + 1))}
                          className="p-1.5 rounded-lg border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] disabled:opacity-40 cursor-pointer"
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

          {/* Tab 2: Interactive Subjects & Chapters (100% Local Data, Zero External Links) */}
          {activeTab === 'taxonomy' && (
            <div className="space-y-4">
              {selectedCollection && (
                <div className="rounded-xl border border-emerald-300 dark:border-[#00684A] bg-emerald-50/70 dark:bg-[#023430]/75 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs sm:text-sm text-emerald-950 dark:text-[#E3FCF7]">
                    <span className="font-semibold">
                      {selectedCollection.kind === 'subject' ? 'বিষয়' : 'অধ্যায়'}:{' '}
                      {selectedCollection.label}
                    </span>{' '}
                    <span className="font-mono-tabular text-xs opacity-85">
                      ({selectedCollection.questions.length.toLocaleString()} MCQs loaded below)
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
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#00ED64] dark:text-[#001E2B] dark:hover:bg-[#19F576] cursor-pointer"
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
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-emerald-400 dark:border-[#00684A] bg-white dark:bg-[#0B2230] text-emerald-900 dark:text-[#E8EDEB] cursor-pointer"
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
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#B8C7CC] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 space-y-4">
                  <div className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#E8EDEB] flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-emerald-700 dark:text-[#00ED64]" aria-hidden="true" />
                        <span>Subject Library ({LEARNING_SCHOOL_SUBJECTS.length})</span>
                      </h4>
                      <span className="text-[11px] text-slate-500 dark:text-[#8899A0]">
                        যেকোনো বিষয়ে ক্লিক করলে নিচে সরাসরি প্রশ্ন ফিল্টার হবে
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {LEARNING_SCHOOL_SUBJECTS.map((sub) => {
                        const matched = subjectMatchesMap.get(sub.id) ?? [];
                        const isActive = activeCustomLabel === sub.name;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => handleSelectSubject(sub)}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-[#00ED64] dark:text-[#001E2B] dark:border-[#00ED64] font-semibold'
                                : 'border-slate-200 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] hover:bg-emerald-50 dark:hover:bg-[#023430] text-slate-800 dark:text-[#E8EDEB]'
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

                  <div className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#E8EDEB]">
                        Chapter Directory ({LEARNING_SCHOOL_CHAPTERS.length})
                      </h4>
                      <span className="text-[11px] text-slate-500 dark:text-[#8899A0]">
                        অধ্যায়ভিত্তিক সংরক্ষিত প্রশ্নসমূহ
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto scrollbar-subtle">
                      {LEARNING_SCHOOL_CHAPTERS.map((ch) => {
                        const matched = chapterMatchesMap.get(ch.name) ?? [];
                        const isActive = activeCustomLabel === ch.name;
                        return (
                          <button
                            key={ch.name}
                            type="button"
                            onClick={() => handleSelectChapter(ch)}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-[#00ED64] dark:text-[#001E2B] dark:border-[#00ED64] font-semibold'
                                : 'border-slate-200 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] hover:bg-slate-100 dark:hover:bg-[#18384A] text-slate-700 dark:text-[#B8C7CC]'
                            }`}
                          >
                            <strong
                              className={
                                isActive ? 'text-inherit' : 'text-slate-900 dark:text-[#E8EDEB]'
                              }
                            >
                              {ch.name}
                            </strong>{' '}
                            · {matched.length} প্রশ্ন
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] p-4 space-y-3 h-fit">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#E8EDEB] flex items-center gap-1.5">
                    <BookOpenCheck className="w-4 h-4 text-emerald-700 dark:text-[#00ED64]" aria-hidden="true" />
                    <span>{LEARNING_SCHOOL_META.organization}</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-slate-50 dark:bg-[#112733] p-2.5 border border-slate-200/80 dark:border-[#244252]">
                      <div className="text-[11px] text-slate-500 dark:text-[#8899A0]">Total MCQs</div>
                      <div className="font-mono-tabular font-bold text-sm text-slate-900 dark:text-[#E8EDEB]">
                        {otherPool.length.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50 dark:bg-[#112733] p-2.5 border border-slate-200/80 dark:border-[#244252]">
                      <div className="text-[11px] text-slate-500 dark:text-[#8899A0]">Exam Papers</div>
                      <div className="font-mono-tabular font-bold text-sm text-slate-900 dark:text-[#E8EDEB]">
                        {LEARNING_SCHOOL_META.stats.totalPapers}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50 dark:bg-[#112733] p-2.5 border border-slate-200/80 dark:border-[#244252]">
                      <div className="text-[11px] text-slate-500 dark:text-[#8899A0]">Subjects</div>
                      <div className="font-mono-tabular font-bold text-sm text-slate-900 dark:text-[#E8EDEB]">
                        {LEARNING_SCHOOL_SUBJECTS.length}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50 dark:bg-[#112733] p-2.5 border border-slate-200/80 dark:border-[#244252]">
                      <div className="text-[11px] text-slate-500 dark:text-[#8899A0]">Chapters</div>
                      <div className="font-mono-tabular font-bold text-sm text-slate-900 dark:text-[#E8EDEB]">
                        {LEARNING_SCHOOL_CHAPTERS.length}
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-[#1C3442] flex flex-wrap gap-2">
                    {onLaunchPracticeSet && otherPool.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchPracticeSet(
                            otherPool.slice(0, 40),
                            'Other Exams Quick Practice'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#00ED64] dark:text-[#001E2B] dark:hover:bg-[#19F576] cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Practice Archive</span>
                      </button>
                    )}
                    {onLaunchModelTest && otherPool.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchModelTest(
                            otherPool.slice(0, 100),
                            'Other Exams 100-MCQ Model Test'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-800 dark:text-[#E8EDEB] cursor-pointer"
                      >
                        <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>100-MCQ Test</span>
                      </button>
                    )}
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
