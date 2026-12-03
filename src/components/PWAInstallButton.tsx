'use client';

import React, { useState } from 'react';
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
          className="w-9 h-9 rounded-xl border border-emerald-200 dark:border-white/25 bg-emerald-50/90 dark:bg-black hover:bg-emerald-100 dark:hover:bg-white/10 text-emerald-700 dark:text-white flex items-center justify-center transition-all active:scale-95 shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      )}

      {variant === 'compact' && (
        <button
          type="button"
          onClick={handleClick}
          title={label}
          className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl border border-emerald-200 dark:border-white/25 bg-emerald-50/90 dark:bg-black hover:bg-emerald-100 dark:hover:bg-white/10 text-xs font-semibold text-emerald-800 dark:text-white transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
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
          className="w-full h-9 px-3 rounded-xl border border-emerald-200/90 dark:border-white/20 bg-emerald-50/75 dark:bg-black hover:bg-emerald-100/80 dark:hover:bg-white/10 text-xs font-semibold text-emerald-800 dark:text-white flex items-center justify-start gap-2.5 overflow-hidden transition-colors cursor-pointer whitespace-nowrap"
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
          className="w-full h-11 flex items-center justify-center gap-2 px-4 text-xs font-semibold text-emerald-800 dark:text-white bg-emerald-50/90 dark:bg-black hover:bg-emerald-100 dark:hover:bg-white/10 border border-emerald-200 dark:border-white/25 rounded-2xl transition-colors active:scale-[0.99] cursor-pointer"
        >
          <Smartphone className="w-4 h-4" aria-hidden="true" />
          <span>{label} to Home Screen</span>
        </button>
      )}

      {variant === 'banner' && (
        <button
          type="button"
          onClick={handleClick}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-white bg-emerald-50 dark:bg-black hover:bg-emerald-100 dark:hover:bg-white/10 border border-emerald-200 dark:border-white/25 rounded-xl transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label} (Android / iOS / Desktop)</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-slate-900/50 dark:bg-black/80 backdrop-blur-[2px] p-3 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl sm:rounded-2xl bg-white dark:bg-black border border-slate-200 dark:border-white/25 p-5 sm:p-6 shadow-2xl dark:shadow-none space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-white text-emerald-700 dark:text-black flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Install BCS Prep Desk
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-white/60">
                    Launch full-screen like a native app
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close install instructions"
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-black dark:border dark:border-white/25 text-slate-600 dark:text-white hover:bg-slate-200 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-xs text-slate-700 dark:text-white/80 space-y-2.5 leading-relaxed bg-slate-50 dark:bg-black border border-slate-200/80 dark:border-white/20 rounded-xl p-3.5">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-700 dark:text-white">1.</span>
                  <span>
                    Tap the <strong className="inline-flex items-center gap-1">Share <Share className="w-3 h-3" /></strong> button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-700 dark:text-white">2.</span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-700 dark:text-white">3.</span>
                  <span>
                    Tap <strong>Add</strong> in the top corner to install the app icon.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="text-xs text-slate-700 dark:text-white/80 space-y-2.5 leading-relaxed bg-slate-50 dark:bg-black border border-slate-200/80 dark:border-white/20 rounded-xl p-3.5">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-700 dark:text-white">1.</span>
                  <span>
                    Open this workspace directly in Chrome, Edge, or Android browser (outside an embedded preview frame if prompted).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-700 dark:text-white">2.</span>
                  <span>
                    Tap the browser menu (<strong>⋮</strong>) or address-bar install icon and select <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full h-10 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-white dark:hover:bg-white/90 text-white dark:text-black text-xs font-semibold transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
