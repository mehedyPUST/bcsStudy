'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  FileSpreadsheet,
  Filter,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  Play,
  Search,
  Timer,
} from 'lucide-react';
import {
  LEARNING_SCHOOL_CHAPTERS,
  LEARNING_SCHOOL_META,
  LEARNING_SCHOOL_PRODUCTS,
  LEARNING_SCHOOL_SUBJECTS,
  type LearningSchoolPaper,
  type LearningSchoolTrack,
} from '@/src/data/learningSchoolCatalog';
import type { McqQuestion } from '@/src/types/bcs';

interface LearningSchoolDirectoryPanelProps {
  allQuestions: McqQuestion[];
  activeBatchFilter?: string;
  onFilterByBatch?: (batch: string) => void;
  onOpenBcsBatch?: (batch: string) => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest?: (questions: McqQuestion[], label: string) => void;
}

type DirectoryTab = 'papers' | 'catalog' | 'taxonomy';

const TRACK_LABELS: Record<'all' | LearningSchoolTrack, string> = {
  all: 'সকল পরীক্ষা',
  ministry: 'মন্ত্রণালয় ও অধিদপ্তর',
  bank: 'ব্যাংক ও আর্থিক',
  judicial: 'জুডিসিয়াল ও কোর্ট',
  ntrca: 'NTRCA (নিবন্ধন)',
  primary: 'প্রাথমিক (DPE)',
  bcs: 'BCS (৪৭তম–৫০তম)',
};

export function LearningSchoolDirectoryPanel({
  allQuestions,
  activeBatchFilter = 'all',
  onFilterByBatch,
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
  const [productTypeFilter, setProductTypeFilter] = useState<'all' | 'book' | 'course'>('all');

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

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filteredPapers.length / pageSize));
  const safePage = Math.min(paperPage, totalPages - 1);
  const pagePapers = filteredPapers.slice(safePage * pageSize, (safePage + 1) * pageSize);

  const filteredProducts = useMemo(() => {
    if (productTypeFilter === 'all') return LEARNING_SCHOOL_PRODUCTS;
    return LEARNING_SCHOOL_PRODUCTS.filter((p) => p.type === productTypeFilter);
  }, [productTypeFilter]);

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
              Learning School Public Archive &amp; Resources
            </div>
            <div className="text-[11px] sm:text-xs text-slate-600 dark:text-[#8899A0] font-mono-tabular truncate">
              {LEARNING_SCHOOL_META.stats.totalPapers} Exam Papers ·{' '}
              {LEARNING_SCHOOL_META.stats.totalOtherExamMcqs.toLocaleString()} Job MCQs ·{' '}
              {LEARNING_SCHOOL_META.stats.booksCount} Books &amp; {LEARNING_SCHOOL_META.stats.coursesCount} Courses
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('papers');
              setExpanded((prev) => (prev && activeTab === 'papers' ? false : true));
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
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
              setActiveTab('catalog');
              setExpanded((prev) => (prev && activeTab === 'catalog' ? false : true));
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              expanded && activeTab === 'catalog'
                ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-[#00ED64] dark:text-[#001E2B] dark:border-[#00ED64]'
                : 'bg-white text-slate-800 border-slate-300/90 hover:bg-slate-100 dark:bg-[#112733] dark:text-[#E8EDEB] dark:border-[#244252] dark:hover:bg-[#18384A]'
            }`}
          >
            Books &amp; Courses ({LEARNING_SCHOOL_PRODUCTS.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('taxonomy');
              setExpanded((prev) => (prev && activeTab === 'taxonomy' ? false : true));
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              expanded && activeTab === 'taxonomy'
                ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-[#00ED64] dark:text-[#001E2B] dark:border-[#00ED64]'
                : 'bg-white text-slate-800 border-slate-300/90 hover:bg-slate-100 dark:bg-[#112733] dark:text-[#E8EDEB] dark:border-[#244252] dark:hover:bg-[#18384A]'
            }`}
          >
            Subjects &amp; Info
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-label={expanded ? 'Collapse Learning School directory' : 'Expand Learning School directory'}
            className="p-1.5 rounded-lg border border-slate-300/90 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] cursor-pointer"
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

                <div className="flex flex-wrap items-center gap-1.5">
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
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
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
                              onFilterByBatch && (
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

                            <a
                              href={paper.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open original paper on Learning School"
                              className="ml-auto inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 hover:text-slate-900 dark:text-[#8899A0] dark:hover:text-[#E8EDEB]"
                            >
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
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

          {/* Tab 2: 9 Books & 3 Courses */}
          {activeTab === 'catalog' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {(['all', 'book', 'course'] as const).map((t) => {
                    const count =
                      t === 'all'
                        ? LEARNING_SCHOOL_PRODUCTS.length
                        : LEARNING_SCHOOL_PRODUCTS.filter((p) => p.type === t).length;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setProductTypeFilter(t)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          productTypeFilter === t
                            ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                            : 'bg-white text-slate-700 border-slate-300/80 hover:bg-slate-100 dark:bg-[#112733] dark:text-[#B8C7CC] dark:border-[#244252]'
                        }`}
                      >
                        {t === 'all'
                          ? `সকল (${count})`
                          : t === 'book'
                            ? `প্রকাশিত বই (${count})`
                            : `অনলাইন কোর্স (${count})`}
                      </button>
                    );
                  })}
                </div>

                <a
                  href="https://elearningschoolbd.com/books-pdf/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-[#00ED64] hover:underline"
                >
                  <span>Learning School Books &amp; PDFs</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {filteredProducts.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] p-3.5 flex gap-3"
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        className="w-16 h-20 object-cover rounded-lg border border-slate-200 dark:border-[#244252] shrink-0 bg-slate-100 dark:bg-[#112733]"
                      />
                    ) : (
                      <div className="w-16 h-20 rounded-lg border border-slate-200 dark:border-[#244252] bg-slate-100 dark:bg-[#112733] flex items-center justify-center shrink-0">
                        {item.type === 'course' ? (
                          <GraduationCap className="w-6 h-6 text-slate-400" />
                        ) : (
                          <BookOpen className="w-6 h-6 text-slate-400" />
                        )}
                      </div>
                    )}

                    <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10.5px] font-semibold uppercase tracking-wide ${
                              item.type === 'course'
                                ? 'text-violet-700 dark:text-[#C084FC]'
                                : 'text-sky-700 dark:text-[#38BDF8]'
                            }`}
                          >
                            {item.type === 'course' ? 'Online Course' : 'Printed Book'}
                          </span>
                          <div className="flex items-center gap-1.5 font-mono-tabular text-xs">
                            {item.regularPrice && (
                              <span className="line-through text-slate-400 dark:text-[#8899A0]">
                                {item.regularPrice}
                              </span>
                            )}
                            {item.currentPrice && (
                              <span className="font-bold text-emerald-700 dark:text-[#00ED64]">
                                {item.currentPrice}
                              </span>
                            )}
                          </div>
                        </div>

                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#E8EDEB] mt-0.5 leading-snug">
                          {item.title}
                        </h4>

                        {(item.shortDesc || item.fullDesc) && (
                          <p className="text-[11px] text-slate-600 dark:text-[#8899A0] mt-1 line-clamp-2 leading-relaxed">
                            {item.shortDesc || item.fullDesc}
                          </p>
                        )}
                      </div>

                      <div className="flex justify-end">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-[#112733] dark:hover:bg-[#18384A] dark:text-[#E8EDEB]"
                        >
                          <span>View Details</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Subjects, Chapters & Contact Info */}
          {activeTab === 'taxonomy' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#E8EDEB] flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-emerald-700 dark:text-[#00ED64]" aria-hidden="true" />
                      <span>Learning School Subject Library ({LEARNING_SCHOOL_SUBJECTS.length})</span>
                    </h4>
                    <a
                      href="https://elearningschoolbd.com/job-solution/?lsc_bank=subject"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Browse All</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {LEARNING_SCHOOL_SUBJECTS.map((sub) => (
                      <a
                        key={sub.url}
                        href={sub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] hover:bg-emerald-50 dark:hover:bg-[#023430] text-[11px] text-slate-800 dark:text-[#E8EDEB] transition-colors"
                      >
                        {sub.label}
                      </a>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#E8EDEB]">
                      Chapter Directory ({LEARNING_SCHOOL_CHAPTERS.length})
                    </h4>
                    <a
                      href="https://elearningschoolbd.com/job-solution/?lsc_bank=chapter"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Browse Chapters</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto scrollbar-subtle">
                    {LEARNING_SCHOOL_CHAPTERS.map((ch) => (
                      <a
                        key={ch.name}
                        href={ch.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] hover:bg-slate-100 dark:hover:bg-[#18384A] text-[11px] text-slate-700 dark:text-[#B8C7CC]"
                      >
                        <strong className="text-slate-900 dark:text-[#E8EDEB]">{ch.name}</strong> ·{' '}
                        {ch.countLabel}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] p-4 space-y-3 h-fit">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#E8EDEB]">
                  {LEARNING_SCHOOL_META.contact.organization}
                </h4>
                <div className="space-y-2.5 text-xs text-slate-700 dark:text-[#B8C7CC]">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{LEARNING_SCHOOL_META.contact.address}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-tabular">
                    <Phone className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0" aria-hidden="true" />
                    <span>{LEARNING_SCHOOL_META.contact.phone} (Mobile &amp; WhatsApp)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0" aria-hidden="true" />
                    <a
                      href={`mailto:${LEARNING_SCHOOL_META.contact.email}`}
                      className="hover:underline"
                    >
                      {LEARNING_SCHOOL_META.contact.email}
                    </a>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-[#1C3442] flex flex-wrap gap-2">
                  <a
                    href={LEARNING_SCHOOL_META.contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#00ED64] dark:text-[#001E2B] dark:hover:bg-[#19F576]"
                  >
                    <span>Visit Website</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="https://elearningschoolbd.com/practice/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-800 dark:text-[#E8EDEB]"
                  >
                    <span>Web Practice</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
