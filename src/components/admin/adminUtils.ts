import { escapeCsvCell } from '@/src/lib/workspaceBackup';
import { isValidGmailAddress, normalizeEmail } from '@/src/lib/validation';
import type {
  AdminAuditAction,
  AdminAuditLogRecord,
  ApprovedUserRecord,
  SignupRequestRecord,
} from '@/src/types/bcs';

export const BCS_BATCH_OPTIONS = [
  '47th BCS',
  '48th BCS',
  '49th BCS',
  '50th BCS',
  '51st BCS',
] as const;

export interface DetailedHealthPayload {
  ok: boolean;
  status: 'healthy' | 'degraded' | string;
  timestamp: string;
  requestId?: string;
  runtime?: {
    nodeVersion: string;
    uptimeSeconds: number;
    rssMb: number;
    heapUsedMb: number;
  };
  services?: {
    firebaseAuth?: { status: string };
    geminiAi?: { configured: boolean; status: string };
    groqAi?: { configured: boolean; status: string };
    mongodb?: {
      configured: boolean;
      status: 'connected' | 'unconfigured' | 'error' | string;
      latencyMs: number | null;
    };
  };
}

export type TimestampLike = { toDate?: () => Date; toMillis?: () => number; seconds?: number } | null | undefined;

export function timestampToMs(ts: TimestampLike): number {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.toDate === 'function') return ts.toDate().getTime();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  return 0;
}

export function formatTimestamp(ts: TimestampLike): string {
  const ms = timestampToMs(ts);
  if (!ms) return 'Just now';
  return new Date(ms).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(ts: TimestampLike): string {
  const ms = timestampToMs(ts);
  if (!ms) return 'Just now';
  return new Date(ms).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeTime(ts: TimestampLike): string {
  const ms = timestampToMs(ts);
  if (!ms) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatShortDate(ts);
}

export function formatUptime(uptimeSeconds = 0): string {
  const safe = Math.max(0, Math.floor(uptimeSeconds));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m ${safe % 60}s`;
}

export function getInitials(name: string, email: string): string {
  const cleanName = name.trim();
  if (cleanName) {
    const parts = cleanName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  }
  const local = email.split('@')[0] || 'U';
  return local.slice(0, 2).toUpperCase();
}

export function formatAuditActionLabel(action: AdminAuditAction): string {
  switch (action) {
    case 'approve_user':
      return 'Approved';
    case 'pre_approve_user':
      return 'Pre-Approved / Updated';
    case 'decline_user':
      return 'Declined';
    case 'revoke_user':
      return 'Revoked';
    case 'delete_request':
      return 'Deleted Request';
    default:
      return action;
  }
}

export function getAuditActionTone(action: AdminAuditAction): string {
  switch (action) {
    case 'approve_user':
    case 'pre_approve_user':
      return 'text-[var(--accent-ink)]';
    case 'decline_user':
    case 'revoke_user':
      return 'text-[var(--danger-ink)]';
    case 'delete_request':
      return 'text-[var(--warning-ink)]';
    default:
      return 'text-[var(--ink-secondary)]';
  }
}

export function parseBulkGmailInput(
  rawText: string,
  existingApprovedEmails: Set<string>
): {
  valid: string[];
  duplicates: string[];
  invalid: string[];
} {
  const tokens = rawText
    .split(/[\s,;]+/)
    .map((t) => normalizeEmail(t))
    .filter(Boolean);

  const seen = new Set<string>();
  const valid: string[] = [];
  const duplicates: string[] = [];
  const invalid: string[] = [];

  for (const token of tokens) {
    if (!isValidGmailAddress(token)) {
      invalid.push(token);
      continue;
    }
    if (seen.has(token) || existingApprovedEmails.has(token)) {
      if (!duplicates.includes(token)) duplicates.push(token);
      continue;
    }
    seen.add(token);
    valid.push(token);
  }

  return { valid, duplicates, invalid };
}

export function triggerDownload(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportUsersCsv(users: ApprovedUserRecord[]): void {
  const header = ['Email', 'Display Name', 'Target BCS', 'Approved By', 'Joined At', 'Updated At'];
  const rows = users.map((u) => [
    escapeCsvCell(u.email),
    escapeCsvCell(u.displayName),
    escapeCsvCell(u.targetBcs),
    escapeCsvCell(u.approvedBy),
    escapeCsvCell(formatTimestamp(u.createdAt)),
    escapeCsvCell(formatTimestamp(u.updatedAt)),
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerDownload(`bcs-users-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv;charset=utf-8');
}

export function exportUsersJson(users: ApprovedUserRecord[], exportedBy: string): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    exportedBy,
    totalUsers: users.length,
    users: users.map((u) => ({
      email: u.email,
      displayName: u.displayName,
      targetBcs: u.targetBcs,
      approvedBy: u.approvedBy,
      status: u.status,
      joinedAt: formatTimestamp(u.createdAt),
      updatedAt: formatTimestamp(u.updatedAt),
    })),
  };
  triggerDownload(
    `bcs-users-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8'
  );
}

export function exportRequestsCsv(requests: SignupRequestRecord[]): void {
  const header = [
    'Email',
    'Display Name',
    'Target BCS',
    'Status',
    'Applicant Note',
    'Reviewed By',
    'Review Note',
    'Submitted At',
    'Updated At',
  ];
  const rows = requests.map((r) => [
    escapeCsvCell(r.email),
    escapeCsvCell(r.displayName),
    escapeCsvCell(r.targetBcs),
    escapeCsvCell(r.status),
    escapeCsvCell(r.note || ''),
    escapeCsvCell(r.reviewedBy || ''),
    escapeCsvCell(r.reviewNote || ''),
    escapeCsvCell(formatTimestamp(r.createdAt)),
    escapeCsvCell(formatTimestamp(r.updatedAt)),
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerDownload(
    `bcs-signup-requests-${new Date().toISOString().slice(0, 10)}.csv`,
    csv,
    'text/csv;charset=utf-8'
  );
}

export function exportAuditLogsCsv(logs: AdminAuditLogRecord[]): void {
  const header = ['Timestamp', 'Action', 'Summary', 'Actor Email', 'Target Email', 'Target ID'];
  const rows = logs.map((l) => [
    escapeCsvCell(formatTimestamp(l.createdAt)),
    escapeCsvCell(formatAuditActionLabel(l.action)),
    escapeCsvCell(l.summary),
    escapeCsvCell(l.actorEmail),
    escapeCsvCell(l.targetEmail),
    escapeCsvCell(l.targetId),
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerDownload(
    `bcs-admin-audit-${new Date().toISOString().slice(0, 10)}.csv`,
    csv,
    'text/csv;charset=utf-8'
  );
}
