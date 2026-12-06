'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  CheckCircle2,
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
      <div className="p-3.5 rounded-xl border border-emerald-200/80 dark:border-[#2D5B4E] bg-emerald-50/50 dark:bg-[#1B3731]/75 flex items-center gap-2.5 text-xs text-emerald-900 dark:text-[#CBE0D7]">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-700 dark:text-[#68BC95] shrink-0" />
        <span>{loadingMessage}</span>
      </div>
    );
  }

  if (error && !activeResult) {
    return (
      <div className="p-3.5 rounded-xl border border-rose-200 dark:border-[#D2838E]/70 bg-rose-50/75 dark:bg-[#2E2024] flex flex-wrap items-center justify-between gap-2 text-xs text-rose-900 dark:text-[#FFE4E6]">
        <div className="flex items-center gap-2 min-w-0">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-[#D2838E] shrink-0" />
          <span className="leading-relaxed">{error}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setProvider(alternateProvider);
              onRetry();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] text-white dark:text-[#0F191C] font-semibold cursor-pointer shrink-0"
          >
            <Sparkles className="w-3 h-3" />
            {alternateProvider === 'groq' ? 'Groq দিয়ে চেষ্টা করুন' : 'Gemini দিয়ে চেষ্টা করুন'}
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] border border-rose-200 dark:border-[#D2838E]/60 text-rose-800 dark:text-[#FFE4E6] font-medium hover:bg-rose-100/60 dark:hover:bg-[#352429] cursor-pointer shrink-0"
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
    ? 'border-emerald-300/90 bg-emerald-50/60 text-emerald-950 dark:border-[#2D5B4E] dark:bg-[#1B3731]/70 dark:text-[#CBE0D7]'
    : isUpToDate
      ? 'border-emerald-300 bg-emerald-50/75 text-emerald-950 dark:border-[#2D5B4E] dark:bg-[#1B3731]/80 dark:text-[#CBE0D7]'
      : isOutdated
        ? 'border-amber-300 bg-amber-50/85 text-amber-950 dark:border-[#D6AA5E]/70 dark:bg-[#2F2A1D] dark:text-[#FEF3C7]'
        : 'border-sky-300 bg-sky-50/75 text-sky-950 dark:border-[#324753] dark:bg-[#1E2E36] dark:text-[#D5DFDA]';

  const badgeText = !showVerifySection
    ? 'শর্ট স্টাডি নোট ও সংশ্লিষ্ট টপিক'
    : isUpToDate
      ? 'সর্বশেষ যাচাইকৃত উত্তর'
      : isOutdated
        ? 'হালনাগাদ উত্তর পাওয়া গেছে'
        : 'সময়-সাপেক্ষ / প্রাসঙ্গিক তথ্য';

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
      const token = await user.getIdToken();
      const activeMode: VerificationMode =
        showVerifySection && showShortNoteSection
          ? 'both'
          : showVerifySection
            ? 'verify'
            : 'short_note';

      const res = await fetch('/api/groq/verify-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode: activeMode,
          provider,
          question: question.question,
          options: question.options,
          currentCorrectIndex: question.correctIndex,
          explanation: question.explanation,
          bcsBatch: question.bcsBatch,
          source: question.source,
          updatedNote: question.updatedNote,
          subjectId: question.subjectId,
          followUpComment: trimmed,
          previousResult: {
            status: activeResult.status,
            suggestedCorrectIndex: activeResult.suggestedCorrectIndex,
            summary: activeResult.summary,
            latestFacts: activeResult.latestFacts,
            topicTitle: activeResult.topicTitle,
            shortNote: activeResult.shortNote,
            keyFacts: activeResult.keyFacts,
            relatedTopics: activeResult.relatedTopics,
            examTip: activeResult.examTip,
          },
        }),
      });

      const data = (await res.json()) as AnswerVerificationResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `তথ্য আপডেট করা যায়নি (HTTP ${res.status}).`);
      }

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

  return (
    <div className={`p-3.5 sm:p-4 rounded-xl border space-y-3 text-xs ${containerStyle}`}>
      {loading && (
        <div className="px-3 py-2 rounded-lg bg-[#F2F3ED]/80 dark:bg-[#18252B]/80 border border-emerald-300/80 dark:border-[#2D5B4E] flex items-center gap-2 text-xs text-emerald-900 dark:text-[#CBE0D7]">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700 dark:text-[#68BC95] shrink-0" />
          <span>{loadingMessage}</span>
        </div>
      )}

      {error && (
        <div className="px-3 py-2 rounded-lg bg-rose-50/90 dark:bg-[#2E2024] border border-rose-200 dark:border-[#D2838E]/60 flex items-center justify-between gap-2 text-xs text-rose-900 dark:text-[#FFE4E6]">
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="underline font-semibold cursor-pointer shrink-0"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold">
          {!showVerifySection ? (
            <BookOpen className="w-4 h-4 text-emerald-700 dark:text-[#68BC95] shrink-0" />
          ) : isUpToDate ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-[#68BC95] shrink-0" />
          ) : isOutdated ? (
            <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-[#D6AA5E] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-sky-700 dark:text-[#74AFCB] shrink-0" />
          )}
          <span>{badgeText}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#525D56] dark:text-[#AABAB3]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 dark:text-[#68BC95]" />
            {activeResult.modelUsed}
          </span>
          <AiProviderSwitcher variant="inline" disabled={loading || submittingFeedback} />
          <button
            type="button"
            onClick={onRetry}
            className="underline hover:text-[#242B26] dark:hover:text-[#68BC95] cursor-pointer"
          >
            {showVerifySection ? 'পুনরায় যাচাই' : 'রিজেনারেট'}
          </button>
        </div>
      </div>

      {/* Verdict & Latest Fact Comparison */}
      {showVerifySection && (
        <div className="space-y-1.5 font-baloo-da">
          {activeResult.summary && (
            <p className="text-[13.5px] sm:text-sm font-semibold leading-[1.7]">
              <RichTextWithLinks text={activeResult.summary} kind="link" />
            </p>
          )}
          {activeResult.latestFacts && (
            <p className="text-[13.5px] sm:text-sm leading-[1.72] text-[#2F3832] dark:text-[#C9D6DA]">
              <RichTextWithLinks text={activeResult.latestFacts} kind="link" />
            </p>
          )}
        </div>
      )}

      {suggestedChanged && (
        <div className="px-3.5 py-2.5 rounded-lg bg-[#F2F3ED]/95 dark:bg-[#18252B] border border-amber-300 dark:border-[#D6AA5E]/70 text-[#242B26] dark:text-[#D5DFDA]">
          <span className="font-semibold text-amber-900 dark:text-[#D6AA5E]">সর্বশেষ প্রস্তাবিত উত্তর: </span>
          <span className="font-baloo-da text-[16px] sm:text-[17px] font-medium">
            ({OPTION_LABELS[activeResult.suggestedCorrectIndex]}){' '}
            {question.options[activeResult.suggestedCorrectIndex]}
          </span>
        </div>
      )}

      {/* Exam-Oriented Short Note & Related Topics Block */}
      {showShortNoteSection && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#F2F3ED]/90 dark:bg-[#18252B]/95 border border-[#CFD4C9] dark:border-[#2A3E48] space-y-3 text-[#242B26] dark:text-[#D5DFDA]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#CFD4C9] dark:border-[#2A3E48]">
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 text-emerald-700 dark:text-[#68BC95] shrink-0" aria-hidden="true" />
              <span className="font-display text-xs sm:text-[13.5px] font-bold text-[#242B26] dark:text-[#D5DFDA] truncate">
                {activeResult.topicTitle || 'টপিক স্টাডি শর্ট নোট'}
              </span>
            </div>
            <span className="text-[10.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 dark:bg-[#1B3731] text-emerald-800 dark:text-[#68BC95] border border-emerald-200/80 dark:border-[#2D5B4E]">
              Job Exam Short Note
            </span>
          </div>

          {activeResult.shortNote && (
            <p className="font-baloo-da text-[13.5px] sm:text-sm leading-[1.78] text-[#2F3832] dark:text-[#D9E3E6] whitespace-pre-line">
              <RichTextWithLinks text={activeResult.shortNote} kind="link" />
            </p>
          )}

          {activeResult.keyFacts && activeResult.keyFacts.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11.5px] font-semibold text-emerald-900 dark:text-[#68BC95]">
                পরীক্ষার জন্য গুরুত্বপূর্ণ তথ্য:
              </div>
              <ul className="space-y-1.5 pl-1">
                {activeResult.keyFacts.map((fact, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-[13px] sm:text-[13.5px] leading-[1.65] text-[#2F3832] dark:text-[#C9D6DA]"
                  >
                    <span
                      className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#2C684C] dark:bg-[#4FA67F] shrink-0"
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
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#2F3832] dark:text-[#D5DFDA]">
                <Compass className="w-3.5 h-3.5 text-emerald-700 dark:text-[#68BC95]" aria-hidden="true" />
                <span>সংশ্লিষ্ট ও সম্ভাব্য পরীক্ষার টপিক:</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {activeResult.relatedTopics.map((topic, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 sm:p-3 rounded-lg bg-[#E2E5DC]/90 dark:bg-[#1E2E36] border border-[#CFD4C9] dark:border-[#324753] space-y-1"
                  >
                    <div className="text-xs font-semibold text-emerald-900 dark:text-[#68BC95]">
                      {topic.title}
                    </div>
                    <p className="text-[12.5px] leading-[1.6] text-[#3E4841] dark:text-[#AABAB3]">
                      <RichTextWithLinks text={topic.detail} kind="link" />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeResult.examTip && (
            <div className="p-2.5 sm:p-3 rounded-lg bg-amber-50/75 dark:bg-[#2F2A1D]/75 border border-amber-200/90 dark:border-[#D6AA5E]/40 flex items-start gap-2 text-[12.5px] sm:text-[13px] leading-[1.6] text-amber-950 dark:text-[#FEF3C7]">
              <Lightbulb className="w-4 h-4 text-amber-700 dark:text-[#D6AA5E] shrink-0 mt-0.5" aria-hidden="true" />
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
          <span className="font-semibold text-[#3E4841] dark:text-[#AABAB3]">তথ্যসূত্র:</span>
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
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F2F3ED] dark:bg-[#18252B] border border-slate-300 dark:border-[#324753] text-[11px] font-medium text-[#2F3832] dark:text-[#D5DFDA] hover:text-emerald-800 dark:hover:border-[#68BC95] dark:hover:text-[#68BC95] hover:border-emerald-400 transition-colors max-w-[220px] truncate"
              >
                <span className="truncate">{cleanLabel}</span>
                <ExternalLink className="w-2.5 h-2.5 shrink-0" />
              </a>
            );
          })}
        </div>
      )}

      {(activeResult.userFeedback || feedbackUpdatedAt === activeResult.checkedAt) && (
        <div className="px-3 py-2 rounded-lg bg-emerald-50/75 dark:bg-[#1B3731]/80 border border-emerald-200/80 dark:border-[#2D5B4E] text-[12px] leading-relaxed text-emerald-950 dark:text-[#CBE0D7] flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-[#68BC95] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-emerald-800 dark:text-[#68BC95]">
              আপনার মন্তব্য অনুযায়ী তথ্য আপডেট করা হয়েছে:
            </span>{' '}
            <span>{activeResult.userFeedback ?? 'অনুরোধকৃত পরিবর্তন যুক্ত হয়েছে।'}</span>
          </div>
        </div>
      )}

      {feedbackOpen && (
        <form
          onSubmit={(e) => void handleSubmitFeedback(e)}
          className="p-3 sm:p-3.5 rounded-xl bg-[#F2F3ED]/95 dark:bg-[#18252B] border border-emerald-300/80 dark:border-[#2D5B4E] space-y-2.5 text-[#242B26] dark:text-[#D5DFDA]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={`ai-feedback-${question.id}`}
              className="text-xs font-semibold text-emerald-900 dark:text-[#68BC95]"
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
              className="text-[11px] font-medium text-[#525D56] dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#68BC95] cursor-pointer"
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
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-[#324753] bg-[#E2E5DC] dark:bg-[#1E2E36] hover:border-emerald-600 dark:hover:border-[#68BC95] hover:bg-emerald-50/70 dark:hover:bg-[#273C46] text-[11.5px] font-medium text-[#2F3832] dark:text-[#D5DFDA] transition-colors cursor-pointer disabled:opacity-50"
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
            className="w-full rounded-lg border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#081A24] px-3 py-2 text-[13px] leading-relaxed text-[#242B26] dark:text-[#D5DFDA] placeholder:text-slate-400 dark:placeholder:text-[#7D9199] focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-[#68BC95] resize-y"
          />

          {feedbackError && (
            <p className="text-[11.5px] text-rose-700 dark:text-[#D2838E] font-medium">
              {feedbackError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-[#68736C] dark:text-[#83948E]">
              ওয়েব সার্চ ও তথ্যসূত্র যাচাই করে নোট আপডেট করা হবে
            </span>
            <button
              type="submit"
              disabled={submittingFeedback || feedbackText.trim().length < 3}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] disabled:opacity-50 text-white dark:text-[#0F191C] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
        <p className="text-[11.5px] text-rose-700 dark:text-[#D2838E] font-medium">
          {noteSaveError}
        </p>
      )}

      {/* Footer Persistence & Feedback Actions */}
      <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={loading || submittingFeedback}
          onClick={() => {
            setFeedbackError(null);
            setFeedbackOpen((prev) => !prev);
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2F3ED] dark:bg-[#18252B] border border-slate-300 dark:border-[#324753] hover:border-emerald-600 dark:hover:border-[#68BC95] hover:bg-emerald-50/70 dark:hover:bg-[#273C46] disabled:opacity-50 text-[#2F3832] dark:text-[#D5DFDA] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <MessageSquarePlus className="w-3.5 h-3.5 text-emerald-700 dark:text-[#68BC95]" />
          <span>{feedbackOpen ? 'মন্তব্য বক্স বন্ধ করুন' : 'ভুল সংশোধন / AI-কে মন্তব্য করুন'}</span>
        </button>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {showShortNoteSection && user && (
            isNoteSavedForThisResult ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 dark:text-[#68BC95]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Revision Notes-এ সেভ হয়েছে
              </span>
            ) : (
              <button
                type="button"
                disabled={savingNote}
                onClick={() => void handleSaveShortNote()}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2F3ED] dark:bg-[#18252B] border border-slate-300 dark:border-[#324753] hover:border-emerald-600 dark:hover:border-[#68BC95] hover:bg-emerald-50/70 dark:hover:bg-[#273C46] disabled:opacity-50 text-[#2F3832] dark:text-[#D5DFDA] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {savingNote ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <BookMarked className="w-3.5 h-3.5 text-emerald-700 dark:text-[#68BC95]" />
                )}
                <span>{savingNote ? 'সেভ হচ্ছে...' : 'শর্ট নোট সেভ করুন'}</span>
              </button>
            )
          )}

          {(Boolean(onAddToExplanation) || addedToExplanation) &&
            (addedToExplanation ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 dark:text-[#68BC95]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                ব্যাখ্যায় যুক্ত হয়েছে
              </span>
            ) : (
              <button
                type="button"
                disabled={addingToExplanation}
                onClick={onAddToExplanation}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2F3ED] dark:bg-[#18252B] border border-emerald-700 dark:border-[#2D5B4E] hover:bg-emerald-50 dark:hover:bg-[#273C46] disabled:opacity-50 text-emerald-900 dark:text-[#68BC95] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 dark:text-[#68BC95]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                হালনাগাদ উত্তর ও নোট আপনার প্রশ্ন ব্যাংকে সংরক্ষিত হয়েছে
              </span>
            ) : (
              <button
                type="button"
                disabled={applying}
                onClick={onApplyUpdate}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] disabled:opacity-50 text-white dark:text-[#0F191C] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
