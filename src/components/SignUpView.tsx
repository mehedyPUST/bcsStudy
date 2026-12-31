'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MailCheck,
  ShieldCheck,
} from 'lucide-react';
import { AppSettingsButton } from '@/src/components/AppSettingsButton';
import { BrandLogoMark } from '@/src/components/BrandLogo';
import { GoogleGIcon } from '@/src/components/GoogleGIcon';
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
import { isValidGmailAddress, normalizeEmail } from '@/src/lib/validation';

const TARGET_BCS_OPTIONS = [
  '47th BCS',
  '48th BCS',
  '49th BCS',
  '50th BCS',
  '51st BCS',
];

export function SignUpView() {
  const router = useRouter();
  const {
    user,
    accessStatus,
    authError,
    signInWithGoogle,
    signUpWithPassword,
    resendVerificationEmail,
    signingIn,
  } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [targetBcs, setTargetBcs] = useState('47th BCS');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    email: string;
    verificationSent: boolean;
  } | null>(null);

  const normalized = normalizeEmail(email);
  const hasTypedAt = normalized.includes('@');
  const liveGmailInvalid = hasTypedAt && !isValidGmailAddress(normalized);
  const passwordTooShort = password.length > 0 && password.length < 6;
  const passwordMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const passwordStrength = (() => {
    if (!password) return null;
    if (password.length < 6) return { label: 'Too short (min 6 chars)', tone: 'text-[var(--danger-ink)]' };
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;
    if (score >= 3) return { label: 'Strong password', tone: 'text-[var(--accent-ink)]' };
    if (score >= 2) return { label: 'Good password', tone: 'text-[var(--info-ink)]' };
    return { label: 'Fair — add numbers or symbols for stronger security', tone: 'text-[var(--warning-ink)]' };
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (displayName.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidGmailAddress(normalized)) {
      setErrorMsg('Only valid @gmail.com email addresses are accepted.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Password and Confirm Password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const outcome = await signUpWithPassword({
        email: normalized,
        password,
        displayName,
        targetBcs,
        note,
      });
      setSubmittedResult(outcome);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not complete sign-up request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setResendMsg(null);
    try {
      await resendVerificationEmail();
      setResendMsg('Verification link resent to your Gmail inbox.');
    } catch (err) {
      setResendMsg(
        err instanceof Error ? err.message : 'Could not resend verification email.'
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bcs-ambient-canvas text-[var(--ink-primary)] p-2 sm:p-4 lg:p-6 flex flex-col">
      <div className="max-w-[1120px] mx-auto w-full flex-1 flex flex-col gap-6">
        {/* Top Bar */}
        <header className="w-full bg-[var(--bg-shell)]/95 backdrop-blur-md rounded-xl border border-[var(--border-hairline)] px-3.5 sm:px-5 h-[56px] flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2.5 min-w-0 shrink">
            <BrandLogoMark size={34} className="rounded-lg shrink-0" />
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap truncate">
              Job Assistant
            </span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <AppSettingsButton variant="compact" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-surface-elevated)] text-xs font-semibold text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Sign in</span>
            </Link>
          </div>
        </header>

        {authError ? <StatusBanner tone="danger" message={authError} /> : null}

        {/* Main Split Layout */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Onboarding Steps */}
          <div className="lg:col-span-5 space-y-5 lg:pt-2">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[var(--accent-ink)]">
                Candidate Registration · Gmail Only
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)] leading-tight text-balance">
                Create your BCS preparation account.
              </h1>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                Register with your personal{' '}
                <span className="font-semibold text-[var(--ink-primary)]">@gmail.com</span> address
                and a secure password. Once verified and approved by the admin, you can log in with
                either your password or Google.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
              <div className="p-4 flex items-start gap-3">
                <span className="font-mono-tabular text-xs font-bold text-[var(--accent-ink)] w-5 shrink-0 pt-0.5">
                  01
                </span>
                <div>
                  <div className="text-xs font-semibold text-[var(--ink-primary)]">
                    Register with Gmail &amp; Password
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                    Non-Gmail domains are strictly rejected.
                  </p>
                </div>
              </div>

              <div className="p-4 flex items-start gap-3">
                <span className="font-mono-tabular text-xs font-bold text-[var(--accent-ink)] w-5 shrink-0 pt-0.5">
                  02
                </span>
                <div>
                  <div className="text-xs font-semibold text-[var(--ink-primary)]">
                    Verify Gmail &amp; Wait for Admin Approval
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                    Confirm the link sent to your inbox while the administrator reviews your request.
                  </p>
                </div>
              </div>

              <div className="p-4 flex items-start gap-3">
                <span className="font-mono-tabular text-xs font-bold text-[var(--accent-ink)] w-5 shrink-0 pt-0.5">
                  03
                </span>
                <div>
                  <div className="text-xs font-semibold text-[var(--ink-primary)]">
                    Sign In with Password or Google
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                    Approved accounts can use either method interchangeably.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 text-xs leading-relaxed">
              <p className="font-medium text-[var(--ink-secondary)]">
                Developed by Mehedy Hasan
              </p>
              <p className="font-mono-tabular text-[var(--ink-muted)]">
                <a
                  href="mailto:mehedy.pust@gmail.com"
                  className="hover:text-[var(--accent-ink)] hover:underline underline-offset-4 transition-colors"
                >
                  mehedy.pust@gmail.com
                </a>
              </p>
            </div>
          </div>

          {/* Right: Registration Card */}
          <div className="lg:col-span-7">
            <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-hairline)] p-5 sm:p-7">
              {submittedResult ? (
                <div className="space-y-5 py-2">
                  <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-primary)] flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--warning-ink)]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Verification &amp; Admin Approval Required</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
                      Account created &amp; request sent
                    </h2>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                      Your sign-up request for{' '}
                      <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                        {submittedResult.email}
                      </span>{' '}
                      is now pending administrator approval.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] p-4 space-y-2 text-xs text-[var(--ink-secondary)]">
                    <div className="flex items-start gap-2.5">
                      <MailCheck className="w-4 h-4 text-[var(--accent-ink)] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        {submittedResult.verificationSent
                          ? 'We sent a verification link to your Gmail inbox. Click it to verify your email address.'
                          : 'Click "Resend Verification Link" below to verify your Gmail address.'}
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-[var(--accent-ink)] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        After the admin approves your account, you can log in with your password or
                        with Google.
                      </span>
                    </div>
                  </div>

                  {resendMsg ? <StatusBanner tone="info" message={resendMsg} /> : null}

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => router.push('/')}
                      className={UI_BTN_PRIMARY_CLS}
                    >
                      <span>Check Status / Login</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={resending}
                      onClick={handleResend}
                      className={UI_BTN_SECONDARY_CLS}
                    >
                      <span>{resending ? 'Sending...' : 'Resend Verification Link'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-1 border-b border-[var(--border-hairline)] pb-4">
                    <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                      Sign Up
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Only <span className="font-mono">@gmail.com</span> addresses accepted ·
                      Requires admin approval
                    </p>
                  </div>

                  {errorMsg ? <StatusBanner tone="danger" message={errorMsg} /> : null}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                          autoComplete="name"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="e.g., Mehedy Hasan"
                          className={UI_INPUT_CLS}
                        />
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
                          autoComplete="email"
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
                          Only valid @gmail.com email addresses are accepted.
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="signup-password"
                          className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
                        >
                          Password <span className="text-[var(--danger-ink)]">*</span>
                        </label>
                        <div className="relative">
                          <Lock
                            className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                          <input
                            id="signup-password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 6 characters"
                            className={`w-full min-h-[42px] sm:h-10 pl-10 pr-10 rounded-xl border bg-[var(--bg-surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 ${
                              passwordTooShort
                                ? 'border-[var(--danger-border)] focus:ring-[var(--danger-border)]/30'
                                : 'border-[var(--border-strong)] focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="w-8 h-8 inline-flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                        {passwordStrength && (
                          <p className={`text-[11px] font-medium mt-1 ${passwordStrength.tone}`}>
                            {passwordStrength.label}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="signup-confirm-password"
                          className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
                        >
                          Confirm Password <span className="text-[var(--danger-ink)]">*</span>
                        </label>
                        <div className="relative">
                          <Lock
                            className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                          <input
                            id="signup-confirm-password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                            className={`w-full min-h-[42px] sm:h-10 pl-10 pr-10 rounded-xl border bg-[var(--bg-surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 ${
                              passwordMismatch
                                ? 'border-[var(--danger-border)] focus:ring-[var(--danger-border)]/30'
                                : 'border-[var(--border-strong)] focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            aria-label={
                              showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                            }
                            className="w-8 h-8 inline-flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                        {passwordMismatch && (
                          <p role="alert" className="text-[11px] font-medium text-[var(--danger-ink)] mt-1">
                            Passwords do not match.
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-note"
                        className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
                      >
                        Preparation Note{' '}
                        <span className="text-[var(--ink-muted)] font-normal">(optional)</span>
                      </label>
                      <textarea
                        id="signup-note"
                        rows={2}
                        maxLength={500}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Optional message for the admin (e.g., cadre preference or batch)"
                        className={`${UI_TEXTAREA_CLS} resize-none`}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={
                        submitting ||
                        signingIn ||
                        liveGmailInvalid ||
                        passwordTooShort ||
                        passwordMismatch
                      }
                      className={`${UI_BTN_PRIMARY_CLS} w-full min-h-[44px]`}
                    >
                      <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </form>

                  <div className="relative flex items-center py-0.5">
                    <div className="flex-grow border-t border-[var(--border-hairline)]" />
                    <span className="mx-3 text-[11px] font-medium text-[var(--ink-muted)] shrink-0">
                      or
                    </span>
                    <div className="flex-grow border-t border-[var(--border-hairline)]" />
                  </div>

                  <button
                    type="button"
                    disabled={signingIn || submitting}
                    onClick={async () => {
                      if (user && accessStatus === 'approved') {
                        router.push('/');
                        return;
                      }
                      const ok = await signInWithGoogle();
                      if (ok) router.push('/');
                    }}
                    className={`${UI_BTN_SECONDARY_CLS} w-full min-h-[44px] text-sm`}
                  >
                    <GoogleGIcon className="w-4 h-4 shrink-0" />
                    <span>
                      {user && accessStatus === 'approved'
                        ? 'Open Workspace'
                        : signingIn
                          ? 'Connecting Google...'
                          : 'Continue with Google (Gmail)'}
                    </span>
                  </button>

                  <p className="text-center text-xs text-[var(--ink-secondary)]">
                    Already have an approved account?{' '}
                    <Link
                      href="/"
                      className="font-semibold text-[var(--accent-ink)] hover:underline underline-offset-4"
                    >
                      Sign in here
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>

        <SiteFooter variant="compact" showHomeLink />
      </div>
    </div>
  );
}
