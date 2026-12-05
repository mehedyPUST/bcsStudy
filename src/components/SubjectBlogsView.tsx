'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  Atom,
  BookOpen,
  BookOpenCheck,
  Bookmark,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Feather,
  FilePlus2,
  FolderTree,
  Globe,
  HeartHandshake,
  Landmark,
  Languages,
  LayoutGrid,
  List,
  ListTree,
  Loader2,
  Mountain,
  Printer,
  Search,
  Sparkles,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import { AnswerFreshnessPanel } from '@/src/components/AnswerFreshnessPanel';
import {
  McqEditorModal,
  type McqEditorSavePayload,
} from '@/src/components/McqEditorModal';
import { McqTrashConfirmModal } from '@/src/components/McqTrashConfirmModal';
import { RichTextWithLinks } from '@/src/components/RichTextWithLinks';
import {
  OPTION_LABELS,
  ShonarBanglaText,
  resolveOptionIndexFromAnswer,
  stripMcqOptionPrefix,
} from '@/src/components/ShonarBanglaText';
import { useAuth } from '@/src/contexts/AuthContext';
import {
  BLOG_META_MAP,
  BLOG_POSTS_META,
  BLOG_SUBJECTS,
  BLOG_SUBJECT_MAP,
  BLOG_TOTAL_COUNT,
  getCachedSubjectBlogs,
  loadSubjectBlogs,
  mapBlogSlugToTopicModuleId,
  type BlogBlock,
  type InlineRun,
  type SubjectBlogMeta,
  type SubjectBlogPost,
} from '@/src/data/subjectBlogs';
import {
  mergeVerificationIntoExplanation,
  mergeVerificationResult,
  moveQuestionToTrash,
  saveBankQuestion,
  saveStudyNote,
} from '@/src/lib/bcsStore';
import {
  readBlogProgressMap,
  subscribeBlogProgress,
  updateBlogProgress,
  type BlogProgressEntry,
} from '@/src/lib/blogProgress';
import {
  BLOG_DOMAIN_TRACKS,
  COMPREHENSIVE_GUIDE_IDS,
  classifyBlogTheme,
  getBlogChapterNumber,
  getBlogSyllabusRank,
  getBlogTrackId,
  getSubjectThemeRules,
  type BlogDomainTrack,
} from '@/src/lib/blogCatalogOrganization';
import { getDhakaDateKey } from '@/src/lib/validation';
import type { BlogsRouteState, BlogStatusFilter } from '@/src/lib/workspaceRoutes';
import type {
  AnswerVerificationResult,
  McqQuestion,
  QuestionProgressRecord,
  SubjectId,
  VerificationMode,
} from '@/src/types/bcs';

interface SubjectBlogsViewProps {
  routeState?: BlogsRouteState;
  questionOverrides?: Record<string, McqQuestion>;
  questionProgress?: Record<string, QuestionProgressRecord>;
  onUrlSync?: (next: BlogsRouteState, options?: { replace?: boolean }) => void;
  onOpenTopicBank?: (topicId: string) => void;
}

type FontScale = 'sm' | 'md' | 'lg';
type BlogSortMode = 'syllabus' | 'deepest' | 'quickest' | 'newest';
type BlogCatalogViewMode = 'list' | 'grid';

function getBlogSubjectIcon(slug: string) {
  switch (slug) {
    case 'bangla-literature':
    case 'english-literature':
      return Feather;
    case 'bangla-grammar':
      return Languages;
    case 'english-grammar':
      return BookOpen;
    case 'bangladesh-affairs':
      return Landmark;
    case 'international-affairs':
      return Globe;
    case 'daily-science':
      return Atom;
    case 'mathematics':
      return Calculator;
    case 'computer-ict':
      return Cpu;
    case 'geography-environment':
      return Mountain;
    case 'ethics-governance':
      return HeartHandshake;
    default:
      return BookOpen;
  }
}

function InlineRuns({ runs }: { runs: InlineRun[] }) {
  return (
    <>
      {runs.map((run, idx) => {
        if (typeof run === 'string') {
          return <React.Fragment key={idx}>{run}</React.Fragment>;
        }
        const content = run.t;
        if (run.href) {
          return (
            <a
              key={idx}
              href={run.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline decoration-emerald-600/50 dark:decoration-[#00ED64]/60 underline-offset-2 text-emerald-800 dark:text-[#00ED64] hover:text-emerald-950 dark:hover:text-[#19F576] ${
                run.b ? 'font-semibold' : ''
              } ${run.i ? 'italic' : ''}`}
            >
              {content}
            </a>
          );
        }
        if (run.b && run.i) {
          return (
            <strong key={idx} className="font-semibold italic text-slate-950 dark:text-[#E8EDEB]">
              {content}
            </strong>
          );
        }
        if (run.b) {
          return (
            <strong key={idx} className="font-semibold text-slate-950 dark:text-[#E8EDEB]">
              {content}
            </strong>
          );
        }
        if (run.i) {
          return (
            <em key={idx} className="italic">
              {content}
            </em>
          );
        }
        return <React.Fragment key={idx}>{content}</React.Fragment>;
      })}
    </>
  );
}

function BlogInlineQuiz({
  quizId,
  subjectId,
  postTitle,
  question,
  source,
  options,
  answer,
  overrideQuestion,
  onNotify,
}: {
  quizId: string;
  subjectId: SubjectId;
  postTitle: string;
  question: string;
  source?: string;
  options: string[];
  answer: string;
  overrideQuestion?: McqQuestion;
  onNotify?: (type: 'ok' | 'err', text: string) => void;
}) {
  const { user } = useAuth();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [showExplanation, setShowExplanation] = useState<boolean | null>(null);

  const [verifyResult, setVerifyResult] = useState<AnswerVerificationResult | undefined>(undefined);
  const [verifyLoadingMode, setVerifyLoadingMode] = useState<VerificationMode | null>(null);
  const [verifyLastMode, setVerifyLastMode] = useState<VerificationMode>('verify');
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [applyingVerify, setApplyingVerify] = useState(false);
  const [appliedVerify, setAppliedVerify] = useState(false);
  const [addingExplanation, setAddingExplanation] = useState(false);
  const [addedExplanation, setAddedExplanation] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const mcqQuestion = useMemo<McqQuestion>(() => {
    if (overrideQuestion) return overrideQuestion;
    const cleanOpts = [0, 1, 2, 3].map(
      (i) => stripMcqOptionPrefix(options[i] ?? '') || (options[i] ?? `Option ${OPTION_LABELS[i]}`)
    ) as [string, string, string, string];
    const correctIndex = resolveOptionIndexFromAnswer(options, answer, 0);
    return {
      id: quizId,
      subjectId,
      question,
      options: cleanOpts,
      correctIndex,
      explanation: `সঠিক উত্তর: (${OPTION_LABELS[correctIndex]}) ${cleanOpts[correctIndex]}`,
      source: source || 'বিষয়ভিত্তিক ব্লগ অনুশীলনী',
      bcsBatch: `Blog: ${postTitle}`.slice(0, 80),
      batchGroup: 'custom',
      isCustom: false,
      inDatabase: false,
    };
  }, [overrideQuestion, quizId, subjectId, postTitle, question, source, options, answer]);

  const handleCheckLatest = async (mode: VerificationMode = 'verify') => {
    if (!user || verifyLoadingMode) return;
    setVerifyLoadingMode(mode);
    setVerifyLastMode(mode);
    setVerifyError(null);
    if (mode !== 'short_note') {
      setAppliedVerify(false);
    }
    setAddedExplanation(false);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/groq/verify-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode,
          question: mcqQuestion.question,
          options: mcqQuestion.options,
          currentCorrectIndex: mcqQuestion.correctIndex,
          explanation: mcqQuestion.explanation,
          bcsBatch: mcqQuestion.bcsBatch,
          source: mcqQuestion.source,
          updatedNote: mcqQuestion.updatedNote,
          subjectId: mcqQuestion.subjectId,
        }),
      });
      const data = (await res.json()) as AnswerVerificationResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Verification failed (HTTP ${res.status}).`);
      }
      setVerifyResult((prev) => mergeVerificationResult(prev, data));
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Could not verify answer.');
    } finally {
      setVerifyLoadingMode(null);
    }
  };

  const handleApplyVerification = async () => {
    if (!user || !verifyResult) return;
    setApplyingVerify(true);
    try {
      const updatedNote = `[সর্বশেষ যাচাইকৃত ${getDhakaDateKey()}] ${verifyResult.latestFacts}`;
      await saveBankQuestion(user.uid, {
        id: mcqQuestion.id,
        subjectId: mcqQuestion.subjectId,
        bcsBatch: (mcqQuestion.bcsBatch || 'Blog Quiz').slice(0, 80),
        batchGroup: 'custom',
        question: mcqQuestion.question,
        options: mcqQuestion.options,
        correctIndex: verifyResult.suggestedCorrectIndex,
        explanation: mcqQuestion.explanation,
        source: mcqQuestion.source || 'বিষয়ভিত্তিক ব্লগ',
        updatedNote,
        isCustom: false,
        existsInDb: Boolean(mcqQuestion.inDatabase),
      });
      setAppliedVerify(true);
      onNotify?.('ok', 'হালনাগাদ উত্তর প্রশ্ন ব্যাংকে সংরক্ষিত হয়েছে।');
    } catch (err) {
      onNotify?.('err', err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি।');
    } finally {
      setApplyingVerify(false);
    }
  };

  const handleAddToExplanation = async () => {
    if (!user || !verifyResult) return;
    setAddingExplanation(true);
    try {
      const merged = mergeVerificationIntoExplanation(
        mcqQuestion.explanation,
        verifyResult,
        getDhakaDateKey()
      );
      await saveBankQuestion(user.uid, {
        id: mcqQuestion.id,
        subjectId: mcqQuestion.subjectId,
        bcsBatch: (mcqQuestion.bcsBatch || 'Blog Quiz').slice(0, 80),
        batchGroup: 'custom',
        question: mcqQuestion.question,
        options: mcqQuestion.options,
        correctIndex: mcqQuestion.correctIndex,
        explanation: merged,
        source: mcqQuestion.source || 'বিষয়ভিত্তিক ব্লগ',
        updatedNote: mcqQuestion.updatedNote ?? '',
        isCustom: false,
        existsInDb: Boolean(mcqQuestion.inDatabase),
      });
      setAddedExplanation(true);
      setShowExplanation(true);
      onNotify?.('ok', 'নতুন তথ্য ব্যাখ্যায় যুক্ত হয়েছে।');
    } catch (err) {
      onNotify?.('err', err instanceof Error ? err.message : 'ব্যাখ্যায় যুক্ত করা যায়নি।');
    } finally {
      setAddingExplanation(false);
    }
  };

  const handleSaveEdit = async (payload: McqEditorSavePayload) => {
    if (!user) return;
    setEditBusy(true);
    setEditError(null);
    try {
      await saveBankQuestion(user.uid, {
        id: mcqQuestion.id,
        subjectId: payload.subjectId,
        bcsBatch: (mcqQuestion.bcsBatch || 'Blog Quiz').slice(0, 80),
        batchGroup: 'custom',
        question: payload.question,
        options: payload.options,
        correctIndex: payload.correctIndex,
        explanation: payload.explanation,
        source: payload.source || mcqQuestion.source || 'বিষয়ভিত্তিক ব্লগ',
        updatedNote: payload.updatedNote,
        isCustom: false,
        existsInDb: Boolean(mcqQuestion.inDatabase),
      });
      setEditOpen(false);
      onNotify?.('ok', 'প্রশ্নটি আপডেট ও সংরক্ষণ করা হয়েছে।');
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'আপডেট সেভ করা যায়নি।');
    } finally {
      setEditBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!user) return;
    setDeleteBusy(true);
    try {
      await moveQuestionToTrash(user.uid, mcqQuestion.id, mcqQuestion.subjectId);
      setDeleteOpen(false);
      onNotify?.('ok', 'প্রশ্নটি Trash-এ সরানো হয়েছে।');
    } catch (err) {
      onNotify?.('err', err instanceof Error ? err.message : 'Trash-এ সরানো যায়নি।');
    } finally {
      setDeleteBusy(false);
    }
  };

  const explanationVisible = showExplanation ?? revealed;

  return (
    <div className="my-5 p-4 sm:p-5 rounded-xl border border-slate-200/90 dark:border-[#1C3442] bg-slate-50/75 dark:bg-[#112733]/70 flex flex-col gap-3 font-sans">
      <div className="contents sm:flex sm:flex-wrap sm:items-start sm:justify-between sm:gap-2">
        <div className="order-1 sm:order-none space-y-1 min-w-0 flex-1">
          <div className="text-[11px] font-medium text-slate-500 dark:text-[#8899A0]">
            অনুশীলনী প্রশ্ন{mcqQuestion.source ? ` · ${mcqQuestion.source}` : ''}
          </div>
          <p className="font-semibold text-slate-900 dark:text-[#E8EDEB] leading-relaxed">
            <ShonarBanglaText text={mcqQuestion.question} />
          </p>
        </div>

        <div className="no-print order-4 sm:order-none bcs-slide-bar sm:flex-wrap gap-1.5 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => setShowExplanation(!explanationVisible)}
            className="min-h-[40px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg sm:rounded-md border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#0B2230] text-xs font-medium text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] cursor-pointer whitespace-nowrap"
          >
            {explanationVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
            <span>{explanationVisible ? 'লুকান' : 'ব্যাখ্যা'}</span>
          </button>

          <button
            type="button"
            disabled={Boolean(verifyLoadingMode)}
            onClick={() => void handleCheckLatest('verify')}
            title="Verify latest accuracy against web sources"
            className="min-h-[40px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg sm:rounded-md border border-emerald-300/80 dark:border-[#00684A] bg-emerald-50/90 dark:bg-[#023430] text-xs font-medium text-emerald-900 dark:text-[#00ED64] hover:bg-emerald-100 dark:hover:bg-[#03473F] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3 h-3" />
            <span>{verifyLoadingMode === 'verify' ? 'যাচাই...' : 'Verify'}</span>
          </button>

          <button
            type="button"
            disabled={Boolean(verifyLoadingMode)}
            onClick={() => void handleCheckLatest('short_note')}
            title="Generate job-exam short note and related topics"
            className="min-h-[40px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg sm:rounded-md border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#0B2230] text-xs font-medium text-slate-700 dark:text-[#E8EDEB] hover:bg-emerald-50/70 hover:text-emerald-950 hover:border-emerald-300 dark:hover:bg-[#18384A] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3 h-3 text-emerald-700 dark:text-[#00ED64]" />
            <span>{verifyLoadingMode === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditError(null);
              setEditOpen(true);
            }}
            className="min-h-[40px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg sm:rounded-md border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#0B2230] text-xs font-medium text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] cursor-pointer whitespace-nowrap"
          >
            <Edit3 className="w-3 h-3" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="min-h-[40px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg sm:rounded-md border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#0B2230] text-xs font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-rose-700 hover:border-rose-300 hover:bg-rose-50 dark:hover:text-[#FB7185] dark:hover:border-[#FB7185]/60 dark:hover:bg-[#2D1419] cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <div className="order-2 sm:order-none grid grid-cols-1 sm:grid-cols-2 gap-2">
        {mcqQuestion.options.map((opt, idx) => {
          const isPicked = selectedIdx === idx;
          const isCorrectOption = mcqQuestion.correctIndex === idx;
          let optionBtnCls =
            'bg-white border-slate-200 text-slate-800 hover:border-emerald-400 dark:bg-[#0B2230] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:border-[#00ED64]/60';
          if (revealed) {
            if (isCorrectOption) {
              optionBtnCls =
                'bg-emerald-50 border-emerald-500 text-emerald-950 dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#E3FCF7] font-medium';
            } else if (isPicked && !isCorrectOption) {
              optionBtnCls =
                'bg-rose-50 border-rose-500 text-rose-950 dark:bg-[#2D1419] dark:border-[#FB7185] dark:text-[#FFE4E6]';
            }
          } else if (isPicked) {
            optionBtnCls =
              'bg-emerald-50 border-emerald-500 text-emerald-950 dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#E3FCF7] font-medium';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSelectedIdx(idx);
                setRevealed(true);
                setShowExplanation(null);
              }}
              className={`min-h-[44px] text-left px-3.5 py-2.5 rounded-lg border text-sm flex items-baseline gap-2 transition-colors cursor-pointer ${optionBtnCls}`}
            >
              <span className="font-shonar-bangla text-[16px] font-semibold shrink-0">
                ({OPTION_LABELS[idx]})
              </span>
              <span className="font-shonar-bangla text-[16px] leading-relaxed">
                <ShonarBanglaText text={opt} />
              </span>
            </button>
          );
        })}
      </div>

      <div className="order-3 sm:order-none flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => {
            const next = !revealed;
            setRevealed(next);
            setShowExplanation(null);
            if (!next) {
              setSelectedIdx(null);
            }
          }}
          className="min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg border border-slate-300/90 dark:border-[#244252] bg-white dark:bg-[#0B2230] text-xs font-medium text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] transition-colors cursor-pointer whitespace-nowrap"
        >
          {revealed ? 'উত্তর লুকান' : 'উত্তর দেখুন'}
        </button>
        {revealed && (
          <div className="text-xs sm:text-sm font-semibold text-emerald-800 dark:text-[#00ED64]">
            সঠিক উত্তর:{' '}
            <span className="font-shonar-bangla text-[15px] sm:text-[16px]">
              ({OPTION_LABELS[mcqQuestion.correctIndex]}) {mcqQuestion.options[mcqQuestion.correctIndex]}
            </span>
          </div>
        )}
      </div>

      <div className="order-5 sm:order-none space-y-3 empty:hidden">
        {explanationVisible && (mcqQuestion.explanation || mcqQuestion.updatedNote) && (
          <div className="p-3.5 rounded-xl bg-emerald-50/55 dark:bg-[#023430]/75 border border-emerald-200/80 dark:border-[#00684A] space-y-1.5 text-xs sm:text-[13.5px] text-slate-800 dark:text-[#E3FCF7] leading-relaxed">
            {mcqQuestion.explanation && (
              <p>
                <span className="font-semibold text-slate-950 dark:text-[#00ED64]">ব্যাখ্যা: </span>
                <RichTextWithLinks text={mcqQuestion.explanation} kind="link" />
              </p>
            )}
            {mcqQuestion.updatedNote && (
              <p className="pt-1 border-t border-emerald-200/80 dark:border-[#00684A]">
                <span className="font-semibold text-slate-950 dark:text-[#00ED64]">
                  Updated Note:{' '}
                </span>
                <RichTextWithLinks text={mcqQuestion.updatedNote} kind="link" />
              </p>
            )}
          </div>
        )}

        <AnswerFreshnessPanel
          question={mcqQuestion}
          result={verifyResult}
          loading={Boolean(verifyLoadingMode)}
          loadingMode={verifyLoadingMode}
          error={verifyError}
          applying={applyingVerify}
          applied={appliedVerify}
          addingToExplanation={addingExplanation}
          addedToExplanation={addedExplanation}
          onRetry={() => void handleCheckLatest(verifyLastMode)}
          onApplyUpdate={() => void handleApplyVerification()}
          onAddToExplanation={() => void handleAddToExplanation()}
        />
      </div>

      <McqEditorModal
        open={editOpen}
        initialValues={{
          id: mcqQuestion.id,
          subjectId: mcqQuestion.subjectId,
          bcsBatch: mcqQuestion.bcsBatch,
          batchGroup: mcqQuestion.batchGroup,
          question: mcqQuestion.question,
          options: mcqQuestion.options,
          correctIndex: mcqQuestion.correctIndex,
          explanation: mcqQuestion.explanation,
          source: mcqQuestion.source,
          updatedNote: mcqQuestion.updatedNote ?? '',
        }}
        hideBatchFields
        busy={editBusy}
        error={editError}
        onClose={() => !editBusy && setEditOpen(false)}
        onSave={handleSaveEdit}
      />

      <McqTrashConfirmModal
        open={deleteOpen}
        mode="trash"
        questionText={mcqQuestion.question}
        busy={deleteBusy}
        onClose={() => !deleteBusy && setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

function BlogImageFigure({ src, alt }: { src: string; alt: string }) {
  const [hidden, setHidden] = useState(false);
  if (hidden || !src) return null;
  return (
    <figure className="my-5 rounded-xl overflow-hidden border border-slate-200/80 dark:border-[#1C3442] bg-slate-50 dark:bg-[#0B2230]">
      <img
        src={src}
        alt={alt || 'বিষয়ভিত্তিক ব্লগ চিত্র'}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setHidden(true)}
        className="w-full max-h-[420px] object-contain mx-auto"
      />
      {alt && (
        <figcaption className="px-4 py-2 text-xs text-slate-500 dark:text-[#8899A0] border-t border-slate-200/70 dark:border-[#1C3442] text-center">
          {alt}
        </figcaption>
      )}
    </figure>
  );
}

export function SubjectBlogsView({
  routeState,
  questionOverrides = {},
  questionProgress = {},
  onUrlSync,
  onOpenTopicBank,
}: SubjectBlogsViewProps) {
  const { user } = useAuth();
  const uid = user?.uid ?? '';

  const [subjectSlug, setSubjectSlug] = useState<string>(routeState?.subjectSlug || 'all');
  const [activePostId, setActivePostId] = useState<string | null>(routeState?.postId ?? null);
  const [statusFilter, setStatusFilter] = useState<BlogStatusFilter>(
    routeState?.statusFilter ?? 'all'
  );
  const [onlyTables, setOnlyTables] = useState<boolean>(routeState?.onlyTables ?? false);
  const [searchQuery, setSearchQuery] = useState<string>(routeState?.query ?? '');
  const [themeFilter, setThemeFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<BlogSortMode>('syllabus');
  const [viewMode, setViewMode] = useState<BlogCatalogViewMode>('list');
  const [allSubjectsOpen, setAllSubjectsOpen] = useState<boolean>(false);
  const [mobileDirectoryOpen, setMobileDirectoryOpen] = useState<boolean>(false);
  const [page, setPage] = useState<number>(0);

  const [progressMap, setProgressMap] = useState<Record<string, BlogProgressEntry>>(() =>
    readBlogProgressMap(uid)
  );
  const [subjectPosts, setSubjectPosts] = useState<SubjectBlogPost[] | null>(null);
  const [loadingPost, setLoadingPost] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [tocQuery, setTocQuery] = useState<string>('');
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
  const [savingNote, setSavingNote] = useState<boolean>(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [readProgressPct, setReadProgressPct] = useState<number>(0);

  const articleRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!uid) {
      setProgressMap({});
      return;
    }
    setProgressMap(readBlogProgressMap(uid));
    return subscribeBlogProgress(uid, setProgressMap);
  }, [uid]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Sync from browser URL navigation
  useEffect(() => {
    if (!routeState) return;
    setSubjectSlug(routeState.subjectSlug || 'all');
    setActivePostId(routeState.postId ?? null);
    setStatusFilter(routeState.statusFilter ?? 'all');
    setOnlyTables(Boolean(routeState.onlyTables));
    setSearchQuery(routeState.query ?? '');
    setThemeFilter('all');
    setPage(0);
  }, [
    routeState?.subjectSlug,
    routeState?.postId,
    routeState?.statusFilter,
    routeState?.onlyTables,
    routeState?.query,
  ]);

  const emitUrlSync = (
    partial: Partial<BlogsRouteState>,
    options?: { replace?: boolean }
  ) => {
    if (!onUrlSync) return;
    onUrlSync(
      {
        subjectSlug: partial.subjectSlug ?? subjectSlug,
        postId: partial.postId !== undefined ? partial.postId : activePostId,
        statusFilter: partial.statusFilter ?? statusFilter,
        onlyTables: partial.onlyTables ?? onlyTables,
        query: partial.query ?? searchQuery,
      },
      options
    );
  };

  const activeMeta: SubjectBlogMeta | null = useMemo(
    () => (activePostId ? BLOG_META_MAP[activePostId] ?? null : null),
    [activePostId]
  );

  // Load full blocks JSON when an article is opened
  useEffect(() => {
    if (!activeMeta) {
      setSubjectPosts(null);
      setLoadingPost(false);
      setLoadError(null);
      return;
    }

    const cached = getCachedSubjectBlogs(activeMeta.subjectSlug);
    if (cached) {
      setSubjectPosts(cached);
      setLoadingPost(false);
      setLoadError(null);
      return;
    }

    let cancelled = false;
    setLoadingPost(true);
    setLoadError(null);
    loadSubjectBlogs(activeMeta.subjectSlug)
      .then((posts) => {
        if (!cancelled) {
          setSubjectPosts(posts);
          setLoadingPost(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSubjectPosts(null);
          setLoadError(err instanceof Error ? err.message : 'ব্লগ লোড করা যায়নি।');
          setLoadingPost(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeMeta, reloadTick]);

  const activeFullPost: SubjectBlogPost | null = useMemo(() => {
    if (!activeMeta || !subjectPosts) return null;
    return subjectPosts.find((p) => p.id === activeMeta.id) ?? null;
  }, [activeMeta, subjectPosts]);

  // Track reading scroll progress when viewing an article
  useEffect(() => {
    if (!activeFullPost) {
      setReadProgressPct(0);
      return;
    }
    const scroller = articleRef.current?.closest('.overflow-y-auto') as HTMLElement | null;
    const handleScroll = () => {
      if (scroller) {
        const max = scroller.scrollHeight - scroller.clientHeight;
        if (max <= 0) {
          setReadProgressPct(100);
          return;
        }
        setReadProgressPct(Math.min(100, Math.max(0, Math.round((scroller.scrollTop / max) * 100))));
      } else {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        if (max <= 0) {
          setReadProgressPct(100);
          return;
        }
        setReadProgressPct(Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))));
      }
    };
    handleScroll();
    const target = scroller ?? window;
    target.addEventListener('scroll', handleScroll, { passive: true });
    return () => target.removeEventListener('scroll', handleScroll);
  }, [activeFullPost]);

  const overallStats = useMemo(() => {
    let readCount = 0;
    let bookmarkedCount = 0;
    for (const meta of BLOG_POSTS_META) {
      const prog = progressMap[meta.id];
      if (prog?.isRead) readCount += 1;
      if (prog?.bookmarked) bookmarkedCount += 1;
    }
    return {
      total: BLOG_TOTAL_COUNT,
      readCount,
      bookmarkedCount,
      unreadCount: Math.max(0, BLOG_TOTAL_COUNT - readCount),
    };
  }, [progressMap]);

  const subjectReadCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const meta of BLOG_POSTS_META) {
      if (progressMap[meta.id]?.isRead) {
        map[meta.subjectSlug] = (map[meta.subjectSlug] ?? 0) + 1;
      }
    }
    return map;
  }, [progressMap]);

  const subjectThematicClusters = useMemo(() => {
    if (subjectSlug === 'all') return [];
    const rules = getSubjectThemeRules(subjectSlug);
    if (rules.length <= 1) return [];
    const subjectPostsList = BLOG_POSTS_META.filter((p) => p.subjectSlug === subjectSlug);
    const countMap = new Map<string, { total: number; read: number }>();
    for (const p of subjectPostsList) {
      const cluster = classifyBlogTheme(p);
      if (!cluster) continue;
      const cur = countMap.get(cluster.id) ?? { total: 0, read: 0 };
      cur.total += 1;
      if (progressMap[p.id]?.isRead) cur.read += 1;
      countMap.set(cluster.id, cur);
    }
    return rules
      .map((r, idx) => {
        const stats = countMap.get(r.id) ?? { total: 0, read: 0 };
        return {
          id: r.id,
          titleBn: r.titleBn,
          order: idx,
          total: stats.total,
          read: stats.read,
        };
      })
      .filter((c) => c.total > 0);
  }, [subjectSlug, progressMap]);

  const filteredPosts = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    const list = BLOG_POSTS_META.filter((p) => {
      if (subjectSlug !== 'all' && p.subjectSlug !== subjectSlug) return false;
      if (subjectSlug !== 'all' && themeFilter !== 'all') {
        const cl = classifyBlogTheme(p);
        if (!cl || cl.id !== themeFilter) return false;
      }
      const prog = progressMap[p.id];
      if (statusFilter === 'unread' && prog?.isRead) return false;
      if (statusFilter === 'read' && !prog?.isRead) return false;
      if (statusFilter === 'bookmarked' && !prog?.bookmarked) return false;
      if (onlyTables && !p.hasTables) return false;
      if (needle) {
        const subj = BLOG_SUBJECT_MAP[p.subjectSlug];
        const hay = `${p.title} ${p.excerpt} ${subj?.titleBn ?? ''} ${subj?.titleEn ?? ''}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    if (sortMode === 'deepest') {
      return [...list].sort((a, b) => b.wordCount - a.wordCount);
    }
    if (sortMode === 'quickest') {
      return [...list].sort((a, b) => a.wordCount - b.wordCount);
    }
    if (sortMode === 'newest') {
      return list;
    }

    // Default 'syllabus': logical curriculum progression grouped cleanly by theme (or subject)
    return [...list].sort((a, b) => {
      if (subjectSlug !== 'all') {
        const ca = classifyBlogTheme(a)?.order ?? 0;
        const cb = classifyBlogTheme(b)?.order ?? 0;
        if (ca !== cb) return ca - cb;
      }
      return getBlogSyllabusRank(a.id) - getBlogSyllabusRank(b.id);
    });
  }, [subjectSlug, themeFilter, statusFilter, onlyTables, searchQuery, sortMode, progressMap]);

  const pageSize = viewMode === 'list' ? 36 : 24;
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pagePosts = filteredPosts.slice(safePage * pageSize, (safePage + 1) * pageSize);

  const openPost = (meta: SubjectBlogMeta) => {
    setActivePostId(meta.id);
    setTocQuery('');
    setMobileTocOpen(false);
    emitUrlSync({ subjectSlug: meta.subjectSlug, postId: meta.id });
    const scroller = document.querySelector('main .overflow-y-auto');
    scroller?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closePost = () => {
    setActivePostId(null);
    setTocQuery('');
    setMobileTocOpen(false);
    emitUrlSync({ postId: null });
  };

  const handleToggleRead = (postId: string) => {
    if (!user) return;
    const current = Boolean(progressMap[postId]?.isRead);
    const optimistic: Record<string, BlogProgressEntry> = {
      ...progressMap,
      [postId]: {
        ...(progressMap[postId] ?? {}),
        isRead: !current,
        lastReadAt: !current ? Date.now() : progressMap[postId]?.lastReadAt,
      },
    };
    setProgressMap(optimistic);
    void updateBlogProgress(user.uid, postId, { isRead: !current }).catch((err) => {
      setProgressMap(progressMap);
      setToast({
        type: 'err',
        text: err instanceof Error ? err.message : 'ব্লগ অগ্রগতি সংরক্ষণ করা যায়নি।',
      });
    });
  };

  const handleToggleBookmark = (postId: string) => {
    if (!user) return;
    const current = Boolean(progressMap[postId]?.bookmarked);
    const optimistic: Record<string, BlogProgressEntry> = {
      ...progressMap,
      [postId]: {
        ...(progressMap[postId] ?? {}),
        bookmarked: !current,
      },
    };
    setProgressMap(optimistic);
    void updateBlogProgress(user.uid, postId, { bookmarked: !current }).catch((err) => {
      setProgressMap(progressMap);
      setToast({
        type: 'err',
        text: err instanceof Error ? err.message : 'বুকমার্ক সংরক্ষণ করা যায়নি।',
      });
    });
  };

  const handleSaveBlogToNotes = async (post: SubjectBlogPost) => {
    if (!user || savingNote) return;
    setSavingNote(true);
    try {
      const subj = BLOG_SUBJECT_MAP[post.subjectSlug];
      const sectionLines = post.toc.slice(0, 12).map((t) => `• ${t.text}`);
      const contentParts = [
        `বিষয়ভিত্তিক ব্লগ: ${subj?.titleBn ?? post.subjectSlug}`,
        post.excerpt,
        sectionLines.length > 0 ? `মূল আলোচ্য বিষয়:\n${sectionLines.join('\n')}` : '',
        post.sourceUrl ? `উৎস: ${post.sourceUrl}` : '',
      ].filter(Boolean);

      await saveStudyNote(user.uid, {
        subjectId: post.subjectId,
        title: post.title.slice(0, 120),
        content: contentParts.join('\n\n'),
        pinned: false,
      });
      setToast({
        type: 'ok',
        text: 'ব্লগ সারসংক্ষেপ Revision Notes-এ সংরক্ষিত হয়েছে।',
      });
    } catch (err) {
      setToast({
        type: 'err',
        text: err instanceof Error ? err.message : 'Revision Notes-এ সংরক্ষণ করা যায়নি।',
      });
    } finally {
      setSavingNote(false);
    }
  };

  const jumpToSection = (secId: string) => {
    setMobileTocOpen(false);
    const el = document.getElementById(`blog-sec-${secId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Sibling Prev / Next articles within same subject
  const { prevPostMeta, nextPostMeta } = useMemo(() => {
    if (!activeMeta) return { prevPostMeta: null, nextPostMeta: null };
    const sameSubject = BLOG_POSTS_META.filter(
      (p) => p.subjectSlug === activeMeta.subjectSlug
    );
    const idx = sameSubject.findIndex((p) => p.id === activeMeta.id);
    return {
      prevPostMeta: idx > 0 ? sameSubject[idx - 1] : null,
      nextPostMeta: idx >= 0 && idx < sameSubject.length - 1 ? sameSubject[idx + 1] : null,
    };
  }, [activeMeta]);

  // =========================================================================
  // READER VIEW (when an article is selected)
  // =========================================================================
  if (activeMeta) {
    const subjInfo = BLOG_SUBJECT_MAP[activeMeta.subjectSlug];
    const prog = progressMap[activeMeta.id];
    const isRead = Boolean(prog?.isRead);
    const isBookmarked = Boolean(prog?.bookmarked);
    const matchingTopicId = mapBlogSlugToTopicModuleId(activeMeta.subjectSlug);

    const proseSizeClass =
      fontScale === 'sm'
        ? 'text-[15.5px] leading-[1.78]'
        : fontScale === 'lg'
          ? 'text-[19px] leading-[1.88]'
          : 'text-[17px] leading-[1.82]';

    const filteredToc = (activeFullPost?.toc ?? []).filter((item) =>
      tocQuery.trim()
        ? item.text.toLowerCase().includes(tocQuery.trim().toLowerCase())
        : true
    );

    return (
      <div className="space-y-4 sm:space-y-5">
        {/* Hairline Reading Progress Bar */}
        <div
          aria-hidden="true"
          className="no-print sticky top-0 z-30 h-[3px] w-full bg-slate-200/70 dark:bg-[#112733] rounded-full overflow-hidden"
        >
          <div
            className="h-full bg-emerald-600 dark:bg-[#00ED64] origin-left transition-transform duration-150"
            style={{ transform: `scaleX(${readProgressPct / 100})` }}
          />
        </div>

        {/* Reader Top Action Bar */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-200/90 dark:border-[#1C3442]">
          <div className="bcs-slide-bar sm:flex-wrap gap-2 w-full sm:w-auto min-w-0">
            <button
              type="button"
              onClick={closePost}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300/90 dark:border-[#244252] bg-white dark:bg-[#112733] text-xs font-semibold text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ব্লগ তালিকা</span>
            </button>

            {onOpenTopicBank && (
              <button
                type="button"
                onClick={() => onOpenTopicBank(matchingTopicId)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-300 dark:border-[#00684A] bg-emerald-50/90 dark:bg-[#023430] text-xs font-semibold text-emerald-900 dark:text-[#00ED64] hover:bg-emerald-100 dark:hover:bg-[#00684A]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>এই বিষয়ের MCQ পড়ুন</span>
              </button>
            )}
          </div>

          <div className="bcs-slide-bar sm:flex-wrap gap-1.5 w-full sm:w-auto">
            {/* Font comfort control */}
            <div
              role="group"
              aria-label="Reading text size"
              className="inline-flex items-center p-0.5 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-slate-100/80 dark:bg-[#001E2B]"
            >
              {(
                [
                  { id: 'sm', label: 'A-' },
                  { id: 'md', label: 'A' },
                  { id: 'lg', label: 'A+' },
                ] as Array<{ id: FontScale; label: string }>
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setFontScale(s.id)}
                  className={`px-2.5 py-1.5 text-xs font-mono-tabular rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    fontScale === s.id
                      ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] shadow-xs dark:shadow-none'
                      : 'text-slate-600 dark:text-[#B8C7CC] hover:text-slate-900 dark:hover:text-[#E8EDEB]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {activeFullPost && activeFullPost.toc.length > 0 && (
              <button
                type="button"
                onClick={() => setMobileTocOpen((v) => !v)}
                className="lg:hidden min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300/90 dark:border-[#244252] bg-white dark:bg-[#112733] text-xs font-medium text-slate-800 dark:text-[#E8EDEB] cursor-pointer whitespace-nowrap shrink-0"
              >
                <ListTree className="w-3.5 h-3.5" aria-hidden="true" />
                <span>সূচিপত্র ({activeFullPost.toc.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleToggleRead(activeMeta.id)}
              aria-pressed={isRead}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isRead
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64] font-semibold'
                  : 'bg-white border-slate-300/90 text-slate-800 hover:bg-slate-100 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
              }`}
            >
              {isRead ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <BookOpenCheck className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isRead ? 'পঠিত' : 'পঠিত চিহ্নিত'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleBookmark(activeMeta.id)}
              aria-pressed={isBookmarked}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-50 border-amber-300 text-amber-950 dark:bg-[#29200A] dark:border-[#FFC010] dark:text-[#FEF3C7] font-semibold'
                  : 'bg-white border-slate-300/90 text-slate-800 hover:bg-slate-100 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isBookmarked ? 'সংরক্ষিত' : 'সংরক্ষণ'}</span>
            </button>

            {activeFullPost && user && (
              <button
                type="button"
                onClick={() => void handleSaveBlogToNotes(activeFullPost)}
                disabled={savingNote}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300/90 dark:border-[#244252] bg-white dark:bg-[#112733] text-xs font-medium text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{savingNote ? 'Saving…' : 'নোট করুন'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300/90 dark:border-[#244252] bg-white dark:bg-[#112733] text-xs font-medium text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Mobile Collapsible TOC Drawer */}
        {mobileTocOpen && activeFullPost && activeFullPost.toc.length > 0 && (
          <div className="no-print lg:hidden p-4 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-[#E8EDEB]">
                সূচিপত্র ({activeFullPost.toc.length})
              </h3>
              <button
                type="button"
                onClick={() => setMobileTocOpen(false)}
                aria-label="Close table of contents"
                className="p-2 rounded-lg text-slate-600 dark:text-[#8899A0] hover:bg-slate-100 dark:hover:bg-[#112733] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-1">
              {activeFullPost.toc.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => jumpToSection(t.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs text-slate-700 dark:text-[#B8C7CC] hover:bg-slate-100 dark:hover:bg-[#112733] truncate cursor-pointer ${
                    t.level === 3 ? 'pl-5' : t.level === 4 ? 'pl-8' : 'font-semibold dark:text-[#E8EDEB]'
                  }`}
                >
                  {t.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading / Error / Article Content Grid */}
        {loadingPost ? (
          <div className="p-14 text-center rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-700 dark:text-[#00ED64] mx-auto" />
            <p className="text-sm font-medium text-slate-800 dark:text-[#E8EDEB]">
              “{activeMeta.title}” লোড হচ্ছে…
            </p>
          </div>
        ) : loadError ? (
          <div className="p-10 text-center rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] space-y-3">
            <p className="text-sm font-medium text-rose-700 dark:text-[#FB7185]">{loadError}</p>
            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="px-4 py-2 rounded-lg bg-emerald-700 dark:bg-[#00ED64] text-white dark:text-[#001E2B] text-xs font-semibold cursor-pointer"
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : activeFullPost ? (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-6 items-start">
            {/* Main Editorial Prose Column */}
            <article
              ref={articleRef}
              className="bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-5 sm:p-8 lg:p-10"
            >
              <div className="max-w-[82ch] mx-auto">
                {/* Clean Unboxed Metadata Header */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-[#8899A0]">
                  <span className="text-emerald-800 dark:text-[#00ED64] font-semibold">
                    {subjInfo?.titleBn ?? activeFullPost.subjectSlug}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {activeFullPost.readingMinutes} মিনিট পাঠ
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {activeFullPost.wordCount.toLocaleString()} শব্দ
                  </span>
                  {activeFullPost.toc.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {activeFullPost.toc.length}টি পরিচ্ছেদ
                      </span>
                    </>
                  )}
                </div>

                <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-[#E8EDEB] leading-tight [text-wrap:balance]">
                  {activeFullPost.title}
                </h1>

                {activeFullPost.sourceUrl && (
                  <div className="mt-3 flex items-center gap-3 text-xs text-slate-500 dark:text-[#8899A0]">
                    <a
                      href={activeFullPost.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-emerald-800 dark:hover:text-[#00ED64] underline underline-offset-2"
                    >
                      <span>মূল আর্টিকেল সূত্র (w3classroom)</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                )}

                <hr className="my-6 border-slate-200 dark:border-[#1C3442]" />

                {/* Structured Article Blocks */}
                <div className={`font-shonar-bangla text-slate-800 dark:text-[#D5E0DE] space-y-4 ${proseSizeClass}`}>
                  {activeFullPost.blocks.map((block: BlogBlock, idx: number) => {
                    if (block.type === 'heading') {
                      if (block.level === 2) {
                        return (
                          <h2
                            key={idx}
                            id={`blog-sec-${block.id}`}
                            className="scroll-mt-16 pt-4 font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-[#E8EDEB] border-b border-slate-200/80 dark:border-[#1C3442] pb-2"
                          >
                            {block.text}
                          </h2>
                        );
                      }
                      if (block.level === 3) {
                        return (
                          <h3
                            key={idx}
                            id={`blog-sec-${block.id}`}
                            className="scroll-mt-16 pt-3 font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-[#E8EDEB]"
                          >
                            {block.text}
                          </h3>
                        );
                      }
                      return (
                        <h4
                          key={idx}
                          id={`blog-sec-${block.id}`}
                          className="scroll-mt-16 pt-2 font-display text-base sm:text-lg font-semibold text-emerald-900 dark:text-[#00ED64]"
                        >
                          {block.text}
                        </h4>
                      );
                    }

                    if (block.type === 'paragraph') {
                      return (
                        <p key={idx} className="whitespace-pre-line">
                          <InlineRuns runs={block.runs} />
                        </p>
                      );
                    }

                    if (block.type === 'list') {
                      const ListTag = block.ordered ? 'ol' : 'ul';
                      return (
                        <ListTag
                          key={idx}
                          className={`pl-5 space-y-2 ${
                            block.ordered ? 'list-decimal' : 'list-disc'
                          } marker:text-emerald-700 dark:marker:text-[#00ED64]`}
                        >
                          {block.items.map((itemRuns, liIdx) => (
                            <li key={liIdx} className="pl-1">
                              <InlineRuns runs={itemRuns} />
                            </li>
                          ))}
                        </ListTag>
                      );
                    }

                    if (block.type === 'blockquote') {
                      return (
                        <blockquote
                          key={idx}
                          className="my-5 p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-[#00684A] bg-slate-50/80 dark:bg-[#023430]/50 text-slate-800 dark:text-[#E8EDEB] whitespace-pre-line"
                        >
                          {block.text}
                        </blockquote>
                      );
                    }

                    if (block.type === 'table') {
                      return (
                        <div
                          key={idx}
                          className="my-5 rounded-xl border border-slate-200/90 dark:border-[#1C3442] overflow-hidden bg-white dark:bg-[#0B2230]"
                        >
                          {block.caption && (
                            <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#112733] border-b border-slate-200/80 dark:border-[#1C3442] font-sans text-xs sm:text-sm font-semibold text-slate-800 dark:text-[#E8EDEB]">
                              {block.caption}
                            </div>
                          )}
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm sm:text-[15px]">
                              {block.headers.length > 0 && (
                                <thead>
                                  <tr className="bg-slate-50/90 dark:bg-[#112733] border-b border-slate-200 dark:border-[#244252]">
                                    {block.headers.map((h, hIdx) => (
                                      <th
                                        key={hIdx}
                                        className="px-3.5 py-2.5 font-sans font-semibold text-xs sm:text-sm text-slate-900 dark:text-[#E8EDEB] whitespace-nowrap"
                                      >
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                              )}
                              <tbody className="divide-y divide-slate-200/80 dark:divide-[#1C3442]">
                                {block.rows.map((row, rIdx) => (
                                  <tr
                                    key={rIdx}
                                    className="even:bg-slate-50/55 dark:even:bg-[#112733]/50"
                                  >
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className="px-3.5 py-2.5 align-top text-slate-800 dark:text-[#D5E0DE]"
                                      >
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    }

                    if (block.type === 'quiz') {
                      const quizId = `${activeFullPost.id}_q_${idx}`;
                      const prog = questionProgress[quizId];
                      if (prog?.trashed || prog?.purged) {
                        return null;
                      }
                      return (
                        <BlogInlineQuiz
                          key={quizId}
                          quizId={quizId}
                          subjectId={activeFullPost.subjectId}
                          postTitle={activeFullPost.title}
                          question={block.question}
                          source={block.source}
                          options={block.options}
                          answer={block.answer}
                          overrideQuestion={questionOverrides[quizId]}
                          onNotify={(type, text) => setToast({ type, text })}
                        />
                      );
                    }

                    if (block.type === 'image') {
                      return <BlogImageFigure key={idx} src={block.src} alt={block.alt} />;
                    }

                    return null;
                  })}
                </div>

                {/* Article End Bar: Mark Read + Topic Bank Link + Prev/Next */}
                <div className="no-print mt-10 pt-6 border-t border-slate-200 dark:border-[#1C3442] space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/90 dark:border-[#1C3442] bg-slate-50/80 dark:bg-[#0B2230]">
                    <div>
                      <div className="font-display text-sm font-bold text-slate-900 dark:text-[#E8EDEB]">
                        পড়া শেষ হয়েছে?
                      </div>
                      <p className="text-xs text-slate-600 dark:text-[#B8C7CC] mt-0.5">
                        ব্লগটি পঠিত চিহ্নিত করুন অথবা সরাসরি এই বিষয়ের MCQ অনুশীলন করুন।
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleRead(activeMeta.id)}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          isRead
                            ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                            : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
                        }`}
                      >
                        {isRead ? '✓ পঠিত সম্পন্ন' : 'পঠিত হিসেবে চিহ্নিত করুন'}
                      </button>
                      {onOpenTopicBank && (
                        <button
                          type="button"
                          onClick={() => onOpenTopicBank(matchingTopicId)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>MCQ অনুশীলন</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  {(prevPostMeta || nextPostMeta) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {prevPostMeta ? (
                        <button
                          type="button"
                          onClick={() => openPost(prevPostMeta)}
                          className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-[#1C3442] dark:bg-[#0B2230] hover:border-emerald-400 dark:hover:border-[#00ED64]/50 transition-colors cursor-pointer"
                        >
                          <div className="text-[11px] font-medium text-slate-500 dark:text-[#8899A0] flex items-center gap-1">
                            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>পূর্ববর্তী ব্লগ</span>
                          </div>
                          <div className="mt-1 font-display text-sm font-semibold text-slate-900 dark:text-[#E8EDEB] line-clamp-2">
                            {prevPostMeta.title}
                          </div>
                        </button>
                      ) : (
                        <div />
                      )}

                      {nextPostMeta && (
                        <button
                          type="button"
                          onClick={() => openPost(nextPostMeta)}
                          className="text-right p-3.5 rounded-xl border border-slate-200 dark:border-[#1C3442] dark:bg-[#0B2230] hover:border-emerald-400 dark:hover:border-[#00ED64]/50 transition-colors cursor-pointer"
                        >
                          <div className="text-[11px] font-medium text-slate-500 dark:text-[#8899A0] flex items-center justify-end gap-1">
                            <span>পরবর্তী ব্লগ</span>
                            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </div>
                          <div className="mt-1 font-display text-sm font-semibold text-slate-900 dark:text-[#E8EDEB] line-clamp-2">
                            {nextPostMeta.title}
                          </div>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </article>

            {/* Right Margin Rail: Sticky TOC + Quick Progress (Desktop) */}
            <aside className="no-print hidden lg:block sticky top-4 space-y-4">
              {activeFullPost.toc.length > 0 && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-[#E8EDEB]">
                      সূচিপত্র
                    </h3>
                    <span className="font-mono-tabular text-xs text-slate-500 dark:text-[#8899A0]">
                      {activeFullPost.toc.length}টি অংশ
                    </span>
                  </div>

                  {activeFullPost.toc.length > 10 && (
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 dark:text-[#8899A0] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={tocQuery}
                        onChange={(e) => setTocQuery(e.target.value)}
                        placeholder="অধ্যায় খুঁজুন…"
                        aria-label="Filter table of contents"
                        className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] dark:placeholder:text-[#8899A0] focus:outline-none focus:ring-1 focus:ring-emerald-600 dark:focus:ring-[#00ED64]"
                      />
                    </div>
                  )}

                  <nav
                    aria-label="Article sections"
                    className="max-h-[58vh] overflow-y-auto scrollbar-subtle space-y-0.5 pr-1"
                  >
                    {filteredToc.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => jumpToSection(t.id)}
                        className={`w-full text-left px-2 py-1.5 rounded-lg text-xs text-slate-700 dark:text-[#B8C7CC] hover:bg-slate-100 dark:hover:bg-[#132E3D] hover:text-emerald-900 dark:hover:text-[#00ED64] transition-colors truncate cursor-pointer ${
                          t.level === 3
                            ? 'pl-4'
                            : t.level === 4
                              ? 'pl-6 text-[11px]'
                              : 'font-semibold text-slate-900 dark:text-[#E8EDEB]'
                        }`}
                        title={t.text}
                      >
                        {t.text}
                      </button>
                    ))}
                  </nav>
                </div>
              )}

              <div className="p-4 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] space-y-2.5">
                <div className="text-xs font-medium text-slate-500 dark:text-[#8899A0]">
                  পঠন অগ্রগতি
                </div>
                <div className="flex items-center justify-between text-xs font-mono-tabular text-slate-800 dark:text-[#E8EDEB]">
                  <span>এই ব্লগ</span>
                  <span>{readProgressPct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-[#112733] overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 dark:bg-[#00ED64] transition-all"
                    style={{ width: `${readProgressPct}%` }}
                  />
                </div>
              </div>
            </aside>
          </div>
        ) : null}

        {toast && (
          <div
            role="status"
            className={`no-print fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-lg ${
              toast.type === 'ok'
                ? 'bg-emerald-800 border-emerald-700 text-white dark:bg-[#00ED64] dark:border-[#00ED64] dark:text-[#001E2B]'
                : 'bg-rose-700 border-rose-600 text-white dark:bg-[#2D1419] dark:border-[#FB7185]/60 dark:text-[#FFE4E6]'
            }`}
          >
            {toast.text}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // CATALOG / LIBRARY VIEW (3-Tier Syllabus Hierarchy)
  // =========================================================================
  const activeSubjectInfo = subjectSlug !== 'all' ? BLOG_SUBJECT_MAP[subjectSlug] : null;
  const activeTrackId: BlogDomainTrack['id'] | 'all' =
    subjectSlug === 'all' ? 'all' : getBlogTrackId(subjectSlug);
  const activeTrack =
    activeTrackId !== 'all'
      ? BLOG_DOMAIN_TRACKS.find((t) => t.id === activeTrackId) ?? null
      : null;

  const activeSubjectStats = useMemo(() => {
    if (!activeSubjectInfo) return null;
    const readCount = subjectReadCounts[activeSubjectInfo.slug] ?? 0;
    const pct =
      activeSubjectInfo.postCount > 0
        ? Math.round((readCount / activeSubjectInfo.postCount) * 100)
        : 0;
    const estMinutes = Math.max(1, Math.round(activeSubjectInfo.totalWords / 220));
    return { readCount, pct, estMinutes };
  }, [activeSubjectInfo, subjectReadCounts]);

  const comprehensiveGuides = useMemo(
    () =>
      COMPREHENSIVE_GUIDE_IDS.map((id) => BLOG_META_MAP[id]).filter(
        (m): m is SubjectBlogMeta => Boolean(m)
      ),
    []
  );

  const selectSubject = (nextSlug: string) => {
    setSubjectSlug(nextSlug);
    setThemeFilter('all');
    setPage(0);
    setAllSubjectsOpen(false);
    setMobileDirectoryOpen(false);
    emitUrlSync({ subjectSlug: nextSlug });
  };

  const selectTrack = (track: BlogDomainTrack) => {
    const firstSlug = track.subjectSlugs[0] ?? 'all';
    selectSubject(firstSlug);
  };

  const selectTheme = (nextTheme: string) => {
    setThemeFilter(nextTheme);
    setPage(0);
    setMobileDirectoryOpen(false);
  };

  const resetAllFilters = () => {
    setSubjectSlug('all');
    setThemeFilter('all');
    setStatusFilter('all');
    setOnlyTables(false);
    setSearchQuery('');
    setSortMode('syllabus');
    setPage(0);
    emitUrlSync({
      subjectSlug: 'all',
      statusFilter: 'all',
      onlyTables: false,
      query: '',
    });
  };

  // Group current page items logically by thematic chapter (when viewing a subject) or by subject (when viewing all)
  const groupedPageSections = useMemo(() => {
    const shouldGroup = sortMode === 'syllabus';
    if (!shouldGroup) {
      return [{ key: 'flat', label: '', posts: pagePosts }];
    }
    const sections: Array<{ key: string; label: string; posts: SubjectBlogMeta[] }> = [];
    for (const post of pagePosts) {
      let groupKey = post.subjectSlug;
      let groupLabel = BLOG_SUBJECT_MAP[post.subjectSlug]?.titleBn ?? post.subjectSlug;
      if (subjectSlug !== 'all') {
        const theme = classifyBlogTheme(post);
        if (theme) {
          groupKey = theme.id;
          groupLabel = `${String(theme.order + 1).padStart(2, '0')} · ${theme.titleBn}`;
        } else {
          groupKey = 'core';
          groupLabel = `${activeSubjectInfo?.titleBn ?? ''} · অধ্যায়সমূহ`;
        }
      } else {
        const track = BLOG_DOMAIN_TRACKS.find((t) => t.subjectSlugs.includes(post.subjectSlug));
        const subj = BLOG_SUBJECT_MAP[post.subjectSlug];
        groupLabel = track ? `${track.shortBn} — ${subj?.titleBn ?? ''}` : subj?.titleBn ?? '';
      }
      const last = sections[sections.length - 1];
      if (last && last.key === groupKey) {
        last.posts.push(post);
      } else {
        sections.push({ key: groupKey, label: groupLabel, posts: [post] });
      }
    }
    return sections;
  }, [pagePosts, sortMode, subjectSlug, activeSubjectInfo]);

  const showMasterGuidesSpotlight =
    subjectSlug === 'all' &&
    safePage === 0 &&
    !searchQuery.trim() &&
    statusFilter === 'all' &&
    !onlyTables &&
    sortMode === 'syllabus';

  const activeThemeLabel =
    themeFilter !== 'all'
      ? subjectThematicClusters.find((c) => c.id === themeFilter)?.titleBn ?? null
      : null;

  const renderDirectorySidebarBody = (inDrawer: boolean) => (
    <div className={inDrawer ? 'flex flex-col h-full min-h-0' : ''}>
      <div className="p-3.5 border-b border-slate-200 dark:border-[#1C3442] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FolderTree
            className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0"
            aria-hidden="true"
          />
          <span className="font-display text-sm font-bold text-slate-900 dark:text-[#E8EDEB] truncate">
            সিলেবাস ও বিষয় সূচি
          </span>
        </div>
        <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-[#8899A0] shrink-0">
          {overallStats.readCount}/{BLOG_TOTAL_COUNT}
        </span>
      </div>

      <nav
        aria-label="Blog syllabus directory"
        className={`p-2.5 space-y-3 overflow-y-auto overscroll-contain scrollbar-subtle ${
          inDrawer ? 'flex-1 min-h-0' : 'max-h-[calc(100vh-14rem)]'
        }`}
      >
        <button
          type="button"
          onClick={() => selectSubject('all')}
          aria-current={subjectSlug === 'all' ? 'true' : undefined}
          className={`w-full text-left px-3 py-2 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
            subjectSlug === 'all'
              ? 'bg-emerald-50/90 border-emerald-500 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
              : 'border-transparent text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-100/80 dark:hover:bg-[#112733]'
          }`}
        >
          <span className="text-xs font-semibold truncate">সব বিষয় (সমন্বিত)</span>
          <span className="font-mono-tabular text-[11px] font-semibold shrink-0">
            {BLOG_TOTAL_COUNT}
          </span>
        </button>

        {/* Thematic Sub-Chapters for active subject */}
        {subjectSlug !== 'all' && subjectThematicClusters.length > 1 && (
          <div className="pt-2 border-t border-slate-200/80 dark:border-[#1C3442] space-y-1">
            <div className="px-2 pb-1 text-[11px] font-semibold text-slate-500 dark:text-[#8899A0]">
              {activeSubjectInfo?.titleBn} · উপ-বিভাগ
            </div>
            <button
              type="button"
              onClick={() => selectTheme('all')}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                themeFilter === 'all'
                  ? 'bg-emerald-50/90 text-emerald-950 font-semibold dark:bg-[#023430] dark:text-[#00ED64]'
                  : 'text-slate-700 dark:text-[#B8C7CC] hover:bg-slate-100/80 dark:hover:bg-[#112733]'
              }`}
            >
              <span className="truncate">সব উপ-বিভাগ</span>
              <span className="font-mono-tabular text-[11px] shrink-0">
                {activeSubjectInfo?.postCount ?? 0}
              </span>
            </button>
            {subjectThematicClusters.map((cl) => {
              const active = themeFilter === cl.id;
              return (
                <button
                  key={cl.id}
                  type="button"
                  onClick={() => selectTheme(cl.id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? 'bg-emerald-50/90 text-emerald-950 font-semibold dark:bg-[#023430] dark:text-[#00ED64]'
                      : 'text-slate-700 dark:text-[#B8C7CC] hover:bg-slate-100/80 dark:hover:bg-[#112733]'
                  }`}
                >
                  <span className="truncate">
                    {String(cl.order + 1).padStart(2, '0')}. {cl.titleBn}
                  </span>
                  <span className="font-mono-tabular text-[11px] shrink-0 text-slate-500 dark:text-[#8899A0]">
                    {cl.read > 0 ? `${cl.read}/${cl.total}` : cl.total}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 5 BCS Syllabus Tracks -> 11 Subjects */}
        {BLOG_DOMAIN_TRACKS.map((track) => (
          <div
            key={track.id}
            className="pt-2 border-t border-slate-200/80 dark:border-[#1C3442] space-y-1"
          >
            <div className="px-2 pb-0.5 text-[11px] font-semibold text-slate-500 dark:text-[#8899A0]">
              {track.titleBn}
            </div>
            {track.subjectSlugs.map((slug) => {
              const subj = BLOG_SUBJECT_MAP[slug];
              if (!subj) return null;
              const Icon = getBlogSubjectIcon(subj.slug);
              const selected = subjectSlug === subj.slug;
              const readCount = subjectReadCounts[subj.slug] ?? 0;
              const pct = subj.postCount > 0 ? Math.round((readCount / subj.postCount) * 100) : 0;
              return (
                <button
                  key={subj.slug}
                  type="button"
                  onClick={() => selectSubject(subj.slug)}
                  aria-current={selected ? 'true' : undefined}
                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer group ${
                    selected
                      ? 'bg-emerald-50/90 border-emerald-500 dark:bg-[#023430] dark:border-[#00684A]'
                      : 'border-transparent hover:bg-slate-100/80 dark:hover:bg-[#112733]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          selected
                            ? 'text-emerald-700 dark:text-[#00ED64]'
                            : 'text-slate-500 dark:text-[#8899A0]'
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={`text-xs truncate ${
                          selected
                            ? 'font-semibold text-emerald-950 dark:text-[#00ED64]'
                            : 'font-medium text-slate-800 dark:text-[#E8EDEB]'
                        }`}
                      >
                        {subj.titleBn}
                      </span>
                    </span>
                    <span
                      className={`font-mono-tabular text-[11px] shrink-0 ${
                        selected
                          ? 'font-semibold text-emerald-900 dark:text-[#00ED64]'
                          : 'text-slate-500 dark:text-[#8899A0]'
                      }`}
                    >
                      {readCount > 0 ? `${readCount}/${subj.postCount}` : subj.postCount}
                    </span>
                  </div>
                  {pct > 0 && (
                    <div className="mt-1.5 h-1 rounded-full bg-slate-200/90 dark:bg-[#001E2B] overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 dark:bg-[#00ED64] transition-all"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Level 1: Masthead + 5-Track Syllabus Strip */}
      <header className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 pb-3 border-b border-slate-200/90 dark:border-[#1C3442]">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-[#E8EDEB] [text-wrap:balance]">
              বিষয়ভিত্তিক ব্লগ ও স্টাডি নোট
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#B8C7CC] mt-0.5">
              বিসিএস সিলেবাসের ৫টি প্রধান বিভাগ · {BLOG_SUBJECTS.length}টি বিষয় ·{' '}
              <span className="font-mono-tabular font-semibold text-slate-900 dark:text-[#E8EDEB]">
                {BLOG_TOTAL_COUNT.toLocaleString()}টি
              </span>{' '}
              অধ্যায়ভিত্তিক ব্লগ ও সারণি
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-3 text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0] shrink-0">
            <span>
              পঠিত:{' '}
              <strong className="text-slate-950 dark:text-[#00ED64]">
                {overallStats.readCount}
              </strong>{' '}
              / {overallStats.total}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              সংরক্ষিত:{' '}
              <strong className="text-slate-950 dark:text-[#E8EDEB]">
                {overallStats.bookmarkedCount}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setAllSubjectsOpen((v) => !v)}
              aria-expanded={allSubjectsOpen}
              className="inline-flex items-center gap-1.5 font-sans font-semibold text-emerald-800 dark:text-[#00ED64] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{allSubjectsOpen ? 'সব বিষয় বন্ধ করুন' : 'সব ১১টি বিষয় একসাথে দেখুন'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${allSubjectsOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Collapsible 5-Track Full Syllabus Overview */}
        {allSubjectsOpen && (
          <div className="p-4 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            {BLOG_DOMAIN_TRACKS.map((track) => (
              <div key={track.id} className="space-y-2">
                <div className="text-xs font-semibold text-slate-600 dark:text-[#8899A0] border-b border-slate-200/80 dark:border-[#1C3442] pb-1">
                  {track.shortBn}
                </div>
                <div className="space-y-1.5">
                  {track.subjectSlugs.map((slug) => {
                    const subj = BLOG_SUBJECT_MAP[slug];
                    if (!subj) return null;
                    const Icon = getBlogSubjectIcon(subj.slug);
                    const selected = subjectSlug === subj.slug;
                    const readCount = subjectReadCounts[subj.slug] ?? 0;
                    return (
                      <button
                        key={subj.slug}
                        type="button"
                        onClick={() => selectSubject(subj.slug)}
                        className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-emerald-50/90 border-emerald-600 dark:bg-[#023430] dark:border-[#00ED64]'
                            : 'bg-slate-50/70 dark:bg-[#112733]/70 border-slate-200 dark:border-[#244252] hover:border-emerald-400 dark:hover:border-[#00684A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 min-w-0">
                            <Icon
                              className={`w-3.5 h-3.5 shrink-0 ${
                                selected
                                  ? 'text-emerald-700 dark:text-[#00ED64]'
                                  : 'text-slate-500 dark:text-[#8899A0]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="text-xs font-semibold text-slate-900 dark:text-[#E8EDEB] truncate">
                              {subj.titleBn}
                            </span>
                          </span>
                          <span className="font-mono-tabular text-[11px] font-semibold text-emerald-800 dark:text-[#00ED64] shrink-0">
                            {subj.postCount}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] font-mono-tabular text-slate-500 dark:text-[#8899A0]">
                          পঠিত {readCount}/{subj.postCount} · {(subj.totalWords / 1000).toFixed(0)}k শব্দ
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 5-Track Quick Switcher + Subject Tabs inside active track */}
        <div className="space-y-2">
          <div
            role="tablist"
            aria-label="Syllabus domain tracks"
            className="bcs-slide-bar md:flex-wrap gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subjectSlug === 'all'}
              onClick={() => selectSubject('all')}
              className={`min-h-[38px] sm:min-h-[34px] px-3 py-1.5 rounded-lg border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subjectSlug === 'all'
                  ? 'bg-emerald-700 border-emerald-700 text-white font-semibold dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#00ED64]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium dark:bg-[#0B2230] dark:border-[#1C3442] dark:text-[#B8C7CC] dark:hover:text-[#E8EDEB]'
              }`}
            >
              সব বিষয় ({BLOG_TOTAL_COUNT})
            </button>

            {BLOG_DOMAIN_TRACKS.map((track) => {
              const selected = activeTrackId === track.id;
              const trackPostTotal = track.subjectSlugs.reduce(
                (acc, s) => acc + (BLOG_SUBJECT_MAP[s]?.postCount ?? 0),
                0
              );
              return (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectTrack(track)}
                  className={`min-h-[38px] sm:min-h-[34px] px-3 py-1.5 rounded-lg border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-emerald-700 border-emerald-700 text-white font-semibold dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#00ED64]'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium dark:bg-[#0B2230] dark:border-[#1C3442] dark:text-[#B8C7CC] dark:hover:text-[#E8EDEB]'
                  }`}
                >
                  <span>{track.shortBn}</span>
                  <span className="ml-1.5 font-mono-tabular opacity-80">{trackPostTotal}</span>
                </button>
              );
            })}
          </div>

          {activeTrack && activeTrack.subjectSlugs.length > 1 && (
            <div className="bcs-slide-bar md:flex-wrap gap-1.5">
              {activeTrack.subjectSlugs.map((slug) => {
                const subj = BLOG_SUBJECT_MAP[slug];
                if (!subj) return null;
                const Icon = getBlogSubjectIcon(subj.slug);
                const selected = subjectSlug === subj.slug;
                return (
                  <button
                    key={subj.slug}
                    type="button"
                    onClick={() => selectSubject(subj.slug)}
                    className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-medium dark:bg-[#112733] dark:border-[#244252] dark:text-[#B8C7CC] dark:hover:text-[#E8EDEB]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{subj.titleBn}</span>
                    <span className="font-mono-tabular text-[11px] opacity-75">
                      {subj.postCount}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {/* Level 2 & 3: Desktop Sticky Sidebar + Main Study Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-[296px_minmax(0,1fr)] gap-5 items-start">
        <aside className="hidden lg:block sticky top-4 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] overflow-hidden">
          {renderDirectorySidebarBody(false)}
        </aside>

        {/* Mobile Syllabus Directory Drawer */}
        {mobileDirectoryOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-[1px]"
              onClick={() => setMobileDirectoryOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-[86vw] max-w-[330px] h-full bg-white dark:bg-[#0B2230] border-r border-slate-200 dark:border-[#1C3442] flex flex-col">
              <div className="px-3.5 py-3 border-b border-slate-200 dark:border-[#1C3442] flex items-center justify-between">
                <span className="font-display text-sm font-bold text-slate-950 dark:text-[#E8EDEB]">
                  সিলেবাস ও উপ-বিভাগ
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDirectoryOpen(false)}
                  aria-label="Close directory"
                  className="p-1.5 rounded-lg text-slate-600 dark:text-[#B8C7CC] hover:bg-slate-100 dark:hover:bg-[#112733] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderDirectorySidebarBody(true)}
            </div>
          </div>
        )}

        {/* Main Study Library Content */}
        <div className="min-w-0 space-y-4">
          {/* Active Subject Context Header */}
          {activeSubjectInfo && activeSubjectStats ? (
            <section className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="text-xs text-slate-500 dark:text-[#8899A0]">
                    <span>{activeTrack?.titleBn ?? 'বিষয়ভিত্তিক পাঠ'}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{activeSubjectInfo.titleEn}</span>
                    {activeThemeLabel && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">
                          {activeThemeLabel}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-slate-950 dark:text-[#E8EDEB]">
                    {activeSubjectInfo.titleBn}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-[#B8C7CC] leading-relaxed">
                    {activeSubjectInfo.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setMobileDirectoryOpen(true)}
                    className="lg:hidden min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300/90 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] text-xs font-semibold text-slate-800 dark:text-[#E8EDEB] whitespace-nowrap cursor-pointer"
                  >
                    <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>সিলেবাস সূচি</span>
                  </button>

                  {onOpenTopicBank && (
                    <button
                      type="button"
                      onClick={() => onOpenTopicBank(mapBlogSlugToTopicModuleId(activeSubjectInfo.slug))}
                      className="min-h-[40px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>এই বিষয়ের MCQ পড়ুন</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 dark:border-[#1C3442] flex flex-wrap items-center justify-between gap-3 text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>{activeSubjectInfo.postCount}টি ব্লগ</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeSubjectInfo.totalWords.toLocaleString()} শব্দ</span>
                  <span aria-hidden="true">·</span>
                  <span>~{activeSubjectStats.estMinutes} মি. মোট পাঠ</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span>
                    পঠিত{' '}
                    <strong className="text-slate-900 dark:text-[#00ED64]">
                      {activeSubjectStats.readCount}/{activeSubjectInfo.postCount}
                    </strong>{' '}
                    ({activeSubjectStats.pct}%)
                  </span>
                  <div className="w-24 h-1.5 rounded-full bg-slate-200 dark:bg-[#112733] overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 dark:bg-[#00ED64] transition-all"
                      style={{ width: `${Math.min(100, activeSubjectStats.pct)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Quick Sub-Chapter Chips when Subject has multiple Themes */}
              {subjectThematicClusters.length > 1 && (
                <div className="pt-2 border-t border-slate-100 dark:border-[#1C3442] bcs-slide-bar md:flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => selectTheme('all')}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      themeFilter === 'all'
                        ? 'bg-emerald-700 border-emerald-700 text-white font-semibold dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#00ED64]'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#112733] dark:border-[#244252] dark:text-[#B8C7CC]'
                    }`}
                  >
                    সব উপ-বিভাগ ({activeSubjectInfo.postCount})
                  </button>
                  {subjectThematicClusters.map((cl) => (
                    <button
                      key={cl.id}
                      type="button"
                      onClick={() => selectTheme(cl.id)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        themeFilter === cl.id
                          ? 'bg-emerald-700 border-emerald-700 text-white font-semibold dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#00ED64]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#112733] dark:border-[#244252] dark:text-[#B8C7CC]'
                      }`}
                    >
                      {String(cl.order + 1).padStart(2, '0')}. {cl.titleBn} ({cl.total})
                    </button>
                  ))}
                </div>
              )}
            </section>
          ) : (
            /* Mobile quick directory trigger when viewing All Subjects */
            <div className="lg:hidden flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230]">
              <span className="text-xs font-medium text-slate-700 dark:text-[#B8C7CC]">
                ৫টি বিভাগ ও ১১টি বিষয় অনুযায়ী ব্রাউজ করুন
              </span>
              <button
                type="button"
                onClick={() => setMobileDirectoryOpen(true)}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300/90 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] text-xs font-semibold text-slate-800 dark:text-[#E8EDEB] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
                <span>সিলেবাস সূচি</span>
              </button>
            </div>
          )}

          {/* Comprehensive Master Reference Guides Spotlight (All-Subjects Home) */}
          {showMasterGuidesSpotlight && comprehensiveGuides.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-[#E8EDEB]">
                  প্রধান মাস্টার রেফারেন্স গাইড (A-to-Z)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setSortMode('deepest');
                    setPage(0);
                  }}
                  className="text-xs font-semibold text-emerald-800 dark:text-[#00ED64] hover:underline whitespace-nowrap cursor-pointer"
                >
                  সব দীর্ঘ গাইড দেখুন
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {comprehensiveGuides.map((guide) => {
                  const subj = BLOG_SUBJECT_MAP[guide.subjectSlug];
                  const isRead = Boolean(progressMap[guide.id]?.isRead);
                  return (
                    <button
                      key={guide.id}
                      type="button"
                      onClick={() => openPost(guide)}
                      className="text-left p-4 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] hover:border-emerald-500 dark:hover:border-[#00ED64]/60 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#8899A0]">
                        <span className="font-semibold text-emerald-800 dark:text-[#00ED64] truncate">
                          {subj?.titleBn}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular shrink-0">
                          {guide.wordCount.toLocaleString()} শব্দ
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular shrink-0">
                          {guide.readingMinutes} মি.
                        </span>
                        {isRead && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-emerald-700 dark:text-[#00ED64]">
                              পঠিত
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="mt-1.5 font-display text-base font-bold text-slate-950 dark:text-[#E8EDEB] group-hover:text-emerald-800 dark:group-hover:text-[#00ED64] line-clamp-1 transition-colors">
                        {guide.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-600 dark:text-[#B8C7CC] line-clamp-2 leading-relaxed">
                        {guide.excerpt}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Search, Status, Sort & View Toolbar */}
          <div className="p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] space-y-3">
            <div className="flex flex-col md:flex-row md:items-center gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-4 h-4 text-slate-400 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchQuery(next);
                    setPage(0);
                    emitUrlSync({ query: next }, { replace: true });
                  }}
                  placeholder={
                    activeSubjectInfo
                      ? `${activeSubjectInfo.titleBn}-এর ব্লগ খুঁজুন…`
                      : `সব ${BLOG_TOTAL_COUNT}টি ব্লগের শিরোনাম বা বিষয়বস্তু খুঁজুন…`
                  }
                  aria-label="Search subject blogs"
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300/90 dark:border-[#244252] bg-slate-50/70 dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-500 dark:placeholder:text-[#8899A0] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-[#B8C7CC]">
                  <ArrowDownUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <select
                    value={sortMode}
                    onChange={(e) => {
                      setSortMode(e.target.value as BlogSortMode);
                      setPage(0);
                    }}
                    aria-label="Sort blogs"
                    className="min-h-[40px] sm:min-h-[38px] px-2.5 py-1.5 text-xs font-medium rounded-xl border border-slate-300/90 dark:border-[#244252] bg-slate-50/80 dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] cursor-pointer"
                  >
                    <option value="syllabus">সিলেবাস ক্রম (অধ্যায় অনুযায়ী)</option>
                    <option value="deepest">বিস্তারিত মাস্টার গাইড আগে</option>
                    <option value="quickest">সংক্ষিপ্ত রিভিশন নোট আগে</option>
                    <option value="newest">সর্বশেষ প্রকাশিত আগে</option>
                  </select>
                </label>

                <div
                  role="group"
                  aria-label="Catalog layout mode"
                  className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-[#001E2B] border border-slate-200/80 dark:border-[#1C3442]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('list');
                      setPage(0);
                    }}
                    title="সূচি তালিকা"
                    className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition-colors whitespace-nowrap cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:text-[#00ED64] shadow-xs'
                        : 'text-slate-600 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>সূচি</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('grid');
                      setPage(0);
                    }}
                    title="কার্ড গ্রিড"
                    className={`min-h-[36px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition-colors whitespace-nowrap cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:text-[#00ED64] shadow-xs'
                        : 'text-slate-600 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>কার্ড</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bcs-slide-bar md:flex-wrap justify-between gap-2">
              <div
                role="group"
                aria-label="Filter blogs by read status"
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#001E2B] border border-slate-200/80 dark:border-[#1C3442]"
              >
                {(
                  [
                    { id: 'all', label: 'সবগুলো' },
                    { id: 'unread', label: 'অপঠিত' },
                    { id: 'read', label: 'পঠিত' },
                    { id: 'bookmarked', label: 'সংরক্ষিত' },
                  ] as Array<{ id: BlogStatusFilter; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab.id);
                      setPage(0);
                      emitUrlSync({ statusFilter: tab.id });
                    }}
                    className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      statusFilter === tab.id
                        ? 'bg-white text-slate-950 font-semibold dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] shadow-xs'
                        : 'font-medium text-slate-600 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = !onlyTables;
                    setOnlyTables(next);
                    setPage(0);
                    emitUrlSync({ onlyTables: next });
                  }}
                  aria-pressed={onlyTables}
                  className={`min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    onlyTables
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64] font-semibold'
                      : 'bg-white border-slate-300/90 text-slate-700 hover:bg-slate-100 dark:bg-[#112733] dark:border-[#244252] dark:text-[#E8EDEB] dark:hover:bg-[#18384A]'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>সারণিযুক্ত</span>
                </button>

                <span className="font-mono-tabular text-xs text-slate-500 dark:text-[#8899A0] whitespace-nowrap">
                  {filteredPosts.length.toLocaleString()}টি ব্লগ
                </span>
              </div>
            </div>
          </div>

          {/* Empty State */}
          {pagePosts.length === 0 ? (
            <div className="p-12 text-center rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] space-y-2.5">
              <p className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
                আপনার ফিল্টারের সাথে কোনো ব্লগ মেলেনি
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8899A0]">
                সার্চ শব্দ, উপ-বিভাগ বা স্ট্যাটাস ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] text-xs font-semibold cursor-pointer transition-colors"
              >
                সব ফিল্টার রিসেট করুন
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {groupedPageSections.map((section) => (
                <section key={section.key} className="space-y-2.5">
                  {section.label && (
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200/90 dark:border-[#1C3442]">
                      <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-[#E8EDEB]">
                        {section.label}
                      </h3>
                      <span className="font-mono-tabular text-xs text-slate-500 dark:text-[#8899A0] shrink-0">
                        {section.posts.length}টি
                      </span>
                    </div>
                  )}

                  {viewMode === 'list' ? (
                    <div className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] divide-y divide-slate-200/80 dark:divide-[#1C3442] overflow-hidden">
                      {section.posts.map((post) => {
                        const prog = progressMap[post.id];
                        const isRead = Boolean(prog?.isRead);
                        const isBookmarked = Boolean(prog?.bookmarked);
                        const subj = BLOG_SUBJECT_MAP[post.subjectSlug];
                        const chapNo = getBlogChapterNumber(post.id);

                        return (
                          <div
                            key={post.id}
                            className="p-3.5 sm:px-4 sm:py-3.5 flex items-start justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-[#112733]/55 transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => openPost(post)}
                              className="flex items-start gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                            >
                              <span className="font-mono-tabular text-xs font-semibold text-slate-400 dark:text-[#8899A0] pt-0.5 w-6 shrink-0">
                                {String(chapNo).padStart(2, '0')}
                              </span>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                  <h4 className="font-display text-sm sm:text-[15px] font-bold text-slate-900 dark:text-[#E8EDEB] group-hover:text-emerald-800 dark:group-hover:text-[#00ED64] transition-colors leading-snug">
                                    {post.title}
                                  </h4>
                                </div>
                                <p className="text-xs text-slate-600 dark:text-[#B8C7CC] line-clamp-1">
                                  {post.excerpt}
                                </p>
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-[#8899A0]">
                                  {subjectSlug === 'all' && (
                                    <>
                                      <span className="font-medium text-emerald-800 dark:text-[#00ED64]">
                                        {subj?.titleBn}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                    </>
                                  )}
                                  <span className="font-mono-tabular">{post.readingMinutes} মি.</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono-tabular">
                                    {post.wordCount.toLocaleString()} শব্দ
                                  </span>
                                  {post.sectionCount > 0 && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono-tabular">
                                        {post.sectionCount} পরিচ্ছেদ
                                      </span>
                                    </>
                                  )}
                                  {post.hasTables && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>সারণিযুক্ত</span>
                                    </>
                                  )}
                                  {isRead && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-semibold text-emerald-700 dark:text-[#00ED64]">
                                        পঠিত
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </button>

                            <div className="flex items-center gap-1 shrink-0 pt-0.5">
                              <button
                                type="button"
                                onClick={() => handleToggleRead(post.id)}
                                aria-label={isRead ? 'Mark unread' : 'Mark read'}
                                title={isRead ? 'পঠিত' : 'পঠিত চিহ্নিত করুন'}
                                className={`min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center p-1.5 rounded-lg transition-colors cursor-pointer ${
                                  isRead
                                    ? 'text-emerald-700 dark:text-[#00ED64]'
                                    : 'text-slate-400 hover:text-slate-700 dark:text-[#8899A0] dark:hover:text-[#E8EDEB]'
                                }`}
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleBookmark(post.id)}
                                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark article'}
                                title={isBookmarked ? 'সংরক্ষিত' : 'সংরক্ষণ করুন'}
                                className={`min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center p-1.5 rounded-lg transition-colors cursor-pointer ${
                                  isBookmarked
                                    ? 'text-amber-600 dark:text-[#FFC010]'
                                    : 'text-slate-400 hover:text-slate-700 dark:text-[#8899A0] dark:hover:text-[#E8EDEB]'
                                }`}
                              >
                                <Bookmark className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openPost(post)}
                                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-800 dark:text-[#00ED64] hover:bg-emerald-50 dark:hover:bg-[#023430] transition-colors whitespace-nowrap cursor-pointer"
                              >
                                <span>পড়ুন</span>
                                <ArrowRight className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                      {section.posts.map((post) => {
                        const prog = progressMap[post.id];
                        const isRead = Boolean(prog?.isRead);
                        const isBookmarked = Boolean(prog?.bookmarked);
                        const subj = BLOG_SUBJECT_MAP[post.subjectSlug];
                        const chapNo = getBlogChapterNumber(post.id);

                        return (
                          <article
                            key={post.id}
                            className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] hover:border-emerald-400 dark:hover:border-[#00684A] transition-colors flex flex-col justify-between gap-3"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#8899A0]">
                                <div className="flex items-center gap-1.5 min-w-0 truncate">
                                  <span className="font-mono-tabular font-semibold text-slate-400 dark:text-[#8899A0] shrink-0">
                                    {String(chapNo).padStart(2, '0')}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-emerald-800 dark:text-[#00ED64] truncate">
                                    {subj?.titleBn}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono-tabular shrink-0">
                                    {post.readingMinutes} মি.
                                  </span>
                                  {post.hasTables && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="shrink-0">সারণি</span>
                                    </>
                                  )}
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleRead(post.id)}
                                    aria-label={isRead ? 'Mark unread' : 'Mark read'}
                                    title={isRead ? 'পঠিত' : 'পঠিত চিহ্নিত করুন'}
                                    className={`min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center p-1.5 rounded-lg transition-colors cursor-pointer ${
                                      isRead
                                        ? 'text-emerald-700 dark:text-[#00ED64]'
                                        : 'text-slate-400 hover:text-slate-700 dark:text-[#8899A0] dark:hover:text-[#E8EDEB]'
                                    }`}
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleBookmark(post.id)}
                                    aria-label={
                                      isBookmarked ? 'Remove bookmark' : 'Bookmark article'
                                    }
                                    title={isBookmarked ? 'সংরক্ষিত' : 'সংরক্ষণ করুন'}
                                    className={`min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center p-1.5 rounded-lg transition-colors cursor-pointer ${
                                      isBookmarked
                                        ? 'text-amber-600 dark:text-[#FFC010]'
                                        : 'text-slate-400 hover:text-slate-700 dark:text-[#8899A0] dark:hover:text-[#E8EDEB]'
                                    }`}
                                  >
                                    <Bookmark className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => openPost(post)}
                                className="mt-2 text-left block w-full cursor-pointer group"
                              >
                                <h4 className="font-display text-base font-bold text-slate-900 dark:text-[#E8EDEB] group-hover:text-emerald-800 dark:group-hover:text-[#00ED64] leading-snug line-clamp-2 transition-colors">
                                  {post.title}
                                </h4>
                                <p className="mt-2 text-xs sm:text-[13px] text-slate-600 dark:text-[#B8C7CC] leading-relaxed line-clamp-3">
                                  {post.excerpt}
                                </p>
                              </button>
                            </div>

                            <div className="pt-2.5 border-t border-slate-100 dark:border-[#1C3442] flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono-tabular text-slate-500 dark:text-[#8899A0]">
                                {post.wordCount.toLocaleString()} শব্দ
                                {post.sectionCount > 0 ? ` · ${post.sectionCount} পরিচ্ছেদ` : ''}
                              </span>
                              <button
                                type="button"
                                onClick={() => openPost(post)}
                                className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-[#00ED64] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <span>পড়ুন</span>
                                <ArrowRight className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              ))}

              {/* Pagination */}
              {filteredPosts.length > pageSize && (
                <div className="px-4 py-3.5 rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] flex items-center justify-between gap-3">
                  <span className="text-xs font-mono-tabular text-slate-600 dark:text-[#B8C7CC]">
                    দেখানো হচ্ছে {safePage * pageSize + 1}–
                    {Math.min((safePage + 1) * pageSize, filteredPosts.length)} /{' '}
                    {filteredPosts.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      disabled={safePage === 0}
                      className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300/90 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Prev</span>
                    </button>
                    <span className="text-xs font-mono-tabular text-slate-700 dark:text-[#E8EDEB] px-1">
                      {safePage + 1} / {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                      disabled={safePage >= totalPages - 1}
                      className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300/90 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] disabled:opacity-40 cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
