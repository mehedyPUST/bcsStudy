'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from 'lucide-react';
import { GoogleGIcon } from '@/src/components/GoogleGIcon';
import {
  StatusBanner,
  UI_BTN_PRIMARY_CLS,
  UI_BTN_SECONDARY_CLS,
} from '@/src/components/ui/WorkspacePrimitives';
import { useAuth } from '@/src/contexts/AuthContext';
import { isValidGmailAddress, normalizeEmail } from '@/src/lib/validation';

export function LoginCard() {
  const {
    signInWithGoogle,
    signInWithPassword,
    sendPasswordReset,
    signingIn,
    authError,
    clearAuthError,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState<string | null>(null);
  const [resetLoading, setResetLoading] = useState(false);

  const normalized = normalizeEmail(email);
  const hasTypedAt = normalized.includes('@');
  const liveGmailInvalid = hasTypedAt && !isValidGmailAddress(normalized);

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setResetSent(null);
    if (!isValidGmailAddress(normalized)) {
      setLocalError('Only valid @gmail.com email addresses are accepted.');
      return;
    }
    if (!password) {
      setLocalError('Please enter your password.');
      return;
    }
    await signInWithPassword(normalized, password);
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setResetSent(null);
    clearAuthError();
    if (!isValidGmailAddress(normalized)) {
      setLocalError('Enter your registered @gmail.com address to receive a reset link.');
      return;
    }
    setResetLoading(true);
    try {
      await sendPasswordReset(normalized);
      setResetSent(`Password reset link sent to ${normalized}. Check your inbox and spam folder.`);
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : 'Unable to send password reset email.'
      );
    } finally {
      setResetLoading(false);
    }
  };

  const switchMode = (next: 'login' | 'reset') => {
    setMode(next);
    setLocalError(null);
    setResetSent(null);
    clearAuthError();
  };

  return (
    <div
      id="login-panel"
      className="scroll-mt-24 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] p-5 sm:p-7 flex flex-col justify-between gap-5"
    >
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            {mode === 'login' ? 'Sign in' : 'Reset password'}
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            {mode === 'login'
              ? 'Only @gmail.com accounts accepted · Admin approval required'
              : 'Enter your registered @gmail.com email to receive a reset link.'}
          </p>
        </div>

        {(localError || authError) && (
          <StatusBanner
            tone="danger"
            message={localError || authError || ''}
            onDismiss={() => {
              setLocalError(null);
              clearAuthError();
            }}
          />
        )}

        {resetSent && (
          <StatusBanner
            tone="success"
            message={resetSent}
            onDismiss={() => setResetSent(null)}
          />
        )}

        {mode === 'login' ? (
          <form onSubmit={handlePasswordSignIn} className="space-y-3.5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
              >
                Gmail Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="yourname@gmail.com"
                  className={`w-full min-h-[44px] sm:h-11 pl-10 pr-3.5 rounded-xl border bg-[var(--bg-surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 ${
                    liveGmailInvalid
                      ? 'border-[var(--danger-border)] focus:ring-[var(--danger-border)]/30'
                      : 'border-[var(--border-strong)] focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]'
                  }`}
                />
              </div>
              {liveGmailInvalid && (
                <p role="alert" className="text-[11px] font-medium text-[var(--danger-ink)] mt-1">
                  Only valid @gmail.com email addresses are accepted.
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="login-password"
                  className="text-xs font-semibold text-[var(--ink-secondary)]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => switchMode('reset')}
                  className="text-xs font-medium text-[var(--accent-ink)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Enter your password"
                  className="w-full min-h-[44px] sm:h-11 pl-10 pr-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="w-9 h-9 inline-flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn || liveGmailInvalid}
              className={`${UI_BTN_PRIMARY_CLS} w-full min-h-[44px]`}
            >
              <span>{signingIn ? 'Signing in...' : 'Sign in with Password'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <form onSubmit={handlePasswordReset} className="space-y-3.5">
            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
              >
                Registered Gmail Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="reset-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className={`w-full min-h-[44px] sm:h-11 pl-10 pr-3.5 rounded-xl border bg-[var(--bg-surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 ${
                    liveGmailInvalid
                      ? 'border-[var(--danger-border)] focus:ring-[var(--danger-border)]/30'
                      : 'border-[var(--border-strong)] focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]'
                  }`}
                />
              </div>
              {liveGmailInvalid && (
                <p role="alert" className="text-[11px] font-medium text-[var(--danger-ink)] mt-1">
                  Only valid @gmail.com email addresses are accepted.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={resetLoading || liveGmailInvalid}
              className={`${UI_BTN_PRIMARY_CLS} w-full min-h-[44px]`}
            >
              <span>{resetLoading ? 'Sending Link...' : 'Send Reset Link'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`${UI_BTN_SECONDARY_CLS} w-full min-h-[40px] text-xs`}
            >
              Back to Sign In
            </button>
          </form>
        )}

        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-[var(--border-hairline)]" />
          <span className="mx-3 text-[11px] font-medium text-[var(--ink-muted)] shrink-0">
            or
          </span>
          <div className="flex-grow border-t border-[var(--border-hairline)]" />
        </div>

        <button
          type="button"
          onClick={() => {
            setLocalError(null);
            setResetSent(null);
            void signInWithGoogle();
          }}
          disabled={signingIn}
          className={`${UI_BTN_SECONDARY_CLS} w-full min-h-[44px] text-sm`}
        >
          <GoogleGIcon className="w-4 h-4 shrink-0" />
          <span>{signingIn ? 'Connecting Google...' : 'Continue with Google (Gmail)'}</span>
        </button>
      </div>

      <div className="pt-3.5 border-t border-[var(--border-hairline)] text-center text-xs text-[var(--ink-secondary)]">
        New candidate?{' '}
        <Link
          href="/signup"
          className="font-semibold text-[var(--accent-ink)] hover:underline underline-offset-4"
        >
          Create an account (Sign Up)
        </Link>
      </div>
    </div>
  );
}
