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
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Administrator Console · {adminEmail}</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#E8EDEB] mt-1">
            Sign-Up Requests &amp; Access Control
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#B8C7CC] mt-0.5">
            Approve or decline Gmail sign-up requests. Approved users can immediately sign in with
            their Google account.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <SurfaceCard hue="amber" className="rounded-2xl border p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-[#FFC010]">
            <span>Pending Review</span>
            <Clock className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display font-mono-tabular text-2xl font-bold text-slate-900 dark:text-[#E8EDEB]">
            {counts.pending}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-[#8899A0]">Awaiting your decision</p>
        </SurfaceCard>

        <SurfaceCard hue="emerald" className="rounded-2xl border p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-[#00ED64]">
            <span>Approved Users</span>
            <UserCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display font-mono-tabular text-2xl font-bold text-slate-900 dark:text-[#E8EDEB]">
            {counts.approved}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-[#8899A0]">Active Google login whitelist</p>
        </SurfaceCard>

        <SurfaceCard hue="rose" className="rounded-2xl border p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-rose-700 dark:text-[#FB7185]">
            <span>Declined</span>
            <UserX className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display font-mono-tabular text-2xl font-bold text-slate-900 dark:text-[#E8EDEB]">
            {counts.declined}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-[#8899A0]">Blocked from workspace</p>
        </SurfaceCard>

        <SurfaceCard hue="sky" className="rounded-2xl border p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-sky-700 dark:text-[#38BDF8]">
            <span>Total Requests</span>
            <Mail className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display font-mono-tabular text-2xl font-bold text-slate-900 dark:text-[#E8EDEB]">
            {counts.total}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-[#8899A0]">All Gmail onboarding logs</p>
        </SurfaceCard>
      </div>

      {actionFeedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium ${
            actionFeedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-[#00684A] dark:bg-[#023430] dark:text-[#E3FCF7]'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-[#FB7185]/60 dark:bg-[#2D1419] dark:text-[#FFE4E6]'
          }`}
        >
          {actionFeedback.text}
        </div>
      )}

      {/* Pre-Approve Gmail Form */}
      <SurfaceCard hue="teal" className="rounded-2xl border p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-teal-700 dark:text-[#00ED64]" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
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
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="aspirant@gmail.com"
              className={`w-full h-10 px-3 rounded-xl border bg-white dark:bg-[#112733] text-sm text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] focus:outline-none focus:ring-2 ${
                preApproveInvalid
                  ? 'border-rose-300 dark:border-[#FB7185] focus:ring-rose-500/25 dark:focus:ring-[#FB7185]/40'
                  : 'border-slate-200 dark:border-[#244252] focus:ring-emerald-500/30 dark:focus:ring-[#00ED64]/40 dark:focus:border-[#00ED64]'
              }`}
            />
            {preApproveInvalid && (
              <p className="text-[11px] text-rose-600 dark:text-[#FB7185] mt-1">Only @gmail.com emails allowed.</p>
            )}
          </div>
          <div className="sm:col-span-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Full name"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-[#244252] bg-white dark:bg-[#112733] text-sm text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-[#00ED64]/40 dark:focus:border-[#00ED64]"
            />
          </div>
          <div className="sm:col-span-2">
            <select
              value={newTargetBcs}
              onChange={(e) => setNewTargetBcs(e.target.value)}
              className="w-full h-10 px-2.5 rounded-xl border border-slate-200 dark:border-[#244252] bg-white dark:bg-[#112733] text-sm text-slate-900 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-[#00ED64]/40 dark:focus:border-[#00ED64]"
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
              className="w-full h-10 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-60 text-white dark:text-[#001E2B] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {preApproving ? 'Adding...' : 'Approve Gmail'}
            </button>
          </div>
        </form>
      </SurfaceCard>

      {/* Sign-Up Requests Moderation Queue */}
      <section className="bg-white dark:bg-[#0B2230] rounded-2xl border border-slate-200/85 dark:border-[#1C3442] shadow-2xs dark:shadow-none overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-slate-200/75 dark:border-[#1C3442] flex flex-col md:flex-row md:items-center justify-between gap-3">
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
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-700 dark:bg-[#00ED64] text-white dark:text-[#001E2B]'
                      : 'bg-slate-100 dark:bg-[#112733] dark:border dark:border-[#244252] text-slate-600 dark:text-[#B8C7CC] hover:bg-slate-200/70 dark:hover:bg-[#18384A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search
              className="w-3.5 h-3.5 text-slate-400 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search email or name..."
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 dark:border-[#244252] bg-slate-50/70 dark:bg-[#112733] text-xs text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-[#00ED64]/40 focus:bg-white dark:focus:bg-[#112733]"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-200/75 dark:divide-[#1C3442]">
          {filteredRequests.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-[#8899A0]">
              No {filterTab === 'all' ? '' : filterTab} sign-up requests match your filter.
            </div>
          ) : (
            filteredRequests.map((req) => {
              const isBusy = busyId === req.id;
              const statusBadge =
                req.status === 'approved'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-[#023430] dark:text-[#00ED64] dark:border-[#00684A]'
                  : req.status === 'declined'
                    ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-[#2D1419] dark:text-[#FB7185] dark:border-[#FB7185]/60'
                    : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-[#29200A] dark:text-[#FFC010] dark:border-[#FFC010]/60';

              return (
                <div
                  key={req.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-[#112733]/70 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
                        {req.displayName}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border capitalize ${statusBadge}`}
                      >
                        {req.status}
                      </span>
                      <span className="text-xs font-mono-tabular text-slate-500 dark:text-[#8899A0]">
                        {req.targetBcs}
                      </span>
                    </div>

                    <div className="text-xs sm:text-sm font-mono-tabular text-emerald-800 dark:text-[#00ED64] break-all">
                      {req.email}
                    </div>

                    {req.note && (
                      <p className="text-xs text-slate-600 dark:text-[#B8C7CC] bg-slate-50 dark:bg-[#112733] border border-slate-200/70 dark:border-[#244252] rounded-lg px-2.5 py-1.5">
                        {req.note}
                      </p>
                    )}

                    <div className="text-[11px] text-slate-400 dark:text-[#8899A0]">
                      Submitted {formatTimestamp(req.createdAt)}
                      {req.reviewedBy ? ` · Reviewed by ${req.reviewedBy}` : ''}
                      {req.reviewNote ? ` · "${req.reviewNote}"` : ''}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                    <input
                      type="text"
                      maxLength={400}
                      value={reviewNotes[req.id] ?? ''}
                      onChange={(e) =>
                        setReviewNotes((prev) => ({
                          ...prev,
                          [req.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional review note..."
                      className="h-9 px-3 rounded-xl border border-slate-200 dark:border-[#244252] bg-white dark:bg-[#112733] text-xs text-slate-800 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] focus:outline-none focus:ring-2 focus:ring-emerald-500/25 dark:focus:ring-[#00ED64]/40 sm:w-44"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      {req.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleApprove(req)}
                          className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-60 text-white dark:text-[#001E2B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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
                          className="h-9 px-3.5 rounded-xl border border-rose-200 dark:border-[#FB7185]/60 bg-rose-50 dark:bg-[#2D1419] hover:bg-rose-100 dark:hover:bg-[#E11D48] disabled:opacity-60 text-rose-800 dark:text-[#FFE4E6] dark:hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Decline</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        title="Delete request log"
                        aria-label={`Delete request for ${req.email}`}
                        onClick={() => handleDeleteRequest(req)}
                        className="h-9 w-9 rounded-xl border border-slate-200 dark:border-[#244252] bg-white dark:bg-[#112733] hover:bg-slate-100 dark:hover:bg-[#2D1419] text-slate-500 dark:text-[#8899A0] hover:text-rose-700 dark:hover:text-[#FB7185] dark:hover:border-[#FB7185]/60 inline-flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Approved Users Whitelist */}
      <section className="bg-white dark:bg-[#0B2230] rounded-2xl border border-slate-200/85 dark:border-[#1C3442] shadow-2xs dark:shadow-none overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/75 dark:border-[#1C3442] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
              Approved Google Login Allowlist ({filteredApproved.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#8899A0]">
              These Gmail accounts can connect with Google Sign-In and use the BCS workspace.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200/75 dark:divide-[#1C3442]">
          {filteredApproved.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-slate-500 dark:text-[#8899A0]">
              No approved Gmail users yet. Approve a sign-up request or pre-approve a Gmail above.
            </div>
          ) : (
            filteredApproved.map((entry) => (
              <div
                key={entry.id}
                className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50/60 dark:hover:bg-[#112733]/70"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
                      {entry.displayName}
                    </span>
                    <span className="text-xs font-mono-tabular text-slate-500 dark:text-[#8899A0]">
                      {entry.targetBcs}
                    </span>
                  </div>
                  <div className="text-xs font-mono-tabular text-emerald-800 dark:text-[#00ED64] truncate">
                    {entry.email}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] text-slate-400 dark:text-[#8899A0]">
                    Approved {formatTimestamp(entry.updatedAt)}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === entry.id}
                    onClick={() => handleRevoke(entry)}
                    className="h-8 px-3 rounded-lg border border-rose-200 dark:border-[#FB7185]/60 bg-white dark:bg-[#2D1419] hover:bg-rose-50 dark:hover:bg-[#E11D48] text-xs font-medium text-rose-700 dark:text-[#FFE4E6] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Revoke Access
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
