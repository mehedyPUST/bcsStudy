export const MCQ_ACTION_THEME = {
  /** Neutral buttons: Mark as Read (unread), Answer/Hide, Edit, Save (unsaved) */
  neutral:
    'bg-[#EFF3EE] text-slate-800 border-[#C2CDC4] hover:bg-[#E2E8E1] hover:text-slate-950 hover:border-[#A8B6AA] dark:bg-[#112733] dark:text-[#E8EDEB] dark:border-[#244252] dark:hover:bg-[#1B4154] dark:hover:text-white dark:hover:border-[#4D819B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/50 dark:focus-visible:ring-[#00ED64]/60',

  /** Active emerald toggle: Read, Noted / Saved to Notes, ব্যাংকে আছে */
  activeEmerald:
    'bg-emerald-50 text-emerald-950 border-emerald-400 font-semibold hover:bg-emerald-100 hover:text-emerald-950 hover:border-emerald-500 dark:bg-[#023430] dark:text-[#00ED64] dark:border-[#00684A] dark:hover:bg-[#045249] dark:hover:text-[#7BFFB5] dark:hover:border-[#00ED64]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/50 dark:focus-visible:ring-[#00ED64]/60',

  /** Primary verify action */
  verify:
    'bg-emerald-50/90 text-emerald-900 border-emerald-300/90 hover:bg-emerald-100 hover:text-emerald-950 hover:border-emerald-500 dark:bg-[#023430] dark:text-[#00ED64] dark:border-[#00684A] dark:hover:bg-[#045249] dark:hover:text-[#7BFFB5] dark:hover:border-[#00ED64]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/50 dark:focus-visible:ring-[#00ED64]/60',

  /** Emerald-tinted hover: Short Note, Note, Save to Notes, Save as Note, ব্যাংকে সেভ */
  emeraldHover:
    'bg-[#EFF3EE] text-slate-800 border-[#C2CDC4] hover:bg-emerald-50 hover:text-emerald-950 hover:border-emerald-400 dark:bg-[#112733] dark:text-[#E8EDEB] dark:border-[#244252] dark:hover:bg-[#03443C] dark:hover:text-[#7BFFB5] dark:hover:border-[#00ED64]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/50 dark:focus-visible:ring-[#00ED64]/60',

  /** Active amber toggle: Saved bookmark */
  activeAmber:
    'bg-amber-50 text-amber-950 border-amber-300 font-semibold hover:bg-amber-100 hover:text-amber-950 hover:border-amber-400 dark:bg-[#29200A] dark:text-[#FEF3C7] dark:border-[#FFC010] dark:hover:bg-[#3E300F] dark:hover:text-white dark:hover:border-[#FFD54F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 dark:focus-visible:ring-[#FFC010]/60',

  /** Destructive hover: Delete */
  dangerHover:
    'bg-[#EFF3EE] text-slate-800 border-[#C2CDC4] hover:bg-rose-50 hover:text-rose-800 hover:border-rose-400 dark:bg-[#112733] dark:text-[#CBD5E1] dark:border-[#244252] dark:hover:bg-[#3F1921] dark:hover:text-[#FFE4E6] dark:hover:border-[#FB7185] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/50 dark:focus-visible:ring-[#FB7185]/60',
} as const;
