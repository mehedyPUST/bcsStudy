import type { McqQuestion } from '@/src/types/bcs';

export const BANGLA_OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'] as const;

export function getBanglaOptionLabel(index: number): string {
  return BANGLA_OPTION_LABELS[index] ?? BANGLA_OPTION_LABELS[0];
}

export function buildMcqNoteTitle(question: string, maxLen = 90): string {
  const clean = question.replace(/\s+/g, ' ').trim();
  if (!clean) return 'BCS Practice Note';
  return clean.length > maxLen ? `${clean.slice(0, maxLen).trim()}...` : clean;
}

export function formatMcqAsStudyNote(
  question: McqQuestion,
  fallbackBatch = 'BCS Practice'
): {
  subjectId: McqQuestion['subjectId'];
  title: string;
  content: string;
} {
  const safeCorrectIndex =
    Number.isInteger(question.correctIndex) &&
    question.correctIndex >= 0 &&
    question.correctIndex <= 3
      ? question.correctIndex
      : 0;
  const correctLabel = getBanglaOptionLabel(safeCorrectIndex);
  const correctOptionText = question.options[safeCorrectIndex] ?? '';
  const batchTag = question.bcsBatch || fallbackBatch;

  const lines: string[] = [
    `Question (${batchTag}): ${question.question}`,
    `Correct Answer: (${correctLabel}) ${correctOptionText}`,
  ];

  if (question.explanation?.trim()) {
    lines.push('', `Explanation: ${question.explanation.trim()}`);
  }
  if (question.updatedNote?.trim()) {
    lines.push('', `Updated Note: ${question.updatedNote.trim()}`);
  }

  return {
    subjectId: question.subjectId,
    title: buildMcqNoteTitle(question.question),
    content: lines.join('\n'),
  };
}
