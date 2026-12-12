'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Download,
  History,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  XCircle,
} from 'lucide-react';
import {
  EmptyState,
  KpiMetricCard,
  PageHeader,
  SectionCard,
  StatusBanner,
  UI_BTN_DANGER_CLS,
  UI_BTN_PRIMARY_CLS,
  UI_BTN_SECONDARY_CLS,
  UI_INPUT_CLS,
  UI_SELECT_CLS,
} from '@/src/components/ui/WorkspacePrimitives';
import { useAuth } from '@/src/contexts/AuthContext';
import {
  approveSignupRequest,
  declineSignupRequest,
  deleteSignupRequest,
  preApproveGmailUser,
  revokeApprovedUser,
  subscribeAdminAuditLogs,
} from '@/src/lib/bcsStore';
import { auth } from '@/src/lib/firebase';
import { ADMIN_EMAIL, assertValidGmail, isValidGmailAddress, normalizeEmail } from '@/src/lib/validation';
import { escapeCsvCell } from '@/src/lib/workspaceBackup';
import type {
  AdminAuditAction,
  AdminAuditLogRecord,
  ApprovedUserRecord,
  SignupRequestRecord,
  SignupRequestStatus,
} from '@/src/types/bcs';

interface AdminPanelViewProps {
  signupRequests: SignupRequestRecord[];
  approvedUsers: ApprovedUserRecord[];
}

type RequestFilterTab = 'all' | SignupRequestStatus;

export function AdminPanelView({
  signupRequests,
  approvedUsers,
}: AdminPanelViewProps) {
  const { user } = useAuth();
  const adminEmail = normalizeEmail(user?.email || ADMIN_EMAIL);

  const [filterTab, setFilterTab] = useState<RequestFilterTab>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete-req' | 'revoke';
    id: string;
  } | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Direct Pre-Approve form
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newTargetBcs, setNewTargetBcs] = useState('47th BCS');
  const [preApproving, setPreApproving] = useState(false);

  // Enterprise System Health & Governance Audit Log
  interface DetailedHealthPayload {
    ok: boolean;
    status: string;
    timestamp: string;
    checks?: {
      firebaseAuth?: { configured: boolean };
      geminiAi?: { configured: boolean };
      groqAi?: { configured: boolean };
      mongodb?: { configured: boolean; connected: boolean; latencyMs: number | null };
    };
    runtime?: {
      nodeVersion?: string;
      uptimeSeconds?: number;
      memoryRssMb?: number;
      heapUsedMb?: number;
    };
  }
  const [healthData, setHealthData] = useState<DetailedHealthPayload | null>(null);
  const [healthRequestId, setHealthRequestId] = useState<string>('');
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRecord[]>([]);
  const [auditError, setAuditError] = useState<string | null>(null);

  const loadHealthDiagnostics = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    setHealthLoading(true);
    setHealthError(null);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/health?detail=1', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });
      const reqId = res.headers.get('x-request-id') ?? '';
      setHealthRequestId(reqId);
      const data = (await res.json()) as DetailedHealthPayload & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Diagnostics returned HTTP ${res.status}`);
      }
      setHealthData(data);
    } catch (err) {
      setHealthError(
        err instanceof Error ? err.message : 'Unable to load runtime health diagnostics.'
      );
    } finally {
      setHealthLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHealthDiagnostics();
    const unsubAudit = subscribeAdminAuditLogs(
      (logs) => {
        setAuditLogs(logs);
        setAuditError(null);
      },
      (err) => {
        setAuditError(err.message);
      }
    );
    return () => {
      unsubAudit();
    };
  }, [loadHealthDiagnostics]);

  const counts = useMemo(() => {
    const pending = signupRequests.filter((r) => r.status === 'pending').length;
    const declined = signupRequests.filter((r) => r.status === 'declined').length;
    const approved = approvedUsers.length;
    return {
      pending,
      declined,
      approved,
      total: signupRequests.length,
    };
  }, [signupRequests, approvedUsers]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return signupRequests.filter((item) => {
      if (filterTab !== 'all' && item.status !== filterTab) return false;
      if (!q) return true;
      return (
        item.email.toLowerCase().includes(q) ||
        item.displayName.toLowerCase().includes(q) ||
        item.targetBcs.toLowerCase().includes(q)
      );
    });
  }, [signupRequests, filterTab, searchQuery]);

  const filteredApproved = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return approvedUsers;
    return approvedUsers.filter(
      (item) =>
        item.email.toLowerCase().includes(q) ||
        item.displayName.toLowerCase().includes(q)
    );
  }, [approvedUsers, searchQuery]);

  const formatTimestamp = (ts?: { toDate?: () => Date } | null) => {
    if (!ts || typeof ts.toDate !== 'function') return 'Just now';
    return ts.toDate().toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleApprove = async (req: SignupRequestRecord) => {
    setBusyId(req.id);
    setActionFeedback(null);
    try {
      await approveSignupRequest(
        adminEmail,
        {
          id: req.id,
          email: req.email,
          displayName: req.displayName,
          targetBcs: req.targetBcs,
        },
        reviewNotes[req.id] || ''
      );
      setActionFeedback({
        type: 'success',
        text: `Approved ${req.email}. They can now sign in with Google.`,
      });
    } catch (err) {
      setActionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to approve request.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDecline = async (req: SignupRequestRecord) => {
    setBusyId(req.id);
    setActionFeedback(null);
    try {
      await declineSignupRequest(adminEmail, req.id, reviewNotes[req.id] || '');
      setActionFeedback({
        type: 'success',
        text: `Declined ${req.email}.`,
      });
    } catch (err) {
      setActionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to decline request.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteRequest = async (req: SignupRequestRecord) => {
    setBusyId(req.id);
    setConfirmAction(null);
    setActionFeedback(null);
    try {
      await deleteSignupRequest(req.id, adminEmail, req.email);
      setActionFeedback({
        type: 'success',
        text: `Removed request record for ${req.email}.`,
      });
    } catch (err) {
      setActionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete request.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRevoke = async (entry: ApprovedUserRecord) => {
    setBusyId(entry.id);
    setConfirmAction(null);
    setActionFeedback(null);
    try {
      await revokeApprovedUser(adminEmail, entry.id);
      setActionFeedback({
        type: 'success',
        text: `Revoked access for ${entry.email}.`,
      });
    } catch (err) {
      setActionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to revoke access.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handlePreApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionFeedback(null);
    try {
      const cleanEmail = assertValidGmail(newEmail);
      setPreApproving(true);
      await preApproveGmailUser(adminEmail, {
        email: cleanEmail,
        displayName: newName.trim() || cleanEmail.split('@')[0],
        targetBcs: newTargetBcs,
      });
      setNewEmail('');
      setNewName('');
      setActionFeedback({
        type: 'success',
        text: `${cleanEmail} pre-approved and added to the Google login allowlist.`,
      });
    } catch (err) {
      setActionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not pre-approve Gmail user.',
      });
    } finally {
      setPreApproving(false);
    }
  };

  const preApproveInvalid =
    newEmail.includes('@') && !isValidGmailAddress(normalizeEmail(newEmail));

  const formatAuditActionLabel = (action: AdminAuditAction): string => {
    switch (action) {
      case 'approve_user':
        return 'Approved';
      case 'pre_approve_user':
        return 'Pre-Approved';
      case 'decline_user':
        return 'Declined';
      case 'revoke_user':
        return 'Revoked';
      case 'delete_request':
        return 'Deleted Log';
      default:
        return action;
    }
  };

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportAllowlistCsv = () => {
    const header = ['Email', 'Display Name', 'Target BCS', 'Approved By', 'Updated At'];
    const rows = approvedUsers.map((u) => [
      escapeCsvCell(u.email),
      escapeCsvCell(u.displayName),
      escapeCsvCell(u.targetBcs),
      escapeCsvCell(u.approvedBy),
      escapeCsvCell(formatTimestamp(u.updatedAt)),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const dateTag = new Date().toISOString().slice(0, 10);
    triggerDownload(`bcs-allowlist-${dateTag}.csv`, csv, 'text/csv;charset=utf-8');
  };

  const handleExportAllowlistJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      exportedBy: adminEmail,
      totalApproved: approvedUsers.length,
      users: approvedUsers.map((u) => ({
        email: u.email,
        displayName: u.displayName,
        targetBcs: u.targetBcs,
        approvedBy: u.approvedBy,
      })),
    };
    const dateTag = new Date().toISOString().slice(0, 10);
    triggerDownload(
      `bcs-allowlist-${dateTag}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Access Control & Requests"
        subtitle="Manage candidate allowlists, review access requests, and inspect server health."
        icon={<ShieldCheck className="w-4 h-4" aria-hidden="true" />}
        meta={<span>Administrator · {adminEmail}</span>}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiMetricCard
          label="Pending Review"
          value={counts.pending}
          detail="Awaiting decision"
          tone="warning"
          icon={<Clock className="w-4 h-4" aria-hidden="true" />}
        />
        <KpiMetricCard
          label="Approved Users"
          value={counts.approved}
          detail="Allowlisted accounts"
          tone="accent"
          icon={<UserCheck className="w-4 h-4" aria-hidden="true" />}
        />
        <KpiMetricCard
          label="Declined"
          value={counts.declined}
          detail="Blocked requests"
          tone="danger"
          icon={<UserX className="w-4 h-4" aria-hidden="true" />}
        />
        <KpiMetricCard
          label="Total Requests"
          value={counts.total}
          detail="All sign-up records"
          tone="info"
          icon={<Mail className="w-4 h-4" aria-hidden="true" />}
        />
      </div>

      {/* System Health & Runtime Diagnostics */}
      <SectionCard
        title="System Health & Service Readiness"
        subtitle={`Verified server integration probes${healthRequestId ? ` · Req ${healthRequestId.slice(0, 12)}` : ''}`}
        icon={<Activity className="w-4 h-4" aria-hidden="true" />}
        padded={false}
        action={
          <button
            type="button"
            disabled={healthLoading}
            onClick={() => void loadHealthDiagnostics()}
            className={`${UI_BTN_SECONDARY_CLS} min-h-[36px] text-xs px-3 py-1.5`}
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${healthLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{healthLoading ? 'Checking...' : 'Run Probe'}</span>
          </button>
        }
      >
        {healthError ? (
          <div className="p-4 sm:p-5">
            <StatusBanner tone="danger" message={healthError} />
          </div>
        ) : healthData ? (
          <div className="p-4 sm:p-5 grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] p-3 space-y-1">
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">Firebase Auth</div>
              <div className="text-xs font-semibold text-[var(--ink-primary)]">
                {healthData.checks?.firebaseAuth?.configured ? 'Verified' : 'Fallback'}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] p-3 space-y-1">
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">MongoDB Mirror</div>
              <div className="text-xs font-semibold font-mono-tabular text-[var(--ink-primary)]">
                {healthData.checks?.mongodb?.connected
                  ? `Connected (${healthData.checks.mongodb.latencyMs ?? 0} ms)`
                  : healthData.checks?.mongodb?.configured
                    ? 'Unreachable'
                    : 'Not Configured'}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] p-3 space-y-1">
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">Gemini AI</div>
              <div className="text-xs font-semibold text-[var(--ink-primary)]">
                {healthData.checks?.geminiAi?.configured ? 'Configured' : 'Unconfigured'}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] p-3 space-y-1">
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">Groq AI</div>
              <div className="text-xs font-semibold text-[var(--ink-primary)]">
                {healthData.checks?.groqAi?.configured ? 'Configured' : 'Unconfigured'}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] p-3 space-y-1 col-span-2 md:col-span-1">
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">Server Memory</div>
              <div className="text-xs font-semibold font-mono-tabular text-[var(--ink-primary)]">
                {healthData.runtime?.heapUsedMb ?? 0} MB heap ·{' '}
                {Math.floor((healthData.runtime?.uptimeSeconds ?? 0) / 60)}m up
              </div>
            </div>
          </div>
        ) : (
          <div className="px-4 sm:px-5 py-4 text-xs text-[var(--ink-muted)]">
            Running system diagnostics...
          </div>
        )}
      </SectionCard>

      {actionFeedback && (
        <StatusBanner
          tone={actionFeedback.type === 'success' ? 'success' : 'danger'}
          message={actionFeedback.text}
          onDismiss={() => setActionFeedback(null)}
        />
      )}

      {/* Pre-Approve Gmail Form */}
      <SectionCard
        title="Pre-Approve a Gmail Address"
        subtitle="Add an aspirant directly to the Google sign-in allowlist."
        icon={<UserPlus className="w-4 h-4" aria-hidden="true" />}
      >
        <form
          onSubmit={handlePreApprove}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start"
        >
          <div className="sm:col-span-5">
            <input
              type="email"
              required
              aria-label="Gmail address to pre-approve"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="aspirant@gmail.com"
              className={`${UI_INPUT_CLS} ${
                preApproveInvalid
                  ? 'border-[var(--danger-border)] focus:ring-[var(--danger-border)]/35 focus:border-[var(--danger-border)]'
                  : ''
              }`}
            />
            {preApproveInvalid && (
              <p className="text-[11px] text-[var(--danger-ink)] mt-1">
                Only @gmail.com emails allowed.
              </p>
            )}
          </div>
          <div className="sm:col-span-3">
            <input
              type="text"
              aria-label="Candidate full name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Full name"
              className={UI_INPUT_CLS}
            />
          </div>
          <div className="sm:col-span-2">
            <select
              aria-label="Candidate target BCS batch"
              value={newTargetBcs}
              onChange={(e) => setNewTargetBcs(e.target.value)}
              className={`w-full ${UI_SELECT_CLS}`}
            >
              <option value="47th BCS">47th BCS</option>
              <option value="48th BCS">48th BCS</option>
              <option value="49th BCS">49th BCS</option>
              <option value="50th BCS">50th BCS</option>
              <option value="51st BCS">51st BCS</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={preApproving || preApproveInvalid}
              className={`w-full ${UI_BTN_PRIMARY_CLS} text-xs`}
            >
              {preApproving ? 'Adding...' : 'Approve Gmail'}
            </button>
          </div>
        </form>
      </SectionCard>

      {/* Sign-Up Requests Moderation Queue */}
      <SectionCard padded={false}>
        <div className="px-4 sm:px-5 py-4 border-b border-[var(--border-hairline)] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="bcs-slide-bar md:flex-wrap gap-1.5 w-full md:w-auto">
            {(
              [
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'approved', label: 'Approved' },
                { id: 'declined', label: `Declined (${counts.declined})` },
                { id: 'all', label: `All (${counts.total})` },
              ] as const
            ).map((tab) => {
              const active = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilterTab(tab.id)}
                  className={`min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                      : 'bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search
              className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Search requests and approved users"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search email or name..."
              className={`${UI_INPUT_CLS} pl-8 text-xs`}
            />
          </div>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {filteredRequests.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<Mail className="w-5 h-5" aria-hidden="true" />}
                title="No matching sign-up requests"
                description={`No ${filterTab === 'all' ? '' : filterTab + ' '}sign-up requests match your current search or filter.`}
              />
            </div>
          ) : (
            filteredRequests.map((req) => {
              const isBusy = busyId === req.id;
              const isConfirmingDelete =
                confirmAction?.type === 'delete-req' && confirmAction.id === req.id;
              const statusTone =
                req.status === 'approved'
                  ? 'text-[var(--accent-ink)]'
                  : req.status === 'declined'
                    ? 'text-[var(--danger-ink)]'
                    : 'text-[var(--warning-ink)]';

              return (
                <div
                  key={req.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--bg-surface-soft)]/70 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {req.displayName}
                      </span>
                      <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
                      <span className={`text-xs font-semibold capitalize ${statusTone}`}>
                        {req.status}
                      </span>
                      <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
                      <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                        {req.targetBcs}
                      </span>
                    </div>

                    <div className="text-xs sm:text-sm font-mono-tabular text-[var(--accent-ink)] break-all">
                      {req.email}
                    </div>

                    {req.note && (
                      <p className="text-xs text-[var(--ink-secondary)] bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl px-3 py-2">
                        {req.note}
                      </p>
                    )}

                    <div className="text-[11px] text-[var(--ink-muted)]">
                      Submitted {formatTimestamp(req.createdAt)}
                      {req.reviewedBy ? ` · Reviewed by ${req.reviewedBy}` : ''}
                      {req.reviewNote ? ` · "${req.reviewNote}"` : ''}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap items-stretch sm:items-center gap-2 shrink-0">
                    <input
                      type="text"
                      maxLength={400}
                      aria-label={`Review note for ${req.email}`}
                      value={reviewNotes[req.id] ?? ''}
                      onChange={(e) =>
                        setReviewNotes((prev) => ({
                          ...prev,
                          [req.id]: e.target.value,
                        }))
                      }
                      placeholder="Review note..."
                      className={`${UI_INPUT_CLS} text-xs sm:flex-1 sm:min-w-[160px] lg:w-44`}
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      {req.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleApprove(req)}
                          className={`${UI_BTN_PRIMARY_CLS} text-xs px-3.5`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Approve</span>
                        </button>
                      )}

                      {req.status !== 'declined' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDecline(req)}
                          className={`${UI_BTN_DANGER_CLS} text-xs px-3.5`}
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Decline</span>
                        </button>
                      )}

                      {isConfirmingDelete ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDeleteRequest(req)}
                            className="min-h-[40px] px-3 rounded-xl bg-[var(--danger-solid)] hover:brightness-95 text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmAction(null)}
                            className={`${UI_BTN_SECONDARY_CLS} text-xs px-3`}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          title="Delete request log"
                          aria-label={`Delete request for ${req.email}`}
                          onClick={() => setConfirmAction({ type: 'delete-req', id: req.id })}
                          className="min-h-[40px] w-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--danger-bg)] hover:border-[var(--danger-border)] text-[var(--ink-muted)] hover:text-[var(--danger-ink)] inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </SectionCard>

      {/* Approved Users Whitelist */}
      <SectionCard
        title={`Approved Google Login Allowlist (${filteredApproved.length})`}
        icon={<UserCheck className="w-4 h-4" aria-hidden="true" />}
        padded={false}
        action={
          approvedUsers.length > 0 ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportAllowlistCsv}
                className={`${UI_BTN_SECONDARY_CLS} min-h-[36px] text-xs px-3 py-1.5`}
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={handleExportAllowlistJson}
                className={`${UI_BTN_SECONDARY_CLS} min-h-[36px] text-xs px-3 py-1.5`}
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>JSON</span>
              </button>
            </div>
          ) : undefined
        }
      >
        <div className="divide-y divide-[var(--border-hairline)]">
          {filteredApproved.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<UserCheck className="w-5 h-5" aria-hidden="true" />}
                title="No approved Gmail users yet"
                description="Approve a sign-up request or pre-approve a Gmail address above."
              />
            </div>
          ) : (
            filteredApproved.map((entry) => {
              const isConfirmingRevoke =
                confirmAction?.type === 'revoke' && confirmAction.id === entry.id;
              return (
                <div
                  key={entry.id}
                  className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[var(--bg-surface-soft)]/70 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {entry.displayName}
                      </span>
                      <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                        {entry.targetBcs}
                      </span>
                    </div>
                    <div className="text-xs font-mono-tabular text-[var(--accent-ink)] truncate">
                      {entry.email}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <span className="text-[11px] text-[var(--ink-muted)]">
                      Approved {formatTimestamp(entry.updatedAt)}
                    </span>
                    {isConfirmingRevoke ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === entry.id}
                          onClick={() => void handleRevoke(entry)}
                          className="min-h-[36px] px-3 rounded-xl bg-[var(--danger-solid)] hover:brightness-95 text-xs font-semibold text-white transition-colors cursor-pointer"
                        >
                          Confirm Revoke
                        </button>
                        <button
                          type="button"
                          disabled={busyId === entry.id}
                          onClick={() => setConfirmAction(null)}
                          className={`${UI_BTN_SECONDARY_CLS} min-h-[36px] text-xs px-3 py-1.5`}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === entry.id}
                        onClick={() => setConfirmAction({ type: 'revoke', id: entry.id })}
                        className={`${UI_BTN_DANGER_CLS} min-h-[36px] text-xs px-3 py-1.5`}
                      >
                        Revoke Access
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </SectionCard>

      {/* Immutable Governance Audit Trail */}
      <SectionCard
        title={`Governance Audit Trail (${auditLogs.length})`}
        subtitle="Append-only log of access decisions"
        icon={<History className="w-4 h-4" aria-hidden="true" />}
        padded={false}
      >
        {auditError ? (
          <div className="p-4 sm:p-5">
            <StatusBanner tone="danger" message={auditError} />
          </div>
        ) : auditLogs.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<History className="w-5 h-5" aria-hidden="true" />}
              title="No audit events yet"
              description="Administrative approvals, declines, and revocations will appear here automatically."
            />
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)] max-h-80 overflow-y-auto scrollbar-subtle">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[var(--bg-surface-soft)]/60"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-semibold text-[var(--accent-ink)]">
                      {formatAuditActionLabel(log.action)}
                    </span>
                    <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
                    <span className="text-[var(--ink-primary)] break-words">{log.summary}</span>
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                    By {log.actorEmail}
                    {log.targetEmail ? ` · Target ${log.targetEmail}` : ''}
                  </div>
                </div>
                <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)] shrink-0">
                  {formatTimestamp(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
