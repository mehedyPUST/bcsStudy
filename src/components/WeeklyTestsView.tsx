'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  NotebookPen,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import { useAuth } from '@/src/contexts/AuthContext';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import {
  WEEKLY_MODEL_TEST_MAP,
  WEEKLY_MODEL_TESTS,
  type WeeklyModelTestPaper,
} from '@/src/data/weeklyModelTests';
import { saveStudyNote } from '@/src/lib/bcsStore';
import type { McqQuestion, SubjectId } from '@/src/types/bcs';

interface WeeklyTestsRouteState {
  paperId: string;
  page: number;
}

interface WeeklyTestsViewProps {
  initialPaperId?: string;
  initialPage?: number;
  allQuestions?: McqQuestion[];
  onUrlSync?: (state: WeeklyTestsRouteState, options?: { replace?: boolean }) => void;
  onOpenNotes?: () => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest?: (questions: McqQuestion[], label: string) => void;
}

function resolveSectionForPage(paper: WeeklyModelTestPaper, page: number): SubjectId {
  let matched: SubjectId = paper.sections[0]?.subjectId ?? 'bangla';
  for (const section of paper.sections) {
    if (page >= section.page) {
      matched = section.subjectId;
    } else {
      break;
    }
  }
  return matched;
}

export function WeeklyTestsView({
  initialPaperId,
  initialPage = 1,
  allQuestions = [],
  onUrlSync,
  onOpenNotes,
  onLaunchPracticeSet,
  onLaunchModelTest,
}: WeeklyTestsViewProps) {
  const { user } = useAuth();

  const resolvedInitialPaper =
    (initialPaperId && WEEKLY_MODEL_TEST_MAP[initialPaperId]) || WEEKLY_MODEL_TESTS[0];
  const resolvedInitialPage = Math.max(
    1,
    Math.min(resolvedInitialPaper.totalPages, initialPage || 1)
  );

  const [selectedPaperId, setSelectedPaperId] = useState<string>(resolvedInitialPaper.id);
  const [activePage, setActivePage] = useState<number>(resolvedInitialPage);
  const [pageInput, setPageInput] = useState<string>(String(resolvedInitialPage));
  const [viewerRevision, setViewerRevision] = useState<number>(0);

  // Quick Revision Note composer state
  const [noteOpen, setNoteOpen] = useState<boolean>(false);
  const [noteSubject, setNoteSubject] = useState<SubjectId>(() =>
    resolveSectionForPage(resolvedInitialPaper, resolvedInitialPage)
  );
  const [noteTitle, setNoteTitle] = useState<string>('');
  const [noteContent, setNoteContent] = useState<string>('');
  const [noteSaving, setNoteSaving] = useState<boolean>(false);
  const [noteSavedToast, setNoteSavedToast] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);

  useEffect(() => {
    const nextPaper =
      (initialPaperId && WEEKLY_MODEL_TEST_MAP[initialPaperId]) || WEEKLY_MODEL_TESTS[0];
    const nextPage = Math.max(1, Math.min(nextPaper.totalPages, initialPage || 1));
    setSelectedPaperId(nextPaper.id);
    setActivePage(nextPage);
    setPageInput(String(nextPage));
    setViewerRevision((rev) => rev + 1);
  }, [initialPaperId, initialPage]);

  const activePaper = useMemo(
    () => WEEKLY_MODEL_TEST_MAP[selectedPaperId] ?? WEEKLY_MODEL_TESTS[0],
    [selectedPaperId]
  );

  const extractedOct07Questions = useMemo(
    () => allQuestions.filter((q) => q.id.startsWith('livemcq_07oct2022_')),
    [allQuestions]
  );

  const extractedNov18Questions = useMemo(
    () => allQuestions.filter((q) => q.id.startsWith('livemcq_18nov2022_')),
    [allQuestions]
  );

  const activeExtractedQuestions = useMemo(() => {
    if (activePaper.id === '07-oct-2022') {
      return extractedOct07Questions;
    }
    if (activePaper.id === '18-nov-2022') {
      return extractedNov18Questions;
    }
    return [];
  }, [activePaper.id, extractedOct07Questions, extractedNov18Questions]);

  const currentSubjectId = useMemo(
    () => resolveSectionForPage(activePaper, activePage),
    [activePaper, activePage]
  );

  const navigatePaper = (paperId: string, page = 1) => {
    const targetPaper = WEEKLY_MODEL_TEST_MAP[paperId] ?? WEEKLY_MODEL_TESTS[0];
    const clampedPage = Math.max(1, Math.min(targetPaper.totalPages, page));
    setSelectedPaperId(targetPaper.id);
    setActivePage(clampedPage);
    setPageInput(String(clampedPage));
    setViewerRevision((rev) => rev + 1);
    setNoteSubject(resolveSectionForPage(targetPaper, clampedPage));
    onUrlSync?.({ paperId: targetPaper.id, page: clampedPage });
  };

  const jumpToPage = (page: number) => {
    const clampedPage = Math.max(1, Math.min(activePaper.totalPages, page));
    setActivePage(clampedPage);
    setPageInput(String(clampedPage));
    setViewerRevision((rev) => rev + 1);
    setNoteSubject(resolveSectionForPage(activePaper, clampedPage));
    onUrlSync?.({ paperId: activePaper.id, page: clampedPage });
  };

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(pageInput);
    if (Number.isFinite(parsed) && parsed >= 1) {
      jumpToPage(Math.floor(parsed));
    } else {
      setPageInput(String(activePage));
    }
  };

  const openNoteDrawer = () => {
    setNoteSubject(currentSubjectId);
    if (!noteTitle.trim()) {
      setNoteTitle(
        `[${activePaper.shortLabel} · p.${activePage}] ${SUBJECT_MAP[currentSubjectId]?.nameEn ?? ''}`
      );
    }
    setNoteError(null);
    setNoteSavedToast(null);
    setNoteOpen((prev) => !prev);
  };

  const handleSaveQuickNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const finalTitle =
      noteTitle.trim() ||
      `[${activePaper.shortLabel} · p.${activePage}] ${SUBJECT_MAP[noteSubject]?.nameEn ?? 'Note'}`;
    if (!noteContent.trim()) {
      setNoteError('Please enter the key point or explanation to save.');
      return;
    }

    setNoteSaving(true);
    setNoteError(null);
    setNoteSavedToast(null);
    try {
      await saveStudyNote(user.uid, {
        subjectId: noteSubject,
        title: finalTitle,
        content: noteContent.trim(),
        pinned: false,
      });
      setNoteContent('');
      setNoteTitle('');
      setNoteSavedToast('Saved to Notes & Mistakes.');
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not save study note.');
    } finally {
      setNoteSaving(false);
    }
  };

  const pdfEmbedUrl = `${activePaper.sourceUrl}#page=${activePage}&view=FitH`;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Section Hero Header */}
      <SurfaceCard
        as="section"
        hue="sky"
        className="border ring-1 ring-inset ring-white/75 dark:ring-0 rounded-2xl p-4 sm:p-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-800 dark:text-[#38BDF8]">
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              <span>BCS Weekly Full Model Test PDFs</span>
            </div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-900 dark:text-[#E8EDEB] tracking-tight">
              Live MCQ 200-Mark Full Model Test Archive
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#B8C7CC] max-w-3xl">
              Read all {WEEKLY_MODEL_TESTS.length} full-length 200-MCQ BCS Preliminary model tests with complete solutions and
              book references. Jump straight to any subject section or save takeaways to Revision Notes.
            </p>
          </div>

          <div className="bcs-slide-bar sm:flex-wrap gap-2 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={openNoteDrawer}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-300 dark:border-[#00684A] bg-emerald-50 dark:bg-[#023430] hover:bg-emerald-100 dark:hover:bg-[#034640] text-xs font-semibold text-emerald-900 dark:text-[#00ED64] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <NotebookPen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{noteOpen ? 'Hide Note Pad' : `Note from p.${activePage}`}</span>
            </button>

            <a
              href={`${activePaper.sourceUrl}#page=${activePage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] text-xs font-semibold text-slate-800 dark:text-[#E8EDEB] transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open PDF</span>
            </a>

            <a
              href={activePaper.sourceUrl}
              download={`BCS-Weekly-Model-Test-${activePaper.id}.pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download</span>
            </a>
          </div>
        </div>
      </SurfaceCard>

      {/* Weekly Model Test Paper Cards */}
      <section aria-label="Select Weekly Model Test Paper" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {WEEKLY_MODEL_TESTS.map((paper) => {
          const isSelected = paper.id === activePaper.id;
          return (
            <button
              key={paper.id}
              type="button"
              onClick={() => navigatePaper(paper.id, 1)}
              aria-pressed={isSelected}
              className={`text-left rounded-2xl border p-4 transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                isSelected
                  ? 'border-sky-600 bg-sky-50/90 ring-2 ring-sky-500/20 dark:border-[#00ED64] dark:bg-[#023430]/75 dark:ring-[#00ED64]/20'
                  : 'border-slate-300/90 bg-[#EFF3EE] hover:border-slate-400 hover:bg-[#E2E8E3]/70 dark:border-[#1C3442] dark:bg-[#0B2230] dark:hover:border-[#00684A] dark:hover:bg-[#112733]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-[#38BDF8]">
                  <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{paper.examDateLabel}</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-mono-tabular font-semibold ${
                    isSelected
                      ? 'bg-sky-700 text-white dark:bg-[#00ED64] dark:text-[#001E2B]'
                      : 'bg-[#DFE6E0] text-slate-700 dark:bg-[#112733] dark:text-[#B8C7CC]'
                  }`}
                >
                  {paper.totalQuestions} MCQs
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-[#E8EDEB] leading-snug">
                  {paper.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-1 leading-relaxed">
                  {paper.highlights}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-[#CBD4CC] dark:border-[#1C3442] text-[11px] font-mono-tabular text-slate-600 dark:text-[#8899A0]">
                <span>
                  {paper.provider} · {paper.totalPages} pages · {paper.fileSizeLabel}
                  {paper.id === '07-oct-2022' && extractedOct07Questions.length > 0
                    ? ` · ${extractedOct07Questions.length} interactive MCQs`
                    : paper.id === '18-nov-2022' && extractedNov18Questions.length > 0
                      ? ` · ${extractedNov18Questions.length} interactive MCQs`
                      : ''}
                </span>
                <span className="font-semibold text-sky-700 dark:text-[#00ED64]">
                  {isSelected ? `Viewing p.${activePage}` : 'Open paper →'}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {activeExtractedQuestions.length > 0 && (
        <section className="rounded-2xl border border-emerald-300/90 dark:border-[#00684A] bg-emerald-50/75 dark:bg-[#023430]/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-emerald-950 dark:text-[#E3FCF7]">
              {activeExtractedQuestions.length} Extracted Interactive MCQs Ready ({activePaper.shortLabel})
            </h3>
            <p className="text-xs text-emerald-900/85 dark:text-[#B8C7CC]">
              {activePaper.id === '18-nov-2022'
                ? 'These questions are synced into your Live MCQ Bank with explanations and can be launched right away.'
                : 'These questions are synced into your BCS Question Bank with explanations and can be launched right away.'}
            </p>
          </div>
          <div className="bcs-slide-bar sm:flex-wrap gap-2 w-full sm:w-auto shrink-0">
            {onLaunchPracticeSet && (
              <button
                type="button"
                onClick={() =>
                  onLaunchPracticeSet(
                    activeExtractedQuestions,
                    `${activePaper.shortLabel} (${activeExtractedQuestions.length} Qs)`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Practice {activeExtractedQuestions.length} MCQs</span>
              </button>
            )}
            {onLaunchModelTest && (
              <button
                type="button"
                onClick={() =>
                  onLaunchModelTest(
                    activeExtractedQuestions,
                    `Live MCQ · ${activePaper.shortLabel}`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-700 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] hover:bg-emerald-100/70 dark:hover:bg-[#18384A] text-emerald-950 dark:text-[#E8EDEB] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Timer className="w-3.5 h-3.5 dark:text-[#00ED64]" aria-hidden="true" />
                <span>Start Timed Test</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Collapsible Quick Revision Note Composer */}
      {noteOpen && (
        <form
          onSubmit={handleSaveQuickNote}
          className="bg-[#EFF3EE] dark:bg-[#0B2230] border border-emerald-300 dark:border-[#00684A] rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm dark:shadow-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <NotebookPen className="w-4 h-4 text-emerald-700 dark:text-[#00ED64]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-[#E8EDEB]">
                Save Key Fact to Revision Notes
              </h3>
            </div>
            {onOpenNotes && (
              <button
                type="button"
                onClick={onOpenNotes}
                className="text-xs font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline cursor-pointer"
              >
                Open Notes &amp; Mistakes →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block min-w-0">
              <span className="text-xs font-medium text-slate-700 dark:text-[#B8C7CC]">Subject</span>
              <select
                value={noteSubject}
                onChange={(e) => setNoteSubject(e.target.value as SubjectId)}
                className="mt-1 w-full max-w-full min-w-0 px-3 py-2 text-xs sm:text-sm border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              >
                {BCS_SUBJECTS.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.nameBn} ({sub.nameEn})
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-slate-700 dark:text-[#B8C7CC]">
                Note Title
              </span>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder={`[${activePaper.shortLabel} · p.${activePage}] Key Rule / Reference`}
                className="mt-1 w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-700 dark:text-[#B8C7CC]">
              Summary / Explanation / Mnemonic
            </span>
            <textarea
              rows={3}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write the key formula, article, literary fact, or tricky exception from this model test..."
              className="mt-1 w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs">
              {noteError && <span className="text-rose-700 dark:text-[#FB7185]">{noteError}</span>}
              {noteSavedToast && (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-[#00ED64]">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {noteSavedToast}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNoteOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-900 dark:hover:text-[#E8EDEB] cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={noteSaving}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold disabled:opacity-50 transition-colors cursor-pointer"
              >
                {noteSaving ? 'Saving...' : 'Save Note'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Subject Quick-Jump Index + Page Controls */}
      <section className="bg-[#EFF3EE] dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#1C3442] rounded-2xl p-4 space-y-3.5 shadow-[0_6px_24px_-14px_rgba(15,23,42,0.06)] dark:shadow-none">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-[#E8EDEB] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-700 dark:text-[#38BDF8]" aria-hidden="true" />
              <span>Subject Quick-Jump ({activePaper.shortLabel})</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-0.5">
              Click any BCS subject section to jump straight to its questions and solutions inside the PDF.
            </p>
          </div>

          {/* Page Stepper & Direct Jump */}
          <form onSubmit={handlePageSubmit} className="flex flex-wrap items-center gap-1.5 max-w-full min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => jumpToPage(1)}
              title="Jump to Cover Page (Page 1)"
              className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] text-xs font-medium text-slate-700 dark:text-[#E8EDEB] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>p.1</span>
            </button>
            <button
              type="button"
              onClick={() => jumpToPage(activePage - 1)}
              disabled={activePage <= 1}
              aria-label="Previous PDF page"
              className="w-8 h-8 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] disabled:opacity-40 text-slate-800 dark:text-[#E8EDEB] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <div className="inline-flex items-center gap-1 text-xs font-mono-tabular text-slate-700 dark:text-[#E8EDEB]">
              <span>Page</span>
              <input
                type="number"
                min={1}
                max={activePaper.totalPages}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                aria-label="PDF Page Number"
                className="w-14 h-8 px-2 text-center rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] font-mono-tabular text-xs focus:outline-none focus:ring-2 focus:ring-sky-600 dark:focus:ring-[#00ED64]"
              />
              <span className="text-slate-500 dark:text-[#8899A0]">/ {activePaper.totalPages}</span>
            </div>
            <button
              type="submit"
              className="h-8 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold cursor-pointer"
            >
              Go
            </button>
            <button
              type="button"
              onClick={() => jumpToPage(activePage + 1)}
              disabled={activePage >= activePaper.totalPages}
              aria-label="Next PDF page"
              className="w-8 h-8 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] disabled:opacity-40 text-slate-800 dark:text-[#E8EDEB] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* 10 BCS Subjects Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {activePaper.sections.map((section, idx) => {
            const subject = SUBJECT_MAP[section.subjectId];
            const nextSection = activePaper.sections[idx + 1];
            const isSectionActive =
              activePage >= section.page &&
              (!nextSection || activePage < nextSection.page);

            return (
              <button
                key={section.subjectId}
                type="button"
                onClick={() => jumpToPage(section.page)}
                className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                  isSectionActive
                    ? 'border-sky-600 bg-sky-50 text-sky-950 ring-1 ring-sky-500/25 dark:border-[#00ED64] dark:bg-[#023430] dark:text-[#E3FCF7] dark:ring-[#00ED64]/20'
                    : 'border-[#CBD4CC] bg-[#E2E8E3]/75 hover:bg-[#DFE6E0] text-slate-800 dark:border-[#244252] dark:bg-[#112733] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
                }`}
              >
                <div className="text-xs font-bold truncate">
                  {subject?.nameBn ?? section.subjectId}
                </div>
                <div
                  className={`mt-0.5 flex items-center justify-between text-[11px] font-mono-tabular ${
                    isSectionActive
                      ? 'text-sky-800 dark:text-[#00ED64]'
                      : 'text-slate-600 dark:text-[#8899A0]'
                  }`}
                >
                  <span>{section.questionRange}</span>
                  <span className="font-semibold">p.{section.page}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Embedded PDF Document Reader */}
      <section className="bg-[#EFF3EE] dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#1C3442] rounded-2xl overflow-hidden shadow-[0_6px_24px_-14px_rgba(15,23,42,0.08)] dark:shadow-none">
        <div className="px-4 py-2.5 border-b border-[#CBD4CC] dark:border-[#1C3442] bg-[#E2E8E3]/90 dark:bg-[#112733] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-700 dark:text-[#E8EDEB] min-w-0">
            <FileText className="w-4 h-4 text-sky-700 dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
            <span className="font-semibold truncate">{activePaper.title}</span>
            <span className="hidden sm:inline text-slate-400 dark:text-[#8899A0]">·</span>
            <span className="hidden sm:inline font-mono-tabular text-slate-600 dark:text-[#8899A0]">
              Page {activePage} of {activePaper.totalPages} ({SUBJECT_MAP[currentSubjectId]?.nameBn})
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={activePaper.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-600 dark:text-[#B8C7CC] hover:text-slate-900 dark:hover:text-[#00ED64] hover:underline"
            >
              <span>Original S3 Source</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Helpful mobile fallback strip (mobile WebViews often open PDF externally) */}
        <div className="md:hidden px-4 py-3 bg-sky-50/80 dark:bg-[#112733] border-b border-[#CBD4CC] dark:border-[#1C3442] flex items-center justify-between gap-2">
          <p className="text-[11px] text-slate-700 dark:text-[#B8C7CC]">
            On mobile browsers, open or download the PDF directly if the inline preview does not scroll.
          </p>
          <a
            href={`${activePaper.sourceUrl}#page=${activePage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-3 py-1.5 rounded-lg bg-sky-700 dark:bg-[#00ED64] text-white dark:text-[#001E2B] text-[11px] font-semibold"
          >
            Open p.{activePage}
          </a>
        </div>

        <div className="w-full h-[56dvh] min-h-[360px] sm:h-[640px] lg:h-[780px] bg-[#DFE6E0] dark:bg-[#001E2B]">
          <iframe
            key={`${activePaper.id}-${viewerRevision}`}
            src={pdfEmbedUrl}
            title={activePaper.title}
            className="w-full h-full border-0"
          />
        </div>
      </section>
    </div>
  );
}
