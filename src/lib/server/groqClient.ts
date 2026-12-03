export interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GroqSourceCitation {
  title: string;
  url: string;
}

interface GroqExecutedToolResult {
  search_results?: {
    results?: Array<{
      title?: string;
      url?: string;
    }>;
  };
}

interface GroqModelsResponse {
  data?: Array<{
    id?: string;
    active?: boolean;
  }>;
}

interface GroqChatResponse {
  model?: string;
  choices?: Array<{
    message?: {
      content?: string | null;
      executed_tools?: GroqExecutedToolResult[];
    };
  }>;
  error?: {
    message?: string;
  };
}

const GROQ_CHAT_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS_URL = 'https://api.groq.com/openai/v1/models';

const PREFERRED_MODEL_ORDER = [
  'groq/compound',
  'groq/compound-mini',
  'openai/gpt-oss-120b',
  'llama-3.3-70b-versatile',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'qwen/qwen3-32b',
  'openai/gpt-oss-20b',
  'llama-3.1-8b-instant',
  'llama3-70b-8192',
  'llama3-8b-8192',
];

const FALLBACK_MODELS = [
  'openai/gpt-oss-120b',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'llama-3.1-8b-instant',
  'qwen/qwen3-32b',
  'openai/gpt-oss-20b',
  'llama-3.3-70b-versatile',
];

const NON_CHAT_MODEL_PATTERN =
  /(whisper|tts|orpheus|playai|guard|safeguard|embed|rerank|moderation|vision-preview)/i;

let cachedModels: { keyPrefix: string; models: string[]; expiresAt: number } | null = null;

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractJsonObject<T>(rawText: string): T {
  const withoutThinking = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fencedMatch = withoutThinking.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : withoutThinking;

  try {
    return JSON.parse(candidate) as T;
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const slice = candidate.slice(firstBrace, lastBrace + 1);
      return JSON.parse(slice) as T;
    }
    throw new Error('Groq did not return valid JSON.');
  }
}

async function getCandidateModels(apiKey: string, preferWebSearch?: boolean): Promise<string[]> {
  const envModel = process.env.GROQ_MODEL?.trim();
  const keyPrefix = apiKey.slice(0, 12);
  const now = Date.now();

  let discovered: string[] = [];
  if (cachedModels && cachedModels.keyPrefix === keyPrefix && cachedModels.expiresAt > now) {
    discovered = cachedModels.models;
  } else {
    try {
      const res = await fetch(GROQ_MODELS_URL, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(6000),
        cache: 'no-store',
      });
      if (res.ok) {
        const json = (await res.json()) as GroqModelsResponse;
        const rawIds = (json.data ?? [])
          .filter((m) => m?.id && m.active !== false && !NON_CHAT_MODEL_PATTERN.test(m.id))
          .map((m) => m.id!.trim());

        const preferredSet = new Set(PREFERRED_MODEL_ORDER);
        const orderedPreferred = PREFERRED_MODEL_ORDER.filter((id) => rawIds.includes(id));
        const remaining = rawIds.filter((id) => !preferredSet.has(id));
        discovered = [...orderedPreferred, ...remaining];

        if (discovered.length > 0) {
          cachedModels = {
            keyPrefix,
            models: discovered,
            expiresAt: now + 10 * 60 * 1000,
          };
        }
      }
    } catch {
      // Fall back to static list if model listing fails
    }
  }

  const baseList = discovered.length > 0 ? discovered : FALLBACK_MODELS;
  const filtered = preferWebSearch
    ? baseList
    : baseList.filter((m) => !m.startsWith('groq/compound'));

  const finalList = filtered.length > 0 ? filtered : baseList;
  return envModel ? [envModel, ...finalList.filter((m) => m !== envModel)] : finalList;
}

export async function callGroqChat(params: {
  messages: GroqMessage[];
  preferWebSearch?: boolean;
  temperature?: number;
  maxTokens?: number;
}): Promise<{
  content: string;
  modelUsed: string;
  toolSources: GroqSourceCitation[];
}> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GROQ_MISSING_KEY');
  }

  const candidateModels = await getCandidateModels(apiKey, params.preferWebSearch);
  let lastError = 'Groq API request failed.';

  for (const model of candidateModels.slice(0, 6)) {
    try {
      const res = await fetch(GROQ_CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: params.messages,
          temperature: params.temperature ?? 0.25,
          max_completion_tokens: params.maxTokens ?? 2400,
        }),
        signal: AbortSignal.timeout(45000),
      });

      const data = (await res.json()) as GroqChatResponse;
      if (!res.ok) {
        lastError = data?.error?.message || `Groq HTTP ${res.status}`;
        if (res.status === 401) {
          throw new Error(`Groq authentication error: ${lastError}`);
        }
        // Invalidate model cache if model access changed
        if (res.status === 404 || lastError.toLowerCase().includes('does not exist')) {
          cachedModels = null;
        }
        continue;
      }

      const content = data?.choices?.[0]?.message?.content?.trim();
      if (!content) {
        lastError = 'Groq returned an empty response.';
        continue;
      }

      const toolSources: GroqSourceCitation[] = [];
      const seenUrls = new Set<string>();
      const executedTools = data?.choices?.[0]?.message?.executed_tools ?? [];
      for (const tool of executedTools) {
        const results = tool.search_results?.results ?? [];
        for (const item of results) {
          if (item.url && isSafeHttpUrl(item.url) && !seenUrls.has(item.url)) {
            seenUrls.add(item.url);
            toolSources.push({
              title: (item.title || item.url).slice(0, 140),
              url: item.url,
            });
          }
        }
      }

      return {
        content,
        modelUsed: data.model || model,
        toolSources: toolSources.slice(0, 8),
      };
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      if (lastError.startsWith('Groq authentication error')) {
        throw error;
      }
    }
  }

  throw new Error(lastError);
}
