'use client';

import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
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
    return { hasError: true, message: readable };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught ErrorBoundary exception:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#DAE2DC] dark:bg-[#001E2B] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#EFF3EE] dark:bg-[#0B2230] border border-[#CBD4CC] dark:border-[#244252] rounded-xl p-8">
            <div className="flex items-center gap-3 text-rose-700 dark:text-[#FB7185] mb-4">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h1 className="text-lg font-semibold text-slate-900 dark:text-[#E8EDEB]">Something interrupted your study session</h1>
            </div>
            <p className="text-sm text-slate-600 dark:text-[#B8C7CC] leading-relaxed mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
