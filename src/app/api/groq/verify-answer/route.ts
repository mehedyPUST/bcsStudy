import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import { callGroqChat, extractJsonObject, isSafeHttpUrl } from '@/src/lib/server/groqClient';
import { researchQuestionContext } from '@/src/lib/server/newsFeeds';
import { getDhakaDateKey } from '@/src/lib/validation';
import type { AnswerVerificationResult, VerificationRelatedTopic } from '@/src/types/bcs';

interface VerifyAnswerBody {
  question?: unknown;
  options?: unknown;
  currentCorrectIndex?: unknown;
  explanation?: unknown;
  bcsBatch?: unknown;
  source?: unknown;
  updatedNote?: unknown;
  subjectId?: unknown;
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
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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

  const explanation = typeof body.explanation === 'string' ? body.explanation.trim().slice(0, 1200) : '';
  const bcsBatch = typeof body.bcsBatch === 'string' ? body.bcsBatch.trim().slice(0, 80) : '';
  const source = typeof body.source === 'string' ? body.source.trim().slice(0, 160) : '';
  const updatedNote = typeof body.updatedNote === 'string' ? body.updatedNote.trim().slice(0, 800) : '';
  const subjectId = typeof body.subjectId === 'string' ? body.subjectId.trim() : '';
  const subjectLabel = SUBJECT_NAMES_BN[subjectId] || subjectId || 'BCS & Job Exam GK';
  const todayKey = getDhakaDateKey();

  try {
    const research = await researchQuestionContext(question, options[currentCorrectIndex]);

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

    const systemPrompt =
      'You are an expert Bangladesh Civil Service (BCS), PSC Non-Cadre, and Bangladesh Bank job-exam mentor and live fact-checker. ' +
      `Today's date is ${todayKey} (Asia/Dhaka). ` +
      'You have two simultaneous missions for every MCQ:\n' +
      '1) FACT-CHECK ACCURACY: Verify whether the currently marked answer is still accurate as of today (checking for outdated figures, current officeholders, UN/bloc memberships, GDP/budget/population updates, constitutional amendments, or geographic/institutional changes). If static history/grammar/science, confirm accuracy.\n' +
      '2) HIGH-YIELD SHORT STUDY NOTE FOR JOB EXAMS: Synthesize a concise, memorable, exam-ready short note explaining the core concept behind this question, plus 3-5 crisp high-yield facts and 2-3 closely related topics that frequently appear alongside this topic in BCS Preliminary, PSC, Bank, and NTRCA exams.\n' +
      'CRITICAL LANGUAGE REQUIREMENT: Write ALL explanatory fields ("summary", "latestFacts", "topicTitle", "shortNote", "keyFacts", "relatedTopics", "examTip") strictly in clear, standard, natural Bengali (প্রমিত বাংলা ভাষা). Use English technical terms/acronyms in brackets only when helpful for job exams (e.g., IMF, Article 77).\n' +
      'Respond strictly with a single valid JSON object matching this exact schema (no markdown outside JSON):\n' +
      '{\n' +
      '  "status": "up_to_date" | "outdated" | "context_dependent",\n' +
      '  "isLatest": boolean,\n' +
      '  "suggestedCorrectIndex": 0 | 1 | 2 | 3,\n' +
      '  "summary": "প্রমিত বাংলায় ১-২ বাক্যে নির্ভুলতা যাচাইয়ের সিদ্ধান্ত",\n' +
      '  "latestFacts": "প্রমিত বাংলায় ২-৩ বাক্যে বর্তমান তথ্য ও মূল প্রশ্নের উত্তরের তুলনামূলক ব্যাখ্যা",\n' +
      '  "topicTitle": "প্রশ্নের মূল টপিকের সংক্ষিপ্ত ও স্পষ্ট শিরোনাম (৩-৮ শব্দ)",\n' +
      '  "shortNote": "প্রমিত বাংলায় ৪-৬ বাক্যের সমৃদ্ধ সংক্ষিপ্ত স্টাডি নোট — মূল ধারণা, পটভূমি ও কেন এই উত্তর সঠিক তা পরিষ্কারভাবে ব্যাখ্যা করবে",\n' +
      '  "keyFacts": ["পরীক্ষায় আসার মতো ৩-৫টি সুনির্দিষ্ট তথ্য (সাল, অনুচ্ছেদ, সংখ্যা, প্রতিষ্ঠাতা বা নিয়ম)"],\n' +
      '  "relatedTopics": [\n' +
      '    {"title": "সংশ্লিষ্ট টপিক ১ (যেমন পাশের অনুচ্ছেদ / সমজাতীয় সংস্থা / লেখকের অন্য রচনা)", "detail": "চাকরির পরীক্ষার জন্য ১-২ বাক্যের গুরুত্বপূর্ণ তথ্য"},\n' +
      '    {"title": "সংশ্লিষ্ট টপিক ২", "detail": "১-২ বাক্যের হাই-ইয়েল্ড তথ্য"}\n' +
      '  ],\n' +
      '  "examTip": "১-২ বাক্যে মনে রাখার কৌশল বা পরীক্ষায় বিভ্রান্তি এড়ানোর সতর্কতা (প্রযোজ্য হলে)",\n' +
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
      'Verify accuracy as of today AND produce the structured Bengali Short Note, Key Exam Facts, and Related Job-Exam Topics JSON.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
    const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());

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

    if (hasGemini) {
      try {
        const geminiRes = await runGeminiVerification({ systemPrompt, userPrompt });
        rawContent = geminiRes.content;
        modelUsed = geminiRes.modelUsed;
        engineSources = geminiRes.toolSources;
      } catch (err) {
        lastError = err;
      }
    }

    if (!rawContent && hasGroq) {
      try {
        const groqRes = await callGroqChat({
          preferWebSearch: true,
          jsonMode: true,
          temperature: 0.2,
          maxTokens: 2400,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        });
        rawContent = groqRes.content;
        modelUsed = groqRes.modelUsed;
        engineSources = groqRes.toolSources;
      } catch (err) {
        lastError = err;
      }
    }

    if (!rawContent) {
      throw lastError instanceof Error ? lastError : new Error('Verification service unavailable.');
    }

    const parsed = extractJsonObject<RawVerdictResponse>(rawContent);
    const status: AnswerVerificationResult['status'] =
      parsed.status === 'outdated' || parsed.status === 'context_dependent'
        ? parsed.status
        : 'up_to_date';

    const suggestedCorrectIndex =
      typeof parsed.suggestedCorrectIndex === 'number' &&
      Number.isInteger(parsed.suggestedCorrectIndex) &&
      parsed.suggestedCorrectIndex >= 0 &&
      parsed.suggestedCorrectIndex <= 3
        ? parsed.suggestedCorrectIndex
        : currentCorrectIndex;

    const isLatest =
      typeof parsed.isLatest === 'boolean'
        ? parsed.isLatest
        : status === 'up_to_date' && suggestedCorrectIndex === currentCorrectIndex;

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
      typeof parsed.topicTitle === 'string' && parsed.topicTitle.trim()
        ? parsed.topicTitle.trim().slice(0, 160)
        : undefined;
    const shortNote =
      typeof parsed.shortNote === 'string' && parsed.shortNote.trim()
        ? parsed.shortNote.trim().slice(0, 1800)
        : undefined;
    const keyFacts = sanitizeKeyFacts(parsed.keyFacts);
    const relatedTopics = sanitizeRelatedTopics(parsed.relatedTopics);
    const examTip =
      typeof parsed.examTip === 'string' && parsed.examTip.trim()
        ? parsed.examTip.trim().slice(0, 450)
        : undefined;

    const result: AnswerVerificationResult = {
      status,
      isLatest,
      suggestedCorrectIndex,
      summary:
        typeof parsed.summary === 'string' && parsed.summary.trim()
          ? parsed.summary.trim().slice(0, 500)
          : isLatest
            ? 'যাচাইকৃত: চিহ্নিত উত্তরটি এখনো সঠিক রয়েছে।'
            : 'মনোযোগ: এই প্রশ্নটির তথ্য সময়-সাপেক্ষ বা হালনাগাদ হয়েছে।',
      latestFacts:
        typeof parsed.latestFacts === 'string' && parsed.latestFacts.trim()
          ? parsed.latestFacts.trim().slice(0, 1400)
          : 'অতিরিক্ত কোনো তথ্যগত পরিবর্তন পাওয়া যায়নি।',
      topicTitle,
      shortNote,
      keyFacts: keyFacts.length > 0 ? keyFacts : undefined,
      relatedTopics: relatedTopics.length > 0 ? relatedTopics : undefined,
      examTip,
      checkedAt: new Date().toISOString(),
      modelUsed,
      sources: mergedSources.slice(0, 6),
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
