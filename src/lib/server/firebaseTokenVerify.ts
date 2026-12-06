import crypto from 'node:crypto';
import firebaseConfig from '@/firebase-applet-config.json';
import { emailToDocId, isAdminEmail, isValidGmailAddress, normalizeEmail } from '@/src/lib/validation';

interface CachedCerts {
  certs: Record<string, string>;
  expiresAt: number;
}

interface FirebaseTokenPayload {
  aud?: string;
  iss?: string;
  sub?: string;
  exp?: number;
  iat?: number;
  email?: string;
  email_verified?: boolean;
}

export interface VerifiedCaller {
  uid: string;
  email: string;
  isAdmin: boolean;
}

const CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const APPROVED_CACHE_TTL_MS = 25_000;
const approvedCallerCache = new Map<string, number>();

let cachedCerts: CachedCerts | null = null;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && cachedCerts.expiresAt > now) {
    return cachedCerts.certs;
  }

  const res = await fetch(CERTS_URL, {
    method: 'GET',
    signal: AbortSignal.timeout(5000),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error('Unable to fetch Firebase verification certificates.');
  }

  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  cachedCerts = {
    certs,
    expiresAt: now + Math.max(60, maxAgeSeconds) * 1000,
  };
  return certs;
}

function decodeBase64UrlJson<T>(segment: string): T {
  try {
    const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    const raw = Buffer.from(padded, 'base64').toString('utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid JSON token object.');
    }
    return parsed as T;
  } catch {
    throw new Error('UNAUTHORIZED: Malformed token.');
  }
}

async function assertApprovedUserInFirestore(
  uid: string,
  email: string,
  idToken: string
): Promise<void> {
  const cacheKey = `${uid}:${email}`;
  const now = Date.now();
  const cachedExpiry = approvedCallerCache.get(cacheKey);
  if (cachedExpiry && cachedExpiry > now) {
    return;
  }

  const docId = emailToDocId(email);
  const projectId = firebaseConfig.projectId;
  const databaseId = firebaseConfig.firestoreDatabaseId || '(default)';
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(
    databaseId
  )}/documents/approvedUsers/${encodeURIComponent(docId)}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
      signal: AbortSignal.timeout(5000),
      cache: 'no-store',
    });
  } catch {
    throw new Error('SERVICE_UNAVAILABLE: Unable to verify workspace approval right now.');
  }

  if (res.status === 404 || res.status === 403) {
    approvedCallerCache.delete(cacheKey);
    throw new Error('FORBIDDEN: Workspace access has not been approved for this Gmail account.');
  }
  if (res.status === 401) {
    approvedCallerCache.delete(cacheKey);
    throw new Error('UNAUTHORIZED: Firebase session token was rejected.');
  }
  if (!res.ok) {
    throw new Error('SERVICE_UNAVAILABLE: Unable to verify workspace approval status.');
  }

  const docJson = (await res.json().catch(() => null)) as {
    fields?: {
      status?: {
        stringValue?: string;
      };
    };
  } | null;

  if (docJson?.fields?.status?.stringValue !== 'approved') {
    approvedCallerCache.delete(cacheKey);
    throw new Error('FORBIDDEN: Workspace access is not active for this Gmail account.');
  }

  if (approvedCallerCache.size > 500) {
    for (const [k, exp] of approvedCallerCache.entries()) {
      if (exp <= now) approvedCallerCache.delete(k);
    }
  }
  approvedCallerCache.set(cacheKey, now + APPROVED_CACHE_TTL_MS);
}

export async function verifyFirebaseBearerToken(
  authHeader: string | null
): Promise<VerifiedCaller> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('UNAUTHORIZED: Missing bearer token.');
  }

  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('UNAUTHORIZED: Malformed token.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerB64);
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

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const sigBuf = Buffer.from(
    signatureB64.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(signatureB64.length / 4) * 4, '='),
    'base64'
  );
  const signatureValid = verifier.verify(certPem, sigBuf);
  if (!signatureValid) {
    throw new Error('UNAUTHORIZED: Invalid token signature.');
  }

  const payload = decodeBase64UrlJson<FirebaseTokenPayload>(payloadB64);
  const nowSeconds = Math.floor(Date.now() / 1000);
  const projectId = firebaseConfig.projectId;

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

  const email = normalizeEmail(payload.email || '');
  if (!payload.email_verified || !isValidGmailAddress(email)) {
    throw new Error('FORBIDDEN: Verified Gmail account required.');
  }

  const isAdmin = isAdminEmail(email);
  if (!isAdmin) {
    await assertApprovedUserInFirestore(payload.sub, email, token);
  }

  return {
    uid: payload.sub,
    email,
    isAdmin,
  };
}

