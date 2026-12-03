'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import { ThemeToggle } from '@/src/components/ThemeToggle';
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
  const { user, accessStatus, signInWithGoogle, signingIn } = useAuth();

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
    <div className="min-h-screen bcs-ambient-canvas text-slate-900 dark:text-white p-2 sm:p-4 lg:p-6 flex flex-col">
      <div className="max-w-[1040px] mx-auto w-full flex-1 flex flex-col gap-6">
        {/* Top Bar */}
        <header className="w-full bg-white/95 dark:bg-black backdrop-blur-xl rounded-2xl border border-slate-200/85 dark:border-white/25 ring-1 ring-inset ring-white/75 dark:ring-0 shadow-[0_4px_20px_-12px_rgba(15,23,42,0.08)] dark:shadow-none px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:bg-none dark:bg-white text-white dark:text-black flex items-center justify-center shadow-sm shadow-emerald-600/20 dark:shadow-none shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-base font-bold tracking-tight text-slate-900 dark:text-white leading-tight whitespace-nowrap">
                BCS Prep Desk
              </span>
              <span className="block text-[11px] font-medium text-emerald-700 dark:text-white/70 leading-tight whitespace-nowrap">
                Gmail Access Request
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <ThemeToggle variant="compact" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200/90 dark:border-white/25 bg-white dark:bg-black hover:bg-slate-50 dark:hover:bg-white/10 text-xs font-medium text-slate-700 dark:text-white transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                if (user && accessStatus === 'approved') {
                  router.push('/');
                } else {
                  await signInWithGoogle();
                  router.push('/');
                }
              }}
              disabled={signingIn}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:bg-none dark:bg-white dark:hover:bg-white/90 text-white dark:text-black text-xs font-semibold shadow-sm shadow-emerald-600/20 dark:shadow-none transition-all whitespace-nowrap cursor-pointer"
            >
              <span>
                {user && accessStatus === 'approved'
                  ? 'Open Workspace'
                  : signingIn
                    ? 'Connecting...'
                    : 'Sign in with Google'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Info & Process */}
          <div className="lg:col-span-5 space-y-4">
            <SurfaceCard
              hue="emerald"
              className="rounded-2xl border ring-1 ring-inset ring-white/75 dark:ring-0 p-5 sm:p-6 space-y-4"
            >
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-white/80">
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Invitation &amp; Approval Onboarding</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
                Request workspace access with your Gmail.
              </h1>

              <p className="text-sm text-slate-600 dark:text-white/75 leading-relaxed">
                BCS Prep Desk is a private preparation workspace. Submit your{' '}
                <span className="font-semibold text-slate-900 dark:text-white">@gmail.com</span> address below for
                administrator review.
              </p>

              <div className="space-y-3 pt-2 border-t border-emerald-200/70 dark:border-white/20">
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-600 dark:bg-white text-white dark:text-black text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Submit Gmail Sign-Up Request
                    </div>
                    <p className="text-xs text-slate-600 dark:text-white/70 mt-0.5">
                      Only personal <span className="font-mono">@gmail.com</span> addresses are
                      accepted.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-sky-600 dark:bg-white text-white dark:text-black text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Admin Approval Check
                    </div>
                    <p className="text-xs text-slate-600 dark:text-white/70 mt-0.5">
                      The workspace admin reviews and approves or declines each request.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-violet-600 dark:bg-white text-white dark:text-black text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Connect Google Account &amp; Sign In
                    </div>
                    <p className="text-xs text-slate-600 dark:text-white/70 mt-0.5">
                      Once approved, sign in effortlessly with that same Google account.
                    </p>
                  </div>
                </div>
              </div>
            </SurfaceCard>
          </div>

          {/* Right: Sign-Up Form or Confirmation */}
          <div className="lg:col-span-7">
            <div className="bg-white/95 dark:bg-black backdrop-blur-xl rounded-2xl border border-slate-200/85 dark:border-white/25 ring-1 ring-inset ring-white/75 dark:ring-0 shadow-[0_6px_28px_-14px_rgba(15,23,42,0.09)] dark:shadow-none p-5 sm:p-7">
              {submittedEmail ? (
                <div className="space-y-5 py-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-white border border-emerald-200 dark:border-white text-emerald-700 dark:text-black flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-white bg-amber-50 dark:bg-black border border-amber-200 dark:border-white/30 rounded-lg px-2.5 py-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pending Admin Approval</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white pt-1">
                      Sign-up request received
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-white/75 leading-relaxed">
                      Your request for{' '}
                      <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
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
                        await signInWithGoogle();
                        router.push('/');
                      }}
                      disabled={signingIn}
                      className="min-h-[42px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:bg-none dark:bg-white dark:hover:bg-white/90 text-white dark:text-black text-sm font-semibold shadow-sm shadow-emerald-600/20 dark:shadow-none inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>{signingIn ? 'Connecting...' : 'Sign in with Google'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <Link
                      href="/"
                      className="min-h-[42px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black hover:bg-slate-50 dark:hover:bg-white/10 text-sm font-medium text-slate-700 dark:text-white inline-flex items-center"
                    >
                      Return to Home
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="border-b border-slate-200/75 dark:border-white/20 pb-4">
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      Create Sign-Up Request
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-white/70 mt-1">
                      Only <span className="font-mono font-medium text-slate-700 dark:text-white">@gmail.com</span>{' '}
                      addresses are permitted.
                    </p>
                  </div>

                  {alreadyRequestedMsg && (
                    <div
                      role="status"
                      className="rounded-xl border border-amber-200 dark:border-white/35 bg-amber-50/90 dark:bg-black p-3.5 text-xs sm:text-sm text-amber-900 dark:text-white space-y-2"
                    >
                      <p className="font-medium">{alreadyRequestedMsg}</p>
                      <button
                        type="button"
                        onClick={async () => {
                          await signInWithGoogle();
                          router.push('/');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-white hover:underline cursor-pointer"
                      >
                        <span>Check status by signing in with Google</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-200 dark:border-white/40 bg-rose-50/90 dark:bg-black p-3.5 text-xs sm:text-sm text-rose-800 dark:text-white font-medium"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="signup-name"
                        className="block text-xs font-semibold text-slate-700 dark:text-white mb-1.5"
                      >
                        Full Name <span className="text-rose-600 dark:text-white">*</span>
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
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-white/30 focus:border-emerald-500 dark:focus:border-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signup-email"
                        className="block text-xs font-semibold text-slate-700 dark:text-white mb-1.5"
                      >
                        Gmail Address <span className="text-rose-600 dark:text-white">*</span>
                      </label>
                      <div className="relative">
                        <Mail
                          className="w-4 h-4 text-slate-400 dark:text-white/50 absolute left-3.5 top-1/2 -translate-y-1/2"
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
                          className={`w-full h-11 pl-10 pr-3.5 rounded-xl border bg-white dark:bg-black text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 ${
                            liveGmailInvalid
                              ? 'border-rose-300 dark:border-white focus:ring-rose-500/25 dark:focus:ring-white/35 focus:border-rose-500 dark:focus:border-white'
                              : 'border-slate-200 dark:border-white/25 focus:ring-emerald-500/30 dark:focus:ring-white/30 focus:border-emerald-500 dark:focus:border-white'
                          }`}
                        />
                      </div>
                      {liveGmailInvalid ? (
                        <p className="text-xs text-rose-600 dark:text-white mt-1 font-medium">
                          Only valid @gmail.com email addresses are allowed for sign up.
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-500 dark:text-white/60 mt-1">
                          Use the exact Gmail address you will connect via Google Sign-In.
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="signup-bcs"
                        className="block text-xs font-semibold text-slate-700 dark:text-white mb-1.5"
                      >
                        Target BCS Cycle
                      </label>
                      <select
                        id="signup-bcs"
                        value={targetBcs}
                        onChange={(e) => setTargetBcs(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-white/30 focus:border-emerald-500 dark:focus:border-white"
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
                        className="block text-xs font-semibold text-slate-700 dark:text-white mb-1.5"
                      >
                        Preparation Note <span className="text-slate-400 dark:text-white/50 font-normal">(optional)</span>
                      </label>
                      <textarea
                        id="signup-note"
                        rows={3}
                        maxLength={500}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Optional message for the admin (e.g., cadre preference or study group)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/25 bg-white dark:bg-black text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:focus:ring-white/30 focus:border-emerald-500 dark:focus:border-white resize-none"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-white/70">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-white shrink-0" aria-hidden="true" />
                      <span>Admin reviews requests before Google login is enabled.</span>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || liveGmailInvalid}
                      className="min-h-[44px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:bg-none dark:bg-white dark:hover:bg-white/90 disabled:opacity-60 text-white dark:text-black text-sm font-semibold shadow-sm shadow-emerald-600/20 dark:shadow-none inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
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
      </div>
    </div>
  );
}
