'use client';

import React, { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'icon' | 'sidebar' | 'sheet' | 'banner';
  collapsed?: boolean;
}

export function PWAInstallButton({
  variant = 'compact',
  collapsed = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const label = isInstallable ? 'Install App' : isIOS ? 'Install on iOS' : 'Install App';

  return (
    <>
      {variant === 'icon' && (
        <button
          type="button"
          onClick={handleClick}
          aria-label={label}
          title={label}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] hover:opacity-90 text-[var(--accent-ink)] flex items-center justify-center transition-all active:scale-95 shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      )}

      {variant === 'compact' && (
        <button
          type="button"
          onClick={handleClick}
          title={label}
          className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] hover:opacity-90 text-xs font-semibold text-[var(--accent-ink)] transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{label}</span>
          <span className="sm:hidden">App</span>
        </button>
      )}

      {variant === 'sidebar' && (
        <button
          type="button"
          onClick={handleClick}
          title={collapsed ? label : undefined}
          aria-label={collapsed ? label : undefined}
          className="w-full h-9 px-3 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] hover:opacity-90 text-xs font-semibold text-[var(--accent-ink)] flex items-center justify-start gap-2.5 overflow-hidden transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span
            aria-hidden={collapsed || undefined}
            className={`truncate transition-[opacity,transform] duration-200 ${
              collapsed ? 'opacity-0 -translate-x-2 pointer-events-none' : 'opacity-100 translate-x-0'
            }`}
          >
            {label}
          </span>
        </button>
      )}

      {variant === 'sheet' && (
        <button
          type="button"
          onClick={handleClick}
          className="w-full h-11 flex items-center justify-center gap-2 px-4 text-xs font-semibold text-[var(--accent-ink)] bg-[var(--accent-soft)] hover:opacity-90 border border-[var(--accent-border)] rounded-2xl transition-colors active:scale-[0.99] cursor-pointer"
        >
          <Smartphone className="w-4 h-4" aria-hidden="true" />
          <span>{label} to Home Screen</span>
        </button>
      )}

      {variant === 'banner' && (
        <button
          type="button"
          onClick={handleClick}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[var(--accent-ink)] bg-[var(--accent-soft)] hover:opacity-90 border border-[var(--accent-border)] rounded-xl transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label} (Android / iOS / Desktop)</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-slate-950/60 dark:bg-slate-950/75 backdrop-blur-[2px] p-3 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-guide-title"
            className="w-full max-w-sm rounded-3xl sm:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-5 sm:p-6 shadow-2xl dark:shadow-none space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h3
                    id="pwa-install-guide-title"
                    className="font-display text-base font-bold text-[var(--ink-primary)]"
                  >
                    Install BCS Prep Desk
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Launch full-screen like a native app
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close install instructions"
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 rounded-full bg-[var(--bg-surface-soft)] border border-[var(--border-strong)] text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-xs text-[var(--ink-secondary)] space-y-2.5 leading-relaxed bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl p-3.5">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[var(--accent-ink)]">1.</span>
                  <span>
                    Tap the <strong className="inline-flex items-center gap-1 text-[var(--ink-primary)]">Share <Share className="w-3 h-3" aria-hidden="true" /></strong> button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[var(--accent-ink)]">2.</span>
                  <span>
                    Scroll down and tap <strong className="text-[var(--ink-primary)]">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[var(--accent-ink)]">3.</span>
                  <span>
                    Tap <strong className="text-[var(--ink-primary)]">Add</strong> in the top corner to install the app icon.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="text-xs text-[var(--ink-secondary)] space-y-2.5 leading-relaxed bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl p-3.5">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[var(--accent-ink)]">1.</span>
                  <span>
                    Open this workspace directly in Chrome, Edge, or Android browser (outside an embedded preview frame if prompted).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[var(--accent-ink)]">2.</span>
                  <span>
                    Tap the browser menu (<strong className="text-[var(--ink-primary)]">⋮</strong>) or address-bar install icon and select <strong className="text-[var(--ink-primary)]">Install app</strong> or <strong className="text-[var(--ink-primary)]">Add to Home screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full h-10 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white dark:text-[#0F191C] text-xs font-semibold transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
