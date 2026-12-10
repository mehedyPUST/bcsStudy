import crypto from 'node:crypto';
import { NextResponse } from 'next/server';

interface RateLimitBucket {
  timestamps: number[];
  lastSeen: number;
}

export interface RateLimitConfig {
  bucket: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtSeconds: number;
  retryAfterSeconds: number;
}

const MAX_BUCKETS = 5000;

const globalForRateLimit = globalThis as typeof globalThis & {
  __bcsRateLimitStore?: Map<string, RateLimitBucket>;
};

const store =
  globalForRateLimit.__bcsRateLimitStore ?? new Map<string, RateLimitBucket>();
globalForRateLimit.__bcsRateLimitStore = store;

function pruneExpiredBuckets(now: number, maxIdleMs: number): void {
  if (store.size < MAX_BUCKETS) return;
  for (const [key, entry] of store.entries()) {
    if (now - entry.lastSeen > maxIdleMs) {
      store.delete(key);
    }
  }
  if (store.size >= MAX_BUCKETS) {
    const excess = store.size - Math.floor(MAX_BUCKETS * 0.8);
    let removed = 0;
    for (const key of store.keys()) {
      store.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

export function consumeRateLimit(
  subjectKey: string,
  config: RateLimitConfig,
  now = Date.now()
): RateLimitDecision {
  const safeWindowMs = Math.max(1000, config.windowMs);
  const safeLimit = Math.max(1, config.limit);
  const key = `${config.bucket}:${subjectKey}`;
  const cutoff = now - safeWindowMs;

  pruneExpiredBuckets(now, safeWindowMs * 2);

  let entry = store.get(key);
  if (!entry) {
    entry = { timestamps: [], lastSeen: now };
    store.set(key, entry);
  }

  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);
  entry.lastSeen = now;

  const resetMs =
    entry.timestamps.length > 0 ? entry.timestamps[0] + safeWindowMs : now + safeWindowMs;
  const resetAtSeconds = Math.ceil(resetMs / 1000);

  if (entry.timestamps.length >= safeLimit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((resetMs - now) / 1000));
    return {
      allowed: false,
      limit: safeLimit,
      remaining: 0,
      resetAtSeconds,
      retryAfterSeconds,
    };
  }

  entry.timestamps.push(now);
  return {
    allowed: true,
    limit: safeLimit,
    remaining: Math.max(0, safeLimit - entry.timestamps.length),
    resetAtSeconds,
    retryAfterSeconds: 0,
  };
}

export function clearRateLimitBucketsForTest(): void {
  store.clear();
}

export function buildRateLimitHeaders(decision: RateLimitDecision): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': String(decision.limit),
    'X-RateLimit-Remaining': String(decision.remaining),
    'X-RateLimit-Reset': String(decision.resetAtSeconds),
  };
  if (!decision.allowed) {
    headers['Retry-After'] = String(decision.retryAfterSeconds);
  }
  return headers;
}

export function getOrCreateRequestId(req?: Request): string {
  const incoming = req?.headers.get('x-request-id')?.trim();
  if (incoming && /^[a-zA-Z0-9._:-]{6,64}$/.test(incoming)) {
    return incoming;
  }
  return `req_${crypto.randomUUID()}`;
}

export function applyStandardApiHeaders(
  res: NextResponse,
  requestId: string,
  rateLimit?: RateLimitDecision
): NextResponse {
  res.headers.set('X-Request-Id', requestId);
  res.headers.set('Cache-Control', 'no-store, max-age=0');
  if (rateLimit) {
    const rlHeaders = buildRateLimitHeaders(rateLimit);
    for (const [key, value] of Object.entries(rlHeaders)) {
      res.headers.set(key, value);
    }
  }
  return res;
}

export function createRateLimitedResponse(
  decision: RateLimitDecision,
  requestId: string,
  message = 'Too many requests. Please wait a moment and try again.'
): NextResponse {
  const res = NextResponse.json(
    {
      error: message,
      retryAfterSeconds: decision.retryAfterSeconds,
      requestId,
    },
    { status: 429 }
  );
  return applyStandardApiHeaders(res, requestId, decision);
}
