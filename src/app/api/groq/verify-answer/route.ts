import { NextRequest, NextResponse } from 'next/server';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import { callGroqChat, extractJsonObject, isSafeHttpUrl } from '@/src/lib/server/groqClient';
import { fetchWebSearchForQuestion } from '@/src/lib/server/newsFeeds';
import { getDhakaDateKey } from '@/src/lib/validation';
import type { AnswerVerificationResult } from '@/src/types/bcs';

interface VerifyAnswerBody {
  question?: unknown;
  options?: unknown;
  currentCorrectIndex?: unknown;
  explanation?: unknown;
  bcsBatch?: unknown;
  source?: unknown;
  updatedNote?: unknown;
}

interface RawGroqVerdict {
  status?: string;
  isLatest?: boolean;
  suggestedCorrectIndex?: number;
  summary?: string;
  latestFacts?: string;
  sources?: Array<{ title?: string; url?: string }>;
}

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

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
  const todayKey = getDhakaDateKey();

  try {
    const webSnippets = await fetchWebSearchForQuestion(question);
    const webContext =
      webSnippets.length > 0
        ? [
            'Recent live news search hits for this topic:',
            ...webSnippets.map(
              (s, idx) =>
                `[${idx + 1}] ${s.title.slice(0, 150)}${s.pubDate ? ` (${s.pubDate.slice(0, 24)})` : ''}`
            ),
          ].join('\n')
        : '';

    const { content, modelUsed, toolSources } = await callGroqChat({
      preferWebSearch: true,
      jsonMode: true,
      temperature: 0.15,
      maxTokens: 1600,
      messages: [
        {
          role: 'system',
          content:
            'You are a Bangladesh Civil Service (BCS) Preliminary fact-checker. ' +
            `Today's date is ${todayKey} (Asia/Dhaka). Many older BCS questions (10th-46th BCS) have answers that change over time (e.g., current officeholders, UN members, GDP/population/budget stats, constitutional amendments, capital/currency/geography updates, updated institutions), while historical/grammar/science facts stay constant. ` +
            'Use any provided live news context and current factual knowledge as of today to verify whether the answer is still accurate. ' +
            'CRITICAL LANGUAGE REQUIREMENT: Write BOTH "summary" and "latestFacts" strictly in clear, standard, natural Bengali (প্রমিত বাংলা ভাষা). Even if the question, options, or web search results are in English, write your verdict and factual explanation completely in fluent Bengali. ' +
            'Respond strictly with a single valid JSON object matching this schema:\n' +
            '{"status":"up_to_date"|"outdated"|"context_dependent","isLatest":boolean,"suggestedCorrectIndex":0|1|2|3,"summary":"প্রমিত বাংলায় ১-২ বাক্যে সংক্ষিপ্ত সিদ্ধান্ত","latestFacts":"প্রমিত বাংলায় ২-৪ বাক্যে বর্তমান তথ্য ও মূল বিসিএস উত্তরের তুলনামূলক ব্যাখ্যা","sources":[{"title":"source name","url":"https://..."}]}',
        },
        {
          role: 'user',
          content: [
            `BCS Batch/Source: ${bcsBatch || 'Archive'} (${source || 'BCS'})`,
            `Question: ${question}`,
            `Options:`,
            ...options.map((o, idx) => `(${OPTION_LABELS[idx]}) [index ${idx}]: ${o}`),
            `Currently Marked Answer: (${OPTION_LABELS[currentCorrectIndex]}) [index ${currentCorrectIndex}] ${options[currentCorrectIndex]}`,
            explanation ? `Stored Explanation: ${explanation}` : '',
            updatedNote ? `Existing Updated Note: ${updatedNote}` : '',
            webContext,
            'Check whether the currently marked answer is still the latest accurate answer today, or if another option (or updated fact) applies now. Write "summary" and "latestFacts" strictly in standard Bengali (বাংলা).',
          ]
            .filter(Boolean)
            .join('\n'),
        },
      ],
    });

    const parsed = extractJsonObject<RawGroqVerdict>(content);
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

    const mergedSources = [...toolSources];
    const seen = new Set(mergedSources.map((s) => s.url));
    for (const s of modelSources) {
      if (!seen.has(s.url)) {
        seen.add(s.url);
        mergedSources.push(s);
      }
    }
    for (const snippet of webSnippets) {
      if (snippet.link && isSafeHttpUrl(snippet.link) && !seen.has(snippet.link)) {
        seen.add(snippet.link);
        mergedSources.push({
          title: snippet.title.slice(0, 140) || snippet.source,
          url: snippet.link,
        });
      }
    }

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
      checkedAt: new Date().toISOString(),
      modelUsed,
      sources: mergedSources.slice(0, 5),
    };

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Verification failed.';
    if (message === 'GROQ_MISSING_KEY') {
      return NextResponse.json(
        { error: 'GROQ_API_KEY is not configured on the server yet.' },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
