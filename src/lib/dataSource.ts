const EXTERNAL_BASE_URL = (process.env.NEXT_PUBLIC_DATA_BASE_URL ?? '')
  .trim()
  .replace(/\/+$/, '');

const EXTERNAL_FORMAT = (process.env.NEXT_PUBLIC_DATA_FORMAT ?? '')
  .trim()
  .toLowerCase();

function normalizePath(logicalPath: string): string {
  const trimmed = logicalPath.trim();
  if (!trimmed) return '/';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

function splitQueryAndHash(pathOrUrl: string): { base: string; suffix: string } {
  const match = pathOrUrl.match(/^([^?#]+)([?#].*)?$/);
  return {
    base: match ? match[1] : pathOrUrl,
    suffix: match?.[2] ?? '',
  };
}

function toGzipPath(pathOrUrl: string): string {
  const { base, suffix } = splitQueryAndHash(pathOrUrl);
  if (base.endsWith('.gz')) return pathOrUrl;
  return `${base}.gz${suffix}`;
}

function joinExternalUrl(baseUrl: string, assetPath: string): string {
  const cleanAsset = assetPath.replace(/^\/+/, '');
  if (baseUrl.includes('firebasestorage.googleapis.com') && baseUrl.endsWith('/o')) {
    const { base, suffix } = splitQueryAndHash(cleanAsset);
    const extra = suffix ? `&${suffix.replace(/^[?#]/, '')}` : '';
    return `${baseUrl}/${encodeURIComponent(base)}?alt=media${extra}`;
  }
  return `${baseUrl}/${cleanAsset}`;
}

export function resolveDataCandidateUrls(logicalPath: string): string[] {
  const normalized = normalizePath(logicalPath);
  if (/^https?:\/\//i.test(normalized)) {
    return [normalized];
  }

  const { base } = splitQueryAndHash(normalized);
  const gzPath = toGzipPath(normalized);
  const candidates: string[] = [];

  if (EXTERNAL_BASE_URL) {
    if (EXTERNAL_FORMAT === 'json') {
      candidates.push(joinExternalUrl(EXTERNAL_BASE_URL, normalized));
      candidates.push(joinExternalUrl(EXTERNAL_BASE_URL, gzPath));
    } else {
      candidates.push(joinExternalUrl(EXTERNAL_BASE_URL, gzPath));
      candidates.push(joinExternalUrl(EXTERNAL_BASE_URL, normalized));
    }
  }

  if (base.endsWith('.json')) {
    candidates.push(gzPath);
    candidates.push(normalized);
  } else {
    candidates.push(normalized);
  }

  return Array.from(new Set(candidates));
}

async function parsePossiblyGzippedJson<T>(res: Response): Promise<T> {
  const buf = await res.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const isGzip = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;

  if (isGzip) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('This browser cannot decompress gzipped study datasets.');
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const text = await new Response(stream).text();
    return JSON.parse(text) as T;
  }

  const text = new TextDecoder('utf-8').decode(bytes);
  return JSON.parse(text) as T;
}

export async function fetchJsonData<T = unknown>(
  logicalPath: string,
  init?: RequestInit
): Promise<T> {
  const candidates = resolveDataCandidateUrls(logicalPath);
  let lastStatus: number | null = null;
  let lastError: unknown = null;

  for (const url of candidates) {
    try {
      const res = await fetch(url, init);
      if (!res.ok) {
        lastStatus = res.status;
        if (init?.signal?.aborted) {
          throw new DOMException('Aborted', 'AbortError');
        }
        continue;
      }
      return await parsePossiblyGzippedJson<T>(res);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      if (init?.signal?.aborted) {
        throw err;
      }
      lastError = err;
    }
  }

  if (lastStatus !== null) {
    throw new Error(`HTTP ${lastStatus}`);
  }
  throw lastError instanceof Error
    ? lastError
    : new Error(`Failed to fetch dataset: ${logicalPath}`);
}
