import { NextRequest, NextResponse } from 'next/server';
import { isValidAiProvider } from '@/src/lib/aiProvider';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import { callGeminiChat, formatAiRouteError } from '@/src/lib/server/geminiClient';
import { callGroqChat, extractJsonObject } from '@/src/lib/server/groqClient';
import {
  applyStandardApiHeaders,
  consumeRateLimit,
  createRateLimitedResponse,
  getOrCreateRequestId,
} from '@/src/lib/server/rateLimit';
import {
  InvalidJsonBodyError,
  PAYLOAD_LIMITS,
  PayloadTooLargeError,
  readJsonBodyWithLimit,
} from '@/src/lib/server/requestGuards';
import { FIELD_LIMITS, truncateUtf8 } from '@/src/lib/validation';
import type { MiscCategoryId, MiscInfoFactRow, SubjectId } from '@/src/types/bcs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface OrganizeMiscBody {
  rawText?: unknown;
  categoryHint?: unknown;
  provider?: unknown;
}

interface RawAiFact {
  label?: unknown;
  value?: unknown;
  recallHighlight?: unknown;
}

interface RawAiTopic {
  categoryId?: unknown;
  subjectId?: unknown;
  title?: unknown;
  subtitle?: unknown;
  summary?: unknown;
  facts?: unknown;
  extraPoints?: unknown;
  examTip?: unknown;
  keywords?: unknown;
}

interface RawAiOrganizeResponse {
  topics?: unknown;
}

export interface OrganizedMiscDraftTopic {
  categoryId: MiscCategoryId;
  subjectId: SubjectId;
  title: string;
  subtitle: string;
  summary: string;
  facts: MiscInfoFactRow[];
  extraPoints: string[];
  examTip: string;
  keywords: string[];
}

const VALID_CATEGORIES: readonly MiscCategoryId[] = [
  'international-orgs',
  'bangladesh-heritage',
  'gk-science',
  'bangla-grammar-lit',
  'english-grammar-lit',
];

const VALID_CATEGORY_SET = new Set<MiscCategoryId>(VALID_CATEGORIES);

const VALID_SUBJECT_SET = new Set<SubjectId>([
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
]);

const DEFAULT_SUBJECT_BY_CATEGORY: Record<MiscCategoryId, SubjectId> = {
  'international-orgs': 'international',
  'bangladesh-heritage': 'bangladesh',
  'gk-science': 'science',
  'bangla-grammar-lit': 'bangla',
  'english-grammar-lit': 'english',
};

function sanitizeCategory(
  candidate: unknown,
  hint: MiscCategoryId | 'auto'
): MiscCategoryId {
  if (typeof candidate === 'string' && VALID_CATEGORY_SET.has(candidate as MiscCategoryId)) {
    return candidate as MiscCategoryId;
  }
  if (hint !== 'auto') {
    return hint;
  }
  return 'gk-science';
}

function sanitizeSubject(candidate: unknown, categoryId: MiscCategoryId): SubjectId {
  if (typeof candidate === 'string' && VALID_SUBJECT_SET.has(candidate as SubjectId)) {
    return candidate as SubjectId;
  }
  return DEFAULT_SUBJECT_BY_CATEGORY[categoryId];
}

function sanitizeFacts(raw: unknown, fallbackSummary: string): MiscInfoFactRow[] {
  const rows: MiscInfoFactRow[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as RawAiFact;
      const label = truncateUtf8(
        typeof entry.label === 'string' ? entry.label.trim() : '',
        FIELD_LIMITS.miscFactLabelMaxBytes
      );
      const value = truncateUtf8(
        typeof entry.value === 'string' ? entry.value.trim() : '',
        FIELD_LIMITS.miscFactValueMaxBytes
      );
      if (!label || !value) continue;
      const recallRaw =
        typeof entry.recallHighlight === 'string' ? entry.recallHighlight.trim() : '';
      const recallHighlight = recallRaw
        ? truncateUtf8(recallRaw, FIELD_LIMITS.miscRecallMaxBytes)
        : '';
      rows.push(recallHighlight ? { label, value, recallHighlight } : { label, value });
      if (rows.length >= FIELD_LIMITS.miscMaxFacts) break;
    }
  }
  if (rows.length === 0) {
    rows.push({
      label: 'মূল তথ্য',
      value:
        truncateUtf8(fallbackSummary, FIELD_LIMITS.miscFactValueMaxBytes) ||
        'সংরক্ষিত তথ্য',
    });
  }
  return rows;
}

function sanitizeStringList(
  raw: unknown,
  maxItems: number,
  maxBytes: number
): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const cleaned = truncateUtf8(item.replace(/^[•\-–*\s]+/, '').trim(), maxBytes);
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

export async function POST(req: NextRequest) {
  const requestId = getOrCreateRequestId(req);
  let callerUid = 'anonymous';
  try {
    const caller = await verifyFirebaseBearerToken(req.headers.get('authorization'));
    callerUid = caller.uid;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    const status = message.startsWith('FORBIDDEN')
      ? 403
      : message.startsWith('SERVICE_UNAVAILABLE')
        ? 503
        : 401;
    return applyStandardApiHeaders(
      NextResponse.json({ error: message, requestId }, { status }),
      requestId
    );
  }

  const rateLimit = consumeRateLimit(callerUid, {
    bucket: 'ai-organize-misc',
    limit: 20,
    windowMs: 60_000,
  });
  if (!rateLimit.allowed) {
    return createRateLimitedResponse(
      rateLimit,
      requestId,
      'Note organizer rate limit reached (20 requests/minute). Please wait a few seconds.'
    );
  }

  let requestedProviderForError: 'gemini' | 'groq' | null = null;

  try {
    const body = await readJsonBodyWithLimit<OrganizeMiscBody>(
      req,
      PAYLOAD_LIMITS.aiOrganizeBytes
    );
    requestedProviderForError = isValidAiProvider(body?.provider) ? body.provider : null;
    const rawText = typeof body.rawText === 'string' ? body.rawText.trim() : '';
    if (rawText.length < 5) {
      return NextResponse.json(
        { error: 'Please paste or write at least a few words of study notes to organize.' },
        { status: 400 }
      );
    }
    if (rawText.length > 12000) {
      return NextResponse.json(
        { error: 'Input text is too long (maximum 12,000 characters at once).' },
        { status: 400 }
      );
    }

    const categoryHint: MiscCategoryId | 'auto' =
      typeof body.categoryHint === 'string' &&
      VALID_CATEGORY_SET.has(body.categoryHint as MiscCategoryId)
        ? (body.categoryHint as MiscCategoryId)
        : 'auto';

    const requestedProvider = isValidAiProvider(body.provider) ? body.provider : null;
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

    const systemPrompt = [
      'You are an elite BCS & Bangladesh Government Job Exam editorial architect.',
      'Your task is to organize raw, unstructured pasted or written study notes into crisp, high-yield, active-recall structured revision cards.',
      'Rules:',
      '1. Split distinct concepts into separate cards (1 to 6 cards max). If the note covers a single subject cleanly, output 1 comprehensive card.',
      '2. ZERO FABRICATION: NEVER invent uncertain dates, numbers, names, or false statistics. Stick strictly to facts present in the user text plus universally settled definitions/clarifications directly implied by the text.',
      '3. Keep Bengali text in clear standard Bengali (প্রমিত বাংলা; Bengali numerals ০-৯ where appropriate) and keep English grammar/vocabulary/titles clean in English when appropriate.',
      '4. HIGH-YIELD FACT ROWS & ACTIVE RECALL: For each fact row, use a crisp `label` (e.g., "প্রতিষ্ঠাকাল", "সদরদপ্তর", "মোট সদস্য", "Synonym") and concise `value`. When `value` has a decisive exam token (e.g., a year, city, number, person, or key word), set `recallHighlight` to that EXACT substring inside `value` so blur/recall mode masks the target term cleanly.',
      '5. EXAM CONFUSION TRAP (`examTip`): Highlight common BCS look-alike confusions (e.g., সদরদপ্তর জেনেভা বনাম ভিয়েনা, কারক বনাম সমাস, সমার্থক বনাম বিপরীতার্থক) or a quick memory cue.',
      '6. Choose the best matching `categoryId` from:',
      '   - "international-orgs": International organizations, treaties, alliances, summits, geopolitics',
      '   - "bangladesh-heritage": Bangladesh history, liberation war, constitution, borders, heritage, geography',
      '   - "gk-science": General knowledge, awards, environment, daily science, technology, ICT, economics, misc facts',
      '   - "bangla-grammar-lit": Bangla grammar (ব্যাকরণ) & Bangla literature',
      '   - "english-grammar-lit": English grammar, vocabulary, idioms, and English literature',
      '7. Choose `subjectId` from: "bangla", "english", "bangladesh", "international", "geography", "science", "ict", "math", "mental", "ethics".',
      '8. Output ONLY valid JSON matching this schema (no markdown code fence):',
      '{',
      '  "topics": [',
      '    {',
      '      "categoryId": "international-orgs" | "bangladesh-heritage" | "gk-science" | "bangla-grammar-lit" | "english-grammar-lit",',
      '      "subjectId": "bangla" | "english" | "bangladesh" | "international" | "geography" | "science" | "ict" | "math" | "mental" | "ethics",',
      '      "title": "Short clear topic title",',
      '      "subtitle": "Optional concise English/context subtitle",',
      '      "summary": "1-2 sentence high-yield overview",',
      '      "facts": [{ "label": "...", "value": "...", "recallHighlight": "exact key substring inside value" }],',
      '      "extraPoints": ["High-yield nuance or exam pattern 1", "High-yield nuance 2"],',
      '      "examTip": "Common look-alike trap or quick memory cue",',
      '      "keywords": ["bangla keyword", "english keyword"]',
      '    }',
      '  ]',
      '}',
    ].join('\n');

    const userPrompt = [
      categoryHint === 'auto'
        ? 'Category Preference: Auto-detect the most suitable categoryId for each topic.'
        : `Category Preference: Prefer categoryId "${categoryHint}" unless a sub-topic clearly belongs elsewhere.`,
      'Raw study notes to organize:',
      rawText,
    ].join('\n\n');

    let rawContent = '';
    let modelUsed = '';
    let lastError: unknown = null;

    const runGemini = async () => {
      const res = await callGeminiChat({
        systemPrompt,
        userPrompt,
        preferWebSearch: false,
        jsonMode: true,
      });
      rawContent = res.content;
      modelUsed = res.modelUsed;
    };

    const runGroq = async () => {
      const groqRes = await callGroqChat({
        preferWebSearch: false,
        jsonMode: true,
        temperature: 0.15,
        maxTokens: 3200,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      });
      rawContent = groqRes.content;
      modelUsed = groqRes.modelUsed;
    };

    try {
      if (requestedProvider === 'gemini') {
        await runGemini();
      } else if (requestedProvider === 'groq') {
        await runGroq();
      } else {
        if (hasGroq) {
          try {
            await runGroq();
          } catch (err) {
            lastError = err;
          }
        }

        if (!rawContent && hasGemini) {
          try {
            await runGemini();
          } catch (err) {
            lastError = err;
          }
        }
      }
    } catch (err) {
      const formatted = formatAiRouteError(err, requestedProvider);
      return NextResponse.json({ error: formatted.message }, { status: formatted.status });
    }

    if (!rawContent) {
      const formatted = formatAiRouteError(
        lastError ?? new Error('AI organization service unavailable.'),
        requestedProvider
      );
      return NextResponse.json({ error: formatted.message }, { status: formatted.status });
    }

    const parsed = extractJsonObject<RawAiOrganizeResponse>(rawContent);
    const rawTopics = Array.isArray(parsed.topics) ? parsed.topics : [];
    if (rawTopics.length === 0) {
      return NextResponse.json(
        { error: 'AI could not extract structured topics from the provided text. Please try adding clearer details.' },
        { status: 422 }
      );
    }

    const topics: OrganizedMiscDraftTopic[] = [];
    for (const rawItem of rawTopics.slice(0, 6)) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const item = rawItem as RawAiTopic;
      const categoryId = sanitizeCategory(item.categoryId, categoryHint);
      const subjectId = sanitizeSubject(item.subjectId, categoryId);
      const title =
        truncateUtf8(
          typeof item.title === 'string' ? item.title.trim() : '',
          FIELD_LIMITS.miscTitleMaxBytes
        ) || 'নতুন বিবিধ তথ্য';
      const subtitle = truncateUtf8(
        typeof item.subtitle === 'string' ? item.subtitle.trim() : '',
        FIELD_LIMITS.miscSubtitleMaxBytes
      );
      const summary =
        truncateUtf8(
          typeof item.summary === 'string' ? item.summary.trim() : '',
          FIELD_LIMITS.miscSummaryMaxBytes
        ) || title;
      const facts = sanitizeFacts(item.facts, summary);
      const extraPoints = sanitizeStringList(
        item.extraPoints,
        FIELD_LIMITS.miscMaxExtraPoints,
        FIELD_LIMITS.miscExtraPointMaxBytes
      );
      const examTip = truncateUtf8(
        typeof item.examTip === 'string' ? item.examTip.trim() : '',
        FIELD_LIMITS.miscExamTipMaxBytes
      );
      const keywords = sanitizeStringList(
        item.keywords,
        FIELD_LIMITS.miscMaxKeywords,
        FIELD_LIMITS.miscKeywordMaxBytes
      );

      topics.push({
        categoryId,
        subjectId,
        title,
        subtitle,
        summary,
        facts,
        extraPoints,
        examTip,
        keywords,
      });
    }

    if (topics.length === 0) {
      return NextResponse.json(
        { error: 'AI returned no valid revision cards. Please try again.' },
        { status: 422 }
      );
    }

    return applyStandardApiHeaders(
      NextResponse.json({ topics, modelUsed }),
      requestId,
      rateLimit
    );
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return applyStandardApiHeaders(
        NextResponse.json({ error: error.message, requestId }, { status: 413 }),
        requestId,
        rateLimit
      );
    }
    if (error instanceof InvalidJsonBodyError) {
      return applyStandardApiHeaders(
        NextResponse.json({ error: error.message, requestId }, { status: 400 }),
        requestId,
        rateLimit
      );
    }
    console.error(`[AI Organize Misc API · ${requestId}]`, error);
    const formatted = formatAiRouteError(error, requestedProviderForError);
    return applyStandardApiHeaders(
      NextResponse.json({ error: formatted.message, requestId }, { status: formatted.status }),
      requestId,
      rateLimit
    );
  }
}
