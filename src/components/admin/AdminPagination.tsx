'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { UI_BTN_SECONDARY_CLS, UI_SELECT_CLS } from '@/src/components/ui/WorkspacePrimitives';

interface AdminPaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions?: readonly number[];
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextSize: number) => void;
}

export function AdminPagination({
  page,
  pageSize,
  totalItems,
  pageSizeOptions = [10, 25, 50],
  onPageChange,
  onPageSizeChange,
}: AdminPaginationProps) {
  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  return (
    <div className="px-4 sm:px-5 py-3 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-[var(--ink-muted)]">
      <div className="flex flex-wrap items-center gap-3 font-mono-tabular">
        <span>
          Showing <strong className="text-[var(--ink-primary)]">{start}–{end}</strong> of{' '}
          <strong className="text-[var(--ink-primary)]">{totalItems}</strong>
        </span>
        <label className="inline-flex items-center gap-1.5 font-sans">
          <span>Rows:</span>
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className={`${UI_SELECT_CLS} min-h-[32px] h-8 text-xs px-2 py-0`}
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className={`${UI_BTN_SECONDARY_CLS} min-h-[32px] h-8 px-2.5 py-0 text-xs`}
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Prev</span>
        </button>
        <span className="font-mono-tabular text-[var(--ink-secondary)] px-1 whitespace-nowrap">
          Page {safePage} / {totalPages}
        </span>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className={`${UI_BTN_SECONDARY_CLS} min-h-[32px] h-8 px-2.5 py-0 text-xs`}
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
