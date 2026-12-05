'use client';

import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  Info,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  formatShortUrlLabel,
  RichTextWithLinks,
} from '@/src/components/RichTextWithLinks';
import type { AnswerVerificationResult, McqQuestion } from '@/src/types/bcs';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

interface AnswerFreshnessPanelProps {
  question: McqQuestion;
  result?: AnswerVerificationResult;
  loading?: boolean;
  error?: string | null;
  applying?: boolean;
  applied?: boolean;
  addingToExplanation?: boolean;
  addedToExplanation?: boolean;
  onRetry: () => void;
  onApplyUpdate?: () => void;
  onAddToExplanation?: () => void;
}

export function AnswerFreshnessPanel({
  question,
  result,
  loading = false,
  error = null,
  applying = false,
  applied = false,
  addingToExplanation = false,
  addedToExplanation = false,
  onRetry,
  onApplyUpdate,
  onAddToExplanation,
}: AnswerFreshnessPanelProps) {
  if (!loading && !error && !result) {
    return null;
  }

  if (loading) {
    return (
      <div className="p-3.5 rounded-xl border border-emerald-200/80 dark:border-[#00684A] bg-emerald-50/50 dark:bg-[#023430]/75 flex items-center gap-2.5 text-xs text-emerald-900 dark:text-[#E3FCF7]">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-700 dark:text-[#00ED64] shrink-0" />
        <span>সর্বশেষ তথ্য ওয়েবে যাচাই করা হচ্ছে...</span>
      </div>
    );
  }

  if (error) {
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

  const isUpToDate = result.status === 'up_to_date';
  const isOutdated = result.status === 'outdated';

  const containerStyle = isUpToDate
    ? 'border-emerald-300 bg-emerald-50/75 text-emerald-950 dark:border-[#00684A] dark:bg-[#023430]/80 dark:text-[#E3FCF7]'
    : isOutdated
      ? 'border-amber-300 bg-amber-50/85 text-amber-950 dark:border-[#FFC010]/70 dark:bg-[#29200A] dark:text-[#FEF3C7]'
      : 'border-sky-300 bg-sky-50/75 text-sky-950 dark:border-[#244252] dark:bg-[#112733] dark:text-[#E8EDEB]';

  const badgeText = isUpToDate
    ? 'সর্বশেষ যাচাইকৃত উত্তর'
    : isOutdated
      ? 'হালনাগাদ উত্তর পাওয়া গেছে'
      : 'সময়-সাপেক্ষ / প্রাসঙ্গিক তথ্য';

  const suggestedChanged = result.suggestedCorrectIndex !== question.correctIndex;
  const showApply =
    Boolean(onApplyUpdate) &&
    (!isUpToDate || suggestedChanged) &&
    !applied;

  return (
    <div className={`p-3.5 sm:p-4 rounded-xl border space-y-2.5 text-xs ${containerStyle}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold">
          {isUpToDate ? (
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
            পুনরায় যাচাই
          </button>
        </div>
      </div>

      <p className="text-[13.5px] sm:text-sm font-medium leading-[1.75]">
        <RichTextWithLinks text={result.summary} kind="link" />
      </p>
      <p className="text-[13.5px] sm:text-sm leading-[1.75] text-slate-800 dark:text-[#B8C7CC]">
        <RichTextWithLinks text={result.latestFacts} kind="link" />
      </p>

      {suggestedChanged && (
        <div className="px-3.5 py-2.5 rounded-lg bg-white/95 dark:bg-[#0B2230] border border-amber-300 dark:border-[#FFC010]/70 text-slate-900 dark:text-[#E8EDEB]">
          <span className="font-semibold text-amber-900 dark:text-[#FFC010]">সর্বশেষ প্রস্তাবিত উত্তর: </span>
          <span className="font-shonar-bangla text-[16px] sm:text-[17px] font-medium">
            ({OPTION_LABELS[result.suggestedCorrectIndex]}){' '}
            {question.options[result.suggestedCorrectIndex]}
          </span>
        </div>
      )}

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

      {(showApply || applied || Boolean(onAddToExplanation) || addedToExplanation) && (
        <div className="pt-1.5 flex flex-wrap items-center justify-end gap-2">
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
