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
  'llama-3.3-70b-versatile',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'llama-3.1-8b-instant',
  'llama3-70b-8192',
  'llama3-8b-8192',
];

const FALLBACK_MODELS = [
  'llama-3.3-70b-versatile',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'openai/gpt-oss-120b',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
  'openai/gpt-oss-20b',
  'llama-3.1-8b-instant',
];

const NON_CHAT_MODEL_PATTERN =
  /(whisper|tts|orpheus|playai|guard|safeguard|embed|rerank|moderation|vision-preview)/i;

const DEPRIORITIZED_MODEL_PATTERN = /^(qwen\/|deepseek)/i;

let cachedModels: { keyPrefix: string; models: string[]; expiresAt: number } | null = null;

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeJsonString(raw: string): string {
  // Replace unescaped newlines/tabs inside strings and strip trailing commas before } or ]
  let out = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];

    if (inString) {
      if (escaped) {
        out += ch;
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        out += ch;
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = false;
        out += ch;
        continue;
      }
      if (ch === '\n') {
        out += '\\n';
        continue;
      }
      if (ch === '\r') {
        out += '\\r';
        continue;
      }
      if (ch === '\t') {
        out += '\\t';
        continue;
      }
      out += ch;
    } else {
      if (ch === '"') {
        inString = true;
        out += ch;
        continue;
      }
      if (ch === ',') {
        let j = i + 1;
        while (j < raw.length && /\s/.test(raw[j])) {
          j++;
        }
        if (j < raw.length && (raw[j] === '}' || raw[j] === ']')) {
          continue;
        }
      }
      out += ch;
    }
  }

  return out;
}

function extractBalancedArrayObjects(text: string): unknown[] {
  const itemsKeyMatch = /"items"\s*:\s*\[/i.exec(text);
  if (!itemsKeyMatch) return [];

  const startIdx = itemsKeyMatch.index + itemsKeyMatch[0].length;
  const recovered: unknown[] = [];
  let inString = false;
  let escaped = false;
  let depth = 0;
  let objStart = -1;

  for (let i = startIdx; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === '{') {
      if (depth === 0) {
        objStart = i;
      }
      depth++;
    } else if (ch === '}') {
      if (depth > 0) {
        depth--;
        if (depth === 0 && objStart !== -1) {
          const objSlice = text.slice(objStart, i + 1);
          try {
            recovered.push(JSON.parse(sanitizeJsonString(objSlice)));
          } catch {
            // Skip malformed individual object, keep valid items
          }
          objStart = -1;
        }
      }
    } else if (ch === ']' && depth === 0) {
      break;
    }
  }

  return recovered;
}

export function extractJsonObject<T>(rawText: string): T {
  const withoutThinking = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fencedMatch = withoutThinking.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : withoutThinking;

  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  const sliced =
    firstBrace !== -1 && lastBrace > firstBrace
      ? candidate.slice(firstBrace, lastBrace + 1)
      : candidate;

  try {
    return JSON.parse(sliced) as T;
  } catch {
    try {
      return JSON.parse(sanitizeJsonString(sliced)) as T;
    } catch (parseErr) {
      const salvagedItems = extractBalancedArrayObjects(candidate);
      if (salvagedItems.length > 0) {
        const titleMatch = candidate.match(/"title"\s*:\s*"((?:[^"\\]|\\.)*)"/);
        const summaryMatch = candidate.match(/"summary"\s*:\s*"((?:[^"\\]|\\.)*)"/);
        const safeDecode = (val?: string): string | undefined => {
          if (!val) return undefined;
          try {
            return JSON.parse(`"${val}"`) as string;
          } catch {
            return val;
          }
        };
        return {
          title: safeDecode(titleMatch?.[1]),
          summary: safeDecode(summaryMatch?.[1]),
          items: salvagedItems,
        } as unknown as T;
      }
      throw parseErr instanceof Error ? parseErr : new Error('Groq did not return valid JSON.');
    }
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
        const remainingStandard = rawIds.filter(
          (id) => !preferredSet.has(id) && !DEPRIORITIZED_MODEL_PATTERN.test(id)
        );
        const remainingDeprioritized = rawIds.filter(
          (id) => !preferredSet.has(id) && DEPRIORITIZED_MODEL_PATTERN.test(id)
        );
        discovered = [...orderedPreferred, ...remainingStandard, ...remainingDeprioritized];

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

function shrinkMessagesForTokenLimit(
  messages: GroqMessage[],
  ratio: number
): GroqMessage[] {
  const clampedRatio = Math.max(0.3, Math.min(0.75, ratio));
  return messages.map((msg, idx) => {
    if (msg.role === 'system' && idx === 0) {
      return msg;
    }
    const targetLen = Math.max(400, Math.floor(msg.content.length * clampedRatio));
    if (msg.content.length <= targetLen) {
      return msg;
    }
    const lines = msg.content.split('\n');
    if (lines.length > 4) {
      let acc = '';
      for (const line of lines) {
        if (acc.length + line.length + 1 > targetLen && acc.length > 200) {
          break;
        }
        acc += (acc ? '\n' : '') + line;
      }
      if (acc.length >= 200) {
        return { ...msg, content: acc };
      }
    }
    return { ...msg, content: msg.content.slice(0, targetLen) };
  });
}

export async function callGroqChat(params: {
  messages: GroqMessage[];
  preferWebSearch?: boolean;
  jsonMode?: boolean;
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

  modelLoop: for (const model of candidateModels.slice(0, 8)) {
    const attemptModes = params.jsonMode ? [true, false] : [false];

    formatLoop: for (const useJsonFormat of attemptModes) {
      let effectiveMaxTokens = Math.max(256, Math.min(params.maxTokens ?? 2400, 4096));
      let activeMessages = params.messages;
      let retriedTokenLimit = false;
      let retriedInputTrim = false;

      while (true) {
        try {
          const payload: Record<string, unknown> = {
            model,
            messages: activeMessages,
            temperature: params.temperature ?? 0.25,
            max_completion_tokens: effectiveMaxTokens,
          };
          if (useJsonFormat) {
            payload.response_format = { type: 'json_object' };
          }

          const res = await fetch(GROQ_CHAT_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(45000),
          });

          const data = (await res.json()) as GroqChatResponse;
          if (!res.ok) {
            lastError = data?.error?.message || `Groq HTTP ${res.status}`;
            const lowerErr = lastError.toLowerCase();
            if (res.status === 401) {
              throw new Error(`Groq authentication error: ${lastError}`);
            }
            if (res.status === 404 || lowerErr.includes('does not exist')) {
              cachedModels = null;
              continue modelLoop;
            }
            const isPayloadOrTpmLimit =
              res.status === 413 ||
              lowerErr.includes('request too large') ||
              lowerErr.includes('itpm') ||
              lowerErr.includes('tokens per minute');
            if (!retriedInputTrim && isPayloadOrTpmLimit) {
              retriedInputTrim = true;
              const limitMatch = lastError.match(/limit\s+(\d+)\D+requested\s+(\d+)/i);
              const limitTokens = limitMatch ? Number.parseInt(limitMatch[1], 10) : NaN;
              const requestedTokens = limitMatch ? Number.parseInt(limitMatch[2], 10) : NaN;
              const shrinkRatio =
                Number.isFinite(limitTokens) &&
                Number.isFinite(requestedTokens) &&
                requestedTokens > limitTokens &&
                limitTokens > 0
                  ? Math.max(0.32, Math.min(0.7, (limitTokens * 0.68) / requestedTokens))
                  : 0.58;
              activeMessages = shrinkMessagesForTokenLimit(activeMessages, shrinkRatio);
              effectiveMaxTokens = Math.min(effectiveMaxTokens, 2800);
              continue;
            }
            if (
              !retriedTokenLimit &&
              res.status === 400 &&
              (lowerErr.includes('max_completion_tokens') ||
                lowerErr.includes('max_tokens') ||
                lowerErr.includes('context_window'))
            ) {
              retriedTokenLimit = true;
              const capMatch = lastError.match(/less than or equal to\s+`?(\d+)`?/i);
              const parsedCap = capMatch ? Number.parseInt(capMatch[1], 10) : NaN;
              const nextTokens =
                Number.isFinite(parsedCap) && parsedCap >= 512
                  ? Math.min(parsedCap, 4096)
                  : Math.max(1024, Math.floor(effectiveMaxTokens * 0.65));
              if (nextTokens < effectiveMaxTokens) {
                effectiveMaxTokens = nextTokens;
                continue;
              }
            }
            if (
              useJsonFormat &&
              res.status === 400 &&
              (lowerErr.includes('response_format') || lowerErr.includes('json'))
            ) {
              continue formatLoop;
            }
            continue modelLoop;
          }

          const content = data?.choices?.[0]?.message?.content?.trim();
          if (!content) {
            lastError = 'Groq returned an empty response.';
            continue modelLoop;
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
          continue modelLoop;
        }
      }
    }
  }

  throw new Error(lastError);
}
