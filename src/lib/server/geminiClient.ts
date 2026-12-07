import { GoogleGenAI, ThinkingLevel, type Schema } from '@google/genai';
import type { AiProvider } from '@/src/lib/aiProvider';
import { isSafeHttpUrl, type GroqSourceCitation } from '@/src/lib/server/groqClient';

interface ParsedGoogleApiError {
  code?: number;
  message?: string;
  status?: string;
}

function tryExtractGoogleError(rawMessage: string): ParsedGoogleApiError | null {
  const trimmed = rawMessage.trim();
  const jsonStart = trimmed.indexOf('{');
  if (jsonStart === -1) return null;

  try {
    const parsed = JSON.parse(trimmed.slice(jsonStart)) as {
      error?: ParsedGoogleApiError;
      code?: number;
      message?: string;
      status?: string;
    };
    const inner = parsed?.error ?? parsed;
    if (inner && typeof inner === 'object') {
      return {
        code: typeof inner.code === 'number' ? inner.code : undefined,
        message: typeof inner.message === 'string' ? inner.message : undefined,
        status: typeof inner.status === 'string' ? inner.status : undefined,
      };
    }
  } catch {
    // Ignore non-JSON error text
  }
  return null;
}

export function isRateLimitOrQuotaError(error: unknown): boolean {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  const parsed = tryExtractGoogleError(raw);
  if (parsed?.code === 429 || parsed?.status === 'RESOURCE_EXHAUSTED') {
    return true;
  }
  const lower = `${raw} ${parsed?.message ?? ''}`.toLowerCase();
  return (
    lower.includes('resource_exhausted') ||
    lower.includes('exceeded your current quota') ||
    lower.includes('rate limit') ||
    lower.includes('rate-limit') ||
    lower.includes('too many requests') ||
    lower.includes('itpm') ||
    lower.includes('tokens per minute') ||
    /\b429\b/.test(lower)
  );
}

export function formatAiRouteError(
  error: unknown,
  provider?: AiProvider | null
): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error ?? 'AI request failed.');

  if (raw === 'GEMINI_MISSING_KEY') {
    return {
      status: 503,
      message: 'GEMINI_API_KEY is not configured on the server yet.',
    };
  }
  if (raw === 'GROQ_MISSING_KEY') {
    return {
      status: 503,
      message: 'GROQ_API_KEY is not configured on the server yet.',
    };
  }

  const parsed = tryExtractGoogleError(raw);
  const extractedMsg = (parsed?.message || raw).replace(/\s+/g, ' ').trim();
  const isQuota = isRateLimitOrQuotaError(error);

  if (isQuota) {
    if (provider === 'gemini' || parsed?.status === 'RESOURCE_EXHAUSTED' || /gemini|aistudio\.google\.com|ai\.dev\/rate-limit/i.test(raw)) {
      return {
        status: 429,
        message:
          'Gemini API quota/rate limit exceeded (429). Please switch to Groq or check your Gemini plan/rate limits.',
      };
    }
    return {
      status: 429,
      message:
        'Groq API rate limit exceeded (429). Please switch to Gemini or try again in a moment.',
    };
  }

  if (parsed?.code === 401 || parsed?.code === 403 || /authentication|api key not valid|invalid api key/i.test(extractedMsg)) {
    return {
      status: parsed?.code === 403 ? 403 : 401,
      message:
        provider === 'gemini'
          ? 'Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets or switch to Groq.'
          : extractedMsg.slice(0, 260),
    };
  }

  return {
    status: 502,
    message: extractedMsg.slice(0, 320) || 'AI request failed.',
  };
}

function isTransientGeminiError(error: unknown): boolean {
  const raw = (error instanceof Error ? error.message : String(error ?? '')).toLowerCase();
  return (
    raw.includes('503') ||
    raw.includes('500') ||
    raw.includes('unavailable') ||
    raw.includes('deadline') ||
    raw.includes('timeout') ||
    raw.includes('fetch failed') ||
    raw.includes('empty response')
  );
}

export async function callGeminiChat(params: {
  systemPrompt: string;
  userPrompt: string;
  preferWebSearch?: boolean;
  jsonMode?: boolean;
  responseSchema?: Schema;
  deepReasoning?: boolean;
}): Promise<{
  content: string;
  modelUsed: string;
  toolSources: GroqSourceCitation[];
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

  const attempts: Array<{
    model: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';
    useSearch: boolean;
    useThinking: boolean;
  }> = [
    {
      model: 'gemini-4-hydrogen',
      useSearch: Boolean(params.preferWebSearch),
      useThinking: true,
    },
    {
      model: 'gemini-3.1-flash-lite',
      useSearch: false,
      useThinking: false,
    },
  ];

  let lastError: unknown = null;

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    const maxTriesForAttempt = i === 0 ? 2 : 1;

    for (let tryIdx = 0; tryIdx < maxTriesForAttempt; tryIdx++) {
      try {
        const config: {
          systemInstruction: string;
          tools?: Array<{ googleSearch: Record<string, never> }>;
          responseMimeType?: string;
          responseSchema?: Schema;
          thinkingConfig?: { thinkingLevel: ThinkingLevel };
        } = {
          systemInstruction: params.systemPrompt,
        };

        if (attempt.useSearch) {
          config.tools = [{ googleSearch: {} }];
        } else if (params.jsonMode) {
          config.responseMimeType = 'application/json';
          if (params.responseSchema) {
            config.responseSchema = params.responseSchema;
          }
        }

        if (attempt.useThinking) {
          config.thinkingConfig = {
            thinkingLevel: params.deepReasoning ? ThinkingLevel.HIGH : ThinkingLevel.MEDIUM,
          };
        }

        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: params.userPrompt,
          config,
        });

        const content = (response.text ?? '').trim();
        if (!content) {
          throw new Error('Gemini returned an empty response.');
        }

        const toolSources: GroqSourceCitation[] = [];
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
          modelUsed: attempt.useSearch ? `${attempt.model} + Google Search` : attempt.model,
          toolSources: toolSources.slice(0, 8),
        };
      } catch (err) {
        lastError = err;
        const canRetryTransient = tryIdx + 1 < maxTriesForAttempt && isTransientGeminiError(err);
        if (canRetryTransient) {
          await new Promise((resolve) => setTimeout(resolve, 350));
          continue;
        }
        const canFallbackModel =
          i < attempts.length - 1 && (isRateLimitOrQuotaError(err) || isTransientGeminiError(err));
        if (canFallbackModel) {
          break;
        }
        throw err;
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Gemini request failed.');
}
