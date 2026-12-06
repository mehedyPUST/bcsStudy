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

function extractBalancedOuterObject(text: string): string {
  const firstBrace = text.indexOf('{');
  if (firstBrace === -1) return text;

  let inString = false;
  let escaped = false;
  let depth = 0;

  for (let i = firstBrace; i < text.length; i++) {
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
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return text.slice(firstBrace, i + 1);
      }
    }
  }

  const lastBrace = text.lastIndexOf('}');
  return lastBrace > firstBrace ? text.slice(firstBrace, lastBrace + 1) : text.slice(firstBrace);
}

function skipWsAndComments(text: string, start: number): number {
  let i = start;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '/' && text[i + 1] === '/') {
      i += 2;
      while (i < text.length && text[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end === -1 ? text.length : end + 2;
      continue;
    }
    break;
  }
  return i;
}

function isLikelyJsonClosingQuote(
  text: string,
  quoteIdx: number,
  stringIsKey: boolean,
  containerType: '{' | '[' | undefined
): boolean {
  const afterIdx = skipWsAndComments(text, quoteIdx + 1);
  if (afterIdx >= text.length) {
    return !stringIsKey;
  }

  const after = text[afterIdx];
  if (stringIsKey) {
    return after === ':';
  }

  if (after === '}') {
    return containerType === '{';
  }
  if (after === ']') {
    return containerType === '[';
  }

  const hasNewlineBeforeNext = text.slice(quoteIdx + 1, afterIdx).includes('\n');
  if (hasNewlineBeforeNext && containerType === '[' && (after === '"' || after === '{' || after === '[')) {
    return true;
  }
  if (hasNewlineBeforeNext && containerType === '{' && after === '"') {
    let k = afterIdx + 1;
    let esc = false;
    while (k < text.length && k - afterIdx < 160) {
      const c = text[k];
      if (esc) {
        esc = false;
      } else if (c === '\\') {
        esc = true;
      } else if (c === '"') {
        const keyAfter = skipWsAndComments(text, k + 1);
        return text[keyAfter] === ':';
      } else if (c === '\n' || c === '\r') {
        return false;
      }
      k++;
    }
    return false;
  }

  if (after !== ',') {
    return false;
  }

  const afterCommaIdx = skipWsAndComments(text, afterIdx + 1);
  if (afterCommaIdx >= text.length) {
    return true;
  }
  const nextTok = text[afterCommaIdx];

  if (containerType === '{') {
    if (nextTok === '}') return true;
    if (nextTok !== '"') return false;
    // Verify the next quoted token in an object is actually a key followed by ':'
    let k = afterCommaIdx + 1;
    let esc = false;
    while (k < text.length && k - afterCommaIdx < 160) {
      const c = text[k];
      if (esc) {
        esc = false;
      } else if (c === '\\') {
        esc = true;
      } else if (c === '"') {
        const keyAfter = skipWsAndComments(text, k + 1);
        return text[keyAfter] === ':';
      } else if (c === '\n' || c === '\r') {
        return false;
      }
      k++;
    }
    return false;
  }

  if (containerType === '[') {
    if (
      nextTok === ']' ||
      nextTok === '{' ||
      nextTok === '[' ||
      nextTok === '-' ||
      (nextTok >= '0' && nextTok <= '9')
    ) {
      return true;
    }
    if (
      text.startsWith('true', afterCommaIdx) ||
      text.startsWith('false', afterCommaIdx) ||
      text.startsWith('null', afterCommaIdx)
    ) {
      return true;
    }
    if (nextTok === '"') {
      return true;
    }
    return false;
  }

  return false;
}

function repairJsonCandidate(raw: string): string {
  interface ContainerFrame {
    type: '{' | '[';
    expectingKey: boolean;
    awaitingValue: boolean;
    needComma: boolean;
  }

  const stack: ContainerFrame[] = [];
  const top = () => stack[stack.length - 1];
  let out = '';
  let inString = false;
  let stringIsKey = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];

    if (inString) {
      if (ch === '\\') {
        const next = raw[i + 1];
        if (next === undefined) {
          continue;
        }
        if ('"\\/bfnrt'.includes(next)) {
          out += '\\' + next;
          i++;
          continue;
        }
        if (next === 'u' && /^[0-9a-fA-F]{4}$/.test(raw.slice(i + 2, i + 6))) {
          out += raw.slice(i, i + 6);
          i += 5;
          continue;
        }
        if (next === "'") {
          out += "'";
          i++;
          continue;
        }
        out += '\\\\';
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
      if (ch.charCodeAt(0) < 0x20) {
        out += ' ';
        continue;
      }

      if (ch === '"') {
        if (isLikelyJsonClosingQuote(raw, i, stringIsKey, top()?.type)) {
          inString = false;
          out += '"';
          const frame = top();
          if (frame) {
            if (stringIsKey) {
              frame.expectingKey = false;
              frame.awaitingValue = false;
            } else {
              frame.awaitingValue = false;
              frame.needComma = true;
            }
          }
          stringIsKey = false;
        } else {
          out += '\\"';
        }
        continue;
      }

      out += ch;
      continue;
    }

    if (/\s/.test(ch)) {
      out += ch;
      continue;
    }

    if (ch === '/' && raw[i + 1] === '/') {
      i += 2;
      while (i < raw.length && raw[i] !== '\n') i++;
      if (i < raw.length && raw[i] === '\n') out += '\n';
      continue;
    }

    if (ch === '/' && raw[i + 1] === '*') {
      const end = raw.indexOf('*/', i + 2);
      i = end === -1 ? raw.length - 1 : end + 1;
      continue;
    }

    const frame = top();
    if (frame?.needComma) {
      if (ch === ',') {
        const afterCommaIdx = skipWsAndComments(raw, i + 1);
        const afterComma = raw[afterCommaIdx];
        frame.needComma = false;
        if (afterComma === '}' || afterComma === ']' || afterComma === undefined) {
          continue;
        }
        out += ',';
        if (frame.type === '{') {
          frame.expectingKey = true;
          frame.awaitingValue = false;
        } else {
          frame.awaitingValue = true;
        }
        continue;
      }
      if (ch !== '}' && ch !== ']' && ch !== ':') {
        out += ', ';
        frame.needComma = false;
        if (frame.type === '{') {
          frame.expectingKey = true;
          frame.awaitingValue = false;
        } else {
          frame.awaitingValue = true;
        }
      }
    } else if (ch === ',') {
      // Stray or leading comma; drop if followed by } or ] or nothing
      const afterCommaIdx = skipWsAndComments(raw, i + 1);
      const afterComma = raw[afterCommaIdx];
      if (afterComma === '}' || afterComma === ']' || afterComma === undefined) {
        continue;
      }
    }

    if (ch === '{') {
      out += '{';
      stack.push({ type: '{', expectingKey: true, awaitingValue: false, needComma: false });
      continue;
    }

    if (ch === '[') {
      out += '[';
      stack.push({ type: '[', expectingKey: false, awaitingValue: true, needComma: false });
      continue;
    }

    if (ch === '}') {
      if (top()?.type === '{') {
        stack.pop();
        out += '}';
        const parent = top();
        if (parent) {
          parent.awaitingValue = false;
          parent.needComma = true;
        }
      }
      continue;
    }

    if (ch === ']') {
      if (top()?.type === '[') {
        stack.pop();
        out += ']';
        const parent = top();
        if (parent) {
          parent.awaitingValue = false;
          parent.needComma = true;
        }
      }
      continue;
    }

    if (ch === ':') {
      out += ':';
      const cur = top();
      if (cur?.type === '{') {
        cur.expectingKey = false;
        cur.awaitingValue = true;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      stringIsKey = Boolean(top()?.type === '{' && top()?.expectingKey);
      out += '"';
      continue;
    }

    // Numbers, booleans, null
    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      const numMatch = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(raw.slice(i));
      if (numMatch) {
        out += numMatch[0];
        i += numMatch[0].length - 1;
        const cur = top();
        if (cur) {
          cur.awaitingValue = false;
          cur.needComma = true;
        }
        continue;
      }
    }

    if (raw.startsWith('true', i) && !/[a-zA-Z0-9_]/.test(raw[i + 4] ?? '')) {
      out += 'true';
      i += 3;
      const cur = top();
      if (cur) {
        cur.awaitingValue = false;
        cur.needComma = true;
      }
      continue;
    }
    if (raw.startsWith('false', i) && !/[a-zA-Z0-9_]/.test(raw[i + 5] ?? '')) {
      out += 'false';
      i += 4;
      const cur = top();
      if (cur) {
        cur.awaitingValue = false;
        cur.needComma = true;
      }
      continue;
    }
    if (raw.startsWith('null', i) && !/[a-zA-Z0-9_]/.test(raw[i + 4] ?? '')) {
      out += 'null';
      i += 3;
      const cur = top();
      if (cur) {
        cur.awaitingValue = false;
        cur.needComma = true;
      }
      continue;
    }

    out += ch;
  }

  if (inString) {
    out += '"';
    const cur = top();
    if (cur) {
      if (stringIsKey) {
        out += ': null';
      }
      cur.awaitingValue = false;
      cur.needComma = true;
    }
  }

  out = out.replace(/[,\s]+$/, '');
  if (top()?.type === '{' && top()?.awaitingValue) {
    out = out.replace(/:\s*$/, ': null');
  }

  while (stack.length > 0) {
    const popped = stack.pop()!;
    out += popped.type === '{' ? '}' : ']';
  }

  return out;
}

function extractBalancedArrayObjects(text: string, fieldName: 'items' | 'topics' = 'items'): unknown[] {
  const keyPattern = new RegExp(`"${fieldName}"\\s*:\\s*\\[`, 'i');
  const itemsKeyMatch = keyPattern.exec(text);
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
            recovered.push(JSON.parse(repairJsonCandidate(objSlice)));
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
  const withoutBom = rawText.replace(/^\uFEFF/, '');
  const withoutThinking = withoutBom.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fencedMatches = [...withoutThinking.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)];

  const candidates: string[] = [];
  if (fencedMatches.length > 0) {
    for (const m of fencedMatches) {
      const inner = m[1]?.trim();
      if (inner) candidates.push(inner);
    }
  }
  candidates.push(withoutThinking);

  let lastParseErr: unknown = null;

  for (const rawCandidate of candidates) {
    const sliced = extractBalancedOuterObject(rawCandidate);
    try {
      return JSON.parse(sliced) as T;
    } catch {
      try {
        return JSON.parse(repairJsonCandidate(sliced)) as T;
      } catch (err) {
        lastParseErr = err;
      }
    }
  }

  const repairedFull = repairJsonCandidate(extractBalancedOuterObject(withoutThinking));
  const salvagedItems = extractBalancedArrayObjects(repairedFull, 'items');
  if (salvagedItems.length > 0) {
    const titleMatch = repairedFull.match(/"title"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    const summaryMatch = repairedFull.match(/"summary"\s*:\s*"((?:[^"\\]|\\.)*)"/);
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

  const salvagedTopics = extractBalancedArrayObjects(repairedFull, 'topics');
  if (salvagedTopics.length > 0) {
    return {
      topics: salvagedTopics,
    } as unknown as T;
  }

  throw lastParseErr instanceof Error
    ? lastParseErr
    : new Error('Groq did not return valid JSON.');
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

          if (params.jsonMode) {
            try {
              const parsed = extractJsonObject<Record<string, unknown>>(content);
              if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                lastError = 'Groq returned non-object JSON.';
                continue modelLoop;
              }
            } catch (jsonErr) {
              lastError =
                jsonErr instanceof Error
                  ? `Groq returned malformed JSON (${jsonErr.message}).`
                  : 'Groq returned malformed JSON.';
              continue modelLoop;
            }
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
