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

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractJsonObject<T>(rawText: string): T {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;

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

  const candidateModels = params.preferWebSearch
    ? ['groq/compound', 'groq/compound-mini', 'llama-3.3-70b-versatile']
    : ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];

  let lastError = 'Groq API request failed.';

  for (const model of candidateModels) {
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
        if (res.status === 401 || res.status === 403) {
          throw new Error(`Groq authentication error: ${lastError}`);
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
