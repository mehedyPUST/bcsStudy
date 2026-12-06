import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { isValidAiProvider } from '@/src/lib/aiProvider';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import { callGroqChat, extractJsonObject, isSafeHttpUrl } from '@/src/lib/server/groqClient';
import { researchQuestionContext } from '@/src/lib/server/newsFeeds';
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

async function runGeminiVerification(params: {
  systemPrompt: string;
  userPrompt: string;
  deepReasoning?: boolean;
}): Promise<{
  content: string;
  modelUsed: string;
  toolSources: Array<{ title: string; url: string }>;
}> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_MISSING_KEY');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const model = 'gemini-4-hydrogen';
  const response = await ai.models.generateContent({
    model,
    contents: params.userPrompt,
    config: {
      systemInstruction: params.systemPrompt,
      tools: [{ googleSearch: {} }],
      thinkingConfig: {
        thinkingLevel: params.deepReasoning ? ThinkingLevel.MEDIUM : ThinkingLevel.LOW,
      },
    },
  });

  const content = (response.text ?? '').trim();
  if (!content) {
    throw new Error('Gemini returned an empty verification response.');
  }

  const toolSources: Array<{ title: string; url: string }> = [];
  const seenUrls = new Set<string>();
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri?.trim();
    const title = chunk?.web?.title?.trim();
    if (uri && isSafeHttpUrl(uri) && !seenUrls.has(uri)) {
      seenUrls.add(uri);
      toolSources.push({
        title: (title || uri).slice(0, 140),
        url: uri,
      });
    }
  }

  return {
    content,
    modelUsed: `${model} + Google Search`,
    toolSources: toolSources.slice(0, 6),
  };
}

export async function POST(req: NextRequest) {
  try {
    await verifyFirebaseBearerToken(req.headers.get('authorization'));
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unauthorized';
    const status = msg.startsWith('FORBIDDEN') ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }

  let body: VerifyAnswerBody;
  try {
    body = (await req.json()) as VerifyAnswerBody;
  } catch {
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

    const accuracyGuardrail =
      'STRICT FACTUAL ACCURACY & ANTI-HALLUCINATION RULES:\n' +
      '1. Verify EVERY year, date, constitutional article number, author/founder name, treaty detail, statistic, and current officeholder using Google Search and the provided Wikipedia/News extracts BEFORE stating it.\n' +
      '2. NEVER guess, estimate, or fabricate uncertain dates, article numbers, scores, or names. If a specific sub-detail cannot be verified with high confidence, omit that uncertain detail rather than guessing.\n' +
      '3. Also check whether the stored explanation or marked option contains an error—never repeat an unverified or wrong statement blindly.\n' +
      (followUpComment
        ? '4. FOLLOW-UP USER COMMENT HANDLING: Carefully read the user’s comment on the previous AI output. If the user points out a mistake, verify the true facts via search/context, explicitly correct ALL affected fields (shortNote, keyFacts, relatedTopics, examTip, summary, latestFacts), and ensure no stale error remains. If the user asks for additional info (e.g., mnemonics, article list, comparison, updated stats, examples), add it clearly in standard Bengali while keeping existing accurate facts intact.'
        : '');

    const systemPrompt =
      effectiveMode === 'verify'
        ? 'You are a Bangladesh Civil Service (BCS), PSC Non-Cadre, and Bangladesh Bank MCQ fact-checker. ' +
          `Today's date is ${todayKey} (Asia/Dhaka). Many older BCS questions have answers that change over time (current officeholders, UN/bloc members, GDP/budget/population stats, constitutional amendments, capital/currency/geography updates, updated institutions), while historical/grammar/science facts stay constant. ` +
          'Use live search context and current factual knowledge as of today to verify whether the currently marked answer is still accurate. ' +
          accuracyGuardrail +
          '\nCRITICAL LANGUAGE REQUIREMENT: Write BOTH "summary" and "latestFacts" strictly in clear, standard, natural Bengali (প্রমিত বাংলা ভাষা). ' +
          'Respond strictly with a single valid JSON object matching this schema:\n' +
          '{"status":"up_to_date"|"outdated"|"context_dependent","isLatest":boolean,"suggestedCorrectIndex":0|1|2|3,"summary":"প্রমিত বাংলায় ১-২ বাক্যে সংক্ষিপ্ত সিদ্ধান্ত","latestFacts":"প্রমিত বাংলায় ২-৪ বাক্যে বর্তমান তথ্য ও মূল উত্তরের তুলনামূলক ব্যাখ্যা","sources":[{"title":"source name","url":"https://..."}]}'
        : effectiveMode === 'short_note'
          ? 'You are an expert Bangladesh Civil Service (BCS), PSC Non-Cadre, and Bank job-exam mentor. ' +
            `Today's date is ${todayKey} (Asia/Dhaka). ` +
            'Your mission is to generate a concise, 100% factually verified, exam-oriented Short Study Note for this MCQ that strengthens the candidate’s mastery of both the core question topic and closely related job-exam topics (such as adjacent constitutional articles, sister organizations, same author works, related grammar/science rules, or current exam comparisons). ' +
            accuracyGuardrail +
            '\nCRITICAL LANGUAGE REQUIREMENT: Write ALL fields ("topicTitle", "shortNote", "keyFacts", "relatedTopics", "examTip") strictly in clear, standard, natural Bengali (প্রমিত বাংলা ভাষা). Use English terms/acronyms in brackets only when useful for exams (e.g., IMF, Article 77). ' +
            'Respond strictly with a single valid JSON object matching this schema:\n' +
            '{\n' +
            '  "topicTitle": "প্রশ্নের মূল টপিকের সংক্ষিপ্ত ও স্পষ্ট শিরোনাম (৩-৮ শব্দ)",\n' +
            '  "shortNote": "প্রমিত বাংলায় ৪-৬ বাক্যের নির্ভুল ও সমৃদ্ধ সংক্ষিপ্ত স্টাডি নোট — মূল ধারণা, পটভূমি ও কেন এই উত্তর সঠিক তা পরিষ্কারভাবে ব্যাখ্যা করবে",\n' +
            '  "keyFacts": ["চাকরির পরীক্ষায় আসার মতো ৩-৫টি যাচাইকৃত ও সুনির্দিষ্ট তথ্য (শুধুমাত্র নিশ্চিত সাল, অনুচ্ছেদ, সংখ্যা বা নিয়ম লিখুন)"],\n' +
            '  "relatedTopics": [\n' +
            '    {"title": "সংশ্লিষ্ট টপিক ১", "detail": "চাকরির পরীক্ষার জন্য ১-২ বাক্যের নির্ভুল ও গুরুত্বপূর্ণ তথ্য"},\n' +
            '    {"title": "সংশ্লিষ্ট টপিক ২", "detail": "১-২ বাক্যের হাই-ইয়েল্ড তথ্য"}\n' +
            '  ],\n' +
            '  "examTip": "১-২ বাক্যে মনে রাখার কৌশল বা পরীক্ষায় বিভ্রান্তি এড়ানোর সতর্কতা",\n' +
            '  "sources": [{"title": "source name", "url": "https://..."}]\n' +
            '}'
          : 'You are an expert Bangladesh Civil Service (BCS), PSC Non-Cadre, and Bangladesh Bank job-exam mentor and live fact-checker. ' +
            `Today's date is ${todayKey} (Asia/Dhaka). ` +
            'Verify whether the currently marked answer is still accurate as of today AND synthesize a concise, 100% factually verified, memorable, exam-ready Bengali Short Study Note with 3-5 high-yield facts and 2-3 closely related topics for BCS/PSC/Bank exams. ' +
            accuracyGuardrail +
            '\nCRITICAL LANGUAGE REQUIREMENT: Write ALL explanatory fields strictly in clear, standard Bengali (প্রমিত বাংলা ভাষা). ' +
            'Respond strictly with a single valid JSON object matching this schema:\n' +
            '{\n' +
            '  "status": "up_to_date" | "outdated" | "context_dependent",\n' +
            '  "isLatest": boolean,\n' +
            '  "suggestedCorrectIndex": 0 | 1 | 2 | 3,\n' +
            '  "summary": "প্রমিত বাংলায় ১-২ বাক্যে নির্ভুলতা যাচাইয়ের সিদ্ধান্ত",\n' +
            '  "latestFacts": "প্রমিত বাংলায় ২-৩ বাক্যে বর্তমান তথ্য ও মূল প্রশ্নের উত্তরের তুলনামূলক ব্যাখ্যা",\n' +
            '  "topicTitle": "প্রশ্নের মূল টপিকের সংক্ষিপ্ত শিরোনাম (৩-৮ শব্দ)",\n' +
            '  "shortNote": "প্রমিত বাংলায় ৪-৬ বাক্যের নির্ভুল সংক্ষিপ্ত স্টাডি নোট",\n' +
            '  "keyFacts": ["পরীক্ষায় আসার মতো ৩-৫টি যাচাইকৃত তথ্য"],\n' +
            '  "relatedTopics": [{"title": "সংশ্লিষ্ট টপিক", "detail": "১-২ বাক্যের নির্ভুল তথ্য"}],\n' +
            '  "examTip": "১-২ বাক্যে পরীক্ষার টিপস",\n' +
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
        ? `USER COMMENT / CORRECTION / NEW REQUEST ON PREVIOUS AI OUTPUT:\n"${followUpComment}"\n\nPlease verify the user's comment carefully, fix any factual error in the previous output, fulfill any newly requested details, and return the complete updated JSON.`
        : effectiveMode === 'verify'
          ? 'Check whether the currently marked answer is still accurate today, or if another option applies now. Respond in standard Bengali JSON.'
          : effectiveMode === 'short_note'
            ? 'Produce the strictly fact-checked, accurate Bengali Short Note, Key Exam Facts, Related Job-Exam Topics, and Exam Tip JSON for this question.'
            : 'Verify accuracy as of today AND produce the strictly fact-checked Bengali Short Note, Key Exam Facts, and Related Job-Exam Topics JSON.',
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

    const runGemini = async () => {
      const geminiRes = await runGeminiVerification({
        systemPrompt,
        userPrompt,
        deepReasoning: includeShortNote || Boolean(followUpComment),
      });
      rawContent = geminiRes.content;
      modelUsed = geminiRes.modelUsed;
      engineSources = geminiRes.toolSources;
    };

    const runGroq = async () => {
      const groqRes = await callGroqChat({
        preferWebSearch: true,
        jsonMode: true,
        temperature: 0.1,
        maxTokens: includeShortNote || followUpComment ? 2800 : 1400,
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
      if (hasGemini) {
        try {
          await runGemini();
        } catch (err) {
          lastError = err;
        }
      }

      if (!rawContent && hasGroq) {
        try {
          await runGroq();
        } catch (err) {
          lastError = err;
        }
      }
    }

    if (!rawContent) {
      throw lastError instanceof Error ? lastError : new Error('Verification service unavailable.');
    }

    const parsed = extractJsonObject<RawVerdictResponse>(rawContent);
    const status: AnswerVerificationResult['status'] =
      includeVerify && (parsed.status === 'outdated' || parsed.status === 'context_dependent')
        ? parsed.status
        : 'up_to_date';

    const suggestedCorrectIndex =
      includeVerify &&
      typeof parsed.suggestedCorrectIndex === 'number' &&
      Number.isInteger(parsed.suggestedCorrectIndex) &&
      parsed.suggestedCorrectIndex >= 0 &&
      parsed.suggestedCorrectIndex <= 3
        ? parsed.suggestedCorrectIndex
        : currentCorrectIndex;

    const isLatest = includeVerify
      ? typeof parsed.isLatest === 'boolean'
        ? parsed.isLatest
        : status === 'up_to_date' && suggestedCorrectIndex === currentCorrectIndex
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

    const result: AnswerVerificationResult = {
      status,
      isLatest,
      suggestedCorrectIndex,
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

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Verification failed.';
    if (message === 'GROQ_MISSING_KEY' || message === 'GEMINI_MISSING_KEY') {
      return NextResponse.json(
        { error: 'AI verification API key is not configured on the server yet.' },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
