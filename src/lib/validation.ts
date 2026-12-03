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
} as const;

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
