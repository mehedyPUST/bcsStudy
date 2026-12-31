'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { AppSettingsButton } from '@/src/components/AppSettingsButton';
import { BrandLogoMark } from '@/src/components/BrandLogo';
import { LoginCard } from '@/src/components/LoginCard';
import { SiteFooter } from '@/src/components/SiteFooter';
import { useAuth } from '@/src/contexts/AuthContext';

export function SignInView() {
  const router = useRouter();
  const { user, authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/');
    }
  }, [authLoading, user, router]);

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
              <span className="hidden sm:inline">Overview</span>
              <span className="sm:hidden">Home</span>
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Sign Up</span>
            </Link>
          </div>
        </header>

        {/* Main Split Sign-In Layout */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start lg:items-center py-2 sm:py-4">
          {/* Left: Context & Developer Credit */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[var(--accent-ink)]">
                Candidate Sign In · Gmail Only
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink-primary)] leading-[1.12] text-balance">
                Welcome back to your BCS study workspace.
              </h1>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed max-w-lg">
                Sign in with your approved{' '}
                <span className="font-semibold text-[var(--ink-primary)]">@gmail.com</span> account
                using either your password or Google Sign-In.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)] max-w-lg">
              <div className="px-4 py-3.5 flex items-center justify-between gap-4 text-xs">
                <span className="font-semibold text-[var(--ink-primary)]">Accepted accounts</span>
                <span className="font-mono-tabular text-[var(--ink-secondary)]">@gmail.com only</span>
              </div>
              <div className="px-4 py-3.5 flex items-center justify-between gap-4 text-xs">
                <span className="font-semibold text-[var(--ink-primary)]">Sign-in methods</span>
                <span className="text-[var(--ink-secondary)]">Password or Google</span>
              </div>
              <div className="px-4 py-3.5 flex items-center justify-between gap-4 text-xs">
                <span className="font-semibold text-[var(--ink-primary)]">Access policy</span>
                <span className="text-[var(--ink-secondary)]">Verified &amp; admin-approved</span>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-hairline)] max-w-lg text-xs leading-relaxed">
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

          {/* Right: Dedicated Login Card */}
          <div className="lg:col-span-6 w-full max-w-md lg:ml-auto">
            <LoginCard />
          </div>
        </main>

        <SiteFooter variant="compact" showHomeLink showSignUpLink />
      </div>
    </div>
  );
}
