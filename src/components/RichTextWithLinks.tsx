'use client';

import React from 'react';
import { ExternalLink } from 'lucide-react';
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
      className="no-print-underline inline-flex items-center gap-1 px-2 py-0.5 mx-0.5 rounded-md border border-sky-300/90 bg-sky-50/90 hover:bg-sky-100 text-sky-900 dark:border-[#324753] dark:bg-[#1E2E36] dark:text-[#68BC95] dark:hover:bg-[#1B3731] dark:hover:border-[#68BC95]/60 text-[11.5px] font-semibold leading-tight align-baseline transition-colors max-w-[240px]"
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

export function RichTextWithLinks({
  text,
  kind = 'link',
  className,
}: RichTextWithLinksProps) {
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

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(URL_REGEX.source, 'gi');

  while ((match = regex.exec(text)) !== null) {
    const matchIndex = match.index;
    const rawToken = match[0];

    if (matchIndex > lastIndex) {
      parts.push(
        <ShonarBanglaText key={`txt-${lastIndex}`} text={text.slice(lastIndex, matchIndex)} />
      );
    }

    const parsed = parseSafeHttpUrl(rawToken);
    if (parsed) {
      parts.push(
        <LinkButton
          key={`${matchIndex}-${parsed.cleanUrl}`}
          href={parsed.cleanUrl}
          title={parsed.decodedTooltip}
          kind={kind}
        />
      );
      if (parsed.trailing) {
        parts.push(<ShonarBanglaText key={`tr-${matchIndex}`} text={parsed.trailing} />);
      }
    } else {
      parts.push(<ShonarBanglaText key={`raw-${matchIndex}`} text={rawToken} />);
    }

    lastIndex = matchIndex + rawToken.length;
  }

  if (lastIndex < text.length) {
    parts.push(<ShonarBanglaText key={`end-${lastIndex}`} text={text.slice(lastIndex)} />);
  }

  return <span className={className}>{parts}</span>;
}
