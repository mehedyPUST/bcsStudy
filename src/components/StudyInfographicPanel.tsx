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
  mergeVerificationResult,
  moveQuestionToTrash,
  saveBankQuestion,
  saveStudyNote,
} from '@/src/lib/bcsStore';
import {
  appendMcqVerificationExplanation,
  applyMcqVerificationToBank,
  requestMcqAiVerification,
} from '@/src/lib/mcqAiVerification';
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
      const data = await requestMcqAiVerification({ user, question: q, mode });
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
      await applyMcqVerificationToBank(user.uid, q, verdict, {
        fallbackBatch: 'Study Infographic',
        fallbackBatchGroup: 'custom',
        fallbackSource: 'Study Infographic',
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
      await appendMcqVerificationExplanation(user.uid, q, verdict, {
        fallbackBatch: 'Study Infographic',
        fallbackBatchGroup: 'custom',
        fallbackSource: 'Study Infographic',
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
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-10 text-center">
        <p className="text-sm font-semibold text-[var(--ink-primary)]">
          No study infographics match this subject or search filter
        </p>
        <p className="text-xs text-[var(--ink-muted)] mt-1.5">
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
              ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-500/15 dark:border-rose-500/35 dark:text-rose-100'
              : 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {sheetNotice.kind === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" />
            )}
            <span>{sheetNotice.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setSheetNotice(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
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
            className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl overflow-hidden"
          >
            {/* Header & Primary Study Actions */}
            <header className="px-4 py-4 sm:px-6 sm:py-5 border-b border-[var(--border-hairline)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ink-muted)] font-medium">
                  <span className="font-semibold text-[var(--accent-ink)]">
                    {subject?.nameBn ?? info.subjectId}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{info.sourceName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{info.publishedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{visibleMcqs.length} MCQs</span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--ink-primary)] leading-snug">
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
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                  <ShonarBanglaText text={info.subtitleBn} />
                </p>
              </div>

              <div className="no-print bcs-slide-bar sm:flex-wrap gap-2 w-full lg:w-auto shrink-0">
                {focusedId && onFocusInfographic && (
                  <button
                    type="button"
                    onClick={() => onFocusInfographic(null)}
                    className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-soft)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>All Guides</span>
                  </button>
                )}
                {onLaunchPracticeSet && visibleMcqs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onLaunchPracticeSet(visibleMcqs, info.titleEn)}
                    className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold'
                      : 'bg-[var(--bg-surface-soft)] border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-elevated)]'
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
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-soft)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] rounded-lg transition-colors whitespace-nowrap shrink-0"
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
                  <div className="rounded-xl border border-[var(--border-hairline)] overflow-hidden bg-[var(--bg-surface-soft)]">
                    {!imgFailed[info.id] ? (
                      <img
                        src={info.imageUrl}
                        alt={info.titleBn}
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed((prev) => ({ ...prev, [info.id]: true }))}
                        className="w-full h-auto object-cover block"
                      />
                    ) : (
                      <div className="aspect-video p-6 flex flex-col items-center justify-center text-center bg-[var(--bg-surface-soft)]">
                        <BookOpen
                          className="w-8 h-8 text-[var(--accent-primary)] mb-2"
                          aria-hidden="true"
                        />
                        <p className="text-sm font-semibold text-[var(--ink-primary)]">
                          {info.titleBn}
                        </p>
                        <p className="text-xs text-[var(--ink-muted)] mt-1">
                          {info.sourceName}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* At-a-Glance Fact Sheet Table */}
                  <div className="rounded-xl border border-[var(--border-strong)] overflow-hidden">
                    <div className="px-4 py-3 bg-[var(--bg-surface-soft)] border-b border-[var(--border-hairline)]">
                      <h4 className="text-sm font-semibold text-[var(--ink-primary)]">
                        একনজরে জিয়াউর রহমান
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[var(--border-hairline)] text-xs text-[var(--ink-muted)] bg-[var(--bg-surface-soft)]">
                            <th className="py-2 px-4 font-semibold w-[36%]">বিষয়</th>
                            <th className="py-2 px-4 font-semibold">তথ্য</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-hairline)]">
                          {info.quickFacts.map((row) => (
                            <tr
                              key={row.label}
                              className="hover:bg-[var(--bg-surface-soft)]/70"
                            >
                              <td className="py-2.5 px-4 font-semibold text-[var(--ink-secondary)] align-top">
                                {row.label}
                              </td>
                              <td className="py-2.5 px-4 text-[var(--ink-primary)] align-top leading-relaxed">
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
                  <p className="text-[15px] text-[var(--ink-primary)] leading-[1.8]">
                    {info.summary}
                  </p>

                  <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
                    {info.sections.map((section, idx) => (
                      <section key={section.id} className="py-4 space-y-2.5">
                        <h4 className="font-display text-base font-bold text-[var(--ink-primary)]">
                          0{idx + 1}. {section.title}
                        </h4>
                        {section.body && (
                          <p className="text-[14.5px] text-[var(--ink-secondary)] leading-[1.8]">
                            {section.body}
                          </p>
                        )}
                        {section.timeline && (
                          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            {section.timeline.map((step) => (
                              <div
                                key={step.period}
                                className="p-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)]"
                              >
                                <dt className="text-xs font-semibold font-mono-tabular text-[var(--accent-ink)]">
                                  {step.period}
                                </dt>
                                <dd className="text-[13.5px] text-[var(--ink-primary)] mt-1 leading-relaxed">
                                  {step.event}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        {section.bullets && (
                          <ul className="space-y-1.5 text-[14.5px] text-[var(--ink-secondary)] leading-[1.75] list-disc pl-5">
                            {section.bullets.map((bullet) => (
                              <li key={bullet}>{bullet}</li>
                            ))}
                          </ul>
                        )}
                      </section>
                    ))}
                  </div>

                  {/* Exam Highlights */}
                  <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4 sm:p-5 space-y-2.5">
                    <h4 className="font-display text-sm sm:text-base font-bold text-[var(--accent-ink)]">
                      পরীক্ষায় আসা গুরুত্বপূর্ণ তথ্য
                    </h4>
                    <ul className="space-y-1.5 text-[14px] text-[var(--ink-primary)] leading-[1.7] list-disc pl-5">
                      {info.examHighlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Quick FAQ Accordion */}
              {info.faqs.length > 0 && (
                <section className="pt-2 border-t border-[var(--border-hairline)] space-y-3">
                  <h4 className="font-display text-base font-bold text-[var(--ink-primary)]">
                    দ্রুত রিভিশন প্রশ্নোত্তর (FAQ)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {info.faqs.map((faq, idx) => {
                      const key = `${info.id}-faq-${idx}`;
                      const isOpen = faqOpen[key] ?? true;
                      return (
                        <div
                          key={key}
                          className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] overflow-hidden"
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setFaqOpen((prev) => ({ ...prev, [key]: !isOpen }))}
                            className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface-elevated)] cursor-pointer"
                          >
                            <span>{faq.question}</span>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 shrink-0 text-[var(--ink-muted)]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 shrink-0 text-[var(--ink-muted)]" />
                            )}
                          </button>
                          {isOpen && (
                            <p className="px-4 pb-3.5 text-[13.5px] text-[var(--ink-secondary)] leading-relaxed">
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
              <section className="pt-4 border-t border-[var(--border-hairline)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display text-base font-bold text-[var(--ink-primary)]">
                      <ShonarBanglaText text={`জিয়াউর রহমান সম্পর্কে MCQ অনুশীলন (${visibleMcqs.length}টি প্রশ্ন)`} />
                    </h4>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5 font-mono-tabular">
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
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-soft)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reset Quiz</span>
                      </button>
                    )}
                    {onLaunchPracticeSet && visibleMcqs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onLaunchPracticeSet(visibleMcqs, info.titleEn)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--accent-ink)] dark:text-[var(--accent-on-primary)] bg-[var(--accent-soft)] dark:bg-[var(--accent-primary)] border border-[var(--accent-border)] hover:opacity-90 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Open in Practice Desk</span>
                      </button>
                    )}
                  </div>
                </div>

                {visibleMcqs.length === 0 ? (
                  <div className="p-6 rounded-xl border border-[var(--border-hairline)] text-center text-xs text-[var(--ink-muted)]">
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
                          className="p-4 sm:p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] leading-relaxed">
                              <span className="font-mono-tabular text-[var(--ink-muted)] mr-1.5">
                                {qIdx + 1}.
                              </span>
                              <ShonarBanglaText text={q.question} />
                            </h5>
                            {isAnswered && (
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                                  isCorrect
                                    ? 'text-[var(--success-ink)]'
                                    : 'text-[var(--danger-ink)]'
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
                                'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface-elevated)]';
                              if (isAnswered) {
                                if (correctThis) {
                                  optionCls =
                                    'bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--success-ink)] font-semibold ring-1 ring-[var(--success-border)]/45';
                                } else if (selectedThis) {
                                  optionCls =
                                    'bg-[var(--danger-bg)] border-[var(--danger-border)] text-[var(--danger-ink)] font-medium ring-1 ring-[var(--danger-border)]/40';
                                } else {
                                  optionCls =
                                    'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] text-[var(--ink-muted)] opacity-80';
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
                                  <span className="font-baloo-da text-[16px] font-semibold shrink-0">
                                    ({OPTION_LABELS[optIdx]})
                                  </span>
                                  <span className="reading-option leading-snug">
                                    <ShonarBanglaText text={opt} />
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Question CRUD & Verification Bar */}
                          <div className="no-print bcs-slide-bar sm:flex-wrap sm:justify-end gap-1.5 w-full pt-2 border-t border-[var(--border-hairline)]">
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
                              <BookOpen className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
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
                            <div className="p-3 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] space-y-1.5 reading-explanation text-xs sm:text-[13.5px] text-[var(--ink-secondary)] leading-relaxed">
                              <p className="font-semibold text-[var(--accent-ink)]">
                                সঠিক উত্তর:{' '}
                                <span className="font-bangla-ui text-[14.5px]">
                                  ({OPTION_LABELS[q.correctIndex]}) {q.options[q.correctIndex]}
                                </span>
                              </p>
                              {q.explanation && (
                                <p>
                                  <span className="font-semibold text-[var(--ink-primary)]">
                                    ব্যাখ্যা:{' '}
                                  </span>
                                  <RichTextWithLinks text={q.explanation} kind="link" />
                                </p>
                              )}
                              {q.updatedNote && (
                                <p className="pt-1 border-t border-[var(--accent-border)]">
                                  <span className="font-semibold text-[var(--ink-primary)]">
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
