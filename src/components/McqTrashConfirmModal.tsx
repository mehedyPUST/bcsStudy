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
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 dark:bg-black/70 backdrop-blur-[2px]"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mcq-trash-confirm-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-elevated)] p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isPermanent
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400'
              }`}
            >
              {isPermanent ? <Trash2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            </div>
            <div>
              <h3
                id="mcq-trash-confirm-title"
                className="text-base font-bold text-[var(--ink-primary)]"
              >
                {heading}
              </h3>
              <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {questionText && (
          <div className="p-3 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--ink-primary)] line-clamp-3">
            <ShonarBanglaText text={questionText} />
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onConfirm()}
            className={`min-h-[40px] sm:min-h-0 px-4 py-2 text-xs font-semibold text-white rounded-lg disabled:opacity-60 cursor-pointer ${
              isPermanent
                ? 'bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500'
                : 'bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500'
            }`}
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
