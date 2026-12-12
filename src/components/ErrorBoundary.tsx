'use client';

import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Check, Copy, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  errorId: string;
  copiedDiagnostic: boolean;
}

function createErrorRefId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ERR-${ts}-${rnd}`;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
    errorId: '',
    copiedDiagnostic: false,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected application error occurred.';
    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed?.error) {
        readable = `Database operation (${parsed.operationType ?? 'read'}) failed on ${parsed.path ?? 'resource'}: ${parsed.error}`;
      }
    } catch {
      // Keep original message if not JSON
    }
    return {
      hasError: true,
      message: readable,
      errorId: createErrorRefId(),
      copiedDiagnostic: false,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught ErrorBoundary exception:', error, errorInfo);
  }

  private handleTryAgain = () => {
    this.setState({
      hasError: false,
      message: '',
      errorId: '',
      copiedDiagnostic: false,
    });
  };

  private handleReload = () => {
    this.handleTryAgain();
    window.location.reload();
  };

  private handleCopyDiagnostic = async () => {
    const payload = {
      errorId: this.state.errorId || createErrorRefId(),
      message: this.state.message.slice(0, 300),
      route: typeof window !== 'undefined' ? window.location.pathname : '/',
      timestamp: new Date().toISOString(),
    };
    try {
      await navigator.clipboard?.writeText(JSON.stringify(payload, null, 2));
      this.setState({ copiedDiagnostic: true });
      window.setTimeout(() => {
        this.setState({ copiedDiagnostic: false });
      }, 2400);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6">
          <div
            role="alert"
            className="max-w-lg w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] p-7 space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 text-[var(--danger-ink)]">
                <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h1 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  Something interrupted your study session
                </h1>
              </div>
              {this.state.errorId && (
                <span className="font-mono-tabular text-[11px] font-semibold text-[var(--ink-muted)] shrink-0">
                  {this.state.errorId}
                </span>
              )}
            </div>

            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed break-words">
              {this.state.message}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reload workspace
              </button>

              <button
                type="button"
                onClick={this.handleTryAgain}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[var(--ink-primary)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-lg transition-colors cursor-pointer"
              >
                Try again
              </button>

              <button
                type="button"
                onClick={() => void this.handleCopyDiagnostic()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-[var(--border-hairline)] rounded-lg transition-colors cursor-pointer"
              >
                {this.state.copiedDiagnostic ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy diagnostic</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
