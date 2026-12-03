import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import { callGroqChat, extractJsonObject, isSafeHttpUrl } from '@/src/lib/server/groqClient';
import { fetchDailyBcsHeadlines } from '@/src/lib/server/newsFeeds';
import { getDhakaDateKey, isValidDateKey } from '@/src/lib/validation';
import type { SubjectId } from '@/src/types/bcs';

const ALLOWED_SUBJECTS: SubjectId[] = [
  'bangla',
  'english',
  'bangladesh',
  'international',
  'geography',
  'science',
  'ict',
  'math',
  'mental',
  'ethics',
];

interface RawDigestResponse {
  title?: string;
  summary?: string;
  items?: Array<{
    subjectId?: string;
    topicTag?: string;
    question?: string;
    options?: unknown[];
    correctIndex?: number;
    explanation?: string;
    sourceTitle?: string;
    sourceUrl?: string;
  }>;
}

interface DailyRecentCacheEntry {
  dateKey: string;
  title: string;
  summary: string;
  modelUsed: string;
  items: Array<{
    subjectId: SubjectId;
    topicTag: string;
    question: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
    sourceTitle: string;
    sourceUrl: string;
  }>;
}

const globalForDigest = globalThis as typeof globalThis & {
  __bcsDailyDigestCache?: Map<string, DailyRecentCacheEntry>;
  __bcsDailyDigestInFlight?: Map<string, Promise<DailyRecentCacheEntry>>;
};

const serverDigestCache =
  globalForDigest.__bcsDailyDigestCache ?? new Map<string, DailyRecentCacheEntry>();
globalForDigest.__bcsDailyDigestCache = serverDigestCache;

const serverInFlight =
  globalForDigest.__bcsDailyDigestInFlight ?? new Map<string, Promise<DailyRecentCacheEntry>>();
globalForDigest.__bcsDailyDigestInFlight = serverInFlight;

function getCacheFilePath(dateKey: string): string | null {
  if (!isValidDateKey(dateKey)) return null;
  return path.join('/tmp', `bcs-daily-digest-${dateKey}.json`);
}

async function readPersistentServerCache(dateKey: string): Promise<DailyRecentCacheEntry | null> {
  const mem = serverDigestCache.get(dateKey);
  if (mem) return mem;

  const filePath = getCacheFilePath(dateKey);
  if (!filePath) return null;

  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as DailyRecentCacheEntry;
    if (parsed && parsed.dateKey === dateKey && Array.isArray(parsed.items) && parsed.items.length > 0) {
      serverDigestCache.set(dateKey, parsed);
      return parsed;
    }
  } catch {
    // Cache miss or invalid file
  }
  return null;
}

async function writePersistentServerCache(entry: DailyRecentCacheEntry): Promise<void> {
  serverDigestCache.set(entry.dateKey, entry);
  if (serverDigestCache.size > 5) {
    const oldestKey = serverDigestCache.keys().next().value;
    if (oldestKey) serverDigestCache.delete(oldestKey);
  }
  const filePath = getCacheFilePath(entry.dateKey);
  if (!filePath) return;
  try {
    await fs.writeFile(filePath, JSON.stringify(entry), 'utf8');
  } catch {
    // Non-fatal if /tmp is read-only
  }
}

export async function POST(req: NextRequest) {
  try {
    await verifyFirebaseBearerToken(req.headers.get('authorization'));
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unauthorized';
    const status = msg.startsWith('FORBIDDEN') ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }

  let forceRefresh = false;
  try {
    const body = (await req.json()) as { forceRefresh?: unknown };
    forceRefresh = Boolean(body?.forceRefresh);
  } catch {
    forceRefresh = false;
  }

  const todayKey = getDhakaDateKey();

  if (!forceRefresh) {
    const cached = await readPersistentServerCache(todayKey);
    if (cached) {
      return NextResponse.json(cached);
    }
  }

  const flightKey = `${todayKey}:${forceRefresh ? 'manual' : 'auto'}`;
  const existingFlight = serverInFlight.get(flightKey);
  if (existingFlight) {
    try {
      const result = await existingFlight;
      return NextResponse.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Daily collection failed.';
      return NextResponse.json(
        { error: message === 'GROQ_MISSING_KEY' ? 'GROQ_API_KEY is not configured on the server yet.' : message },
        { status: message === 'GROQ_MISSING_KEY' ? 503 : 502 }
      );
    }
  }

  const collectPromise = (async (): Promise<DailyRecentCacheEntry> => {
    const headlines = await fetchDailyBcsHeadlines();
    const headlineContext =
      headlines.length > 0
        ? headlines
            .map(
              (h, i) =>
                `${i + 1}. [${h.source}] ${h.title}${h.pubDate ? ` (${h.pubDate})` : ''}${h.link ? ` — ${h.link}` : ''}`
            )
            .join('\n')
        : 'No RSS headlines fetched; rely directly on live web search for today.';

    const { content, modelUsed, toolSources } = await callGroqChat({
      preferWebSearch: true,
      jsonMode: true,
      temperature: forceRefresh ? 0.5 : 0.2,
      maxTokens: 4500,
      messages: [
        {
          role: 'system',
          content:
            'You are a senior Bangladesh Civil Service (BCS) Preliminary Current Affairs editor. ' +
            `Today's date is ${todayKey} (Asia/Dhaka). Use the provided recent headlines and up-to-date facts to create 8 accurate, high-yield BCS-style MCQs covering Bangladesh Affairs, International Affairs, Economy/Bangladesh Bank, Climate/Geography, and Science/ICT. ` +
            'Write questions in crisp Bangla or English matching standard BCS Preliminary style, with concise 1-2 sentence explanations. ' +
            `Allowed subjectId values: ${ALLOWED_SUBJECTS.join(', ')}. ` +
            'Output strictly valid JSON only (properly escape any double quotes inside strings as \\"), matching this exact schema:\n' +
            '{"title":"concise headline for today\'s digest","summary":"2-3 sentence overview of today\'s top BCS developments","items":[{"subjectId":"bangladesh","topicTag":"Economy","question":"...","options":["opt1","opt2","opt3","opt4"],"correctIndex":0,"explanation":"concise exam-focused explanation","sourceTitle":"Source name","sourceUrl":"https://..."}]}',
        },
        {
          role: 'user',
          content: [
            `Collect and synthesize today's (${todayKey}) BCS Current Affairs MCQ digest.`,
            'Recent fetched news headlines for grounding:',
            headlineContext,
          ].join('\n\n'),
        },
      ],
    });

    const parsed = extractJsonObject<RawDigestResponse>(content);
    const rawItems = Array.isArray(parsed.items) ? parsed.items : [];

    const fallbackSourceUrl = toolSources[0]?.url ?? headlines.find((h) => h.link)?.link ?? '';

    const items = rawItems
      .map((item) => {
        const subjectId: SubjectId = ALLOWED_SUBJECTS.includes(item.subjectId as SubjectId)
          ? (item.subjectId as SubjectId)
          : 'bangladesh';
        const opts = Array.isArray(item.options)
          ? item.options
              .slice(0, 4)
              .map((o) => (typeof o === 'string' ? o.trim().slice(0, 500) : ''))
          : [];
        if (
          typeof item.question !== 'string' ||
          item.question.trim().length < 5 ||
          opts.length !== 4 ||
          opts.some((o) => !o)
        ) {
          return null;
        }
        const correctIndex =
          typeof item.correctIndex === 'number' &&
          Number.isInteger(item.correctIndex) &&
          item.correctIndex >= 0 &&
          item.correctIndex <= 3
            ? item.correctIndex
            : 0;
        const sourceUrl =
          typeof item.sourceUrl === 'string' && isSafeHttpUrl(item.sourceUrl)
            ? item.sourceUrl.trim().slice(0, 550)
            : fallbackSourceUrl;

        return {
          subjectId,
          topicTag:
            typeof item.topicTag === 'string' && item.topicTag.trim()
              ? item.topicTag.trim().slice(0, 80)
              : 'Current Affairs',
          question: item.question.trim().slice(0, 1500),
          options: opts as [string, string, string, string],
          correctIndex,
          explanation:
            typeof item.explanation === 'string'
              ? item.explanation.trim().slice(0, 2000)
              : '',
          sourceTitle:
            typeof item.sourceTitle === 'string' && item.sourceTitle.trim()
              ? item.sourceTitle.trim().slice(0, 200)
              : 'Daily Web Analysis',
          sourceUrl,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(0, 12);

    if (items.length === 0) {
      throw new Error('AI returned no valid MCQs for today. Please try again.');
    }

    const payload: DailyRecentCacheEntry = {
      dateKey: todayKey,
      title:
        typeof parsed.title === 'string' && parsed.title.trim()
          ? parsed.title.trim().slice(0, 180)
          : `BCS Daily Current Affairs Digest (${todayKey})`,
      summary:
        typeof parsed.summary === 'string' && parsed.summary.trim()
          ? parsed.summary.trim().slice(0, 1500)
          : 'Curated daily national and international current affairs MCQs for BCS preparation.',
      modelUsed,
      items,
    };

    await writePersistentServerCache(payload);
    return payload;
  })();

  serverInFlight.set(flightKey, collectPromise);

  try {
    const result = await collectPromise;
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Daily collection failed.';
    if (message === 'GROQ_MISSING_KEY') {
      return NextResponse.json(
        { error: 'GROQ_API_KEY is not configured on the server yet.' },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: message }, { status: 502 });
  } finally {
    if (serverInFlight.get(flightKey) === collectPromise) {
      serverInFlight.delete(flightKey);
    }
  }
}
