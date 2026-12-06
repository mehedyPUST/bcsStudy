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
    'bg-[#EFE5CD] text-[#5C3F14] border-[#CCB37E] font-semibold hover:bg-[#E7DAB9] dark:bg-[#31291A] dark:text-[#E5CA8F] dark:border-[#9B7A41] dark:hover:bg-[#3B311F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7C41]/40',

  /** Destructive hover: Delete */
  dangerHover:
    'bg-transparent text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:bg-[#EFE2E3] hover:text-[#7F343F] hover:border-[#CB99A0] dark:hover:bg-[#352429] dark:hover:text-[#E5B8BE] dark:hover:border-[#D2838E]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C4C58]/35',
} as const;
