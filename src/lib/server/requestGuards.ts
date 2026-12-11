import { NextResponse } from 'next/server';

export const PAYLOAD_LIMITS = {
  dailyRecentBytes: 16 * 1024,
  aiVerifyBytes: 64 * 1024,
  aiOrganizeBytes: 64 * 1024,
  mongoSyncDefaultBytes: 256 * 1024,
  mongoSyncBatchBytes: 2 * 1024 * 1024,
  mongoWorkspaceBytes: 4 * 1024 * 1024,
} as const;

export class PayloadTooLargeError extends Error {
  readonly maxBytes: number;

  constructor(maxBytes: number) {
    super(`PAYLOAD_TOO_LARGE: Request body exceeds ${Math.round(maxBytes / 1024)} KB limit.`);
    this.name = 'PayloadTooLargeError';
    this.maxBytes = maxBytes;
  }
}

export class InvalidJsonBodyError extends Error {
  constructor() {
    super('INVALID_PAYLOAD: Invalid JSON request body.');
    this.name = 'InvalidJsonBodyError';
  }
}

export async function readJsonBodyWithLimit<T = Record<string, unknown>>(
  req: Request,
  maxBytes: number
): Promise<T> {
  const declaredLength = Number(req.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new PayloadTooLargeError(maxBytes);
  }

  let rawText = '';
  try {
    rawText = await req.text();
  } catch {
    throw new InvalidJsonBodyError();
  }

  if (Buffer.byteLength(rawText, 'utf8') > maxBytes) {
    throw new PayloadTooLargeError(maxBytes);
  }

  if (!rawText.trim()) {
    return {} as T;
  }

  try {
    return JSON.parse(rawText) as T;
  } catch {
    throw new InvalidJsonBodyError();
  }
}

import {
  applyStandardApiHeaders,
  type RateLimitDecision,
} from '@/src/lib/server/rateLimit';

export function resolveApiErrorResponse(
  err: unknown,
  fallbackMessage: string,
  logScope: string,
  meta?: { requestId?: string; rateLimit?: RateLimitDecision }
): NextResponse {
  const wrap = (res: NextResponse) =>
    meta?.requestId ? applyStandardApiHeaders(res, meta.requestId, meta.rateLimit) : res;

  if (err instanceof PayloadTooLargeError) {
    return wrap(NextResponse.json({ error: err.message, requestId: meta?.requestId }, { status: 413 }));
  }
  if (err instanceof InvalidJsonBodyError) {
    return wrap(NextResponse.json({ error: err.message, requestId: meta?.requestId }, { status: 400 }));
  }

  const message = err instanceof Error ? err.message : '';
  if (message.startsWith('UNAUTHORIZED:')) {
    return wrap(NextResponse.json({ error: message, requestId: meta?.requestId }, { status: 401 }));
  }
  if (message.startsWith('FORBIDDEN:')) {
    return wrap(NextResponse.json({ error: message, requestId: meta?.requestId }, { status: 403 }));
  }
  if (message.startsWith('SERVICE_UNAVAILABLE:')) {
    return wrap(NextResponse.json({ error: message, requestId: meta?.requestId }, { status: 503 }));
  }
  if (message.startsWith('INVALID_PAYLOAD:')) {
    return wrap(NextResponse.json({ error: message, requestId: meta?.requestId }, { status: 400 }));
  }

  console.error(`[${logScope}${meta?.requestId ? ` · ${meta.requestId}` : ''}]`, err);
  return wrap(NextResponse.json({ error: fallbackMessage, requestId: meta?.requestId }, { status: 500 }));
}
