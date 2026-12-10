import { NextRequest, NextResponse } from 'next/server';
import { verifyFirebaseBearerToken } from '@/src/lib/server/firebaseTokenVerify';
import { getMongoDb, isMongoConfigured } from '@/src/lib/server/mongodb';
import { applyStandardApiHeaders, getOrCreateRequestId } from '@/src/lib/server/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const requestId = getOrCreateRequestId(req);
  const wantDetail = req.nextUrl.searchParams.get('detail') === '1';

  if (!wantDetail) {
    const res = NextResponse.json({
      ok: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
    return applyStandardApiHeaders(res, requestId);
  }

  let caller;
  try {
    caller = await verifyFirebaseBearerToken(req.headers.get('authorization'));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unauthorized';
    const status = message.startsWith('FORBIDDEN')
      ? 403
      : message.startsWith('SERVICE_UNAVAILABLE')
        ? 503
        : 401;
    return applyStandardApiHeaders(
      NextResponse.json({ error: message, requestId }, { status }),
      requestId
    );
  }

  if (!caller.isAdmin) {
    return applyStandardApiHeaders(
      NextResponse.json(
        { error: 'FORBIDDEN: Administrator privileges required for detailed diagnostics.', requestId },
        { status: 403 }
      ),
      requestId
    );
  }

  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  const groqConfigured = Boolean(process.env.GROQ_API_KEY?.trim());
  const mongoConfigured = isMongoConfigured();

  let mongoStatus: 'connected' | 'unconfigured' | 'error' = mongoConfigured ? 'error' : 'unconfigured';
  let mongoLatencyMs: number | null = null;
  if (mongoConfigured) {
    const start = Date.now();
    try {
      const db = await getMongoDb();
      await db.command({ ping: 1 });
      mongoLatencyMs = Date.now() - start;
      mongoStatus = 'connected';
    } catch {
      mongoLatencyMs = Date.now() - start;
      mongoStatus = 'error';
    }
  }

  const mem = process.memoryUsage();
  const rssMb = Math.round((mem.rss / (1024 * 1024)) * 10) / 10;
  const heapUsedMb = Math.round((mem.heapUsed / (1024 * 1024)) * 10) / 10;

  const overallHealthy =
    (geminiConfigured || groqConfigured) &&
    (!mongoConfigured || mongoStatus === 'connected');

  const res = NextResponse.json({
    ok: true,
    status: overallHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    requestId,
    runtime: {
      nodeVersion: process.version,
      uptimeSeconds: Math.round(process.uptime()),
      rssMb,
      heapUsedMb,
    },
    services: {
      firebaseAuth: { status: 'ready' },
      geminiAi: { configured: geminiConfigured, status: geminiConfigured ? 'ready' : 'unconfigured' },
      groqAi: { configured: groqConfigured, status: groqConfigured ? 'ready' : 'unconfigured' },
      mongodb: {
        configured: mongoConfigured,
        status: mongoStatus,
        latencyMs: mongoLatencyMs,
      },
    },
  });

  return applyStandardApiHeaders(res, requestId);
}
