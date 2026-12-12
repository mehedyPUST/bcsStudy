'use client';

import React from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { ShonarBanglaText } from '@/src/components/ShonarBanglaText';
import {
  ModalShell,
  UI_BTN_DANGER_CLS,
  UI_BTN_SECONDARY_CLS,
} from '@/src/components/ui/WorkspacePrimitives';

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
    <ModalShell
      open={open}
      onClose={onClose}
      closeDisabled={busy}
      maxWidthClass="max-w-md"
      title={heading}
      icon={
        isPermanent ? (
          <Trash2 className="w-4 h-4 text-[var(--danger-ink)]" aria-hidden="true" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-[var(--warning-ink)]" aria-hidden="true" />
        )
      }
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className={UI_BTN_SECONDARY_CLS}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onConfirm()}
            className={
              isPermanent
                ? UI_BTN_DANGER_CLS
                : 'inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl border border-[var(--warning-border)]/70 bg-[var(--warning-bg)] hover:brightness-95 text-[var(--warning-ink)] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-55'
            }
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
        {description}
      </p>

      {questionText ? (
        <div className="p-3.5 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-xs sm:text-sm font-medium text-[var(--ink-primary)] line-clamp-3">
          <ShonarBanglaText text={questionText} />
        </div>
      ) : null}
    </ModalShell>
  );
}
