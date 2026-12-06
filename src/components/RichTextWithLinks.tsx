'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { ShonarBanglaText } from '@/src/components/ShonarBanglaText';

const URL_REGEX = /(https?:\/\/[^\s<>"{}|\\^`[\]]+)/gi;
const TRAILING_PUNCT_REGEX = /[),.;:!?'"।\]]+$/;

function parseSafeHttpUrl(raw: string): { cleanUrl: string; trailing: string; host: string; decodedTooltip: string } | null {
  let candidate = raw;
  let trailing = '';

  const trailingMatch = candidate.match(TRAILING_PUNCT_REGEX);
  if (trailingMatch) {
    trailing = trailingMatch[0];
    candidate = candidate.slice(0, candidate.length - trailing.length);
  }

  if (!candidate) return null;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    const host = parsed.hostname.replace(/^www\./i, '');
    let decodedTooltip = candidate;
    try {
      decodedTooltip = decodeURI(candidate);
    } catch {
      decodedTooltip = candidate;
    }
    return {
      cleanUrl: parsed.toString(),
      trailing,
      host,
      decodedTooltip,
    };
  } catch {
    return null;
  }
}

export function formatShortUrlLabel(rawUrl: string, kind: 'source' | 'link' = 'link'): string {
  const parsed = parseSafeHttpUrl(rawUrl.trim());
  const prefix = kind === 'source' ? 'Source' : 'Link';
  if (!parsed || !parsed.host) return prefix;
  if (parsed.host.length > 28) return prefix;
  return `${prefix} · ${parsed.host}`;
}

export function LinkButton({
  href,
  label,
  title,
  kind = 'link',
}: {
  href: string;
  label?: string;
  title?: string;
  kind?: 'source' | 'link';
}) {
  const safe = parseSafeHttpUrl(href);
  if (!safe) {
    return <ShonarBanglaText text={label ?? href} />;
  }

  const displayLabel =
    label && !/^https?:\/\//i.test(label.trim())
      ? label.trim()
      : formatShortUrlLabel(safe.cleanUrl, kind);

  return (
    <a
      href={safe.cleanUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={title || safe.decodedTooltip}
      onClick={(e) => e.stopPropagation()}
      className="no-print-underline inline-flex items-center gap-1 px-2 py-0.5 mx-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] hover:bg-[var(--accent-soft)] text-[var(--accent-ink)] hover:border-[var(--accent-border)] text-[11.5px] font-medium leading-tight align-baseline transition-colors max-w-[240px]"
    >
      <span className="truncate"><ShonarBanglaText text={displayLabel} /></span>
      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
    </a>
  );
}

interface RichTextWithLinksProps {
  text: string;
  kind?: 'source' | 'link';
  className?: string;
}

function renderInlineRichText(
  text: string,
  kind: 'source' | 'link',
  keyPrefix = ''
): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(URL_REGEX.source, 'gi');

  while ((match = regex.exec(text)) !== null) {
    const matchIndex = match.index;
    const rawToken = match[0];

    if (matchIndex > lastIndex) {
      parts.push(
        <ShonarBanglaText
          key={`${keyPrefix}txt-${lastIndex}`}
          text={text.slice(lastIndex, matchIndex)}
        />
      );
    }

    const parsed = parseSafeHttpUrl(rawToken);
    if (parsed) {
      parts.push(
        <LinkButton
          key={`${keyPrefix}${matchIndex}-${parsed.cleanUrl}`}
          href={parsed.cleanUrl}
          title={parsed.decodedTooltip}
          kind={kind}
        />
      );
      if (parsed.trailing) {
        parts.push(
          <ShonarBanglaText key={`${keyPrefix}tr-${matchIndex}`} text={parsed.trailing} />
        );
      }
    } else {
      parts.push(<ShonarBanglaText key={`${keyPrefix}raw-${matchIndex}`} text={rawToken} />);
    }

    lastIndex = matchIndex + rawToken.length;
  }

  if (lastIndex < text.length) {
    parts.push(
      <ShonarBanglaText key={`${keyPrefix}end-${lastIndex}`} text={text.slice(lastIndex)} />
    );
  }

  return parts;
}

const SOURCE_SECTION_REGEX = /(?:^|\n)(Live MCQ|উত্তরণ):[ \t]*(?:\n|$)/g;

function splitExplanationSourceSections(
  text: string
): Array<{ label: string | null; body: string }> | null {
  const regex = new RegExp(SOURCE_SECTION_REGEX.source, 'g');
  const matches = [...text.matchAll(regex)];
  if (matches.length === 0) return null;

  const sections: Array<{ label: string | null; body: string }> = [];
  let cursor = 0;

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const matchStart = m.index ?? 0;
    const matchEnd = matchStart + m[0].length;

    if (matchStart > cursor) {
      const lead = text.slice(cursor, matchStart).trim();
      if (lead) {
        sections.push({ label: null, body: lead });
      }
    }

    const nextStart = i + 1 < matches.length ? (matches[i + 1].index ?? text.length) : text.length;
    const body = text.slice(matchEnd, nextStart).trim();
    sections.push({ label: m[1], body });
    cursor = nextStart;
  }

  if (sections.length === 0) return null;

  const uttoronSections = sections.filter((s) => s.label === 'উত্তরণ');
  const liveMcqSections = sections.filter((s) => s.label === 'Live MCQ');
  const otherSections = sections.filter((s) => s.label !== 'উত্তরণ' && s.label !== 'Live MCQ');
  return [...otherSections, ...uttoronSections, ...liveMcqSections];
}

export function RichTextWithLinks({
  text,
  kind = 'link',
  className,
}: RichTextWithLinksProps) {
  const [expandedTextKey, setExpandedTextKey] = useState<string | null>(null);

  if (!text) return null;

  const trimmed = text.trim();
  const wholeParsed = parseSafeHttpUrl(trimmed);
  if (wholeParsed && wholeParsed.trailing === '' && !/\s/.test(trimmed)) {
    return (
      <span className={className}>
        <LinkButton
          href={wholeParsed.cleanUrl}
          title={wholeParsed.decodedTooltip}
          kind={kind}
        />
      </span>
    );
  }

  if (kind !== 'source') {
    const sections = splitExplanationSourceSections(text);
    if (sections) {
      const textFingerprint = `${text.length}:${text.slice(0, 48)}:${text.slice(-32)}`;

      return (
        <span className={className}>
          {sections.map((sec, idx) => {
            if (!sec.label) {
              return (
                <span key={`sec-${idx}`} className="block mt-2 first:mt-1 whitespace-pre-line">
                  {renderInlineRichText(sec.body, kind, `s${idx}-`)}
                </span>
              );
            }

            if (sec.label === 'Live MCQ') {
              const sectionKey = `${textFingerprint}#${idx}`;
              const isOpen = expandedTextKey === sectionKey;

              return (
                <span
                  key={`sec-${idx}`}
                  className="block mt-2.5 first:mt-2 rounded-lg border border-[var(--accent-border)]/80 bg-[var(--bg-surface-elevated)] overflow-hidden whitespace-normal"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedTextKey((prev) => (prev === sectionKey ? null : sectionKey));
                    }}
                    className={`w-full min-h-[38px] flex items-center justify-between gap-2 px-3 py-2 text-left text-[12px] font-bold tracking-wide transition-colors cursor-pointer bg-[var(--accent-soft)]/55 hover:bg-[var(--accent-soft)]/85 text-[var(--accent-ink)] ${
                      isOpen ? 'border-b border-[var(--accent-border)]/50' : ''
                    }`}
                  >
                    <span>Live MCQ</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium opacity-85 whitespace-nowrap shrink-0">
                      <span>{isOpen ? 'লুকান' : 'ব্যাখ্যা দেখুন'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <span className="block px-3 py-2.5 whitespace-pre-line leading-relaxed text-[var(--ink-secondary)]">
                      {renderInlineRichText(sec.body, kind, `s${idx}-`)}
                    </span>
                  )}
                </span>
              );
            }

            return (
              <span
                key={`sec-${idx}`}
                className="block mt-2.5 first:mt-2 rounded-lg border border-sky-700/25 dark:border-sky-400/25 bg-[var(--bg-surface-elevated)] overflow-hidden whitespace-normal"
              >
                <span className="flex items-center justify-between px-3 py-1.5 border-b border-sky-700/20 dark:border-sky-400/20 bg-sky-600/10 dark:bg-sky-400/10 text-sky-900 dark:text-sky-200 text-[12px] font-bold tracking-wide">
                  <span>{sec.label}</span>
                </span>
                <span className="block px-3 py-2.5 whitespace-pre-line leading-relaxed text-[var(--ink-secondary)]">
                  {renderInlineRichText(sec.body, kind, `s${idx}-`)}
                </span>
              </span>
            );
          })}
        </span>
      );
    }
  }

  return <span className={className}>{renderInlineRichText(text, kind)}</span>;
}
