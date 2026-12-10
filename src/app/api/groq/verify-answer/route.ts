import { NextRequest, NextResponse } from 'next/server';
import { isValidAiProvider } from '@/src/lib/aiProvider';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import { callGeminiChat, formatAiRouteError } from '@/src/lib/server/geminiClient';
import { callGroqChat, extractJsonObject, isSafeHttpUrl } from '@/src/lib/server/groqClient';
import { researchQuestionContext } from '@/src/lib/server/newsFeeds';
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
import { getDhakaDateKey } from '@/src/lib/validation';
import type {
  AnswerVerificationResult,
  VerificationMode,
  VerificationRelatedTopic,
} from '@/src/types/bcs';

interface PreviousResultInput {
  status?: unknown;
  suggestedCorrectIndex?: unknown;
  summary?: unknown;
  latestFacts?: unknown;
  hasVerify?: unknown;
  hasShortNote?: unknown;
  topicTitle?: unknown;
  shortNote?: unknown;
  keyFacts?: unknown;
  relatedTopics?: unknown;
  examTip?: unknown;
}

interface VerifyAnswerBody {
  question?: unknown;
  options?: unknown;
  currentCorrectIndex?: unknown;
  explanation?: unknown;
  bcsBatch?: unknown;
  source?: unknown;
  updatedNote?: unknown;
  subjectId?: unknown;
  mode?: unknown;
  followUpComment?: unknown;
  previousResult?: unknown;
  provider?: unknown;
}

interface RawVerdictResponse {
  status?: string;
  isLatest?: boolean;
  suggestedCorrectIndex?: number;
  summary?: string;
  latestFacts?: string;
  confidence?: string;
  changeCategory?: string;
  optionNotes?: Array<{ index?: unknown; note?: unknown }>;
  topicTitle?: string;
  shortNote?: string;
  keyFacts?: unknown[];
  relatedTopics?: Array<{ title?: unknown; detail?: unknown }>;
  examTip?: string;
  sources?: Array<{ title?: string; url?: string }>;
}

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

const SUBJECT_NAMES_BN: Record<string, string> = {
  bangla: 'বাংলা ভাষা ও সাহিত্য',
  english: 'English Language & Literature',
  bangladesh: 'বাংলাদেশ বিষয়াবলি ও সংবিধান',
  international: 'আন্তর্জাতিক বিষয়াবলি',
  geography: 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা',
  science: 'সাধারণ বিজ্ঞান',
  ict: 'কম্পিউটার ও তথ্যপ্রযুক্তি',
  math: 'গাণিতিক যুক্তি',
  mental: 'মানসিক দক্ষতা',
  ethics: 'নৈতিকতা, মূল্যবোধ ও সুশাসন',
};

const SUBJECT_VERIFICATION_HINTS: Record<string, string> = {
  bangla:
    'Follow official Bangla Academy Standard Spelling (প্রমিত বাংলা বানানরীতি), Sandhi/Samas/Karok/Pratyay grammar rules, and verified Bangla literary history/dates.',
  english:
    'Verify formal BCS/Standard English grammar usage (tense, conditionals, voice, subject-verb agreement, appropriate prepositions, idioms) and exact literary periods/authors.',
  bangladesh:
    'Cross-check Bangladesh Constitution articles & schedules, Liberation War sectors/dates, Bangladesh Economic Survey/Budget/Census 2022 figures, and current officeholders.',
  international:
    'Check up-to-date memberships (UN, NATO, BRICS, EU, ASEAN, BIMSTEC, OIC), headquarters, treaties, capitals, and current global leadership/indices.',
  geography:
    'Check physical geography, Bangladesh rivers/char/boundaries, climate conventions (COP), disaster management frameworks, and official geospatial facts.',
  science:
    'Verify physics laws, SI units, chemical formulas, biological classifications, vitamins/deficiencies, and settled scientific facts.',
  ict:
    'Verify networking layers/protocols, computer architecture/memory units, number system conversions (binary/hex/octal), cybersecurity concepts, and logic gates.',
  math:
    'Solve the math problem step-by-step from scratch before selecting suggestedCorrectIndex. Verify formulas, percentages, profit/loss, geometry ratios, and algebra carefully.',
  mental:
    'Verify verbal/number series, coding-decoding, direction/clock/calendar calculations, and mirror/analytical reasoning rigorously step-by-step.',
  ethics:
    'Verify good governance pillars (UN/WB/UNDP definitions), constitutional values, NIS/citizen charter, and standard moral philosophy definitions.',
};

function sanitizeKeyFacts(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const text = item.replace(/^[•\-–*\s]+/, '').trim().slice(0, 260);
    if (text.length < 4 || seen.has(text)) continue;
    seen.add(text);
    cleaned.push(text);
    if (cleaned.length >= 5) break;
  }
  return cleaned;
}

function sanitizeRelatedTopics(raw: unknown): VerificationRelatedTopic[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const cleaned: VerificationRelatedTopic[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as { title?: unknown; detail?: unknown };
    const title = typeof item.title === 'string' ? item.title.trim().slice(0, 120) : '';
    const detail = typeof item.detail === 'string' ? item.detail.trim().slice(0, 380) : '';
    if (!title || !detail || seen.has(title)) continue;
    seen.add(title);
    cleaned.push({ title, detail });
    if (cleaned.length >= 3) break;
  }
  return cleaned;
}

function sanitizeOptionNotes(raw: unknown): Array<{ index: number; note: string }> {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<number>();
  const out: Array<{ index: number; note: string }> = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as { index?: unknown; note?: unknown };
    const idx =
      typeof item.index === 'number' &&
      Number.isInteger(item.index) &&
      item.index >= 0 &&
      item.index <= 3
        ? item.index
        : -1;
    const note = typeof item.note === 'string' ? item.note.trim().slice(0, 220) : '';
    if (idx === -1 || !note || seen.has(idx)) continue;
    seen.add(idx);
    out.push({ index: idx, note });
  }
  out.sort((a, b) => a.index - b.index);
  return out;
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
    bucket: 'ai-verify-answer',
    limit: 30,
    windowMs: 60_000,
  });
  if (!rateLimit.allowed) {
    return createRateLimitedResponse(
      rateLimit,
      requestId,
      'Verification rate limit reached (30 requests/minute). Please wait a few seconds.'
    );
  }

  let body: VerifyAnswerBody;
  try {
    const parsed = await readJsonBodyWithLimit<VerifyAnswerBody>(
      req,
      PAYLOAD_LIMITS.aiVerifyBytes
    );
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    body = parsed;
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: err.message }, { status: 413 });
    }
    if (err instanceof InvalidJsonBodyError) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const question = typeof body.question === 'string' ? body.question.trim().slice(0, 1500) : '';
  const rawOptions = Array.isArray(body.options) ? body.options : [];
  const options = rawOptions
    .slice(0, 4)
    .map((opt) => (typeof opt === 'string' ? opt.trim().slice(0, 500) : ''));

  const currentCorrectIndex =
    typeof body.currentCorrectIndex === 'number' &&
    Number.isInteger(body.currentCorrectIndex) &&
    body.currentCorrectIndex >= 0 &&
    body.currentCorrectIndex <= 3
      ? body.currentCorrectIndex
      : 0;

  if (question.length < 3 || options.length !== 4 || options.some((o) => !o)) {
    return NextResponse.json(
      { error: 'Question and 4 non-empty options are required.' },
      { status: 400 }
    );
  }

  const mode: VerificationMode =
    body.mode === 'verify' || body.mode === 'short_note' ? body.mode : 'both';

  const followUpComment =
    typeof body.followUpComment === 'string'
      ? body.followUpComment.trim().slice(0, 1000)
      : '';

  const prevObj =
    body.previousResult && typeof body.previousResult === 'object'
      ? (body.previousResult as PreviousResultInput)
      : null;

  const prevHasVerify = prevObj ? prevObj.hasVerify !== false : false;
  const prevHasShortNote = prevObj
    ? Boolean(
        prevObj.hasShortNote ||
          (typeof prevObj.shortNote === 'string' && prevObj.shortNote.trim()) ||
          (Array.isArray(prevObj.keyFacts) && prevObj.keyFacts.length > 0)
      )
    : false;

  const commentAsksVerify =
    Boolean(followUpComment) &&
    /(ভুল উত্তর|সঠিক উত্তর|অপশন|যাচাই|verify|correct answer|right option|outdated)/i.test(
      followUpComment
    );

  const includeVerify = followUpComment
    ? mode === 'verify' || mode === 'both' || prevHasVerify || commentAsksVerify
    : mode === 'verify' || mode === 'both';

  const includeShortNote = followUpComment
    ? mode === 'short_note' || mode === 'both' || prevHasShortNote || !includeVerify
    : mode === 'short_note' || mode === 'both';

  const effectiveMode: VerificationMode =
    includeVerify && includeShortNote ? 'both' : includeVerify ? 'verify' : 'short_note';

  const explanation = typeof body.explanation === 'string' ? body.explanation.trim().slice(0, 1200) : '';
  const bcsBatch = typeof body.bcsBatch === 'string' ? body.bcsBatch.trim().slice(0, 80) : '';
  const source = typeof body.source === 'string' ? body.source.trim().slice(0, 160) : '';
  const updatedNote = typeof body.updatedNote === 'string' ? body.updatedNote.trim().slice(0, 800) : '';
  const subjectId = typeof body.subjectId === 'string' ? body.subjectId.trim() : '';
  const subjectLabel = SUBJECT_NAMES_BN[subjectId] || subjectId || 'BCS & Job Exam GK';
  const todayKey = getDhakaDateKey();

  try {
    const research = await researchQuestionContext(
      question,
      options[currentCorrectIndex],
      followUpComment || undefined
    );

    const wikiContext =
      research.wikiExtracts.length > 0
        ? [
            'Encyclopedia (Wikipedia) Background Extracts:',
            ...research.wikiExtracts.map(
              (w, idx) => `[W${idx + 1} - ${w.lang.toUpperCase()}] ${w.title}: ${w.extract}`
            ),
          ].join('\n')
        : '';

    const newsContext =
      research.newsSnippets.length > 0
        ? [
            'Recent Live News Hits:',
            ...research.newsSnippets.map(
              (s, idx) =>
                `[N${idx + 1}] ${s.title.slice(0, 150)}${s.pubDate ? ` (${s.pubDate.slice(0, 24)})` : ''}`
            ),
          ].join('\n')
        : '';

    const previousOutputBlock =
      prevObj && followUpComment
        ? [
            'Previous AI Output (which the user is commenting on / asking to fix or expand):',
            typeof prevObj.summary === 'string' && prevObj.summary.trim()
              ? `Previous Summary: ${prevObj.summary.trim().slice(0, 400)}`
              : '',
            typeof prevObj.latestFacts === 'string' && prevObj.latestFacts.trim()
              ? `Previous Latest Facts: ${prevObj.latestFacts.trim().slice(0, 800)}`
              : '',
            typeof prevObj.topicTitle === 'string' && prevObj.topicTitle.trim()
              ? `Previous Topic Title: ${prevObj.topicTitle.trim().slice(0, 160)}`
              : '',
            typeof prevObj.shortNote === 'string' && prevObj.shortNote.trim()
              ? `Previous Short Note: ${prevObj.shortNote.trim().slice(0, 1200)}`
              : '',
            Array.isArray(prevObj.keyFacts) && prevObj.keyFacts.length > 0
              ? `Previous Key Facts:\n${prevObj.keyFacts
                  .filter((f): f is string => typeof f === 'string')
                  .slice(0, 5)
                  .map((f) => `- ${f}`)
                  .join('\n')}`
              : '',
            Array.isArray(prevObj.relatedTopics) && prevObj.relatedTopics.length > 0
              ? `Previous Related Topics:\n${prevObj.relatedTopics
                  .filter(
                    (t): t is { title?: string; detail?: string } =>
                      Boolean(t && typeof t === 'object')
                  )
                  .slice(0, 3)
                  .map((t) => `- ${t.title ?? ''}: ${t.detail ?? ''}`)
                  .join('\n')}`
              : '',
            typeof prevObj.examTip === 'string' && prevObj.examTip.trim()
              ? `Previous Exam Tip: ${prevObj.examTip.trim().slice(0, 350)}`
              : '',
          ]
            .filter(Boolean)
            .join('\n')
        : '';

    const subjectHint = SUBJECT_VERIFICATION_HINTS[subjectId] ?? '';

    const accuracyGuardrail =
      'STRICT FACTUAL ACCURACY & ELIMINATIVE VERIFICATION PROTOCOL:\n' +
      '1. CHECK NEGATIVE / INVERTED STEMS FIRST: Watch closely for words like "নয়", "ভিন্ন", "অসত্য", "ব্যতিক্রম", "NOT", "EXCEPT", "LEAST". Do not invert true/false polarity.\n' +
      '2. CHECK BOTH STATIC CORRECTNESS & TEMPORAL FRESHNESS: Verify whether the marked key was EVER wrong (book/archive typo, wrong calculation, wrong grammar rule) OR whether facts changed over time up to ' +
      todayKey +
      '.\n' +
      '3. AUDIT ALL 4 OPTIONS (0, 1, 2, 3) BEFORE DECIDING: Compare every option carefully against search/encyclopedia context and subject rules. Never blindly trust the stored answer or stored explanation.\n' +
      '4. ZERO FABRICATION: Verify every year, date, constitutional article, treaty detail, economic figure, and officeholder. If any specific sub-number is uncertain, omit it rather than guessing.\n' +
      (subjectHint ? `5. SUBJECT DOMAIN RULE: ${subjectHint}\n` : '') +
      (followUpComment
        ? '6. FOLLOW-UP USER FEEDBACK RULE: Read the user’s comment carefully. Correct any factual error across ALL affected fields, keep previously verified facts unless contradicted, and fulfill any requested mnemonics, option breakdowns, or extra details in standard Bengali.'
        : '');

    const systemPrompt =
      effectiveMode === 'verify'
        ? 'You are an elite Bangladesh Civil Service (BCS), PSC Non-Cadre, and Bangladesh Bank MCQ Auditor & Fact-Checker. ' +
          `Today's date is ${todayKey} (Asia/Dhaka). Evaluate ALL 4 options independently for BOTH factual correctness AND up-to-date validity as of today.\n` +
          accuracyGuardrail +
          '\nCRITICAL LANGUAGE REQUIREMENT: Write "summary", "latestFacts", and "optionNotes[].note" strictly in crisp, clear standard Bengali (প্রমিত বাংলা; use Bengali numerals ০-৯ where natural, keep official English acronyms/terms in parentheses if helpful). ' +
          'Respond strictly with a single valid JSON object matching this exact schema (no markdown fence, no extra prose):\n' +
          '{"status":"up_to_date"|"outdated"|"context_dependent","isLatest":boolean,"suggestedCorrectIndex":0|1|2|3,"confidence":"high"|"medium"|"low","changeCategory":"static_verified"|"answer_corrected"|"time_updated"|"ambiguous_question","summary":"প্রমিত বাংলায় ১-২ বাক্যে স্পষ্ট সিদ্ধান্ত","latestFacts":"প্রমিত বাংলায় ২-৪ বাক্যে প্রমাণসহ বর্তমান ও সঠিক তথ্যের ব্যাখ্যা","optionNotes":[{"index":0,"note":"অপশন ক কেন সঠিক বা ভুল/পুরনো — ১ সংক্ষিপ্ত বাক্যে"},{"index":1,"note":"..."}],"sources":[{"title":"source name","url":"https://..."}]}'
        : effectiveMode === 'short_note'
          ? 'You are an elite Bangladesh Civil Service (BCS), PSC Non-Cadre, and Bank job-exam mentor. ' +
            `Today's date is ${todayKey} (Asia/Dhaka). ` +
            'Generate a 100% factually verified, exam-focused Short Study Note for this MCQ that strengthens the candidate’s mastery of both the core concept and high-yield adjacent topics (sister organizations, adjacent constitutional articles, comparative tables/authors, or classic BCS traps).\n' +
            accuracyGuardrail +
            '\nCRITICAL LANGUAGE REQUIREMENT: Write ALL fields ("topicTitle", "shortNote", "keyFacts", "relatedTopics", "examTip") strictly in clear, standard Bengali (প্রমিত বাংলা). Keep key English terms/articles in parentheses when exam-useful. ' +
            'Respond strictly with a single valid JSON object matching this exact schema:\n' +
            '{\n' +
            '  "topicTitle": "প্রশ্নের মূল টপিকের সংক্ষিপ্ত ও স্পষ্ট শিরোনাম (৩-৮ শব্দ)",\n' +
            '  "shortNote": "প্রমিত বাংলায় ৪-৬ বাক্যের নির্ভুল ও তথ্যসমৃদ্ধ স্টাডি নোট — মূল ধারণা, ঐতিহাসিক/তাত্ত্বিক পটভূমি এবং কেন এই উত্তরটি সঠিক তা স্পষ্ট করবে",\n' +
            '  "keyFacts": ["চাকরির পরীক্ষায় আসার মতো ৩-৫টি যাচাইকৃত ও সুনির্দিষ্ট তথ্য (নিশ্চিত সাল, অনুচ্ছেদ, সংখ্যা বা নিয়মসহ)"],\n' +
            '  "relatedTopics": [\n' +
            '    {"title": "সংশ্লিষ্ট টপিক ১", "detail": "চাকরির পরীক্ষার জন্য ১-২ বাক্যের নির্ভুল ও গুরুত্বপূর্ণ তথ্য"},\n' +
            '    {"title": "সংশ্লিষ্ট টপিক ২", "detail": "১-২ বাক্যের হাই-ইয়েল্ড তুলনামূলক তথ্য"}\n' +
            '  ],\n' +
            '  "examTip": "১-২ বাক্যে মনে রাখার কৌশল (Mnemonic) বা পরীক্ষায় সাধারণ বিভ্রান্তি এড়ানোর সতর্কতা",\n' +
            '  "sources": [{"title": "source name", "url": "https://..."}]\n' +
            '}'
          : 'You are an elite Bangladesh Civil Service (BCS), PSC Non-Cadre, and Bangladesh Bank MCQ Auditor, Fact-Checker & Mentor. ' +
            `Today's date is ${todayKey} (Asia/Dhaka). ` +
            'Verify ALL 4 options for both static correctness and up-to-date accuracy as of today, AND synthesize a crisp, 100% fact-checked, high-yield Bengali Short Study Note with option notes, key facts, related job-exam topics, and an exam mnemonic/trap alert.\n' +
            accuracyGuardrail +
            '\nCRITICAL LANGUAGE REQUIREMENT: Write ALL explanatory fields strictly in clear standard Bengali (প্রমিত বাংলা ভাষা). ' +
            'Respond strictly with a single valid JSON object matching this exact schema:\n' +
            '{\n' +
            '  "status": "up_to_date" | "outdated" | "context_dependent",\n' +
            '  "isLatest": boolean,\n' +
            '  "suggestedCorrectIndex": 0 | 1 | 2 | 3,\n' +
            '  "confidence": "high" | "medium" | "low",\n' +
            '  "changeCategory": "static_verified" | "answer_corrected" | "time_updated" | "ambiguous_question",\n' +
            '  "summary": "প্রমিত বাংলায় ১-২ বাক্যে নির্ভুলতা যাচাইয়ের সিদ্ধান্ত",\n' +
            '  "latestFacts": "প্রমিত বাংলায় ২-৩ বাক্যে বর্তমান ও সঠিক তথ্যের প্রমাণভিত্তিক ব্যাখ্যা",\n' +
            '  "optionNotes": [{"index": 0, "note": "সংক্ষিপ্ত অপশন বিশ্লেষণ"}],\n' +
            '  "topicTitle": "প্রশ্নের মূল টপিকের সংক্ষিপ্ত শিরোনাম (৩-৮ শব্দ)",\n' +
            '  "shortNote": "প্রমিত বাংলায় ৪-৬ বাক্যের নির্ভুল সংক্ষিপ্ত স্টাডি নোট",\n' +
            '  "keyFacts": ["পরীক্ষায় আসার মতো ৩-৫টি যাচাইকৃত তথ্য"],\n' +
            '  "relatedTopics": [{"title": "সংশ্লিষ্ট টপিক", "detail": "১-২ বাক্যের নির্ভুল তথ্য"}],\n' +
            '  "examTip": "১-২ বাক্যে পরীক্ষার টিপস বা মনে রাখার কৌশল",\n' +
            '  "sources": [{"title": "source name", "url": "https://..."}]\n' +
            '}';

    const userPrompt = [
      `Exam Subject: ${subjectLabel}`,
      `Batch/Paper Source: ${bcsBatch || 'Archive'} (${source || 'BCS'})`,
      `Question: ${question}`,
      'Options:',
      ...options.map((o, idx) => `(${OPTION_LABELS[idx]}) [index ${idx}]: ${o}`),
      `Currently Marked Answer: (${OPTION_LABELS[currentCorrectIndex]}) [index ${currentCorrectIndex}] ${options[currentCorrectIndex]}`,
      explanation ? `Stored Explanation: ${explanation}` : '',
      updatedNote ? `Existing Updated Note: ${updatedNote}` : '',
      wikiContext,
      newsContext,
      previousOutputBlock,
      followUpComment
        ? `USER COMMENT / CORRECTION / NEW REQUEST ON PREVIOUS AI OUTPUT:\n"${followUpComment}"\n\nVerify carefully, fix any error in the previous output, keep verified parts intact, fulfill the new request completely, and return ONLY valid JSON.`
        : effectiveMode === 'verify'
          ? 'Audit all 4 options carefully, verify whether the currently marked answer is objectively correct and current as of today, explain why right/wrong options hold in optionNotes, and return ONLY valid JSON.'
          : effectiveMode === 'short_note'
            ? 'Produce the strictly fact-checked Bengali Short Note, Key Exam Facts, Related Job-Exam Topics, and Exam Tip JSON for this question.'
            : 'Audit all 4 options as of today AND produce the strictly fact-checked Bengali Short Note, Option Notes, Key Exam Facts, and Related Job-Exam Topics JSON.',
    ]
      .filter(Boolean)
      .join('\n\n');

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
        { error: 'Server AI verification key (GEMINI_API_KEY or GROQ_API_KEY) is not configured yet.' },
        { status: 503 }
      );
    }

    let rawContent = '';
    let modelUsed = '';
    let engineSources: Array<{ title: string; url: string }> = [];
    let lastError: unknown = null;

    const runGemini = async (overrideJsonNoSearch = false) => {
      const geminiRes = await callGeminiChat({
        systemPrompt,
        userPrompt,
        preferWebSearch: overrideJsonNoSearch ? false : true,
        jsonMode: true,
        deepReasoning: true,
      });
      rawContent = geminiRes.content;
      modelUsed = geminiRes.modelUsed;
      engineSources = geminiRes.toolSources.slice(0, 6);
    };

    const runGroq = async () => {
      const groqRes = await callGroqChat({
        preferWebSearch: true,
        jsonMode: true,
        temperature: 0.1,
        maxTokens: includeShortNote || followUpComment ? 3000 : 1800,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      });
      rawContent = groqRes.content;
      modelUsed = groqRes.modelUsed;
      engineSources = groqRes.toolSources;
    };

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

    if (!rawContent) {
      throw lastError instanceof Error ? lastError : new Error('Verification service unavailable.');
    }

    let parsed: RawVerdictResponse;
    try {
      parsed = extractJsonObject<RawVerdictResponse>(rawContent);
    } catch (parseErr) {
      // If web-grounded model returned prose instead of valid JSON, retry in strict JSON mode cleanly
      if (hasGemini && (requestedProvider === 'gemini' || !hasGroq)) {
        await runGemini(true);
        parsed = extractJsonObject<RawVerdictResponse>(rawContent);
      } else if (hasGroq && requestedProvider === 'groq') {
        const repairRes = await callGroqChat({
          preferWebSearch: false,
          jsonMode: true,
          temperature: 0.05,
          maxTokens: 1800,
          messages: [
            {
              role: 'system',
              content:
                'Extract the verification conclusion into strictly valid JSON matching the exact schema without adding new unverified claims.',
            },
            {
              role: 'user',
              content: `${userPrompt}\n\nPrior raw response to convert into valid JSON:\n${rawContent.slice(0, 3500)}`,
            },
          ],
        });
        parsed = extractJsonObject<RawVerdictResponse>(repairRes.content);
      } else {
        throw parseErr;
      }
    }

    const suggestedCorrectIndex =
      includeVerify &&
      typeof parsed.suggestedCorrectIndex === 'number' &&
      Number.isInteger(parsed.suggestedCorrectIndex) &&
      parsed.suggestedCorrectIndex >= 0 &&
      parsed.suggestedCorrectIndex <= 3
        ? parsed.suggestedCorrectIndex
        : currentCorrectIndex;

    const indexChanged = includeVerify && suggestedCorrectIndex !== currentCorrectIndex;

    let status: AnswerVerificationResult['status'] =
      includeVerify && (parsed.status === 'outdated' || parsed.status === 'context_dependent')
        ? parsed.status
        : 'up_to_date';
    if (indexChanged && status === 'up_to_date') {
      status = 'outdated';
    }

    const isLatest = includeVerify
      ? indexChanged
        ? false
        : typeof parsed.isLatest === 'boolean'
          ? parsed.isLatest
          : status === 'up_to_date'
      : true;

    const modelSources = Array.isArray(parsed.sources)
      ? parsed.sources
          .filter((s) => s?.url && isSafeHttpUrl(s.url))
          .map((s) => ({
            title: (s.title || s.url || 'Reference').slice(0, 140),
            url: s.url!.trim(),
          }))
      : [];

    const mergedSources: Array<{ title: string; url: string }> = [...engineSources];
    const seen = new Set(mergedSources.map((s) => s.url));
    for (const s of modelSources) {
      if (!seen.has(s.url)) {
        seen.add(s.url);
        mergedSources.push(s);
      }
    }
    for (const wiki of research.wikiExtracts) {
      if (wiki.url && isSafeHttpUrl(wiki.url) && !seen.has(wiki.url)) {
        seen.add(wiki.url);
        mergedSources.push({
          title: `${wiki.title} (${wiki.lang === 'bn' ? 'বাংলা উইকিপিডিয়া' : 'Wikipedia'})`.slice(0, 140),
          url: wiki.url,
        });
      }
    }
    for (const snippet of research.newsSnippets) {
      if (snippet.link && isSafeHttpUrl(snippet.link) && !seen.has(snippet.link)) {
        seen.add(snippet.link);
        mergedSources.push({
          title: snippet.title.slice(0, 140) || snippet.source,
          url: snippet.link,
        });
      }
    }

    const topicTitle =
      includeShortNote && typeof parsed.topicTitle === 'string' && parsed.topicTitle.trim()
        ? parsed.topicTitle.trim().slice(0, 160)
        : undefined;
    const shortNote =
      includeShortNote && typeof parsed.shortNote === 'string' && parsed.shortNote.trim()
        ? parsed.shortNote.trim().slice(0, 1800)
        : undefined;
    const keyFacts = includeShortNote ? sanitizeKeyFacts(parsed.keyFacts) : [];
    const relatedTopics = includeShortNote ? sanitizeRelatedTopics(parsed.relatedTopics) : [];
    const examTip =
      includeShortNote && typeof parsed.examTip === 'string' && parsed.examTip.trim()
        ? parsed.examTip.trim().slice(0, 450)
        : undefined;

    const optionNotes = includeVerify ? sanitizeOptionNotes(parsed.optionNotes) : [];

    const confidence: AnswerVerificationResult['confidence'] = includeVerify
      ? parsed.confidence === 'high' || parsed.confidence === 'medium' || parsed.confidence === 'low'
        ? parsed.confidence
        : mergedSources.length > 0
          ? 'high'
          : 'medium'
      : undefined;

    let changeCategory: AnswerVerificationResult['changeCategory'] = includeVerify
      ? parsed.changeCategory === 'static_verified' ||
        parsed.changeCategory === 'answer_corrected' ||
        parsed.changeCategory === 'time_updated' ||
        parsed.changeCategory === 'ambiguous_question'
        ? parsed.changeCategory
        : indexChanged
          ? 'answer_corrected'
          : status === 'outdated'
            ? 'time_updated'
            : status === 'context_dependent'
              ? 'ambiguous_question'
              : 'static_verified'
      : undefined;

    if (includeVerify && indexChanged && changeCategory === 'static_verified') {
      changeCategory = 'answer_corrected';
    }

    const result: AnswerVerificationResult = {
      status,
      isLatest,
      suggestedCorrectIndex,
      confidence,
      changeCategory,
      optionNotes: optionNotes.length > 0 ? optionNotes : undefined,
      summary: includeVerify
        ? typeof parsed.summary === 'string' && parsed.summary.trim()
          ? parsed.summary.trim().slice(0, 500)
          : isLatest
            ? 'যাচাইকৃত: চিহ্নিত উত্তরটি এখনো সঠিক রয়েছে।'
            : 'মনোযোগ: এই প্রশ্নটির তথ্য সময়-সাপেক্ষ বা হালনাগাদ হয়েছে।'
        : '',
      latestFacts: includeVerify
        ? typeof parsed.latestFacts === 'string' && parsed.latestFacts.trim()
          ? parsed.latestFacts.trim().slice(0, 1400)
          : 'অতিরিক্ত কোনো তথ্যগত পরিবর্তন পাওয়া যায়নি।'
        : '',
      hasVerify: includeVerify,
      hasShortNote: includeShortNote,
      topicTitle,
      shortNote,
      keyFacts: keyFacts.length > 0 ? keyFacts : undefined,
      relatedTopics: relatedTopics.length > 0 ? relatedTopics : undefined,
      examTip,
      checkedAt: new Date().toISOString(),
      modelUsed,
      sources: mergedSources.slice(0, 6),
      userFeedback: followUpComment || undefined,
    };

    return applyStandardApiHeaders(NextResponse.json(result), requestId, rateLimit);
  } catch (error) {
    const requestedProvider = isValidAiProvider(body.provider) ? body.provider : null;
    const formatted = formatAiRouteError(error, requestedProvider);
    return applyStandardApiHeaders(
      NextResponse.json({ error: formatted.message, requestId }, { status: formatted.status }),
      requestId,
      rateLimit
    );
  }
}
