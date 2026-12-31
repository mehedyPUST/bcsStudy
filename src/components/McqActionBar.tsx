'use client';

import React from 'react';
import {
  Bookmark,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FilePlus2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';

export interface McqActionBarProps {
  /** Mark Read toggle */
  onToggleRead?: () => void;
  isRead?: boolean;
  readDisabled?: boolean;

  /** Answer / Explanation reveal toggle */
  onToggleExplanation?: () => void;
  isExplanationOpen?: boolean;
  explanationLabel?: string;
  useEyeIconForExplanation?: boolean;

  /** Bookmark toggle */
  onToggleBookmark?: () => void;
  isBookmarked?: boolean;
  bookmarkHaptic?: boolean;

  /** Verify against web sources */
  onVerify?: () => void;
  isVerifying?: boolean;

  /** Short Note generation */
  onShortNote?: () => void;
  isGeneratingShortNote?: boolean;

  /** Shared disable state for verify/short-note actions */
  verifyDisabled?: boolean;

  /** Save to Revision Notes */
  onSaveToNotes?: () => void;
  isSavingNote?: boolean;
  isSavedNote?: boolean;
  saveNoteDisabled?: boolean;

  /** Compact icon actions: Edit & Delete */
  onEdit?: () => void;
  editAriaLabel?: string;
  onDelete?: () => void;
  deleteAriaLabel?: string;
  deleteTitle?: string;

  /** Sizing & layout overrides */
  className?: string;
  align?: 'start' | 'end' | 'between';
  showDivider?: boolean;
  noSwipe?: boolean;
}

const BASE_BTN =
  'min-h-[38px] sm:min-h-[32px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

const ICON_BTN =
  'min-h-[38px] min-w-[38px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-center p-1.5 text-xs font-medium rounded-lg border transition-colors shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export function McqActionBar({
  onToggleRead,
  isRead = false,
  readDisabled = false,
  onToggleExplanation,
  isExplanationOpen = false,
  explanationLabel,
  useEyeIconForExplanation = false,
  onToggleBookmark,
  isBookmarked = false,
  bookmarkHaptic = false,
  onVerify,
  isVerifying = false,
  onShortNote,
  isGeneratingShortNote = false,
  verifyDisabled = false,
  onSaveToNotes,
  isSavingNote = false,
  isSavedNote = false,
  saveNoteDisabled = false,
  onEdit,
  editAriaLabel = 'Edit question',
  onDelete,
  deleteAriaLabel = 'Delete question to trash',
  deleteTitle = 'Move to Trash',
  className = '',
  align = 'start',
  showDivider = false,
  noSwipe = false,
}: McqActionBarProps) {
  const justifyClass =
    align === 'end'
      ? 'sm:justify-end'
      : align === 'between'
        ? 'sm:justify-between'
        : 'sm:justify-start';

  const hasStudyActions = Boolean(onToggleRead || onToggleExplanation || onToggleBookmark);
  const hasSecondaryActions = Boolean(onVerify || onShortNote || onSaveToNotes || onEdit || onDelete);

  return (
    <div
      data-no-question-swipe={noSwipe ? 'true' : undefined}
      className={`no-print flex flex-wrap items-center gap-1.5 ${justifyClass} ${className}`}
    >
      {onToggleRead && (
        <button
          type="button"
          onClick={onToggleRead}
          disabled={readDisabled}
          aria-pressed={isRead}
          aria-label={isRead ? 'Mark question as unread' : 'Mark question as read'}
          className={`${BASE_BTN} ${isRead ? MCQ_ACTION_THEME.activeEmerald : MCQ_ACTION_THEME.neutral}`}
        >
          {isRead ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <BookOpenCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{isRead ? 'Read' : 'Mark Read'}</span>
        </button>
      )}

      {onToggleExplanation && (
        <button
          type="button"
          aria-expanded={isExplanationOpen}
          onClick={onToggleExplanation}
          className={`${BASE_BTN} font-semibold ${
            isExplanationOpen ? MCQ_ACTION_THEME.activeEmerald : MCQ_ACTION_THEME.neutral
          }`}
        >
          {useEyeIconForExplanation ? (
            isExplanationOpen ? (
              <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )
          ) : null}
          <span>{explanationLabel ?? (isExplanationOpen ? 'Hide' : 'Explanation')}</span>
        </button>
      )}

      {showDivider && hasStudyActions && hasSecondaryActions && (
        <span
          aria-hidden="true"
          className="hidden sm:inline-block w-px h-4 bg-[var(--border-hairline)] mx-0.5 shrink-0"
        />
      )}

      {onVerify && (
        <button
          type="button"
          onClick={onVerify}
          disabled={verifyDisabled}
          title="Verify latest accuracy against web sources"
          className={`${BASE_BTN} ${MCQ_ACTION_THEME.verify}`}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
          <span>{isVerifying ? 'যাচাই...' : 'Verify'}</span>
        </button>
      )}

      {onShortNote && (
        <button
          type="button"
          onClick={onShortNote}
          disabled={verifyDisabled}
          title="Generate exam short note and related topics"
          className={`${BASE_BTN} ${MCQ_ACTION_THEME.emeraldHover}`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
          <span>{isGeneratingShortNote ? 'নোট...' : 'Short Note'}</span>
        </button>
      )}

      {onSaveToNotes && (
        <button
          type="button"
          onClick={onSaveToNotes}
          disabled={isSavingNote || saveNoteDisabled}
          aria-label="Save question to Revision Notes"
          title={isSavedNote ? 'Saved to Notes' : 'Save to Notes'}
          className={`${BASE_BTN} ${
            isSavedNote ? MCQ_ACTION_THEME.activeEmerald : MCQ_ACTION_THEME.emeraldHover
          }`}
        >
          {isSavedNote ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <FilePlus2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{isSavingNote ? 'Saving...' : isSavedNote ? 'Saved' : 'Save'}</span>
        </button>
      )}

      {onToggleBookmark && (
        <button
          type="button"
          data-haptic={bookmarkHaptic ? 'custom' : undefined}
          onClick={onToggleBookmark}
          aria-pressed={isBookmarked}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
          title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
          className={`${ICON_BTN} ${isBookmarked ? MCQ_ACTION_THEME.activeAmber : MCQ_ACTION_THEME.neutral}`}
        >
          <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      )}

      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={editAriaLabel}
          title={editAriaLabel}
          className={`${ICON_BTN} ${MCQ_ACTION_THEME.neutral}`}
        >
          <Edit3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={deleteAriaLabel}
          title={deleteTitle}
          className={`${ICON_BTN} ${MCQ_ACTION_THEME.dangerHover}`}
        >
          <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
