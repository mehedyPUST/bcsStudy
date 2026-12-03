module.exports=[(()=>{"use strict";return["[project]/src/app/api/groq/daily-recent/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs/promises [external] (node:fs/promises, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$firebaseTokenVerify$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/firebaseTokenVerify.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$groqClient$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/groqClient.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$newsFeeds$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/newsFeeds.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/validation.ts [app-route] (ecmascript)");
;
;
;
;
;
;
;
const ALLOWED_SUBJECTS = [
    'bangla',
    'english',
    'bangladesh',
    'international',
    'geography',
    'science',
    'ict',
    'math',
    'mental',
    'ethics'
];
const globalForDigest = globalThis;
const serverDigestCache = globalForDigest.__bcsDailyDigestCache ?? new Map();
globalForDigest.__bcsDailyDigestCache = serverDigestCache;
const serverInFlight = globalForDigest.__bcsDailyDigestInFlight ?? new Map();
globalForDigest.__bcsDailyDigestInFlight = serverInFlight;
function getCacheFilePath(dateKey) {
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isValidDateKey"])(dateKey)) return null;
    return __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join('/tmp', `bcs-daily-digest-${dateKey}.json`);
}
async function readPersistentServerCache(dateKey) {
    const mem = serverDigestCache.get(dateKey);
    if (mem) return mem;
    const filePath = getCacheFilePath(dateKey);
    if (!filePath) return null;
    try {
        const raw = await __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["default"].readFile(filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && parsed.dateKey === dateKey && Array.isArray(parsed.items) && parsed.items.length > 0) {
            serverDigestCache.set(dateKey, parsed);
            return parsed;
        }
    } catch  {
    // Cache miss or invalid file
    }
    return null;
}
async function writePersistentServerCache(entry) {
    serverDigestCache.set(entry.dateKey, entry);
    if (serverDigestCache.size > 5) {
        const oldestKey = serverDigestCache.keys().next().value;
        if (oldestKey) serverDigestCache.delete(oldestKey);
    }
    const filePath = getCacheFilePath(entry.dateKey);
    if (!filePath) return;
    try {
        await __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["default"].writeFile(filePath, JSON.stringify(entry), 'utf8');
    } catch  {
    // Non-fatal if /tmp is read-only
    }
}
async function POST(req) {
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$firebaseTokenVerify$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["verifyFirebaseBearerToken"])(req.headers.get('authorization'));
    } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unauthorized';
        const status = msg.startsWith('FORBIDDEN') ? 403 : 401;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: msg
        }, {
            status
        });
    }
    let forceRefresh = false;
    try {
        const body = await req.json();
        forceRefresh = Boolean(body?.forceRefresh);
    } catch  {
        forceRefresh = false;
    }
    const todayKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDhakaDateKey"])();
    if (!forceRefresh) {
        const cached = await readPersistentServerCache(todayKey);
        if (cached) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(cached);
        }
    }
    const flightKey = `${todayKey}:${forceRefresh ? 'manual' : 'auto'}`;
    const existingFlight = serverInFlight.get(flightKey);
    if (existingFlight) {
        try {
            const result = await existingFlight;
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(result);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Daily collection failed.';
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: message === 'GROQ_MISSING_KEY' ? 'GROQ_API_KEY is not configured on the server yet.' : message
            }, {
                status: message === 'GROQ_MISSING_KEY' ? 503 : 502
            });
        }
    }
    const collectPromise = (async ()=>{
        const headlines = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$newsFeeds$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fetchDailyBcsHeadlines"])();
        const headlineContext = headlines.length > 0 ? headlines.map((h, i)=>`${i + 1}. [${h.source}] ${h.title}${h.pubDate ? ` (${h.pubDate})` : ''}${h.link ? ` — ${h.link}` : ''}`).join('\n') : 'No RSS headlines fetched; rely directly on live web search for today.';
        const { content, modelUsed, toolSources } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$groqClient$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["callGroqChat"])({
            preferWebSearch: true,
            jsonMode: true,
            temperature: forceRefresh ? 0.5 : 0.2,
            maxTokens: 4500,
            messages: [
                {
                    role: 'system',
                    content: 'You are a senior Bangladesh Civil Service (BCS) Preliminary Current Affairs editor. ' + `Today's date is ${todayKey} (Asia/Dhaka). Use the provided recent headlines and up-to-date facts to create 8 accurate, high-yield BCS-style MCQs covering Bangladesh Affairs, International Affairs, Economy/Bangladesh Bank, Climate/Geography, and Science/ICT. ` + 'Write questions in crisp Bangla or English matching standard BCS Preliminary style, with concise 1-2 sentence explanations. ' + `Allowed subjectId values: ${ALLOWED_SUBJECTS.join(', ')}. ` + 'Output strictly valid JSON only (properly escape any double quotes inside strings as \\"), matching this exact schema:\n' + '{"title":"concise headline for today\'s digest","summary":"2-3 sentence overview of today\'s top BCS developments","items":[{"subjectId":"bangladesh","topicTag":"Economy","question":"...","options":["opt1","opt2","opt3","opt4"],"correctIndex":0,"explanation":"concise exam-focused explanation","sourceTitle":"Source name","sourceUrl":"https://..."}]}'
                },
                {
                    role: 'user',
                    content: [
                        `Collect and synthesize today's (${todayKey}) BCS Current Affairs MCQ digest.`,
                        'Recent fetched news headlines for grounding:',
                        headlineContext
                    ].join('\n\n')
                }
            ]
        });
        const parsed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$groqClient$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractJsonObject"])(content);
        const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
        const fallbackSourceUrl = toolSources[0]?.url ?? headlines.find((h)=>h.link)?.link ?? '';
        const items = rawItems.map((item)=>{
            const subjectId = ALLOWED_SUBJECTS.includes(item.subjectId) ? item.subjectId : 'bangladesh';
            const opts = Array.isArray(item.options) ? item.options.slice(0, 4).map((o)=>typeof o === 'string' ? o.trim().slice(0, 500) : '') : [];
            if (typeof item.question !== 'string' || item.question.trim().length < 5 || opts.length !== 4 || opts.some((o)=>!o)) {
                return null;
            }
            const correctIndex = typeof item.correctIndex === 'number' && Number.isInteger(item.correctIndex) && item.correctIndex >= 0 && item.correctIndex <= 3 ? item.correctIndex : 0;
            const sourceUrl = typeof item.sourceUrl === 'string' && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$groqClient$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isSafeHttpUrl"])(item.sourceUrl) ? item.sourceUrl.trim().slice(0, 550) : fallbackSourceUrl;
            return {
                subjectId,
                topicTag: typeof item.topicTag === 'string' && item.topicTag.trim() ? item.topicTag.trim().slice(0, 80) : 'Current Affairs',
                question: item.question.trim().slice(0, 1500),
                options: opts,
                correctIndex,
                explanation: typeof item.explanation === 'string' ? item.explanation.trim().slice(0, 2000) : '',
                sourceTitle: typeof item.sourceTitle === 'string' && item.sourceTitle.trim() ? item.sourceTitle.trim().slice(0, 200) : 'Daily Web Analysis',
                sourceUrl
            };
        }).filter((x)=>x !== null).slice(0, 12);
        if (items.length === 0) {
            throw new Error('AI returned no valid MCQs for today. Please try again.');
        }
        const payload = {
            dateKey: todayKey,
            title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim().slice(0, 180) : `BCS Daily Current Affairs Digest (${todayKey})`,
            summary: typeof parsed.summary === 'string' && parsed.summary.trim() ? parsed.summary.trim().slice(0, 1500) : 'Curated daily national and international current affairs MCQs for BCS preparation.',
            modelUsed,
            items
        };
        await writePersistentServerCache(payload);
        return payload;
    })();
    serverInFlight.set(flightKey, collectPromise);
    try {
        const result = await collectPromise;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(result);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Daily collection failed.';
        if (message === 'GROQ_MISSING_KEY') {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'GROQ_API_KEY is not configured on the server yet.'
            }, {
                status: 503
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: message
        }, {
            status: 502
        });
    } finally{
        if (serverInFlight.get(flightKey) === collectPromise) {
            serverInFlight.delete(flightKey);
        }
    }
}
}),"[project]/src/lib/server/firebaseTokenVerify.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "verifyFirebaseBearerToken",
    ()=>verifyFirebaseBearerToken
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/firebase-applet-config.json.[json].cjs [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/validation.ts [app-route] (ecmascript)");
;
;
;
const CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cachedCerts = null;
async function getGooglePublicCerts() {
    const now = Date.now();
    if (cachedCerts && cachedCerts.expiresAt > now) {
        return cachedCerts.certs;
    }
    const res = await fetch(CERTS_URL, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
        cache: 'no-store'
    });
    if (!res.ok) {
        throw new Error('Unable to fetch Firebase verification certificates.');
    }
    const certs = await res.json();
    const cacheControl = res.headers.get('cache-control') || '';
    const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
    const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
    cachedCerts = {
        certs,
        expiresAt: now + Math.max(60, maxAgeSeconds) * 1000
    };
    return certs;
}
function decodeBase64UrlJson(segment) {
    const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    const raw = Buffer.from(padded, 'base64').toString('utf8');
    return JSON.parse(raw);
}
async function verifyFirebaseBearerToken(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new Error('UNAUTHORIZED: Missing bearer token.');
    }
    const token = authHeader.slice(7).trim();
    const parts = token.split('.');
    if (parts.length !== 3) {
        throw new Error('UNAUTHORIZED: Malformed token.');
    }
    const [headerB64, payloadB64, signatureB64] = parts;
    const header = decodeBase64UrlJson(headerB64);
    if (header.alg !== 'RS256' || !header.kid) {
        throw new Error('UNAUTHORIZED: Unsupported token algorithm.');
    }
    const certs = await getGooglePublicCerts();
    let certPem = certs[header.kid];
    if (!certPem) {
        cachedCerts = null;
        const freshCerts = await getGooglePublicCerts();
        certPem = freshCerts[header.kid];
    }
    if (!certPem) {
        throw new Error('UNAUTHORIZED: Unknown signing key.');
    }
    const verifier = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    const sigBuf = Buffer.from(signatureB64.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(signatureB64.length / 4) * 4, '='), 'base64');
    const signatureValid = verifier.verify(certPem, sigBuf);
    if (!signatureValid) {
        throw new Error('UNAUTHORIZED: Invalid token signature.');
    }
    const payload = decodeBase64UrlJson(payloadB64);
    const nowSeconds = Math.floor(Date.now() / 1000);
    const projectId = __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].projectId;
    if (payload.aud !== projectId) {
        throw new Error('UNAUTHORIZED: Invalid token audience.');
    }
    if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
        throw new Error('UNAUTHORIZED: Invalid token issuer.');
    }
    if (!payload.sub || typeof payload.sub !== 'string' || payload.sub.length > 128) {
        throw new Error('UNAUTHORIZED: Invalid subject.');
    }
    if (typeof payload.exp !== 'number' || payload.exp <= nowSeconds) {
        throw new Error('UNAUTHORIZED: Token expired.');
    }
    if (typeof payload.iat !== 'number' || payload.iat > nowSeconds + 300) {
        throw new Error('UNAUTHORIZED: Invalid token issue time.');
    }
    const email = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["normalizeEmail"])(payload.email || '');
    if (!payload.email_verified || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isValidGmailAddress"])(email)) {
        throw new Error('FORBIDDEN: Verified Gmail account required.');
    }
    return {
        uid: payload.sub,
        email,
        isAdmin: email === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$validation$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ADMIN_EMAIL"]
    };
}
}),"[project]/src/lib/server/groqClient.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "callGroqChat",
    ()=>callGroqChat,
    "extractJsonObject",
    ()=>extractJsonObject,
    "isSafeHttpUrl",
    ()=>isSafeHttpUrl
]);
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
    'llama3-8b-8192'
];
const FALLBACK_MODELS = [
    'openai/gpt-oss-120b',
    'meta-llama/llama-4-scout-17b-16e-instruct',
    'llama-3.1-8b-instant',
    'qwen/qwen3-32b',
    'openai/gpt-oss-20b',
    'llama-3.3-70b-versatile'
];
const NON_CHAT_MODEL_PATTERN = /(whisper|tts|orpheus|playai|guard|safeguard|embed|rerank|moderation|vision-preview)/i;
let cachedModels = null;
function isSafeHttpUrl(rawUrl) {
    try {
        const parsed = new URL(rawUrl.trim());
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch  {
        return false;
    }
}
function sanitizeJsonString(raw) {
    // Replace unescaped newlines/tabs inside strings and strip trailing commas before } or ]
    let out = '';
    let inString = false;
    let escaped = false;
    for(let i = 0; i < raw.length; i++){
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
                while(j < raw.length && /\s/.test(raw[j])){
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
function extractBalancedArrayObjects(text) {
    const itemsKeyMatch = /"items"\s*:\s*\[/i.exec(text);
    if (!itemsKeyMatch) return [];
    const startIdx = itemsKeyMatch.index + itemsKeyMatch[0].length;
    const recovered = [];
    let inString = false;
    let escaped = false;
    let depth = 0;
    let objStart = -1;
    for(let i = startIdx; i < text.length; i++){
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
                    } catch  {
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
function extractJsonObject(rawText) {
    const withoutThinking = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    const fencedMatch = withoutThinking.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fencedMatch ? fencedMatch[1].trim() : withoutThinking;
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    const sliced = firstBrace !== -1 && lastBrace > firstBrace ? candidate.slice(firstBrace, lastBrace + 1) : candidate;
    try {
        return JSON.parse(sliced);
    } catch  {
        try {
            return JSON.parse(sanitizeJsonString(sliced));
        } catch (parseErr) {
            const salvagedItems = extractBalancedArrayObjects(candidate);
            if (salvagedItems.length > 0) {
                const titleMatch = candidate.match(/"title"\s*:\s*"((?:[^"\\]|\\.)*)"/);
                const summaryMatch = candidate.match(/"summary"\s*:\s*"((?:[^"\\]|\\.)*)"/);
                const safeDecode = (val)=>{
                    if (!val) return undefined;
                    try {
                        return JSON.parse(`"${val}"`);
                    } catch  {
                        return val;
                    }
                };
                return {
                    title: safeDecode(titleMatch?.[1]),
                    summary: safeDecode(summaryMatch?.[1]),
                    items: salvagedItems
                };
            }
            throw parseErr instanceof Error ? parseErr : new Error('Groq did not return valid JSON.');
        }
    }
}
async function getCandidateModels(apiKey, preferWebSearch) {
    const envModel = process.env.GROQ_MODEL?.trim();
    const keyPrefix = apiKey.slice(0, 12);
    const now = Date.now();
    let discovered = [];
    if (cachedModels && cachedModels.keyPrefix === keyPrefix && cachedModels.expiresAt > now) {
        discovered = cachedModels.models;
    } else {
        try {
            const res = await fetch(GROQ_MODELS_URL, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${apiKey}`
                },
                signal: AbortSignal.timeout(6000),
                cache: 'no-store'
            });
            if (res.ok) {
                const json = await res.json();
                const rawIds = (json.data ?? []).filter((m)=>m?.id && m.active !== false && !NON_CHAT_MODEL_PATTERN.test(m.id)).map((m)=>m.id.trim());
                const preferredSet = new Set(PREFERRED_MODEL_ORDER);
                const orderedPreferred = PREFERRED_MODEL_ORDER.filter((id)=>rawIds.includes(id));
                const remaining = rawIds.filter((id)=>!preferredSet.has(id));
                discovered = [
                    ...orderedPreferred,
                    ...remaining
                ];
                if (discovered.length > 0) {
                    cachedModels = {
                        keyPrefix,
                        models: discovered,
                        expiresAt: now + 10 * 60 * 1000
                    };
                }
            }
        } catch  {
        // Fall back to static list if model listing fails
        }
    }
    const baseList = discovered.length > 0 ? discovered : FALLBACK_MODELS;
    const filtered = preferWebSearch ? baseList : baseList.filter((m)=>!m.startsWith('groq/compound'));
    const finalList = filtered.length > 0 ? filtered : baseList;
    return envModel ? [
        envModel,
        ...finalList.filter((m)=>m !== envModel)
    ] : finalList;
}
async function callGroqChat(params) {
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) {
        throw new Error('GROQ_MISSING_KEY');
    }
    const candidateModels = await getCandidateModels(apiKey, params.preferWebSearch);
    let lastError = 'Groq API request failed.';
    for (const model of candidateModels.slice(0, 6)){
        const attemptModes = params.jsonMode ? [
            true,
            false
        ] : [
            false
        ];
        for (const useJsonFormat of attemptModes){
            try {
                const payload = {
                    model,
                    messages: params.messages,
                    temperature: params.temperature ?? 0.25,
                    max_completion_tokens: params.maxTokens ?? 2400
                };
                if (useJsonFormat) {
                    payload.response_format = {
                        type: 'json_object'
                    };
                }
                const res = await fetch(GROQ_CHAT_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${apiKey}`
                    },
                    body: JSON.stringify(payload),
                    signal: AbortSignal.timeout(45000)
                });
                const data = await res.json();
                if (!res.ok) {
                    lastError = data?.error?.message || `Groq HTTP ${res.status}`;
                    if (res.status === 401) {
                        throw new Error(`Groq authentication error: ${lastError}`);
                    }
                    if (res.status === 404 || lastError.toLowerCase().includes('does not exist')) {
                        cachedModels = null;
                        break;
                    }
                    if (useJsonFormat && res.status === 400 && (lastError.toLowerCase().includes('response_format') || lastError.toLowerCase().includes('json'))) {
                        continue;
                    }
                    break;
                }
                const content = data?.choices?.[0]?.message?.content?.trim();
                if (!content) {
                    lastError = 'Groq returned an empty response.';
                    break;
                }
                const toolSources = [];
                const seenUrls = new Set();
                const executedTools = data?.choices?.[0]?.message?.executed_tools ?? [];
                for (const tool of executedTools){
                    const results = tool.search_results?.results ?? [];
                    for (const item of results){
                        if (item.url && isSafeHttpUrl(item.url) && !seenUrls.has(item.url)) {
                            seenUrls.add(item.url);
                            toolSources.push({
                                title: (item.title || item.url).slice(0, 140),
                                url: item.url
                            });
                        }
                    }
                }
                return {
                    content,
                    modelUsed: data.model || model,
                    toolSources: toolSources.slice(0, 8)
                };
            } catch (error) {
                lastError = error instanceof Error ? error.message : String(error);
                if (lastError.startsWith('Groq authentication error')) {
                    throw error;
                }
                break;
            }
        }
    }
    throw new Error(lastError);
}
}),"[project]/src/lib/server/newsFeeds.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "fetchDailyBcsHeadlines",
    ()=>fetchDailyBcsHeadlines,
    "fetchWebSearchForQuestion",
    ()=>fetchWebSearchForQuestion
]);
const TRUSTED_RSS_FEEDS = [
    {
        source: 'Google News (Bangladesh)',
        url: 'https://news.google.com/rss/search?q=Bangladesh+government+OR+economy+OR+Bangladesh+Bank+OR+treaty&hl=en-US&gl=BD&ceid=BD:en'
    },
    {
        source: 'The Daily Star',
        url: 'https://www.thedailystar.net/frontpage/rss.xml'
    },
    {
        source: 'BBC World News',
        url: 'https://feeds.bbci.co.uk/news/world/rss.xml'
    },
    {
        source: 'Google News (World)',
        url: 'https://news.google.com/rss/headlines/section/topic/WORLD?hl=en-US&gl=US&ceid=US:en'
    }
];
function decodeXmlEntities(text) {
    return text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}
function extractTag(block, tag) {
    const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
    const match = block.match(regex);
    return match ? decodeXmlEntities(match[1]) : '';
}
async function fetchDailyBcsHeadlines() {
    const results = await Promise.allSettled(TRUSTED_RSS_FEEDS.map(async (feed)=>{
        const res = await fetch(feed.url, {
            headers: {
                'User-Agent': 'BCSPrepDesk/1.0 (+news-digest)',
                Accept: 'application/rss+xml, application/xml, text/xml'
            },
            signal: AbortSignal.timeout(4500),
            cache: 'no-store'
        });
        if (!res.ok) return [];
        const xml = await res.text();
        const itemBlocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
        return itemBlocks.slice(0, 6).map((block)=>({
                title: extractTag(block, 'title').slice(0, 220),
                source: feed.source,
                link: extractTag(block, 'link'),
                pubDate: extractTag(block, 'pubDate').slice(0, 60)
            }));
    }));
    const combined = [];
    const seenTitles = new Set();
    for (const r of results){
        if (r.status !== 'fulfilled') continue;
        for (const item of r.value){
            if (!item.title || seenTitles.has(item.title)) continue;
            if (item.link && !/^https?:\/\//i.test(item.link)) {
                item.link = '';
            }
            seenTitles.add(item.title);
            combined.push(item);
        }
    }
    return combined.slice(0, 20);
}
async function fetchWebSearchForQuestion(questionText) {
    const cleaned = questionText.replace(/[?।.,!:"'()[\]{}]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!cleaned) return [];
    try {
        const searchUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(cleaned)}&hl=en-US&gl=BD&ceid=BD:en`;
        const res = await fetch(searchUrl, {
            headers: {
                'User-Agent': 'BCSPrepDesk/1.0 (+fact-check)',
                Accept: 'application/rss+xml, application/xml, text/xml'
            },
            signal: AbortSignal.timeout(3000),
            cache: 'no-store'
        });
        if (!res.ok) return [];
        const xml = await res.text();
        const itemBlocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
        return itemBlocks.slice(0, 5).map((block)=>{
            const link = extractTag(block, 'link');
            return {
                title: extractTag(block, 'title').slice(0, 220),
                source: 'Google News Search',
                link: /^https?:\/\//i.test(link) ? link : '',
                pubDate: extractTag(block, 'pubDate').slice(0, 60)
            };
        }).filter((item)=>Boolean(item.title));
    } catch  {
        return [];
    }
}
}),"[project]/src/lib/validation.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ADMIN_EMAIL",
    ()=>ADMIN_EMAIL,
    "FIELD_LIMITS",
    ()=>FIELD_LIMITS,
    "GMAIL_REGEX",
    ()=>GMAIL_REGEX,
    "VALID_DATE_KEY_REGEX",
    ()=>VALID_DATE_KEY_REGEX,
    "VALID_ID_REGEX",
    ()=>VALID_ID_REGEX,
    "assertValidGmail",
    ()=>assertValidGmail,
    "assertValidString",
    ()=>assertValidString,
    "clampInt",
    ()=>clampInt,
    "emailToDocId",
    ()=>emailToDocId,
    "getDhakaDateKey",
    ()=>getDhakaDateKey,
    "isValidDateKey",
    ()=>isValidDateKey,
    "isValidDocumentId",
    ()=>isValidDocumentId,
    "isValidGmailAddress",
    ()=>isValidGmailAddress,
    "normalizeEmail",
    ()=>normalizeEmail,
    "truncateUtf8",
    ()=>truncateUtf8,
    "utf8ByteLength",
    ()=>utf8ByteLength
]);
/**
 * Client-side validation synchronized with firebase-blueprint.json & firestore.rules.
 * Uses UTF-8 byte lengths because Firestore rules `.size()` measures UTF-8 bytes.
 */ const textEncoder = new TextEncoder();
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
function utf8ByteLength(value) {
    return textEncoder.encode(value).length;
}
function truncateUtf8(value, maxBytes) {
    const trimmed = value.trim();
    if (utf8ByteLength(trimmed) <= maxBytes) {
        return trimmed;
    }
    let result = '';
    for (const ch of trimmed){
        const next = result + ch;
        if (utf8ByteLength(next) > maxBytes) {
            break;
        }
        result = next;
    }
    return result;
}
function isValidDocumentId(id, maxBytes = 128) {
    return id.length >= 1 && utf8ByteLength(id) <= maxBytes && VALID_ID_REGEX.test(id);
}
const ADMIN_EMAIL = 'mehedy.pust@gmail.com';
const GMAIL_REGEX = /^[a-z0-9][a-z0-9.+_-]{0,63}@gmail\.com$/;
const FIELD_LIMITS = {
    uidMaxBytes: 128,
    topicIdMaxBytes: 80,
    questionIdMaxBytes: 80,
    subjectIdMaxBytes: 40,
    displayNameMaxBytes: 200,
    targetBcsMaxBytes: 80,
    examDateMaxBytes: 20,
    dailyGoalMin: 15,
    dailyGoalMax: 960,
    questionMinBytes: 3,
    questionMaxBytes: 2000,
    optionMinBytes: 1,
    optionMaxBytes: 800,
    explanationMaxBytes: 3000,
    sourceMaxBytes: 300,
    bcsBatchMaxBytes: 80,
    updatedNoteMaxBytes: 1500,
    testTitleMinBytes: 2,
    testTitleMaxBytes: 300,
    noteTitleMinBytes: 1,
    noteTitleMaxBytes: 400,
    noteContentMinBytes: 1,
    noteContentMaxBytes: 12000,
    taskTitleMinBytes: 1,
    taskTitleMaxBytes: 500,
    sessionMinutesMin: 1,
    sessionMinutesMax: 360,
    sessionNoteMaxBytes: 600,
    emailMaxBytes: 120,
    signupNameMinBytes: 2,
    signupNameMaxBytes: 120,
    signupNoteMaxBytes: 500,
    reviewNoteMaxBytes: 400,
    digestTitleMaxBytes: 200,
    digestSummaryMaxBytes: 2000,
    digestTopicTagMaxBytes: 100,
    digestSourceUrlMaxBytes: 600
};
const VALID_DATE_KEY_REGEX = /^20[0-9]{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
function isValidDateKey(value) {
    return VALID_DATE_KEY_REGEX.test(value);
}
function getDhakaDateKey(date = new Date()) {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Dhaka',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(date);
}
function normalizeEmail(email) {
    return email.trim().toLowerCase();
}
function isValidGmailAddress(email) {
    const clean = normalizeEmail(email);
    return clean.length >= 11 && utf8ByteLength(clean) <= FIELD_LIMITS.emailMaxBytes && GMAIL_REGEX.test(clean);
}
function assertValidGmail(email) {
    const clean = normalizeEmail(email);
    if (!clean) {
        throw new Error('Gmail address is required.');
    }
    if (!clean.endsWith('@gmail.com')) {
        throw new Error('Only @gmail.com email addresses are allowed.');
    }
    if (!isValidGmailAddress(clean)) {
        throw new Error('Please enter a valid @gmail.com email address.');
    }
    return clean;
}
function emailToDocId(email) {
    return normalizeEmail(email).replace(/@/g, '__at__').replace(/\./g, '__dot__').replace(/\+/g, '__plus__');
}
function assertValidString(value, fieldLabel, minBytes, maxBytes) {
    const cleaned = value.trim();
    const bytes = utf8ByteLength(cleaned);
    if (bytes < minBytes) {
        throw new Error(`${fieldLabel} cannot be empty.`);
    }
    if (bytes > maxBytes) {
        throw new Error(`${fieldLabel} is too long (maximum ${maxBytes} bytes).`);
    }
    return cleaned;
}
function clampInt(value, min, max) {
    const rounded = Math.round(Number.isFinite(value) ? value : min);
    return Math.min(max, Math.max(min, rounded));
}
})]})(),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:crypto [external] (node:crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),"[externals]/node:fs/promises [external] (node:fs/promises, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs/promises", () => require("node:fs/promises"));

module.exports = mod;
}),"[externals]/node:path [external] (node:path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),"[project]/firebase-applet-config.json.[json].cjs [app-route] (ecmascript)",((__turbopack_context__, module, exports) => {

module.exports = {
    "projectId": "plated-sequencer-nds98",
    "appId": "1:45575656279:web:b9d64aaad8215b82d4e412",
    "apiKey": "AIzaSyCxGM8oZBXUFNfC4t4-rM1dAEFY9H_T2Uk",
    "authDomain": "plated-sequencer-nds98.firebaseapp.com",
    "firestoreDatabaseId": "ai-studio-a27be800-e218-491f-b45f-3655d880add9",
    "storageBucket": "plated-sequencer-nds98.firebasestorage.app",
    "messagingSenderId": "45575656279",
    "measurementId": "",
    "oAuthClientId": "45575656279-d9nadpmopfog65vh2uhsr7i1jn9at2se.apps.googleusercontent.com",
    "recaptchaSiteKey": ""
};
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__0xdw_rsogymch._.js.map