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
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  formatShortUrlLabel,
  RichTextWithLinks,
} from '@/src/components/RichTextWithLinks';
import { useAuth } from '@/src/contexts/AuthContext';
import { saveStudyNote } from '@/src/lib/bcsStore';
import { getDhakaDateKey } from '@/src/lib/validation';
import type {
  AnswerVerificationResult,
  McqQuestion,
  VerificationMode,
} from '@/src/types/bcs';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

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
}: AnswerFreshnessPanelProps) {
  const { user } = useAuth();
  const [savingNote, setSavingNote] = useState(false);
  const [savedNoteCheckedAt, setSavedNoteCheckedAt] = useState<string | null>(null);
  const [noteSaveError, setNoteSaveError] = useState<string | null>(null);

  if (!loading && !error && !result) {
    return null;
  }

  const loadingMessage =
    loadingMode === 'short_note'
      ? 'টপিক ও সংশ্লিষ্ট বিষয়ের শর্ট স্টাডি নোট তৈরি হচ্ছে...'
      : loadingMode === 'verify'
        ? 'সর্বশেষ তথ্য ওয়েবে যাচাই করা হচ্ছে...'
        : 'সর্বশেষ তথ্য ওয়েবে যাচাই ও পরীক্ষার সংক্ষিপ্ত নোট তৈরি করা হচ্ছে...';

  if (loading && !result) {
    return (
      <div className="p-3.5 rounded-xl border border-emerald-200/80 dark:border-[#00684A] bg-emerald-50/50 dark:bg-[#023430]/75 flex items-center gap-2.5 text-xs text-emerald-900 dark:text-[#E3FCF7]">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-700 dark:text-[#00ED64] shrink-0" />
        <span>{loadingMessage}</span>
      </div>
    );
  }

  if (error && !result) {
    return (
      <div className="p-3.5 rounded-xl border border-rose-200 dark:border-[#FB7185]/70 bg-rose-50/75 dark:bg-[#2D1419] flex flex-wrap items-center justify-between gap-2 text-xs text-rose-900 dark:text-[#FFE4E6]">
        <div className="flex items-center gap-2 min-w-0">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-[#FB7185] shrink-0" />
          <span className="leading-relaxed">{error}</span>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#112733] border border-rose-200 dark:border-[#FB7185]/60 text-rose-800 dark:text-[#FFE4E6] font-medium hover:bg-rose-100/60 dark:hover:bg-[#3F1921] cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3 h-3" />
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  if (!result) return null;

  const showVerifySection =
    result.hasVerify !== false && Boolean(result.summary || result.latestFacts);
  const showShortNoteSection = Boolean(
    result.hasShortNote ||
      result.shortNote ||
      (result.keyFacts && result.keyFacts.length > 0) ||
      (result.relatedTopics && result.relatedTopics.length > 0) ||
      result.examTip
  );

  const isUpToDate = result.status === 'up_to_date';
  const isOutdated = result.status === 'outdated';

  const containerStyle = !showVerifySection
    ? 'border-emerald-300/90 bg-emerald-50/60 text-emerald-950 dark:border-[#00684A] dark:bg-[#023430]/70 dark:text-[#E3FCF7]'
    : isUpToDate
      ? 'border-emerald-300 bg-emerald-50/75 text-emerald-950 dark:border-[#00684A] dark:bg-[#023430]/80 dark:text-[#E3FCF7]'
      : isOutdated
        ? 'border-amber-300 bg-amber-50/85 text-amber-950 dark:border-[#FFC010]/70 dark:bg-[#29200A] dark:text-[#FEF3C7]'
        : 'border-sky-300 bg-sky-50/75 text-sky-950 dark:border-[#244252] dark:bg-[#112733] dark:text-[#E8EDEB]';

  const badgeText = !showVerifySection
    ? 'শর্ট স্টাডি নোট ও সংশ্লিষ্ট টপিক'
    : isUpToDate
      ? 'সর্বশেষ যাচাইকৃত উত্তর'
      : isOutdated
        ? 'হালনাগাদ উত্তর পাওয়া গেছে'
        : 'সময়-সাপেক্ষ / প্রাসঙ্গিক তথ্য';

  const suggestedChanged =
    showVerifySection && result.suggestedCorrectIndex !== question.correctIndex;
  const showApply =
    showVerifySection &&
    Boolean(onApplyUpdate) &&
    (!isUpToDate || suggestedChanged) &&
    !applied;

  const isNoteSavedForThisResult = savedNoteCheckedAt === result.checkedAt;

  const handleSaveShortNote = async () => {
    if (!user || savingNote || isNoteSavedForThisResult) return;
    setSavingNote(true);
    setNoteSaveError(null);
    try {
      const { title, content } = buildRevisionNotePayload(question, result);
      await saveStudyNote(user.uid, {
        subjectId: question.subjectId,
        title,
        content,
        pinned: false,
      });
      setSavedNoteCheckedAt(result.checkedAt);
    } catch (err) {
      setNoteSaveError(
        err instanceof Error ? err.message : 'সংক্ষিপ্ত নোট সেভ করা যায়নি।'
      );
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className={`p-3.5 sm:p-4 rounded-xl border space-y-3 text-xs ${containerStyle}`}>
      {loading && (
        <div className="px-3 py-2 rounded-lg bg-white/80 dark:bg-[#0B2230]/80 border border-emerald-300/80 dark:border-[#00684A] flex items-center gap-2 text-xs text-emerald-900 dark:text-[#E3FCF7]">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700 dark:text-[#00ED64] shrink-0" />
          <span>{loadingMessage}</span>
        </div>
      )}

      {error && (
        <div className="px-3 py-2 rounded-lg bg-rose-50/90 dark:bg-[#2D1419] border border-rose-200 dark:border-[#FB7185]/60 flex items-center justify-between gap-2 text-xs text-rose-900 dark:text-[#FFE4E6]">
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
            <BookOpen className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0" />
          ) : isUpToDate ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0" />
          ) : isOutdated ? (
            <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-[#FFC010] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-sky-700 dark:text-[#38BDF8] shrink-0" />
          )}
          <span>{badgeText}</span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-[#B8C7CC]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 dark:text-[#00ED64]" />
            {result.modelUsed}
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="underline hover:text-slate-950 dark:hover:text-[#00ED64] cursor-pointer"
          >
            {showVerifySection ? 'পুনরায় যাচাই' : 'রিজেনারেট'}
          </button>
        </div>
      </div>

      {/* Verdict & Latest Fact Comparison */}
      {showVerifySection && (
        <div className="space-y-1.5">
          {result.summary && (
            <p className="text-[13.5px] sm:text-sm font-semibold leading-[1.7]">
              <RichTextWithLinks text={result.summary} kind="link" />
            </p>
          )}
          {result.latestFacts && (
            <p className="text-[13.5px] sm:text-sm leading-[1.72] text-slate-800 dark:text-[#C9D6DA]">
              <RichTextWithLinks text={result.latestFacts} kind="link" />
            </p>
          )}
        </div>
      )}

      {suggestedChanged && (
        <div className="px-3.5 py-2.5 rounded-lg bg-white/95 dark:bg-[#0B2230] border border-amber-300 dark:border-[#FFC010]/70 text-slate-900 dark:text-[#E8EDEB]">
          <span className="font-semibold text-amber-900 dark:text-[#FFC010]">সর্বশেষ প্রস্তাবিত উত্তর: </span>
          <span className="font-shonar-bangla text-[16px] sm:text-[17px] font-medium">
            ({OPTION_LABELS[result.suggestedCorrectIndex]}){' '}
            {question.options[result.suggestedCorrectIndex]}
          </span>
        </div>
      )}

      {/* Exam-Oriented Short Note & Related Topics Block */}
      {showShortNoteSection && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-white/90 dark:bg-[#0B2230]/95 border border-slate-200/90 dark:border-[#1C3442] space-y-3 text-slate-900 dark:text-[#E8EDEB]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-[#1C3442]">
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 text-emerald-700 dark:text-[#00ED64] shrink-0" aria-hidden="true" />
              <span className="font-display text-xs sm:text-[13.5px] font-bold text-slate-900 dark:text-[#E8EDEB] truncate">
                {result.topicTitle || 'টপিক স্টাডি শর্ট নোট'}
              </span>
            </div>
            <span className="text-[10.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 dark:bg-[#023430] text-emerald-800 dark:text-[#00ED64] border border-emerald-200/80 dark:border-[#00684A]">
              Job Exam Short Note
            </span>
          </div>

          {result.shortNote && (
            <p className="text-[13.5px] sm:text-sm leading-[1.78] text-slate-800 dark:text-[#D9E3E6] whitespace-pre-line">
              <RichTextWithLinks text={result.shortNote} kind="link" />
            </p>
          )}

          {result.keyFacts && result.keyFacts.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11.5px] font-semibold text-emerald-900 dark:text-[#00ED64]">
                পরীক্ষার জন্য গুরুত্বপূর্ণ তথ্য:
              </div>
              <ul className="space-y-1.5 pl-1">
                {result.keyFacts.map((fact, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-[13px] sm:text-[13.5px] leading-[1.65] text-slate-800 dark:text-[#C9D6DA]"
                  >
                    <span
                      className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-[#00ED64] shrink-0"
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

          {result.relatedTopics && result.relatedTopics.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-800 dark:text-[#E8EDEB]">
                <Compass className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]" aria-hidden="true" />
                <span>সংশ্লিষ্ট ও সম্ভাব্য পরীক্ষার টপিক:</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {result.relatedTopics.map((topic, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 sm:p-3 rounded-lg bg-slate-50/90 dark:bg-[#112733] border border-slate-200/80 dark:border-[#244252] space-y-1"
                  >
                    <div className="text-xs font-semibold text-emerald-900 dark:text-[#00ED64]">
                      {topic.title}
                    </div>
                    <p className="text-[12.5px] leading-[1.6] text-slate-700 dark:text-[#B8C7CC]">
                      <RichTextWithLinks text={topic.detail} kind="link" />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.examTip && (
            <div className="p-2.5 sm:p-3 rounded-lg bg-amber-50/75 dark:bg-[#29200A]/75 border border-amber-200/90 dark:border-[#FFC010]/40 flex items-start gap-2 text-[12.5px] sm:text-[13px] leading-[1.6] text-amber-950 dark:text-[#FEF3C7]">
              <Lightbulb className="w-4 h-4 text-amber-700 dark:text-[#FFC010] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-semibold">পরীক্ষার টিপস: </span>
                <RichTextWithLinks text={result.examTip} kind="link" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sources */}
      {result.sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="font-semibold text-slate-700 dark:text-[#B8C7CC]">তথ্যসূত্র:</span>
          {result.sources.map((src) => {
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
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white dark:bg-[#0B2230] border border-slate-300 dark:border-[#244252] text-[11px] font-medium text-slate-800 dark:text-[#E8EDEB] hover:text-emerald-800 dark:hover:border-[#00ED64] dark:hover:text-[#00ED64] hover:border-emerald-400 transition-colors max-w-[220px] truncate"
              >
                <span className="truncate">{cleanLabel}</span>
                <ExternalLink className="w-2.5 h-2.5 shrink-0" />
              </a>
            );
          })}
        </div>
      )}

      {noteSaveError && (
        <p className="text-[11.5px] text-rose-700 dark:text-[#FB7185] font-medium">
          {noteSaveError}
        </p>
      )}

      {/* Footer Persistence Actions */}
      {(showShortNoteSection || showApply || applied || Boolean(onAddToExplanation) || addedToExplanation) && (
        <div className="pt-1.5 flex flex-wrap items-center justify-end gap-2">
          {showShortNoteSection && user && (
            isNoteSavedForThisResult ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 dark:text-[#00ED64]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Revision Notes-এ সেভ হয়েছে
              </span>
            ) : (
              <button
                type="button"
                disabled={savingNote}
                onClick={() => void handleSaveShortNote()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#0B2230] border border-slate-300 dark:border-[#244252] hover:border-emerald-600 dark:hover:border-[#00ED64] hover:bg-emerald-50/70 dark:hover:bg-[#18384A] disabled:opacity-50 text-slate-800 dark:text-[#E8EDEB] text-xs font-semibold transition-colors cursor-pointer"
              >
                {savingNote ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <BookMarked className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]" />
                )}
                <span>{savingNote ? 'সেভ হচ্ছে...' : 'শর্ট নোট সেভ করুন'}</span>
              </button>
            )
          )}

          {(Boolean(onAddToExplanation) || addedToExplanation) &&
            (addedToExplanation ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 dark:text-[#00ED64]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                ব্যাখ্যায় যুক্ত হয়েছে
              </span>
            ) : (
              <button
                type="button"
                disabled={addingToExplanation}
                onClick={onAddToExplanation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#0B2230] border border-emerald-700 dark:border-[#00684A] hover:bg-emerald-50 dark:hover:bg-[#18384A] disabled:opacity-50 text-emerald-900 dark:text-[#00ED64] text-xs font-semibold transition-colors cursor-pointer"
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
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 dark:text-[#00ED64]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                হালনাগাদ উত্তর ও নোট আপনার প্রশ্ন ব্যাংকে সংরক্ষিত হয়েছে
              </span>
            ) : (
              <button
                type="button"
                disabled={applying}
                onClick={onApplyUpdate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-50 text-white dark:text-[#001E2B] text-xs font-semibold transition-colors cursor-pointer"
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
      )}
    </div>
  );
}
