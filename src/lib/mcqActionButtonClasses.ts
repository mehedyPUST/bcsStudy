export const MCQ_ACTION_THEME = {
  /** Neutral buttons: Mark as Read (unread), Answer/Hide, Edit, Save (unsaved) */
  neutral:
    'bg-[#F2F3ED] text-[#353F38] border-[#C7CDC1] hover:bg-[#E2E5DC] hover:text-[#242B26] hover:border-[#B2BAB0] dark:bg-[#1E2E36] dark:text-[#D5DFDA] dark:border-[#324753] dark:hover:bg-[#273C46] dark:hover:text-[#E7EFEA] dark:hover:border-[#4D6B7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C684C]/35 dark:focus-visible:ring-[#68BC95]/45',

  /** Active emerald toggle: Read, Noted / Saved to Notes, ব্যাংকে আছে */
  activeEmerald:
    'bg-[#DCE9DF] text-[#1E4733] border-[#96BA9F] font-semibold hover:bg-[#CEE0D2] hover:text-[#183B2A] hover:border-[#7BA587] dark:bg-[#1B3731] dark:text-[#68BC95] dark:border-[#2D5B4E] dark:hover:bg-[#22463E] dark:hover:text-[#83CBA9] dark:hover:border-[#68BC95]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C684C]/35 dark:focus-visible:ring-[#68BC95]/45',

  /** Primary verify action */
  verify:
    'bg-[#E1ECE3] text-[#22503A] border-[#A5C4AD] hover:bg-[#D3E3D6] hover:text-[#1B402E] hover:border-[#85AF90] dark:bg-[#1B3731] dark:text-[#68BC95] dark:border-[#2D5B4E] dark:hover:bg-[#22463E] dark:hover:text-[#83CBA9] dark:hover:border-[#68BC95]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C684C]/35 dark:focus-visible:ring-[#68BC95]/45',

  /** Emerald-tinted hover: Short Note, Note, Save to Notes, Save as Note, ব্যাংকে সেভ */
  emeraldHover:
    'bg-[#F2F3ED] text-[#353F38] border-[#C7CDC1] hover:bg-[#E2ECE4] hover:text-[#1E4733] hover:border-[#9AB9A2] dark:bg-[#1E2E36] dark:text-[#D5DFDA] dark:border-[#324753] dark:hover:bg-[#1E3B35] dark:hover:text-[#83CBA9] dark:hover:border-[#68BC95]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C684C]/35 dark:focus-visible:ring-[#68BC95]/45',

  /** Active amber toggle: Saved bookmark */
  activeAmber:
    'bg-[#ECE4CF] text-[#614217] border-[#CBB585] font-semibold hover:bg-[#E5DAC0] hover:text-[#4F3512] hover:border-[#B89D65] dark:bg-[#312A1B] dark:text-[#E4C98E] dark:border-[#9E7C41] dark:hover:bg-[#3D3421] dark:hover:text-[#F0DCAD] dark:hover:border-[#D6AA5E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7C41]/40 dark:focus-visible:ring-[#D6AA5E]/45',

  /** Destructive hover: Delete */
  dangerHover:
    'bg-[#F2F3ED] text-[#353F38] border-[#C7CDC1] hover:bg-[#EFE2E3] hover:text-[#7F343F] hover:border-[#CB99A0] dark:bg-[#1E2E36] dark:text-[#BAC6C1] dark:border-[#324753] dark:hover:bg-[#352429] dark:hover:text-[#E5B8BE] dark:hover:border-[#D2838E]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C4C58]/35 dark:focus-visible:ring-[#D2838E]/45',
} as const;
