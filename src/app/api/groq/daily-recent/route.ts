import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { isValidAiProvider, type AiProvider } from '@/src/lib/aiProvider';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import { callGeminiChat, formatAiRouteError } from '@/src/lib/server/geminiClient';
import { callGroqChat, extractJsonObject, isSafeHttpUrl } from '@/src/lib/server/groqClient';
import { fetchDailyBcsHeadlines } from '@/src/lib/server/newsFeeds';
import {
  applyStandardApiHeaders,
  consumeRateLimit,
  createRateLimitedResponse,
  getOrCreateRequestId,
} from '@/src/lib/server/rateLimit';
import {
  PAYLOAD_LIMITS,
  PayloadTooLargeError,
  readJsonBodyWithLimit,
} from '@/src/lib/server/requestGuards';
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
    'Generate 12 balanced BCS Preliminary MCQs: Bangladesh national/policy (3), economy & Bangladesh Bank (3), international & global bodies (3), science/ICT/climate (2), appointments/awards/sports (1).',
  bangladesh_economy:
    'Focus all 12 MCQs on Bangladesh national affairs, governance, constitution/law, budget, Bangladesh Bank, FX reserves, remittance, exports, and development projects.',
  international_diplomacy:
    'Focus all 12 MCQs on international affairs, UN, global summits, bilateral treaties, regional blocs (BIMSTEC, SAARC, ASEAN, BRICS, OIC), geopolitics, and global awards.',
  science_environment:
    'Focus all 12 MCQs on daily science, modern ICT & AI, space, climate change (COP), global environmental indices, and disaster management.',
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
    sourceIndex?: number;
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

function getCacheFilePath(
  dateKey: string,
  focusArea: RecentFocusArea,
  provider: AiProvider
): string | null {
  if (!isValidDateKey(dateKey)) return null;
  return path.join('/tmp', `bcs-daily-digest-bn-v3-${dateKey}-${focusArea}-${provider}.json`);
}

async function readPersistentServerCache(
  dateKey: string,
  focusArea: RecentFocusArea,
  provider: AiProvider
): Promise<DailyRecentCacheEntry | null> {
  const memKey = `${dateKey}:${focusArea}:${provider}`;
  const mem = serverDigestCache.get(memKey);
  if (mem) return mem;

  const filePath = getCacheFilePath(dateKey, focusArea, provider);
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
  focusArea: RecentFocusArea,
  provider: AiProvider
): Promise<void> {
  const memKey = `${entry.dateKey}:${focusArea}:${provider}`;
  serverDigestCache.set(memKey, entry);
  if (serverDigestCache.size > 60) {
    const oldestKey = serverDigestCache.keys().next().value;
    if (oldestKey) serverDigestCache.delete(oldestKey);
  }
  const filePath = getCacheFilePath(entry.dateKey, focusArea, provider);
  if (!filePath) return;
  try {
    await fs.writeFile(filePath, JSON.stringify(entry), 'utf8');
  } catch {
    // Non-fatal if /tmp is read-only
  }
}

export async function POST(req: NextRequest) {
  const requestId = getOrCreateRequestId(req);
  let callerUid = 'anonymous';
  try {
    const caller = await verifyFirebaseBearerToken(req.headers.get('authorization'));
    callerUid = caller.uid;
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unauthorized';
    const status = msg.startsWith('FORBIDDEN')
      ? 403
      : msg.startsWith('SERVICE_UNAVAILABLE')
        ? 503
        : 401;
    return applyStandardApiHeaders(
      NextResponse.json({ error: msg, requestId }, { status }),
      requestId
    );
  }

  const rateLimit = consumeRateLimit(callerUid, {
    bucket: 'ai-daily-recent',
    limit: 20,
    windowMs: 60_000,
  });
  if (!rateLimit.allowed) {
    return createRateLimitedResponse(
      rateLimit,
      requestId,
      'Daily affairs generation limit reached (20 requests/minute). Please wait a few seconds.'
    );
  }

  let forceRefresh = false;
  let focusArea: RecentFocusArea = 'mixed';
  const todayKey = getDhakaDateKey();
  let targetDateKey = todayKey;
  let requestedProvider: AiProvider | null = null;

  try {
    const body = await readJsonBodyWithLimit<{
      dateKey?: unknown;
      forceRefresh?: unknown;
      focusArea?: unknown;
      provider?: unknown;
    }>(req, PAYLOAD_LIMITS.dailyRecentBytes);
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
    if (isValidAiProvider(body?.provider)) {
      requestedProvider = body.provider;
    }
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: err.message }, { status: 413 });
    }
    forceRefresh = false;
  }

  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());

  if (requestedProvider === 'gemini' && !hasGemini) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY is not configured on the server yet.' },
      { status: 503 }
    );
  }
  if (requestedProvider === 'groq' && !hasGroq) {
    return NextResponse.json(
      { error: 'GROQ_API_KEY is not configured on the server yet.' },
      { status: 503 }
    );
  }
  if (!hasGemini && !hasGroq) {
    return NextResponse.json(
      { error: 'Server AI key (GEMINI_API_KEY or GROQ_API_KEY) is not configured yet.' },
      { status: 503 }
    );
  }

  const selectedProvider: AiProvider = requestedProvider ?? (hasGroq ? 'groq' : 'gemini');

  if (!forceRefresh) {
    const cached = await readPersistentServerCache(targetDateKey, focusArea, selectedProvider);
    if (cached) {
      return applyStandardApiHeaders(NextResponse.json(cached), requestId, rateLimit);
    }
  }

  const flightKey = `${targetDateKey}:${focusArea}:${selectedProvider}:${forceRefresh ? 'manual' : 'auto'}`;
  const existingFlight = serverInFlight.get(flightKey);
  if (existingFlight) {
    try {
      const result = await existingFlight;
      return applyStandardApiHeaders(NextResponse.json(result), requestId, rateLimit);
    } catch (error) {
      const formatted = formatAiRouteError(error, selectedProvider);
      return applyStandardApiHeaders(
        NextResponse.json({ error: formatted.message, requestId }, { status: formatted.status }),
        requestId,
        rateLimit
      );
    }
  }

  const collectPromise = (async (): Promise<DailyRecentCacheEntry> => {
    const headlines = await fetchDailyBcsHeadlines();
    const promptHeadlines = headlines.slice(0, 18);
    const headlineContext =
      promptHeadlines.length > 0
        ? promptHeadlines
            .map((h, i) => {
              const shortSource = h.source.split('(')[0].trim().slice(0, 32);
              const dateHint = h.pubDate ? ` (${h.pubDate.slice(0, 16)})` : '';
              return `[${i + 1}] ${shortSource}${dateHint}: ${h.title.slice(0, 130)}`;
            })
            .join('\n')
        : 'No RSS headlines available; generate verified current affairs MCQs for today using web search.';

    const systemPrompt =
      `You are an elite BCS Preliminary Current Affairs question setter (PSC standard). Date: ${targetDateKey} (Asia/Dhaka). ${FOCUS_INSTRUCTIONS[focusArea]}\n` +
      'Strict Quality & Accuracy Rules:\n' +
      '1) STANDARD BENGALI & NUMERALS: Write title, summary, topicTag, question, all 4 options, explanation, and sourceTitle in crisp, standard Bengali (প্রমিত বাংলা; Bangla Academy spelling) using Bengali numerals (০-৯) where appropriate (keep essential English acronyms/terms in brackets only when helpful).\n' +
      '2) ZERO FABRICATION: Never invent unverified statistics, fake appointments, or future dates. Ground every question strictly in the provided headlines and verified web facts.\n' +
      '3) REAL BCS-GRADE MCQs: Focus on appointments, policy/constitutional milestones, Bangladesh Bank/economic indices, treaties, summits, global rankings, and science/ICT breakthroughs. Avoid vague trivia or "উপরের সবগুলো / কোনোটিই নয়" filler options.\n' +
      '4) MUTUALLY DISTINCT & BALANCED OPTIONS: All 4 options must be distinct, plausible distractors of similar length. Distribute `correctIndex` evenly across 0, 1, 2, and 3 across the 12 questions (never put most answers at index 0).\n' +
      '5) NO DUPLICATE TOPICS: Each of the 12 questions must test a distinct news fact or exam angle.\n' +
      '6) summary: 3–4 crisp Bengali bullets (prefix each line with "• ", max 650 chars total).\n' +
      '7) explanation: 2 concise exam-focused Bengali sentences stating exact date/figure/fact + relevant BCS background.\n' +
      '8) Set sourceIndex (1–18) to the exact matching headline number when grounded in the list.\n' +
      `Allowed subjectId: ${ALLOWED_SUBJECTS.join(', ')}.\n` +
      'Return ONLY valid JSON matching:\n' +
      '{"title":"বাংলা শিরোনাম","summary":"• পয়েন্ট ১\\n• পয়েন্ট ২\\n• পয়েন্ট ৩","items":[{"subjectId":"bangladesh","topicTag":"টপিক","question":"প্রশ্ন?","options":["ক","খ","গ","ঘ"],"correctIndex":0,"explanation":"ব্যাখ্যা","sourceTitle":"সূত্র","sourceIndex":1}]}';

    const userPrompt = [
      `Create 12 distinct, high-yield Bengali BCS Recent Affairs MCQs for ${targetDateKey} grounded in these live headlines & web verification:`,
      headlineContext,
    ].join('\n');

    let { content, modelUsed, toolSources } =
      selectedProvider === 'gemini'
        ? await callGeminiChat({
            systemPrompt,
            userPrompt,
            preferWebSearch: true,
            jsonMode: true,
            deepReasoning: true,
          })
        : await callGroqChat({
            preferWebSearch: true,
            jsonMode: true,
            temperature: forceRefresh ? 0.35 : 0.15,
            maxTokens: 3200,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          });

    let parsed: RawDigestResponse;
    try {
      parsed = extractJsonObject<RawDigestResponse>(content);
    } catch {
      if (selectedProvider === 'gemini') {
        const retryRes = await callGeminiChat({
          systemPrompt,
          userPrompt: `${userPrompt}\n\nPrior raw response to convert cleanly into valid JSON without unverified claims:\n${content.slice(0, 4000)}`,
          preferWebSearch: false,
          jsonMode: true,
          deepReasoning: false,
        });
        content = retryRes.content;
        modelUsed = retryRes.modelUsed;
        if (retryRes.toolSources.length > 0) toolSources = retryRes.toolSources;
      } else {
        const repairRes = await callGroqChat({
          preferWebSearch: false,
          jsonMode: true,
          temperature: 0.05,
          maxTokens: 3200,
          messages: [
            {
              role: 'system',
              content:
                'Convert the generated Bengali BCS recent affairs draft into strictly valid JSON matching the requested schema without adding unverified facts.',
            },
            {
              role: 'user',
              content: `${userPrompt}\n\nPrior raw response:\n${content.slice(0, 4000)}`,
            },
          ],
        });
        content = repairRes.content;
      }
      parsed = extractJsonObject<RawDigestResponse>(content);
    }
    const rawItems = Array.isArray(parsed.items) ? parsed.items : [];

    const fallbackSourceUrl =
      toolSources[0]?.url ?? promptHeadlines.find((h) => h.link && isSafeHttpUrl(h.link))?.link ?? '';

    const seenQuestionStems = new Set<string>();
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
        const distinctOpts = new Set(opts.map((o) => o.toLowerCase()));
        if (
          typeof item.question !== 'string' ||
          item.question.trim().length < 5 ||
          opts.length !== 4 ||
          opts.some((o) => !o) ||
          distinctOpts.size < 4
        ) {
          return null;
        }
        const normalizedStem = item.question.trim().toLowerCase().replace(/\s+/g, ' ');
        if (seenQuestionStems.has(normalizedStem)) {
          return null;
        }
        seenQuestionStems.add(normalizedStem);

        const correctIndex =
          typeof item.correctIndex === 'number' &&
          Number.isInteger(item.correctIndex) &&
          item.correctIndex >= 0 &&
          item.correctIndex <= 3
            ? item.correctIndex
            : 0;

        const indexedHeadline =
          typeof item.sourceIndex === 'number' &&
          Number.isInteger(item.sourceIndex) &&
          item.sourceIndex >= 1 &&
          item.sourceIndex <= promptHeadlines.length
            ? promptHeadlines[item.sourceIndex - 1]
            : undefined;

        const sourceUrl =
          indexedHeadline?.link && isSafeHttpUrl(indexedHeadline.link)
            ? indexedHeadline.link.trim().slice(0, 550)
            : typeof item.sourceUrl === 'string' && isSafeHttpUrl(item.sourceUrl)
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
              : indexedHeadline?.source || 'সাম্প্রতিক সংবাদ বিশ্লেষণ',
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

    await writePersistentServerCache(payload, focusArea, selectedProvider);
    return payload;
  })();

  serverInFlight.set(flightKey, collectPromise);

  try {
    const result = await collectPromise;
    return applyStandardApiHeaders(NextResponse.json(result), requestId, rateLimit);
  } catch (error) {
    const formatted = formatAiRouteError(error, selectedProvider);
    return applyStandardApiHeaders(
      NextResponse.json({ error: formatted.message, requestId }, { status: formatted.status }),
      requestId,
      rateLimit
    );
  } finally {
    if (serverInFlight.get(flightKey) === collectPromise) {
      serverInFlight.delete(flightKey);
    }
  }
}
