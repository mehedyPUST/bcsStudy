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
        <div className="min-h-screen bg-[#E1E3DA] dark:bg-[#121C20] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#F2F3ED] dark:bg-[#18252B] border border-[#CFD4C9] dark:border-[#324753] rounded-xl p-8">
            <div className="flex items-center gap-3 text-rose-700 dark:text-[#D2838E] mb-4">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h1 className="text-lg font-semibold text-[#242B26] dark:text-[#D5DFDA]">Something interrupted your study session</h1>
            </div>
            <p className="text-sm text-[#525D56] dark:text-[#AABAB3] leading-relaxed mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] rounded-lg transition-colors cursor-pointer"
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
