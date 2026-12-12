'use client';

import React, { useEffect, type ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { SurfaceCard, type CardHue } from '@/src/components/SurfaceCard';

export const UI_INPUT_CLS =
  'w-full min-h-[42px] sm:h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]';

export const UI_SELECT_CLS =
  'min-h-[42px] sm:h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 text-sm font-medium text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]';

export const UI_TEXTAREA_CLS =
  'w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]';

export const UI_BTN_PRIMARY_CLS =
  'inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed';

export const UI_BTN_SECONDARY_CLS =
  'inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-soft)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed';

export const UI_BTN_GHOST_CLS =
  'inline-flex items-center justify-center gap-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed';

export const UI_BTN_DANGER_CLS =
  'inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--danger-border)]/70 bg-[var(--danger-bg)] hover:brightness-95 text-[var(--danger-ink)] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed';

export const UI_SECTION_CARD_CLS =
  'rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  icon,
  meta,
  actions,
  className = '',
}: PageHeaderProps) {
  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-3 sm:pb-4 border-b border-[var(--border-hairline)] ${className}`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon ? (
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] shrink-0">
              {icon}
            </span>
          ) : null}
          <h1 className="font-display text-lg sm:text-[22px] font-bold tracking-tight text-[var(--ink-primary)] truncate">
            {title}
          </h1>
        </div>
        {subtitle ? (
          <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1 leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        ) : null}
        {meta ? (
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ink-muted)]">
            {meta}
          </div>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
      ) : null}
    </div>
  );
}

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  hue?: CardHue;
  padded?: boolean;
  className?: string;
  children: ReactNode;
}

export function SectionCard({
  title,
  subtitle,
  icon,
  action,
  hue = 'neutral',
  padded = true,
  className = '',
  children,
}: SectionCardProps) {
  return (
    <SurfaceCard
      hue={hue}
      className={`rounded-2xl border overflow-hidden ${padded ? 'p-4 sm:p-5' : ''} ${className}`}
    >
      {title || action ? (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 ${
            padded ? 'mb-4 pb-3 border-b border-[var(--border-hairline)]' : 'px-4 sm:px-5 pt-4 pb-3 border-b border-[var(--border-hairline)]'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {icon ? (
                <span className="inline-flex items-center justify-center text-[var(--accent-ink)] shrink-0">
                  {icon}
                </span>
              ) : null}
              {title ? (
                <h2 className="font-display text-sm sm:text-base font-bold text-[var(--ink-primary)] truncate">
                  {title}
                </h2>
              ) : null}
            </div>
            {subtitle ? (
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">{subtitle}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </SurfaceCard>
  );
}

export type KpiTone = 'neutral' | 'accent' | 'info' | 'warning' | 'danger';

const KPI_ICON_TONE: Record<KpiTone, string> = {
  neutral: 'bg-[var(--bg-surface-soft)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
  accent: 'bg-[var(--accent-soft)] text-[var(--accent-ink)] border-[var(--accent-border)]',
  info: 'bg-[var(--info-bg)] text-[var(--info-ink)] border-[var(--info-border)]/45',
  warning: 'bg-[var(--warning-bg)] text-[var(--warning-ink)] border-[var(--warning-border)]/45',
  danger: 'bg-[var(--danger-bg)] text-[var(--danger-ink)] border-[var(--danger-border)]/45',
};

const KPI_BAR_TONE: Record<KpiTone, string> = {
  neutral: 'bg-[var(--ink-secondary)]',
  accent: 'bg-[var(--accent-primary)]',
  info: 'bg-[var(--info-border)]',
  warning: 'bg-[var(--warning-border)]',
  danger: 'bg-[var(--danger-border)]',
};

interface KpiMetricCardProps {
  label: string;
  value: ReactNode;
  detail?: string;
  icon?: ReactNode;
  tone?: KpiTone;
  progress?: number;
  className?: string;
}

export function KpiMetricCard({
  label,
  value,
  detail,
  icon,
  tone = 'neutral',
  progress,
  className = '',
}: KpiMetricCardProps) {
  const clampedProgress =
    typeof progress === 'number' && Number.isFinite(progress)
      ? Math.max(0, Math.min(100, Math.round(progress)))
      : null;

  return (
    <div
      className={`rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-[var(--shadow-card)] flex flex-col justify-between gap-2.5 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--ink-muted)] truncate">
          {label}
        </span>
        {icon ? (
          <span
            className={`inline-flex items-center justify-center w-8 h-8 rounded-xl border shrink-0 ${KPI_ICON_TONE[tone]}`}
          >
            {icon}
          </span>
        ) : null}
      </div>

      <div>
        <div className="font-mono-tabular text-2xl sm:text-[26px] font-bold text-[var(--ink-primary)] tracking-tight leading-none">
          {value}
        </div>
        {detail ? (
          <p className="text-xs text-[var(--ink-secondary)] mt-2 truncate">
            {detail}
          </p>
        ) : null}
      </div>

      {clampedProgress !== null ? (
        <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-soft)] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${KPI_BAR_TONE[tone]}`}
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}

export type BannerTone = 'info' | 'success' | 'warning' | 'danger';

const BANNER_TONE_STYLE: Record<BannerTone, string> = {
  info: 'bg-[var(--info-bg)] border-[var(--info-border)]/45 text-[var(--info-ink)]',
  success: 'bg-[var(--success-bg)] border-[var(--success-border)]/50 text-[var(--success-ink)]',
  warning: 'bg-[var(--warning-bg)] border-[var(--warning-border)]/50 text-[var(--warning-ink)]',
  danger: 'bg-[var(--danger-bg)] border-[var(--danger-border)]/50 text-[var(--danger-ink)]',
};

interface StatusBannerProps {
  tone?: BannerTone;
  title?: string;
  message: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function StatusBanner({
  tone = 'info',
  title,
  message,
  action,
  onDismiss,
  className = '',
}: StatusBannerProps) {
  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
        ? AlertTriangle
        : tone === 'danger'
          ? AlertCircle
          : Info;

  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={`rounded-xl border px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs sm:text-sm ${BANNER_TONE_STYLE[tone]} ${className}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <Icon className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0 leading-relaxed">
          {title ? <p className="font-semibold text-[var(--ink-primary)]">{title}</p> : null}
          <div className={title ? 'mt-0.5 text-[var(--ink-secondary)]' : 'font-medium'}>
            {message}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {action}
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notice"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-10 sm:py-12 text-center flex flex-col items-center justify-center gap-2.5 ${className}`}
    >
      {icon ? (
        <div className="w-11 h-11 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--ink-muted)] flex items-center justify-center">
          {icon}
        </div>
      ) : null}
      <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">{title}</h3>
      <p className="text-xs sm:text-sm text-[var(--ink-secondary)] max-w-md leading-relaxed">
        {description}
      </p>
      {action ? <div className="mt-2 flex flex-wrap items-center justify-center gap-2">{action}</div> : null}
    </div>
  );
}

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  maxWidthClass?: string;
  closeDisabled?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

export function ModalShell({
  open,
  onClose,
  title,
  subtitle,
  icon,
  maxWidthClass = 'max-w-lg',
  closeDisabled = false,
  footer,
  children,
}: ModalShellProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !closeDisabled) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, closeDisabled, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget && !closeDisabled) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[92dvh] sm:max-h-[88dvh] rounded-t-2xl sm:rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-elevated)] flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[var(--border-hairline)] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {icon ? (
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] shrink-0">
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-[var(--ink-primary)] truncate">
                {title}
              </h2>
              {subtitle ? (
                <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">{subtitle}</p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={closeDisabled}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-soft)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer disabled:opacity-45"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-subtle p-4 sm:p-5 space-y-4">
          {children}
        </div>

        {footer ? (
          <div className="px-4 sm:px-5 py-3.5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface-soft)]/55 flex flex-wrap items-center justify-end gap-2 shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:pb-3.5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
