'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
  XCircle,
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
} from '@/src/components/ShonarBanglaText';
import { SUBJECT_MAP } from '@/src/data/bcsData';
import type { StudyInfographic } from '@/src/data/studyInfographics';
import {
  mergeVerificationIntoExplanation,
  mergeVerificationResult,
  moveQuestionToTrash,
  saveBankQuestion,
  saveStudyNote,
} from '@/src/lib/bcsStore';
import { getStoredAiProvider } from '@/src/lib/aiProvider';
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';
import type {
  AnswerVerificationResult,
  McqQuestion,
  QuestionProgressRecord,
  VerificationMode,
} from '@/src/types/bcs';

interface StudyInfographicPanelProps {
  infographics: StudyInfographic[];
  focusedId?: string | null;
  questionOverrides?: Record<string, McqQuestion>;
  questionProgress?: Record<string, QuestionProgressRecord>;
  onFocusInfographic?: (id: string | null) => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
}

export function StudyInfographicPanel({
  infographics,
  focusedId = null,
  questionOverrides = {},
  questionProgress = {},
  onFocusInfographic,
  onLaunchPracticeSet,
}: StudyInfographicPanelProps) {
  const { user } = useAuth();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [savedNotesMap, setSavedNotesMap] = useState<Record<string, boolean>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const [faqOpen, setFaqOpen] = useState<Record<string, boolean>>({});
  const [sheetNotice, setSheetNotice] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [revealedExplanations, setRevealedExplanations] = useState<Record<string, boolean>>({});

  // Check Latest AI freshness verification
  const [verifyResults, setVerifyResults] = useState<Record<string, AnswerVerificationResult>>({});
  const [verifyLoading, setVerifyLoading] = useState<Record<string, VerificationMode | undefined>>(
    {}
  );
  const [verifyLastMode, setVerifyLastMode] = useState<Record<string, VerificationMode>>({});
  const [verifyErrors, setVerifyErrors] = useState<Record<string, string | null>>({});
  const [applyingVerifyId, setApplyingVerifyId] = useState<string | null>(null);
  const [appliedVerifyIds, setAppliedVerifyIds] = useState<Record<string, boolean>>({});
  const [addingExplanationId, setAddingExplanationId] = useState<string | null>(null);
  const [addedExplanationIds, setAddedExplanationIds] = useState<Record<string, boolean>>({});

  // Edit & Delete modals
  const [editingQuestion, setEditingQuestion] = useState<McqQuestion | null>(null);
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deletingQuestion, setDeletingQuestion] = useState<McqQuestion | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleCheckLatest = async (q: McqQuestion, mode: VerificationMode = 'verify') => {
    if (!user || verifyLoading[q.id]) return;
    setVerifyLoading((prev) => ({ ...prev, [q.id]: mode }));
    setVerifyLastMode((prev) => ({ ...prev, [q.id]: mode }));
    setVerifyErrors((prev) => ({ ...prev, [q.id]: null }));
    if (mode !== 'short_note') {
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: false }));
    }
    setAddedExplanationIds((prev) => ({ ...prev, [q.id]: false }));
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
          provider: getStoredAiProvider(),
          question: q.question,
          options: q.options,
          currentCorrectIndex: q.correctIndex,
          explanation: q.explanation,
          bcsBatch: q.bcsBatch,
          source: q.source,
          updatedNote: q.updatedNote,
          subjectId: q.subjectId,
        }),
      });
      const data = (await res.json()) as AnswerVerificationResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Verification failed (HTTP ${res.status}).`);
      }
      setVerifyResults((prev) => ({
        ...prev,
        [q.id]: mergeVerificationResult(prev[q.id], data),
      }));
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'Could not verify answer.',
      }));
    } finally {
      setVerifyLoading((prev) => ({ ...prev, [q.id]: undefined }));
    }
  };

  const handleApplyVerification = async (q: McqQuestion) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict) return;
    setApplyingVerifyId(q.id);
    try {
      const updatedNote = `[সর্বশেষ যাচাইকৃত ${getDhakaDateKey()}] ${verdict.latestFacts}`;
      await saveBankQuestion(user.uid, {
        id: q.id,
        subjectId: q.subjectId,
        bcsBatch: (q.bcsBatch || 'Study Infographic').slice(0, 80),
        batchGroup: q.batchGroup ?? 'custom',
        question: q.question,
        options: q.options,
        correctIndex: verdict.suggestedCorrectIndex,
        explanation: q.explanation,
        source: q.source || 'Study Infographic',
        updatedNote,
        isCustom: q.isCustom ?? false,
        existsInDb: Boolean(q.inDatabase),
      });
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: true }));
      setSheetNotice({
        kind: 'success',
        text: 'Updated answer & latest note saved to your question bank.',
      });
    } catch (err) {
      setSheetNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not save verified update.',
      });
    } finally {
      setApplyingVerifyId(null);
    }
  };

  const handleAddVerificationToExplanation = async (q: McqQuestion) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict) return;
    setAddingExplanationId(q.id);
    try {
      const mergedExplanation = mergeVerificationIntoExplanation(
        q.explanation,
        verdict,
        getDhakaDateKey()
      );
      await saveBankQuestion(user.uid, {
        id: q.id,
        subjectId: q.subjectId,
        bcsBatch: (q.bcsBatch || 'Study Infographic').slice(0, 80),
        batchGroup: q.batchGroup ?? 'custom',
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: mergedExplanation,
        source: q.source || 'Study Infographic',
        updatedNote: q.updatedNote ?? '',
        isCustom: q.isCustom ?? false,
        existsInDb: Boolean(q.inDatabase),
      });
      setAddedExplanationIds((prev) => ({ ...prev, [q.id]: true }));
      setRevealedExplanations((prev) => ({ ...prev, [q.id]: true }));
      setSheetNotice({
        kind: 'success',
        text: 'Latest facts appended to question explanation.',
      });
    } catch (err) {
      setSheetNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not append to explanation.',
      });
    } finally {
      setAddingExplanationId(null);
    }
  };

  const handleSaveEdit = async (payload: McqEditorSavePayload) => {
    if (!user || !editingQuestion) return;
    setEditBusy(true);
    setEditError(null);
    try {
      await saveBankQuestion(user.uid, {
        id: editingQuestion.id,
        subjectId: payload.subjectId,
        bcsBatch: (editingQuestion.bcsBatch || 'Study Infographic').slice(0, 80),
        batchGroup: editingQuestion.batchGroup ?? 'custom',
        question: payload.question,
        options: payload.options,
        correctIndex: payload.correctIndex,
        explanation: payload.explanation,
        source: payload.source || editingQuestion.source || 'Study Infographic',
        updatedNote: payload.updatedNote,
        isCustom: editingQuestion.isCustom ?? false,
        existsInDb: Boolean(editingQuestion.inDatabase),
      });
      setEditingQuestion(null);
      setSheetNotice({
        kind: 'success',
        text: 'Question updated and saved.',
      });
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Could not save question edits.');
    } finally {
      setEditBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!user || !deletingQuestion) return;
    setDeleteBusy(true);
    try {
      await moveQuestionToTrash(
        user.uid,
        deletingQuestion.id,
        deletingQuestion.subjectId,
        questionProgress[deletingQuestion.id]
      );
      setDeletingQuestion(null);
      setSheetNotice({
        kind: 'success',
        text: 'Question moved to Trash. You can restore it from Question Bank -> Trash.',
      });
    } catch (err) {
      setSheetNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not move question to Trash.',
      });
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleSaveSheetToNotes = async (info: StudyInfographic) => {
    if (!user || savingId === info.id) return;
    setSavingId(info.id);
    setSheetNotice(null);
    try {
      const factsBlock = info.quickFacts.map((r) => `- ${r.label}: ${r.value}`).join('\n');
      const highlightsBlock = info.examHighlights.map((h) => `- ${h}`).join('\n');
      const content = [
        info.summary,
        'একনজরে গুরুত্বপূর্ণ তথ্য:',
        factsBlock,
        'পরীক্ষায় আসা গুরুত্বপূর্ণ তথ্য:',
        highlightsBlock,
        `উৎস: ${info.sourceName} (${info.sourceUrl})`,
      ].join('\n\n');

      await saveStudyNote(user.uid, {
        subjectId: info.subjectId,
        title: info.titleBn,
        content,
        pinned: true,
      });
      setSavedNotesMap((prev) => ({ ...prev, [info.id]: true }));
      setSheetNotice({
        kind: 'success',
        text: 'Saved infographic fact sheet to Revision Notes.',
      });
    } catch (err) {
      setSheetNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not save fact sheet to Revision Notes.',
      });
    } finally {
      setSavingId(null);
    }
  };

  if (infographics.length === 0) {
    return (
      <div className="bg-[#F2F3ED] dark:bg-[#18252B] border border-slate-300/90 dark:border-[#2A3E48] rounded-xl p-10 text-center">
        <p className="text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA]">
          No study infographics match this subject or search filter
        </p>
        <p className="text-xs text-[#525D56] dark:text-[#83948E] mt-1.5">
          Try selecting All Subjects or Bangladesh Affairs to browse high-yield visual guides.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {sheetNotice && (
        <div
          role={sheetNotice.kind === 'error' ? 'alert' : 'status'}
          className={`px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            sheetNotice.kind === 'error'
              ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-[#2E2024] dark:border-[#D2838E]/70 dark:text-[#FFE4E6]'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-[#1B3731] dark:border-[#2D5B4E] dark:text-[#CBE0D7]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {sheetNotice.kind === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#D2838E]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 dark:text-[#68BC95]" />
            )}
            <span>{sheetNotice.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setSheetNotice(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-[#273C46] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      {infographics.map((info) => {
        const subject = SUBJECT_MAP[info.subjectId];
        const visibleMcqs = info.mcqs
          .map((q) => questionOverrides[q.id] ?? q)
          .filter((q) => {
            const prog = questionProgress[q.id];
            return !prog?.trashed && !prog?.purged;
          });
        const answeredCount = visibleMcqs.filter((q) => selectedAnswers[q.id] !== undefined).length;
        const correctCount = visibleMcqs.filter(
          (q) => selectedAnswers[q.id] === q.correctIndex
        ).length;

        return (
          <article
            key={info.id}
            className="bg-[#F2F3ED] dark:bg-[#18252B] border border-[#CFD4C9] dark:border-[#2A3E48] rounded-xl overflow-hidden"
          >
            {/* Header & Primary Study Actions */}
            <header className="px-4 py-4 sm:px-6 sm:py-5 border-b border-[#CFD4C9] dark:border-[#2A3E48] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#525D56] dark:text-[#AABAB3] font-medium">
                  <span className="font-semibold text-emerald-800 dark:text-[#68BC95]">
                    {subject?.nameBn ?? info.subjectId}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{info.sourceName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{info.publishedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{visibleMcqs.length} MCQs</span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#242B26] dark:text-[#D5DFDA] leading-snug">
                  {onFocusInfographic ? (
                    <button
                      type="button"
                      onClick={() =>
                        onFocusInfographic(focusedId === info.id ? null : info.id)
                      }
                      className="text-left hover:underline cursor-pointer"
                    >
                      <ShonarBanglaText text={info.titleBn} />
                    </button>
                  ) : (
                    <ShonarBanglaText text={info.titleBn} />
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-[#3E4841] dark:text-[#AABAB3]">
                  <ShonarBanglaText text={info.subtitleBn} />
                </p>
              </div>

              <div className="no-print bcs-slide-bar sm:flex-wrap gap-2 w-full lg:w-auto shrink-0">
                {focusedId && onFocusInfographic && (
                  <button
                    type="button"
                    onClick={() => onFocusInfographic(null)}
                    className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#2F3832] dark:text-[#D5DFDA] bg-[#E2E5DC] dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] hover:bg-slate-200 dark:hover:bg-[#273C46] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>All Guides</span>
                  </button>
                )}
                {onLaunchPracticeSet && visibleMcqs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onLaunchPracticeSet(visibleMcqs, info.titleEn)}
                    className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Practice {visibleMcqs.length} MCQs</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={savingId === info.id || savedNotesMap[info.id]}
                  onClick={() => void handleSaveSheetToNotes(info)}
                  className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default ${
                    savedNotesMap[info.id]
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold dark:bg-[#1B3731] dark:border-[#2D5B4E] dark:text-[#68BC95]'
                      : 'bg-[#F2F3ED] dark:bg-[#1E2E36] border-slate-300 dark:border-[#324753] text-[#2F3832] dark:text-[#D5DFDA] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46]'
                  }`}
                >
                  <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {savedNotesMap[info.id]
                      ? 'Saved to Notes'
                      : savingId === info.id
                        ? 'Saving...'
                        : 'Save Fact Sheet'}
                  </span>
                </button>

                <a
                  href={info.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2F3832] dark:text-[#D5DFDA] bg-[#F2F3ED] dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Original Post</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </header>

            {/* Infographic Visual + Summary Split */}
            <div className="p-4 sm:p-6 space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Left Column: Infographic Poster + Quick Facts Table */}
                <div className="xl:col-span-5 space-y-5">
                  <div className="rounded-xl border border-[#CFD4C9] dark:border-[#2A3E48] overflow-hidden bg-[#E2E5DC] dark:bg-[#121C20]">
                    {!imgFailed[info.id] ? (
                      <img
                        src={info.imageUrl}
                        alt={info.titleBn}
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed((prev) => ({ ...prev, [info.id]: true }))}
                        className="w-full h-auto object-cover block"
                      />
                    ) : (
                      <div className="aspect-video p-6 flex flex-col items-center justify-center text-center bg-[#E2E5DC] dark:bg-[#1E2E36]">
                        <BookOpen
                          className="w-8 h-8 text-emerald-700 dark:text-[#68BC95] mb-2"
                          aria-hidden="true"
                        />
                        <p className="text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA]">
                          {info.titleBn}
                        </p>
                        <p className="text-xs text-[#68736C] dark:text-[#83948E] mt-1">
                          {info.sourceName}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* At-a-Glance Fact Sheet Table */}
                  <div className="rounded-xl border border-slate-300 dark:border-[#2A3E48] overflow-hidden">
                    <div className="px-4 py-3 bg-[#E2E5DC]/75 dark:bg-[#1E2E36] border-b border-[#CFD4C9] dark:border-[#2A3E48]">
                      <h4 className="text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA]">
                        একনজরে জিয়াউর রহমান
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[#CFD4C9] dark:border-[#2A3E48] text-xs text-[#525D56] dark:text-[#83948E] bg-[#E2E5DC] dark:bg-[#1E2E36]/70">
                            <th className="py-2 px-4 font-semibold w-[36%]">বিষয়</th>
                            <th className="py-2 px-4 font-semibold">তথ্য</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 dark:divide-[#2A3E48]">
                          {info.quickFacts.map((row) => (
                            <tr
                              key={row.label}
                              className="hover:bg-[#E2E5DC]/80 dark:hover:bg-[#1E2E36]/60"
                            >
                              <td className="py-2.5 px-4 font-semibold text-[#2F3832] dark:text-[#AABAB3] align-top">
                                {row.label}
                              </td>
                              <td className="py-2.5 px-4 text-[#242B26] dark:text-[#D5DFDA] align-top leading-relaxed">
                                {row.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Right Column: Structured Revision Guide & Timeline */}
                <div className="xl:col-span-7 space-y-6">
                  <p className="text-[15px] text-[#2F3832] dark:text-[#D5DFDA] leading-[1.8]">
                    {info.summary}
                  </p>

                  <div className="divide-y divide-slate-200 dark:divide-[#2A3E48] border-t border-b border-[#CFD4C9] dark:border-[#2A3E48]">
                    {info.sections.map((section, idx) => (
                      <section key={section.id} className="py-4 space-y-2.5">
                        <h4 className="font-display text-base font-bold text-[#242B26] dark:text-[#D5DFDA]">
                          0{idx + 1}. {section.title}
                        </h4>
                        {section.body && (
                          <p className="text-[14.5px] text-[#2F3832] dark:text-[#AABAB3] leading-[1.8]">
                            {section.body}
                          </p>
                        )}
                        {section.timeline && (
                          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            {section.timeline.map((step) => (
                              <div
                                key={step.period}
                                className="p-3 rounded-lg border border-slate-300 dark:border-[#324753] bg-[#E2E5DC] dark:bg-[#1E2E36]"
                              >
                                <dt className="text-xs font-semibold font-mono-tabular text-emerald-900 dark:text-[#68BC95]">
                                  {step.period}
                                </dt>
                                <dd className="text-[13.5px] text-[#2F3832] dark:text-[#D5DFDA] mt-1 leading-relaxed">
                                  {step.event}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        {section.bullets && (
                          <ul className="space-y-1.5 text-[14.5px] text-[#2F3832] dark:text-[#AABAB3] leading-[1.75] list-disc pl-5">
                            {section.bullets.map((bullet) => (
                              <li key={bullet}>{bullet}</li>
                            ))}
                          </ul>
                        )}
                      </section>
                    ))}
                  </div>

                  {/* Exam Highlights */}
                  <div className="rounded-xl border border-emerald-300 dark:border-[#2D5B4E] bg-emerald-50/70 dark:bg-[#1B3731]/75 p-4 sm:p-5 space-y-2.5">
                    <h4 className="font-display text-sm sm:text-base font-bold text-emerald-950 dark:text-[#68BC95]">
                      পরীক্ষায় আসা গুরুত্বপূর্ণ তথ্য
                    </h4>
                    <ul className="space-y-1.5 text-[14px] text-[#242B26] dark:text-[#CBE0D7] leading-[1.7] list-disc pl-5">
                      {info.examHighlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Quick FAQ Accordion */}
              {info.faqs.length > 0 && (
                <section className="pt-2 border-t border-[#CFD4C9] dark:border-[#2A3E48] space-y-3">
                  <h4 className="font-display text-base font-bold text-[#242B26] dark:text-[#D5DFDA]">
                    দ্রুত রিভিশন প্রশ্নোত্তর (FAQ)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {info.faqs.map((faq, idx) => {
                      const key = `${info.id}-faq-${idx}`;
                      const isOpen = faqOpen[key] ?? true;
                      return (
                        <div
                          key={key}
                          className="rounded-xl border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => setFaqOpen((prev) => ({ ...prev, [key]: !isOpen }))}
                            className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 text-sm font-semibold text-[#242B26] dark:text-[#D5DFDA] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] cursor-pointer"
                          >
                            <span>{faq.question}</span>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 shrink-0 text-[#525D56] dark:text-[#83948E]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 shrink-0 text-[#525D56] dark:text-[#83948E]" />
                            )}
                          </button>
                          {isOpen && (
                            <p className="px-4 pb-3.5 text-[13.5px] text-[#2F3832] dark:text-[#AABAB3] leading-relaxed">
                              {faq.answer}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Interactive Self-Test MCQs */}
              <section className="pt-4 border-t border-[#CFD4C9] dark:border-[#2A3E48] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display text-base font-bold text-[#242B26] dark:text-[#D5DFDA]">
                      <ShonarBanglaText text={`জিয়াউর রহমান সম্পর্কে MCQ অনুশীলন (${visibleMcqs.length}টি প্রশ্ন)`} />
                    </h4>
                    <p className="text-xs text-[#525D56] dark:text-[#83948E] mt-0.5 font-mono-tabular">
                      Answered {answeredCount}/{visibleMcqs.length} · Score {correctCount}/
                      {visibleMcqs.length}
                    </p>
                  </div>

                  <div className="no-print bcs-slide-bar sm:flex-wrap gap-2 w-full sm:w-auto shrink-0">
                    {answeredCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAnswers((prev) => {
                            const next = { ...prev };
                            visibleMcqs.forEach((q) => {
                              delete next[q.id];
                            });
                            return next;
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2F3832] dark:text-[#D5DFDA] bg-[#F2F3ED] dark:bg-[#1E2E36] border border-slate-300 dark:border-[#324753] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reset Quiz</span>
                      </button>
                    )}
                    {onLaunchPracticeSet && visibleMcqs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onLaunchPracticeSet(visibleMcqs, info.titleEn)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-950 dark:text-[#0F191C] bg-emerald-50 dark:bg-[#4FA67F] border border-emerald-300 dark:border-[#68BC95] hover:bg-emerald-100 dark:hover:bg-[#5EB58E] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Open in Practice Desk</span>
                      </button>
                    )}
                  </div>
                </div>

                {visibleMcqs.length === 0 ? (
                  <div className="p-6 rounded-xl border border-[#CFD4C9] dark:border-[#2A3E48] text-center text-xs text-[#525D56] dark:text-[#83948E]">
                    No active MCQs left in this guide (trashed items can be restored from Question Bank &rarr; Trash).
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {visibleMcqs.map((q, qIdx) => {
                      const picked = selectedAnswers[q.id];
                      const isAnswered = picked !== undefined;
                      const isCorrect = picked === q.correctIndex;
                      const showExplanation = revealedExplanations[q.id] ?? isAnswered;

                      return (
                        <div
                          key={q.id}
                          className="p-4 sm:p-5 rounded-xl border border-slate-300/90 dark:border-[#2A3E48] bg-[#F2F3ED] dark:bg-[#121C20]/55 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="text-[15px] sm:text-base font-semibold text-[#242B26] dark:text-[#D5DFDA] leading-relaxed">
                              <span className="font-mono-tabular text-[#525D56] dark:text-[#83948E] mr-1.5">
                                {qIdx + 1}.
                              </span>
                              <ShonarBanglaText text={q.question} />
                            </h5>
                            {isAnswered && (
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                                  isCorrect
                                    ? 'text-emerald-800 dark:text-[#68BC95]'
                                    : 'text-rose-700 dark:text-[#D2838E]'
                                }`}
                              >
                                {isCorrect ? (
                                  <>
                                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                    <span>সঠিক</span>
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-4 h-4" aria-hidden="true" />
                                    <span>ভুল</span>
                                  </>
                                )}
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, optIdx) => {
                              const selectedThis = picked === optIdx;
                              const correctThis = q.correctIndex === optIdx;

                              let optionCls =
                                'bg-[#F2F3ED] dark:bg-[#1E2E36] border-slate-300 dark:border-[#324753] text-[#242B26] dark:text-[#D5DFDA] hover:border-emerald-600 dark:hover:border-[#68BC95] dark:hover:bg-[#273C46]';
                              if (isAnswered) {
                                if (correctThis) {
                                  optionCls =
                                    'bg-emerald-50 border-emerald-600 text-emerald-950 dark:bg-[#1B3731] dark:border-[#68BC95] dark:text-[#CBE0D7] font-semibold';
                                } else if (selectedThis) {
                                  optionCls =
                                    'bg-rose-50 border-rose-500 text-rose-950 dark:bg-[#2E2024] dark:border-2 dark:border-[#D2838E] dark:text-[#FFE4E6]';
                                } else {
                                  optionCls =
                                    'bg-[#E2E5DC]/80 dark:bg-[#18252B] border-slate-300/80 dark:border-[#2A3E48] text-[#3E4841] dark:text-[#83948E]';
                                }
                              }

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={isAnswered}
                                  onClick={() =>
                                    setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                  }
                                  className={`min-h-[42px] px-3 py-2 rounded-lg border text-left text-sm flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-default ${optionCls}`}
                                >
                                  <span className="font-shonar-bangla text-[16px] font-semibold shrink-0">
                                    ({OPTION_LABELS[optIdx]})
                                  </span>
                                  <span className="font-shonar-bangla text-[16px] leading-snug">
                                    <ShonarBanglaText text={opt} />
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Question CRUD & Verification Bar */}
                          <div className="no-print bcs-slide-bar sm:flex-wrap sm:justify-end gap-1.5 w-full pt-2 border-t border-[#CFD4C9] dark:border-[#2A3E48]">
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedExplanations((prev) => ({
                                  ...prev,
                                  [q.id]: !showExplanation,
                                }))
                              }
                              className={`min-h-[40px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg sm:rounded-md border transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.neutral}`}
                            >
                              {showExplanation ? (
                                <EyeOff className="w-3 h-3" />
                              ) : (
                                <Eye className="w-3 h-3" />
                              )}
                              <span>{showExplanation ? 'লুকান' : 'ব্যাখ্যা'}</span>
                            </button>

                            <button
                              type="button"
                              disabled={Boolean(verifyLoading[q.id])}
                              onClick={() => void handleCheckLatest(q, 'verify')}
                              title="Verify latest accuracy against web sources"
                              className={`min-h-[40px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg sm:rounded-md border transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.verify}`}
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>{verifyLoading[q.id] === 'verify' ? 'যাচাই...' : 'Verify'}</span>
                            </button>

                            <button
                              type="button"
                              disabled={Boolean(verifyLoading[q.id])}
                              onClick={() => void handleCheckLatest(q, 'short_note')}
                              title="Generate job-exam short note and related topics"
                              className={`min-h-[40px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg sm:rounded-md border transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.emeraldHover}`}
                            >
                              <BookOpen className="w-3 h-3 text-emerald-700 dark:text-[#68BC95]" />
                              <span>
                                {verifyLoading[q.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditError(null);
                                setEditingQuestion(q);
                              }}
                              className={`min-h-[40px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg sm:rounded-md border transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.neutral}`}
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingQuestion(q)}
                              className={`min-h-[40px] sm:min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg sm:rounded-md border transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.dangerHover}`}
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </div>

                          {showExplanation && (q.explanation || q.updatedNote || isAnswered) && (
                            <div className="p-3 rounded-lg bg-emerald-50/55 dark:bg-[#1B3731]/70 border border-emerald-200/80 dark:border-[#2D5B4E] space-y-1.5 text-xs sm:text-[13.5px] text-[#2F3832] dark:text-[#CBE0D7] leading-relaxed">
                              <p className="font-semibold text-emerald-950 dark:text-[#68BC95]">
                                সঠিক উত্তর:{' '}
                                <span className="font-shonar-bangla text-[15.5px]">
                                  ({OPTION_LABELS[q.correctIndex]}) {q.options[q.correctIndex]}
                                </span>
                              </p>
                              {q.explanation && (
                                <p>
                                  <span className="font-semibold text-[#242B26] dark:text-[#68BC95]">
                                    ব্যাখ্যা:{' '}
                                  </span>
                                  <RichTextWithLinks text={q.explanation} kind="link" />
                                </p>
                              )}
                              {q.updatedNote && (
                                <p className="pt-1 border-t border-emerald-200/80 dark:border-[#2D5B4E]">
                                  <span className="font-semibold text-[#242B26] dark:text-[#68BC95]">
                                    Updated Note:{' '}
                                  </span>
                                  <RichTextWithLinks text={q.updatedNote} kind="link" />
                                </p>
                              )}
                            </div>
                          )}

                          <AnswerFreshnessPanel
                            question={q}
                            result={verifyResults[q.id]}
                            loading={Boolean(verifyLoading[q.id])}
                            loadingMode={verifyLoading[q.id] ?? null}
                            error={verifyErrors[q.id] ?? null}
                            applying={applyingVerifyId === q.id}
                            applied={Boolean(appliedVerifyIds[q.id])}
                            addingToExplanation={addingExplanationId === q.id}
                            addedToExplanation={Boolean(addedExplanationIds[q.id])}
                            onRetry={() =>
                              void handleCheckLatest(q, verifyLastMode[q.id] ?? 'verify')
                            }
                            onApplyUpdate={() => void handleApplyVerification(q)}
                            onAddToExplanation={() =>
                              void handleAddVerificationToExplanation(q)
                            }
                            onResultUpdated={(updated) => {
                              setVerifyResults((prev) => ({
                                ...prev,
                                [q.id]: mergeVerificationResult(prev[q.id], updated),
                              }));
                              setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: false }));
                              setAddedExplanationIds((prev) => ({ ...prev, [q.id]: false }));
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </article>
        );
      })}

      <McqEditorModal
        open={Boolean(editingQuestion)}
        initialValues={
          editingQuestion
            ? {
                id: editingQuestion.id,
                subjectId: editingQuestion.subjectId,
                bcsBatch: editingQuestion.bcsBatch,
                batchGroup: editingQuestion.batchGroup,
                question: editingQuestion.question,
                options: editingQuestion.options,
                correctIndex: editingQuestion.correctIndex,
                explanation: editingQuestion.explanation,
                source: editingQuestion.source,
                updatedNote: editingQuestion.updatedNote ?? '',
              }
            : null
        }
        hideBatchFields
        busy={editBusy}
        error={editError}
        onClose={() => !editBusy && setEditingQuestion(null)}
        onSave={handleSaveEdit}
      />

      <McqTrashConfirmModal
        open={Boolean(deletingQuestion)}
        mode="trash"
        questionText={deletingQuestion?.question}
        busy={deleteBusy}
        onClose={() => !deleteBusy && setDeletingQuestion(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
