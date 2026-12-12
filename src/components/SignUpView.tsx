'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { AppSettingsButton } from '@/src/components/AppSettingsButton';
import { BrandLogoMark } from '@/src/components/BrandLogo';
import { SiteFooter } from '@/src/components/SiteFooter';
import {
  StatusBanner,
  UI_BTN_PRIMARY_CLS,
  UI_BTN_SECONDARY_CLS,
  UI_INPUT_CLS,
  UI_SELECT_CLS,
  UI_TEXTAREA_CLS,
} from '@/src/components/ui/WorkspacePrimitives';
import { useAuth } from '@/src/contexts/AuthContext';
import { submitSignupRequest } from '@/src/lib/bcsStore';
import { assertValidGmail, isValidGmailAddress, normalizeEmail } from '@/src/lib/validation';

const TARGET_BCS_OPTIONS = [
  '47th BCS',
  '48th BCS',
  '49th BCS',
  '50th BCS',
  '51st BCS',
];

export function SignUpView() {
  const router = useRouter();
  const { user, accessStatus, authError, signInWithGoogle, signingIn } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [targetBcs, setTargetBcs] = useState('47th BCS');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [alreadyRequestedMsg, setAlreadyRequestedMsg] = useState<string | null>(null);

  const normalized = normalizeEmail(email);
  const hasTypedAt = normalized.includes('@');
  const liveGmailInvalid = hasTypedAt && !isValidGmailAddress(normalized);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setAlreadyRequestedMsg(null);

    try {
      const cleanEmail = assertValidGmail(email);
      if (displayName.trim().length < 2) {
        setErrorMsg('Please enter your full name (at least 2 characters).');
        return;
      }

      setSubmitting(true);
      await submitSignupRequest({
        email: cleanEmail,
        displayName,
        targetBcs,
        note,
      });
      setSubmittedEmail(cleanEmail);
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Could not submit sign-up request.';
      if (
        raw.includes('Missing or insufficient permissions') ||
        raw.includes('already-exists')
      ) {
        setAlreadyRequestedMsg(
          'A sign-up request for this Gmail address has already been placed. If the admin has approved it, click "Sign in with Google" to enter.'
        );
      } else {
        setErrorMsg(raw);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bcs-ambient-canvas text-[var(--ink-primary)] p-2 sm:p-4 lg:p-6 flex flex-col">
      <div className="max-w-[1040px] mx-auto w-full flex-1 flex flex-col gap-6">
        {/* Top Bar (1-Line Brand) */}
        <header className="w-full bg-[var(--bg-shell)]/95 backdrop-blur-md rounded-2xl border border-[var(--border-hairline)] shadow-[var(--shadow-card)] px-3.5 sm:px-5 h-[56px] flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2.5 min-w-0 shrink">
            <BrandLogoMark size={34} className="rounded-lg shrink-0" />
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap truncate">
              Job Assistant
            </span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <AppSettingsButton variant="compact" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-surface-elevated)] text-xs font-medium text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Home</span>
              <span className="hidden sm:inline">Back to Home</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                if (user && accessStatus === 'approved') {
                  router.push('/');
                } else {
                  const ok = await signInWithGoogle();
                  if (ok) {
                    router.push('/');
                  }
                }
              }}
              disabled={signingIn}
              className="inline-flex items-center gap-1.5 h-9 px-3 sm:px-4 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="sm:hidden">
                {user && accessStatus === 'approved'
                  ? 'Open'
                  : signingIn
                    ? '...'
                    : 'Sign in'}
              </span>
              <span className="hidden sm:inline">
                {user && accessStatus === 'approved'
                  ? 'Open Workspace'
                  : signingIn
                    ? 'Connecting...'
                    : 'Sign in with Google'}
              </span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </header>

        {authError ? <StatusBanner tone="danger" message={authError} /> : null}

        {/* Main Content */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Info & Process */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-ink)]">
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Invitation &amp; Approval Onboarding</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] leading-tight text-balance">
                Request workspace access with your Gmail.
              </h1>

              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                Submit your personal <span className="font-semibold text-[var(--ink-primary)]">@gmail.com</span> address for administrator review.
              </p>

              <div className="space-y-3 pt-3 border-t border-[var(--border-hairline)]">
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--accent-ink)] text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">
                      Submit Sign-Up Request
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                      Enter your full name and <span className="font-mono">@gmail.com</span> address.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--accent-ink)] text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">
                      Admin Approval Check
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                      Requests are reviewed by the workspace administrator.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] text-[var(--accent-ink)] text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">
                      Sign In with Google
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                      Use the approved Google account to open your workspace.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Sign-Up Form or Confirmation */}
          <div className="lg:col-span-7">
            <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 sm:p-7">
              {submittedEmail ? (
                <div className="space-y-5 py-2">
                  <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-primary)] flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--warning-ink)]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pending Admin Approval</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
                      Sign-up request received
                    </h2>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                      Your request for{' '}
                      <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                        {submittedEmail}
                      </span>{' '}
                      has been sent to the admin for approval. Once approved, you can connect your
                      Google account using that Gmail to log in immediately.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await signInWithGoogle();
                        if (ok) {
                          router.push('/');
                        }
                      }}
                      disabled={signingIn}
                      className={UI_BTN_PRIMARY_CLS}
                    >
                      <span>{signingIn ? 'Connecting...' : 'Sign in with Google'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <Link href="/" className={UI_BTN_SECONDARY_CLS}>
                      Return to Home
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="border-b border-[var(--border-hairline)] pb-3.5">
                    <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                      Create Sign-Up Request
                    </h2>
                  </div>

                  {alreadyRequestedMsg ? (
                    <StatusBanner
                      tone="warning"
                      message={alreadyRequestedMsg}
                      action={
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await signInWithGoogle();
                            if (ok) {
                              router.push('/');
                            }
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-ink)] hover:underline whitespace-nowrap cursor-pointer"
                        >
                          <span>Sign in</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      }
                    />
                  ) : null}

                  {errorMsg ? <StatusBanner tone="danger" message={errorMsg} /> : null}

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="signup-name"
                        className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
                      >
                        Full Name <span className="text-[var(--danger-ink)]">*</span>
                      </label>
                      <input
                        id="signup-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g., Mehedy Hasan"
                        className={UI_INPUT_CLS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signup-email"
                        className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
                      >
                        Gmail Address <span className="text-[var(--danger-ink)]">*</span>
                      </label>
                      <div className="relative">
                        <Mail
                          className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          id="signup-email"
                          type="email"
                          required
                          maxLength={120}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="yourname@gmail.com"
                          className={`w-full min-h-[42px] sm:h-10 pl-10 pr-3.5 rounded-xl border bg-[var(--bg-surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 ${
                            liveGmailInvalid
                              ? 'border-[var(--danger-border)] focus:ring-[var(--danger-border)]/30'
                              : 'border-[var(--border-strong)] focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]'
                          }`}
                        />
                      </div>
                      {liveGmailInvalid && (
                        <p role="alert" className="text-xs text-[var(--danger-ink)] mt-1 font-medium">
                          Only valid @gmail.com email addresses are allowed for sign up.
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="signup-bcs"
                        className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
                      >
                        Target BCS Cycle
                      </label>
                      <select
                        id="signup-bcs"
                        value={targetBcs}
                        onChange={(e) => setTargetBcs(e.target.value)}
                        className={`w-full ${UI_SELECT_CLS}`}
                      >
                        {TARGET_BCS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-note"
                        className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
                      >
                        Preparation Note <span className="text-[var(--ink-muted)] font-normal">(optional)</span>
                      </label>
                      <textarea
                        id="signup-note"
                        rows={3}
                        maxLength={500}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Optional message for the admin (e.g., cadre preference or study group)"
                        className={`${UI_TEXTAREA_CLS} resize-none`}
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                      <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                      <span>Pending administrator approval.</span>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || liveGmailInvalid}
                      className={UI_BTN_PRIMARY_CLS}
                    >
                      <span>{submitting ? 'Submitting...' : 'Submit Sign-Up Request'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </main>

        <SiteFooter variant="compact" showHomeLink />
      </div>
    </div>
  );
}
