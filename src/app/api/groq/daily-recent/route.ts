import { NextRequest, NextResponse } from 'next/server';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import { callGroqChat, extractJsonObject, isSafeHttpUrl } from '@/src/lib/server/groqClient';
import { fetchDailyBcsHeadlines } from '@/src/lib/server/newsFeeds';
import { getDhakaDateKey } from '@/src/lib/validation';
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

const serverDigestCache = new Map<string, DailyRecentCacheEntry>();
const serverInFlight = new Map<string, Promise<DailyRecentCacheEntry>>();

export async function POST(req: NextRequest) {
  let caller: { uid: string; email: string; isAdmin: boolean };
  try {
    caller = await verifyFirebaseBearerToken(req.headers.get('authorization'));
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unauthorized';
    const status = msg.startsWith('FORBIDDEN') ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }

  let forceRefresh = false;
  try {
    const body = (await req.json()) as { forceRefresh?: unknown };
    forceRefresh = Boolean(body?.forceRefresh) && caller.isAdmin;
  } catch {
    forceRefresh = false;
  }

  const todayKey = getDhakaDateKey();

  if (!forceRefresh) {
    const cached = serverDigestCache.get(todayKey);
    if (cached) {
      return NextResponse.json(cached);
    }
  }

  const existingFlight = !forceRefresh ? serverInFlight.get(todayKey) : undefined;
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
      temperature: 0.25,
      maxTokens: 3200,
      messages: [
        {
          role: 'system',
          content:
            'You are a senior Bangladesh Civil Service (BCS) Preliminary Current Affairs editor. ' +
            `Today's date is ${todayKey} (Asia/Dhaka). Use live web search AND the provided recent headlines to analyze the most important national (Bangladesh) and international developments from today and the past few days that are high-yield for BCS Preliminary preparation (Economy, Bangladesh Bank, National Policy/Appointments, Bilateral/UN Diplomacy, Climate/Geography, Science & ICT, Awards/Reports). ` +
            'Generate 8 to 10 accurate, non-trivial BCS-style MCQs (write questions in crisp Bangla or English matching standard BCS style—a balanced mix of Bangladesh Affairs and International Affairs/Science/ICT). ' +
            `Allowed subjectId values: ${ALLOWED_SUBJECTS.join(', ')}. ` +
            'Respond strictly with a single valid JSON object matching this exact schema:\n' +
            '{"title":"concise headline for today\'s digest","summary":"2-3 sentence overview of today\'s top BCS developments","items":[{"subjectId":"bangladesh","topicTag":"Economy","question":"...","options":["opt1","opt2","opt3","opt4"],"correctIndex":0,"explanation":"exam-focused explanation","sourceTitle":"Source name","sourceUrl":"https://..."}]}',
        },
        {
          role: 'user',
          content: [
            `Collect and synthesize today's (${todayKey}) BCS Current Affairs MCQ digest from the internet.`,
            'Recent fetched news headlines for grounding (also perform live web search for Bangladesh & Global current affairs):',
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

    serverDigestCache.set(todayKey, payload);
    if (serverDigestCache.size > 5) {
      const oldestKey = serverDigestCache.keys().next().value;
      if (oldestKey) serverDigestCache.delete(oldestKey);
    }
    return payload;
  })();

  serverInFlight.set(todayKey, collectPromise);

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
    if (serverInFlight.get(todayKey) === collectPromise) {
      serverInFlight.delete(todayKey);
    }
  }
}
