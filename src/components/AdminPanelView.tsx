'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  XCircle,
} from 'lucide-react';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import { useAuth } from '@/src/contexts/AuthContext';
import {
  approveSignupRequest,
  declineSignupRequest,
  deleteSignupRequest,
  preApproveGmailUser,
  revokeApprovedUser,
} from '@/src/lib/bcsStore';
import { ADMIN_EMAIL, assertValidGmail, isValidGmailAddress, normalizeEmail } from '@/src/lib/validation';
import type { ApprovedUserRecord, SignupRequestRecord, SignupRequestStatus } from '@/src/types/bcs';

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
      await deleteSignupRequest(req.id);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Administrator Console · {adminEmail}</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)] mt-1">
            Sign-Up Requests &amp; Access Control
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] mt-0.5">
            Approve or decline Gmail sign-up requests. Approved users can immediately sign in with
            their Google account.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <SurfaceCard hue="amber" className="rounded-xl border p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-[#D6AA5E]">
            <span>Pending Review</span>
            <Clock className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display font-mono-tabular text-2xl font-bold text-[var(--ink-primary)]">
            {counts.pending}
          </div>
          <p className="text-[11px] text-[var(--ink-muted)]">Awaiting your decision</p>
        </SurfaceCard>

        <SurfaceCard hue="emerald" className="rounded-xl border p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--accent-ink)]">
            <span>Approved Users</span>
            <UserCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display font-mono-tabular text-2xl font-bold text-[var(--ink-primary)]">
            {counts.approved}
          </div>
          <p className="text-[11px] text-[var(--ink-muted)]">Active Google login whitelist</p>
        </SurfaceCard>

        <SurfaceCard hue="rose" className="rounded-xl border p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-rose-700 dark:text-[#D2838E]">
            <span>Declined</span>
            <UserX className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display font-mono-tabular text-2xl font-bold text-[var(--ink-primary)]">
            {counts.declined}
          </div>
          <p className="text-[11px] text-[var(--ink-muted)]">Blocked from workspace</p>
        </SurfaceCard>

        <SurfaceCard hue="sky" className="rounded-xl border p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-sky-700 dark:text-[#74AFCB]">
            <span>Total Requests</span>
            <Mail className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display font-mono-tabular text-2xl font-bold text-[var(--ink-primary)]">
            {counts.total}
          </div>
          <p className="text-[11px] text-[var(--ink-muted)]">All Gmail onboarding logs</p>
        </SurfaceCard>
      </div>

      {actionFeedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium ${
            actionFeedback.type === 'success'
              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
              : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-[#D2838E]/60 dark:bg-[#2E2024] dark:text-[#FFE4E6]'
          }`}
        >
          {actionFeedback.text}
        </div>
      )}

      {/* Pre-Approve Gmail Form */}
      <SurfaceCard hue="teal" className="rounded-xl border p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            Pre-Approve a Gmail Address Directly
          </h3>
        </div>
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
              className={`w-full h-10 px-3 rounded-xl border bg-[var(--bg-surface)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 ${
                preApproveInvalid
                  ? 'border-rose-400 dark:border-[#D2838E] focus:ring-rose-500/25 dark:focus:ring-[#D2838E]/40'
                  : 'border-[var(--border-strong)] focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]'
              }`}
            />
            {preApproveInvalid && (
              <p className="text-[11px] text-rose-600 dark:text-[#D2838E] mt-1">Only @gmail.com emails allowed.</p>
            )}
          </div>
          <div className="sm:col-span-3">
            <input
              type="text"
              aria-label="Candidate full name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Full name"
              className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]"
            />
          </div>
          <div className="sm:col-span-2">
            <select
              aria-label="Candidate target BCS batch"
              value={newTargetBcs}
              onChange={(e) => setNewTargetBcs(e.target.value)}
              className="w-full h-10 px-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]"
            >
              <option value="47th BCS">47th BCS</option>
              <option value="48th BCS">48th BCS</option>
              <option value="49th BCS">49th BCS</option>
              <option value="50th BCS">50th BCS</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={preApproving || preApproveInvalid}
              className="w-full h-10 px-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-white dark:text-[#0F191C] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {preApproving ? 'Adding...' : 'Approve Gmail'}
            </button>
          </div>
        </form>
      </SurfaceCard>

      {/* Sign-Up Requests Moderation Queue */}
      <section className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-hairline)] overflow-hidden">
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
                  className={`min-h-[40px] sm:min-h-[32px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white dark:text-[#0F191C]'
                      : 'bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)]'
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
              className="w-full h-10 sm:h-9 pl-8 pr-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:bg-[var(--bg-surface)]"
            />
          </div>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {filteredRequests.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-[var(--ink-muted)]">
              No {filterTab === 'all' ? '' : filterTab} sign-up requests match your filter.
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
                    ? 'text-rose-700 dark:text-[#D2838E]'
                    : 'text-amber-700 dark:text-[#D6AA5E]';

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
                      <p className="text-xs text-[var(--ink-secondary)] bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-1.5">
                        {req.note}
                      </p>
                    )}

                    <div className="text-[11px] text-[var(--ink-muted)]">
                      Submitted {formatTimestamp(req.createdAt)}
                      {req.reviewedBy ? ` · Reviewed by ${req.reviewedBy}` : ''}
                      {req.reviewNote ? ` · "${req.reviewNote}"` : ''}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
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
                      placeholder="Optional review note..."
                      className="h-10 sm:h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 sm:w-44"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      {req.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleApprove(req)}
                          className="h-10 sm:h-9 px-3.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-white dark:text-[#0F191C] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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
                          className="h-10 sm:h-9 px-3.5 rounded-lg border border-rose-200 dark:border-[#D2838E]/55 bg-rose-50 dark:bg-[#2E2024] hover:bg-rose-100 dark:hover:bg-[#7A3542] disabled:opacity-60 text-rose-800 dark:text-[#FFE4E6] dark:hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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
                            className="h-10 sm:h-9 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmAction(null)}
                            className="h-10 sm:h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)] transition-colors cursor-pointer"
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
                          className="h-10 w-10 sm:h-9 sm:w-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-canvas)] text-[var(--ink-muted)] hover:text-rose-700 dark:hover:text-[#D2838E] dark:hover:border-[#D2838E]/60 inline-flex items-center justify-center transition-colors cursor-pointer"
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
      </section>

      {/* Approved Users Whitelist */}
      <section className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-hairline)] overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Approved Google Login Allowlist ({filteredApproved.length})
            </h3>
            <p className="text-xs text-[var(--ink-muted)]">
              These Gmail accounts can connect with Google Sign-In and use the BCS workspace.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {filteredApproved.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-[var(--ink-muted)]">
              No approved Gmail users yet. Approve a sign-up request or pre-approve a Gmail above.
            </div>
          ) : (
            filteredApproved.map((entry) => {
              const isConfirmingRevoke =
                confirmAction?.type === 'revoke' && confirmAction.id === entry.id;
              return (
                <div
                  key={entry.id}
                  className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[var(--bg-surface-soft)]/70"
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

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[11px] text-[var(--ink-muted)]">
                      Approved {formatTimestamp(entry.updatedAt)}
                    </span>
                    {isConfirmingRevoke ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === entry.id}
                          onClick={() => void handleRevoke(entry)}
                          className="h-10 sm:h-8 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white transition-colors cursor-pointer"
                        >
                          Confirm Revoke
                        </button>
                        <button
                          type="button"
                          disabled={busyId === entry.id}
                          onClick={() => setConfirmAction(null)}
                          className="h-10 sm:h-8 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)] transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === entry.id}
                        onClick={() => setConfirmAction({ type: 'revoke', id: entry.id })}
                        className="h-10 sm:h-8 px-3 rounded-lg border border-rose-200 dark:border-[#D2838E]/60 bg-[var(--bg-surface-soft)] dark:bg-[#2E2024] hover:bg-rose-50 dark:hover:bg-[#E11D48] text-xs font-medium text-rose-700 dark:text-[#FFE4E6] dark:hover:text-white transition-colors cursor-pointer"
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
      </section>
    </div>
  );
}
