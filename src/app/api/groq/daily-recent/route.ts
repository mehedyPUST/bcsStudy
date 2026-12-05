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

export type RecentFocusArea =
  | 'mixed'
  | 'bangladesh_economy'
  | 'international_diplomacy'
  | 'science_environment';

const FOCUS_INSTRUCTIONS: Record<RecentFocusArea, string> = {
  mixed:
    'সমতাসম্পন্ন ১৫টি প্রশ্ন তৈরি করুন: বাংলাদেশ জাতীয় ও নীতিনির্ধারণ (৪টি), অর্থনীতি ও বাংলাদেশ ব্যাংক (৩টি), আন্তর্জাতিক ও বৈশ্বিক সংস্থা (৪টি), বিজ্ঞান/আইসিটি/জলবায়ু (২টি) এবং নিয়োগ/পুরস্কার/সূচক/ক্রীড়া (২টি)।',
  bangladesh_economy:
    'বিশেষ ফোকাস: বাংলাদেশ বিষয়াবলি, সরকারি নীতি, সংবিধান ও আইন, বাজেট, বাংলাদেশ ব্যাংক, বৈদেশিক মুদ্রার রিজার্ভ, রেমিট্যান্স, রপ্তানি ও উন্নয়ন প্রকল্পের ওপর ১৫টি উচ্চমানের প্রশ্ন তৈরি করুন।',
  international_diplomacy:
    'বিশেষ ফোকাস: আন্তর্জাতিক বিষয়াবলি, জাতিসংঘ, বৈশ্বিক সম্মেলন, দ্বিপাক্ষিক চুক্তি, আঞ্চলিক জোট (BIMSTEC, SAARC, ASEAN, BRICS, OIC), ভূ-রাজনীতি ও আন্তর্জাতিক পুরস্কারের ওপর ১৫টি উচ্চমানের প্রশ্ন তৈরি করুন।',
  science_environment:
    'বিশেষ ফোকাস: দৈনন্দিন বিজ্ঞান, আধুনিক তথ্যপ্রযুক্তি ও AI, মহাকাশ গবেষণা, জলবায়ু পরিবর্তন (COP সম্মেলন), বৈশ্বিক পরিবেশ সূচক ও দুর্যোগ ব্যবস্থাপনার ওপর ১৫টি উচ্চমানের প্রশ্ন তৈরি করুন।',
};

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
  focusArea?: RecentFocusArea;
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

function getCacheFilePath(dateKey: string, focusArea: RecentFocusArea): string | null {
  if (!isValidDateKey(dateKey)) return null;
  return path.join('/tmp', `bcs-daily-digest-bn-v2-${dateKey}-${focusArea}.json`);
}

async function readPersistentServerCache(
  dateKey: string,
  focusArea: RecentFocusArea
): Promise<DailyRecentCacheEntry | null> {
  const memKey = `${dateKey}:${focusArea}`;
  const mem = serverDigestCache.get(memKey);
  if (mem) return mem;

  const filePath = getCacheFilePath(dateKey, focusArea);
  if (!filePath) return null;

  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as DailyRecentCacheEntry;
    if (
      parsed &&
      parsed.dateKey === dateKey &&
      Array.isArray(parsed.items) &&
      parsed.items.length > 0
    ) {
      serverDigestCache.set(memKey, parsed);
      return parsed;
    }
  } catch {
    // Cache miss or invalid file
  }
  return null;
}

async function writePersistentServerCache(
  entry: DailyRecentCacheEntry,
  focusArea: RecentFocusArea
): Promise<void> {
  const memKey = `${entry.dateKey}:${focusArea}`;
  serverDigestCache.set(memKey, entry);
  if (serverDigestCache.size > 40) {
    const oldestKey = serverDigestCache.keys().next().value;
    if (oldestKey) serverDigestCache.delete(oldestKey);
  }
  const filePath = getCacheFilePath(entry.dateKey, focusArea);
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
  let focusArea: RecentFocusArea = 'mixed';
  const todayKey = getDhakaDateKey();
  let targetDateKey = todayKey;

  try {
    const body = (await req.json()) as {
      dateKey?: unknown;
      forceRefresh?: unknown;
      focusArea?: unknown;
    };
    forceRefresh = Boolean(body?.forceRefresh);
    if (
      body?.focusArea === 'bangladesh_economy' ||
      body?.focusArea === 'international_diplomacy' ||
      body?.focusArea === 'science_environment'
    ) {
      focusArea = body.focusArea;
    }
    if (
      typeof body?.dateKey === 'string' &&
      isValidDateKey(body.dateKey) &&
      body.dateKey <= todayKey
    ) {
      targetDateKey = body.dateKey;
    }
  } catch {
    forceRefresh = false;
  }

  if (!forceRefresh) {
    const cached = await readPersistentServerCache(targetDateKey, focusArea);
    if (cached) {
      return NextResponse.json(cached);
    }
  }

  const flightKey = `${targetDateKey}:${focusArea}:${forceRefresh ? 'manual' : 'auto'}`;
  const existingFlight = serverInFlight.get(flightKey);
  if (existingFlight) {
    try {
      const result = await existingFlight;
      return NextResponse.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Daily collection failed.';
      return NextResponse.json(
        {
          error:
            message === 'GROQ_MISSING_KEY'
              ? 'GROQ_API_KEY is not configured on the server yet.'
              : message,
        },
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
        : 'কোনো RSS শিরোনাম পাওয়া যায়নি; সরাসরি আজকের নির্ভরযোগ্য ওয়েব অনুসন্ধানের ওপর ভিত্তি করে প্রশ্ন তৈরি করুন।';

    const { content, modelUsed, toolSources } = await callGroqChat({
      preferWebSearch: true,
      jsonMode: true,
      temperature: forceRefresh ? 0.45 : 0.2,
      maxTokens: 4096,
      messages: [
        {
          role: 'system',
          content:
            'আপনি বাংলাদেশের বিসিএস (BCS) প্রিলিমিনারি পরীক্ষার সাম্প্রতিক বিষয়াবলি (Recent Affairs) বিভাগের একজন অভিজ্ঞ সম্পাদক ও প্রশ্নপ্রণেতা। ' +
            `নির্ধারিত তারিখ ${targetDateKey} (Asia/Dhaka)। প্রদত্ত সাম্প্রতিক সংবাদ শিরোনাম ও সর্বশেষ যাচাইকৃত তথ্যের ভিত্তিতে বিসিএস-মানের সমৃদ্ধ ও নির্ভুল ১৫টি MCQ তৈরি করুন। ` +
            `${FOCUS_INSTRUCTIONS[focusArea]} ` +
            'গুরুত্বপূর্ণ নির্দেশনা:\n' +
            '১. প্রতিটি শিরোনাম (title), সারসংক্ষেপ (summary), টপিক ট্যাগ (topicTag), প্রশ্ন (question), ৪টি অপশন (options) এবং ব্যাখ্যা (explanation) অবশ্যই সম্পূর্ণ প্রমিত ও প্রাঞ্জল বাংলা ভাষায় লিখতে হবে (আন্তর্জাতিক সংস্থা বা পরিভাষার বাংলা রূপের পাশাপাশি প্রয়োজনে বন্ধনীতে ইংরেজি সংক্ষিপ্ত রূপ দেওয়া যেতে পারে, যেমন: বিশ্বব্যাংক (World Bank))।\n' +
            '২. summary ফিল্ডে আজকের গুরুত্বপূর্ণ সাম্প্রতিক ঘটনাবলির ৩–৪টি সংক্ষিপ্ত বুলেট পয়েন্ট (• চিহ্ন দিয়ে প্রতি লাইনে একটি) বাংলায় লিখুন, যাতে শিক্ষার্থী এক নজরে দিনের মূল আপডেট বুঝতে পারে (সর্বোচ্চ ৯০০ অক্ষর)।\n' +
            '৩. প্রতিটি প্রশ্নের explanation হবে ২–৩ বাক্যের সমৃদ্ধ ও পরীক্ষামুখী ব্যাখ্যা: প্রথমে সাম্প্রতিক মূল তথ্যটি উল্লেখ করবেন এবং পাশাপাশি বিসিএস পরীক্ষার উপযোগী প্রাসঙ্গিক ব্যাকগ্রাউন্ড (যেমন: সদর দপ্তর, প্রতিষ্ঠা সাল, সংশ্লিষ্ট অনুচ্ছেদ বা তুলনামূলক তথ্য) যুক্ত করবেন।\n' +
            '৪. অপশন ৪টি বাস্তবসম্মত ও বিভ্রান্তিমূলক (distractors) রাখুন যাতে বিসিএস মান বজায় থাকে।\n' +
            `অনুমোদিত subjectId মান: ${ALLOWED_SUBJECTS.join(', ')}। ` +
            'সর্বোচ্চ সতর্কতার সাথে কেবল বৈধ JSON আউটপুট দিন (স্ট্রিংয়ের ভেতরের double quotes \\" দিয়ে escape করবেন):\n' +
            '{"title":"আজকের বাংলা শিরোনাম","summary":"• পয়েন্ট ১\\n• পয়েন্ট ২\\n• পয়েন্ট ৩","items":[{"subjectId":"bangladesh","topicTag":"অর্থনীতি ও ব্যাংকিং","question":"...","options":["অপশন ১","অপশন ২","অপশন ৩","অপশন ৪"],"correctIndex":0,"explanation":"সমৃদ্ধ ২-৩ বাক্যের বাংলা ব্যাখ্যা...","sourceTitle":"সংবাদ সূত্রের নাম","sourceUrl":"https://..."}]}',
        },
        {
          role: 'user',
          content: [
            `তারিখ ${targetDateKey}-এর বিসিএস সাম্প্রতিক বিষয়াবলির বাংলা MCQ ডাইজেস্ট তৈরি করুন।`,
            'ভিত্তি হিসেবে প্রদত্ত সাম্প্রতিক সংবাদ শিরোনামসমূহ:',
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
              : 'সাম্প্রতিক বিষয়াবলি',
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
              : 'সাম্প্রতিক সংবাদ বিশ্লেষণ',
          sourceUrl,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(0, 18);

    if (items.length === 0) {
      throw new Error('AI আজকের জন্য কোনো বৈধ বাংলা প্রশ্ন তৈরি করতে পারেনি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    }

    const payload: DailyRecentCacheEntry = {
      dateKey: targetDateKey,
      focusArea,
      title:
        typeof parsed.title === 'string' && parsed.title.trim()
          ? parsed.title.trim().slice(0, 180)
          : `বিসিএস সাম্প্রতিক ডাইজেস্ট (${targetDateKey})`,
      summary:
        typeof parsed.summary === 'string' && parsed.summary.trim()
          ? parsed.summary.trim().slice(0, 1500)
          : 'বাংলাদেশ ও আন্তর্জাতিক অঙ্গনের গুরুত্বপূর্ণ সাম্প্রতিক ঘটনাবলি বিসিএস প্রিলিমিনারি উপযোগী বাংলা MCQ ও ব্যাখ্যাসহ সংকলিত হয়েছে।',
      modelUsed,
      items,
    };

    await writePersistentServerCache(payload, focusArea);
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
