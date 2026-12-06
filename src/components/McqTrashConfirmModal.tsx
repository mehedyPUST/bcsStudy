'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { ShonarBanglaText } from '@/src/components/ShonarBanglaText';

export type McqTrashConfirmMode = 'trash' | 'purge' | 'empty-trash' | 'digest-delete';

interface McqTrashConfirmModalProps {
  open: boolean;
  mode: McqTrashConfirmMode;
  questionText?: string;
  count?: number;
  busy?: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export function McqTrashConfirmModal({
  open,
  mode,
  questionText,
  count = 0,
  busy = false,
  onClose,
  onConfirm,
}: McqTrashConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !busy) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onClose]);

  if (!open) return null;

  const isPermanent = mode !== 'trash';

  const heading =
    mode === 'trash'
      ? 'Move Question to Trash?'
      : mode === 'purge'
        ? 'Delete Question Forever?'
        : mode === 'empty-trash'
          ? `Empty Trash (${count} ${count === 1 ? 'question' : 'questions'})?`
          : 'Delete Question from This Date?';

  const description =
    mode === 'trash'
      ? 'This removes the question from active study views while keeping a backup in Trash so you can restore it anytime.'
      : mode === 'purge'
        ? 'This permanently removes this question from your database and hides it from all study views. This cannot be undone.'
        : mode === 'empty-trash'
          ? 'All questions currently in Trash will be permanently deleted. This cannot be undone.'
          : 'This removes the question from this date’s saved digest permanently. This cannot be undone.';

  const confirmLabel =
    mode === 'trash'
      ? 'Move to Trash'
      : mode === 'empty-trash'
        ? 'Empty Trash Forever'
        : 'Delete Forever';

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 dark:bg-[#001E2B]/80 backdrop-blur-[2px]"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mcq-trash-confirm-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#EFF3EE] dark:bg-[#0B2230] border border-slate-300 dark:border-[#244252] shadow-2xl dark:shadow-none p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isPermanent
                  ? 'bg-rose-100 text-rose-700 dark:bg-[#2D1419] dark:text-[#FB7185]'
                  : 'bg-amber-100 text-amber-800 dark:bg-[#2B200B] dark:text-[#F59E0B]'
              }`}
            >
              {isPermanent ? <Trash2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            </div>
            <div>
              <h3
                id="mcq-trash-confirm-title"
                className="text-base font-bold text-slate-950 dark:text-[#E8EDEB]"
              >
                {heading}
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#B8C7CC] mt-1 leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-[#B8C7CC] hover:text-slate-900 dark:hover:text-[#E8EDEB] hover:bg-[#DFE6E0] dark:hover:bg-[#18384A] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {questionText && (
          <div className="p-3 rounded-xl bg-[#E2E8E3] dark:bg-[#112733] border border-[#CBD4CC] dark:border-[#1C3442] text-xs font-medium text-slate-800 dark:text-[#E8EDEB] line-clamp-3">
            <ShonarBanglaText text={questionText} />
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-[#B8C7CC] bg-[#DFE6E0] dark:bg-[#112733] hover:bg-slate-200 dark:hover:bg-[#18384A] rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onConfirm()}
            className={`px-4 py-2 text-xs font-semibold text-white rounded-lg disabled:opacity-60 cursor-pointer ${
              isPermanent
                ? 'bg-rose-700 hover:bg-rose-800 dark:bg-[#BE123C] dark:hover:bg-[#E11D48]'
                : 'bg-amber-700 hover:bg-amber-800 dark:bg-[#B45309] dark:hover:bg-[#D97706]'
            }`}
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
