'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  History,
  LayoutDashboard,
  Mail,
  Pencil,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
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
  updateApprovedUser,
} from '@/src/lib/bcsStore';
import { auth } from '@/src/lib/firebase';
import { ADMIN_EMAIL, isAdminEmail, normalizeEmail } from '@/src/lib/validation';
import type {
  AdminAuditAction,
  AdminAuditLogRecord,
  ApprovedUserRecord,
  SignupRequestRecord,
  SignupRequestStatus,
} from '@/src/types/bcs';
import {
  AddUserModal,
  ConfirmActionModal,
  EditUserModal,
  type InspectedSubject,
  UserDetailModal,
} from './admin/AdminModals';
import { AdminPagination } from './admin/AdminPagination';
import {
  type DetailedHealthPayload,
  exportAuditLogsCsv,
  exportRequestsCsv,
  exportUsersCsv,
  exportUsersJson,
  formatAuditActionLabel,
  formatRelativeTime,
  formatShortDate,
  formatTimestamp,
  formatUptime,
  getAuditActionTone,
  getInitials,
  timestampToMs,
} from './admin/adminUtils';

interface AdminPanelViewProps {
  signupRequests: SignupRequestRecord[];
  approvedUsers: ApprovedUserRecord[];
}

type AdminTab = 'overview' | 'requests' | 'users' | 'audit' | 'system';
type RequestFilterTab = 'all' | SignupRequestStatus;
type RequestSort = 'newest' | 'oldest' | 'name' | 'email';
type UserRoleFilter = 'all' | 'admin' | 'candidate';
type UserSort = 'updated' | 'joined' | 'name' | 'email';
type AuditFilter = 'all' | AdminAuditAction;

type ConfirmState =
  | { kind: 'delete-request'; req: SignupRequestRecord }
  | { kind: 'bulk-delete-requests'; reqs: SignupRequestRecord[] }
  | { kind: 'bulk-decline-requests'; reqs: SignupRequestRecord[] }
  | { kind: 'revoke-user'; user: ApprovedUserRecord }
  | { kind: 'bulk-revoke-users'; users: ApprovedUserRecord[] };

export function AdminPanelView({
  signupRequests,
  approvedUsers,
}: AdminPanelViewProps) {
  const { user } = useAuth();
  const adminEmail = normalizeEmail(user?.email || ADMIN_EMAIL);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [inspected, setInspected] = useState<InspectedSubject | null>(null);
  const [editingUser, setEditingUser] = useState<ApprovedUserRecord | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  // Requests Tab state
  const [reqFilter, setReqFilter] = useState<RequestFilterTab>('pending');
  const [reqBatchFilter, setReqBatchFilter] = useState<string>('all');
  const [reqSort, setReqSort] = useState<RequestSort>('newest');
  const [reqSearch, setReqSearch] = useState('');
  const [reqPage, setReqPage] = useState(1);
  const [reqPageSize, setReqPageSize] = useState(10);
  const [selectedReqIds, setSelectedReqIds] = useState<Set<string>>(new Set());
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  // Users Tab state
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<UserRoleFilter>('all');
  const [userBatchFilter, setUserBatchFilter] = useState<string>('all');
  const [userSort, setUserSort] = useState<UserSort>('updated');
  const [userPage, setUserPage] = useState(1);
  const [userPageSize, setUserPageSize] = useState(10);
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());

  // Audit Log state
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRecord[]>([]);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditFilter, setAuditFilter] = useState<AuditFilter>('all');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditPage, setAuditPage] = useState(1);
  const [auditPageSize, setAuditPageSize] = useState(15);

  // System Health state
  const [healthData, setHealthData] = useState<DetailedHealthPayload | null>(null);
  const [healthRequestId, setHealthRequestId] = useState('');
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState<string | null>(null);

  const loadHealthDiagnostics = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    setHealthLoading(true);
    setHealthError(null);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/health?detail=1', {
        headers: { Authorization: `Bearer ${token}` },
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

  // Lookup maps for cross-linking requests & allowlist
  const approvedByEmail = useMemo(() => {
    const map = new Map<string, ApprovedUserRecord>();
    for (const u of approvedUsers) {
      map.set(normalizeEmail(u.email), u);
    }
    return map;
  }, [approvedUsers]);

  const requestByEmail = useMemo(() => {
    const map = new Map<string, SignupRequestRecord>();
    for (const r of signupRequests) {
      map.set(normalizeEmail(r.email), r);
    }
    return map;
  }, [signupRequests]);

  const existingApprovedEmails = useMemo(
    () => new Set(approvedUsers.map((u) => normalizeEmail(u.email))),
    [approvedUsers]
  );

  // Real computed KPI & cohort analytics
  const analytics = useMemo(() => {
    const pending = signupRequests.filter((r) => r.status === 'pending');
    const approvedReqs = signupRequests.filter((r) => r.status === 'approved').length;
    const declinedReqs = signupRequests.filter((r) => r.status === 'declined').length;
    const reviewedCount = approvedReqs + declinedReqs;
    const approvalRate =
      reviewedCount > 0 ? Math.round((approvedReqs / reviewedCount) * 100) : 100;

    const adminCount = approvedUsers.filter((u) => isAdminEmail(u.email)).length;
    const directAddedCount = approvedUsers.filter(
      (u) => !requestByEmail.has(normalizeEmail(u.email))
    ).length;

    const batchCounts = new Map<string, number>();
    for (const u of approvedUsers) {
      const key = u.targetBcs?.trim() || 'Unspecified';
      batchCounts.set(key, (batchCounts.get(key) ?? 0) + 1);
    }
    const cohortBreakdown = Array.from(batchCounts.entries())
      .map(([batch, count]) => ({
        batch,
        count,
        percent: approvedUsers.length > 0 ? Math.round((count / approvedUsers.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count || a.batch.localeCompare(b.batch));

    const reqBatches = Array.from(
      new Set(signupRequests.map((r) => r.targetBcs?.trim()).filter(Boolean))
    ).sort();
    const userBatches = Array.from(
      new Set(approvedUsers.map((u) => u.targetBcs?.trim()).filter(Boolean))
    ).sort();

    return {
      pendingList: pending,
      pendingCount: pending.length,
      approvedReqCount: approvedReqs,
      declinedReqCount: declinedReqs,
      totalRequests: signupRequests.length,
      approvedUsersCount: approvedUsers.length,
      adminCount,
      directAddedCount,
      approvalRate,
      reviewedCount,
      cohortBreakdown,
      reqBatches,
      userBatches,
    };
  }, [signupRequests, approvedUsers, requestByEmail]);

  // Filtered & sorted Requests
  const filteredRequests = useMemo(() => {
    const q = reqSearch.trim().toLowerCase();
    const list = signupRequests.filter((item) => {
      if (reqFilter !== 'all' && item.status !== reqFilter) return false;
      if (reqBatchFilter !== 'all' && item.targetBcs !== reqBatchFilter) return false;
      if (!q) return true;
      return (
        item.email.toLowerCase().includes(q) ||
        item.displayName.toLowerCase().includes(q) ||
        item.targetBcs.toLowerCase().includes(q) ||
        (item.note || '').toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (reqSort === 'oldest') return timestampToMs(a.createdAt) - timestampToMs(b.createdAt);
      if (reqSort === 'name') return a.displayName.localeCompare(b.displayName);
      if (reqSort === 'email') return a.email.localeCompare(b.email);
      return timestampToMs(b.createdAt) - timestampToMs(a.createdAt);
    });
  }, [signupRequests, reqFilter, reqBatchFilter, reqSearch, reqSort]);

  const pagedRequests = useMemo(() => {
    const start = (reqPage - 1) * reqPageSize;
    return filteredRequests.slice(start, start + reqPageSize);
  }, [filteredRequests, reqPage, reqPageSize]);

  // Filtered & sorted Users
  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    const list = approvedUsers.filter((item) => {
      const admin = isAdminEmail(item.email);
      if (userRoleFilter === 'admin' && !admin) return false;
      if (userRoleFilter === 'candidate' && admin) return false;
      if (userBatchFilter !== 'all' && item.targetBcs !== userBatchFilter) return false;
      if (!q) return true;
      return (
        item.email.toLowerCase().includes(q) ||
        item.displayName.toLowerCase().includes(q) ||
        item.targetBcs.toLowerCase().includes(q) ||
        item.approvedBy.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (userSort === 'joined') return timestampToMs(b.createdAt) - timestampToMs(a.createdAt);
      if (userSort === 'name') return a.displayName.localeCompare(b.displayName);
      if (userSort === 'email') return a.email.localeCompare(b.email);
      return timestampToMs(b.updatedAt) - timestampToMs(a.updatedAt);
    });
  }, [approvedUsers, userSearch, userRoleFilter, userBatchFilter, userSort]);

  const pagedUsers = useMemo(() => {
    const start = (userPage - 1) * userPageSize;
    return filteredUsers.slice(start, start + userPageSize);
  }, [filteredUsers, userPage, userPageSize]);

  // Filtered Audit Logs
  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (auditFilter !== 'all' && log.action !== auditFilter) return false;
      if (!q) return true;
      return (
        log.summary.toLowerCase().includes(q) ||
        log.actorEmail.toLowerCase().includes(q) ||
        (log.targetEmail || '').toLowerCase().includes(q)
      );
    });
  }, [auditLogs, auditFilter, auditSearch]);

  const pagedAuditLogs = useMemo(() => {
    const start = (auditPage - 1) * auditPageSize;
    return filteredAuditLogs.slice(start, start + auditPageSize);
  }, [filteredAuditLogs, auditPage, auditPageSize]);

  // Keep page bounds valid on filter/search changes
  useEffect(() => {
    setReqPage(1);
    setSelectedReqIds(new Set());
  }, [reqFilter, reqBatchFilter, reqSearch, reqSort]);

  useEffect(() => {
    setUserPage(1);
    setSelectedUserIds(new Set());
  }, [userSearch, userRoleFilter, userBatchFilter, userSort]);

  useEffect(() => {
    setAuditPage(1);
  }, [auditFilter, auditSearch]);

  const copyEmailToClipboard = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail((prev) => (prev === email ? null : prev)), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  // Actions
  const handleApproveRequest = async (req: SignupRequestRecord, noteOverride?: string) => {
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
        noteOverride !== undefined ? noteOverride : reviewNotes[req.id] || ''
      );
      setActionFeedback({
        type: 'success',
        text: `Approved ${req.email}. Google sign-in access is now active.`,
      });
      setInspected(null);
    } catch (err) {
      setActionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to approve request.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeclineRequest = async (req: SignupRequestRecord, noteOverride?: string) => {
    setBusyId(req.id);
    setActionFeedback(null);
    try {
      await declineSignupRequest(
        adminEmail,
        req.id,
        noteOverride !== undefined ? noteOverride : reviewNotes[req.id] || ''
      );
      setActionFeedback({
        type: 'success',
        text: `Declined access request for ${req.email}.`,
      });
      setInspected(null);
    } catch (err) {
      setActionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to decline request.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveUserEdit = async (
    entry: ApprovedUserRecord,
    updates: { displayName: string; targetBcs: string }
  ) => {
    setEditSaving(true);
    setActionFeedback(null);
    try {
      await updateApprovedUser(adminEmail, entry.id, {
        email: entry.email,
        displayName: updates.displayName,
        targetBcs: updates.targetBcs,
      });
      setActionFeedback({
        type: 'success',
        text: `Updated profile for ${entry.email} (${updates.displayName} · ${updates.targetBcs}).`,
      });
      setEditingUser(null);
      setInspected(null);
    } finally {
      setEditSaving(false);
    }
  };

  const handleBulkApproveRequests = async () => {
    const targets = signupRequests.filter(
      (r) => selectedReqIds.has(r.id) && r.status !== 'approved'
    );
    if (targets.length === 0) return;
    setBulkBusy(true);
    setActionFeedback(null);
    let ok = 0;
    const failed: string[] = [];
    for (const req of targets) {
      try {
        await approveSignupRequest(
          adminEmail,
          {
            id: req.id,
            email: req.email,
            displayName: req.displayName,
            targetBcs: req.targetBcs,
          },
          reviewNotes[req.id] || 'Approved in batch review'
        );
        ok += 1;
      } catch {
        failed.push(req.email);
      }
    }
    setSelectedReqIds(new Set());
    setBulkBusy(false);
    setActionFeedback({
      type: failed.length > 0 ? 'error' : 'success',
      text:
        failed.length > 0
          ? `Approved ${ok} request(s). Failed: ${failed.join(', ')}`
          : `Approved ${ok} sign-up request(s).`,
    });
  };

  const executeConfirmedAction = async () => {
    if (!confirmState) return;
    setBulkBusy(true);
    setActionFeedback(null);
    try {
      if (confirmState.kind === 'delete-request') {
        await deleteSignupRequest(confirmState.req.id, adminEmail, confirmState.req.email);
        setActionFeedback({
          type: 'success',
          text: `Deleted request record for ${confirmState.req.email}.`,
        });
        setInspected(null);
      } else if (confirmState.kind === 'revoke-user') {
        await revokeApprovedUser(adminEmail, confirmState.user.id);
        setActionFeedback({
          type: 'success',
          text: `Revoked Google sign-in access for ${confirmState.user.email}.`,
        });
        setInspected(null);
      } else if (confirmState.kind === 'bulk-delete-requests') {
        let count = 0;
        for (const r of confirmState.reqs) {
          await deleteSignupRequest(r.id, adminEmail, r.email);
          count += 1;
        }
        setSelectedReqIds(new Set());
        setActionFeedback({
          type: 'success',
          text: `Deleted ${count} sign-up request record(s).`,
        });
      } else if (confirmState.kind === 'bulk-decline-requests') {
        let count = 0;
        for (const r of confirmState.reqs) {
          await declineSignupRequest(adminEmail, r.id, 'Declined in batch review');
          count += 1;
        }
        setSelectedReqIds(new Set());
        setActionFeedback({
          type: 'success',
          text: `Declined ${count} sign-up request(s).`,
        });
      } else if (confirmState.kind === 'bulk-revoke-users') {
        let count = 0;
        for (const u of confirmState.users) {
          await revokeApprovedUser(adminEmail, u.id);
          count += 1;
        }
        setSelectedUserIds(new Set());
        setActionFeedback({
          type: 'success',
          text: `Revoked workspace access for ${count} user(s).`,
        });
      }
      setConfirmState(null);
    } catch (err) {
      setActionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Action failed. Please try again.',
      });
    } finally {
      setBulkBusy(false);
    }
  };

  const handleAddSingle = async (input: {
    email: string;
    displayName: string;
    targetBcs: string;
  }) => {
    await preApproveGmailUser(adminEmail, input);
    setActionFeedback({
      type: 'success',
      text: `${input.email} pre-approved and added to the allowlist.`,
    });
  };

  const handleAddBulk = async (emails: string[], targetBcs: string) => {
    let added = 0;
    const failed: string[] = [];
    for (const email of emails) {
      try {
        await preApproveGmailUser(adminEmail, {
          email,
          displayName: email.split('@')[0],
          targetBcs,
        });
        added += 1;
      } catch {
        failed.push(email);
      }
    }
    setActionFeedback({
      type: failed.length > 0 ? 'error' : 'success',
      text:
        failed.length > 0
          ? `Pre-approved ${added} account(s). Failed: ${failed.join(', ')}`
          : `Batch pre-approved ${added} Gmail account(s) for ${targetBcs}.`,
    });
    return { added, failed };
  };

  // Selection helpers
  const allPagedReqsSelected =
    pagedRequests.length > 0 && pagedRequests.every((r) => selectedReqIds.has(r.id));
  const toggleAllPagedReqs = () => {
    setSelectedReqIds((prev) => {
      const next = new Set(prev);
      if (allPagedReqsSelected) {
        pagedRequests.forEach((r) => next.delete(r.id));
      } else {
        pagedRequests.forEach((r) => next.add(r.id));
      }
      return next;
    });
  };

  const selectablePagedUsers = pagedUsers.filter((u) => !isAdminEmail(u.email));
  const allPagedUsersSelected =
    selectablePagedUsers.length > 0 &&
    selectablePagedUsers.every((u) => selectedUserIds.has(u.id));
  const toggleAllPagedUsers = () => {
    setSelectedUserIds((prev) => {
      const next = new Set(prev);
      if (allPagedUsersSelected) {
        selectablePagedUsers.forEach((u) => next.delete(u.id));
      } else {
        selectablePagedUsers.forEach((u) => next.add(u.id));
      }
      return next;
    });
  };

  const selectedRequestRecords = signupRequests.filter((r) => selectedReqIds.has(r.id));
  const selectedUserRecords = approvedUsers.filter(
    (u) => selectedUserIds.has(u.id) && !isAdminEmail(u.email)
  );

  // Health display helpers aligned with actual /api/health?detail=1 payload
  const mongoService = healthData?.services?.mongodb;
  const geminiService = healthData?.services?.geminiAi;
  const groqService = healthData?.services?.groqAi;
  const firebaseService = healthData?.services?.firebaseAuth;

  const confirmModalCopy = useMemo(() => {
    if (!confirmState) return null;
    switch (confirmState.kind) {
      case 'delete-request':
        return {
          title: 'Delete Request Record',
          description: `Permanently remove the sign-up request log for ${confirmState.req.email}? This cannot be undone.`,
          confirmLabel: 'Delete Record',
        };
      case 'revoke-user':
        return {
          title: 'Revoke Workspace Access',
          description: `Remove ${confirmState.user.email} from the Google sign-in allowlist? They will no longer be able to access the workspace.`,
          confirmLabel: 'Revoke Access',
        };
      case 'bulk-delete-requests':
        return {
          title: `Delete ${confirmState.reqs.length} Request Records`,
          description: `Permanently remove ${confirmState.reqs.length} selected sign-up request log(s)? This cannot be undone.`,
          confirmLabel: `Delete ${confirmState.reqs.length} Records`,
        };
      case 'bulk-decline-requests':
        return {
          title: `Decline ${confirmState.reqs.length} Requests`,
          description: `Mark ${confirmState.reqs.length} selected sign-up request(s) as declined and remove them from the allowlist if present?`,
          confirmLabel: `Decline ${confirmState.reqs.length}`,
        };
      case 'bulk-revoke-users':
        return {
          title: `Revoke ${confirmState.users.length} Users`,
          description: `Remove ${confirmState.users.length} selected candidate account(s) from the Google sign-in allowlist? Protected administrator accounts are never affected.`,
          confirmLabel: `Revoke ${confirmState.users.length} Users`,
        };
    }
  }, [confirmState]);

  const navTabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: 'requests', label: 'Requests', icon: <Mail className="w-3.5 h-3.5" aria-hidden="true" />, count: analytics.pendingCount },
    { id: 'users', label: 'Users', icon: <Users className="w-3.5 h-3.5" aria-hidden="true" />, count: analytics.approvedUsersCount },
    { id: 'audit', label: 'Audit Log', icon: <History className="w-3.5 h-3.5" aria-hidden="true" />, count: auditLogs.length },
    { id: 'system', label: 'System Health', icon: <Server className="w-3.5 h-3.5" aria-hidden="true" /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Administration & User Management"
        subtitle="Manage candidate access, review sign-up queues, inspect governance history, and monitor server health."
        icon={<ShieldCheck className="w-4 h-4" aria-hidden="true" />}
        meta={<span>Administrator · {adminEmail}</span>}
        actions={
          <>
            <button
              type="button"
              disabled={healthLoading}
              onClick={() => void loadHealthDiagnostics()}
              className={`${UI_BTN_SECONDARY_CLS} min-h-[38px] text-xs px-3 py-1.5`}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${healthLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{healthLoading ? 'Probing...' : 'Check Health'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className={`${UI_BTN_PRIMARY_CLS} min-h-[38px] text-xs px-3.5 py-1.5`}
            >
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add / Bulk Import</span>
            </button>
          </>
        }
      />

      {/* Segmented Console Navigation */}
      <div
        role="tablist"
        aria-label="Admin workspace sections"
        className="bcs-slide-bar gap-1 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] w-full sm:w-fit"
      >
        {navTabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] sm:min-h-[36px] px-3 sm:px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-hairline)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`font-mono-tabular text-[11px] ${
                    active ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {actionFeedback && (
        <StatusBanner
          tone={actionFeedback.type === 'success' ? 'success' : 'danger'}
          message={actionFeedback.text}
          onDismiss={() => setActionFeedback(null)}
        />
      )}

      {/* ==================== OVERVIEW TAB ==================== */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Primary KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <KpiMetricCard
              label="Pending Review"
              value={analytics.pendingCount}
              detail={
                analytics.pendingCount > 0 ? 'Awaiting admin decision' : 'Queue is clear'
              }
              tone={analytics.pendingCount > 0 ? 'warning' : 'neutral'}
              icon={<Clock className="w-4 h-4" aria-hidden="true" />}
            />
            <KpiMetricCard
              label="Allowlisted Users"
              value={analytics.approvedUsersCount}
              detail={`${analytics.adminCount} admin · ${analytics.approvedUsersCount - analytics.adminCount} candidate`}
              tone="accent"
              icon={<UserCheck className="w-4 h-4" aria-hidden="true" />}
            />
            <KpiMetricCard
              label="Approval Rate"
              value={analytics.reviewedCount > 0 ? `${analytics.approvalRate}%` : '—'}
              detail={`${analytics.approvedReqCount} approved of ${analytics.reviewedCount} reviewed`}
              progress={analytics.reviewedCount > 0 ? analytics.approvalRate : undefined}
              tone="info"
              icon={<CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
            />
            <KpiMetricCard
              label="Governance Events"
              value={auditLogs.length}
              detail={
                auditLogs[0]
                  ? `Last action ${formatRelativeTime(auditLogs[0].createdAt)}`
                  : 'No actions recorded'
              }
              tone="neutral"
              icon={<History className="w-4 h-4" aria-hidden="true" />}
            />
          </div>

          {/* Pending Queue Preview + Cohort Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <SectionCard
              className="lg:col-span-7 flex flex-col"
              title="Pending Sign-Up Queue"
              subtitle={
                analytics.pendingCount > 0
                  ? `${analytics.pendingCount} candidate request(s) ready for review`
                  : 'All incoming requests have been processed'
              }
              icon={<Mail className="w-4 h-4" aria-hidden="true" />}
              padded={false}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setReqFilter('pending');
                    setActiveTab('requests');
                  }}
                  className="text-xs font-semibold text-[var(--accent-ink)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Manage Queue
                </button>
              }
            >
              {analytics.pendingList.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={<CheckCircle2 className="w-5 h-5" aria-hidden="true" />}
                    title="No pending requests"
                    description="New Gmail access requests submitted on the sign-up page will appear here immediately."
                  />
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-hairline)]">
                  {analytics.pendingList.slice(0, 5).map((req) => (
                    <div
                      key={req.id}
                      className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[var(--bg-surface-soft)]/60 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] font-mono-tabular text-[11px] font-bold flex items-center justify-center shrink-0">
                          {getInitials(req.displayName, req.email)}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                            {req.displayName}
                          </div>
                          <div className="text-xs font-mono-tabular text-[var(--ink-muted)] truncate">
                            {req.email} · {req.targetBcs} · {formatRelativeTime(req.createdAt)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 pl-11 sm:pl-0">
                        <button
                          type="button"
                          onClick={() =>
                            setInspected({
                              kind: 'request',
                              request: req,
                              approvedMatch: approvedByEmail.get(normalizeEmail(req.email)),
                            })
                          }
                          className={`${UI_BTN_SECONDARY_CLS} min-h-[34px] text-xs px-2.5 py-1`}
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Inspect</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === req.id}
                          onClick={() => void handleApproveRequest(req)}
                          className={`${UI_BTN_PRIMARY_CLS} min-h-[34px] text-xs px-3 py-1`}
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>

            <SectionCard
              className="lg:col-span-5"
              title="Cohort Distribution"
              subtitle="Approved users grouped by target BCS cycle"
              icon={<Users className="w-4 h-4" aria-hidden="true" />}
              action={
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  className="text-xs font-semibold text-[var(--accent-ink)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Open Directory
                </button>
              }
            >
              {analytics.cohortBreakdown.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)]">
                  No approved users yet to summarize by BCS cycle.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {analytics.cohortBreakdown.map((item) => (
                    <div key={item.batch} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-semibold text-[var(--ink-primary)] truncate">
                          {item.batch}
                        </span>
                        <span className="font-mono-tabular text-[var(--ink-muted)] shrink-0">
                          {item.count} ({item.percent}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[var(--bg-surface-soft)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                          style={{ width: `${Math.max(item.percent, 3)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)] font-mono-tabular">
                    <span>Total requests: {analytics.totalRequests}</span>
                    <span>Direct allowlist adds: {analytics.directAddedCount}</span>
                  </div>
                </div>
              )}
            </SectionCard>
          </div>

          {/* Recent Audit Activity + Service Snapshot */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <SectionCard
              className="lg:col-span-7"
              title="Recent Governance Activity"
              subtitle="Append-only administrative log"
              icon={<History className="w-4 h-4" aria-hidden="true" />}
              padded={false}
              action={
                <button
                  type="button"
                  onClick={() => setActiveTab('audit')}
                  className="text-xs font-semibold text-[var(--accent-ink)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Full Log
                </button>
              }
            >
              {auditError ? (
                <div className="p-4">
                  <StatusBanner tone="danger" message={auditError} />
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="p-5 text-xs text-[var(--ink-muted)]">
                  No administrative audit events recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-hairline)]">
                  {auditLogs.slice(0, 6).map((log) => (
                    <div
                      key={log.id}
                      className="px-4 sm:px-5 py-3 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-x-2">
                          <span className={`font-semibold ${getAuditActionTone(log.action)}`}>
                            {formatAuditActionLabel(log.action)}
                          </span>
                          <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
                          <span className="text-[var(--ink-primary)] break-words">
                            {log.summary}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                          By {log.actorEmail}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)] shrink-0">
                        {formatRelativeTime(log.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>

            <SectionCard
              className="lg:col-span-5"
              title="Service Readiness Snapshot"
              subtitle="Live server integration checks"
              icon={<Activity className="w-4 h-4" aria-hidden="true" />}
              action={
                <button
                  type="button"
                  onClick={() => setActiveTab('system')}
                  className="text-xs font-semibold text-[var(--accent-ink)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Diagnostics
                </button>
              }
            >
              {healthError ? (
                <StatusBanner tone="danger" message={healthError} />
              ) : !healthData ? (
                <p className="text-xs text-[var(--ink-muted)]">Running server health probe...</p>
              ) : (
                <dl className="divide-y divide-[var(--border-hairline)] text-xs">
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[var(--ink-secondary)]">Overall Status</dt>
                    <dd
                      className={`font-semibold capitalize ${
                        healthData.status === 'healthy'
                          ? 'text-[var(--accent-ink)]'
                          : 'text-[var(--warning-ink)]'
                      }`}
                    >
                      {healthData.status}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[var(--ink-secondary)]">Firebase Auth</dt>
                    <dd className="font-semibold text-[var(--ink-primary)] capitalize">
                      {firebaseService?.status || 'Unknown'}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[var(--ink-secondary)]">MongoDB Mirror</dt>
                    <dd className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                      {mongoService?.status === 'connected'
                        ? `Connected (${mongoService.latencyMs ?? 0} ms)`
                        : mongoService?.configured
                          ? 'Unreachable'
                          : 'Not configured'}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[var(--ink-secondary)]">AI Providers</dt>
                    <dd className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                      Gemini: {geminiService?.configured ? 'On' : 'Off'} · Groq:{' '}
                      {groqService?.configured ? 'On' : 'Off'}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[var(--ink-secondary)]">Runtime</dt>
                    <dd className="font-mono-tabular text-[var(--ink-secondary)]">
                      {healthData.runtime?.heapUsedMb ?? 0} MB heap ·{' '}
                      {formatUptime(healthData.runtime?.uptimeSeconds)}
                    </dd>
                  </div>
                </dl>
              )}
            </SectionCard>
          </div>
        </div>
      )}

      {/* ==================== REQUESTS TAB ==================== */}
      {activeTab === 'requests' && (
        <SectionCard padded={false}>
          <div className="px-4 sm:px-5 py-4 border-b border-[var(--border-hairline)] space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="bcs-slide-bar md:flex-wrap gap-1.5">
                {(
                  [
                    { id: 'pending', label: `Pending (${analytics.pendingCount})` },
                    { id: 'approved', label: `Approved (${analytics.approvedReqCount})` },
                    { id: 'declined', label: `Declined (${analytics.declinedReqCount})` },
                    { id: 'all', label: `All (${analytics.totalRequests})` },
                  ] as const
                ).map((tab) => {
                  const active = reqFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setReqFilter(tab.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                          : 'bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px] sm:w-56 sm:flex-none">
                  <Search
                    className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    aria-label="Search sign-up requests"
                    value={reqSearch}
                    onChange={(e) => setReqSearch(e.target.value)}
                    placeholder="Search name, email, note..."
                    className={`${UI_INPUT_CLS} pl-8 text-xs min-h-[36px] sm:h-9`}
                  />
                </div>
                <select
                  aria-label="Filter requests by BCS batch"
                  value={reqBatchFilter}
                  onChange={(e) => setReqBatchFilter(e.target.value)}
                  className={`${UI_SELECT_CLS} text-xs min-h-[36px] sm:h-9`}
                >
                  <option value="all">All Batches</option>
                  {analytics.reqBatches.map((batch) => (
                    <option key={batch} value={batch}>
                      {batch}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Sort sign-up requests"
                  value={reqSort}
                  onChange={(e) => setReqSort(e.target.value as RequestSort)}
                  className={`${UI_SELECT_CLS} text-xs min-h-[36px] sm:h-9`}
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="name">Name A–Z</option>
                  <option value="email">Email A–Z</option>
                </select>
                {filteredRequests.length > 0 && (
                  <button
                    type="button"
                    onClick={() => exportRequestsCsv(filteredRequests)}
                    className={`${UI_BTN_SECONDARY_CLS} min-h-[36px] h-9 text-xs px-3 py-1`}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>CSV</span>
                  </button>
                )}
              </div>
            </div>

            {selectedRequestRecords.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)] text-xs">
                <span className="font-semibold text-[var(--ink-primary)] font-mono-tabular">
                  {selectedRequestRecords.length} request(s) selected
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={() => void handleBulkApproveRequests()}
                    className={`${UI_BTN_PRIMARY_CLS} min-h-[34px] text-xs px-3 py-1`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Approve Selected</span>
                  </button>
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={() =>
                      setConfirmState({
                        kind: 'bulk-decline-requests',
                        reqs: selectedRequestRecords,
                      })
                    }
                    className={`${UI_BTN_DANGER_CLS} min-h-[34px] text-xs px-3 py-1`}
                  >
                    Decline Selected
                  </button>
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={() =>
                      setConfirmState({
                        kind: 'bulk-delete-requests',
                        reqs: selectedRequestRecords,
                      })
                    }
                    className={`${UI_BTN_SECONDARY_CLS} min-h-[34px] text-xs px-3 py-1`}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedReqIds(new Set())}
                    className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] px-2 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          {filteredRequests.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<Mail className="w-5 h-5" aria-hidden="true" />}
                title="No matching sign-up requests"
                description="Try switching the status tab, batch filter, or search term."
              />
            </div>
          ) : (
            <>
              {/* Desktop Data Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      <th className="w-10 px-4 py-2.5">
                        <input
                          type="checkbox"
                          aria-label="Select all requests on this page"
                          checked={allPagedReqsSelected}
                          onChange={toggleAllPagedReqs}
                          className="w-4 h-4 rounded accent-[var(--accent-primary)] cursor-pointer"
                        />
                      </th>
                      <th className="px-3 py-2.5">Applicant</th>
                      <th className="px-3 py-2.5">Batch</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Submitted</th>
                      <th className="px-3 py-2.5">Review Note</th>
                      <th className="px-4 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)] text-xs">
                    {pagedRequests.map((req) => {
                      const isBusy = busyId === req.id || bulkBusy;
                      const selected = selectedReqIds.has(req.id);
                      const statusColor =
                        req.status === 'approved'
                          ? 'text-[var(--accent-ink)]'
                          : req.status === 'declined'
                            ? 'text-[var(--danger-ink)]'
                            : 'text-[var(--warning-ink)]';

                      return (
                        <tr
                          key={req.id}
                          className={`hover:bg-[var(--bg-surface-soft)]/60 transition-colors ${
                            selected ? 'bg-[var(--accent-soft)]/30' : ''
                          }`}
                        >
                          <td className="px-4 py-3 align-middle">
                            <input
                              type="checkbox"
                              aria-label={`Select request from ${req.email}`}
                              checked={selected}
                              onChange={() =>
                                setSelectedReqIds((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(req.id)) next.delete(req.id);
                                  else next.add(req.id);
                                  return next;
                                })
                              }
                              className="w-4 h-4 rounded accent-[var(--accent-primary)] cursor-pointer"
                            />
                          </td>
                          <td className="px-3 py-3 align-middle">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] font-mono-tabular text-[11px] font-bold flex items-center justify-center shrink-0">
                                {getInitials(req.displayName, req.email)}
                              </span>
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setInspected({
                                      kind: 'request',
                                      request: req,
                                      approvedMatch: approvedByEmail.get(
                                        normalizeEmail(req.email)
                                      ),
                                    })
                                  }
                                  className="font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-ink)] text-left truncate block max-w-[200px] cursor-pointer"
                                >
                                  {req.displayName}
                                </button>
                                <div className="flex items-center gap-1.5 font-mono-tabular text-[11px] text-[var(--accent-ink)]">
                                  <span className="truncate max-w-[200px]">{req.email}</span>
                                  <button
                                    type="button"
                                    aria-label={`Copy ${req.email}`}
                                    onClick={() => void copyEmailToClipboard(req.email)}
                                    className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
                                  >
                                    {copiedEmail === req.email ? (
                                      <Check className="w-3 h-3 text-[var(--accent-ink)]" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 align-middle font-mono-tabular text-[var(--ink-secondary)] whitespace-nowrap">
                            {req.targetBcs}
                          </td>
                          <td className="px-3 py-3 align-middle whitespace-nowrap">
                            <span className={`font-semibold capitalize ${statusColor}`}>
                              {req.status}
                            </span>
                          </td>
                          <td className="px-3 py-3 align-middle font-mono-tabular text-[var(--ink-muted)] whitespace-nowrap">
                            <div>{formatShortDate(req.createdAt)}</div>
                            <div className="text-[11px]">{formatRelativeTime(req.createdAt)}</div>
                          </td>
                          <td className="px-3 py-3 align-middle min-w-[160px]">
                            <input
                              type="text"
                              maxLength={400}
                              aria-label={`Review note for ${req.email}`}
                              value={reviewNotes[req.id] ?? req.reviewNote ?? ''}
                              onChange={(e) =>
                                setReviewNotes((prev) => ({
                                  ...prev,
                                  [req.id]: e.target.value,
                                }))
                              }
                              placeholder="Add note..."
                              className={`${UI_INPUT_CLS} min-h-[32px] h-8 text-xs px-2.5`}
                            />
                          </td>
                          <td className="px-4 py-3 align-middle text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                title="Inspect details"
                                aria-label={`Inspect request from ${req.email}`}
                                onClick={() =>
                                  setInspected({
                                    kind: 'request',
                                    request: req,
                                    approvedMatch: approvedByEmail.get(
                                      normalizeEmail(req.email)
                                    ),
                                  })
                                }
                                className="w-8 h-8 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center justify-center cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              {req.status !== 'approved' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleApproveRequest(req)}
                                  className={`${UI_BTN_PRIMARY_CLS} min-h-[32px] h-8 px-2.5 py-0 text-xs`}
                                >
                                  Approve
                                </button>
                              )}
                              {req.status !== 'declined' && !isAdminEmail(req.email) && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDeclineRequest(req)}
                                  className={`${UI_BTN_DANGER_CLS} min-h-[32px] h-8 px-2.5 py-0 text-xs`}
                                >
                                  Decline
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isBusy}
                                title="Delete request log"
                                aria-label={`Delete request for ${req.email}`}
                                onClick={() => setConfirmState({ kind: 'delete-request', req })}
                                className="w-8 h-8 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--danger-border)] hover:bg-[var(--danger-bg)] text-[var(--ink-muted)] hover:text-[var(--danger-ink)] inline-flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden divide-y divide-[var(--border-hairline)]">
                {pagedRequests.map((req) => {
                  const isBusy = busyId === req.id || bulkBusy;
                  const statusColor =
                    req.status === 'approved'
                      ? 'text-[var(--accent-ink)]'
                      : req.status === 'declined'
                        ? 'text-[var(--danger-ink)]'
                        : 'text-[var(--warning-ink)]';

                  return (
                    <div key={req.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            aria-label={`Select request from ${req.email}`}
                            checked={selectedReqIds.has(req.id)}
                            onChange={() =>
                              setSelectedReqIds((prev) => {
                                const next = new Set(prev);
                                if (next.has(req.id)) next.delete(req.id);
                                else next.add(req.id);
                                return next;
                              })
                            }
                            className="w-4 h-4 mt-1 rounded accent-[var(--accent-primary)] cursor-pointer shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                              {req.displayName}
                            </div>
                            <div className="text-xs font-mono-tabular text-[var(--accent-ink)] break-all">
                              {req.email}
                            </div>
                            <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 font-mono-tabular">
                              <span className={`font-semibold capitalize ${statusColor}`}>
                                {req.status}
                              </span>{' '}
                              · {req.targetBcs} · {formatRelativeTime(req.createdAt)}
                            </div>
                          </div>
                        </div>
                      </div>
                      {req.note && (
                        <p className="text-xs text-[var(--ink-secondary)] bg-[var(--bg-surface-soft)] px-3 py-2 rounded-lg border border-[var(--border-hairline)]">
                          {req.note}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setInspected({
                              kind: 'request',
                              request: req,
                              approvedMatch: approvedByEmail.get(normalizeEmail(req.email)),
                            })
                          }
                          className={`${UI_BTN_SECONDARY_CLS} min-h-[36px] text-xs px-3 py-1`}
                        >
                          Inspect
                        </button>
                        {req.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleApproveRequest(req)}
                            className={`${UI_BTN_PRIMARY_CLS} min-h-[36px] text-xs px-3 py-1`}
                          >
                            Approve
                          </button>
                        )}
                        {req.status !== 'declined' && !isAdminEmail(req.email) && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDeclineRequest(req)}
                            className={`${UI_BTN_DANGER_CLS} min-h-[36px] text-xs px-3 py-1`}
                          >
                            Decline
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <AdminPagination
                page={reqPage}
                pageSize={reqPageSize}
                totalItems={filteredRequests.length}
                onPageChange={setReqPage}
                onPageSizeChange={(size) => {
                  setReqPageSize(size);
                  setReqPage(1);
                }}
              />
            </>
          )}
        </SectionCard>
      )}

      {/* ==================== USERS & ALLOWLIST TAB ==================== */}
      {activeTab === 'users' && (
        <SectionCard padded={false}>
          <div className="px-4 sm:px-5 py-4 border-b border-[var(--border-hairline)] space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                  <Search
                    className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    aria-label="Search allowlisted users"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name, email, approver..."
                    className={`${UI_INPUT_CLS} pl-8 text-xs min-h-[36px] sm:h-9`}
                  />
                </div>
                <select
                  aria-label="Filter users by role"
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value as UserRoleFilter)}
                  className={`${UI_SELECT_CLS} text-xs min-h-[36px] sm:h-9`}
                >
                  <option value="all">All Roles</option>
                  <option value="admin">Administrators</option>
                  <option value="candidate">Candidates</option>
                </select>
                <select
                  aria-label="Filter users by target BCS batch"
                  value={userBatchFilter}
                  onChange={(e) => setUserBatchFilter(e.target.value)}
                  className={`${UI_SELECT_CLS} text-xs min-h-[36px] sm:h-9`}
                >
                  <option value="all">All Batches</option>
                  {analytics.userBatches.map((batch) => (
                    <option key={batch} value={batch}>
                      {batch}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Sort users"
                  value={userSort}
                  onChange={(e) => setUserSort(e.target.value as UserSort)}
                  className={`${UI_SELECT_CLS} text-xs min-h-[36px] sm:h-9`}
                >
                  <option value="updated">Recently updated</option>
                  <option value="joined">Newest joined</option>
                  <option value="name">Name A–Z</option>
                  <option value="email">Email A–Z</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {filteredUsers.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => exportUsersCsv(filteredUsers)}
                      className={`${UI_BTN_SECONDARY_CLS} min-h-[36px] h-9 text-xs px-3 py-1`}
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportUsersJson(filteredUsers, adminEmail)}
                      className={`${UI_BTN_SECONDARY_CLS} min-h-[36px] h-9 text-xs px-3 py-1`}
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>JSON</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {selectedUserRecords.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)] text-xs">
                <span className="font-semibold text-[var(--ink-primary)] font-mono-tabular">
                  {selectedUserRecords.length} candidate(s) selected
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={() =>
                      setConfirmState({
                        kind: 'bulk-revoke-users',
                        users: selectedUserRecords,
                      })
                    }
                    className={`${UI_BTN_DANGER_CLS} min-h-[34px] text-xs px-3 py-1`}
                  >
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Revoke Selected</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedUserIds(new Set())}
                    className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] px-2 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          {filteredUsers.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<Users className="w-5 h-5" aria-hidden="true" />}
                title="No matching users"
                description="Adjust your filters or add a new Gmail account to the allowlist."
                action={
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(true)}
                    className={`${UI_BTN_PRIMARY_CLS} text-xs`}
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add / Bulk Import</span>
                  </button>
                }
              />
            </div>
          ) : (
            <>
              {/* Desktop Data Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      <th className="w-10 px-4 py-2.5">
                        <input
                          type="checkbox"
                          aria-label="Select all removable users on this page"
                          checked={allPagedUsersSelected}
                          onChange={toggleAllPagedUsers}
                          disabled={selectablePagedUsers.length === 0}
                          className="w-4 h-4 rounded accent-[var(--accent-primary)] cursor-pointer disabled:opacity-40"
                        />
                      </th>
                      <th className="px-3 py-2.5">User</th>
                      <th className="px-3 py-2.5">Role</th>
                      <th className="px-3 py-2.5">Target Batch</th>
                      <th className="px-3 py-2.5">Approved By</th>
                      <th className="px-3 py-2.5">Joined / Updated</th>
                      <th className="px-4 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)] text-xs">
                    {pagedUsers.map((entry) => {
                      const admin = isAdminEmail(entry.email);
                      const selected = selectedUserIds.has(entry.id);
                      const linkedReq = requestByEmail.get(normalizeEmail(entry.email));
                      return (
                        <tr
                          key={entry.id}
                          className={`hover:bg-[var(--bg-surface-soft)]/60 transition-colors ${
                            selected ? 'bg-[var(--accent-soft)]/30' : ''
                          }`}
                        >
                          <td className="px-4 py-3 align-middle">
                            <input
                              type="checkbox"
                              disabled={admin}
                              aria-label={
                                admin
                                  ? `${entry.email} is a protected administrator`
                                  : `Select ${entry.email}`
                              }
                              checked={!admin && selected}
                              onChange={() =>
                                setSelectedUserIds((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(entry.id)) next.delete(entry.id);
                                  else next.add(entry.id);
                                  return next;
                                })
                              }
                              className="w-4 h-4 rounded accent-[var(--accent-primary)] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                            />
                          </td>
                          <td className="px-3 py-3 align-middle">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] font-mono-tabular text-[11px] font-bold flex items-center justify-center shrink-0">
                                {getInitials(entry.displayName, entry.email)}
                              </span>
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setInspected({
                                      kind: 'user',
                                      user: entry,
                                      requestMatch: linkedReq,
                                    })
                                  }
                                  className="font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-ink)] text-left truncate block max-w-[220px] cursor-pointer"
                                >
                                  {entry.displayName}
                                </button>
                                <div className="flex items-center gap-1.5 font-mono-tabular text-[11px] text-[var(--accent-ink)]">
                                  <span className="truncate max-w-[220px]">{entry.email}</span>
                                  <button
                                    type="button"
                                    aria-label={`Copy ${entry.email}`}
                                    onClick={() => void copyEmailToClipboard(entry.email)}
                                    className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
                                  >
                                    {copiedEmail === entry.email ? (
                                      <Check className="w-3 h-3 text-[var(--accent-ink)]" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 align-middle whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                admin ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-secondary)]'
                              }`}
                            >
                              {admin && <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />}
                              {admin ? 'Admin' : 'Candidate'}
                            </span>
                          </td>
                          <td className="px-3 py-3 align-middle font-mono-tabular text-[var(--ink-secondary)] whitespace-nowrap">
                            {entry.targetBcs}
                          </td>
                          <td className="px-3 py-3 align-middle font-mono-tabular text-[var(--ink-muted)]">
                            <div className="truncate max-w-[180px]">{entry.approvedBy}</div>
                            <div className="text-[11px]">
                              {linkedReq ? 'Via sign-up request' : 'Direct allowlist'}
                            </div>
                          </td>
                          <td className="px-3 py-3 align-middle font-mono-tabular text-[var(--ink-muted)] whitespace-nowrap">
                            <div>{formatShortDate(entry.createdAt)}</div>
                            <div className="text-[11px]">Upd. {formatRelativeTime(entry.updatedAt)}</div>
                          </td>
                          <td className="px-4 py-3 align-middle text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                title="Inspect user profile"
                                aria-label={`Inspect ${entry.email}`}
                                onClick={() =>
                                  setInspected({
                                    kind: 'user',
                                    user: entry,
                                    requestMatch: linkedReq,
                                  })
                                }
                                className="w-8 h-8 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center justify-center cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                title="Edit user profile"
                                aria-label={`Edit ${entry.email}`}
                                onClick={() => setEditingUser(entry)}
                                className="w-8 h-8 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center justify-center cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              {admin ? (
                                <span className="text-[11px] text-[var(--ink-muted)] px-1.5">
                                  Protected
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={bulkBusy || busyId === entry.id}
                                  onClick={() =>
                                    setConfirmState({ kind: 'revoke-user', user: entry })
                                  }
                                  className={`${UI_BTN_DANGER_CLS} min-h-[32px] h-8 px-2.5 py-0 text-xs`}
                                >
                                  Revoke
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden divide-y divide-[var(--border-hairline)]">
                {pagedUsers.map((entry) => {
                  const admin = isAdminEmail(entry.email);
                  const linkedReq = requestByEmail.get(normalizeEmail(entry.email));
                  return (
                    <div key={entry.id} className="p-4 space-y-2.5">
                      <div className="flex items-start gap-2.5 min-w-0">
                        {!admin && (
                          <input
                            type="checkbox"
                            aria-label={`Select ${entry.email}`}
                            checked={selectedUserIds.has(entry.id)}
                            onChange={() =>
                              setSelectedUserIds((prev) => {
                                const next = new Set(prev);
                                if (next.has(entry.id)) next.delete(entry.id);
                                else next.add(entry.id);
                                return next;
                              })
                            }
                            className="w-4 h-4 mt-1 rounded accent-[var(--accent-primary)] cursor-pointer shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 text-sm">
                            <span className="font-semibold text-[var(--ink-primary)]">
                              {entry.displayName}
                            </span>
                            <span className="text-xs font-semibold text-[var(--accent-ink)]">
                              {admin ? 'Admin' : entry.targetBcs}
                            </span>
                          </div>
                          <div className="text-xs font-mono-tabular text-[var(--accent-ink)] break-all">
                            {entry.email}
                          </div>
                          <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)] mt-0.5">
                            Joined {formatShortDate(entry.createdAt)} · By {entry.approvedBy}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setInspected({
                              kind: 'user',
                              user: entry,
                              requestMatch: linkedReq,
                            })
                          }
                          className={`${UI_BTN_SECONDARY_CLS} min-h-[34px] text-xs px-3 py-1`}
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingUser(entry)}
                          className={`${UI_BTN_SECONDARY_CLS} min-h-[34px] text-xs px-3 py-1`}
                        >
                          Edit
                        </button>
                        {!admin && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({ kind: 'revoke-user', user: entry })
                            }
                            className={`${UI_BTN_DANGER_CLS} min-h-[34px] text-xs px-3 py-1`}
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <AdminPagination
                page={userPage}
                pageSize={userPageSize}
                totalItems={filteredUsers.length}
                onPageChange={setUserPage}
                onPageSizeChange={(size) => {
                  setUserPageSize(size);
                  setUserPage(1);
                }}
              />
            </>
          )}
        </SectionCard>
      )}

      {/* ==================== AUDIT LOG TAB ==================== */}
      {activeTab === 'audit' && (
        <SectionCard padded={false}>
          <div className="px-4 sm:px-5 py-4 border-b border-[var(--border-hairline)] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                <Search
                  className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  aria-label="Search audit logs"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Search actor, target, summary..."
                  className={`${UI_INPUT_CLS} pl-8 text-xs min-h-[36px] sm:h-9`}
                />
              </div>
              <select
                aria-label="Filter audit events by action type"
                value={auditFilter}
                onChange={(e) => setAuditFilter(e.target.value as AuditFilter)}
                className={`${UI_SELECT_CLS} text-xs min-h-[36px] sm:h-9`}
              >
                <option value="all">All Actions</option>
                <option value="approve_user">Approved</option>
                <option value="pre_approve_user">Pre-Approved / Updated</option>
                <option value="decline_user">Declined</option>
                <option value="revoke_user">Revoked</option>
                <option value="delete_request">Deleted Request</option>
              </select>
            </div>
            {filteredAuditLogs.length > 0 && (
              <button
                type="button"
                onClick={() => exportAuditLogsCsv(filteredAuditLogs)}
                className={`${UI_BTN_SECONDARY_CLS} min-h-[36px] h-9 text-xs px-3 py-1`}
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            )}
          </div>

          {auditError ? (
            <div className="p-5">
              <StatusBanner tone="danger" message={auditError} />
            </div>
          ) : filteredAuditLogs.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<History className="w-5 h-5" aria-hidden="true" />}
                title="No matching audit events"
                description="Administrative actions are logged here automatically in an append-only history."
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      <th className="px-4 py-2.5">Timestamp</th>
                      <th className="px-3 py-2.5">Action</th>
                      <th className="px-3 py-2.5">Summary</th>
                      <th className="px-3 py-2.5">Actor</th>
                      <th className="px-4 py-2.5">Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)] text-xs">
                    {pagedAuditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[var(--bg-surface-soft)]/60">
                        <td className="px-4 py-3 font-mono-tabular text-[var(--ink-muted)] whitespace-nowrap">
                          {formatTimestamp(log.createdAt)}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className={`font-semibold ${getAuditActionTone(log.action)}`}>
                            {formatAuditActionLabel(log.action)}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-[var(--ink-primary)] max-w-md break-words">
                          {log.summary}
                        </td>
                        <td className="px-3 py-3 font-mono-tabular text-[var(--ink-secondary)] whitespace-nowrap">
                          {log.actorEmail}
                        </td>
                        <td className="px-4 py-3 font-mono-tabular text-[var(--accent-ink)] whitespace-nowrap">
                          {log.targetEmail || log.targetId}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <AdminPagination
                page={auditPage}
                pageSize={auditPageSize}
                totalItems={filteredAuditLogs.length}
                pageSizeOptions={[15, 30, 60]}
                onPageChange={setAuditPage}
                onPageSizeChange={(size) => {
                  setAuditPageSize(size);
                  setAuditPage(1);
                }}
              />
            </>
          )}
        </SectionCard>
      )}

      {/* ==================== SYSTEM HEALTH TAB ==================== */}
      {activeTab === 'system' && (
        <div className="space-y-5">
          {healthError && (
            <StatusBanner
              tone="danger"
              title="Diagnostics probe failed"
              message={healthError}
            />
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <KpiMetricCard
              label="Server Status"
              value={healthData ? healthData.status.toUpperCase() : '—'}
              detail={
                healthData?.timestamp
                  ? `Checked ${new Date(healthData.timestamp).toLocaleTimeString()}`
                  : 'Waiting for probe'
              }
              tone={
                healthData?.status === 'healthy'
                  ? 'accent'
                  : healthData?.status === 'degraded'
                    ? 'warning'
                    : 'neutral'
              }
              icon={<Activity className="w-4 h-4" aria-hidden="true" />}
            />
            <KpiMetricCard
              label="Uptime"
              value={healthData?.runtime ? formatUptime(healthData.runtime.uptimeSeconds) : '—'}
              detail={healthData?.runtime?.nodeVersion ? `Node ${healthData.runtime.nodeVersion}` : 'Runtime version'}
              tone="info"
              icon={<Clock className="w-4 h-4" aria-hidden="true" />}
            />
            <KpiMetricCard
              label="Heap Memory"
              value={healthData?.runtime ? `${healthData.runtime.heapUsedMb} MB` : '—'}
              detail={
                healthData?.runtime
                  ? `${healthData.runtime.rssMb} MB resident (RSS)`
                  : 'Process memory'
              }
              tone="neutral"
              icon={<Server className="w-4 h-4" aria-hidden="true" />}
            />
            <KpiMetricCard
              label="MongoDB Latency"
              value={
                mongoService?.status === 'connected'
                  ? `${mongoService.latencyMs ?? 0} ms`
                  : mongoService?.configured
                    ? 'Error'
                    : 'Off'
              }
              detail={
                mongoService?.configured
                  ? `Status: ${mongoService.status}`
                  : 'Optional mirror not configured'
              }
              tone={
                mongoService?.status === 'connected'
                  ? 'accent'
                  : mongoService?.configured
                    ? 'danger'
                    : 'neutral'
              }
              icon={<Activity className="w-4 h-4" aria-hidden="true" />}
            />
          </div>

          <SectionCard
            title="Integration Readiness Matrix"
            subtitle={
              healthRequestId
                ? `Verified via /api/health?detail=1 · Request ID ${healthRequestId}`
                : 'Verified via administrator-authenticated /api/health?detail=1'
            }
            icon={<Server className="w-4 h-4" aria-hidden="true" />}
            padded={false}
            action={
              <button
                type="button"
                disabled={healthLoading}
                onClick={() => void loadHealthDiagnostics()}
                className={`${UI_BTN_SECONDARY_CLS} min-h-[34px] text-xs px-3 py-1`}
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${healthLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{healthLoading ? 'Running...' : 'Re-run Probe'}</span>
              </button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    <th className="px-4 py-2.5">Service</th>
                    <th className="px-3 py-2.5">Configured</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-[var(--ink-primary)]">
                      Firebase Authentication
                    </td>
                    <td className="px-3 py-3 text-[var(--ink-secondary)]">Yes</td>
                    <td className="px-3 py-3 font-semibold capitalize text-[var(--accent-ink)]">
                      {firebaseService?.status || 'Pending'}
                    </td>
                    <td className="px-4 py-3 text-[var(--ink-muted)]">
                      Bearer ID token verification active
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-[var(--ink-primary)]">
                      MongoDB Mirror
                    </td>
                    <td className="px-3 py-3 text-[var(--ink-secondary)]">
                      {mongoService ? (mongoService.configured ? 'Yes' : 'No') : '—'}
                    </td>
                    <td
                      className={`px-3 py-3 font-semibold capitalize ${
                        mongoService?.status === 'connected'
                          ? 'text-[var(--accent-ink)]'
                          : mongoService?.status === 'error'
                            ? 'text-[var(--danger-ink)]'
                            : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {mongoService?.status || 'Pending'}
                    </td>
                    <td className="px-4 py-3 font-mono-tabular text-[var(--ink-muted)]">
                      {mongoService?.latencyMs !== null && mongoService?.latencyMs !== undefined
                        ? `Ping latency ${mongoService.latencyMs} ms`
                        : 'Optional backup mirror'}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-[var(--ink-primary)]">
                      Gemini AI Provider
                    </td>
                    <td className="px-3 py-3 text-[var(--ink-secondary)]">
                      {geminiService ? (geminiService.configured ? 'Yes' : 'No') : '—'}
                    </td>
                    <td
                      className={`px-3 py-3 font-semibold capitalize ${
                        geminiService?.configured
                          ? 'text-[var(--accent-ink)]'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {geminiService?.status || 'Pending'}
                    </td>
                    <td className="px-4 py-3 text-[var(--ink-muted)]">
                      Server-side GEMINI_API_KEY configuration
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-[var(--ink-primary)]">
                      Groq AI Provider
                    </td>
                    <td className="px-3 py-3 text-[var(--ink-secondary)]">
                      {groqService ? (groqService.configured ? 'Yes' : 'No') : '—'}
                    </td>
                    <td
                      className={`px-3 py-3 font-semibold capitalize ${
                        groqService?.configured
                          ? 'text-[var(--accent-ink)]'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {groqService?.status || 'Pending'}
                    </td>
                    <td className="px-4 py-3 text-[var(--ink-muted)]">
                      Server-side GROQ_API_KEY configuration
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      )}

      {/* ==================== MODALS ==================== */}
      <UserDetailModal
        subject={inspected}
        onClose={() => setInspected(null)}
        auditLogs={auditLogs}
        busy={Boolean(busyId) || bulkBusy}
        onApproveRequest={(req, note) => void handleApproveRequest(req, note)}
        onDeclineRequest={(req, note) => void handleDeclineRequest(req, note)}
        onEditUser={(u) => {
          setInspected(null);
          setEditingUser(u);
        }}
        onRevokeUser={(u) => setConfirmState({ kind: 'revoke-user', user: u })}
        onDeleteRequest={(req) => setConfirmState({ kind: 'delete-request', req })}
      />

      <EditUserModal
        user={editingUser}
        saving={editSaving}
        onClose={() => setEditingUser(null)}
        onSave={handleSaveUserEdit}
      />

      <AddUserModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        existingApprovedEmails={existingApprovedEmails}
        onAddSingle={handleAddSingle}
        onAddBulk={handleAddBulk}
      />

      <ConfirmActionModal
        open={Boolean(confirmState && confirmModalCopy)}
        title={confirmModalCopy?.title || ''}
        description={confirmModalCopy?.description || ''}
        confirmLabel={confirmModalCopy?.confirmLabel || 'Confirm'}
        busy={bulkBusy}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => void executeConfirmedAction()}
      />
    </div>
  );
}
