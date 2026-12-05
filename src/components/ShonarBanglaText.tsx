'use client';

import React from 'react';

export const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'] as const;

// Matches Bengali numeric sequences (including decimal, comma, slash, colon, hyphen ranges)
// as well as standalone Bengali MCQ option markers like (ক), (খ), (গ), (ঘ).
const SHONAR_BANGLA_SEGMENT_RE =
  /([০-৯]+(?:[.,:/\-–—][০-৯]+)*|\([ক-ঘ]\))/g;

function isShonarBanglaSegment(part: string): boolean {
  return /^(?:[০-৯]+(?:[.,:/\-–—][০-৯]+)*|\([ক-ঘ]\))$/.test(part);
}

interface ShonarBanglaTextProps {
  text: string | null | undefined;
  className?: string;
}

export function ShonarBanglaText({ text, className = '' }: ShonarBanglaTextProps) {
  if (!text) return null;
  const parts = text.split(SHONAR_BANGLA_SEGMENT_RE);
  if (parts.length <= 1) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (isShonarBanglaSegment(part)) {
          return (
            <span key={idx} className="font-shonar-bangla">
              {part}
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
}

export function stripMcqOptionPrefix(optionText: string): string {
  return optionText
    .replace(/^\s*(?:\([কখগঘABCDabcd]\)|[কখগঘABCDabcd][.)।:])\s*/u, '')
    .trim();
}

export function resolveOptionIndexFromAnswer(
  options: string[],
  answerText: string,
  fallbackIndex = 0
): number {
  const normalized = answerText.trim();
  const labelMap: Record<string, number> = {
    ক: 0,
    খ: 1,
    গ: 2,
    ঘ: 3,
    A: 0,
    B: 1,
    C: 2,
    D: 3,
    a: 0,
    b: 1,
    c: 2,
    d: 3,
  };

  const markerMatch = normalized.match(/(?:উত্তর\s*[:：]?\s*)?(?:\(([কখগঘABCDabcd])\)|^([কখগঘABCDabcd])[.)।:])/u);
  const letter = markerMatch?.[1] ?? markerMatch?.[2];
  if (letter && labelMap[letter] !== undefined) {
    return labelMap[letter];
  }

  const strippedAnswer = stripMcqOptionPrefix(
    normalized.replace(/^উত্তর\s*[:：]?\s*/u, '')
  ).toLowerCase();

  const byText = options.findIndex(
    (opt) => stripMcqOptionPrefix(opt).toLowerCase() === strippedAnswer
  );
  if (byText >= 0) return byText;

  const byIncludes = options.findIndex((opt) => {
    const clean = stripMcqOptionPrefix(opt).toLowerCase();
    return clean.length >= 2 && strippedAnswer.includes(clean);
  });
  return byIncludes >= 0 ? byIncludes : fallbackIndex;
}
