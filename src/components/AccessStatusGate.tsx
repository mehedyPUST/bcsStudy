'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  GraduationCap,
  LogOut,
  RefreshCw,
  ShieldAlert,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import { ThemeToggle } from '@/src/components/ThemeToggle';
import { useAuth } from '@/src/contexts/AuthContext';
import { submitSignupRequest } from '@/src/lib/bcsStore';

export function AccessStatusGate() {
  const {
    user,
    accessStatus,
    signupRequest,
    signOutUser,
    refreshAccessStatus,
  } = useAuth();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [targetBcs, setTargetBcs] = useState('47th BCS');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const email = user?.email || '';

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      await submitSignupRequest({
        email,
        displayName: displayName.trim() || 'BCS Aspirant',
        targetBcs,
        note,
      });
      await refreshAccessStatus();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not submit request.';
      setSubmitError(
        msg.includes('Missing or insufficient permissions')
          ? 'A request for this Gmail already exists. Refresh status or wait for admin review.'
          : msg
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshAccessStatus();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen bcs-ambient-canvas text-slate-900 dark:text-white p-4 sm:p-6 flex items-center justify-center">
      <div className="max-w-lg w-full space-y-4">
        <div className="flex items-center justify-between px-1 gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:bg-none dark:bg-white text-white dark:text-black flex items-center justify-center shadow-sm dark:shadow-none">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <div className="font-display text-base font-bold text-slate-900 dark:text-white leading-tight">
                BCS Prep Desk
              </div>
              <div className="text-[11px] font-medium text-emerald-700 dark:text-white/70">
                Access Verification
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle variant="compact" />
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black hover:bg-rose-50 dark:hover:bg-white/10 hover:border-rose-200 dark:hover:border-white hover:text-rose-700 dark:hover:text-white text-xs font-medium text-slate-600 dark:text-white/80 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>

        {accessStatus === 'pending' && (
          <SurfaceCard
            hue="amber"
            className="rounded-2xl border ring-1 ring-inset ring-white/80 dark:ring-0 p-6 space-y-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-white border border-amber-200 dark:border-white text-amber-700 dark:text-black flex items-center justify-center">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Approval Pending
              </h1>
              <p className="text-sm text-slate-600 dark:text-white/75 leading-relaxed">
                Signed in as{' '}
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">{email}</span>.
                Your sign-up request is waiting for administrator approval. This screen unlocks
                automatically as soon as your request is approved.
              </p>
            </div>

            {signupRequest && (
              <div className="rounded-xl border border-amber-200/80 dark:border-white/25 bg-white/80 dark:bg-black p-3.5 text-xs text-slate-600 dark:text-white/75 space-y-1">
                <div>
                  <span className="font-semibold text-slate-800 dark:text-white">Applicant:</span>{' '}
                  {signupRequest.displayName}
                </div>
                <div>
                  <span className="font-semibold text-slate-800 dark:text-white">Target Cycle:</span>{' '}
                  {signupRequest.targetBcs}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 dark:bg-white dark:hover:bg-white/90 text-white dark:text-black text-xs font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{refreshing ? 'Checking...' : 'Check Approval Status'}</span>
              </button>
              <button
                type="button"
                onClick={signOutUser}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black hover:bg-slate-50 dark:hover:bg-white/10 text-xs font-medium text-slate-700 dark:text-white cursor-pointer"
              >
                Switch Google Account
              </button>
            </div>
          </SurfaceCard>
        )}

        {accessStatus === 'declined' && (
          <SurfaceCard
            hue="rose"
            className="rounded-2xl border ring-1 ring-inset ring-white/80 dark:ring-0 p-6 space-y-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-white border border-rose-200 dark:border-white text-rose-700 dark:text-black flex items-center justify-center">
              <XCircle className="w-5 h-5" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Access Request Declined
              </h1>
              <p className="text-sm text-slate-600 dark:text-white/75 leading-relaxed">
                The sign-up request for{' '}
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">{email}</span> was
                declined by the administrator.
              </p>
              {signupRequest?.reviewNote && (
                <div className="mt-2 rounded-xl border border-rose-200 dark:border-white/30 bg-white/85 dark:bg-black p-3 text-xs text-rose-900 dark:text-white">
                  <span className="font-semibold">Admin Note:</span> {signupRequest.reviewNote}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-white/90 text-white dark:text-black text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out &amp; Use Another Account</span>
            </button>
          </SurfaceCard>
        )}

        {accessStatus === 'not_gmail' && (
          <SurfaceCard
            hue="rose"
            className="rounded-2xl border ring-1 ring-inset ring-white/80 dark:ring-0 p-6 space-y-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-white border border-rose-200 dark:border-white text-rose-700 dark:text-black flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Only @gmail.com Accounts Allowed
              </h1>
              <p className="text-sm text-slate-600 dark:text-white/75 leading-relaxed">
                You signed in with{' '}
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                  {email || 'an unsupported account'}
                </span>
                . Only verified <span className="font-mono font-semibold">@gmail.com</span>{' '}
                accounts can request access and enter this workspace.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={signOutUser}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-white/90 text-white dark:text-black text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign out &amp; Switch to Gmail</span>
              </button>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black hover:bg-slate-50 dark:hover:bg-white/10 text-xs font-medium text-slate-700 dark:text-white"
              >
                Open Sign-Up Page
              </Link>
            </div>
          </SurfaceCard>
        )}

        {accessStatus === 'unregistered' && (
          <div className="bg-white/95 dark:bg-black backdrop-blur-xl rounded-2xl border border-slate-200/85 dark:border-white/25 ring-1 ring-inset ring-white/75 dark:ring-0 shadow-[0_6px_28px_-14px_rgba(15,23,42,0.09)] dark:shadow-none p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-white border border-emerald-200 dark:border-white text-emerald-700 dark:text-black flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Request Workspace Approval
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-white/75 mt-0.5">
                  <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">{email}</span>{' '}
                  is not approved yet. Place a quick request below for admin review.
                </p>
              </div>
            </div>

            {submitError && (
              <div className="rounded-xl border border-rose-200 dark:border-white/35 bg-rose-50 dark:bg-black p-3 text-xs text-rose-800 dark:text-white flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleRequestSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="gate-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-white mb-1"
                >
                  Full Name
                </label>
                <input
                  id="gate-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-white/30 focus:border-emerald-500 dark:focus:border-white"
                />
              </div>

              <div>
                <label
                  htmlFor="gate-bcs"
                  className="block text-xs font-semibold text-slate-700 dark:text-white mb-1"
                >
                  Target BCS
                </label>
                <select
                  id="gate-bcs"
                  value={targetBcs}
                  onChange={(e) => setTargetBcs(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-white/30 focus:border-emerald-500 dark:focus:border-white"
                >
                  <option value="47th BCS">47th BCS</option>
                  <option value="48th BCS">48th BCS</option>
                  <option value="49th BCS">49th BCS</option>
                  <option value="50th BCS">50th BCS</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="gate-note"
                  className="block text-xs font-semibold text-slate-700 dark:text-white mb-1"
                >
                  Note for Admin (optional)
                </label>
                <input
                  id="gate-note"
                  type="text"
                  maxLength={500}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional note"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-white/30 focus:border-emerald-500 dark:focus:border-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={signOutUser}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black hover:bg-slate-50 dark:hover:bg-white/10 text-xs font-medium text-slate-700 dark:text-white cursor-pointer"
                >
                  Use Another Account
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:bg-none dark:bg-white dark:hover:bg-white/90 disabled:opacity-60 text-white dark:text-black text-xs font-semibold shadow-sm dark:shadow-none cursor-pointer"
                >
                  <span>{submitting ? 'Submitting...' : 'Submit Approval Request'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
