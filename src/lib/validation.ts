/**
 * Client-side validation synchronized with firebase-blueprint.json & firestore.rules.
 * Uses UTF-8 byte lengths because Firestore rules `.size()` measures UTF-8 bytes.
 */

const textEncoder = new TextEncoder();

export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export function utf8ByteLength(value: string): number {
  return textEncoder.encode(value).length;
}

export function truncateUtf8(value: string, maxBytes: number): string {
  const trimmed = value.trim();
  if (utf8ByteLength(trimmed) <= maxBytes) {
    return trimmed;
  }
  let result = '';
  for (const ch of trimmed) {
    const next = result + ch;
    if (utf8ByteLength(next) > maxBytes) {
      break;
    }
    result = next;
  }
  return result;
}

export function isValidDocumentId(id: string, maxBytes = 128): boolean {
  return id.length >= 1 && utf8ByteLength(id) <= maxBytes && VALID_ID_REGEX.test(id);
}

export function isValidEmailDocId(id: string): boolean {
  return isValidDocumentId(id, 256);
}

export const ADMIN_EMAIL = 'mehedy.pust@gmail.com';
export const ADMIN_EMAILS = ['mehedy.pust@gmail.com', 'mehedy.wzpdcl@gmail.com'] as const;

export function isAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export const GMAIL_REGEX = /^[a-z0-9][a-z0-9.+_-]{0,63}@gmail\.com$/;

export const FIELD_LIMITS = {
  uidMaxBytes: 128,
  topicIdMaxBytes: 80,
  questionIdMaxBytes: 80,
  subjectIdMaxBytes: 40,
  displayNameMaxBytes: 200,
  targetBcsMaxBytes: 80,
  examDateMaxBytes: 20,
  dailyGoalMin: 15,
  dailyGoalMax: 960,
  questionMinBytes: 3,
  questionMaxBytes: 2000,
  optionMinBytes: 1,
  optionMaxBytes: 800,
  explanationMaxBytes: 3000,
  sourceMaxBytes: 300,
  bcsBatchMaxBytes: 80,
  updatedNoteMaxBytes: 1500,
  testTitleMinBytes: 2,
  testTitleMaxBytes: 300,
  noteTitleMinBytes: 1,
  noteTitleMaxBytes: 400,
  noteContentMinBytes: 1,
  noteContentMaxBytes: 12000,
  taskTitleMinBytes: 1,
  taskTitleMaxBytes: 500,
  sessionMinutesMin: 1,
  sessionMinutesMax: 360,
  sessionNoteMaxBytes: 600,
  emailMaxBytes: 120,
  signupNameMinBytes: 2,
  signupNameMaxBytes: 120,
  signupNoteMaxBytes: 500,
  reviewNoteMaxBytes: 400,
  digestTitleMaxBytes: 200,
  digestSummaryMaxBytes: 2000,
  digestTopicTagMaxBytes: 100,
  digestSourceUrlMaxBytes: 600,
  miscTitleMinBytes: 2,
  miscTitleMaxBytes: 300,
  miscSubtitleMaxBytes: 240,
  miscSummaryMaxBytes: 1200,
  miscFactLabelMinBytes: 1,
  miscFactLabelMaxBytes: 200,
  miscFactValueMinBytes: 1,
  miscFactValueMaxBytes: 1000,
  miscRecallMaxBytes: 200,
  miscExtraPointMaxBytes: 600,
  miscExamTipMaxBytes: 800,
  miscKeywordMaxBytes: 100,
  miscMaxFacts: 20,
  miscMaxExtraPoints: 10,
  miscMaxKeywords: 20,
} as const;

export const VALID_DATE_KEY_REGEX = /^20[0-9]{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;

export function isValidDateKey(value: string): boolean {
  return VALID_DATE_KEY_REGEX.test(value);
}

export function getDhakaDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidGmailAddress(email: string): boolean {
  const clean = normalizeEmail(email);
  return clean.length >= 11 && utf8ByteLength(clean) <= FIELD_LIMITS.emailMaxBytes && GMAIL_REGEX.test(clean);
}

export function assertValidGmail(email: string): string {
  const clean = normalizeEmail(email);
  if (!clean) {
    throw new Error('Gmail address is required.');
  }
  if (!clean.endsWith('@gmail.com')) {
    throw new Error('Only @gmail.com email addresses are allowed.');
  }
  if (!isValidGmailAddress(clean)) {
    throw new Error('Please enter a valid @gmail.com email address.');
  }
  return clean;
}

export function emailToDocId(email: string): string {
  return normalizeEmail(email)
    .replace(/@/g, '__at__')
    .replace(/\./g, '__dot__')
    .replace(/\+/g, '__plus__');
}

export function assertValidString(
  value: string,
  fieldLabel: string,
  minBytes: number,
  maxBytes: number
): string {
  const cleaned = value.trim();
  const bytes = utf8ByteLength(cleaned);
  if (bytes < minBytes) {
    throw new Error(`${fieldLabel} cannot be empty.`);
  }
  if (bytes > maxBytes) {
    throw new Error(`${fieldLabel} is too long (maximum ${maxBytes} bytes).`);
  }
  return cleaned;
}

export function clampInt(value: number, min: number, max: number): number {
  const rounded = Math.round(Number.isFinite(value) ? value : min);
  return Math.min(max, Math.max(min, rounded));
}
