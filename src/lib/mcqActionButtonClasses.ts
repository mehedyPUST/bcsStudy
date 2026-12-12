export const MCQ_ACTION_THEME = {
  /** Quiet ghost/hairline action buttons: Answer/Hide, Mark Read, Edit, Save */
  neutral:
    'bg-[var(--bg-surface-elevated)]/80 text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/35',

  /** Active success toggle: Read, Noted / Saved to Notes */
  activeEmerald:
    'bg-[var(--success-bg)] text-[var(--success-ink)] border-[var(--success-border)]/70 font-semibold hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--success-border)]/40',

  /** Primary verify action */
  verify:
    'bg-[var(--accent-soft)]/65 text-[var(--accent-ink)] border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:border-[var(--accent-primary)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/35',

  /** Accent-tinted hover: Short Note, Note, Save to Notes */
  emeraldHover:
    'bg-[var(--bg-surface-elevated)]/80 text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] hover:border-[var(--accent-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/35',

  /** Active amber toggle: Saved bookmark */
  activeAmber:
    'bg-[var(--warning-bg)] text-[var(--warning-ink)] border-[var(--warning-border)]/70 font-semibold hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--warning-border)]/40',

  /** Destructive hover: Delete */
  dangerHover:
    'bg-[var(--bg-surface-elevated)]/80 text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)] hover:border-[var(--danger-border)]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--danger-border)]/35',
} as const;
