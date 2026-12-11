'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Compass,
  ExternalLink,
  FilePlus2,
  Info,
  Lightbulb,
  Loader2,
  MessageSquarePlus,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AiProviderSwitcher } from '@/src/components/AiProviderSwitcher';
import {
  formatShortUrlLabel,
  RichTextWithLinks,
} from '@/src/components/RichTextWithLinks';
import { useAiProvider } from '@/src/contexts/AiProviderContext';
import { useAuth } from '@/src/contexts/AuthContext';
import { saveStudyNote } from '@/src/lib/bcsStore';
import {
  invalidateVerificationCache,
  requestMcqAiVerification,
} from '@/src/lib/mcqAiVerification';
import { getDhakaDateKey } from '@/src/lib/validation';
import type {
  AnswerVerificationResult,
  McqQuestion,
  VerificationMode,
} from '@/src/types/bcs';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

const QUICK_FEEDBACK_PROMPTS = [
  {
    label: 'ভুল তথ্য যাচাই ও সংশোধন করুন',
    prompt:
      'এখানে দেওয়া তথ্যগুলো পুনরায় যাচাই করুন এবং কোনো ভুল থাকলে সঠিক তথ্য ও তথ্যসূত্রসহ শর্ট নোট সংশোধন করুন।',
  },
  {
    label: 'মনে রাখার ছন্দ (Mnemonic) দিন',
    prompt:
      'এই প্রশ্ন ও সংশ্লিষ্ট তথ্য সহজে মনে রাখার জন্য একটি কার্যকর বাংলা ছন্দ বা Mnemonic যোগ করুন।',
  },
  {
    label: '৪টি অপশনই বিশ্লেষণ করুন',
    prompt:
      'এই প্রশ্নের ক, খ, গ, ঘ — চারটি অপশনের প্রতিটি কেন সঠিক বা কেন ভুল, তা স্পষ্টভাবে অপশন বিশ্লেষণে যোগ করুন।',
  },
  {
    label: 'সংশ্লিষ্ট আরও তথ্য/অনুচ্ছেদ যোগ করুন',
    prompt:
      'এই টপিকের সাথে সম্পর্কিত আরও গুরুত্বপূর্ণ তথ্য, সাল, সংবিধানের অনুচ্ছেদ বা পরীক্ষার উপযোগী উদাহরণ যোগ করুন।',
  },
];

interface AnswerFreshnessPanelProps {
  question: McqQuestion;
  result?: AnswerVerificationResult;
  loading?: boolean;
  loadingMode?: VerificationMode | null;
  error?: string | null;
  applying?: boolean;
  applied?: boolean;
  addingToExplanation?: boolean;
  addedToExplanation?: boolean;
  onRetry: () => void;
  onApplyUpdate?: () => void;
  onAddToExplanation?: () => void;
  onResultUpdated?: (updated: AnswerVerificationResult) => void;
}

function buildRevisionNotePayload(
  question: McqQuestion,
  result: AnswerVerificationResult
): { title: string; content: string } {
  const answerIdx = result.suggestedCorrectIndex ?? question.correctIndex;
  const answerLabel = OPTION_LABELS[answerIdx] ?? 'ক';
  const answerText = question.options[answerIdx] ?? question.options[question.correctIndex] ?? '';

  const titleBase = result.topicTitle?.trim() || question.question.trim().slice(0, 72);
  const title = `শর্ট নোট: ${titleBase}`.slice(0, 180);

  const sections: string[] = [];
  sections.push(`প্রশ্ন: ${question.question.trim()}`);
  sections.push(`সঠিক উত্তর: (${answerLabel}) ${answerText}`);
  if (result.shortNote?.trim()) {
    sections.push(`সংক্ষিপ্ত স্টাডি নোট:\n${result.shortNote.trim()}`);
  }
  if (result.hasVerify !== false && result.latestFacts?.trim()) {
    sections.push(`সর্বশেষ তথ্য ও যাচাই (${getDhakaDateKey()}):\n${result.latestFacts.trim()}`);
  }
  if (result.keyFacts && result.keyFacts.length > 0) {
    sections.push(
      `পরীক্ষার জন্য গুরুত্বপূর্ণ তথ্য:\n${result.keyFacts.map((f) => `• ${f}`).join('\n')}`
    );
  }
  if (result.relatedTopics && result.relatedTopics.length > 0) {
    sections.push(
      `সংশ্লিষ্ট ও সম্ভাব্য পরীক্ষার টপিক:\n${result.relatedTopics
        .map((t) => `• ${t.title}: ${t.detail}`)
        .join('\n')}`
    );
  }
  if (result.examTip?.trim()) {
    sections.push(`পরীক্ষার টিপস: ${result.examTip.trim()}`);
  }
  if (result.sources.length > 0) {
    sections.push(
      `তথ্যসূত্র:\n${result.sources.map((s) => `- ${s.title}: ${s.url}`).join('\n')}`
    );
  }

  return {
    title,
    content: sections.join('\n\n'),
  };
}

export function AnswerFreshnessPanel({
  question,
  result,
  loading = false,
  loadingMode = null,
  error = null,
  applying = false,
  applied = false,
  addingToExplanation = false,
  addedToExplanation = false,
  onRetry,
  onApplyUpdate,
  onAddToExplanation,
  onResultUpdated,
}: AnswerFreshnessPanelProps) {
  const { user } = useAuth();
  const { provider, setProvider } = useAiProvider();
  const alternateProvider = provider === 'gemini' ? 'groq' : 'gemini';
  const [savingNote, setSavingNote] = useState(false);
  const [savedNoteCheckedAt, setSavedNoteCheckedAt] = useState<string | null>(null);
  const [noteSaveError, setNoteSaveError] = useState<string | null>(null);
  const [localRefined, setLocalRefined] = useState<{
    key: string;
    result: AnswerVerificationResult;
  } | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackUpdatedAt, setFeedbackUpdatedAt] = useState<string | null>(null);
  const [optionNotesOpen, setOptionNotesOpen] = useState(false);
  const [expandingNote, setExpandingNote] = useState(false);
  const [expandNoteError, setExpandNoteError] = useState<string | null>(null);

  const baseKey = `${question.id}:${result?.checkedAt ?? ''}`;
  const activeResult =
    localRefined && localRefined.key === baseKey ? localRefined.result : result;

  if (!loading && !error && !activeResult) {
    return null;
  }

  const loadingMessage =
    loadingMode === 'short_note'
      ? 'টপিক ও সংশ্লিষ্ট বিষয়ের শর্ট স্টাডি নোট তৈরি হচ্ছে...'
      : loadingMode === 'verify'
        ? 'সর্বশেষ তথ্য ওয়েবে যাচাই করা হচ্ছে...'
        : 'সর্বশেষ তথ্য ওয়েবে যাচাই ও পরীক্ষার সংক্ষিপ্ত নোট তৈরি করা হচ্ছে...';

  if (loading && !activeResult) {
    return (
      <div className="p-3.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] flex items-center gap-2.5 text-xs text-[var(--accent-ink)]">
        <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)] shrink-0" />
        <span>{loadingMessage}</span>
      </div>
    );
  }

  const handleFreshRetry = () => {
    invalidateVerificationCache(question);
    onRetry();
  };

  if (error && !activeResult) {
    return (
      <div role="alert" className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-500/15 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-900 dark:text-rose-100">
        <div className="flex items-center gap-2 min-w-0">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <span className="leading-relaxed">{error}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setProvider(alternateProvider);
              invalidateVerificationCache(question, alternateProvider);
              onRetry();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] font-semibold cursor-pointer shrink-0"
          >
            <Sparkles className="w-3 h-3" />
            {alternateProvider === 'groq' ? 'Groq দিয়ে চেষ্টা করুন' : 'Gemini দিয়ে চেষ্টা করুন'}
          </button>
          <button
            type="button"
            onClick={handleFreshRetry}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-rose-200 dark:border-rose-500/40 text-rose-800 dark:text-rose-100 font-medium hover:bg-rose-100/70 dark:hover:bg-rose-500/25 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3 h-3" />
            আবার চেষ্টা করুন
          </button>
        </div>
      </div>
    );
  }

  if (!activeResult) return null;

  const showVerifySection =
    activeResult.hasVerify !== false && Boolean(activeResult.summary || activeResult.latestFacts);
  const showShortNoteSection = Boolean(
    activeResult.hasShortNote ||
      activeResult.shortNote ||
      (activeResult.keyFacts && activeResult.keyFacts.length > 0) ||
      (activeResult.relatedTopics && activeResult.relatedTopics.length > 0) ||
      activeResult.examTip
  );

  const isUpToDate = activeResult.status === 'up_to_date';
  const isOutdated = activeResult.status === 'outdated';

  const containerStyle = !showVerifySection
    ? 'border-emerald-300/90 bg-emerald-50/60 text-emerald-950 dark:border-emerald-500/35 dark:bg-emerald-500/12 dark:text-emerald-100'
    : isUpToDate
      ? 'border-emerald-300 bg-emerald-50/75 text-emerald-950 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-100'
      : isOutdated
        ? 'border-amber-300 bg-amber-50/85 text-amber-950 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-100'
        : 'border-sky-300 bg-sky-50/75 text-sky-950 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-100';

  const badgeText = !showVerifySection
    ? 'শর্ট স্টাডি নোট ও সংশ্লিষ্ট টপিক'
    : activeResult.changeCategory === 'answer_corrected'
      ? 'উত্তর সংশোধন প্রয়োজন'
      : isUpToDate
        ? 'সর্বশেষ যাচাইকৃত উত্তর'
        : isOutdated
          ? 'হালনাগাদ উত্তর পাওয়া গেছে'
          : 'সময়-সাপেক্ষ / প্রাসঙ্গিক তথ্য';

  const confidenceLabel =
    activeResult.confidence === 'high'
      ? 'উচ্চ নিশ্চয়তা'
      : activeResult.confidence === 'low'
        ? 'সতর্কতা / পুনর্নিরীক্ষণ'
        : activeResult.confidence === 'medium'
          ? 'মাঝারি নিশ্চয়তা'
          : null;

  const suggestedChanged =
    showVerifySection && activeResult.suggestedCorrectIndex !== question.correctIndex;
  const showApply =
    showVerifySection &&
    Boolean(onApplyUpdate) &&
    (!isUpToDate || suggestedChanged) &&
    !applied;

  const isNoteSavedForThisResult = savedNoteCheckedAt === activeResult.checkedAt;

  const handleSaveShortNote = async () => {
    if (!user || savingNote || isNoteSavedForThisResult) return;
    setSavingNote(true);
    setNoteSaveError(null);
    try {
      const { title, content } = buildRevisionNotePayload(question, activeResult);
      await saveStudyNote(user.uid, {
        subjectId: question.subjectId,
        title,
        content,
        pinned: false,
      });
      setSavedNoteCheckedAt(activeResult.checkedAt);
    } catch (err) {
      setNoteSaveError(
        err instanceof Error ? err.message : 'সংক্ষিপ্ত নোট সেভ করা যায়নি।'
      );
    } finally {
      setSavingNote(false);
    }
  };

  const handleSelectQuickPrompt = (prompt: string) => {
    setFeedbackError(null);
    setFeedbackText((prev) => {
      const cleanPrev = prev.trim();
      if (!cleanPrev) return prompt;
      if (cleanPrev.includes(prompt)) return prev;
      return `${cleanPrev}\n${prompt}`;
    });
  };

  const handleSubmitFeedback = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = feedbackText.trim();
    if (trimmed.length < 3 || submittingFeedback) return;
    if (!user) {
      setFeedbackError('AI-কে মন্তব্য পাঠাতে অনুগ্রহ করে আগে সাইন-ইন করুন।');
      return;
    }

    setSubmittingFeedback(true);
    setFeedbackError(null);
    try {
      const activeMode: VerificationMode =
        showVerifySection && showShortNoteSection
          ? 'both'
          : showVerifySection
            ? 'verify'
            : 'short_note';

      const data = await requestMcqAiVerification({
        user,
        question,
        mode: activeMode,
        provider,
        followUpComment: trimmed,
        previousResult: activeResult,
      });

      setLocalRefined({ key: baseKey, result: data });
      onResultUpdated?.(data);
      setFeedbackUpdatedAt(data.checkedAt);
      setFeedbackText('');
      setFeedbackOpen(false);
    } catch (err) {
      setFeedbackError(
        err instanceof Error ? err.message : 'মন্তব্য অনুযায়ী তথ্য আপডেট করা যায়নি।'
      );
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleExpandToShortNote = async () => {
    if (!user || expandingNote || loading || submittingFeedback) return;
    setExpandingNote(true);
    setExpandNoteError(null);
    try {
      const data = await requestMcqAiVerification({
        user,
        question,
        mode: 'both',
        provider,
        previousResult: activeResult,
      });
      setLocalRefined({ key: baseKey, result: data });
      onResultUpdated?.(data);
    } catch (err) {
      setExpandNoteError(
        err instanceof Error ? err.message : 'শর্ট স্টাডি নোট তৈরি করা যায়নি।'
      );
    } finally {
      setExpandingNote(false);
    }
  };

  return (
    <div className={`p-3.5 sm:p-4 rounded-xl border space-y-3 text-xs ${containerStyle}`}>
      {loading && (
        <div className="px-3 py-2 rounded-lg bg-[var(--bg-surface)]/85 border border-[var(--accent-border)] flex items-center gap-2 text-xs text-[var(--accent-ink)]">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent-primary)] shrink-0" />
          <span>{loadingMessage}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="px-3 py-2 rounded-lg bg-rose-50/90 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 flex items-center justify-between gap-2 text-xs text-rose-900 dark:text-rose-100">
          <span>{error}</span>
          <button
            type="button"
            onClick={handleFreshRetry}
            className="underline font-semibold cursor-pointer shrink-0"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 font-semibold">
          {!showVerifySection ? (
            <BookOpen className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          ) : isUpToDate ? (
            <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          ) : isOutdated ? (
            <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" />
          )}
          <span>{badgeText}</span>
          {showVerifySection && confidenceLabel && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg-surface)]/80 border border-[var(--border-hairline)] text-[10.5px] font-medium text-[var(--ink-secondary)]">
              <ShieldCheck className="w-3 h-3 text-[var(--accent-primary)]" />
              {confidenceLabel}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[var(--accent-primary)]" />
            {activeResult.modelUsed}
          </span>
          <AiProviderSwitcher variant="inline" disabled={loading || submittingFeedback || expandingNote} />
          <button
            type="button"
            onClick={handleFreshRetry}
            className="underline hover:text-[var(--ink-primary)] cursor-pointer"
          >
            {showVerifySection ? 'পুনরায় যাচাই' : 'রিজেনারেট'}
          </button>
        </div>
      </div>

      {/* Verdict & Latest Fact Comparison */}
      {showVerifySection && (
        <div className="space-y-1.5 font-bangla-ui">
          {activeResult.summary && (
            <p className="text-[13.5px] sm:text-sm font-semibold leading-[1.7]">
              <RichTextWithLinks text={activeResult.summary} kind="link" />
            </p>
          )}
          {activeResult.latestFacts && (
            <p className="text-[13.5px] sm:text-sm leading-[1.72] text-[var(--ink-secondary)]">
              <RichTextWithLinks text={activeResult.latestFacts} kind="link" />
            </p>
          )}
        </div>
      )}

      {suggestedChanged && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="px-3.5 py-2.5 rounded-lg bg-[var(--bg-surface)]/80 border border-[var(--border-hairline)] text-[var(--ink-muted)]">
            <div className="text-[11px] font-semibold uppercase tracking-wide mb-0.5">
              ব্যাংকে চিহ্নিত উত্তর
            </div>
            <div className="font-bangla-ui text-[14.5px] line-through opacity-80">
              ({OPTION_LABELS[question.correctIndex]}){' '}
              {question.options[question.correctIndex]}
            </div>
          </div>
          <div className="px-3.5 py-2.5 rounded-lg bg-[var(--bg-surface)] border border-amber-300 dark:border-amber-500/40 text-[var(--ink-primary)]">
            <div className="text-[11px] font-semibold text-amber-900 dark:text-amber-300 mb-0.5">
              যাচাইকৃত সঠিক উত্তর
            </div>
            <div className="font-bangla-ui text-[15px] sm:text-[15.5px] font-semibold">
              ({OPTION_LABELS[activeResult.suggestedCorrectIndex]}){' '}
              {question.options[activeResult.suggestedCorrectIndex]}
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Option-by-Option Audit */}
      {showVerifySection && activeResult.optionNotes && activeResult.optionNotes.length > 0 && (
        <div className="rounded-xl bg-[var(--bg-surface)]/85 border border-[var(--border-hairline)] overflow-hidden">
          <button
            type="button"
            onClick={() => setOptionNotesOpen((prev) => !prev)}
            className="w-full px-3.5 py-2 flex items-center justify-between gap-2 text-left text-[11.5px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] transition-colors cursor-pointer"
          >
            <span>৪টি অপশনের তুলনামূলক বিশ্লেষণ ({activeResult.optionNotes.length})</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[var(--ink-muted)] transition-transform ${
                optionNotesOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
          {optionNotesOpen && (
            <div className="px-3.5 pb-3 pt-1 space-y-1.5 border-t border-[var(--border-hairline)]">
              {activeResult.optionNotes.map((item) => {
                const isSuggested = item.index === activeResult.suggestedCorrectIndex;
                return (
                  <div
                    key={item.index}
                    className={`flex items-start gap-2 px-2.5 py-1.5 rounded-lg text-[12.5px] leading-[1.6] ${
                      isSuggested
                        ? 'bg-[var(--accent-soft)] text-[var(--ink-primary)] border border-[var(--accent-border)]'
                        : 'text-[var(--ink-secondary)]'
                    }`}
                  >
                    <span className="font-bangla-ui font-bold shrink-0">
                      ({OPTION_LABELS[item.index] ?? item.index + 1})
                    </span>
                    <span>
                      <RichTextWithLinks text={item.note} kind="link" />
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Exam-Oriented Short Note & Related Topics Block */}
      {showShortNoteSection && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-3 text-[var(--ink-primary)]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
              <span className="font-display text-xs sm:text-[13.5px] font-bold text-[var(--ink-primary)] truncate">
                {activeResult.topicTitle || 'টপিক স্টাডি শর্ট নোট'}
              </span>
            </div>
            <span className="text-[10.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)]">
              Job Exam Short Note
            </span>
          </div>

          {activeResult.shortNote && (
            <p className="reading-explanation text-[13.5px] sm:text-sm leading-[1.78] text-[var(--ink-secondary)] whitespace-pre-line">
              <RichTextWithLinks text={activeResult.shortNote} kind="link" />
            </p>
          )}

          {activeResult.keyFacts && activeResult.keyFacts.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11.5px] font-semibold text-[var(--accent-ink)]">
                পরীক্ষার জন্য গুরুত্বপূর্ণ তথ্য:
              </div>
              <ul className="space-y-1.5 pl-1">
                {activeResult.keyFacts.map((fact, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-[13px] sm:text-[13.5px] leading-[1.65] text-[var(--ink-secondary)]"
                  >
                    <span
                      className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      <RichTextWithLinks text={fact} kind="link" />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeResult.relatedTopics && activeResult.relatedTopics.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--ink-primary)]">
                <Compass className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>সংশ্লিষ্ট ও সম্ভাব্য পরীক্ষার টপিক:</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {activeResult.relatedTopics.map((topic, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 sm:p-3 rounded-lg bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] space-y-1"
                  >
                    <div className="text-xs font-semibold text-[var(--accent-ink)]">
                      {topic.title}
                    </div>
                    <p className="text-[12.5px] leading-[1.6] text-[var(--ink-secondary)]">
                      <RichTextWithLinks text={topic.detail} kind="link" />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeResult.examTip && (
            <div className="p-2.5 sm:p-3 rounded-lg bg-amber-50/80 dark:bg-amber-500/12 border border-amber-200/90 dark:border-amber-500/30 flex items-start gap-2 text-[12.5px] sm:text-[13px] leading-[1.6] text-amber-950 dark:text-amber-100">
              <Lightbulb className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-semibold">পরীক্ষার টিপস: </span>
                <RichTextWithLinks text={activeResult.examTip} kind="link" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sources */}
      {activeResult.sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="font-semibold text-[var(--ink-secondary)]">তথ্যসূত্র:</span>
          {activeResult.sources.map((src) => {
            const cleanLabel =
              src.title && !/^https?:\/\//i.test(src.title.trim())
                ? src.title.trim()
                : formatShortUrlLabel(src.url, 'source');
            return (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                title={src.url}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[11px] font-medium text-[var(--ink-primary)] hover:text-[var(--accent-ink)] hover:border-[var(--accent-primary)] transition-colors max-w-[220px] truncate"
              >
                <span className="truncate">{cleanLabel}</span>
                <ExternalLink className="w-2.5 h-2.5 shrink-0" />
              </a>
            );
          })}
        </div>
      )}

      {(activeResult.userFeedback || feedbackUpdatedAt === activeResult.checkedAt) && (
        <div className="px-3 py-2 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[12px] leading-relaxed text-[var(--accent-ink)] flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">
              আপনার মন্তব্য অনুযায়ী তথ্য আপডেট করা হয়েছে:
            </span>{' '}
            <span>{activeResult.userFeedback ?? 'অনুরোধকৃত পরিবর্তন যুক্ত হয়েছে।'}</span>
          </div>
        </div>
      )}

      {feedbackOpen && (
        <form
          onSubmit={(e) => void handleSubmitFeedback(e)}
          className="p-3 sm:p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--accent-border)] space-y-2.5 text-[var(--ink-primary)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={`ai-feedback-${question.id}`}
              className="text-xs font-semibold text-[var(--accent-ink)]"
            >
              AI-এর তথ্যে ভুল সংশোধন বা নতুন তথ্য অনুরোধ করুন
            </label>
            <button
              type="button"
              onClick={() => {
                setFeedbackOpen(false);
                setFeedbackError(null);
              }}
              disabled={submittingFeedback}
              className="text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_FEEDBACK_PROMPTS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={submittingFeedback}
                onClick={() => handleSelectQuickPrompt(preset.prompt)}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] text-[11.5px] font-medium text-[var(--ink-primary)] transition-colors cursor-pointer disabled:opacity-50"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <textarea
            id={`ai-feedback-${question.id}`}
            rows={2}
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            disabled={submittingFeedback}
            maxLength={600}
            placeholder="কোন তথ্যটি ভুল মনে হচ্ছে তা লিখুন অথবা কী নতুন তথ্য (যেমন: ছন্দ, ধারা, সাম্প্রতিক আপডেট, উদাহরণ) যোগ করতে চান লিখুন..."
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] px-3 py-2 text-[13px] leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] resize-y"
          />

          {feedbackError && (
            <p role="alert" className="text-[11.5px] text-rose-700 dark:text-rose-400 font-medium">
              {feedbackError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--ink-muted)]">
              ওয়েব সার্চ ও তথ্যসূত্র যাচাই করে নোট আপডেট করা হবে
            </span>
            <button
              type="submit"
              disabled={submittingFeedback || feedbackText.trim().length < 3}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-[var(--accent-on-primary)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {submittingFeedback ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{submittingFeedback ? 'যাচাই ও আপডেট হচ্ছে...' : 'আপডেট অনুরোধ পাঠান'}</span>
            </button>
          </div>
        </form>
      )}

      {noteSaveError && (
        <p role="alert" className="text-[11.5px] text-rose-700 dark:text-rose-400 font-medium">
          {noteSaveError}
        </p>
      )}

      {expandNoteError && (
        <p role="alert" className="text-[11.5px] text-rose-700 dark:text-rose-400 font-medium">
          {expandNoteError}
        </p>
      )}

      {/* Footer Persistence & Feedback Actions */}
      <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading || submittingFeedback || expandingNote}
            onClick={() => {
              setFeedbackError(null);
              setFeedbackOpen((prev) => !prev);
            }}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] disabled:opacity-50 text-[var(--ink-primary)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <MessageSquarePlus className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>{feedbackOpen ? 'মন্তব্য বক্স বন্ধ করুন' : 'ভুল সংশোধন / AI-কে মন্তব্য করুন'}</span>
          </button>

          {showVerifySection && !showShortNoteSection && user && (
            <button
              type="button"
              disabled={expandingNote || loading || submittingFeedback}
              onClick={() => void handleExpandToShortNote()}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--accent-border)] hover:bg-[var(--accent-soft)] disabled:opacity-50 text-[var(--accent-ink)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {expandingNote ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              )}
              <span>{expandingNote ? 'নোট তৈরি হচ্ছে...' : 'সংক্ষিপ্ত নোটও তৈরি করুন'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {showShortNoteSection && user && (
            isNoteSavedForThisResult ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-ink)]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Revision Notes-এ সেভ হয়েছে
              </span>
            ) : (
              <button
                type="button"
                disabled={savingNote}
                onClick={() => void handleSaveShortNote()}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] disabled:opacity-50 text-[var(--ink-primary)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {savingNote ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <BookMarked className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                )}
                <span>{savingNote ? 'সেভ হচ্ছে...' : 'শর্ট নোট সেভ করুন'}</span>
              </button>
            )
          )}

          {(Boolean(onAddToExplanation) || addedToExplanation) &&
            (addedToExplanation ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-ink)]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                ব্যাখ্যায় যুক্ত হয়েছে
              </span>
            ) : (
              <button
                type="button"
                disabled={addingToExplanation}
                onClick={onAddToExplanation}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--accent-border)] hover:bg-[var(--accent-soft)] disabled:opacity-50 text-[var(--accent-ink)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {addingToExplanation ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FilePlus2 className="w-3.5 h-3.5" />
                )}
                <span>{addingToExplanation ? 'যুক্ত হচ্ছে...' : 'ব্যাখ্যায় যুক্ত করুন'}</span>
              </button>
            ))}

          {(showApply || applied) &&
            (applied ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-ink)]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                হালনাগাদ উত্তর ও নোট আপনার প্রশ্ন ব্যাংকে সংরক্ষিত হয়েছে
              </span>
            ) : (
              <button
                type="button"
                disabled={applying}
                onClick={onApplyUpdate}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-[var(--accent-on-primary)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {applying ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>প্রশ্ন ব্যাংকে হালনাগাদ সংরক্ষণ করুন</span>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
