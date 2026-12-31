'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldAlert,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { AppSettingsButton } from '@/src/components/AppSettingsButton';
import { BrandLogoMark } from '@/src/components/BrandLogo';
import { SiteFooter } from '@/src/components/SiteFooter';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import {
  StatusBanner,
  UI_BTN_DANGER_CLS,
  UI_BTN_PRIMARY_CLS,
  UI_BTN_SECONDARY_CLS,
  UI_INPUT_CLS,
  UI_SELECT_CLS,
} from '@/src/components/ui/WorkspacePrimitives';
import { useAuth } from '@/src/contexts/AuthContext';
import { submitSignupRequest } from '@/src/lib/bcsStore';

export function AccessStatusGate() {
  const {
    user,
    accessStatus,
    signupRequest,
    authError,
    signOutUser,
    refreshAccessStatus,
    resendVerificationEmail,
  } = useAuth();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [targetBcs, setTargetBcs] = useState('47th BCS');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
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
    setResendFeedback(null);
    try {
      await refreshAccessStatus();
    } finally {
      setRefreshing(false);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    setResendFeedback(null);
    try {
      await resendVerificationEmail();
      setResendFeedback({
        type: 'success',
        text: `Verification link resent to ${email}. Check your inbox or spam folder.`,
      });
    } catch (err) {
      setResendFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not resend verification email.',
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bcs-ambient-canvas text-[var(--ink-primary)] p-3 sm:p-6 flex flex-col justify-between gap-6">
      <div className="flex-1 flex items-center justify-center">
        <div className="max-w-lg w-full space-y-4">
          <div className="flex items-center justify-between px-1 gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogoMark size={38} className="rounded-xl shrink-0" />
              <div>
                <div className="font-display text-base font-bold text-[var(--ink-primary)] leading-tight">
                  Job Assistant
                </div>
                <div className="text-[11px] font-medium text-[var(--accent-ink)]">
                  Access Verification
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <AppSettingsButton variant="compact" />
              <button
                type="button"
                onClick={signOutUser}
                className="min-h-[40px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--danger-border)]/45 bg-[var(--bg-surface)] hover:bg-[var(--danger-bg)] hover:border-[var(--danger-border)] text-xs font-semibold text-[var(--danger-ink)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </div>

          {authError ? (
            <StatusBanner
              tone="danger"
              message={authError}
              action={
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--danger-border)] bg-[var(--bg-surface)] text-[11px] font-semibold text-[var(--danger-ink)] cursor-pointer shrink-0"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{refreshing ? 'Retrying...' : 'Retry'}</span>
                </button>
              }
            />
          ) : null}

          {accessStatus === 'unverified_email' && (
            <SurfaceCard hue="neutral" className="rounded-2xl border p-6 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-[var(--info-bg)] border border-[var(--info-border)]/45 text-[var(--info-ink)] flex items-center justify-center">
                <MailCheck className="w-5 h-5" aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Verify Your Gmail Inbox
                </h1>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  We need to confirm{' '}
                  <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                    {email}
                  </span>{' '}
                  before checking admin approval. Open the verification email in your Gmail inbox
                  (check spam/junk too), click the link, then refresh below.
                </p>
              </div>

              {resendFeedback && (
                <StatusBanner
                  tone={resendFeedback.type === 'success' ? 'success' : 'danger'}
                  message={resendFeedback.text}
                />
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className={UI_BTN_PRIMARY_CLS}
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{refreshing ? 'Checking...' : "I've Verified — Check Status"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={resending}
                  className={UI_BTN_SECONDARY_CLS}
                >
                  <span>{resending ? 'Sending...' : 'Resend Link'}</span>
                </button>
              </div>
            </SurfaceCard>
          )}

          {accessStatus === 'pending' && (
            <SurfaceCard hue="neutral" className="rounded-2xl border p-6 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-[var(--warning-bg)] border border-[var(--warning-border)]/45 text-[var(--warning-ink)] flex items-center justify-center">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Approval Pending
                </h1>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  Signed in as{' '}
                  <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                    {email}
                  </span>
                  . Your account is waiting for administrator approval. Once approved, you can log
                  in with your password or Google.
                </p>
              </div>

              {signupRequest && (
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] p-3.5 text-xs text-[var(--ink-secondary)] space-y-1">
                  <div>
                    <span className="font-semibold text-[var(--ink-primary)]">Applicant:</span>{' '}
                    {signupRequest.displayName}
                  </div>
                  <div>
                    <span className="font-semibold text-[var(--ink-primary)]">Target Cycle:</span>{' '}
                    {signupRequest.targetBcs}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className={UI_BTN_PRIMARY_CLS}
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
                  className={UI_BTN_SECONDARY_CLS}
                >
                  Switch Account
                </button>
              </div>
            </SurfaceCard>
          )}

          {accessStatus === 'declined' && (
            <SurfaceCard hue="neutral" className="rounded-2xl border p-6 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-[var(--danger-bg)] border border-[var(--danger-border)]/45 text-[var(--danger-ink)] flex items-center justify-center">
                <XCircle className="w-5 h-5" aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Access Request Declined
                </h1>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  The sign-up request for{' '}
                  <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                    {email}
                  </span>{' '}
                  was declined by the administrator.
                </p>
                {signupRequest?.reviewNote && (
                  <StatusBanner
                    tone="danger"
                    title="Admin Note"
                    message={signupRequest.reviewNote}
                    className="mt-2"
                  />
                )}
              </div>

              <button
                type="button"
                onClick={signOutUser}
                className={UI_BTN_DANGER_CLS}
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign out &amp; Use Another Account</span>
              </button>
            </SurfaceCard>
          )}

          {accessStatus === 'not_gmail' && (
            <SurfaceCard hue="neutral" className="rounded-2xl border p-6 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-[var(--danger-bg)] border border-[var(--danger-border)]/45 text-[var(--danger-ink)] flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Only @gmail.com Accounts Allowed
                </h1>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  Signed in with{' '}
                  <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                    {email || 'an unsupported account'}
                  </span>
                  . Only{' '}
                  <span className="font-mono font-semibold text-[var(--accent-ink)]">
                    @gmail.com
                  </span>{' '}
                  accounts are permitted.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={signOutUser}
                  className={UI_BTN_PRIMARY_CLS}
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign out &amp; Switch to Gmail</span>
                </button>
                <Link href="/signup" className={UI_BTN_SECONDARY_CLS}>
                  Open Sign-Up Page
                </Link>
              </div>
            </SurfaceCard>
          )}

          {accessStatus === 'unregistered' && (
            <SurfaceCard hue="neutral" className="rounded-2xl border p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
                  <UserPlus className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h1 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                    Request Workspace Approval
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5">
                    <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                      {email}
                    </span>{' '}
                    requires administrator approval before accessing the workspace.
                  </p>
                </div>
              </div>

              {submitError ? <StatusBanner tone="danger" message={submitError} /> : null}

              <form onSubmit={handleRequestSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="gate-name"
                    className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1"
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
                    className={UI_INPUT_CLS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="gate-bcs"
                    className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1"
                  >
                    Target BCS
                  </label>
                  <select
                    id="gate-bcs"
                    value={targetBcs}
                    onChange={(e) => setTargetBcs(e.target.value)}
                    className={`w-full ${UI_SELECT_CLS}`}
                  >
                    <option value="47th BCS">47th BCS</option>
                    <option value="48th BCS">48th BCS</option>
                    <option value="49th BCS">49th BCS</option>
                    <option value="50th BCS">50th BCS</option>
                    <option value="51st BCS">51st BCS</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="gate-note"
                    className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1"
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
                    className={UI_INPUT_CLS}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={signOutUser}
                    className={UI_BTN_SECONDARY_CLS}
                  >
                    Use Another Account
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className={UI_BTN_PRIMARY_CLS}
                  >
                    <span>{submitting ? 'Submitting...' : 'Submit Approval Request'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </SurfaceCard>
          )}
        </div>
      </div>
      <div className="max-w-3xl w-full mx-auto">
        <SiteFooter variant="compact" showHomeLink showSignUpLink />
      </div>
    </div>
  );
}
