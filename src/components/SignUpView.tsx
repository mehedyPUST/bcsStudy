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
import { SiteFooter } from '@/src/components/SiteFooter';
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
    <div className="min-h-screen bcs-ambient-canvas text-[#242B26] dark:text-[#D5DFDA] p-2 sm:p-4 lg:p-6 flex flex-col">
      <div className="max-w-[1040px] mx-auto w-full flex-1 flex flex-col gap-6">
        {/* Top Bar (1-Line Brand) */}
        <header className="w-full bg-[#F2F3ED]/95 dark:bg-[#18252B]/95 backdrop-blur-md rounded-xl border border-[#CFD4C9] dark:border-[#2A3E48] px-3.5 sm:px-5 h-[56px] flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2.5 min-w-0 shrink">
            <span className="w-8 h-8 rounded-lg bg-[#2C684C] dark:bg-[#4FA67F] text-white dark:text-[#0F191C] flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[#242B26] dark:text-[#D5DFDA] whitespace-nowrap truncate">
              BCS Prep Desk
            </span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <ThemeToggle variant="compact" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#CFD4C9] dark:border-[#324753] bg-[#E2E5DC] dark:bg-[#1E2E36] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] text-xs font-medium text-[#3E4841] dark:text-[#D5DFDA] transition-colors whitespace-nowrap shrink-0"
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
              className="inline-flex items-center gap-1.5 h-9 px-3 sm:px-4 rounded-lg bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] text-white dark:text-[#0F191C] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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

        {authError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 dark:border-[#D2838E]/60 bg-rose-50/95 dark:bg-[#2E2024] p-3.5 text-xs sm:text-sm text-rose-800 dark:text-[#FFE4E6] font-medium"
          >
            {authError}
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Info & Process */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#CFD4C9] dark:border-[#2A3E48] bg-[#F2F3ED] dark:bg-[#18252B] p-5 sm:p-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-[#68BC95]">
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Invitation &amp; Approval Onboarding</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#242B26] dark:text-[#D5DFDA] leading-tight text-balance">
                Request workspace access with your Gmail.
              </h1>

              <p className="text-sm text-[#525D56] dark:text-[#AABAB3] leading-relaxed">
                BCS Prep Desk is a private preparation workspace. Submit your{' '}
                <span className="font-semibold text-[#242B26] dark:text-[#D5DFDA]">@gmail.com</span> address below for
                administrator review.
              </p>

              <div className="space-y-3 pt-3 border-t border-[#CFD4C9] dark:border-[#2A3E48]">
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-[#1B3731] dark:border-[#2D5B4E] dark:text-[#68BC95] text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#242B26] dark:text-[#D5DFDA]">
                      Submit Gmail Sign-Up Request
                    </div>
                    <p className="text-xs text-[#525D56] dark:text-[#AABAB3] mt-0.5">
                      Only personal <span className="font-mono">@gmail.com</span> addresses are
                      accepted.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 dark:bg-[#192F3B] dark:border-[#1E40AF]/60 dark:text-[#74AFCB] text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#242B26] dark:text-[#D5DFDA]">
                      Admin Approval Check
                    </div>
                    <p className="text-xs text-[#525D56] dark:text-[#AABAB3] mt-0.5">
                      The workspace admin reviews and approves or declines each request.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-violet-50 border border-violet-200 text-violet-800 dark:bg-[#242336] dark:border-[#5B21B6]/60 dark:text-[#AA94C8] text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#242B26] dark:text-[#D5DFDA]">
                      Connect Google Account &amp; Sign In
                    </div>
                    <p className="text-xs text-[#525D56] dark:text-[#AABAB3] mt-0.5">
                      Once approved, sign in effortlessly with that same Google account.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Sign-Up Form or Confirmation */}
          <div className="lg:col-span-7">
            <div className="bg-[#F2F3ED] dark:bg-[#18252B] rounded-xl border border-[#CFD4C9] dark:border-[#2A3E48] p-5 sm:p-7">
              {submittedEmail ? (
                <div className="space-y-5 py-2">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-[#1B3731] border border-emerald-200 dark:border-[#2D5B4E] text-emerald-700 dark:text-[#68BC95] flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-[#D6AA5E]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pending Admin Approval</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[#242B26] dark:text-[#D5DFDA]">
                      Sign-up request received
                    </h2>
                    <p className="text-sm text-[#525D56] dark:text-[#AABAB3] leading-relaxed">
                      Your request for{' '}
                      <span className="font-mono-tabular font-semibold text-[#242B26] dark:text-[#D5DFDA]">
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
                      className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] text-white dark:text-[#0F191C] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>{signingIn ? 'Connecting...' : 'Sign in with Google'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <Link
                      href="/"
                      className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#CFD4C9] dark:border-[#324753] bg-[#E2E5DC] dark:bg-[#1E2E36] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] text-sm font-medium text-[#3E4841] dark:text-[#D5DFDA] inline-flex items-center"
                    >
                      Return to Home
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="border-b border-[#CFD4C9] dark:border-[#2A3E48] pb-4">
                    <h2 className="font-display text-xl font-bold text-[#242B26] dark:text-[#D5DFDA]">
                      Create Sign-Up Request
                    </h2>
                    <p className="text-xs sm:text-sm text-[#68736C] dark:text-[#AABAB3] mt-1">
                      Only <span className="font-mono font-medium text-[#3E4841] dark:text-[#68BC95]">@gmail.com</span>{' '}
                      addresses are permitted.
                    </p>
                  </div>

                  {alreadyRequestedMsg && (
                    <div
                      role="status"
                      className="rounded-lg border border-amber-200 dark:border-[#D6AA5E]/60 bg-amber-50/90 dark:bg-[#2F2A1D] p-3.5 text-xs sm:text-sm text-amber-900 dark:text-[#FEF3C7] space-y-2"
                    >
                      <p className="font-medium">{alreadyRequestedMsg}</p>
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await signInWithGoogle();
                          if (ok) {
                            router.push('/');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-[#68BC95] hover:underline cursor-pointer"
                      >
                        <span>Check status by signing in with Google</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-lg border border-rose-200 dark:border-[#D2838E]/60 bg-rose-50/90 dark:bg-[#2E2024] p-3.5 text-xs sm:text-sm text-rose-800 dark:text-[#FFE4E6] font-medium"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="signup-name"
                        className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1.5"
                      >
                        Full Name <span className="text-rose-600 dark:text-[#D2838E]">*</span>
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
                        className="w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-sm text-[#242B26] dark:text-[#D5DFDA] placeholder:text-slate-400 dark:placeholder:text-[#83948E] focus:outline-none focus:ring-2 focus:ring-emerald-600/30 dark:focus:ring-[#68BC95]/40 focus:border-emerald-600 dark:focus:border-[#68BC95]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signup-email"
                        className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1.5"
                      >
                        Gmail Address <span className="text-rose-600 dark:text-[#D2838E]">*</span>
                      </label>
                      <div className="relative">
                        <Mail
                          className="w-4 h-4 text-slate-400 dark:text-[#83948E] absolute left-3.5 top-1/2 -translate-y-1/2"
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
                          className={`w-full h-11 pl-10 pr-3.5 rounded-lg border bg-[#F2F3ED] dark:bg-[#1E2E36] text-sm text-[#242B26] dark:text-[#D5DFDA] placeholder:text-slate-400 dark:placeholder:text-[#83948E] focus:outline-none focus:ring-2 ${
                            liveGmailInvalid
                              ? 'border-rose-300 dark:border-[#D2838E] focus:ring-rose-500/25 dark:focus:ring-[#D2838E]/40 focus:border-rose-500 dark:focus:border-[#D2838E]'
                              : 'border-slate-300 dark:border-[#324753] focus:ring-emerald-600/30 dark:focus:ring-[#68BC95]/40 focus:border-emerald-600 dark:focus:border-[#68BC95]'
                          }`}
                        />
                      </div>
                      {liveGmailInvalid ? (
                        <p className="text-xs text-rose-600 dark:text-[#D2838E] mt-1 font-medium">
                          Only valid @gmail.com email addresses are allowed for sign up.
                        </p>
                      ) : (
                        <p className="text-[11px] text-[#68736C] dark:text-[#83948E] mt-1">
                          Use the exact Gmail address you will connect via Google Sign-In.
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="signup-bcs"
                        className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1.5"
                      >
                        Target BCS Cycle
                      </label>
                      <select
                        id="signup-bcs"
                        value={targetBcs}
                        onChange={(e) => setTargetBcs(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-sm text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-600/30 dark:focus:ring-[#68BC95]/40 focus:border-emerald-600 dark:focus:border-[#68BC95]"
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
                        className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1.5"
                      >
                        Preparation Note <span className="text-slate-400 dark:text-[#83948E] font-normal">(optional)</span>
                      </label>
                      <textarea
                        id="signup-note"
                        rows={3}
                        maxLength={500}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Optional message for the admin (e.g., cadre preference or study group)"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-[#324753] bg-[#F2F3ED] dark:bg-[#1E2E36] text-sm text-[#242B26] dark:text-[#D5DFDA] placeholder:text-slate-400 dark:placeholder:text-[#83948E] focus:outline-none focus:ring-2 focus:ring-emerald-600/30 dark:focus:ring-[#68BC95]/40 focus:border-emerald-600 dark:focus:border-[#68BC95] resize-none"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 text-xs text-[#68736C] dark:text-[#83948E]">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#68BC95] shrink-0" aria-hidden="true" />
                      <span>Admin reviews requests before Google login is enabled.</span>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || liveGmailInvalid}
                      className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] disabled:opacity-60 text-white dark:text-[#0F191C] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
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
