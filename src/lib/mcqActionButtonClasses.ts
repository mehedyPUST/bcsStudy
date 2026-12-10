export const MCQ_ACTION_THEME = {
  /** Quiet ghost/hairline action buttons: Answer/Hide, Mark Read, Edit, Save */
  neutral:
    'bg-transparent text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/35',

  /** Active emerald toggle: Read, Noted / Saved to Notes */
  activeEmerald:
    'bg-[var(--accent-soft)] text-[var(--accent-ink)] border-[var(--accent-border)] font-semibold hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/35',

  /** Primary verify action */
  verify:
    'bg-transparent text-[var(--accent-ink)] border-[var(--accent-border)]/75 hover:bg-[var(--accent-soft)] hover:border-[var(--accent-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/35',

  /** Emerald-tinted hover: Short Note, Note, Save to Notes */
  emeraldHover:
    'bg-transparent text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] hover:border-[var(--accent-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/35',

  /** Active amber toggle: Saved bookmark */
  activeAmber:
    'bg-amber-50/90 text-amber-950 border-amber-300 font-semibold hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-500/35 dark:hover:bg-amber-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40',

  /** Destructive hover: Delete */
  dangerHover:
    'bg-transparent text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 dark:hover:border-rose-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/35',
} as const;
